import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile, readFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import vm from 'node:vm'
import { XiaohongshuService } from '../src/publisher.js'
import { DouyinBrowser, validateMedia } from '../src/douyin-browser.js'

import { LocalSecretBox } from '../../src/secret-box.js'
const makeBrowser = (root, options = {}) => new DouyinBrowser(root, { secrets: new LocalSecretBox({ keyProvider: async () => Buffer.alloc(32, 9) }), ...options })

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

test('抖音定时和发布均使用本次所选账号，拒绝跨平台账号', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'douyin-account-test-')); t.after(() => rm(root, { recursive: true, force: true }))
  const file = path.join(root, 'pic.png'); await writeFile(file, 'image')
  const h = harness(root, file); t.after(h.cleanup)
  const when = new Date(Date.now() + 60000).toISOString()
  await assert.rejects(h.service.request({ action: 'douyinSchedule', postId: 'd1', scheduledAt: when, accountId: 'xhs' }), /抖音账号不存在/)
  await h.service.request({ action: 'douyinSchedule', postId: 'd1', scheduledAt: when, accountId: 'a' })
  assert.equal(h.value.douyinPosts[0].accountId, 'a')
  await h.service.request({ action: 'douyinCancel', postId: 'd1' })
  h.service.douyin.publish = async (id, post, _files, submit) => { assert.equal(id, 'b'); assert.equal(post.accountId, 'b'); await submit(); return { message: '已提交' } }
  await h.service.request({ action: 'douyinPublish', postId: 'd1', accountId: 'b' })
  assert.equal(h.value.douyinPosts[0].accountId, 'b')
  assert.equal(h.value.douyinPosts[0].status, 'unknown')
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

test('相同内容的待确认任务会阻止新草稿重复发布', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'douyin-test-')); t.after(() => rm(root, { recursive: true, force: true }))
  const file = path.join(root, 'pic.png'); await writeFile(file, 'image')
  const h = harness(root, file); t.after(h.cleanup)
  h.value.douyinPosts.push({ ...h.value.douyinPosts[0], id: 'previous', status: 'unknown' })
  let called = false; h.service.douyin.publish = async () => { called = true }
  await assert.rejects(h.service.publishDouyin('d1'), /相同内容已有发布结果待确认/)
  assert.equal(called, false); assert.equal(h.value.douyinPosts[0].status, 'draft')
})

test('账号隔离及素材类型校验', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'douyin-test-')); t.after(() => rm(root, { recursive: true, force: true }))
  const browser = makeBrowser(root, { findBrowser: async () => 'test', launch: async dir => ({ pages: () => [{ url: () => 'about:blank' }], on() {}, close: async () => {}, cookies: async () => [], dir }) })
  const a = await browser.instance('a'); const b = await browser.instance('b')
  assert.notEqual(a.context.dir, b.context.dir)
  await assert.rejects(browser.instance('../invalid'), /无效/)
  const video = path.join(root, 'v.mp4'); await writeFile(video, 'video')
  await validateMedia('video', [video]); await assert.rejects(validateMedia('image', [video]), /格式无效/)
  await browser.close()
})

test('浏览器资料被占用时提示关闭占用窗口，不删除账号资料且可重试', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'douyin-locked-')); t.after(() => rm(root, { recursive: true, force: true }))
  let blocked = true
  const browser = makeBrowser(root, { findBrowser: async () => 'test', launch: async () => {
    if (blocked) throw new Error('browserType.launchPersistentContext: Failed to create a ProcessSingleton: SingletonLock: File exists')
    return { pages: () => [{ url: () => 'about:blank' }], on() {}, async close() {}, async cookies() { return [] } }
  } })
  const { mkdir, readFile } = await import('node:fs/promises')
  await mkdir(browser.directory('a'), { recursive: true }); await writeFile(path.join(browser.directory('a'), 'saved-data'), 'preserve')
  await assert.rejects(browser.instance('a', true), /浏览器会话正被其他窗口或 Harness 实例使用/)
  assert.equal(await readFile(path.join(browser.directory('a'), 'saved-data'), 'utf8'), 'preserve')
  blocked = false
  assert.ok(await browser.instance('a', true))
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

