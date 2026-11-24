import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { isVideoMaterialUrl, readVideoMaterial } from '../media-desk/src/video-material.js'
import { douyinVideoUrl } from '../media-desk/src/douyin-video-material.js'
import { saveConversationIdea } from '../media-desk/src/idea-create.js'
import { Store } from '../media-desk/src/store.js'
import { planPrompts } from '../media-desk/src/ai.js'
import { resolveWorkbenchActions } from '../media-desk/src/intents.js'

test('follow-up actions resolve only to live projects and unambiguous creations from this turn', () => {
  const items = [{ id: 'old' }, { id: 'created' }, { id: 'finished', production: { status: 'done' } }]
  const produce = id => ({ type: 'produce', id })
  const open = id => ({ type: 'open', id })
  const result = resolveWorkbenchActions([open('old'), produce('$new'), produce('$new'), produce('finished')], items, ['created'])
  assert.deepEqual(result, { actions: [open('old'), produce('created')], errors: [] })
  for (const [id, created] of [['missing', ['created']], ['$new', []], ['$new', ['old', 'created']], ['$new', ['deleted']]]) {
    const result = resolveWorkbenchActions([produce(id)], items, created)
    assert.deepEqual(result.actions, [])
    assert.equal(result.errors.length, 1)
  }
})

const link = 'https://www.bilibili.com/video/BV1WR4E6aEdG/?p=2&vd_source=tracking'
const json = data => new Response(JSON.stringify(data), { headers: { 'content-type': 'application/json' } })

test('Douyin selected and share links resolve to the same video without rounding its ID', () => {
  const id = '7704497268879084850'
  const page = `https://www.douyin.com/jingxuan?modal_id=${id}`
  const canonical = `https://www.douyin.com/video/${id}`
  assert.deepEqual(douyinVideoUrl(page + '&from_nav=1'), { id, url: canonical, page })
  assert.deepEqual(douyinVideoUrl(`https://jingxuan.douyin.com/m/video/${id}`), { id, url: canonical, page: canonical })
  assert.equal(isVideoMaterialUrl(page), true)
  assert.equal(isVideoMaterialUrl(link), true)
  assert.equal(isVideoMaterialUrl('https://www.douyin.com/jingxuan'), false)
  assert.equal(isVideoMaterialUrl(page.replace('douyin.com', 'douyin.com.example.net')), false)
  assert.equal(isVideoMaterialUrl(page.replace('https://', 'https://user@')), false)
})

test('video materials use the requested part and disclose subtitle versus description', async () => {
  const calls = []
  const fetchImpl = async url => {
    calls.push(String(url))
    if (String(url).includes('web-interface')) return json({ code: 0, data: { title: '标题', desc: '公开简介', pages: [{ cid: 1 }, { cid: 2, part: '第二集' }] } })
    if (String(url).includes('player/v2')) return json({ code: 0, data: { subtitle: { subtitles: [{ lan: 'zh-CN', subtitle_url: '//aisubtitle.hdslb.com/example' }] } } })
    return json({ body: [{ content: '第一句' }, { content: '第二句' }] })
  }
  const result = await readVideoMaterial(link, fetchImpl)
  assert.equal(result.basis, 'subtitle')
  assert.equal(result.transcript, '第一句\n第二句')
  assert.equal(result.url, 'https://www.bilibili.com/video/BV1WR4E6aEdG/?p=2')
  assert.match(calls[1], /cid=2/)
  assert.match(result.notice, /未直接观看画面/)
  const fallback = await readVideoMaterial(link, async url => String(url).includes('web-interface') ? json({ code: 0, data: { title: '标题', desc: '简介', pages: [{ cid: 1 }, { cid: 2 }] } }) : json({ code: 0, data: { subtitle: { subtitles: [] } } }))
  assert.equal(fallback.basis, 'description')
  assert.match(fallback.notice, /未获取到视频字幕/)
  await assert.rejects(readVideoMaterial('http://127.0.0.1/video/BV1WR4E6aEdG/', fetchImpl), /目前支持/)
})

test('video indexing shares timestamped subtitle evidence across requests', async () => {
  const indexRoot = await mkdtemp(join(tmpdir(), 'deepoperation-video-index-'))
  try {
    let calls = 0
    const fetchImpl = async url => {
      calls++
      const target = new URL(url)
      if (target.pathname.includes('web-interface')) return json({ code: 0, data: { title: '交叉审查', pages: [{ cid: 1 }, { cid: 2, duration: 90 }] } })
      if (target.pathname.includes('player/v2')) return json({ code: 0, data: { subtitle: { subtitles: [{ lan: 'zh-CN', subtitle_url: '//aisubtitle.hdslb.com/example' }] } } })
      return json({ body: [{ from: 35, to: 40, content: '使用多个模型交叉 review 方案。' }, { from: 64, to: 70, content: '完成后做性能验证。' }] })
    }
    const [first, second] = await Promise.all([
      readVideoMaterial(link, fetchImpl, { indexRoot }),
      readVideoMaterial(link, fetchImpl, { indexRoot }),
    ])
    assert.equal(calls, 3)
    assert.equal(first.basis, 'subtitle')
    assert.match(first.transcript, /\[0:35\].*交叉 review/)
    assert.equal(second.transcript, first.transcript)
    const query = await readVideoMaterial(first.url, async () => { assert.fail('The indexed video should not be fetched again') }, { indexRoot, question: '如何交叉 review 方案？' })
    assert.match(query.evidence, /\[0:35\].*交叉 review/)
    assert.ok(query.citations.length)
  } finally { await rm(indexRoot, { recursive: true, force: true }) }
})

test('conversation idea and editable script persist without overwriting existing items', async () => {
  const root = await mkdtemp(join(tmpdir(), 'deepoperation-idea-'))
  try {
    const store = new Store(root)
    const original = await store.read()
    const count = original.items.length
    const saved = await saveConversationIdea(store, { title: '新创意', body: '创作角度', script: '开场白\n正文', sourceUrl: 'https://www.bilibili.com/video/BV1WR4E6aEdG/', sourceBasis: 'description', tags: ['创作'] })
    const state = await new Store(root).read()
    assert.equal(state.items.length, count + 1)
    const item = state.items.find(row => row.id === saved.id)
    assert.equal(item.drafts.script.text, '开场白\n正文')
    assert.equal(item.status, 'idea')
    assert.match(item.source, /视频简介/)
    assert.equal(item.url, 'https://www.bilibili.com/video/BV1WR4E6aEdG/')
    assert.match(planPrompts(state, item, { imageCount: 0, shotCountMode: 'auto' }).user, /开场白/)
    await assert.rejects(saveConversationIdea(store, { title: '空', body: '内容', script: '' }), /脚本/)
  } finally { await rm(root, { recursive: true, force: true }) }
})
