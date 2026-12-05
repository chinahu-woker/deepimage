const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const source = fs.readFileSync(require('node:path').join(__dirname, '../client.js'), 'utf8')
const syncVersion = Number(source.match(/const currentChatSyncVersion = (\d+)/)[1])
const start = source.indexOf('    function isExpiredNewApiSession(')
const end = source.indexOf('    let updateRemote', start)
assert.ok(start >= 0 && end > start)
function makeHarness(mode, initialAccount = { id: 42, username: 'tester', chatSyncVersion: syncVersion, catalogVersion: 7, chatRoutesManaged: true }) {
  let cursor = 0, effects = [], timers = [], state = [], calls = [], removeCount = 0, account = initialAccount, revision = 1, selfCalls = 0
  const loginRequest = Promise.withResolvers()
  const configurationRequest = Promise.withResolvers()
  const React = {
    Fragment: Symbol('fragment'), createElement: (type, props, ...children) => ({ type, props: props || {}, children }),
    useState(initial) { const i = cursor++; if (!(i in state)) state[i] = typeof initial === 'function' ? initial() : initial; return [state[i], value => { state[i] = typeof value === 'function' ? value(state[i]) : value }] },
    useRef(initial) { const i = cursor++; return state[i] ||= { current: initial } },
    useEffect(fn) { effects.push(fn) },
    useSyncExternalStore(_subscribe, getSnapshot) { return getSnapshot() },
  }
  const form = {
    subscribe() {},
    getSnapshot: () => ({ status: 'ready', writable: true, revision, value: { newApiAccount: account } }),
    async mutate(ops, expected) { if (expected !== revision) return false; account = ops[0].value; revision++; return true },
  }
  const modelForm = { subscribe() {}, getSnapshot: () => ({ status: 'ready', writable: true }) }
  const scope = {
    createDoHandwriting: require('../shared/do-handwriting.js').createDoHandwriting,
    currentChatSyncVersion: syncVersion, currentCatalogVersion: 7, Menu: 'menu', MenuItemButton: 'menuitem',
    React, h: React.createElement, createPortal: content => content, document: { body: {} }, form, modelForm, Date, Number, Array, Error, Promise, newApiBase: 'https://token.aikna.cn', setInterval: fn => { timers.push(fn); return timers.length }, clearInterval: () => {},
    newApiSession: mode === 'access-expired' ? { id: 42, token: 'old', expiresAt: Date.now() + 600000 } : null,
    newApiNotice: '', withNewApiLock: async fn => fn(), newApiAccount: user => ({ id: user.id, username: user.username }), formatNewApiBalance: () => 'balance',
    subscribeNewApiRemote() {}, newApiRemote: { deepImageNewApi: {} },
    async removeAccountChatRoutes() { removeCount++ },
    async configureNewApi(bundle, _form, _credentials, _modelForm, expectedId) {
      calls.push('sync:' + (expectedId ?? 'new'))
      if (mode !== 'configuration-failure') {
        account = { ...account, id: 42, username: 'tester', chatSyncVersion: syncVersion, catalogVersion: 7 }; revision++
        if (mode === 'pending-configuration') await configurationRequest.promise
        scope.newApiSession = { id: account.id, token: bundle.access_token, expiresAt: bundle.access_expires_at * 1000, catalogSynced: true, rememberPassword: bundle.remember_password === true }
        return { chats: 1, images: 1, videos: 1, audios: 1, workflowSummary: '' }
      }
      throw new Error('配置失败')
    },
    async newApiRequest(path) {
      calls.push(path)
      if (path === '/api/user/auth/forget') return { success: true }
      if (path === '/api/user/auth/logout') {
        if (mode === 'logout-failed') throw new Error('无法退出')
        return { success: true }
      }
      if (path === '/api/user/login') {
        if (mode === 'pending-login') return loginRequest.promise
        if (mode === 'configuration-failure' || mode === 'successful-login' || mode === 'pending-configuration') return { data: { user: { id: 42 }, access_token: 'session', access_expires_at: Date.now() / 1000 + 600 } }
        throw new Error('用户名或密码错误')
      }
      if (mode === 'expired' || mode === 'revoked') throw new Error('登录会话已失效，请重新登录。')
      if (mode === 'offline') throw new Error('网络不可用')
      if (path === '/api/user/auth/refresh') return { recoveredLogin: mode === 'password-recovered', data: { user: { id: 42 }, access_token: 'renewed', access_expires_at: Date.now() / 1000 + 600, remember_password: mode === 'auto-enabled' } }
      if (path === '/api/user/self') { if (mode === 'access-expired' && !selfCalls++) throw new Error('登录会话已失效，请重新登录。'); return { data: { id: 42, username: 'tester' } } }
      if (path === '/api/status') return { data: {} }
      throw new Error('Unexpected request')
    },
  }
  vm.runInNewContext(source.slice(start, end) + '\nglobalThis.Login = NewApiLogin; globalThis.Monitor = NewApiSessionMonitor; globalThis.notices = OperationNotices; globalThis.setGateway = value => { openPluginGateway = value }', scope)
  function render(background = false, props = {}) { cursor = 0; effects = []; return scope.Login({ form, credentials: {}, modelForm, modelReady: true, account, onBusyChange() {}, background, ...props }) }
  function renderMonitor() { cursor = 0; effects = []; return scope.Monitor({ form, credentials: {}, modelForm }) }
  return { scope, render, renderMonitor, completeLogin: loginRequest.resolve, completeConfiguration: configurationRequest.resolve, get effects() { return effects }, get calls() { return calls }, get timers() { return timers }, get account() { return account }, get revision() { return revision }, get removeCount() { return removeCount }, setMode(value) { mode = value } }
}
async function settle() { for (let i = 0; i < 10; i++) await new Promise(resolve => setImmediate(resolve)) }
function hasButton(tree, label) { if (!tree || typeof tree !== 'object') return false; return tree.type === 'button' && tree.props['aria-label'] === label || (tree.children || []).some(child => hasButton(child, label)) }
function logoutMenuItem(tree) {
  if (!tree || typeof tree !== 'object') return
  if (tree.type === 'menuitem' && tree.children.includes('退出登录')) return tree
  return tree.children.map(logoutMenuItem).find(Boolean)
}
const nodes = tree => !tree || typeof tree !== 'object' ? [] : [tree, ...(tree.children || []).flat(Infinity).flatMap(nodes)]
;(async () => {
  const signedOut = makeHarness('valid', null)
  assert.ok(!nodes(signedOut.render()).some(node => node.type?.name === 'InstallationConsent'), 'login/install page has no installation-statistics option')
  const older = makeHarness('valid', { id: 42, username: 'tester', chatSyncVersion: syncVersion - 1, catalogVersion: 7, chatRoutesManaged: true })
  older.render(true); older.effects.forEach(effect => effect()); await settle()
  assert.equal(older.calls.filter(call => call === 'sync:42').length, 1, 'a restored older login automatically resyncs once')
  assert.equal(older.account.chatSyncVersion, syncVersion)
  signedOut.renderMonitor(); signedOut.effects[0]()
  let navigated = false
  signedOut.scope.setGateway(() => { navigated = true })
  const loginAction = nodes(signedOut.scope.notices()).find(node => node.type === 'button' && node.children.includes('前往登录'))
  assert.ok(loginAction, 'a ready, signed-out account exposes global login navigation')
  loginAction.props.onClick()
  assert.equal(navigated, true)
  assert.equal(signedOut.scope.notices(), null)
  signedOut.renderMonitor(); signedOut.effects[0]()
  assert.equal(signedOut.scope.notices(), null, 'dismissed login prompts do not repeatedly interrupt the user')

  const pendingLogin = makeHarness('pending-login', null)
  let navigatedAfterLogin = 0
  const pendingView = pendingLogin.render(false, { onAuthenticated() { navigatedAfterLogin++ } })
  const pendingSubmit = pendingView.props.onSubmit({ preventDefault() {} })
  await pendingView.props.onSubmit({ preventDefault() {} })
  const authenticating = pendingLogin.render()
  assert.equal(authenticating.props['aria-busy'], true)
  assert.ok(nodes(authenticating).some(node => typeof node.type === 'function' && node.props.label === '正在登录…'))
  assert.ok(nodes(authenticating).some(node => node.props.className === 'dop-login-progress'), 'pending login has a prominent drawing over the form')
  assert.ok(nodes(authenticating).filter(node => node.type === 'input').every(node => node.props.disabled))
  assert.equal(pendingLogin.calls.filter(path => path === '/api/user/login').length, 1)
  pendingLogin.completeLogin({ data: { require_verification: true, flow_token: 'test', methods: [{ method: '2fa', available: true }] } })
  await pendingSubmit
  assert.equal(navigatedAfterLogin, 0, 'two-step challenge keeps the standalone login page open')
  const verifying = pendingLogin.render()
  assert.equal(verifying.props['aria-busy'], false)
  assert.equal(nodes(verifying).some(node => node.props.className === 'dop-login-progress'), false, 'remove loading when verification input is required')
  assert.ok(nodes(verifying).some(node => node.type === 'input' && node.props.autoComplete === 'one-time-code'))

  const manual = makeHarness('valid')
  assert.equal(manual.scope.notices(), null)
  logoutMenuItem(manual.render()).props.onSelect()
  await settle()
  assert.equal(manual.account, null)
  assert.ok(hasButton(manual.scope.notices(), '关闭通知：模型服务账户已退出'))
  const redirectedLogout = makeHarness('valid')
  let logoutNavigations = 0
  redirectedLogout.scope.setGateway(() => {
    assert.equal(redirectedLogout.account, null, 'commit sign-out before opening the login page')
    logoutNavigations++
  })
  logoutMenuItem(redirectedLogout.render()).props.onSelect(); await settle()
  assert.equal(logoutNavigations, 1, 'successful logout opens the standalone login page without another click')
  redirectedLogout.renderMonitor(); redirectedLogout.effects[0]()
  assert.equal(redirectedLogout.scope.notices(), null, 'the signed-out notice must not cover the opened login page')
  const failedLogout = makeHarness('logout-failed')
  failedLogout.scope.setGateway(() => { logoutNavigations++ })
  logoutMenuItem(failedLogout.render()).props.onSelect()
  await settle()
  assert.ok(hasButton(failedLogout.scope.notices(), '关闭通知：退出登录失败'))
  assert.equal(hasButton(failedLogout.scope.notices(), '关闭通知：模型服务账户已退出'), false)
  assert.equal(logoutNavigations, 1, 'a failed logout must remain on the current account')
  const expired = makeHarness('expired')
  const before = expired.render()
  assert.equal(hasButton(before, '重新登录'), false)
  expired.effects[0](); await settle()
  assert.equal(expired.account, null)
  assert.ok(expired.calls.includes('/api/user/auth/forget'))
  assert.equal(expired.removeCount, 1)
  const after = expired.render()
  assert.equal(after.type, 'form')
  assert.match(expired.scope.newApiNotice, /登录已失效/)
  assert.ok(hasButton(expired.scope.notices(), '关闭通知：账户登录已失效'))

  const offline = makeHarness('offline')
  offline.render(true); offline.effects[0](); offline.effects[1](); await settle()
  assert.equal(offline.account.id, 42)
  assert.equal(offline.scope.notices(), null)
  assert.equal(offline.calls.includes('/api/user/auth/forget'), false)
  offline.setMode('valid'); offline.timers[0](); await settle()
  assert.equal(offline.account.id, 42)
  assert.ok(offline.calls.includes('/api/user/self'))
  assert.equal(offline.calls.filter(call => call === 'sync:42').length, 1, 'the first successful restore must sync even with current schema versions')
  const syncedRevision = offline.revision
  offline.scope.newApiSession.expiresAt = 0
  offline.timers[0](); await settle()
  assert.equal(offline.revision, syncedRevision, 'ordinary access renewal must not rewrite the catalog')
  assert.ok(nodes(offline.render()).some(node => node.children.includes('已登录')), 'background recovery completes valid authentication')
  offline.setMode('revoked'); offline.timers[0](); await settle()
  assert.equal(offline.account, null, 'background validation detects revoked accounts with an unexpired access token')

  const recovery = makeHarness('valid')
  recovery.render(true); recovery.effects[0](); recovery.effects[1](); await settle()
  recovery.scope.newApiSession.expiresAt = 0
  recovery.setMode('password-recovered'); recovery.timers[0](); await settle()
  assert.equal(recovery.calls.filter(call => call === 'sync:42').length, 2, 'actual password recovery refreshes the model configuration')
  recovery.timers[0](); await settle()
  assert.equal(recovery.calls.filter(call => call === 'sync:42').length, 2)

  const stale = makeHarness('access-expired')
  stale.render(); stale.effects[0](); await settle()
  assert.equal(stale.account.id, 42)
  assert.equal(stale.scope.notices(), null)
  assert.equal(stale.calls.filter(path => path === '/api/user/self').length, 2)
  assert.ok(stale.calls.includes('/api/user/auth/refresh'))
  assert.equal(stale.calls.includes('/api/user/auth/forget'), false)

  const login = makeHarness('login-failure', null)
  const loginView = login.render(false, { onAuthenticated() { navigatedAfterLogin++ } })
  await loginView.props.onSubmit({ preventDefault() {} })
  assert.equal(login.account, null)
  assert.equal(navigatedAfterLogin, 0, 'failed authentication keeps the login form open')
  const failedConfiguration = makeHarness('configuration-failure', null)
  await failedConfiguration.render().props.onSubmit({ preventDefault() {} })
  assert.equal(failedConfiguration.account, null)
  assert.ok(failedConfiguration.calls.includes('/api/user/auth/forget'))
  const successful = makeHarness('successful-login', null)
  let loginBusy = false
  await successful.render(false, {
    onBusyChange(value) { loginBusy = value },
    onAuthenticated() {
      assert.equal(loginBusy, false, 'finish waiting before leaving the standalone page')
      assert.equal(successful.account.id, 42, 'commit the account before returning to the workspace')
      navigatedAfterLogin++
    },
  }).props.onSubmit({ preventDefault() {} })
  assert.equal(navigatedAfterLogin, 1)
  const configuring = makeHarness('pending-configuration', null)
  const configurationSubmit = configuring.render().props.onSubmit({ preventDefault() {} })
  await settle()
  const duringConfiguration = configuring.render()
  assert.equal(configuring.account.id, 42)
  assert.equal(duringConfiguration.type, 'form', 'keep the full login waiting view while model configuration is still pending')
  assert.ok(nodes(duringConfiguration).some(node => node.props.className === 'dop-login-progress'))
  configuring.completeConfiguration(); await configurationSubmit
  const remembered = makeHarness('auto-enabled')
  const request = {}
  remembered.render(false, { loginRequest: request }); remembered.effects.forEach(effect => effect()); await settle()
  remembered.render(false, { loginRequest: request }); remembered.effects.at(-1)()
  let rememberInput = nodes(remembered.render(false, { loginRequest: request })).find(node => node.type === 'input' && node.props.type === 'checkbox')
  assert.equal(rememberInput.props.checked, true, 'standalone reauthentication preserves saved automatic login after it loads')
  rememberInput.props.onChange({ target: { checked: false } })
  remembered.render(false, { loginRequest: request }); remembered.effects.at(-1)()
  rememberInput = nodes(remembered.render(false, { loginRequest: request })).find(node => node.type === 'input' && node.props.type === 'checkbox')
  assert.equal(rememberInput.props.checked, false, 'loading account preferences must not overwrite an explicit checkbox choice')
  remembered.setMode('configuration-failure')
  let reauthenticated = false
  const reauthProps = { loginRequest: request, onAuthenticated() { reauthenticated = true } }
  await remembered.render(false, reauthProps).props.onSubmit({ preventDefault() {} })
  assert.equal(reauthenticated, false, 'same-account login waits for model sync')
  assert.equal(remembered.account.id, 42)
  assert.equal(remembered.calls.includes('/api/user/auth/forget'), false)
  remembered.setMode('successful-login')
  await remembered.render(false, reauthProps).props.onSubmit({ preventDefault() {} })
  assert.equal(remembered.calls.at(-1), 'sync:42')
  assert.equal(reauthenticated, true)
  console.log('Automatic logout checks passed: expired, offline recovery, access renewal and failed login.')
})().catch(error => { console.error(error); process.exitCode = 1 })
