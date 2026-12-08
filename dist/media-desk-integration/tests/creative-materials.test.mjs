import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { creativeChatTurn } from '../media-desk/src/creative-chat.js'
import { callModel, planPrompts } from '../media-desk/src/ai.js'
import { applyOps } from '../media-desk/src/ops.js'
import { projectBoard } from '../media-desk/src/project-board.js'
import { creativeMaterialContext, creativeVideoMedia, listCreativeMaterials, loadCreativeReferenceImage, setCreativeReferences, turnMaterials } from '../media-desk/src/creative-materials.js'
import { Store } from '../media-desk/src/store.js'
import { makeVideoBody } from '../src/video-generation.js'

test('referencing project material pins its contents and detects stale selection', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'creative-materials-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  const store = new Store(directory)
  await store.mutate('fixture', state => {
    state.items = [
      { id: 'target', title: '短片', drafts: { script: { text: '聊天里写的新脚本' } }, production: { article: '旧成稿' } },
      { id: 'source', title: '来源项目', body: '已选用的文本', media: { src: 'http://127.0.0.1/private.png' }, videoProject: {
        shots: [{ visual: '清晨的站台', voice: '末班车到了', video: { status: 'ready', src: 'media-desk/files/legacy.mp4' } }],
      } },
    ]
  })
  const catalog = listCreativeMaterials(await store.read(), 'target')
  const source = catalog.find(material => material.text === '已选用的文本')
  const shotDoc = catalog.find(material => material.section === 'shots' && material.kind === 'text')
  assert.match(shotDoc.text, /清晨的站台\n末班车到了/)
  assert.ok(catalog.some(material => material.versionId === 'original' && material.src.endsWith('legacy.mp4')))
  assert.ok(!catalog.some(material => material.src?.includes('127.0.0.1')))
  await setCreativeReferences(store, 'target', [source.id], [])
  await assert.rejects(setCreativeReferences(store, 'target', [], []), { status: 409 })
  await store.mutate('edit source', state => { state.items[1].body = '更新后的来源文本' })
  const state = await new Store(directory).read()
  const target = state.items[0]
  assert.equal(target.creativeReferences[0].text, '已选用的文本')
  const turns = []
  const dependencies = { canvasAgent: async ({ item }) => {
    turns.push(item.creativeReferences.map(row => row.id))
    return { mode: 'done', reply: '收到。' }
  } }
  for (const materialIds of [[shotDoc.id], []]) {
    const { state: saved } = await creativeChatTurn({}, store, {}, { focusId: 'target', message: '看看素材', materialIds }, dependencies)
    assert.deepEqual((saved.chat.at(-2).turnTags || []).map(row => row.key), materialIds)
  }
  assert.deepEqual(turns, [[shotDoc.id], []])
  assert.deepEqual((await store.read()).items[0].creativeReferences.map(row => row.id), [source.id])
  const prompts = planPrompts(state, target, { imageCount: 0 })
  assert.match(prompts.user, /聊天里写的新脚本/)
  assert.match(prompts.user, /已选用的文本/)
  assert.doesNotMatch(prompts.user, /旧成稿|更新后的来源文本/)
})

test('uploaded documents retain their source and text across project, canvas and assistant references', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'project-documents-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  const store = new Store(directory)
  const material = { kind: 'text', src: 'media-desk/files/f_example.docx', title: '拍摄要求.docx', text: '以雨中的车站为开场。' }
  const result = await store.mutate('fixture', state => applyOps(state, [{ op: 'add_item', title: '短片', materials: [material] }]))
  assert.deepEqual(result.errors, [])
  const id = result.receipts[0].target
  const state = await new Store(directory).read()
  const item = state.items.find(row => row.id === id)
  assert.deepEqual(item.materials, [material])
  const reference = listCreativeMaterials(state, id).find(row => row.src === material.src)
  assert.equal(reference.section, 'documents')
  assert.ok(planPrompts(state, item, { imageCount: 0 }).user.includes(material.text))
  assert.equal(creativeMaterialContext(item, { includeDocuments: true })[0].text, material.text)
  await setCreativeReferences(store, id, [reference.id], [])
  const selected = (await store.read()).items.find(row => row.id === id)
  assert.equal(creativeMaterialContext(selected, { includeDocuments: true }).length, 1)
  const cards = projectBoard(selected, {}).cards.filter(row => row.title === material.title)
  assert.equal(cards.length, 1)
  assert.equal(cards[0].kind, 'document')
  assert.equal(cards[0].body, material.text)
})

