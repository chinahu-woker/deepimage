import { createHash, randomUUID } from 'node:crypto'
import { createWriteStream } from 'node:fs'
import { mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { RELAY_ORIGIN } from '../../../src/endpoints.js'
import { DIRECTOR_METHODS, directorDocument } from './director-skills.js'
import { studioError } from './repository.js'

export const SKILL_RELAY_PATH = '/api/deepoperation/skills/v1/'
const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const documentPath = /^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+\.(?:md|json)$/
const hashPattern = /^[a-f0-9]{64}$/
const offline = new Map(DIRECTOR_METHODS.map(entry=>[entry.id,entry]))
const types = {'text/markdown':'md','application/json':'json','image/jpeg':'jpg','image/png':'png','image/webp':'webp','video/mp4':'mp4','video/webm':'webm'}
const mediaLimit = 32 * 1024 * 1024
const documentLimit = 1024 * 1024
const refreshMs = 15 * 60_000
const retryMs = 30_000
const routeName = 'project/creative-skill-media'
const sha256 = value => createHash('sha256').update(value).digest('hex')
const short = (value, limit) => typeof value === 'string' ? value.trim().slice(0,limit) : ''

function sourceUrl(value) {
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href
  } catch {}
}

function safeObject(raw,limit) {
  if (!hashPattern.test(raw?.sha256) || !Object.hasOwn(types,raw?.type)) return null
  if (!Number.isSafeInteger(raw.bytes) || raw.bytes < 1 || raw.bytes > limit) return null
  return {sha256:raw.sha256,bytes:raw.bytes,type:raw.type}
}
function previewReference(raw) {
  const url=sourceUrl(raw?.href)
  if (!url || !/^https:\/\/s3\.varg\.ai\/(?:files|how-to\/previews)\/[a-z0-9_/-]+\.(?:jpg|webp|mp4)$/i.test(url)) return null
  const type=Object.keys(types).find(key=>url.toLowerCase().endsWith('.'+types[key]))
  const sha=sha256(url)
  return {href:url,type,sha256:sha}
}

function validManifest(raw) {
  if (raw?.schema !== 1 || !Array.isArray(raw.skills) || !raw.skills.length || raw.skills.length > 1800) throw new Error('Invalid skill catalogue')
  const seen = new Set()
  return raw.skills.map(entry=>{
    if (!entry?.id || entry.id.length>100 || !idPattern.test(entry.id) || seen.has(entry.id)) throw new Error('Invalid skill identity')
    seen.add(entry.id)
    const docs = new Map()
    for (const meta of Array.isArray(entry.documents) ? entry.documents.slice(0,300) : []) {
      const file = safeObject(meta,documentLimit)
      if (!file || !documentPath.test(meta.path) || meta.path.includes('..') || !['text/markdown','application/json'].includes(file.type)) continue
      docs.set(meta.path,{...file,path:meta.path,chars:Number.isSafeInteger(meta.chars) ? meta.chars : file.bytes,
        sourceUrl:sourceUrl(meta.sourceUrl),adapted:typeof meta.adapted === 'boolean' ? meta.adapted : meta.path==='SKILL.md' && entry.adapted === true})
    }
    if (!docs.has('SKILL.md')) throw new Error('Missing skill document')
    const label = short(entry.label,120)
    if (!label) throw new Error('Missing skill label')
    const preview = entry.preview
    const poster = safeObject(preview?.poster,mediaLimit) || previewReference(preview?.poster)
    const media = safeObject(preview?.media,mediaLimit) || previewReference(preview?.media)
    const validPoster = poster?.type.startsWith('image/') ? poster : null
    const validMedia = media?.type.startsWith('video/') || media?.type.startsWith('image/') ? media : null
    const origin = sourceUrl(preview?.sourceUrl)
    const upstream = sourceUrl(entry.sourceUrl)
    const kind = ['image','audio','video','web'].includes(entry.kind) ? entry.kind : 'video'
    const category = short(entry.category,32) || 'research'
    return {id:entry.id,label,description:short(entry.description,400),kind,category,source:'varg',
      keywords:Array.isArray(entry.keywords) ? entry.keywords.slice(0,32).map(word=>short(word,64)).filter(Boolean) : [],
      documents:[...docs.values()],sourceUrl:upstream,adapted:entry.adapted === true,
      ...(validPoster || validMedia || origin ? {preview:{poster:validPoster,media:validMedia,sourceUrl:origin,title:short(preview.title,180),credit:short(preview.credit,120),animated:preview.animated === true}} : {}),
    }
  })
}

async function readResponse(response, limit) {
  if (!response.ok || !response.body) {
    await response.body?.cancel()
    throw new Error('Skill relay returned HTTP '+response.status)
  }
  const parts = []
  let size = 0
  for await (const part of response.body) {
    size += part.byteLength
    if (size > limit) throw new Error('Skill response exceeds its limit')
    parts.push(part)
  }
  return Buffer.concat(parts)
}

