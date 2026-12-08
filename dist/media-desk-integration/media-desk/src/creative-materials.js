import { canvasMaterials, importCanvasMaterial } from './workflow-materials.js'
import { createHash } from 'node:crypto'
import { constants } from 'node:fs'
import { open } from 'node:fs/promises'
import { isIP } from 'node:net'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertPublicUrl } from './harvest.js'
import { directMediaKind, projectOriginalMedia } from './project-board.js'
import { getShotVideoVersions } from './video-versions.js'
import { documentReferenceError, referenceChangeError, referenceLimitError, REFERENCE_SELECTION_LIMITS, selectionLimitError } from '../../src/reference-limits.js'
import { measureReference } from './reference-duration.js'
import { DOCUMENT_TYPES, MAX_DOCUMENT_TEXT } from './upload-limits.js'

const ASSETS_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets')
const MAX_IMAGE_BYTES = 8 * 1024 * 1024
const MAX_INLINE_BYTES = 24 * 1024 * 1024
const IMAGE_TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif' }
const VIDEO_EXTENSIONS = new Set(['.mp4', '.webm', '.mov', '.m4v'])
const AUDIO_EXTENSIONS = new Set(['.mp3', '.wav', '.m4a', '.aac', '.ogg', '.flac', '.opus', '.pcm'])
const VIDEO_AUDIO_TYPES = { '.mp3': 'audio/mp3', '.wav': 'audio/wav' }

const trim = (value, limit) => typeof value === 'string' ? value.trim().slice(0, limit) : ''
export const localAsset = src => /^\/?media-desk\/(assets|files)\/([\w.-]+)$/.exec(src || '')
export const isGenerationMaterial = row => ['image','video','audio'].includes(row?.kind)
export function projectMaterialFile(store, src) {
  const local = localAsset(src)
  if (local) return { root:local[1] === 'files' ? store.filesDir : ASSETS_DIR, name:local[2] }
}

function materialSource(raw, kind) {
  const src = trim(raw, 2049)
  if (!src || src.length > 2048) return undefined
  const local = localAsset(src)
  if (local) {
    const ext = extname(local[2]).toLowerCase()
    const valid = kind === 'text' ? Object.hasOwn(DOCUMENT_TYPES, ext) : kind === 'image' ? Boolean(IMAGE_TYPES[ext]) : kind === 'video' ? VIDEO_EXTENSIONS.has(ext) : kind === 'audio' && AUDIO_EXTENSIONS.has(ext)
    return valid ? `media-desk/${local[1]}/${local[2]}` : undefined
  }
  let url
  try { url = new URL(src) } catch { return undefined }
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return undefined
  const hostname = url.hostname.replace(/^\[|\]$/g, '').replace(/\.$/, '')
  if (!hostname.includes('.') || hostname.endsWith('.localhost') || hostname.endsWith('.local') || isIP(hostname)) return undefined
  return url.href
}

