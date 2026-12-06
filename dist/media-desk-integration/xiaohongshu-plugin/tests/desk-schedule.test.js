import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { Store } from '../../media-desk/src/store.js'
import { WorkspaceStore } from '../../media-desk/src/db/workspace-store.js'
import { XiaohongshuService } from '../src/publisher.js'

test('删除发布账号会原子清理草稿和任务，定时执行跳过正在删除的账号', async t => {
  const account = { id: 'brand', name: '测试账号' }
  const linked = (id, status, accountId = 'brand') => ({ id, status, accountId })
  let revision = 0
  let value = {
    accounts: [account, { id: 'other' }],
    posts: [
      linked('draft', 'draft'), { ...linked('schedule', 'scheduled'), scheduledAt: new Date(Date.now() - 1000).toISOString() },
      linked('stale', 'publishing'), linked('unknown', 'unknown'), linked('history', 'published'), linked('other-post', 'draft', 'other'),
    ],
    douyinAccounts: [account],
    douyinPosts: [linked('dy-draft', 'draft')],
  }
  const settings = {
    writable: true,
    describe: () => [{ ns: 'xiaohongshu-workspace', value, revision }],
    async mutate(_ns, ops, expected) {
      assert.equal(expected, revision)
      value = { ...value, ...Object.fromEntries(ops.map(op => [op.path[0], op.value])) }
      revision++
    },
  }
  let cleanup
  const service = new XiaohongshuService({
    settings, reflect: { provide() {} }, effect(fn) { cleanup = fn() },
    invocation: { peer: { principal: { kind: 'owner' } } },
    get: () => ({ dir: tmpdir() }),
  })
  t.after(() => cleanup())
  const clear = Promise.withResolvers()
  service.clearXiaohongshuSession = () => clear.promise
  service.upstream.call = () => assert.fail('删除过程中不应提交排期')
  service.douyin.forget = async id => assert.equal(id, 'brand')
  const relatedPostIds = ['draft', 'schedule', 'stale', 'unknown']
  const deletion = service.request({ action: 'deleteAccount', platform: 'xiaohongshu', accountId: 'brand', relatedPostIds })
  await service.tick()
  assert.equal(value.posts.find(post => post.id === 'schedule').status, 'scheduled')
  value = { ...value, posts: [...value.posts, linked('added-after-review', 'draft')] }
  revision++
  clear.resolve()
  await assert.rejects(deletion, /已有变化/)
  assert.equal(value.accounts[0].id, 'brand')
  const reviewed = [...relatedPostIds, 'added-after-review']
  const result = await service.request({ action: 'deleteAccount', platform: 'xiaohongshu', accountId: 'brand', relatedPostIds: reviewed })
  assert.deepEqual(result.removedPostIds, reviewed)
  assert.deepEqual(value.accounts.map(item => item.id), ['other'])
  assert.deepEqual(value.posts.map(post => post.id), ['history', 'other-post'])
  assert.equal(revision, 2)
  assert.deepEqual(value.douyinPosts.map(post => post.id), ['dy-draft'])
  const status = Promise.withResolvers()
  service.douyin.status = () => status.promise
  const polling = service.request({ action: 'douyinStatus', accountId: 'brand' })
  const removeDouyin = { action: 'deleteAccount', platform: 'douyin', accountId: 'brand', relatedPostIds: ['dy-draft'] }
  await assert.rejects(service.request(removeDouyin), /正在执行/)
  status.resolve({ loggedIn: false })
  await polling
  await service.request(removeDouyin)
  assert.deepEqual(value.douyinAccounts, [])
  assert.deepEqual(value.douyinPosts, [])
})

