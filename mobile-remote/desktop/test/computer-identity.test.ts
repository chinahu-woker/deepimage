import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { once } from 'node:events'
import { acquireComputerStorage } from '../src/computer-storage.js'
import { MobileController, type RemoteRuntime } from '../src/controller.js'
import { IdentityStore } from '../../upstream/ds-harness-remote/packages/plugin/src/identity-store.js'
import { HostServerApi } from '../../upstream/ds-harness-remote/packages/plugin/src/server-api.js'
import { ServerCredentialStore } from '../../upstream/ds-harness-remote/packages/plugin/src/server-credentials.js'
import { Store } from '../../server/src/store.js'
import { NewApi } from '../../server/src/newapi.js'
import { createRemoteServer } from '../../server/src/server.js'

async function temporary(t: any) {
  const directory = await mkdtemp(join(tmpdir(), 'deepoperation-computer-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  return directory
}

test('upgrade migrates the identity and two different profiles subsequently use the same computer', async t => {
  const root = await temporary(t), origin = 'https://remote.example'
  const oldProfile = join(root, 'profile-old'), nextProfile = join(root, 'profile-new')
  const legacy = join(oldProfile, createHash('sha256').update(origin).digest('hex').slice(0, 24))
  const original = await new IdentityStore({ directory: legacy }).loadOrCreate('old-name')
  const first = await acquireComputerStorage(join(root, 'computer'), oldProfile, origin, 7)
  try {
    const migrated = await new IdentityStore({ directory: first.directory }).loadOrCreate('new-name')
    assert.equal(migrated.deviceId, original.deviceId)
    assert.equal(migrated.publicKey, original.publicKey)
    assert.equal(migrated.privateKey, original.privateKey)
    await assert.rejects(acquireComputerStorage(join(root, 'computer'), nextProfile, origin, 7), /另一 Harness/)
  } finally { await first.release() }
  await rm(oldProfile, { recursive: true })
  const next = await acquireComputerStorage(join(root, 'computer'), nextProfile, origin, 7)
  try {
    assert.equal((await new IdentityStore({ directory: next.directory }).loadOrCreate('renamed')).deviceId, original.deviceId)
  } finally { await next.release() }
  const ended = spawn(process.execPath, ['-e', '']); await once(ended, 'exit')
  await writeFile(join(dirname(next.directory), 'host-process.json'), JSON.stringify({ pid: ended.pid, nonce: 'crashed-instance' }), { mode: 0o600 })
  const recovered = await acquireComputerStorage(join(root, 'computer'), nextProfile, origin, 7)
  try { assert.equal((await new IdentityStore({ directory: recovered.directory }).loadOrCreate('recovered')).deviceId, original.deviceId) }
  finally { await recovered.release() }
  for (const [server, user] of [[origin, 8], ['https://another.example', 7]] as const) {
    const other = await acquireComputerStorage(join(root, 'computer'), nextProfile, server, user)
    try { assert.notEqual((await new IdentityStore({ directory: other.directory }).loadOrCreate('same-name')).deviceId, original.deviceId) }
    finally { await other.release() }
  }
})

test('incomplete legacy identity is reported instead of silently registering a new computer', async t => {
  const root = await temporary(t), origin = 'https://remote.example'
  const profile = join(root, 'old'), legacy = join(profile, createHash('sha256').update(origin).digest('hex').slice(0, 24))
  await mkdir(legacy, { recursive: true })
  await writeFile(join(legacy, 'device.key'), 'incomplete', { mode: 0o600 })
  await assert.rejects(acquireComputerStorage(join(root, 'computer'), profile, origin, 7), /incomplete/)
})

test('real relay registration and pairing remain one row after restart, upgrade and repeated enable', async t => {
  const root = await mkdtemp(join(tmpdir(), 'deepoperation-computer-relay-')), store = Store.memory()
  const app = createRemoteServer({ store, newApi: new NewApi('https://newapi.example'), publicUrl: 'http://127.0.0.1' })
  app.server.listen(0, '127.0.0.1'); await once(app.server, 'listening')
  let controller: MobileController
  t.after(async () => { try { await controller?.close() } finally { try { await app.close() } finally { await rm(root, { recursive: true, force: true }) } } })
  const base = `http://127.0.0.1:${(app.server.address() as any).port}`, owner = 'newapi:example:7'
  const account = { async hasRemoteAccountSession(id: number) { return id === 7 }, async authorizeRemoteAccount() { const a = store.account(owner); return { token: a.token, account: owner } } }
  let registrations = 0, rejectAccessOnce = false, rejectPairingsOnce = false
  let lastApi!: HostServerApi, lastIdentity!: Awaited<ReturnType<IdentityStore['loadOrCreate']>>
  const fetcher = (async (input: any, init: any) => {
    const path = new URL(input).pathname
    if (path === '/api/v1/devices/register') registrations++
    if (path === '/api/v1/pairings' && init?.method === 'GET' && rejectPairingsOnce) {
      rejectPairingsOnce = false
      return Response.json({ error: { code: 'TOKEN_EXPIRED' } }, { status: 401 })
    }
    if (path === '/api/v1/me' && rejectAccessOnce) {
      rejectAccessOnce = false
      return Response.json({ error: { code: 'AUTH_INVALID', message: 'AUTH_INVALID', requestId: 'fixture', retryable: false } }, { status: 401 })
    }
    return fetch(input, init)
  }) as typeof fetch
  const runtime = (origin: string, directory: string): RemoteRuntime => {
    const identities = new IdentityStore({ directory }), api = new HostServerApi(origin, new ServerCredentialStore(directory), fetcher)
    let identity: Awaited<ReturnType<IdentityStore['loadOrCreate']>>
    return {
      async start() { identity = await identities.loadOrCreate('test-computer'); api.bindIdentity(identity); lastApi = api; lastIdentity = identity },
      async close() { api.close() },
      async clearHostAuthorization() { await api.revokeCurrentDevice() },
      currentIdentity() { return identity }, hostStatus() { return {} },
      authorizeHostWithAccountToken(token, a) { return api.authorizeWithAccountToken(identity, token, a) },
      async controlAccessToken(rejected) {
        const credentials = rejected === undefined ? await api.authenticate() : await api.refreshCredentials(rejected)
        return credentials.accessToken
      },
    }
  }
  const computerRoot = join(root, 'computer'), old = join(root, 'old-profile')
  controller = new MobileController(old, account, runtime, fetcher, computerRoot)
  const initial = await controller.enable(base, 7)
  assert.ok(initial.identity)
  const id = initial.identity.deviceId
  const clientIdentity = await new IdentityStore({ directory: join(root, 'phone') }).loadOrCreate('phone')
  const client = store.register({ deviceId: clientIdentity.deviceId, role: 'client', name: 'phone', platform: 'android', clientVersion: '0.1.5', identityKey: clientIdentity.publicKey }, owner)
  async function pair() {
    const result = await controller.pairing(), uri = new URL(result.uri)
    const pairing = store.claimPairing(uri.searchParams.get('id')!, uri.searchParams.get('code')!, clientIdentity.deviceId)
    await controller.decision(pairing.id, true)
    assert.equal(store.list(owner).filter(d => d.descriptor.role === 'host').length, 1)
    const res = await fetch(base + '/api/v1/devices', { headers: { Authorization: `Bearer ${client.accessToken}` } })
    const list = await res.json() as any
    assert.deepEqual(list.items.map((x: any) => x.deviceId), [id])
  }
  await pair(); await pair()
  const renamed = await controller.renameDevice(id, '剪辑工作站')
  assert.equal(renamed.deviceId, id)
  assert.equal(renamed.name, '剪辑工作站')
  await controller.enable(base, 7); assert.equal((await controller.status()).identity!.deviceId, id)
  await controller.close()
  controller = new MobileController(old, account, runtime, fetcher, computerRoot)
  await controller.restore(); await pair(); await controller.close()
  controller = new MobileController(join(root, 'upgraded-profile'), account, runtime, fetcher, computerRoot)
  const afterUpgrade = await controller.enable(base, 7)
  assert.equal(afterUpgrade.identity!.deviceId, id)
  assert.deepEqual(afterUpgrade.computers, [renamed])
  await pair()
  assert.equal(registrations, 1)
  const previousAccess = (await lastApi.authenticate()).accessToken
  rejectPairingsOnce = true
  const recovered = await controller.status()
  assert.equal(recovered.identity?.deviceId, id)
  assert.deepEqual(recovered.clients, (await controller.status()).clients)
  assert.equal(recovered.clients?.length, 1)
  assert.notEqual((await lastApi.authenticate()).accessToken, previousAccess)
  assert.equal(registrations, 1)
  rejectAccessOnce = true
  await lastApi.authorizeWithAccountToken(lastIdentity, store.account(owner).token, owner)
  assert.equal(rejectAccessOnce, false)
  assert.equal(registrations, 1, 'valid refresh credentials retain the same registered computer')
  store.revoke(id, owner)
  await assert.rejects(lastApi.authorizeWithAccountToken(lastIdentity, store.account(owner).token, owner), /AUTH_INVALID|DEVICE_REVOKED/)
  assert.equal(registrations, 2)
  assert.throws(() => store.get(id), /DEVICE_REVOKED/)
  assert.equal(store.authenticate(client.accessToken).descriptor.deviceId, clientIdentity.deviceId)
})
