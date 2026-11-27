import { syncWorkflowAccount } from './comfyui.js'
import desktopRuntime from './desktop-runtime.cjs'
import { startEnvironmentCheck } from './startup-environment.js'
import { installLoadingBrand } from './loading-brand.js'
import MediaDesk from '../media-desk/src/host.js'
import { assertPublicUrl } from '../media-desk/src/harvest.js'
import * as MobileRemote from './mobile-remote.js'
import Schema from '@deepseek-ai/schemastery'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { credentialRef } from '@deepseek-ai/dsh-credentials'
import { Service } from '@deepseek-ai/cordis'
import { DeepImageUpdater, updateDescriptor } from './updater.js'
import { registerPresetSkills } from './preset-skills.js'
import { DeepOperationSkills, skillDescriptor } from './skill-manager.js'
import { DeepImageSkills, skillsDescriptor } from './official-skills.js'
import { DeepOperationVideoPreview, videoPreviewDescriptor } from './video-preview.js'
import { VIDEO_WAIT_TIMEOUT_MS, videoToolGuidance, makeVideoBody, videoRequestBuilder, generateVideoWithFallback, renderVideoResult } from './video-generation.js'
import { estimateVideoPrice, videoCanvasOptions } from './video-pricing.js'
import { acceptsImageSize, canvasImageOptions } from './image-sizes.js'
import { SessionSecrets } from './secret-box.js'
import { installRequestImageLimits } from './request-image-limits.js'
import { readVideoMaterial } from '../media-desk/src/video-material.js'
import { saveConversationIdea } from '../media-desk/src/idea-create.js'
import { Store } from '../media-desk/src/store.js'
import { analyzeLocalVideo, conversationVideo } from '../media-desk/src/local-video.js'
import { VIDEO_EVIDENCE_RULES } from '../media-desk/src/video-evidence.js'
import { callModel, defaultSelection, modelInfo, withDeskModel } from '../media-desk/src/ai.js'
import { Settings } from '../media-desk/src/settings.js'
import { compatibleVideoReviewModels, isConversationVideoPost, latestConversationUserMessage, reviewConversationVideoStream, reviewWithCompatibleModels } from './conversation-video-review.js'
import { join } from 'node:path'

export const name = 'deepImage'
export const inject = ['tools', 'credentials']

const DEFAULT_TIMEOUT_MS = 300_000
const DEFAULT_MAX_IMAGE_BYTES = 20 * 1024 * 1024
const DEFAULT_MAX_RESPONSE_BYTES = 32 * 1024 * 1024
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]'])
const IMAGE_MEDIA_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif'])
const newApiCodec = { mode: 'strict', typeSymbol: 'deepimage#newapi-request', create: () => ({ parse(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some(key => !['path', 'token', 'body'].includes(key)) || typeof value.path !== 'string' || typeof value.token !== 'string' || (value.body !== null && (typeof value.body !== 'object' || Array.isArray(value.body)))) throw new Error('模型服务请求格式无效。')
  return value
} }) }
const newApiDescriptor = { id: 'deepimage/newapi-request', service: 'deepImageNewApi', namespace: 'deepImageNewApi', method: 'request', invocation: { kind: 'direct' }, parameters: [{ name: 'request', wire: 'request', source: 'json', codec: newApiCodec }], result: { mode: 'strict', typeSymbol: 'deepimage#newapi-response', create: () => ({ parse: value => value }) } }

