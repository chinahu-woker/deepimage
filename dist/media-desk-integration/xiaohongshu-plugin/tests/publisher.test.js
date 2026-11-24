import test from 'node:test'
import assert from 'node:assert/strict'
import fs, { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { XiaohongshuService, isPublicIPv4, validateTitle } from '../src/publisher.js'

function harness(profileDir = '/tmp') {
  let revision = 1
  let value = { accounts: [{ id: 'account-1', name: '测试账号' }], posts: [{ id: 'post-1', accountId: 'account-1', title: '标题', body: '正文', imageAttachment: '{"attachmentId":"img","mediaType":"image/png"}', status: 'draft' }] }
  const settings = { writable: true, describe: () => [{ ns: 'xiaohongshu-workspace', value, revision }], async mutate(_ns, [op], expected) { assert.equal(expected, revision); value = { ...value, [op.path[0]]: op.value }; revision++ } }
  let cleanup
  const ctx = { settings, reflect: { provide() {} }, effect(fn) { cleanup = fn() }, invocation: { peer: { principal: { kind: 'owner' } } }, get(name) { return name === 'attachments' ? { async readImage() { return { data: Buffer.from('image'), mediaType: 'image/png' } } } : { dir: profileDir } } }
  const service = new XiaohongshuService(ctx)
  return { service, get post() { return value.posts[0] }, cleanup: () => cleanup() }
}

test('Windows 会话目录被占用时，只有登录文件确认清空才返回成功', async t => {
  const root = await mkdtemp(path.join(tmpdir(), 'xhs-locked-session-'))
  const h = harness(root)
  t.after(async () => { await h.cleanup(); await rm(root, { recursive: true, force: true }) })
  const account = path.join(root, 'xiaohongshu-mcp', 'accounts', 'account-1')
  const cookies = path.join(account, 'cookies.json')
  await mkdir(account, { recursive: true })
  await writeFile(cookies, 'test-session')
  let cookieLocked = true
  const realRm = fs.rm
  const mocked = t.mock.method(fs, 'rm', async (directory, options) => {
    if (directory === account || (cookieLocked && directory === cookies)) {
      assert.ok(options.maxRetries > 0)
      throw Object.assign(new Error('directory busy'), { code: 'EBUSY', path: directory })
    }
    return realRm(directory, options)
  })
  const forget = () => h.service.request({ action: 'forget', accountId: 'account-1' })
  await assert.rejects(forget, /登录文件仍被占用/)
  assert.equal(await fs.readFile(cookies, 'utf8'), 'test-session')
  assert.equal(h.service.awaitingLogin.has('xiaohongshu:account-1'), false)
  cookieLocked = false
  assert.match((await forget()).message, /清除本机登录会话/)
  assert.deepEqual(await fs.readdir(account), [])
  assert.equal(h.service.awaitingLogin.has('xiaohongshu:account-1'), true)
  mocked.mock.restore()
})

test('定时任务保存后可取消，取消后不会按旧快照发布', async t => {
  const h = harness(); t.after(h.cleanup)
  const future = new Date(Date.now() + 60000).toISOString()
  await h.service.schedule('post-1', future)
  assert.equal(h.post.status, 'scheduled')
  await h.service.request({ action: 'cancel', postId: 'post-1' })
  await assert.rejects(h.service.publish('post-1', future), /更改或取消/)
  assert.equal(h.post.status, 'draft')
})

test('提交后无法确认结果时禁止自动重发', async t => {
  const h = harness(); t.after(h.cleanup)
  h.service.upstream.instance = async () => ({})
  h.service.upstream.call = async () => { throw new Error('timeout') }
  await assert.rejects(h.service.publish('post-1'), /未能确认结果/)
  assert.equal(h.post.status, 'unknown')
  await assert.rejects(h.service.publish('post-1'), /请勿重复发布/)
})

test('公开图片地址校验拒绝本机和内网地址', () => {
  for (const ip of ['127.0.0.1', '10.1.2.3', '192.168.1.1', '172.16.0.1', '169.254.169.254', '::1']) assert.equal(isPublicIPv4(ip), false)
  assert.equal(isPublicIPv4('8.8.8.8'), true)
})

test('扫码登录通过插件返回二维码，并在原页面检查登录状态', async t => {
  const h = harness(); t.after(h.cleanup)
  let signedIn = false
  h.service.upstream.call = async (_id, name) => name === 'get_login_qrcode' ? { content: [{ type: 'image', mimeType: 'image/png', data: Buffer.from('qr').toString('base64') }] } : { content: [{ type: 'text', text: signedIn ? '✅ 已登录' : '❌ 未登录' }] }
  const result = await h.service.login('account-1')
  assert.match(result.qrImage, /^data:image\/png;base64,/)
  assert.equal((await h.service.status('account-1')).loggedIn, false)
  signedIn = true
  assert.equal((await h.service.status('account-1')).loggedIn, true)
})

test('小红书服务错误原样返回，不尝试绕过', async t => {
  const h = harness(); t.after(h.cleanup)
  h.service.upstream.call = async () => { throw new Error('小红书网络风险 300012') }
  await assert.rejects(h.service.login('account-1'), /网络风险 300012/)
})

test('上游工具按指定账号发现和调用，阻止跨账号误用', async t => {
  const h = harness(); t.after(h.cleanup)
  h.service.upstream.list = async id => ({ tools: [{ name: 'search_feeds', inputSchema: { type: 'object' }, id }] })
  h.service.upstream.call = async (id, name, args) => ({ content: [{ type: 'text', text: `${id}:${name}:${args.keyword}` }] })
  assert.equal((await h.service.capabilities('account-1'))[0].name, 'search_feeds')
  assert.equal((await h.service.invoke('account-1', 'search_feeds', { keyword: '咖啡' })).content[0].text, 'account-1:search_feeds:咖啡')
  await assert.rejects(h.service.invoke('missing', 'search_feeds', {}), /账号不存在/)
})

test('账号详情按选中账号读取主页和笔记，不混用账号会话', async t => {
  const h = harness(); t.after(h.cleanup)
  const calls = []
  h.service.upstream.call = async (id, name, args) => {
    calls.push({ id, name, args })
    return { content: [{ type: 'text', text: JSON.stringify({ userBasicInfo: { nickname: '小红书用户', redId: 'abc' }, interactions: [{ type: 'fans', name: '粉丝', count: '12' }], feeds: [{ id: 'note1', noteCard: { displayTitle: '测试笔记', interactInfo: { likedCount: '3' } } }] }) }] }
  }
  const result = await h.service.request({ action: 'profile', accountId: 'account-1' })
  assert.deepEqual(calls, [{ id: 'account-1', name: 'get_my_profile', args: { tab: 'note' } }])
  assert.equal(result.profile.feeds[0].noteCard.interactInfo.likedCount, '3')
  await assert.rejects(h.service.request({ action: 'profile', accountId: 'missing' }), /账号不存在/)
  h.service.upstream.call = async () => ({ content: [{ type: 'text', text: '登录失效' }] })
  await assert.rejects(h.service.request({ action: 'profile', accountId: 'account-1' }), /检查登录状态/)
})

test('账号详情区分空登录会话与主页读取超时', async t => {
  const dir = await mkdtemp(path.join(tmpdir(), 'xhs-profile-test-'))
  const h = harness(dir)
  t.after(async () => { h.cleanup(); await rm(dir, { recursive: true, force: true }) })
  const account = path.join(dir, 'xiaohongshu-mcp', 'accounts', 'account-1')
  await mkdir(account, { recursive: true })
  await writeFile(path.join(account, 'cookies.json'), JSON.stringify({ version: 2, cookies: [] }))
  let calls = 0
  h.service.upstream.call = async () => { calls++; throw new Error('context deadline exceeded') }
  await assert.rejects(h.service.profile('account-1'), /尚未保存登录会话/)
  assert.equal(calls, 0)
  await writeFile(path.join(account, 'cookies.json'), JSON.stringify({ version: 2, cookies: [{ name: 'example' }] }))
  await assert.rejects(h.service.profile('account-1'), /读取小红书主页超时/)
  assert.equal(calls, 1)
})

test('账号状态检测区分未登录、已登录和账号忙碌', async t => {
  const dir = await mkdtemp(path.join(tmpdir(), 'xhs-status-test-'))
  const h = harness(dir)
  t.after(async () => { h.cleanup(); await rm(dir, { recursive: true, force: true }) })
  assert.equal((await h.service.request({ action: 'accountStatusXiaohongshu', accountId: 'account-1' })).authState, 'offline')
  const account = path.join(dir, 'xiaohongshu-mcp', 'accounts', 'account-1')
  await mkdir(account, { recursive: true })
  await writeFile(path.join(account, 'cookies.json'), JSON.stringify({ cookies: [{ name: 'example' }] }))
  h.service.upstream.call = async () => ({ content: [{ type: 'text', text: '已登录' }] })
  assert.equal((await h.service.request({ action: 'accountStatusXiaohongshu', accountId: 'account-1' })).authState, 'online')
  h.service.activeAccounts.add('account-1')
  assert.equal((await h.service.request({ action: 'accountStatusXiaohongshu', accountId: 'account-1' })).authState, 'unknown')
})

test('对话发布使用选中账号与已保存图片，并保留待确认状态', async t => {
  const h = harness(); t.after(h.cleanup)
  const calls = []
  h.service.upstream.instance = async id => { assert.equal(id, 'account-1') }
  h.service.upstream.call = async (id, name, args) => {
    const { readFile } = await import('node:fs/promises')
    calls.push({ id, name, title: args.title, content: args.content, image: (await readFile(args.images[0])).toString() })
    return { content: [{ type: 'text', text: '已提交' }] }
  }
  const result = await h.service.publish('post-1')
  assert.deepEqual(calls, [{ id: 'account-1', name: 'publish_content', title: '标题', content: '正文', image: 'image' }])
  assert.match(result.message, /创作中心确认/)
  assert.equal(h.post.status, 'unknown')
  await assert.rejects(h.service.publish('post-1'), /请勿重复发布/)
})

test('小红书可选同平台账号发布和定时，拒绝无效账号', async t => {
  const h = harness(); t.after(h.cleanup)
  h.service.descriptor().value.accounts.push({ id: 'account-2', name: '另一个账号' })
  const when = new Date(Date.now() + 60000).toISOString()
  await assert.rejects(h.service.request({ action: 'schedule', postId: 'post-1', scheduledAt: when, accountId: 'other-platform' }), /账号不存在/)
  await h.service.request({ action: 'schedule', postId: 'post-1', scheduledAt: when, accountId: 'account-2' })
  assert.equal(h.post.accountId, 'account-2')
  await h.service.request({ action: 'cancel', postId: 'post-1' })
  h.service.upstream.instance = async () => ({})
  h.service.upstream.call = async id => { assert.equal(id, 'account-1'); return { content: [{ type: 'text', text: '已提交' }] } }
  await h.service.request({ action: 'publish', postId: 'post-1', accountId: 'account-1' })
  assert.equal(h.post.accountId, 'account-1')
  assert.equal(h.post.status, 'unknown')
})

test('发布前按平台规则检查标题，避免把确定失败误报为待确认', async t => {
  const h = harness(); t.after(h.cleanup)
  assert.doesNotThrow(() => validateTitle('中'.repeat(20)))
  assert.doesNotThrow(() => validateTitle('a'.repeat(40)))
  assert.throws(() => validateTitle('中'.repeat(21)), /标题超出/)
  h.post.title = '中'.repeat(21)
  let called = false
  h.service.upstream.call = async () => { called = true }
  await assert.rejects(h.service.publish('post-1'), /标题超出/)
  assert.equal(called, false)
  assert.equal(h.post.status, 'draft')
})