export function itemMaterials(item) {
  const results = []
  const project = trim(item.title, 160) || '未命名项目'
  const add = (slot, kind, label, { src, text, versionId, truncated, poster, librarySourceId,libraryPath,sourceProject } = {}, section = kind === 'text' ? 'documents' : 'assets', shotIndex) => {
    if (!['image', 'video', 'audio', 'text', 'link'].includes(kind)) return
    const source = materialSource(src, kind)
    const preview = kind === 'video' && materialSource(poster, 'image')
    const content = trim(text, MAX_DOCUMENT_TEXT)
    if (!source && !content) return
    const title = trim(label, 180) || project
    const id = createHash('sha256').update(JSON.stringify([item.id, slot, source, content, versionId])).digest('hex').slice(0, 32)
    results.push({ id, itemId: item.id, project, kind, title, section, ...(shotIndex !== undefined ? { shotIndex } : {}), ...(source ? { src: source } : {}), ...(preview && { preview }), ...(content ? { text: content } : {}), ...(truncated ? { truncated: true } : {}), ...(versionId ? { versionId } : {}), ...(librarySourceId && {librarySourceId,libraryPath}),...(sourceProject && {sourceProject}) })
  }

  const original = projectOriginalMedia(item)
  if (['image', 'video', 'audio'].includes(item.kind)) add('original', item.kind, '原始素材', original)
  else if (original?.src) add('preview', 'image', '原始封面', original)
  add('brief', 'text', '创作简报', { text: item.body })
  add('source', directMediaKind(item.url), '原始链接', { src: item.url })
  for (const material of item.materials || []) {
    if (material) add(material.sourceProject ? JSON.stringify(['project-source',material.sourceProject.id,material.sourceProject.materialId,material.sourceProject.revision])
      : material.libraryPath ? 'library:' + material.libraryPath : 'attached',
      material.kind === 'link' ? directMediaKind(material.src) : material.kind, material.title, material)
  }
  for (const run of item.workflowRuns || []) for (const output of run.outputs || []) add('workflow-' + output.id, output.kind, output.title, output)
  add('script', 'text', '脚本', { text: item.drafts?.script?.text })
  add('article-draft', 'text', '文章草稿', { text: item.drafts?.article?.text })
  for (const run of item.creativeRuns || []) for (const copy of run.campaign?.savedCopy || []) {
    add('campaign-' + run.id + '-' + copy.platform,'text',`发布文案 · ${copy.platform} · ${copy.title}`,{text:copy.body})
  }
  const production = item.production
  if (production) {
    add('article', 'text', '成稿', { text: production.article })
    add('cover', 'image', '成稿封面', production.cover || undefined)
    for (const [index, image] of (production.images || []).entries()) {
      if (image?.src) add('illustration', 'image', image.caption || `配图 ${index + 1}`, image)
    }
    for (const [index, shot] of (production.shots || []).entries()) {
      if (shot?.src) add('storyboard-image', 'image', `第 ${index + 1} 镜分镜图`, shot, 'shots', index)
    }
  }
  for (const [index, shot] of (item.videoProject?.shots || []).entries()) {
    const description = [shot.visual, shot.voice, shot.prompt].filter(Boolean).join('\n')
    add(`shot-document-${index}`, 'text', `第 ${index + 1} 镜 · 分镜文档`, { text: description }, 'shots', index)
    const versions = getShotVideoVersions(shot)
    for (const [versionIndex, version] of versions.entries()) {
      if (!version?.src || (version.status && version.status !== 'ready')) continue
      const versionLabel = versions.length > 1 ? ` · 版本 ${versionIndex + 1}` : ''
      add(`video-shot-${index}`, 'video', `第 ${index + 1} 镜${versionLabel}`, { src: version.src, poster: version.poster, versionId: version.id || version.versionId }, 'shots', index)
    }
  }
  return results
}

export function withShotPreviews(rows, canvas) {
  const images = new Map(canvas.filter(row => row.kind === 'image' && Number.isInteger(row.shotIndex) && (row.preview || row.src))
    .map(row => [row.itemId + ':' + row.shotIndex, row.preview || row.src]))
  return rows.map(row => {
    const preview = row.kind === 'text' && Number.isInteger(row.shotIndex) && images.get(row.itemId + ':' + row.shotIndex)
    return preview ? { ...row, preview } : row
  })
}

export function listCreativeMaterials(state, itemId) {
  const current = state.items.find(item => item.id === itemId)
  const items = [...(current ? [current] : []), ...state.items.filter(item => item.id !== itemId)]
  const selected = new Set((current?.creativeReferences || []).map(row => row.id))
  const unique = new Map()
  for (const item of items) {
    for (const material of itemMaterials(item)) {
      if (!selected.has(material.id)) unique.set(material.id, material)
    }
  }
  return [...unique.values()]
}

const timed = row => row.kind === 'video' || row.kind === 'audio'
const badSelection = message => Object.assign(new Error(message), { status: 400 })
const changedSelection = () => Object.assign(new Error('项目的素材引用已更新，请重新打开素材选择。'), { status: 409 })

async function durationOf(store, row) {
  const local = localAsset(row.src)
  const source = local ? { file: join(local[1] === 'files' ? store.filesDir : ASSETS_DIR, local[2]) } : { url: row.src }
  return measureReference(row.kind, source)
}

