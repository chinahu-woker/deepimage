import test from 'node:test'
import assert from 'node:assert/strict'
import { boundedStudioMessages, createStudioRequestContext } from '../media-desk/src/studio/request-context.js'

const msg = (role, text) => ({ role, content: [{ type: 'text', text }] })
const ctx = { get: () => undefined }
const tool = name => ({ name, description: name + ' details', parameters: { value: { type: 'string' } } })

function longState() {
  const messages = [msg('user', '固定项目 P、画布 C、发起连接 A')]
  for (let i = 0; i < 40; i++) {
    messages.push({ role: 'assistant', content: [{ type: 'tool-call', id: `call-${i}`, name: 'studio_workflow', arguments: '{}' }] })
    messages.push({ ...msg('tool', JSON.stringify({ nodeId: `node-${i}`, taskId: `task-${i}`, status: 'completed', result: '详细历史'.repeat(3000) })), toolCallId: `call-${i}` })
  }
  const instructionIndex = messages.length
  messages.push({ role: 'user', content: [{ type: 'text', text: '只查询已完成任务，不重新生成。' }, { type: 'image', url: 'image-ref' }] })
  messages.push({ role: 'assistant', content: [{ type: 'tool-call', id: 'last', name: 'studio_project', arguments: '{}' }] })
  messages.push({ ...msg('tool', '{"taskId":"last-task","status":"running"}'), toolCallId: 'last' })
  return { messages, instructionIndex, pending: [{ id: 'in-flight', taskId: 'supplier-1' }], receipts: { 'call-1': { status: 'completed' } } }
}

test('long request view shrinks complete exchanges while preserving canonical state and current multimodal instruction', () => {
  const state = longState(), original = JSON.stringify(state)
  const result = boundedStudioMessages(ctx, state, 'system', [])
  assert.ok(result.beforeTokens > 64 * 1024)
  assert.ok(result.afterTokens < 48 * 1024)
  assert.strictEqual(result.messages[0], state.messages[0])
  assert.ok(result.messages.includes(state.messages[state.instructionIndex]))
  assert.deepEqual(result.messages.slice(-2), state.messages.slice(-2))
  assert.equal(JSON.stringify(state), original)
  const pending = new Set()
  for (const row of result.messages) {
    for (const part of row.content) if (part.type === 'tool-call') pending.add(part.id)
    if (row.role === 'tool') assert.ok(pending.delete(row.toolCallId), 'tool result must retain its call')
  }
  assert.equal(pending.size, 0)
  const checkpoint = result.messages[1].content[0].text
  assert.match(checkpoint, /"nodeId":"node-0","taskId":"task-0","status":"completed"/)
})

test('smaller model context applies a lower budget without trimming the user instruction', () => {
  const state = longState()
  const result = boundedStudioMessages(ctx, state, 'system', [], { contextWindow: 32768, maxTokens: 8192 })
  assert.ok(result.afterTokens < (32768 - 8192) * 0.65)
  assert.ok(result.messages.includes(state.messages[state.instructionIndex]))
})

test('tool details load only for this run and retain role permissions on resume', async () => {
  const tools = new Map(['studio_project', 'studio_skill', 'studio_generate', 'studio_workflow', 'studio_canvas', 'studio_delegate'].map(name => [name, tool(name)]))
  const allowed = new Set(['studio_project', 'studio_skill', 'studio_generate', 'studio_workflow', 'studio_canvas'])
  const state = { messages: [msg('user', 'hello')] }, other = { messages: [msg('user', 'hello')] }
  let saves = 0
  const context = createStudioRequestContext(ctx, state, tools, allowed, () => saves++)
  const initial = context.request('system').tools.map(row => row.name)
  assert.deepEqual(initial, ['studio_context', 'studio_project', 'studio_skill'])
  assert.doesNotMatch(context.reader.description, /reference（/)
  await assert.rejects(() => context.reader.execute({ action: 'load_tools', groups: ['reference'] }), /当前角色|must be one of/)
  const details = await context.reader.execute({ action: 'load_tools', groups: ['generation'] })
  assert.deepEqual(details.tools.map(row => row.name).sort(), ['studio_generate', 'studio_workflow'])
  assert.ok(context.request('system').tools.some(row => row.name === 'studio_workflow'))
  assert.ok(!context.request('system').tools.some(row => row.name === 'studio_canvas'))
  assert.ok(!createStudioRequestContext(ctx, other, tools, allowed, () => {}).request('system').tools.some(row => row.name === 'studio_workflow'))
  const restored = createStudioRequestContext(ctx, JSON.parse(JSON.stringify(state)), tools, allowed, () => {})
  assert.ok(restored.request('system').tools.some(row => row.name === 'studio_workflow'))
  assert.ok(saves > 0)
})

test('archived tool outputs are retrievable exactly by page; invalid actions and offsets fail', async () => {
  const state = longState(), original = JSON.stringify(state)
  const reader = createStudioRequestContext(ctx, state, new Map(), new Set(), () => {}).reader
  let result = '', charOffset = 0
  do {
    const page = await reader.execute({ action: 'read_history', offset: 2, charOffset })
    result += page.text
    charOffset = page.nextCharOffset
  } while (charOffset !== null)
  assert.equal(result, JSON.stringify(state.messages[2]))
  assert.equal(JSON.stringify(state), original)
  for (const args of [{ action: 'invalid' }, { action: 'read_history', offset: -1 }, { action: 'read_history', offset: 2, charOffset: result.length }, { action: 'load_tools', groups: ['generation'] }]) {
    await assert.rejects(() => reader.execute(args))
  }
})

test('short conversations pass through unchanged', () => {
  const state = { messages: [msg('user', 'project'), msg('user', 'new input')], instructionIndex: 1 }
  const result = boundedStudioMessages(ctx, state, 'system', [])
  assert.strictEqual(result.messages, state.messages)
  assert.equal(result.beforeTokens, result.afterTokens)
})
