// Ported from dreammis/social-auto-upload, MIT license, revision 3847fff01f5434a8a32829833163cd6723cabc59.
import { chromium } from 'playwright-core'
import { access, mkdir, readdir, rm, stat } from 'node:fs/promises'
import path from 'node:path'

const CREATOR = 'https://creator.douyin.com/'
const UPLOAD = `${CREATOR}creator-micro/content/upload`
const MANAGE = `${CREATOR}creator-micro/content/manage`
const QR = ['#animate_qrcode_container img[src^="data:image"]', 'div[class*="animate_qrcode_container"] img[src^="data:image"]', 'div[class*="scan_qrcode_login_content"] img[src^="data:image"]', 'img[aria-label="二维码"]']
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

export async function findBrowser(profileDir) {
  const base = path.join(profileDir, 'xiaohongshu-mcp', 'runtime', process.platform === 'darwin' ? 'Library/Caches' : 'cache', 'xiaohongshu-mcp', 'browser')
  const versions = await readdir(base).catch(() => [])
  const paths = versions.sort().reverse().map(v => path.join(base, v, ...(process.platform === 'darwin' ? ['Chromium.app', 'Contents', 'MacOS', 'Chromium'] : ['chrome.exe'])))
  if (process.platform === 'darwin') paths.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium')
  if (process.platform === 'win32') for (const key of ['PROGRAMFILES', 'PROGRAMFILES(X86)', 'LOCALAPPDATA']) if (process.env[key]) paths.push(path.join(process.env[key], 'Google', 'Chrome', 'Application', 'chrome.exe'))
  for (const file of paths) { try { await access(file); return file } catch {} }
  throw new Error('未找到可用浏览器。请先完成小红书浏览器初始化，或安装 Chrome 后重试。')
}