class NewApiService extends Service {
  constructor(ctx, config) {
    super(ctx, 'deepImageNewApi')
    this.typertRemote = Object.freeze({ service: this, serviceKey: this.name, namespace: this.name })
    this.sessionLocks = new Map()
    this.pendingLogins = new Map()
    this.reloginAttempts = new Map()
    this.authCooldowns = new Map()
    this.accessSession = null
    this.sessionSecrets = new SessionSecrets(ctx.credentials)
    this.readAccount = config?.readAccount
  }
  async withSessionLock(id, action) {
    const previous = this.sessionLocks.get(id) || Promise.resolve()
    const current = previous.catch(() => {}).then(action)
    this.sessionLocks.set(id, current)
    try { return await current } finally {
      if (this.sessionLocks.get(id) === current) this.sessionLocks.delete(id)
    }
  }
  async authorizeRemoteAccount(userId, relayOrigin) {
    if (this.ctx.invocation?.peer?.principal?.kind !== 'owner') throw new Error('手机访问仅对电脑所有者开放。')
    if (!Number.isSafeInteger(userId) || userId <= 0) throw new Error('请先登录模型服务账户。')
    if (this.readAccount?.()?.id !== userId) throw new Error('当前账户已更换。')
    const target = new URL(relayOrigin)
    if (target.origin !== relayOrigin || target.username || target.password || (target.protocol !== 'https:' && !(target.protocol === 'http:' && LOCAL_HOSTS.has(target.hostname)))) throw new Error('远程服务需要 HTTPS 地址。')
    const input = { path: '/api/user/auth/refresh', token: '', body: { userId } }
    const exchange = async session => {
      if (this.readAccount?.()?.id !== userId) throw new Error('当前账户已更换。')
      if (session?.data?.user?.id !== userId || typeof session.data.access_token !== 'string') throw new Error('账户登录会话无效。')
      return fetch(new URL('/api/v1/auth/newapi/exchange', target), {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(15000),
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.data.access_token}` }, body: '{}',
      })
    }
    const session = await this.request(input, { reuseAccess: true })
    let response = await exchange(session)
    if (response.status === 401 && session.reusedAccess) {
      await response.body?.cancel()
      if (this.accessSession?.token === session.data.access_token) this.accessSession = null
      response = await exchange(await this.request(input))
    }
    if (!response.ok) { await response.body?.cancel(); throw new Error(`远程账号验证失败（HTTP ${response.status}）。`) }
    const result = await response.json()
    if (typeof result?.token !== 'string' || result.token.length < 16 || typeof result.account !== 'string') throw new Error('远程服务返回无效授权。')
    if (this.readAccount?.()?.id !== userId) throw new Error('当前账户已更换。')
    return { token: result.token, account: result.account }
  }
  async hasRemoteAccountSession(userId) {
    if (this.readAccount?.()?.id !== userId) return false
    const stored = await this.sessionSecrets.resolve(credentialRef(`DEEPIMAGE_NEWAPI_SESSION_${userId}`))
    return Boolean(stored?.value || await this.rememberedLogin(userId))
  }
  passwordRef(id) {
    return credentialRef(`DEEPIMAGE_NEWAPI_LOGIN_${id}`)
  }
  async rememberedLogin(id) {
    const record = await this.sessionSecrets.resolve(this.passwordRef(id))
    if (!record?.value) return null
    const login = JSON.parse(record.value)
    if (typeof login.username !== 'string' || typeof login.password !== 'string' || !login.username || !login.password) throw new Error('本机保存的登录凭据无效，请重新登录。')
    return { username: login.username, password: login.password }
  }
  async login(input) {
    const verify = input.path.endsWith('/verify')
    const now = Date.now()
    for (const [flow, pending] of this.pendingLogins) if (pending.expires <= now) this.pendingLogins.delete(flow)
    let preference
    let expectedId
    let body
    if (verify) {
      const { flow_token, method, code, expectedAccountId } = input.body
      const pending = this.pendingLogins.get(flow_token)
      this.pendingLogins.delete(flow_token)
      if (expectedAccountId !== undefined && pending?.expectedId !== expectedAccountId) throw new Error('验证已过期，请重新登录。')
      preference = pending?.preference
      expectedId = pending?.expectedId
      body = { flow_token, method, code }
    } else {
      const { username, password, rememberPassword, expectedAccountId } = input.body
      if (typeof username !== 'string' || !username.trim() || username.length > 320 || typeof password !== 'string' || !password || password.length > 4096 || (rememberPassword !== undefined && typeof rememberPassword !== 'boolean')) throw new Error('请输入有效的用户名和密码。')
      if (expectedAccountId !== undefined && (!Number.isSafeInteger(expectedAccountId) || this.readAccount?.()?.id !== expectedAccountId)) throw new Error('当前账户已更换。')
      expectedId = expectedAccountId
      body = { username: username.trim(), password }
      if (rememberPassword !== undefined) preference = rememberPassword ? body : null
    }
    if (expectedId !== undefined && this.readAccount?.()?.id !== expectedId) throw new Error('当前账户已更换。')
    const result = await this.fetchNewApi({ ...input, body }, { expectedId, preference })
    if (!verify && result?.data?.require_verification && (preference !== undefined || expectedId !== undefined)) {
      const flow = result.data.flow_token
      if (typeof flow === 'string' && flow.length > 0 && flow.length <= 4096) {
        if (this.pendingLogins.size >= 16) this.pendingLogins.delete(this.pendingLogins.keys().next().value)
        const pending = { preference, expectedId, expires: Date.now() + 5 * 60_000 }
        this.pendingLogins.set(flow, pending)
        setTimeout(() => { if (this.pendingLogins.get(flow) === pending) this.pendingLogins.delete(flow) }, 5 * 60_000).unref()
      }
    }
    return result
  }
  async refreshSession(input, id, refreshCookie) {
    let expired
    if (refreshCookie) {
      try {
        const result = await this.fetchNewApi(input, { refreshCookie, expectedId: id })
        if (result?.data?.access_token || result?.success !== false) return result
        if (!/refresh[ _-]?token.*(?:invalid|expired|revoked)|(?:刷新令牌|会话).*(?:过期|失效|无效)/i.test(result.message || '')) return result
        expired = new Error('登录会话已失效，请重新登录。')
      } catch (error) {
        if (error.message !== '登录会话已失效，请重新登录。') throw error
        expired = error
      }
    }
    if (this.readAccount?.()?.id !== id) throw expired || new Error('未找到可恢复的登录会话，请重新登录。')
    const saved = await this.rememberedLogin(id)
    if (!saved) throw expired || new Error('未找到可恢复的登录会话，请重新登录。')
    const blocked = this.reloginAttempts.get(id)
    if (blocked && blocked.until > Date.now()) throw new Error(blocked.message)
    const actionRequired = '登录会话需要重新登录，请在模型配置中确认密码和两步验证。'
    try {
      const result = await this.fetchNewApi({ path: '/api/user/login', token: '', body: saved }, { expectedId: id, locked: true })
      if (result?.success === false || result?.data?.require_verification || !result?.data?.access_token) {
        this.reloginAttempts.set(id, { until: Infinity, message: actionRequired })
        throw new Error(actionRequired)
      }
      this.reloginAttempts.delete(id)
      return result
    } catch (error) {
      if (error.message === '登录会话与当前账户不一致。' || /HTTP (401|403)\b/.test(error.message)) {
        this.reloginAttempts.set(id, { until: Infinity, message: actionRequired })
        throw new Error(actionRequired)
      }
      if (!error.retryAt && !this.reloginAttempts.has(id)) this.reloginAttempts.set(id, { until: Date.now() + 60_000, message: '自动登录暂不可用，将稍后重试。' })
      throw error
    }
  }
  async refreshModelToken(id, token, force) {
    const ref = credentialRef(`DEEPIMAGE_NEWAPI_${id}`)
    const previous = (await this.ctx.credentials.resolve(ref))?.value
    if (!force && !previous) return
    const search = await this.fetchNewApi({ path: '/api/token/search?keyword=deepImage&page_size=100', token, body: null })
    const items = search?.data?.items
    if (search?.success === false || !Array.isArray(items) || (Number.isFinite(search.data.total) && search.data.total > items.length)) throw new Error('无法读取模型令牌列表。')
    const matches = items.filter(item => item?.name === 'deepImage')
    if (matches.length !== 1 || !Number.isSafeInteger(matches[0].id) || matches[0].id <= 0 || matches[0].status !== 1) throw new Error('请在中转站中确认有且仅有一个已启用的 deepImage 模型令牌。')
    const result = await this.fetchNewApi({ path: `/api/token/${matches[0].id}/key`, token, body: {} })
    const raw = result?.data?.key
    if (result?.success === false || typeof raw !== 'string' || !raw || /[\s*]/.test(raw)) throw new Error('无法读取 deepImage 模型令牌。')
    const key = raw.startsWith('sk-') ? raw : `sk-${raw}`
    if (force || key !== previous) {
      const models = await this.fetchNewApi({ path: '/v1/models', token: key, body: null })
      if (models?.success === false || !Array.isArray(models?.data)) throw new Error('模型令牌验证失败，请检查中转站配置。')
    }
    if (key !== previous) {
      if (this.readAccount?.()?.id !== id) throw new Error('当前账户已更换。')
      await this.ctx.credentials.set(ref, key)
    }
  }
  async request(input, { reuseAccess = false } = {}) {
    if (this.ctx.invocation?.peer?.principal?.kind !== 'owner') throw new Error('只有宿主所有者可以连接模型服务。')
    if (input.path === '/deepoperation/workflow-catalog') {
      const id = input.body?.userId
      if (!input.token || !Number.isSafeInteger(id) || id < 1) throw new Error('请登录后同步工作流。')
      return this.withSessionLock(id, async () => {
        const { bearer, ...catalog } = await syncWorkflowAccount(this, input.token, id, input.body.preferCurrent ? (await this.ctx.credentials.resolve(credentialRef('DEEPIMAGE_NEWAPI_' + id)))?.value : undefined)
        const ref = credentialRef('DEEPOPERATION_WORKFLOW_' + id)
        if (bearer) await this.ctx.credentials.set(ref, bearer)
        else await this.ctx.credentials.unset(ref)
        return { success: true, data: catalog }
      })
    }
    const refresh = input.path === '/api/user/auth/refresh'
    const logout = input.path === '/api/user/auth/logout'
    const forget = input.path === '/api/user/auth/forget'
    const forgetPassword = input.path === '/api/user/auth/forget-password'
    const allowed = new Set(['/api/user/login', '/api/user/login/verify', '/api/user/auth/refresh', '/api/user/auth/logout', '/api/user/auth/forget', '/api/user/auth/forget-password', '/api/user/self', '/api/status', '/api/pricing', '/api/token/search?keyword=deepImage&page_size=100', '/api/token/', '/v1/models'])
    if (!allowed.has(input.path) && !/^\/api\/token\/[1-9]\d*\/key$/.test(input.path)) throw new Error('模型服务不支持此请求。')
    const post = input.path === '/api/user/login' || input.path === '/api/user/login/verify' || refresh || logout || forget || forgetPassword || input.path === '/api/token/' || /^\/api\/token\/[1-9]\d*\/key$/.test(input.path)
    if ((post && !input.body) || (!post && input.body !== null)) throw new Error('模型服务请求方式无效。')
    if (refresh || logout || forget || forgetPassword) {
      const id = input.body?.userId
      const force = input.body?.refreshModelToken === true
      if (!Number.isSafeInteger(id) || id <= 0 || Object.keys(input.body).some(key => key !== 'userId' && !(refresh && key === 'refreshModelToken' && force)) || input.token) throw new Error('账户会话请求无效。')
      if ((force || forgetPassword) && this.readAccount?.()?.id !== id) throw new Error('当前账户已更换。')
      return this.withSessionLock(id, async () => {
        if (forgetPassword) {
          await this.sessionSecrets.unset(this.passwordRef(id))
          for (const [flow, pending] of this.pendingLogins) if (pending.expectedId === id) this.pendingLogins.delete(flow)
          this.reloginAttempts.delete(id)
          return { success: true }
        }
        const stored = forget ? null : await this.sessionSecrets.resolve(credentialRef(`DEEPIMAGE_NEWAPI_SESSION_${id}`))
        if (logout || forget) {
          if (logout && stored?.value) await this.fetchNewApi(input, { refreshCookie: stored.value, expectedId: id })
          await this.sessionSecrets.unset(credentialRef(`DEEPIMAGE_NEWAPI_SESSION_${id}`))
          await this.sessionSecrets.unset(this.passwordRef(id))
          for (const [flow, pending] of this.pendingLogins) if (pending.expectedId === id) this.pendingLogins.delete(flow)
          this.reloginAttempts.delete(id)
          if (this.accessSession?.id === id) this.accessSession = null
          await this.ctx.credentials.unset(credentialRef(`DEEPIMAGE_NEWAPI_${id}`))
          await this.ctx.credentials.unset(credentialRef(`DEEPOPERATION_WORKFLOW_${id}`))
          this.ctx.emit?.('deepimage/newapi-cleared', id)
          return { success: true }
        }
        const access = this.accessSession
        if (reuseAccess && refresh && !force && access?.id === id && this.readAccount?.()?.id === id && access.expiresAt > Date.now() + 30_000) {
          return { success: true, reusedAccess: true, data: { user: { id }, access_token: access.token } }
        }
        const result = await this.refreshSession(input, id, stored?.value)
        if (result?.success !== false && result?.data?.access_token && this.readAccount?.()?.id === id) {
          result.data.remember_password = Boolean((await this.ctx.credentials.resolve(this.passwordRef(id)))?.value)
          try { await this.refreshModelToken(id, result.data.access_token, force) }
          catch (error) { if (force) result.data.model_token_error = error.message || '模型令牌刷新失败。' }
        }
        return result
      })
    }
    if (input.path === '/api/user/login' || input.path === '/api/user/login/verify') return this.login(input)
    return this.fetchNewApi(input)
  }
  authRateLimitError(retryAt) {
    const seconds = Math.max(1, Math.ceil((retryAt - Date.now()) / 1000))
    return Object.assign(new Error(`模型服务请求过于频繁（HTTP 429），请在 ${seconds} 秒后重试。`), { retryAt })
  }
  async fetchNewApi(input, { refreshCookie, expectedId, locked, preference } = {}) {
    const refresh = input.path === '/api/user/auth/refresh'
    const logout = input.path === '/api/user/auth/logout'
    const login = input.path === '/api/user/login' || input.path === '/api/user/login/verify'
    if (refresh || login) {
      const retryAt = this.authCooldowns.get(input.path)
      if (retryAt > Date.now()) throw this.authRateLimitError(retryAt)
      this.authCooldowns.delete(input.path)
      await this.sessionSecrets.prepare()
    }
    const post = input.body !== null
    const response = await fetch('https://token.aikna.cn' + input.path, {
      method: post ? 'POST' : 'GET', redirect: 'error', signal: AbortSignal.timeout(30000),
      headers: { Accept: 'application/json', ...(input.token ? { Authorization: `Bearer ${input.token}` } : {}), ...(post ? { 'Content-Type': 'application/json' } : {}), ...(refreshCookie ? { Cookie: `new_api_refresh=${refreshCookie}`, Origin: 'https://token.aikna.cn' } : {}) },
      ...(post ? { body: JSON.stringify(refresh || logout ? {} : input.body) } : {}),
    })
    if (logout && (response.status === 401 || response.status === 403)) return { success: true }
    const sessionAuthenticated = input.token && input.path !== '/v1/models'
    if (response.status === 429 && (refresh || login)) {
      const header = response.headers.get('retry-after')?.trim()
      const now = Date.now()
      const parsed = /^\d+$/.test(header || '') ? now + Number(header) * 1000 : Date.parse(header || '')
      const retryAt = Math.max(this.authCooldowns.get(input.path) || 0, Number.isFinite(parsed) ? Math.max(now + 1000, parsed) : now + 60_000)
      this.authCooldowns.set(input.path, retryAt)
      await response.body?.cancel()
      throw this.authRateLimitError(retryAt)
    }
    if (response.status === 401 && sessionAuthenticated && this.accessSession?.token === input.token) this.accessSession = null
    if (!response.ok) throw new Error((refresh || sessionAuthenticated) && response.status === 401 ? '登录会话已失效，请重新登录。' : `模型服务请求失败（HTTP ${response.status}）。`)
    const length = Number(response.headers.get('content-length'))
    if (Number.isFinite(length) && length > 4 * 1024 * 1024) { await response.body?.cancel(); throw new Error('模型服务返回的数据超过大小限制。') }
    if (!response.body) throw new Error('模型服务返回了空响应。')
    const chunks = []
    let total = 0
    for await (const chunk of response.body) {
      total += chunk.byteLength
      if (total > 4 * 1024 * 1024) throw new Error('模型服务返回的数据超过大小限制。')
      chunks.push(chunk)
    }
    const result = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if (logout && result?.success === false) throw new Error(result.message || '退出登录失败，请重试。')
    if ((login || refresh) && result?.success !== false && result?.data?.access_token) {
      const id = result.data.user?.id
      if (!Number.isSafeInteger(id) || id <= 0 || (expectedId !== undefined && id !== expectedId)) throw new Error('登录会话与当前账户不一致。')
      const cookies = typeof response.headers.getSetCookie === 'function' ? response.headers.getSetCookie() : [response.headers.get('set-cookie') || '']
      const cookie = cookies.map(value => value.match(/(?:^|,\s*)new_api_refresh=([^;\s,]+)/)?.[1]).find(Boolean)
      if (!cookie || cookie.length > 2048 || !/^[A-Za-z0-9._~%+-]+$/.test(cookie)) throw new Error('未收到有效的登录会话，请检查中转站配置。')
      const save = async () => {
        if (login && expectedId !== undefined && this.readAccount?.()?.id !== id) throw new Error('当前账户已更换。')
        await this.sessionSecrets.set(credentialRef(`DEEPIMAGE_NEWAPI_SESSION_${id}`), cookie)
        if (login) {
          if (preference) await this.sessionSecrets.set(this.passwordRef(id), JSON.stringify(preference))
          else if (preference === null) await this.sessionSecrets.unset(this.passwordRef(id))
          if (preference !== undefined) result.data.remember_password = Boolean(preference)
          this.reloginAttempts.delete(id)
        }
        this.accessSession = { id, token: result.data.access_token, expiresAt: Number(result.data.access_expires_at) * 1000 }
      }
      if (refresh || locked) await save()
      else await this.withSessionLock(id, save)
      if (login) this.ctx.emit?.('deepimage/newapi-authenticated', id)
    }
    return result
  }
}

function commonProviderFields() {
  return {
    id: Schema.string().required(),
    aliases: Schema.array(String),
    endpoint: Schema.string().required(),
    model: Schema.string().required(),
    apiKeyEnv: Schema.string().default('MEDIA_API_KEY'),
    authHeader: Schema.string().default('Authorization'),
    authPrefix: Schema.string().default('Bearer '),
    allowInsecureHttp: Schema.boolean().default(false),
    timeoutMs: Schema.natural(),
    requestBody: Schema.any(),
  }
}

const ImageProviderSchema = Schema.object({
  ...commonProviderFields(),
  imageUrlPath: Schema.string().default('data.0.url'),
  imageBase64Path: Schema.string().default('data.0.b64_json'),
  imageMimeType: Schema.string().default('image/png'),
})

const AudioProviderSchema = Schema.object({
  ...commonProviderFields(),
  voice: Schema.string().default('alloy'),
  format: Schema.union(['mp3', 'wav', 'opus', 'aac', 'flac', 'pcm']).default('mp3'),
})

const VideoProviderSchema = Schema.object({
  ...commonProviderFields(),
  protocol: Schema.string().default('json'),
  statusEndpointTemplate: Schema.string().required(),
  taskIdPath: Schema.string().default('id'),
  statusPath: Schema.string().default('status'),
  videoUrlPath: Schema.string().default('content.video_url'),
  errorPath: Schema.string().default('error.message'),
  successStatuses: Schema.array(String).default(['succeeded', 'completed']),
  failureStatuses: Schema.array(String).default(['failed', 'error', 'cancelled', 'expired']),
  billing: Schema.any(),
})

export const Config = Schema.object({
  imageProviders: Schema.array(ImageProviderSchema).default([]).volatile(),
  defaultImageProvider: Schema.string().default('').volatile(),
  newApiAccount: Schema.any().default(null).volatile(),
  videoProviders: Schema.array(VideoProviderSchema).default([]).volatile(),
  audioProviders: Schema.array(AudioProviderSchema).default([]).volatile(),
  defaultAudioProvider: Schema.string().default('').volatile(),
  timeoutMs: Schema.natural().default(DEFAULT_TIMEOUT_MS).volatile(),
  videoWaitTimeoutMs: Schema.natural().default(VIDEO_WAIT_TIMEOUT_MS).volatile(),
  maxImageBytes: Schema.natural().default(DEFAULT_MAX_IMAGE_BYTES),
  maxResponseBytes: Schema.natural().default(DEFAULT_MAX_RESPONSE_BYTES),
})

const toolOutputSchema = {
  type: 'object',
  additionalProperties: true,
  properties: {
    provider: { type: 'string', required: true },
    message: { type: 'string', required: true },
    taskId: { type: 'string' },
    status: { type: 'string' },
    terminal: { type: 'string', enum: ['success', 'failure'] },
    nextAction: { type: 'string', enum: ['check_video_task'] },
    needsAttention: { type: 'boolean' },
    reviewRequired: { type: 'boolean' },
    attempts: { type: 'array', items: { type: 'object', additionalProperties: true } },
    imageUrl: { type: 'string' },
    images: { type: 'array', items: { type: 'object', additionalProperties: true } },
    videoUrl: { type: 'string' },
    attachment: { type: 'object', additionalProperties: true },
    videoAttachment: { type: 'object', additionalProperties: true },
  },
}

export function apply(ctx, config) {
  installLoadingBrand(ctx)
  if (desktopRuntime.packaged) ctx.inject(['profileContext'], child => {
    child.effect(() => startEnvironmentCheck(child.get('profileContext').dir, child.logger('deepoperation:environment')))
  })
  ctx.inject(['attachments', 'llm'], child => {
    child.effect(() => installRequestImageLimits(child.attachments, child.llm))
  })
  ctx.inject(MobileRemote.inject, child => { child.plugin(MobileRemote) })
  ctx.inject(['skills'], child => registerPresetSkills(child.skills))
  ctx.inject(['typert', 'skills'], child => {
    child.plugin(DeepOperationSkills)
    child.typert.register({ package: 'deepoperation-skills', face: 'host', model: {}, schemas: [], invocations: [skillDescriptor] })
  })
  ctx.inject(['typert'], child => {
    child.plugin(DeepImageSkills)
    child.typert.register({ package: 'dsh-media-generation-skills', face: 'host', model: {}, schemas: [], invocations: [skillsDescriptor] })
  })
  ctx.inject(['typert', 'attachments'], child => {
    child.plugin(DeepOperationVideoPreview)
    child.typert.register({ package: 'deepoperation-video-preview', face: 'host', model: {}, schemas: [], invocations: [videoPreviewDescriptor] })
  })
  ctx.inject(['typert', 'pluginManager'], child => {
    child.plugin(DeepImageUpdater)
    child.typert.register({ package: 'dsh-media-generation-updater', face: 'host', model: {}, schemas: [], invocations: [updateDescriptor] })
  })
  ctx.inject(['typert'], child => {
    child.plugin(NewApiService, { readAccount: () => config.newApiAccount.get() })
    child.typert.register({ package: 'dsh-media-generation-newapi', face: 'host', model: {}, schemas: [], invocations: [newApiDescriptor] })
  })
  ctx.inject(['settings'], (child) => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber))
  })
  const availableProviders = (providers, kind) => {
    const account = config.newApiAccount.get()
    const activeId = String(account?.id || '')
    return indexProviders(providers.filter(provider => {
      const idOwner = /^newapi:(\d+):/.exec(provider.id)?.[1]
      const credentialOwner = /^DEEPIMAGE_NEWAPI_(\d+)$/.exec(provider.apiKeyEnv)?.[1]
      return (!idOwner || idOwner === activeId) && (!credentialOwner || credentialOwner === activeId)
    }), kind)
  }
  const imageProviders = () => availableProviders(config.imageProviders.get(), 'image')
  const videoProviders = () => availableProviders(config.videoProviders.get(), 'video')
  const audioProviders = () => availableProviders(config.audioProviders?.get?.() || [], 'audio')
  const currentTimeoutMs = (provider) => {
    if (Number.isInteger(provider.timeoutMs) && provider.timeoutMs > 0) return Math.min(provider.timeoutMs, 2_147_483_647)
    const raw = typeof config.timeoutMs?.get === 'function' ? config.timeoutMs.get() : config.timeoutMs
    return Number.isFinite(raw) && raw > 0 ? Math.min(raw === 60_000 ? DEFAULT_TIMEOUT_MS : raw, 2_147_483_647) : DEFAULT_TIMEOUT_MS
  }
  const maxImageBytes = config.maxImageBytes || DEFAULT_MAX_IMAGE_BYTES
  const maxResponseBytes = config.maxResponseBytes || DEFAULT_MAX_RESPONSE_BYTES
  // Workbench uses the same provider configuration and credential store as the image tool.
  const defaultImage = (workspaceId = '') => {
    const available = imageProviders()
    if (workspaceId) return available.get(workspaceId) || null
    const selected = config.defaultImageProvider.get()
    const id = (available.has(selected) && selected) || (available.size === 1 ? available.keys().next().value : '')
    return id ? available.get(id) : null
  }
  const activeCatalog = () => config.newApiAccount.get()
  const modelEntry = p => {
    const account = activeCatalog()
    const managed = account && p.apiKeyEnv === 'DEEPIMAGE_NEWAPI_' + account.id
    const relayModel = managed || p.endpoint?.startsWith('https://token.aikna.cn/v1/')
    const details = relayModel && account?.modelDetails?.[p.model]
    return { id: p.id, label: p.model || p.id, aliases: p.aliases,
      route: managed ? '账户线路' : p.id,
      ...(details ? { icon: details.icon, iconUrl: details.iconUrl, description: details.description, inputs: details.inputs || [] } : {}) }
  }
  const deskImage = {
    async list() { return [...imageProviders().values()].map(modelEntry) },
    async listCanvas() {
      const providers = [...imageProviders().values()]
      const available = new Set()
      await Promise.all([...new Set(providers.map(p => p.apiKeyEnv))].map(async name => {
        if ((await ctx.credentials.resolve(credentialRef(name)))?.value) available.add(name)
      }))
      return providers.filter(p => available.has(p.apiKeyEnv)).flatMap(p => {
        const { levels, rules } = canvasImageOptions(p)
        const imageSizes = Object.keys(levels)
        return imageSizes.length ? [{ ...modelEntry(p), imageSizes, imageRatios: Object.keys(levels[imageSizes[0]]), rules }] : []
      })
    },
    async info(workspaceId = '') {
      const provider = defaultImage(workspaceId)
      if (!provider) return { managed: true, ready: false, model: '', provider: workspaceId }
      const credential = await ctx.credentials.resolve(credentialRef(provider.apiKeyEnv))
      return { managed: true, ready: Boolean(credential?.value), model: provider.model, provider: provider.id, ...canvasImageOptions(provider) }
    },
    async generate(image, prompt, { signal, size, quality, background } = {}) {
      const provider = defaultImage(image?.provider || '')
      if (!provider) throw new Error('请先在 deepOperation 中选择默认绘图服务商。')
      if (size && !acceptsImageSize(provider, size)) throw new Error('当前图片服务商未配置尺寸参数，无法使用画布指定的比例。请在工具设置中配置尺寸参数。')
      const body = makeImageBody(provider, { prompt, count: 1, size, quality, background })
      const response = await requestJson(ctx, provider, provider.endpoint, body, signal, currentTimeoutMs(provider), maxResponseBytes)
      if (response?.error || response?.success === false) {
        const detail = typeof response.error === 'string' ? response.error : response.error?.message || response.message
        throw new Error(`生图服务返回错误：${typeof detail === 'string' ? detail.slice(0, 300) : '请检查服务商配置。'}`)
      }
      const result = imageResults(response, provider)[0]
      if (!result) throw new Error('生图服务没有返回图片。')
      let buffer
      if (result.encoded) {
        buffer = Buffer.from(decodeImage(result.encoded, provider.imageMimeType).bytes)
      } else {
        const url = new URL(result.imageUrl, provider.endpoint)
        if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('生图服务返回了无效的图片地址。')
        const sameOrigin = url.origin === new URL(provider.endpoint).origin
        if (!sameOrigin) await assertPublicUrl(url.href)
        const headers = {}
        if (sameOrigin) {
          const credential = await ctx.credentials.resolve(credentialRef(provider.apiKeyEnv))
          if (!credential?.value) throw new Error('绘图服务商的密钥不可用。')
          headers[provider.authHeader] = `${provider.authPrefix}${credential.value}`
        }
        const timeout = AbortSignal.timeout(currentTimeoutMs(provider))
        const download = await fetch(url, { headers, redirect: 'error', signal: signal ? AbortSignal.any([signal, timeout]) : timeout })
        if (!download.ok || !download.body) throw new Error(`图片下载失败（HTTP ${download.status}）。`)
        const chunks = []; let size = 0
        for await (const chunk of download.body) {
          size += chunk.length
          if (size > maxImageBytes) { await download.body.cancel().catch(() => {}); throw new Error('图片超过大小限制。') }
          chunks.push(chunk)
        }
        buffer = Buffer.concat(chunks)
      }
      if (buffer.length > maxImageBytes) throw new Error('图片超过大小限制。')
      const ext = buffer.length > 8 && buffer.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) ? '.png'
        : buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 ? '.jpg'
        : buffer.length > 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP' ? '.webp'
        : buffer.length > 6 && buffer.toString('ascii', 0, 3) === 'GIF' ? '.gif' : ''
      if (!ext) throw new Error('生图服务返回的内容不是受支持的图片。')
      return { buffer, ext }
    },
  }
  const settings = new Settings(new Store().root)
  const prepareVideo = args => videoRequestBuilder(args, interpolate, async request => {
    const configured = await settings.readRaw()
    const route = configured.modelDefaults.text || configured.assistant
    if (!ctx.get('llm')?.prepareCall || !modelInfo(ctx, route)) return null
    return withDeskModel(route, () => callModel(ctx, request), { trackStatus: false })
  })
  async function videoCatalog(canvas = false) {
    const providers = [...videoProviders().values()]
    const credentials = new Map(await Promise.all([...new Set(providers.map(p => p.apiKeyEnv))].map(async name =>
      [name, Boolean((await ctx.credentials.resolve(credentialRef(name)))?.value)])))
    return providers.map(p => ({
      ...modelEntry(p), ...(canvas && videoCanvasOptions(p)),
      ...(!credentials.get(p.apiKeyEnv) && { credentialMissing: true, unavailableReason: `渠道 ${p.id} 尚未配置 ${p.apiKeyEnv}。请选择已配置的模型渠道。` }),
    }))
  }
  const deskVideo = {
    list: () => videoCatalog(),
    listCanvas: () => videoCatalog(true),
    async estimate(id, input) {
      const provider = videoProviders().get(id)
      if (!provider) return estimateVideoPrice(provider, input)
      const resolution = input.resolution === 'default' ? undefined : input.resolution
      const generateAudio = videoCanvasOptions(provider)?.audio === 'optional' ? input.generateAudio : undefined
      try {
        const body = makeVideoBody(provider, { ...input, prompt: '', resolution, generateAudio }, interpolate)
        return estimateVideoPrice(provider, input, body)
      } catch {
        return { price: '暂无费用估算', tips: '所选模型不支持当前视频参数，请检查节点设置。' }
      }
    },
    async generate(args, onSubmitted, onProgress, onSubmitting, beforeRequest) {
      const controller = new AbortController()
      const prepare = prepareVideo(args)
      return generateVideoWithFallback({ providers: videoProviders(), args, signal: controller.signal, timeoutMs: videoWaitTimeoutMs(),
        submit: async (provider, remaining) => {
          const { body, submittedPrompt } = await prepare(provider, AbortSignal.timeout(Math.min(90_000, remaining)))
          await onSubmitting?.(provider.id, submittedPrompt)
          const response = await requestJson(ctx, provider, provider.endpoint, body, controller.signal, Math.min(currentTimeoutMs(provider), remaining), maxResponseBytes, 'POST', beforeRequest)
          const taskId = getPath(response, provider.taskIdPath)
          if (typeof taskId !== 'string' || !taskId) throw new Error('视频任务提交状态未确认，请检查服务商任务记录，不要重复提交。')
          await onSubmitted(provider.id, taskId)
          return { taskId, initialStatus: getPath(response, provider.statusPath) || 'submitted' }
        },
        monitor: (provider, submitted, remaining) => waitForVideoTask({ ctx, provider, ...submitted, signal: controller.signal, timeoutMs: remaining, requestTimeoutMs: currentTimeoutMs(provider), maxResponseBytes, onProgress }),
      })
    },
    async resume(providerId, taskId, onProgress) {
      const provider = requireProvider(videoProviders(), providerId, 'video')
      return waitForVideoTask({ ctx, provider, taskId, timeoutMs: videoWaitTimeoutMs(), requestTimeoutMs: currentTimeoutMs(provider), maxResponseBytes, onProgress })
    },
    filePath(attachment) { return ctx.get('attachments')?.fileHostPath?.(attachment) },
  }
  async function openSpeech(args, abortSignal) {
    if (typeof args.text !== 'string' || !args.text.trim() || args.text.length > 20000) throw new Error('请输入 1 至 20000 个字符的语音内容。')
    const available = audioProviders(), configured = config.defaultAudioProvider?.get?.() || ''
    const selected = args.provider || (available.has(configured) ? configured : '') || (available.size === 1 ? available.keys().next().value : '')
    if (!selected) throw new Error('请先在 deepOperation 中选择默认音频服务商。')
    const provider = requireProvider(available, selected, 'audio')
    const credential = await ctx.credentials.resolve(credentialRef(provider.apiKeyEnv))
    if (!credential?.value) throw new Error('音频服务商密钥不可用。')
    const format = provider.format || 'mp3', voice = args.voice || provider.voice || 'alloy'
    if (!['mp3', 'wav', 'opus', 'aac', 'flac', 'pcm'].includes(format)) throw new Error('不支持的音频格式。')
    const values = { model: provider.model, input: args.text, voice, format }
    const body = provider.requestBody === undefined ? { model: provider.model, input: args.text, voice, response_format: format } : interpolate(provider.requestBody, values)
    const timeout = AbortSignal.timeout(currentTimeoutMs(provider)), signal = abortSignal ? AbortSignal.any([abortSignal, timeout]) : timeout
    const response = await fetch(provider.endpoint, { method: 'POST', redirect: 'error', signal, headers: { 'Content-Type': 'application/json', Accept: 'audio/*, application/octet-stream', [provider.authHeader]: `${provider.authPrefix}${credential.value}` }, body: JSON.stringify(body) })
    if (!response.ok) { const detail = await providerErrorDetail(response, credential.value); throw new Error(`音频服务返回 HTTP ${response.status}。${detail}`) }
    if (!response.body || !/^(audio\/|application\/octet-stream)/i.test(response.headers.get('content-type') || '')) throw new Error('音频服务未返回音频文件。')
    const limit = 50 * 1024 * 1024
    async function* bounded() {
      let size = 0
      for await (const chunk of response.body) {
        size += chunk.byteLength
        if (size > limit) throw new Error('生成的音频超过 50 MB。')
        yield chunk
      }
      if (!size) throw new Error('音频服务返回了空文件。')
    }
    return { provider: provider.id, format, data: bounded(), signal }
  }
  const deskAudio = {
    async list() { return [...audioProviders().values()].map(modelEntry) },
    generate: openSpeech,
  }
  ctx.inject(MediaDesk.inject, child => { child.plugin(MediaDesk, { activeCatalog, relayRequest: ({ accountId, path, body, signal }) => requestJson(ctx, {
    id: '中转站 · ' + (body instanceof FormData ? body.get('model') : body.model),
    apiKeyEnv: 'DEEPIMAGE_NEWAPI_' + accountId, authHeader: 'Authorization', authPrefix: 'Bearer ',
  }, 'https://token.aikna.cn' + path, body, signal, 120_000, maxResponseBytes, 'POST', () => {
    const current = activeCatalog()
    if (current?.id !== accountId) throw new Error('中转站账户已更换。')
    const model = body instanceof FormData ? body.get('model') : body.model
    if (!Object.hasOwn(current.modelDetails || {}, model)) throw new Error('模型授权或目录已更新，请重新选择。')
  }), workflowKey: async id => id && id === activeCatalog()?.id ? (await ctx.credentials.resolve(credentialRef('DEEPOPERATION_WORKFLOW_' + id)))?.value : null, imageAdapter: deskImage, videoAdapter: deskVideo, audioAdapter: deskAudio }) })
  const videoWaitTimeoutMs = () => {
    const raw = config.videoWaitTimeoutMs?.get?.() ?? config.videoWaitTimeoutMs
    return Number.isInteger(raw) && raw > 0 ? Math.min(raw, VIDEO_WAIT_TIMEOUT_MS) : VIDEO_WAIT_TIMEOUT_MS
  }

  ctx.tools.register(defineTool({
    name: 'read_workbench_video',
    description: 'Index a public Bilibili video using available subtitles or local audio transcription, then return timestamped excerpts. Provide a question to retrieve evidence for a specific topic. Use the reported source basis. A description alone is not a video transcript and this tool does not analyze frames.',
    parameters: {
      url: { type: 'string', required: true, description: 'Public bilibili.com/video/BV... URL, optionally with a part number.' },
      question: { type: 'string', description: 'Optional question for retrieving relevant timestamped evidence.' },
    },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }] },
    async execute({ url, question }, run) {
      return readVideoMaterial(url, fetch, { indexRoot: join(new Store().root, 'video-index'), question, signal: run?.signal })
    },
  }))

  const analyzedVideos = new WeakMap()
  const readUploadedVideo = (ref, selection, signal, language) => {
    const path = ctx.get('attachments')?.fileHostPath(ref)
    if (!path) throw new Error('无法读取当前对话的视频附件，请重新上传。')
    return analyzeLocalVideo(ctx, new Store(), { path, title: ref.name, selection, signal, language })
  }
  const localVideoTool = defineTool({
    name: 'analyze_uploaded_video',
    description: 'Analyze an uploaded video. Returns timestamped keyframes, on-screen text (screenText), and speech transcription with unclear sections explicitly marked. Use for video questions, summaries and illustrated posts. Defaults to the latest uploaded video.',
    timeoutMs: 390_000,
    parameters: {
      filename: { type: 'string', description: 'Exact name of a video attachment in this conversation, never a filesystem path.' },
      language: { type: 'string', enum: ['zh-CN', 'en-US'], description: 'Spoken language, when known. Defaults to the application language.' },
    },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_args, value) => [{ type: 'text', text: `${VIDEO_EVIDENCE_RULES}\n\n${JSON.stringify(value)}` }] },
    async execute({ filename, language }, run) {
      const ref = conversationVideo(run.agent, filename)
      const turn = latestConversationUserMessage(run.agent)
      const { provider, model } = run.agent.session.requestContext() || run.agent.options || {}
      const material = await readUploadedVideo(ref, { provider, model }, run.signal, language)
      if (turn) {
        let entry = analyzedVideos.get(run.agent.session)
        if (entry?.seq !== turn.seq) {
          entry = { seq: turn.seq, sources: new Map() }
          analyzedVideos.set(run.agent.session, entry)
        }
        entry.sources.set(ref.attachmentId, { basis: 'local-video', ...material })
      }
      return material
    },
  })
  ctx.tools.register(localVideoTool)
  ctx.inject(['agents', 'attachments', 'llm'], child => {
    const logger = child.logger('deepoperation:video-review')
    child.on('llm/stream', (options, next) => {
      if (!options.sessionId || options.purpose || options.system !== undefined) return next()
      const agent = child.agents.get(options.sessionId)
      if (!agent || child.tools.get('analyze_uploaded_video', agent) !== localVideoTool) return next()
      const latest = latestConversationUserMessage(agent)
      if (!latest || !isConversationVideoPost(agent, latest)) return next()
      let ref
      try { ref = conversationVideo(agent) } catch { return next() }
      const selection = { provider: options.provider, model: options.model }
      return reviewConversationVideoStream(next(), {
        signal: options.signal,
        getSources: async () => {
          const entry = analyzedVideos.get(agent.session)
          if (entry?.seq === latest.seq && entry.sources.size) return [...entry.sources.values()]
          const timeout = AbortSignal.timeout(390_000)
          const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout
          return [{ basis: 'local-video', ...await readUploadedVideo(ref, selection, signal) }]
        },
        reviewPost: (sources, draft, signal) => reviewWithCompatibleModels(sources, draft, {
          current: selection,
          alternatives: async function* () {
            const configured = await settings.readRaw().catch(() => null)
            yield* compatibleVideoReviewModels(child.llm, selection, [configured?.modelDefaults?.text, defaultSelection(child)], signal)
          },
          callText: (route, request) => withDeskModel(route, () => callModel(child, { ...request, requireComplete: true }), { trackStatus: false }),
          onFailure: (route, reason) => logger.info('视频图文复核失败 %s/%s %s', route.provider, route.model, reason),
          onApproved: (route, rewritten) => {
            if (route !== selection) logger.info('视频图文后备模型复核通过 %s/%s %s', route.provider, route.model, rewritten ? 'rewritten' : 'unchanged')
          },
        }, signal),
      })
    })
  })
  ctx.inject(['systemPrompt'], child => {
    child.systemPrompt.section({ name: 'deepimage:uploaded-video', order: 3020, text: ({ scope }) => {
      if (child.tools.get('analyze_uploaded_video', scope) !== localVideoTool) return ''
      return `For questions, summaries, or illustrated posts based on uploaded MP4, MOV or M4V files, call analyze_uploaded_video before writing. Omit filename for the latest attachment, and never pass a filesystem path. Preserve timestamp evidence. Distinguish what is visible, what was said, and any interpretation. For a post based on a local video, use the configured generate_image tool for any requested illustrations based on the evidence. Deliver the complete post in the final chat response after all tool calls, including any illustration references you intend to show. Start with a Markdown level-one title, then the opening and body. If the user asks for cover text, put a separate COVER: line directly below the title. The host checks that final draft against the source before displaying it. Do not put drafts in intermediate tool-call messages or write them to files before delivery.
${VIDEO_EVIDENCE_RULES}`
    } })
  })

  ctx.tools.register(defineTool({
    name: 'create_workbench_idea',
    description: 'Save a new idea and its editable video script in deepOperation when the user asks to create an idea from this conversation or a video. For video URLs first call read_workbench_video and disclose its actual source basis: subtitles, audio transcription, or description. Never claim to have watched frames or fabricate analysis.',
    parameters: {
      title: { type: 'string', required: true, description: 'Concise idea title.' },
      body: { type: 'string', required: true, description: 'Original creative idea and angle based on the conversation or material.' },
      script: { type: 'string', required: true, description: 'A useful editable script based only on the available material.' },
      sourceUrl: { type: 'string', description: 'Bilibili video URL, if used.' },
      tags: { type: 'array', items: { type: 'string' }, description: 'Optional idea tags.' },
    },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }] },
    async execute(args) {
      const store = new Store()
      const material = args.sourceUrl ? await readVideoMaterial(args.sourceUrl, fetch, { indexRoot: join(store.root, 'video-index') }) : null
      const result = await saveConversationIdea(store, { ...args, sourceUrl: material?.url, sourceBasis: material?.basis || 'conversation' })
      return { ...result, message: `已保存到 deepOperation 灵感和内容管理。${material?.notice || '依据当前对话创作。'}` }
    },
  }))

  ctx.tools.register(defineTool({
    name: 'list_media_providers',
    description: 'List configured image and video provider IDs before generating media.',
    parameters: {},
    output: { schema: { type: 'string' }, render: (_args, value) => [{ type: 'text', text: value }] },
    async execute() {
      const images = [...imageProviders().keys()].join(', ') || '(none)'
      const configuredDefault = config.defaultImageProvider.get()
      const defaultImage = imageProviders().has(configuredDefault) ? configuredDefault : '(not configured)'
      const videos = [...videoProviders().keys()].join(', ') || '(none)'
      const audio = [...audioProviders().keys()].join(', ') || '(none)'
      return `Image providers: ${images}\nDefault image provider: ${defaultImage}\nVideo providers: ${videos}\nAudio providers: ${audio}`
    },
  }))

  ctx.tools.register(defineTool({
    name: 'generate_audio',
    description: 'Generate spoken audio from text using a configured OpenAI-compatible speech provider. Returns a saved audio file attachment. Do not retry timeouts automatically.',
    parameters: {
      provider: { type: 'string', description: 'Optional audio provider ID; omit to use the configured default.' },
      text: { type: 'string', required: true, description: 'Text to speak.' },
      voice: { type: 'string', description: 'Optional provider-supported voice.' },
    },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_args, value) => [{ type: 'text', text: value.message }, { type: 'file', attachment: value.attachment }] },
    async execute(args, exec) {
      const attachmentStore = ctx.get('attachments')
      if (!attachmentStore) throw new Error('当前环境无法保存音频附件。')
      const { provider, format, data, signal } = await openSpeech(args, exec.signal)
      const attachment = await attachmentStore.saveFileStream({ data, signal, name: `generated-audio.${format}` })
      return { provider, attachment, message: '音频生成完成，已保存为附件。' }
    },
  }))

  {
    const imageTool = defineTool({
      name: 'generate_image',
      description: 'Generate an image with the configured image model. Use for requests to create or draw pictures, illustrations, posters, covers and visual assets, including Chinese requests such as 生成图片、画一张图、生成海报. Use the user’s description as the prompt. Omit provider to use the configured default; if the user explicitly names a model or provider, use list_media_providers to find the exact matching provider ID when available. Return the generated image. Do not substitute browser, SVG, canvas or code drawing unless the user explicitly requests that format or method. If the call fails, explain the error rather than claiming an image was generated. Do not automatically retry a timeout: the provider may still be processing it.',
      parameters: {
        provider: { type: 'string', description: 'Optional configured image provider ID; omit to use the default.' },
        prompt: { type: 'string', required: true, description: 'Describe the image to create.' },
        size: { type: 'string', description: 'Optional provider-supported size, such as 1024x1024 or 2K.' },
        quality: { type: 'string', description: 'Optional provider-supported quality setting.' },
        count: { type: 'integer', description: 'Number of images, when supported by the provider.' },
      },
      output: {
        schema: toolOutputSchema,
        render: (_args, value) => {
          const blocks = [{ type: 'text', text: value.message }]
          const images = value.images?.length ? value.images : [value]
          for (const [index, image] of images.entries()) {
            if (image.imageUrl) blocks.push({ type: 'text', text: images.length > 1 ? `Image #${index + 1} URL: ${image.imageUrl}` : `Image URL: ${image.imageUrl}` })
            if (image.attachment) {
              blocks.push({ type: 'text', text: `Image attachment reference for subsequent tools: ${JSON.stringify(image.attachment)}` })
              blocks.push({ type: 'image', attachment: image.attachment })
            }
          }
          return blocks
        },
      },
      async execute(args, exec) {
        const available = imageProviders()
        const configuredDefault = config.defaultImageProvider.get()
        const requested = args.provider || (available.has(configuredDefault) ? configuredDefault : '') || (available.size === 1 ? available.keys().next().value : '')
        if (!requested) throw new Error('No default image provider is configured. Select one in deepOperation settings.')
        const provider = requireProvider(available, requested, 'image')
        const body = makeImageBody(provider, args)
        const response = await requestJson(ctx, provider, provider.endpoint, body, exec.signal, currentTimeoutMs(provider), maxResponseBytes)
        if (response?.error || response?.success === false) {
          const detail = typeof response.error === 'string' ? response.error : response.error?.message || response.message
          throw new Error(`Provider "${provider.id}" reported an image generation error.${typeof detail === 'string' ? ` ${detail.slice(0, 500)}` : ''}`)
        }
        const candidates = imageResults(response, provider)
        if (!candidates.length) throw new Error(`Provider "${provider.id}" returned neither an image URL nor base64 image data. Check imageUrlPath/imageBase64Path.`)
        const images = []
        for (const candidate of candidates) {
          if (candidate.imageUrl) { images.push(candidate); continue }
          const { bytes, mediaType } = decodeImage(candidate.encoded, provider.imageMimeType)
          if (bytes.byteLength > maxImageBytes) throw new Error(`Provider "${provider.id}" returned an image larger than the configured ${maxImageBytes}-byte limit.`)
          const attachments = ctx.get('attachments')
          if (!attachments) throw new Error('This provider returned image bytes, but durable image attachments are unavailable in the current DSH profile.')
          images.push({ attachment: await attachments.saveImage({ data: bytes, mediaType, name: `${provider.id}-generated` }) })
        }
        return { provider: provider.id, ...images[0], images, message: `Image generated with ${provider.id}.${images.length > 1 ? ` ${images.length} images generated.` : ''}${images.some(image => image.imageUrl) ? ' Provider URLs may expire; save them if needed.' : ''}` }

      },
    })
    ctx.tools.register(imageTool)
    ctx.inject(['systemPrompt'], child => {
      child.systemPrompt.section({
        name: 'deepimage:image-generation',
        order: 3000,
        text: ({ scope }) => {
          if (child.tools.get('generate_image', scope) !== imageTool) return ''
          return 'Image creation: when the user asks for a picture, illustration, poster, cover, or other generated visual, invoke generate_image through the available tool interface (or its provided SDK in PTC mode) using the user’s request. This also applies when generating an image for a document or webpage. Use the configured default unless the user names a model; for a named model, use list_media_providers if available to find its exact provider ID, and never invent an ID. Do not silently replace image generation with browser automation, SVG, canvas, drawing code, or a description. Respect explicit requests for SVG, vector graphics, diagrams, or code-based drawing. If image generation is unavailable or fails, explain the problem; do not claim success or automatically retry a timeout.'
        },
      })
    })
  }

  {
    const videoTool = defineTool({
      name: 'generate_video',
      description: 'Generate a video and monitor it until complete (up to 30 minutes). After a definite rejection or terminal failure, automatically try up to 2 other configured models on the same service/account, preserving the requested specifications. Ask once for missing duration/quality preferences. Never resubmit an uncertain or pending task; continue check_video_task instead.',
      parameters: {
        provider: { type: 'string', required: true, description: 'Configured video provider ID.' },
        prompt: { type: 'string', required: true, description: 'Describe the video to create.' },
        duration: { type: 'integer', description: 'Requested duration in seconds, if supported.' },
        ratio: { type: 'string', description: 'Aspect ratio, for example 16:9 or 9:16.' },
        resolution: { type: 'string', description: 'Requested quality (e.g. 1080p) or WIDTHxHEIGHT. Include ratio for portrait/landscape; supported model-specific parameters are normalized by the tool.' },
        allowFallback: { type: 'boolean', description: 'Defaults to true. Set false when the user requires this exact model with no alternatives.' },
      },
      output: {
        schema: toolOutputSchema,
        render: renderVideoResult,
      },
      async execute(args, exec) {
        const prepare = prepareVideo(args)
        return generateVideoWithFallback({ providers: videoProviders(), args, signal: exec.signal, timeoutMs: videoWaitTimeoutMs(),
          submit: async (provider, remaining) => {
            const timeout = AbortSignal.timeout(Math.min(90_000, remaining))
            const { body } = await prepare(provider, exec.signal ? AbortSignal.any([exec.signal, timeout]) : timeout)
            const response = await requestJson(ctx, provider, provider.endpoint, body, exec.signal, Math.min(currentTimeoutMs(provider), remaining), maxResponseBytes)
            const taskId = getPath(response, provider.taskIdPath)
            if (typeof taskId !== 'string' || !taskId) throw new Error(`Provider "${provider.id}" did not return a task ID at "${provider.taskIdPath}". Submission is unconfirmed; do not submit a duplicate.`)
            return { taskId, initialStatus: getPath(response, provider.statusPath) || 'submitted' }
          },
          monitor: (provider, submitted, remaining) => waitForVideoTask({ ctx, provider, ...submitted, signal: exec.signal, timeoutMs: remaining, requestTimeoutMs: currentTimeoutMs(provider), maxResponseBytes }),
        })
      },
    })
    ctx.tools.register(videoTool)
    ctx.inject(['systemPrompt'], child => {
      child.systemPrompt.section({ name: 'deepimage:video-generation', order: 3010, text: ({ scope }) => {
        if (child.tools.get('generate_video', scope) !== videoTool) return ''
        return videoToolGuidance
      } })
    })

    ctx.tools.register(defineTool({
      name: 'check_video_task',
      description: 'Resume monitoring the same video task until complete (up to 30 minutes), retrying temporary query errors. Defaults to wait=true. Use wait=false only for a single status request. Keep checking pending tasks until the result is available; never resubmit just to retry monitoring.',
      parameters: {
        provider: { type: 'string', required: true, description: 'The provider ID returned by generate_video.' },
        taskId: { type: 'string', required: true, description: 'The task ID returned by generate_video.' },
        wait: { type: 'boolean', description: 'Wait for completion by default. Set false for a one-time status check.' },
      },
      output: {
        schema: toolOutputSchema,
        render: renderVideoResult,
      },
      async execute(args, exec) {
        const provider = requireProvider(videoProviders(), args.provider, 'video')
        if (args.wait === false) return readVideoTask(ctx, provider, args.taskId, exec.signal, currentTimeoutMs(provider), maxResponseBytes)
        return waitForVideoTask({ ctx, provider, taskId: args.taskId, signal: exec.signal, timeoutMs: videoWaitTimeoutMs(), requestTimeoutMs: currentTimeoutMs(provider), maxResponseBytes })
      },
    }))
  }
}

