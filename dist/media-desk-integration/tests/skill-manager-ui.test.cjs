const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

test('技能管理保留官网技能广场并能打开刚导出的技能', async t => {
  const source = fs.readFileSync(path.join(__dirname, '../client.js'), 'utf8')
  const start = source.indexOf('    function SkillManager(')
  const end = source.indexOf('    function createIntegratedHome(', start)
  assert.ok(start >= 0 && end > start)
  const state = [], effects = [], calls = []
  let cursor = 0
  const React = {
    Fragment: Symbol('fragment'),
    useState(initial) { const i = cursor++; if (!(i in state)) state[i] = initial; return [state[i], v => { state[i] = typeof v === 'function' ? v(state[i]) : v }] },
    useRef(initial) { const i = cursor++; if (!(i in state)) state[i] = { current: initial }; return state[i] },
    useEffect(fn) { effects.push(fn) },
  }
  const h = (type, props, ...children) => ({ type, props: props || {}, children: children.flat(Infinity).filter(x => x !== false && x != null) })
  const scope = {
    React, h, help: (label, text) => h('button', { 'aria-label': label + '说明', title: text }, '?'), SkillPreview: () => null, skillsRemote: { deepOperationSkills: {} }, skillsRemoteListeners: new Set(), officialSkillsRemote: null, officialSkillsRemoteListeners: new Set(),
    async skillRequest(input) {
      calls.push(['hub', input])
      if (input.action === 'list') return [{ name: 'deepoperation-douyin', description: '抖音创作', source: 'runtime' }]
      if (input.action === 'get') return { name: input.name, description: '从创作风格导出', content: '镜头说明' }
    },
    async officialSkillsRequest(input) {
      calls.push(['official', input])
      if (input.action === 'list') return [{ slug: 'own-skill', title: '官网技能示例', summary: '介绍', version: '1.0.0' }]
      return { slug: 'own-skill' }
    },
    encodeURIComponent,
  }
  vm.runInNewContext(source.slice(start, end) + '\nglobalThis.SkillManager = SkillManager', scope)
  const render = (props = {}) => { cursor = 0; effects.length = 0; return scope.SkillManager({ artwork: { 'deepoperation-douyin': 'data:image/jpeg;base64,example' }, ...props }) }
  const nodes = node => node && typeof node === 'object' ? [node, ...(node.children || []).flatMap(nodes)] : []
  const text = node => typeof node === 'string' ? node : (node?.children || []).map(text).join('')
  const button = (tree, name) => nodes(tree).find(node => node.type === 'button' && text(node) === name)
  const settle = async () => { for (let i = 0; i < 5; i++) await new Promise(resolve => setImmediate(resolve)) }
  let cleanup
  const activate = async props => {
    cleanup?.()
    render(props)
    cleanup = effects[0]()
    await settle()
  }
  await t.test('技能广场仅从官网读取和安装技能', async () => {
    await activate()
    assert.equal(nodes(render()).find(node => node.type === scope.SkillPreview).props.src, 'data:image/jpeg;base64,example')
    button(render(), '技能广场').props.onClick()
    await settle()
    const tree = render()
    assert.ok(text(tree).includes('官网技能示例'))
    await button(tree, '下载技能').props.onClick()
    assert.ok(calls.some(([source, input]) => source === 'official' && input.action === 'install' && input.slug === 'own-skill'))
    assert.equal(button(render(), 'SkillHub'), undefined)
    assert.ok(!calls.some(([source, input]) => source === 'hub' && ['search', 'install'].includes(input.action)))
  })
  await t.test('导出后刷新列表并打开技能，切换标签不重复打开详情', async () => {
    const reveal = { name: 'exported-style' }
    const callsBefore = calls.length
    await activate({ active: false, reveal })
    assert.equal(calls.length, callsBefore)
    await activate({ reveal })
    assert.deepEqual(calls.slice(callsBefore).map(([, input]) => input.action), ['list', 'get'])
    assert.equal(calls.at(-1)[1].name, reveal.name)
    let tree = render({ reveal })
    assert.ok(nodes(tree).some(node => node.type === 'pre' && text(node) === '镜头说明'))
    button(tree, '关闭详情').props.onClick()
    tree = render({ reveal })
    assert.equal(button(tree, '已安装').props['aria-pressed'], true)
    await activate({ active: false, reveal })
    await activate({ reveal })
    assert.equal(button(render({ reveal }), '关闭详情'), undefined)
    assert.equal(calls.filter(([, input]) => input.action === 'get').length, 1)
    await activate({ reveal: { ...reveal } })
    assert.equal(calls.filter(([, input]) => input.action === 'get').length, 2)
    cleanup?.()
  })
})
