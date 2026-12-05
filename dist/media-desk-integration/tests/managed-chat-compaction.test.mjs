import assert from 'node:assert/strict'
import test from 'node:test'
import { historyRange, registerManagedChatCompaction } from '../src/managed-chat-compaction.js'
import { chatCompactionPolicy } from '../shared/chat-compaction-policy.js'

function fixture({ model = 'deepseek-flash', provider = 'deepimage-newapi-1-responses', auto = true, readAccount } = {}) {
  const events = [
    { type: 'system/message', data: {} },
    { type: 'user/message', data: { source: { kind: 'user' } } },
    ...Array.from({ length: 12 }, () => ({ type: 'assistant/message', data: { message: { content: [] } } })),
    { type: 'user/message', data: { source: { kind: 'user' }, content: [{ type: 'text', text: '保留这个目标和素材 ID。' }] } },
    { type: 'assistant/message', data: { message: { content: [] } } },
  ].map((event, seq) => ({ ...event, seq }))
  let totalTokens = 120000
  const measurement = () => ({ totalTokens, nodes: events.map(event => ({ seq: event.seq, tokens: 8000 })) })
  const session = { requestHeader: () => ({ config: { provider, model } }), eventAt: seq => events[seq] }
  const ranges = [], warnings = [], info = [], controller = new AbortController()
  let listener
  const ctx = {
    on(name, callback, options) { assert.equal(name, 'agent/pre-step'); assert.equal(options.prepend, true); listener = callback },
    tokenMeter: { measure: measurement }, get(name) { return this[name] }, logger: { warn: value => warnings.push(value), info: value => info.push(value) },
    compaction: { config: { auto }, async compactRegion(...args) { ranges.push(args); totalTokens = 24000 } },
  }
  registerManagedChatCompaction(ctx, readAccount)
  let nextCalls = 0
  const agent = { session }
  return { ctx, session, agent, events, ranges, warnings, info, controller, measurement,
    run: extra => listener({ agent, signal: controller.signal, ...extra }, async () => ++nextCalls),
    tokens: value => { totalTokens = value }, nextCalls: () => nextCalls }
}

test('managed models compact at a latency budget while preserving the latest human message', async () => {
  for (const model of ['deepseek-flash', 'qwen4-max', 'qwen3.8-max', 'kimi-k3.1-pro']) {
    const f = fixture({ model })
    await f.run()
    assert.equal(f.ranges.length, 1, model)
    const [start, end, owner, signal] = f.ranges[0]
    assert.equal(start, 1)
    assert.ok(end < 14, 'latest human instruction is outside the summarized range')
    assert.equal(owner, f.agent)
    assert.equal(signal, f.controller.signal)
    assert.equal(f.nextCalls(), 1)
    await f.run()
    assert.equal(f.ranges.length, 1, 'already-small history does not cause another model call')
  }
})

test('web presets resolve the Agent-local compactor and pruner when the root service is absent', async () => {
  const f = fixture()
  const compaction = f.ctx.compaction
  delete f.ctx.compaction
  let pruned = 0
  f.agent.ctx = { get: name => ({
    compaction,
    tokenMeter: f.ctx.tokenMeter,
    toolResultPruner: { pruneSession() { pruned++ } },
  })[name] }
  await f.run()
  assert.equal(pruned, 1)
  assert.equal(f.ranges.length, 1)
  compaction.config.auto = false
  f.tokens(120000)
  await f.run()
  assert.equal(f.ranges.length, 1, 'the Agent-local opt-out is respected')
})

test('isolated preset services resolve through the registry without reading forbidden context properties', async () => {
  const f = fixture()
  const compaction = f.ctx.compaction
  delete f.ctx.compaction
  let pruned = 0
  f.agent.ctx = new Proxy({ get: () => undefined }, {
    get(target, name) {
      if (name === 'compaction') throw new Error('cannot get property compaction without inject')
      return target[name]
    },
  })
  f.ctx.agentPresets = { serviceFor(agent, name) {
    assert.equal(agent, f.agent)
    return { compaction, toolResultPruner: { pruneSession() { pruned++ } } }[name]
  } }
  await f.run()
  assert.equal(f.ranges.length, 1)
  assert.equal(pruned, 1)
})

test('a long tool loop can compact completed exchanges after the current instruction', () => {
  const f = fixture()
  const latest = f.events.pop()
  f.events[1].data.source.kind = 'runtime-context'
  f.events[2] = { seq: 2, type: 'user/message', data: { source: { kind: 'user' } } }
  f.events[14].data.source.kind = 'runtime-context'
  f.events.push(latest)
  const range = historyRange(f.session, f.measurement())
  assert.deepEqual(range, [3, 12])
})

