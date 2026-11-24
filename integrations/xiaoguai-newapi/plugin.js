// New API task plugin for Xiaoguai's MiniMax H3 text-to-video API.
// The gateway owns authentication, task persistence, polling and billing.
export const meta = {
  apiVersion: 1,
  key: 'xiaoguai-h3',
  name: 'Xiaoguai MiniMax H3',
  version: '0.1.0',
  author: { name: 'deepOperation' },
  description: { en: 'Xiaoguai MiniMax H3 text-to-video', zh: '小乖 MiniMax H3 文生视频' },
  baseUrl: 'https://www.xiaoguai123.com',
  models: ['minimax-h3-full-1080p'],
  fetchMode: 'per_task',
  protocols: ['openai_video'],
  usageSchema: {
    seconds: { type: 'number', unit: 'second', description: { en: 'Video generation unit price', zh: '视频生成单价' } },
  },
}

function requestBody(request, model) {
  if (!request || typeof request !== 'object' || Array.isArray(request)) throw new Error('JSON request body is required')
  const prompt = typeof request.prompt === 'string' ? request.prompt.trim() : ''
  if (!prompt || prompt.length > 20000) throw new Error('prompt must contain 1 to 20000 characters')
  const seconds = Number(request.seconds === undefined ? (request.duration === undefined ? 5 : request.duration) : request.seconds)
  if (!Number.isInteger(seconds) || seconds < 5 || seconds > 15) throw new Error('seconds must be an integer between 5 and 15')
  if (request.seconds !== undefined && request.duration !== undefined && Number(request.duration) !== seconds) throw new Error('duration and seconds must match')
  const allowedSizes = ['21:9', '16:9', '4:3', '1:1', '3:4', '9:16', '1920x1088', '1088x1920', '1088x1088', '1440x1088', '2048x896']
  if (request.size !== undefined && !allowedSizes.includes(request.size)) throw new Error('unsupported video size')
  const unsupported = ['input_reference', 'image', 'images', 'image_urls', 'video_urls', 'audio_urls', 'first_frame_image', 'last_frame_image', 'mode']
  if (unsupported.some(key => request[key] !== undefined)) throw new Error('this adapter supports text-to-video only')
  return { model, prompt, seconds: String(seconds), ...(request.size === undefined ? {} : { size: request.size }) }
}

export function buildSubmitRequest(ctx) {
  if ((ctx.files || []).length) throw new Error('this adapter supports text-to-video only')
  if (!ctx.publicTaskId) throw new Error('a public task ID is required for safe submission')
  return {
    url: ctx.baseUrl + '/v1/videos', method: 'POST',
    headers: { Authorization: 'Bearer ' + ctx.apiKey, 'Content-Type': 'application/json', 'Idempotency-Key': ctx.publicTaskId },
    body: requestBody(ctx.requestBody, ctx.upstreamModel || ctx.model),
  }
}

export function parseSubmitResponse(_ctx, response) {
  const body = response.body || {}
  const taskId = body.id || body.task_id
  if (typeof taskId !== 'string' || !taskId) throw new Error('upstream did not return a task ID')
  return { taskId, taskData: body }
}

export function extractUsage(ctx) {
  return { seconds: Number(requestBody(ctx.requestBody, ctx.upstreamModel || ctx.model).seconds) }
}

// New API drives polling at a gateway-wide cadence. During manual review,
// use its read-only models endpoint as a heartbeat and query the task itself
// at most once every five minutes. Persist this schedule across restarts.
const REVIEW_POLL_SECONDS = 300
function reviewWaiting(ctx) {
  return ctx.state && ctx.state.manualReview === true && Number.isFinite(ctx.state.nextReviewAt) && utils.unixNow() < ctx.state.nextReviewAt
}

export function buildQueryRequest(ctx) {
  const path = reviewWaiting(ctx) ? '/v1/models' : '/v1/videos/' + encodeURIComponent(ctx.taskId)
  return { url: ctx.baseUrl + path, method: 'GET', headers: { Authorization: 'Bearer ' + ctx.apiKey } }
}

function videoUrl(data) {
  const value = data && (data.url || (Array.isArray(data.data) && data.data[0] && data.data[0].url))
  return typeof value === 'string' && /^https:\/\//i.test(value) ? value : ''
}

export function parseTaskResult(ctx, body) {
  // The gateway persists each response as task.data. A heartbeat response is
  // recognized by its documented OpenAI model-list envelope, and is never
  // treated as a task result or forwarded to clients by the renderer.
  if (ctx.state && ctx.state.manualReview === true && body && body.object === 'list' && Array.isArray(body.data)) {
    return { status: 'IN_PROGRESS', state: ctx.state }
  }
  if (body && (body.review_required === true || body.native_status === 'review' || body.status === 'review')) {
    return { status: 'IN_PROGRESS', state: { manualReview: true, nextReviewAt: utils.unixNow() + REVIEW_POLL_SECONDS } }
  }
  const statuses = { queued: 'QUEUED', processing: 'IN_PROGRESS', in_progress: 'IN_PROGRESS', completed: 'SUCCESS', failed: 'FAILURE', review: 'IN_PROGRESS' }
  const status = statuses[body && body.status] || 'UNKNOWN'
  const result = { status, state: null }
  if (typeof body?.progress === 'number' && body.progress >= 0 && body.progress <= 100) result.progress = body.progress + '%'
  if (status === 'FAILURE') result.reason = body?.error?.message || 'video generation failed'
  if (status === 'SUCCESS') {
    const url = videoUrl(body)
    if (!url) throw new Error('completed task did not return an HTTPS video URL')
    result.url = url
  }
  return result
}

export function listArtifacts(task) {
  return task.status === 'SUCCESS' && videoUrl(task.data) ? [{ key: 'video', type: 'video' }] : []
}

export function buildContentRequest(ctx) {
  if (ctx.artifactKey !== 'video') throw new Error('artifact_not_found')
  const url = videoUrl(ctx.data)
  if (!url) throw new Error('video URL is unavailable')
  return { url, method: ctx.clientRequest.method, credentialless: true }
}

export const protocols = {
  openai_video: {
    decodeRequest(ctx) {
      if (!ctx.body || ctx.body.kind !== 'json') throw new Error('JSON body required')
      return { kind: 'submit', model: ctx.model, action: 'text_to_video', requestBody: requestBody(ctx.body.value, ctx.model) }
    },
    render(_ctx, task) {
      if (task.data && task.data.object === 'list' && Array.isArray(task.data.data)) return { review_required: true, native_status: 'review' }
      return task.data && typeof task.data === 'object' && !Array.isArray(task.data) ? task.data : {}
    },
  },
}
