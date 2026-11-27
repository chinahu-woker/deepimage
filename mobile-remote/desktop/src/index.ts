import { join } from 'node:path'
import { hostname, homedir } from 'node:os'
import { Service } from '@deepseek-ai/cordis'
import * as Connection from '@deepseek-ai/dsh-client-connection'
import QRCode from 'qrcode'
import { mediaCapability, readMedia } from './media.js'
import { MobileController } from './controller.js'
import { WechatSync, wechatReadEndpoint } from './wechat-sync.js'
import { HostPluginRuntime } from '../../upstream/ds-harness-remote/packages/plugin/src/service.js'
import { IdentityStore } from '../../upstream/ds-harness-remote/packages/plugin/src/identity-store.js'
import { SafeLogger } from '../../upstream/ds-harness-remote/packages/plugin/src/logging.js'
import { resolveConfig } from '../../upstream/ds-harness-remote/packages/plugin/src/config.js'
import { TypertGatewaySwitch } from '../../upstream/ds-harness-remote/packages/plugin/src/typert-gateway-switch.js'
import { createOwnerPeerFactory, ownerPeerConstructor } from '../../upstream/ds-harness-remote/packages/plugin/src/owner-peer.js'

export const name = 'deepoperation-mobile'
export const inject = ['typert', 'typertGateway', 'connection', 'deepImageNewApi', 'profileContext', 'attachments']
const codec = { mode: 'strict', typeSymbol: 'deepoperation#mobile-request', create: () => ({ parse(value: any) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || typeof value.action !== 'string' || Object.keys(value).some(k => !['action', 'serverUrl', 'userId', 'id', 'approve', 'name', 'selection'].includes(k))) throw new Error('Invalid mobile request.')
  return value
} }) }
export const descriptor = { id: 'deepoperation/mobile', service: 'deepOperationMobile', namespace: 'deepOperationMobile', method: 'request', invocation: { kind: 'direct' }, parameters: [{ name: 'request', wire: 'request', source: 'json', codec }], result: { mode: 'strict', typeSymbol: 'deepoperation#mobile-response', create: () => ({ parse: (value: any) => value }) } }
const mediaCodec = { mode: 'strict', typeSymbol: 'deepoperation#media', create: () => ({ parse: (v: unknown) => v }) }
const mediaDescriptors = ['capabilities', 'read'].map(method => ({ id: `deepoperation/media/${method}`, service: 'deepOperationMedia', namespace: 'deepOperationMedia', method, invocation: { kind: 'direct' }, parameters: method === 'read' ? [{ name: 'request', wire: 'request', source: 'json', codec: mediaCodec }] : [], result: mediaCodec }))
class MediaService extends Service {
  typertRemote: unknown
  constructor(ctx: any) { super(ctx, 'deepOperationMedia'); this.typertRemote = Object.freeze({ service: this, serviceKey: this.name, namespace: this.name }) }
  private owner() { const ctx = (this as any).ctx; if (ctx.invocation?.peer?.principal?.kind !== 'owner') throw new Error('Owner required.'); return ctx }
  capabilities() { this.owner(); return mediaCapability }
  async read(input: unknown) {
    const ctx = this.owner()
    return readMedia(input, request => ctx.get('typertGateway').invoke({ namespace: 'session', method: 'page', args: { request }, peer: ctx.invocation.peer, signal: ctx.invocation.peer.signal }), attachment => ctx.get('attachments').fileHostPath(attachment))
  }
}
class MobileService extends Service {
  typertRemote: unknown
  private controller: MobileController
  private wechat: WechatSync
  constructor(ctx: any) {
    super(ctx, 'deepOperationMobile')
    this.typertRemote = Object.freeze({ service: this, serviceKey: this.name, namespace: this.name })
    const owner = createOwnerPeerFactory(ctx, ownerPeerConstructor(Connection as any), ctx.connection)
    const logger = new SafeLogger(ctx.logger, 'warn')
    const settingsDirectory = join(ctx.get('profileContext').dir, 'deepoperation-mobile')
    this.wechat = new WechatSync(settingsDirectory)
    this.controller = new MobileController(settingsDirectory, ctx.get('deepImageNewApi'), (origin, directory) => {
      const peer = owner()
      const gateway = new TypertGatewaySwitch(ctx.get('typertGateway'), () => peer).local()
      gateway.createPeer = () => {
        const p = owner()
        if (!p) throw new Error('Harness 无法创建远程访问身份。')
        return { ...new TypertGatewaySwitch(ctx.get('typertGateway'), () => p).local(), dispose: async () => { await p.dispose?.() } }
      }
      const config = resolveConfig({ enabled: true, role: 'host', serverUrl: origin, deviceName: hostname(), forceRelay: true, terminal: { enabled: false }, codex: { enabled: false }, cursor: { enabled: false }, acp: { enabled: false } })
      const runtime: HostPluginRuntime = new HostPluginRuntime(config, new IdentityStore({ directory }), logger, gateway, undefined, undefined, undefined, undefined,
        (deviceId, local) => ({ ...local, dispatch: async (endpoint, payload, signal) => {
          if (endpoint !== wechatReadEndpoint) return local.dispatch(endpoint, payload, signal)
          try {
            return { ok: true, value: this.wechat.read(JSON.stringify([origin, runtime.currentIdentity().deviceId]), deviceId, payload) }
          } catch {
            return { ok: false, error: { code: 'WECHAT_BATCH_CHANGED', message: 'WeChat sync batch changed.', details: {} } }
          }
        } }),
      )
      const close = runtime.close.bind(runtime)
      runtime.close = async () => {
        this.wechat.clearBatch()
        try { await close() } finally { await peer?.dispose?.() }
      }
      return runtime
    }, undefined, join(homedir(), '.deepoperation', 'mobile-hosts'))
    ctx.effect(async () => { await this.controller.serialize(() => this.controller.restore()); return () => this.controller.serialize(() => this.controller.close()) })
    const check = () => { void this.controller.serialize(() => this.controller.checkAccount()).catch(() => ctx.logger.warn('手机连接已关闭，请检查账户与远程授权。')) }
    ctx.on('deepimage/newapi-cleared', check)
    ctx.on('deepimage/newapi-authenticated', check)
    ctx.effect(() => { const timer = setInterval(check, 10000); timer.unref(); return () => clearInterval(timer) })
  }
  async request(input: any) {
    const ctx = (this as any).ctx
    if (ctx.invocation?.peer?.principal?.kind !== 'owner') throw new Error('手机访问设置仅对电脑所有者开放。')
    if (input.action.startsWith('wechat-')) return this.wechatRequest(input)
    return this.controller.serialize(async () => {
      if (input.action === 'status') return this.controller.status(false, typeof input.id === 'string' ? input.id : undefined)
      if (input.action === 'reauthorize' && Number.isSafeInteger(input.userId) && input.userId > 0) {
        return this.controller.reauthorize(input.userId, (userId, origin) =>
          ctx.get('deepImageNewApi').authorizeRemoteAccount(userId, origin))
      }
      if (input.action === 'enable' && typeof input.serverUrl === 'string' && Number.isSafeInteger(input.userId) && input.userId > 0) {
        // Resolve through the invocation-scoped Context so New API's existing
        // owner check receives the local caller, not the plugin's root Context.
        return this.controller.enable(input.serverUrl, input.userId,
          () => ctx.get('deepImageNewApi').authorizeRemoteAccount(input.userId, input.serverUrl))
      }
      if (['disable', 'pair', 'decision', 'revoke', 'rename'].includes(input.action)) {
        if (input.userId !== undefined && (!Number.isSafeInteger(input.userId) || input.userId <= 0)) throw new Error('无效的手机访问账号。')
        await this.controller.checkAccount(input.userId)
      }
      if (input.action === 'disable') return this.controller.disable()
      if (input.action === 'pair') {
        const value = typeof input.id === 'string' ? await this.controller.pairing(input.id) : await this.controller.pairing()
        return 'uri' in value ? { ...value, qr: await QRCode.toDataURL(value.uri) } : value
      }
      if (input.action === 'decision' && typeof input.id === 'string' && typeof input.approve === 'boolean') return this.controller.decision(input.id, input.approve)
      if (input.action === 'revoke' && typeof input.id === 'string') {
        const result = await this.controller.revoke(input.id)
        this.wechat.revokeDevice(input.id)
        return result
      }
      if (input.action === 'rename' && typeof input.id === 'string' && typeof input.name === 'string') return this.controller.renameDevice(input.id, input.name)
      throw new Error('无效的手机访问操作。')
    })
  }

