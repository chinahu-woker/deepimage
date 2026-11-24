import { previewUrl } from './material-mention.js'
import { createHash, randomUUID } from 'node:crypto'
import { constants } from 'node:fs'
import { copyFile, open, readFile, readdir, realpath, rename, rm, stat } from 'node:fs/promises'
import { basename, dirname, extname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { relay } from '../../src/comfyui.js'
import { referenceLimitError } from '../../src/reference-limits.js'
import { measureReference } from './reference-duration.js'

export const workflowMimes = { '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.mp4':'video/mp4', '.webm':'video/webm', '.wav':'audio/wav', '.mp3':'audio/mpeg', '.flac':'audio/flac' }
export const workflowFileLimit = 100 * 1024 * 1024
const canvasMimes = { ...workflowMimes, '.gif':'image/gif', '.mov':'video/quicktime', '.m4v':'video/mp4', '.m4a':'audio/mp4', '.aac':'audio/aac', '.ogg':'audio/ogg', '.opus':'audio/ogg' }
const assetDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets')
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0,32)
const invalid = message => Object.assign(new Error(message), {status:400})
const kinds = ['image','audio','video']

// Only expose actual outputs belonging to saved canvases in this project.
export async function canvasMaterials(store, item) {
  if (!store.root || !/^[\w-]+$/.test(item.id)) return []
  const base = resolve(store.root,'toonflow','workspaces')
  const dir = join(base,item.id)
  const root = await realpath(dir).catch(e => { if (e.code === 'ENOENT') return null; throw e })
  if (!root) return []
  if (root !== join(await realpath(base),item.id)) return []
  const rows = []
  const shotsByNode = new Map(Object.entries(item.videoProject?.toonflow?.shots || {})
    .filter(([index,id]) => /^\d+$/.test(index) && typeof id === 'string')
    .map(([index,id]) => [id,Number(index)]))
  async function* documents(folder='') {
    for (const entry of await readdir(join(root,folder),{withFileTypes:true})) {
      const name = join(folder,entry.name)
      if (entry.isDirectory() && !entry.name.startsWith('.') && !['assets','deepoperation','node_modules'].includes(entry.name)) yield* documents(name)
      else if (entry.isFile() && name.endsWith('.json')) yield name
    }
  }
  for await (const name of documents()) {
    const path = join(root,name)
    const info = await stat(path).catch(() => null)
    if (!info || info.size > 32 * 1024 * 1024) continue
    let canvas
    try { canvas = JSON.parse(await readFile(path,'utf8')) } catch { continue }
    if (!canvas.toonflowCanvas || !Array.isArray(canvas.nodes)) continue
    for (const node of canvas.nodes) for (const output of Object.values(node.data?.outputs || {})) {
      const kind = String(output?.dataType || '').toLowerCase(), src = output?.value?.url
      if (!kinds.includes(kind) || typeof src !== 'string' || !/^(assets|deepoperation)\//.test(src) || src.split(/[\\/]/).some(p => !p || p === '.' || p === '..')) continue
      const mime = canvasMimes[extname(src).toLowerCase()]
      if (!mime?.startsWith(kind + '/')) continue
      const file = join(root,src)
      if (await realpath(file).catch(() => '') !== file || !file.startsWith(root + sep)) continue
      const info = await stat(file).catch(() => null)
      if (!info?.isFile() || !info.size) continue
      const id = digest([item.id,name,node.id,src,info.size,info.mtimeMs])
      const prefix = 'desk-' + item.id + '-shot-'
      const shot = node.id?.startsWith(prefix) && /^(?:image|video)-(\d+)$/.exec(node.id.slice(prefix.length))
      const shotIndex = shot ? Number(shot[1]) : shotsByNode.get(node.id)
      rows.push({ id, ...(shotIndex >= 0 && {shotIndex}), nodeId:node.id, itemId:item.id, project:item.title, section:'assets', kind, mime, title:node.data.deskLabel || node.data.label || basename(src), canvas:name.slice(0,-5), bytes:info.size, mtimeMs:info.mtimeMs, preview:previewUrl({itemId:item.id,id}), file })
    }
  }
  return rows
}
export function visibleMaterial({file, bytes, mtimeMs, ...row}) {
  const suffix = extname((row.src || '').split(/[?#]/)[0]).toLowerCase()
  const mime = row.mime || workflowMimes[suffix]
  return mime ? {...row,mime} : row
}

export async function importCanvasMaterial(store,row) {
  if (!row.file) return row
  const file = 'canvas-' + row.id + extname(row.file).toLowerCase()
  const dest = join(store.filesDir,file), tmp = dest + '.' + randomUUID() + '.part'
  if (!(await stat(dest).catch(() => null))?.isFile()) {
    if ((await stat(row.file)).size > workflowFileLimit) throw invalid('单个工作流素材最多 100 MB。')
    try { await copyFile(row.file,tmp,constants.COPYFILE_EXCL); await rename(tmp,dest) }
    finally { await rm(tmp,{force:true}) }
  }
  return {...visibleMaterial(row),src:'media-desk/files/' + file}
}

export function bindTurnMaterials(fields,raw,refs) {
  const inputs = {...raw}
  const used = new Set(Object.values(inputs).map(v => v?.materialId))
  for (const row of refs) {
    if (!kinds.includes(row.kind) || used.has(row.id)) continue
    const slots = Object.entries(fields).filter(([k,r]) => r.type === row.kind && !inputs[k])
    if (!slots.length) throw invalid('此工作流没有可用的' + ({image:'图片',audio:'音频',video:'视频'})[row.kind] + '位来放置「' + row.title + '」。')
    // Fill numbered reference slots in order. Named semantic roles must be chosen explicitly when ambiguous.
    const required = slots.filter(([,r]) => r.required)
    const choices = required.length ? required : slots
    const remaining = refs.filter(ref => ref.kind === row.kind && !used.has(ref.id))
    if ((choices.length > 1 || remaining.length > 1) && !slots.every(([k]) => /_\d+$/.test(k))) throw invalid('请指定「' + row.title + '」使用的参数（' + slots.map(([k]) => k).join('、') + '）。')
    const name = choices.sort(([a],[b]) => a.localeCompare(b,undefined,{numeric:true}))[0][0]
    inputs[name] = {materialId:row.id}
    used.add(row.id)
  }
  return inputs
}

export async function prepareWorkflowInputs({store, spec, inputs, rows, key, fetcher, checkAccount, signal}) {
  const args = {...inputs}, local = [], clips = []
  const limits = {requireVisual: Object.values(spec.fields).some(r => ['image','video'].includes(r.type))}
  for (const [name,value] of Object.entries(args)) {
    const rule = spec.fields[name]
    if (!kinds.includes(rule.type)) continue
    const row = typeof value === 'object' ? rows.find(r => r.id === value.materialId) : null
    if (typeof value === 'object' && (!row || row.kind !== rule.type)) throw invalid(name + ' 的素材已失效或类型不匹配，请重新选择。')
    const src = row ? row.src : value
    let file = row?.file
    if (!file && typeof src === 'string') {
      const match = /^\/?media-desk\/(files|assets)\/([\w.-]+\.[\w]+)$/.exec(src)
      if (match) file = join(match[1] === 'files' ? store.filesDir : assetDir,match[2])
    }
    if (file) {
      const mime = workflowMimes[extname(file).toLowerCase()]
      if (!mime?.startsWith(rule.type + '/') || (rule.accept_types?.length && !rule.accept_types.includes(mime))) throw invalid(name + ' 不支持此文件格式。')
      if (await realpath(file).catch(() => null) !== await realpath(dirname(file)).then(dir => join(dir,basename(file)))) throw invalid(name + ' 文件不可用。')
      const info = await stat(file)
      if (!info.isFile() || !info.size || info.size > workflowFileLimit) throw invalid(name + ' 需要 100 MB 以内的非空文件。')
      local.push({ name,file,mime,bytes:info.size })
    } else {
      if (typeof src !== 'string' || !/^https:\/\//i.test(src)) throw invalid(name + ' 的素材不可用。')
      args[name] = src
    }
    clips.push({kind:rule.type, ...(rule.type !== 'image' && {duration:await measureReference(rule.type,file ? {file} : {url:src})})})
  }
  const issue = referenceLimitError(clips,limits)
  if (issue) throw invalid(issue)
  const uploaded = new Map()
  for (const {name,file,mime,bytes} of local) {
    checkAccount()
    if (!uploaded.has(file)) {
      const handle = await open(file,constants.O_RDONLY | constants.O_NOFOLLOW)
      try {
        const stream = handle.createReadStream({autoClose:false})
        let res
        const timeout = AbortSignal.timeout(120000)
        try { res = await fetcher(relay + '/autodl-comfyui/media',{method:'POST',headers:{Authorization:'Bearer ' + key,'content-type':mime,'content-length':String(bytes)},body:stream,duplex:'half',redirect:'error',signal:signal ? AbortSignal.any([signal,timeout]) : timeout}) }
        finally { stream.destroy() }
        if (!res.ok) { await res.body?.cancel(); throw invalid(name + ' 上传失败（' + res.status + '），请检查文件格式和工作流账户。') }
        const data = await res.json()
        if (!/^\/autodl-comfyui\/media\/[a-f0-9]{48}\.[a-z0-9]+$/.test(data.path)) throw invalid('中转站没有返回有效的素材地址。')
        uploaded.set(file,relay + data.path)
      } finally { await handle.close() }
    }
    args[name] = uploaded.get(file)
  }
  return args
}
