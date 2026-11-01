import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'
import { webcrypto } from 'node:crypto'

async function setup(options = {}) {
  let component, cursor = 0
  const effects = []
  const state = []
  const React = {
    Fragment: 'fragment',
    createElement: (type, props, ...children) => ({ type, props: props || {}, children: children.flat(Infinity).filter(child => child != null && child !== false) }),
    useState(initial) { const index = cursor++; if (!(index in state)) state[index] = initial; return [state[index], next => { state[index] = typeof next === 'function' ? next(state[index]) : next }] },
    useEffect(fn, deps) { if (options.effects && deps?.length === 2 && typeof deps[1] === 'number') effects.push(fn) },
    useSyncExternalStore(_subscribe, get) { return get() },
  }
  const snapshot = { status: 'ready', writable: true, revision: 1, value: { accounts: [], posts: [] } }
  const form = { subscribe() {}, getSnapshot: () => snapshot, async mutate(ops, revision) { if (revision !== snapshot.revision) return false; for (const op of ops) snapshot.value[op.path[0]] = op.value; snapshot.revision++; return true } }
  const ctx = { configForms: { get: () => form }, remote: { $mount: async () => {} }, inject(_names, fn) { if (options.remote) fn({ remote: { xiaohongshuPublisher: { request: options.remote } } }) }, slots: { inject(_name, f) { f() }, register(_config, value) { component = value } } }
  const context = { window: { __ModuleLoader__: { load({ factory }) { factory(() => React).apply(ctx) } }, confirm: () => true }, crypto: webcrypto, URL, navigator: { clipboard: { async writeText() {} } } }
  vm.runInNewContext(await readFile(new URL('../client.js', import.meta.url), 'utf8'), context)
  await Promise.resolve()
  const render = () => { cursor = 0; return component({ form }) }
  const find = (node, predicate) => { if (!node || typeof node !== 'object') return; if (predicate(node)) return node; for (const child of node.children || []) { const found = find(child, predicate); if (found) return found } }
  const text = node => typeof node === 'string' ? node : (node?.children || []).map(text).join('')
  const click = (tree, label) => { const node = find(tree, n => n.type === 'button' && text(n) === label); assert.ok(node, `button ${label}`); return node.props.onClick() }
  const input = (tree, label, value) => { const node = find(tree, n => n.type === 'label' && text(n).startsWith(label)); assert.ok(node, `field ${label}`); find(node, n => ['input', 'textarea', 'select'].includes(n.type)).props.onChange({ target: { value } }) }
  const submit = tree => find(tree, node => node.type === 'form').props.onSubmit({ preventDefault() {} })
  return { render, click, input, submit, snapshot, text, find, effects }
}

test('账号和草稿持久保存，关联草稿会阻止删除账号', async () => {
  const ui = await setup()
  ui.click(ui.render(), '账号管理'); ui.click(ui.render(), '添加账号')
  ui.input(ui.render(), '账号名称', '品牌账号'); await ui.submit(ui.render())
  assert.equal(ui.snapshot.value.accounts[0].name, '品牌账号')
  ui.click(ui.render(), '帖子草稿'); ui.click(ui.render(), '新建草稿')
  ui.input(ui.render(), '账号标签', ui.snapshot.value.accounts[0].id)
  ui.input(ui.render(), '标题', '第一篇笔记'); ui.input(ui.render(), '正文', '正文内容')
  await ui.submit(ui.render())
  assert.equal(ui.snapshot.value.posts[0].accountId, ui.snapshot.value.accounts[0].id)
  assert.equal(ui.snapshot.value.posts[0].body, '正文内容')
  ui.click(ui.render(), '账号管理'); await ui.click(ui.render(), '删除')
  assert.equal(ui.snapshot.value.accounts.length, 1)
  assert.match(ui.text(ui.render()), /仍有关联草稿/)
})

test('配置冲突时保留草稿输入并显示错误', async () => {
  const ui = await setup()
  ui.click(ui.render(), '新建草稿'); ui.input(ui.render(), '正文', '未保存的内容')
  ui.snapshot.revision++
  await ui.submit(ui.render())
  assert.equal(ui.snapshot.value.posts.length, 0)
  assert.match(ui.text(ui.render()), /保存失败/)
  assert.ok(ui.find(ui.render(), node => node.type === 'textarea' && node.props.value === '未保存的内容'))
})


test('点击账号查看所属主页，展示笔记及点赞并可返回', async () => {
  const calls = []
  const ui = await setup({ effects: true, remote: async input => {
    calls.push(input)
    return { ok: true, value: { profile: { userBasicInfo: { nickname: '创作者', redId: 'red-1' }, interactions: [{ name: '粉丝', count: '12' }], feeds: [{ id: 'note1', xsecToken: 'token', noteCard: { displayTitle: '第一篇', interactInfo: { likedCount: '9' } } }] } } }
  } })
  ui.snapshot.value.accounts = [{ id: 'one', name: '品牌账号' }]
  ui.click(ui.render(), '账号管理')
  ui.click(ui.render(), '品牌账号')
  ui.render(); ui.effects.at(-1)()
  await new Promise(resolve => setImmediate(resolve))
  const detail = ui.render()
  assert.equal(calls[0].accountId, 'one')
  assert.match(ui.text(detail), /创作者/)
  assert.match(ui.text(detail), /第一篇/)
  assert.match(ui.text(detail), /赞 9/)
  ui.click(detail, '← 返回账号管理')
  assert.match(ui.text(ui.render()), /品牌账号/)
})
