import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { WorkspaceStore } from '../media-desk/src/db/workspace-store.js'
import { StudioService } from '../media-desk/src/studio/service.js'
import { StudioLegacyTasks } from '../media-desk/src/studio/legacy-tasks.js'
import { StudioCanvasFiles } from '../media-desk/src/studio/canvas-files.js'
import { registerStudioTools } from '../media-desk/src/studio/tools.js'
import { createStudioAgent } from '../media-desk/src/studio/creative-agent.js'
import { ProjectTurnQueue } from '../media-desk/src/project-turn-queue.js'
import { mediaModelId } from '../media-desk/src/toonflow.js'
import { assertGenerationSource } from '../media-desk/src/studio/generation-source.js'
import { resolveRetryPolicy } from '@deepseek-ai/dsh-llm'

const done = { type: 'finish', reason: { kind: 'stop' } }

function toolCall(name, args, id = 'call-1') {
  return [
    {
      type: 'block-end',
      index: 0,
      block: { type: 'tool-call', id, name, arguments: JSON.stringify(args) }
    },
    { type: 'finish', reason: { kind: 'tool-calls' } }
  ]
}

async function createStagedFixture(t, modelStream) {
  const root = await mkdtemp(join(tmpdir(), 'studio-staged-gen-'))
  const workspace = new WorkspaceStore(root)
  workspace.createProject({ id: 'P', title: '复古拼贴 MV' })
  const state = { items: [{ id: 'P', title: '复古拼贴 MV' }], chat: [] }
  const store = { read: async () => state, mutate: async (_, fn) => fn(state) }

  const imageProvider = { id: 'newapi:1:image:gpt-image-2.6-flare', label: 'gpt-image-2.6-flare' }
  const videoProvider = {
    id: 'newapi:1:video:wan3.0-video',
    label: 'wan3.0-video',
    protocol: 'newapi-video',
    model: 'wan3.0-video'
  }
  const imageModelKey = JSON.stringify(['deepoperation', mediaModelId('image', imageProvider.id)])
  const videoModelKey = JSON.stringify(['deepoperation', mediaModelId('video', videoProvider.id)])

  const liveGraph = {
    toonflowCanvas: true,
    canvasId: '创作画布.json',
    revision: 'content-v2:initial',
    nodes: [
      {
        id: 'keyframe',
        type: 'remote-imageGenerationNode',
        position: { x: 1200, y: 0 },
        data: {
          label: '关键帧：复古拼贴动漫角色',
          prompt: '90s cel-anime girl rapper keyframe',
          model: imageModelKey,
          ratio: '16:9',
          size: '2K',
          outputs: {}
        }
      },
      {
        id: 'mv-video',
        type: 'remote-videoGenerationNode',
        position: { x: 1850, y: 0 },
        data: {
          label: '15s 复古拼贴 MV',
          prompt: '以 {{ref 1}} 为首帧生成 15s MV',
          model: videoModelKey,
          ratio: '16:9',
          duration: 15,
          resolution: '1080p',
          generateAudio: true,
          outputs: {}
        }
      }
    ],
    edges: [
      {
        id: 'edge-kf-mv',
        source: 'keyframe',
        sourceHandle: 'image',
        target: 'mv-video',
        targetHandle: 'in'
      }
    ]
  }

  const llm = {
    prepareCall: async (config) => ({
      config,
      retryPolicy: resolveRetryPolicy(undefined),
      stream: async function* (request) {
        if (!request.tools?.length) {
          yield {
            type: 'text-delta',
            index: 0,
            text: '{"deliverable":"video","count":1,"size":null,"needsGeneration":true}'
          }
          yield done
          return
        }
        yield* modelStream(request)
      }
    })
  }
  const ctx = {
    get(name) {
      if (name === 'llm') return llm
      if (name === 'agentDefaultModel') {
        return { currentSelection: () => ({ provider: 'test', model: 'qwen4-max' }) }
      }
    }
  }

  const desk = {
    workspaceStore: workspace,
    settings: { readRaw: async () => ({}) },
    activeCatalog: () => ({ id: '1' }),
    imageAdapter: {
      list: async () => [imageProvider],
      info: async () => ({ routeRevision: 'img-route-1', levels: { '2K': { '16:9': '1536x864' } } })
    },
    video: {
      adapter: {
        list: async () => [videoProvider],
        outputIssue: () => null,
        estimate: async () => ({ known: true, price: 3.5, currency: 'CNY' })
      }
    },
    audioAdapter: { list: async () => [] },
    canvasEngine: { getGraph: () => ({ nodes: [], edges: [] }), resolveNodeInputs: () => ({}) }
  }

  const service = new StudioService(ctx, store, desk)
  // This fixture isolates generation dependencies; its scripted model has no
  // director planning phase. Production-plan admission is covered separately.
  service.director = null
  new StudioLegacyTasks(service)
  const files = new StudioCanvasFiles(workspace, { root, read: async () => state })
  service.canvasFiles = files
  service.inspect = async () => ({ ok: true, issues: [], checked: [] })
  await files.write('P', '创作画布.json', JSON.stringify(liveGraph))

  let canvasOnline = true
  let delayLiveSyncUntilRecovery = false
  const prepareCalls = []

  desk.toonflow = {
    canvasTarget: async (_projectId, canvasId = '创作画布.json') => {
      if (!canvasOnline) {
        const err = new Error('画布尚未连接')
        err.code = 'CANVAS_UNAVAILABLE'
        throw err
      }
      return { projectId: 'P', canvasId, connectionId: 'conn-1' }
    },
    call: async (name, args) => {
      if (!canvasOnline) {
        const err = new Error('画布尚未连接')
        err.code = 'CANVAS_UNAVAILABLE'
        throw err
      }
      if (name === 'studio:read') {
        return { details: structuredClone(liveGraph) }
      }
      if (name === 'studio:recover-generations') {
        const disk = JSON.parse((await files.read('P', '创作画布.json')).body)
        const filter = Array.isArray(args.nodeIds) ? new Set(args.nodeIds) : null
        for (const diskNode of disk.nodes) {
          if (filter && !filter.has(diskNode.id)) continue
          const memNode = liveGraph.nodes.find((n) => n.id === diskNode.id)
          if (memNode && diskNode.data?.outputs) {
            memNode.data.outputs = structuredClone(diskNode.data.outputs)
            memNode.data.mediaTask = structuredClone(diskNode.data.mediaTask)
          }
        }
        return { details: { pending: false, results: [] } }
      }
      if (name === 'studio:prepare-generation') {
        prepareCalls.push(args.nodeId)
        assertGenerationSource(liveGraph, args.nodeId, args.source)
        const node = liveGraph.nodes.find((n) => n.id === args.nodeId)
        const incomingEdges = liveGraph.edges.filter((e) => e.target === node.id)
        for (const edge of incomingEdges) {
          const srcNode = liveGraph.nodes.find((n) => n.id === edge.source)
          if (!srcNode?.data?.outputs?.[edge.sourceHandle]?.value) {
            throw new Error('引用节点暂无内容，请先补充引用内容')
          }
        }
        node.data.model = args.model
        const isImage = node.type === 'remote-imageGenerationNode'
        const images = incomingEdges
          .map((e) => liveGraph.nodes.find((n) => n.id === e.source)?.data?.outputs?.[e.sourceHandle]?.value)
          .filter(Boolean)
          .map((val) => ({ path: val.url, mimeType: val.mimeType }))
        node.data.mediaTask = {
          taskId: args.requestId,
          directory: files.directory('P'),
          canvasPath: '创作画布.json',
          nodeId: node.id,
          mediaType: isImage ? 'image' : 'video',
          providerId: 'deepoperation',
          modelId: JSON.parse(args.model)[1],
          state: 'running',
          applied: false
        }
        await files.write('P', '创作画布.json', JSON.stringify(liveGraph))
        await service.canvasApi.prepare('P', {
          taskId: args.requestId,
          nodeId: node.id,
          canvasPath: '创作画布.json',
          mediaType: isImage ? 'image' : 'video',
          modelId: isImage ? imageProvider.id : videoProvider.id,
          prompt: node.data.prompt,
          ratio: node.data.ratio,
          ...(isImage
            ? { size: node.data.size, images }
            : {
                duration: node.data.duration,
                resolution: node.data.resolution,
                generateAudio: node.data.generateAudio,
                images
              })
        })
        return { details: { status: 'generating', requestId: args.requestId } }
      }
      throw new Error('Unexpected toonflow call: ' + name)
    }
  }

  service.performGeneration = async (projectId, job) => {
    await service.beforeGenerationRequest(job)
    const ext = job.kind === 'image' ? 'png' : 'mp4'
    const fileName = `${job.id}.${ext}`
    await writeFile(join(workspace.filesDir, fileName), `generated-${job.kind}-bytes`)
    const asset = workspace.addAsset(projectId, {
      kind: job.kind,
      filePath: `media-desk/files/${fileName}`
    })
    workspace.transaction(() => {
      workspace.updateJob(job.id, { status: 'checking', outputAssetId: asset.id })
      service.deliveries.enqueue(workspace.getJob(job.id))
    })
    await service.deliveries.deliver(workspace.getJob(job.id))
    if (!delayLiveSyncUntilRecovery) {
      const disk = JSON.parse((await files.read(projectId, '创作画布.json')).body)
      liveGraph.nodes = structuredClone(disk.nodes)
    }
    const run = job.request.runId && service.repository.getRun(job.request.runId)
    if (run && ['awaiting_generation', 'awaiting_approval'].includes(run.status)) {
      await service.settleRun(projectId, run.id)
    }
    await service.resumeDeferredGenerations(projectId)
  }

  registerStudioTools(ctx, service, { publish: false })
  const queue = new ProjectTurnQueue()
  const runAgent = createStudioAgent(ctx, store, service, queue)

  t.after(async () => {
    await queue.stop()
    await service.stop()
    workspace.close()
    await rm(root, { recursive: true, force: true })
  })

  return {
    workspace,
    service,
    files,
    liveGraph,
    imageProvider,
    videoProvider,
    prepareCalls,
    setCanvasOnline: (val) => {
      canvasOnline = val
    },
    setDelayLiveSync: (val) => {
      delayLiveSyncUntilRecovery = val
    },
    runTurn: (turnId, message) =>
      runAgent({ projectId: 'P', threadId: 'main', turnId, message, canvasId: '创作画布.json', connectionId: 'conn-1' })
  }
}

