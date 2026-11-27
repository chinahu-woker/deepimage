const test = require('node:test')
const assert = require('node:assert/strict')

const json = (value, status = 200) => new Response(JSON.stringify(value), { status, headers: { 'content-type': 'application/json' } })
const signal = () => new AbortController().signal
async function fixture(t) {
  const { apply, waitForVideoTask } = await import('../src/index.js')
  const providers = ['minimax-h3-full-1080p', 'doubao-seedance-2-0-fast-260128', 'doubao-seedance-2-0-260128', 'fourth'].map(model => ({ id: model, model, protocol: 'newapi-video', endpoint: 'https://example.com/v1/videos', statusEndpointTemplate: 'https://example.com/v1/videos/{taskId}', apiKeyEnv: 'TEST', authHeader: 'Authorization', authPrefix: 'Bearer ', taskIdPath: 'id', statusPath: 'status', videoUrlPath: 'url', errorPath: 'error.message', successStatuses: ['completed'], failureStatuses: ['failed', 'cancelled'] }))
  const tools = new Map(), get = value => ({ get: () => value })
  const ctx = { on() {}, inject() {}, tools: { register(tool) { tools.set(tool.name, tool) } }, credentials: { async resolve() { return { value: 'secret-test-key' } } }, get() { return { async saveFileStream({ data }) { for await (const _ of data) {} return { attachmentId: 'video', name: 'video.mp4' } } } } }
  const config = { imageProviders: get([]), videoProviders: get(providers), defaultImageProvider: get(''), newApiAccount: get(null), timeoutMs: get(300000), videoWaitTimeoutMs: get(100) }
  apply(ctx, config)
  const original = global.fetch; t.after(() => { global.fetch = original })
  return { providers, tools, ctx, config, waitForVideoTask, args: { provider: providers[0].id, prompt: 'matcha', duration: 10, resolution: '1080x1920', ratio: '9:16' } }
}

test('原会话 MiniMax 请求改为 9:16，Seedance 明确传递 1080p 和竖屏', async t => {
  const f = await fixture(t), bodies = []
  global.fetch = async (url, init) => {
    if (init.method === 'POST') { bodies.push(JSON.parse(init.body)); return json({ id: 'task' }) }
    return url.endsWith('/content') ? new Response('video', { headers: { 'content-type': 'video/mp4' } }) : json({ status: 'completed' })
  }
  for (const provider of f.providers.slice(0, 3)) await f.tools.get('generate_video').execute({ ...f.args, provider: provider.id }, { signal: signal() })
  assert.equal(bodies[0].size, '9:16')
  for (const body of bodies.slice(1)) { assert.deepEqual(body.metadata, { resolution: '1080p', ratio: '9:16' }); assert.equal(body.seconds, '10') }
})

test('HTTP 400 保留安全错误信息并自动换模型，同一任务完成后下载', async t => {
  const f = await fixture(t), bodies = [], methods = []
  global.fetch = async (url, init) => {
    methods.push(init.method)
    if (init.method === 'POST') {
      const body = JSON.parse(init.body); bodies.push(body)
      return bodies.length === 1 ? json({ error: { code: 'bad_size', message: 'unsupported video size secret-test-key https://provider.example/?token=hidden' } }, 400) : json({ id: 'fallback-task' })
    }
    return url.endsWith('/content') ? new Response('video', { headers: { 'content-type': 'video/mp4' } }) : json({ status: 'completed' })
  }
  const result = await f.tools.get('generate_video').execute(f.args, { signal: signal() })
  assert.equal(result.terminal, 'success'); assert.equal(result.taskId, 'fallback-task')
  assert.equal(bodies.length, 2); assert.equal(result.attempts.length, 2)
  assert.match(result.attempts[0].message, /bad_size.*unsupported video size/)
  assert.doesNotMatch(JSON.stringify(result), /secret-test-key|token=hidden/)
  assert.match(bodies[0].prompt, /detailed_description:/)
  assert.ok(bodies[0].prompt.includes(f.args.prompt))
  assert.equal(bodies[1].prompt, f.args.prompt)
  assert.deepEqual(methods, ['POST', 'POST', 'GET', undefined])
  const rendered = f.tools.get('generate_video').output.render({}, result).map(x => x.text || '').join('\n')
  assert.match(rendered, /Provider: doubao-seedance/); assert.match(rendered, /Task ID: fallback-task/)
})

test('明确失败最多尝试三个模型；限定模型、审核、额度失败不自动切换', async t => {
  const f = await fixture(t)
  for (const scenario of [{ message: 'model unavailable', max: 3 }, { message: 'model unavailable', allowFallback: false, max: 1 }, { message: 'content_policy_violation', max: 1 }, { message: 'insufficient_quota', max: 1 }]) {
    let submits = 0
    global.fetch = async (_url, init) => init.method === 'POST' ? (submits++, json({ id: `task-${submits}` })) : json({ status: 'failed', error: { message: scenario.message } })
    const result = await f.tools.get('generate_video').execute({ ...f.args, allowFallback: scenario.allowFallback !== false }, { signal: signal() })
    assert.equal(submits, scenario.max); assert.equal(result.terminal, 'failure')
  }
})

