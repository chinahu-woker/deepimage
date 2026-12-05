const assert = require('node:assert/strict')
const test = require('node:test')
const loginRef = 'DEEPIMAGE_NEWAPI_LOGIN_42'
const cookieRef = 'DEEPIMAGE_NEWAPI_SESSION_42'
const modelRef = 'DEEPIMAGE_NEWAPI_42'

async function harness() {
  const { Context } = await import('@deepseek-ai/cordis')
  const { NewApiService } = await import('../src/newapi-service.js')
  const { SessionSecrets, LocalSecretBox } = await import('../src/secret-box.js')
  const state = { stored: new Map([[modelRef, 'sk-previous']]), calls: [], refreshStatus: 200, loginMode: 'ok', activeId: 42, modelKey: 'rotated', validKey: true }
  const credentials = {
    async set(ref, value) { state.stored.set(ref, value) },
    async resolve(ref) { return state.stored.has(ref) ? { value: state.stored.get(ref) } : null },
    async unset(ref) { state.stored.delete(ref) },
  }
  const box = new LocalSecretBox({ keyProvider: async () => Buffer.alloc(32, 8) })
  const ok = (data, cookie) => new Response(JSON.stringify({ success: true, data }), { headers: cookie ? { 'set-cookie': 'new_api_refresh=' + cookie + '; HttpOnly' } : {} })
  const fetchImpl = async (url, options) => {
    const { pathname } = new URL(url)
    state.calls.push(pathname)
    if (pathname === '/api/user/login') {
      assert.deepEqual(JSON.parse(options.body), { username: 'tester', password: 'dummy-only' })
      if (state.loginMode === '2fa') return ok({ require_verification: true, flow_token: 'flow' })
      if (state.loginMode === 'bad') return new Response('', { status: 401 })
      return ok({ access_token: 'login-access', user: { id: state.loginMode === 'wrong-account' ? 99 : 42 } }, 'login-cookie')
    }
    if (pathname === '/api/user/login/verify') {
      assert.deepEqual(JSON.parse(options.body), { flow_token: 'flow', method: '2fa', code: '000000' })
      return ok({ access_token: 'verified-access', user: { id: 42 } }, 'verified-cookie')
    }
    if (pathname === '/api/user/auth/refresh') {
      if (state.refreshStatus !== 200) return new Response('', { status: state.refreshStatus })
      return ok({ access_token: 'refreshed-access', access_expires_at: Math.floor(Date.now() / 1000) + 600, user: { id: 42 } }, 'refreshed-cookie')
    }
    if (pathname === '/api/token/search') return ok({ items: [{ id: 9, name: 'deepImage', status: 1 }], total: 1 })
    if (pathname === '/api/token/9/key') return ok({ key: state.modelKey })
    if (pathname === '/v1/models') {
      if (options.headers.Authorization === 'Bearer sk-previous' && state.previousKeyValid) return ok([{ id: 'chat' }])
      if (options.headers.Authorization === 'Bearer sk-previous') return new Response('', { status: 401 })
      assert.equal(options.headers.Authorization, 'Bearer sk-' + state.modelKey)
      return state.validKey ? ok([{ id: 'chat' }]) : new Response('', { status: 401 })
    }
    if (pathname === '/api/user/auth/logout') return ok({})
    throw new Error('Unexpected route: ' + pathname)
  }
  const create = () => {
    const ctx = new Context()
    ctx.accessor('invocation', { get: () => ({ peer: { principal: { kind: 'owner' } } }) })
    ctx.provide('credentials', credentials)
    return new NewApiService(ctx, {
      readAccount: () => ({ id: state.activeId }),
      sessionSecrets: new SessionSecrets(credentials, box),
      fetch: fetchImpl,
    })
  }
  const request = (svc, path, body) => svc.request({ path, token: '', body })
  const login = (svc, rememberPassword = true, expectedAccountId) => request(svc, '/api/user/login', { username: 'tester', password: 'dummy-only', rememberPassword, expectedAccountId })
  const refresh = (svc, force = false) => request(svc, '/api/user/auth/refresh', { userId: 42, ...(force ? { refreshModelToken: true } : {}) })
  return { state, box, create, request, login, refresh }
}

