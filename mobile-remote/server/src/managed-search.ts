import { z } from 'zod'
import { AdminRepository } from './admin-repository.js'
import { NewApi } from './newapi.js'
import { ApiError, hash, secret } from './store.js'

const querySchema = z.object({
  query: z.string().trim().min(1).max(4096),
  count: z.number().int().min(1).max(50).default(10),
  need_content: z.literal(false).optional(),
  ori_question: z.string().max(256).optional(),
}).strict()
const fetchSchema = z.object({url: z.string().url().max(8192).refine(value => {
  const u = new URL(value)
  return ['http:', 'https:'].includes(u.protocol) && !u.username && !u.password
})}).strict()
const resultSchema = z.object({results: z.array(z.object({
  url: z.string().url(), title: z.string(), snippet: z.string(), summary: z.string().optional(), date: z.string().nullable().optional().default(null),
})).max(50)})
type Grant = {token: string; accessHash: string; owner: string; expiresAt: number}
type SearchConfiguration = {revision: number; provider: string; count: number; enabled: boolean; baseURL?: string; token?: string; expiresAt?: number}

/** Only search-scoped, short-lived credentials enter the phone's engine. */
export class ManagedSearch {
  private grants = new Map<string, Grant>()
  private rates = new Map<string, {count: number; until: number}>()
  private active = new Map<string, number>()
  private total = 0
  constructor(private repository: AdminRepository, private newApi: NewApi, private origin: string, private checkAccount: (owner: string) => Promise<void>, private upstream: typeof fetch = fetch) {}

  async configuration(access: string): Promise<SearchConfiguration> {
    const account = await this.newApi.profile(access)
    const {revision, value} = await this.repository.config()
    const base = {revision, provider: 'deepseek', count: value.searchResultCount, enabled: value.searchEnabled && Boolean(value.deepseekSearchApiKey)}
    if (!base.enabled) return base
    const now = Date.now()
    for (const [key, grant] of this.grants) if (grant.expiresAt <= now) this.grants.delete(key)
    const accessHash = hash(access)
    let grant = [...this.grants.values()].find(g => g.accessHash === accessHash && g.owner === account.owner && g.expiresAt > now + 15 * 60_000)
    if (!grant) {
      if (this.grants.size >= 4096) throw new ApiError('RATE_LIMITED', 429)
      grant = {token: secret(), accessHash, owner: account.owner, expiresAt: now + 60 * 60_000}
      this.grants.set(hash(grant.token), grant)
    }
    return {...base, baseURL: `${this.origin}/api/v1/mobile/web`, token: grant.token, expiresAt: grant.expiresAt}
  }

  async request(token: string, kind: 'search' | 'fetch', raw: unknown, signal?: AbortSignal) {
    const grant = this.grants.get(hash(token))
    if (!grant || grant.expiresAt <= Date.now()) throw new ApiError('SEARCH_SESSION_EXPIRED', 401)
    // A scoped grant has its own lifetime. Check the authoritative account
    // status rather than retaining an expiring management JWT in the proxy.
    await this.checkAccount(grant.owner)
    const account = {owner: grant.owner}
    const {value} = await this.repository.config()
    if (!value.searchEnabled || !value.deepseekSearchApiKey) throw new ApiError('SEARCH_NOT_CONFIGURED', 503)
    const body = kind === 'search' ? querySchema.parse(raw) : fetchSchema.parse(raw)
    if ('count' in body) body.count = Math.min(body.count, value.searchResultCount)
    const now = Date.now()
    for (const [key, rate] of this.rates) if (rate.until <= now) this.rates.delete(key)
    let rate = this.rates.get(account.owner)
    if (!rate) {
      if (this.rates.size >= 4096) throw new ApiError('RATE_LIMITED', 429)
      rate = {count: 0, until: now + 60_000}; this.rates.set(account.owner, rate)
    }
    const active = this.active.get(account.owner) ?? 0
    if (++rate.count > 60 || active >= 3 || this.total >= 32) throw new ApiError('RATE_LIMITED', 429)
    this.active.set(account.owner, active + 1); this.total++
    const stop = AbortSignal.any([AbortSignal.timeout(30_000), ...(signal ? [signal] : [])])
    try {
      const response = await this.upstream(`https://api.deepseek.com/v1/tools/${kind}`, {
        method: 'POST', redirect: 'error', signal: stop,
        headers: {Authorization: `Bearer ${value.deepseekSearchApiKey}`, 'Content-Type': 'application/json', Accept: 'application/json'},
        body: JSON.stringify(body),
      })
      if (!response.ok) {
        await response.body?.cancel()
        throw new ApiError(response.status === 429 ? 'SEARCH_UPSTREAM_BUSY' : 'SEARCH_UPSTREAM_FAILED', response.status === 429 ? 429 : 502)
      }
      const chunks: Uint8Array[] = []; let length = 0
      const reader = response.body?.getReader()
      if (!reader) throw new ApiError('SEARCH_UPSTREAM_FAILED', 502)
      try {
        while (true) {
          const {done, value} = await reader.read(); if (done) break
          length += value.length
          if (length > 2 * 1024 * 1024) throw new ApiError('SEARCH_RESPONSE_TOO_LARGE', 502)
          chunks.push(value)
        }
      } finally { await reader.cancel().catch(() => {}); reader.releaseLock() }
      const result: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'))
      return kind === 'search' ? resultSchema.parse(result) : z.object({content: z.string()}).parse(result)
    } catch (error) {
      if (error instanceof ApiError) throw error
      throw new ApiError(stop.aborted ? 'SEARCH_TIMEOUT' : 'SEARCH_UPSTREAM_FAILED', 502)
    } finally {
      const remaining = (this.active.get(account.owner) ?? 1) - 1
      if (remaining) this.active.set(account.owner, remaining); else this.active.delete(account.owner)
      this.total--
    }
  }
  close() { this.grants.clear(); this.rates.clear() }
}