test('未来的定时任务可手动立即发布，成功提交后不重复发送', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'douyin-now-test-')); t.after(() => rm(root, { recursive: true, force: true }))
  const file = path.join(root, 'pic.png'); await writeFile(file, 'image')
  const h = harness(root, file); t.after(h.cleanup)
  await h.service.scheduleDouyin('d1', new Date(Date.now() + 60000).toISOString())
  let calls = 0
  h.service.douyin.publish = async (_id, _post, _files, submit) => { calls++; await submit(); return { message: '请在创作中心核对' } }
  await h.service.request({ action: 'publishNow', platform: 'douyin', postId: 'd1', accountId: 'b' })
  assert.equal(h.value.douyinPosts[0].status, 'unknown')
  await h.service.tick()
  assert.equal(calls, 1)
  await assert.rejects(h.service.request({ action: 'publishNow', platform: 'douyin', postId: 'd1', accountId: 'b' }), /无法再次发布/)
  await h.service.request({ action: 'douyinConfirm', postId: 'd1' })
  assert.ok(h.value.douyinPosts[0].publishedAt)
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
  const makeLocator = selector => ({ first() { return this }, async all() { return [] }, async click() { events.push(`click:${selector}`) }, async setInputFiles(files) { events.push(`files:${Array.isArray(files) ? files.length : 1}`) }, async waitFor() {}, async fill(value) { events.push(`fill:${value}`) }, async isEnabled() { return true } })
  const page = { async goto() {}, getByText: text => makeLocator(text), locator: makeLocator, getByRole: (_role, opts) => makeLocator(opts.name), async waitForURL() { events.push('navigated') }, async waitForFunction(_fn, expected) { assert.equal(expected, 1); events.push('images-ready') } }
  const browser = makeBrowser('/tmp'); browser.instance = async () => ({ page, context: {} }); browser.signedIn = async () => true
  await browser.publish('account', { kind, title: '标题', body: '正文' }, ['/tmp/sample.png'], async () => events.push('committed'))
  assert.equal(events.filter(e => e === 'click:发布').length, 1)
  assert.ok(events.indexOf('committed') < events.indexOf('click:发布'))
  if (kind === 'image') assert.ok(events.indexOf('images-ready') < events.indexOf('committed'))
  assert.ok(events.includes('fill:标题')); assert.ok(events.includes('fill:正文'))
})

test('发布页校验提示阻止点击，点击后无跳转时报告未确认原因', async () => {
  let phase = 'before'; let clicked = 0; let navigations = 0
  const issue = { async isVisible() { return true }, async innerText() { return '请等待图片上传完成' } }
  const locator = selector => ({ first() { return this }, async all() { return phase === 'none' ? [] : [issue] }, async click() { if (selector === '发布') { clicked++; phase = 'after' } }, async setInputFiles() {}, async waitFor() {}, async fill() {}, async isEnabled() { return true } })
  const page = { async goto() {}, getByText: locator, locator, getByRole: (_role, opts) => locator(opts.name), async waitForFunction() {}, async waitForURL() { if (++navigations > 1) throw new Error('timeout') } }
  const browser = makeBrowser('/tmp'); browser.instance = async () => ({ page, context: {} }); browser.signedIn = async () => true
  await assert.rejects(browser.publish('a', { kind: 'image', title: '标题', body: '正文' }, ['/tmp/test.png']), /请等待图片上传完成/)
  assert.equal(clicked, 0)
  phase = 'none'; navigations = 0
  const result = await browser.publish('a', { kind: 'image', title: '标题', body: '正文' }, ['/tmp/test.png'])
  assert.equal(clicked, 1); assert.equal(result.submitted, null); assert.match(result.message, /请等待图片上传完成/); assert.match(result.message, /无法确认/)
})

