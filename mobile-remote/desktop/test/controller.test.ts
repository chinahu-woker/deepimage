import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { MobileController, type RemoteRuntime } from '../src/controller.js'
import { ServerApiError } from '../../upstream/ds-harness-remote/packages/plugin/src/server-api.js'

test('account changes revoke and disconnect; restart restores only the matching local session', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'deepoperation-controller-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  let current = 7, revoked = 0, closed = 0, opened = 0
  const runtime: RemoteRuntime = { async start() { opened++ }, async close() { closed++ }, async clearHostAuthorization() { revoked++ }, currentIdentity: () => ({ deviceId: 'host-1', fingerprint: 'fingerprint', publicKey: 'public' }), hostStatus: () => ({ online: true }), async authorizeHostWithAccountToken(token, account) { assert.equal(token, 'remote-account'); assert.equal(account, 'owner-7') }, async controlAccessToken() { return 'device-access' } }
  const account = { async hasRemoteAccountSession(id: number) { return current === id }, async authorizeRemoteAccount(id: number) { if (id !== current) throw new Error('wrong account'); return { token: 'remote-account', account: 'owner-7' } } }
  const fetcher = (async (_url: any, init: any) => { assert.equal(init.headers.Authorization, 'Bearer device-access'); return Response.json({ items: [], clients: [] }) }) as typeof fetch
  const controller = new MobileController(directory, account, () => runtime, fetcher)
  await assert.rejects(controller.enable('http://public.example', 7), /HTTPS/)
  assert.equal(opened, 0)
  await controller.enable('https://remote.example', 7)
  const saved = await readFile(join(directory, 'settings.json'), 'utf8')
  assert.equal(saved.includes('remote-account'), false)
  await controller.close()
  const restarted = new MobileController(directory, account, () => runtime, fetcher)
  await restarted.restore(); assert.equal(opened, 2)
  await assert.rejects(restarted.checkAccount(8), /当前账号/)
  assert.equal((await restarted.status()).enabled, true)
  current = 8
  await assert.rejects(restarted.checkAccount(7), /当前账号/)
  assert.equal((await restarted.status()).enabled, false)
  assert.equal(revoked, 1); assert.equal(closed, 2)
  const wrongAccount = new MobileController(directory, account, () => runtime, fetcher)
  await wrongAccount.restore(); assert.equal(opened, 2)
})

test('startup restoration and user actions share one queue', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'deepoperation-restore-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  let release!: () => void
  const hold = new Promise<void>(resolve => { release = resolve })
  const calls: string[] = []
  const controller = new MobileController(directory, { async hasRemoteAccountSession() { return true }, async authorizeRemoteAccount() { throw new Error('unused') } }, () => { throw new Error('unused') })
  const restoring = controller.serialize(async () => { calls.push('restore-start'); await hold; await controller.restore(); calls.push('restore-end') })
  const clicking = controller.serialize(async () => { calls.push('user-action'); return controller.status() })
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(calls, ['restore-start'])
  release(); await restoring; await clicking
  assert.deepEqual(calls, ['restore-start', 'restore-end', 'user-action'])
})

test('only confirmed device rejection prompts reauthorization and never replays a pairing request', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'deepoperation-reauthorize-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  let relay: 'ok' | 'unauthorized' | 'proxy-error' = 'ok'
  let reads = 0, writes = 0, refreshes = 0, authorizations = 0
  const device = { deviceId: 'host-1', fingerprint: 'fingerprint', publicKey: 'public' }
  const runtime: RemoteRuntime = {
    async start() {},
    async close() {},
    async clearHostAuthorization() { assert.fail('authorization recovery should not disable the computer') },
    currentIdentity: () => device,
    hostStatus: () => ({ online: true }),
    async authorizeHostWithAccountToken() { relay = 'ok' },
    async controlAccessToken(rejectedAccessToken) {
      if (rejectedAccessToken) {
        assert.equal(rejectedAccessToken, 'device-access')
        refreshes++
        throw new ServerApiError('AUTH_INVALID', 'AUTH_INVALID', false, 401, 'credential_refresh')
      }
      return 'device-access'
    },
  }
  const authorize = async (userId: number, origin: string) => {
    assert.equal(userId, 7)
    assert.equal(origin, 'https://remote.example')
    authorizations++
    return { token: 'fresh-account-token', account: 'owner-7' }
  }
  const fetcher: typeof fetch = async (_url, init) => {
    if (init?.method === 'GET') reads++
    else writes++
    if (relay === 'unauthorized') return Response.json({ error: { code: 'AUTH_INVALID' } }, { status: 401 })
    if (relay === 'proxy-error') return new Response('proxy sign-in', { status: 401 })
    return Response.json({ items: [], clients: [{ deviceId: 'phone-1' }] })
  }
  const controller = new MobileController(directory, { hasRemoteAccountSession: async id => id === 7, authorizeRemoteAccount: authorize }, () => runtime, fetcher)
  await controller.enable('https://remote.example', 7)
  relay = 'proxy-error'
  await assert.rejects(controller.status(), /HTTP 401/)
  assert.equal(refreshes, 0)

  relay = 'unauthorized'
  await assert.rejects(controller.pairing(), /授权已失效/)
  assert.equal(writes, 1)
  assert.equal(refreshes, 0)
  assert.equal((await controller.status()).authorizationRequired, true)
  assert.equal(refreshes, 1)
  const rejectedReads = reads
  assert.equal((await controller.status()).authorizationRequired, true)
  assert.equal(reads, rejectedReads)
  await assert.rejects(controller.reauthorize(8, authorize), /当前账号/)
  assert.equal(authorizations, 1)

  const recovered = await controller.reauthorize(7, authorize)
  assert.equal(authorizations, 2)
  assert.equal(recovered.authorizationRequired, undefined)
  assert.deepEqual(recovered.clients, [{ deviceId: 'phone-1' }])
  assert.equal((await controller.reauthorize(7, authorize)).identity?.deviceId, device.deviceId)
  assert.equal(authorizations, 2, 'a repeated recovery click must leave healthy credentials alone')
})
