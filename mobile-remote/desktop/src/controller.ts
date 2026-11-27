import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { acquireComputerStorage } from './computer-storage.js'
import { ServerApiError } from '../../upstream/ds-harness-remote/packages/plugin/src/server-api.js'

export interface RemoteRuntime {
  start(): Promise<void>
  close(): Promise<void>
  clearHostAuthorization(): Promise<void>
  currentIdentity(): { deviceId: string; fingerprint: string; publicKey: string }
  hostStatus(): unknown
  authorizeHostWithAccountToken(token: string, account: string, replaceRejectedCredentials?: boolean): Promise<unknown>
  controlAccessToken(rejectedAccessToken?: string): Promise<string>
}
export interface NewApiSession {
  authorizeRemoteAccount(userId: number, origin: string): Promise<{ token: string; account: string }>
  hasRemoteAccountSession(userId: number): Promise<boolean>
}
type Saved = { enabled: boolean; serverUrl: string; userId: number }
type PairingPhase = 'active' | 'approved' | 'replaced' | 'expired'
type PairingCode = { id: string; uri: string; expiresAt: number; fingerprint: string }
type MobileStatus = {
  enabled: boolean
  serverUrl?: string
  userId?: number
  authorizationRequired?: boolean
  host?: unknown
  identity?: { deviceId: string; fingerprint: string }
  pending?: unknown[]
  clients?: unknown[]
  computers?: unknown[]
  pairing?: PairingPhase
}

function isRejectedDeviceToken(status: number | undefined, code: unknown) {
  return status === 401 && (code === 'AUTH_INVALID' || code === 'TOKEN_EXPIRED')
}

function isRejectedDeviceAuthorization(status: number | undefined, code: unknown): code is string {
  return isRejectedDeviceToken(status, code) || (status === 403 && code === 'DEVICE_REVOKED')
}

