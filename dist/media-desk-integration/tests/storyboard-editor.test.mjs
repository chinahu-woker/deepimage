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
import { createVideoStoryboard } from '../media-desk/src/video-storyboard.js'
import { requestsProjectVideo } from '../media-desk/src/project-input.js'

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

test('a project conversation reads and edits its produced storyboard before video nodes exist', async t => {
  const { store, id, graph, bridge } = await setup(t)
  await store.mutate('', state => {
    const item = state.items.find(row => row.id === id)
    item.production = { status: 'done', article: '当前稿件全文。', shots: [{ visual: '雨夜车站', voice: '原口播', prompt: 'rain', seconds: 4, status: 'done', src: 'media-desk/files/frame.png' }] }
    item.videoProject.shots = []
    item.videoProject.toonflow.shots = {}
  })
  const editor = storyboardEditor(store, id)
  const read = await editor.read({ view: 'outline' })
  assert.equal(read.total, 1)
  assert.equal(read.source, 'production')
  const details = await editor.read({ numbers: [1] })
  await editor.patch({ revision: details.revision, edits: [{ number: 1, fields: { voice: '改好的口播' } }] })
  const saved = (await new Store(store.root).read()).items.find(row => row.id === id)
  assert.equal(saved.production.shots[0].voice, '改好的口播')
  assert.equal(saved.videoProject.shots.length, 0)
  await runCanvasAgent({}, bridge, { item: saved, canvasId: graph.canvasId, message: '检查当前分镜的衔接', receipts: [], storyboard: storyboardEditor(store, id) }, async (_, { user }) => {
    const context = JSON.parse(user)
    assert.equal(context.script, '当前稿件全文。')
    assert.equal(context.shotCount, 1)
    assert.equal(context.storyboardSource, 'production')
    assert.equal(context.storyboardOutline.shots[0].voice, '改好的口播')
    return { text: JSON.stringify(done), model: 'test' }
  })
})

test('continuing video from a saved draft prepares its existing shots before the agent reads them', async t => {
  const { store, id } = await setup(t)
  await store.mutate('', state => {
    const item = state.items.find(row => row.id === id)
    item.production = { status: 'done', article: '当前完整稿件', shots: [{ visual: '原画面', voice: '原台词', prompt: 'existing scene', seconds: 7, src: 'media-desk/files/frame.png' }] }
    item.videoProject.shots = []
    item.videoProject.toonflow.shots = {}
  })
  let planned = 0
  const deps = {
    async planStoryboard(options) {
      planned++
      assert.equal(options.source, 'production')
      assert.equal(options.syncCanvas, true)
      const state = await store.read()
      const item = state.items.find(row => row.id === id)
      const plan = await createVideoStoryboard({ state, item, settings: { imageCount: 0, shotCountMode: 'auto' }, options,
        callText: () => assert.fail('existing storyboard does not require a new plan') })
      return store.mutate('', state => {
        const item = state.items.find(row => row.id === id)
        item.videoProject = { ...item.videoProject, ...plan }
      })
    },
    async canvasAgent({ item, storyboard }) {
      assert.equal(item.videoProject.shots.length, 1)
      assert.equal(item.videoProject.shots[0].seconds, 7)
      assert.equal(item.videoProject.shots[0].src, 'media-desk/files/frame.png')
      assert.equal((await storyboard.read({ view: 'outline' })).total, 1)
      return { mode: 'done', reply: '已沿用原稿和画稿。' }
    },
  }
  const request = { focusId: id, message: '根据分镜设计生成一段视频，时长你来定，我发抖音的', canvasId: 'main' }
  const result = await creativeChatTurn({}, store, {}, request, deps)
  assert.deepEqual(result.answer.errors, [])
  assert.equal(planned, 1)
  assert.equal((await store.read()).items.find(row => row.id === id).production.article, '当前完整稿件')
  await creativeChatTurn({}, store, {}, request, deps)
  assert.equal(planned, 1, 'an existing executable storyboard is not rebuilt on the next request')
})

test('draft-to-video preparation excludes questions, scripts and explicit prohibitions', () => {
  for (const message of ['根据现有稿件生成视频', '把当前稿件做成一条视频', '根据分镜设计生成一段视频，时长你来定', '不要重新生成分镜，沿用现有画稿生成视频']) assert.equal(requestsProjectVideo(message), true, message)
  for (const message of ['如何根据现有稿件生成视频？', '先别生成视频，只检查分镜', '根据稿件生成视频脚本', '我基于当前稿件继续生成视频就不行了？',
    '生成视频需要多久？', '请解释生成视频的流程', '我想了解如何生成视频', '不需要生成视频，只聊聊方案', '无需生成视频', '不可以生成视频', '我不想生成视频',
    '我只是想了解生成视频的流程', '先讨论生成视频的方案，之后再开始', '等我确认后再生成视频']) assert.equal(requestsProjectVideo(message), false, message)
})

test('continuing video does not freeze an old frame while its redraw is running', async t => {
  const { store, id } = await setup(t)
  await store.mutate('', state => {
    const item = state.items.find(row => row.id === id)
    item.production = { status: 'done', article: '当前稿件', shots: [{ visual: '新画面', prompt: 'new', status: 'running', src: 'old.png' }] }
    item.videoProject.shots = []
  })
  await assert.rejects(creativeChatTurn({}, store, {}, { focusId: id, message: '沿用画稿生成视频', canvasId: 'main' }, {
    planStoryboard: () => assert.fail('do not freeze a frame whose replacement is in flight'),
  }), /画稿仍在生成或重画/)
})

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
