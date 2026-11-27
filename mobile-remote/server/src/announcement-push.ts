import { createHash, createHmac, randomUUID } from 'node:crypto'
import { Pool, type PoolClient } from 'pg'

const digest = (s: string) => createHash('sha256').update(s).digest('hex')
export const noticeOriginHash = (origin: string) => digest(new URL(origin).origin)
export const noticeTag = (origin: string) => `newapi_notice_${noticeOriginHash(origin).slice(0, 24)}`
export type Announcement = { id: string; content: string; published: string }
export function announcements(status: unknown): Announcement[] {
  if (!status || typeof status !== 'object') throw new Error('INVALID_STATUS')
  const s = status as Record<string, unknown>
  let rows = s.announcements
  if (typeof rows === 'string') rows = JSON.parse(rows)
  if (!Array.isArray(rows)) throw new Error('INVALID_ANNOUNCEMENTS')
  return rows.flatMap(row => {
    if (!row || typeof row.content !== 'string' || !row.content.trim()) return []
    const published = typeof row.publishDate === 'string' ? row.publishDate : ''
    return [{ id: digest(`${row.id ?? ''}\n${published}\n${row.content}`), content: row.content, published }]
  })
}
export type PushApp = { key: string; platform: 'ANDROID' | 'iOS' }
export type PushConfig = { accessKey: string; accessSecret: string; securityToken?: string; apps: PushApp[]; apnsEnv: 'PRODUCT' | 'DEV'; xiaomiChannel?: string; huaweiCategory?: string }
const encode = (s: string) => encodeURIComponent(s).replace(/[!'()*]/g, c => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)
export function signedPush(params: Record<string, string>, accessKey: string, secret: string, now = new Date(), nonce: string = randomUUID()) {
  const values: Record<string, string> = { ...params, Format: 'JSON', Version: '2016-08-01', AccessKeyId: accessKey, SignatureMethod: 'HMAC-SHA1', SignatureVersion: '1.0', SignatureNonce: nonce, Timestamp: now.toISOString().replace(/\.\d{3}Z$/, 'Z') }
  const canonical = Object.keys(values).sort().map(k => `${encode(k)}=${encode(values[k])}`).join('&')
  values.Signature = createHmac('sha1', `${secret}&`).update(`POST&%2F&${encode(canonical)}`).digest('base64')
  return new URLSearchParams(values)
}
export function pushParameters(origin: string, app: PushApp, notice: Announcement, config: Pick<PushConfig, 'apnsEnv' | 'xiaomiChannel' | 'huaweiCategory'>) {
  const body = [...notice.content.replace(/<[^>]*>/g, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[#*_`>]/g, '').replace(/\s+/g, ' ').trim()].slice(0, 100).join('') || '有新的站点公告'
  const extra = JSON.stringify({ type: 'newapi_announcement', originHash: noticeOriginHash(origin), id: notice.id })
  const params: Record<string, string> = {
    Action: 'Push', AppKey: app.key, DeviceType: app.platform, PushType: 'NOTICE', Target: 'TAG', TargetValue: noticeTag(origin),
    Title: 'deepOperation · 站点公告', Body: body, StoreOffline: 'true',
    IdempotentToken: digest(`${noticeOriginHash(origin)}:${app.platform}:${app.key}:${notice.id}`).slice(0, 64),
  }
  if (app.platform === 'ANDROID') Object.assign(params, {
    AndroidOpenType: 'APPLICATION', AndroidNotificationChannel: 'newapi_announcements', AndroidExtParameters: extra,
    AndroidPopupActivity: 'app.deepoperation.mobile.push.AnnouncementPopupActivity', AndroidPopupTitle: params.Title, AndroidPopupBody: body,
    ...(config.xiaomiChannel ? { AndroidNotificationXiaomiChannel: config.xiaomiChannel } : {}),
    ...(config.huaweiCategory ? { AndroidMessageHuaweiCategory: config.huaweiCategory } : {}),
  })
  else Object.assign(params, { iOSApnsEnv: config.apnsEnv, iOSExtParameters: extra, iOSMusic: 'default', iOSNotificationCollapseId: notice.id.slice(0, 64) })
  return params
}
export class AliyunAnnouncementPush {
  constructor(private config: PushConfig, private fetcher: typeof fetch = fetch) {}
  async send(origin: string, app: PushApp, notice: Announcement) {
    const params = pushParameters(origin, app, notice, this.config)
    if (this.config.securityToken) params.SecurityToken = this.config.securityToken
    const response = await this.fetcher('https://cloudpush.aliyuncs.com/', {
      method: 'POST', redirect: 'error', headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: signedPush(params, this.config.accessKey, this.config.accessSecret), signal: AbortSignal.timeout(15_000),
    })
    const result = await response.json() as Record<string, unknown>
    if (!response.ok || result.Code || !result.MessageId) throw new Error('ALIYUN_PUSH_REJECTED')
    return String(result.MessageId)
  }
}
export function pushConfig(env: NodeJS.ProcessEnv = process.env): PushConfig | undefined {
  if (env.ALIYUN_PUSH_ENABLED !== 'true') return undefined
  const accessKey = env.ALIYUN_ACCESS_KEY_ID, accessSecret = env.ALIYUN_ACCESS_KEY_SECRET
  const apps: PushApp[] = []
  for (const [key, platform] of [[env.ALIYUN_PUSH_ANDROID_APP_KEY, 'ANDROID'], [env.ALIYUN_PUSH_IOS_APP_KEY, 'iOS']] as const) {
    if (key) { if (!/^\d+$/.test(key)) throw new Error('INVALID_PUSH_APP_KEY'); apps.push({ key, platform }) }
  }
  if (!accessKey || !accessSecret || !apps.length || !env.DATABASE_URL || !env.NEWAPI_BASE_URL) throw new Error('PUSH_CONFIGURATION_REQUIRED')
  if (env.ALIYUN_PUSH_APNS_ENV && !['PRODUCT', 'DEV'].includes(env.ALIYUN_PUSH_APNS_ENV)) throw new Error('INVALID_APNS_ENV')
  const url = new URL(env.NEWAPI_BASE_URL)
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('PUSH_REQUIRES_PUBLIC_HTTPS_ORIGIN')
  return { accessKey, accessSecret, apps, securityToken: env.ALIYUN_SECURITY_TOKEN, apnsEnv: env.ALIYUN_PUSH_APNS_ENV === 'DEV' ? 'DEV' : 'PRODUCT', xiaomiChannel: env.ALIYUN_PUSH_XIAOMI_CHANNEL, huaweiCategory: env.ALIYUN_PUSH_HUAWEI_CATEGORY }
}

/** Public announcements only. No relay/admin/model credentials or user messages are collected. */
export class AnnouncementWorker {
  private timer?: NodeJS.Timeout
  private running?: Promise<void>
  private stopped = false
  private healthy = false
  private readonly origin: string
  constructor(private pool: Pool, origin: string, private apps: PushApp[], private sender: Pick<AliyunAnnouncementPush, 'send'>, private fetcher: typeof fetch = fetch) { this.origin = new URL(origin).origin }
  get ready() { return this.healthy }
  async start() {
    await this.pool.query(`CREATE TABLE IF NOT EXISTS deepoperation_notice_push (origin text PRIMARY KEY, initialized boolean NOT NULL DEFAULT false);
      CREATE TABLE IF NOT EXISTS deepoperation_notice_seen (origin text NOT NULL, id text NOT NULL, PRIMARY KEY(origin,id));
      CREATE TABLE IF NOT EXISTS deepoperation_notice_outbox (origin text NOT NULL, app_key text NOT NULL, platform text NOT NULL, id text NOT NULL, notice jsonb NOT NULL, sent boolean NOT NULL DEFAULT false, attempts integer NOT NULL DEFAULT 0, retry_at timestamptz NOT NULL DEFAULT now(), created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(origin,app_key,platform,id));`)
    await this.cycle()
    if (!this.stopped) this.timer = setInterval(() => { void this.cycle() }, 10_000)
  }
  private cycle() {
    if (this.stopped) return Promise.resolve()
    if (this.running) return this.running
    this.running = this.tick().then(() => { this.healthy = true }, () => { this.healthy = false; process.stderr.write('Announcement push: sync failed; will retry.\n') }).finally(() => { this.running = undefined })
    return this.running
  }
  private async transaction<T>(run: (c: PoolClient) => Promise<T>) {
    const client = await this.pool.connect()
    try { await client.query('BEGIN'); const v = await run(client); await client.query('COMMIT'); return v }
    catch (e) { await client.query('ROLLBACK'); throw e }
    finally { client.release() }
  }
  async tick() {
    // A malformed/failed read never clears the baseline or schedules notices.
    const response = await this.fetcher(new URL('/api/status', this.origin), { redirect: 'error', signal: AbortSignal.timeout(10_000), headers: { accept: 'application/json' } })
    if (!response.ok) throw new Error('NEWAPI_STATUS_UNAVAILABLE')
    const envelope = await response.json() as Record<string, unknown>
    if (envelope.success !== true) throw new Error('NEWAPI_STATUS_UNAVAILABLE')
    const allNotices = announcements(envelope.data)
    const visible = (envelope.data as Record<string, unknown>).announcements_enabled
    const enabled = visible !== false && visible !== 'false'
    const notices = enabled ? allNotices : []
    await this.transaction(async c => {
      const locked = await c.query('SELECT pg_try_advisory_xact_lock(hashtext($1)) AS locked', [`newapi_notice:${this.origin}`])
      if (!locked.rows[0].locked) return
      await c.query('INSERT INTO deepoperation_notice_push(origin) VALUES($1) ON CONFLICT DO NOTHING', [this.origin])
      const { rows } = await c.query('SELECT initialized FROM deepoperation_notice_push WHERE origin=$1 FOR UPDATE', [this.origin])
      for (const notice of allNotices) {
        const inserted = await c.query('INSERT INTO deepoperation_notice_seen(origin,id) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING id', [this.origin, notice.id])
        if (enabled && rows[0].initialized && inserted.rowCount) for (const app of this.apps) await c.query('INSERT INTO deepoperation_notice_outbox(origin,app_key,platform,id,notice) VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING', [this.origin, app.key, app.platform, notice.id, JSON.stringify(notice)])
      }
      await c.query('UPDATE deepoperation_notice_push SET initialized=true WHERE origin=$1', [this.origin])
    })
    // Keep sends in separate transactions: failure of one target does not undo another.
    for (let i = 0; i < 20; i++) {
      const consumed = await this.transaction(async c => {
        const { rows } = await c.query('SELECT * FROM deepoperation_notice_outbox WHERE origin=$1 AND NOT sent AND retry_at<=now() ORDER BY created_at FOR UPDATE SKIP LOCKED LIMIT 1', [this.origin])
        const row = rows[0]
        if (!row) return false
        const app = this.apps.find(a => a.key === row.app_key && a.platform === row.platform)
        // Removed notices/disabled feeds must not be delivered from a stale outbox.
        if (!app || !notices.some(n => n.id === row.id) || Date.now() - new Date(row.created_at).getTime() > 72 * 3600_000) {
          await c.query('DELETE FROM deepoperation_notice_outbox WHERE origin=$1 AND app_key=$2 AND platform=$3 AND id=$4', [this.origin, row.app_key, row.platform, row.id]); return true
        }
        try {
          await this.sender.send(this.origin, app, row.notice)
          await c.query('UPDATE deepoperation_notice_outbox SET sent=true WHERE origin=$1 AND app_key=$2 AND platform=$3 AND id=$4', [this.origin, row.app_key, row.platform, row.id])
        } catch {
          await c.query("UPDATE deepoperation_notice_outbox SET attempts=attempts+1,retry_at=now()+make_interval(secs=>LEAST(3600,10*power(2,LEAST(attempts,8)))::int) WHERE origin=$1 AND app_key=$2 AND platform=$3 AND id=$4", [this.origin, row.app_key, row.platform, row.id])
        }
        return true
      })
      if (!consumed) break
    }
    await this.pool.query("DELETE FROM deepoperation_notice_outbox WHERE sent AND created_at < now()-interval '30 days'")
  }
  async close() { this.stopped = true; if (this.timer) clearInterval(this.timer); await this.running; await this.pool.end() }
}
export async function startAnnouncementPush(env: NodeJS.ProcessEnv = process.env) {
  const config = pushConfig(env)
  if (!config) return undefined
  const worker = new AnnouncementWorker(new Pool({ connectionString: env.DATABASE_URL, max: 2 }), env.NEWAPI_BASE_URL!, config.apps, new AliyunAnnouncementPush(config))
  try { await worker.start(); return worker } catch (e) { await worker.close(); throw e }
}
