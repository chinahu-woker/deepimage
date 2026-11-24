import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { Context, Service } from '@deepseek-ai/cordis'
import { TypertGatewayService } from '@deepseek-ai/dsh-api-gateway'

test('rc.5 Gateway preserves the local owner when exchanging the New API session', async () => {
  const config = JSON.parse(await readFile(new URL('../../pc-source.json', import.meta.url), 'utf8'))
  const root = process.env.DEEP_OPERATION_PLUGIN_ROOT || resolve(fileURLToPath(new URL('../../', import.meta.url)), config.root)
  const { SessionSecrets, LocalSecretBox } = await import(pathToFileURL(join(root, 'src/secret-box.js')).href)
  const source = await readFile(join(root, 'src/index.js'), 'utf8')
  const start = source.indexOf('class NewApiService extends Service'), end = source.indexOf('\nfunction commonProviderFields()', start)
  assert.ok(start > 0 && end > start)
  const NewApiService = new Function('Service', 'credentialRef', 'LOCAL_HOSTS', 'SessionSecrets', source.slice(start, end) + '\nreturn NewApiService;')(Service, (name: string) => name, new Set(['localhost', '127.0.0.1', '[::1]']), SessionSecrets)
  const ctx: any = new Context()
  ctx.accessor('invocation', { get: () => undefined })
  let current = 42
  const stored = new Map([['DEEPIMAGE_NEWAPI_SESSION_42', 'local-test-cookie']])
  ctx.provide('credentials', { async resolve(key: string) { return stored.has(key) ? { value: stored.get(key) } : null }, async set(key: string, value: string) { stored.set(key, value) } })
  const service = new NewApiService(ctx, { readAccount: () => ({ id: current }) })
  service.sessionSecrets = new SessionSecrets(ctx.credentials, new LocalSecretBox({ keyProvider: async () => Buffer.alloc(32, 9) }))
  class Caller extends Service {
    typertRemote: unknown
    constructor(ctx: any) { super(ctx, 'caller'); this.typertRemote = Object.freeze({ service: this, serviceKey: this.name, namespace: this.name }) }
    async request() { const ctx = (this as any).ctx; assert.equal(ctx.invocation.peer.principal.kind, 'owner'); return ctx.get('deepImageNewApi').authorizeRemoteAccount(42, 'https://relay.invalid') }
  }
  new Caller(ctx)
  const codec = { mode: 'strict', typeSymbol: 'fixture#json', create: () => ({ parse: (v: unknown) => v }) }
  const descriptor = { id: 'caller/request', service: 'caller', namespace: 'caller', method: 'request', invocation: { kind: 'direct' }, parameters: [], result: codec }
  ctx.provide('typert', { local: { get: (key: string) => key === 'caller/request' ? descriptor : undefined, hasSeen: () => false } })
  ctx.provide('remoteAccess', { decide: () => ({ kind: 'deny', reason: 'test' }) })
  const gateway = new TypertGatewayService(ctx, { websocketHeartbeatIntervalMs: 1000, streamInboxBytes: 1048576 })
  const original = globalThis.fetch
  let refreshes = 0, exchanges = 0
  let rejectAccess = false, rateLimited = false
  globalThis.fetch = async (url, options) => {
    if (new URL(String(url)).pathname === '/api/user/auth/refresh') {
      refreshes++
      if (rateLimited) return new Response(null, { status: 429, headers: { 'Retry-After': '20' } })
      return Response.json({ success: true, data: { user: { id: 42 }, access_token: `test-account-access-${refreshes}`, access_expires_at: Date.now() / 1000 + 600 } }, { headers: { 'set-cookie': 'new_api_refresh=next-test-cookie; HttpOnly; Secure' } })
    }
    exchanges++
    if (rejectAccess) { rejectAccess = false; return new Response(null, { status: 401 }) }
    assert.equal(new Headers(options?.headers).get('Authorization'), `Bearer test-account-access-${refreshes}`)
    return Response.json({ token: 'test-relay-account-token', account: 'owner-42' })
  }
  const authorize = () => gateway.invoke({ namespace: 'caller', method: 'request', args: {}, peer: { principal: { kind: 'owner' }, signal: new AbortController().signal } } as any)
  try {
    const result: any = await authorize()
    assert.equal(result.account, 'owner-42')
    await authorize()
    assert.equal(refreshes, 1, 'an unexpired session is reused')
    rejectAccess = true
    await authorize()
    assert.equal(refreshes, 2, 'a rejected cached token is refreshed once')
    assert.equal(exchanges, 4)
    rejectAccess = true
    rateLimited = true
    await assert.rejects(authorize, /HTTP 429.*20 秒后重试/)
    await assert.rejects(authorize, /HTTP 429/)
    assert.equal(refreshes, 3, 'the next attempt honors Retry-After without contacting New API')
    assert.equal(exchanges, 5, 'no relay exchange is made without a valid session')
    assert.equal(await ctx.get('deepImageNewApi').hasRemoteAccountSession(42), true)
    current = 43
    assert.equal(await ctx.get('deepImageNewApi').hasRemoteAccountSession(42), false)
    await assert.rejects(gateway.invoke({ namespace: 'caller', method: 'request', args: {}, peer: { principal: { kind: 'anonymous' }, signal: new AbortController().signal } } as any))
    assert.equal(refreshes, 3)
    assert.equal(exchanges, 5)
  } finally { globalThis.fetch = original; await ctx.fiber.dispose() }
})
