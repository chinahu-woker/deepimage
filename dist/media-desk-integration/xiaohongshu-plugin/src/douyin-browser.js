// Ported from dreammis/social-auto-upload, MIT license, revision 3847fff01f5434a8a32829833163cd6723cabc59.
import { findBrowser } from './account-browser.js'
import { chromium } from 'playwright-core'
import { mkdir, rm, stat, readFile, writeFile, rename } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import path from 'node:path'
import { LocalSecretBox } from '../../src/secret-box.js'

export { findBrowser }

const CREATOR = 'https://creator.douyin.com/'
const UPLOAD = `${CREATOR}creator-micro/content/upload`
const MANAGE = `${CREATOR}creator-micro/content/manage`
const QR = ['#animate_qrcode_container img[src^="data:image"]', 'div[class*="animate_qrcode_container"] img[src^="data:image"]', 'div[class*="scan_qrcode_login_content"] img[src^="data:image"]', 'img[aria-label="二维码"]']
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const douyinCookie = cookie => cookie && typeof cookie.name === 'string' && typeof cookie.value === 'string' && typeof cookie.domain === 'string' && /(^|\.)douyin\.com$/i.test(cookie.domain.replace(/^\./, '')) && typeof cookie.path === 'string' && (cookie.expires == null || cookie.expires === -1 || cookie.expires > Date.now() / 1000)
const sessionCookie = cookie => cookie.name === 'sessionid' && !!cookie.value

async function publicationIssue(page) {
  const candidates = page.locator('[role="alert"], [class*="error"], [class*="Error"], [class*="toast-content"], [class*="Toast-content"]')
  for (const item of await candidates.all()) {
    if (!await item.isVisible().catch(() => false)) continue
    const text = (await item.innerText().catch(() => '')).replace(/\s+/g, ' ').trim()
    if (text && text.length <= 120 && /请|需|不能|超过|超出|上限|不支持|失败|错误|未完成|重试|无法/.test(text)) return text
  }
  return ''
}

