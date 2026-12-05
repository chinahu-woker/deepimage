import assert from 'node:assert/strict'
import test from 'node:test'
import { checkCanvasIntent } from '../media-desk/src/canvas-agent.js'
import { captionTranslationRequest } from '../media-desk/src/freecut-caption-translation.js'
import { ProjectTurnQueue } from '../media-desk/src/project-turn-queue.js'
import { shouldDelegateDramaToHarness } from '../media-desk/src/harness-delegate.js'
import { applyOps } from '../media-desk/src/ops.js'

test('update_item with expected values refuses to overwrite a concurrent change', () => {
  const state = { items: [{ id: 'a', title: '原标题', body: '正文' }], chat: [], metrics: [] }
  const stale = applyOps(state, [{ op: 'update_item', id: 'a', title: '新标题', expected: { title: '旧标题' } }])
  assert.equal(stale.errors.length, 1)
  assert.equal(state.items[0].title, '原标题')
  const fresh = applyOps(state, [{ op: 'update_item', id: 'a', title: '新标题', expected: { title: '原标题' } }])
  assert.equal(fresh.errors.length, 0)
  assert.equal(state.items[0].title, '新标题')
})

test('a follow-up clause must itself authorize a change before a read-only request is lifted', () => {
  assert.throws(() => checkCanvasIntent('只查看分镜，然后告诉我结论', 'patchStoryboard', {}), /只查看/)
  assert.doesNotThrow(() => checkCanvasIntent('只查看分镜，然后修改第二镜的提示词', 'patchStoryboard', {}))
})

test('quoted copy does not decide whether generation was authorized', () => {
  const generate = { name: 'node:generateImage' }
  assert.doesNotThrow(() => checkCanvasIntent('生成一张海报，文案是「如果没有梦想」', 'nodeTools', generate))
  assert.doesNotThrow(() => checkCanvasIntent('生成一张海报，内容是「不要生成焦虑」', 'nodeTools', generate))
  assert.throws(() => checkCanvasIntent('文案是「请生成海报」', 'nodeTools', generate), /没有授权/)
})

test('cancelling while a steer is pending cancels the turn and drops the guidance', async () => {
  const queue = new ProjectTurnQueue()
  const started = Promise.withResolvers()
  let guidanceRan = false
  const first = queue.submit('p', { turnId: 'A', message: 'A' }, async (signal, _inherited, job) => {
    started.resolve()
    await new Promise(resolve => signal.addEventListener('abort', resolve, { once: true }))
    return { mode: job.abortMode }
  })
  await started.promise
  const guide = queue.submit('p', { turnId: 'B', message: 'B', steerOf: 'A' }, async () => { guidanceRan = true })
  assert.equal(queue.cancel('p', 'A'), true)
  await assert.rejects(guide, { code: 'TURN_CANCELLED' })
  assert.deepEqual(await first, { mode: 'cancel' })
  assert.equal(guidanceRan, false)
})

test('caption translation intent', () => {
  const ask = message => captionTranslationRequest(message, message)
  assert.match(ask('把字幕翻译成英文和法文').reply, /分别发送/)
  assert.deepEqual(ask('能帮我把字幕翻译成英文吗？').languages, ['en'])
  assert.deepEqual(ask('把字幕翻译成英文，不要双语').languages, ['en'])
  assert.equal(ask('把字幕翻译成英文，不要双语').bilingual, false)
  assert.match(ask('翻译字幕，不要英文').reply, /请指定/)
  assert.deepEqual(ask('把中文字幕翻译成英文').languages, ['en'])
  assert.equal(ask('字幕翻译成英文是什么意思？'), undefined)
})

test('questions about drama do not delegate to the Harness', () => {
  assert.equal(shouldDelegateDramaToHarness({ message: '什么是短剧？' }), false)
  assert.equal(shouldDelegateDramaToHarness({ message: '帮我做一个短剧' }), true)
})
