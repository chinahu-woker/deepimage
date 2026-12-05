import { createHash, createHmac, createPublicKey, diffieHellman, generateKeyPairSync, hkdfSync, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto'
import { Pool, type PoolClient } from 'pg'
import type { AccountDeviceDescriptor } from '@dsh-remote/protocol'

export class ApiError extends Error {
  constructor(readonly code: string, readonly status = 400, readonly retryAfter?: number) { super(code) }
}
export const hash = (s: string) => createHash('sha256').update(s).digest('hex')
export const secret = () => randomBytes(32).toString('base64url')
export const equal = (a: string, b: string) => timingSafeEqual(Buffer.from(hash(a)), Buffer.from(hash(b)))
export type Device = { descriptor: AccountDeviceDescriptor; owner: string; revoked: boolean; lastSeenAt: number; rotation?: { requestHash: string; salt: string; accessExpires: number } }
type Token = { kind: 'account' | 'access' | 'refresh'; owner: string; deviceId?: string; expires: number }
export const deviceRecoveryPath = '/api/v1/devices/recover'
type Recovery = { deviceId: string; challengeId: string; serverPublicKey: string; expected: string; expires: number }
type Pairing = { id: string; hostId: string; owner: string; digest: string; expiresAt: number; clientId?: string; approved: boolean; renewedFrom?: string }
type State = { version: 1; devices: Record<string, Device>; tokens: Record<string, Token>; pairs: Record<string, Pairing>; grants: string[] }
type Save = (state: State) => Promise<void>
const pairingLifetime = 5 * 60_000
const pairingRetentionUntil = (pairing: Pairing) => pairing.expiresAt + (pairing.approved ? pairingLifetime : 0)

/** Single-process authorization cache. Mutating HTTP responses wait for flush().
 * Only public device identities and token digests are persisted. A dedicated
 * PostgreSQL advisory lock prevents a second process from serving stale grants.
 */
export class Store {
  onInvalidate: (id: string) => void = () => {}
  onFailure: () => void = () => {}
  private pending = Promise.resolve()
  private failed = false
  private grants: Set<string>
  // One short-lived challenge per authenticated account session. A restart
  // drops pending challenges only; the client can request another.
  private recoveries = new WeakMap<Token, Recovery>()
  constructor(private state: State, private save: Save, private release: () => Promise<void> = async () => {}) {
    this.grants = new Set(state.grants)
  }
  static memory() { return new Store({ version: 1, devices: {}, tokens: {}, pairs: {}, grants: [] }, async () => {}) }
  static async postgres(connectionString: string) {
    const pool = new Pool({ connectionString, max: 2 })
    let connection: PoolClient | undefined
    try {
      connection = await pool.connect()
      const lock = await connection.query('SELECT pg_try_advisory_lock(7680251105) AS locked')
      if (!lock.rows[0].locked) throw new Error('Only one remote-server instance may use this database.')
      await connection.query('CREATE TABLE IF NOT EXISTS deepoperation_remote_state (id integer PRIMARY KEY CHECK (id = 1), state jsonb NOT NULL)')
      const initial: State = { version: 1, devices: {}, tokens: {}, pairs: {}, grants: [] }
      await connection.query('INSERT INTO deepoperation_remote_state (id, state) VALUES (1, $1) ON CONFLICT DO NOTHING', [JSON.stringify(initial)])
      const { rows } = await connection.query('SELECT state FROM deepoperation_remote_state WHERE id = 1')
      const state = rows[0].state as State
      if (state.version !== 1 || !state.devices || !state.tokens || !state.pairs || !Array.isArray(state.grants)) throw new Error('Unsupported remote database schema.')
      const client = connection
      const store = new Store(state, async next => {
        await client.query('UPDATE deepoperation_remote_state SET state = $1 WHERE id = 1', [JSON.stringify(next)])
      }, async () => { client.release(); await pool.end() })
      client.on('error', () => store.fail())
      return store
    } catch (error) { connection?.release(); await pool.end(); throw error }
  }
  get ready() { return !this.failed }
  private fail() { if (!this.failed) { this.failed = true; this.onFailure() } }
  private commit() {
    if (this.failed) throw new ApiError('STORAGE_UNAVAILABLE', 503)
    this.state.grants = [...this.grants]
    const snapshot = structuredClone(this.state)
    this.pending = this.pending.then(() => this.save(snapshot)).catch(() => { this.fail(); throw new ApiError('STORAGE_UNAVAILABLE', 503) })
    // HTTP callers observe the failure through flush; background presence must
    // also fail closed without an unhandled rejection.
    void this.pending.catch(() => {})
  }
  async flush() { await this.pending; if (this.failed) throw new ApiError('STORAGE_UNAVAILABLE', 503) }
  async close() { try { await this.pending } finally { await this.release() } }
  private prune() {
    for (const [id, token] of Object.entries(this.state.tokens)) if (token.expires <= Date.now()) delete this.state.tokens[id]
    for (const [id, pairing] of Object.entries(this.state.pairs)) {
      if (pairingRetentionUntil(pairing) <= Date.now()) delete this.state.pairs[id]
    }
  }
  private token(kind: Token['kind'], owner: string, expires: number, deviceId?: string, raw = secret()) {
    this.prune()
    if (Object.keys(this.state.tokens).length >= 32768) throw new ApiError('RATE_LIMITED', 429)
    this.state.tokens[hash(raw)] = { kind, owner, expires, ...(deviceId ? { deviceId } : {}) }
    return raw
  }
  account(owner: string) {
    const expiresAt = Date.now() + 10 * 60_000
    const token = this.token('account', owner, expiresAt)
    this.commit()
    return { token, account: owner, expiresAt, profile: { displayName: owner }, isAdmin: false }
  }
  owner(raw: string) {
    const token = this.readToken(raw, 'account')
    return token.owner
  }
  credentialOwner(raw: string): string | undefined {
    const token = this.state.tokens[hash(raw)]
    return token && token.expires > Date.now() && token.kind !== 'refresh' ? token.owner : undefined
  }
  revokeOwner(owner: string) {
    // Invalidating all devices closes existing links through onInvalidate.
    for (const device of this.list(owner)) this.revoke(device.descriptor.deviceId, owner)
    for (const [key, token] of Object.entries(this.state.tokens)) if (token.owner === owner) delete this.state.tokens[key]
    this.commit()
  }
  private readToken(raw: string, kind: Token['kind']) {
    if (this.failed) throw new ApiError('STORAGE_UNAVAILABLE', 503)
    const token = this.state.tokens[hash(raw)]
    if (!token || token.kind !== kind) throw new ApiError('AUTH_INVALID', 401)
    if (token.expires <= Date.now()) throw new ApiError('TOKEN_EXPIRED', 401)
    return token
  }
  get(id: string): Device {
    if (this.failed) throw new ApiError('STORAGE_UNAVAILABLE', 503)
    const device = Object.hasOwn(this.state.devices, id) ? this.state.devices[id] : undefined
    if (!device) throw new ApiError('DEVICE_NOT_FOUND', 404)
    if (device.revoked) throw new ApiError('DEVICE_REVOKED', 403)
    return device
  }
  connectedDeviceCount() { return Object.values(this.state.devices).filter(d => d.lastSeenAt > 0).length }
  list(owner: string) { return Object.values(this.state.devices).filter(d => d.owner === owner && !d.revoked) }
  renameDevice(hostId: string, deviceId: string, name: string) {
    const host = this.get(hostId)
    if (host.descriptor.role !== 'host') throw new ApiError('MEMBERSHIP_REQUIRED', 403)
    const target = this.state.devices[deviceId]
    if (!target || target.revoked || target.owner !== host.owner || (target.descriptor.role === 'client' && !this.paired(deviceId, hostId))) {
      throw new ApiError('DEVICE_NOT_FOUND', 404)
    }
    target.descriptor.name = name
    this.commit()
    return target
  }
  register(descriptor: AccountDeviceDescriptor, owner: string) {
    this.prune()
    const old = this.state.devices[descriptor.deviceId]
    if (old?.revoked) throw new ApiError('DEVICE_REVOKED', 403)
    if (old && (old.owner !== owner || old.descriptor.identityKey !== descriptor.identityKey || old.descriptor.role !== descriptor.role)) throw new ApiError('PEER_IDENTITY_MISMATCH', 409)
    // An account session proves the owner, not possession of a device's private
    // key. A public descriptor must never replace that device's credentials.
    if (old) throw new ApiError('PEER_IDENTITY_MISMATCH', 409)
    if (!old && this.list(owner).length >= 32) throw new ApiError('RATE_LIMITED', 429)
    if (Object.keys(this.state.tokens).length > 32766) throw new ApiError('RATE_LIMITED', 429)
    this.state.devices[descriptor.deviceId] = { descriptor, owner, revoked: false, lastSeenAt: 0 }
    this.invalidate(descriptor.deviceId)
    return this.issue(descriptor.deviceId)
  }
  registerPhone(descriptor: AccountDeviceDescriptor, accountToken: string) {
    const session = this.readToken(accountToken, 'account')
    const { deviceId, identityKey } = descriptor
    if (descriptor.role !== 'client') throw new ApiError('INVALID_MESSAGE')
    if (!Object.hasOwn(this.state.devices, deviceId)) return this.register(descriptor, session.owner)
    const device = this.get(deviceId)
    if (device.descriptor.identityKey !== identityKey || device.descriptor.role !== 'client') throw new ApiError('PEER_IDENTITY_MISMATCH', 409)
    if (device.owner !== session.owner) throw new ApiError('DEVICE_ACCOUNT_CHANGED', 409)
    let challenge = this.recoveries.get(session)
    if (!challenge || challenge.deviceId !== deviceId || challenge.expires <= Date.now()) {
      const keys = generateKeyPairSync('x25519')
      const serverPublicKey = keys.publicKey.export({ format: 'jwk' }).x!
      const challengeId = randomUUID()
      let shared: Buffer
      try {
        const publicKey = createPublicKey({ format: 'jwk', key: { kty: 'OKP', crv: 'X25519', x: identityKey } })
        shared = diffieHellman({ privateKey: keys.privateKey, publicKey })
      } catch { throw new ApiError('PEER_IDENTITY_MISMATCH', 409) }
      // Same transcript as the mobile pairingProof helper, scoped to this endpoint.
      const key = hkdfSync('sha256', shared, challengeId, 'dsh-pairing-v1/mobile', 32)
      shared.fill(0)
      const expected = createHmac('sha256', Buffer.from(key)).update(['POST', deviceRecoveryPath, hash(JSON.stringify({ deviceId }))].join('\n')).digest('base64url')
      challenge = { deviceId, challengeId, serverPublicKey, expected, expires: Date.now() + 60_000 }
      this.recoveries.set(session, challenge)
    }
    return { challengeId: challenge.challengeId, serverPublicKey: challenge.serverPublicKey }
  }
  recoverPhone(accountToken: string, deviceId: string, challengeId: string, proof: string) {
    const session = this.readToken(accountToken, 'account'), device = this.get(deviceId)
    const challenge = this.recoveries.get(session)
    if (device.owner !== session.owner || device.descriptor.role !== 'client' || !challenge ||
        challenge.deviceId !== deviceId || challenge.challengeId !== challengeId ||
        challenge.expires <= Date.now() || !equal(challenge.expected, proof)) throw new ApiError('DEVICE_PROOF_INVALID', 403)
    this.prune()
    const remaining = Object.values(this.state.tokens).filter(t => t.deviceId !== deviceId).length
    if (remaining > 32766) throw new ApiError('RATE_LIMITED', 429)
    this.recoveries.delete(session)
    this.clearDeviceTokens(deviceId)
    const credentials = this.issue(deviceId)
    this.onInvalidate(deviceId)
    return credentials
  }
  private issue(deviceId: string, refreshTokenExpiresAt = Date.now() + 30 * 86400_000,
    rotation?: { access: string; refresh: string; requestHash: string; salt: string }) {
    const { owner } = this.get(deviceId)
    this.prune()
    if (Object.keys(this.state.tokens).length > 32766) throw new ApiError('RATE_LIMITED', 429)
    const accessTokenExpiresAt = Date.now() + 15 * 60_000
    const accessToken = this.token('access', owner, accessTokenExpiresAt, deviceId, rotation?.access)
    const refreshToken = this.token('refresh', owner, refreshTokenExpiresAt, deviceId, rotation?.refresh)
    const device = this.get(deviceId)
    if (rotation) device.rotation = { requestHash: rotation.requestHash, salt: rotation.salt, accessExpires: accessTokenExpiresAt }
    else delete device.rotation
    this.commit()
    return { accessToken, refreshToken, accessTokenExpiresAt, refreshTokenExpiresAt }
  }
  authenticate(raw: string) { return this.get(this.readToken(raw, 'access').deviceId!) }
  refresh(id: string, raw: string, requestKey?: string, authorize?: (owner: string) => void) {
    if (requestKey !== undefined && !/^[a-f0-9]{64}$/.test(requestKey)) throw new ApiError('INVALID_MESSAGE')
    const requestHash = requestKey && hash(raw + ':' + requestKey)
    const previous = this.state.devices[id]?.rotation
    const derive = (salt: string, kind: string) =>
      createHmac('sha256', raw).update([id, requestKey, salt, kind].join(':')).digest('base64url')
    // Only the last successful rotation can be recovered. The server salt and
    // request digest are persisted, while both bearer tokens stay hash-only.
    if (previous && previous.requestHash === requestHash) {
      this.get(id)
      const refreshToken = derive(previous.salt, 'refresh')
      const current = this.readToken(refreshToken, 'refresh')
      authorize?.(current.owner)
      return { accessToken: derive(previous.salt, 'access'), refreshToken,
        accessTokenExpiresAt: previous.accessExpires, refreshTokenExpiresAt: current.expires }
    }
    const token = this.readToken(raw, 'refresh')
    if (token.deviceId !== id) throw new ApiError('AUTH_INVALID', 401)
    this.get(id)
    authorize?.(token.owner)
    this.prune()
    if (Object.keys(this.state.tokens).length >= 32768) throw new ApiError('RATE_LIMITED', 429)
    delete this.state.tokens[hash(raw)]
    if (!requestHash) return this.issue(id, token.expires)
    const salt = secret()
    return this.issue(id, token.expires, {
      requestHash, salt, access: derive(salt, 'access'), refresh: derive(salt, 'refresh'),
    })
  }
  private clearDeviceTokens(id: string) {
    if (this.state.devices[id]) delete this.state.devices[id].rotation
    for (const [key, token] of Object.entries(this.state.tokens)) if (token.deviceId === id) delete this.state.tokens[key]
  }
  invalidate(id: string) {
    this.clearDeviceTokens(id)
    this.onInvalidate(id)
    this.commit()
  }
  revoke(id: string, owner: string) {
    const device = this.get(id)
    if (device.owner !== owner) throw new ApiError('DEVICE_NOT_FOUND', 404)
    device.revoked = true
    for (const key of this.grants) if (key.split(':').includes(id)) this.grants.delete(key)
    for (const [pairId, pairing] of Object.entries(this.state.pairs)) {
      if (pairing.hostId === id || pairing.clientId === id) delete this.state.pairs[pairId]
    }
    this.invalidate(id)
  }
  touch(id: string, clientVersion?: string, harnessVersion?: string) {
    const d = this.get(id)
    d.lastSeenAt = Date.now()
    if (clientVersion) d.descriptor.clientVersion = clientVersion.slice(0, 64)
    if (d.descriptor.role === 'host' && harnessVersion) d.descriptor.harnessVersion = harnessVersion.slice(0, 64)
    this.commit()
  }
  authorize(clientId: string, hostId: string) {
    const client = this.get(clientId), host = this.get(hostId)
    if (client.owner !== host.owner || client.descriptor.role !== 'client' || host.descriptor.role !== 'host') throw new ApiError('MEMBERSHIP_REQUIRED', 403)
    if (!this.grants.has(`${hostId}:${clientId}`)) throw new ApiError('PAIRING_REQUIRED', 403)
  }
  paired(clientId: string, hostId: string) { try { this.authorize(clientId, hostId); return true } catch { return false } }
  createPairing(hostId: string, renewedFrom?: string) {
    const host = this.get(hostId)
    if (host.descriptor.role !== 'host') throw new ApiError('MEMBERSHIP_REQUIRED', 403)
    this.prune()
    for (const [id, p] of Object.entries(this.state.pairs)) if (p.hostId === hostId && !p.approved) delete this.state.pairs[id]
    const code = secret(), id = randomUUID(), expiresAt = Date.now() + pairingLifetime
    this.state.pairs[id] = { id, hostId, owner: host.owner, digest: hash(code), expiresAt, approved: false, renewedFrom }
    this.commit()
    return { id, code, expiresAt, host: host.descriptor }
  }
  pairingPhase(hostId: string, id: string) {
    const pairing = this.state.pairs[id]
    if (pairing?.hostId === hostId && pairing.approved && pairingRetentionUntil(pairing) > Date.now()) return 'approved'
    if (pairing?.hostId === hostId && pairing.expiresAt > Date.now()) return 'active'
    const current = Object.values(this.state.pairs).find(p => p.hostId === hostId && !p.approved && p.expiresAt > Date.now())
    // A retry may replace its own unclaimed renewal if the response was lost.
    if (current && (current.renewedFrom !== id || current.clientId)) return 'replaced'
    return 'expired'
  }
  renewPairing(hostId: string, id: string) {
    const phase = this.pairingPhase(hostId, id)
    if (phase === 'active') return { phase, expiresAt: this.state.pairs[id].expiresAt }
    if (phase !== 'expired') return { phase }
    return this.createPairing(hostId, id)
  }
  claimPairing(id: string, code: string, clientId: string) {
    const client = this.get(clientId), p = this.state.pairs[id]
    if (!p || pairingRetentionUntil(p) <= Date.now() || !equal(p.digest, hash(code)) || p.owner !== client.owner || client.descriptor.role !== 'client') throw new ApiError('PAIRING_INVALID', 403)
    if (p.clientId && p.clientId !== clientId) throw new ApiError('PAIRING_INVALID', 403)
    const host = this.get(p.hostId).descriptor
    // The claiming phone may receive the existing approval after the QR expires.
    if (p.approved) {
      this.authorize(clientId, p.hostId)
      return { id, expiresAt: p.expiresAt, approved: true, host }
    }
    p.clientId = clientId
    this.commit()
    return { id, expiresAt: p.expiresAt, approved: false, host }
  }
  pairings(hostId: string) {
    this.get(hostId)
    return Object.values(this.state.pairs).filter(p => p.hostId === hostId && p.expiresAt > Date.now() && p.clientId && !this.state.devices[p.clientId]?.revoked && !p.approved).map(p => ({ id: p.id, expiresAt: p.expiresAt, client: this.get(p.clientId!).descriptor }))
  }
  approvePairing(id: string, hostId: string, approve: boolean) {
    const p = this.state.pairs[id]
    if (!p || p.hostId !== hostId || p.expiresAt <= Date.now() || !p.clientId || p.approved) throw new ApiError('PAIRING_INVALID', 403)
    const client = this.get(p.clientId), host = this.get(hostId)
    if (client.owner !== host.owner) throw new ApiError('MEMBERSHIP_REQUIRED', 403)
    if (approve) { p.approved = true; this.grants.add(`${hostId}:${p.clientId}`) }
    else delete this.state.pairs[id]
    this.commit()
    return { approved: approve }
  }
  revokePair(hostId: string, clientId: string) {
    this.authorize(clientId, hostId)
    this.grants.delete(`${hostId}:${clientId}`)
    for (const [id, p] of Object.entries(this.state.pairs)) if (p.hostId === hostId && p.clientId === clientId) delete this.state.pairs[id]
    this.onInvalidate(clientId)
    this.commit()
  }
}