export class DouyinBrowser {
  constructor(profileDir, options = {}) { this.root = path.join(profileDir, 'douyin-sessions'); this.profileDir = profileDir; this.secrets = options.secrets || new LocalSecretBox({ home: profileDir }); this.entries = new Map(); this.launching = new Map(); this.finishing = new Map(); this.loginPending = new Set(); this.launch = options.launch || chromium.launchPersistentContext.bind(chromium); this.findBrowser = options.findBrowser || findBrowser }
  directory(id) { if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(id)) throw new Error('账号标识无效。'); return path.join(this.root, id) }
  async saveSession(id, context) {
    const cookies = (await context.cookies()).filter(douyinCookie)
    if (!cookies.some(sessionCookie)) return false
    const dir = this.directory(id); await mkdir(dir, { recursive: true, mode: 0o700 })
    const target = path.join(dir, 'deepoperation-session.json')
    const temporary = path.join(dir, `.session-${randomUUID()}.tmp`)
    try {
      const sealed = await this.secrets.seal(JSON.stringify({ version: 1, cookies }), `douyin:${id}`)
      await writeFile(temporary, JSON.stringify({ version: 2, sealed }), { mode: 0o600, flag: 'wx' })
      await rename(temporary, target)
    } finally { await rm(temporary, { force: true }).catch(() => {}) }
    return true
  }
  async restoreSession(id, context) {
    if ((await context.cookies()).some(cookie => douyinCookie(cookie) && sessionCookie(cookie))) return
    let saved
    try {
      const file = path.join(this.directory(id), 'deepoperation-session.json')
      if ((await stat(file)).size > 2 * 1024 * 1024) return
      saved = JSON.parse(await readFile(file, 'utf8'))
    } catch { return }
    if (saved?.version === 2) saved = JSON.parse(await this.secrets.open(saved.sealed, `douyin:${id}`))
    if (saved?.version !== 1 || !Array.isArray(saved.cookies)) return
    const cookies = saved.cookies.filter(douyinCookie)
    if (cookies.some(sessionCookie)) await context.addCookies(cookies)
  }
  async instance(id, visible = false) {
    if (this.closed) throw new Error('抖音服务已停止。')
    if (this.entries.has(id)) return this.entries.get(id)
    if (this.launching.has(id)) return this.launching.get(id)
    const pending = (async () => {
      const dir = this.directory(id)
      const executablePath = await this.findBrowser(this.profileDir)
      if (this.closed) throw new Error('抖音服务已停止。')
      await mkdir(dir, { recursive: true, mode: 0o700 })
      let context
      try { context = await this.launch(dir, { executablePath, headless: !visible, viewport: { width: 1280, height: 900 }, args: ['--disable-dev-shm-usage'] }) }
      catch (error) {
        if (/SingletonLock|ProcessSingleton|profile.+(?:in use|already|another process)|user data directory is already in use/i.test(String(error?.message || error))) throw new Error('该账号的浏览器会话正被其他窗口或 Harness 实例使用，请关闭占用它的窗口后重试。')
        throw new Error('抖音登录环境启动失败，请检查本机浏览器和系统权限后重试。')
      }
      try { await this.restoreSession(id, context) } catch (error) { await context.close(); throw new Error(`恢复抖音登录会话失败：${error.message}`) }
      const page = context.pages()[0] || await context.newPage()
      if (this.closed) { await context.close(); throw new Error('抖音服务已停止。') }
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
    let sessionSaved = false
    try { sessionSaved = await this.saveSession(id, entry.context) } catch {}
    await entry.context.close()
    if (this.entries.get(id) === entry) this.entries.delete(id)
    try {
      const background = await this.instance(id)
      await background.page.goto(UPLOAD, { waitUntil: 'domcontentloaded', timeout: 90000 })
      if (await this.signedIn(background)) return { loggedIn: true, message: sessionSaved ? '抖音登录成功，会话已保存在本机。' : '抖音已登录，但未能保存备用会话，请检查本机文件权限。' }
    } catch {}
    return { loggedIn: false, loginComplete: true, message: '浏览器已完成登录，但后台会话尚未验证成功，请检查登录状态。' }
  }
  async status(id) {
    if (this.finishing.has(id)) return this.finishing.get(id)
    if (this.loginPending.has(id) && !this.entries.has(id) && !this.launching.has(id)) { this.loginPending.delete(id); return { loggedIn: false, loginClosed: true, authState: 'offline', message: '登录窗口已关闭，请重新登录。' } }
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
      if (needsVerification && !qrVisible) return { loggedIn: false, authState: 'offline', message: '抖音要求额外验证，请在打开的浏览器窗口完成验证。' }
      if (expired) return { loggedIn: false, authState: 'offline', message: '二维码已失效，请刷新后重新扫码。' }
      return { loggedIn: false, authState: !hasSession || qrVisible ? 'offline' : 'unknown', message: '尚未登录或需要完成平台验证。' }
    }
    let sessionSaved = false
    try { sessionSaved = await this.saveSession(id, entry.context) } catch {}
    return { loggedIn, authState: 'online', message: sessionSaved ? '抖音账号已登录。' : '抖音账号已登录，但未能保存备用会话，请检查本机文件权限。' }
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
      try {
        // The editor can open before its selected images finish uploading.
        // Wait for each creator-center thumbnail to use a loaded remote image.
        await page.waitForFunction(expected => {
          const thumbnails = [...document.querySelectorAll('div[draggable="true"] > img[crossorigin]')]
          return thumbnails.length >= expected && thumbnails.slice(0, expected).every(img => {
            try { return new URL(img.currentSrc).protocol === 'https:' && img.complete && img.naturalWidth > 0 } catch { return false }
          })
        }, files.length, { timeout: 120000 })
      } catch { throw new Error('抖音图文图片尚未全部上传完成，请检查图片和网络后重试。') }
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
    const existingIssue = await publicationIssue(page)
    if (existingIssue) throw new Error(`抖音发布页提示：${existingIssue}`)
    await onSubmit()
    await button.click({ timeout: 30000 })
    const clickIssue = await publicationIssue(page).catch(() => '')
    if (clickIssue) return { submitted: null, message: `抖音发布页提示：${clickIssue}。无法确认平台是否收到请求，请先在创作者中心核对，避免重复发布。` }
    try { await page.waitForURL('**/creator-micro/content/manage**', { timeout: 30000 }); return { submitted: true, message: '抖音页面已跳转到作品管理，请在创作中心核对发布与审核状态。' } }
    catch {
      const issue = await publicationIssue(page).catch(() => '')
      return { submitted: null, message: `${issue ? `抖音发布页提示：${issue}。` : '点击发布后页面未跳转。'}无法确认平台是否收到请求，请先在创作者中心核对，避免重复发布。` }
    }
  }
  async profile(id, { analytics = false } = {}) {
    const entry = await this.instance(id)
    if (entry.visible) throw new Error('请先完成或取消抖音登录。')
    const page = await entry.context.newPage()
    // Consume the signed-in creator page's own responses. Virtualized cards can omit
    // counters or disappear from the DOM when the next page scrolls into view.
    const works = new Map()
    const owner = {}
    let total = null
    const pending = new Set()
    const observe = response => {
      const url = new URL(response.url())
      if (url.origin !== 'https://creator.douyin.com' || !response.ok()) return
      const list = url.pathname === '/janus/douyin/creator/pc/work_list'
      if (!list && url.pathname !== '/aweme/v1/creator/user/info/') return
      const read = response.json().then(body => {
        const data = body?.data ?? body
        if (!data || data.status_code && data.status_code !== 0) return
        if (!list) {
          const p = data.user_profile
          if (p) {
            const creatorId = p.sec_uid || p.sec_user_id
            if (typeof creatorId === 'string' && creatorId) owner.id = creatorId
            Object.assign(owner, { nickname: p.nick_name, followers: p.follower_count,
              avatar: p.avatar_thumb?.url_list?.[0] || p.avatar_url || owner.avatar })
          }
          return
        }
        if (!Array.isArray(data.aweme_list)) return
        if (Number.isInteger(data.total)) total = Math.max(total ?? 0, data.total)
        for (const work of data.aweme_list) {
          const platformId = work.aweme_id
          if (typeof platformId !== 'string' || !/^\d{8,}$/.test(platformId)) continue
          const authorId = work.author?.sec_uid || undefined
          owner.id ||= authorId
          if (authorId && authorId === owner.id) owner.avatar ||= work.author?.avatar_thumb?.url_list?.[0]
          const stats = work.statistics ?? {}
          const metrics = Object.entries({ 播放: stats.play_count, 点赞: stats.digg_count, 评论: stats.comment_count, 分享: stats.share_count, 收藏: stats.collect_count })
            .filter(([, value]) => value != null).map(([name, value]) => ({ name, value }))
          const status = work.status || {}
          const excluded = status.is_delete || status.is_prohibited || status.in_reviewing || status.private_status === 1
          works.set(platformId, { platformId, authorId, title: work.item_title || work.desc || '无标题作品', date: work.create_time, metrics, excluded: Boolean(excluded),
            url: 'https://www.douyin.com/' + (work.images?.length ? 'note/' : 'video/') + platformId })
        }
      }).catch(() => {}).finally(() => pending.delete(read))
      pending.add(read)
    }
    if (analytics) page.on('response', observe)
    try {
      await page.goto(MANAGE, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(async error => {
        if (!String(error?.message).includes('net::ERR_ABORTED')) throw error
        await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
      })
      if (!await this.signedIn({ context: entry.context, page })) throw new Error('抖音登录已失效或需要验证，请先登录。')
      await page.waitForFunction(() => document.querySelector('[class*="video-card-content-"]') || /没有更多作品|暂无作品|还没有作品/.test(document.body.innerText), null, { timeout: 30000 }).catch(() => { throw new Error('作品列表尚未加载完成，请刷新重试。') })
      let previousCount = -1; let unchanged = 0
      for (let i = 0; i < (analytics ? 60 : 15); i++) {
        const state = await page.evaluate(() => {
          const cards = document.querySelectorAll('[class*="video-card-content-"]')
          if (/没有更多作品/.test(document.body.innerText)) return { count: cards.length, done: true }
          for (const el of document.querySelectorAll('*')) if (el.scrollHeight > el.clientHeight + 100 && ['auto', 'scroll'].includes(getComputedStyle(el).overflowY)) el.scrollTop = el.scrollHeight
          window.scrollTo(0, document.body.scrollHeight)
          return { count: cards.length, done: false }
        })
        if ((total !== null && works.size >= total) || state.done || unchanged >= 3) break
        const count = Math.max(state.count, works.size)
        unchanged = count === previousCount ? unchanged + 1 : 0; previousCount = count
        if (analytics && unchanged) {
          const next = page.locator('button[aria-label="下一页"],li[title="下一页"]:not([aria-disabled="true"]) button').first()
          if (await next.isVisible() && await next.isEnabled()) await next.click({ timeout: 2000 }).catch(() => {})
        }
        await page.waitForTimeout(800)
      }
      const profile = await page.evaluate(() => {
        const body = document.body.innerText
        const works = [...document.querySelectorAll('[class*="video-card-content-"]')].map((card, index) => {
          const lines = card.innerText.split('\n').map(line => line.trim()).filter(Boolean)
          const titleArea = card.querySelector('[class*="info-title-operation-"]')
          const title = (titleArea?.innerText || '').split('\n')[0]?.trim() || '无标题作品'
          const labels = ['播放', '点赞', '评论', '分享', '收藏', '弹幕', '封面点击率', '平均播放占比', '吸粉量']
          const metrics = labels.flatMap(label => { const i = lines.indexOf(label); return i >= 0 && lines[i + 1] ? [{ name: label, value: lines[i + 1] }] : [] })
          const date = lines.find(line => /\d{4}年\d{1,2}月\d{1,2}日/.test(line)) || ''
          const duration = lines.find(line => /^\d{1,2}:\d{2}(?::\d{2})?$/.test(line)) || ''
          const status = lines.find(line => /^(已发布|审核中|审核失败|未通过|仅自己可见|草稿|定时发布|待发布)$/.test(line)) || ''
          const selector = '[data-aweme-id],[data-item-id]'
          const tagged = card.closest(selector) || card.querySelector(selector)
          let platformId = tagged?.dataset.awemeId || tagged?.dataset.itemId
          let url = null
          for (const anchor of card.querySelectorAll('a[href]')) {
            const href = new URL(anchor.href, location.href)
            if (!/(^|\.)douyin\.com$/.test(href.hostname)) continue
            const match = /^\/(video|note)\/(\d{8,})/.exec(href.pathname)
            if (match) { platformId = match[2]; url = 'https://www.douyin.com/' + match[1] + '/' + platformId; break }
            platformId ||= href.searchParams.get('aweme_id') || href.searchParams.get('item_id')
          }
          return { id: String(index), platformId, url, title, date, duration, status, metrics }
        })
        const total = body.match(/作品\s*[（(]\s*(\d+)\s*[）)]/)?.[1] ?? null
        return { works, total, complete: /没有更多作品|暂无作品|还没有作品/.test(body) || (total !== null && works.length >= Number(total)) }
      })
      if (analytics) {
        page.off('response', observe)
        await Promise.all([...pending])
        if (works.size) {
          // Retain stable DOM IDs too if one of the page's list requests failed.
          for (const work of profile.works) if (work.platformId && !works.has(work.platformId)) works.set(work.platformId, work)
          profile.works = [...works.values()].filter(work => !work.excluded)
          profile.complete = total !== null ? works.size >= total : profile.complete
        }
        profile.owner = owner
      }
      return profile
    } finally { await page.close().catch(() => {}) }
  }
  async cancelLogin(id) { const pending = this.launching.get(id); if (pending) await pending.catch(() => {}); this.loginPending.delete(id); const entry = this.entries.get(id); if (entry?.visible) { await entry.context.close(); if (this.entries.get(id) === entry) this.entries.delete(id) } }
  async forget(id) { const pending = this.launching.get(id); if (pending) await pending.catch(() => {}); this.loginPending.delete(id); const entry = this.entries.get(id); if (entry) { this.entries.delete(id); await entry.context.close() }; await rm(this.directory(id), { recursive: true, force: true }) }
  async close() { this.closed = true; await Promise.allSettled([...this.entries.values()].map(entry => entry.context.close())); this.entries.clear() }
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