test('batched keyframe -> video shots stage cleanly without empty-reference errors and auto-prepare video approval on delivery', async (t) => {
  let f
  f = await createStagedFixture(t, async function* () {
    yield* toolCall('studio_generate', {
      shots: [
        { nodeId: 'keyframe', modelId: f.imageProvider.id },
        { nodeId: 'mv-video', modelId: f.videoProvider.id }
      ]
    })
  })
  // Simulate browser polling lag so server must recover completed upstream output into live canvas
  f.setDelayLiveSync(true)

  const turn = await f.runTurn('mv-turn', '生成一个动漫角色风格的 15 秒复古潮流拼贴 MV')
  assert.equal(turn.status, 'awaiting_approval')
  assert.deepEqual(turn.errors, [])
  assert.match(turn.reply, /已准备 1 项收费操作/)
  assert.match(turn.reply, /下游关联节点/)
  assert.deepEqual(f.prepareCalls, ['keyframe'])

  const stage1Approvals = f.service.repository.approvals('P')
  assert.equal(stage1Approvals.length, 1)
  assert.equal(stage1Approvals[0].binding.nativeInput.nodeId, 'keyframe')

  // Approve Stage 1 (keyframe image)
  f.service.repository.decideApproval('P', stage1Approvals[0].id, true)
  await f.service.executeApproval('P', stage1Approvals[0].id)
  await Promise.allSettled([...f.service.generations.values()])

  // Stage 1 succeeded AND Stage 2 (mv-video) approval is now automatically prepared without error!
  const afterStage1 = f.service.repository.getRun('mv-turn')
  assert.equal(afterStage1.status, 'awaiting_approval')
  assert.equal(afterStage1.error, null)
  assert.deepEqual(afterStage1.checkpoint.deferredGenerations, [])
  assert.deepEqual(afterStage1.checkpoint.generationIssues, [])
  assert.deepEqual(f.prepareCalls, ['keyframe', 'mv-video'])

  const pendingStage2 = f.service.repository.approvals('P').filter((row) => row.status === 'pending')
  assert.equal(pendingStage2.length, 1)
  assert.equal(pendingStage2[0].binding.nativeInput.nodeId, 'mv-video')
  assert.equal(pendingStage2[0].binding.nativeInput.images.length, 1)

  // Approve Stage 2 (15s MV video)
  f.service.repository.decideApproval('P', pendingStage2[0].id, true)
  await f.service.executeApproval('P', pendingStage2[0].id)
  await Promise.allSettled([...f.service.generations.values()])

  const finalRun = f.service.repository.getRun('mv-turn')
  assert.equal(finalRun.status, 'completed')
  assert.equal(finalRun.error, null)
})

