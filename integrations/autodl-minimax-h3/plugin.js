// New API task plugin, targeting AutoDL's MiniMax v2 endpoint.
const MODEL = 'autodl-minimax-h3'
const NATIVE = '/autodl-minimax-h3/v2'
const RATIOS = ['adaptive', '21:9', '16:9', '4:3', '1:1', '3:4', '9:16']

export const meta = {
  apiVersion: 1, key: MODEL, name: 'AutoDL MiniMax H3', version: '1.0.0',
  author: { name: 'deepOperation' }, icon: 'Hailuo.Color',
  description: { zh: 'MiniMax H3 文生视频、首尾帧和图像、视频、音频参考生成，支持 768P 和 2K。', en: 'AutoDL MiniMax H3 video generation from text, frames or multimodal references.' },
  baseUrl: 'https://www.autodl.art/api/v1/minimax', models: [MODEL],
  fetchMode: 'per_task', protocols: ['openai_video'],
  routes: [
    { method: 'POST', path: NATIVE + '/video_generation', type: 'submit', decode: 'submit', render: 'created', models: [MODEL] },
    { method: 'GET', path: NATIVE + '/query/video_generation/:task_id', type: 'query', render: 'result' },
  ],
  usageSchema: {
    resolution: { enum: ['768P', '2K'], description: { zh: '视频清晰度', en: 'Video resolution' } },
    seconds: { type: 'number', unit: 'second', description: { zh: '输出视频秒数', en: 'Output video seconds' } },
    input_video_seconds: { type: 'number', unit: 'second', description: { zh: '输入视频秒数', en: 'Reference video seconds' } },
    extra_images: { type: 'number', unit: 'count', description: { zh: '超出前 5 张的图片数', en: 'Input images after the first five' } },
  },
  usageExamples: [
    { label: '768P · 5s', facts: { resolution: '768P', seconds: 5, input_video_seconds: 0, extra_images: 0 } },
    { label: '2K · 8s · 6 images · 4s reference', facts: { resolution: '2K', seconds: 8, input_video_seconds: 4, extra_images: 1 } },
  ],
}

function object(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function fields(value, allowed, label) {
  if (!object(value)) throw new Error(label + ' must be an object')
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) throw new Error('unsupported ' + label + ' field: ' + key)
  }
}

function oneValue(name, values, fallback) {
  const specified = values.filter(value => value !== undefined)
  if (!specified.length) return fallback
  if (specified.some(value => value !== specified[0])) throw new Error('conflicting ' + name)
  return specified[0]
}

