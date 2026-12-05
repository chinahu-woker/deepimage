import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { readModelAction } from '../media-desk/src/ai.js'
import { agentTools } from '../media-desk/src/agent-tools.js'
import { runCanvasAgent } from '../media-desk/src/canvas-agent.js'
import { creativeApprovalCostRows, summarizeApprovalCosts } from '../media-desk/src/creative-approval-costs.js'
import { createChatTurnRouter } from '../media-desk/src/creative-router.js'
import { ProjectTurnQueue } from '../media-desk/src/project-turn-queue.js'
import { Store } from '../media-desk/src/store.js'

test('ProjectTurnQueue isolates throwing listeners and supports direct cancel', async () => {
  const queue = new ProjectTurnQueue()
  queue.subscribe('p1', () => { throw new Error('broken listener') })
  const gate = Promise.withResolvers()
  let aborted = false
  const first = queue.submit('p1', { turnId: 't1', message: 'first' }, async signal => {
    signal.addEventListener('abort', () => { aborted = true }, { once: true })
    await gate.promise
    return { done: 1 }
  })
  const second = queue.submit('p1', { turnId: 't2', message: 'second' }, async () => ({ done: 2 }))
  const third = queue.submit('p1', { turnId: 't3', message: 'third' }, async () => ({ done: 3 }))

  assert.equal(queue.cancel('p1', 't2'), true)
  await assert.rejects(second, err => err.code === 'TURN_CANCELLED')

  assert.equal(queue.cancel('p1', 't1'), true)
  assert.equal(aborted, true)
  gate.resolve()
  assert.deepEqual(await first, { done: 1 })
  assert.deepEqual(await third, { done: 3 })
  assert.equal(queue.status('p1').active, null)
})

