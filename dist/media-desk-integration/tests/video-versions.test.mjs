import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout } from 'node:timers/promises'
import { Store } from '../media-desk/src/store.js'
import { Toonflow } from '../media-desk/src/toonflow.js'
import { projectBoard } from '../media-desk/src/project-board.js'
import { VideoRunner } from '../media-desk/src/video-runner.js'
import { readCreativeVideoResult } from '../media-desk/src/creativeRuns.js'
import { getActiveVideoVersionId, getShotVideoByRequest, getShotVideoTask, getShotVideoVersions } from '../media-desk/src/video-versions.js'

async function waitForIdle(runner) {
  for (let attempts = 0; runner.jobs.size && attempts < 100; attempts += 1) await setTimeout(10)
  assert.equal(runner.jobs.size, 0, 'video runner should finish')
}

test('an approved Agent quote is checked again before the provider request', async t => {
  const root = await mkdtemp(join(tmpdir(), 'video-price-change-'))
  t.after(() => rm(root, {recursive:true,force:true}))
  const store = new Store(root)
  const prompt = 'Tea cup'
  await store.mutate('fixture', state => {
    state.items = [{id:'project',title:prompt,videoProject:{ratio:'9:16',shots:[{prompt,seconds:5}]}}]
  })
  const quote = {price:'约 ¥0.20',cost:{unit:'cny',low:200_001,high:200_001}}
  let current = quote
  const adapter = {
    estimate:async () => current,
    async generate(_args, _submitted, _progress, submitting, beforeRequest) {
      await submitting('video-a',prompt)
      current = {...quote,cost:{...quote.cost,low:200_002,high:200_002}}
      await beforeRequest()
      assert.fail('must not submit after the approved amount changes')
    },
  }
  const runner = new VideoRunner({store,adapter})
  await runner.start('project',0,'approved-request',undefined,
    {prompt,source:prompt,ratio:'9:16',duration:5,referenceMedia:[],expectedQuote:quote},'video-a')
  await waitForIdle(runner)
  const task = getShotVideoTask((await store.read()).items[0].videoProject.shots[0])
  assert.equal(task.status,'failed')
  assert.equal(task.taskId,null)
  assert.match(task.message,/模型费用已更新，视频任务未提交/)
})

test('stopping an Agent run while pricing is in progress prevents an upstream submission', async t => {
  const root = await mkdtemp(join(tmpdir(), 'video-stop-before-dispatch-'))
  t.after(() => rm(root,{recursive:true,force:true}))
  const store = new Store(root)
  await store.mutate('fixture',state=>{
    state.items = [{id:'project',title:'Cup',creativeRuns:[{id:'batch',stop:false}],
      videoProject:{ratio:'9:16',shots:[{prompt:'Cup',seconds:5}]}}]
  })
  const quote = {price:'约 ¥0.20',cost:{unit:'cny',low:200_000,high:200_000}}
  let submissions = 0
  const adapter = {
    async estimate() {
      await store.mutate('stop',state=>{ state.items[0].creativeRuns[0].stop = true })
      return quote
    },
    async generate(_, _submitted, _progress, markSubmitting, beforeRequest) {
      await markSubmitting('video-a','Cup')
      await beforeRequest()
      submissions++
    },
  }
  const runner = new VideoRunner({store,adapter})
  await runner.start('project',0,'stoppable-shot',undefined,
    {prompt:'Cup',source:'Cup',ratio:'9:16',duration:5,referenceMedia:[],expectedQuote:quote},'video-a',undefined,state=>{
      if (state.items[0].creativeRuns[0].stop) throw Object.assign(new Error('本镜已停止，生成任务尚未提交。'),{paused:true})
    })
  await waitForIdle(runner)
  const item = (await store.read()).items[0]
  const task = getShotVideoTask(item.videoProject.shots[0])
  assert.equal(submissions,0)
  assert.equal(task.taskId,null)
  assert.equal(readCreativeVideoResult(item,{number:1,requestId:'stoppable-shot'}).status,'paused')
})