const validIds = value => Array.isArray(value) && value.every(id => typeof id === 'string' && /^[a-f\d]{32}$/.test(id))

function selectedMaterials(state, itemId, ids, canvas = []) {
  const item = state.items.find(row => row.id === itemId)
  if (!item) throw Object.assign(new Error('找不到这个创作项目。'), { status: 404 })
  const existing = item.creativeReferences || []
  if (!ids.length) return { item, existing, rows: [] }
  const available = new Map([...canvas, ...listCreativeMaterials(state, itemId), ...existing].map(row => [row.id, row]))
  const rows = ids.map(id => {
    const row = available.get(id)
    if (!row) throw Object.assign(new Error('这份素材已更新，请重新选择。'), { status: 409 })
    return row
  })
  return { item, rows, existing }
}

function uniqueMaterialIds(materialIds) {
  if (!validIds(materialIds)) throw badSelection('引用素材编号无效。')
  return [...new Set(materialIds)]
}

async function measuredSelection(store, rows) {
  const issue = selectionLimitError(rows, { requireDuration: false, limits:REFERENCE_SELECTION_LIMITS })
  if (issue) throw badSelection(issue)
  const selected = []
  for (const row of rows) {
    selected.push(timed(row) && !(row.duration > 0) ? { ...row, duration: await durationOf(store, row) } : row)
  }
  const error = selectionLimitError(selected,{limits:REFERENCE_SELECTION_LIMITS})
  if (error) throw badSelection(error)
  return selected
}

async function selectedCanvas(store, state, itemId, ids, fileLimit) {
  const item = state.items.find(row => row.id === itemId)
  if (!item || !ids.length) return []
  const known = new Set([...listCreativeMaterials(state,itemId), ...(item.creativeReferences || [])].map(row => row.id))
  if (ids.every(id => known.has(id))) return []
  const rows = (await canvasMaterials(store,item)).filter(row => ids.includes(row.id))
  return Promise.all(rows.map(row => importCanvasMaterial(store,row,fileLimit)))
}

export async function turnMaterials(store, state, itemId, materialIds, {fileLimit} = {}) {
  const ids = uniqueMaterialIds(materialIds)
  const {rows} = selectedMaterials(state,itemId,ids,await selectedCanvas(store,state,itemId,ids,fileLimit))
  const issue = documentReferenceError(rows)
  if (issue) throw badSelection(issue)
  const hasShotDocument = rows.some(row => row.kind === 'text' && row.itemId === itemId && Number.isInteger(row.shotIndex))
  const previews = hasShotDocument ? await canvasMaterials(store,state.items.find(row => row.id === itemId)) : []
  return withShotPreviews(rows,previews)
}

export async function generationMaterials(store, state, itemId, materialIds, pinned = []) {
  const ids = uniqueMaterialIds(materialIds)
  if (ids.length > REFERENCE_SELECTION_LIMITS.media) throw badSelection(`图像、视频和音频合计最多 ${REFERENCE_SELECTION_LIMITS.media} 个。`)
  const known = new Map(pinned.map(row=>[row.id,row]))
  const fresh = await turnMaterials(store,state,itemId,ids.filter(id=>!known.has(id)))
  for (const row of fresh) known.set(row.id,row)
  const rows = ids.map(id=>known.get(id))
  if (rows.some(row=>!isGenerationMaterial(row) || !row.src)) throw badSelection('生成引用只能选择已保存的图片、视频或音频。')
  const error = referenceLimitError(rows.map(({kind})=>({kind})),{requireDuration:false,requireVisual:false,limits:REFERENCE_SELECTION_LIMITS})
  if (error) throw badSelection(error)
  return rows
}

