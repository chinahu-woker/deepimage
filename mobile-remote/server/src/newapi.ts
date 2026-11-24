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
      if (this.challenges.size >= 256) throw new ApiError('RATE_LIMITED', 429)
      const challengeId = secret(), expiresAt = Date.now() + 5 * 60_000
      this.challenges.set(challengeId, { flow: data.flow_token, expiresAt, address })
      return { requireVerification: true as const, challengeId, expiresAt }
    }
    if (typeof data?.access_token !== 'string') throw new ApiError('NEWAPI_AUTH_FAILED', 401)
    return { owner: await this.exchange(data.access_token) }
  }
  async verify(challengeId: string, code: string, address: string) {
    const challenge = this.challenges.get(challengeId)
    this.challenges.delete(challengeId)
    if (!challenge || challenge.expiresAt <= Date.now() || challenge.address !== address) throw new ApiError('NEWAPI_CHALLENGE_EXPIRED', 401)
    const data = await this.request('/api/user/login/verify', { flow_token: challenge.flow, method: '2fa', code })
    if (typeof data?.access_token !== 'string') throw new ApiError('NEWAPI_AUTH_FAILED', 401)
    return this.exchange(data.access_token)
  }
}