  private async wechatRequest(input: any) {
    if (input.action === 'wechat-disable') return this.controller.serialize(() => this.wechat.setEnabled())
    if (input.action === 'wechat-file-chunk') return this.wechat.addFileChunk(input.selection)
    const access = await this.controller.serialize(async () => {
      if (!Number.isSafeInteger(input.userId) || input.userId < 1) throw new Error('请先登录。')
      await this.controller.checkAccount(input.userId)
      const status = await this.controller.status()
      if (!status.enabled || status.authorizationRequired || !status.identity) throw new Error('请先恢复手机访问授权。')
      const scope = JSON.stringify([status.serverUrl, status.identity.deviceId])
      if (input.action === 'wechat-enable') await this.wechat.setEnabled(scope)
      return { scope, clients: status.clients ?? [] }
    })
    if (input.action === 'wechat-status' || input.action === 'wechat-enable') return this.wechat.status(access.scope)
    if (input.action === 'wechat-file-start') {
      const deviceIds = access.clients.flatMap(client => {
        const id = (client as { deviceId?: unknown } | null)?.deviceId
        return typeof id === 'string' ? [id] : []
      })
      return this.wechat.startFiles(access.scope, input.selection, deviceIds)
    }
    throw new Error('无效的微信同步操作。')
  }
}
export function apply(ctx: any) {
  ctx.plugin(MobileService)
  ctx.plugin(MediaService)
  ctx.typert.register({ package: 'dsh-media-generation-mobile', face: 'host', model: {}, schemas: [], invocations: [descriptor, ...mediaDescriptors] })
}
