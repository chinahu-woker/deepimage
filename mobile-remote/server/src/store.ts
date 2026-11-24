import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto'
import { Pool, type PoolClient } from 'pg'
import type { AccountDeviceDescriptor } from '@dsh-remote/protocol'

export class ApiError extends Error {
  constructor(readonly code: string, readonly status = 400) { super(code) }
}
export const hash = (s: string) => createHash('sha256').update(s).digest('hex')
export const secret = () => randomBytes(32).toString('base64url')
export const equal = (a: string, b: string) => timingSafeEqual(Buffer.from(hash(a)), Buffer.from(hash(b)))
export type Device = { descriptor: AccountDeviceDescriptor; owner: string; revoked: boolean; lastSeenAt: number }
type Token = { kind: 'account' | 'access' | 'refresh'; owner: string; deviceId?: string; expires: number }
type Pairing = { id: string; hostId: string; owner: string; digest: string; expiresAt: number; clientId?: string; approved: boolean }
type State = { version: 1; devices: Record<string, Device>; tokens: Record<string, Token>; pairs: Record<string, Pairing>; grants: string[] }
type Save = (state: State) => Promise<void>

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
    for (const [id, pairing] of Object.entries(this.state.pairs)) if (pairing.expiresAt <= Date.now()) delete this.state.pairs[id]
  }
  private token(kind: Token['kind'], owner: string, expires: number, deviceId?: string) {
    this.prune()
    if (Object.keys(this.state.tokens).length >= 32768) throw new ApiError('RATE_LIMITED', 429)
    const raw = secret()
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
  list(owner: string) { return Object.values(this.state.devices).filter(d => d.owner === owner && !d.revoked) }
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
  private issue(deviceId: string, refreshTokenExpiresAt = Date.now() + 30 * 86400_000) {
    const { owner } = this.get(deviceId)
    this.prune()
    if (Object.keys(this.state.tokens).length > 32766) throw new ApiError('RATE_LIMITED', 429)
    const accessTokenExpiresAt = Date.now() + 15 * 60_000
    const accessToken = this.token('access', owner, accessTokenExpiresAt, deviceId)
    const refreshToken = this.token('refresh', owner, refreshTokenExpiresAt, deviceId)
    this.commit()
    return { accessToken, refreshToken, accessTokenExpiresAt, refreshTokenExpiresAt }
  }
  authenticate(raw: string) { return this.get(this.readToken(raw, 'access').deviceId!) }
  refresh(id: string, raw: string) {
    const token = this.readToken(raw, 'refresh')
    if (token.deviceId !== id) throw new ApiError('AUTH_INVALID', 401)
    this.get(id)
    this.prune()
    if (Object.keys(this.state.tokens).length >= 32768) throw new ApiError('RATE_LIMITED', 429)
    delete this.state.tokens[hash(raw)]
    return this.issue(id, token.expires)
  }
  invalidate(id: string) {
    for (const [key, token] of Object.entries(this.state.tokens)) if (token.deviceId === id) delete this.state.tokens[key]
    this.onInvalidate(id)
    this.commit()
  }
  revoke(id: string, owner: string) {
    const device = this.get(id)
    if (device.owner !== owner) throw new ApiError('DEVICE_NOT_FOUND', 404)
    device.revoked = true
    for (const key of this.grants) if (key.split(':').includes(id)) this.grants.delete(key)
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
  createPairing(hostId: string) {
    const host = this.get(hostId)
    if (host.descriptor.role !== 'host') throw new ApiError('MEMBERSHIP_REQUIRED', 403)
    this.prune()
    for (const [id, p] of Object.entries(this.state.pairs)) if (p.hostId === hostId) delete this.state.pairs[id]
    const code = secret(), id = randomUUID(), expiresAt = Date.now() + 5 * 60_000
    this.state.pairs[id] = { id, hostId, owner: host.owner, digest: hash(code), expiresAt, approved: false }
    this.commit()
    return { id, code, expiresAt, host: host.descriptor }
  }
  claimPairing(id: string, code: string, clientId: string) {
    const client = this.get(clientId), p = this.state.pairs[id]
    if (!p || p.expiresAt <= Date.now() || !equal(p.digest, hash(code)) || p.owner !== client.owner || client.descriptor.role !== 'client') throw new ApiError('PAIRING_INVALID', 403)
    if (p.clientId && p.clientId !== clientId) throw new ApiError('PAIRING_INVALID', 403)
    p.clientId = clientId
    this.commit()
    return { id, expiresAt: p.expiresAt, approved: p.approved, host: this.get(p.hostId).descriptor }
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
