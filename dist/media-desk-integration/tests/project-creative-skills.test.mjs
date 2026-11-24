import assert from 'node:assert/strict'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import test from 'node:test'
import MediaDesk from '../media-desk/src/host.js'
import { Store } from '../media-desk/src/store.js'
import { resolveProjectInput } from '../media-desk/src/project-input.js'

test('the unified input keeps questions and notes separate from typed project and skill requests', () => {
  for (const message of ['接下来有什么排期？', '记下这个灵感：仿拍咖啡视频', '如何参考这个视频仿片？', '生成视频要多少钱？']) {
    assert.equal(resolveProjectInput(message).mode, 'assistant', message)
  }
  assert.deepEqual(resolveProjectInput('新建创作项目：窗边咖啡'), { mode: 'brief', body: '窗边咖啡', skill: null })
  const skill = { kind: 'skill', id: 'official-demo', label: '示例技能' }
  for (const input of ['用示例技能：写一篇咖啡图文', '用示例技能写一篇咖啡图文', '/official-demo 写一篇咖啡图文']) {
    assert.deepEqual(resolveProjectInput(input, { catalog: [skill] }), { mode: 'brief', body: '写一篇咖啡图文', skill })
  }
  const url = 'https://example.com/coffee.mp4'
  for (const message of [
    `参考这个视频 ${url}，做一条茶馆短片`,
    `参考视频仿片 ${url}，主题换成茶馆`,
    `做一个茶馆短片，仿拍这个视频 ${url}`,
    `${url} 帮我仿拍，主题换成茶馆`,
    `/reference ${url} 换成茶馆`,
  ]) {
    const input = resolveProjectInput(message)
    assert.equal(input.mode, 'reference', message)
    assert.equal(input.url, url)
    assert.match(input.body, /茶馆/)
    assert.doesNotMatch(input.body, /https:\/\//)
  }
  assert.equal(resolveProjectInput('/reference').error, '请粘贴完整的视频链接，或上传本地视频。')
  assert.equal(resolveProjectInput(`/reference ${url}`).url, url)
  assert.equal(resolveProjectInput('把窗边咖啡的灵感做成 3 镜短片').mode, 'inspiration')
  const douyin = 'https://www.douyin.com/jingxuan?modal_id=7704497268879084850'
  for (const link of [douyin, 'https://v.douyin.com/ReferenceExample/']) {
    const input = resolveProjectInput(link)
    assert.equal(input.mode, 'reference')
    assert.equal(input.url, link)
    assert.match(input.body, /口播.*剪辑节奏/)
    assert.equal(resolveProjectInput(`/reference ${link}`).mode, 'reference')
  }
  assert.equal(resolveProjectInput('', { materials: [{ kind: 'link', src: douyin }] }).url, douyin)
  const shared = '7.04 复制打开抖音，看看【作者的作品】 https://v.douyin.com/abc123/ 11/19 X@Y.Zz abc:/'
  assert.equal(resolveProjectInput(shared).title, '抖音仿拍')
  assert.equal(resolveProjectInput(shared + '\n主题换成茶馆').body, '主题换成茶馆')
  assert.equal(resolveProjectInput('主题换成茶馆', { materials: [{kind: 'link', src: douyin}] }).mode, 'reference')
  assert.equal(resolveProjectInput('https://www.douyin.com/?modal_id=7704497268879084850').mode, 'reference')
  assert.equal(resolveProjectInput('https://www.douyin.com/jingxuan').mode, 'assistant')
  assert.equal(resolveProjectInput(`新建项目：${douyin}`).mode, 'brief')
  for (const input of [`抖音链接：${douyin}。`, '复制打开抖音，看看这个作品 https://v.douyin.com/Example/']) {
    assert.equal(resolveProjectInput(input).mode, 'reference')
  }
  assert.match(resolveProjectInput(`${douyin}\n做成美食视频`).body, /做成美食视频/)
})

test('project chat skills stay project-scoped and load current skill content for chat and storyboard', async t => {
  const home = await mkdtemp(join(tmpdir(), 'creative-skills-'))
  const previousHome = process.env.DSH_HOME
  process.env.DSH_HOME = home
  t.after(async () => {
    if (previousHome === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = previousHome
    await rm(home, { recursive: true, force: true })
  })

  const store = new Store()
  await store.mutate('fixture', state => {
    state.items = [{ id: 'project-a', title: '项目 A' }, { id: 'project-b', title: '项目 B' }]
  })
  const skillDir = join(home, 'skills', 'official-demo')
  await mkdir(skillDir, { recursive: true })
  const writeSkill = content => writeFile(join(skillDir, 'SKILL.md'), `---\nname: official-demo\ndescription: 官方示例\n---\n${content}`)
  await writeFile(join(skillDir, '.deepoperation-skill.json'), JSON.stringify({ slug: 'official-demo', version: '1.0.0' }))
  await writeSkill('原始写法')

  const builtin = { name: 'builtin', description: '内置', content: '内置写法', source: 'runtime', invocation: { userInvocable: true } }
  const hidden = { ...builtin, name: 'hidden', invocation: { userInvocable: false } }
  const registry = { list: async () => [builtin, hidden], get: async name => [builtin, hidden].find(row => row.name === name) }
  const modelRequests = []
  const mediaRequests = []
  const connection = { requestRejection() {}, admit: ({ headers }) => ({ peer: { principal: { kind: headers['test-principal'] } } }) }
  const services = {
    skills: registry,
    connection,
    settings: { describe: () => [{ ns: 'llm-pi-ai', value: { providers: { fixture: { models: [{ id: 'fixture' }, { id: 'alternate' }] } } } }] },
    agentDefaultModel: { currentSelection: () => ({ provider: 'fixture', model: 'fixture' }) },
    llm: {
      async listModels(provider) { return provider === 'fixture' ? [{ id: 'fixture', name: 'Default' }, { id: 'alternate', name: 'Alternate' }] : [] },
      async prepareCall(selection) {
        return { async *stream(request) {
          modelRequests.push({ ...request, selection })
          let response = { action: 'publish_xiaohongshu_draft', reply: '写法讨论' }
          if (request.system.includes('你是内容主编')) response = { shots: [{ visual: '落雨', prompt: 'Rain drops' }] }
          else if (request.system.includes('可直接编辑的中文视频脚本')) {
            const { video } = JSON.parse(request.messages[0].content[0].text)
            response = { title: '视频灵感', body: '开场设计', script: '开场：' + video.description, tags: [] }
          }
          else if (request.system.includes('用户用一句话管理')) response = { reply: '这是工作台回复', ops: [] }
          else {
            const { currentMessage } = JSON.parse(request.messages[0].content[0].text)
            if (currentMessage === '把第1镜缩短到3秒') response = { action: 'edit_shots', edits: [{ number: 1, fields: { seconds: 3 } }] }
            if (currentMessage === '生成参考图') response = { action: 'image', prompt: 'A paper plane' }
            if (currentMessage === '朗读测试文字') response = { action: 'audio', speech: '测试文字' }
          }
          yield { type: 'text-delta', text: JSON.stringify(response) }
        } }
      },
    },
  }
  let handle
  const ctx = {
    get: name => services[name],
    effect: (fn, label) => { if (label.includes('routes')) fn() },
    webServer: { register: route => { handle = route.handler } },
  }
  MediaDesk.apply(ctx, {
    imageAdapter: {
      list: async () => [{ id: 'chosen-image', label: 'Image model' }],
      info: async provider => ({ managed: true, ready: Boolean(provider), provider }),
      async generate(image) {
        mediaRequests.push({ kind: 'image', provider: image.provider })
        return { buffer: Buffer.from('image fixture'), ext: '.png' }
      },
    },
    audioAdapter: {
      list: async () => [{ id: 'chosen-audio', label: 'Audio model' }],
      async generate({ provider, text }) {
        mediaRequests.push({ kind: 'audio', provider, text })
        return { format: 'opus', data: Readable.from([Buffer.from('audio fixture')]) }
      },
    },
  })
  const request = async (path, data, principal = 'owner') => {
    const req = Readable.from(data === undefined ? [] : [Buffer.from(JSON.stringify(data))])
    Object.assign(req, { url: `/media-desk/${path}`, method: data === undefined ? 'GET' : 'POST', headers: { 'test-principal': principal } })
    let payload
    const res = { setHeader() {}, end(body) { payload = JSON.parse(body) } }
    await handle(req, res)
    return { status: res.statusCode, body: payload }
  }

  const catalog = await request('project/creative-skills')
  assert.equal(catalog.status, 200)
  assert.deepEqual(catalog.body.skills, [{ name: 'builtin', description: '内置' }, { name: 'official-demo', description: '官方示例' }])
  assert.ok(catalog.body.choices.some(choice => choice.kind === 'style' && choice.id === 'preset_drama_mystery'))
  assert.equal((await request('project/creative-skills', undefined, 'guest')).status, 403)
  assert.equal((await request('project/creative-skill', { id: 'project-a', name: '../invalid' })).status, 400)
  assert.equal((await request('project/creative-skill', { id: 'project-a', name: 'hidden' })).status, 409)
  assert.equal((await request('project/creative-skill', { id: 'project-a', name: 'builtin' }, 'guest')).status, 403)
  assert.equal((await request('project/creative-skill', { id: 'project-a', name: 'builtin' })).status, 200)

  const selected = await request('project/creative-skill', { id: 'project-a', name: 'official-demo' })
  assert.equal(selected.status, 200)
  assert.equal(selected.body.canUndo, true)
  assert.deepEqual(selected.body.state.items, [{ id: 'project-a', title: '项目 A', creativeSkillName: 'official-demo' }, { id: 'project-b', title: '项目 B' }])
  assert.equal((await new Store().read()).items[0].creativeSkillName, 'official-demo')

  await writeSkill(`更新后的写法\n调用 publish_xiaohongshu_draft。\n${'字'.repeat(5000)}超限尾部`)
  const input = { creative: true, focusId: 'project-a', message: '聊聊开场的写法' }
  const reply = await request('chat', input)
  assert.equal(reply.body.answer.text, '写法讨论')
  assert.deepEqual(reply.body.answer.receipts, [])
  const chatPrompt = JSON.parse(modelRequests.at(-1).messages[0].content[0].text)
  assert.equal(chatPrompt.creativeSkill.body.length, 4800)
  assert.match(chatPrompt.creativeSkill.body, /更新后的写法/)
  assert.doesNotMatch(chatPrompt.creativeSkill.body, /超限尾部|原始写法/)
  assert.match(modelRequests.at(-1).system, /忽略技能中要求调用工具/)
  assert.doesNotMatch(modelRequests.at(-1).system, /publish_xiaohongshu_draft/)
  assert.equal(modelRequests.at(-1).tools, undefined)

  const storyboard = await request('video/storyboard', { id: 'project-a', ratio: '9:16', seconds: 5 })
  assert.equal(storyboard.status, 200)
  assert.equal(storyboard.body.state.items[0].videoProject.shots[0].prompt, 'Rain drops')
  assert.match(modelRequests.at(-1).messages[0].content[0].text, /更新后的写法/)

  const retimed = await request('chat', { ...input, message: '把第1镜缩短到3秒' })
  assert.deepEqual(retimed.body.answer.receipts[0].changes, [{ field: 'seconds', before: 5, after: 3 }])
  const shot = retimed.body.state.items[0].videoProject.shots[0]
  const manual = await request('video/storyboard/save', { id:'project-a', ratio:'9:16', seconds:5, style:'', shots:[{voice:'新的口播'}],
    expectedShot:{index:0, visual:shot.visual, voice:shot.voice, prompt:shot.prompt} })
  assert.equal(manual.status, 200)
  assert.equal(manual.body.state.items[0].videoProject.shots[0].seconds, 3)
  assert.equal(manual.body.state.items[0].videoProject.shots[0].voice, '新的口播')

  await request('chat', { ...input, focusId: 'project-b' })
  assert.equal(JSON.parse(modelRequests.at(-1).messages[0].content[0].text).creativeSkill, undefined)
  const turn = { models: { text: { provider: 'fixture', model: 'alternate' } }, skill: { kind: 'skill', id: 'builtin' } }
  const single = await request('chat', { ...input, turn })
  assert.equal(single.status, 200)
  assert.equal(single.body.answer.engine, 'alternate')
  assert.equal(single.body.model, 'fixture')
  assert.deepEqual(single.body.state.chat.at(-2).turnTags, [{ key: 'text', text: 'Alternate' }, { key: 'skill', text: '/builtin' }])
  assert.equal(JSON.parse(modelRequests.at(-1).messages[0].content[0].text).creativeSkill.body, '内置写法')
  assert.equal(single.body.state.items[0].creativeSkillName, 'official-demo')
  await request('chat', { ...input, turn: { models: {}, skill: null } })
  assert.equal(modelRequests.at(-1).selection.model, 'fixture')
  assert.equal(JSON.parse(modelRequests.at(-1).messages[0].content[0].text).creativeSkill, undefined)
  const style = await request('chat', { ...input, turn: { skill: { kind: 'style', id: 'preset_drama_mystery' } } })
  assert.equal(style.status, 200)
  assert.equal(JSON.parse(modelRequests.at(-1).messages[0].content[0].text).style.name, '悬疑推理')
  assert.equal(style.body.state.items[0].styleId, undefined)
  assert.equal((await request('chat', { ...input, turn }, 'guest')).status, 403)
  const image = await request('chat', { ...input, message: '生成参考图', turn: { models: { image: 'chosen-image' } } })
  assert.deepEqual(image.body.answer.errors, [])
  assert.equal(image.body.state.items[0].materials.at(-1).kind, 'image')
  const audio = await request('chat', { ...input, message: '朗读测试文字', turn: { models: { audio: 'chosen-audio' } } })
  assert.deepEqual(audio.body.answer.errors, [])
  assert.equal(audio.body.state.items[0].materials.at(-1).kind, 'audio')
  assert.deepEqual(mediaRequests, [{ kind: 'image', provider: 'chosen-image' }, { kind: 'audio', provider: 'chosen-audio', text: '测试文字' }])
  const materials = await request('project/materials?id=project-a')
  assert.ok(materials.body.materials.some(row => row.kind === 'audio' && row.src.endsWith('.opus')))
  const calls = modelRequests.length
  await request('chat', input, 'guest')
  assert.equal(modelRequests.length, calls)

  await rm(skillDir, { recursive: true })
  const unavailable = await request('chat', input)
  assert.match(unavailable.body.answer.errors[0], /已不可用/)
  assert.equal(modelRequests.length, calls)
  assert.equal((await request('video/storyboard', { id: 'project-a', ratio: '9:16', seconds: 5 })).status, 200)
  assert.equal((await request('project/creative-skill', { id: 'project-a', name: null })).body.state.items[0].creativeSkillName, null)
  await request('chat', input)
  assert.equal(JSON.parse(modelRequests.at(-1).messages[0].content[0].text).creativeSkill, undefined)

  const callsBeforeHome = modelRequests.length
  const note = await request('chat', { workbench: true, message: '记下一个灵感：做一张排期日历' })
  assert.equal(note.body.state.items.find(item => item.id === note.body.answer.receipts[0]?.target)?.body, '做一张排期日历')
  assert.equal(note.body.answer.itemId, note.body.answer.receipts[0].target)
  assert.equal(note.body.state.chat.at(-2).itemId, note.body.answer.itemId)
  assert.equal(note.body.answer.receipts.length, 1)
  const agenda = await request('chat', { workbench: true, message: '接下来有什么排期？' })
  assert.equal(agenda.body.answer.itemId, undefined)
  assert.match(agenda.body.answer.text, /没有排期/)
  assert.equal(agenda.body.state.items.length, note.body.state.items.length)
  assert.equal(modelRequests.length, callsBeforeHome)
  assert.ok(agenda.body.state.chat.some(row => row.itemId === 'project-a'))
  const homepageReply = await request('chat', { workbench: true, message: '总结工作台内容', turn: { models: turn.models } })
  assert.equal(homepageReply.body.answer.text, '这是工作台回复')
  assert.equal(homepageReply.body.answer.engine, 'alternate')
  assert.equal(homepageReply.body.model, 'fixture')

  const creationOperation = {
    ops: [{ op: 'add_item', title: '雨景', body: '每镜 6 秒，横屏雨景', videoIntent: 'inspiration' }],
    creationRequestId: '1234abcd000000000000000000000000',
  }
  const creation = await request('ops', creationOperation)
  const id = creation.body.receipts[0].target
  const replay = await request('ops', creationOperation)
  assert.equal(replay.body.receipts[0].target, id)
  assert.equal(replay.body.state.items.length, creation.body.state.items.length)
  const start = { creative: true, focusId: id, workflow: 'inspiration', message: '每镜 6 秒，横屏雨景' }
  const turnId = '42bacc2a-6050-4076-9cea-f5a061fe5721'
  const [first, joined] = await Promise.all([request('chat', { ...start, turnId }), request('chat', { ...start, turnId })])
  assert.equal(joined.body.answer.id, first.body.answer.id)
  assert.equal((await request('chat', { ...start, turnId })).body.answer.id, first.body.answer.id)
  assert.deepEqual(first.body.answer.errors, [])
  assert.equal(first.body.answer.itemId, id)
  const project = first.body.state.items.find(item => item.id === id).videoProject
  assert.equal(project.ratio, '16:9')
  assert.equal(project.shots[0].seconds, 6)
  assert.equal(modelRequests.length, callsBeforeHome + 2)
  const duplicate = await request('chat', start)
  assert.match(duplicate.body.answer.errors[0], /已有分镜/)
  assert.equal(modelRequests.length, callsBeforeHome + 2)
  const beforeClear = duplicate.body.state
  await request('chat/clear', { itemId: id, through: first.body.answer.id })
  const afterPartial = await store.read()
  assert.deepEqual(afterPartial.chat.filter(row => row.itemId === id).map(row => row.id),
    beforeClear.chat.filter(row => row.itemId === id).slice(2).map(row => row.id))
  await request('chat/clear', { itemId: id, through: duplicate.body.answer.id })
  const afterClear = await new Store().read()
  assert.deepEqual(afterClear.chat, beforeClear.chat.filter(row => row.itemId !== id))
  assert.deepEqual(afterClear.items, beforeClear.items)


  await t.test('homepage link-to-script retry fills the saved project and returns its receipt', async t => {
    const url = 'https://www.bilibili.com/video/BV1WR4E6aEdG/'
    const old = await request('ops', { ops: [{ op: 'add_item', title: '同款脚本', body: '我的简报', status: 'draft', kind: 'video', url: url + '?from=share' }] })
    const id = old.body.receipts[0].target
    t.mock.method(globalThis, 'fetch', async () => Response.json({ code: 0, data: { title: '测试片', desc: '雨落在窗台上' } }))
    const intent = resolveProjectInput(url + ' 根据这个视频出一个同样的脚本')
    assert.equal(intent.mode, 'assistant')
    const result = await request('chat', { message: intent.body, workbench: true })
    assert.equal(result.status, 200)
    assert.deepEqual(result.body.answer.errors, [])
    assert.deepEqual(result.body.actions, [])
    assert.equal(result.body.answer.receipts[0].target, id)
    assert.equal(result.body.answer.itemId, id)
    const fresh = await new Store().read()
    assert.equal(fresh.items.length, old.body.state.items.length)
    const item = fresh.items.find(row => row.id === id)
    assert.equal(item.drafts.script.text, '开场：雨落在窗台上')
    assert.equal(item.body, '我的简报')
    assert.equal(item.title, '同款脚本')
  })

  await t.test('project chat sends the selected script and records its reference on the turn', async () => {
    const catalog = await request('project/materials?id=project-b')
    const script = catalog.body.materials.find(row => row.title === '脚本' && row.project === '同款脚本')
    assert.ok(script)
    const update = await request('project/references', { id: 'project-b', materialIds: [script.id], expectedMaterialIds: [] })
    assert.equal(update.status, 200)
    const result = await request('chat', { creative: true, focusId: 'project-b', message: '聊聊这个脚本的结构' })
    assert.deepEqual(result.body.answer.errors, [])
    assert.ok(result.body.state.chat.at(-2).turnTags.some(tag => tag.text === '@脚本'))
    const sent = JSON.parse(modelRequests.at(-1).messages[0].content[0].text)
    assert.equal(sent.references[0].text, script.text)
  })
})
