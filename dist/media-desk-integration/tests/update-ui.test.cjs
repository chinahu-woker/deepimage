const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const source = fs.readFileSync(require('node:path').join(__dirname, '../client.js'), 'utf8')
const start = source.indexOf('    let updateActivity =')
const end = source.indexOf('    function GeneratedImage(', start)
assert.ok(start >= 0 && end > start)

function createHarness() {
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
    React, h, Set, setTimeout, clearTimeout, document: {},
    updateRemote: undefined, updateRemoteListeners: new Set(), readPendingUpdate: () => null, writePendingUpdate() {},
    uninstallScheduled: false, updateOperationInProgress: false, updateManager: {},
    updateRequest: async input => {
      if (mode === 'offline') throw Error('离线')
      if (input.action === 'uninstall') { calls.push(input.action); return { scheduled: true } }
      if (mode === 'unconfigured') { if (input.action === 'check') throw Error('整合版更新源尚未配置'); return { version: '0.2.1', edition: 'integrated' } }
      return { version: '1.0.0', latest: '1.1.0', edition: 'newapi', available: true, notes: '<img onerror=bad()>\n新版说明', releaseUrl: 'https://github.com/chinahu-woker/deepimage/releases/tag/newapi-v1.1.0' }
    },
  }
  vm.runInNewContext(source.slice(start, end) + '\nObject.assign(globalThis, { UninstallPanel, UpdatePanel, UpdateProgress })', scope)
  function render(component, props = {}) { cursor = 0; effects = []; return scope[component](props) }
  return { scope, render, get effects() { return effects }, get calls() { return calls }, setMode(value) { mode = value } }
}
function nodes(node) { return node && typeof node === 'object' ? [node, ...(node.children || []).flatMap(nodes), ...nodes(node.props?.footer)] : [] }
function element(tree, type, label) { return nodes(tree).find(node => node.type === type && (!label || node.children.includes(label))) }
async function settle() { for (let i = 0; i < 6; i++) await new Promise(resolve => setImmediate(resolve)) }

;(async () => {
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
  assert.equal(element(tree, 'progress').props.value, undefined)
  assert.ok(element(tree, 'span', ' · 已下载 10.0 MB'))
  prepared({ version: '1.1.0', path: '/verified/update.tgz', enabled: true })
  await settle()
  tree = panelProgress()
  assert.equal(element(tree, 'progress').props.value, undefined)
  assert.ok(element(tree, 'span', '正在安装更新…'))
  installed({ ok: true, value: { application: 'applied' } })
  await update
  tree = updating.render('UpdatePanel')
  assert.equal(element(tree, updating.scope.UpdateProgress), undefined)
  assert.ok(element(tree, 'p', '已更新到 1.1.0。'))
  console.log('Update UI checks passed: uninstall, update notes, offline refresh and download-to-install progress.')
})().catch(error => { console.error(error); process.exitCode = 1 })