test('local image reaches compatible text and video models and stays local for incompatible routes', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'creative-reference-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  const image = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jIp0AAAAASUVORK5CYII=', 'base64')
  await writeFile(join(directory, 'image.png'), image)
  const store = { filesDir: directory }
  const item = { creativeReferences: [{ kind: 'image', title: '已选图片', src: 'media-desk/files/image.png' }] }
  const referenceImage = await loadCreativeReferenceImage(store, item)
  assert.deepEqual(referenceImage.data, image)
  const messages = []
  let modelInput = ['text', 'image']
  const llm = { async prepareCall() {
    return { inputModalities: modelInput, async *stream(request) {
      messages.push(request.messages[0].content)
      yield { type: 'text-delta', text: 'reply' }
    } }
  } }
  const ctx = { get(service) {
    if (service === 'llm') return llm
    if (service === 'agentDefaultModel') return { currentSelection: () => ({ provider: 'fixture', model: 'fixture-model' }) }
    if (service === 'attachments') return { async saveImages(input) {
      assert.deepEqual(input[0].data, image)
      return [{ attachmentId: 'fixture-image' }]
    } }
  } }
  assert.equal((await callModel(ctx, { system: '', user: 'prompt', referenceImage })).referenceImageUsed, true)
  assert.equal(messages[0][1].attachment.attachmentId, 'fixture-image')
  modelInput = ['text']
  assert.equal((await callModel(ctx, { system: '', user: 'prompt', referenceImage })).referenceImageUsed, false)
  assert.deepEqual(messages[1], [{ type: 'text', text: 'prompt' }])

  const args = { prompt: 'test', ...await creativeVideoMedia(store, item) }
  const body = makeVideoBody({ protocol: 'newapi-video', model: 'doubao-seedance-2-0-mini-260615' }, args)
  assert.deepEqual(body.metadata.content, [{ type: 'image_url', image_url: { url: `data:image/png;base64,${image.toString('base64')}` }, role: 'reference_image' }])
  assert.throws(() => makeVideoBody({ protocol: 'newapi-video', model: 'minimax-h3-full-1080p' }, args), /无法接收参考媒体/)
  const localVideo = { creativeReferences: [{ kind: 'video', title: '本地视频', src: 'media-desk/files/previous.mp4' }] }
  await assert.rejects(creativeVideoMedia(store, localVideo), /需要可公开访问的视频文件链接/)

  await symlink(join(directory, 'image.png'), join(directory, 'linked.png'))
  const unsafe = { creativeReferences: [{ kind: 'image', title: '链接', src: 'media-desk/files/linked.png' }] }
  await assert.rejects(loadCreativeReferenceImage(store, unsafe), { status: 400 })
})

test('provider media references enforce independent counts, durations and audio pairing', () => {
  const model = { protocol: 'newapi-video', model: 'doubao-seedance-2-0-260128' }
  const refs = (kind, durations) => durations.map((duration, index) => ({ kind, duration, url: 'https://example.org/' + index }))
  const images = Array.from({ length: 9 }, () => ({ kind: 'image', url: 'https://example.org/ref.jpg' }))
  const videos = refs('video', [4, 5, 6])
  const audio = refs('audio', [0.25, 0.5, 14.25])
  const submit = rows => makeVideoBody(model, { prompt: 'test', referenceMedia: rows }).metadata.content
  assert.equal(submit(images).length, 9)
  assert.equal(submit(videos).length, 3)
  assert.equal(submit(refs('video', [15])).length, 1)
  assert.equal(submit([...images, ...videos]).length, 12)
  assert.equal(submit([...videos, ...audio]).length, 6)
  assert.equal(submit([...images, ...audio]).length, 12)
  assert.throws(() => submit([...images, ...videos, audio[0]]), /合计最多 12/)
  assert.throws(() => submit([...images, images[0]]), /图像最多 9/)
  assert.throws(() => submit([...videos, videos[0]]), /视频最多 3/)
  assert.throws(() => submit([images[0], ...audio, audio[0]]), /音频最多 3/)
  assert.throws(() => submit(audio), /至少一张图像或一段视频/)
  for (const kind of ['video', 'audio']) {
    assert.throws(() => submit([images[0], ...refs(kind, [20, 20, 20])]), /每段.*15 秒/)
    assert.throws(() => submit([images[0], ...refs(kind, [10, 5.001])]), /累计时长/)
    assert.throws(() => submit([images[0], ...refs(kind, [undefined])]), /读取.*时长/)
  }
})

