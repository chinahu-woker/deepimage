const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const source = fs.readFileSync(require('node:path').join(__dirname, '../client.js'), 'utf8')
const start = source.indexOf('    function UninstallPanel(')
const end = source.indexOf('    function GeneratedImage(', start)
assert.ok(start >= 0 && end > start)

function createHarness() {
  let cursor = 0, state = [], effects = [], calls = [], mode = 'error'
  const React = {
    Fragment: 'fragment',
    useState(initial) { const index = cursor++; if (!(index in state)) state[index] = typeof initial === 'function' ? initial() : initial; return [state[index], value => { state[index] = typeof value === 'function' ? value(state[index]) : value }] },
    useRef(initial) { const index = cursor++; if (!(index in state)) state[index] = { current: initial }; return state[index] },
    useEffect(fn) { effects.push(fn) },
  }
  const h = (type, props, ...children) => ({ type, props: props || {}, children })
  const scope = {
    React, h, Set, setTimeout, clearTimeout, document: {},
    updateRemote: undefined, updateRemoteListeners: new Set(), readPendingUpdate: () => null, writePendingUpdate() {},
    pluginNavigation: { openBundle(name) { calls.push(name) } }, closeTopModal() { calls.push('close-settings') }, updateManager: {},
    updateRequest: async () => { if (mode === 'offline') throw Error('离线'); return { version: '1.0.0', latest: '1.1.0', edition: 'newapi', available: true, notes: '<img onerror=bad()>\n新版说明', releaseUrl: 'https://github.com/chinahu-woker/deepimage/releases/tag/newapi-v1.1.0' } },
  }
  vm.runInNewContext(source.slice(start, end) + '\nglobalThis.UninstallPanel = UninstallPanel; globalThis.UpdatePanel = UpdatePanel', scope)
  function render(component, props = {}) { cursor = 0; effects = []; return scope[component](props) }
  return { scope, render, get effects() { return effects }, get calls() { return calls }, setMode(value) { mode = value } }
}
function nodes(node) { return node && typeof node === 'object' ? [node, ...(node.children || []).flatMap(nodes), ...nodes(node.props?.footer)] : [] }
function element(tree, type, label) { return nodes(tree).find(node => node.type === type && (!label || node.children.includes(label))) }
async function settle() { for (let i = 0; i < 6; i++) await new Promise(resolve => setImmediate(resolve)) }

;(async () => {
  const h = createHarness()
  let tree = h.render('UninstallPanel')
  element(tree, 'button', '卸载插件').props.onClick()
  assert.deepEqual(h.calls, ['dsh-media-generation', 'close-settings'])
  tree = h.render('UninstallPanel', { locked: true })
  assert.equal(element(tree, 'button', '卸载插件').props.disabled, true)
  element(tree, 'button', '卸载插件').props.onClick()
  assert.equal(h.calls.length, 2)
  element(h.render('UninstallPanel', { lockedRef: { current: true } }), 'button', '卸载插件').props.onClick()
  assert.equal(h.calls.length, 2)
  h.scope.pluginNavigation = undefined
  element(h.render('UninstallPanel'), 'button', '卸载插件').props.onClick()
  assert.ok(element(h.render('UninstallPanel'), 'p', '请关闭设置，在左侧「插件」中选择 deepOperation 并卸载。'))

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
  console.log('Update UI checks passed: uninstall navigation, operation lock, notes and offline refresh.')
})().catch(error => { console.error(error); process.exitCode = 1 })
