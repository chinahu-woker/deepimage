import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { XiaohongshuService } from '../src/publisher.js'
import { DouyinBrowser, validateMedia } from '../src/douyin-browser.js'

function harness(root, file) {
  let revision = 1
  let value = { accounts: [{ id: 'xhs', name: '小红书' }], posts: [{ id: 'xhs-post', accountId: 'xhs', title: '原有草稿' }], douyinAccounts: [{ id: 'a', name: '一号' }, { id: 'b', name: '二号' }], douyinPosts: [{ id: 'd1', accountId: 'b', kind: 'image', title: '测试标题', body: '正文', mediaPaths: file, status: 'draft' }] }
  const settings = { writable: true, describe: () => [{ ns: 'xiaohongshu-workspace', value, revision }], async mutate(_ns, [op], expected) { assert.equal(expected, revision); value = { ...value, [op.path[0]]: op.value }; revision++ } }
  let cleanup
  const ctx = { settings, reflect: { provide() {} }, effect(fn) { cleanup = fn() }, invocation: { peer: { principal: { kind: 'owner' } } }, get: name => name === 'profileContext' ? { dir: root } : undefined }
  const service = new XiaohongshuService(ctx)
  return { service, get value() { return value }, cleanup: () => cleanup() }
}

test('图文发布使用指定账号，提交前持久化状态，结果待确认禁止重发', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'douyin-test-')); t.after(() => rm(root, { recursive: true, force: true }))
  const file = path.join(root, 'pic.png'); await writeFile(file, 'image')
  const h = harness(root, file); t.after(h.cleanup)
  h.service.douyin.publish = async (id, post, files, submit) => { assert.equal(id, 'b'); assert.equal(h.value.douyinPosts[0].status, 'preparing'); assert.equal(files[0], file); await submit(); assert.equal(h.value.douyinPosts[0].status, 'publishing'); return { message: '请在创作中心核对' } }
  const out = await h.service.publishDouyin('d1')
  assert.match(out.message, /核对/); assert.equal(h.value.douyinPosts[0].status, 'unknown'); assert.equal(h.value.posts[0].title, '原有草稿')
  await assert.rejects(h.service.publishDouyin('d1'), /无法再次发布/)
})

test('提交后失败标记为待确认，提交前失败可修正重试', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'douyin-test-')); t.after(() => rm(root, { recursive: true, force: true }))
  const file = path.join(root, 'pic.png'); await writeFile(file, 'image')
  const h = harness(root, file); t.after(h.cleanup)
  h.service.douyin.publish = async (_id, _post, _files, submit) => { await submit(); throw new Error('timeout') }
  await assert.rejects(h.service.publishDouyin('d1'), /结果待确认/); assert.equal(h.value.douyinPosts[0].status, 'unknown')
  await h.service.request({ action: 'douyinReset', postId: 'd1' })
  h.service.douyin.publish = async () => { throw new Error('尚未登录') }
  await assert.rejects(h.service.publishDouyin('d1'), /尚未登录/); assert.equal(h.value.douyinPosts[0].status, 'failed')
})

test('账号隔离及素材类型校验', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'douyin-test-')); t.after(() => rm(root, { recursive: true, force: true }))
  const browser = new DouyinBrowser(root, { findBrowser: async () => 'test', launch: async dir => ({ pages: () => [{ url: () => 'about:blank' }], on() {}, close: async () => {}, dir }) })
  const a = await browser.instance('a'); const b = await browser.instance('b')
  assert.notEqual(a.context.dir, b.context.dir)
  await assert.rejects(browser.instance('../invalid'), /无效/)
  const video = path.join(root, 'v.mp4'); await writeFile(video, 'video')
  await validateMedia('video', [video]); await assert.rejects(validateMedia('image', [video]), /格式无效/)
  await browser.close()
})

test('抖音账号详情只读取选中账号，发布期间不切换该账号页面', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'douyin-profile-')); t.after(() => rm(root, { recursive: true, force: true }))
  const h = harness(root, ''); t.after(h.cleanup)
  let requested
  h.service.douyin.profile = async id => { requested = id; return { works: [{ title: '作品', metrics: [{ name: '点赞', value: '0' }] }], total: '1', complete: true } }
  const result = await h.service.request({ action: 'douyinProfile', accountId: 'b' })
  assert.equal(requested, 'b'); assert.equal(result.profile.works[0].metrics[0].value, '0')
  await assert.rejects(h.service.request({ action: 'douyinProfile', accountId: 'missing' }), /账号/)
  h.service.douyinActive.add('b')
  await assert.rejects(h.service.request({ action: 'douyinProfile', accountId: 'b' }), /正在执行/)
})

test('抖音定时任务可取消，取消后的旧任务不能发布', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'douyin-test-')); t.after(() => rm(root, { recursive: true, force: true }))
  const file = path.join(root, 'pic.png'); await writeFile(file, 'image')
  const h = harness(root, file); t.after(h.cleanup)
  const when = new Date(Date.now() + 60000).toISOString()
  await h.service.scheduleDouyin('d1', when)
  assert.equal(h.value.douyinPosts[0].status, 'scheduled')
  await h.service.request({ action: 'douyinCancel', postId: 'd1' })
  await assert.rejects(h.service.publishDouyin('d1', when), /更改或取消/)
  assert.equal(h.value.douyinPosts[0].status, 'draft')
})

