import test from 'node:test'
import assert from 'node:assert/strict'
import { ProjectTurnQueue } from '../media-desk/src/project-turn-queue.js'
import { runCanvasAgent } from '../media-desk/src/canvas-agent.js'
import { createChatTurnRouter } from '../media-desk/src/creative-router.js'

test('ProjectTurnQueue records step progress and notifies subscribers', async () => {
  const queue = new ProjectTurnQueue()
  const events = []
  const unsubscribe = queue.subscribe('item-1', () => {
    events.push(queue.status('item-1', 'main'))
  })

  let release
  const gate = new Promise(resolve => { release = resolve })
  const done = queue.submit('item-1', { turnId: 'turn-1', message: '帮我生成海报', threadId: 'main' }, async () => {
    queue.recordProgress('item-1', 'turn-1', { type: 'round', round: 1, label: '正在规划第 1 轮操作…' })
    queue.recordProgress('item-1', 'turn-1', { type: 'tool', tool: 'listModels', label: '调用工具 listModels' })
    await gate
    return { answer: { id: 'a1' } }
  })

  await new Promise(resolve => setTimeout(resolve, 10))
  const mid = queue.status('item-1', 'main')
  assert.equal(mid.active?.id, 'turn-1')
  assert.equal(mid.active?.steps?.length, 2)
  assert.equal(mid.active?.steps?.[1]?.tool, 'listModels')
  assert.ok(events.some(row => row.active?.steps?.length === 2))

  release()
  await done
  unsubscribe()
  assert.equal(queue.status('item-1', 'main').active, null)
})

test('runCanvasAgent emits structured progress events for rounds and tools', async () => {
  const progress = []
  let round = 0
  const result = await runCanvasAgent({}, null, {
    workbench: { system: 'test', user: {} },
    message: '列出当前可用模型',
    workflowRunner: { list: () => ({ workflows: [] }) },
    onProgress: event => progress.push(event),
  }, async () => {
    round += 1
    if (round === 1) {
      return {
        model: 'test-model',
        text: JSON.stringify({ mode: 'tools', calls: [{ tool: 'listModels', args: {} }] }),
      }
    }
    return {
      model: 'test-model',
      text: JSON.stringify({ mode: 'done', reply: '已列出可用模型。' }),
    }
  })

  assert.equal(result.mode, 'done')
  assert.equal(result.reply, '已列出可用模型。')
  assert.deepEqual(progress.map(e => e.type), ['round', 'tool', 'round'])
  assert.equal(progress[1].tool, 'listModels')
})

test('createChatTurnRouter rejects empty messages and routes deterministic progress queries', async () => {
  let calledProgress = false
  const router = createChatTurnRouter({
    resolveTurn: async () => null,
    engineLabel: () => 'test',
    creativeRunTurn: async () => { throw new Error('should not reach creativeRunTurn') },
    creativeBatchTurn: async () => { throw new Error('should not reach creativeBatchTurn') },
    planProjectStoryboard: async () => { throw new Error('should not reach planProjectStoryboard') },
    chatGenerations: async () => [],
    recheckChatGeneration: async () => ({}),
    requestedVideoRoute: async () => ({}),
    readCreativeTasks: () => ({}),
    taskProgressTurn: body => (body.message === '进度如何' ? { scope: 'all' } : null),
    replyToCreativeTaskProgress: async (_store, body) => {
      calledProgress = true
      return { answer: { text: 'progress:' + body.message } }
    },
    sourceDirection: () => '',
    sourceCreativeIntent: () => null,
    videoCreationIntent: () => null,
    sameStoryboardSelection: () => true,
    outageNotice: () => null,
  })

  await assert.rejects(
    () => router.performChatTurn({}, {}, {}, { message: '   ' }),
    /消息为空/,
  )

  const res = await router.performChatTurn(
    {},
    {},
    {},
    { focusId: 'p1', creative: true, message: '进度如何' },
    async () => null,
    true,
    null,
    { list: () => ({}) },
  )
  assert.equal(calledProgress, true)
  assert.equal(res.answer.text, 'progress:进度如何')
})