export class SkillLibrary {
  constructor(root,{origin=RELAY_ORIGIN,fetchImpl=fetch}={}) {
    this.root=join(root,'creative-skill-cache','v1')
    this.base=new URL(SKILL_RELAY_PATH,origin)
    this.fetch=fetchImpl
    this.remote=new Map()
    this.nextCheck=0
    this.pending=new Map()
    this.ready=readFile(join(this.root,'catalogue.json'),'utf8').then(text=>this.replace(JSON.parse(text))).catch(()=>{})
  }

  replace(raw) {
    const entries=validManifest(raw)
    this.remote=new Map(entries.map(entry=>[entry.id,entry]))
    this.objects ||= new Map()
    for (const {preview} of entries) for (const media of [preview?.poster,preview?.media]) if (media) this.objects.set(media.sha256,media)
  }

  async catalogue({fresh=false}={}) {
    await this.ready
    this.refreshCatalogue()
    if (fresh || !this.remote.size) await this.refresh
    return this.catalogueSnapshot()
  }

  catalogueSnapshot() { return [...new Map([...offline,...this.remote]).values()] }

  refreshCatalogue(force=false) {
    if ((force || Date.now() >= this.nextCheck) && !this.refresh)
      this.refresh=this.update().finally(()=>{this.refresh=null})
    return this.refresh
  }

  // The UI can use local entries immediately; agent callers keep the fallback API above.
  async *streamCatalogue({force=false,signal}={}) {
    await this.ready
    signal?.throwIfAborted()
    yield {rows:this.catalogueSnapshot()}
    await this.refreshCatalogue(force)
    signal?.throwIfAborted()
    const rows=this.catalogueSnapshot()
    yield {rows}
    yield {done:true,ids:rows.map(row=>row.id),error:this.catalogueError || null}
  }

  async update() {
    try {
      const response=await this.fetch(new URL('catalogue.json',this.base),{
        redirect:'error',signal:AbortSignal.timeout(10_000),
        headers:{Accept:'application/json',...(this.etag && {'If-None-Match':this.etag})},
      })
      if (response.status !== 304) {
        const body=await readResponse(response,2*1024*1024)
        this.replace(JSON.parse(body.toString('utf8')))
        await this.save(join(this.root,'catalogue.json'),body).catch(()=>{})
        this.etag=response.headers.get('etag')
      }
      this.nextCheck=Date.now()+refreshMs
      this.catalogueError=null
    } catch {
      this.nextCheck=Date.now()+retryMs
      this.catalogueError='技能目录暂时无法更新，已保留本地可用技能，请重试。'
    }
  }

  entry(id) { return this.remote.get(id) || offline.get(id) }

  cover(entry) {
    const {preview}=entry
    if (!preview) return entry.cover
    const {poster,media,sourceUrl,title,credit,animated}=preview
    const url = file => '/media-desk/'+routeName+'/'+file.sha256
    return {kind:media?.type.startsWith('video/') ? 'video' : 'image',
      ...(poster && {poster:url(poster)}),...(media || poster ? {src:url(media || poster)} : {}),
      title:title || entry.label,credit,sourceUrl,animated}
  }

  async document(id,path='SKILL.md') {
    const entry=this.remote.get(id)
    const meta=entry?.documents.find(row=>row.path === path)
    if (meta) {
      const pointer=join(this.root,'document-'+sha256(id+'\n'+path)+'.json')
      const provenance={sourceUrl:meta.sourceUrl || entry.sourceUrl,path,adapted:meta.adapted,relay:true}
      try {
        const body=await this.getDocument(meta)
        await this.save(pointer,JSON.stringify({...meta,sourceUrl:provenance.sourceUrl})).catch(()=>{})
        return {content:body.toString('utf8'),provenance}
      } catch {
        const previous=await readFile(pointer,'utf8').then(JSON.parse).catch(()=>null)
        const file=safeObject(previous,documentLimit)
        if (file && previous.path === path) {
          const saved=await readFile(this.objectPath(file)).catch(()=>null)
          if (saved?.length === file.bytes && sha256(saved) === file.sha256)
            return {content:saved.toString('utf8'),provenance:{...provenance,sourceUrl:sourceUrl(previous.sourceUrl),
              adapted:previous.adapted === true,cachedRevision:true}}
        }
        if (!offline.get(id)?.documents.some(row=>row.path === path)) throw studioError('SKILL_NOT_CACHED','技能正文暂时无法读取，联网后可重试。',503)
      }
    }
    return directorDocument(id,path)
  }

