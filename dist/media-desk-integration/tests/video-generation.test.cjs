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

test('画布万相先上传原参考媒体，同步保留时长；停止后不再上传或收费', async t => {
  const { apply } = await import('../src/index.js')
  const { provider, ctx, config, tools } = fixture()
  Object.assign(provider,{id:'newapi:1:video:wan3.0-video',model:'wan3.0-video',protocol:'newapi-video',apiKeyEnv:'DEEPIMAGE_NEWAPI_1',
    endpoint:'https://token.aikna.cn/v1/videos',statusEndpointTemplate:'https://token.aikna.cn/v1/videos/{taskId}'})
  let adapter,stopped=false
  config.newApiAccount={get:()=>({id:1})}
  ctx.inject=(dependencies,action)=>{if(dependencies.length===1 && dependencies[0]==='tools')action({plugin(_plugin,options){if(options?.videoAdapter)adapter=options.videoAdapter}})}
  apply(ctx,config)
  const original=global.fetch;t.after(()=>{global.fetch=original})
  const requests=[],bodies=[]
  let stopDuringUpload=false
  global.fetch=async(url,init)=>{
    if(String(url).endsWith('/autodl-comfyui/media')) {
      requests.push('upload');bodies.push(init.body)
      if(stopDuringUpload)stopped=true
      return json({path:'/autodl-comfyui/media/'+String(bodies.length).padStart(48,'0')+'.mp3'})
    }
    requests.push(init.method || 'GET')
    if(String(url).endsWith('/output.mp4'))return new Response(Buffer.from('fixture-video'),{headers:{'content-type':'video/mp4'}})
    if(init.method==='POST') {
      const body=JSON.parse(init.body)
      assert.equal(body.metadata.input.media[0].url,image.url)
      assert.ok(body.metadata.input.media.slice(1).every(row=>row.url.startsWith('https://')))
      return json({id:'canvas-task'})
    }
    return json({status:'completed',metadata:{url:'https://dashscope-result.oss-cn-beijing.aliyuncs.com/output.mp4'}})
  }
  const audio=Buffer.alloc(44+16000*2*2)
  audio.write('RIFF');audio.writeUInt32LE(audio.length-8,4);audio.write('WAVEfmt ',8);audio.writeUInt32LE(16,16);audio.writeUInt16LE(1,20);audio.writeUInt16LE(1,22);audio.writeUInt32LE(16000,24);audio.writeUInt32LE(32000,28);audio.writeUInt16LE(2,32);audio.writeUInt16LE(16,34);audio.write('data',36);audio.writeUInt32LE(audio.length-44,40)
  const image={kind:'image',url:'data:image/png;base64,aW1hZ2U='}
  const args={provider:provider.id,prompt:'live action',duration:5,ratio:'16:9',resolution:'720p',allowFallback:false,
    referenceMedia:[image,...[1,2].map(()=>({kind:'audio',duration:2,url:'data:audio/wav;base64,'+audio.toString('base64')}))],
    beforeReferenceUpload:()=>{if(stopped)throw Object.assign(new Error('run stopped'),{code:'RUN_STOPPED'})}}
  let paid=0
  const result=await adapter.generate(args,()=>{},()=>{},undefined,()=>{paid++})
  assert.equal(result.terminal,'success');assert.equal(paid,1)
  assert.deepEqual(requests,['upload','upload','POST','GET','GET'])
  assert.deepEqual(bodies,[audio,audio])
  assert.equal(args.referenceMedia[1].duration,2)
  requests.length=0;bodies.length=0
  const {beforeReferenceUpload,...toolArgs}=args
  const toolResult=await tools.get('generate_video').execute(toolArgs,{signal:new AbortController().signal})
  assert.equal(toolResult.terminal,'success')
  assert.deepEqual(requests,['upload','upload','POST','GET','GET'])
  assert.deepEqual(bodies,[audio,audio])
  assert.ok(args.referenceMedia.slice(1).every(row=>row.url.startsWith('data:')))
  requests.length=0;bodies.length=0;stopDuringUpload=true
  await assert.rejects(adapter.generate(args,()=>{},()=>{},undefined,()=>{paid++}),/run stopped/)
  assert.deepEqual(requests,['upload']);assert.equal(paid,1)
})

test('上传阶段停止或授权失效时不改用其他模型继续处理', async () => {
  const {generateVideoWithFallback}=await import('../src/video-generation.js')
  for(const code of ['RUN_STOPPED','APPROVAL_STALE','ACCOUNT_CHANGED']) {
    const base={id:'one',model:'wan3.0-video',endpoint:'https://relay.example/v1/videos',apiKeyEnv:'same-account'}
    let attempts=0
    await assert.rejects(generateVideoWithFallback({providers:new Map([['one',base],['two',{...base,id:'two',model:'other'}]]),args:{provider:'one'},timeoutMs:1000,
      submit:async()=>{attempts++;throw Object.assign(new Error('request no longer authorized'),{code,definiteRejection:true})},monitor:assert.fail}),{code})
    assert.equal(attempts,1)
  }
})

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

