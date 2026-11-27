import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { Toonflow } from '../media-desk/src/toonflow.js'
import { creativeChatTurn } from '../media-desk/src/creative-chat.js'
import { estimateVideoPrice, taskVideoPrice, videoCanvasOptions } from '../src/video-pricing.js'
import { makeVideoBody } from '../src/video-generation.js'
import { apply } from '../src/index.js'

test('canvas image ratios reach the gateway on the default and explicit routes', async t => {
  const endpoint = 'https://image.example/v1/images/generations'
  const provider = { id: 'landscape', model: 'qwen-image-3.0', endpoint, apiKeyEnv: 'IMAGE_TEST', authHeader: 'Authorization', authPrefix: 'Bearer ', imageBase64Path: 'data.0.b64_json', imageMimeType: 'image/png' }
  const fixed = { ...provider, id: 'fixed', requestBody: { prompt: '{{prompt}}', size: '1024x1024' } }
  const gpt = { ...provider, id: 'gpt', model: 'gpt-image-2.5-flare' }
  const setting = value => ({ get: () => value })
  let imageAdapter
  apply({
    credentials: { resolve: async () => ({ value: 'test-key' }) }, tools: { register() {} },
    on() {},
    inject(deps, callback) {
      if (deps.includes('tools')) callback({ plugin(_plugin, options) { if (options?.imageAdapter) imageAdapter = options.imageAdapter } })
    },
  }, { imageProviders: setting([provider, fixed, gpt]), defaultImageProvider: setting(provider.id), newApiAccount: setting(null) })
  const bridge = new Toonflow('/tmp', { imageAdapter, settings: { readRaw: async () => ({}) }, store: {}, video: {} })
  await bridge.startBroker()
  t.after(() => new Promise(resolve => bridge.broker.close(resolve)))
  const request = fetch
  const submitted = []
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(url, endpoint)
    submitted.push(JSON.parse(init.body))
    return Response.json({ data: [{ b64_json: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jW1sAAAAASUVORK5CYII=' }] })
  })
  const headers = { authorization: 'Bearer ' + bridge.brokerToken, 'content-type': 'application/json' }
  const catalog = await (await request(bridge.brokerUrl + '/media-models', { headers })).json()
  const selected = catalog.images.find(model => model.id === catalog.defaultImage)
  const square = catalog.images.find(model => model.imageRatios.length === 1)
  assert.deepEqual(square.imageRatios, ['1:1'])
  const generate = (model, ratio, extra = {}) => request(bridge.brokerUrl + '/image', { method: 'POST', headers, body: JSON.stringify({ model, ratio, prompt: 'test', ...extra }) })
  const ratios = ['1:1', '16:9', '9:16', '4:3', '3:4', '3:2', '2:3', '5:4', '4:5', '21:9', '2:1', '1:2', '3:1', '1:3']
  assert.deepEqual(new Set(selected.imageRatios), new Set(ratios))
  for (const ratio of ratios) {
    const model = ratio === '16:9' ? 'image-default' : selected.id
    assert.equal((await generate(model, ratio)).status, 200)
    const [width, height] = submitted.at(-1).size.split('x').map(Number)
    const [wide, high] = ratio.split(':').map(Number)
    assert.ok(width > 0 && height > 0)
    assert.equal(width * high, height * wide)
  }
  assert.equal((await generate(square.id, '9:16')).status, 400)
  assert.deepEqual(selected.imageSizes, ['1K', '2K'])
  assert.equal((await generate(selected.id, '9:16', { size: '2K' })).status, 200)
  const [w, h] = submitted.at(-1).size.split('x').map(Number)
  assert.equal(w * 16, h * 9)
  assert.ok(w * h > 1024 ** 2 && w * h <= 2048 ** 2)
  assert.equal((await generate(selected.id, '1:1', { size: '4K' })).status, 400)
  assert.equal((await generate(selected.id, '1:1', { background: 'transparent' })).status, 400)
  const full = catalog.images.find(model => model.label === gpt.model)
  assert.deepEqual(full.imageSizes, ['1K', '2K', '4K'])
  assert.equal((await generate(full.id, '16:9', { size: '4K', quality: 'xhigh', background: 'transparent' })).status, 200)
  assert.deepEqual(submitted.at(-1), { prompt: 'test', model: gpt.model, n: 1, size: '3840x2160', quality: 'xhigh', background: 'transparent' })
  assert.equal(submitted.length, ratios.length + 2)
})

test('canvas routes an explicitly selected media model without changing defaults', async () => {
  const called = []
  const image = { list: async () => [{ id: 'image-a', label: 'Image A' }, { id: 'image-b', label: 'Image B' }], info: async id => ({ provider: id, ready: true }), generate: async (info, _prompt, options) => { called.push(['image', info.provider, options.size]); return { ext: '.png', buffer: Buffer.from('test') } } }
  const shot = { seconds: 5, prompt: 'test' }
  const store = { read: async () => ({ items: [{ id: 'test', title: 'test', videoProject: { ratio: '9:16', shots: [shot] } }] }) }
  const submittedSettings = []
  const video = { adapter: { list: async () => [{ id: 'video-a', label: 'Video A' }, { id: 'video-b', label: 'Video B' }],
    estimate: async (id, input) => ({ price: id + '/' + input.duration, tips: '' }) }, start: async (...args) => {
    assert.equal(args[4].resolution, '720p')
    submittedSettings.push([args[4].outputDuration, args[4].ratio, args[4].outputRatio])
    called.push(['video', args[5], ...args.slice(6).filter(Boolean)])
  } }
  const settings = { readRaw: async () => ({ modelDefaults: { image: 'image-a', video: 'video-a' } }) }
  const bridge = new Toonflow('/tmp', { store, video, settings, imageAdapter: image })
  await bridge.startBroker()
  try {
    const request = (path, body) => fetch(`${bridge.brokerUrl}${path}`, { method: body ? 'POST' : 'GET', headers: { authorization: `Bearer ${bridge.brokerToken}`, 'content-type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}) })
    const catalog = await (await request('/media-models')).json()
    const imageB = catalog.images.find(x => x.label.startsWith('Image B'))
    const videoB = catalog.videos.find(x => x.label.startsWith('Video B'))
    assert.ok(imageB && videoB)
    assert.equal((await (await request('/video-price', { model: videoB.id, duration: 5 })).json()).price, 'video-b/5')
    assert.equal((await (await request('/video-price', { model: 'default', duration: 8 })).json()).price, 'video-a/8')
    assert.deepEqual(called, [])
    assert.equal((await request('/image', { model: imageB.id, prompt: 'test', ratio: '1:1' })).status, 200)
    const selection = { model: videoB.id, itemId: 'test', index: 0, expectedRatio: '9:16', ratio: '1:1', duration: 8, resolution: '720p' }
    assert.equal((await (await request('/video-price', selection)).json()).price, 'video-b/8')
    assert.equal((await request('/jobs', { ...selection, requestId: 'req', prompt: 'test', expectedDuration: 5, expectedPrompt: 'test', expectedSource: 'test' })).status, 200)
    assert.deepEqual(submittedSettings, [[8, '9:16', '1:1']])
    assert.equal(shot.seconds, 5)
    assert.deepEqual(called, [['image', 'image-b', '1024x1024'], ['video', 'video-b']])
    assert.equal((await request('/image', { model: 'image-removed', prompt: 'test', ratio: '1:1' })).status, 400)
    assert.equal((await request('/jobs', { model: 'video-removed', itemId: 'test', index: 0, requestId: 'req2', prompt: 'test', ratio: '9:16', duration: 5, expectedPrompt: 'test', expectedSource: 'test' })).status, 400)
    assert.deepEqual(called, [['image', 'image-b', '1024x1024'], ['video', 'video-b']])
    shot.video = { status: 'ready', src: 'media-desk/files/previous.mp4' }
    assert.equal((await request('/jobs', { model: videoB.id, itemId: 'test', index: 0, requestId: 'req2', prompt: 'revised', ratio: '9:16', duration: 5, resolution: '720p', expectedPrompt: 'test', expectedSource: 'test' })).status, 200)
    assert.deepEqual(called.at(-1), ['video', 'video-b', { prompt: 'revised' }])
    assert.equal(shot.video.src, 'media-desk/files/previous.mp4')
  } finally { await new Promise(resolve => bridge.broker.close(resolve)) }
})

test('video estimates honor gateway tariffs and group ranges without guessing unresolved input', () => {
  const gateway = { protocol: 'newapi-video', endpoint: 'https://token.aikna.cn/v1/videos', apiKeyEnv: 'DEEPIMAGE_NEWAPI_1' }
  const h3 = { ...gateway, id: 'newapi:1:video:minimax-h3-full-1080p', model: 'minimax-h3-full-1080p', billing: {
    quotaPerUnit: 500_000, cnyRate: 7, ratios: [1, 2], rules: [{ expression: 'tier("base", u("seconds") * 0.0114285714286)' }],
  } }
  assert.equal(estimateVideoPrice(h3, { duration: 5, resolution: '1080p' }).price, '约 28,571–57,143 积分')
  const wan = { ...gateway, id: 'newapi:1:video:wan3.0-video', model: 'wan3.0-video', billing: {
    quotaPerUnit: 500_000, ratios: [1], rules: [
      { plugin: 'alibaba', resolutions: ['720P', '1080P'], expression: 'u("resolution") == "720P" ? tier("720P", u("seconds") * 0.04) : tier("1080P", u("seconds") * 0.08)' },
      { plugin: 'other', resolutions: ['720p', '1080p'], expression: 'u("resolution") == "720p" ? tier("720p", u("seconds") * 0.06) : tier("1080p", u("seconds") * 0.12)' },
    ],
  } }
  assert.equal(estimateVideoPrice(wan, { duration: 5, resolution: '720p' }).price, '约 100,000–150,000 积分')
  assert.equal(estimateVideoPrice(wan, { duration: 5 }).price, '约 200,000–300,000 积分')
  assert.equal(estimateVideoPrice(wan, { duration: 31, resolution: '720p' }).price, '暂无费用估算')
  assert.equal(makeVideoBody(wan, { prompt: 'test', duration: 5, ratio: '9:16', resolution: '720p' }).metadata.parameters.ratio, '9:16')
  assert.equal(estimateVideoPrice({ ...wan, billing: { ...wan.billing, ratios: [null] } }, { duration: 5, resolution: '720p' }).price, '暂无费用估算')
  assert.equal(estimateVideoPrice({ ...wan, endpoint: 'https://other.example/v1/videos' }, { duration: 5, resolution: '720p' }).price, '暂无费用估算')
  assert.equal(taskVideoPrice('tier("base", 0.01 + u("tokens") * 7 / 1000000)', { tokens: 10000 }), 0.08)
  assert.equal(taskVideoPrice('tier("base", fixed(1))', { seconds: 5 }), null)
  assert.equal(taskVideoPrice('tier("base", u("seconds") * 2)|||when(body("field") == 1) * 2', { seconds: 5 }), null)
  const ark = { model: 'doubao-seedance-2-0-260128', endpoint: 'https://ark.cn-beijing.volces.com/api/v3/contents/generations/tasks' }
  assert.equal(estimateVideoPrice(ark, { duration: 5, ratio: '9:16', resolution: '720p' }).price, '约 ¥4.968')
  assert.equal(estimateVideoPrice(ark, { duration: 10, ratio: '9:16', resolution: '720p' }).price, '约 ¥9.936')
  assert.equal(estimateVideoPrice(ark, { duration: 5, ratio: '9:16', resolution: '720p', hasReferences: true }).price, '暂无费用估算')
})

test('canvas video tiers and Wan reference modes follow the chosen route', () => {
  const wan = model => ({ protocol: 'newapi-video', model })
  const image = { kind: 'image', url: 'data:image/png;base64,YQ==' }
  const second = { ...image, url: 'data:image/png;base64,Yg==' }
  for (const [model, minimum] of [['wan3.0-video-prime', '480p'], ['wan2.7-i2v-2026-04-25', '720p'], ['minimax-h3-full-1080p', '1080p']]) {
    const tiers = videoCanvasOptions(wan(model)).durationResolutionMap.flatMap(rule => rule.resolution)
    assert.equal(tiers[0], minimum)
    assert.ok(!tiers.includes('default'))
  }
  assert.equal(makeVideoBody(wan('wan2.7-i2v'), { ratio: 'adaptive', referenceMedia: [image] }).metadata.parameters, undefined)
  assert.deepEqual(makeVideoBody(wan('wan2.6-i2v'), { referenceMedia: [image] }).metadata.input, { img_url: image.url })
  assert.deepEqual(makeVideoBody(wan('wan2.7-i2v'), { referenceMedia: [image, second] }).metadata.input, { first_frame_url: image.url, last_frame_url: second.url })
  assert.deepEqual(makeVideoBody(wan('wan3.0-video-prime'), { referenceMedia: [image] }).metadata.input.media, [{ type: 'reference_image', url: image.url }])
  assert.throws(() => makeVideoBody(wan('wan2.2-kf2v-flash'), {}), /需要参考素材/)
  assert.throws(() => makeVideoBody(wan('wan2.6-i2v'), { referenceMedia: [image, second] }), /不支持/)
  assert.match(videoCanvasOptions(wan('wan2.2-s2v')).unavailableReason, /公网/)
})

test('broker quotes and submits legacy default at the lowest tier supported for that duration', async () => {
  const model = { id: 'quality', label: 'Quality', durationResolutionMap: [
    { duration: [5, 8], resolution: ['1080p', '720p'] }, { duration: [5], resolution: ['480p'] },
  ] }
  const quoted = [], submitted = []
  const video = { adapter: { listCanvas: async () => [model], estimate: async (_id, args) => { quoted.push(args.resolution); return { price: 'test' } } },
    start: async (...args) => { submitted.push(args[4].resolution) } }
  const shot = { seconds: 5, prompt: 'test' }
  const store = { read: async () => ({ items: [{ id: 'test', videoProject: { ratio: '9:16', shots: [shot] } }] }) }
  const bridge = new Toonflow('/tmp', { store, video, settings: { readRaw: async () => ({}) } })
  await bridge.startBroker()
  try {
    const request = (path, input) => fetch(bridge.brokerUrl + path, { method: 'POST', headers: { Authorization: 'Bearer ' + bridge.brokerToken }, body: JSON.stringify(input) })
    for (const [duration, resolution] of [[5, 'default'], [8, undefined], [5, '1080p']]) {
      assert.equal((await request('/video-price', { model: 'default', duration, resolution })).status, 200)
      assert.equal((await request('/jobs', { model: 'default', itemId: 'test', index: 0, requestId: 'req' + duration + String(resolution), prompt: 'test', ratio: '9:16', duration, resolution, expectedDuration: 5, expectedPrompt: 'test', expectedSource: '' })).status, 200)
    }
    assert.deepEqual(quoted, ['480p', '720p', '1080p'])
    assert.deepEqual(submitted, quoted)
  } finally { await new Promise(resolve => bridge.broker.close(resolve)) }
})

test('canvas broker rejects invalid combinations before starting a job and derives audio duration from its bytes', async t => {
  const started = []
  const model = { id: 'model', label: 'Model', mode: ['text', ['imageReference:9', 'videoReference:3', 'audioReference:3']] }
  const video = { adapter: { listCanvas: async () => [model] }, start: async (...args) => { started.push(args[4].referenceMedia) } }
  const shot = { seconds: 5, prompt: 'test' }
  const store = { read: async () => ({ items: [{ id: 'item', videoProject: { ratio: '9:16', shots: [shot] } }] }) }
  const bridge = new Toonflow('/tmp', { store, video, settings: { readRaw: async () => ({ modelDefaults: { video: 'model' } }) } })
  await bridge.startBroker()
  t.after(() => new Promise(resolve => bridge.broker.close(resolve)))
  const post = referenceMedia => fetch(bridge.brokerUrl + '/jobs', { method: 'POST', headers: { authorization: 'Bearer ' + bridge.brokerToken },
    body: JSON.stringify({ model: 'default', itemId: 'item', index: 0, requestId: 'test', prompt: 'test', duration: 5, ratio: '9:16', expectedPrompt: 'test', expectedSource: '', referenceMedia }) })
  const image = { kind: 'image', url: 'data:image/png;base64,YQ==' }
  function wav(duration) {
    const bytes = Math.round(duration * 8000)
    const buffer = Buffer.alloc(44 + bytes)
    buffer.write('RIFF'); buffer.writeUInt32LE(36 + bytes, 4); buffer.write('WAVEfmt ', 8); buffer.writeUInt32LE(16, 16)
    buffer.writeUInt16LE(1, 20); buffer.writeUInt16LE(1, 22); buffer.writeUInt32LE(8000, 24); buffer.writeUInt32LE(8000, 28)
    buffer.writeUInt16LE(1, 32); buffer.writeUInt16LE(8, 34); buffer.write('data', 36); buffer.writeUInt32LE(bytes, 40)
    return { kind: 'audio', url: 'data:audio/wav;base64,' + buffer.toString('base64'), duration: 0.1 }
  }
  assert.equal((await post(Array(10).fill(image))).status, 400)
  assert.equal((await post([wav(1)])).status, 400)
  const total = await post([...Array(9).fill(image), ...Array(3).fill({ kind: 'video', url: 'https://example.org/a.mp4' }), wav(1)])
  assert.match((await total.json()).error, /合计最多 12/)
  const missing = await post([image, { kind: 'audio', url: 'data:audio/wav;base64,YQ==', duration: 1 }])
  if (missing.status === 503) { t.skip('FFprobe is unavailable'); return }
  assert.equal(missing.status, 400)
  const tooLong = await post([image, wav(15.002)])
  assert.match((await tooLong.json()).error, /每段参考音频最长 15/)
  const sum = await post([image, wav(8), wav(7.001)])
  assert.match((await sum.json()).error, /累计时长/)
  assert.equal(started.length, 0)
  assert.equal((await post([image, wav(0.25), wav(14.75)])).status, 200)
  assert.deepEqual(started[0].slice(1).map(row => row.duration), [0.25, 14.75])
})

test('Ark canvas settings route frames, reference roles, aspect ratio and sound independently', () => {
  const provider = { model: 'doubao-seedance-2-0-260128', endpoint: 'https://ark.cn-beijing.volces.com/api/v3/contents/generations/tasks' }
  const config = videoCanvasOptions(provider)
  assert.ok(config.mode.includes('startEndRequired'))
  assert.ok(config.videoRatios.includes('adaptive'))
  assert.equal(config.audio, 'optional')
  const base = { prompt: 'test', ratio: '21:9', resolution: '480p', duration: 7, generateAudio: false }
  const first = { kind: 'image', url: 'data:image/png;base64,YQ==', role: 'first_frame' }
  const last = { ...first, role: 'last_frame' }
  const frames = makeVideoBody(provider, { ...base, referenceMedia: [first, last] })
  assert.deepEqual(frames.content.slice(1).map(x => x.role), ['first_frame', 'last_frame'])
  assert.equal(frames.generate_audio, false)
  assert.equal(frames.ratio, '21:9')
  assert.equal(frames.duration, 7)
  assert.throws(() => makeVideoBody(provider, { ...base, referenceMedia: [last] }), /首尾帧/)
  const refs = [{ kind: 'image', url: first.url }, { kind: 'audio', duration: 0.5, url: 'data:audio/wav;base64,YQ==' }]
  assert.deepEqual(makeVideoBody(provider, { ...base, referenceMedia: refs }).content.slice(1).map(x => x.role), ['reference_image', 'reference_audio'])
  assert.equal(makeVideoBody(provider, { ...base, generateAudio: true }).generate_audio, true)
  assert.equal(estimateVideoPrice(provider, base).price.startsWith('约 ¥'), true)
  assert.match(estimateVideoPrice(provider, { ...base, ratio: 'adaptive' }).tips, /自适应/)
  const pinned = { ...provider, requestBody: { content: [], generate_audio: false } }
  assert.notEqual(videoCanvasOptions(pinned).audio, 'optional')
  assert.equal(makeVideoBody(pinned, { ...base, generateAudio: true }, body => ({ ...body })).generate_audio, false)
})

test('creating a video node uses the active project and skips generation without a default', async () => {
  const item = { id: 'project', title: 'Test project' }
  const state = { items: [item], chat: [] }
  const store = { read: async () => state, mutate: async (_label, change) => change(state) }
  const settings = { readRaw: async () => ({ modelDefaults: { video: '' } }) }
  const adapter = { list: async () => [{ id: 'a', label: 'Video A' }, { id: 'b', label: 'Video B' }] }
  const bridge = new Toonflow('/tmp', { store, video: { adapter }, settings })
  bridge.ready = {}
  const calls = []
  const directory = resolve('/tmp/workspaces/project')
  const target = { connectionId: 'active', directory, canvasId: 'second.json' }
  bridge.call = async (name, args, destination) => {
    calls.push({ name, args })
    if (name === 'getAppState') return { workspaceRoot: '/tmp/workspaces', connections: [
      { id: 'other', state: { directory: '/tmp/workspaces/other', canvasId: 'first.json' } },
      { id: 'active', state: { directory, canvasId: 'second.json' } },
    ] }
    assert.deepEqual(destination, target)
    if (name === 'getCanvas') return { details: { availableNodeTypes: [{ type: 'remote-videoGenerationNode' }], viewport: { x: 0, y: 0, zoom: 1 }, nodeCount: 3 } }
    if (name === 'addNode') return { details: { node: { id: 'new-video' } } }
    if (name === 'nodeTools' && args.name === 'node:setConfig') return {}
    assert.fail(`Unexpected canvas tool ${name}`)
  }
  const options = { createVideoNode: (id, model) => bridge.createVideoNode(id, model) }
  const input = { focusId: item.id, message: '帮我创建一个视频生成节点' }
  const { answer } = await creativeChatTurn(null, store, {}, input, options)
  assert.deepEqual(answer.errors, [])
  assert.deepEqual(answer.receipts, [{ kind: 'workspace', target: 'canvas', text: '查看视频生成节点', nodeId: 'new-video', canvasId: 'second.json' }])
  assert.deepEqual(calls.map(call => call.name), ['getAppState', 'getCanvas', 'addNode'])
  const selected = await creativeChatTurn(null, store, {}, { ...input,
    message: '帮我在画布上新建一个空白的视频生成节点，可以吗？', turn: { models: { video: 'b' }, tags: [] } }, options)
  assert.match(selected.answer.text, /Video B/)
  assert.match(calls.at(-1).args.args.modelId, /^video-[a-f0-9]{32}$/)
  assert.equal(calls.at(-1).args.name, 'node:setConfig')
  assert.equal(item.videoProject, undefined)
})

test('standalone canvas jobs use the selected workbench model and keep the storyboard intact', async t => {
  const root = await mkdtemp(join(tmpdir(), 'toonflow-node-video-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const fixture = join(root, 'fixture.mp4')
  await writeFile(fixture, 'video fixture')
  const shots = [{ seconds: 5, prompt: 'Existing shot' }]
  const state = { items: [{ id: 'project', videoProject: { ratio: '9:16', shots } }] }
  const store = { filesDir: root, read: async () => state, mutate: async (_label, change) => change(state) }
  const settings = { readRaw: async () => ({ modelDefaults: { video: '' } }) }
  const submissions = []
  const resumed = []
  let completeResume
  const adapter = {
    list: async () => [{ id: 'video-b', label: 'Video B' }, { id: 'video-c', label: 'Video C' }],
    async generate(args, submitted) {
      assert.equal(args.ratio, '1:1')
      submissions.push(args.provider)
      await submitted(args.provider, 'original-task')
      return { provider: args.provider, taskId: 'original-task', needsAttention: true, message: '等待查询' }
    },
    async resume(provider, taskId) {
      resumed.push(taskId)
      await new Promise(done => { completeResume = done })
      return { terminal: 'success', provider, taskId, videoAttachment: 'fixture' }
    },
    filePath: () => fixture,
  }
  const bridge = new Toonflow(root, { store, video: { adapter }, settings })
  await bridge.startBroker()
  t.after(() => new Promise(resolveClose => bridge.broker.close(resolveClose)))
  const request = (path, body) => fetch(bridge.brokerUrl + path, { method: body ? 'POST' : 'GET',
    headers: { authorization: `Bearer ${bridge.brokerToken}`, 'content-type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}) })
  const { videos } = await (await request('/media-models')).json()
  const task = { itemId: '', index: 0, requestId: 'standalone', prompt: 'Coffee', ratio: '1:1', duration: 5 }
  assert.equal((await request('/jobs', { ...task, model: 'default' })).status, 400)
  assert.deepEqual(submissions, [])
  const result = await request('/jobs', { ...task, model: videos[0].id })
  assert.equal(result.status, 200)
  const query = '?itemId=&index=0&requestId=standalone'
  async function waitForStatus(expected) {
    for (let attempt = 0; attempt < 30; attempt++) {
      const { status } = await (await request('/jobs' + query)).json()
      if (status === expected) return
      await new Promise(done => setTimeout(done, 20))
    }
    assert.fail(`Canvas job did not reach ${expected}`)
  }
  await waitForStatus('waiting')
  try {
    const recheck = await request('/jobs', { ...task, model: videos[0].id })
    assert.equal((await recheck.json()).status, 'processing')
    assert.deepEqual(resumed, ['original-task'])
  } finally {
    completeResume?.()
  }
  await waitForStatus('ready')
  assert.equal(await (await request('/file' + query)).text(), 'video fixture')
  assert.equal((await request('/jobs', { ...task, model: videos[0].id })).status, 200)
  assert.deepEqual(submissions, ['video-b'])
  assert.deepEqual(shots, [{ seconds: 5, prompt: 'Existing shot' }])
})