export class MobileController {
  private runtime?: RemoteRuntime
  private releaseStorage?: () => Promise<void>
  private saved?: Saved
  private authorizationRequired = false
  private pending = Promise.resolve()
  constructor(readonly directory: string, private newApi: NewApiSession, private createRuntime: (origin: string, directory: string) => RemoteRuntime, private fetcher: typeof fetch = fetch, private identityRoot?: string) {}
  serialize<T>(operation: () => Promise<T>): Promise<T> {
    const result = this.pending.catch(() => {}).then(operation)
    this.pending = result.then(() => {}, () => {})
    return result
  }
  async restore() {
    try {
      const data = JSON.parse(await readFile(join(this.directory, 'settings.json'), 'utf8'))
      if (typeof data.serverUrl !== 'string' || !Number.isSafeInteger(data.userId) || typeof data.enabled !== 'boolean') throw new Error('手机访问配置无效。')
      this.saved = data
    } catch (error: any) { if (error.code !== 'ENOENT') throw error }
    if (this.saved?.enabled && await this.newApi.hasRemoteAccountSession(this.saved.userId)) await this.open(this.saved.serverUrl)
  }
  private async save() {
    await mkdir(this.directory, { recursive: true, mode: 0o700 })
    const file = join(this.directory, 'settings.json')
    await writeFile(file + '.tmp', JSON.stringify(this.saved), { mode: 0o600 })
    await rename(file + '.tmp', file)
  }
  private async stop() {
    const runtime = this.runtime, release = this.releaseStorage
    this.runtime = undefined; this.releaseStorage = undefined
    this.authorizationRequired = false
    try { await runtime?.close() } finally { await release?.() }
  }
  private async open(origin: string) {
    await this.stop()
    const storage = this.identityRoot
      ? await acquireComputerStorage(this.identityRoot, this.directory, origin, this.saved!.userId)
      : undefined
    const scoped = storage?.directory ?? join(this.directory, createHash('sha256').update(origin).digest('hex').slice(0, 24))
    let runtime: RemoteRuntime | undefined
    try {
      runtime = this.createRuntime(origin, scoped)
      await runtime.start(); this.runtime = runtime; this.releaseStorage = storage?.release
    } catch (error) {
      try { await runtime?.close() } finally { await storage?.release() }
      throw error
    }
  }
  private async request(path: string, method = 'GET', body?: unknown) {
    const { runtime, saved } = this
    if (!runtime || !saved) throw new Error('请先开启手机访问。')
    const send = async (token: string) => {
      const response = await this.fetcher(new URL(path, saved.serverUrl), {
        method, redirect: 'error', signal: AbortSignal.timeout(15000),
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      })
      if (response.ok) return response.json() as Promise<any>
      const message = `手机访问请求失败（HTTP ${response.status}）。`
      if (response.status !== 401 && response.status !== 403) {
        await response.body?.cancel()
        throw new Error(message)
      }
      const payload = await response.json().catch(() => null) as { error?: { code?: unknown } } | null
      const code = payload?.error?.code
      if (isRejectedDeviceAuthorization(response.status, code)) {
        throw new ServerApiError(code, '手机访问授权已失效，请重新授权这台电脑。', false, response.status)
      }
      throw new Error(message)
    }
    const token = await runtime.controlAccessToken()
    try { return await send(token) }
    catch (error) {
      if (method !== 'GET' || !(error instanceof ServerApiError) || !isRejectedDeviceToken(error.status, error.code)) throw error
      return send(await runtime.controlAccessToken(token))
    }
  }
  async enable(serverUrl: string, userId: number, authorize = () => this.newApi.authorizeRemoteAccount(userId, serverUrl)) {
    const url = new URL(serverUrl)
    if (url.origin !== serverUrl || (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)))) throw new Error('请输入远程服务的 HTTPS 根地址。')
    if (this.runtime && this.saved?.enabled && this.saved.serverUrl === url.origin && this.saved.userId === userId) {
      return this.status()
    }
    const account = await authorize()
    await this.disable()
    this.saved = { enabled: false, userId, serverUrl: url.origin }
    await this.open(url.origin)
    try {
      await this.runtime!.authorizeHostWithAccountToken(account.token, account.account)
      this.saved.enabled = true; await this.save()
    } catch (error) { await this.stop(); throw error }
    return this.status()
  }
  async disable() {
    let error: unknown
    if (this.runtime) {
      try { await this.runtime.clearHostAuthorization() } catch (e) { error = e }
      finally { await this.stop() }
    }
    if (this.saved) { this.saved.enabled = false; await this.save() }
    if (error) throw new Error('本机连接已关闭，但服务器撤销未确认；恢复联网后请重新检查授权。')
    return { enabled: false }
  }
  async checkAccount(expectedUserId?: number) {
    if (this.saved?.enabled && !await this.newApi.hasRemoteAccountSession(this.saved.userId)) await this.disable()
    if (expectedUserId !== undefined && (!this.saved?.enabled || this.saved.userId !== expectedUserId)) {
      throw new Error('请使用当前账号开启手机访问。')
    }
  }
  async status(recheckAuthorization = false, pairingId?: string): Promise<MobileStatus> {
    await this.checkAccount()
    if (!this.runtime || !this.saved?.enabled) return { enabled: false, serverUrl: this.saved?.serverUrl }
    const current = { enabled: true, serverUrl: this.saved.serverUrl, userId: this.saved.userId }
    if (this.authorizationRequired && !recheckAuthorization) return { ...current, authorizationRequired: true }
    try {
      const devices = await this.request(pairingId ? '/api/v1/pairings?' + new URLSearchParams({ pairingId }) : '/api/v1/pairings')
      this.authorizationRequired = false
      const { deviceId, fingerprint } = this.runtime.currentIdentity()
      return { ...current, host: this.runtime.hostStatus(), identity: { deviceId, fingerprint },
        pending: devices.items, clients: devices.clients, computers: devices.computers, pairing: devices.pairing }
    } catch (error) {
      if (!(error instanceof ServerApiError) || !isRejectedDeviceAuthorization(error.status, error.code)) throw error
      this.authorizationRequired = true
      return { ...current, authorizationRequired: true }
    }
  }
  async reauthorize(userId: number, authorize: NewApiSession['authorizeRemoteAccount']) {
    if (!this.saved?.enabled || this.saved.userId !== userId || !this.runtime) throw new Error('请使用当前账号开启手机访问。')
    const state = await this.status(true)
    if (!state.authorizationRequired) return state
    const { token, account } = await authorize(userId, this.saved.serverUrl)
    await this.runtime.authorizeHostWithAccountToken(token, account, true)
    this.authorizationRequired = false
    return this.status()
  }
  async pairing(): Promise<PairingCode>
  async pairing(previousId: string): Promise<PairingCode | { phase: PairingPhase; expiresAt?: number }>
  async pairing(previousId?: string) {
    const value = await this.request('/api/v1/pairings', 'POST', previousId ? { previousId } : {})
    if (value.phase) return { phase: value.phase, expiresAt: value.expiresAt }
    const uri = `deepoperation://pair?${new URLSearchParams({ server: this.saved!.serverUrl, id: value.id, code: value.code, host: value.host.deviceId, key: value.host.identityKey })}`
    return { id: value.id, uri, expiresAt: value.expiresAt, fingerprint: this.runtime!.currentIdentity().fingerprint }
  }
  async renameDevice(id: string, name: string) { return this.request(`/api/v1/devices/${encodeURIComponent(id)}/name`, 'PATCH', { name }) }
  async decision(id: string, approve: boolean) { return this.request(`/api/v1/pairings/${encodeURIComponent(id)}/decision`, 'POST', { approve }) }
  async revoke(id: string) { return this.request(`/api/v1/paired-clients/${encodeURIComponent(id)}`, 'DELETE') }
  async close() { await this.stop() }
}