test('同一成片并发检查只直连 OSS 一次，缓存附件，删除附件后重新下载', async t => {
  const fs = require('node:fs/promises'), os = require('node:os'), path = require('node:path')
  const { apply } = await import('../src/index.js')
  const { provider, tools, ctx, config } = fixture()
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'deepoperation-video-'))
  const file = path.join(temp, 'video.mp4')
  t.after(() => fs.rm(temp, { recursive: true, force: true }))
  provider.protocol = 'newapi-video'
  const service = ctx.get()
  ctx.get = () => service
  const save = service.saveFileStream
  service.saveFileStream = async args => { const ref = await save(args); await fs.writeFile(file, 'mock-video'); return ref }
  service.fileHostPath = () => file
  apply(ctx, config)
  const url = 'https://dashscope-test.oss-accelerate.aliyuncs.com/movie.mp4?signature=fixture'
  let downloads = 0
  t.mock.method(global, 'fetch', async (target, init) => {
    if (target === url) {
      downloads++
      assert.equal(new Headers(init.headers).has('authorization'), false)
      assert.equal(init.redirect, 'error')
      await new Promise(resolve => setTimeout(resolve, 10))
      return new Response('mock-video', { headers: { 'content-type': 'video/mp4' } })
    }
    assert.equal(target, 'https://example.com/v1/videos/existing')
    assert.equal(new Headers(init.headers).get('authorization'), 'Bearer fixture-key')
    return json({ status: 'completed', metadata: { url } })
  })
  const check = () => tools.get('check_video_task').execute({ provider: 'test', taskId: 'existing', wait: false }, { signal: new AbortController().signal })
  await Promise.all([check(), check()]); await check()
  assert.equal(downloads, 1)
  await fs.unlink(file); await check()
  assert.equal(downloads, 2)
})

test('旧版任务摘要缺少 OSS 地址时按任务归属查询完整回执', async t => {
  const { apply } = await import('../src/index.js')
  const { provider, tools, ctx, config } = fixture()
  const relay = 'https://token.aikna.cn'
  provider.protocol = 'newapi-video'
  provider.endpoint = relay + '/v1/videos'
  provider.statusEndpointTemplate = provider.endpoint + '/{taskId}'
  apply(ctx, config)
  const url = 'https://dashscope-test.oss-accelerate.aliyuncs.com/test.mp4'
  const calls = []
  t.mock.method(global, 'fetch', async (target, init) => {
    calls.push(target)
    const token = new Headers(init.headers).get('authorization')
    if (target === url) {
      assert.equal(token, null)
      return new Response('video', { headers: { 'content-type': 'video/mp4' } })
    }
    assert.equal(token, 'Bearer fixture-key')
    if (target === relay + '/v1/videos/test') return json({ id: 'test', status: 'completed' })
    assert.equal(target, relay + '/v1/video/generations/test')
    return json({ code: 'success', data: { task_id: 'test', platform: 'alibaba', status: 'SUCCESS', result_url: url } })
  })
  await tools.get('check_video_task').execute({ provider: 'test', taskId: 'test', wait: false }, { signal: new AbortController().signal })
  assert.equal(calls.length, 3)
})

test('过期成片仅查中转缓存，命中返回附件，未命中停止轮询', async t => {
  const { waitForVideoTask } = await import('../src/index.js')
  const { provider, ctx } = fixture()
  provider.protocol = 'newapi-video'
  provider.statusEndpointTemplate = 'https://token.aikna.cn/v1/videos/{taskId}'
  const url = 'https://dashscope-test.oss-cn-beijing.aliyuncs.com/test?Expires=100'
  let cached = false
  const paths = []
  t.mock.method(global, 'fetch', async (target, init) => {
    const request = new URL(target)
    assert.equal(request.origin, 'https://token.aikna.cn')
    assert.equal(new Headers(init.headers).get('authorization'), 'Bearer fixture-key')
    paths.push(request.pathname)
    if (request.pathname.endsWith('/content')) {
      return cached ? new Response('fixture', { headers: { 'content-type': 'video/mp4' } }) : new Response(null, { status: 410 })
    }
    return json({ status: 'completed', metadata: { url } })
  })
  const opts = { ctx, provider, taskId: 'saved', timeoutMs: 1000, pollIntervalMs: 2, maxResponseBytes: 10000 }
  const expired = await waitForVideoTask(opts)
  assert.equal(expired.needsAttention, true)
  assert.equal(expired.nextAction, undefined)
  assert.equal(expired.status, 'completed')
  cached = true
  assert.equal((await waitForVideoTask(opts)).videoAttachment.attachmentId, 'file-id')
  assert.deepEqual(paths, ['/v1/videos/saved', '/v1/videos/saved/content', '/v1/videos/saved', '/v1/videos/saved/content'])
})