test('project selection measures files, preserves long references, and enforces collection capacity atomically', async t => {
  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' })
    execFileSync('ffprobe', ['-version'], { stdio: 'ignore' })
  } catch { return t.skip('requires FFmpeg and FFprobe for media fixtures') }
  const directory = await mkdtemp(join(tmpdir(), 'desk-reference-limits-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  const store = new Store(directory)
  await store.read()
  const file = (kind, name) => ({ kind, title: name, src: 'media-desk/files/' + name })
  const images = Array.from({ length: 51 }, (_, i) => file('image', i + '.png'))
  const videoFiles = [4, 5, 6, 0.25, 16].map(s => file('video', s + '.mp4'))
  const audios = [0.25, 6, 8.75, 15.01].map(s => file('audio', s + '.wav'))
  for (const row of [...videoFiles, ...audios]) {
    const video = row.kind === 'video'
    execFileSync('ffmpeg', ['-loglevel', 'error', '-f', 'lavfi', '-i', video ? 'color=size=16x16:rate=4' : 'anullsrc=r=8000:cl=mono',
      '-t', row.title.split(video ? '.mp4' : '.wav')[0], ...(video ? ['-c:v', 'mpeg4'] : ['-c:a', 'pcm_s16le']), join(store.filesDir, row.title)])
  }
  await store.mutate('fixture', state => { state.items = [{ id: 'target', title: 'Test', body: 'doc', materials: [...images, ...videoFiles, ...audios] }] })
  const catalog = listCreativeMaterials(await store.read(), 'target')
  const ids = rows => rows.map(material => catalog.find(row => row.src === material.src).id)
  const state = await store.read()
  for (const sources of [videoFiles, [audios[3]], [...images, ...videoFiles, ...audios]]) {
    const quoted = await turnMaterials(store, state, 'target', ids(sources))
    assert.deepEqual(quoted.map(row => row.src), sources.map(row => row.src))
  }
  assert.deepEqual(await creativeVideoMedia(store, state.items[0]), {})
  const documentId = catalog.find(row => row.text === 'doc').id
  const save = rows => setCreativeReferences(store, 'target', [documentId, ...ids(rows)])
  await save(videoFiles.slice(0, 3))
  await save([videoFiles[3]])
  await save([...images.slice(0,9), ...videoFiles.slice(0, 3)])
  const selected = (await store.read()).items[0].creativeReferences
  assert.equal(selected.length, 13)
  assert.deepEqual(selected.filter(row => row.kind === 'video').map(row => row.duration), [4, 5, 6])
  await assert.rejects(save(images), /最多 50/)
  assert.deepEqual((await store.read()).items[0].creativeReferences, selected)
  await save([...images.slice(0,50), ...videoFiles, ...audios])
  await save([videoFiles[4]])
  assert.equal((await store.read()).items[0].creativeReferences.find(row=>row.kind==='video').duration,16)
  await save([images[0], ...audios.slice(0, 3)])
  await store.mutate('legacy references', state => {
    for (const row of state.items[0].creativeReferences) delete row.duration
  })
  await save(audios.slice(0, 3))
  await save([images[0], audios[3]])
  await save([videoFiles[3], audios[0]])
  const refs = (await store.read()).items[0].creativeReferences
  assert.deepEqual(refs.filter(row => row.kind !== 'text').map(row => row.duration), [0.25, 0.25])
})

test('inline references retain the verified asset and position when chat is reopened',async t => {
  const {mentionToken,expandMentions} = await import('../media-desk/src/material-mention.js')
  const root = await mkdtemp(join(tmpdir(),'chat-mention-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const store = new Store(root)
  await store.mutate('fixture',state=>{state.items=[{id:'target',title:'创作',materials:[{title:'参考图',kind:'image',src:'media-desk/files/preview.jpg'}]}]})
  const row = listCreativeMaterials(await store.read(),'target')[0]
  const {text,offsets} = expandMentions('用' + mentionToken(row.id) + '作为首帧',[row])
  await creativeChatTurn({},store,{}, {focusId:'target',materialIds:[row.id],message:text,mentionOffsets:offsets}, {
    canvasAgent:async ({item}) => {
      assert.equal(item.creativeReferences[0].src,'media-desk/files/preview.jpg')
      return {mode:'done',reply:'收到'}
    },
  })
  const turn = (await new Store(root).read()).chat.at(-2)
  assert.equal(turn.text,'用@参考图作为首帧')
  assert.deepEqual(turn.turnTags,[{key:row.id,text:'@参考图',kind:'image',preview:row.src,offset:1}])
})