test('素材分片保存并拒绝超出声明大小，已有草稿保持不变', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'douyin-test-')); t.after(() => rm(root, { recursive: true, force: true }))
  const h = harness(root, ''); t.after(h.cleanup)
  const start = await h.service.request({ action: 'douyinUploadStart', fileName: 'photo.png', fileSize: 6 })
  await h.service.request({ action: 'douyinUploadChunk', uploadId: start.uploadId, chunk: Buffer.from('abc').toString('base64') })
  await assert.rejects(h.service.request({ action: 'douyinUploadChunk', uploadId: start.uploadId, chunk: Buffer.from('too long').toString('base64') }), /长度/)
  await h.service.request({ action: 'douyinUploadChunk', uploadId: start.uploadId, chunk: Buffer.from('def').toString('base64') })
  const result = await h.service.request({ action: 'douyinUploadFinish', uploadId: start.uploadId })
  const { readFile } = await import('node:fs/promises'); assert.equal((await readFile(result.path)).toString(), 'abcdef')
  assert.equal(h.value.posts[0].title, '原有草稿')
})

for (const kind of ['image', 'video']) test(`抖音${kind === 'image' ? '图文' : '视频'}自动化只点击一次发布`, async () => {
  const events = []
  const makeLocator = selector => ({ first() { return this }, async click() { events.push(`click:${selector}`) }, async setInputFiles(files) { events.push(`files:${Array.isArray(files) ? files.length : 1}`) }, async waitFor() {}, async fill(value) { events.push(`fill:${value}`) }, async isEnabled() { return true } })
  const page = { async goto() {}, getByText: text => makeLocator(text), locator: makeLocator, getByRole: (_role, opts) => makeLocator(opts.name), async waitForURL() { events.push('navigated') } }
  const browser = new DouyinBrowser('/tmp'); browser.instance = async () => ({ page, context: {} }); browser.signedIn = async () => true
  await browser.publish('account', { kind, title: '标题', body: '正文' }, ['/tmp/sample.png'], async () => events.push('committed'))
  assert.equal(events.filter(e => e === 'click:发布').length, 1)
  assert.ok(events.indexOf('committed') < events.indexOf('click:发布'))
  assert.ok(events.includes('fill:标题')); assert.ok(events.includes('fill:正文'))
})

test('抖音登录状态只认可抖音域名的会话且需要进入创作页面', async () => {
  const browser = new DouyinBrowser('/tmp')
  const entry = { context: { async cookies() { return [{ name: 'sessionid', value: 'present', domain: '.other.example' }] } }, page: { url: () => 'https://creator.douyin.com/creator-micro/content/upload', getByText: () => ({ first: () => ({ isVisible: async () => false }) }) } }
  assert.equal(await browser.signedIn(entry), false)
  entry.context.cookies = async () => [{ name: 'sessionid', value: 'present', domain: '.douyin.com' }]
  assert.equal(await browser.signedIn(entry), true)
  entry.page.url = () => 'https://creator.douyin.com/'
  assert.equal(await browser.signedIn(entry), false)
})

test('抖音登录使用可见窗口，成功后关闭并验证独立后台会话', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'douyin-login-')); t.after(() => rm(root, { recursive: true, force: true }))
  const launches = []; let signedIn = false
  const browser = new DouyinBrowser(root, { findBrowser: async () => 'test', launch: async (_dir, options) => {
    const record = { headless: options.headless, closed: false }; launches.push(record)
    let currentUrl = 'about:blank'; let onClose
    const locator = { first() { return this }, async isVisible() { return true }, async getAttribute() { return 'data:image/png;base64,YWJj' } }
    const page = { url: () => currentUrl, async goto(url) { currentUrl = url }, locator: () => locator }
    return { pages: () => [page], on(_event, fn) { onClose = fn }, async close() { record.closed = true; onClose?.() }, async cookies() { return [] } }
  } })
  browser.signedIn = async () => signedIn
  const login = await browser.login('a'); assert.equal(login.loggedIn, false); assert.equal(launches[0].headless, false)
  signedIn = true
  const status = await browser.status('a'); assert.equal(status.loggedIn, true); assert.equal(launches[0].closed, true); assert.equal(launches[1].headless, true)
  await browser.close()
})

test('取消抖音登录关闭可见窗口并保留账号目录', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'douyin-login-')); t.after(() => rm(root, { recursive: true, force: true }))
  let closed = false
  const browser = new DouyinBrowser(root, { findBrowser: async () => 'test', launch: async () => {
    let onClose
    const locator = { first() { return this }, async isVisible() { return true }, async getAttribute() { return 'data:image/png;base64,YWJj' } }
    const page = { async goto() {}, locator: () => locator }
    return { pages: () => [page], on(_event, fn) { onClose = fn }, async close() { closed = true; onClose?.() } }
  } })
  browser.signedIn = async () => false
  await browser.login('a'); await browser.cancelLogin('a')
  assert.equal(closed, true); assert.equal(browser.loginPending.has('a'), false)
  const { stat } = await import('node:fs/promises'); assert.equal((await stat(browser.directory('a'))).isDirectory(), true)
})

test('后台登录检查处理创作中心重定向中断，但仍验证最终会话', async () => {
  const browser = new DouyinBrowser('/tmp'); let url = 'about:blank'
  const page = { url: () => url, async goto() { url = 'https://creator.douyin.com/creator-micro/content/upload'; throw new Error('net::ERR_ABORTED') }, async waitForLoadState() {} }
  browser.instance = async () => ({ visible: false, page, context: { cookies: async () => [] } })
  browser.signedIn = async () => true
  assert.equal((await browser.status('a')).loggedIn, true)
  page.goto = async () => { url = 'https://example.com/'; throw new Error('net::ERR_ABORTED') }; url = 'about:blank'
  await assert.rejects(browser.status('a'), /ERR_ABORTED/)
})