test('图片未上传完成时不点击发布且不进入待确认状态', async () => {
  let submitted = false; let clicked = false
  const locator = { first() { return this }, async click() { clicked = true }, async setInputFiles() {} }
  const page = { async goto() {}, getByText() { return locator }, locator() { return locator }, async waitForURL() {}, async waitForFunction() { throw new Error('timeout') } }
  const browser = makeBrowser('/tmp'); browser.instance = async () => ({ page, context: {} }); browser.signedIn = async () => true
  await assert.rejects(browser.publish('a', { kind: 'image', title: '标题', body: '正文' }, ['/tmp/test.png'], () => { submitted = true }), /图片尚未全部上传完成/)
  assert.equal(submitted, false); assert.equal(clicked, true) // Only the initial “发布图文” tab was clicked.
})

test('图片就绪检查要求每张缩略图是加载成功的远端图片', async () => {
  let evaluated = false
  const locator = { first() { return this }, async click() {}, async setInputFiles() {}, async waitFor() {}, async fill() {}, async isEnabled() { return true }, async all() { return [] } }
  const page = { async goto() {}, getByText() { return locator }, locator() { return locator }, getByRole() { return locator }, async waitForURL() {}, async waitForFunction(predicate, count) {
    const evaluate = images => vm.runInNewContext(`(${predicate.toString()})(${count})`, { URL, document: { querySelectorAll: () => images } })
    const ready = { currentSrc: 'https://example.com/image', complete: true, naturalWidth: 800 }
    assert.equal(evaluate([ready]), false)
    assert.equal(evaluate([ready, { ...ready, currentSrc: 'blob:pending' }]), false)
    assert.equal(evaluate([ready, { ...ready, naturalWidth: 0 }]), false)
    assert.equal(evaluate([ready, ready]), true)
    evaluated = true
  } }
  const browser = makeBrowser('/tmp'); browser.instance = async () => ({ page, context: {} }); browser.signedIn = async () => true
  await browser.publish('a', { kind: 'image', title: '标题', body: '正文' }, ['/tmp/1.png', '/tmp/2.png'])
  assert.equal(evaluated, true)
})

test('抖音登录状态只认可抖音域名的会话且需要进入创作页面', async () => {
  const browser = makeBrowser('/tmp')
  const entry = { context: { async cookies() { return [{ name: 'sessionid', value: 'present', domain: '.other.example' }] } }, page: { url: () => 'https://creator.douyin.com/creator-micro/content/upload', getByText: () => ({ first: () => ({ isVisible: async () => false }) }) } }
  assert.equal(await browser.signedIn(entry), false)
  entry.context.cookies = async () => [{ name: 'sessionid', value: 'present', domain: '.douyin.com' }]
  assert.equal(await browser.signedIn(entry), true)
  entry.page.url = () => 'https://creator.douyin.com/'
  assert.equal(await browser.signedIn(entry), false)
})

