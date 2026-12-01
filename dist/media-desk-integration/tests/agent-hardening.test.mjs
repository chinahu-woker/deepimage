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
          if (attempts === 1) throw new Error('transient network error')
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
    await assert.rejects(() => run('generateMedia', { kind: 'image', prompt: '一只猫' }), /transient network error/)
    const second = await run('generateMedia', { kind: 'image', prompt: '一只猫' })
    assert.equal(second.status, 'completed')
    assert.equal(attempts, 2)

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
    assert.equal(seenUser.history, undefined, 'home mode should not duplicate history already inside workbench.user')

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

test('creative-router workbenchChatTurn parses JSON ops via extractJson without ReferenceError', async () => {
  const root = await mkdtemp(join(tmpdir(), 'router-hardening-'))
  try {
    const store = new Store(root)
    await store.read()
    const ctx = {
      get: key => key === 'llm' ? {
        prepareCall: async () => ({
          async *stream() {
            yield { type: 'text-delta', text: '{"reply":"已记录灵感","ops":[{"op":"add_item","title":"新灵感","body":"内容"}],"actions":[]}' }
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
    const result = await router.workbenchChatTurn(ctx, store, { planning: new Set(), settings: { read: async () => ({ image: {} }) } }, {
      message: '记个想法：明天拍开箱',
      useQuickCommands: false,
      inferBrief: false,
    })
    assert.equal(result.answer.text, '已记录灵感')
    assert.ok(result.state.items.some(row => row.title === '新灵感'))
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