test('allow all sends the keyframe and its dependent video once without another confirmation', async (t) => {
  let f
  f = await createStagedFixture(t, async function* () {
    yield* toolCall('studio_generate', { shots: [
      { nodeId: 'keyframe', modelId: f.imageProvider.id },
      { nodeId: 'mv-video', modelId: f.videoProvider.id }
    ] })
  })
  f.setDelayLiveSync(true)
  f.service.repository.setGenerationPermission('P', 'main', '1', 'all')

  const turn = await f.runTurn('auto-mv', '生成 15 秒复古拼贴 MV')
  assert.match(turn.reply, /自动提交/)
  while (f.service.generations.size) await Promise.all([...f.service.generations.values()])

  assert.deepEqual(f.prepareCalls, ['keyframe', 'mv-video'])
  assert.deepEqual(f.service.repository.approvals('P'), [])
  assert.deepEqual(f.workspace.listJobs('P').map(job => [job.kind, job.status]).sort(), [
    ['image', 'completed'], ['video', 'completed']
  ])
  assert.equal(f.service.repository.getRun('auto-mv').status, 'completed')
})

test('calling studio_generate on downstream video alone reports missing upstream node so model self-repairs in next round', async (t) => {
  let round = 0
  let f
  f = await createStagedFixture(t, async function* (request) {
    if (round++ === 0) {
      yield* toolCall('studio_generate', { nodeId: 'mv-video', modelId: f.videoProvider.id }, 'only-video')
      return
    }
    const lastToolResult = JSON.stringify(request.messages.at(-1))
    assert.match(lastToolResult, /UPSTREAM_GENERATION_REQUIRED/)
    assert.match(lastToolResult, /keyframe/)
    yield* toolCall(
      'studio_generate',
      {
        shots: [
          { nodeId: 'keyframe', modelId: f.imageProvider.id },
          { nodeId: 'mv-video', modelId: f.videoProvider.id }
        ]
      },
      'repaired-batch'
    )
  })

  const turn = await f.runTurn('repair-turn', '生成 15 秒复古拼贴 MV')
  assert.equal(round, 2)
  assert.equal(turn.status, 'awaiting_approval')
  assert.deepEqual(turn.errors, [])
  assert.deepEqual(f.prepareCalls, ['keyframe'])
  assert.equal(f.service.repository.getRun('repair-turn').checkpoint.deferredGenerations.length, 1)
})