test('工作台内容创建定时发布，取消和到期执行不会重复提交', async t => {
  const root = await mkdtemp(path.join(tmpdir(), 'desk-publish-'))
  const previous = process.env.DSH_HOME
  process.env.DSH_HOME = root
  t.after(async () => { if (previous === undefined) delete process.env.DSH_HOME; else process.env.DSH_HOME = previous; await rm(root, { recursive: true, force: true }) })
  const store = new Store()
  await store.read()
  await writeFile(path.join(store.filesDir, 'cover.png'), 'image')
  await store.mutate('', state => { for (const id of ['real-item', 'real-now', 'real-direct']) state.items.push({ id, kind: 'image', title: '测试标题', body: '测试正文', media: { src: 'media-desk/files/cover.png' } }) }, { undoable: false })
  let revision = 1
  let value = { accounts: [{ id: 'xhs', name: '测试账号' }], posts: [], douyinAccounts: [{ id: 'dy', name: '抖音账号' }], douyinPosts: [] }
  const settings = { writable: true, describe: () => [{ ns: 'xiaohongshu-workspace', value, revision }], async mutate(_ns, [op], expected) { assert.equal(expected, revision); value = { ...value, [op.path[0]]: op.value }; revision++ } }
  let cleanup
  const attachments = { async saveImage({ data, mediaType }) { assert.equal(data.toString(), 'image'); return { attachmentId: 'img', mediaType } }, async readImage() { return { data: Buffer.from('image'), mediaType: 'image/png' } } }
  const ctx = { settings, reflect: { provide() {} }, effect(fn) { cleanup = fn() }, invocation: { peer: { principal: { kind: 'owner' } } }, get(name) { return name === 'attachments' ? attachments : { dir: root } } }
  const service = new XiaohongshuService(ctx)
  t.after(() => cleanup())
  const when = new Date(Date.now() + 60_000).toISOString()
  await assert.rejects(service.request({ action: 'scheduleDesk', itemId: 'seed_1', platform: 'xiaohongshu', accountId: 'xhs', scheduledAt: when }), /示例/)
  await service.request({ action: 'scheduleDesk', itemId: 'real-item', platform: 'xiaohongshu', accountId: 'xhs', scheduledAt: when })
  assert.equal(value.posts.length, 1)
  assert.equal(value.posts[0].deskItemId, 'real-item')
  assert.equal(value.posts[0].status, 'scheduled')
  await service.request({ action: 'cancel', postId: value.posts[0].id })
  // A retry must still finish clearing the desk time if the first clear failed.
  await service.request({ action: 'cancel', postId: value.posts[0].id })
  await service.tick()
  assert.equal(value.posts[0].status, 'draft')
  await service.request({ action: 'scheduleDesk', itemId: 'real-item', platform: 'xiaohongshu', accountId: 'xhs', scheduledAt: when })
  assert.equal(value.posts.length, 1)
  let calls = 0
  service.upstream.instance = async () => ({})
  service.upstream.call = async () => { calls++; return { content: [{ type: 'text', text: '已提交' }] } }
  value.posts[0].scheduledAt = new Date(Date.now() - 1000).toISOString()
  await service.tick()
  assert.equal(calls, 1)
  assert.equal(value.posts[0].status, 'unknown')
  await service.tick()
  assert.equal(calls, 1)
  await assert.rejects(service.request({ action: 'scheduleDesk', itemId: 'real-item', platform: 'xiaohongshu', accountId: 'xhs', scheduledAt: when }), /避免重复/)
  await service.request({ action: 'scheduleDesk', itemId: 'real-now', platform: 'xiaohongshu', accountId: 'xhs', scheduledAt: when })
  const nowPost = value.posts.find(post => post.deskItemId === 'real-now')
  await service.request({ action: 'publishNow', platform: 'xiaohongshu', postId: nowPost.id, accountId: 'xhs' })
  assert.equal(value.posts.find(post => post.id === nowPost.id).status, 'unknown')
  assert.equal(calls, 2)
  await service.tick()
  assert.equal(calls, 2)
  await assert.rejects(service.request({ action: 'publishNow', platform: 'xiaohongshu', postId: nowPost.id, accountId: 'xhs' }), /请勿重复/)
  await service.request({ action: 'publishDesk', itemId: 'real-direct', platform: 'xiaohongshu', accountId: 'xhs' })
  assert.equal(value.posts.find(post => post.deskItemId === 'real-direct').status, 'unknown')
  assert.equal(calls, 3)
  await service.request({ action: 'scheduleDesk', itemId: 'real-item', platform: 'douyin', accountId: 'dy', scheduledAt: when })
  assert.equal(value.douyinPosts[0].status, 'scheduled')
  await service.request({ action: 'douyinCancel', postId: value.douyinPosts[0].id })
  await service.request({ action: 'douyinCancel', postId: value.douyinPosts[0].id })
  assert.equal(value.douyinPosts[0].status, 'draft')
  assert.equal(value.douyinPosts[0].scheduledAt, '')
  await service.request({ action: 'scheduleDesk', itemId: 'real-item', platform: 'douyin', accountId: 'dy', scheduledAt: when })
  value.douyinPosts[0].scheduledAt = new Date(Date.now() - 1000).toISOString()
  let submissions = 0
  service.douyin.publish = async (_account, _post, _files, submit) => { submissions++; await submit(); return { message: '请在创作中心核对' } }
  await service.tick()
  assert.equal(submissions, 1)
  assert.equal(value.douyinPosts[0].status, 'unknown')
  await service.tick()
  assert.equal(submissions, 1)
})

