import { Service } from '@deepseek-ai/cordis'
import fs, { mkdir, mkdtemp, rm, readFile, readdir, writeFile, appendFile, rename } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import path from 'node:path'
import { UpstreamManager } from './upstream.js'
import { DouyinBrowser, validateMedia } from './douyin-browser.js'
import https from 'node:https'
import dns from 'node:dns/promises'
import net from 'node:net'
import { Store } from '../../media-desk/src/store.js'

const NS = 'xiaohongshu-workspace'
const sessionRemovalOptions = { recursive: true, force: true, maxRetries: 4, retryDelay: 150 }

async function clearAccountSession(directory) {
  try {
    await fs.rm(directory, sessionRemovalOptions)
  } catch (error) {
    if (!['EBUSY', 'EPERM', 'ENOTEMPTY'].includes(error.code)) throw error
    try {
      // An older Windows process may retain an open handle to the directory itself.
      // Clear its contents and require the directory to be empty even if it cannot be removed.
      if (!(await fs.lstat(directory)).isDirectory()) throw error
      for (const name of await readdir(directory)) {
        await fs.rm(path.join(directory, name), sessionRemovalOptions)
      }
      if (!(await readdir(directory)).length) return
    } catch (remaining) {
      if (remaining.code === 'ENOENT' && remaining.path === directory) return
    }
    throw new Error('小红书登录文件仍被占用。请完全退出 Harness 和小红书登录窗口，再重新打开 Harness 重试。', { cause: error })
  }
}
const codec = { mode: 'strict', typeSymbol: 'xiaohongshu#request', create: () => ({ parse(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || typeof value.action !== 'string' || Object.keys(value).some(k => !['action', 'accountId', 'postId', 'relatedPostIds', 'scheduledAt', 'itemId', 'platform', 'uploadId', 'fileName', 'fileSize', 'chunk'].includes(k))) throw new Error('Invalid request.')
  return value
} }) }
export const publisherDescriptor = { id: 'xiaohongshu/request', service: 'xiaohongshuPublisher', namespace: 'xiaohongshuPublisher', method: 'request', invocation: { kind: 'direct' }, parameters: [{ name: 'request', wire: 'request', source: 'json', codec }], result: { mode: 'strict', typeSymbol: 'xiaohongshu#response', create: () => ({ parse: value => value }) } }

// Match the upstream title rule: non-ASCII UTF-16 units count double, ASCII units once.
export function validateTitle(title) {
  let units = 0
  for (let index = 0; index < title.length; index++) units += title.charCodeAt(index) > 127 ? 2 : 1
  if (units > 40) throw new Error('小红书标题超出长度限制，请缩短至 20 个中文字以内。')
}

export function isPublicIPv4(ip) {
  if (net.isIP(ip) !== 4) return false
  const [a, b] = ip.split('.').map(Number)
  return !(a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && (b === 168 || b === 0)) || (a === 198 && (b === 18 || b === 19)))
}

// Resolve and pin the address for each request, including redirects; model-supplied URLs must not reach local services.
export async function downloadImage(url, redirects = 0) {
  const parsed = new URL(url)
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password || net.isIP(parsed.hostname)) throw new Error('图片地址必须是公开的 HTTPS 域名。')
  if (redirects > 3) throw new Error('图片地址重定向过多。')
  const records = await dns.lookup(parsed.hostname, { all: true, family: 4 })
  if (!records.length || records.some(record => !isPublicIPv4(record.address))) throw new Error('图片地址不能指向内网。')
  const result = await new Promise((resolve, reject) => {
    const req = https.get(parsed, { family: 4, lookup: (_host, _options, cb) => cb(null, records[0].address, 4), timeout: 30000 }, res => {
      if ([301, 302, 303, 307, 308].includes(res.statusCode)) { res.resume(); return resolve({ redirect: res.headers.location }) }
      if (res.statusCode !== 200) { res.resume(); return reject(new Error(`图片下载失败（HTTP ${res.statusCode}）。`)) }
      const mediaType = String(res.headers['content-type'] || '').split(';')[0].trim().toLowerCase()
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(mediaType)) { res.resume(); return reject(new Error('图片格式需为 PNG、JPEG 或 WebP。')) }
      const chunks = []; let size = 0
      res.on('data', chunk => { size += chunk.length; if (size > 20 * 1024 * 1024) res.destroy(new Error('图片超过 20 MB。')); else chunks.push(chunk) })
      res.on('error', reject); res.on('end', () => resolve({ data: Buffer.concat(chunks), mediaType }))
    })
    req.on('timeout', () => req.destroy(new Error('图片下载超时。'))); req.on('error', reject)
  })
  if (result.redirect) return downloadImage(new URL(result.redirect, parsed).href, redirects + 1)
  if (!result.data) throw new Error('图片重定向无效。')
  return result
}