export async function setCreativeReferences(store, itemId, materialIds, expectedIds) {
  const ids = uniqueMaterialIds(materialIds)
  if (expectedIds !== undefined && !validIds(expectedIds)) throw badSelection('引用素材编号无效。')
  const canvas = await selectedCanvas(store,await store.read(),itemId,ids)
  const select = state => selectedMaterials(state, itemId, ids, canvas)
  const sameIds = (a, b) => a.length === b.length && a.every((id, i) => id === b[i])
  const { rows, existing } = select(await store.read())
  const before = existing.map(row => row.id)
  if (expectedIds && !sameIds(expectedIds, before)) throw changedSelection()
  const removal = ids.length < before.length && ids.every(id => before.includes(id))
  const error = referenceChangeError(existing, rows, removal,{limits:REFERENCE_SELECTION_LIMITS})
  if (error) throw badSelection(error)
  const measuredRows = removal ? rows : await measuredSelection(store, rows)
  const measured = new Map(measuredRows.filter(timed).map(row => [row.id, row.duration]))
  return store.mutate('更新创作引用', state => {
    const current = select(state)
    if (!sameIds(current.existing.map(row => row.id), before)) throw changedSelection()
    current.item.creativeReferences = current.rows.map(row => measured.has(row.id) ? { ...row, duration: measured.get(row.id) } : row)
    return state
  })
}

export function creativeMaterialContext(item, { limit = 12000, includeDocuments = false } = {}) {
  let remaining = limit
  const rows = [...(item?.creativeReferences || [])]
  if (includeDocuments) {
    const selected = new Set(rows.map(row => row.src))
    rows.push(...(item?.materials || []).filter(row => row.kind === 'text' && !selected.has(row.src)))
  }
  return rows.map(row => {
    const text = trim(row.text, Math.max(0, remaining))
    remaining -= text.length
    return { kind: row.kind, title: row.title, project: row.project, ...(row.kind === 'link' && row.src ? { url: row.src } : {}), ...(text ? { text } : {}) }
  })
}

export function storyboardDocuments(rows) {
  const documents = rows.filter(row=>row.kind === 'text')
  let remaining = 12000
  return documents.map((row,index)=>{
    const source = row.text?.trim()
    if (!source) throw badSelection(`未从「${row.title}」读取到正文。请重新上传可提取文本的文档，或粘贴要使用的段落。`)
    const text = source.slice(0,Math.min(MAX_DOCUMENT_TEXT,Math.floor(remaining / (documents.length - index))))
    remaining -= text.length
    return {title:row.title,text,truncated:Boolean(row.truncated || text.length < source.length)}
  })
}

export async function admitHarnessMaterials(store, uploads, sessionId, rows, signal) {
  return materialFileBlocks(store,rows,signal,async (name,data) => {
    if (!uploads?.uploadStream) throw new Error('当前 Harness 无法接收所选附件。')
    const {receiptId}=await uploads.uploadStream({sessionId,data,name,signal})
    return {type:'file',receiptId}
  })
}

export async function studioFileBlocks(store,attachments,rows,signal) {
  return materialFileBlocks(store,rows,signal,async (name,data) => {
    if (!attachments?.saveFileStream) throw new Error('创作模型的附件存储尚未就绪。')
    return {type:'file',attachment:await attachments.saveFileStream({data,name,signal})}
  })
}

async function materialFileBlocks(store,rows,signal,makeBlock) {
  const parts = []
  const seen = new Set()
  for (const row of rows || []) {
    const local = localAsset(row.src)
    if (!local || !extname(local[2]) || seen.has(row.src)) continue
    seen.add(row.src)
    const path = join(local[1] === 'files' ? store.filesDir : ASSETS_DIR, local[2])
    const file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK)
    try {
      if (!(await file.stat()).isFile()) throw new Error('所选素材不是可读取的文件。')
      const suffix = extname(local[2])
      const title = row.title || local[2]
      const name = title.toLowerCase().endsWith(suffix.toLowerCase()) ? title : title + suffix
      const stream = file.createReadStream({ autoClose: false, signal })
      try {
        parts.push(await makeBlock(name,stream))
      } finally { stream.destroy() }
    } finally { await file.close() }
  }
  return parts
}

