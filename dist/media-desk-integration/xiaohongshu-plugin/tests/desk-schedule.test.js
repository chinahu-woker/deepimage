import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { Store } from '../../media-desk/src/store.js'
import { XiaohongshuService } from '../src/publisher.js'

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
  value.douyinPosts[0].scheduledAt = new Date(Date.now() - 1000).toISOString()
  let submissions = 0
  service.douyin.publish = async (_account, _post, _files, submit) => { submissions++; await submit(); return { message: '请在创作中心核对' } }
  await service.tick()
  assert.equal(submissions, 1)
  assert.equal(value.douyinPosts[0].status, 'unknown')
  await service.tick()
  assert.equal(submissions, 1)
})
