import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { randomUUID } from 'node:crypto'
import { isIP } from 'node:net'
import { z } from 'zod'
import { deviceRegistrationRequestSchema, deviceRefreshRequestSchema } from '@dsh-remote/protocol'
import { ApiError, Store, hash, type Device } from './store.js'
import { NewApi } from './newapi.js'
import { Gateway } from './relay/gateway.js'

const loginSchema = z.object({ username: z.string().trim().min(1).max(254).optional(), email: z.string().trim().min(1).max(254).optional(), password: z.string().min(1).max(1024) }).strict().refine(v => Boolean(v.username || v.email))
async function body(req: IncomingMessage) {
  if (!req.headers['content-type']?.toLowerCase().startsWith('application/json')) throw new ApiError('INVALID_MESSAGE', 415)
  const chunks: Buffer[] = []; let size = 0
  for await (const chunk of req) { size += chunk.length; if (size > 16384) throw new ApiError('FRAME_TOO_LARGE', 413); chunks.push(chunk) }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')) } catch { throw new ApiError('INVALID_MESSAGE') }
}
const bearer = (req: IncomingMessage) => req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : ''
const uuid = z.string().uuid()
export function createRemoteServer(config: { publicUrl: string; store: Store; newApi: NewApi; trustedProxyIp?: string }) {
  const url = new URL(config.publicUrl)
  if (!['https:', 'http:'].includes(url.protocol) || url.pathname !== '/' || url.search || url.hash || url.username || url.password) throw new Error('REMOTE_PUBLIC_URL must be an origin.')
  if (url.protocol !== 'https:' && !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) throw new Error('Public Relay requires HTTPS.')
  if (config.trustedProxyIp && !isIP(config.trustedProxyIp)) throw new Error('TRUSTED_PROXY_IP must be a single IP address.')
  const { store } = config
  const counters = { authenticationFailures: 0, requests: 0, errors: 0 }
  const limits = new Map<string, { n: number; expires: number }>()
  const server = createServer({ requestTimeout: 20000, headersTimeout: 10000 }, (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'no-referrer')
    counters.requests++
    void route(req, res).catch(error => {
      const e = error instanceof ApiError ? error : error instanceof z.ZodError ? new ApiError('INVALID_MESSAGE') : new ApiError('INTERNAL_ERROR', 500)
      counters.errors++; if (e.status === 401 || e.status === 403) counters.authenticationFailures++
      if (!res.headersSent && !res.destroyed) json(res, e.status, { error: { code: e.code, message: e.code, requestId: randomUUID(), retryable: e.status === 429 || e.status >= 500 } })
    })
  })
  const gateway = new Gateway(server, store, url.origin, { logLevel: 'warn' })
  store.onFailure = () => gateway.close()
  const device = (req: IncomingMessage) => store.authenticate(bearer(req))
  const owner = (req: IncomingMessage) => store.owner(bearer(req))
  const descriptor = (d: Device) => ({ ...d.descriptor, membershipId: `account:${hash(d.owner).slice(0, 32)}`, online: gateway.peers.has(d.descriptor.deviceId), lastSeenAt: d.lastSeenAt })
  async function respond(res: ServerResponse, value: unknown) { await store.flush(); json(res, 200, value) }
  function rate(address: string, auth: boolean) {
    for (const [k, v] of limits) if (v.expires <= Date.now()) limits.delete(k)
    const key = `${auth ? 'login' : 'api'}:${address}`
    let entry = limits.get(key)
    if (!entry) { if (limits.size >= 8192) throw new ApiError('RATE_LIMITED', 429); limits.set(key, entry = { n: 0, expires: Date.now() + 60_000 }) }
    if (++entry.n > (auth ? 20 : 600)) throw new ApiError('RATE_LIMITED', 429)
  }
  async function route(req: IncomingMessage, res: ServerResponse) {
    const path = new URL(req.url ?? '/', url).pathname, method = req.method
    if ((req.headers.origin && req.headers.origin !== url.origin) || req.headers['sec-fetch-site'] === 'cross-site') throw new ApiError('AUTH_INVALID', 403)
    if (method === 'GET' && ['/health', '/ready'].includes(path)) { json(res, store.ready ? 200 : 503, { status: store.ready ? 'ok' : 'unavailable' }); return }
    if (!store.ready) throw new ApiError('STORAGE_UNAVAILABLE', 503)
    let address = req.socket.remoteAddress ?? ''
    if (config.trustedProxyIp && address.replace(/^::ffff:/, '') === config.trustedProxyIp) {
      const forwarded = req.headers['x-forwarded-for']
      if (typeof forwarded !== 'string' || !isIP(forwarded)) throw new ApiError('INVALID_MESSAGE')
      address = forwarded
    }
    rate(address, path.startsWith('/api/v1/auth/') && !path.endsWith('/refresh'))
    if (method === 'GET' && path === '/api/v1/auth/oauth/providers') { json(res, 200, { items: [] }); return }
    if (method === 'POST' && ['/api/v1/auth/login', '/api/v1/auth/newapi/login'].includes(path)) {
      const input = loginSchema.parse(await body(req))
      const result = await config.newApi.login(input.username || input.email!, input.password, address)
      await respond(res, 'owner' in result ? store.account(result.owner!) : result); return
    }
    if (method === 'POST' && path === '/api/v1/auth/newapi/verify') {
      const input = z.object({ challengeId: z.string().min(16).max(128), code: z.string().regex(/^\d{6}$/) }).strict().parse(await body(req))
      await respond(res, store.account(await config.newApi.verify(input.challengeId, input.code, address))); return
    }
    if (method === 'POST' && path === '/api/v1/auth/newapi/exchange') {
      z.object({}).strict().parse(await body(req))
      const access = bearer(req)
      if (!access || access.length > 8192) throw new ApiError('AUTH_INVALID', 401)
      await respond(res, store.account(await config.newApi.exchange(access))); return
    }
    if (method === 'GET' && path === '/api/v1/auth/me') { json(res, 200, { account: owner(req) }); return }
    if (method === 'POST' && path === '/api/v1/devices/register') {
      const account = owner(req), input = deviceRegistrationRequestSchema.parse(await body(req))
      await respond(res, store.register(input.device, account)); return
    }
    if (method === 'POST' && path === '/api/v1/auth/refresh') {
      const input = deviceRefreshRequestSchema.parse(await body(req))
      await respond(res, store.refresh(input.deviceId, input.refreshToken)); return
    }
    if (method === 'GET' && path === '/api/v1/me') { json(res, 200, descriptor(device(req))); return }
    if (method === 'DELETE' && path === '/api/v1/devices/self') {
      const d = device(req); store.revoke(d.descriptor.deviceId, d.owner); await respond(res, { status: 'revoked' }); return
    }
    if (method === 'GET' && path === '/api/v1/devices') {
      const d = device(req)
      if (d.descriptor.role !== 'client') throw new ApiError('MEMBERSHIP_REQUIRED', 403)
      const items = store.list(d.owner).filter(h => h.descriptor.role === 'host' && store.paired(d.descriptor.deviceId, h.descriptor.deviceId)).map(h => { const { identityKey, ...rest } = descriptor(h); return rest })
      json(res, 200, { items, nextCursor: null }); return
    }
    const peerPath = /^\/api\/v1\/devices\/([^/]+)(\/presence)?$/.exec(path)
    if (method === 'GET' && peerPath) {
      const source = device(req), target = store.get(peerPath[1])
      store.authorize(source.descriptor.role === 'client' ? source.descriptor.deviceId : target.descriptor.deviceId, source.descriptor.role === 'host' ? source.descriptor.deviceId : target.descriptor.deviceId)
      const d = descriptor(target)
      json(res, 200, peerPath[2] ? { deviceId: d.deviceId, online: d.online, lastSeenAt: d.lastSeenAt } : d); return
    }
    if (method === 'POST' && path === '/api/v1/pairings') { await respond(res, store.createPairing(device(req).descriptor.deviceId)); return }
    if (method === 'GET' && path === '/api/v1/pairings') {
      const d = device(req)
      if (d.descriptor.role !== 'host') throw new ApiError('MEMBERSHIP_REQUIRED', 403)
      json(res, 200, { items: store.pairings(d.descriptor.deviceId), clients: store.list(d.owner).filter(c => store.paired(c.descriptor.deviceId, d.descriptor.deviceId)).map(descriptor) }); return
    }
    if (method === 'POST' && path === '/api/v1/pairings/claim') {
      const input = z.object({ id: uuid, code: z.string().min(32).max(128) }).strict().parse(await body(req))
      await respond(res, store.claimPairing(input.id, input.code, device(req).descriptor.deviceId)); return
    }
    const pairing = /^\/api\/v1\/pairings\/([^/]+)\/decision$/.exec(path)
    if (method === 'POST' && pairing) {
      const input = z.object({ approve: z.boolean() }).strict().parse(await body(req))
      await respond(res, store.approvePairing(uuid.parse(pairing[1]), device(req).descriptor.deviceId, input.approve)); return
    }
    const revoke = /^\/api\/v1\/paired-clients\/([^/]+)$/.exec(path)
    if (method === 'DELETE' && revoke) { store.revokePair(device(req).descriptor.deviceId, uuid.parse(revoke[1])); await respond(res, { status: 'revoked' }); return }
    if (method === 'GET' && path === '/api/v1/metrics') { owner(req); json(res, 200, { ...counters, ...gateway.metrics, connections: gateway.peers.size }); return }
    throw new ApiError('METHOD_NOT_FOUND', 404)
  }
  return { server, gateway, store, close: async () => { gateway.close(); server.closeAllConnections(); await new Promise<void>(resolve => server.close(() => resolve())); await store.close() } }
}
function json(res: ServerResponse, status: number, value: unknown) { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(value)) }