  async save(target, bytes) {
    await mkdir(this.root,{recursive:true})
    const temp=target+'.'+randomUUID()
    try {
      await writeFile(temp,bytes,{flag:'wx'})
      await rename(temp,target)
    } finally { await rm(temp,{force:true}) }
  }

  objectPath(meta) { return join(this.root,meta.sha256+'.'+types[meta.type]) }
  objectUrl(meta) { return new URL('objects/'+meta.sha256+'.'+types[meta.type],this.base) }

  once(key, action) {
    if (!this.pending.has(key)) this.pending.set(key,action().finally(()=>this.pending.delete(key)))
    return this.pending.get(key)
  }

  getDocument(meta) {
    return this.once(meta.sha256,async()=>{
      const path=this.objectPath(meta)
      const cached=await readFile(path).catch(()=>null)
      if (cached?.length === meta.bytes && sha256(cached) === meta.sha256) return cached
      const response=await this.fetch(this.objectUrl(meta),{redirect:'error',signal:AbortSignal.timeout(4500)})
      const body=await readResponse(response,meta.bytes)
      if (body.length !== meta.bytes || sha256(body) !== meta.sha256) throw new Error('Skill document changed')
      await this.save(path,body)
      return body
    })
  }

  async media(req,res,digest,sendFile) {
    await this.ready
    if (!this.objects?.has(digest)) await this.catalogue()
    const meta=this.objects?.get(digest)
    if (!meta) {
      for (const [type,ext] of Object.entries(types).filter(([type])=>/^(image|video)\//.test(type))) {
        const cached=join(this.root,digest+'.'+ext)
        if ((await stat(cached).catch(()=>null))?.size) return sendFile(req,res,cached,type)
      }
      throw studioError('SKILL_PREVIEW_NOT_FOUND','找不到这个预览。',404)
    }
    const path=this.objectPath(meta)
    const file=await stat(path).catch(()=>null)
    if (file?.size && (!meta.bytes || file.size === meta.bytes)) return sendFile(req,res,path,meta.type)
    if (meta.href) return this.linkedMedia(req,res,meta,sendFile)
    if (req.method === 'HEAD') {
      res.writeHead(200,{'content-type':meta.type,'content-length':meta.bytes,'accept-ranges':'bytes'})
      return res.end()
    }
    const range = req.headers.range
    const parsed = /^bytes=(\d*)-(\d*)$/.exec(range || '')
    const start = parsed?.[1] ? Number(parsed[1]) : parsed?.[2] ? Math.max(0,meta.bytes-Number(parsed[2])) : 0
    const end = parsed?.[1] && parsed[2] ? Math.min(Number(parsed[2]),meta.bytes-1) : meta.bytes-1
    if (range && (!parsed || !parsed[1] && !parsed[2] || start >= meta.bytes || end < start || !parsed[1] && Number(parsed[2]) === 0)) {
      res.writeHead(416,{'content-range':'bytes */'+meta.bytes})
      return res.end()
    }
    const full = start === 0 && end === meta.bytes-1
    const cancel = new AbortController()
    const abort = ()=>cancel.abort()
    const canCache=full && !this.pending.has(digest)
    if (!canCache) res.once('close',abort)
    try {
      const response = await this.fetch(this.objectUrl(meta),{redirect:'error',signal:AbortSignal.any([cancel.signal,AbortSignal.timeout(45_000)]),
        headers:{'Accept-Encoding':'identity',...(!full && {Range:'bytes='+start+'-'+end})}})
      const span='bytes '+start+'-'+end+'/'+meta.bytes
      if (!response.body || (full ? response.status !== 200 : response.status !== 206 || response.headers.get('content-range') !== span)) {
        await response.body?.cancel()
        throw studioError('SKILL_PREVIEW_UNAVAILABLE','预览尚未缓存，请联网后重试。',503)
      }
      res.writeHead(range ? 206 : 200,{'content-type':meta.type,'content-length':end-start+1,'accept-ranges':'bytes',
        'cache-control':'private, max-age=86400','x-content-type-options':'nosniff',...(range && {'content-range':span})})
      if (full && !this.pending.has(digest)) {
        await this.once(digest,()=>this.cacheMedia(meta,response.body,res))
      } else {
        if (!full && meta.type.startsWith('video/')) this.once(digest,async()=>{
          const complete=await this.fetch(this.objectUrl(meta),{redirect:'error',signal:AbortSignal.timeout(45_000)})
          if (complete.status !== 200 || !complete.body) return complete.body?.cancel()
          await this.cacheMedia(meta,complete.body)
        }).catch(()=>{})
        await pipeline(response.body,res)
      }
    } finally { res.off('close',abort) }
  }

  async linkedMedia(req,res,meta,sendFile) {
    const url=new URL('linked/'+meta.sha256,this.base)
    if (req.method === 'HEAD') {
      const response=await this.fetch(url,{method:'HEAD',redirect:'error',signal:AbortSignal.timeout(9000)})
      if (!response.ok || response.headers.get('content-type')?.split(';')[0] !== meta.type)
        throw studioError('SKILL_PREVIEW_UNAVAILABLE','预览尚未缓存，请联网后重试。',503)
      const bytes=Number(response.headers.get('content-length'))
      res.writeHead(200,{'content-type':meta.type,...(bytes && bytes<=mediaLimit && {'content-length':bytes})})
      return res.end()
    }
    const running=this.pending.get(meta.sha256)
    if (running) {
      await running
      return sendFile(req,res,this.objectPath(meta),meta.type)
    }
    // The relay forwards its published Varg reference, while only this device
    // retains the response. Uploaded objects use the content-addressed path.
    await this.once(meta.sha256,async()=>{
      const response=await this.fetch(url,{redirect:'error',signal:AbortSignal.timeout(45_000)})
      const bytes=Number(response.headers.get('content-length')) || undefined
      if (!response.ok || !response.body || response.headers.get('content-type')?.split(';')[0] !== meta.type || bytes > mediaLimit) {
        await response.body?.cancel()
        throw studioError('SKILL_PREVIEW_UNAVAILABLE','预览尚未缓存，请联网后重试。',503)
      }
      res.writeHead(200,{'content-type':meta.type,'x-content-type-options':'nosniff',...(bytes && {'content-length':bytes})})
      await this.cacheMedia({...meta,bytes},response.body,res)
    })
  }

  async cacheMedia(meta,body,res) {
    await mkdir(this.root,{recursive:true})
    const file=this.objectPath(meta)
    const temp=file+'.'+randomUUID()
    const output=createWriteStream(temp,{flags:'wx'})
    const digest=createHash('sha256')
    let size=0
    async function* copy(source) {
      for await (const chunk of source) {
        size+=chunk.length
        if (size>(meta.bytes || mediaLimit)) throw new Error('Preview exceeds expected length')
        digest.update(chunk)
        yield chunk
      }
      if (!size || meta.bytes && size!==meta.bytes || !meta.href && digest.digest('hex')!==meta.sha256) throw new Error('Preview integrity check failed')
    }
    try {
      if (res) {
        const [view,copyBody]=body.tee()
        const results=await Promise.allSettled([pipeline(view,res),pipeline(copyBody,copy,output)])
        if (results[1].status === 'rejected') throw results[1].reason
      } else await pipeline(body,copy,output)
      await rename(temp,file)
    } finally { await rm(temp,{force:true}) }
  }
}

const taskCategories = {
  'action-scene':['story','motion','models','assets'],
  'emotional-performance':['story','models','assets','sound'],
  'narrative-film':['story','motion','models','assets','sound'],
  'music-video':['sound','motion','edit','story','models'],
  'product-explainer':['ads','models','motion'],
  'product-packaging':['packaging'],
  'product-showcase':['showcase'],
  'ugc-ad':['ads'],
  'video-editing':['edit','sound'],
}
const broadVideoTerms = new Set(['视频','短片','广告','品牌','产品','商品','镜头','画面','分镜','参考','保持','一致','制作','生成','创作','素材'])
export function matchSkill(entries,request,{kind,type}={}) {
  const normalized=String(request || '').toLowerCase()
  const requested=new Set(normalized.match(/[a-z][a-z0-9-]{2,}/g) || [])
  const chinesePairs=new Set([...normalized.matchAll(/(?=(\p{Script=Han}{2}))/gu)].map(match=>match[1]).filter(word=>!broadVideoTerms.has(word)))
  const score = entry => {
    const labels=[entry.id,entry.label.replace(/^Varg /i,''),...(entry.keywords || [])].map(value=>value.toLowerCase())
    const exact=Math.max(0,...labels.map(value=>(requested.has(value) ||
      (/\p{Script=Han}/u.test(value) ? value.length>=2 : value.includes(' ')) && normalized.includes(value)) ? value.length : 0))
    const pairs=value=>new Set([...value.matchAll(/(?=(\p{Script=Han}{2}))/gu)].map(match=>match[1]))
    const titleHits=[...pairs(entry.label)].filter(word=>chinesePairs.has(word)).length
    const bodyHits=[...pairs(entry.description || '')].filter(word=>chinesePairs.has(word)).length
    return exact ? 100+exact*2+titleHits+bodyHits : titleHits>=2 && titleHits+bodyHits>=3 ? titleHits*3+bodyHits : 0
  }
  const categories=taskCategories[type]
  return entries.filter(row=>(!kind || row.kind === kind) && (!categories || categories.includes(row.category)))
    .map(row=>({row,score:score(row)})).filter(row=>row.score>0).sort((a,b)=>b.score-a.score)
    .map(({row})=>row)
}
