const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const source = fs.readFileSync(require('node:path').join(__dirname, '../client.js'), 'utf8')
const start = source.indexOf('    const updatePendingKey =')
const end = source.indexOf('    function GeneratedImage(', start)
assert.ok(start >= 0 && end > start)
const notices = source.slice(source.indexOf('    const operationNoticeListeners'), source.indexOf('    async function ensureChatTimeouts'))

function createHarness(storage = new Map()) {
  let cursor = 0, state = [], effects = [], calls = [], mode = 'error'
  const React = {
    Fragment: 'fragment',
    useState(initial) { const index = cursor++; if (!(index in state)) state[index] = typeof initial === 'function' ? initial() : initial; return [state[index], value => { state[index] = typeof value === 'function' ? value(state[index]) : value }] },
    useRef(initial) { const index = cursor++; if (!(index in state)) state[index] = { current: initial }; return state[index] },
    useEffect(fn) { effects.push(fn) },
    useSyncExternalStore(_subscribe, getSnapshot) { return getSnapshot() },
  }
  const h = (type, props, ...children) => ({ type, props: props || {}, children })
  const scope = {
    DoHandwriting: function DoHandwriting() {},
    React, h, Set, setTimeout: (fn, ms) => { const timer = setTimeout(fn, ms); timer.unref(); return timer }, clearTimeout, document: new EventTarget(), createPortal: node => node,
    localStorage: { getItem: key => storage.get(key) || null, setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key) },
    sessionStorage: { getItem: () => null, removeItem() {} },
    updateRemote: undefined, updateRemoteListeners: new Set(),
    uninstallScheduled: false, updateOperationInProgress: false, updateManager: {},
    updateRequest: async input => {
      if (mode === 'offline') throw Error('离线')
      if (input.action === 'uninstall') { calls.push(input.action); return { scheduled: true } }
      if (mode === 'unconfigured') { if (input.action === 'check') throw Error('整合版更新源尚未配置'); return { version: '0.2.1', edition: 'integrated' } }
      return { version: '1.0.0', latest: '1.1.0', edition: 'newapi', available: true, notes: '<img onerror=bad()>\n新版说明', releaseUrl: 'https://github.com/chinahu-woker/deepimage/releases/tag/newapi-v1.1.0' }
    },
  }
  vm.runInNewContext(notices + source.slice(start, end) + '\nObject.assign(globalThis, { UninstallPanel, UpdatePanel, UpdateProgress, OperationNotices })', scope)
  function render(component, props = {}) { cursor = 0; effects = []; return scope[component](props) }
  return { scope, render, get effects() { return effects }, get calls() { return calls }, setMode(value) { mode = value } }
}
function nodes(node) { return node && typeof node === 'object' ? [node, ...(node.children || []).flatMap(nodes), ...nodes(node.props?.footer)] : [] }
function element(tree, type, label) { return nodes(tree).find(node => node.type === type && (!label || node.children.includes(label))) }
async function settle() { for (let i = 0; i < 6; i++) await new Promise(resolve => setImmediate(resolve)) }

