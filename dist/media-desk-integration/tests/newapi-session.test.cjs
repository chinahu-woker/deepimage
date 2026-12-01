const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

const source = fs.readFileSync(path.join(__dirname, '../src/index.js'), 'utf8')
const stored = new Map()
let revoked = false
let forbidden = false
let expectedCookie = 'refresh-1'
let refreshCount = 0
let logoutFailure = false
let logoutCount = 0
let fetchImpl = async (url, options) => {
  const route = new URL(url).pathname
  if (route === '/api/user/login') return new Response(JSON.stringify({ success: true, data: { user: { id: 42 }, access_token: 'access-1' } }), { headers: { 'set-cookie': 'new_api_refresh=refresh-1; HttpOnly; Secure' } })
  if (route === '/api/user/auth/logout') {
    logoutCount++
    assert.equal(options.body, '{}')
    assert.equal(options.headers.Cookie, `new_api_refresh=${expectedCookie}`)
    if (logoutFailure) throw new Error('Network unavailable')
    return new Response(JSON.stringify({ success: true }), { status: 200 })
  }
  if (route === '/api/user/auth/refresh') {
    if (forbidden) return new Response('', { status: 403 })
    if (revoked || options.headers.Cookie !== `new_api_refresh=${expectedCookie}`) return new Response('', { status: 401 })
    expectedCookie = `refresh-${++refreshCount + 1}`
    return new Response(JSON.stringify({ success: true, data: { user: { id: 42 }, access_token: `access-${refreshCount + 1}` } }), { headers: { 'set-cookie': `new_api_refresh=${expectedCookie}; HttpOnly; Secure' }` } })
  }
  if (route === '/api/user/self' || route === '/v1/models') return new Response('', { status: 401 })
  throw new Error(`Unexpected route ${route}`)
}
const filterStart = source.indexOf('  const availableProviders = (providers, kind) => {')
const filterEnd = source.indexOf('  const imageProviders = ', filterStart)
assert.ok(filterStart >= 0 && filterEnd > filterStart)
const filterContext = { config: { newApiAccount: { get: () => filterContext.account } }, indexProviders: providers => providers, account: { id: 42 } }
vm.runInNewContext(source.slice(filterStart, filterEnd) + '\nglobalThis.availableProviders = availableProviders', filterContext)
const providers = [
  { id: 'newapi:42:image:a', apiKeyEnv: 'DEEPIMAGE_NEWAPI_42' },
  { id: 'renamed', apiKeyEnv: 'DEEPIMAGE_NEWAPI_42' },
  { id: 'newapi:43:image:b', apiKeyEnv: 'DEEPIMAGE_NEWAPI_43' },
  { id: 'manual', apiKeyEnv: 'CUSTOM_KEY' },
]
assert.deepEqual(Array.from(filterContext.availableProviders(providers, 'image'), p => p.id), ['newapi:42:image:a', 'renamed', 'manual'])
filterContext.account = null
assert.deepEqual(Array.from(filterContext.availableProviders(providers, 'image'), p => p.id), ['manual'])
filterContext.account = { id: 43 }
assert.deepEqual(Array.from(filterContext.availableProviders(providers, 'image'), p => p.id), ['newapi:43:image:b', 'manual'])
const credentials = {
  async set(ref, value) { stored.set(ref, value) },
  async resolve(ref) { return stored.has(ref) ? { value: stored.get(ref) } : null },
  async unset(ref) { stored.delete(ref) },
}
const request = (path, body) => ({ path, token: '', body })
;(async () => {
  const { Context } = await import('@deepseek-ai/cordis')
  const { NewApiService } = await import('../src/newapi-service.js')
  const { SessionSecrets, LocalSecretBox } = await import('../src/secret-box.js')
  const box = new LocalSecretBox({ keyProvider: async () => Buffer.alloc(32, 7) })
  const makeContext = (owner = true) => {
    const ctx = new Context()
    if (owner) ctx.accessor('invocation', { get: () => ({ peer: { principal: { kind: 'owner' } } }) })
    ctx.provide('credentials', credentials)
    return ctx
  }
  const sessionSecrets = new SessionSecrets(credentials, box)
  const createService = (ctx, extra = {}) => new NewApiService(ctx, { sessionSecrets, fetch: (...args) => fetchImpl(...args), ...extra })
  const firstCtx = makeContext()
  const first = createService(firstCtx)
  await first.request(request('/api/user/login', { username: 'test', password: 'test' }))
  assert.match(stored.get('DEEPIMAGE_NEWAPI_SESSION_42'), /^deepoperation:v1:/)
  assert.equal(await box.open(stored.get('DEEPIMAGE_NEWAPI_SESSION_42'), 'DEEPIMAGE_NEWAPI_SESSION_42'), 'refresh-1')
  const restartedCtx = makeContext()
  const restarted = createService(restartedCtx)
  const result = await restarted.request(request('/api/user/auth/refresh', { userId: 42 }))
  assert.equal(result.data.access_token, 'access-2')
  assert.equal(await box.open(stored.get('DEEPIMAGE_NEWAPI_SESSION_42'), 'DEEPIMAGE_NEWAPI_SESSION_42'), 'refresh-2')
  const concurrent = await Promise.all([restarted.request(request('/api/user/auth/refresh', { userId: 42 })), restarted.request(request('/api/user/auth/refresh', { userId: 42 }))])
  assert.equal(concurrent.length, 2)
  assert.equal(await box.open(stored.get('DEEPIMAGE_NEWAPI_SESSION_42'), 'DEEPIMAGE_NEWAPI_SESSION_42'), 'refresh-4')
  stored.set('DEEPIMAGE_NEWAPI_42', 'api-key')
  logoutFailure = true
  await assert.rejects(() => restarted.request(request('/api/user/auth/logout', { userId: 42 })), /Network unavailable/)
  assert.equal(await box.open(stored.get('DEEPIMAGE_NEWAPI_SESSION_42'), 'DEEPIMAGE_NEWAPI_SESSION_42'), 'refresh-4')
  assert.equal(stored.get('DEEPIMAGE_NEWAPI_42'), 'api-key')
  logoutFailure = false
  await restarted.request(request('/api/user/auth/logout', { userId: 42 }))
  assert.equal(stored.has('DEEPIMAGE_NEWAPI_SESSION_42'), false)
  assert.equal(stored.has('DEEPIMAGE_NEWAPI_42'), false)
  assert.equal(logoutCount, 2)
  await restarted.request(request('/api/user/auth/logout', { userId: 42 }))
  assert.equal(logoutCount, 2)
  await assert.rejects(() => restarted.request(request('/api/user/auth/refresh', { userId: 42 })), /未找到可恢复/)
  stored.set('DEEPIMAGE_NEWAPI_SESSION_42', expectedCookie)
  stored.set('DEEPIMAGE_NEWAPI_42', 'api-key')
  forbidden = true
  await assert.rejects(() => restarted.request(request('/api/user/auth/refresh', { userId: 42 })), /HTTP 403/)
  assert.equal(stored.get('DEEPIMAGE_NEWAPI_42'), 'api-key')
  forbidden = false
  await assert.rejects(() => restarted.request({ path: '/api/user/self', token: 'access', body: null }), /登录会话已失效/)
  await assert.rejects(() => restarted.request({ path: '/v1/models', token: 'api-key', body: null }), /HTTP 401/)
  revoked = true
  await assert.rejects(() => restarted.request(request('/api/user/auth/refresh', { userId: 42 })), /登录会话已失效/)
  await assert.rejects(() => restarted.request(request('/api/user/auth/refresh', { userId: 99 })), /未找到可恢复/)
  await restarted.request(request('/api/user/auth/forget', { userId: 42 }))
  assert.equal(stored.has('DEEPIMAGE_NEWAPI_SESSION_42'), false)
  assert.equal(stored.has('DEEPIMAGE_NEWAPI_42'), false)
  assert.equal(logoutCount, 2)

  const trendRequests = []
  let activeId = 42
  const trendsCtx = makeContext(false)
  const trends = createService(trendsCtx, { readAccount: () => ({ id: activeId }) })
  trends.accessSession = { id: 42, token: 'access-old', expiresAt: Date.now() + 60000 }
  revoked = false
  stored.set('DEEPIMAGE_NEWAPI_SESSION_42', expectedCookie)
  const renewed = 'Bearer access-' + (refreshCount + 2)
  const upstream = fetchImpl
  fetchImpl = async (url, options) => {
    if (new URL(url).hostname === 'token.aikna.cn') return upstream(url, options)
    assert.equal(url, 'https://distance.aikna.cn/api/v1/workbench/trends')
    assert.equal(options.redirect, 'error')
    const bearer = options.headers.Authorization
    trendRequests.push(bearer)
    return bearer === 'Bearer access-old' ? new Response('', { status: 401 }) : Response.json({ sources: [] })
  }
  await assert.rejects(() => trends.editorialTrends(42, { kind: 'guest' }), /所有者/)
  await assert.rejects(() => trends.request(request('/api/user/auth/refresh', { userId: 42 })), /所有者/)
  assert.deepEqual(await trends.editorialTrends(42, { kind: 'owner' }), { sources: [] })
  assert.deepEqual(trendRequests, ['Bearer access-old', renewed])
  activeId = 43
  await assert.rejects(() => trends.editorialTrends(42, { kind: 'owner' }), /请先登录/)
  assert.equal(trendRequests.length, 2)
  await Promise.all([firstCtx.fiber.dispose(), restartedCtx.fiber.dispose(), trendsCtx.fiber.dispose()])
  console.log('New API session checks passed: saved, restored after restart, rotated safely, logged out and handled expiry.')
})().catch(error => { console.error(error); process.exitCode = 1 })
