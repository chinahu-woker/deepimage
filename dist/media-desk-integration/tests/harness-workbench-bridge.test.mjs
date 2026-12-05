import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import MediaDesk from '../media-desk/src/host.js'
import { createHarnessDelegate } from '../media-desk/src/harness-delegate.js'
import { Store } from '../media-desk/src/store.js'
import { WorkspaceStore } from '../media-desk/src/db/workspace-store.js'
import { applyOps } from '../media-desk/src/ops.js'
import { hideCanvasSessions } from '../media-desk/client/harness-workspace-list.js'
import { bindHarnessTurn, createHarnessSessions } from '../media-desk/src/harness-sessions.js'

function workspaceRegistry(workspaces = []) {
  const archived = new Set()
  return {
    get archivedSessionIds() { return [...archived] },
    list: () => [...workspaces],
    delete: async id => { workspaces = workspaces.filter(workspace => workspace.id !== id) },
    archiveSession: async id => { archived.add(id) },
    unarchiveSession: async id => { archived.delete(id) },
  }
}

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
    ...services, get: key => services[key], on() {},
    inject(keys, mount) { if (keys.every(key => services[key])) mount(ctx) },
    effect(fn) { const off = fn(); if (typeof off === 'function') cleanup.push(off) },
  }
  MediaDesk.apply(ctx)
  const store = new Store()
  const workspace = new WorkspaceStore(store.root)
  store.useWorkspace(workspace)
  t.after(async () => {
    for (const off of cleanup.reverse()) await off()
    workspace.close()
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
    const item = (await new Store().useWorkspace(workspace).read()).items.find(row => row.id === id)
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

test('the host catalog excludes canvas sessions on refresh and live addition, including the ungrouped search source', async () => {
  let change, reset, state, refreshed = false
  const catalog = {getSnapshot:() => state,set:next => {state=next; change?.()},subscribe:fn => {change=fn; return () => {change=null}}}
  const session = id => ({id,displayTitle:'same title',cwd:'/same/path'})
  const ordinary = session('ordinary')
  const snapshot = ids => ({ids,byId:Object.fromEntries(ids.map(id => [id,id === 'ordinary' ? ordinary : session(id)])),projectionsBySession:Object.fromEntries(ids.map(id => [id,{}]))})
  state = snapshot(['ordinary','legacy'])
  const ctx = {sessions:{list:catalog,refresh:async () => {refreshed=true}},on:(_event,fn) => {reset=fn;return () => {reset=null}}}
  const off = hideCanvasSessions(ctx,async () => ({ids:['legacy']}))
  await new Promise(resolve=>setImmediate(resolve))
  assert.deepEqual(state.ids,['ordinary'])
  catalog.set(snapshot(['ordinary','legacy','session-deepoperation-new']))
  assert.deepEqual(Object.keys(state.byId),['ordinary'])
  assert.deepEqual(Object.keys(state.projectionsBySession),['ordinary'])
  assert.equal(state.byId.ordinary,ordinary)
  await reset()
  off()
  assert.equal(refreshed,true)
  assert.equal(change,null)
})

test('each project keeps its scoped Harness session, choice of model and matched reply', async t => {
  const root = await mkdtemp(join(tmpdir(), 'workbench-delegate-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const store = new Store(root)
  await store.mutate('seed', s => { s.items = ['one', 'two'].map(id => ({ id, title: id })) })
  const agents = new Map()
  const selected = []
  const requests = []
  const entered = Promise.withResolvers()
  const release = Promise.withResolvers()
  const controller = {
    async create(args) {
      assert.equal(args.cwd,join(root,'harness-workspace'))
      assert.equal(args.workspaceId,undefined)
      assert.match(args.sessionId,/^session-deepoperation-/)
      const sessionId = 'native-' + agents.size
      const events = []
      agents.set(sessionId, { id: sessionId, model: { select: args => selected.push(args) }, session: { snapshotEvents: () => events }, whenIdle: async () => {} })
      return { sessionId }
    },
    async rename() {},
    async prompt(args) {
      requests.push(args)
      const { requestId } = args
      if (requestId === 'slow') { entered.resolve(); await release.promise }
      const events = agents.get(args.sessionId).session.snapshotEvents()
      events.push({ type: 'user/message', data: { source: { kind: 'user', rpcId: requestId } } })
      const target = /bind-to-(one|two)/.exec(args.content[0].text)?.[1]
      if (target) {
        events.push({ type: 'assistant/message', data: { turn: requests.length, message: { content: [{ type: 'tool-call', id: 'edit-' + requestId, name: 'workbench_edit' }] } } },
          { type: 'tool/result', data: { turn: requests.length, message: { toolCallId: 'edit-' + requestId, content: [{ type: 'text', text: JSON.stringify({ receipts: [{ kind: 'item', target, text: 'updated' }] }) }] } } })
      }
      events.push({ type: 'assistant/message', data: { turn: requests.length, message: { source: { model: 'native-model' }, content: [{ type: 'thinking', text: 'private' }, { type: 'text', text: requestId }] } } },
        { type: 'turn/end', data: { turn: requests.length, reason: { kind: 'completed' } } })
    },
  }
  const registry = workspaceRegistry()
  const ctx = { agents, workspaceRegistry: registry, sessionController: controller, get: key => key === 'tools' ? { schemas: agent => [{ name: 'visible-for-' + agent.id }] } : undefined }
  const delegate = createHarnessDelegate(ctx, store)
  t.after(() => delegate.dispose())
  const input = { projectId: 'one', selection: { provider: 'native', model: 'native-model' }, message: '/harness 执行任务' }
  const answers = await Promise.all(['first', 'second'].map(turnId => delegate({ ...input, turnId })))
  assert.deepEqual(answers.map(r => r.reply), ['first', 'second'])
  assert.equal(agents.size, 1)
  assert.equal(selected[1].model, 'native-model')
  assert.ok(requests.every(r => r.mode === 'queue' && r.content[0].text.includes('"projectId":"one"')))
  const reopened = createHarnessDelegate(ctx, store)
  t.after(() => reopened.dispose())
  assert.match((await reopened({ projectId: 'one', message: '/harness tools' })).reply, /visible-for-native-0/)
  assert.match((await reopened({ projectId: 'two', message: '/harness tools' })).reply, /visible-for-native-1/)
  assert.equal(requests.length, 2)

  const slow = delegate({...input,turnId:'slow'})
  await entered.promise
  let extra
  try {
    extra = await delegate({...input,threadId:'other',turnId:'immediate'})
    assert.equal(extra.reply,'immediate')
    assert.notEqual(extra.sessionId,answers[0].sessionId)
  } finally { release.resolve() }
  assert.equal((await slow).reply,'slow')
  await store.mutate('chat records', s => {
    s.chat.push({ id: 'main-message', role: 'assistant', itemId: 'one', harnessSessionId: answers[0].sessionId },
      { id: 'thread-message', role: 'assistant', itemId: 'one', threadId: 'other', harnessSessionId: extra.sessionId },
      { id: 'unrelated', role: 'user', itemId: 'two', text: 'keep' })
  }, { undoable: false })
  const bound = structuredClone((await store.read()).harnessSessions)
  await store.mutate('delete content', s => applyOps(s, [{ op: 'delete_item', id: 'one' }]))
  const deleted = await new Store(root).read()
  assert.ok(deleted.chat.every(row => row.itemId !== 'one'))
  assert.equal(deleted.chat.find(row => row.id === 'unrelated').text, 'keep')
  assert.deepEqual(Object.keys(deleted.harnessSessions), ['project/two'])
  assert.deepEqual(new Set(registry.archivedSessionIds), new Set([answers[0].sessionId, extra.sessionId]))
  await store.undoLast()
  assert.deepEqual((await new Store(root).read()).harnessSessions, bound)
  assert.equal((await store.read()).chat.filter(row => row.itemId === 'one').length, 2)
  assert.deepEqual(registry.archivedSessionIds, [])

  await store.mutate('clear one thread', s => { delete s.harnessSessions['project/one/other'] }, { undoable: false })
  assert.deepEqual(registry.archivedSessionIds, [extra.sessionId])
  await reopened({ projectId: 'one', threadId: 'other', message: '/harness tools' })
  assert.notEqual((await store.read()).harnessSessions['project/one/other'], extra.sessionId)
  assert.deepEqual(registry.archivedSessionIds, [extra.sessionId])
  const homes = await Promise.all(['one', 'two'].map(id => delegate({ message: '/harness bind-to-' + id, turnId: 'home-' + id })))
  assert.notEqual(homes[0].sessionId, homes[1].sessionId)
  const homeState = await store.read()
  assert.equal(homeState.harnessSessions.home, undefined)
  assert.equal(homeState.harnessSessionOwners[homes[0].sessionId].key, 'project/one')
  assert.equal(homeState.harnessSessionOwners[homes[1].sessionId].key, 'project/two')
})

test('existing linked sessions migrate without touching ordinary Harness sessions; home turns bind to their content', async t => {
  const root = await mkdtemp(join(tmpdir(), 'workbench-session-migration-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const store = new Store(root)
  await store.mutate('fixture', s => {
    s.items = [{ id: 'one', title: 'content' }]
    s.harnessSessions = { 'project/one': 'old-main', 'project/deleted/thread': 'old-thread' }
    s.chat = [{ id: 'old-message', itemId: 'one', harnessSessionId: 'old-unbound' }]
  }, { undoable: false })
  const folder = (id,path,sessionIds) => ({
    id,path,sessionIds,async detachSession(id) { this.sessionIds = this.sessionIds.filter(session => session !== id) },
  })
  const managed = folder('managed',join(root,'harness-workspace'),['old-main','old-thread'])
  const ordinary = folder('personal',root,['ordinary-user-session','old-unbound'])
  await store.mutate('known owner', s => { s.harnessSessionOwners = {'old-main':{key:'project/one',workspaceId:'managed'}} }, {undoable:false})
  const registry = workspaceRegistry([managed,ordinary])
  const sessions = createHarnessSessions({ workspaceRegistry: registry, sessionController: { rename: async () => {} } }, store)
  t.after(() => sessions.dispose())
  await sessions.ready
  const migrated = await new Store(root).read()
  assert.equal(migrated.harnessSessions['project/one'], 'old-main')
  assert.deepEqual(registry.list().map(workspace => workspace.id), ['personal'])
  assert.deepEqual(ordinary.sessionIds, ['ordinary-user-session'])
  assert.equal(migrated.chat[0].id, 'old-message')
  assert.deepEqual(new Set(registry.archivedSessionIds), new Set(['old-thread', 'old-unbound']))
  assert.ok(!registry.archivedSessionIds.includes('ordinary-user-session'))
  const state = { harnessSessions: { home: 'new-home' }, harnessSessionOwners: { 'new-home': { key: 'home', workspaceId: 'workspace' } } }
  bindHarnessTurn(state, { harnessSessionId: 'new-home', itemId: 'one' })
  assert.deepEqual(state.harnessSessions, { 'project/one': 'new-home' })
  assert.deepEqual(state.harnessSessionOwners['new-home'], { key: 'project/one', workspaceId: 'workspace' })
  state.harnessSessions.home = 'another-home'
  bindHarnessTurn(state, { harnessSessionId: 'another-home', itemId: 'one' })
  assert.deepEqual(state.harnessSessions, { 'project/one': 'new-home' })
  assert.equal(state.harnessSessionOwners['another-home'].key, 'project/one')
  await store.mutate('sample conversation', s => {
    s.items.push({ id: 'sample-content', title: 'sample', sample: true })
    s.chat.push({ id: 'sample-chat', itemId: 'sample-content', text: 'sample conversation' })
    s.harnessSessions['project/sample-content/thread'] = 'sample-session'
    s.harnessSessionOwners['sample-session'] = { key: 'project/sample-content/thread', workspaceId: 'workspace' }
  }, { undoable: false })
  await store.mutate('clear samples', s => applyOps(s, [{ op: 'clear_samples' }]))
  const cleared = await new Store(root).read()
  assert.ok(cleared.chat.every(row => row.itemId !== 'sample-content'))
  assert.equal(cleared.harnessSessions['project/sample-content/thread'], undefined)
  assert.ok(registry.archivedSessionIds.includes('sample-session'))
})

test('temporary host cleanup failures do not fail committed content writes or poison future delegation', async t => {
  const root = await mkdtemp(join(tmpdir(), 'workbench-session-retry-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const store = new Store(root)
  await store.mutate('fixture', s => {
    s.harnessSessions = {}
    s.harnessSessionOwners = {'old-home':{key:'home'}}
  }, { undoable: false })
  const registry = workspaceRegistry()
  const archive = registry.archiveSession
  registry.archiveSession = async () => { throw new Error('temporary storage failure') }
  const sessions = createHarnessSessions({ workspaceRegistry: registry }, store)
  t.after(() => sessions.dispose())
  await sessions.ready
  await store.mutate('unrelated content', s => { s.items.push({ id: 'other', title: 'saved' }) })
  assert.equal((await new Store(root).read()).items.find(r => r.id === 'other').title, 'saved')
  registry.archiveSession = archive
  await store.mutate('retry cleanup', () => {}, { undoable: false })
  assert.deepEqual(registry.archivedSessionIds, ['old-home'])
  assert.equal(await sessions.directory(), join(root,'harness-workspace'))
})
