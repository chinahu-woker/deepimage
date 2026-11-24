import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { Store } from '../src/store.js'
const descriptor = (role: 'host' | 'client') => ({ deviceId: randomUUID(), identityKey: 'public-key', name: 'test', role, platform: 'linux', clientVersion: '0.6.3' })

test('a public descriptor cannot replace a registered device credential', async () => {
  const store = Store.memory(), device = descriptor('host')
  const original = store.register(device, 'alice')
  assert.throws(() => store.register(device, 'alice'), /PEER_IDENTITY_MISMATCH/)
  assert.throws(() => store.register(device, 'bob'), /PEER_IDENTITY_MISMATCH/)
  assert.equal(store.authenticate(original.accessToken).owner, 'alice')
  await store.close()
})
test('revoking a phone removes pending requests; stale approval cannot restore access', async () => {
  const store = Store.memory(), host = descriptor('host'), phone = descriptor('client')
  store.register(host, 'alice'); store.register(phone, 'alice')
  const pair = store.createPairing(host.deviceId)
  store.claimPairing(pair.id, pair.code, phone.deviceId)
  store.approvePairing(pair.id, host.deviceId, true)
  store.revokePair(host.deviceId, phone.deviceId)
  assert.throws(() => store.approvePairing(pair.id, host.deviceId, true), /PAIRING_INVALID/)
  assert.equal(store.paired(phone.deviceId, host.deviceId), false)
  const pending = store.createPairing(host.deviceId)
  store.claimPairing(pending.id, pending.code, phone.deviceId)
  store.revoke(phone.deviceId, 'alice')
  assert.deepEqual(store.pairings(host.deviceId), [])
  await store.close()
})
test('capacity failure preserves a usable refresh token and does not register a partial device', async () => {
  const state: any = { version: 1, devices: {}, tokens: {}, pairs: {}, grants: [] }
  const store = new Store(state, async () => {})
  const device = descriptor('host'), token = store.register(device, 'alice')
  for (let i = 0; i < 32766; i++) state.tokens[`filler-${i}`] = { kind: 'account', owner: 'bob', expires: Date.now() + 600000 }
  assert.throws(() => store.refresh(device.deviceId, token.refreshToken), /RATE_LIMITED/)
  const other = descriptor('client')
  assert.throws(() => store.register(other, 'alice'), /RATE_LIMITED/)
  assert.throws(() => store.get(other.deviceId), /DEVICE_NOT_FOUND/)
  delete state.tokens['filler-0']
  const refreshed = store.refresh(device.deviceId, token.refreshToken)
  assert.equal(store.authenticate(refreshed.accessToken).owner, 'alice')
  await store.close()
})

test('database failure prevents subsequent authorization and successful acknowledgements', async () => {
  const initial = { version: 1 as const, devices: {}, tokens: {}, pairs: {}, grants: [] }
  const store = new Store(initial, async () => { throw new Error('database down') })
  let failed = false; store.onFailure = () => { failed = true }
  store.account('test-owner')
  await assert.rejects(store.flush(), /STORAGE_UNAVAILABLE/)
  assert.equal(failed, true)
  assert.equal(store.ready, false)
  assert.throws(() => store.owner('anything'), /STORAGE_UNAVAILABLE/)
})
test('PostgreSQL restart preserves token digests and rejects a second server instance', { skip: !process.env.TEST_DATABASE_URL }, async () => {
  const connection = process.env.TEST_DATABASE_URL!
  let store = await Store.postgres(connection)
  const owner = `test-${randomUUID()}`
  try {
    await assert.rejects(Store.postgres(connection), /Only one/)
    const account = store.account(owner)
    await store.flush()
    await store.close()
    store = await Store.postgres(connection)
    assert.equal(store.owner(account.token), owner)
  } finally { await store.close() }
})
