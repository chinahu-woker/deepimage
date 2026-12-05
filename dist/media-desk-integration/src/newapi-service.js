import { readTrendBoards } from './trend-stream.js'
import { Service } from '@deepseek-ai/cordis'
import { credentialRef } from '@deepseek-ai/dsh-credentials'
import { syncWorkflowAccount } from './comfyui.js'
import { DISTANCE_ORIGIN, RELAY_ORIGIN } from './endpoints.js'
import { SessionSecrets } from './secret-box.js'

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]'])

export const newApiCodec = {
  mode: 'strict',
  typeSymbol: 'deepimage#newapi-request',
  create: () => ({
    parse(value) {
      if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some(key => !['path', 'token', 'body'].includes(key)) || typeof value.path !== 'string' || typeof value.token !== 'string' || (value.body !== null && (typeof value.body !== 'object' || Array.isArray(value.body)))) throw new Error('模型服务请求格式无效。')
      return value
    },
  }),
}

export const newApiDescriptor = {
  id: 'deepimage/newapi-request',
  service: 'deepImageNewApi',
  namespace: 'deepImageNewApi',
  method: 'request',
  invocation: { kind: 'direct' },
  parameters: [{ name: 'request', wire: 'request', source: 'json', codec: newApiCodec }],
  result: { mode: 'strict', typeSymbol: 'deepimage#newapi-response', create: () => ({ parse: value => value }) },
}

// Cordis wraps service instances in a context proxy. Keep the shared request
// implementation off the registered RPC surface while allowing that receiver.
const newApiRequestInternal = Symbol('newApiRequestInternal')

/**
 * Cordis host service managing New API authentication, session refresh,
 * model-token rotation, workflow catalog sync, and relay editorial trends.
 */