test('compaction never separates a tool call from its result or consumes an unfinished exchange', () => {
  const f = fixture()
  f.events[1].data.source.kind = 'runtime-context'
  f.events[14].data.source.kind = 'runtime-context'
  f.events[10] = { seq: 10, type: 'assistant/message', data: { message: { content: [{ type: 'tool-call', id: 'finished' }] } } }
  f.events[11] = { seq: 11, type: 'tool/result', data: {} }
  assert.deepEqual(historyRange(f.session, f.measurement()), [1, 12])
  f.events[12] = { seq: 12, type: 'assistant/message', data: { message: { content: [{ type: 'tool-call', id: 'pending' }] } } }
  assert.deepEqual(historyRange(f.session, f.measurement()), [1, 11])
})

test('pruning can avoid a paid summary, and other providers or opt-out sessions stay untouched', async () => {
  const f = fixture()
  const get = f.ctx.get.bind(f.ctx)
  f.ctx.get = name => name === 'toolResultPruner' ? { pruneSession: () => f.tokens(30000) } : get(name)
  await f.run()
  assert.equal(f.ranges.length, 0)
  for (const options of [{ provider: 'other-provider' }, { auto: false }]) {
    const other = fixture(options)
    await other.run()
    assert.equal(other.ranges.length, 0)
    assert.equal(other.nextCalls(), 1)
  }
})

test('failed summaries keep history and back off, while cancellation prevents another request', async () => {
  const f = fixture()
  let attempts = 0
  f.ctx.compaction.compactRegion = async () => { attempts++; throw new Error('upstream unavailable') }
  await f.run(); await f.run()
  assert.equal(attempts, 1)
  assert.equal(f.warnings.length, 1)
  assert.equal(f.events.length, 16)
  assert.equal(f.nextCalls(), 2)
  const cancelled = fixture()
  cancelled.controller.abort()
  await cancelled.run()
  assert.equal(cancelled.ranges.length, 0)
})

test('concurrent steps on the same session cannot start duplicate compaction', async () => {
  const f = fixture()
  let complete
  f.ctx.compaction.compactRegion = (...args) => { f.ranges.push(args); return new Promise(resolve => { complete = resolve }) }
  const first = f.run()
  const second = f.run()
  assert.equal(f.ranges.length, 1)
  complete()
  await Promise.all([first, second])
  assert.equal(f.nextCalls(), 2)
})

test('login policy enables compaction without changing native settings, headers or unrelated sessions', async () => {
  const row = { provider: 'deepimage-newapi-1-responses', model: 'deepseek-flash', contextWindow: 1000000, ...chatCompactionPolicy(1000000) }
  let account = { chatCompaction: { version: 1, auto: true, modelPolicies: [row] } }
  const f = fixture({ auto: false, readAccount: () => account })
  const nativeConfig = Object.freeze({ auto: false, maxTokens: 65536, modelPolicies: Object.freeze([]) })
  f.ctx.compaction.config = nativeConfig
  const header = Object.freeze({ config: Object.freeze({ provider: row.provider, model: row.model, maxTokens: 65536, reasoningEffort: 'high' }) })
  f.session.requestHeader = () => header
  let received, release
  f.ctx.compaction.compactRegion = async function(...args) {
    received = this.config
    f.ranges.push(args)
    await new Promise(resolve => { release = resolve })
    f.tokens(24000)
  }
  const running = f.run()
  assert.equal(received.maxTokens, 4096)
  account = { chatCompaction: { version: 1, auto: true, modelPolicies: [{ ...row, maxTokens: 1024 }] } }
  assert.equal(received.maxTokens, 4096, 'sync cannot mutate an in-flight summary')
  assert.equal(f.ctx.compaction.config, nativeConfig)
  assert.equal(header.config.maxTokens, 65536)
  assert.equal(header.config.reasoningEffort, 'high')
  release(); await running
  f.tokens(120000)
  const later = f.run()
  assert.equal(received.maxTokens, 1024, 'next step adopts synced policy')
  release(); await later
  account = { chatCompaction: { version: 1, auto: true, modelPolicies: [] } }
  f.tokens(120000); await f.run()
  assert.equal(f.ranges.length, 2, 'removed models are no longer managed')
  const other = fixture({ provider: 'other-provider', readAccount: () => account })
  await other.run()
  assert.equal(other.ranges.length, 0)
})

test('a smaller synced window uses its own early threshold and retained-tail budget', async () => {
  const row = { provider: 'deepimage-newapi-1-responses', model: 'deepseek-flash', contextWindow: 32768, ...chatCompactionPolicy(32768) }
  const f = fixture({ readAccount: () => ({ chatCompaction: { version: 1, auto: true, modelPolicies: [row] } }) })
  f.tokens(25000); await f.run(); assert.equal(f.ranges.length, 0)
  f.tokens(30000); await f.run(); assert.equal(f.ranges.length, 1)
})
