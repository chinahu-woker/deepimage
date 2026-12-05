import { clientAddress,ipRegion,normalizeAddress } from './client-address.js'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { randomUUID } from 'node:crypto'
import { isIP } from 'node:net'
import { z } from 'zod'
import { deviceRegistrationRequestSchema, deviceRefreshRequestSchema, MAX_DEVICE_NAME_LENGTH } from '@dsh-remote/protocol'
import { ApiError, Store, deviceRecoveryPath, hash, type Device } from './store.js'
import { NewApi } from './newapi.js'
import type { CloudChat } from './cloud.js'
import { RelayAdministration,safeLogRoute } from './administration.js'
import { AdminRepository,type RelayAdminConfig } from './admin-repository.js'
import { Gateway } from './relay/gateway.js'
import { Logger } from './relay/logger.js'

const loginSchema = z.object({ forCloud: z.boolean().optional(), forStudio: z.boolean().optional(), username: z.string().trim().min(1).max(254).optional(), email: z.string().trim().min(1).max(254).optional(), password: z.string().min(1).max(1024) }).strict().refine(v => Boolean(v.username || v.email))
async function body(req: IncomingMessage) {
  if (!req.headers['content-type']?.toLowerCase().startsWith('application/json')) throw new ApiError('INVALID_MESSAGE', 415)
  const chunks: Buffer[] = []; let size = 0
  for await (const chunk of req) { size += chunk.length; if (size > 16384) throw new ApiError('FRAME_TOO_LARGE', 413); chunks.push(chunk) }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')) } catch { throw new ApiError('INVALID_MESSAGE') }
}
const bearer = (req: IncomingMessage) => req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : ''
const uuid = z.string().uuid()
const deviceId = z.union([uuid, z.string().regex(/^[0-9A-HJKMNP-TV-Z]{26}$/i)])
const deviceName = z.string().trim().min(1).refine(name => Buffer.byteLength(name) <= MAX_DEVICE_NAME_LENGTH && !/\p{Cc}/u.test(name))
export function createRemoteServer(config: { accountActive?: (owner: string) => Promise<boolean>; accountCheckIntervalMs?: number; publicUrl: string; store: Store; newApi: NewApi; trustedProxyIp?: string; cloud?: CloudChat; adminRepository?:AdminRepository; reloadPush?:(value:RelayAdminConfig)=>Promise<void>; pushStatus?:()=>unknown }) {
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
    const requestId=randomUUID(),started=performance.now()
    res.setHeader('X-Request-Id',requestId)
    const ip=clientAddress(req,config.trustedProxyIp)
    res.once('finish',()=>administration?.log({requestId,ip,at:new Date().toISOString(),method:req.method??'GET',route:safeLogRoute(req.url??'/'),status:res.statusCode,code:String(res.getHeader('X-Error-Code')??''),durationMs:Math.round(performance.now()-started)}))
    counters.requests++
    void route(req, res).catch(error => {
      const e = error instanceof ApiError ? error : error instanceof z.ZodError ? new ApiError('INVALID_MESSAGE') : new ApiError('INTERNAL_ERROR', 500)
      counters.errors++; if (e.status === 401 || e.status === 403) counters.authenticationFailures++
      if(!res.headersSent)res.setHeader('X-Error-Code',e.code)
      if (!res.headersSent && e.retryAfter !== undefined) res.setHeader('Retry-After', e.retryAfter)
      if (!res.headersSent && !res.destroyed) json(res, e.status, { error: { code: e.code, message: e.code, requestId, retryable: e.status === 429 || e.status >= 500 } })
    })
  })
  let administration:RelayAdministration|undefined
  const gatewayLogger=config.adminRepository?new Logger('relay','info',(_line,event)=>{
    const {remoteAddress,status,...detail}=event.meta
    administration?.log({requestId:randomUUID(),at:event.ts,method:'WS',route:'/ws/v1/connect',
      ip:normalizeAddress(remoteAddress),status: typeof status==='number'?status:event.level==='error'?500:event.level==='warn'?400:101,
      code:typeof detail.code==='string'?detail.code:event.event.toUpperCase(),durationMs:0})
    if(event.level==='warn'||event.level==='error')process.stderr.write(JSON.stringify({...event,meta:detail})+'\n')
  }):undefined
  const checks = new Map<string, Promise<void>>()
  async function ensureActive(owner: string) {
    if (!config.accountActive) return
    let check = checks.get(owner)
    if (!check) {
      check = (async () => {
        if (!await config.accountActive!(owner)) {
          store.revokeOwner(owner)
          await store.flush()
          throw new ApiError('AUTH_INVALID', 401)
        }
      })().catch(error => { throw error instanceof ApiError ? error : new ApiError('ACCOUNT_STATUS_UNAVAILABLE', 503) })
      checks.set(owner, check)
      void check.finally(() => { if (checks.get(owner) === check) checks.delete(owner) }).catch(() => {})
    }
    await check
  }
  const gateway = new Gateway(server, store, url.origin, { trustedProxyIp:config.trustedProxyIp,logLevel: 'warn',logger:gatewayLogger,authorize:ensureActive })
  administration=config.adminRepository?new RelayAdministration(config.adminRepository,config.newApi,url.origin,()=>({
    ...counters,...gateway.metrics,connections:gateway.peers.size,
    storageReady:store.ready,uptimeSeconds:Math.floor(process.uptime()),memoryBytes:process.memoryUsage.rss(),
    monitoring:gateway.telemetry.snapshot(),
    connectedDevices:store.connectedDeviceCount(),
    onlineDevices:[...gateway.peers.values()].map(peer=>{
      const {descriptor}=store.get(peer.id)
      return {name:descriptor.name,role:descriptor.role,platform:descriptor.platform,version:peer.version,ip:peer.ip,region:ipRegion(peer.ip),connectedAt:peer.connectedAt,rttMs:Date.now()-peer.lastPong<=2*gateway.heartbeatIntervalMs?peer.rttMs??null:null}
    }),
  }),config.reloadPush,config.pushStatus,ensureActive):undefined
  let checking = false
  const accountTimer = config.accountActive ? setInterval(() => {
    if (checking) return
    checking = true
    const owners = new Set([...gateway.peers.keys()].map(id => store.get(id).owner))
    void Promise.all([...owners].map(async owner => {
      try { await ensureActive(owner) }
      catch {
        // An unavailable authority is temporary: disconnect, keep credentials
        // for a later retry. A confirmed ban has already revoked them above.
        for (const d of store.list(owner)) gateway.disconnect(d.descriptor.deviceId, 'CONNECTION_FAILED')
      }
    })).finally(() => { checking = false })
  }, config.accountCheckIntervalMs ?? 15_000) : undefined
  accountTimer?.unref()
  store.onFailure = () => gateway.close()
  const device = (req: IncomingMessage) => store.authenticate(bearer(req))
  const owner = (req: IncomingMessage) => store.owner(bearer(req))
  const descriptor = (d: Device) => ({ ...d.descriptor, membershipId: `account:${hash(d.owner).slice(0, 32)}`, online: gateway.peers.has(d.descriptor.deviceId), lastSeenAt: d.lastSeenAt })
  const listedDevice = (d: Device) => { const { identityKey, ...rest } = descriptor(d); return rest }
  async function respond(res: ServerResponse, value: unknown) { await store.flush(); json(res, 200, value) }
  async function phoneAccount(auth: { owner: string; access: string }, allowCreate = false, studio = false) {
    const account = store.account(auth.owner)
    if (!config.cloud) return account
    const model = config.cloud.model
    if (studio) {
      // Only the dedicated, model-restricted key may leave the relay.
      const key = await config.newApi.cloudModelKey(auth.access, auth.owner, model, true, true).catch(() => undefined)
      return key ? { ...account, studioModel: { model, key } } : account
    }
    const key = config.newApi.cloudModelKey(auth.access, auth.owner, model, allowCreate).catch(() => undefined)
    config.cloud.prepare(account.token, auth.owner, key)
    return account
  }
  function rate(scope: string, auth: boolean) {
    for (const [k, v] of limits) if (v.expires <= Date.now()) limits.delete(k)
    const key = `${auth ? 'login' : 'api'}:${scope}`
    let entry = limits.get(key)
    if (!entry) { if (limits.size >= 8192) throw new ApiError('SERVICE_BUSY', 503); limits.set(key, entry = { n: 0, expires: Date.now() + 60_000 }) }
    if (++entry.n > (auth ? 20 : 600)) throw new ApiError('RATE_LIMITED', 429, Math.max(1, Math.ceil((entry.expires - Date.now()) / 1000)))
  }
  async function route(req: IncomingMessage, res: ServerResponse) {
    const requestUrl = new URL(req.url ?? '/', url)
    const path = requestUrl.pathname, method = req.method
    const publicAdminAsset=method==='GET'&&['/admin','/admin/','/admin/app.js','/admin/style.css'].includes(path)
    if (!publicAdminAsset && ((req.headers.origin && req.headers.origin !== url.origin) || req.headers['sec-fetch-site'] === 'cross-site')) throw new ApiError('AUTH_INVALID', 403)
    if (method === 'GET' && ['/health', '/ready'].includes(path)) { json(res, store.ready ? 200 : 503, { status: store.ready ? 'ok' : 'unavailable' }); return }
    if (!store.ready) throw new ApiError('STORAGE_UNAVAILABLE', 503)
    const address = clientAddress(req,config.trustedProxyIp)
    if (!address) throw new ApiError('INVALID_MESSAGE')
    const authenticatedOwner = store.credentialOwner(bearer(req))
    const anonymous = 'ip:' + address
    const refresh = method === 'POST' && path === '/api/v1/auth/refresh'
    if (!refresh) rate(authenticatedOwner ? 'owner:' + authenticatedOwner : anonymous, false)
    if(administration&&await administration.route(req,res,requestUrl,address))return
    if (authenticatedOwner) await ensureActive(authenticatedOwner)
    if (method === 'GET' && path === '/api/v1/auth/oauth/providers') { json(res, 200, { items: [] }); return }
    if (method === 'POST' && ['/api/v1/auth/login', '/api/v1/auth/newapi/login'].includes(path)) {
      const input = loginSchema.parse(await body(req))
      rate(anonymous + ':' + hash((input.username || input.email!).trim().toLowerCase()), true)
      const result = await config.newApi.login(input.username || input.email!, input.password, address)
      await respond(res, 'owner' in result ? await phoneAccount({ owner: result.owner!, access: result.access! }, input.forCloud, input.forStudio) : result); return
    }
    if (method === 'POST' && path === '/api/v1/auth/newapi/verify') {
      const input = z.object({ forCloud: z.boolean().optional(), forStudio: z.boolean().optional(), challengeId: z.string().min(16).max(128), code: z.string().regex(/^\d{6}$/) }).strict().parse(await body(req))
      rate(anonymous + ':verify:' + hash(input.challengeId), true)
      await respond(res, await phoneAccount(await config.newApi.verify(input.challengeId, input.code, address), input.forCloud, input.forStudio)); return
    }
    if (method === 'POST' && path === '/api/v1/auth/newapi/exchange') {
      z.object({}).strict().parse(await body(req))
      const access = bearer(req)
      if (!access || access.length > 8192) throw new ApiError('AUTH_INVALID', 401)
      const account = await config.newApi.exchange(access)
      rate('owner:' + account + ':exchange', true)
      await respond(res, store.account(account)); return
    }
    if (method === 'GET' && path === '/api/v1/auth/me') { json(res, 200, { account: owner(req) }); return }
    if (method === 'POST' && path === '/api/v1/devices/register') {
      const account = owner(req), input = deviceRegistrationRequestSchema.parse(await body(req))
      const registration = req.headers['x-device-recovery'] === '1' && input.device.role === 'client'
        ? store.registerPhone(input.device, bearer(req)) : store.register(input.device, account)
      if (input.device.role === 'client' && 'accessToken' in registration) config.cloud?.register(bearer(req), account, input.device.deviceId)
      await respond(res, registration); return
    }
    if (method === 'POST' && path === deviceRecoveryPath) {
      const token = bearer(req), account = owner(req)
      const input = z.object({ deviceId, challengeId: uuid, proof: z.string().regex(/^[A-Za-z0-9_-]{43}$/) }).strict().parse(await body(req))
      const credentials = store.recoverPhone(token, input.deviceId, input.challengeId, input.proof)
      config.cloud?.register(token, account, input.deviceId)
      await respond(res, credentials); return
    }
    if (refresh) {
      try {
        const input = deviceRefreshRequestSchema.parse(await body(req))
        const requestKey = z.string().regex(/^[a-f0-9]{64}$/).optional().parse(req.headers['idempotency-key'])
        await ensureActive(store.get(input.deviceId).owner)
        await respond(res, store.refresh(input.deviceId, input.refreshToken, requestKey, owner => rate('owner:' + owner + ':refresh', true)))
      } catch (error) {
        if (error instanceof z.ZodError || error instanceof ApiError && error.status >= 400 && error.status < 429) rate(anonymous, false)
        throw error
      }
      return
    }
    if (method === 'POST' && path === '/api/v1/cloud/authorize') {
      const client = device(req)
      const { token } = z.object({ token: z.string().min(16).max(256) }).strict().parse(await body(req))
      if (client.descriptor.role !== 'client' || store.owner(token) !== client.owner) throw new ApiError('ACCOUNT_MISMATCH', 403)
      if (!config.cloud) throw new ApiError('CLOUD_UNAVAILABLE', 503)
      if (!config.cloud.register(token, client.owner, client.descriptor.deviceId) || !await config.cloud.hasModelKey(client.descriptor.deviceId)) throw new ApiError('CLOUD_KEY_UNAVAILABLE', 403)
      json(res, 200, { authorized: true }); return
    }
    if (method === 'POST' && path === '/api/v1/cloud/chat') {
      const client = device(req)
      if (client.descriptor.role !== 'client') throw new ApiError('MEMBERSHIP_REQUIRED', 403)
      if (!config.cloud) throw new ApiError('CLOUD_UNAVAILABLE', 503)
      const aborted = new AbortController()
      res.once('close', () => aborted.abort())
      const result = await config.cloud.reply(client.owner, client.descriptor.deviceId, await body(req), aborted.signal)
      if (!res.destroyed) json(res, 200, result)
      return
    }
    if (method === 'GET' && path === '/api/v1/me') { json(res, 200, descriptor(device(req))); return }
    if (method === 'DELETE' && path === '/api/v1/devices/self') {
      const d = device(req); store.revoke(d.descriptor.deviceId, d.owner); config.cloud?.revoke(d.descriptor.deviceId); await respond(res, { status: 'revoked' }); return
    }
    if (method === 'GET' && path === '/api/v1/devices') {
      const d = device(req)
      if (d.descriptor.role !== 'client') throw new ApiError('MEMBERSHIP_REQUIRED', 403)
      const items = store.list(d.owner).filter(h => h.descriptor.role === 'host' && store.paired(d.descriptor.deviceId, h.descriptor.deviceId)).map(listedDevice)
      json(res, 200, { items, nextCursor: null }); return
    }
    const peerPath = /^\/api\/v1\/devices\/([^/]+)(\/presence)?$/.exec(path)
    if (method === 'GET' && peerPath) {
      const source = device(req), target = store.get(peerPath[1])
      store.authorize(source.descriptor.role === 'client' ? source.descriptor.deviceId : target.descriptor.deviceId, source.descriptor.role === 'host' ? source.descriptor.deviceId : target.descriptor.deviceId)
      const d = descriptor(target)
      json(res, 200, peerPath[2] ? { deviceId: d.deviceId, online: d.online, lastSeenAt: d.lastSeenAt } : d); return
    }
    const rename = /^\/api\/v1\/devices\/([^/]+)\/name$/.exec(path)
    if (method === 'PATCH' && rename) {
      const host = device(req)
      const { name } = z.object({ name: deviceName }).strict().parse(await body(req))
      await respond(res, listedDevice(store.renameDevice(host.descriptor.deviceId, deviceId.parse(rename[1]), name))); return
    }
    if (method === 'POST' && path === '/api/v1/pairings') {
      const host = device(req)
      if (host.descriptor.role !== 'host') throw new ApiError('MEMBERSHIP_REQUIRED', 403)
      const { previousId } = z.object({ previousId: uuid.optional() }).strict().parse(await body(req))
      const id = host.descriptor.deviceId
      await respond(res, previousId ? store.renewPairing(id, previousId) : store.createPairing(id)); return
    }
    if (method === 'GET' && path === '/api/v1/pairings') {
      const d = device(req)
      if (d.descriptor.role !== 'host') throw new ApiError('MEMBERSHIP_REQUIRED', 403)
      const id = d.descriptor.deviceId
      const devices = store.list(d.owner)
      const pairingId = requestUrl.searchParams.get('pairingId')
      json(res, 200, {
        items: store.pairings(id),
        clients: devices.filter(c => c.descriptor.role === 'client' && store.paired(c.descriptor.deviceId, id)).map(descriptor),
        computers: devices.filter(c => c.descriptor.role === 'host').map(listedDevice),
        ...(pairingId ? { pairing: store.pairingPhase(id, uuid.parse(pairingId)) } : {}),
      }); return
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
    if (method === 'DELETE' && revoke) { store.revokePair(device(req).descriptor.deviceId, deviceId.parse(revoke[1])); await respond(res, { status: 'revoked' }); return }
    if (method === 'GET' && path === '/api/v1/metrics') { owner(req); json(res, 200, { ...counters, ...gateway.metrics, connections: gateway.peers.size }); return }
    throw new ApiError('METHOD_NOT_FOUND', 404)
  }
  return { server, gateway, store, administration, initialize:()=>administration?.initialize()??Promise.resolve(), close: async () => { if (accountTimer) clearInterval(accountTimer); await Promise.allSettled([...checks.values()]); gateway.close(); server.closeAllConnections(); await new Promise<void>(resolve => server.close(() => resolve())); await administration?.close(); await store.close() } }
}
function json(res: ServerResponse, status: number, value: unknown) { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(value)) }
