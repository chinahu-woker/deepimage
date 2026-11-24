import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { creativeChatTurn } from '../media-desk/src/creative-chat.js'
import { runCanvasAgent } from '../media-desk/src/canvas-agent.js'
import { projectBoard } from '../media-desk/src/project-board.js'
import { Store } from '../media-desk/src/store.js'
import { storyboardEditor } from '../media-desk/src/storyboard-editor.js'
import { getShotVideoVersions } from '../media-desk/src/video-versions.js'

async function setup(t) {
  const root = await mkdtemp(join(tmpdir(), 'storyboard-editor-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const store = new Store(root)
  const graph = { canvasId: 'main', directory: 'p', shots: {0:'video-1',1:'video-2'} }
  const id = 'test-storyboard'
  await store.mutate('fixture', state => {
    state.items.push({ id, title: '雨夜', kind: 'note', status: 'idea', videoProject: {
      ratio: '16:9', seconds: 5, toonflow: graph,
      shots: [{ shot: '远景', seconds: 5, visual: '雨夜车站', voice: '末班车到了', prompt: 'rain',
        video: { status: 'ready', src: '/video.mp4' }, referenceRange: { from: 0, to: 4 } },
      { shot: '中景', seconds: 5, visual: '乘客上车', voice: '请上车', prompt: 'boarding' }] } })
  })
  const item = async () => (await new Store(root).read()).items.find(row => row.id === id)
  const calls = []
  const bridge = {
    canvasTarget: (_id, canvasId) => ({ canvasId }),
    call: async (tool, args) => {
      calls.push({ tool, args })
      if (tool === 'findCanvasNodes') return { details: { nodes: [{ id: 'desk-' + id + '-shot-doc-0' }] } }
      throw new Error('Unexpected canvas call ' + tool)
    },
  }
  const chat = (message, steps, canvasId = 'main') => creativeChatTurn({}, store, {}, {focusId: id, message, canvasId}, {
    canvasAgent: input => runCanvasAgent({}, bridge, {...input, listSkills: async () => []}, async (_, input) => {
      const step = steps.shift()
      assert.ok(step, 'unexpected inference')
      return { model: 'test', text: JSON.stringify(typeof step === 'function' ? step(JSON.parse(input.user)) : step) }
    }),
  })
  return { store, id, item, graph, calls, bridge, chat }
}
const tools = (tool, args) => ({ mode: 'tools', calls: [{tool, args}] })
const done = { mode: 'done', reply: '已检查。' }
const read = tools('readStoryboard', { numbers: [1, 2] })
const patch = edits => input => tools('patchStoryboard', { revision: input.results.at(-1).result.revision, edits })

test('multi-shot edit survives reload, returns field-level receipts and projects to the existing canvas cards', async t => {
  const { chat, item, graph, calls } = await setup(t)
  const { answer } = await chat('把第 1 镜改成特写，同时改视频提示词。第 2 镜缩短到 3 秒。', [
    tools('readStoryboard', {view:'outline'}), input => {
      assert.equal(input.results[0].result.shots[1].voice, '请上车')
      assert.deepEqual(input.selectedShots, [1])
      return read
    }, patch([{ number: 1, fields: { shot:'特写', prompt:'rain detail' } }, { number: 2, fields:{seconds:3} }]), done])
  assert.deepEqual(answer.errors, [])
  assert.deepEqual(answer.receipts.map(r => [r.target, r.changes.map(c => [c.field, c.before, c.after])]), [
    ['shot:0', [['shot', '远景', '特写'], ['prompt', 'rain', 'rain detail']]], ['shot:1', [['seconds', 5, 3]]]])
  const saved = await item()
  const [first, second] = saved.videoProject.shots
  assert.equal(first.voice, '末班车到了')
  assert.deepEqual(first.referenceRange, {from:0,to:4})
  assert.equal(getShotVideoVersions(first)[0].visualPrompt, 'rain')
  assert.equal(second.seconds, 3)
  const board = projectBoard(saved, graph)
  assert.equal(board.cards.find(c => c.id === board.targets['shot-video:1']).seconds, 3)
  assert.match(board.cards.find(c => c.id === board.targets['shot:0']).body, /特写/)
  assert.deepEqual(calls.map(c => c.tool), ['findCanvasNodes'])
})

test('neighbor reads, review-only requests and auxiliary canvases cannot expand the edit scope', async t => {
  const { chat, item } = await setup(t)
  for (const [message, canvas] of [['润色我选中这镜的口播', 'main'], ['请检查选中的分镜节奏，给我修改建议', 'main'], ['只润色第一镜的口播', 'main'], ['只改第1镜，其余镜头保持原样', 'main'], ['查看分镜，给我调整节奏的建议', 'main'], ['改第2镜的口播', 'alternate']]) {
    const { answer } = await chat(message, [read, patch([{number:2, fields:{voice:'错误'}}])], canvas)
    assert.equal(answer.errors.length, 1)
    assert.deepEqual(answer.receipts, [])
    assert.equal((await item()).videoProject.shots[1].voice, '请上车')
  }
})

test('concurrent changes and busy shots reject the complete batch', async t => {
  const {store, id, item} = await setup(t)
  const editor = storyboardEditor(store, id)
  const { revision } = await editor.read({start:1,count:2})
  const edits = [{ number:1, fields:{voice:'修改一'} }, { number:2, fields:{voice:'修改二'} }]
  const other = new Store(store.root)
  await other.mutate('手动改稿', state => { state.items.find(row => row.id === id).videoProject.shots[1].voice = '手动修改' })
  await assert.rejects(editor.patch({revision, edits}), /分镜已被修改/)
  const current = await editor.read({ numbers:[1] })
  await assert.rejects(editor.patch({revision:current.revision, edits}), /先读取/)
  await editor.read({ numbers:[2] })
  await other.mutate('生成', state => { state.items.find(row => row.id === id).videoProject.shots[1].videoTask = {status:'processing'} })
  await assert.rejects(editor.patch({revision:current.revision, edits}), /第 2 镜正在生成/)
  assert.deepEqual((await item()).videoProject.shots.map(s => s.voice), ['末班车到了','手动修改'])
})

test('edit and render in one turn waits for the new projected image prompt before submitting once', async t => {
  const {chat, bridge, id} = await setup(t)
  const nodeId = 'desk-' + id + '-shot-image-0'
  const original = bridge.call
  let polls = 0, submits = 0
  bridge.call = async (tool, args) => {
    if (tool === 'getNodeTools') return { details:{nodeTools:[{nodeId, name:args.names[0]}]} }
    if (tool === 'getCanvasNodes') {
      const prompt = ++polls === 1 ? '雨夜车站' : '清晨车站'
      return { details:{nodes:[{id:nodeId, data:{deskPrompt:prompt, prompt}}]} }
    }
    if (tool === 'nodeTools' && args.name === 'node:generateImage') {
      assert.equal(polls,2)
      submits++
      return { details:{status:'generating'} }
    }
    return original(tool,args)
  }
  const {answer} = await chat('把第 1 镜改为清晨，然后生成第一镜的分镜图。', [read,
    patch([{number:1, fields:{visual:'清晨车站'}}]), tools('nodeTools',{nodeId,name:'node:generateImage',args:{}}), done])
  assert.deepEqual(answer.errors, [])
  assert.equal(submits,1)
})

test('a continuity review can see the sequence before its first reply without saving an edit', async t => {
  const {chat, item} = await setup(t)
  const before = await item()
  const {answer} = await chat('只检查分镜衔接，按镜号给出建议', [context => {
    assert.deepEqual(context.storyboardOutline.shots.map(s => [s.number,s.visual,s.seconds]), [[1,'雨夜车站',5],[2,'乘客上车',5]])
    return {mode:'done',reply:'第 2 镜可补一个车门开启的动作，承接第 1 镜的末班车进站。'}
  }])
  assert.deepEqual(answer.errors, [])
  assert.deepEqual(answer.receipts, [])
  assert.deepEqual((await item()).videoProject, before.videoProject)
})
