const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { execFileSync } = require('node:child_process')

const root = process.env.DEEPOPERATION_TEST_ROOT || path.join(__dirname, '..')
const clientPath = path.join(root, 'client.integrated.js')
const before = fs.readFileSync(clientPath, 'utf8')
if (!process.env.DEEPOPERATION_TEST_ROOT) execFileSync(process.execPath, [path.join(root, 'scripts/build-integrated-client.mjs')])
assert.equal(fs.readFileSync(clientPath, 'utf8'), before, 'integrated client must match both sources')
let registration
const context = { window: { __ModuleLoader__: { load(value) { registration = value } } } }
vm.runInNewContext(before, context)
assert.equal(registration.id, 'dsh-media-generation')
let cursor = 0
const state = []
const React = {
  Fragment: 'fragment',
  forwardRef: render => render,
  createElement: (type, props, ...children) => ({ type, props: props || {}, children: children.flat(Infinity).filter(value => value != null && value !== false) }),
  useState(initial) { const index = cursor++; if (!(index in state)) state[index] = initial; return [state[index], next => { state[index] = typeof next === 'function' ? next(state[index]) : next }] },
  useEffect() {},
  useRef(initial) { return { current: initial } },
  useSyncExternalStore(_subscribe, get) { return get() },
}
const component = registration.factory(name => name === 'react' ? React : {})
const sections = []; const sectionComponents = {}; const formNames = []
const ctx = {
  configForms: { get(name) { formNames.push(name); return {} } },
  remote: { credentials: {}, $mount: async () => {} },
  inject() {}, effect() {},
  slots: { inject(_name, callback) { callback() }, register(options, render) { sections.push(options.id); sectionComponents[options.id] = render } },
}
component.apply(ctx)
assert.ok(sections.includes('media-generation'))
assert.ok(!sections.includes('xiaohongshu-workspace'), 'integrated version has one settings entry')
assert.ok(formNames.includes('tool-media-generation'))
assert.ok(formNames.includes('xiaohongshu-workspace'))
const form = { subscribe() {}, getSnapshot() { return { status: 'ready', writable: true, value: { accounts: [], posts: [] } } } }
const render = () => { cursor = 0; return sectionComponents['media-generation']({ form }) }
const nodes = node => node && typeof node === 'object' ? [node, ...(node.children || []).flatMap(nodes)] : []
const gatewayCard = nodes(render()).find(node => node.type === 'button' && nodes(node).some(child => child.type === 'strong' && child.children.includes('模型配置')))
assert.ok(gatewayCard, 'integrated settings exposes gateway card')
gatewayCard.props.onClick()
assert.ok(nodes(render()).some(node => typeof node.type === 'function' && node.props.title === '模型配置' && node.props.showManagement === false))
nodes(render()).find(node => node.type === 'button' && node.children.includes('← 返回 deepOperation')).props.onClick()
const workspaceCard = nodes(render()).find(node => node.type === 'button' && nodes(node).some(child => child.type === 'strong' && child.children.includes('创作工作台')))
assert.equal(workspaceCard, undefined, 'Tools does not repeat the workspace entry')
const mobileCard = nodes(render()).find(node => node.type === 'button' && nodes(node).some(child => child.type === 'strong' && child.children.includes('手机绑定')))
assert.ok(mobileCard, 'mobile binding is part of the existing integrated home')
mobileCard.props.onClick()
assert.ok(nodes(render()).some(node => typeof node.type === 'function' && node.props.mediaForm === form), 'mobile binding uses the existing account configuration')
nodes(render()).find(node => node.type === 'button' && node.children.includes('← 返回 deepOperation')).props.onClick()
const managementCard = nodes(render()).find(node => node.type === 'button' && nodes(node).some(child => child.type === 'strong' && child.children.includes('插件管理')))
assert.ok(managementCard, 'integrated settings exposes one management card')
managementCard.props.onClick()
const management = nodes(render()).find(node => node.props.className === 'operation-management' && node.props.hidden === false)
const updaterElement = management && nodes(management).find(node => typeof node.type === 'function')
assert.ok(updaterElement, 'management card opens the shared updater and uninstall panel')
console.log('Integrated Tools exposes gateway, mobile pairing and plugin management without a duplicate workspace card.')
