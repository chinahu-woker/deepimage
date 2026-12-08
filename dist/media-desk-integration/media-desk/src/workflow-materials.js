import { previewUrl } from './material-mention.js'
import { createHash, randomUUID } from 'node:crypto'
import { constants } from 'node:fs'
import {copyMediaFile,fileDigest} from './media-storage.js'
import { copyFile, link, lstat, mkdtemp, open, readFile, readdir, realpath, rename, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, dirname, extname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { relay } from '../../src/comfyui.js'
import { REFERENCE_SELECTION_LIMITS, REFERENCE_LIMITS, referenceLimitError } from '../../src/reference-limits.js'
import { downloadReference, fitReferenceVideos, measureReference } from './reference-duration.js'
import { MAX_VIDEO_BYTES } from './upload-limits.js'
import { DEFAULT_PROJECT_FOLDERS } from './db/schema.js'

export const workflowMimes = { '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.mp4':'video/mp4', '.webm':'video/webm', '.wav':'audio/wav', '.mp3':'audio/mpeg', '.flac':'audio/flac' }
export const workflowFileLimit = 100 * 1024 * 1024
export const canvasMimes = { ...workflowMimes, '.gif':'image/gif', '.mov':'video/quicktime', '.m4v':'video/mp4','.mkv':'video/x-matroska','.avi':'video/x-msvideo','.mts':'video/mp2t','.m2ts':'video/mp2t', '.m4a':'audio/mp4', '.aac':'audio/aac', '.ogg':'audio/ogg', '.opus':'audio/ogg' }
const assetDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets')
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0,32)
const invalid = message => Object.assign(new Error(message), {status:400})
const kinds = ['image','audio','video']
const canvasMediaFolders = new Set(['assets', 'deepoperation', ...DEFAULT_PROJECT_FOLDERS])

export async function archiveMediaBytes(store,name,data,signal) {
  const file = join(store.filesDir,name)
  const existing = () => lstat(file).catch(error=>{
    if (error.code !== 'ENOENT') throw error
  })
  if (!await existing()) {
    const temporary = file + '.' + randomUUID() + '.part'
    try {
      await writeFile(temporary,data,{flag:'wx',mode:0o600,signal})
      signal?.throwIfAborted()
      await link(temporary,file).catch(error=>{
        if (error.code !== 'EEXIST') throw error
      })
    } finally { await rm(temporary,{force:true}) }
  }
  const saved = await existing()
  if (!saved?.isFile() || saved.size !== data.length || !(await readFile(file,{signal})).equals(data)) {
    throw invalid('素材存档与本次使用的文件不一致。')
  }
  return {src:'media-desk/files/' + name,file,bytes:saved.size,modifiedAt:saved.mtimeMs}
}