;(async () => {
  const shell = createHarness()
  let clock = 1, tick, latest = '1.1.0', offline = true
  const seen = new Set(), checked = []
  shell.scope.Date = { now: () => clock }
  shell.scope.setInterval = fn => { tick = fn; return 1 }
  shell.scope.clearInterval = () => { tick = null }
  shell.scope.document.hidden = true
  shell.scope.updateRemote = { deepImageUpdate: {} }
  shell.scope.updateRequest = async input => {
    if (input.action === 'status') return { version: '1.0.0' }
    if (input.action === 'check') {
      checked.push(clock)
      if (offline) throw Error('offline')
      return { available: true, version: '1.0.0', latest }
    }
    assert.equal(input.action, 'claimNotice')
    const claimed = !seen.has(input.version)
    seen.add(input.version)
    return { claimed }
  }
  assert.equal(shell.render('OperationNotices'), null)
  const stopWatching = shell.effects[0]()
  assert.equal(checked.length, 0)
  shell.scope.document.hidden = false
  shell.scope.document.dispatchEvent(new Event('visibilitychange'))
  await settle()
  assert.equal(shell.render('OperationNotices'), null)
  offline = false
  clock += 5 * 60_000
  await tick()
  const first = shell.render('OperationNotices')
  assert.ok(element(first, 'strong', 'deepOperation 1.1.0 可更新'))
  element(first, 'button', '×').props.onClick()
  clock += 4 * 60 * 60_000
  await tick()
  assert.equal(shell.render('OperationNotices'), null)
  shell.render('UpdatePanel')
  const panelCleanups = shell.effects.map(effect => effect())
  await settle()
  assert.ok(element(shell.render('UpdatePanel'), 'button', '更新到 1.1.0'))
  latest = '1.2.0'
  clock += 4 * 60 * 60_000
  await tick()
  assert.ok(element(shell.render('OperationNotices'), 'strong', 'deepOperation 1.2.0 可更新'))
  assert.ok(element(shell.render('UpdatePanel'), 'button', '更新到 1.2.0'), 'a previously opened management page offers the newly announced version')
  for (const cleanup of panelCleanups) cleanup?.()
  stopWatching()
  assert.equal(tick, null)
  assert.equal(shell.scope.updateRemoteListeners.size, 0)

  const h = createHarness()
  let tree = h.render('UninstallPanel', { locked: true })
  assert.equal(element(tree, 'button', '卸载插件').props.disabled, true)
  element(h.render('UninstallPanel', { lockedRef: { current: true } }), 'button', '卸载插件').props.onClick()
  assert.equal(element(h.render('UninstallPanel'), 'button', '确认卸载'), undefined)
  tree = h.render('UninstallPanel')
  element(tree, 'button', '卸载插件').props.onClick()
  element(h.render('UninstallPanel'), 'button', '取消').props.onClick()
  assert.deepEqual(h.calls, [])
  element(h.render('UninstallPanel'), 'button', '卸载插件').props.onClick()
  await element(h.render('UninstallPanel'), 'button', '确认卸载').props.onClick()
  assert.deepEqual(h.calls, ['uninstall'])
  assert.equal(element(h.render('UninstallPanel'), 'button', '卸载插件').props.disabled, true)
  assert.ok(element(h.render('UninstallPanel'), 'p', '请完全退出 Harness，退出后将自动卸载和清理。请等卸载完成后再打开。'))

  const u = createHarness()
  u.render('UpdatePanel')
  u.effects.forEach(fn => fn())
  assert.equal(u.scope.updateRemoteListeners.size, 1)
  u.scope.updateRemote = { deepImageUpdate: {} }
  for (const listener of u.scope.updateRemoteListeners) listener()
  await settle()
  tree = u.render('UpdatePanel')
  assert.equal(element(tree, 'pre').children[0], '<img onerror=bad()>\n新版说明')
  assert.ok(element(tree, 'button', '更新到 1.1.0'))
  u.setMode('offline')
  // A fresh failed check leaves previously retrieved notes visible.
  for (const listener of u.scope.updateRemoteListeners) listener()
  await settle()
  tree = u.render('UpdatePanel')
  assert.equal(element(tree, 'pre').children[0], '<img onerror=bad()>\n新版说明')
  assert.ok(element(tree, 'p', '离线'))
  const missing = createHarness()
  missing.setMode('unconfigured')
  missing.scope.updateRemote = { deepImageUpdate: {} }
  missing.render('UpdatePanel'); missing.effects.forEach(fn => fn())
  await settle()
  tree = missing.render('UpdatePanel')
  assert.ok(element(tree, 'p', '整合版更新源尚未配置'))
  assert.ok(nodes(tree).some(node => node.type === 'p' && node.children.includes('当前 0.2.1 · 整合版')))
  assert.ok(!element(tree, 'pre'))

  const updating = createHarness()
  const checkRelease = updating.scope.updateRequest
  let prepared, installed
  updating.scope.updateRemote = { deepImageUpdate: {} }
  updating.scope.updateRequest = input => {
    if (input.action === 'prepare') return new Promise(resolve => { prepared = resolve })
    if (input.action === 'progress') return Promise.resolve({ progress: { version: '1.1.0', stage: 'downloading', received: 10_000_000, total: 40_000_000 } })
    return checkRelease(input)
  }
  updating.scope.updateManager.installBundle = () => new Promise(resolve => { installed = resolve })
  updating.render('UpdatePanel'); updating.effects.forEach(fn => fn())
  await settle()
  const update = element(updating.render('UpdatePanel'), 'button', '更新到 1.1.0').props.onClick()
  await settle()
  const panelProgress = () => {
    const panel = updating.render('UpdatePanel')
    assert.equal(element(panel, 'button', '更新到 1.1.0').props.disabled, true)
    return updating.render('UpdateProgress', element(panel, updating.scope.UpdateProgress).props)
  }
  tree = panelProgress()
  assert.equal(element(tree, 'progress').props.value, 25)
  assert.ok(element(tree, 'span', ' · 25%（10.0 MB / 40.0 MB）'))
  tree = updating.render('UpdateProgress', { progress: { stage: 'downloading', received: 10_000_000 } })
  assert.equal(element(tree, 'progress'), undefined)
  assert.ok(element(tree, 'span', ' · 已下载 10.0 MB'))
  prepared({ version: '1.1.0', path: '/verified/update.tgz', enabled: true })
  await settle()
  tree = panelProgress()
  assert.equal(element(tree, 'progress'), undefined)
  assert.ok(nodes(tree).some(node => node.props.label === '正在安装更新…'))
  installed({ ok: true, value: { application: 'applied' } })
  await update
  tree = updating.render('UpdatePanel')
  assert.equal(element(tree, updating.scope.UpdateProgress), undefined)
  assert.ok(element(tree, 'p', '已更新到 1.1.0。'))
  assert.ok(element(updating.render('OperationNotices'), 'strong', '插件更新成功'), 'success must be visible outside the settings panel')

  const storage = new Map([['deepimage-update-pending', JSON.stringify({ version: '1.1.0', scheduled: true, id: 'attempt-1' })]])
  const restarted = createHarness(storage)
  restarted.scope.updateRemote = { deepImageUpdate: {} }
  restarted.scope.setInterval = () => 1
  restarted.scope.clearInterval = () => {}
  restarted.scope.updateRequest = async input => input.action === 'status'
    ? { version: '1.0.0', updateState: { id: 'attempt-1', version: '1.1.0', stage: 'failed', message: '更新未完成，已恢复更新前的插件安装。', logPath: 'C:\\updates\\update.log' } }
    : { version: '1.0.0', available: false }
  restarted.render('OperationNotices')
  const stopRecovery = restarted.effects[0]()
  await settle()
  const failureNotice = restarted.render('OperationNotices')
  assert.ok(element(failureNotice, 'strong', '插件更新失败'))
  assert.ok(nodes(failureNotice).some(node => node.type === 'p' && String(node.children[0]).includes('C:\\updates\\update.log')))
  assert.equal(storage.has('deepimage-update-pending'), false, 'the failed attempt is resolved after restart')
  stopRecovery()

  // A successful host restart can be detected even when the old UI lost the install response.
  const successStorage = new Map([['deepimage-update-pending', JSON.stringify({ version: '1.1.0' })]])
  const recovered = createHarness(successStorage)
  recovered.scope.updateRemote = { deepImageUpdate: {} }
  recovered.scope.updateRequest = async () => ({ version: '1.1.0', available: false })
  recovered.render('UpdatePanel')
  const recoverCleanups = recovered.effects.map(effect => effect())
  await settle()
  assert.ok(element(recovered.render('OperationNotices'), 'strong', '插件更新成功'))
  assert.equal(successStorage.has('deepimage-update-pending'), false)
  for (const cleanup of recoverCleanups) cleanup?.()

  const transport = createHarness()
  transport.scope.updateRemote = { deepImageUpdate: {} }
  const transportRequest = transport.scope.updateRequest
  transport.scope.updateRequest = async input => input.action === 'prepare' ? { version: '1.1.0', path: '/verified/update.tgz' } : transportRequest(input)
  transport.scope.updateManager.installBundle = async () => { throw new Error('connection closed during reload') }
  transport.render('UpdatePanel'); const transportCleanups = transport.effects.map(effect => effect())
  await settle()
  await element(transport.render('UpdatePanel'), 'button', '更新到 1.1.0').props.onClick()
  assert.ok(element(transport.render('OperationNotices'), 'strong', '更新结果待确认'), 'a reload disconnect must not lose the pending attempt or falsely claim failure')
  for (const cleanup of transportCleanups) cleanup?.()
  console.log('Update UI checks passed: uninstall, update notes, offline refresh and download-to-install progress.')
})().catch(error => { console.error(error); process.exitCode = 1 })