test('agentTools evicts rejected paidCalls and rejects unknown tools instead of starting workflows', async () => {
  const root = await mkdtemp(join(tmpdir(), 'agent-tools-hardening-'))
  try {
    const store = new Store(root)
    await store.mutate('seed', s => { s.items = [{ id: 'p1', title: '测试项目', body: '' }] }, { undoable: false })
    let attempts = 0
    let workflowStarts = 0
    const desk = {
      settings: { readRaw: async () => ({ modelDefaults: { image: 'img-1' } }) },
      imageAdapter: {
        list: async () => [{ id: 'img-1', label: 'Image 1' }],
        info: async () => ({ provider: 'img-1', model: 'm1', apiKey: 'k', baseUrl: 'https://example.com' }),
        generate: async () => {
          attempts++
          if (attempts === 1) throw Object.assign(new Error('provider rejected request'), { status: 400 })
          if (attempts === 2) throw new Error('transient network error')
          return { buffer: Buffer.from('png'), ext: '.png' }
        },
      },
    }
    const workflowRunner = {
      list: () => ({ accountId: 'acc', rows: [] }),
      start: async () => { workflowStarts++; return { status: 'queued' } },
    }
    const run = agentTools({
      store, desk, workflowRunner, item: { id: 'p1', title: '测试项目', body: '' },
      instruction: '生成一张图片', turnId: 'turn-1',
    })
    await assert.rejects(() => run('generateMedia', { kind: 'image', prompt: '一只猫' }), /provider rejected request/)
    await assert.rejects(() => run('generateMedia', { kind: 'image', prompt: '一只猫' }), /transient network error/)
    // 结果不确定的失败不能在同一轮再次提交扣费。
    await assert.rejects(() => run('generateMedia', { kind: 'image', prompt: '一只猫' }), /transient network error/)
    assert.equal(attempts, 2)
    const second = await run('generateMedia', { kind: 'image', prompt: '另一只猫' })
    assert.equal(second.status, 'completed')
    assert.equal(attempts, 3)

    await assert.rejects(() => run('nonExistentTool', { foo: 1 }), /未知的工具操作/)
    assert.equal(workflowStarts, 0)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('readModelAction tolerates prose-wrapped JSON while rejecting multiple candidate objects', async () => {
  const single = await readModelAction({}, { system: 'sys', user: 'u' }, 'mode', async () => ({
    model: 'test',
    text: '好的，已完成处理：\n{"mode":"done","reply":"完成"}',
  }))
  assert.deepEqual(single.action, { mode: 'done', reply: '完成' })

  await assert.rejects(() => readModelAction({}, { system: 'sys', user: 'u' }, 'mode', async () => ({
    model: 'test',
    text: '{"mode":"tools","calls":[]} {"mode":"done","reply":"hi"}',
  })), /模型连续两次未返回有效的操作指令/)
})

test('runCanvasAgent home mode resolves prompt schema conflict, skips video guide on non-video turns, and stops read-only loops', async () => {
  const root = await mkdtemp(join(tmpdir(), 'canvas-agent-hardening-'))
  try {
    const store = new Store(root)
    await store.read()
    let seenSystem = ''
    let seenUser = null
    const desk = { activeCatalog: () => ({ modelDetails: {} }), settings: { readRaw: async () => ({}) } }
    const res = await runCanvasAgent({}, null, {
      store, desk, message: '接下来有什么排期？',
      history: [{ role: 'user', text: 'hi' }],
      workbench: {
        system: '你是自媒体工作台助手。\n只输出一个 JSON 对象，不要输出别的内容：\n{"reply":"给用户的一句话回复","ops":[],"actions":[]}',
        user: JSON.stringify({ history: [{ role: 'user', text: 'hi' }] }),
      },
    }, async (_ctx, req) => {
      seenSystem = req.system
      seenUser = JSON.parse(req.user)
      return { model: 'test', text: '{"mode":"done","reply":"暂无排期"}' }
    })
    assert.equal(res.mode, 'done')
    assert.ok(!seenSystem.includes('{"reply":"给用户的一句话回复"'), 'conflicting workbench JSON schema should be stripped')
    assert.ok(!seenSystem.includes('H3'), 'H3 video writing guide should not bloat non-video home turns')
    assert.deepEqual(seenUser.history, [{role:'user',text:'hi'}])
    assert.equal(seenUser.workbench, undefined, 'home should only send detailed workbench context after reading its skill')

    // Verify consecutive identical read-only calls terminate early instead of spinning 18 rounds
    let rounds = 0
    await assert.rejects(() => runCanvasAgent({}, null, {
      store, desk, message: '查一下可用模型',
      workflowRunner: { list: () => ({ rows: [] }) },
      workbench: { system: '助手', user: '{}' },
    }, async () => {
      rounds++
      return { model: 'test', text: '{"mode":"tools","calls":[{"tool":"listModels","args":{}}]}' }
    }), /连续重复执行相同的查询/)
    assert.equal(rounds, 4)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('creative-router workbenchChatTurn reads the workbench skill and applies its JSON ops without a workflow runner', async () => {
  const root = await mkdtemp(join(tmpdir(), 'router-hardening-'))
  try {
    const store = new Store(root)
    await store.read()
    const systems = []
    let focusedId
    const ctx = {
      get: key => key === 'llm' ? {
        prepareCall: async () => ({
          async *stream({system}) {
            systems.push(system)
            const change = focusedId ? { op:'update_item', id:focusedId, title:'开箱计划' } : { op:'add_item', title:'新灵感', body:'内容' }
            const step = system.includes('add_item') ? { mode:'workbench', reply:'已记录灵感', ops:[change], actions:[] }
              : { mode:'read_skill', feature:'workbench' }
            yield {type:'text-delta',text:JSON.stringify(step)}
          },
        }),
      } : key === 'agentDefaultModel' ? { currentSelection: () => ({ provider: 'test', model: 'm1' }) } : null,
    }
    const router = createChatTurnRouter({
      canvasBridge: () => null,
      videoCreationIntent: () => false,
      audioCreationIntent: () => false,
      resolveTurn: async () => undefined,
      turnMaterials: () => [],
      engineLabel: () => 'test/m1',
      readCanvasSelection: async () => null,
      freezeWorkflowTurn: async () => null,
      prepareShotVideo: async () => {},
      readGenerations: async () => [],
      syncVideoVersions: async () => {},
      workflowTurnKind: () => null,
      taskProgressTurn: () => false,
    })
    const desk = { planning: new Set(), settings: { read: async () => ({ image: {} }) } }
    const result = await router.workbenchChatTurn(ctx, store, desk, {
      message: '记个想法：明天拍开箱',
      useQuickCommands: false,
      inferBrief: false,
    })
    assert.equal(result.answer.text, '已记录灵感')
    focusedId = result.state.items.find(row => row.title === '新灵感').id
    const edited = await router.workbenchChatTurn(ctx, store, desk, {
      message:'把当前项目改名为开箱计划', focusId:focusedId, useQuickCommands:false, inferBrief:false,
    })
    assert.equal(edited.state.items.find(row => row.id === focusedId).title,'开箱计划')
    assert.deepEqual(systems.map(system => system.includes('add_item')), [false,true,false,true])
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('creativeApprovalCostRows forwards priced non-video costs into summarizeApprovalCosts', () => {
  const rows = creativeApprovalCostRows(
    { id: 'r1', stage: 'plan', music: { status: 'draft', kind: 'music', route: 'm1', cost: { unit: 'cny', low: 100, high: 100 } }, campaign: { poster: { recipe: { cost: { unit: 'cny', low: 50, high: 50 } } } } },
    [{ recipe: { kind: 'video', cost: { unit: 'cny', low: 500, high: 500 }, visualAssets: [{ id: 'v1', provider: 'p', cost: { unit: 'cny', low: 20, high: 20 } }], keyframe: { provider: 'p', cost: { unit: 'cny', low: 30, high: 30 } } } }],
    [{ recipe: { cost: { unit: 'cny', low: 10, high: 10 } } }],
    [],
  )
  const summary = summarizeApprovalCosts(rows)
  assert.deepEqual(summary.totals, [{ unit: 'cny', low: 710, high: 710 }])
  assert.deepEqual(summary.unknown, {})
})

test('media resolution, natural video editing intent, canvas reconnect, limit clamping, and batch confirmation recovery', async () => {
  const { writeFile } = await import('node:fs/promises')
  const { randomUUID } = await import('node:crypto')
  const { resolveProjectMediaSrc } = await import('../media-desk/src/creative-video-splitter.js')
  const { roughCutIntent } = await import('../media-desk/src/project-input.js')
  const { prepareRoughCut } = await import('../media-desk/src/freecut-rough-cut.js')

  const root = await mkdtemp(join(tmpdir(), 'agent-resilience-'))
  try {
    const store = new Store(root)
    await store.read()
    await writeFile(join(store.filesDir, 'f_screen.mov'), 'dummy-mov-bytes')
    const projectItem = {
      id: 'it_demo',
      title: '产品介绍',
      materials: [{ id: 'm1', kind: 'video', src: 'media-desk/files/f_screen.mov', title: '录屏2026-11-29 12.52.36.mov' }],
      videoProject: { toonflow: { canvasId: 'main.json' }, shots: [] },
    }
    await store.mutate('seed', s => { s.items.push(projectItem) }, { undoable: false })

    // 1. Resolve local project media by title with spaces, @mention, deepoperation alias, and single-video fallback
    assert.equal(resolveProjectMediaSrc(store, projectItem, '录屏2026-11-29 12.52.36.mov'), 'media-desk/files/f_screen.mov')
    assert.equal(resolveProjectMediaSrc(store, projectItem, '@录屏2026-11-29 12.52.36.mov'), 'media-desk/files/f_screen.mov')
    assert.equal(resolveProjectMediaSrc(store, projectItem, 'deepoperation/f_screen.mov'), 'media-desk/files/f_screen.mov')
    assert.equal(resolveProjectMediaSrc(store, projectItem, '录屏'), 'media-desk/files/f_screen.mov')
    assert.equal(resolveProjectMediaSrc(store, projectItem, '介绍视频.mp4'), 'media-desk/files/f_screen.mov')

    // 2. Natural Chinese video editing intent + automatic project video pickup
    assert.equal(roughCutIntent('帮我剪辑介绍视频'), 'materials')
    assert.equal(roughCutIntent('帮我剪辑产品介绍视频'), 'materials')
    assert.equal(roughCutIntent('@录屏2026-11-29 12.52.36.mov帮我剪辑产品介绍视频'), 'materials')
    assert.equal(roughCutIntent('@录屏2026-11-29 12.52.36.mov 帮我剪辑产品视频'), 'materials')
    assert.equal(roughCutIntent('帮我剪辑选中的视频'), 'selection')
    assert.equal(roughCutIntent('/deepoperation-visual 帮我剪辑介绍视频'), undefined)
    assert.equal(roughCutIntent('剪辑用第1镜 V1、第2镜 V2'), undefined)
    assert.equal(roughCutIntent('把当前剪辑另存为抖音 9:16'), undefined)

    const cutResult = await prepareRoughCut({
      store,
      body: { focusId: 'it_demo', turnId: randomUUID(), message: '帮我剪辑介绍视频', canvasId: 'main.json' },
      source: 'materials',
    })
    assert.equal(cutResult.answer.roughCut.clips.length, 1)
    assert.equal(cutResult.answer.roughCut.clips[0].title, '录屏2026-11-29 12.52.36.mov')

    // 3. Canvas mid-turn disconnect auto-reconnect + limit clamping + batch confirmation graceful recovery + recoverable tool error
    let currentConn = 'conn-stale'
    let droppedOnce = false
    const seenFindLimits = []
    const canvas = {
      store,
      async canvasTarget(id, canvasId) {
        assert.equal(id, 'it_demo')
        return { connectionId: currentConn, directory: root, canvasId: canvasId || 'main.json' }
      },
      async call(tool, args, target) {
        if (tool === 'findCanvasNodes' && !args.selectedOnly && !droppedOnce) {
          droppedOnce = true
          currentConn = 'conn-fresh'
          throw new Error('视频画布页面已断开，请重新调用 getAppState')
        }
        if (tool === 'findCanvasNodes' && !args.selectedOnly) {
          assert.equal(target.connectionId, 'conn-fresh')
          seenFindLimits.push(args.limit)
        }
        return { details: { nodes: [] } }
      },
    }

    const steps = [
      // Round 1: tries multi-node paid generation under confirmBatch -> gets graceful warning instead of hard crash
      {
        mode: 'tools',
        calls: [
          { tool: 'nodeTools', args: { nodeId: 'v1', name: 'node:generateVideo', args: {} } },
          { tool: 'nodeTools', args: { nodeId: 'v2', name: 'node:generateVideo', args: {} } },
        ],
      },
      // Round 2: calls findCanvasNodes with oversized limit:200 (triggers stale connection auto-reconnect + clamping) and recoverable inspectMedia failure
      {
        mode: 'tools',
        calls: [
          { tool: 'findCanvasNodes', args: { query: 'shot', limit: 200 } },
          { tool: 'inspectMedia', args: { src: 'https://example.com/remote.mp4' } },
        ],
      },
      { mode: 'done', reply: '方案已准备好，请确认后再批量生成。' },
    ]
    let seenPrompts = []
    const agentReply = await runCanvasAgent({}, canvas, {
      store,
      desk: { relayRequest: true },
      item: projectItem,
      canvasId: 'main.json',
      confirmBatch: true,
      receipts: [],
      listSkills: async () => [],
      message: '帮我准备两个镜头的视频方案',
    }, async (_ctx, req) => {
      seenPrompts.push(JSON.parse(req.user))
      return { model: 'test', text: JSON.stringify(steps.shift()) }
    })

    assert.equal(agentReply.mode, 'done')
    assert.match(agentReply.reply, /确认后再批量生成/)
    assert.deepEqual(seenFindLimits, [100])
    assert.equal(seenPrompts[0].localProjectMedia?.[0]?.src, 'media-desk/files/f_screen.mov')
    assert.ok(seenPrompts[1].results.some(r => /确认方案/.test(r.warning || '')))
    assert.ok(seenPrompts[2].results.some(r => r.tool === 'inspectMedia' && /仅支持检查本地项目媒体文件/.test(r.error || '')))
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})
