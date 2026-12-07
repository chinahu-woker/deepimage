import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { newId } from '../ops.js'
import { studioError } from './repository.js'
import {fileDigest,copyMediaFile,regularMediaFile} from '../media-storage.js'

const digest = body => createHash('sha256').update(body).digest('hex')
const extensions = { 'image/png':'png', 'image/jpeg':'jpg', 'image/webp':'webp', 'image/gif':'gif', 'video/mp4':'mp4', 'video/x-m4v':'m4v', 'video/x-matroska':'mkv', 'video/x-msvideo':'avi', 'video/mp2t':'mts', 'video/webm':'webm', 'video/quicktime':'mov', 'audio/mpeg':'mp3', 'audio/wav':'wav', 'audio/mp4':'m4a' }
const copyFields = input => {
  if (typeof input.title !== 'string' || !input.title.trim() || input.title.length > 180 || typeof input.body !== 'string' || !input.body.trim() || input.body.length > 40000)
    throw studioError('INVALID_COPY','请先写好标题和正文（标题最多 180 字，正文最多 40000 字）。')
  return {title:input.title.trim(),body:input.body.trim(),tags:[...new Set((Array.isArray(input.tags) ? input.tags : []).filter(tag=>typeof tag === 'string').map(tag=>tag.trim().replace(/^#+/, '')).filter(Boolean))].slice(0,24)}
}

// Publishing drafts own an immutable copy of the work. Canvas edits never
// silently replace a queued post's media or a user's edited caption.
export class StudioContentLibrary {
  constructor(studio) { this.studio=studio; this.store=studio.legacy }
  async list(projectId) {
    const items=this.store.workspaceStorage
      ? this.studio.workspace.db.prepare("SELECT data_json FROM studio_item_state WHERE json_type(data_json,'$.contentEntry')='object'").all().map(row=>JSON.parse(row.data_json))
      : (await this.store.read()).items
    return items.filter(item=>item.contentEntry && (!projectId || item.contentEntry.projectId === projectId))
  }
  async read(projectId,id) {
    const item=(await this.list(projectId)).find(item=>item.id === id)
    if (!item) throw studioError('CONTENT_NOT_FOUND','找不到当前项目的内容草稿。',404)
    return item
  }
  async source(projectId,input) {
    let resourceId=input.resourceId,versionId=input.versionId
    if (!resourceId) {
      if (!input.canvasId || !input.nodeId) throw studioError('CONTENT_SOURCE_REQUIRED','请选择已完成的画布作品。')
      const file=await this.studio.canvasFiles.read(projectId,input.canvasId)
      const graph=JSON.parse(file.body.toString())
      const node=graph.nodes?.find(node=>node.id === input.nodeId)
      if (!node) throw studioError('NODE_NOT_FOUND','选中的作品已不存在。',404)
      const refs=this.studio.objects.graph(projectId,{...graph,canvasId:input.canvasId,nodes:[node]})
      resourceId=refs[0]?.resourceId;versionId=refs[0]?.versionId
    }
    if (!versionId) throw studioError('VERSION_REQUIRED','请指定作品版本。',409)
    const resource=this.studio.objects.read(projectId,resourceId,versionId),snapshot=resource.snapshot
    const text=snapshot.text || snapshot.data?.outputs?.text?.value || snapshot.data?.text || ''
    const kind=snapshot.asset?.kind || snapshot.media?.[0]?.kind || (typeof text === 'string' && text.trim() ? 'text' : '')
    if (!['image','video','audio','text'].includes(kind)) throw studioError('CONTENT_NOT_READY','请先完成作品生成；网页或文档请先导出图片或视频再入库。',409)
    if (kind !== 'text' && !snapshot.asset && !snapshot.media?.length) throw studioError('CONTENT_NOT_READY','作品尚无可用素材。',409)
    return {resource,kind,text:typeof text === 'string' ? text.slice(0,32000) : ''}
  }
  async inspect(projectId,input) {
    const {resource,kind,text}=await this.source(projectId,input)
    return {resourceId:resource.resourceId,versionId:resource.versionId,title:resource.title,kind,text,
      prompt:resource.snapshot.data?.prompt || '',canvasId:resource.canvasId,nodeId:resource.nodeId}
  }
  async save(projectId,input) {
    const copy=copyFields(input),{resource,kind,text}=await this.source(projectId,input)
    let body,ext,source
    if(kind === 'text' && !resource.snapshot.textFile) {
      body=Buffer.from(resource.snapshot.data?.outputs?.text?.value || resource.snapshot.data?.text || text);ext='txt'
    } else {
      const file=await this.studio.objects.media(projectId,resource.resourceId,resource.versionId)
      body=file.body;source=file.path;ext=kind === 'text' ? 'txt' : extensions[file.mimeType?.split(';')[0]]
    }
    if (!ext || !(body?.length || source && (await regularMediaFile(source)).size)) throw studioError('CONTENT_MEDIA_UNSUPPORTED','成品素材为空或格式不受支持。')
    const hash=body ? digest(body) : await fileDigest(source),name=`content-${hash}.${ext}`,path=join(this.store.filesDir,name)
    await mkdir(this.store.filesDir,{recursive:true})
    if(source)await copyMediaFile(source,path,{hash})
    else {
      try { await writeFile(path,body,{flag:'wx',mode:0o600}) }
      catch(error) { if(error.code !== 'EEXIST')throw error; if(await fileDigest(path) !== hash)throw studioError('CONTENT_MEDIA_CHANGED','内容库素材校验失败，请重试。',409) }
    }
    const media={src:'media-desk/files/'+name}
    const key=digest(JSON.stringify([projectId,resource.resourceId,hash]))
    return this.store.mutate('添加到内容库',state=>{
      if (!state.items.some(item=>item.id === projectId)) throw studioError('PROJECT_NOT_FOUND','来源项目已不存在。',404)
      const existing=state.items.find(item=>item.contentEntry?.key === key)
      if (existing) return {item:structuredClone(existing),replayed:true}
      const at=new Date().toISOString(),item={id:newId('content'),...copy,kind:kind === 'video' ? 'video' : kind === 'image' ? 'image' : 'note',status:'draft',createdAt:at,updatedAt:at,drafts:{},
        ...(media && {media,materials:[{kind,src:media.src,title:copy.title}]}),
        contentEntry:{projectId,resourceId:resource.resourceId,versionId:resource.versionId,canvasId:resource.canvasId,nodeId:resource.nodeId,key,kind,revision:1,createdAt:at}}
      state.items.push(item)
      return {item:structuredClone(item),replayed:false}
    })
  }
  async update(projectId,input) {
    const copy=copyFields(input)
    return this.store.mutate('编辑发布文案',state=>{
      const item=state.items.find(item=>item.id === input.itemId && item.contentEntry && (!projectId || item.contentEntry.projectId === projectId))
      if (!item) throw studioError('CONTENT_NOT_FOUND','内容草稿已不存在。',404)
      if (input.baseRevision !== item.contentEntry.revision) throw studioError('REVISION_CONFLICT','这条内容已被修改，请重新读取后合并文案。',409)
      Object.assign(item,copy,{updatedAt:new Date().toISOString()})
      item.contentEntry.revision++
      return {item:structuredClone(item)}
    })
  }
}