export function sniffImage(data) {
  if (data.length > 8 && data.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return 'image/png'
  if (data.length > 3 && data[0] === 0xff && data[1] === 0xd8) return 'image/jpeg'
  if (data.length > 12 && data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP') return 'image/webp'
  if (data.length > 6 && ['GIF87a', 'GIF89a'].includes(data.toString('ascii', 0, 6))) return 'image/gif'
  return null
}

async function loadLocalMedia(store, local, types, limit) {
  const path = join(local[1] === 'files' ? store.filesDir : ASSETS_DIR, local[2])
  const mediaType = types[extname(path).toLowerCase()]
  if (!mediaType) throw new Error('文件格式不受支持。')
  let file
  try {
    file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK)
    const info = await file.stat()
    if (!info.isFile() || !info.size) throw new Error('文件为空或不可读取。')
    if (info.size > limit) throw new Error(`请选择 ${limit / 1024 / 1024} MB 以内的文件。`)
    const data = Buffer.alloc(info.size + 1)
    let bytesRead = 0
    while (bytesRead < data.length) {
      const part = await file.read(data, bytesRead, data.length - bytesRead, bytesRead)
      if (!part.bytesRead) break
      bytesRead += part.bytesRead
    }
    if (bytesRead !== info.size) throw new Error('文件已变化，请重试。')
    return { data: data.subarray(0, bytesRead), mediaType }
  } catch (error) {
    if (['ENOENT', 'ELOOP', 'EACCES'].includes(error.code)) throw new Error('文件不可用，请重新选择。')
    throw error
  } finally {
    await file?.close()
  }
}

async function loadImage(store, local) {
  const image = await loadLocalMedia(store, local, IMAGE_TYPES, MAX_IMAGE_BYTES)
  if (sniffImage(image.data) !== image.mediaType) throw new Error('图片内容与格式不符。')
  return image
}

function referenceError(reference, error) {
  return Object.assign(new Error(`参考素材「${reference.title}」${error.message}`), { status: 400, definiteRejection: true })
}

export async function loadCreativeReferenceImage(store, item) {
  const selected = item?.creativeReferences?.find(row => row.kind === 'image' && localAsset(row.src))
  if (!selected) return null
  try {
    return await readCreativeReferenceImage(store, selected)
  } catch (error) {
    throw referenceError(selected, error)
  }
}

export async function readCreativeReferenceImage(store, row) {
  const local = localAsset(row.src)
  if (!local) throw new Error('图片需要先导入工作台。')
  return loadImage(store, local)
}

export async function creativeVideoMedia(store, item, limits) {
  const references = item?.creativeReferences || []
  const shapeError = referenceLimitError(references.map(row => ({ kind: row.kind })), { requireDuration: false, limits })
  if (shapeError) throw badSelection(shapeError)
  const referenceMedia = []
  let total = 0
  for (const reference of references) {
    if (!['image', 'video', 'audio'].includes(reference.kind) || !reference.src) continue
    try {
      const local = localAsset(reference.src)
      if (!local) {
        if (!materialSource(reference.src, reference.kind)) throw new Error('链接无效，请重新选择。')
        const url = await assertPublicUrl(reference.src)
        const duration = timed(reference) ? await measureReference(reference.kind, { url: url.href }) : undefined
        referenceMedia.push({ kind: reference.kind, url: url.href, ...(duration !== undefined ? { duration } : {}) })
        continue
      }
      if (reference.kind === 'video') throw new Error('需要可公开访问的视频文件链接。可移除此引用后继续生成。')
      const media = reference.kind === 'image'
        ? await loadImage(store, local)
        : await loadLocalMedia(store, local, VIDEO_AUDIO_TYPES, 15 * 1024 * 1024)
      total += media.data.length
      if (total > MAX_INLINE_BYTES) throw new Error('使本地参考文件总大小超过 24 MB，请减少素材。')
      const duration = timed(reference) ? await measureReference(reference.kind, { data: media.data }) : undefined
      referenceMedia.push({ kind: reference.kind, ...(duration !== undefined ? { duration } : {}), url: `data:${media.mediaType};base64,${media.data.toString('base64')}` })
    } catch (error) {
      throw referenceError(reference, error)
    }
  }
  const limitError = referenceLimitError(referenceMedia,{limits,allowVideoTrim:true})
  if (limitError) throw badSelection(limitError)
  return referenceMedia.length ? { referenceMedia } : {}
}
