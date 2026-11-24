import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import MediaDesk from '../media-desk/src/host.js'
import { createHarnessDelegate } from '../media-desk/src/harness-delegate.js'
import { Store } from '../media-desk/src/store.js'

test('native tools work without a browser and keep owner, attachment and retry boundaries', async t => {
  const home = await mkdtemp(join(tmpdir(), 'workbench-tools-'))
  const previous = process.env.DSH_HOME
  process.env.DSH_HOME = home
  const tools = new Map()
  const cleanup = []
  const files = new Map()
  const services = {
    tools: { register(tool) { tools.set(tool.name, tool) } },
    attachments: { fileHostPath: ref => files.get(ref.attachmentId), imageHostPath: ref => files.get(ref.attachmentId) },
  }
  const ctx = {
    ...services, get: key => services[key],
    inject(keys, mount) { if (keys.every(key => services[key])) mount(ctx) },
    effect(fn) { const off = fn(); if (typeof off === 'function') cleanup.push(off) },
  }
  MediaDesk.apply(ctx)
  const store = new Store()
  t.after(async () => {
    for (const off of cleanup.reverse()) off()
    if (previous === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = previous
    await rm(home, { recursive: true, force: true })
  })

  const message = { type: 'user/message', data: { source: { kind: 'user' }, role: 'user', content: [] } }
  const events = [message, { type: 'user/message', data: { source: { kind: 'runtime-context' } } }]
  const run = { agent: { id: 'native', session: { snapshotEvents: () => events } }, callId: 'tool-call', signal: new AbortController().signal }
  const call = (tool, args) => tools.get('workbench_' + tool).execute(args, run)
  const args = { operation: 'add_item', fields: { title: '原生会话项目' } }
  const created = await call('edit', args)
  const id = created.receipts[0].target
  assert.equal((await call('edit', args)).receipts[0].target, id)
  assert.equal((await call('read', { id })).record.title, '原生会话项目')
  assert.equal((await call('read', {})).rows.filter(row => row.id === id).length, 1)
  assert.deepEqual((await call('materials', { action: 'list', input: { id } })).references, [])
  await assert.rejects(call('attach', { id, attachment: '/outside/file.md' }), /附件名称或 ID/)
  const doc = { attachmentId: 'doc', bytes: 5, name: '提纲.md' }
  const image = { attachmentId: 'img', mediaType: 'image/png', width: 1, height: 1, name: '图.png' }
  for (const ref of [doc, image]) {
    const path = join(home, ref.name)
    files.set(ref.attachmentId, path)
    await writeFile(path, ref === doc ? '# 提纲' : Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/1JkAAAAASUVORK5CYII=', 'base64'))
    if (ref === doc) message.data.content.push({ type: 'file', attachment: ref })
    else events.push({ type: 'tool/result', data: { message: { content: [{ type: 'image', attachment: ref }] } } })
    const saved = await call('attach', { id, attachment: ref.name })
    assert.equal(saved.kind, ref === doc ? 'text' : 'image')
    assert.deepEqual(await call('attach', { id, attachment: ref.attachmentId }), saved)
  }
  const materials = (await store.read()).items.find(row => row.id === id).materials
  assert.deepEqual(materials.map(row => row.title), [doc.name, image.name])
  assert.match(JSON.stringify(materials[0]), /# 提纲/)

  await assert.rejects(call('settings', { action: 'update', input: { image: { apiKey: 'test' } } }), /模型配置页面/)
  message.data.source.principal = { kind: 'guest' }
  await assert.rejects(call('edit', args), /所有者/)
  await assert.rejects(call('read', { id }), /所有者/)
  events.push({ type: 'user/message', seq: 20, data: { source: { kind: 'user' } } })
  assert.equal((await call('read', { id })).record.id, id)
  const undone = await call('undo', {})
  events.push({ type: 'tool/call', data: { turn: 2, step: 1, callId: run.callId, name: 'workbench_undo' } },
    { type: 'tool/result', data: { turn: 2, step: 1, message: { toolCallId: run.callId, content: [{ type: 'text', text: JSON.stringify(undone) }] } } })
  assert.deepEqual(await call('undo', {}), undone)
  assert.equal((await store.read()).items.find(row => row.id === id).materials.length, 1)
  events.push({ type: 'user/message', seq: 21, data: { source: { kind: 'retry', principal: { kind: 'guest' } } } })
  await assert.rejects(call('undo', {}), /所有者/)

  await t.test('37 individual clips survive a library write and reload; selecting four for generation fails', async () => {
    events.push({ type: 'user/message', seq: 22, data: { source: { kind: 'user' } } })
    const clips = Array.from({ length: 37 }, (_, i) => ({
      kind: 'video', title: '分镜 ' + (i + 1), src: 'media-desk/files/shot-' + (i + 1) + '.mp4',
    }))
    const saved = await call('edit', { operation: 'update_item', fields: { id, materials: clips } })
    assert.deepEqual(saved.errors, [])
    await call('attach', { id, attachment: image.name })
    const item = (await new Store().read()).items.find(row => row.id === id)
    assert.deepEqual(item.materials.filter(row => row.kind === 'video'), clips)
    assert.equal(item.materials.at(-1).sourceAttachmentId, image.attachmentId)
    const listed = await call('materials', { action: 'list', input: { id } })
    const videos = listed.materials.filter(row => row.itemId === id && row.kind === 'video')
    assert.equal(videos.length, 37)
    assert.deepEqual(listed.references, [])
    await assert.rejects(call('materials', {
      action: 'select', input: { id, materialIds: videos.slice(0, 4).map(row => row.id), expectedMaterialIds: [] },
    }), /参考视频最多 3 段/)
    assert.equal((await store.read()).items.find(row => row.id === id).materials.length, 38)
  })
})

test('each project keeps its scoped Harness session, choice of model and matched reply', async t => {
  const root = await mkdtemp(join(tmpdir(), 'workbench-delegate-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const store = new Store(root)
  await store.mutate('seed', s => { s.items = ['one', 'two'].map(id => ({ id, title: id })) })
  const agents = new Map()
  const selected = []
  const requests = []
  const controller = {
    async create() {
      const sessionId = 'native-' + agents.size
      const events = []
      agents.set(sessionId, { id: sessionId, model: { select: args => selected.push(args) }, session: { snapshotEvents: () => events }, whenIdle: async () => {} })
      return { sessionId }
    },
    async rename() {},
    async prompt(args) {
      requests.push(args)
      const { requestId } = args
      const events = agents.get(args.sessionId).session.snapshotEvents()
      events.push({ type: 'user/message', data: { source: { kind: 'user', rpcId: requestId } } },
        { type: 'assistant/message', data: { turn: requests.length, message: { source: { model: 'native-model' }, content: [{ type: 'thinking', text: 'private' }, { type: 'text', text: requestId }] } } },
        { type: 'turn/end', data: { turn: requests.length, reason: { kind: 'completed' } } })
    },
  }
  const ctx = { agents, sessionController: controller, get: key => key === 'tools' ? { schemas: agent => [{ name: 'visible-for-' + agent.id }] } : undefined }
  const delegate = createHarnessDelegate(ctx, store)
  const input = { projectId: 'one', selection: { provider: 'native', model: 'native-model' }, message: '/harness 执行任务' }
  const answers = await Promise.all(['first', 'second'].map(turnId => delegate({ ...input, turnId })))
  assert.deepEqual(answers.map(r => r.reply), ['first', 'second'])
  assert.equal(agents.size, 1)
  assert.equal(selected[1].model, 'native-model')
  assert.ok(requests.every(r => r.mode === 'queue' && r.content[0].text.includes('"projectId":"one"')))
  const reopened = createHarnessDelegate(ctx, store)
  assert.match((await reopened({ projectId: 'one', message: '/harness tools' })).reply, /visible-for-native-0/)
  assert.match((await reopened({ projectId: 'two', message: '/harness tools' })).reply, /visible-for-native-1/)
  assert.equal(requests.length, 2)
})
