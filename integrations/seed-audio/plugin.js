// Native synchronous Ark audio endpoint. The gateway owns authentication,
// reservations, response rendering and final settlement.
const MODEL = 'doubao-seed-audio-1-5-261128'
export const meta = {
  apiVersion: 1, key: 'seed-audio', version: '1.0.1', name: 'Doubao Seed Audio',
  author: { name: 'deepOperation' }, baseUrl: 'https://ark.cn-beijing.volces.com',
  models: [MODEL], fetchMode: 'per_task',
  routes: [{ method: 'POST', path: '/api/v3/contents/generations', type: 'submit', models: [MODEL],
    decode: 'generate', render: 'result', retainResult: false }],
  usageSchema: {
    mode: { enum: ['audio', 'video_reference', 'dubbing', 'separation'] },
    seconds: { type: 'number', unit: 'second' }
  }
}

function classify(body) {
  if (body?.model !== MODEL || !Array.isArray(body.content) || !body.content.length) throw new Error('请提供 Seed Audio 模型和输入素材。')
  const counts = { text: 0, reference_audio: 0, reference_image: 0, reference_video: 0, separate_audio: 0, dubbing_video: 0 }
  for (const item of body.content) {
    if (item?.type === 'text' && typeof item.text === 'string' && item.text.trim()) {
      counts.text++
      continue
    }
    const roles = { audio_url: ['reference_audio', 'separate_audio'], image_url: ['reference_image'], video_url: ['reference_video', 'dubbing_video'] }
    if (!roles[item?.type]?.includes(item.role) || typeof item[item.type]?.url !== 'string' || !item[item.type].url.trim()) throw new Error('素材类型、用途或地址无效。')
    counts[item.role]++
  }
  if (counts.dubbing_video === 1 && body.content.length === 1) return 'dubbing'
  if (counts.separate_audio === 1 && counts.text === 1 && body.content.length === 2) return 'separation'
  if (counts.dubbing_video || counts.separate_audio || body.dubbing_config != null ||
      counts.text !== 1 || counts.reference_audio > 6 || counts.reference_video > 1 || counts.reference_image > 1 ||
      (counts.reference_image && (counts.reference_audio || counts.reference_video))) throw new Error('当前素材组合不支持音频生成。')
  return counts.reference_video ? 'video_reference' : 'audio'
}

export const native = {
  generate(ctx) {
    if (ctx.body?.kind !== 'json') throw new Error('需要 JSON 请求。')
    const body = ctx.body.value
    return { kind: 'submit', model: MODEL, action: classify(body), requestBody: body }
  },
  result(_ctx, task) { return task.data }
}

export function buildSubmitRequest(ctx) {
  classify(ctx.requestBody)
  if (ctx.model !== MODEL || (ctx.upstreamModel && ctx.upstreamModel !== MODEL)) throw new Error('音频模型不匹配。')
  return { method: 'POST', url: ctx.baseUrl + '/api/v3/contents/generations',
    headers: { Authorization: 'Bearer ' + ctx.apiKey, 'Content-Type': 'application/json' }, body: ctx.requestBody }
}

export function extractUsage(ctx) {
  const mode = classify(ctx.requestBody)
  // Ark selects the duration. Reserve at the documented upper bound, settle on its receipt.
  return { mode, seconds: mode === 'separation' ? 2160 : 360 }
}

export function parseSubmitResponse(ctx, response) {
  const body = response.body
  const duration = body?.usage?.duration_ms
  const max = classify(ctx.requestBody) === 'separation' ? 2160000 : 360000
  if (!ctx.publicTaskId || !Number.isInteger(duration) || duration <= 0 || duration > max ||
      !Array.isArray(body?.content?.audios) || !body.content.audios.length ||
      !body.content.audios.every(audio => typeof audio?.url === 'string' && /^https:\/\//.test(audio.url))) {
    throw new Error('方舟未返回完整的音频或计费时长。')
  }
  return { taskId: ctx.publicTaskId, taskData: body, immediate: { status: 'SUCCESS', progress: '100%' } }
}

export function extractUsageOnComplete(_task, _result, body) { return { seconds: body.usage.duration_ms / 1000 } }
// Required by the v1 task ABI. Successful calls always finish synchronously.
export function buildQueryRequest() { throw new Error('该音频接口同步返回结果。') }
export function parseTaskResult() { return { status: 'UNKNOWN' } }
