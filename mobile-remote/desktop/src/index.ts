import { join } from 'node:path'
import { hostname, homedir } from 'node:os'
import { Service } from '@deepseek-ai/cordis'
import * as Connection from '@deepseek-ai/dsh-client-connection'
import QRCode from 'qrcode'
import { mediaCapability, readMedia } from './media.js'
import { MobileController } from './controller.js'
import { HostPluginRuntime } from '../../upstream/ds-harness-remote/packages/plugin/src/service.js'
import { IdentityStore } from '../../upstream/ds-harness-remote/packages/plugin/src/identity-store.js'
import { SafeLogger } from '../../upstream/ds-harness-remote/packages/plugin/src/logging.js'
import { resolveConfig } from '../../upstream/ds-harness-remote/packages/plugin/src/config.js'
import { TypertGatewaySwitch } from '../../upstream/ds-harness-remote/packages/plugin/src/typert-gateway-switch.js'
import { createOwnerPeerFactory, ownerPeerConstructor } from '../../upstream/ds-harness-remote/packages/plugin/src/owner-peer.js'

export const name = 'deepoperation-mobile'
export const inject = ['typert', 'typertGateway', 'connection', 'deepImageNewApi', 'profileContext', 'attachments']
const codec = { mode: 'strict', typeSymbol: 'deepoperation#mobile-request', create: () => ({ parse(value: any) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || typeof value.action !== 'string' || Object.keys(value).some(k => !['action', 'serverUrl', 'userId', 'id', 'approve'].includes(k))) throw new Error('Invalid mobile request.')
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
  constructor(ctx: any) {
    super(ctx, 'deepOperationMobile')
    this.typertRemote = Object.freeze({ service: this, serviceKey: this.name, namespace: this.name })
    const owner = createOwnerPeerFactory(ctx, ownerPeerConstructor(Connection as any), ctx.connection)
    const logger = new SafeLogger(ctx.logger, 'warn')
    this.controller = new MobileController(join(ctx.get('profileContext').dir, 'deepoperation-mobile'), ctx.get('deepImageNewApi'), (origin, directory) => {
      const peer = owner()
      const gateway = new TypertGatewaySwitch(ctx.get('typertGateway'), () => peer).local()
      gateway.createPeer = () => {
        const p = owner()
        if (!p) throw new Error('Harness 无法创建远程访问身份。')
        return { ...new TypertGatewaySwitch(ctx.get('typertGateway'), () => p).local(), dispose: async () => { await p.dispose?.() } }
      }
      const config = resolveConfig({ enabled: true, role: 'host', serverUrl: origin, deviceName: hostname(), forceRelay: true, terminal: { enabled: false }, codex: { enabled: false }, cursor: { enabled: false }, acp: { enabled: false } })
      const runtime = new HostPluginRuntime(config, new IdentityStore({ directory }), logger, gateway)
      const close = runtime.close.bind(runtime)
      runtime.close = async () => { try { await close() } finally { await peer?.dispose?.() } }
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
    return this.controller.serialize(async () => {
      if (input.action === 'status') return this.controller.status()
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
      if (input.action === 'disable') return this.controller.disable()
      if (input.action === 'pair') { const value = await this.controller.pairing(); return { ...value, qr: await QRCode.toDataURL(value.uri) } }
      if (input.action === 'decision' && typeof input.id === 'string' && typeof input.approve === 'boolean') return this.controller.decision(input.id, input.approve)
      if (input.action === 'revoke' && typeof input.id === 'string') return this.controller.revoke(input.id)
      throw new Error('无效的手机访问操作。')
    })
  }
}
export function apply(ctx: any) {
  ctx.plugin(MobileService)
  ctx.plugin(MediaService)
  ctx.typert.register({ package: 'dsh-media-generation-mobile', face: 'host', model: {}, schemas: [], invocations: [descriptor, ...mediaDescriptors] })
}
