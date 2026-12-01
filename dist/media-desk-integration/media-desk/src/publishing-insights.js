import { createHash } from 'node:crypto'
import { proposeRules } from './learn.js'
import { tr, withLang } from './i18n.js'
import { importPosts } from './monid.js'
import { applyOps } from './ops.js'

const HOUR = 60 * 60 * 1000
const RETRY = 5 * 60 * 1000
const platformNames = { xiaohongshu: '小红书', douyin: '抖音' }

function count(raw) {
  if (raw == null) return undefined
  const match = /^(\d+(?:\.\d+)?)(万|亿|[kwm])?\+?$/i.exec(String(raw).trim().replaceAll(',', ''))
  if (!match) return undefined
  const value = Math.round(Number(match[1]) * ({ 万: 1e4, 亿: 1e8, w: 1e4, k: 1e3, m: 1e6 }[match[2]?.toLowerCase()] || 1))
  return Number.isSafeInteger(value) ? value : undefined
}

function date(raw) {
  if (!raw) return null
  const value = typeof raw === 'number' ? (raw < 1e12 ? raw * 1000 : raw) : String(raw).replace(/年|月/g, '-').replace('日', '').trim()
  const at = new Date(value)
  return Number.isFinite(at.getTime()) ? at.toISOString() : null
}

export function publishingSnapshot(account, profile, key) {
  const platform = platformNames[account.platform]
  const posts = new Map()
  let partial = false
  let ownerId, nickname, followers, interactions, description, avatar
  if (account.platform === 'xiaohongshu') {
    // The authenticated profile reader returns only the notes loaded on the homepage.
    partial = profile.complete !== true
    const basic = profile.userBasicInfo
    const authors = new Set(profile.feeds.map(feed => feed?.noteCard?.user?.userId).filter(id => typeof id === 'string' && id))
    ownerId = basic.userId || (authors.size === 1 ? authors.values().next().value : undefined)
    nickname = basic.nickname
    description = basic.desc
    avatar = basic.images || basic.imageb
    followers = count(profile.interactions.find(row => row.type === 'fans' || row.name === '粉丝')?.count)
    interactions = count(profile.interactions.find(row => row.type === 'interaction' || row.name === '获赞与收藏')?.count)
    for (const feed of profile.feeds) {
      const card = feed?.noteCard
      if (!card || typeof feed.id !== 'string' || !/^[a-z0-9_-]+$/i.test(feed.id)) { partial = true; continue }
      if (!ownerId || card.user?.userId !== ownerId) { partial = true; continue }
      const v = card.interactInfo || {}
      posts.set(feed.id, { id: feed.id, title: card.displayTitle || '无标题笔记', body: card.desc || '', publishedAt: date(card.time), url: 'https://www.xiaohongshu.com/explore/' + feed.id,
        likes: count(v.likedCount), shares: count(v.sharedCount), comments: count(v.commentCount), saves: count(v.collectedCount), views: count(v.viewCount) })
    }
  } else {
    ownerId = profile.owner?.id
    nickname = profile.owner?.nickname
    avatar = profile.owner?.avatar
    followers = count(profile.owner?.followers)
    partial = !profile.complete
    for (const work of profile.works) {
      if (['审核中', '审核失败', '未通过', '草稿', '定时发布', '待发布', '仅自己可见'].includes(work.status)) continue
      if (work.authorId && work.authorId !== ownerId) { partial = true; continue }
      if (typeof work.platformId !== 'string' || !/^\d{8,}$/.test(work.platformId)) { partial = true; continue }
      const stats = Object.fromEntries(work.metrics.map(row => [row.name, count(row.value)]))
      posts.set(work.platformId, { id: work.platformId, title: work.title, body: '', publishedAt: date(work.date), url: work.url || null,
        views: stats['播放'], likes: stats['点赞'], comments: stats['评论'], shares: stats['分享'], saves: stats['收藏'] })
    }
  }
  const base = account.platform === 'douyin' ? 'https://www.douyin.com/user/' : 'https://www.xiaohongshu.com/user/profile/'
  const url = ownerId ? base + encodeURIComponent(ownerId) : undefined
  const unmeasured = [...posts.values()].filter(post => !['views', 'likes', 'comments', 'shares', 'saves'].some(field => Number.isFinite(post[field]))).length
  return { account: { platform, id: ownerId || key, url }, profile: { nickname: nickname || account.name, followers, description, avatar },
    posts: [...posts.values()], partial, interactions, unmeasured }
}