test('three-stage chain (A -> B -> C), canvas disconnect recovery, and upstream rejection guard', async (t) => {
  let f
  f = await createStagedFixture(t, async function* () {
    yield* toolCall('studio_generate', {
      shots: [
        { nodeId: 'keyframe', modelId: f.imageProvider.id },
        { nodeId: 'mv-video', modelId: f.videoProvider.id },
        { nodeId: 'sequel-video', modelId: f.videoProvider.id }
      ]
    })
  })
  // Add a 3rd downstream node connected from mv-video -> sequel-video
  f.liveGraph.nodes.push({
    id: 'sequel-video',
    type: 'remote-videoGenerationNode',
    position: { x: 2500, y: 0 },
    data: {
      label: '尾声镜头',
      prompt: '延续 {{ref 1}} 收尾',
      model: f.liveGraph.nodes[1].data.model,
      ratio: '16:9',
      duration: 5,
      resolution: '1080p',
      outputs: {}
    }
  })
  f.liveGraph.edges.push({
    id: 'edge-mv-seq',
    source: 'mv-video',
    sourceHandle: 'video',
    target: 'sequel-video',
    targetHandle: 'in'
  })
  await f.files.write('P', '创作画布.json', JSON.stringify(f.liveGraph))

  const turn = await f.runTurn('chain-3', '制作两段串联视频')
  assert.equal(turn.status, 'awaiting_approval')
  assert.equal(f.service.repository.getRun('chain-3').checkpoint.deferredGenerations.length, 2)

  // Simulate user closing the browser tab while Stage 1 runs in the background
  const firstApproval = f.service.repository.approvals('P')[0]
  f.service.repository.decideApproval('P', firstApproval.id, true)
  f.setCanvasOnline(false)
  await f.service.executeApproval('P', firstApproval.id)
  await Promise.allSettled([...f.service.generations.values()])

  // While offline, run stays parked cleanly in awaiting_approval without failing
  const parked = f.service.repository.getRun('chain-3')
  assert.equal(parked.status, 'awaiting_approval')
  assert.equal(parked.error, null)
  assert.equal(parked.checkpoint.waitingCanvasForDeferred, true)
  assert.equal(parked.checkpoint.deferredGenerations.length, 2)

  // Reconnect canvas -> Stage 2 (mv-video) prepares automatically, Stage 3 (sequel-video) stays deferred
  f.setCanvasOnline(true)
  await f.service.resumeDeferredGenerations('P')

  const afterReconnect = f.service.repository.getRun('chain-3')
  assert.equal(afterReconnect.status, 'awaiting_approval')
  assert.equal(afterReconnect.checkpoint.waitingCanvasForDeferred, false)
  assert.deepEqual(
    afterReconnect.checkpoint.deferredGenerations.map((d) => d.nodeId),
    ['sequel-video']
  )

  const stage2Approval = f.service.repository.approvals('P').find((row) => row.status === 'pending')
  assert.equal(stage2Approval.binding.nativeInput.nodeId, 'mv-video')

  // Reject Stage 2 -> Stage 3 must be cleared and never prepared
  f.service.repository.decideApproval('P', stage2Approval.id, false)
  await f.service.project('P')
  await f.service.settleRun('P', 'chain-3')

  const rejectedRun = f.service.repository.getRun('chain-3')
  assert.equal(rejectedRun.status, 'needs_attention')
  assert.deepEqual(rejectedRun.checkpoint.deferredGenerations, [])
  assert.ok(!f.prepareCalls.includes('sequel-video'))
})

