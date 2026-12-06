import { open, writeFile } from 'node:fs/promises'
import { constants } from 'node:fs'
import { extname, join } from 'node:path'
import { createHash, randomUUID } from 'node:crypto'
import { assertPublicUrl } from './harvest.js'
import { workflowMimes } from './workflow-materials.js'

const routes = { embedding: '/v1/embeddings', rerank: '/v1/rerank', ocr: '/v1/chat/completions', asr: '/v1/audio/transcriptions' }
const visualTypes = { ...workflowMimes, '.gif':'image/gif', '.mov':'video/quicktime', '.m4v':'video/mp4' }
const audioTypes = { ...workflowMimes, '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.ogg': 'audio/ogg', '.opus': 'audio/opus' }

export const isAnalysisModel = category => Object.hasOwn(routes, category)

// Shared by submission and Studio's unresolved-request guard. Ignore fields the
// provider never receives, while retaining invalid values for normal validation.
export function normalizeRelayAnalysisArgs(category,args={}) {
  const content=value=>typeof value === 'string' ? value.trim() : value && typeof value === 'object' && typeof value.materialId === 'string' ? {materialId:value.materialId} : value
  if(category === 'embedding')return {input:(Array.isArray(args.input) ? args.input : [args.input]).map(content),...(args.dimensions !== undefined && {dimensions:args.dimensions})}
  if(category === 'rerank')return {query:content(args.query),documents:Array.isArray(args.documents) ? args.documents.map(content) : args.documents,...(args.topN !== undefined && {topN:args.topN})}
  return {materialId:args.materialId,...(category === 'asr' && typeof args.language === 'string' && /^[a-z]{2}(?:-[A-Z]{2})?$/.test(args.language) && {language:args.language})}
}

const validText = value => typeof value === 'string' && value.trim() && value.length <= 24000
const validList = value => Array.isArray(value) && value.length > 0 && value.length <= 32

async function localMaterial(store, row, kind, budget) {
  const filename = /^\/?media-desk\/files\/([\w.-]+\.[a-z0-9]+)$/i.exec(row.src || '')?.[1]
  const mime = (kind === 'audio' ? audioTypes : visualTypes)[extname(filename || '').toLowerCase()]
  if (!filename || !mime?.startsWith(kind + '/')) throw new Error('请上传受支持的' + (kind === 'audio' ? '音频' : kind === 'image' ? '图片' : '视频') + '文件。')
  const handle = await open(join(store.filesDir, filename), constants.O_RDONLY | constants.O_NOFOLLOW)
  try {
    const info = await handle.stat()
    const max = kind === 'image' ? 10 : 25
    if (!info.isFile() || info.size === 0 || info.size > max * 1024 * 1024) throw new Error('此模型需要 ' + max + ' MB 以内的非空文件。')
    if (budget) {
      budget.remaining -= info.size
      if (budget.remaining < 0) throw new Error('本次分析的本地媒体合计不能超过 25 MB。')
    }
    const bytes = Buffer.alloc(info.size)
    let offset = 0
    while (offset < bytes.length) {
      const { bytesRead } = await handle.read(bytes, offset, bytes.length-offset, offset)
      if (!bytesRead) throw new Error('素材已变化，请重新上传。')
      offset += bytesRead
    }
    return { bytes, mime, filename }
  } finally { await handle.close() }
}

function selectedMaterial(value, rows, kinds) {
  if (value === undefined) {
    const matches = rows.filter(row => kinds.includes(row.kind))
    if (matches.length === 1) return matches[0]
  }
  const row = typeof value === 'string' && rows.find(row => row.id === value && kinds.includes(row.kind))
  if (!row) throw new Error('请指定本轮上传或引用的素材。')
  return row
}

