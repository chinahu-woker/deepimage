import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { transform } from 'esbuild'

// Run the actual provider template the launcher installs in Toonflow.
const source = await readFile(new URL('../media-desk/toonflow/provider.ts', import.meta.url), 'utf8')
const compiled = await transform(source, { loader: 'ts', format: 'esm' })
const { default: provider } = await import('data:text/javascript;base64,' + Buffer.from(compiled.code).toString('base64'))
const other = { itemId: 'project', index: 1, sourceText: '项目简报', expectedPrompt: '镜头慢推' }

function fixture() {
  const jobs = []
  const saved = []
  return { jobs, saved, config: { endpoint: 'http://127.0.0.1:1234', token: 'fixture' }, saveTaskData: async task => saved.push(task),
    tool: { fetch: async (path, request) => {
      if (request.method === 'POST') { jobs.push(JSON.parse(request.body)); return Response.json({}) }
      if (path.includes('/file?')) return new Response('fixture video')
      return Response.json({status: 'ready'})
    } } }
}

test('a selected shot document is valid with or without a copy of the project brief', async () => {
  for (const prompt of ['镜头慢推\n\n参考 1：\n一辆列车进站', '镜头慢推\n\n参考 1：\n项目简报\n\n参考 2：\n一辆列车进站']) {
    const ctx = fixture()
    const [asset] = await provider.generateVideo.call(ctx, { other, prompt, model: 'test' })
    assert.equal(asset.mediaType, 'video')
    assert.equal(ctx.jobs.length, 1)
    assert.equal(ctx.jobs[0].requestId, ctx.saved[0].requestId)
    assert.equal(ctx.jobs[0].expectedSource, '项目简报')
    assert.equal(ctx.jobs[0].expectedPrompt, '镜头慢推')
    assert.match(ctx.jobs[0].prompt, /一辆列车进站/)
    assert.doesNotMatch(ctx.jobs[0].prompt, /项目简报/)
  }
})

test('preflight failures cannot produce ambiguous tasks; an uncertain upstream response stays recoverable', async () => {
  const ctx = fixture()
  await assert.rejects(provider.generateVideo.call(ctx, { other: { ...other, index: -1 }, prompt: '坏编号' }), {code:'MEDIA_TASK_FAILED'})
  assert.equal(ctx.jobs.length + ctx.saved.length, 0)
  ctx.tool.fetch = async () => { throw new Error('connection lost') }
  await assert.rejects(provider.generateVideo.call(ctx, { other, prompt: '镜头慢推' }), err => err.code !== 'MEDIA_TASK_FAILED' && err.message === 'connection lost')
  assert.equal(ctx.saved.length, 1)
})

test('a stale binding is terminal only when the broker verifies it before submission', async () => {
  for (const code of ['STALE_CANVAS_BINDING', undefined]) {
    const ctx = fixture()
    ctx.tool.fetch = async () => Response.json({ error: '冲突', code }, { status: 409 })
    await assert.rejects(provider.generateVideo.call(ctx, { other, prompt: '镜头慢推' }), err => (err.code === 'MEDIA_TASK_FAILED') === Boolean(code))
  }
})

test('画布节点把长视频提示词原样交给工作台，越界时停在提交前', async () => {
  const ctx = fixture()
  const prompt = '镜头停在车票上。'.repeat(200)
  await provider.generateVideo.call(ctx, { other, prompt, model: 'test' })
  assert.equal(ctx.jobs[0].prompt, prompt)
  await assert.rejects(provider.generateVideo.call(ctx, { other, prompt: 'a'.repeat(8001), model: 'test' }), /超过 8000 字/)
  assert.equal(ctx.jobs.length, 1)
})

test('reopening a saved video queries the original request without submitting again',async () => {
  const ctx = fixture()
  const calls = []
  ctx.tool.fetch = async (url, init) => {
    calls.push({method:init.method,url:new URL(url)})
    return Response.json({status:'failed',credentialRejected:true,message:'旧渠道的密钥缺失，此任务未提交。'})
  }
  await assert.rejects(provider.resumeTask.call(ctx,{...other,requestId:'known'}),{code:'MEDIA_TASK_FAILED',credentialRejected:true})
  assert.deepEqual(calls.map(call=>call.method),['GET'])
  assert.equal(calls[0].url.searchParams.get('requestId'),'known')
  assert.equal(calls[0].url.searchParams.get('resume'),'1')
})

test('an authenticated bridge can confirm a recoverable checkpoint never reached submission', async () => {
  for (const [method, status] of [['POST', 502], ['GET', 404]]) {
    const ctx = fixture()
    ctx.tool.fetch = async (_url, request) => {
      assert.equal(request.method, method)
      return Response.json({ code:'CANVAS_VIDEO_NOT_SUBMITTED', error:'视频任务未提交' }, { status })
    }
    await assert.rejects(method === 'POST'
      ? provider.generateVideo.call(ctx, { other, prompt:'镜头慢推' })
      : provider.resumeTask.call(ctx, { itemId:'', index:0, requestId:'earlier' }), { code:'MEDIA_TASK_FAILED', message:'视频任务未提交' })
  }
})

test('本次节点提示词只写进视频任务，失败后可按同一分镜版本重试', async t => {
  const { VideoRunner } = await import('../media-desk/src/video-runner.js')
  const { mkdtemp, rm } = await import('node:fs/promises')
  const { tmpdir } = await import('node:os')
  const { join } = await import('node:path')
  const root = await mkdtemp(join(tmpdir(),'desk-shot-'))
  t.after(() => rm(root,{recursive:true,force:true}))
  const shot = { prompt:'原分镜', seconds:5 }
  const state = {items:[{id:'p',title:'车窗',videoProject:{ratio:'16:9',shots:[shot]}}]}
  const store = {root, read:async()=>state,mutate:async(_,fn)=>fn(state)}
  const runner = new VideoRunner({store,settings:{},adapter:{generate:async({shotContext})=>{
    assert.equal(shotContext.prompt,'节点运镜与参考文档')
    return {terminal:'failure',provider:'fixture',message:'示例任务失败'}
  }}})
  const expected = {prompt:'原分镜',source:'车窗',ratio:'16:9',duration:5,referenceMedia:[]}
  for (const id of ['attempt1','attempt2']) {
    await runner.start('p',0,id,'节点运镜与参考文档',expected,'fixture')
    for(let i=0;i<100 && runner.jobs.size;i++) await new Promise(resolve=>setTimeout(resolve,5))
    assert.equal(shot.video.status,'failed')
    assert.equal(shot.prompt,'原分镜')
    assert.equal(shot.video.visualPrompt,'节点运镜与参考文档')
  }
  shot.prompt='后来正式编辑的分镜'
  await assert.rejects(runner.start('p',0,'stale','临时提示词',expected,'fixture'), {code:'STALE_CANVAS_BINDING'})
})
