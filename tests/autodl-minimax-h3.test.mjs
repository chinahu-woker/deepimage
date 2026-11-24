import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as plugin from '../integrations/autodl-minimax-h3/plugin.js'

const model = 'autodl-minimax-h3'
const ctx = { apiKey: 'test-upstream-only', baseUrl: plugin.meta.baseUrl }
const image = { type: 'image_url', role: 'reference_image', image_url: { url: 'https://example.org/image.png' } }
const video = { type: 'video_url', role: 'reference_video', video_url: { url: 'https://example.org/ref.mp4' } }
const audio = { type: 'audio_url', role: 'reference_audio', audio_url: { url: 'https://example.org/ref.mp3' } }
const json = req => ({ model, body: { kind: 'json', value: { model, ...req } } })
const decode = req => plugin.protocols.openai_video.decodeRequest(json(req))
const request = req => ({ ...ctx, requestBody: decode(req).requestBody })
const receipt = { task: { id: 'upstream-10', status: 'succeeded', content: { url: 'https://cdn.example.org/movie.mp4?expires=1&signature=sig' },
  duration: 5, resolution: '2K', usage: { input_seconds: 4.5, output_seconds: 5, input_image_count: 7 } } }

test('public model translates to the advertised vendor model and URL', () => {
  const req = plugin.buildSubmitRequest(request({ prompt: '一艘纸船漂过。' }))
  assert.equal(req.method, 'POST')
  assert.equal(req.url, 'https://www.autodl.art/api/v1/minimax/v2/video_generation')
  assert.equal(req.headers.Authorization, 'Bearer test-upstream-only')
  assert.deepEqual(req.body, { model: 'MiniMax-H3', content: [{ type: 'text', text: '一艘纸船漂过。' }], resolution: '768P', duration: 5, ratio: '16:9' })
  assert.deepEqual(plugin.parseSubmitResponse(ctx, { body: { task_id: 'upstream-10' } }), { taskId: 'upstream-10', taskData: {} })
  assert.throws(() => plugin.parseSubmitResponse(ctx, { body: { error: { message: 'no quota' } } }), /no quota/)
  assert.throws(() => plugin.parseSubmitResponse(ctx, { body: {} }), /task_id/)
})

test('native and OpenAI JSON entries converge, preserving ratio and silent generation', () => {
  const native = plugin.native.submit(json({ content: [{ type: 'text', text: '雨停了。' }, video, audio], duration: 15, ratio: '9:16', resolution: '2K', generate_audio: false }))
  const openai = decode({ prompt: '雨停了。', seconds: '15', size: '2k', metadata: { ratio: '9:16', content: [video, audio], generate_audio: false } })
  assert.deepEqual(openai, native)
  assert.equal(openai.action, 'image_to_video')
  assert.deepEqual(plugin.buildSubmitRequest({ ...ctx, requestBody: openai.requestBody }).body, native.requestBody)
  assert.equal(decode({ prompt: 'P', input_reference: 'https://example.org/i.png' }).requestBody.ratio, 'adaptive')
  assert.equal(decode({ prompt: 'P', content: [image], size: '21:9' }).requestBody.ratio, '21:9')
})

test('validates reference budgets, roles, ownership boundary and ambiguous options', () => {
  const refs = (count, item) => Array(count).fill(item)
  assert.equal(decode({ prompt: 'P', content: [...refs(9, image), ...refs(3, video)] }).requestBody.content.length, 13)
  for (const extra of [
    { content: refs(10,image) }, { content: refs(4,video) }, { content: [image,...refs(4,audio)] },
    { content: [...refs(9,image),...refs(3,video),audio] }, { content: [audio] },
    { content: [image,{...image, role:'first_frame'}] }, { content: [{...image, role:'first_frame'}, {...image, role:'first_frame'}] },
    { seconds: 3 }, { duration: 16 }, { seconds: 5, duration: 7 }, { ratio: 'adaptive' }, { resolution: '1080p' },
    { input_reference: 'mm_file://shared-tenant-file' }, { input_reference: 'https://user:pass@example.org/i.png' },
    { input_reference: { __fileRef: 'untrusted' } }, { callback_url: 'https://example.org/hook' },
    { generate_audio: 'false' }, { metadata: { resolution: '2K' }, size: '768P' },
  ]) assert.throws(() => decode({ prompt: 'P', ...extra }), JSON.stringify(extra))
})

test('usage reserves both video durations and settles actuals and extra images', () => {
  const req = request({ prompt: 'P', size: '2k', content: [...Array(7).fill(image), video] })
  assert.deepEqual(plugin.extractUsage(req), { seconds: 5, resolution: '2K', input_video_seconds: 15, extra_images: 2 })
  assert.deepEqual(plugin.extractUsageOnComplete({}, { status: 'SUCCESS' }, receipt), { seconds: 5, resolution: '2K', input_video_seconds: 4.5, extra_images: 2 })
  const partial = { task: { status: 'succeeded', usage: { input_seconds: 0, input_image_count: 4, output_seconds: -1 } } }
  assert.deepEqual(plugin.extractUsageOnComplete({}, { status: 'SUCCESS' }, partial), { input_video_seconds: 0, extra_images: 0 })
  assert.equal(plugin.extractUsage({ usagePurpose: 'billing_ratios' }), null)
})

test('polls without resubmission and serves the result without forwarding secrets', () => {
  const q = plugin.buildQueryRequest({ ...ctx, taskId: 'upstream-10' })
  assert.equal(q.method, 'GET')
  assert.equal(q.url, 'https://www.autodl.art/api/v1/minimax/v2/query/video_generation/upstream-10')
  for (const [vendor, host] of Object.entries({ queued:'QUEUED', running:'IN_PROGRESS', cancelled:'FAILURE', failed:'FAILURE', future:'UNKNOWN' })) {
    assert.equal(plugin.parseTaskResult({}, { task: { status: vendor } }).status, host)
  }
  assert.throws(() => plugin.parseTaskResult({}, { error: { message: 'temporarily unavailable' } }), /temporarily/)
  assert.throws(() => plugin.parseTaskResult({ taskId: 'other' }, receipt), /unexpected/)
  assert.equal(plugin.parseTaskResult({ taskId: 'upstream-10' }, receipt).status, 'SUCCESS')
  const task = { task_id: 'video-public', status: 'SUCCESS', data: receipt }
  const renderCtx = { artifacts: { video: { url: 'https://relay.example/v1/videos/video-public/content' } } }
  assert.equal(plugin.native.created({}, task).task_id, 'video-public')
  assert.equal(plugin.native.result(renderCtx, task).task.content.url, renderCtx.artifacts.video.url)
  const view = plugin.protocols.openai_video.render(renderCtx, task)
  assert.equal(view.id, 'video-public')
  assert.equal(view.status, 'completed')
  assert.doesNotMatch(JSON.stringify(view), /upstream-10|cdn.example|sig=/)
  assert.equal(plugin.listArtifacts(task)[0].key, 'video')
  assert.deepEqual(plugin.buildContentRequest({ ...ctx, data: receipt, artifactKey:'video', clientRequest: { method:'GET' } }), {
    url: receipt.task.content.url, method: 'GET', credentialless: true })
  assert.throws(() => plugin.buildContentRequest({ data: receipt, artifactKey:'video', clientRequest:{method:'POST'} }))
})
