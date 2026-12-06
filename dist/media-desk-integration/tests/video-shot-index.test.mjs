import test from 'node:test'
import {createServer} from 'node:http'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { Toonflow } from '../media-desk/src/toonflow.js'
import { VideoRunner } from '../media-desk/src/video-runner.js'
import { MAX_STORYBOARD_SHOTS } from '../media-desk/src/settings.js'

test('later shots submit, poll, return files and resume the original task', async () => {
  const root = await mkdtemp(join(tmpdir(), 'video-shot-index-'))
  const filesDir = join(root, 'files'); await mkdir(filesDir)
  const source = join(root, 'result.mp4'); await writeFile(source, 'video-result')
  const data = { items: [{ id: 'test', title: 'test', status: 'idea', videoProject: { ratio: '9:16', shots: Array.from({ length: MAX_STORYBOARD_SHOTS }, () => ({ seconds: 5, prompt: 'test prompt' })) } }] }
  const store = { root, filesDir, read: async () => data, mutate: async (_name, operation) => operation(data) }
  const settings = { readRaw: async () => ({ modelDefaults: { video: 'video-a' } }) }
  const submitted = [], resumed = []
  const adapter = {
    list: async () => [{ id: 'video-a', label: 'Video A' }],
    async estimate() { return { price:'约 15 积分',cost:{unit:'credits',low:15,high:15} } },
    async generate(_args, onSubmitted, _onProgress, _onStarting, beforeRequest) {
      await beforeRequest?.()
      const task = `task-${submitted.length}`
      submitted.push(task)
      await onSubmitted('video-a', task)
      return {terminal:'success',provider:'video-a',taskId:task,videoAttachment:{}}
    },
    async resume(provider, taskId) { resumed.push(taskId); return { terminal: 'success', provider, taskId, videoAttachment: {} } },
    filePath: () => source,
  }
  const runner = new VideoRunner({ store, settings, adapter })
  const bridge = new Toonflow(root, { store, video: runner, settings })
  await bridge.startBroker()
  const server=createServer(bridge.handleMediaRequest);server.listen(0,'127.0.0.1');await once(server,'listening')
  const request = (path, body) => fetch(`http://127.0.0.1:${server.address().port}${path}`, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}) })
  try {
    const item = data.items[0]
    item.materials = Array.from({ length: 37 }, (_, i) => ({ kind: 'video', src: 'media-desk/files/clip-' + i + '.mp4' }))
    const expected = { prompt: 'test prompt', ratio: '9:16', duration: 5, source: 'test', references: item.materials.slice(0, 4) }
    await assert.rejects(runner.start('test', 12, 'over-limit', undefined, expected), /参考视频最多 3 段/)
    assert.equal(item.videoProject.shots[12].video, undefined)
    assert.equal(submitted.length, 0)
    for (const index of [12, 13, MAX_STORYBOARD_SHOTS - 1]) {
      const input = { itemId: 'test', index, requestId: `req-${index}`, prompt: 'test prompt', ratio: '9:16', duration: 5, expectedPrompt: 'test prompt', expectedSource: 'test' }
      assert.equal((await request('/jobs', input)).status, 200)
      const query = `itemId=test&index=${index}&requestId=req-${index}`
      let status
      for (let attempt = 0; attempt < 100; attempt++) {
        status = await (await request(`/jobs?${query}`)).json()
        if (status.status === 'ready') break
        await new Promise(resolve => setTimeout(resolve, 10))
      }
      assert.equal(status.status, 'ready')
      assert.equal(await (await request(`/file?${query}`)).text(), 'video-result')
      assert.equal((await request('/jobs', input)).status, 200)
    }
    assert.equal(submitted.length, 3, 'repeated requests must not submit again')
    const quote = await request('/jobs',{itemId:'',index:0,requestId:'continuation-price',prompt:'远景',ratio:'9:16',duration:5,
      expectedQuote:{price:'约 12 积分',cost:{unit:'credits',low:12,high:12}}})
    assert.equal(quote.status,200)
    let quoteStatus
    for (let attempt = 0; attempt < 100; attempt++) {
      quoteStatus = await (await request('/jobs?itemId=&index=0&requestId=continuation-price')).json()
      if (quoteStatus.status === 'failed') break
      await new Promise(resolve=>setTimeout(resolve,10))
    }
    assert.equal(quoteStatus.status,'failed')
    assert.match(quoteStatus.message,/模型费用已更新/)
    assert.equal(submitted.length,3,'a changed quote must prevent the standalone provider request')
    item.videoProject.shots[0].storyboardKey = 'original:2'
    const stale = await request('/jobs',{itemId:'test',index:0,requestId:'outdated-node',expectedShotKey:'original:1',
      prompt:'test prompt',ratio:'9:16',duration:5,expectedPrompt:'test prompt',expectedSource:'test'})
    assert.equal(stale.status,409)
    assert.equal((await stale.json()).code,'STALE_CANVAS_BINDING')
    await assert.rejects(runner.start('test',0,'stale-during-submit',undefined,{...expected,canvasShotKey:{key:'original:1'}}),
      error=>error.code === 'STALE_CANVAS_BINDING')
    assert.equal(submitted.length,3)
    assert.equal((await request('/jobs', { itemId: 'test', index: MAX_STORYBOARD_SHOTS, requestId: 'out-of-range' })).status, 400)
    await assert.rejects(runner.start('test', MAX_STORYBOARD_SHOTS), /分镜编号无效/)
    await assert.rejects(runner.resume('test', MAX_STORYBOARD_SHOTS, {}), /分镜编号无效/)
    const shot = data.items[0].videoProject.shots[14]
    shot.video = { status: 'waiting', provider: 'video-a', taskId: 'existing-task', requestId: 'recover' }
    assert.equal(await runner.resume('test', 14, shot.video), true)
    for (let attempt = 0; attempt < 100 && shot.video.status !== 'ready'; attempt++) await new Promise(resolve => setTimeout(resolve, 10))
    assert.equal(shot.video.status, 'ready')
    assert.deepEqual(resumed, ['existing-task'])
    assert.equal(submitted.length, 3)
    assert.equal((await readFile(join(filesDir, shot.video.src.split('/').at(-1)))).toString(), 'video-result')
  } finally {
    await runner.stop()
    await bridge.canvasVideo?.stop()
    await new Promise(resolve => server.close(resolve))
  }
})