export class DouyinBrowser {
  constructor(profileDir, options = {}) { this.root = path.join(profileDir, 'douyin-sessions'); this.profileDir = profileDir; this.entries = new Map(); this.launching = new Map(); this.finishing = new Map(); this.loginPending = new Set(); this.launch = options.launch || chromium.launchPersistentContext.bind(chromium); this.findBrowser = options.findBrowser || findBrowser }
  directory(id) { if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(id)) throw new Error('账号标识无效。'); return path.join(this.root, id) }
  async instance(id, visible = false) {
    if (this.entries.has(id)) return this.entries.get(id)
    if (this.launching.has(id)) return this.launching.get(id)
    const pending = (async () => {
      const dir = this.directory(id); await mkdir(dir, { recursive: true, mode: 0o700 })
      const executablePath = await this.findBrowser(this.profileDir)
      const context = await this.launch(dir, { executablePath, headless: !visible, viewport: { width: 1280, height: 900 }, args: ['--disable-dev-shm-usage'] })
      const page = context.pages()[0] || await context.newPage()
      const entry = { context, page, visible }; this.entries.set(id, entry)
      context.on('close', () => { if (this.entries.get(id) === entry) this.entries.delete(id) })
      return entry
    })()
    this.launching.set(id, pending)
    try { return await pending } finally { this.launching.delete(id) }
  }
  async signedIn(entry) {
    const cookies = await entry.context.cookies()
    if (!cookies.some(c => c.name === 'sessionid' && c.value && /(^|\.)douyin\.com$/.test(c.domain))) return false
    const url = entry.page.url()
    if (!url.startsWith(`${CREATOR}creator-micro/`)) return false
    for (const label of ['扫码登录', '手机号登录', '二维码失效']) if (await entry.page.getByText(label, { exact: true }).first().isVisible().catch(() => false)) return false
    return true
  }
  async login(id) {
    const pending = this.launching.get(id); if (pending) await pending
    const existing = this.entries.get(id)
    if (existing && !existing.visible) { await existing.context.close(); if (this.entries.get(id) === existing) this.entries.delete(id) }
    const entry = await this.instance(id, true); const page = entry.page
    this.loginPending.add(id)
    await page.goto(CREATOR, { waitUntil: 'domcontentloaded', timeout: 90000 })
    if (await this.signedIn(entry)) return this.finishLogin(id, entry)
    const deadline = Date.now() + 10000
    while (Date.now() < deadline) {
      if (await this.signedIn(entry)) return this.finishLogin(id, entry)
      for (const selector of QR) {
        const locator = page.locator(selector).first()
        if (await locator.isVisible().catch(() => false)) {
          const data = await locator.getAttribute('src')
          if (data && /^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(data) && data.length < 2_000_000) return { loggedIn: false, qrImage: data, message: '请在打开的浏览器窗口扫码并完成验证。' }
          const image = await locator.screenshot({ type: 'png' })
          return { loggedIn: false, qrImage: `data:image/png;base64,${image.toString('base64')}`, message: '请在打开的浏览器窗口扫码并完成验证。' }
        }
      }
      await sleep(500)
    }
    return { loggedIn: false, message: '请在打开的浏览器窗口完成抖音登录和验证。' }
  }
  async finishLogin(id, entry) {
    if (this.finishing.has(id)) return this.finishing.get(id)
    const pending = this.finishLoginOnce(id, entry)
    this.finishing.set(id, pending)
    try { return await pending } finally { this.finishing.delete(id) }
  }
  async finishLoginOnce(id, entry) {
    this.loginPending.delete(id)
    await entry.context.close()
    if (this.entries.get(id) === entry) this.entries.delete(id)
    try {
      const background = await this.instance(id)
      await background.page.goto(UPLOAD, { waitUntil: 'domcontentloaded', timeout: 90000 })
      if (await this.signedIn(background)) return { loggedIn: true, message: '抖音登录成功，后台会话已验证。' }
    } catch {}
    return { loggedIn: false, loginComplete: true, message: '浏览器已完成登录，但后台会话尚未验证成功，请检查登录状态。' }
  }
  async status(id) {
    if (this.finishing.has(id)) return this.finishing.get(id)
    if (this.loginPending.has(id) && !this.entries.has(id) && !this.launching.has(id)) { this.loginPending.delete(id); return { loggedIn: false, loginClosed: true, message: '登录窗口已关闭，请重新登录。' } }
    const entry = await this.instance(id)
    const cookies = await entry.context.cookies()
    const hasSession = cookies.some(c => c.name === 'sessionid' && c.value && /(^|\.)douyin\.com$/.test(c.domain))
    if (!entry.visible && (entry.page.url() === 'about:blank' || (hasSession && !entry.page.url().startsWith(`${CREATOR}creator-micro/`)))) {
      try { await entry.page.goto(UPLOAD, { waitUntil: 'domcontentloaded', timeout: 90000 }) }
      catch (error) {
        // The creator site can replace the initial navigation with its own redirect.
        // Only tolerate that specific interruption; signedIn still verifies the final page and session.
        if (!String(error?.message).includes('net::ERR_ABORTED')) throw error
        await entry.page.waitForLoadState('domcontentloaded', { timeout: 30000 })
        if (!entry.page.url().startsWith(CREATOR)) throw error
      }
    }
    const loggedIn = await this.signedIn(entry)
    if (loggedIn && entry.visible) return this.finishLogin(id, entry)
    if (!loggedIn) {
      const needsVerification = await entry.page.locator('input[placeholder*="验证码"], input[placeholder*="短信"]').first().isVisible().catch(() => false)
      const expired = await entry.page.getByText('二维码失效', { exact: true }).first().isVisible().catch(() => false)
      let qrVisible = false
      for (const selector of QR) if (await entry.page.locator(selector).first().isVisible().catch(() => false)) { qrVisible = true; break }
      if (needsVerification && !qrVisible) return { loggedIn: false, message: '抖音要求额外验证，请在打开的浏览器窗口完成验证。' }
      if (expired) return { loggedIn: false, message: '二维码已失效，请刷新后重新扫码。' }
    }
    return { loggedIn, message: loggedIn ? '抖音账号已登录。' : '尚未登录或需要完成平台验证。' }
  }
  async publish(id, post, files, onSubmit = () => {}) {
    const entry = await this.instance(id); const page = entry.page
    if (entry.visible) throw new Error('该账号正在登录，请完成或取消登录后再发布。')
    await page.goto(UPLOAD, { waitUntil: 'domcontentloaded', timeout: 90000 })
    if (!await this.signedIn(entry)) throw new Error('抖音登录已失效或需要验证，请先登录。')
    if (post.kind === 'image') {
      await page.getByText('发布图文', { exact: true }).first().click({ timeout: 30000 })
      await page.locator("div[class^='container'] input[accept*='image']").first().setInputFiles(files, { timeout: 30000 })
      await page.waitForURL('**/creator-micro/content/post/image?**', { timeout: 120000 })
    } else {
      await page.locator("input.upload-btn-input, div[class^='container'] input[type='file']").first().setInputFiles(files[0], { timeout: 30000 })
      await page.waitForURL(/creator-micro\/content\/(publish|post\/video)/, { timeout: 180000 })
    }
    const title = page.locator('input[placeholder*="作品标题"]').first()
    await title.waitFor({ state: 'visible', timeout: 120000 }); await title.fill(post.title)
    const body = page.locator('div.zone-container[contenteditable="true"]').first()
    await body.waitFor({ state: 'visible', timeout: 30000 }); await body.fill(post.body)
    if (post.kind === 'video') await page.locator('[class^="long-card"] div:has-text("重新上传")').first().waitFor({ state: 'visible', timeout: 300000 })
    const button = page.getByRole('button', { name: '发布', exact: true }).first()
    await button.waitFor({ state: 'visible', timeout: 30000 })
    if (!await button.isEnabled()) throw new Error('发布按钮不可用，请检查抖音要求的字段或验证。')
    await onSubmit()
    await button.click({ timeout: 30000 })
    try { await page.waitForURL('**/creator-micro/content/manage**', { timeout: 30000 }); return { submitted: true, message: '抖音页面已跳转到作品管理，请在创作中心核对发布与审核状态。' } }
    catch { return { submitted: true, message: '发布请求已提交，未能确认最终结果，请在创作中心核对。' } }
  }
  async profile(id) {
    const entry = await this.instance(id)
    if (entry.visible) throw new Error('请先完成或取消抖音登录。')
    const page = await entry.context.newPage()
    try {
      await page.goto(MANAGE, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(async error => {
        if (!String(error?.message).includes('net::ERR_ABORTED')) throw error
        await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
      })
      if (!await this.signedIn({ context: entry.context, page })) throw new Error('抖音登录已失效或需要验证，请先登录。')
      await page.waitForFunction(() => document.querySelector('[class*="video-card-content-"]') || /没有更多作品|暂无作品|还没有作品/.test(document.body.innerText), null, { timeout: 30000 }).catch(() => { throw new Error('作品列表尚未加载完成，请刷新重试。') })
      let previousCount = -1; let unchanged = 0
      for (let i = 0; i < 15; i++) {
        const state = await page.evaluate(() => {
          const cards = document.querySelectorAll('[class*="video-card-content-"]')
          if (/没有更多作品/.test(document.body.innerText)) return { count: cards.length, done: true }
          for (const el of document.querySelectorAll('*')) if (el.scrollHeight > el.clientHeight + 100 && ['auto', 'scroll'].includes(getComputedStyle(el).overflowY)) el.scrollTop = el.scrollHeight
          window.scrollTo(0, document.body.scrollHeight)
          return { count: cards.length, done: false }
        })
        if (state.done || unchanged >= 2) break
        unchanged = state.count === previousCount ? unchanged + 1 : 0; previousCount = state.count
        await page.waitForTimeout(800)
      }
      return await page.evaluate(() => {
        const body = document.body.innerText
        const works = [...document.querySelectorAll('[class*="video-card-content-"]')].map((card, index) => {
          const lines = card.innerText.split('\n').map(line => line.trim()).filter(Boolean)
          const titleArea = card.querySelector('[class*="info-title-operation-"]')
          const title = (titleArea?.innerText || '').split('\n')[0]?.trim() || '无标题作品'
          const labels = ['播放', '点赞', '评论', '分享', '收藏', '弹幕', '封面点击率', '平均播放占比', '吸粉量']
          const metrics = labels.flatMap(label => { const i = lines.indexOf(label); return i >= 0 && lines[i + 1] ? [{ name: label, value: lines[i + 1] }] : [] })
          const date = lines.find(line => /\d{4}年\d{1,2}月\d{1,2}日/.test(line)) || ''
          const duration = lines.find(line => /^\d{1,2}:\d{2}(?::\d{2})?$/.test(line)) || ''
          const status = lines.find(line => /^(已发布|审核中|审核失败|未通过|仅自己可见)$/.test(line)) || ''
          return { id: String(index), title, date, duration, status, metrics }
        })
        const total = body.match(/作品\s*[（(]\s*(\d+)\s*[）)]/)?.[1] ?? null
        return { works, total, complete: /没有更多作品|暂无作品|还没有作品/.test(body) || (total !== null && works.length >= Number(total)) }
      })
    } finally { await page.close().catch(() => {}) }
  }
  async cancelLogin(id) { const pending = this.launching.get(id); if (pending) await pending.catch(() => {}); this.loginPending.delete(id); const entry = this.entries.get(id); if (entry?.visible) { await entry.context.close(); if (this.entries.get(id) === entry) this.entries.delete(id) } }
  async forget(id) { const pending = this.launching.get(id); if (pending) await pending.catch(() => {}); this.loginPending.delete(id); const entry = this.entries.get(id); if (entry) { this.entries.delete(id); await entry.context.close() }; await rm(this.directory(id), { recursive: true, force: true }) }
  async close() { await Promise.allSettled([...this.entries.values()].map(entry => entry.context.close())); this.entries.clear() }
}

export async function validateMedia(kind, files) {
  if (!Array.isArray(files) || (kind === 'image' ? files.length < 1 || files.length > 35 : files.length !== 1)) throw new Error(kind === 'image' ? '请选择 1 至 35 张图片。' : '请选择一个视频文件。')
  const allowed = kind === 'image' ? ['.jpg', '.jpeg', '.png', '.webp'] : ['.mp4', '.mov']
  for (const file of files) {
    if (typeof file !== 'string' || !path.isAbsolute(file) || !allowed.includes(path.extname(file).toLowerCase())) throw new Error('素材路径或格式无效。')
    const info = await stat(file).catch(() => null)
    if (!info?.isFile() || info.size === 0 || info.size > (kind === 'image' ? 20 * 1024 * 1024 : 2 * 1024 * 1024 * 1024)) throw new Error('素材不存在、为空或超过大小限制。')
  }
}