test('发布读取工作区中的最新入库文案，定时草稿保留自己的快照和标签',async t=>{
  const root=await mkdtemp(path.join(tmpdir(),'content-publisher-')),workspace=new WorkspaceStore(root)
  const store=new Store(root).useWorkspace(workspace)
  t.after(async()=>{workspace.close();await rm(root,{recursive:true,force:true})})
  await store.read();await writeFile(path.join(store.filesDir,'finished.mp4'),'local finished work')
  await store.mutate('AI 入库',state=>{state.items=[{id:'library-entry',title:'AI 标题',body:'可编辑的发布正文',tags:['电影感'],kind:'video',status:'draft',media:{src:'media-desk/files/finished.mp4'},contentEntry:{kind:'video',revision:1}}]})
  let revision=0,value={accounts:[],posts:[],douyinAccounts:[{id:'dy',name:'测试账号'}],douyinPosts:[]},cleanup
  const settings={writable:true,describe:()=>[{ns:'xiaohongshu-workspace',value,revision}],async mutate(_ns,ops,expected){assert.equal(revision,expected);value={...value,...Object.fromEntries(ops.map(op=>[op.path[0],op.value]))};revision++}}
  const service=new XiaohongshuService({settings,reflect:{provide(){}},effect(fn){cleanup=fn()},invocation:{peer:{principal:{kind:'owner'}}},get(name){return name === 'deepOperationContent' ? {store} : {dir:root}}})
  t.after(()=>cleanup())
  const scheduledAt=new Date(Date.now()+3600000).toISOString()
  await service.request({action:'scheduleDesk',itemId:'library-entry',platform:'douyin',accountId:'dy',scheduledAt})
  assert.equal(value.douyinPosts.length,1);assert.equal(value.douyinPosts[0].title,'AI 标题')
  assert.equal(value.douyinPosts[0].body,'可编辑的发布正文\n\n#电影感')
  assert.equal(value.douyinPosts[0].status,'scheduled')
  await store.mutate('手动编辑',state=>{state.items[0].title='入库文案的新标题'})
  assert.equal(value.douyinPosts[0].title,'AI 标题','排期文案不被来源修改悄悄替换')
  await service.request({action:'scheduleDesk',itemId:'library-entry',platform:'douyin',accountId:'dy',scheduledAt})
  assert.equal(value.douyinPosts.length,1)
  let submissions=0
  service.douyin.publish=async(_account,_post,_files,submit)=>{submissions++;await submit();return {message:'已提交，待核实'}}
  value.douyinPosts[0].scheduledAt=new Date(Date.now()-1000).toISOString()
  await service.tick();await service.tick()
  assert.equal(submissions,1);assert.equal(value.douyinPosts[0].status,'unknown')
})
