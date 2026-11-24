const assert = require('node:assert/strict')

;(async () => {
  const plugin = await import('../integrations/xiaoguai-newapi/plugin.js')
  let now = 1000
  global.utils = { unixNow: () => now }
  const model = 'minimax-h3-full-1080p'
  const decode = value => plugin.protocols.openai_video.decodeRequest({ model, body: { kind: 'json', value } })
  const intent = decode({ prompt: 'test', seconds: '5', size: '16:9' })
  const ctx = { model, upstreamModel: model, baseUrl: 'https://www.xiaoguai123.com', apiKey: 'test-key', publicTaskId: 'task-123', requestBody: intent.requestBody, files: [] }
  const request = plugin.buildSubmitRequest(ctx)
  assert.equal(request.url, 'https://www.xiaoguai123.com/v1/videos')
  assert.equal(request.headers['Idempotency-Key'], 'task-123')
  assert.deepEqual(request.body, { model, prompt: 'test', seconds: '5', size: '16:9' })
  assert.deepEqual(plugin.extractUsage(ctx), { seconds: 5 })
  assert.throws(() => decode({ prompt: 'test', seconds: 4 }), /between 5 and 15/)
  assert.throws(() => decode({ prompt: 'test', seconds: 5, input_reference: 'image' }), /text-to-video only/)
  assert.throws(() => plugin.buildSubmitRequest({ ...ctx, publicTaskId: '' }), /public task ID/)
  assert.equal(plugin.parseSubmitResponse(ctx, { body: { id: 'upstream-1' } }).taskId, 'upstream-1')
  assert.equal(plugin.buildQueryRequest({ ...ctx, taskId: 'a/b' }).url, 'https://www.xiaoguai123.com/v1/videos/a%2Fb')
  const review = plugin.parseTaskResult(ctx, { status: 'in_progress', review_required: true })
  assert.deepEqual(review, { status: 'IN_PROGRESS', state: { manualReview: true, nextReviewAt: 1300 } })
  const reviewCtx = { ...ctx, taskId: 'task-1', state: review.state }
  assert.equal(plugin.buildQueryRequest(reviewCtx).url, 'https://www.xiaoguai123.com/v1/models')
  const heartbeat = { object: 'list', data: [{ id: model }] }
  assert.deepEqual(plugin.parseTaskResult(reviewCtx, heartbeat), review)
  assert.deepEqual(plugin.protocols.openai_video.render({}, { data: heartbeat }), { review_required: true, native_status: 'review' })
  now = 1300
  assert.equal(plugin.buildQueryRequest(reviewCtx).url, 'https://www.xiaoguai123.com/v1/videos/task-1')
  const stillReview = plugin.parseTaskResult(reviewCtx, { status: 'in_progress', native_status: 'review' })
  assert.equal(stillReview.state.nextReviewAt, 1600)
  const resumed = plugin.parseTaskResult(reviewCtx, { status: 'in_progress', progress: 50 })
  assert.deepEqual(resumed, { status: 'IN_PROGRESS', state: null, progress: '50%' })
  assert.equal(plugin.buildQueryRequest({ ...reviewCtx, state: resumed.state }).url, 'https://www.xiaoguai123.com/v1/videos/task-1')
  assert.equal(plugin.parseTaskResult(ctx, { status: 'unexpected' }).status, 'UNKNOWN')
  const done = { status: 'completed', data: [{ url: 'https://cdn.example/video.mp4' }] }
  assert.deepEqual(plugin.parseTaskResult(ctx, done), { status: 'SUCCESS', state: null, url: 'https://cdn.example/video.mp4' })
  assert.throws(() => plugin.parseTaskResult(ctx, { status: 'completed', url: 'http://unsafe.example/video' }), /HTTPS video URL/)
  assert.deepEqual(plugin.listArtifacts({ status: 'SUCCESS', data: done }), [{ key: 'video', type: 'video' }])
  const content = plugin.buildContentRequest({ artifactKey: 'video', data: done, clientRequest: { method: 'GET' } })
  assert.deepEqual(content, { url: 'https://cdn.example/video.mp4', method: 'GET', credentialless: true })
  console.log('Xiaoguai adapter checks passed.')
})().catch(error => { console.error(error); process.exitCode = 1 })