async function visualSource(store, row, budget) {
  if (/^https:\/\//i.test(row.src || '')) return (await assertPublicUrl(row.src)).href
  const { mime, bytes } = await localMaterial(store, row, row.kind, budget)
  return 'data:' + mime + ';base64,' + bytes.toString('base64')
}

export async function runRelayModel({ store, account, request, category, model, args, rows = [], signal, cache }) {
  if (!isAnalysisModel(category)) throw new Error('请选择 Embedding、Rerank、OCR 或语音识别。')
  args=normalizeRelayAnalysisArgs(category,args)
  if (!account || !request) throw new Error('请先在模型配置中登录并同步中转站模型。')
  const catalog = Object.entries(account.modelDetails || {}).filter(([, meta]) => meta.category === category)
  const supportsVisual = value => value && typeof value === 'object' && typeof value.materialId === 'string'
  const visual = category === 'embedding' ? [args.input].flat().filter(supportsVisual)
    : category === 'rerank' ? [args.query, ...(Array.isArray(args.documents) ? args.documents : [])].filter(supportsVisual) : []
  const kinds = [...new Set(visual.map(part => selectedMaterial(part.materialId, rows, ['image','video']).kind))]
  const accepts = ([, meta]) => kinds.every(kind => meta.inputs?.includes(kind))
  const route = model !== undefined
    ? catalog.find(([id]) => id === model)
    : catalog.find(row => accepts(row) && (category === 'asr' ? row[1].endpoints?.includes('audio-transcription') : !row[1].inputs?.some(kind => kind !== 'text'))) || catalog.find(accepts)
  if (!route) throw new Error('找不到支持该用途和输入的已同步模型，请更新模型目录或重新选择。')
  if (!accepts(route)) throw new Error('所选模型不支持当前图像或视频输入。')
  const [id] = route
  const budget = { remaining:25 * 1024 * 1024 }
  async function encode(value) {
    if (validText(value)) return value.trim()
    if (!supportsVisual(value)) throw new Error('请输入有效文本，或引用项目中的图片、视频。')
    const row = selectedMaterial(value.materialId, rows, kinds)
    return { [row.kind]: await visualSource(store, row, budget) }
  }

  const path = routes[category]
  let body, fingerprint
  if (category === 'embedding') {
    const values = Array.isArray(args.input) ? args.input : [args.input]
    if (!validList(values)) throw new Error('请输入 1 至 32 条待向量化的内容。')
    body = { model: id, input: await Promise.all(values.map(encode)), encoding_format: 'float' }
    if (args.dimensions !== undefined) {
      if (!Number.isSafeInteger(args.dimensions) || args.dimensions < 1) throw new Error('向量维数必须是正整数。')
      body.dimensions = args.dimensions
    }
  } else if (category === 'rerank') {
    if (!validList(args.documents)) throw new Error('请输入 1 至 32 条待排序内容。')
    if (args.topN !== undefined && (!Number.isSafeInteger(args.topN) || args.topN < 1 || args.topN > args.documents.length)) throw new Error('返回条数超出候选数量。')
    body = { model: id, query: await encode(args.query), documents: await Promise.all(args.documents.map(encode)),
      ...(args.topN && { top_n: args.topN }) }
  } else if (category === 'ocr') {
    const row = selectedMaterial(args.materialId, rows, ['image'])
    body = { model: id, stream: false, max_tokens: 4096, messages: [{ role: 'user', content: [
      { type: 'image_url', image_url: { url: await visualSource(store, row, budget) } },
      { type: 'text', text: /paddleocr/i.test(id) ? 'OCR:' : '<image>\n<|grounding|>Convert the document to markdown.' },
    ] }] }
  } else {
    const row = selectedMaterial(args.materialId, rows, ['audio'])
    const { bytes, mime, filename } = await localMaterial(store, row, 'audio')
    body = new FormData()
    body.set('model', id)
    const language = typeof args.language === 'string' && /^[a-z]{2}(?:-[A-Z]{2})?$/.test(args.language) ? args.language : undefined
    body.set('file', new Blob([bytes], { type: mime }), filename)
    if (language) body.set('language',language)
    fingerprint = [id, language, createHash('sha256').update(bytes).digest('hex')]

  }

  const key = 'relay:' + createHash('sha256').update(JSON.stringify([path, fingerprint || body])).digest('hex')
  const perform = async () => {
    const result = await request({ accountId: account.id, path, body, signal })
    if (category === 'embedding') {
      const vectors = Array.isArray(result?.data) && result.data
      if (vectors?.length !== body.input.length || !vectors.every(row => Array.isArray(row.embedding) && row.embedding.length && row.embedding.every(Number.isFinite))) throw new Error('中转站没有返回有效向量。')
      const filename = 'embedding-' + randomUUID() + '.json'
      await writeFile(join(store.filesDir, filename), JSON.stringify({ model:id, data:vectors }), { flag:'wx', mode:0o600 })
      return { model:id, count:vectors.length, dimensions:vectors[0].embedding.length, download:'/media-desk/files/' + filename }
    }
    if (category === 'rerank') {
      if (!Array.isArray(result?.results) || !result.results.length || !result.results.every(row =>
        Number.isInteger(row.index) && row.index >= 0 && row.index < args.documents.length && Number.isFinite(row.relevance_score))) throw new Error('中转站没有返回有效排序。')
      return { model:id, results:result.results.map(({ index, relevance_score }) => ({ index, score: relevance_score })) }
    }
    const text = result?.text ?? result?.choices?.[0]?.message?.content
    if (typeof text !== 'string' || !text.trim()) throw new Error('模型没有返回可用文字。')
    const filename = category + '-' + randomUUID() + '.md'
    await writeFile(join(store.filesDir,filename), text, { flag:'wx', mode:0o600 })
    return { model:id, text, truncated:result?.choices?.[0]?.finish_reason === 'length', download:'/media-desk/files/' + filename }
  }
  if (!cache) return perform()
  if (!cache.has(key)) cache.set(key, perform())
  return cache.get(key)
}