async function readVideoTask(ctx, provider, taskId, signal, timeoutMs, maxResponseBytes) {
  const endpoint = provider.statusEndpointTemplate.replace('{taskId}', encodeURIComponent(taskId))
  const response = await requestJson(ctx, provider, endpoint, undefined, signal, timeoutMs, maxResponseBytes, 'GET')
  const status = getPath(response, provider.statusPath)
  const videoUrl = getPath(response, provider.videoUrlPath)
  const providerError = getPath(response, provider.errorPath)
  if (typeof status !== 'string' || !status.trim()) throw new Error(`Provider "${provider.id}" did not return a task status at "${provider.statusPath}".`)
  if (response.review_required === true || response.native_status === 'review' || status.trim().toLowerCase() === 'review') {
    return { provider: provider.id, taskId, status, reviewRequired: true, nextAction: 'check_video_task', message: `Video task ${taskId} requires manual review. Continue monitoring at a slower interval; do not submit a duplicate task.` }
  }
  const normalized = status.trim().toLowerCase()
  const matches = statuses => (statuses || []).some(item => typeof item === 'string' && item.trim().toLowerCase() === normalized)
  if (matches(provider.successStatuses)) {
    if (provider.protocol === 'newapi-video') {
      const attachment = await saveNewApiVideo(ctx, provider, taskId, signal, timeoutMs)
      const path = ctx.get('attachments')?.fileHostPath?.(attachment)
      return { provider: provider.id, taskId, status, videoAttachment: attachment, terminal: 'success', message: `Video generation completed with ${provider.id}. The video is saved as an attachment.${path ? ` Host file path: ${path}` : ''}` }
    }
    if (typeof videoUrl !== 'string' || !videoUrl) throw new Error(`Task ${taskId} succeeded, but no video URL was found at "${provider.videoUrlPath}".`)
    return { provider: provider.id, taskId, status, videoUrl, terminal: 'success', message: `Video generation completed with ${provider.id}.` }
  }
  if (matches(provider.failureStatuses)) {
    const detail = typeof providerError === 'string' ? ` Provider error: ${providerError.slice(0, 500)}` : ''
    return { provider: provider.id, taskId, status, terminal: 'failure', message: `Video task ${taskId} ended with status "${status}".${detail}` }
  }
  const pending = ['queued', 'pending', 'submitted', 'created', 'processing', 'running', 'in_progress', 'in-progress'].includes(normalized)
  return { provider: provider.id, taskId, status, ...(typeof response.progress === 'number' && response.progress >= 0 && response.progress <= 100 ? { progress: response.progress } : {}), nextAction: 'check_video_task', message: `Video task ${taskId} ${pending ? `is still ${status}` : `reported an unrecognized status "${status}"`}.${typeof response.progress === 'number' && response.progress >= 0 && response.progress <= 100 ? ` Progress: ${response.progress}%.` : ''} Continue monitoring with check_video_task; do not end the creation request while this task is pending.` }
}