// Sync only the publishing accounts registered in this Harness profile.
export class PublishingInsights {
  constructor(store, publisher, profileDir) {
    this.store = store
    this.publisher = publisher
    this.scope = createHash('sha256').update(profileDir).digest('hex').slice(0, 16)
    this.jobs = new Map()
    this.statuses = new Map()
    this.rebinding = new Set()
  }
  key(account) { return this.scope + ':' + account.platform + ':' + account.id }
  accounts() { return this.publisher.publishingAccounts() }
  planningAccounts() {
    return this.accounts().map(account => {
      const sessionKey = this.key(account)
      return { ...account, platformName: platformNames[account.platform], sessionKey, identityPending: this.rebinding.has(sessionKey) }
    })
  }
  status(state) {
    return this.accounts().map(account => {
      const key = this.key(account)
      const saved = state.reviewSync?.[key]
      return { key, name: account.name, platform: platformNames[account.platform], ...saved,
        identityPending: this.rebinding.has(key),
        status: this.jobs.has(key) ? 'syncing' : this.statuses.get(key)?.status || (saved ? 'ready' : 'pending'),
        error: this.statuses.get(key)?.error }
    })
  }
  start() {
    const sweep = () => { this.sync().catch(error => console.warn('运营数据同步未启动', error.message)) }
    const onLogin = (platform, id, force, loggedOut) => {
      if (loggedOut) {
        const key = this.key({ platform, id })
        const job = this.jobs.get(key)
        if (job) { job.cancelled = true; job.repeat = false }
        this.statuses.set(key, { status: 'offline', retryAt: Date.now() + HOUR })
        return
      }
      this.sync({ platform, id, confirmed: true, force }).catch(error => console.warn('登录后同步未启动', error.message))
    }
    this.publisher.loginListeners.add(onLogin)
    const timer = setInterval(sweep, RETRY)
    timer.unref?.()
    sweep()
    return () => { this.stopped = true; clearInterval(timer); this.publisher.loginListeners.delete(onLogin) }
  }
  async sync({ platform, id, confirmed = false, force = false } = {}) {
    if (confirmed && force && id) this.rebinding.add(this.key({ platform, id }))
    const state = await this.store.read()
    if (this.stopped) return
    for (const account of this.accounts()) {
      if (id && (account.id !== id || account.platform !== platform)) continue
      const key = this.key(account)
      if (this.jobs.has(key)) {
        // A login can finish while the startup check is still observing an offline session.
        const running = this.jobs.get(key)
        if (confirmed) running.confirmed = true
        if (confirmed && (running.cancelled || (force && running.reading))) {
          running.cancelled = true
          running.repeat = true
        }
        continue
      }
      const last = this.statuses.get(key)
      const fetched = Date.parse(state.reviewSync?.[key]?.fetchedAt) || 0
      const now = Date.now()
      const reconnected = confirmed && ['offline', 'waiting'].includes(last?.status)
      if (!force && !reconnected && (last?.retryAt ? now < last.retryAt : now - fetched < HOUR)) continue
      const job = { confirmed }
      this.jobs.set(key, job)
      job.done = this.collect(account, key, job).catch(error => {
        if (this.stopped || job.cancelled) return
        this.statuses.set(key, { status: 'error', error: String(error.message || error).slice(0, 240), retryAt: Date.now() + RETRY })
      }).finally(() => {
        this.jobs.delete(key)
        if (job.repeat && !this.stopped) return this.sync({ platform: account.platform, id: account.id, confirmed: true, force: true })
      })
    }
  }
  async collect(account, key, job) {
    const { platform, id } = account
    if (!job.confirmed) {
      const result = await this.publisher.accountStatus(id, platform)
      if (this.stopped || job.cancelled) return
      if (!job.confirmed && result.authState !== 'online') {
        this.statuses.set(key, { status: result.authState === 'offline' ? 'offline' : 'waiting', error: result.message, retryAt: Date.now() + (result.authState === 'offline' ? HOUR : RETRY) })
        return
      }
    }
    if (this.stopped || job.cancelled) return
    job.reading = true
    const now = new Date().toISOString()
    const { profile } = await this.publisher.accountProfile(id, platform, { analytics: true })
    const snapshot = publishingSnapshot(account, profile, key)
    await this.store.mutate('同步账号运营数据', draft => {
      if (this.stopped || job.cancelled || !this.accounts().some(a => this.key(a) === key)) return
      draft.reviewSync ??= {}
      if (draft.reviewSync[key]?.fetchedAt >= now) return
      const prior = draft.reviewSync[key]
      const resolved = snapshot.account.id !== key
      const replaced = !resolved && this.rebinding.has(key)
      if (replaced) {
        const previous = draft.accounts.find(row => row.sessionKey === key && row.externalId !== `${snapshot.account.platform}:${key}`)
        if (previous) delete previous.sessionKey
      }
      importPosts(draft, { ...snapshot, now, observe: true, sessionKey: key })
      const owner = resolved || replaced ? snapshot.account.id : prior?.owner ?? key
      draft.reviewSync[key] = { fetchedAt: now, count: snapshot.posts.length, partial: snapshot.partial, unmeasured: snapshot.unmeasured,
        owner, followers: (resolved ? snapshot.profile.followers : undefined) ?? (prior?.owner === owner ? prior.followers : undefined),
        interactions: (resolved ? snapshot.interactions : undefined) ?? (prior?.owner === owner ? prior.interactions : undefined) }
      withLang(draft.sampleLang, () => {
        const pending = draft.skills.filter(skill => !skill.sample && skill.status === 'proposed' && ['数据复盘', 'Insights'].includes(skill.source))
        const rules = proposeRules({ ...draft, skills: draft.skills.filter(skill => !skill.sample && !pending.includes(skill)) })
          .filter(rule => rule.source === tr('数据复盘'))
        for (const skill of pending) {
          const rule = rules.find(row => row.name === skill.name)
          skill.reviewOutdated = !rule
          if (rule) Object.assign(skill, { rule: rule.rule, evidence: rule.evidence, confidence: rule.confidence })
        }
        applyOps(draft, rules.filter(rule => !pending.some(skill => skill.name === rule.name))
          .map(rule => ({ op: 'add_skill', ...rule, status: 'proposed' })))
      })
    }, { undoable: false })
    if (!job.cancelled) {
      this.rebinding.delete(key)
      this.statuses.set(key, { status: 'ready' })
    }
  }
}