export class XiaohongshuService extends Service {
  constructor(ctx) {
    super(ctx, 'xiaohongshuPublisher')
    this.typertRemote = Object.freeze({ service: this, serviceKey: this.name, namespace: this.name })
    this.upstream = new UpstreamManager(ctx.get('profileContext').dir)
    this.douyin = new DouyinBrowser(ctx.get('profileContext').dir)
    this.douyinActive = new Set()
    this.douyinUploads = new Map()
    this.active = new Set()
    this.activeAccounts = new Set()
    this.forgetting = new Set()
    this.deskSchedules = new Set()
    this.loginListeners = new Set()
    this.awaitingLogin = new Set()
    this.running = false
    this.timer = setInterval(() => { this.tick().catch(() => {}) }, 15000)
    this.timer.unref?.()
    ctx.effect(() => async () => {
      clearInterval(this.timer)
      await Promise.all([
        this.upstream.close(),
        this.douyin.close(),
        Promise.allSettled([...this.douyinUploads.values()].map(upload => rm(upload.tmp, { force: true }))),
      ])
    })
  }
  descriptor(writable = true) {
    const descriptor = this.ctx.settings.describe().find(item => item.ns === NS)
    if (!descriptor || (writable && !this.ctx.settings.writable)) throw new Error('工作台配置不可写。')
    return descriptor
  }
  async changePost(id, transform) {
    for (let attempt = 0; attempt < 4; attempt++) {
      const snapshot = this.descriptor(); const posts = snapshot.value?.posts || []
      const index = posts.findIndex(post => post.id === id)
      if (index < 0) throw new Error('草稿不存在。')
      const updated = [...posts]; updated[index] = transform({ ...posts[index] }, snapshot.value)
      try { await this.ctx.settings.mutate(NS, [{ op: 'set', path: ['posts'], value: updated }], snapshot.revision); return updated[index] }
      catch (error) { if (error?.code !== 'SETTINGS_CONFLICT' || attempt === 3) throw error }
    }
  }
  account(id, writable = true) {
    if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(id)) throw new Error('账号标识无效。')
    if (!(this.descriptor(writable).value?.accounts || []).some(item => item.id === id)) throw new Error('账号不存在。')
    return id
  }
  async login(id) {
    this.account(id)
    if (this.activeAccounts.has(id)) throw new Error('该账号正在执行其他操作，请稍后重试。')
    if (this.forgetting.has(id)) throw new Error('该账号正在退出，请稍后重试。')
    const result = await this.upstream.call(id, 'get_login_qrcode')
    const image = (result.content || []).find(item => item.type === 'image')
    if (image?.mimeType === 'image/png' && typeof image.data === 'string' && image.data.length < 2_000_000) return { loggedIn: false, qrImage: `data:image/png;base64,${image.data}`, message: '请使用小红书 App 扫描二维码登录。' }
    const text = (result.content || []).filter(item => item.type === 'text').map(item => item.text).join('\n')
    if (text.includes('已处于登录状态')) return { loggedIn: true, message: '该账号已登录。' }
    throw new Error('未能获取登录二维码，请稍后重试。')
  }
  async forget(id) {
    this.account(id)
    if (this.activeAccounts.has(id) || this.forgetting.has(id)) throw new Error('该账号正在操作，请稍后退出。')
    this.forgetting.add(id)
    try {
      await this.clearXiaohongshuSession(id)
      this.loggedOut('xiaohongshu', id)
      return { message: '已退出该账号并清除本机登录会话。' }
    } finally { this.forgetting.delete(id) }
  }
  async clearXiaohongshuSession(id) {
    await this.upstream.stop(id)
    const dir = this.ctx.get('profileContext')?.dir
    if (!dir) throw new Error('无法确定 Harness 配置目录。')
    await clearAccountSession(path.join(dir, 'xiaohongshu-sessions', id))
    await clearAccountSession(path.join(dir, 'xiaohongshu-mcp', 'accounts', id))
  }
  async deletePublishingAccount(platform, id, relatedPostIds) {
    if (!['xiaohongshu', 'douyin'].includes(platform)) throw new Error('发布平台无效。')
    if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(id)) throw new Error('账号标识无效。')
    if (!Array.isArray(relatedPostIds) || relatedPostIds.some(id => typeof id !== 'string')) throw new Error('请先确认要清理的草稿和任务。')
    const douyin = platform === 'douyin'
    const accountField = douyin ? 'douyinAccounts' : 'accounts'
    const postField = douyin ? 'douyinPosts' : 'posts'
    const lock = douyin ? this.douyinActive : this.forgetting
    if (lock.has(id) || (!douyin && this.activeAccounts.has(id))) throw new Error('该账号有操作正在执行，请稍后继续删除。')
    const reviewed = new Set(relatedPostIds)
    const shouldRemove = post => post.accountId === id && post.status !== 'published'
    const read = () => {
      const snapshot = this.descriptor()
      const accounts = snapshot.value?.[accountField] || []
      if (!accounts.some(account => account.id === id)) return null
      const posts = snapshot.value?.[postField] || []
      const removedPostIds = posts.filter(shouldRemove).map(post => post.id)
      if (removedPostIds.length !== reviewed.size || removedPostIds.some(id => !reviewed.has(id))) {
        throw new Error('关联的草稿或任务已有变化，请核对弹窗后重新确认。')
      }
      return { snapshot, accounts, posts, removedPostIds }
    }
    lock.add(id)
    try {
      if (!read()) return { removedPostIds: [] }
      if (douyin) await this.douyin.forget(id)
      else await this.clearXiaohongshuSession(id)
      for (let attempt = 0; ; attempt++) {
        const current = read()
        if (!current) return { removedPostIds: [] }
        const { snapshot, accounts, posts, removedPostIds } = current
        const changes = [{ op: 'set', path: [accountField], value: accounts.filter(account => account.id !== id) }]
        if (removedPostIds.length) changes.push({ op: 'set', path: [postField], value: posts.filter(post => !shouldRemove(post)) })
        try {
          await this.ctx.settings.mutate(NS, changes, snapshot.revision)
          this.awaitingLogin.delete(`${platform}:${id}`)
          return { removedPostIds }
        } catch (error) {
          if (error?.code !== 'SETTINGS_CONFLICT' || attempt >= 3) throw error
        }
      }
    } finally { lock.delete(id) }
  }
  async status(id) {
    this.account(id, false)
    if (this.forgetting.has(id)) throw new Error('该小红书账号正在退出。')
    const result = await this.upstream.call(id, 'check_login_status')
    const text = (result.content || []).filter(item => item.type === 'text').map(item => item.text).join('\n')
    if (text.includes('未登录')) return { loggedIn: false, message: '尚未登录或登录已失效，请扫码登录。' }
    if (text.includes('已登录')) return { loggedIn: true, message: '已连接小红书。' }
    throw new Error('无法确认小红书登录状态。')
  }
  async accountStatus(id, platform) {
    if (platform === 'douyin') {
      this.douyinAccount(id, false)
      if (this.douyinActive.has(id) || this.douyin.loginPending.has(id) || this.douyin.launching.has(id)) return { authState: 'unknown', message: '账号正在操作，请稍后检查。' }
      this.douyinActive.add(id)
      try {
        if (!this.douyin.entries.has(id)) {
          const files = await readdir(this.douyin.directory(id)).catch(error => {
            if (error.code === 'ENOENT') return []
            throw error
          })
          if (!files.some(file => ['deepoperation-session.json', 'Default', 'Local State'].includes(file))) {
            return { authState: 'offline', message: '尚未登录。' }
          }
        }
        const result = await this.douyin.status(id)
        return { authState: result.authState || (result.loggedIn ? 'online' : 'unknown'), message: result.message }
      } finally { this.douyinActive.delete(id) }
    }
    this.account(id, false)
    if (this.activeAccounts.has(id) || this.forgetting.has(id) || this.upstream.starting.has(id)) return { authState: 'unknown', message: '账号正在操作，请稍后检查。' }
    this.activeAccounts.add(id)
    try {
      const cookiePath = path.join(this.ctx.get('profileContext').dir, 'xiaohongshu-mcp', 'accounts', id, 'cookies.json')
      try {
        const saved = JSON.parse(await readFile(cookiePath, 'utf8'))
        const cookies = Array.isArray(saved) ? saved : saved?.cookies
        if (Array.isArray(cookies) && !cookies.length) return { authState: 'offline', message: '尚未登录。' }
      } catch (err) { if (err?.code === 'ENOENT') return { authState: 'offline', message: '尚未登录。' }; throw new Error('无法读取账号会话。') }
      const result = await this.status(id)
      return { authState: result.loggedIn ? 'online' : 'offline', message: result.message }
    }
    finally { this.activeAccounts.delete(id) }
  }
  async capabilities(id) {
    this.account(id)
    if (this.forgetting.has(id)) throw new Error('该小红书账号正在退出。')
    const result = await this.upstream.list(id)
    if (!Array.isArray(result.tools)) throw new Error('小红书 MCP 没有返回工具列表。')
    return result.tools
  }
  async invoke(id, name, args) {
    this.account(id, name !== 'get_my_profile')
    if (this.activeAccounts.has(id) || this.forgetting.has(id)) throw new Error('该账号正在执行其他操作。')
    if (name === 'get_login_qrcode') return { content: [{ type: 'text', text: '请在小红书工作台的账号管理中点击登录，二维码会显示在插件中。' }] }
    if (name === 'delete_cookies') return { content: [{ type: 'text', text: (await this.forget(id)).message }] }
    this.activeAccounts.add(id)
    try { return await this.upstream.call(id, name, args) } finally { this.activeAccounts.delete(id) }
  }
  async profile(id) {
    this.account(id, false)
    // An explicitly empty cookie store cannot contain a saved login. Other or
    // unreadable formats are left to the upstream tool to interpret.
    const cookiePath = path.join(this.ctx.get('profileContext').dir, 'xiaohongshu-mcp', 'accounts', id, 'cookies.json')
    let cookies
    try { const saved = JSON.parse(await readFile(cookiePath, 'utf8')); cookies = Array.isArray(saved) ? saved : saved?.cookies } catch {}
    if (Array.isArray(cookies) && cookies.length === 0) throw new Error('该账号尚未保存登录会话，请返回账号管理扫码登录后重试。')
    let result
    try { result = await this.invoke(id, 'get_my_profile', { tab: 'note' }) }
    catch (err) {
      if (/context deadline exceeded/i.test(err.message || '')) throw new Error('读取小红书主页超时，请检查网络和账号登录状态后重试。')
      throw err
    }
    const text = (result.content || []).find(item => item.type === 'text' && typeof item.text === 'string')?.text
    let profile
    try { profile = JSON.parse(text) } catch { throw new Error('无法读取账号主页数据，请检查登录状态后重试。') }
    if (!profile || typeof profile !== 'object' || !profile.userBasicInfo || typeof profile.userBasicInfo !== 'object' || !Array.isArray(profile.interactions) || (profile.feeds != null && !Array.isArray(profile.feeds))) throw new Error('小红书返回的账号主页数据不完整，请稍后重试。')
    return { profile: { userBasicInfo: profile.userBasicInfo, interactions: profile.interactions, feeds: profile.feeds || [] } }
  }
  async image(post) {
    const attachments = this.ctx.get('attachments')
    if (!attachments) throw new Error('Harness 图片附件服务不可用。')
    let ref
    if (post.imageAttachment) { try { ref = JSON.parse(post.imageAttachment) } catch { throw new Error('图片附件无效。') } }
    else if (post.imageUrl) {
      const input = await downloadImage(post.imageUrl)
      ref = await attachments.saveImage({ ...input, name: 'xiaohongshu-image' })
      await this.changePost(post.id, current => {
        if (current.imageUrl !== post.imageUrl || current.imageAttachment) throw new Error('草稿图片已更改，请重试。')
        return { ...current, imageAttachment: JSON.stringify(ref) }
      })
    } else throw new Error('请先为草稿生成图片。')
    const image = await attachments.readImage(ref)
    return { name: ref.name || 'image.png', mimeType: image.mediaType || ref.mediaType, buffer: Buffer.from(image.data) }
  }
  async publish(id, scheduledAt, selectedAccountId, immediate = false) {
    if (this.active.has(id)) throw new Error('该草稿正在发布。')
    const source = (this.descriptor().value?.posts || []).find(post => post.id === id)
    if (!source) throw new Error('草稿不存在。')
    const accountId = selectedAccountId ?? source.accountId
    this.account(accountId)
    if (this.activeAccounts.has(accountId) || this.forgetting.has(accountId)) throw new Error('该账号正在执行其他操作。')
    this.active.add(id)
    this.activeAccounts.add(accountId)
    let submitted = false; let claimed = false
    let tempDir
    try {
      const post = await this.changePost(id, current => {
        if (scheduledAt && (current.status !== 'scheduled' || current.scheduledAt !== scheduledAt || (!immediate && Date.parse(current.scheduledAt) > Date.now()))) throw new Error('定时任务已更改或取消。')
        if (current.accountId !== source.accountId || current.updatedAt !== source.updatedAt) throw new Error('草稿已更改，请重试。')
        if (!scheduledAt && current.status === 'scheduled') throw new Error('请先取消定时任务。')
        if (!['draft', 'failed', 'scheduled', ''].includes(current.status || 'draft')) throw new Error('该草稿已发布或正在处理，请勿重复发布。')
        this.account(accountId)
        if (!current.title?.trim() || !current.body?.trim()) throw new Error('请先填写标题和正文。')
        validateTitle(current.title)
        return { ...current, accountId, status: 'publishing', publishError: '', updatedAt: new Date().toISOString() }
      })
      claimed = true
      const image = await this.image(post)
      const dir = path.join(this.ctx.get('profileContext').dir, 'xiaohongshu-mcp', 'tmp')
      await mkdir(dir, { recursive: true, mode: 0o700 })
      tempDir = await mkdtemp(path.join(dir, 'publish-'))
      const extension = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp' }[image.mimeType]
      if (!extension) throw new Error('图片格式不受支持。')
      const file = path.join(tempDir, `image${extension}`)
      await writeFile(file, image.buffer, { mode: 0o600 })
      await this.upstream.instance(accountId)
      submitted = true
      await this.upstream.call(accountId, 'publish_content', { title: post.title, content: post.body, images: [file] })
      await this.changePost(id, current => ({ ...current, status: 'unknown', scheduledAt: '', submittedAt: new Date().toISOString(), publishError: '上游提示已提交，请在创作中心确认发布结果。', updatedAt: new Date().toISOString() }))
      return { message: '上游提示已提交，请在创作中心确认发布结果。' }
    } catch (error) {
      if (claimed) await this.changePost(id, current => current.status === 'publishing' && current.accountId === accountId ? { ...current, status: submitted ? 'unknown' : 'failed', ...(submitted ? { submittedAt: new Date().toISOString() } : {}), publishError: submitted ? '已提交，但未能确认结果，请在创作中心检查后再操作。' : String(error.message || error).slice(0, 300), updatedAt: new Date().toISOString() } : current).catch(() => {})
      throw new Error(submitted ? '已提交，但未能确认结果；请在创作中心检查，避免重复发布。' : error.message || '发布失败。')
    } finally { if (tempDir) await rm(tempDir, { recursive: true, force: true }).catch(() => {}); this.active.delete(id); this.activeAccounts.delete(accountId) }
  }
  async tick() {
    if (this.running) return
    this.running = true
    try {
      const posts = this.descriptor().value?.posts || []
      for (const post of posts) if (!this.activeAccounts.has(post.accountId) && !this.forgetting.has(post.accountId) && post.status === 'scheduled' && Date.parse(post.scheduledAt) <= Date.now()) {
        try { await this.publish(post.id, post.scheduledAt) }
        catch (error) { await this.changePost(post.id, current => current.status === 'scheduled' && current.scheduledAt === post.scheduledAt ? { ...current, status: 'failed', publishError: String(error.message || error).slice(0, 300), updatedAt: new Date().toISOString() } : current).catch(() => {}) }
      }
      const douyinPosts = this.descriptor().value?.douyinPosts || []
      for (const post of douyinPosts) if (!this.douyinActive.has(post.accountId) && post.status === 'scheduled' && Date.parse(post.scheduledAt) <= Date.now()) {
        try { await this.publishDouyin(post.id, post.scheduledAt) }
        catch (error) { await this.changeDouyinPost(post.id, current => current.status === 'scheduled' && current.scheduledAt === post.scheduledAt ? { ...current, status: 'failed', publishError: String(error.message || error).slice(0, 300), updatedAt: new Date().toISOString() } : current).catch(() => {}) }
      }
    } finally { this.running = false }
  }
  publishingAccounts() {
    const config = this.ctx.settings.describe().find(item => item.ns === NS)?.value || {}
    return [...(config.accounts || []).map(({ id, name }) => ({ id, name, platform: 'xiaohongshu' })),
      ...(config.douyinAccounts || []).map(({ id, name }) => ({ id, name, platform: 'douyin' }))]
  }
  loggedOut(platform, id) {
    this.awaitingLogin.add(platform + ':' + id)
    for (const notify of this.loginListeners) notify(platform, id, false, true)
  }
  async observedLogin(platform, id, operation, login = false) {
    const result = await operation
    const key = platform + ':' + id
    if (result.loggedIn || result.authState === 'online') {
      const completed = this.awaitingLogin.delete(key) || login
      for (const notify of this.loginListeners) notify(platform, id, completed)
    } else if (result.authState === 'offline' || result.loggedIn === false) {
      if (!this.awaitingLogin.has(key)) this.loggedOut(platform, id)
    } else if (login) this.awaitingLogin.add(key)
    return result
  }
  async accountProfile(id, platform, options) {
    if (platform === 'xiaohongshu') return this.profile(id)
    this.douyinAccount(id, false)
    if (this.douyinActive.has(id) || this.douyin.loginPending.has(id)) throw new Error('该账号正在执行其他操作。')
    this.douyinActive.add(id)
    try { return { profile: await this.douyin.profile(id, options) } }
    finally { this.douyinActive.delete(id) }
  }
  async request(input) {
    if (this.ctx.invocation?.peer?.principal?.kind !== 'owner') throw new Error('仅限设备所有者操作。')
    if (input.action === 'deleteAccount') return this.deletePublishingAccount(input.platform, input.accountId, input.relatedPostIds)
    if (input.action === 'scheduleDesk') return this.scheduleDesk(input)
    if (input.action === 'publishDesk') return this.scheduleDesk(input)
    if (input.action === 'publishNow') return this.publishNow(input)
    if (input.action === 'douyinUploadStart') return this.startDouyinUpload(input.fileName, input.fileSize)
    if (input.action === 'douyinUploadChunk') return this.writeDouyinChunk(input.uploadId, input.chunk)
    if (input.action === 'douyinUploadFinish') return this.finishDouyinUpload(input.uploadId)
    if (input.action === 'douyinUploadCancel') return this.cancelDouyinUpload(input.uploadId)
    if (input.action === 'accountStatusXiaohongshu') return this.observedLogin('xiaohongshu', input.accountId, this.accountStatus(input.accountId, 'xiaohongshu'))
    if (input.action === 'accountStatusDouyin') return this.observedLogin('douyin', input.accountId, this.accountStatus(input.accountId, 'douyin'))
    if (input.action === 'douyinLogin') return this.withDouyinAccount(input.accountId, id => this.observedLogin('douyin', id, this.douyin.login(id), true))
    if (input.action === 'douyinStatus') return this.withDouyinAccount(input.accountId, id => this.observedLogin('douyin', id, this.douyin.status(id)))
    if (input.action === 'douyinProfile') return this.accountProfile(input.accountId, 'douyin')
    if (input.action === 'douyinCancelLogin') return this.withDouyinAccount(input.accountId, async id => { await this.douyin.cancelLogin(id); return { message: '已关闭登录窗口。' } })
    if (input.action === 'douyinForget') return this.withDouyinAccount(input.accountId, async id => {
      await this.douyin.forget(id)
      this.loggedOut('douyin', id)
      return { message: '已退出抖音账号。' }
    })
    if (input.action === 'douyinPublish') return this.publishDouyin(input.postId, undefined, input.accountId)
    if (input.action === 'douyinSchedule') return this.scheduleDouyin(input.postId, input.scheduledAt, input.accountId)
    if (input.action === 'douyinCancel') { await this.changeDouyinPost(input.postId, post => { if (post.status !== 'scheduled' && !(post.status === 'draft' && !post.scheduledAt)) throw new Error('任务未处于定时状态。'); return { ...post, status: 'draft', scheduledAt: '' } }); return { message: '已取消抖音定时发布。' } }
    if (input.action === 'douyinReset') { await this.changeDouyinPost(input.postId, post => { if (this.douyinActive.has(post.accountId)) throw new Error('任务仍在执行。'); if (!['unknown', 'publishing', 'preparing'].includes(post.status)) throw new Error('当前状态无需恢复。'); return { ...post, status: 'draft', publishError: '' } }); return { message: '草稿已恢复，请确认平台没有重复内容。' } }
    if (input.action === 'douyinConfirm') { await this.changeDouyinPost(input.postId, post => { if (this.douyinActive.has(post.accountId)) throw new Error('任务仍在执行。'); if (!['unknown', 'publishing'].includes(post.status)) throw new Error('当前状态无需确认。'); return { ...post, status: 'published', publishedAt: post.submittedAt || new Date().toISOString(), updatedAt: new Date().toISOString(), publishError: '' } }); return { message: '已标记为发布完成。' } }
    if (input.action === 'login') return this.observedLogin('xiaohongshu', input.accountId, this.login(input.accountId), true)
    if (input.action === 'status') return this.observedLogin('xiaohongshu', input.accountId, this.status(input.accountId))
    if (input.action === 'forget') return this.forget(input.accountId)
    if (input.action === 'profile') return this.profile(input.accountId)
    if (input.action === 'publish') return this.publish(input.postId, undefined, input.accountId)
    if (input.action === 'preview') {
      const post = (this.descriptor().value?.posts || []).find(item => item.id === input.postId)
      if (!post?.imageAttachment) throw new Error('草稿没有图片附件。')
      const attachments = this.ctx.get('attachments')
      if (!attachments) throw new Error('图片附件服务不可用。')
      const image = await attachments.readImageRequest(JSON.parse(post.imageAttachment), { width: 600, height: 800, maxBytes: 1024 * 1024 })
      return { image: `data:${image.mediaType};base64,${Buffer.from(image.data).toString('base64')}` }
    }
    if (input.action === 'schedule') return this.schedule(input.postId, input.scheduledAt, input.accountId)
    if (input.action === 'cancel') {
      await this.changePost(input.postId, post => { if (post.status !== 'scheduled' && !(post.status === 'draft' && !post.scheduledAt)) throw new Error('任务未处于定时状态。'); return { ...post, status: 'draft', scheduledAt: '' } })
      return { message: '已取消定时发布。' }
    }
    if (input.action === 'reset') {
      if (this.active.has(input.postId)) throw new Error('任务仍在执行中。')
      await this.changePost(input.postId, post => { if (!['unknown', 'publishing'].includes(post.status)) throw new Error('当前状态无需重置。'); return { ...post, status: 'draft', scheduledAt: '', publishError: '' } })
      return { message: '草稿已恢复，请确认平台没有重复内容后再发布。' }
    }
    if (input.action === 'confirm') {
      if (this.active.has(input.postId)) throw new Error('任务仍在执行中。')
      await this.changePost(input.postId, post => { if (!['unknown', 'publishing'].includes(post.status)) throw new Error('当前状态无需确认。'); return { ...post, status: 'published', scheduledAt: '', publishedAt: post.submittedAt || new Date().toISOString(), updatedAt: new Date().toISOString(), publishError: '' } })
      return { message: '已标记为发布完成。' }
    }
    throw new Error('不支持的操作。')
  }
  async schedule(postId, scheduledAt, selectedAccountId) {
      const time = Date.parse(scheduledAt)
      if (!Number.isFinite(time) || time <= Date.now()) throw new Error('请选择未来的发布时间。')
      const snapshot = this.descriptor().value
      const source = (snapshot?.posts || []).find(post => post.id === postId)
      if (!source) throw new Error('草稿不存在。')
      if (!['draft', 'failed', 'scheduled', ''].includes(source.status || 'draft')) throw new Error('当前状态无法安排发布。')
      const accountId = selectedAccountId ?? source.accountId
      this.account(accountId)
      if (!source.title?.trim() || !source.body?.trim() || !(source.imageUrl || source.imageAttachment)) throw new Error('请先填写标题、正文和图片。')
      validateTitle(source.title)
      await this.image(source)
      await this.changePost(postId, post => {
        if (time <= Date.now()) throw new Error('发布时间已过，请重新选择。')
        if (!['draft', 'failed', 'scheduled', ''].includes(post.status || 'draft')) throw new Error('当前状态无法安排发布。')
        if (post.accountId !== source.accountId || post.updatedAt !== source.updatedAt) throw new Error('草稿已更改，请重试。')
        this.account(accountId)
        if (!post.title?.trim() || !post.body?.trim() || !post.imageAttachment) throw new Error('请先填写标题、正文和图片。')
        validateTitle(post.title)
        return { ...post, accountId, status: 'scheduled', scheduledAt: new Date(time).toISOString(), publishError: '' }
      })
      return { message: '定时任务已保存，请保持 Harness 运行。' }
  }
  async scheduleDesk({ itemId, platform, accountId, scheduledAt, action }) {
    if (typeof itemId !== 'string' || !/^[\w-]{1,100}$/.test(itemId) || !['xiaohongshu', 'douyin'].includes(platform)) throw new Error('内容或平台无效。')
    const immediate = action === 'publishDesk'
    if (!immediate && (!Number.isFinite(Date.parse(scheduledAt)) || Date.parse(scheduledAt) <= Date.now())) throw new Error('请选择未来的发布时间。')
    if (platform === 'douyin') this.douyinAccount(accountId); else this.account(accountId)
    const lock = `${platform}:${itemId}`
    if (this.deskSchedules.has(lock)) throw new Error('该内容正在设置定时发布。')
    this.deskSchedules.add(lock)
    try {
      const key = platform === 'douyin' ? 'douyinPosts' : 'posts'
      const existing = (this.descriptor().value?.[key] || []).find(post => post.deskItemId === itemId)
      if (existing) {
        if (!['draft', 'failed', 'scheduled'].includes(existing.status || 'draft')) throw new Error('该内容已有发布结果待确认或已发布，请先在平台草稿中处理，避免重复发布。')
        const result = immediate ? await this.publishNow({ platform, postId: existing.id, accountId }) : platform === 'douyin' ? await this.scheduleDouyin(existing.id, scheduledAt, accountId) : await this.schedule(existing.id, scheduledAt, accountId)
        return { ...result, postId: existing.id }
      }
      const store = this.ctx.get('deepOperationContent')?.store || new Store()
      const item = (await store.read()).items.find(row => row.id === itemId)
      if (!item || item.sample) throw new Error('请选择真实内容，示例内容不能发布。')
      const title = (item.production?.title || item.title || '').trim()
      const article = (item.production?.article || item.drafts?.article?.text || item.body || '').trim()
      const tags=(item.tags || []).filter(tag=>typeof tag === 'string').map(tag=>tag.trim().replace(/^#+/,'')).filter(tag=>tag && !article.includes('#'+tag))
      const body = article + (tags.length ? '\n\n'+tags.map(tag=>'#'+tag).join(' ') : '')
      if (!title || !article) throw new Error('请先填写标题和正文。')
      if(item.contentEntry && !['image','video'].includes(item.contentEntry.kind)) throw new Error('当前发布平台支持图文和视频，请先为文字或音频内容添加图片或导出视频。')
      const kind = item.kind === 'video' ? 'video' : 'image'
      if (platform === 'xiaohongshu' && kind === 'video') throw new Error('小红书自动发布目前支持图文，请选择图文内容。')
      const src = kind === 'video' ? item.media?.src : (item.production?.cover?.src || item.media?.src || item.production?.images?.find(image => image.src)?.src)
      const match = /^media-desk\/files\/([\w.-]+)$/.exec(src || '')
      if (!match) throw new Error(kind === 'video' ? '请先添加本地视频素材。' : '请先生成或添加本地图片素材。')
      const file = path.join(store.filesDir, match[1])
      await validateMedia(kind, [file])
      let imageAttachment = ''
      if (platform === 'xiaohongshu') {
        validateTitle(title)
        const mediaType = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' }[path.extname(file).toLowerCase()]
        if (!mediaType) throw new Error('小红书图片格式不受支持。')
        const attachments = this.ctx.get('attachments')
        if (!attachments) throw new Error('图片附件服务不可用。')
        imageAttachment = JSON.stringify(await attachments.saveImage({ data: await readFile(file), mediaType, name: path.basename(file) }))
      }
      const id = randomUUID()
      const post = { id, deskItemId: itemId, accountId, title, body, status: 'draft', updatedAt: new Date().toISOString(), ...(platform === 'douyin' ? { kind, mediaPaths: file, imageAttachment: '' } : { imageAttachment }) }
      for (let attempt = 0; ; attempt++) {
        const snapshot = this.descriptor()
        if (platform === 'douyin') this.douyinAccount(accountId); else this.account(accountId)
        if ((snapshot.value?.[key] || []).some(row => row.deskItemId === itemId)) throw new Error('该内容已有平台草稿，请在内容管理中查看。')
        try { await this.ctx.settings.mutate(NS, [{ op: 'set', path: [key], value: [...(snapshot.value?.[key] || []), post] }], snapshot.revision); break }
        catch (error) { if (error?.code !== 'SETTINGS_CONFLICT' || attempt >= 3) throw error }
      }
      try {
        const result = immediate ? await this.publishNow({ platform, postId: id, accountId }) : platform === 'douyin' ? await this.scheduleDouyin(id, scheduledAt, accountId) : await this.schedule(id, scheduledAt, accountId)
        return { ...result, postId: id }
      } catch (error) {
        throw new Error(`${error.message || '发布操作失败'}；已保留平台记录，可在内容管理中查看状态。`)
      }
    } finally { this.deskSchedules.delete(lock) }
  }
  async publishNow({ platform, postId, accountId }) {
    if (!['xiaohongshu', 'douyin'].includes(platform)) throw new Error('发布平台无效。')
    const key = platform === 'douyin' ? 'douyinPosts' : 'posts'
    const post = (this.descriptor().value?.[key] || []).find(row => row.id === postId)
    if (!post) throw new Error('草稿不存在。')
    const time = post.status === 'scheduled' ? post.scheduledAt : undefined
    return platform === 'douyin' ? this.publishDouyin(postId, time, accountId, true) : this.publish(postId, time, accountId, true)
  }
  douyinAccount(id, writable = true) {
    if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(id) || !(this.descriptor(writable).value?.douyinAccounts || []).some(a => a.id === id)) throw new Error('抖音账号不存在。')
    return id
  }
  async withDouyinAccount(id, operation) {
    this.douyinAccount(id)
    if (this.douyinActive.has(id)) throw new Error('该账号有操作正在执行，请稍后重试。')
    this.douyinActive.add(id)
    try { return await operation(id) } finally { this.douyinActive.delete(id) }
  }
  async startDouyinUpload(fileName, fileSize) {
    const ext = typeof fileName === 'string' ? path.extname(fileName).toLowerCase() : ''
    const isImage = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext); const isVideo = ['.mp4', '.mov'].includes(ext)
    if ((!isImage && !isVideo) || !Number.isSafeInteger(fileSize) || fileSize <= 0 || fileSize > (isImage ? 20 * 1024 * 1024 : 2 * 1024 * 1024 * 1024)) throw new Error('素材格式或大小不受支持。')
    const root = path.join(this.ctx.get('profileContext').dir, 'douyin-sessions', 'uploads'); await mkdir(root, { recursive: true, mode: 0o700 })
    const id = randomUUID(); const tmp = path.join(root, `${id}.part`); await writeFile(tmp, '', { mode: 0o600, flag: 'wx' })
    const safeName = path.basename(fileName).replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').slice(-120) || `素材${ext}`
    this.douyinUploads.set(id, { tmp, final: path.join(root, `${id}-${safeName}`), size: fileSize, written: 0, busy: false })
    return { uploadId: id }
  }
  async writeDouyinChunk(id, chunk) {
    const upload = this.douyinUploads.get(id)
    if (!upload || upload.busy || typeof chunk !== 'string' || !/^[A-Za-z0-9+/]*={0,2}$/.test(chunk) || chunk.length > 1400000) throw new Error('上传任务或数据无效。')
    const data = Buffer.from(chunk, 'base64'); if (!data.length || upload.written + data.length > upload.size) throw new Error('上传数据长度无效。')
    upload.busy = true
    try { await appendFile(upload.tmp, data); upload.written += data.length } finally { upload.busy = false }
    return { received: upload.written }
  }
  async finishDouyinUpload(id) {
    const upload = this.douyinUploads.get(id)
    if (!upload || upload.busy || upload.written !== upload.size) throw new Error('素材上传尚未完成。')
    await rename(upload.tmp, upload.final); this.douyinUploads.delete(id)
    return { path: upload.final }
  }
  async cancelDouyinUpload(id) {
    const upload = this.douyinUploads.get(id); if (!upload) return { message: '上传已结束。' }
    if (upload.busy) throw new Error('素材仍在上传。')
    this.douyinUploads.delete(id); await rm(upload.tmp, { force: true }); return { message: '上传已取消。' }
  }
  async changeDouyinPost(id, transform) {
    for (let attempt = 0; attempt < 4; attempt++) {
      const snapshot = this.descriptor(); const posts = snapshot.value?.douyinPosts || []; const index = posts.findIndex(p => p.id === id)
      if (index < 0) throw new Error('抖音草稿不存在。')
      const updated = [...posts]; updated[index] = transform({ ...posts[index] }, snapshot.value)
      try { await this.ctx.settings.mutate(NS, [{ op: 'set', path: ['douyinPosts'], value: updated }], snapshot.revision); return updated[index] }
      catch (error) { if (error?.code !== 'SETTINGS_CONFLICT' || attempt === 3) throw error }
    }
  }
  async publishDouyin(id, scheduledAt, selectedAccountId, immediate = false) {
    const original = (this.descriptor().value?.douyinPosts || []).find(p => p.id === id)
    if (!original) throw new Error('抖音草稿不存在。')
    const accountId = this.douyinAccount(selectedAccountId ?? original.accountId)
    if (this.douyinActive.has(accountId)) throw new Error('该抖音账号正在操作。')
    this.douyinActive.add(accountId); let submitted = false; let claimed = false; let dir
    try {
      const post = await this.changeDouyinPost(id, (current, value) => {
        if (scheduledAt && (current.status !== 'scheduled' || current.scheduledAt !== scheduledAt || (!immediate && Date.parse(scheduledAt) > Date.now()))) throw new Error('定时任务已更改或取消。')
        if (current.accountId !== original.accountId || current.updatedAt !== original.updatedAt || !['draft', 'failed', 'scheduled', ''].includes(current.status || 'draft') || (!scheduledAt && current.status === 'scheduled')) throw new Error('当前草稿已更改或无法再次发布。')
        this.douyinAccount(accountId)
        if (!['image', 'video'].includes(current.kind) || !current.title?.trim() || !current.body?.trim()) throw new Error('请填写内容类型、标题和正文。')
        if (current.kind === 'video' && current.imageAttachment) throw new Error('视频草稿不能包含图片附件，请重新选择视频素材。')
        if ([...current.title].length > (current.kind === 'image' ? 20 : 30)) throw new Error('标题超出抖音长度限制。')
        if (current.kind === 'image' && [...current.body].length > 1000) throw new Error('图文正文不能超过 1000 字符。')
        const sameContent = other => other.id !== id && other.accountId === accountId && ['preparing', 'publishing', 'unknown'].includes(other.status) && other.kind === current.kind && other.title?.trim() === current.title.trim() && other.body?.trim() === current.body.trim() && (other.mediaPaths || '').trim() === (current.mediaPaths || '').trim() && (other.imageAttachment || '') === (current.imageAttachment || '')
        if ((value.douyinPosts || []).some(sameContent)) throw new Error('相同内容已有发布结果待确认的任务，请先在抖音创作者中心核对并处理原任务。')
        return { ...current, accountId, status: 'preparing', publishError: '', updatedAt: new Date().toISOString() }
      })
      claimed = true
      let files = (post.mediaPaths || '').split('\n').map(s => s.trim()).filter(Boolean)
      if (post.kind === 'image' && post.imageAttachment) {
        const attachments = this.ctx.get('attachments'); if (!attachments) throw new Error('图片附件服务不可用。')
        let ref; try { ref = JSON.parse(post.imageAttachment) } catch { throw new Error('图片附件无效。') }
        const image = await attachments.readImage(ref); const ext = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp' }[image.mediaType || ref.mediaType]
        if (!ext) throw new Error('图片格式不受支持。')
        const root = path.join(this.ctx.get('profileContext').dir, 'douyin-sessions', 'tmp'); await mkdir(root, { recursive: true, mode: 0o700 }); dir = await mkdtemp(path.join(root, 'publish-'))
        const file = path.join(dir, `image${ext}`); await writeFile(file, image.data, { mode: 0o600 }); files = [file, ...files]
      }
      await validateMedia(post.kind, files)
      const result = await this.douyin.publish(accountId, post, files, async () => {
        await this.changeDouyinPost(id, current => { if (current.status !== 'preparing' || current.accountId !== accountId) throw new Error('草稿状态已变，请重试。'); return { ...current, status: 'publishing', submittedAt: new Date().toISOString(), updatedAt: new Date().toISOString() } }); submitted = true
      })
      await this.changeDouyinPost(id, current => ({ ...current, status: 'unknown', scheduledAt: '', publishError: result.message, updatedAt: new Date().toISOString() }))
      return { message: result.message }
    } catch (error) {
      if (claimed) await this.changeDouyinPost(id, current => ['preparing', 'publishing'].includes(current.status) && current.accountId === accountId ? { ...current, status: submitted ? 'unknown' : 'failed', publishError: submitted ? '发布操作结果待确认，请到抖音创作者中心检查。' : String(error.message || error).slice(0, 300), updatedAt: new Date().toISOString() } : current).catch(() => {})
      throw new Error(submitted ? '发布操作结果待确认，请到抖音创作者中心检查。' : String(error.message || error))
    } finally { if (dir) await rm(dir, { recursive: true, force: true }).catch(() => {}); this.douyinActive.delete(accountId) }
  }
  async scheduleDouyin(id, scheduledAt, selectedAccountId) {
    const time = Date.parse(scheduledAt)
    if (!Number.isFinite(time) || time <= Date.now()) throw new Error('请选择未来的发布时间。')
    const source = (this.descriptor().value?.douyinPosts || []).find(p => p.id === id)
    if (!source) throw new Error('抖音草稿不存在。')
    const accountId = this.douyinAccount(selectedAccountId ?? source.accountId)
    if (!['image', 'video'].includes(source.kind) || !source.title?.trim() || !source.body?.trim() || (!source.mediaPaths?.trim() && !source.imageAttachment)) throw new Error('请先填写标题、正文和素材。')
    if ([...source.title].length > (source.kind === 'image' ? 20 : 30) || (source.kind === 'image' && [...source.body].length > 1000)) throw new Error('标题或正文超出抖音长度限制。')
    const files = (source.mediaPaths || '').split('\n').map(s => s.trim()).filter(Boolean)
    if (source.kind === 'video' && (!files.length || source.imageAttachment)) throw new Error('视频草稿需要一个视频文件，不能使用图片附件。')
    if (source.kind === 'image' && files.length + (source.imageAttachment ? 1 : 0) > 35) throw new Error('最多支持 35 张图片。')
    if (files.length) await validateMedia(source.kind, files)
    if (source.imageAttachment) { const attachments = this.ctx.get('attachments'); if (!attachments) throw new Error('图片附件服务不可用。'); let ref; try { ref = JSON.parse(source.imageAttachment) } catch { throw new Error('图片附件无效。') }; await attachments.readImage(ref) }
    await this.changeDouyinPost(id, post => {
      if (time <= Date.now() || !['draft', 'failed', 'scheduled', ''].includes(post.status || 'draft') || post.accountId !== source.accountId || post.updatedAt !== source.updatedAt) throw new Error('草稿已更改，请重试。')
      this.douyinAccount(accountId)
      return { ...post, accountId, status: 'scheduled', scheduledAt: new Date(time).toISOString(), publishError: '', updatedAt: new Date().toISOString() }
    })
    return { message: '抖音定时任务已保存，请保持 Harness 运行。' }
  }
}