export async function waitForVideoTask({ ctx, provider, taskId, signal, timeoutMs, requestTimeoutMs = 30000, maxResponseBytes, initialStatus = 'submitted', pollIntervalMs = 5000, reviewPollIntervalMs = 300000, onProgress }) {
  const timeout = AbortSignal.timeout(timeoutMs)
  const active = signal ? AbortSignal.any([signal, timeout]) : timeout
  let status = initialStatus
  let lastResult, lastError, failures = 0
  while (!active.aborted) {
    let delayMs = pollIntervalMs
    try {
      const result = await readVideoTask(ctx, provider, taskId, active, Math.min(requestTimeoutMs, 30000), maxResponseBytes)
      status = result.status
      lastResult = result
      lastError = undefined
      failures = 0
      if (result.terminal) return result
      if (onProgress) { try { await onProgress(result) } catch { /* 状态展示写入失败不影响同一任务的查询 */ } }
      if (result.reviewRequired) delayMs = reviewPollIntervalMs
    } catch (error) {
      if (signal?.aborted) throw signal.reason || error
      if (timeout.aborted) break
      // Query/download errors do not authorize a fresh generation. Auth or
      // permanent HTTP errors need intervention; transient failures back off.
      if (error.httpStatus && error.httpStatus < 500 && ![408, 429].includes(error.httpStatus)) return { provider: provider.id, taskId, status, nextAction: 'check_video_task', needsAttention: true, message: `Video task ${taskId} was submitted, but monitoring needs attention: ${error.message}. Resolve the query error and check the same task; do not submit it again.` }
      lastError = error.message
      delayMs = Math.min(pollIntervalMs * 2 ** Math.min(++failures, 4), 60000)
    }
    await new Promise(resolve => {
      if (active.aborted) return resolve()
      const done = () => { clearTimeout(timer); active.removeEventListener('abort', done); resolve() }
      const timer = setTimeout(done, delayMs)
      active.addEventListener('abort', done, { once: true })
    })
  }
  if (signal?.aborted) throw signal.reason || new Error('Video monitoring cancelled.')
  return { ...lastResult, provider: provider.id, taskId, status, nextAction: 'check_video_task', message: `Video task ${taskId} is still ${status} or its status could not be confirmed. Automatic monitoring timed out; continue check_video_task for the same task until its result is available. Do not submit it again.${lastError ? ` Last query error: ${lastError}` : ''}` }
}

