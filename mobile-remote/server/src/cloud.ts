import { z } from 'zod'
import { ApiError, hash } from './store.js'

const chat = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().trim().min(1).max(15000),
  }).strict()).min(1).max(31),
}).strict()

export type CloudOptions = { endpoint: string; model: string }

export class CloudChat {
  private active = new Set<string>()
  private pending = new Map<string, { owner: string; key: Promise<string | undefined>; expires: number }>()
  private grants = new Map<string, { owner: string; key: Promise<string | undefined>; expires: number }>()
  get model() { return this.options.model }
  private prune() {
    const now = Date.now()
    for (const map of [this.pending, this.grants]) {
      for (const [id, grant] of map) if (grant.expires <= now) map.delete(id)
    }
  }
  prepare(accountToken: string, owner: string, key: Promise<string | undefined>) {
    this.prune()
    if (this.pending.size < 4096) this.pending.set(hash(accountToken), { owner, key, expires: Date.now() + 600000 })
  }
  register(accountToken: string, owner: string, device: string) {
    this.prune()
    const id = hash(accountToken), grant = this.pending.get(id)
    this.pending.delete(id)
    if (grant?.owner !== owner || this.grants.size >= 8192) return false
    this.grants.set(device, { ...grant, expires: Date.now() + 86400000 })
    return true
  }
  async hasModelKey(device: string) { return Boolean(await this.grants.get(device)?.key) }
  revoke(device: string) { this.grants.delete(device) }

  constructor(private options: CloudOptions, private fetcher: typeof fetch = fetch) {
    const url = new URL(options.endpoint)
    if (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname))) {
      throw new Error('Cloud endpoint requires HTTPS except on loopback.')
    }
    if (url.username || url.password || url.search || url.hash || !options.model.trim()) {
      throw new Error('Invalid cloud model configuration.')
    }
  }

  async reply(owner: string, deviceId: string, input: unknown, disconnected: AbortSignal) {
    const { messages } = chat.parse(input)
    if (messages.length % 2 === 0 || messages.some((m, i) => m.role !== (i % 2 ? 'assistant' : 'user'))) throw new ApiError('INVALID_MESSAGE')
    this.prune()
    const grant = this.grants.get(deviceId)
    if (grant?.owner !== owner) throw new ApiError('CLOUD_SIGNIN_REQUIRED', 403)
    if (this.active.has(owner) || this.active.size >= 16) throw new ApiError('RATE_LIMITED', 429)
    this.active.add(owner)
    try {
      const modelKey = await grant.key
      if (!modelKey) throw new ApiError('CLOUD_SIGNIN_REQUIRED', 403)
      const response = await this.fetcher(this.options.endpoint, {
        method: 'POST', redirect: 'error', signal: AbortSignal.any([AbortSignal.timeout(90000), disconnected]),
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + modelKey },
        body: JSON.stringify({ model: this.options.model, messages, stream: false, max_tokens: 1024 }),
      })
      if (!response.ok || !response.body) {
        await response.body?.cancel()
        if (response.status === 401 || response.status === 403 || response.status === 402) throw new ApiError('CLOUD_ACCOUNT_LIMIT', 403)
        throw new ApiError('CLOUD_UNAVAILABLE', 503)
      }
      const parts: Buffer[] = []
      let size = 0
      for await (const bytes of response.body) {
        size += bytes.length
        if (size > 262144) throw new ApiError('CLOUD_UNAVAILABLE', 502)
        parts.push(Buffer.from(bytes))
      }
      const text = JSON.parse(Buffer.concat(parts).toString('utf8')).choices?.[0]?.message?.content
      if (typeof text !== 'string' || !text.trim()) throw new ApiError('CLOUD_UNAVAILABLE', 502)
      return { text }
    } catch (error) {
      if (error instanceof ApiError) throw error
      throw new ApiError('CLOUD_UNAVAILABLE', 503)
    } finally {
      this.active.delete(owner)
    }
  }
}
