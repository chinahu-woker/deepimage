import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createHash, createHmac } from 'node:crypto'
import { Pool } from 'pg'
import { AnnouncementWorker, AliyunAnnouncementPush, announcements, noticeTag, noticeOriginHash, pushConfig, pushParameters, signedPush } from '../src/announcement-push.js'

const origin = 'https://token.example.test'
const notice = { id: 'a'.repeat(64), content: '## 新公告\n请查看 [站点](https://example.test)', published: '2026-11-26' }
const app = { key: '12345', platform: 'ANDROID' as const }
const config = { accessKey: 'fixture-key', accessSecret: 'fixture-secret', apps: [app], apnsEnv: 'PRODUCT' as const }

test('public announcement identity matches the mobile contract, including Unicode', () => {
  const value = announcements({ announcements: [{ id: 12, publishDate: 'today', content: '你好，世界！' }], announcements_enabled: true })[0]
  assert.equal(value.id, createHash('sha256').update('12\ntoday\n你好，世界！').digest('hex'))
  assert.equal(noticeTag(origin + '/path'), noticeTag(origin))
  assert.equal(noticeTag(origin), `newapi_notice_${noticeOriginHash(origin).slice(0, 24)}`)
  assert.throws(() => announcements({ announcements: 'invalid json' }))
})
test('push configuration stays disabled until provisioned and rejects partial credentials', () => {
  assert.equal(pushConfig({}), undefined)
  assert.throws(() => pushConfig({ ALIYUN_PUSH_ENABLED: 'true' }), /CONFIGURATION_REQUIRED/)
  assert.throws(() => pushConfig({ ALIYUN_PUSH_ENABLED: 'true', ALIYUN_ACCESS_KEY_ID: 'id', ALIYUN_ACCESS_KEY_SECRET: 'secret', ALIYUN_PUSH_ANDROID_APP_KEY: '12345', DATABASE_URL: 'fixture', NEWAPI_BASE_URL: 'http://insecure.test' }), /HTTPS/)
})
test('push uses the site tag, stable idempotency and native offline popup rather than an arbitrary URL', () => {
  const params = pushParameters(origin, app, notice, config)
  assert.equal(params.Target, 'TAG'); assert.equal(params.StoreOffline, 'true')
  assert.equal(params.AndroidNotificationChannel, 'newapi_announcements')
  assert.equal(params.AndroidPopupActivity, 'app.deepoperation.mobile.push.AnnouncementPopupActivity')
  assert.equal(params.AndroidOpenUrl, undefined)
  assert.equal(params.IdempotentToken, pushParameters(origin, app, notice, config).IdempotentToken)
  assert.notEqual(params.IdempotentToken, pushParameters(origin, { key: '67890', platform: 'iOS' }, notice, config).IdempotentToken)
  const payload = JSON.parse(params.AndroidExtParameters)
  assert.deepEqual(payload, { type: 'newapi_announcement', originHash: noticeOriginHash(origin), id: notice.id })
  assert.equal(params.Body.includes('https://'), false)
})
test('RPC signature handles Unicode and reserved characters and is verified independently', () => {
  const params = signedPush({ Action: 'Push', Body: '你好 + * /' }, 'fixture', 'secret', new Date('2026-11-26T00:00:00Z'), 'nonce')
  const signature = params.get('Signature'); params.delete('Signature')
  const escaped = (v: string) => encodeURIComponent(v).replace(/[!'()*]/g, c => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)
  const canonical = [...params].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([k, v]) => `${escaped(k)}=${escaped(v)}`).join('&')
  assert.equal(signature, createHmac('sha1', 'secret&').update('POST&%2F&' + escaped(canonical)).digest('base64'))
})
test('Aliyun transport sends credentials over HTTPS POST only and does not expose upstream errors', async () => {
  const sender = new AliyunAnnouncementPush(config, async (url, options) => {
    assert.equal(url, 'https://cloudpush.aliyuncs.com/')
    assert.equal(options?.method, 'POST'); assert.equal(options?.redirect, 'error')
    assert.equal((options?.body as URLSearchParams).get('AccessKeyId'), 'fixture-key')
    return new Response(JSON.stringify({ Code: 'Denied', Message: 'secret fixture detail' }), { status: 403 })
  })
  await assert.rejects(sender.send(origin, app, notice), error => error instanceof Error && error.message === 'ALIYUN_PUSH_REJECTED')
})

const db = process.env.NOTICE_TEST_DATABASE_URL
// The integration database must be an explicitly named disposable fixture.
if (db && !new URL(db).pathname.startsWith('/do_notice_test_')) throw new Error('Use a disposable do_notice_test_ database.')
test('PostgreSQL baseline, durable retry, disabled-feed suppression, dedup and removed notices', { skip: !db }, async () => {
  const pool = new Pool({ connectionString: db })
  const site = `https://${Date.now()}.example.test`
  let enabled = true
  let rows = [{ id: 1, publishDate: 'old', content: 'Historical announcement' }]
  let reject = false
  const delivered: string[] = []
  const worker = new AnnouncementWorker(pool, site, [app], { async send(_, __, value) {
    if (reject) throw new Error('temporary')
    delivered.push(value.id); return 'sent'
  } }, async () => new Response(JSON.stringify({ success: true, data: { announcements: rows, announcements_enabled: enabled } })))
  try {
    await worker.start(); assert.equal(delivered.length, 0)
    rows = [...rows, { id: 2, publishDate: 'new', content: 'New announcement' }]
    await worker.tick(); await worker.tick(); assert.equal(delivered.length, 1)
    reject = true; rows.push({ id: 3, publishDate: 'retry', content: 'Retry announcement' }); await worker.tick()
    const pending = await pool.query('SELECT attempts FROM deepoperation_notice_outbox WHERE origin=$1 AND NOT sent', [site])
    assert.equal(pending.rows[0].attempts, 1)
    await pool.query('UPDATE deepoperation_notice_outbox SET retry_at=now() WHERE origin=$1', [site])
    reject = false; await worker.tick(); assert.equal(delivered.length, 2)
    enabled = false; rows.push({ id: 4, publishDate: 'hidden', content: 'Suppressed while disabled' }); await worker.tick()
    enabled = true; await worker.tick(); assert.equal(delivered.length, 2)
    reject = true; rows.push({ id: 5, publishDate: 'removed', content: 'Removed before retry' }); await worker.tick()
    rows = rows.filter(r => r.id !== 5)
    await pool.query('UPDATE deepoperation_notice_outbox SET retry_at=now() WHERE origin=$1', [site])
    reject = false; await worker.tick(); assert.equal(delivered.length, 2)
    const remains = await pool.query('SELECT count(*) AS count FROM deepoperation_notice_outbox WHERE origin=$1 AND NOT sent', [site])
    assert.equal(remains.rows[0].count, '0')
    // A second worker with the same durable state must not rebroadcast on startup.
    const other = new AnnouncementWorker(new Pool({ connectionString: db }), site, [app], { async send(){ throw new Error('must not send') } }, async () => new Response(JSON.stringify({ success: true, data: { announcements: rows } })))
    await other.start(); await other.close()
  } finally { await worker.close() }
})