async function saveNewApiVideo(ctx, provider, taskId, signal, timeoutMs) {
  const attachments = ctx.get('attachments')
  if (!attachments) throw new Error('Video attachments are unavailable in the current DSH profile.')
  const credential = await ctx.credentials.resolve(credentialRef(provider.apiKeyEnv))
  if (!credential?.value) throw new Error(`No API key is configured for provider "${provider.id}".`)
  const url = provider.statusEndpointTemplate.replace('{taskId}', encodeURIComponent(taskId)) + '/content'
  const timeoutSignal = AbortSignal.timeout(timeoutMs)
  const requestSignal = AbortSignal.any([signal, timeoutSignal])
  const downloadFailure = error => {
    const failure = requestFailure(error, provider, requestSignal, timeoutSignal, timeoutMs, `Video download timed out after ${timeoutMs} ms.`)
    if (requestSignal.aborted && requestSignal.reason !== timeoutSignal.reason) return failure
    return new Error(`Video task ${taskId} completed, but the download failed: ${failure.message} Check the same task again to download it.`)
  }
  let response
  try { response = await fetch(url, { headers: { [provider.authHeader]: `${provider.authPrefix}${credential.value}` }, signal: requestSignal, redirect: 'error' }) }
  catch (error) { throw downloadFailure(error) }
  if (!response.ok || !response.body) throw downloadFailure(new Error(response.status === 408 || response.status === 504 ? `The provider or gateway reported a timeout (HTTP ${response.status}).` : `HTTP ${response.status}.`))
  const type = (response.headers.get('content-type') || '').toLowerCase()
  if (!type.startsWith('video/') && !type.startsWith('application/octet-stream')) { await response.body.cancel(); throw new Error('The video endpoint did not return a video file.') }
  const limit = 200 * 1024 * 1024
  const length = Number(response.headers.get('content-length'))
  if (Number.isFinite(length) && length > limit) { await response.body.cancel(); throw new Error('Generated video exceeds the 200 MB download limit.') }
  async function* chunks() {
    let total = 0
    for await (const chunk of response.body) {
      total += chunk.byteLength
      if (total > limit) throw new Error('Generated video exceeds the 200 MB download limit.')
      yield chunk
    }
  }
  try { return await attachments.saveFileStream({ data: chunks(), signal: requestSignal, name: 'generated-video.mp4' }) }
  catch (error) { throw downloadFailure(error) }
}