test('separate studio_generate tool calls in one model response defer downstream shot without errors', async (t) => {
  let f
  f = await createStagedFixture(t, async function* () {
    yield {
      type: 'block-end',
      index: 0,
      block: {
        type: 'tool-call',
        id: 'gen-kf',
        name: 'studio_generate',
        arguments: JSON.stringify({ nodeId: 'keyframe', modelId: f.imageProvider.id })
      }
    }
    yield {
      type: 'block-end',
      index: 1,
      block: {
        type: 'tool-call',
        id: 'gen-mv',
        name: 'studio_generate',
        arguments: JSON.stringify({ nodeId: 'mv-video', modelId: f.videoProvider.id })
      }
    }
    yield { type: 'finish', reason: { kind: 'tool-calls' } }
  })

  const turn = await f.runTurn('split-calls', '制作 15 秒复古拼贴 MV')
  assert.equal(turn.status, 'awaiting_approval')
  assert.deepEqual(turn.errors, [])
  assert.deepEqual(f.prepareCalls, ['keyframe'])
  assert.equal(f.service.repository.approvals('P').length, 1)
  assert.deepEqual(
    f.service.repository.getRun('split-calls').checkpoint.deferredGenerations.map((d) => d.nodeId),
    ['mv-video']
  )
})

test('a newer user message in the same thread supersedes deferred downstream approvals while keeping upstream output', async (t) => {
  let f
  f = await createStagedFixture(t, async function* () {
    yield* toolCall('studio_generate', {
      shots: [
        { nodeId: 'keyframe', modelId: f.imageProvider.id },
        { nodeId: 'mv-video', modelId: f.videoProvider.id }
      ]
    })
  })

  await f.runTurn('superseded-root', '制作 15 秒复古拼贴 MV')
  const stage1Approval = f.service.repository.approvals('P')[0]

  // User queues a new turn in the same thread before Stage 1 finishes
  f.service.repository.enqueueOpening('P', { turnId: 'new-direction', message: '换个赛博朋克方向' })

  f.service.repository.decideApproval('P', stage1Approval.id, true)
  await f.service.executeApproval('P', stage1Approval.id)
  await Promise.allSettled([...f.service.generations.values()])

  const settled = f.service.repository.getRun('superseded-root')
  assert.equal(settled.status, 'completed')
  assert.deepEqual(settled.checkpoint.deferredGenerations, [])
  assert.deepEqual(f.prepareCalls, ['keyframe'])
})
