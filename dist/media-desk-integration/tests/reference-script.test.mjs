import assert from 'node:assert/strict'
import test from 'node:test'
import { creativeChatTurn } from '../media-desk/src/creative-chat.js'
import { referenceScript, storyboardScript } from '../media-desk/src/reference-script.js'
import { resolveProjectInput } from '../media-desk/src/project-input.js'

const url = 'https://www.bilibili.com/video/BV1MAs46pETr/'
const source = { duration: 8, shots: [{ from: 0, to: 3 }, { from: 3, to: 8 }], visual: '车窗反光', speech: { status: 'transcript', text: '下一站' }, beats: [1, 3], notice: '' }
const idea = { title: '夜班车', body: '借用由慢到快的结构', script: '0–3 秒：车灯亮起。' }
const request = { item: { url }, message: '拆解原片，生成仿拍脚本' }

test('script generation passes visual evidence, measured cuts, beats and speech together; retries truncated JSON', async () => {
  let calls = 0
  const result = await referenceScript({}, {}, request, { study: async () => source, infer: async (_, req) => {
    const { video } = JSON.parse(req.user)
    for (const field of ['shots','visual','speech','beats']) assert.deepEqual(video[field], source[field])
    assert.equal(req.requireComplete, true)
    return { text: ++calls === 1 ? '{"script":' : JSON.stringify(idea), model: 'fixture' }
  } })
  assert.equal(calls, 2)
  assert.equal(result.idea.script, idea.script)
  assert.equal(result.video.basis, 'reference-video')
})

test('a transcript remains usable with explicit provenance; description alone cannot stand in for an actual breakdown', async () => {
  const deps = { study: async () => { throw Error('视频不可读取') }, read: async () => ({ url, basis: 'transcript', transcript: '下一站', notice: '依据转写。' }),
    infer: async () => ({ text: JSON.stringify(idea), model: 'fixture' }) }
  const result = await referenceScript({}, { root: '/tmp' }, request, deps)
  assert.match(result.video.notice, /未分析原片画面和切镜/)
  await assert.rejects(referenceScript({}, { root: '/tmp' }, request, { ...deps, read: async () => ({ basis: 'description', title: '测试', description: '公交车下班' }) }), /不足以拆解/)
})

test('sidebar sends the quoted video to the script workflow, writes an editable draft and protects concurrent edits', async () => {
  const item = { id: 'p', title: '雨夜', status: 'idea', url, creativeReferences: [{ id: 'v', title: '视频二', kind: 'video', src: 'media-desk/files/ref.mp4' }] }
  const state = { items: [item], chat: [], styles: [], rules: [] }
  const store = { read: async () => state, mutate: async (_, fn) => fn(state) }
  let competingEdit = false
  async function draftReference(_, __, { item: input }) {
    assert.equal(input.url, undefined)
    assert.equal(input.materials[0].src, 'media-desk/files/ref.mp4')
    if (competingEdit) item.drafts.script.text = '手动修改'
    return { idea, model: 'fixture', video: { notice: '已分析视频' } }
  }
  const send = () => creativeChatTurn({}, store, {}, { focusId: 'p', message: request.message }, { draftReference })
  const saved = await send()
  assert.equal(item.drafts.script.text, idea.script)
  assert.equal(saved.answer.receipts[0].card, 'script')
  assert.equal(item.videoProject, undefined)
  competingEdit = true
  const conflict = await send()
  assert.match(conflict.answer.errors[0], /脚本已变化/)
  assert.equal(item.drafts.script.text, '手动修改')
})

test('links and uploaded references support script-only requests; grouped boards can yield a script with native time ranges', () => {
  assert.equal(resolveProjectInput(url).mode, 'reference')
  assert.equal(resolveProjectInput(url + ' 只要仿拍脚本，不要生成视频').mode, 'assistant')
  assert.equal(resolveProjectInput(url + ' 生成仿拍脚本和分镜').mode, 'reference')
  assert.equal(resolveProjectInput(url + ' 如何生成脚本和分镜？').mode, 'assistant')
  assert.equal(resolveProjectInput(url + ' 拆解视频生成仿制脚本').mode, 'assistant')
  assert.equal(resolveProjectInput('拆解视频生成仿制脚本', { materials: [{ kind: 'video', src: 'media-desk/files/ref.mp4' }] }).mode, 'brief')
  const text = storyboardScript({ title: '雨夜', shots: [{ seconds: 5, visual: '车门打开', voice: '到了', referenceRange: { from: 8, to: 14 } }] })
  assert.match(text, /第 1 镜 · 5 秒/)
  assert.match(text, /原片参考 8–14 秒/)
  assert.match(text, /车门打开[\s\S]*到了/)
})

test('a request for a short drama like the linked video opens a project before running its reference workflow', async () => {
  const direction = '我要做一个一样的短剧出来，竖屏，每镜 4 秒'
  const link = url + '?spm_id_from=example'
  for (const message of [link + ' ' + direction, direction + ' ' + link]) {
    assert.deepEqual(resolveProjectInput(message), { mode:'reference', body:direction, title:'短剧仿拍', skill:undefined, url:link })
  }
  assert.equal(resolveProjectInput(link + ' 我要做一个一样的短剧的脚本').mode, 'assistant')
  assert.equal(resolveProjectInput(link + ' 怎么做一样的短剧？').mode, 'assistant')
  assert.equal(resolveProjectInput(link + ' 我要做一个一样的短剧，用 ComfyUI').mode, 'assistant')

  const item = { id:'p', title:'短剧仿拍', status:'idea', url:link, videoIntent:'reference' }
  const state = { items:[item], chat:[], styles:[], rules:[] }
  const store = { read:async () => state, mutate:async (_, fn) => fn(state) }
  const result = await creativeChatTurn({ get:() => undefined }, store, {}, { focusId:item.id, workflow:'reference', message:direction }, {
    canvasAgent: () => assert.fail('explicit reference workflow must not enter the open-ended planner'),
    harness: () => assert.fail('reference workflow belongs to the workbench'),
    planStoryboard: async options => {
      assert.equal(options.source, 'reference')
      assert.equal(options.ratio, '9:16')
      assert.equal(options.seconds, 4)
      item.videoProject = { shots:[{ visual:'站台亮灯。' }] }
      item.drafts = { script:{ text:'站台亮灯。' } }
      return state
    },
  })
  assert.equal(item.drafts.script.text, '站台亮灯。')
  assert.match(result.answer.text, /已生成 1 镜分镜/)
  assert.equal(result.answer.harnessSessionId, undefined)
})