function indexProviders(providers, kind) {
  const aliases = new Map()
  class ProviderIndex extends Map {
    get(id) { return super.get(id) ?? super.get(aliases.get(id)) }
    has(id) { return super.has(id) || aliases.has(id) }
  }
  const indexed = new ProviderIndex()
  for (const provider of providers) {
    validateEndpoint(provider.endpoint, `${kind} provider "${provider.id}" endpoint`, provider.allowInsecureHttp)
    if (indexed.has(provider.id)) throw new Error(`Duplicate ${kind} provider ID: ${provider.id}`)
    if (!provider.id.trim()) throw new Error(`${kind} provider IDs must not be empty.`)
    if (!provider.apiKeyEnv.trim()) throw new Error(`${kind} provider "${provider.id}" needs apiKeyEnv.`)
    if (kind === 'video') {
      const sample = provider.statusEndpointTemplate.replace('{taskId}', 'sample-task')
      if (sample === provider.statusEndpointTemplate) throw new Error(`Video provider "${provider.id}" statusEndpointTemplate must contain {taskId}.`)
      validateEndpoint(sample, `video provider "${provider.id}" status endpoint`, provider.allowInsecureHttp)
    }
    indexed.set(provider.id, provider)
  }
  for (const provider of providers) {
    for (const alias of provider.aliases || []) if (!indexed.has(alias)) aliases.set(alias, provider.id)
  }
  return indexed
}

