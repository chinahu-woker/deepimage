import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { agentTools } from '../media-desk/src/agent-tools.js'
import { saveDramaStage, summarizeDramaPipeline } from '../media-desk/src/creative-drama-pipeline.js'
import { buildDramaStagePrompt } from '../media-desk/src/creative-drama-prompts.js'
import { diagnoseShotRouteFailure, groupStoryboardShots, planSplitWindows, VIDEO_REFERENCE_MAX_BYTES } from '../media-desk/src/creative-video-splitter.js'
import { createCreativeVideoTools } from '../media-desk/src/creativeVideoTools.js'
import { Store } from '../media-desk/src/store.js'
import { shouldDelegateDramaToHarness } from '../media-desk/src/harness-delegate.js'
import { prepareShotVideo } from '../media-desk/src/prepare-shot-video.js'
import { registerWorkbenchTools } from '../media-desk/src/workbench-tools.js'
import { visualDesign } from '../media-desk/src/visual-design.js'
import { CINEMATIC_DIRECTION_GUIDE,CINEMATIC_REVIEW_GUIDE } from '../media-desk/src/cinematic-direction.js'
import { CREATIVE_ROLES } from '../media-desk/src/studio/roles.js'

test('film direction reaches visual-bible/storyboard authors and production roles, with separate evidence-based review',()=>{
  for(const stage of ['bible','storyboard','render']){
    const prompt=buildDramaStagePrompt(stage,{totalSeconds:3,ratio:'16:9'})
    assert.ok(prompt.includes(CINEMATIC_DIRECTION_GUIDE))
    assert.match(prompt,/目标总时长：约 3 秒/)
  }
  for(const role of ['plan','media'])assert.ok(CREATIVE_ROLES[role].guide.includes(CINEMATIC_DIRECTION_GUIDE))
  assert.ok(CREATIVE_ROLES.critic.guide.includes(CINEMATIC_REVIEW_GUIDE))
})

test('groupStoryboardShots groups 60 drama shots by scene and caps each group size', () => {
  const environments = [{ name: '公路检查站' }, { name: '卡车驾驶室' }, { name: '夕阳松林公路' }]
  const shots = Array.from({ length: 60 }, (_, i) => ({
    no: i + 1,
    seconds: 5,
    visualRefs: [i < 20 ? '阿岩' : i < 40 ? '小满' : '沈默', i < 20 ? '公路检查站' : i < 40 ? '卡车驾驶室' : '夕阳松林公路'],
  }))
  const groups = groupStoryboardShots(shots, { maxGroupSize: 6, environments })
  assert.equal(groups.length, 12) // 4 groups per 20-shot scene (6+6+6+2)
  assert.equal(groups[0].scene, '公路检查站')
  assert.equal(groups[0].range, '第 1–6 镜')
  assert.equal(groups[4].scene, '卡车驾驶室')
  assert.equal(groups[8].scene, '夕阳松林公路')
  assert.ok(groups.every(g => g.shotNumbers.length <= 6))
})

test('planSplitWindows slices a 300s video aligned with storyboard shots under 15s cap', () => {
  const shots = Array.from({ length: 12 }, (_, i) => ({ no: i + 1, seconds: i === 0 ? 20 : 5 }))
  const windows = planSplitWindows(300, { shots, maxClipSeconds: 10, maxClips: 12 })
  assert.equal(windows.length, 12)
  assert.equal(windows[0].from, 0)
  assert.equal(windows[0].duration, 10) // capped from 20s to 10s
  assert.equal(windows[1].from, 10)
  assert.equal(windows[1].duration, 5)
})

