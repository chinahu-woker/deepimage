import test from 'node:test'
import assert from 'node:assert/strict'
import { appendShotDirection, H3_SECTIONS } from '../src/h3-video-prompt.js'
import { generateVideoWithFallback, videoRequestBuilder } from '../src/video-generation.js'
import { CINEMATIC_DIRECTION_GUIDE } from '../media-desk/src/cinematic-direction.js'

const h3 = { id: 'one', model: 'minimax-h3-full-1080p', protocol: 'newapi-video', endpoint: 'https://example.test/videos' }
const other = { ...h3, id: 'two', model: 'wan3.0-video' }
const example = [
  '<Subject 1> 是手持车票的旅客。', '[text to video] 旅客在站台等候。', '<Subject 1>: fully_preserved — 外套和车票保持一致。',
  '[Shot 1] 镜头跟着旅客的手抬到胸前。<Subject 1> (S1) says, <d>[Chinese] 我等你。</d> 镜头停在车票上。',
  '站台远处的脚步声。', 'N/A',
].map((value, i) => H3_SECTIONS[i] + ':\n' + value).join('\n\n')
const args = { prompt: '旅客举起车票，说“我等你。”', duration: 8, ratio: '9:16' }

test('H3 用本镜和素材文档编写一次，实际请求按所用型号选择格式', async () => {
  let writes = 0
  const draft = args.prompt + '\n\n参考 1：\n黄昏的车站'
  const build = videoRequestBuilder({ ...args, shotContext: { prompt: draft, style: '写实' } }, undefined, async request => {
    writes++
    assert.ok(request.system.includes(CINEMATIC_DIRECTION_GUIDE))
    const input = JSON.parse(request.user)
    assert.equal(input.prompt, args.prompt)
    assert.match(input.documents, /黄昏/)
    assert.deepEqual(input.media, [])
    assert.equal(input.duration, 8)
    assert.equal(input.style, '写实')
    return { text: example }
  })
  assert.equal((await build(other)).body.prompt, args.prompt)
  assert.equal(writes, 0)
  const prepared = await build(h3)
  assert.deepEqual(prepared.body, { model: h3.model, prompt: example, seconds: '8', size: '9:16' })
  assert.equal(prepared.submittedPrompt, example)
  assert.equal((await build({ ...h3, id: 'backup' })).body.prompt, example)
  assert.equal((await build(other)).body.prompt, args.prompt)
  assert.equal(writes, 1)
})

test('试拍只为 H3 套用渲染格式，保持已确认的创作提示，无需再次调用文字模型', async () => {
  const prompt = '镜头平移拍下白瓷杯，再停在杯柄。'
  const rendered = await videoRequestBuilder({...args,prompt,frozenPrompt:true,shotContext:{prompt,style:'不应加入新风格'}},undefined,assert.fail)(h3)
  assert.match(rendered.submittedPrompt,/detailed_description:\n\[Shot 1\] 镜头平移拍下白瓷杯，再停在杯柄。/)
  assert.doesNotMatch(rendered.submittedPrompt,/不应加入新风格/)
  assert.equal(rendered.body.prompt,rendered.submittedPrompt)
})

test('已填写的六段不重复编写，独立节点和长分镜保留全文', async () => {
  const complete = example.replace('手持车票', '灰色外套'.repeat(360) + '手持车票')
  assert.ok(complete.length > 1200)
  const build = videoRequestBuilder({ ...args, prompt: complete }, undefined, assert.fail)
  assert.equal((await build(h3)).body.prompt, complete)
  const revised = appendShotDirection(example,'让车票保持在焦点内。')
  const prepared = await videoRequestBuilder({ ...args,prompt:revised },undefined,assert.fail)(h3)
  assert.match(prepared.body.prompt,/车票上。\n本次修正：让车票保持在焦点内。\n\noverall_soundscape:/)
  assert.match(prepared.body.prompt,/non_diegetic_music:\nN\/A$/)
})

test('无文字模型时纯文字仍能提交；无效模板、虚构槽位与超出接口能力的素材不触发生成', async () => {
  const build = videoRequestBuilder(args, undefined, () => null)
  const { body } = await build(h3)
  assert.ok(H3_SECTIONS.every(name => body.prompt.includes(name + ':\n')))
  assert.ok(body.prompt.includes(args.prompt))
  const invalid = videoRequestBuilder(args, undefined, () => ({ text: 'only a description' }))
  let attempts = 0
  await assert.rejects(generateVideoWithFallback({
    providers: new Map([[h3.id, h3], [other.id, other]]), args: { ...args, provider: h3.id }, timeoutMs: 30000,
    submit: async provider => { attempts++; await invalid(provider); assert.fail('unexpected video submission') },
    monitor: assert.fail,
  }), /未写出完整/)
  assert.equal(attempts, 1)
  const lateCut = example.replace('镜头停在车票上。', '[Shot 2] At 00:09.000 镜头停在车票上。')
  await assert.rejects(videoRequestBuilder(args, undefined, () => ({ text: lateCut }))(h3), /切点/)
  const missing = videoRequestBuilder({ ...args, prompt: example.replace('车票', '<Picture 1>') }, undefined, assert.fail)
  await assert.rejects(missing(h3), /未随请求发送/)
  const invalidMedia = videoRequestBuilder({ ...args, referenceMedia: [{ kind: 'image', url: 'https://example.test/a.jpg' }] }, undefined, assert.fail)
  await assert.rejects(invalidMedia(h3), /无法接收参考媒体/)
})

test('模型使用 Markdown 标题或缺段时，项目分镜仍生成有效的六段提示词', async () => {
  const build = text => videoRequestBuilder({ ...args, shotContext:{prompt:args.prompt, visual:'日落时的站台'} }, undefined, () => ({text}))(h3)
  const formatted = await build(example.replace(/^([a-z_]+):$/gm,'## **$1**：'))
  assert.equal(formatted.body.prompt, example)
  const fallback = await build('慢慢向前推进。')
  assert.ok(fallback.body.prompt.includes('[Shot 1] ' + args.prompt))
  assert.ok(fallback.body.prompt.includes('日落时的站台'))
})