function requireProvider(indexed, id, kind) {
  const provider = indexed.get(id)
  if (!provider) throw new Error(`Unknown ${kind} provider "${id}". Choose one of: ${[...indexed.keys()].join(', ') || '(none configured)'}.`)
  return provider
}

function validateEndpoint(value, label, allowInsecureHttp = false) {
  let url
  try {
    url = new URL(value)
  } catch {
    throw new Error(`${label} must be an absolute HTTP(S) URL.`)
  }
  const localHttp = url.protocol === 'http:' && LOCAL_HOSTS.has(url.hostname)
  if (url.protocol !== 'https:' && !localHttp && !(url.protocol === 'http:' && allowInsecureHttp === true)) {
    throw new Error(`${label} must use HTTPS unless insecure HTTP is explicitly enabled for this provider.`)
  }
  if (url.username || url.password || url.hash) {
    throw new Error(`${label} must not include URL credentials or a fragment.`)
  }
}

function requestFailure(error, provider, requestSignal, timeoutSignal, timeoutMs, timeoutMessage) {
  if (requestSignal.aborted) {
    if (timeoutSignal.aborted && requestSignal.reason === timeoutSignal.reason) return new Error(timeoutMessage || `Provider "${provider.id}" request timed out after ${timeoutMs} ms. The remote task may still be running.`)
    return requestSignal.reason || error
  }
  if (error instanceof TypeError) return new Error(`Connection to provider "${provider.id}" failed while sending or reading the response.`)
  return error
}