export function redactWorkflowRequestText(text, key) {
  const safe = key ? text.split(key).join('[已隐藏]') : text
  return safe.replace(/Bearer\s+\S+/gi, 'Bearer [已隐藏]')
    .replace(/(?:https?:\/\/[^\s"<>/]+)?\/autodl-comfyui\/media\/[^\s"<>]+/gi, '[中转素材]')
}

async function canvasWorkspace(store, item) {
  if (!store.root || !/^[\w-]+$/.test(item.id)) return
  for(const base of [resolve(store.root,'projects'),resolve(store.root,'toonflow','workspaces')]) {
    const dir = join(base,item.id)
    const root = await realpath(dir).catch(e => { if (e.code === 'ENOENT') return null; throw e })
    if (root && root === join(await realpath(base),item.id)) return root
  }
}

async function canvasOutputMaterial(root,item,canvasId,node,outputId,output) {
  const kind = String(output?.dataType || '').toLowerCase(), src = output?.value?.url
  if (!kinds.includes(kind) || typeof src !== 'string' || src.includes('\\')) return
  const parts = src.split('/')
  if (parts.length < 2 || !canvasMediaFolders.has(parts[0]) || parts.some(part => !part || part === '.' || part === '..')) return
  const mime = canvasMimes[extname(src).toLowerCase()]
  if (!mime?.startsWith(kind + '/')) return
  const file = join(root,src)
  if (!file.startsWith(root + sep) || await realpath(file).catch(() => '') !== file) return
  const info = await stat(file).catch(() => null)
  if (!info?.isFile() || !info.size) return
  const id = digest([item.id,canvasId.split('/').join(sep),node.id,src,info.size,info.mtimeMs])
  return { id,nodeId:node.id,outputId,path:src,itemId:item.id,project:item.title,section:'assets',kind,mime,
    title:node.data?.deskLabel || node.data?.label || node.label || basename(src),canvas:canvasId.slice(0,-5),canvasId,
    bytes:info.size,mtimeMs:info.mtimeMs,preview:previewUrl({itemId:item.id,id}),file }
}

export async function pinSelectedCanvasMedia(store,item,target,nodes,kind,{editing = false,library = false,keepBinding = false,analysis = false,
  selectedKinds = [],includeVisuals = false} = {}) {
  const root = await canvasWorkspace(store,item)
  if (!root || await realpath(target.directory).catch(()=>null) !== root) throw invalid('找不到发起消息的项目画布。')
  if (!nodes.length) throw invalid(editing ? '请在原画布选中要剪辑的视频。' : '请在原画布选中要使用的素材。')
  const visual = type=>type === 'image' || type === 'video'
  const accepts = type=>selectedKinds.length ? selectedKinds.includes(type) || includeVisuals && visual(type)
    : kind ? type === kind : library ? kinds.includes(type) : visual(type)
  const rows = []
  for (const node of nodes) {
    const outputs = Object.entries(node.outputs || {}).filter(([,output])=>accepts(String(output?.dataType || '').toLowerCase()))
    if (!outputs.length) {
      if (editing || library || kinds.some(type=>node.type?.startsWith('remote-' + type) && accepts(type))) {
        throw invalid(`「${node.label || node.id}」还没有可引用的素材，请先生成或换一个节点。`)
      }
      continue
    }
    if (editing && outputs.length !== 1) throw invalid(`「${node.label || node.id}」有多个视频输出，请在素材库中选择要剪辑的版本。`)
    for (const [outputId,output] of outputs) {
      if (library) {
        const ext = extname(typeof output.value?.url === 'string' ? output.value.url : '').toLowerCase()
        if (!canvasMimes[ext]?.startsWith(String(output.dataType).toLowerCase() + '/')) {
          throw invalid(`「${node.label || node.id}」的 ${ext || '未知'} 格式暂不能作为创作引用素材，请转换后再保存。`)
        }
      }
      const row = await canvasOutputMaterial(root,item,target.canvasId,node,outputId,output)
      if (!row) throw invalid(`无法读取「${node.label || node.id}」当前显示的素材，请检查画布文件后重试。`)
      rows.push(row)
    }
  }
  if (editing) {
    const clips = []
    for (const row of rows) clips.push(await importCanvasMaterial(store,row,MAX_VIDEO_BYTES))
    return clips
  }
  const unique = [...new Map(rows.map(row=>[row.file,row])).values()]
  const missing = selectedKinds.filter(type=>!unique.some(row=>row.kind === type))
  if (missing.length) throw invalid('选区缺少可用的' + missing.map(type=>({image:'图片',video:'视频',audio:'音频'})[type]).join('、') + '，请重新选择。')
  if (!unique.length) throw invalid('选区没有符合要求的素材，请重新选择。')
  const issue = !library && !analysis && referenceLimitError(unique,{requireDuration:false,requireVisual:!selectedKinds.includes('audio'),limits:REFERENCE_SELECTION_LIMITS})
  if (issue) throw invalid(issue)
  if (!library && !analysis && unique.some(row=>row.bytes > workflowFileLimit)) throw invalid('单个画布参考素材最多 100 MB。')
  if (keepBinding) return rows
  return Promise.all(unique.map(async row=>({...await importCanvasMaterial(store,row,library || analysis ? MAX_VIDEO_BYTES : workflowFileLimit),canvasMediaPath:row.path})))
}

// Only expose actual outputs belonging to saved canvases in this project.
export async function canvasMaterials(store, item, {exportsOnly = false, exactExport, signal, onlyCanvas} = {}) {
  const root = await canvasWorkspace(store,item)
  if (!root) return []
  const rows = []
  const shotsByNode = new Map(Object.entries(item.videoProject?.toonflow?.shots || {})
    .filter(([index,id]) => /^\d+$/.test(index) && typeof id === 'string')
    .map(([index,id]) => [id,Number(index)]))
  async function* documents(folder='') {
    signal?.throwIfAborted()
    for (const entry of await readdir(join(root,folder),{withFileTypes:true})) {
      const name = join(folder,entry.name)
      if (entry.isDirectory() && !entry.name.startsWith('.') && !['assets','deepoperation','node_modules'].includes(entry.name)) yield* documents(name)
      else if (entry.isFile() && /\.json$/i.test(name)) yield name
    }
  }
  if(onlyCanvas && (!/\.json$/i.test(onlyCanvas) || onlyCanvas.includes('\\') || onlyCanvas.split('/').some(part=>!part || part==='.' || part==='..')))return []
  for await (const name of onlyCanvas ? [onlyCanvas] : documents()) {
    signal?.throwIfAborted()
    const canvasId = name.split(sep).join('/')
    if (exactExport && exactExport.canvasId !== canvasId || onlyCanvas && onlyCanvas !== canvasId) continue
    const path = join(root,name)
    if(onlyCanvas && await realpath(path).catch(()=>null) !== path)continue
    const info = await stat(path).catch(() => null)
    if (!info?.isFile() || info.size > 32 * 1024 * 1024) continue
    let canvas
    try { canvas = JSON.parse(await readFile(path,'utf8')) } catch { continue }
    if (!canvas.toonflowCanvas || !Array.isArray(canvas.nodes)) continue
    for (const node of canvas.nodes) for (const [outputId, output] of Object.entries(node.data?.outputs || {})) {
      signal?.throwIfAborted()
      const kind = String(output?.dataType || '').toLowerCase(), src = output?.value?.url
      const marker = node.data?.freeCutExport
      const belongs = exactExport
        ? node.id === exactExport.id && marker?.editorId === exactExport.editorId &&
          marker.sourceCanvas === canvasId && marker.revision === exactExport.revision &&
          (exactExport.subtitleMode !== 'sidecar' || Object.hasOwn(marker,'subtitle'))
        : /^creative-cut-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(marker?.editorId)
      const freeCutExport = node.type === 'remote-videoNode' && outputId === 'video' && kind === 'video' &&
        /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(node.id) && src === `assets/${node.id}/成片.mp4` &&
        belongs && marker
      if (exportsOnly && !freeCutExport) continue
      const row = await canvasOutputMaterial(root,item,canvasId,node,outputId,output)
      if (!row) continue
      const prefix = 'desk-' + item.id + '-shot-'
      const shot = node.id?.startsWith(prefix) && /^(?:image|video)-(\d+)$/.exec(node.id.slice(prefix.length))
      const shotIndex = shot ? Number(shot[1]) : shotsByNode.get(node.id)
      rows.push({ ...row, ...(shotIndex >= 0 && {shotIndex}),
        ...(exportsOnly && {freeCutExport:{editorId:freeCutExport.editorId,sourceCanvas:freeCutExport.sourceCanvas,
          revision:freeCutExport.revision,exportedAt:freeCutExport.exportedAt,
          ...(['full','marked'].includes(freeCutExport.exportRange) && {exportRange:freeCutExport.exportRange}),
          ...(Object.hasOwn(freeCutExport,'subtitle') && {subtitle:freeCutExport.subtitle}),
          ...(typeof freeCutExport.sequenceName === 'string' && freeCutExport.sequenceName.length <= 100 && {sequenceName:freeCutExport.sequenceName})}}),
      })
    }
  }
  return rows
}
export function visibleMaterial({file, path, bytes, mtimeMs, ...row}) {
  const suffix = extname((row.src || '').split(/[?#]/)[0]).toLowerCase()
  const mime = row.mime || workflowMimes[suffix]
  return mime ? {...row,mime} : row
}

export async function importCanvasMaterial(store,row,limit = workflowFileLimit) {
  if (!row.file) return row
  const file = 'canvas-' + row.id + extname(row.file).toLowerCase()
  const dest = join(store.filesDir,file), tmp = dest + '.' + randomUUID() + '.part'
  if (!(await stat(dest).catch(() => null))?.isFile()) {
    const before = await stat(row.file)
    const unchanged = info=> info.size === row.bytes && info.mtimeMs === row.mtimeMs
    if (before.size > limit) throw invalid(limit === MAX_VIDEO_BYTES ? '素材大小无效。' : '单个工作流素材最多 100 MB。')
    if (!unchanged(before)) throw invalid('画布素材已更新，请重新选择。')
    try {
      await copyMediaFile(row.file,tmp)
      if (!unchanged(await stat(row.file))) throw invalid('画布素材已更新，请重新选择。')
      await rename(tmp,dest)
    }
    finally { await rm(tmp,{force:true}) }
  }
  return {...visibleMaterial(row),src:'media-desk/files/' + file}
}

// Resolve only the outputs belonging to the versions admitted with this turn.
export async function pinnedCanvasReferences(store,item,objects,references,selection) {
  const selected=references.filter(ref=>ref.sourceType === 'node' && ref.canvasId && ref.nodeId)
  if(!selected.length)return []
  const root=await canvasWorkspace(store,item)
  if(!root)throw invalid('找不到原画布的素材目录。')
  const materials=new Map()
  for(const ref of selected) {
    const {snapshot}=objects.read(item.id,ref.resourceId,ref.versionId)
    const outputs=snapshot.data?.outputs || {}
    const observed=selection?.canvasId===ref.canvasId ? selection.selectedMediaOutputs?.find(row=>row.nodeId===ref.nodeId) : undefined
    const version=observed?.versionId ?? (selection?.canvasId===ref.canvasId && selection.selectedNodeIds?.length===1 && selection.selectedNodeIds[0]===ref.nodeId ? selection.selectedVersionId : undefined)
    const currentVersion=snapshot.type==='remote-comfyuiWorkflowNode' ? snapshot.data?.workflowHistoryActiveId ?? snapshot.data?.workflowOutputId : snapshot.data?.videoHistoryActiveId
    if((version && version!==currentVersion) || observed?.outputs?.some(row=>outputs[row.id]?.dataType!==row.dataType || outputs[row.id]?.value?.url!==row.path))
      throw invalid('「'+ref.title+'」在发送时切换了版本，请重新选择。')
    for(const media of snapshot.media || []) {
      const entry=Object.entries(outputs).find(([,output])=>output?.value?.url===media.path)
      if(!entry)continue
      const [outputId,output]=entry
      const row=await canvasOutputMaterial(root,item,ref.canvasId,{id:ref.nodeId,label:ref.title},outputId,output)
      if(!row || !media.sha256)throw invalid('无法读取原画布素材「'+ref.title+'」。')
      if(materials.has(row.id))continue
      if(await fileDigest(row.file)!==media.sha256)throw invalid('画布素材「'+ref.title+'」已更新，请重新选择。')
      const stored=await importCanvasMaterial(store,row,MAX_VIDEO_BYTES)
      if(await fileDigest(join(store.filesDir,stored.src.split('/').at(-1)))!==media.sha256)
        throw invalid('素材归档与选中的画布版本不一致。')
      materials.set(row.id,stored)
    }
  }
  return [...materials.values()]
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

export function bindCanvasWorkflowMaterials(fields,inputs,refs,{allowLocalSlots = false} = {}) {
  const result = {...inputs}
  const used = new Set(Object.values(inputs).map(value=>value?.materialId))
  for (const kind of kinds) {
    const remaining = refs.filter(ref=>ref.kind === kind && !used.has(ref.id))
    if (!remaining.length) continue
    const slots = Object.entries(fields).filter(([field,rule])=>rule.type === kind && result[field] === undefined)
    slots.sort(([a,left],[b,right])=>Number(Boolean(right.required))-Number(Boolean(left.required)) || a.localeCompare(b,undefined,{numeric:true}))
    const required = slots.filter(([,rule])=>rule.required)
    const unambiguous = slots.length <= 1 || slots.every(([field,rule])=>/_\d+$/.test(field) || allowLocalSlots && rule.local)
    const choices = unambiguous ? slots : remaining.length === 1 && required.length === 1 ? required : []
    const assigned = new Map()
    const occupied = new Map()
    // Leave existing assignments in place where possible. Reassign a previous
    // slot only when that is needed to use another compatible reference.
    function match(slot,seen) {
      const [field,rule] = slot
      const available = remaining.filter(ref=>!ref.mime || !rule.accept_types?.length || rule.accept_types.includes(ref.mime))
        .sort((left,right)=>Number(occupied.has(left.id))-Number(occupied.has(right.id)))
      for (const ref of available) {
        if (seen.has(ref.id)) continue
        seen.add(ref.id)
        const previous = occupied.get(ref.id)
        if (previous && !match(previous,seen)) continue
        occupied.set(ref.id,slot)
        assigned.set(field,{materialId:ref.id})
        return true
      }
      return false
    }
    for (const slot of choices) match(slot,new Set())
    const extra = remaining.find(ref=>!occupied.has(ref.id))
    if (extra) throw invalid('「' + extra.title + '」无法匹配输入，请在该工作流节点指定输入或调整素材。')
    Object.assign(result,Object.fromEntries(assigned))
  }
  return result
}

export async function uploadWorkflowMedia({ key, mime, bytes, body, signal, fetcher = fetch }) {
  const buffered = Buffer.isBuffer(body)
  // Let fetch frame fixed-size buffers. The Harness dispatcher can reject a
  // manually supplied Content-Length for this body type.
  const headers = { Authorization:'Bearer ' + key, 'content-type':mime, ...(!buffered && { 'content-length':String(bytes) }) }
  const submit = () => fetcher(relay + '/autodl-comfyui/media', { method:'POST', redirect:'error',
    headers, body, ...(!buffered && { duplex:'half' }), signal:signal ? AbortSignal.any([signal, AbortSignal.timeout(120000)]) : AbortSignal.timeout(120000) })
  let res
  try {
    try { res = await submit() }
    catch (error) {
      signal?.throwIfAborted()
      if (!buffered || error.name === 'TimeoutError' || error.cause?.code === 'UND_ERR_INVALID_ARG') throw error
      res = await submit()
    }
  } catch (error) {
    signal?.throwIfAborted()
    throw Object.assign(new Error('参考素材上传中转站失败，生成任务未提交。请检查网络后重试。', {cause:error}), {status:502})
  }
  if (!res.ok) {
    const detail = await res.json().catch(() => ({}))
    const message = typeof detail.error === 'string' ? redactWorkflowRequestText(detail.error, key).slice(0, 160) : ''
    throw invalid('参考素材上传失败（' + res.status + '）。' + (message || '请检查文件格式和工作流账户。'))
  }
  const data = await res.json()
  if (!/^\/autodl-comfyui\/media\/[a-f0-9]{48}\.[a-z0-9]+$/.test(data.path)) throw invalid('中转站没有返回有效的素材地址。')
  return relay + data.path
}

async function archiveWorkflowInput(store,upload,signal) {
  const {name,file,mime,bytes,mtimeMs,reference,trimmed,duration,extension,linked} = upload
  let data = upload.data
  if (!data) {
    const handle = await open(file,constants.O_RDONLY | constants.O_NOFOLLOW)
    try {
      const before = await handle.stat()
      if (before.size !== bytes || before.mtimeMs !== mtimeMs) throw invalid(name + ' 的参考素材已变化，请重新确认。')
      data = await handle.readFile({signal})
      if (data.length !== bytes || (await handle.stat()).mtimeMs !== mtimeMs) throw invalid(name + ' 的参考素材已变化，请重新确认。')
    } finally { await handle.close() }
  }
  const suffix = trimmed ? '.mp4' : extension || extname(file).toLowerCase()
  const filename = 'workflow-reference-' + createHash('sha256').update(data).digest('hex') + suffix
  const {file:archive,...saved} = await archiveMediaBytes(store,filename,data,signal)
  return {file:archive,source:{...reference,...saved,location:'project',mimeType:mime,workflowArchive:true,
    ...(linked && {linked:true,title:reference.title + ' · 链接存档',origin:undefined}),
    ...(trimmed && {trimmed:true,duration,title:reference.title + ' · 实际参考片段',origin:undefined})}}
}

async function linkedMediaType(file,kind) {
  const head = Buffer.alloc(1024)
  const handle = await open(file,'r')
  let bytes
  try { bytes = head.subarray(0,(await handle.read(head)).bytesRead) }
  finally { await handle.close() }
  const ascii = (offset,text)=>bytes.toString('ascii',offset,offset + text.length) === text
  if (bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'))) return 'image/png'
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'image/jpeg'
  if (ascii(0,'RIFF') && ascii(8,'WEBP')) return 'image/webp'
  if ((ascii(0,'RIFF') || ascii(0,'RF64')) && ascii(8,'WAVE')) return 'audio/wav'
  if (ascii(0,'fLaC')) return 'audio/flac'
  if (ascii(0,'ID3') || bytes[0] === 255 && (bytes[1] & 224) === 224) return 'audio/mpeg'
  if (kind !== 'audio' && ascii(4,'ftyp') && !ascii(8,'qt  ')) return 'video/mp4'
  if (kind !== 'audio' && bytes.subarray(0,4).equals(Buffer.from('1a45dfa3','hex')) && bytes.includes('webm')) return 'video/webm'
}

export async function prepareWorkflowInputs(options) {
  const workspace = {}
  try { return await prepareWorkflowMedia(options,workspace) }
  finally { if (workspace.path) await rm(workspace.path,{recursive:true,force:true}) }
}

async function prepareWorkflowMedia({store, spec, inputs, rows, key, fetcher, checkAccount, signal, uploadLocal, sourceManifest},workspace) {
  const args = {...inputs}, local = [], clips = []
  const videos = []
  const directLinks = new Map()
  const limits = {requireVisual: Object.values(spec.fields).some(r => ['image','video'].includes(r.type))}
  if (!uploadLocal) {
    const inputs = Object.keys(args).map(name=>({kind:spec.fields[name].type})).filter(row=>kinds.includes(row.kind))
    const issue = referenceLimitError(inputs,{...limits,requireDuration:false})
    if (issue) throw invalid(issue)
  }
  for (const [name,value] of Object.entries(args)) {
    const rule = spec.fields[name]
    if (!kinds.includes(rule.type)) continue
    const row = typeof value === 'object' ? rows.find(r => r.id === value.materialId) : null
    if (typeof value === 'object' && (!row || row.kind !== rule.type)) throw invalid(name + ' 的素材已失效或类型不匹配，请重新选择。')
    const src = row ? row.src : value
    const origin = row?.origin || (row?.nodeId && {source:row.nodeId,sourceHandle:row.outputId,path:row.path,canvasId:row.canvasId})
    const title = typeof row?.title === 'string' && row.title || '链接素材'
    const reference = {field:name,kind:rule.type,title:redactWorkflowRequestText(title,key).slice(0,180),
      ...(origin && {origin})}
    let file = row?.file
    if (!file && typeof src === 'string') {
      const match = /^\/?media-desk\/(files|assets)\/([\w.-]+\.[\w]+)$/.exec(src)
      if (match) file = join(match[1] === 'files' ? store.filesDir : assetDir,match[2])
    }
    let upload, downloaded
    if (file) {
      const mime = (uploadLocal ? canvasMimes : workflowMimes)[extname(file).toLowerCase()]
      if (!mime?.startsWith(rule.type + '/') || (rule.accept_types?.length && !rule.accept_types.includes(mime))) throw invalid(name + ' 不支持此文件格式。')
      if (await realpath(file).catch(() => null) !== await realpath(dirname(file)).then(dir => join(dir,basename(file)))) throw invalid(name + ' 文件不可用。')
      const info = await stat(file)
      if (!info.isFile() || !info.size || info.size > workflowFileLimit) throw invalid(name + ' 需要 100 MB 以内的非空文件。')
      const expectedTime = row?.mtimeMs ?? row?.modifiedAt
      if (expectedTime != null && (info.size !== row.bytes || info.mtimeMs !== expectedTime)) {
        throw invalid(name + ' 的画布素材已更新，请重新预览工作流。')
      }
      upload = {name,file,mime,bytes:info.size,mtimeMs:info.mtimeMs,reference}
      local.push(upload)
    } else {
      if (uploadLocal) throw invalid(name + ' 需要项目中的本地文件，请先导入素材。')
      if (typeof src !== 'string' || !/^https:\/\//i.test(src)) throw invalid(name + ' 的素材不可用。')
      args[name] = src
      if (sourceManifest) {
        checkAccount()
        workspace.path ||= await mkdtemp(join(tmpdir(),'dop-workflow-reference-'))
        downloaded = join(workspace.path,randomUUID())
        let metadata
        try { metadata = await downloadReference(rule.type,src,downloaded,signal,{httpsOnly:true}) }
        catch (error) {
          signal?.throwIfAborted()
          if (error.status === 413) throw error
          throw invalid(`无法读取「${reference.title}」的 HTTPS 素材，请检查链接有效期或上传原文件。`)
        }
        const info = await stat(downloaded)
        if (!info.size) throw invalid(`「${reference.title}」的 HTTPS 素材文件为空。`)
        const mime = await linkedMediaType(downloaded,rule.type)
        const extension = Object.keys(workflowMimes).find(suffix=>workflowMimes[suffix] === mime)
        if (mime && !mime.startsWith(rule.type + '/') ||
            rule.type === 'image' && !mime && !metadata.mimeType.startsWith('image/')) {
          throw invalid(`「${reference.title}」未返回所选类型的媒体文件。`)
        }
        if (extension && (!rule.accept_types?.length || rule.accept_types.includes(mime))) {
          upload = {name,file:downloaded,mime,extension,bytes:info.size,mtimeMs:info.mtimeMs,linked:true,reference}
          local.push(upload)
        } else {
          // Some workflows can read a public format the shared upload service cannot stage.
          directLinks.set(name,{...reference,origin:undefined,linked:true,direct:true,host:metadata.url.hostname})
        }
      }
    }
    if (uploadLocal) continue
    const localFile = file || downloaded
    const source = localFile ? {file:localFile} : {url:src}
    const entry = {kind:rule.type, ...(rule.type !== 'image' && {duration:await measureReference(rule.type,source,signal)})}
    clips.push(entry)
    if (entry.kind === 'video') videos.push({name,entry,source,upload,rule,reference})
  }
  for (const [{name,entry,upload,rule,reference}, prepared] of await fitReferenceVideos(videos,REFERENCE_LIMITS.seconds,signal)) {
    if (rule.accept_types?.length && !rule.accept_types.includes('video/mp4')) throw invalid(name + ' 不支持自动截取后的 MP4 格式。')
    if (prepared.data.length > workflowFileLimit) throw invalid(name + ' 自动截取后的文件超过 100 MB。')
    entry.duration = prepared.duration
    const trimmed = {name,data:prepared.data,mime:'video/mp4',bytes:prepared.data.length,trimmed:true,duration:prepared.duration,reference}
    directLinks.delete(name)
    if (upload) Object.assign(upload,trimmed)
    else local.push(trimmed)
  }
  const issue = !uploadLocal && referenceLimitError(clips,limits)
  if (issue) throw invalid(issue)
  const uploaded = new Map()
  const snapshots = new Map()
  for (const upload of local) {
    checkAccount()
    const {name,mime,bytes,data} = upload
    let {file} = upload
    if (sourceManifest) {
      const prior = !data && snapshots.get(file)
      const archived = prior || await archiveWorkflowInput(store,upload,signal)
      if (!data && !prior) snapshots.set(file,archived)
      const {field,kind,title,origin} = upload.reference
      sourceManifest.push({...archived.source,field,kind,
        title:upload.linked || upload.trimmed ? archived.source.title : title,...(!upload.linked && !upload.trimmed && {origin})})
      file = archived.file
    }
    if (data) args[name] = await uploadWorkflowMedia({key,mime,bytes,body:data,signal,fetcher})
    else if (!uploaded.has(file) && uploadLocal) uploaded.set(file,await uploadLocal({file,mime,bytes},signal))
    else if (!uploaded.has(file)) {
      const handle = await open(file,constants.O_RDONLY | constants.O_NOFOLLOW)
      try {
        const stream = handle.createReadStream({autoClose:false})
        try { uploaded.set(file, await uploadWorkflowMedia({ key, mime, bytes, body:stream, signal, fetcher })) }
        finally { stream.destroy() }
      } finally { await handle.close() }
    }
    if (!data) args[name] = uploaded.get(file)
  }
  if (sourceManifest) sourceManifest.push(...directLinks.values())
  return args
}