test('the canvas generation entry addresses later nodes and rejects out-of-range indices', async () => {
  const shots = Array.from({ length: MAX_STORYBOARD_SHOTS }, () => ({ seconds: 5, prompt: 'test prompt' }))
  const project = { ratio: '9:16', shots, toonflow: { directory: '/tmp/test', canvasId: 'canvas', shots: Object.fromEntries(shots.map((_, i) => [i, `node-${i}`])) } }
  const bridge = new Toonflow('/tmp', { store: { read: async () => ({ items: [{ id: 'test', title: 'test', videoProject: project }] }) } })
  bridge.canvasTarget=async()=>({projectId:'test',directory:'/tmp/test',canvasId:'canvas',connectionId:'connection'})
  let targetIndex = 0
  bridge.ready = { port: 1234 }
  bridge.call = async (name, args) => {
    if (name === 'getAppState') return {
      workspaceRoot: '/tmp',
      connections: [{ id: 'connection', state: { directory: project.toonflow.directory, canvasId: 'canvas' } }],
    }
    assert.equal(args.nodeId, `node-${targetIndex}`)
    if (args.name === 'node:getConfig') {
      const other = {
        itemId: 'test', index: targetIndex, sourceText: 'test',
        expectedPrompt: shots[targetIndex].prompt, expectedRatio: project.ratio, expectedDuration: shots[targetIndex].seconds,
      }
      return { details: { config: { providerId: 'deepoperation', modelId: 'default', other } } }
    }
    if (args.name === 'node:generateVideo') shots[targetIndex].video = { status: 'processing' }
    return {}
  }
  for (targetIndex of [12, 13, MAX_STORYBOARD_SHOTS - 1]) await bridge.generateVideo('test', targetIndex)
  await assert.rejects(bridge.generateVideo('test', MAX_STORYBOARD_SHOTS), /分镜编号无效/)
})