test('cinematic delivery aspect and frame rate survive script and storyboard saves', async t => {
  const root=await mkdtemp(join(tmpdir(),'drama-ratio-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const store=new Store(root)
  await store.mutate('seed',state=>{state.items=[{id:'film',title:'Opening Title'}]})
  const script={scriptText:'机库晨光。',ratio:'2.39:1',fps:24,totalSeconds:15}
  await saveDramaStage(store,'film','script',script)
  await saveDramaStage(store,'film','bible',{characters:[{name:'飞行员'}]})
  await saveDramaStage(store,'film','storyboard',{shots:[{visual:'飞机起飞',seconds:15}]})
  for(const ratio of ['2.39:0','0:1','wide']) await assert.rejects(saveDramaStage(store,'film','script',{...script,ratio}),/画幅/)
  await assert.rejects(saveDramaStage(store,'film','script',{...script,totalSeconds:-1}),/总时长/)
  const item=(await store.read()).items[0]
  assert.equal(item.dramaPipeline.script.fps,24)
  assert.equal(item.dramaPipeline.script.ratio,'2.39:1')
  assert.equal(item.videoProject.ratio,'2.39:1')
})

test('4-stage short-drama pipeline progresses script -> bible -> storyboard -> render and syncs videoProject', async () => {
  const root = await mkdtemp(join(tmpdir(), 'drama-pipeline-'))
  try {
    const store = new Store(root)
    await store.mutate('seed', s => {
      s.items = [{ id: 'drama-1', title: '末日关卡', body: '放行的一车物资，藏着整座城的秘密' }]
    }, { undoable: false })

    // Stage 1: Script
    const s1 = await saveDramaStage(store, 'drama-1', 'script', {
      title: '末日关卡',
      logline: '放行的一车物资，藏着整座城的秘密',
      ratio: '9:16',
      totalSeconds: 60,
      acts: [{ act: 1, title: '盘查', scenes: [{ scene: '公路检查站', seconds: 30, characters: ['阿岩', '老陈'] }] }],
    })
    assert.equal(s1.stage, 'bible')
    assert.equal(s1.completedStages.script, true)

    // Stage 2: Visual Bible
    const s2 = await saveDramaStage(store, 'drama-1', 'bible', {
      styleDirection: '写实电影感末日公路片，9:16 竖幅，低饱和灰绿+土黄',
      characters: [{ id: 'c1', name: '阿岩', summary: '三十多岁精瘦男子', visualPrompt: 'lean bearded man in faded blue-grey work jacket' }],
      environments: [{ id: 'e1', name: '公路检查站', summary: '铁栅门与沙袋', visualPrompt: 'iron bar gate checkpoint on cracked highway' }],
    })
    assert.equal(s2.stage, 'storyboard')
    assert.equal(s2.completedStages.bible, true)

    // Stage 3: Storyboard with auto scene grouping
    const s3 = await saveDramaStage(store, 'drama-1', 'storyboard', {
      ratio: '9:16',
      shots: [
        { no: 1, scene: '公路检查站', seconds: 5, shot: '大特写', visual: '纸箱缝隙里的白眼', voice: '老陈：封得挺严实。', visualRefs: ['阿岩', '公路检查站'], prompt: 'Vertical 9:16 ECU...' },
        { no: 2, scene: '公路检查站', seconds: 5, shot: '俯拍全景', visual: '铁门横拦公路', voice: '老陈：停车检查。', visualRefs: ['公路检查站'], prompt: 'Vertical 9:16 wide...' },
      ],
    }, { groupSize: 6 })
    assert.equal(s3.stage, 'render')
    assert.equal(s3.shotCount, 2)
    assert.equal(s3.groupCount, 1)

    const item = (await store.read()).items[0]
    assert.equal(item.videoProject.visualDesign.characters[0].name, '阿岩')
    assert.equal(item.videoProject.shots.length, 2)
    assert.match(buildDramaStagePrompt('producer', { hasOversizedReference: true }), /splitReferenceVideo/)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('oversized batch reference video (>24MB) is auto-excluded from per-shot routing instead of failing all 60 shots', async () => {
  const root = await mkdtemp(join(tmpdir(), 'oversized-batch-'))
  try {
    const store = new Store(root)
    await store.read()
    // Create a >24MB dummy file in store.filesDir
    const bigFile = join(store.filesDir, 'big-source.mp4')
    await writeFile(bigFile, Buffer.alloc(VIDEO_REFERENCE_MAX_BYTES + 1024))

    await store.mutate('seed', s => {
      s.items = [{
        id: 'drama-big',
        title: '末日关卡',
        body: '末日公路短剧',
        materials: [{ id: 'm-big', kind: 'video', title: '300秒原片.mp4', src: 'media-desk/files/big-source.mp4' }],
      }]
    }, { undoable: false })

    const modelList = [{
      id: 'v1', label: 'Seedance 1.5', mode: ['text', 'singleImage'],
      durationResolutionMap: [{ duration: [5], resolution: '720p' }],
      videoRatios: ['9:16'],
    }]
    const desk = {
      settings: { readRaw: async () => ({ modelDefaults: { video: 'v1' } }) },
      activeCatalog: () => ({ id: 'acc-1' }),
      workflows: { list: () => ({ rows: [] }) },
      video: {
        adapter: {
          list: async () => modelList,
          estimate: async () => ({ price: '¥0.50', cost: { unit: 'cny', low: 500, high: 500 } }),
        },
      },
      toonflow: { listVideoModels: async () => modelList, status: async () => ({ running: false }), listCanvases: async () => [] },
    }
    const tools = createCreativeVideoTools(store, desk)
    const item = (await store.read()).items[0]
    const run = {
      id: 'run-big',
      stage: 'plan',
      plan: {
        ratio: '9:16',
        style: '电影感',
        shots: [
          { no: 1, seconds: 5, visual: '第1镜', prompt: 'Vertical 9:16 shot 1', continueFromPrevious: false },
          { no: 2, seconds: 5, visual: '第2镜', prompt: 'Vertical 9:16 shot 2', continueFromPrevious: true },
        ],
      },
      references: [{ id: 'm-big', kind: 'video', title: '300秒原片.mp4', src: 'media-desk/files/big-source.mp4', location: 'project' }],
    }
    const preview = await tools.preview(item, run)
    assert.equal(preview.steps.length, 2)
    assert.equal(preview.steps[0].error, undefined, 'Shot 1 should route cleanly without oversized 24MB failure')
    assert.equal(preview.steps[1].error, undefined, 'Shot 2 should route cleanly without cascade failure')
    assert.match(preview.steps[0].continuityNote || '', /超大原片/)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('continueFromPrevious softens when previous shot in same batch has an error instead of cascading', async () => {
  const root = await mkdtemp(join(tmpdir(), 'cascade-soften-'))
  try {
    const store = new Store(root)
    await store.mutate('seed', s => {
      s.items = [{ id: 'p-cascade', title: '级联测试', body: '' }]
    }, { undoable: false })

    const modelList = [{
      id: 'v1', label: 'Model 5s Only', mode: ['text'],
      durationResolutionMap: [{ duration: [5], resolution: '720p' }],
      videoRatios: ['9:16'],
    }]
    const desk = {
      settings: { readRaw: async () => ({ modelDefaults: { video: 'v1' } }) },
      activeCatalog: () => ({ id: 'acc-1' }),
      workflows: { list: () => ({ rows: [] }) },
      video: {
        adapter: {
          list: async () => modelList,
          estimate: async () => ({ price: '¥0.50' }),
        },
      },
      toonflow: { listVideoModels: async () => modelList, status: async () => ({ running: false }), listCanvases: async () => [] },
    }
    const tools = createCreativeVideoTools(store, desk)
    const item = (await store.read()).items[0]
    const run = {
      id: 'run-cascade',
      stage: 'plan',
      plan: {
        ratio: '9:16',
        style: '',
        shots: [
          // Shot 1 asks for unsupported 99s so it fails routing
          { no: 1, seconds: 99, visual: '第1镜', prompt: 'Shot 1', continueFromPrevious: false },
          // Shot 2 has continueFromPrevious=true and valid 5s — should NOT cascade-fail!
          { no: 2, seconds: 5, visual: '第2镜', prompt: 'Shot 2', continueFromPrevious: true },
        ],
      },
      references: [],
    }
    const preview = await tools.preview(item, run)
    assert.ok(preview.steps[0].error, 'Shot 1 should report unsupported duration error')
    assert.equal(preview.steps[1].error, undefined, 'Shot 2 should soften to independent preview instead of cascading')
    assert.match(preview.steps[1].continuityNote || '', /按独立镜头预览/)
    assert.equal(diagnoseShotRouteFailure(preview.steps[0]).code, 'no_matching_route')
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('Harness native workbench_drama_pipeline and agentTools expose 4-stage pipeline cleanly', async () => {
  const root = await mkdtemp(join(tmpdir(), 'harness-drama-tools-'))
  try {
    const store = new Store(root)
    await store.mutate('seed', s => {
      s.items = [{ id: 'p-harness', title: 'Harness 短剧', body: '科幻悬疑' }]
    }, { undoable: false })

    // Verify Harness tool registration
    const registered = new Map()
    const ctx = { tools: { register(tool) { registered.set(tool.name, tool) } } }
    registerWorkbenchTools(ctx, store, async () => ({}), async () => ({}))
    assert.ok(registered.has('workbench_drama_pipeline'))
    assert.ok(registered.has('workbench_media_split'))

    // Verify agentTools dramaPipeline works without workflowRunner
    const run = agentTools({
      store,
      desk: { activeCatalog: () => ({}), settings: { readRaw: async () => ({}) } },
      item: { id: 'p-harness', title: 'Harness 短剧', body: '科幻悬疑' },
      instruction: '规划短剧剧本',
      turnId: 't-1',
    })
    const status = await run('dramaPipeline', { action: 'status' })
    assert.equal(status.stage, 'script')
    const saved = await run('dramaPipeline', {
      action: 'save_script',
      payload: { title: 'Harness 短剧', logline: '时间循环', ratio: '9:16', totalSeconds: 30, acts: [{ act: 1, title: '开端', scenes: [] }] },
    })
    assert.equal(saved.stage, 'bible')
    assert.equal(summarizeDramaPipeline((await store.read()).items[0]).completedStages.script, true)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('shouldDelegateDramaToHarness routes short-drama and video-remake requests to Harness without /harness prefix', () => {
  assert.equal(shouldDelegateDramaToHarness({
    message: '分析原片的画面、口播和剪辑节奏，围绕原片主题设计一条原创视频的可编辑仿拍分镜。',
    item: { materials: [{ kind: 'video', title: '300秒原片.mp4', bytes: 35_822_067 }] },
  }), true)
  assert.equal(shouldDelegateDramaToHarness({
    message: '帮我做一个末日短剧，先生成剧本再设计人物环境最后分镜',
  }), true)
  assert.equal(shouldDelegateDramaToHarness({
    message: '接下来有什么排期？',
  }), false)
})

for (const providerId of ['deepoperation', 'legacy-video']) test(`prepareShotVideo preserves managed references and retains legacy size handling (${providerId})`, async () => {
  const root = await mkdtemp(join(tmpdir(), 'prepare-shot-selfheal-'))
  try {
    const store = new Store(root)
    await store.read()
    await writeFile(join(store.filesDir, 'huge-ref.mp4'), Buffer.alloc(VIDEO_REFERENCE_MAX_BYTES + 1024))
    let disconnected = []
    let videoCount = 1
    const bridge = {
      async call(name, args) {
        if (name === 'nodeTools' && args.name === 'node:getConfig') {
          return { details: { config: { providerId, modelId: 'v1', ratio: '9:16', duration: 5, other: { itemId: 'p1', index: 0, expectedPrompt: 'Shot 1', expectedRatio: '9:16', expectedDuration: 5, sourceText: '测试' } }, mediaCounts: { image: 0, video: videoCount, audio: 0 }, emptyInputs: [] } }
        }
        if (name === 'getCanvasEdges') {
          return { details: { edges: [{ id: 'edge-huge', source: 'node-big-vid', target: 'node-shot-1' }] } }
        }
        if (name === 'deleteEdges') {
          disconnected = args.edgeIds
          videoCount = 0
          return { details: { deleted: args.edgeIds } }
        }
        return { details: {} }
      },
    }
    const receipts = []
    await prepareShotVideo({
      bridge,
      target: { canvasId: 'c1' },
      store,
      item: {
        id: 'p1', title: '测试', body: '',
        videoProject: {
          ratio: '9:16',
          shots: [{ prompt: 'Shot 1', seconds: 5 }],
          toonflow: { materialVideoNodes: { 'media-desk/files/huge-ref.mp4': 'node-big-vid' } },
        },
      },
      index: 0,
      nodeId: 'node-shot-1',
      instruction: '帮我生成第一镜视频',
      receipts,
    })
    assert.deepEqual(disconnected, providerId === 'deepoperation' ? [] : ['edge-huge'])
    assert.equal(receipts.some(r => /超过 24 MB/.test(r.text)), providerId !== 'deepoperation')
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('short-drama stage approval, budget and per-shot status are scoped to the saved storyboard', async () => {
  const {CreativeRuns} = await import('../media-desk/src/creativeRuns.js')
  const {approveDramaStage} = await import('../media-desk/src/creative-drama-pipeline.js')
  const {authorizeDramaBudget,runDramaRender} = await import('../media-desk/src/drama-render.js')
  const root = await mkdtemp(join(tmpdir(),'drama-budget-'))
  try {
    const store = new Store(root)
    await store.mutate('seed',state => {state.items = [{id:'drama',title:'排练'}]})
    const script = await saveDramaStage(store,'drama','script',{scriptText:'两场排练',ratio:'9:16'})
    const bible = await saveDramaStage(store,'drama','bible',{characters:[{id:'actor-1',name:'演员',summary:'中长发'}],environments:[{name:'排练室'}]})
    const shots = Array.from({length:6},(_,index) => ({no:index+1,scene:index < 3 ? '排练室' : '廊道',
      seconds:5,visual:'排练镜头 ' + (index+1),visualRefs:['演员']}))
    const board = await saveDramaStage(store,'drama','storyboard',{shots})
    const preview = async (_item,run) => ({steps:run.plan.shots.map(({no}) => ({
      number:no,status:'draft',recipe:{kind:'video',cost:{unit:'cny',low:10,high:20}},output:{duration:5},
    }))})
    const service = new CreativeRuns({store,preview})
    service.wake = () => {}
    let selected = 'connected'
    const desk = {activeCatalog:() => ({id:selected}),creativeRuns:service}
    await assert.rejects(runDramaRender(store,desk,{id:'drama',action:'prepare_render'}),/确认当前剧本/)
    await approveDramaStage(store,'drama','script',script.approvals.scriptRevision)
    await assert.rejects(runDramaRender(store,desk,{id:'drama',action:'prepare_render'}),/确认当前定妆/)
    await approveDramaStage(store,'drama','bible',bible.approvals.bibleRevision)
    const draft = await runDramaRender(store,desk,{id:'drama',action:'prepare_render'})
    assert.equal(draft.quote.totals[0].high,120)
    await assert.rejects(authorizeDramaBudget(store,desk,{id:'drama',scope:{...draft.quote.scope,version:0},limits:{cny:40}}),/重新预检/)
    const noBudget = await runDramaRender(store,desk,{id:'drama',action:'render'})
    assert.equal(noBudget.blocked.length,6)
    await authorizeDramaBudget(store,desk,{id:'drama',scope:draft.quote.scope,limits:{cny:40}})
    assert.equal((await runDramaRender(store,desk,{id:'drama',action:'render'})).blocked.length,4)
    let item = (await store.read()).items[0]
    let run = item.creativeRuns[0]
    assert.deepEqual(run.steps.filter(row => row.requestId).map(row => row.number),[1,2])
    assert.equal(item.dramaPipeline.budgets[0].spent.cny,40)
    assert.equal(summarizeDramaPipeline(item).completedStages.render,false)
    await store.mutate('simulate provider results',state => {
      const run = state.items[0].creativeRuns[0]
      Object.assign(run.steps[0],{status:'completed',src:'media-desk/files/shot.mp4',versionId:'take1'})
      run.steps[1].status = 'unknown'
      run.status = 'partial'
    })
    item = (await store.read()).items[0]
    assert.equal(summarizeDramaPipeline(item).render.completed,1)
    assert.equal(summarizeDramaPipeline(item).render.shots[1].status,'unknown')
    selected = 'another'
    await assert.rejects(runDramaRender(store,desk,{id:'drama',action:'render'}),/账号已切换/)
    await runDramaRender(store,desk,{id:'drama',action:'stop'})
    assert.equal((await store.read()).items[0].creativeRuns[0].stop,true)
  } finally { await rm(root,{recursive:true,force:true}) }
})

test('short-drama video submission accepts canonical asset metadata and rejects a changed storyboard revision', async t => {
  const root = await mkdtemp(join(tmpdir(),'drama-submit-'))
  t.after(() => rm(root,{recursive:true,force:true}))
  const store = new Store(root)
  const id = 'drama'
  const design = {direction:'室内自然光',assets:[{id:'actor-id',key:'actor',kind:'character',name:'演员',
    description:'中长发',versions:[{id:'wardrobe-v1'}]}]}
  const shot = {no:1,prompt:'排练镜头',seconds:5,visualRefs:['actor']}
  const quote = {price:'¥0.02',cost:{unit:'cny',low:20,high:20}}
  const step = {number:1,nodeId:'shot-1',requestId:'render-1',status:'submitting',recipe:{kind:'video',provider:'model',
    prompt:shot.prompt,ratio:'9:16',duration:5,manifest:[],quote:quote.price,cost:quote.cost}}
  const run = {id:'run-1',threadId:'main',dramaRevision:'storyboard-v1',steps:[step],
    plan:{ratio:'9:16',shots:[shot],visualDesign:visualDesign(design)}}
  await store.mutate('seed',state => {state.items = [{id,title:'排练',dramaPipeline:{storyboardRevision:run.dramaRevision},
    creativeRuns:[run],videoProject:{ratio:'9:16',shots:[shot],visualDesign:design,toonflow:{shots:[step.nodeId]}}}]})
  let submissions = 0
  const {execute} = createCreativeVideoTools(store,{
    video:{adapter:{estimate:async () => quote}},
    toonflow:{submitCreativeVideo:async () => ({taskId:'supplier-' + ++submissions})},
  })
  assert.equal((await execute(id,run,step)).taskId,'supplier-1')
  await store.mutate('revise storyboard',state => {state.items[0].dramaPipeline.storyboardRevision = 'storyboard-v2'})
  await assert.rejects(execute(id,run,step),/分镜或画布节点已变化/)
  assert.equal(submissions,1)
})

test('legacy asset migration preserves takes, backs up the original state, and reports ambiguous names', async () => {
  const {readFile} = await import('node:fs/promises')
  const root = await mkdtemp(join(tmpdir(),'drama-assets-'))
  try {
    const store = new Store(root)
    await store.mutate('seed legacy',state => {
      state.items = [{id:'old',dramaPipeline:{bible:{characters:[{id:'old_id',name:'主角'},{id:'extra',name:'主角'}],
        environments:[{id:'room',name:'房间'}]}},videoProject:{shots:[{visualRefs:['主角','房间'],
          videoVersions:[{id:'original',src:'media-desk/files/take.mp4'}]}]}}]
    })
    const item = (await store.read()).items[0]
    assert.deepEqual(item.videoProject.visualDesign.assets.map(row => row.id),['old_id','extra','room'])
    assert.deepEqual(item.videoProject.shots[0].visualAssetRefs,[{assetId:'room'}])
    assert.deepEqual(item.videoProject.shots[0].unresolvedVisualRefs,['主角'])
    assert.equal(item.videoProject.shots[0].videoVersions[0].id,'original')
    const backup = JSON.parse(await readFile(join(root,'state.before-drama-assets.json'),'utf8'))
    assert.deepEqual(backup.items[0].videoProject.shots[0].visualRefs,['主角','房间'])
  } finally { await rm(root,{recursive:true,force:true}) }
})

test('a stale HTTP snapshot cannot restart the SSE stop bar and still supplies the completed chat payload', async () => {
  const {mergeProjectActivity} = await import('../media-desk/client/project-activity.js')
  const before = {epoch:'one',revision:1,active:{id:'render'},waiting:[]}
  const stopped = mergeProjectActivity(before,{epoch:'one',revision:3,active:null,waiting:[],steering:false})
  assert.deepEqual(mergeProjectActivity(stopped,{...before,revision:2,runs:[{id:'run'}]},before,true),{
    epoch:'one',revision:3,active:null,waiting:[],steering:false,runs:[{id:'run'}],
  })
  const restarted = mergeProjectActivity(stopped,{epoch:'two',revision:0,active:null,waiting:[]})
  assert.equal(mergeProjectActivity(restarted,{...before,revision:12},before,true),restarted)
})

test('an activity frame retiring a turn keeps the streamed reply until the transcript catches up', async () => {
  const {mergeProjectActivity,retainTurnHandoff} = await import('../media-desk/client/project-activity.js')
  const before = {epoch:'one',revision:3,active:{id:'first',text:'生成',replyText:'流式回复'},waiting:[{id:'second'}],cancelling:false}
  const live = {epoch:'one',revision:4,active:{id:'second',text:'继续'},waiting:[],cancelling:true}
  const handoff = retainTurnHandoff(before,mergeProjectActivity(before,live),[])
  assert.equal(handoff.active.id,'second')
  assert.equal(handoff.transcriptHandoff[0].replyText,'流式回复')
  const stale = mergeProjectActivity(handoff,before,before,true)
  assert.equal(stale.cancelling,true)
  assert.equal(retainTurnHandoff(handoff,stale,[],before).transcriptHandoff[0].id,'first')
  assert.equal(retainTurnHandoff(handoff,stale,[{role:'assistant',turnId:'first'}],before).transcriptHandoff,undefined)
  assert.equal(retainTurnHandoff(handoff,live,[],live).transcriptHandoff,undefined)
  const restarted = {epoch:'two',revision:0,active:null,waiting:[]}
  assert.equal(retainTurnHandoff(handoff,restarted,[]),restarted)
})

test('a pinned character version can be imported into another project without drifting on rename or replacement', async () => {
  const {itemMaterials} = await import('../media-desk/src/creative-materials.js')
  const {updateDramaAsset,updateDramaMemory,memoryContext} = await import('../media-desk/src/drama-workspace.js')
  const root = await mkdtemp(join(tmpdir(),'drama-version-'))
  try {
    const store = new Store(root)
    await store.mutate('seed',state => {state.items = [{id:'a',title:'第一集'},{id:'b',title:'第二集'}]})
    for (const id of ['a','b']) await saveDramaStage(store,id,'bible',{characters:[{id:'actor',name:'主角'}]})
    for (const view of ['front','side','back','close']) await writeFile(join(store.filesDir,view+'.png'),Buffer.from('fixture'))
    await store.mutate('references',state => {
      state.items[0].materials = ['front','side','back','close'].map(title => ({title,kind:'image',src:'media-desk/files/'+title+'.png'}))
    })
    const materials = itemMaterials((await store.read()).items[0])
    const views = Object.fromEntries(materials.filter(row => row.kind === 'image').map(row => [row.title,row.id]))
    const data = await updateDramaAsset(store,{id:'a',assetId:'actor',label:'蓝外套',views})
    const first = data.assets[0].versions[0]
    const reused = await updateDramaAsset(store,{id:'b',sourceId:'a',action:'import',assetId:'actor',versionId:first.id})
    const shared = reused.assets.find(row => row.origin?.assetId === 'actor')
    assert.equal(shared.activeVersionId,first.id)
    await saveDramaStage(store,'b','storyboard',{shots:[{visual:'主角往前走',visualRefs:[shared.id]}]})
    await updateDramaAsset(store,{id:'a',assetId:'actor',label:'换装',views})
    const saved = (await store.read()).items.find(row => row.id === 'b')
    assert.deepEqual(saved.videoProject.shots[0].visualAssetRefs,[{assetId:shared.id,versionId:first.id}])
    await updateDramaMemory(store,{id:'a',scope:'profile',values:{ratio:'16:9',pace:'快节奏'}})
    await updateDramaMemory(store,{id:'b',scope:'project',values:{ratio:'9:16'}})
    const reloaded = await new Store(root).read()
    assert.deepEqual(memoryContext(reloaded,reloaded.items[1]),{常用画幅:'9:16',剪辑节奏:'快节奏'})
  } finally { await rm(root,{recursive:true,force:true}) }
})

test('canvas project folders mirror script, 3 asset kinds (>8), memory markdown, and support cross-project folder import', async () => {
  const { readFile } = await import('node:fs/promises')
  const {
    formatMemoryMarkdown,
    importLibraryAssetFolder,
    listLibraryProjectAssetFolders,
    parseMemoryMarkdown,
    syncCanvasProjectFolders,
  } = await import('../media-desk/src/canvas-project-folders.js')
  const { updateDramaAsset, updateDramaMemory } = await import('../media-desk/src/drama-workspace.js')
  const { itemMaterials } = await import('../media-desk/src/creative-materials.js')
  const { visualDesign } = await import('../media-desk/src/visual-design.js')
  const root = await mkdtemp(join(tmpdir(), 'drama-folders-'))
  try {
    const store = new Store(root)
    await store.mutate('seed', state => {
      state.items = [{ id: 'ep1', title: '雨夜悬疑剧' }, { id: 'ep2', title: '空白续集' }]
    })
    await updateDramaMemory(store, { id: 'ep1', scope: 'project', values: { ratio: '9:16', genre: '赛博悬疑', brand: '#123456 思源黑体', voice: '沉稳女声' } })
    const memRoundTrip = parseMemoryMarkdown(formatMemoryMarkdown({}, { ratio: '9:16', genre: '赛博悬疑', brand: '#123456 思源黑体', voice: '沉稳女声' }))
    assert.equal(memRoundTrip.genre, '赛博悬疑')
    assert.equal(memRoundTrip.voice, '沉稳女声')

    await saveDramaStage(store, 'ep1', 'script', {
      title: '雨夜悬疑剧',
      logline: '雨夜天台的怀表秘密',
      ratio: '9:16',
      totalSeconds: 180,
      acts: [{ act: 1, title: '开端', scenes: [{ scene: '天台', seconds: 30, beat: '主角亮出怀表', dialogue: [{ speaker: '林晚', line: '时间到了。' }] }] }],
    })
    // 10 assets across character, scene, and prop (> old 8 limit)
    await saveDramaStage(store, 'ep1', 'bible', {
      styleDirection: '冷青霓虹电影感',
      characters: Array.from({ length: 4 }, (_, i) => ({ id: `char_${i + 1}`, name: `角色${i + 1}`, summary: `人物设定${i + 1}`, visualPrompt: `character ${i + 1}` })),
      environments: Array.from({ length: 4 }, (_, i) => ({ id: `env_${i + 1}`, name: `场景${i + 1}`, summary: `空间设定${i + 1}`, visualPrompt: `scene ${i + 1}` })),
      props: Array.from({ length: 2 }, (_, i) => ({ id: `prop_${i + 1}`, name: `青铜怀表${i + 1}`, summary: `核心道具${i + 1}`, visualPrompt: `bronze pocket watch ${i + 1}` })),
    })
    const afterBible = (await store.read()).items[0]
    assert.equal(afterBible.videoProject.visualDesign.assets.length, 10)
    assert.equal(visualDesign(afterBible.videoProject.visualDesign).assets.length, 10)
    assert.equal(afterBible.videoProject.seconds, 5)
    assert.equal(afterBible.videoProject.totalSeconds, 180)
    assert.match(afterBible.drafts.script.text, /时间到了/)

    // Save storyboard BEFORE creating turnaround images -> later turnaround must auto-bind shots
    await saveDramaStage(store, 'ep1', 'storyboard', {
      shots: [
        { no: 1, scene: '天台', seconds: 6, visual: '特写怀表', prompt: 'close up watch', visualRefs: ['char_1', 'prop_1'], continueFromPrevious: true },
        { no: 2, scene: '天台', seconds: 5, visual: '角色转身', prompt: 'turn around', visualRefs: ['char_1', 'env_1'] },
      ],
    })
    const sbItem = (await store.read()).items[0]
    assert.equal(sbItem.videoProject.shots[0].continueFromPrevious, false)
    assert.equal(sbItem.videoProject.seconds, 6)
    assert.equal(sbItem.videoProject.totalSeconds, 11)

    await writeFile(join(store.filesDir, 'watch-front.png'), Buffer.from('png-watch-front'))
    await writeFile(join(store.filesDir, 'watch-detail.png'), Buffer.from('png-watch-detail'))
    await store.mutate('add-prop-imgs', state => {
      state.items[0].materials = [
        { title: 'watch-front', kind: 'image', src: 'media-desk/files/watch-front.png' },
        { title: 'watch-detail', kind: 'image', src: 'media-desk/files/watch-detail.png' },
      ]
    })
    const mats = itemMaterials((await store.read()).items[0])
    const frontMat = mats.find(m => m.title === 'watch-front')
    const detailMat = mats.find(m => m.title === 'watch-detail')
    await updateDramaAsset(store, { id: 'ep1', assetId: 'prop_1', label: '复古款', views: { front: frontMat.id, detail: detailMat.id } })

    // Verify shot 1 automatically received the newly saved prop_1 versionId
    const afterAsset = (await store.read()).items[0]
    const propBinding = afterAsset.videoProject.shots[0].visualAssetRefs.find(r => r.assetId === 'prop_1')
    assert.ok(propBinding?.versionId)

    // Verify canvas project folders exist in BOTH global library and workspace dir
    const wsDir = join(root, 'fake-canvas-ws')
    const synced = await syncCanvasProjectFolders(store, await store.read(), afterAsset, { workspaceDirectory: wsDir })
    assert.equal(synced.assetCount, 10)
    const scriptMd = await readFile(join(wsDir, '项目文件夹', '01-剧本与分场', 'script.md'), 'utf8')
    assert.match(scriptMd, /时间到了/)
    const folders = await listLibraryProjectAssetFolders(store)
    const propFolder = folders.find(f => f.kind === 'prop' && f.name === '青铜怀表1')
    assert.ok(propFolder)
    assert.deepEqual(propFolder.views.sort(), ['detail', 'front'])

    // Import asset folder into a completely blank episode 2 project
    const imported = await importLibraryAssetFolder(store, { targetItemId: 'ep2', folderPath: propFolder.folderPath })
    assert.equal(imported.kind, 'prop')
    assert.equal(imported.name, '青铜怀表1')
    const ep2 = (await store.read()).items[1]
    assert.equal(ep2.videoProject.visualDesign.assets.length, 1)
    assert.ok(ep2.videoProject.visualDesign.assets[0].activeVersionId)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('120-shot drama storyboard and extracted director3dNode modules are supported end-to-end', async () => {
  const { readFile } = await import('node:fs/promises')
  const { MAX_STORYBOARD_SHOTS } = await import('../media-desk/src/settings.js')
  assert.equal(MAX_STORYBOARD_SHOTS, 120)
  for(const name of ['director3dNode','frameAnalysisNode'])assert.ok((await readFile(new URL('../media-desk/studio-canvas/nodes/'+name+'.umd.js',import.meta.url))).length>100)

  const root = await mkdtemp(join(tmpdir(), 'drama-120-'))
  try {
    const store = new Store(root)
    await store.mutate('seed', state => { state.items = [{ id: 'long1', title: '百镜短剧' }] })
    const shots = Array.from({ length: 65 }, (_, i) => ({
      no: i + 1, scene: `场景${Math.floor(i / 5) + 1}`, seconds: 5, visual: `镜头 ${i + 1}`, prompt: `shot ${i + 1}`,
    }))
    const summary = await saveDramaStage(store, 'long1', 'storyboard', { ratio: '9:16', shots })
    assert.equal(summary.shotCount, 65)
    const saved = (await store.read()).items[0]
    assert.equal(saved.videoProject.seconds, 5)
    assert.equal(saved.videoProject.totalSeconds, 325)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('runDramaAutopilot advances stages and enforces budget guardrail cleanly', async () => {
  const { runDramaAutopilot } = await import('../media-desk/src/drama-autopilot.js')
  const root = await mkdtemp(join(tmpdir(), 'drama-autopilot-'))
  try {
    const store = new Store(root)
    await store.mutate('seed', state => { state.items = [{ id: 'ap1', title: '自动短剧', body: '雨夜归来复仇' }] })
    const calls = []
    const infer = async ({ system }) => {
      if (system.includes('Scriptwriter')) {
        calls.push('script')
        return { text: JSON.stringify({ title: '自动短剧', logline: '复仇归来', ratio: '9:16', totalSeconds: 10, acts: [{ act: 1, scenes: [{ scene: '街头', seconds: 10, beat: '重逢' }] }] }) }
      }
      if (system.includes('Art Director')) {
        calls.push('bible')
        return { text: JSON.stringify({ styleDirection: '电影冷调', characters: [{ id: 'c1', name: '林晚', summary: '风衣女主', visualPrompt: 'woman in trench coat' }], environments: [{ id: 'e1', name: '雨夜街头', summary: '霓虹雨街', visualPrompt: 'rainy neon street' }], props: [] }) }
      }
      calls.push('storyboard')
      return { text: JSON.stringify({ ratio: '9:16', shots: [{ no: 1, scene: '雨夜街头', seconds: 5, visual: '林晚走过霓虹街', prompt: 'woman walking on rainy neon street', visualRefs: ['c1', 'e1'] }] }) }
    }
    const fakeDesk = {
      activeCatalog: () => ({ id: 'acct-1' }),
      creativeRuns: {
        create: async (input, hooks) => {
          const saved = {
            id: 'run-ap-1', version: 1, status: 'draft', accountId: 'acct-1',
            steps: [{ number: 1, status: 'draft', recipe: { kind: 'video', cost: { unit: 'cny', low: 500_000, high: 500_000 } } }],
          }
          await store.mutate('create-run', draft => {
            const item = draft.items.find(r => r.id === 'ap1')
            ;(item.creativeRuns ||= []).push(saved)
            hooks?.onSave?.(draft, saved)
          }, { undoable: false })
          return saved
        },
        action: async () => ({ id: 'run-ap-1', status: 'running' }),
      },
    }
    // Budget limit 0.1 CNY (100_000 micro-CNY) < 0.5 CNY quote -> must stop safely with budget_exceeded
    const stopped = await runDramaAutopilot({
      ctx: {}, store, desk: fakeDesk, id: 'ap1', idea: '雨夜归来复仇',
      limits: { cny: 100_000, credits: 0 }, infer,
    })
    assert.equal(stopped.status, 'budget_exceeded')
    assert.deepEqual(calls, ['script', 'bible', 'storyboard'])

    // Now increase budget limit to 1 CNY (1_000_000) -> must authorize & start render cleanly
    const started = await runDramaAutopilot({
      ctx: {}, store, desk: fakeDesk, id: 'ap1',
      limits: { cny: 1_000_000, credits: 0 }, infer,
    })
    assert.equal(started.status, 'completed')
    assert.ok(started.stepsCompleted.includes('budget_authorized'))
    assert.ok(started.stepsCompleted.includes('render_started'))
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})