test('a native trial archives without making itself active when the original take is a workflow', async t => {
  const root = await mkdtemp(join(tmpdir(),'archive-native-trial-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const store = new Store(root)
  const prompt = 'Tea cup'
  const file = join(root,'fixture.mp4')
  await writeFile(file,'fixture video')
  await store.mutate('fixture',state=>{
    state.items = [{id:'project',title:prompt,videoProject:{ratio:'9:16',shots:[{prompt,seconds:5}]}}]
  })
  const runner = new VideoRunner({store,adapter:{filePath:()=>file,
    generate:async(_,submitted)=>{
      await submitted('testing-model','trial-task')
      return {provider:'testing-model',taskId:'trial-task',terminal:'success',videoAttachment:{}}
    },
  }})
  await runner.start('project',0,'trial-request',prompt,
    {prompt,source:prompt,ratio:'9:16',duration:5,referenceMedia:[],keepActiveVersion:true},'testing-model')
  await waitForIdle(runner)
  const shot = async()=>(await store.read()).items[0].videoProject.shots[0]
  const archived = await shot()
  assert.equal(archived.video,undefined)
  assert.equal(getActiveVideoVersionId(archived),undefined)
  assert.equal(getShotVideoByRequest(archived,'trial-request').status,'ready')
  const [version] = getShotVideoVersions(archived)
  assert.equal(version.comparisonOnly,true)
  await runner.selectVersion('project',0,version.id)
  assert.equal(getActiveVideoVersionId(await shot()),version.id)
})

test('regeneration resumes after reopening and retains legacy, failed, and selected clips correctly', async () => {
  const root = await mkdtemp(join(tmpdir(), 'video-versions-'))
  const store = new Store(root)
  const settings = { readRaw: async () => ({ modelDefaults: { video: 'video-a' } }) }
  const originalSrc = 'media-desk/files/original.mp4'
  const other = { prompt: 'Another shot', seconds: 5, video: { status: 'ready', src: 'media-desk/files/other.mp4' } }
  const attachmentPath = join(root, 'result.mp4')
  await writeFile(attachmentPath, 'test video')
  await store.mutate('fixture', state => {
    state.items = [{ id: 'project', title: 'A scene', status: 'draft', videoProject: { ratio: '9:16', shots: [
      { prompt: 'The original shot', seconds: 5, video: { status: 'ready', src: originalSrc, requestId: 'legacy-request' } }, other,
    ] } }]
  })
  const submissions = []
  let finishGeneration
  const generationGate = new Promise(resolve => { finishGeneration = resolve })
  const adapter = {
    filePath: () => attachmentPath,
    async generate(args, submitted) {
      submissions.push(args)
      const taskId = `task-${submissions.length}`
      await submitted('video-a', taskId)
      if (submissions.length === 1) return { provider: 'video-a', taskId: 'task-1', needsAttention: true, message: 'waiting' }
      if (submissions.length === 2) return { provider: 'video-a', taskId, terminal: 'failure', message: '参考视频无法解码' }
      await generationGate
      return { provider: 'video-a', taskId, terminal: 'success', videoAttachment: {} }
    },
    async resume(provider, taskId) {
      assert.equal(taskId, 'task-1')
      return { provider, taskId, terminal: 'success', videoAttachment: {} }
    },
  }
  const runner = new VideoRunner({ store, settings, adapter })
  const reopened = new Store(root)
  const recoveredRunner = new VideoRunner({ store: reopened, settings, adapter })
  const getShots = async () => (await reopened.read()).items[0].videoProject.shots

  try {
    let [shot] = await getShots()
    assert.equal(getActiveVideoVersionId(shot), 'original')
    await store.mutate('',state=>{
      state.items[0].creativeRuns=[{stage:'execute',steps:[{number:1,requestId:'reserved-agent-shot',status:'submitting',recipe:{kind:'video'}}]}]
    },{undoable:false})
    await assert.rejects(runner.regenerate('project',0,{instruction:'Competing manual request'}),/创作助手已占用这一镜/)
    assert.equal(submissions.length,0)
    await runner.start('project',0,'reserved-agent-shot',undefined,undefined,undefined,
      {instruction:'Keep the action and change only the light.',referenceVersionId:'original'})
    await waitForIdle(runner)
    await store.mutate('',state=>{state.items[0].creativeRuns[0].steps[0].status = 'completed'},{undoable:false})
    ;[shot] = await getShots()
    assert.equal(shot.video.src, originalSrc)
    assert.equal(getShotVideoTask(shot).status, 'waiting')
    await assert.rejects(runner.regenerate('project', 0, { instruction: 'Duplicate' }), /任务未确认/)
    assert.equal(submissions.length, 1)
    assert.match(submissions[0].prompt, /The original shot\nLatest revision for this shot: Keep the action/)

    await recoveredRunner.recoverAll()
    await waitForIdle(recoveredRunner)
    ;[shot] = await getShots()
    const [original, replacement] = getShotVideoVersions(shot)
    assert.equal(original.src, originalSrc)
    assert.equal(replacement.referenceVersionId, 'original')
    assert.equal(shot.activeVideoVersionId, replacement.id)
    assert.equal(shot.video.src, replacement.src)
    assert.equal(shot.videoTask, undefined)
    assert.equal(getShotVideoByRequest(shot, 'legacy-request').src, originalSrc)

    await recoveredRunner.selectVersion('project', 0, 'original')
    await recoveredRunner.regenerate('project', 0, { instruction: 'Change the sky.', referenceVersionId: replacement.id })
    await waitForIdle(recoveredRunner)
    const [afterFailure, otherShot] = await getShots()
    assert.equal(afterFailure.video.src, originalSrc)
    assert.equal(getShotVideoTask(afterFailure).status, 'failed')
    assert.equal(getShotVideoTask(afterFailure).taskId, 'task-2')
    assert.equal(getShotVideoTask(afterFailure).message, '参考视频无法解码')
    assert.equal(getShotVideoVersions(afterFailure).length, 2)
    assert.equal(afterFailure.prompt, 'The original shot')
    assert.deepEqual(otherShot, other)
    assert.match(submissions[1].prompt, /Keep the action[^\n]*\nLatest revision for this shot: Change the sky/)

    await recoveredRunner.regenerate('project', 0, { instruction: 'Change the light again.' })
    await recoveredRunner.selectVersion('project', 0, replacement.id)
    finishGeneration()
    await waitForIdle(recoveredRunner)
    ;[shot] = await getShots()
    assert.equal(getActiveVideoVersionId(shot), replacement.id, 'keep the user selection made during generation')
    const previousFailure = getShotVideoByRequest(shot,getShotVideoTask(afterFailure).requestId)
    assert.equal(previousFailure.status,'failed')
    assert.equal(previousFailure.message,'参考视频无法解码')
    assert.equal(previousFailure.taskId,'task-2')
    assert.equal(getShotVideoVersions(shot).length, 3)

    await recoveredRunner.start('project', 0, 'prepared-before-version-switch', undefined, {
      prompt: shot.prompt, source: 'A scene', ratio: '9:16', duration: 5, activeVersionId: 'original',
    }, 'video-a', { prompt: 'Use the prepared prompt.' })
    await waitForIdle(recoveredRunner)
    ;[shot] = await getShots()
    assert.equal(getActiveVideoVersionId(shot), replacement.id, 'keep the version selected while references were being prepared')
    assert.equal(getShotVideoVersions(shot).length, 4)

    const confirmedRevision = shot.videoSelectionRevision
    assert.equal(await recoveredRunner.selectVersion('project', 0, replacement.id), confirmedRevision + 1)
    await recoveredRunner.start('project', 0, 'prepared-before-same-version-reselect', undefined, {
      prompt:shot.prompt, source:'A scene', ratio:'9:16', duration:5, activeVersionId:replacement.id, selectionRevision:confirmedRevision,
    }, 'video-a', {prompt:'Finish the prepared take.'})
    await waitForIdle(recoveredRunner)
    ;[shot] = await getShots()
    assert.equal(getActiveVideoVersionId(shot), replacement.id, 'keep an explicitly reselected version even when its ID did not change')
    assert.equal(getShotVideoVersions(shot).length, 5)
  } finally {
    finishGeneration()
    runner.stop()
    recoveredRunner.stop()
    await rm(root, { recursive: true, force: true })
  }
})

test('switching versions uses the original generation node and preserves its manually edited prompt', async () => {
  const root = await mkdtemp(join(tmpdir(), 'video-projection-'))
  try {
    const graph = { directory: join(root, 'project'), canvasId: 'main', shots: { 0: 'generator' }, textNode: 'brief', initialized: { 0: true } }
    const versions = ['a', 'b'].map(id => ({ id, src: 'media-desk/files/' + id + '.mp4' }))
    for (const version of versions) await writeFile(join(root, version.id + '.mp4'), 'video fixture')
    const shot = { prompt: '雨后的窗', seconds: 5, videoVersions: versions }
    const item = { id: 'project', videoProject: { toonflow: graph, shots: [shot], storyboardGrouping: 'per-shot' } }
    const state = { items: [item] }
    const store = { filesDir: root, read: async () => state, mutate: async (_label, change) => { change(state); return state } }
    const bridge = new Toonflow(root, { store })
    const updates = []
    bridge.call = async (name, input) => {
      if (name === 'getAppState') return { workspaceRoot: root, connections: [{ id:'tab', state:{ directory:graph.directory, canvasId:'main' } }] }
      if (name === 'getCanvas') return { details:{ availableNodeTypes:['remote-textNode', 'remote-videoGenerationNode'].map(type => ({type})) } }
      if (name === 'findCanvasNodes') return { details:{ nodes:['brief','generator', ...(graph.videoNodes ? ['old-copy'] : [])].map(id => ({id})) } }
      if (name === 'getCanvasNodes') return { details:{ nodes:[{ data:{ prompt:'我在画布手动改过的分镜' } }] } }
      if (name === 'getCanvasEdges') return { details:{edges:[{source:'brief',target:'generator'}]} }
      if (name === 'getNodeTools') return {details:{nodeTools:input.names.map(name => ({name}))}}
      assert.equal(name, 'nodeTools', 'sync should not create an output node')
      if (input.name === 'node:getConfig') return {details:{config:{providerId:'deepoperation',modelId:'default',other:{expectedPrompt:'雨后的窗'}}, models:[{providerId:'deepoperation',modelId:'default'}]}}
      if (input.name === 'node:setConfig') return {details:{}}
      assert.equal(input.name, 'node:setVideoVersions')
      updates.push(input)
      return {details:{}}
    }

    for (const activeId of ['a', 'b', 'a']) {
      shot.activeVideoVersionId = activeId
      if (activeId === 'b') shot.prompt = '工作台上的分镜有更新'
      const data = await bridge.importStoryboard(store, item.id, {sync: activeId === 'b'})
      const board = projectBoard(item, data.graph)
      assert.deepEqual(board.cards.filter(card => card.kind === 'video').map(card => card.id), ['generator'])
      assert.ok(board.groups[0].members.includes('generator'))
      assert.ok(!board.groups[0].members.includes('old-copy'))
      assert.equal(updates.at(-1).nodeId, 'generator')
      assert.equal(updates.at(-1).args.activeId, activeId)
      assert.ok(updates.at(-1).args.versions.every(version => version.url && !version.unavailable))
      if (!graph.videoNodes) await rm(join(root, 'a.mp4'))
      assert.deepEqual(updates.at(-1).args.versions.map(v => v.id), ['a','b'])
      if (graph.videoNodes) assert.equal(board.legacyVideoOutputs['old-copy'], 'generator')
      graph.videoNodes = { 0: 'old-copy' }
    }
    assert.equal(updates.length, 3)
  } finally { await rm(root, { recursive: true, force: true }) }
})

test('repair only local pre-submit credential failures and keep their original route', async t => {
  const root = await mkdtemp(join(tmpdir(),'video-credential-'))
  t.after(() => rm(root,{recursive:true,force:true}))
  const store = new Store(root)
  const failure = 'No API key is configured for provider "official". Set credential reference ARK_API_KEY.。请先核对原任务状态，勿重复提交。'
  const unknown = {status:'unknown',provider:'official',message:failure,requestId:'old'}
  const snapshots = [{video:unknown},{video:{...unknown,taskId:'already-submitted'}},{videoTask:{...unknown,message:'Connection lost'}},{video:{...unknown,provider:'relay'}}]
  await store.mutate('fixture',state => {state.items=[{id:'p',videoProject:{shots:snapshots}}]}, {undoable:false})
  const runner = new VideoRunner({store,adapter:{generate:assert.fail,resume:assert.fail}})
  await runner.recoverAll()
  await runner.recoverAll()
  const {shots} = (await store.read()).items[0].videoProject
  assert.deepEqual(shots.map(s=>getShotVideoTask(s).status),['failed','unknown','unknown','unknown'])
  assert.match(shots[0].video.message,/未提交/)
  assert.equal(shots[0].video.provider,'official')
  assert.equal(shots[0].video.requestId,'old')
})

test('a new default can use one ready route for the same model; ambiguous routes require selection',async () => {
  const { defaultVideoRoute } = await import('../media-desk/src/video-runner.js')
  const old = {id:'official',label:'seedance',credentialMissing:true,unavailableReason:'missing'}
  const relay = {id:'relay',label:'seedance'}
  assert.equal(defaultVideoRoute([old,relay],'official'),relay)
  assert.equal(defaultVideoRoute([old,relay,{...relay,id:'third'}],'official'),undefined)
  assert.equal(defaultVideoRoute([old,{id:'another',label:'wan'}],'official'),undefined)
})
