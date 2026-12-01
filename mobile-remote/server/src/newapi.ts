import { ApiError, secret } from './store.js'

type Challenge = { flow: string; expiresAt: number; address: string }
export class NewApi {
  private challenges = new Map<string, Challenge>()
  constructor(readonly baseUrl: string, private fetcher: typeof fetch = fetch) {
    const url = new URL(baseUrl)
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error('NEWAPI_BASE_URL must be an origin.')
    if (url.protocol !== 'https:' && !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) throw new Error('New API requires HTTPS except on loopback.')
  }
  private async request(path: string, body?: unknown, accessToken?: string): Promise<any> {
    let response: Response
    try {
      response = await this.fetcher(new URL(path, this.baseUrl), {
        method: body === undefined ? 'GET' : 'POST', redirect: 'error', signal: AbortSignal.timeout(15000),
        headers: { Accept: 'application/json', ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}) },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      })
    } catch { throw new ApiError('NEWAPI_UNAVAILABLE', 503) }
    if (response.status === 429) {
      const value = response.headers.get('Retry-After')?.trim() ?? ''
      const seconds = /^\d+$/.test(value) ? Number(value) : Math.ceil((Date.parse(value) - Date.now()) / 1000)
      await response.body?.cancel()
      throw new ApiError('RATE_LIMITED', 429, Number.isSafeInteger(seconds) ? Math.max(seconds, 1) : 60)
    }
    if (!response.ok) { await response.body?.cancel(); throw new ApiError(response.status >= 500 ? 'NEWAPI_UNAVAILABLE' : 'NEWAPI_AUTH_FAILED', response.status >= 500 ? 503 : 401) }
    const chunks: Uint8Array[] = []; let size = 0
    if (!response.body) throw new ApiError('NEWAPI_UNAVAILABLE', 503)
    for await (const chunk of response.body) {
      size += chunk.byteLength
      if (size > 1024 * 1024) { await response.body.cancel().catch(() => {}); throw new ApiError('NEWAPI_UNAVAILABLE', 503) }
      chunks.push(chunk)
    }
    let result: any
    try { result = JSON.parse(Buffer.concat(chunks).toString('utf8')) } catch { throw new ApiError('NEWAPI_UNAVAILABLE', 503) }
    if (result?.success === false) throw new ApiError('NEWAPI_AUTH_FAILED', 401)
    return result?.data
  }
  // Provision only for an authenticated user who requested model access.
  private provisioning = new Map<string, Promise<string>>()
  async cloudModelKey(access: string, owner: string, model: string, allowCreate: boolean, studio = false) {
    const find = async (name: string) => {
      const page = await this.request('/api/token/search?keyword=' + encodeURIComponent(name) + '&page_size=100', undefined, access)
      if (!Array.isArray(page?.items) || page.total > page.items.length) throw new ApiError('CLOUD_KEY_UNAVAILABLE', 403)
      const items = page.items.filter((item: any) => item?.name === name)
      if (!items.length) return undefined
      if (items.length !== 1 || items[0].status !== 1 || !Number.isSafeInteger(items[0].id) || items[0].id < 1) throw new ApiError('CLOUD_KEY_UNAVAILABLE', 403)
      if (studio && (items[0].model_limits_enabled !== true || items[0].model_limits !== model)) {
        throw new ApiError('CLOUD_KEY_UNAVAILABLE', 403)
      }
      const result = await this.request('/api/token/' + items[0].id + '/key', {}, access)
      if (typeof result?.key !== 'string' || !result.key || /[\s*]/.test(result.key)) throw new ApiError('CLOUD_KEY_UNAVAILABLE', 403)
      return result.key.startsWith('sk-') ? result.key : 'sk-' + result.key
    }
    if (!studio) {
      const desktopKey = await find('deepImage')
      if (desktopKey) return desktopKey
    }
    const name = studio ? 'deepOperation-mobile-model' : 'deepOperation-phone'
    const provision = async () => {
      const key = await find(name)
      if (key) return key
      if (!allowCreate) throw new ApiError('CLOUD_KEY_UNAVAILABLE', 403)
      await this.request('/api/token/', { name, expired_time: -1, unlimited_quota: true, model_limits_enabled: true, model_limits: model, group: '', allow_user_quota_query: false }, access)
      const created = await find(name)
      if (!created) throw new ApiError('CLOUD_KEY_UNAVAILABLE', 403)
      return created
    }
    if (!allowCreate) return provision()
    const scope = JSON.stringify([owner, name])
    const pending = this.provisioning.get(scope)
    if (pending) return pending
    const request = provision()
    this.provisioning.set(scope, request)
    try { return await request } finally { this.provisioning.delete(scope) }
  }
  async profile(accessToken: string) {
    const user=await this.request('/api/user/self',undefined,accessToken)
    if(!Number.isSafeInteger(user?.id)||user.id<=0||(user.status!==undefined&&user.status!==1))throw new ApiError('NEWAPI_AUTH_FAILED',401)
    return {id:Number(user.id),role:Number(user.role??1),name:String(user.display_name||user.username||user.id),owner:`newapi:${new URL(this.baseUrl).origin}:${user.id}`}
  }
  async logoutDashboard(accessToken:string){await this.request('/api/user/auth/logout',{},accessToken)}
  async exchange(accessToken: string) {
    const user = await this.request('/api/user/self', undefined, accessToken)
    if (!Number.isSafeInteger(user?.id) || user.id <= 0 || (user.status !== undefined && user.status !== 1)) throw new ApiError('NEWAPI_AUTH_FAILED', 401)
    return `newapi:${new URL(this.baseUrl).origin}:${user.id}`
  }
  async login(username: string, password: string, address: string) {
    const data = await this.request('/api/user/login', { username, password })
    if (data?.require_verification) {
      if (typeof data.flow_token !== 'string' || !data.methods?.some((m: any) => m.method === '2fa' && m.available)) throw new ApiError('NEWAPI_VERIFICATION_UNSUPPORTED', 409)
      for (const [id, challenge] of this.challenges) if (challenge.expiresAt <= Date.now()) this.challenges.delete(id)
      if (this.challenges.size >= 256) throw new ApiError('SERVICE_BUSY', 503)
      const challengeId = secret(), expiresAt = Date.now() + 5 * 60_000
      this.challenges.set(challengeId, { flow: data.flow_token, expiresAt, address })
      return { requireVerification: true as const, challengeId, expiresAt }
    }
    if (typeof data?.access_token !== 'string') throw new ApiError('NEWAPI_AUTH_FAILED', 401)
    return { owner: await this.exchange(data.access_token), access: data.access_token as string }
  }
  async verify(challengeId: string, code: string, address: string) {
    const challenge = this.challenges.get(challengeId)
    if (!challenge || challenge.expiresAt <= Date.now() || challenge.address !== address) throw new ApiError('NEWAPI_CHALLENGE_EXPIRED', 401)
    this.challenges.delete(challengeId)
    let data
    try { data = await this.request('/api/user/login/verify', { flow_token: challenge.flow, method: '2fa', code }) }
    catch (error) {
      if (error instanceof ApiError && error.status === 429 && challenge.expiresAt > Date.now()) this.challenges.set(challengeId, challenge)
      throw error
    }
    if (typeof data?.access_token !== 'string') throw new ApiError('NEWAPI_AUTH_FAILED', 401)
    return { owner: await this.exchange(data.access_token), access: data.access_token as string }
  }
}