export class NewApiService extends Service {
  constructor(ctx, config) {
    super(ctx, 'deepImageNewApi')
    this.typertRemote = Object.freeze({ service: this, serviceKey: this.name, namespace: this.name })
    this.sessionLocks = new Map()
    this.pendingLogins = new Map()
    this.reloginAttempts = new Map()
    this.authCooldowns = new Map()
    this.accessSession = null
    this.sessionSecrets = config?.sessionSecrets || new SessionSecrets(ctx.credentials)
    this.fetchImpl = config?.fetch || ((...args) => fetch(...args))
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
      return this.fetchImpl(new URL('/api/v1/auth/newapi/exchange', target), {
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
  async editorialTrends(userId, principal, onBoard, signal) {
    if (principal?.kind !== 'owner') throw Object.assign(new Error('选题策划仅对本机所有者开放。'), { status: 403 })
    if (!Number.isSafeInteger(userId) || this.readAccount?.()?.id !== userId) throw Object.assign(new Error('请先登录模型服务账户。'), { status: 401 })
    const input = { path: '/api/user/auth/refresh', token: '', body: { userId } }
    const read = session => {
      if (this.readAccount?.()?.id !== userId || session.data?.user?.id !== userId || !session.data.access_token) {
        throw Object.assign(new Error('请重新登录模型服务账户。'), { status: 401 })
      }
      return this.fetchImpl(`${DISTANCE_ORIGIN}/api/v1/workbench/trends`, {
        redirect: 'error', signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(12000)]) : AbortSignal.timeout(12000),
        headers: { Accept: onBoard ? 'application/x-ndjson' : 'application/json', Authorization: `Bearer ${session.data.access_token}` },
      })
    }
    const session = await this[newApiRequestInternal](input, { reuseAccess: true })
    let response = await read(session)
    if (response.status === 401 && session.reusedAccess) {
      await response.body?.cancel()
      if (this.accessSession?.token === session.data.access_token) this.accessSession = null
      response = await read(await this[newApiRequestInternal](input))
    }
    if (!response.ok) {
      await response.body?.cancel()
      throw Object.assign(new Error('中转热点暂时不可用。'), { status: response.status === 401 ? 401 : 502 })
    }
    const assertOwner = () => {
      if (this.readAccount?.()?.id !== userId) throw Object.assign(new Error('当前账户已更换。'), { status: 409 })
    }
    const data = await readTrendBoards(response, board => { assertOwner(); onBoard?.(board) })
    assertOwner()
    return data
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
    let pending
    if (verify) {
      const { flow_token, method, code, expectedAccountId } = input.body
      pending = this.pendingLogins.get(flow_token)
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
    let result
    try { result = await this.fetchNewApi({ ...input, body }, { expectedId, preference }) }
    catch (error) {
      if (error.retryAt && pending?.expires > Date.now()) this.pendingLogins.set(body.flow_token, pending)
      throw error
    }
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
      return { ...result, recoveredLogin: true }
    } catch (error) {
      if (error.message === '登录会话与当前账户不一致。' || /HTTP (401|403)\b/.test(error.message)) {
        this.reloginAttempts.set(id, { until: Infinity, message: actionRequired })
        throw new Error(actionRequired)
      }
      if (!error.retryAt && !this.reloginAttempts.has(id)) this.reloginAttempts.set(id, { until: Date.now() + 60_000, message: '自动登录暂不可用，将稍后重试。' })
      throw error
    }
  }
  async refreshModelToken(id, token, force, recoveredLogin) {
    const ref = credentialRef(`DEEPIMAGE_NEWAPI_${id}`)
    const previous = (await this.ctx.credentials.resolve(ref))?.value
    if (!force && !previous) return
    if (!force && !recoveredLogin) {
      try {
        await this.fetchNewApi({ path: '/v1/models', token: previous, body: null })
        return
      } catch (error) {
        if (!/HTTP (401|403)\b/.test(error.message)) throw error
      }
    }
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
  async request(input, options) {
    if (this.ctx.invocation?.peer?.principal?.kind !== 'owner') throw new Error('只有宿主所有者可以连接模型服务。')
    return this[newApiRequestInternal](input, options)
  }
  async [newApiRequestInternal](input, { reuseAccess = true } = {}) {
    if (input.path === '/deepoperation/workflow-catalog') {
      const id = input.body?.userId
      if (!input.token || !Number.isSafeInteger(id) || id < 1) throw new Error('请登录后同步工作流。')
      return this.withSessionLock(id, async () => {
        const currentKey = input.body.preferCurrent
          ? input.body.currentKey || (await this.ctx.credentials.resolve(credentialRef('DEEPIMAGE_NEWAPI_' + id)))?.value
          : undefined
        const { bearer, ...catalog } = await syncWorkflowAccount(this, input.token, id, currentKey)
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
        if (reuseAccess && !force && access?.id === id && this.readAccount?.()?.id === id && access.expiresAt > Date.now() + 30_000) {
          const rememberPassword = Boolean((await this.ctx.credentials.resolve(this.passwordRef(id)))?.value)
          return { success: true, reusedAccess: true, data: { user: { id }, access_token: access.token,
            access_expires_at: access.expiresAt / 1000, remember_password: rememberPassword } }
        }
        const result = await this.refreshSession(input, id, stored?.value)
        if (result?.success !== false && result?.data?.access_token && this.readAccount?.()?.id === id) {
          result.data.remember_password = Boolean((await this.ctx.credentials.resolve(this.passwordRef(id)))?.value)
          try { await this.refreshModelToken(id, result.data.access_token, force, result.recoveredLogin) }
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
    const authScope = refresh ? 'refresh:' + expectedId
      : input.path === '/api/user/login' ? 'login:' + input.body.username.trim().toLowerCase()
      : login && expectedId != null ? 'verify:' + expectedId : null
    if (refresh || login) {
      const now = Date.now()
      for (const [scope, until] of this.authCooldowns) if (until <= now) this.authCooldowns.delete(scope)
      const retryAt = this.authCooldowns.get(authScope)
      if (retryAt > now) throw this.authRateLimitError(retryAt)
      await this.sessionSecrets.prepare()
    }
    const post = input.body !== null
    const response = await this.fetchImpl(RELAY_ORIGIN + input.path, {
      method: post ? 'POST' : 'GET', redirect: 'error', signal: AbortSignal.timeout(30000),
      headers: { Accept: 'application/json', ...(input.token ? { Authorization: `Bearer ${input.token}` } : {}), ...(post ? { 'Content-Type': 'application/json' } : {}), ...(refreshCookie ? { Cookie: `new_api_refresh=${refreshCookie}`, Origin: RELAY_ORIGIN } : {}) },
      ...(post ? { body: JSON.stringify(refresh || logout ? {} : input.body) } : {}),
    })
    if (logout && (response.status === 401 || response.status === 403)) return { success: true }
    const sessionAuthenticated = input.token && input.path !== '/v1/models'
    if (response.status === 429) {
      const header = response.headers.get('retry-after')?.trim()
      const now = Date.now()
      const parsed = /^\d+$/.test(header || '') ? now + Number(header) * 1000 : Date.parse(header || '')
      const retryAt = Math.max(this.authCooldowns.get(authScope) || 0, Number.isFinite(parsed) ? Math.max(now + 1000, parsed) : now + 60_000)
      if (authScope) this.authCooldowns.set(authScope, retryAt)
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