test('未知提交结果、HTTP 超时、凭据失败和用户取消不会重复提交', async t => {
  const f = await fixture(t)
  for (const status of [401, 403, 408, 429, 500, 502, 504, 200]) {
    let submits = 0
    global.fetch = async () => { submits++; return json({}, status) }
    await assert.rejects(f.tools.get('generate_video').execute(f.args, { signal: signal() }))
    assert.equal(submits, 1)
  }
  let calls = 0; global.fetch = async () => { calls++; throw new TypeError('connection lost') }
  await assert.rejects(f.tools.get('generate_video').execute(f.args, { signal: signal() })); assert.equal(calls, 1)
  const controller = new AbortController(); controller.abort(new Error('user cancelled'))
  await assert.rejects(f.tools.get('generate_video').execute(f.args, { signal: controller.signal }), /user cancelled/); assert.equal(calls, 1)
})

test('短暂查询失败继续同一任务，超时携带完整续查参数，审核也不换模型', async t => {
  const f = await fixture(t), urls = []
  const provider = { ...f.providers[0], protocol: 'json' }
  global.fetch = async url => { urls.push(url); if (urls.length === 1) return json({}, 503); if (urls.length === 2) throw new TypeError('network'); return json({ status: 'completed', url: 'https://example.com/done.mp4' }) }
  const opts = { ctx: f.ctx, provider, taskId: 'same-task', signal: signal(), timeoutMs: 100, pollIntervalMs: 1, maxResponseBytes: 10000 }
  assert.equal((await f.waitForVideoTask(opts)).terminal, 'success')
  assert.equal(urls.length, 3); assert.equal(new Set(urls).size, 1)
  global.fetch = async () => json({ status: 'in_progress', progress: 50 })
  const pending = await f.waitForVideoTask({ ...opts, timeoutMs: 12 })
  assert.equal(pending.nextAction, 'check_video_task'); assert.equal(pending.taskId, 'same-task')
  let checks = 0
  global.fetch = async () => { checks++; return json({ status: 'review', review_required: true }) }
  const review = await f.waitForVideoTask({ ...opts, timeoutMs: 12, reviewPollIntervalMs: 100 })
  assert.equal(review.reviewRequired, true); assert.equal(checks, 1)
})

test('check_video_task 默认持续轮询；wait=false 只查询一次', async t => {
  const f = await fixture(t), provider = f.providers[0]
  provider.protocol = 'json'; f.config.videoWaitTimeoutMs = { get: () => 15000 }
  let checks = 0
  global.fetch = async (_url, init) => { assert.equal(init.method, 'GET'); return json(++checks === 1 ? { status: 'processing' } : { status: 'completed', url: 'https://example.com/done.mp4' }) }
  const result = await f.tools.get('check_video_task').execute({ provider: provider.id, taskId: 'existing' }, { signal: signal() })
  assert.equal(result.terminal, 'success'); assert.equal(checks, 2)
  checks = 0
  const peek = await f.tools.get('check_video_task').execute({ provider: provider.id, taskId: 'existing', wait: false }, { signal: signal() })
  assert.equal(peek.status, 'processing'); assert.equal(checks, 1)
})

test('视频等待预算独立于 HTTP 的 5 分钟预算', async t => {
  const { VIDEO_WAIT_TIMEOUT_MS, generateVideoWithFallback } = await import('../src/video-generation.js')
  const f = await fixture(t)
  assert.equal(VIDEO_WAIT_TIMEOUT_MS, 1800000)
  await generateVideoWithFallback({ providers: new Map(f.providers.map(p => [p.id, p])), args: f.args, signal: signal(), timeoutMs: VIDEO_WAIT_TIMEOUT_MS,
    submit: async () => ({ taskId: 'existing' }),
    monitor: async (provider, submitted, budget) => { assert.ok(budget > 300000); return { provider: provider.id, ...submitted, status: 'completed', terminal: 'success', message: 'done' } },
  })
})

test('生成已受理但轮询超时不切换模型，附件下载临时失败继续取同一结果', async t => {
  const f = await fixture(t)
  f.config.videoWaitTimeoutMs = { get: () => 15 }
  let submits = 0
  global.fetch = async (_url, init) => init.method === 'POST' ? (submits++, json({ id: 'pending-task' })) : json({ status: 'in_progress' })
  const pending = await f.tools.get('generate_video').execute(f.args, { signal: signal() })
  assert.equal(submits, 1); assert.equal(pending.taskId, 'pending-task'); assert.equal(pending.nextAction, 'check_video_task')
  let downloads = 0
  global.fetch = async (url, init) => {
    assert.notEqual(init.method, 'POST')
    if (url.endsWith('/content')) return ++downloads === 1 ? new Response('', { status: 503 }) : new Response('video', { headers: { 'content-type': 'video/mp4' } })
    return json({ status: 'completed' })
  }
  const result = await f.waitForVideoTask({ ctx: f.ctx, provider: f.providers[0], taskId: 'pending-task', signal: signal(), timeoutMs: 100, pollIntervalMs: 1, maxResponseBytes: 10000 })
  assert.equal(result.terminal, 'success'); assert.equal(downloads, 2)
})