function httpsURL(value) {
  return typeof value === 'string' && /^https:\/\/[a-z0-9.-]+(?::[0-9]+)?(?:[/?][^\s\\#]*)?$/i.test(value)
}

function mediaItem(item) {
  const type = item && item.type
  if (!['image_url', 'audio_url', 'video_url'].includes(type)) throw new Error('unknown content item')
  fields(item, ['type', type, 'role'], 'content')
  fields(item[type], ['url'], type)
  const url = item[type].url
  const kind = type.split('_')[0]
  const role = item.role === undefined ? (kind === 'image' ? 'first_frame' : 'reference_' + kind) : item.role
  if (role !== 'reference_' + kind && !(kind === 'image' && ['first_frame', 'last_frame'].includes(role))) {
    throw new Error('invalid ' + type + ' role')
  }
  // Files on the upstream account are shared across relay users. Accept only
  // caller-supplied bytes or URLs, never an id into that shared file namespace.
  if (!httpsURL(url) && !(typeof url === 'string' && url.startsWith('data:' + kind + '/') &&
    /^data:(?:image\/(?:jpg|jpeg|png|webp|heic|heif)|video\/(?:mp4|quicktime)|audio\/(?:mp3|mpeg|wav|x-wav));base64,[A-Za-z0-9+/]+={0,2}$/.test(url))) {
    throw new Error(type + ' requires an HTTPS URL or a matching base64 data URL')
  }
  return { type, role, [type]: { url } }
}

function normalizedBody(req) {
  fields(req, ['model','prompt','content','input_reference','seconds','duration','size','resolution','ratio','generate_audio','metadata'], 'request')
  const md = req.metadata === undefined ? {} : req.metadata
  fields(md, ['content','resolution','ratio','generate_audio'], 'metadata')
  const items = oneValue('content', [md.content, req.content], [])
  if (!Array.isArray(items) || items.length > 13) throw new Error('content accepts at most 12 media items and one text item')
  const texts = items.filter(item => item && item.type === 'text')
  if (texts.length > 1) throw new Error('only one text item is supported')
  if (texts.length) fields(texts[0], ['type', 'text'], 'text')
  const prompt = oneValue('prompt', [req.prompt, texts.length ? texts[0].text : undefined])
  if (typeof prompt !== 'string' || !prompt.trim() || Array.from(prompt).length > 7000) throw new Error('prompt must contain 1 to 7000 characters')
  const media = items.filter(item => !item || item.type !== 'text').map(mediaItem)
  if (req.input_reference !== undefined) {
    if (media.length) throw new Error('use either input_reference or content media')
    media.push(mediaItem({ type: 'image_url', image_url: { url: req.input_reference }, role: 'first_frame' }))
  }
  const images = media.filter(item => item.type === 'image_url').length
  const videos = media.filter(item => item.type === 'video_url').length
  const audios = media.length - images - videos
  if (images > 9 || videos > 3 || audios > 3 || media.length > 12) throw new Error('limits: 9 images, 3 videos, 3 audios and 12 media in total')
  if (audios && !images && !videos) throw new Error('audio requires an image or video reference')
  const frames = media.filter(item => item.role === 'first_frame' || item.role === 'last_frame')
  if (frames.length && (frames.length !== media.length || new Set(frames.map(item => item.role)).size !== frames.length)) {
    throw new Error('supply each frame once, separately from reference media')
  }
  const durations = [req.duration, req.seconds].filter(v => v !== undefined).map(v => {
    if (typeof v !== 'number' && !(typeof v === 'string' && /^\d+$/.test(v))) throw new Error('invalid duration')
    return Number(v)
  })
  const duration = oneValue('duration', durations, 5)
  if (!Number.isInteger(duration) || duration < 4 || duration > 15) throw new Error('duration must be 4 to 15 whole seconds')
  const sizeIsRatio = RATIOS.includes(req.size)
  const resolutions = [req.resolution, md.resolution, sizeIsRatio ? undefined : req.size].filter(v => v !== undefined)
  if (resolutions.some(v => typeof v !== 'string')) throw new Error('invalid resolution')
  const resolution = oneValue('resolution', resolutions.map(v => v.toUpperCase()), '768P')
  if (!['768P', '2K'].includes(resolution)) throw new Error('resolution must be 768P or 2K')
  const ratio = oneValue('ratio', [req.ratio, md.ratio, sizeIsRatio ? req.size : undefined], media.length ? 'adaptive' : '16:9')
  if (!RATIOS.includes(ratio) || (!media.length && ratio === 'adaptive')) throw new Error('invalid ratio for this input')
  if (frames.length && ratio !== 'adaptive') throw new Error('frame input determines the ratio; use adaptive')
  const audio = oneValue('generate_audio', [md.generate_audio, req.generate_audio])
  if (audio !== undefined && typeof audio !== 'boolean') throw new Error('generate_audio must be boolean')
  const body = { model: 'MiniMax-H3', content: [{ type: 'text', text: prompt }].concat(media), duration, resolution, ratio }
  if (audio !== undefined) body.generate_audio = audio
  return body
}

function decode(ctx) {
  if (!ctx.body || ctx.body.kind !== 'json') throw new Error('application/json is required')
  const req = ctx.body.value
  if (!object(req) || req.model !== MODEL) throw new Error('model must be ' + MODEL)
  const body = normalizedBody(req)
  return { kind: 'submit', model: req.model, action: body.content.length > 1 ? 'image_to_video' : 'text_to_video', requestBody: body }
}

function headers(ctx) {
  if (!ctx.apiKey) throw new Error('missing AutoDL channel key')
  return { Authorization: 'Bearer ' + ctx.apiKey, Accept: 'application/json' }
}

export function buildSubmitRequest(ctx) {
  const body = normalizedBody(ctx.requestBody)
  return { url: ctx.baseUrl + '/v2/video_generation', method: 'POST', headers: { ...headers(ctx), 'Content-Type': 'application/json' }, body }
}

function apiError(body) {
  if (body && body.error) return String(body.error.message || 'AutoDL request failed')
  if (body && body.base_resp && Number(body.base_resp.status_code) !== 0) return String(body.base_resp.status_msg || 'AutoDL request failed')
  return ''
}

export function parseSubmitResponse(_ctx, response) {
  const body = response.body || {}
  const error = apiError(body)
  if (error) throw new Error(error)
  if (typeof body.task_id !== 'string' || !body.task_id.trim()) throw new Error('AutoDL did not return a task_id')
  return { taskId: body.task_id, taskData: {} }
}

export function buildQueryRequest(ctx) {
  return { url: ctx.baseUrl + '/v2/query/video_generation/' + encodeURIComponent(ctx.taskId), method: 'GET', headers: headers(ctx) }
}

export function parseTaskResult(ctx, body) {
  // A failed poll (including a throttled or unauthorized query) is not a
  // terminal generation failure. Only an upstream task can settle the job.
  const error = apiError(body)
  if (error) throw new Error(error)
  const task = body && body.task
  if (!task || (task.id && ctx.taskId && task.id !== ctx.taskId)) throw new Error('unexpected AutoDL task response')
  switch (task.status) {
    case 'queued': return { status: 'QUEUED' }
    case 'running': return { status: 'IN_PROGRESS' }
    case 'failed':
    case 'cancelled': return { status: 'FAILURE', reason: String(task.error && task.error.message || 'AutoDL task ' + task.status) }
    case 'succeeded':
      if (!httpsURL(task.content && task.content.url)) throw new Error('AutoDL returned no HTTPS video URL')
      return { status: 'SUCCESS', url: task.content.url }
    default: return { status: 'UNKNOWN' }
  }
}

export function extractUsage(ctx) {
  if (ctx.usagePurpose === 'billing_ratios') return null
  const body = normalizedBody(ctx.requestBody)
  const images = body.content.filter(item => item.type === 'image_url').length
  return { resolution: body.resolution, seconds: body.duration, extra_images: Math.max(0, images - 5),
    input_video_seconds: body.content.some(item => item.type === 'video_url') ? 15 : 0 }
}

export function extractUsageOnComplete(_ctx, result, body) {
  const task = body && body.task
  if (!task || task.status !== 'succeeded' || result.status !== 'SUCCESS') return null
  const usage = task.usage || {}
  const facts = {}
  if (['768P', '2K'].includes(task.resolution)) facts.resolution = task.resolution
  if (Number.isFinite(usage.output_seconds) && usage.output_seconds >= 4 && usage.output_seconds <= 15) facts.seconds = usage.output_seconds
  if (Number.isFinite(usage.input_seconds) && usage.input_seconds >= 0 && usage.input_seconds <= 15) facts.input_video_seconds = usage.input_seconds
  if (Number.isInteger(usage.input_image_count) && usage.input_image_count >= 0 && usage.input_image_count <= 9) facts.extra_images = Math.max(0, usage.input_image_count - 5)
  return Object.keys(facts).length ? facts : null
}

function artifactURL(data) {
  const task = data && data.task
  return task && task.status === 'succeeded' && task.content && httpsURL(task.content.url) ? task.content.url : ''
}
export function listArtifacts(task) {
  return task.status === 'SUCCESS' && artifactURL(task.data) ? [{ key: 'video', type: 'video', mimeType: 'video/mp4' }] : []
}
export function buildContentRequest(ctx) {
  const url = artifactURL(ctx.data)
  if (ctx.artifactKey !== 'video' || !url) throw new Error('artifact_not_found')
  const method = ctx.clientRequest.method
  if (!['GET', 'HEAD'].includes(method)) throw new Error('unsupported content method')
  return { url, method, credentialless: true }
}

function renderVideo(ctx, task) {
  const states = { SUCCESS: 'completed', FAILURE: 'failed', IN_PROGRESS: 'in_progress', NOT_START: 'queued', SUBMITTED: 'queued', QUEUED: 'queued' }
  const video = { id: task.task_id, object: 'video', model: MODEL, status: states[task.status] || 'unknown',
    progress: Number.parseInt(task.progress, 10) || 0, created_at: task.created_at }
  if (task.status === 'FAILURE') video.error = { message: task.fail_reason || 'Video generation failed' }
  if (task.status === 'SUCCESS' && ctx.artifacts && ctx.artifacts.video) video.url = ctx.artifacts.video.url
  return video
}
export const protocols = { openai_video: { decodeRequest: decode, render: renderVideo } }
export const native = {
  submit: decode,
  created: (_ctx, task) => ({ task_id: task.task_id }),
  result(ctx, task) {
    const status = { completed: 'succeeded', failed: 'failed', in_progress: 'running', queued: 'queued' }
    const video = renderVideo(ctx, task)
    const view = { id: video.id, model: MODEL, status: status[video.status] || 'unknown' }
    if (video.url) view.content = { url: video.url }
    if (video.error) view.error = video.error
    const upstream = task.data && task.data.task
    if (upstream) {
      for (const field of ['resolution', 'duration', 'ratio', 'usage']) if (upstream[field] !== undefined) view[field] = upstream[field]
    }
    return { task: view }
  },
}
