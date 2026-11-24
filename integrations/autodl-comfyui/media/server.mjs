import { createServer } from 'node:http'
import { createHash, randomBytes } from 'node:crypto'
import { createReadStream, createWriteStream } from 'node:fs'
import { mkdir, readdir, rename, rm, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { pathToFileURL } from 'node:url'

const prefix = '/autodl-comfyui/media'
const formats = { 'image/png':'png', 'image/jpeg':'jpg', 'image/webp':'webp', 'audio/wav':'wav', 'audio/mpeg':'mp3', 'audio/flac':'flac', 'video/mp4':'mp4', 'video/webm':'webm' }
const maxBytes = 100 * 1024 * 1024
const lifetime = 24 * 3600 * 1000
const error = (status, message) => Object.assign(new Error(message), { status })
const noFile = () => error(404, '文件已过期或不存在。')
function matches(ext, b) {
  const ascii = (at, text) => b.toString('ascii', at, at + text.length) === text
  switch (ext) {
    case 'png': return b.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'))
    case 'jpg': return b[0] === 255 && b[1] === 216 && b[2] === 255
    case 'webp': return ascii(0,'RIFF') && ascii(8,'WEBP')
    case 'wav': return (ascii(0,'RIFF') || ascii(0,'RF64')) && ascii(8,'WAVE')
    case 'flac': return ascii(0,'fLaC')
    case 'mp3': return ascii(0,'ID3') || (b[0] === 255 && (b[1] & 224) === 224)
    case 'mp4': return ascii(4,'ftyp')
    case 'webm': return b.subarray(0,4).equals(Buffer.from('1a45dfa3','hex'))
  }
}

export async function createMediaServer({ dir, authorize, now = Date.now }) {
  await mkdir(dir, { recursive:true, mode:0o700 })
  const entries = new Map(), reservations = new Map()
  // Keep only complete uploads across process restarts. The URL never contains the token fingerprint.
  for (const filename of await readdir(dir)) {
    const match = /^([a-f0-9]{64})_(\d{13})_([a-f0-9]{48}\.([a-z0-9]+))$/.exec(filename)
    const path = join(dir, filename)
    if (!match || Number(match[2]) <= now() || !Object.values(formats).includes(match[4])) { await rm(path, {force:true}); continue }
    entries.set(match[3], { owner:match[1], expires:Number(match[2]), path, bytes:(await stat(path)).size })
  }
  async function sweep() {
    for (const [id, entry] of entries) if (entry.expires <= now()) {
      await rm(entry.path, {force:true}); entries.delete(id)
    }
  }
  const timer = setInterval(() => sweep().catch(() => {}), 60000).unref()
  const server = createServer({ requestTimeout:120000, headersTimeout:15000 }, async (req,res) => {
    res.setHeader('cache-control','private, no-store')
    res.setHeader('x-content-type-options','nosniff')
    try {
      if (req.url === prefix && req.method === 'POST') {
        const mime = req.headers['content-type'], ext = formats[mime]
        if (!Object.hasOwn(formats,mime)) throw error(415,'不支持该媒体格式。')
        const bytes = Number(req.headers['content-length'])
        if (!Number.isSafeInteger(bytes) || bytes <= 0 || bytes > maxBytes) throw error(413,'每个文件须在 100 MB 以内。')
        const auth = req.headers.authorization || ''
        if (!/^Bearer [^\s]{1,512}$/.test(auth) || !(await authorize(auth))) throw error(403,'工作流令牌不可用。')
        const owner = createHash('sha256').update(auth).digest('hex')
        const all = [...entries.values(), ...reservations.values()]
        const total = rows => rows.reduce((s,r) => s + r.bytes, 0)
        const owned = all.filter(r => r.owner === owner)
        if (reservations.size >= 24 || all.length >= 8192 || owned.length >= 500 || total(all) + bytes > 8 * 1024 ** 3 || total(owned) + bytes > 1024 ** 3) throw error(429,'临时素材空间已满，请稍后重试。')
        const id = randomBytes(24).toString('hex') + '.' + ext
        const expires = now() + lifetime, path = join(dir, owner + '_' + expires + '_' + id), temp = path + '.part'
        reservations.set(id, {owner, bytes})
        try {
          async function* input() {
            let count = 0, head = Buffer.alloc(0)
            for await (const chunk of req) {
              count += chunk.length
              if (count > bytes) throw error(413,'文件大小已变化。')
              if (head.length < 16) head = Buffer.concat([head,chunk.subarray(0,16-head.length)])
              yield chunk
            }
            if (count !== bytes || !matches(ext,head)) throw error(415,'素材内容与所选格式不符。')
          }
          await pipeline(input(),createWriteStream(temp,{flags:'wx',mode:0o600}))
          await rename(temp,path)
          entries.set(id,{owner,expires,path,bytes})
        } finally { reservations.delete(id); await rm(temp,{force:true}) }
        res.writeHead(201, {'content-type':'application/json'}).end(JSON.stringify({path:prefix + '/' + id, expires}))
        return
      }
      if (!['GET','HEAD'].includes(req.method) || !req.url.startsWith(prefix + '/')) throw noFile()
      const id = req.url.slice(prefix.length + 1), entry = entries.get(id)
      if (!entry || entry.expires <= now()) throw noFile()
      const mime = Object.keys(formats).find(type => id.endsWith('.' + formats[type]))
      const headers = {'content-type':mime, 'content-disposition':'attachment', 'accept-ranges':'bytes'}
      let start = 0, end = entry.bytes - 1
      if (req.headers.range) {
        const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range)
        if (range && (range[1] || range[2])) {
          if (!range[1]) start = Math.max(0,entry.bytes - Number(range[2]))
          else { start = Number(range[1]); if (range[2]) end = Math.min(end,Number(range[2])) }
        } else start = entry.bytes
        headers['content-range'] = 'bytes */' + entry.bytes
        if (start > end || !Number.isSafeInteger(start)) { res.writeHead(416,headers).end(); return }
        headers['content-range'] = 'bytes ' + start + '-' + end + '/' + entry.bytes
      }
      res.writeHead(req.headers.range ? 206 : 200,{...headers,'content-length':end - start + 1})
      if (req.method === 'HEAD') res.end()
      else await pipeline(createReadStream(entry.path,{start,end}),res)
    } catch (e) {
      if (res.headersSent) { res.destroy(); return }
      res.writeHead(e.status || 503,{'content-type':'application/json'}).end(JSON.stringify({error:e.status ? e.message : '临时素材服务不可用。'}))
    }
  })
  server.on('close',() => clearInterval(timer))
  return server
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const authorize = async auth => {
    const res = await fetch('http://127.0.0.1:3000/v1/models',{headers:{Authorization:auth},redirect:'error',signal:AbortSignal.timeout(8000)})
    if (!res.ok) { await res.body?.cancel(); return false }
    return (await res.json()).data?.some(row => row.id === 'autodl-comfyui') === true
  }
  const server = await createMediaServer({dir:'/var/lib/autodl-workflow-media',authorize})
  server.listen(17837,'127.0.0.1')
}