test('restarts with encrypted opt-in and renews model credentials after a rejected refresh cookie', async () => {
  const { state, box, create, login, refresh, request } = await harness()
  assert.equal((await login(create())).data.remember_password, true)
  assert.match(state.stored.get(loginRef), /^deepoperation:v1:/)
  assert.equal(JSON.parse(await box.open(state.stored.get(loginRef), loginRef)).password, 'dummy-only')
  state.refreshStatus = 401
  const restarted = create()
  const { data: session, recoveredLogin } = await refresh(restarted)
  assert.equal(recoveredLogin, true)
  assert.equal(session.access_token, 'login-access')
  assert.equal(session.remember_password, true)
  assert.equal(Object.values(session).includes('dummy-only'), false)
  assert.equal(state.stored.get(modelRef), 'sk-rotated')
  assert.equal(await box.open(state.stored.get(cookieRef), cookieRef), 'login-cookie')
  await request(restarted, '/api/user/auth/forget-password', { userId: 42 })
  assert.equal(state.stored.has(loginRef), false)
  assert.equal(state.stored.has(cookieRef), true)
  await assert.rejects(() => refresh(restarted), /登录会话已失效/)
  await login(restarted)
  await request(restarted, '/api/user/auth/logout', { userId: 42 })
  assert.equal(state.stored.has(loginRef), false)
  assert.equal(state.stored.has(cookieRef), false)
})

test('refreshes both tokens, validates before replacing, and preserves the existing key on failure', async () => {
  const { state, create, login, refresh } = await harness()
  const svc = create()
  await login(svc, false)
  assert.equal(state.stored.has(loginRef), false)
  state.validKey = false
  const first = (await refresh(svc, true)).data
  assert.equal(first.access_token, 'refreshed-access')
  assert.match(first.model_token_error, /HTTP 401/)
  assert.equal(state.stored.get(modelRef), 'sk-previous')
  state.validKey = true
  const second = (await refresh(svc, true)).data
  assert.equal(second.model_token_error, undefined)
  assert.equal(state.stored.get(modelRef), 'sk-rotated')
  assert.equal(JSON.stringify(second).includes('sk-rotated'), false)
})

test('parallel desktop restore reuses one renewed session and keeps a working model key', async () => {
  const { state, create, login, refresh } = await harness()
  const svc = create()
  await login(svc)
  state.previousKeyValid = true
  const [first, second] = await Promise.all([refresh(svc), refresh(svc)])
  assert.equal(first.data.access_token, second.data.access_token)
  assert.equal(first.data.access_expires_at, second.data.access_expires_at)
  assert.equal(second.reusedAccess, true)
  assert.equal(second.data.remember_password, true)
  assert.equal(state.calls.filter(path => path === '/api/user/auth/refresh').length, 1)
  assert.equal(state.calls.filter(path => /^\/api\/token\//.test(path)).length, 0)
  assert.equal(state.stored.get(modelRef), 'sk-previous')
})

test('requires interactive verification and does not repeatedly retry a rejected password or use it on transient errors', async () => {
  const { state, create, login, refresh, request } = await harness()
  const svc = create()
  state.loginMode = '2fa'
  assert.equal((await login(svc, true, 42)).data.require_verification, true)
  assert.equal(state.stored.has(loginRef), false)
  const verified = await request(svc, '/api/user/login/verify', { flow_token: 'flow', method: '2fa', code: '000000', expectedAccountId: 42 })
  assert.equal(verified.data.remember_password, true)
  state.refreshStatus = 503
  await assert.rejects(() => refresh(svc), /503/)
  assert.equal(state.calls.filter(x => x === '/api/user/login').length, 1)
  state.refreshStatus = 401
  await assert.rejects(() => refresh(svc), /确认密码和两步验证/)
  await assert.rejects(() => refresh(svc), /确认密码和两步验证/)
  assert.equal(state.calls.filter(x => x === '/api/user/login').length, 2)
  assert.equal(state.stored.get(modelRef), 'sk-previous')
  state.loginMode = 'ok'
  await login(svc, true, 42)
  assert.equal((await refresh(svc)).data.access_token, 'login-access')
})

test('rejects a changed login identity without saving credentials for a different account', async () => {
  const { state, create, login, refresh } = await harness()
  const svc = create()
  await login(svc)
  state.refreshStatus = 401
  state.loginMode = 'wrong-account'
  await assert.rejects(() => refresh(svc), /确认密码和两步验证/)
  assert.equal(state.stored.has('DEEPIMAGE_NEWAPI_SESSION_99'), false)
  assert.equal(state.stored.has('DEEPIMAGE_NEWAPI_LOGIN_99'), false)
})
