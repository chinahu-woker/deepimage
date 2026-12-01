const test = require('node:test')
const assert = require('node:assert/strict')

function fixture() {
  const provider = { id: 'test', endpoint: 'https://example.com/v1/videos', model: 'test-model', apiKeyEnv: 'TEST', authHeader: 'Authorization', authPrefix: 'Bearer ', statusEndpointTemplate: 'https://example.com/v1/videos/{taskId}', taskIdPath: 'id', statusPath: 'status', videoUrlPath: 'url', errorPath: 'error.message', successStatuses: ['completed'], failureStatuses: ['failed'] }
  const tools = new Map(), get = value => ({ get: () => value })
  const ctx = { on() {}, inject() {}, tools: { register(tool) { tools.set(tool.name, tool) } }, credentials: { async resolve() { return { value: 'fixture-key' } } }, get() { return { async saveFileStream({ data }) { const chunks = []; for await (const chunk of data) chunks.push(chunk); return { attachmentId: 'file-id', name: 'generated-video.mp4', bytes: Buffer.concat(chunks).length } }, fileHostPath() {} } } }
  const config = { imageProviders: get([]), videoProviders: get([provider]), defaultImageProvider: get(''), newApiAccount: get(null), timeoutMs: get(300000) }
  return { provider, tools, ctx, config }
}
const json = value => new Response(JSON.stringify(value), { headers: { 'content-type': 'application/json' } })

test('生成视频自动查询同一任务并返回可预览结果', async t => {
  const { apply } = await import('../src/index.js')
  const { provider, tools, ctx, config } = fixture(); apply(ctx, config)
  const old = global.fetch; t.after(() => { global.fetch = old })
  const requests = []
  global.fetch = async (url, init) => { requests.push([String(url), init.method]); return init.method === 'POST' ? json({ id: 'task-1', status: 'queued' }) : json({ status: 'completed', url: 'https://example.com/video.mp4' }) }
  const value = await tools.get('generate_video').execute({ provider: 'test', prompt: 'cat', duration: 5, resolution: '720p' }, { signal: new AbortController().signal })
  assert.equal(value.videoUrl, 'https://example.com/video.mp4')
  assert.deepEqual(requests.map(item => item[1]), ['POST', 'GET'])
  assert.ok(requests[1][0].endsWith('/task-1'))
  assert.ok(tools.get('generate_video').output.render({}, value).some(part => part.text === 'Video URL: https://example.com/video.mp4'))
  provider.protocol = 'newapi-video'
  let submittedBody
  global.fetch = async (url, init) => { if (init.method === 'POST') { submittedBody = JSON.parse(init.body); return json({ id: 'task-2' }) } return String(url).endsWith('/content') ? new Response(Buffer.from('video'), { headers: { 'content-type': 'video/mp4' } }) : json({ status: 'completed' }) }
  const file = await tools.get('generate_video').execute({ provider: 'test', prompt: 'cat', duration: 5, resolution: '1280x720' }, { signal: new AbortController().signal })
  assert.equal(submittedBody.seconds, '5')
  assert.equal(submittedBody.size, '1280x720')
  assert.equal(file.videoAttachment.name, 'generated-video.mp4')
  assert.ok(tools.get('generate_video').output.render({}, file).some(part => part.type === 'file'))
})

test('轮询继续处理中的任务，并区分失败和超时', async t => {
  const { waitForVideoTask } = await import('../src/index.js')
  const { provider, ctx } = fixture()
  const old = global.fetch; t.after(() => { global.fetch = old })
  let reads = 0
  global.fetch = async () => json(++reads < 3 ? { status: 'processing' } : { status: 'completed', url: 'https://example.com/done.mp4' })
  const opts = { ctx, provider, taskId: 'same-task', signal: new AbortController().signal, timeoutMs: 100, maxResponseBytes: 10000, pollIntervalMs: 2 }
  assert.equal((await waitForVideoTask(opts)).videoUrl, 'https://example.com/done.mp4')
  assert.equal(reads, 3)
  global.fetch = async () => json({ status: 'failed', error: { message: 'quota' } })
  assert.match((await waitForVideoTask(opts)).message, /failed.*quota/)
  global.fetch = async () => json({ status: 'failed', fail_reason:'参考视频无法解码 https://example.com/private' })
  const failed = await waitForVideoTask(opts)
  assert.equal(failed.terminal, 'failure')
  global.fetch = async () => json({ status:'failed', data:{ fail_reason:'参考素材的画面尺寸过小' }, message:'通用状态' })
  assert.match((await waitForVideoTask(opts)).message, /参考素材的画面尺寸过小/)
  assert.match(failed.message, /参考视频无法解码/)
  assert.doesNotMatch(failed.message, /example\.com/)
  global.fetch = async () => json({ status: 'processing' })
  const keepAlive = setTimeout(() => {}, 100)
  const pending = await waitForVideoTask({ ...opts, timeoutMs: 15 })
  clearTimeout(keepAlive)
  assert.equal(pending.taskId, 'same-task')
  assert.match(pending.message, /timed out.*same task/i)
  const controller = new AbortController(); controller.abort(new Error('cancelled by user'))
  await assert.rejects(waitForVideoTask({ ...opts, signal: controller.signal }), /cancelled by user/)
})

