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

test('prepareShotVideo auto-disconnects oversized (>24MB) incoming video edge on canvas before generation', async () => {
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
          return { details: { config: { providerId: 'deepoperation', modelId: 'v1', ratio: '9:16', duration: 5, other: { itemId: 'p1', index: 0, expectedPrompt: 'Shot 1', expectedRatio: '9:16', expectedDuration: 5, sourceText: '测试' } }, mediaCounts: { image: 0, video: videoCount, audio: 0 }, emptyInputs: [] } }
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
    assert.deepEqual(disconnected, ['edge-huge'])
    assert.ok(receipts.some(r => /超过 24 MB/.test(r.text)))
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})