test('抖音会话按账号保存和重启恢复，退出仅清除当前账号', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'douyin-session-')); t.after(() => rm(root, { recursive: true, force: true }))
  const contexts = []
  const browser = makeBrowser(root, { findBrowser: async () => 'test', launch: async dir => {
    let cookies = []
    const context = { dir, pages: () => [{ url: () => 'about:blank' }], on() {}, async close() {}, async cookies() { return cookies }, async addCookies(items) { cookies = items }, setCookies(items) { cookies = items } }
    contexts.push(context); return context
  } })
  const cookie = (value, extra = {}) => ({ name: 'sessionid', value, domain: '.douyin.com', path: '/', expires: -1, httpOnly: true, secure: true, sameSite: 'Lax', ...extra })
  const first = await browser.instance('a')
  first.context.setCookies([cookie('a-session'), cookie('not-douyin', { name: 'other', domain: '.example.com' }), cookie('expired', { name: 'expired', expires: 1 })])
  assert.equal(await browser.saveSession('a', first.context), true)
  const disk = await readFile(path.join(browser.directory('a'), 'deepoperation-session.json'), 'utf8')
  assert.doesNotMatch(disk, /a-session|not-douyin/)
  assert.equal(JSON.parse(disk).version, 2)
  const second = await browser.instance('b')
  second.context.setCookies([cookie('b-session')]); await browser.saveSession('b', second.context)
  await browser.close()
  const restarted = makeBrowser(root, { findBrowser: browser.findBrowser, launch: browser.launch })
  const restored = await restarted.instance('a')
  assert.deepEqual((await restored.context.cookies()).map(item => item.value), ['a-session'])
  assert.deepEqual((await (await restarted.instance('b')).context.cookies()).map(item => item.value), ['b-session'])
  if (process.platform !== 'win32') {
    const { stat } = await import('node:fs/promises')
    assert.equal((await stat(path.join(restarted.directory('a'), 'deepoperation-session.json'))).mode & 0o777, 0o600)
  }
  await restarted.forget('a')
  assert.deepEqual(await (await restarted.instance('a')).context.cookies(), [])
  assert.deepEqual((await (await restarted.instance('b')).context.cookies()).map(item => item.value), ['b-session'])
  await restarted.close()
})

test('抖音登录使用可见窗口，成功后关闭并验证独立后台会话', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'douyin-login-')); t.after(() => rm(root, { recursive: true, force: true }))
  const launches = []; let signedIn = false
  const browser = makeBrowser(root, { findBrowser: async () => 'test', launch: async (_dir, options) => {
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
  const browser = makeBrowser(root, { findBrowser: async () => 'test', launch: async () => {
    let onClose
    const locator = { first() { return this }, async isVisible() { return true }, async getAttribute() { return 'data:image/png;base64,YWJj' } }
    const page = { async goto() {}, locator: () => locator }
    return { pages: () => [page], on(_event, fn) { onClose = fn }, async close() { closed = true; onClose?.() }, async cookies() { return [] } }
  } })
  browser.signedIn = async () => false
  await browser.login('a'); await browser.cancelLogin('a')
  assert.equal(closed, true); assert.equal(browser.loginPending.has('a'), false)
  const { stat } = await import('node:fs/promises'); assert.equal((await stat(browser.directory('a'))).isDirectory(), true)
})

test('后台登录检查处理创作中心重定向中断，但仍验证最终会话', async () => {
  const browser = makeBrowser('/tmp'); let url = 'about:blank'
  const page = { url: () => url, async goto() { url = 'https://creator.douyin.com/creator-micro/content/upload'; throw new Error('net::ERR_ABORTED') }, async waitForLoadState() {} }
  browser.instance = async () => ({ visible: false, page, context: { cookies: async () => [] } })
  browser.signedIn = async () => true
  assert.equal((await browser.status('a')).loggedIn, true)
  page.goto = async () => { url = 'https://example.com/'; throw new Error('net::ERR_ABORTED') }; url = 'about:blank'
  await assert.rejects(browser.status('a'), /ERR_ABORTED/)
})

test('首次打开账号页不为未登录的抖音账号安装浏览器，已有会话仍会检查', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'douyin-first-use-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const h = harness(root, '')
  t.after(h.cleanup)
  let checks = 0
  h.service.douyin.status = async () => { checks++; return { loggedIn: true } }
  const status = () => h.service.request({ action: 'accountStatusDouyin', accountId: 'a' })
  assert.equal((await status()).authState, 'offline')
  const dir = h.service.douyin.directory('a')
  await mkdir(dir, { recursive: true })
  assert.equal((await status()).authState, 'offline')
  assert.equal(checks, 0)
  await mkdir(path.join(dir, 'Default'))
  assert.equal((await status()).authState, 'online')
  assert.equal(checks, 1)
})