test('多图接口保留全部返回图片', async t => {
  const { apply } = await import('../src/index.js')
  const { provider, tools, ctx, config } = fixture(); config.imageProviders = { get: () => [provider] }; config.defaultImageProvider = { get: () => 'test' }; provider.imageUrlPath = 'data.0.url'; provider.imageBase64Path = 'data.0.b64_json'; apply(ctx, config)
  const old = global.fetch; t.after(() => { global.fetch = old })
  global.fetch = async () => json({ data: [{ url: 'https://example.com/1.png' }, { url: 'https://example.com/2.png' }] })
  const output = await tools.get('generate_image').execute({ prompt: 'two', count: 2 }, { signal: new AbortController().signal })
  assert.deepEqual(output.images.map(item => item.imageUrl), ['https://example.com/1.png', 'https://example.com/2.png'])
  assert.equal(tools.get('generate_image').output.render({}, output).filter(part => /Image #\d+ URL/.test(part.text || '')).length, 2)
  const refs = []
  ctx.get = () => ({ async saveImage({ data }) { const ref = { attachmentId: `image-${refs.length}`, mediaType: 'image/png', bytes: data.length, width: 1, height: 1 }; refs.push(ref); return ref } })
  provider.imageMimeType = 'image/png'
  global.fetch = async () => json({ data: [{ b64_json: Buffer.from('one').toString('base64') }, { url: 'https://example.com/2.png' }, { b64_json: Buffer.from('three').toString('base64') }] })
  const mixed = await tools.get('generate_image').execute({ prompt: 'mixed', count: 3 }, { signal: new AbortController().signal })
  assert.equal(mixed.images.length, 3)
  assert.equal(refs.length, 2)
  const blocks = tools.get('generate_image').output.render({}, mixed)
  assert.equal(blocks.filter(item => item.type === 'image').length, 2)
  assert.ok(blocks.some(item => item.text === 'Image #2 URL: https://example.com/2.png'))
})

test('Harness 使用配置的文字模型写 H3 提示词，视频渠道收到完整分镜', async t => {
  const { apply } = await import('../src/index.js')
  const { ctx, config, tools, provider } = fixture()
  Object.assign(provider, { model: 'minimax-h3-full-1080p', protocol: 'newapi-video' })
  const written = 'subject_definitions:\n<Subject 1> 是一只猫。\nsummary:\n[text to video] 猫跃上窗台。\nretention_analysis:\n<Subject 1>: fully_preserved\ndetailed_description:\n[Shot 1] 猫蹬地起跳，落在窗台，抬头望向窗外。\noverall_soundscape:\n爪子落地声。\nnon_diegetic_music:\nN/A'
  const input = '猫跳上窗台朝窗外看'
  let writes = 0
  const llm = { prepareCall: async () => ({ config: {}, stream: async function* (request) {
    writes++
    assert.match(request.system, /retention_analysis/)
    assert.equal(JSON.parse(request.messages[0].content[0].text).prompt, input)
    yield { type: 'text-delta', text: written }
  } }) }
  const originalGet = ctx.get
  ctx.get = name => name === 'llm' ? llm : name === 'agentDefaultModel' ? { currentSelection: () => ({ provider: 'fixture', model: 'text' }) } : originalGet(name)
  const originalFetch = global.fetch
  t.after(() => { global.fetch = originalFetch })
  global.fetch = async (url, init) => {
    if (init.method === 'POST') {
      assert.deepEqual(JSON.parse(init.body), { model: provider.model, prompt: written, seconds: '5', size: '9:16' })
      return json({ id: 'h3-task' })
    }
    return String(url).endsWith('/content') ? new Response('video', { headers: { 'content-type': 'video/mp4' } }) : json({ status: 'completed' })
  }
  apply(ctx, config)
  const result = await tools.get('generate_video').execute({ provider: provider.id, prompt: input, duration: 5, ratio: '9:16' }, { signal: new AbortController().signal })
  assert.equal(result.terminal, 'success')
  assert.equal(writes, 1)
})