async function requestJson(ctx, provider, endpoint, body, signal, timeoutMs, maxResponseBytes, method = 'POST', beforeRequest) {
  const credential = await ctx.credentials.resolve(credentialRef(provider.apiKeyEnv))
  if (!credential?.value) throw Object.assign(new Error(`渠道 ${provider.id} 缺少凭据 ${provider.apiKeyEnv}，本次请求尚未发出。`), { code: 'MISSING_PROVIDER_CREDENTIAL', definiteRejection: true })

  const headers = {
    Accept: 'application/json',
    [provider.authHeader]: `${provider.authPrefix}${credential.value}`,
  }
  const timeoutSignal = AbortSignal.timeout(timeoutMs)
  const requestSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal
  const init = {
    method,
    headers,
    redirect: 'error',
    signal: requestSignal,
  }
  if (body instanceof FormData) init.body = body
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    init.body = JSON.stringify(body)
  }

  let response
  try {
    if (beforeRequest) await beforeRequest()
    response = await fetch(endpoint, init)
  } catch (error) {
    throw requestFailure(error, provider, requestSignal, timeoutSignal, timeoutMs)
  }
  if (!response.ok) {
    let detail = ''
    try { detail = await providerErrorDetail(response, credential.value) }
    catch (error) { if (requestSignal.aborted) throw requestFailure(error, provider, requestSignal, timeoutSignal, timeoutMs) }
    const uncertain = response.status === 408 || response.status === 504
    const error = new Error(`Provider "${provider.id}" ${uncertain ? `or its gateway reported a timeout (HTTP ${response.status}); the remote task may still be running.` : `returned HTTP ${response.status}.`}${detail ? ` Provider error: ${detail}` : ' Check its API key, endpoint, quota, and request format.'}`)
    error.httpStatus = response.status
    error.definiteRejection = [400, 404, 405, 422].includes(response.status) || /^model_not_found(?:\s|$)/i.test(detail)
    throw error
  }

  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.toLowerCase().includes('json')) {
    throw new Error(`Provider "${provider.id}" returned a non-JSON response.`)
  }
  const contentLength = Number(response.headers.get('content-length'))
  if (Number.isFinite(contentLength) && contentLength > maxResponseBytes) {
    await response.body?.cancel()
    throw new Error(`Provider "${provider.id}" response exceeds the configured ${maxResponseBytes}-byte limit.`)
  }
  try {
    const reader = response.body?.getReader()
    if (!reader) throw new Error('Empty response body')
    const chunks = []
    let totalBytes = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      totalBytes += value.byteLength
      if (totalBytes > maxResponseBytes) {
        await reader.cancel()
        throw new Error(`Provider "${provider.id}" response exceeds the configured ${maxResponseBytes}-byte limit.`)
      }
      chunks.push(value)
    }
    const bytes = new Uint8Array(totalBytes)
    let offset = 0
    for (const chunk of chunks) {
      bytes.set(chunk, offset)
      offset += chunk.byteLength
    }
    try { return JSON.parse(new TextDecoder().decode(bytes)) }
    catch (error) { if (error instanceof SyntaxError) throw new Error(`Provider "${provider.id}" returned invalid JSON.`); throw error }
  } catch (error) {
    throw requestFailure(error, provider, requestSignal, timeoutSignal, timeoutMs)
  }
}

async function providerErrorDetail(response, secret) {
  const reader = response.body?.getReader()
  if (!reader) return ''
  const chunks = []
  let length = 0
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      length += value.byteLength
      if (length > 8192) { await reader.cancel(); return '' }
      chunks.push(value)
    }
  } finally { reader.releaseLock() }
  let body
  try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')) } catch { return '' }
  const detail = [body.error?.code, body.error?.message, typeof body.error === 'string' ? body.error : '', body.message, body.detail, body.base_resp?.status_msg].filter(v => typeof v === 'string').join(' ')
  return detail.split(secret).join('[redacted]').replace(/Bearer\s+\S+/gi, 'Bearer [redacted]').replace(/\bsk-[\w-]+/g, '[redacted]').replace(/https?:\/\/[^\s"<>]+/gi, '[provider URL]').slice(0, 600)
}

function imageResults(response, provider) {
  const urlPath = (provider.imageUrlPath || '').replace(/\[(\d+)\]/g, '.$1')
  const base64Path = (provider.imageBase64Path || '').replace(/\[(\d+)\]/g, '.$1')
  const match = /^(.*)\.0\.([^.]*)$/.exec(urlPath) || /^(.*)\.0\.([^.]*)$/.exec(base64Path)
  const items = match && Array.isArray(getPath(response, match[1])) ? getPath(response, match[1]) : null
  const read = (path, index) => getPath(response, items ? path.replace(`${match[1]}.0.`, `${match[1]}.${index}.`) : path)
  const count = items ? items.length : 1
  const output = []
  for (let index = 0; index < count; index++) {
    const imageUrl = read(urlPath, index), encoded = read(base64Path, index)
    if (typeof imageUrl === 'string' && imageUrl) output.push({ imageUrl })
    else if (typeof encoded === 'string' && encoded) output.push({ encoded })
  }
  return output
}

function makeImageBody(provider, args) {
  const values = { model: provider.model, prompt: args.prompt, size: args.size, quality: args.quality, background: args.background, count: args.count }
  if (provider.requestBody !== undefined) return interpolate(provider.requestBody, values)
  return {
    model: provider.model,
    prompt: args.prompt,
    ...(args.size ? { size: args.size } : {}),
    ...(args.quality ? { quality: args.quality } : {}),
    ...(args.background ? { background: args.background } : {}),
    ...(args.count ? { n: args.count } : {}),
  }
}

function interpolate(value, values) {
  if (Array.isArray(value)) return value.map(item => interpolate(item, values))
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value)
      .map(([key, item]) => [key, interpolate(item, values)])
      .filter(([, item]) => item !== undefined))
  }
  if (typeof value !== 'string') return value
  const exact = value.match(/^\{\{(model|prompt|size|quality|background|count|duration|ratio|resolution|input|voice|format)\}\}$/)
  if (exact) return values[exact[1]]
  return value.replace(/\{\{(model|prompt|size|quality|background|count|duration|ratio|resolution|input|voice|format)\}\}/g, (_match, key) => String(values[key] ?? ''))
}

function getPath(value, path) {
  if (!path) return undefined
  const parts = path.replace(/\[(\d+)\]/g, '.$1').split('.').filter(Boolean)
  return parts.reduce((current, key) => current == null ? undefined : current[key], value)
}

function decodeImage(encoded, fallbackMimeType) {
  let data = encoded
  let mediaType = fallbackMimeType
  const dataUrl = encoded.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/s)
  if (dataUrl) {
    mediaType = dataUrl[1].toLowerCase()
    data = dataUrl[2]
  }
  if (!IMAGE_MEDIA_TYPES.has(mediaType)) throw new Error(`Unsupported generated image type "${mediaType}".`)
  let bytes
  try {
    bytes = new Uint8Array(Buffer.from(data, 'base64'))
  } catch {
    throw new Error('Provider returned invalid base64 image data.')
  }
  if (bytes.byteLength === 0) throw new Error('Provider returned empty image data.')
  return { bytes, mediaType }
}
