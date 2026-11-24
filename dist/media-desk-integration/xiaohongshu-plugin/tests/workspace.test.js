import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'
import { webcrypto } from 'node:crypto'

async function setup(options = {}) {
  let component, cursor = 0
  const effects = []
  const timers = []
  const state = []
  const React = {
    Fragment: 'fragment',
    createElement: (type, props, ...children) => ({ type, props: props || {}, children: children.flat(Infinity).filter(child => child != null && child !== false) }),
    useState(initial) { const index = cursor++; if (!(index in state)) state[index] = typeof initial === 'function' ? initial() : initial; return [state[index], next => { state[index] = typeof next === 'function' ? next(state[index]) : next }] },
    useEffect(fn, deps) { if (options.effects && (options.effectFilter ? options.effectFilter(deps) : deps?.length === 2 && typeof deps[1] === 'number')) effects.push(fn) },
    useRef(initial) { const index = cursor++; if (!(index in state)) state[index] = { current: initial }; return state[index] },
    useSyncExternalStore(_subscribe, get) { return get() },
  }
  const snapshot = { status: 'ready', writable: true, revision: 1, value: { accounts: [], posts: [] } }
  const form = { subscribe() {}, getSnapshot: () => snapshot, async mutate(ops, revision) { if (revision !== snapshot.revision) return false; for (const op of ops) snapshot.value[op.path[0]] = op.value; snapshot.revision++; return true } }
  const ctx = { configForms: { get: () => form }, remote: { $mount: async () => {} }, inject(_names, fn) { if (options.remote) fn({ remote: { xiaohongshuPublisher: { request: options.remote } } }) }, slots: { inject(_name, f) { f() }, register(_config, value) { component = value } } }
  const context = { window: { __ModuleLoader__: { load({ factory }) { const plugin = factory(() => React); plugin.apply(ctx); if (!options.unified) component = plugin.PlatformWorkspace } }, confirm: () => true }, crypto: webcrypto, URL, setInterval: (fn, ms) => { timers.push({ fn, ms }); return timers.length }, clearInterval: () => {}, navigator: { clipboard: { async writeText() {} } } }
  vm.runInNewContext(await readFile(new URL('../client.js', import.meta.url), 'utf8'), context)
  await Promise.resolve()
  const render = (props = {}) => { cursor = 0; return component({ form, ...props }) }
  const renderChild = (node, reset = true) => { if (reset) { state.length = 0; effects.length = 0 }; cursor = 0; return node.type(node.props) }
  const find = (node, predicate) => { if (!node || typeof node !== 'object') return; if (predicate(node)) return node; for (const child of node.children || []) { const found = find(child, predicate); if (found) return found } }
  const text = node => typeof node === 'string' ? node : (node?.children || []).map(text).join('')
  const click = (tree, label) => { const node = find(tree, n => n.type === 'button' && text(n) === label); assert.ok(node, `button ${label}`); return node.props.onClick({ stopPropagation() {} }) }
  const input = (tree, label, value) => { const node = find(tree, n => n.type === 'label' && text(n).startsWith(label)); assert.ok(node, `field ${label}`); find(node, n => ['input', 'textarea', 'select'].includes(n.type)).props.onChange({ target: { value } }) }
  const submit = tree => find(tree, node => node.type === 'form').props.onSubmit({ preventDefault() {} })
  return { render, renderChild, click, input, submit, snapshot, text, find, effects, timers }
}

test('账号删除会解除草稿绑定并保留正文', async () => {
  const calls = []
  const ui = await setup({ remote: async input => { calls.push(input.action); return { ok: true, value: {} } } })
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
  assert.deepEqual(calls, ['forget'])
  assert.equal(ui.snapshot.value.accounts.length, 0)
  assert.equal(ui.snapshot.value.posts.length, 1)
  assert.equal(ui.snapshot.value.posts[0].accountId, '')
  assert.equal(ui.snapshot.value.posts[0].body, '正文内容')
})

test('账号管理可删除有关联发布记录的抖音账号，同时保留草稿和发布状态', async () => {
  const calls = []
  const ui = await setup({ unified: true, remote: async input => { calls.push(input.action); return { ok: true, value: {} } } })
  ui.snapshot.value.douyinAccounts = [{ id: 'test', name: '抖音账号' }]
  ui.snapshot.value.douyinPosts = [
    { id: 'draft', accountId: 'test', title: '仍可编辑', status: 'failed' },
    { id: 'submitted', accountId: 'test', title: '待确认', status: 'unknown' },
    { id: 'published', accountId: 'test', title: '历史记录', status: 'published' },
  ]
  const render = () => ui.render({ mode: 'accounts' })
  ui.click(render(), '管理')
  await ui.click(render(), '删除账号')
  assert.deepEqual(calls, ['douyinForget'])
  assert.equal(ui.snapshot.value.douyinAccounts.length, 0)
  assert.equal(ui.snapshot.value.douyinPosts.length, 3)
  assert.equal(ui.snapshot.value.douyinPosts[0].accountId, '')
  assert.equal(ui.snapshot.value.douyinPosts[1].status, 'unknown')
  assert.equal(ui.snapshot.value.douyinPosts[1].accountId, 'test')
  assert.equal(ui.snapshot.value.douyinPosts[2].status, 'published')
  assert.match(ui.text(render()), /账号已删除/)
})

test('排期和正在提交的任务会阻止删除，不清除账号会话', async () => {
  const calls = []
  const ui = await setup({ unified: true, remote: async input => { calls.push(input.action); return { ok: true, value: {} } } })
  ui.snapshot.value.accounts = [{ id: 'test', name: '小红书账号' }]
  const render = () => ui.render({ mode: 'accounts' })
  ui.click(render(), '管理')
  for (const status of ['scheduled', 'preparing', 'publishing']) {
    ui.snapshot.value.posts = [{ id: 'job', accountId: 'test', status }]
    await ui.click(render(), '删除账号')
    assert.equal(ui.snapshot.value.accounts.length, 1)
    assert.match(ui.text(render()), /取消排期，或等待提交完成/)
  }
  assert.deepEqual(calls, [])
})

test('清理会话期间新增排期时保留账号与任务', async () => {
  let finish
  const ui = await setup({ unified: true, remote: () => new Promise(resolve => { finish = resolve }) })
  ui.snapshot.value.accounts = [{ id: 'test', name: '小红书账号' }]
  const render = () => ui.render({ mode: 'accounts' })
  ui.click(render(), '管理')
  const deleting = ui.click(render(), '删除账号')
  ui.snapshot.value.posts = [{ id: 'job', accountId: 'test', status: 'scheduled' }]
  ui.snapshot.revision++
  finish({ ok: true, value: {} })
  await deleting
  assert.equal(ui.snapshot.value.accounts.length, 1)
  assert.equal(ui.snapshot.value.posts[0].status, 'scheduled')
  assert.equal(ui.snapshot.value.posts[0].accountId, 'test')
  assert.match(ui.text(render()), /取消排期，或等待提交完成/)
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

test('小红书登录等待环境配置时显示不确定进度，结束后显示结果', async () => {
  for (const failure of [false, true]) {
    let finish
    const ui = await setup({ remote: () => new Promise(resolve => { finish = resolve }) })
    ui.snapshot.value.accounts = [{ id: 'test', name: '测试账号' }]
    const operation = ui.click(ui.render({ initialTab: 'accounts' }), '登录')
    let tree = ui.render({ initialTab: 'accounts' })
    const progress = ui.find(tree, node => node.type === 'progress')
    assert.ok(progress)
    assert.equal(progress.props['aria-label'], '正在配置环境')
    assert.equal(progress.props.value, undefined)
    assert.match(ui.text(tree), /正在配置环境/)
    finish(failure ? { ok: false, error: { message: '环境配置失败' } } : { ok: true, value: { message: '已连接' } })
    await operation
    tree = ui.render({ initialTab: 'accounts' })
    assert.equal(ui.find(tree, node => node.type === 'progress'), undefined)
    assert.match(ui.text(tree), failure ? /环境配置失败/ : /已连接/)
  }
})

test('切换媒体平台时保留未保存的草稿输入', async () => {
  const ui = await setup()
  ui.click(ui.render(), '新建草稿')
  ui.input(ui.render(), '标题', '未保存的标题')
  const select = tree => ui.find(tree, node => node.type === 'select' && node.props.id === 'creator-platform')
  select(ui.render()).props.onChange({ target: { value: 'douyin' } })
  assert.equal(select(ui.render()).props.value, 'douyin')
  select(ui.render()).props.onChange({ target: { value: 'xiaohongshu' } })
  assert.ok(ui.find(ui.render(), node => node.type === 'input' && node.props.value === '未保存的标题'))
})

test('统一列表显示全部平台、支持筛选并按选择的平台新建账号', async () => {
  const ui = await setup({ unified: true })
  ui.snapshot.value = { accounts: [{ id: 'same', name: '小红书账号' }], douyinAccounts: [{ id: 'same', name: '抖音账号' }], posts: [{ id: 'x', title: '小红书草稿', accountId: 'same', updatedAt: '2026-10-01' }], douyinPosts: [{ id: 'd', title: '抖音草稿', accountId: 'same', updatedAt: '2026-11-01' }] }
  let tree = ui.render()
  assert.match(ui.text(tree), /小红书草稿/)
  assert.match(ui.text(tree), /抖音草稿/)
  ui.input(tree, '平台筛选', 'douyin')
  tree = ui.render()
  assert.match(ui.text(tree), /抖音草稿/)
  assert.doesNotMatch(ui.text(tree), /小红书草稿/)
  ui.click(tree, '账号管理')
  tree = ui.render()
  assert.match(ui.text(tree), /抖音账号/)
  assert.doesNotMatch(ui.text(tree), /小红书账号/)
  ui.input(tree, '平台筛选', 'all')
  tree = ui.render()
  assert.match(ui.text(tree), /小红书账号/)
  assert.match(ui.text(tree), /抖音账号/)
  ui.click(tree, '添加账号')
  assert.ok(ui.find(ui.render(), node => node.type === 'dialog' && node.props['aria-labelledby'] === 'creator-choose-title'))
  ui.find(ui.render(), node => node.type === 'button' && node.props['aria-label'] === '抖音').props.onClick()
  assert.match(ui.text(ui.render()), /添加抖音账号/)
  ui.input(ui.render(), '账号名称', '新抖音账号')
  await ui.submit(ui.render())
  assert.equal(ui.snapshot.value.douyinAccounts.at(-1).name, '新抖音账号')
})

test('跨平台新建后调整筛选，并将管理操作交给正确的平台和记录', async () => {
  const ui = await setup({ unified: true })
  ui.snapshot.value = { accounts: [], douyinAccounts: [], posts: [{ id: 'same', title: '图文草稿' }], douyinPosts: [{ id: 'same', title: '视频草稿' }] }
  ui.input(ui.render(), '平台筛选', 'douyin')
  ui.click(ui.render(), '新建草稿')
  ui.find(ui.render(), node => node.type === 'button' && node.props['aria-label'] === '小红书').props.onClick()
  let tree = ui.render()
  let detail = ui.find(tree, node => typeof node.type === 'function' && node.type.name === 'PlatformWorkspace')
  assert.equal(detail.props.initialPlatform, 'xiaohongshu')
  assert.equal(detail.props.initialCreate, true)
  ui.click(tree, '← 返回草稿管理')
  tree = ui.render()
  assert.match(ui.text(tree), /图文草稿/)
  assert.doesNotMatch(ui.text(tree), /视频草稿/)
  const manage = ui.find(tree, node => node.type === 'button' && node.props['aria-label'] === '管理小红书草稿 图文草稿')
  assert.ok(manage)
  manage.props.onClick({ stopPropagation() {} })
  detail = ui.find(ui.render(), node => typeof node.type === 'function' && node.type.name === 'PlatformWorkspace')
  assert.equal(detail.props.initialPlatform, 'xiaohongshu')
  assert.equal(detail.props.targetId, 'same')
})

test('统一草稿列表按平台删除草稿并保护定时及发布中任务', async () => {
  const ui = await setup({ unified: true })
  ui.snapshot.value = {
    accounts: [], douyinAccounts: [],
    posts: [{ id: 'same', title: '小红书草稿' }, { id: 'scheduled', title: '定时内容', status: 'scheduled' }],
    douyinPosts: [{ id: 'same', title: '抖音草稿', status: 'failed' }, { id: 'busy', title: '发布中内容', status: 'publishing' }],
  }
  let tree = ui.render()
  assert.equal(ui.find(tree, node => node.props?.['aria-label'] === '删除小红书草稿 定时内容'), undefined)
  assert.equal(ui.find(tree, node => node.props?.['aria-label'] === '删除抖音草稿 发布中内容'), undefined)
  await ui.find(tree, node => node.props?.['aria-label'] === '删除小红书草稿 小红书草稿').props.onClick()
  assert.deepEqual(ui.snapshot.value.posts.map(item => item.id), ['scheduled'])
  assert.equal(ui.snapshot.value.douyinPosts.length, 2)
  tree = ui.render()
  await ui.find(tree, node => node.props?.['aria-label'] === '删除抖音草稿 抖音草稿').props.onClick()
  assert.deepEqual(ui.snapshot.value.douyinPosts.map(item => item.id), ['busy'])
  assert.match(ui.text(ui.render()), /草稿已删除/)
})

test('账号卡片直接打开对应平台主页，管理按钮保留原有操作', async () => {
  const ui = await setup({ unified: true, effects: true, effectFilter: deps => deps?.length === 5, remote: async () => ({ ok: true, value: { authState: 'online' } }) })
  ui.snapshot.value = { accounts: [{ id: 'same', name: '小红书一号' }], douyinAccounts: [{ id: 'same', name: '抖音一号' }], posts: [], douyinPosts: [] }
  ui.click(ui.render(), '账号管理')
  let tree = ui.render()
  ui.effects.at(-1)()
  await new Promise(resolve => setImmediate(resolve))
  tree = ui.render()
  const card = ui.find(tree, node => node.type === 'article' && ui.text(node).includes('小红书一号'))
  card.props.onClick()
  let detail = ui.find(ui.render(), node => typeof node.type === 'function' && node.type.name === 'PlatformWorkspace')
  assert.equal(detail.props.initialPlatform, 'xiaohongshu')
  assert.equal(detail.props.initialProfile, true)
  assert.equal(detail.props.targetId, 'same')
  ui.click(ui.render(), '← 返回账号管理')
  tree = ui.render()
  const manage = ui.find(tree, node => node.type === 'button' && node.props['aria-label'] === '管理抖音账号 抖音一号')
  let stopped = false
  manage.props.onClick({ stopPropagation() { stopped = true } })
  assert.equal(stopped, true)
  assert.ok(ui.find(ui.render(), node => node.props?.['aria-label'] === '管理抖音账号 抖音一号' && node.type === 'section'))
  const account = ui.find(ui.render(), node => node.type === 'button' && node.props['aria-label'] === '查看抖音账号 抖音一号')
  account.props.onClick({ stopPropagation() {} })
  detail = ui.find(ui.render(), node => typeof node.type === 'function' && node.type.name === 'PlatformWorkspace')
  assert.equal(detail.props.initialPlatform, 'douyin')
  assert.equal(detail.props.initialProfile, true)
})

test('两个平台统一使用账号编辑弹窗并只保存所选账号', async () => {
  for (const platform of ['xiaohongshu', 'douyin']) {
    const ui = await setup({ unified: true })
    ui.snapshot.value = { accounts: [{ id: 'same', name: '小红书账号', handle: 'old' }], douyinAccounts: [{ id: 'same', name: '抖音账号' }], posts: [], douyinPosts: [] }
    ui.click(ui.render(), '账号管理')
    const name = platform === 'douyin' ? '抖音' : '小红书'
    const manage = ui.find(ui.render(), node => node.type === 'button' && node.props['aria-label'] === `管理${name}账号 ${name}账号`)
    manage.props.onClick({ stopPropagation() {} })
    ui.click(ui.render(), '编辑')
    let tree = ui.render()
    const dialog = ui.find(tree, node => node.type === 'dialog' && node.props['aria-labelledby'] === 'account-editor-title')
    assert.ok(dialog)
    assert.match(ui.text(dialog), new RegExp(`编辑${name}账号`))
    assert.ok(ui.find(dialog, node => node.type === 'form'))
    ui.input(dialog, '账号名称', '修改后的账号')
    if (platform === 'xiaohongshu') ui.input(ui.render(), '账号标识（可选）', 'new-handle')
    await ui.submit(ui.render())
    tree = ui.render()
    assert.equal(ui.find(tree, node => node.type === 'dialog' && node.props['aria-labelledby'] === 'account-editor-title'), undefined)
    assert.equal(ui.snapshot.value[platform === 'douyin' ? 'douyinAccounts' : 'accounts'][0].name, '修改后的账号')
    assert.equal(ui.snapshot.value[platform === 'douyin' ? 'accounts' : 'douyinAccounts'][0].name, platform === 'douyin' ? '小红书账号' : '抖音账号')
    if (platform === 'xiaohongshu') assert.equal(ui.snapshot.value.accounts[0].handle, 'new-handle')
  }
})

test('账号编辑发生配置冲突时保留弹窗和输入', async () => {
  const ui = await setup({ unified: true })
  ui.snapshot.value = { accounts: [{ id: 'a', name: '原账号', handle: '' }], douyinAccounts: [], posts: [], douyinPosts: [] }
  ui.click(ui.render(), '账号管理')
  ui.find(ui.render(), node => node.type === 'button' && node.props['aria-label'] === '管理小红书账号 原账号').props.onClick({ stopPropagation() {} })
  ui.click(ui.render(), '编辑')
  ui.input(ui.render(), '账号名称', '尚未保存')
  ui.snapshot.revision++
  await ui.submit(ui.render())
  const dialog = ui.find(ui.render(), node => node.type === 'dialog' && node.props['aria-labelledby'] === 'account-editor-title')
  assert.ok(dialog)
  assert.match(ui.text(dialog), /保存失败/)
  assert.ok(ui.find(dialog, node => node.type === 'input' && node.props.value === '尚未保存'))
  assert.equal(ui.snapshot.value.accounts[0].name, '原账号')
})

test('失效和未知账号点击后使用对应账号开始登录', async () => {
  for (const [platform, state] of [['xiaohongshu', 'offline'], ['douyin', 'unknown']]) {
    const calls = []
    const ui = await setup({ unified: true, effects: true, effectFilter: deps => deps?.length === 5 || deps?.length === 4, remote: async input => {
      calls.push(input)
      return { ok: true, value: input.action.startsWith('accountStatus') ? { authState: state } : { message: '请登录' } }
    } })
    ui.snapshot.value = { accounts: platform === 'xiaohongshu' ? [{ id: 'target', name: '测试账号' }] : [], douyinAccounts: platform === 'douyin' ? [{ id: 'target', name: '测试账号' }] : [], posts: [], douyinPosts: [] }
    ui.click(ui.render(), '账号管理')
    ui.render(); ui.effects.at(-1)()
    await new Promise(resolve => setImmediate(resolve))
    const card = ui.find(ui.render(), node => node.type === 'article')
    card.props.onClick()
    await new Promise(resolve => setImmediate(resolve))
    const loginCalls = calls.filter(input => input.action === (platform === 'douyin' ? 'douyinLogin' : 'login'))
    assert.equal(loginCalls.length, 1)
    assert.equal(loginCalls[0].accountId, 'target')
    assert.ok(ui.find(ui.render(), node => node.type === 'section' && node.props['aria-label'] === `登录${platform === 'douyin' ? '抖音' : '小红书'}账号 测试账号`))
    assert.ok(!ui.find(ui.render(), node => typeof node.type === 'function' && node.type.name === 'PlatformWorkspace'))
  }
})

test('不同平台同名账号并行登录时二维码和状态互不覆盖', async () => {
  const resolvers = {}; const calls = []
  const ui = await setup({ unified: true, remote: input => {
    calls.push(input)
    if (input.action === 'login' || input.action === 'douyinLogin') return new Promise(resolve => { resolvers[input.action] = resolve })
    return Promise.resolve({ ok: true, value: {} })
  } })
  ui.snapshot.value = { accounts: [{ id: 'same', name: '小红书一号' }], douyinAccounts: [{ id: 'same', name: '抖音一号' }], posts: [], douyinPosts: [] }
  ui.click(ui.render(), '账号管理')
  const button = label => ui.find(ui.render(), node => node.type === 'button' && node.props['aria-label'] === label)
  button('登录小红书账号 小红书一号').props.onClick({ stopPropagation() {} })
  button('登录抖音账号 抖音一号').props.onClick({ stopPropagation() {} })
  resolvers.douyinLogin({ ok: true, value: { qrImage: 'data:image/png;base64,RE9VWUlO', message: '抖音登录' } })
  resolvers.login({ ok: true, value: { qrImage: 'data:image/png;base64,WEhT', message: '小红书登录' } })
  await new Promise(resolve => setImmediate(resolve))
  let tree = ui.render()
  const xhs = ui.find(tree, node => node.type === 'section' && node.props['aria-label'] === '登录小红书账号 小红书一号')
  const douyin = ui.find(tree, node => node.type === 'section' && node.props['aria-label'] === '登录抖音账号 抖音一号')
  const xhsCard = ui.find(tree, node => node.type === 'article' && ui.text(node).includes('小红书一号'))
  const douyinCard = ui.find(tree, node => node.type === 'article' && ui.text(node).includes('抖音一号'))
  assert.equal(ui.find(xhsCard, node => node === xhs), xhs)
  assert.equal(ui.find(douyinCard, node => node === douyin), douyin)
  assert.equal(ui.find(xhs, node => node.type === 'img').props.src, 'data:image/png;base64,WEhT')
  assert.equal(ui.find(douyin, node => node.type === 'img').props.src, 'data:image/png;base64,RE9VWUlO')
  assert.equal(calls.filter(call => call.action === 'login' || call.action === 'douyinLogin').length, 2)
  ui.input(tree, '平台筛选', 'douyin'); tree = ui.render()
  assert.ok(ui.find(tree, node => node.props?.['aria-label'] === '登录抖音账号 抖音一号' && node.type === 'section'))
  ui.input(tree, '平台筛选', 'all'); tree = ui.render()
  assert.ok(ui.find(tree, node => node.props?.['aria-label'] === '登录小红书账号 小红书一号' && node.type === 'section'))
})

test('各账号登录轮询分别更新状态，管理动作不会跳转重复页面', async () => {
  const calls = []
  const ui = await setup({ unified: true, effects: true, effectFilter: deps => deps?.length === 0, remote: async input => {
    calls.push(input)
    if (input.action === 'login' || input.action === 'douyinLogin') return { ok: true, value: { qrImage: 'data:image/png;base64,YWJj', message: '请扫码' } }
    if (input.action === 'status') return { ok: true, value: { loggedIn: true, message: '小红书已登录' } }
    if (input.action === 'douyinStatus') return { ok: true, value: { loggedIn: false, message: '等待抖音扫码' } }
    return { ok: true, value: {} }
  } })
  ui.snapshot.value = { accounts: [{ id: 'a', name: '红书账号' }], douyinAccounts: [{ id: 'a', name: '抖音账号' }], posts: [], douyinPosts: [] }
  ui.render(); ui.effects.at(-1)()
  ui.click(ui.render(), '账号管理')
  const select = label => ui.find(ui.render(), node => node.type === 'button' && node.props['aria-label'] === label)
  select('登录小红书账号 红书账号').props.onClick({ stopPropagation() {} })
  select('登录抖音账号 抖音账号').props.onClick({ stopPropagation() {} })
  await new Promise(resolve => setImmediate(resolve))
  await ui.timers.find(timer => timer.ms === 10000).fn()
  let tree = ui.render()
  assert.match(ui.text(ui.find(tree, node => node.type === 'section' && node.props['aria-label'] === '登录小红书账号 红书账号')), /小红书已登录/)
  assert.ok(ui.find(tree, node => node.type === 'img' && node.props.alt === '抖音登录二维码'))
  assert.ok(calls.some(call => call.action === 'status' && call.accountId === 'a'))
  assert.ok(calls.some(call => call.action === 'douyinStatus' && call.accountId === 'a'))
  select('管理抖音账号 抖音账号').props.onClick({ stopPropagation() {} })
  tree = ui.render()
  const card = ui.find(tree, node => node.type === 'article' && ui.text(node).includes('抖音账号'))
  assert.ok(ui.find(card, node => node.type === 'section' && node.props['aria-label'] === '管理抖音账号 抖音账号'))
  assert.ok(!ui.find(tree, node => typeof node.type === 'function' && node.type.name === 'PlatformWorkspace'))
})

test('直接打开小红书和抖音账号主页时使用选中账号请求资料', async () => {
  for (const platform of ['xiaohongshu', 'douyin']) {
    const calls = []
    const ui = await setup({ effects: true, remote: async input => {
      calls.push(input)
      return { ok: true, value: { profile: platform === 'douyin' ? { works: [], total: 0, complete: true } : { userBasicInfo: { nickname: '创作者' }, feeds: [] } } }
    } })
    ui.snapshot.value = { accounts: [{ id: 'x', name: '小红书账号' }], douyinAccounts: [{ id: 'd', name: '抖音账号' }], posts: [], douyinPosts: [] }
    const id = platform === 'douyin' ? 'd' : 'x'
    let tree = ui.render({ initialPlatform: platform, initialTab: 'accounts', initialProfile: true, targetId: id, managed: true })
    let child
    if (platform === 'douyin') {
      child = ui.find(tree, node => typeof node.type === 'function' && node.type.name === 'DouyinWorkspace')
      assert.equal(child.props.initialProfile, true)
      tree = ui.renderChild(child)
    }
    assert.ok(ui.find(tree, node => node.props?.['aria-label'] === (platform === 'douyin' ? '抖音账号详情' : '账号详情')))
    const loading = ui.find(tree, node => typeof node.type === 'function' && node.type.name === 'ProfileLoading')
    assert.ok(loading, `${platform} shows profile loading skeleton`)
    const loadingContent = loading.type(loading.props)
    assert.equal(loadingContent.props.role, 'status')
    assert.ok(ui.find(loadingContent, node => node.props?.['aria-hidden'] === true), 'skeleton is hidden from assistive technology')
    assert.ok(!ui.find(tree, node => node.type === 'button' && node.children.includes('← 返回账号管理')), 'managed account profile does not render a duplicate back button')
    assert.ok(ui.find(tree, node => node.type === 'button' && node.children.includes('刷新数据')))
    ui.effects.at(-1)()
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(calls[0].accountId, id)
    assert.equal(calls[0].action, platform === 'douyin' ? 'douyinProfile' : 'profile')
    tree = child ? ui.renderChild(child, false) : ui.render({ initialPlatform: platform, initialTab: 'accounts', initialProfile: true, targetId: id, managed: true })
    assert.ok(!ui.find(tree, node => typeof node.type === 'function' && node.type.name === 'ProfileLoading'), 'loading ends when profile arrives')
  }
})

test('账号管理按平台显示在线、失效和检测失败状态', async () => {
  const calls = []
  const ui = await setup({ unified: true, effects: true, effectFilter: deps => deps?.length === 5, remote: async input => {
    calls.push(input)
    if (input.accountId === 'bad') throw new Error('网络不可用')
    return { ok: true, value: { authState: input.accountId === 'x' ? 'offline' : 'online' } }
  } })
  ui.snapshot.value = { accounts: [{ id: 'x', name: '小红书' }, { id: 'bad', name: '故障账号' }], douyinAccounts: [{ id: 'd', name: '抖音' }], posts: [], douyinPosts: [] }
  ui.click(ui.render(), '账号管理')
  ui.render()
  const cleanup = ui.effects.at(-1)()
  await new Promise(resolve => setImmediate(resolve))
  const tree = ui.render()
  assert.deepEqual(calls.map(item => item.action), ['accountStatusXiaohongshu', 'accountStatusXiaohongshu', 'accountStatusDouyin'])
  for (const [label, expected] of [['小红书', '未登录或需验证'], ['故障账号', '状态未知'], ['抖音', '在线']]) {
    const row = ui.find(tree, node => node.type === 'article' && ui.text(node).includes(label))
    assert.ok(row && ui.text(row).includes(expected))
  }
  cleanup()
})

test('草稿管理仅显示所选草稿详情和相关操作', async () => {
  for (const platform of ['xiaohongshu', 'douyin']) {
    const ui = await setup()
    ui.snapshot.value = { accounts: [], douyinAccounts: [], posts: [{ id: 'x', title: '小红书标题', body: '小红书正文', status: 'draft' }, { id: 'other', title: '其他草稿' }], douyinPosts: [{ id: 'd', title: '抖音标题', body: '抖音正文', status: 'draft' }] }
    const id = platform === 'douyin' ? 'd' : 'x'
    let tree = ui.render({ initialPlatform: platform, initialTab: 'posts', targetId: id, managed: true })
    assert.ok(ui.text(tree).includes('草稿详情'))
    assert.ok(ui.text(tree).includes('定时发布需要保持 Harness 运行'))
    if (platform === 'douyin') tree = ui.renderChild(ui.find(tree, node => typeof node.type === 'function' && node.type.name === 'DouyinWorkspace'))
    assert.ok(ui.text(tree).includes(platform === 'douyin' ? '抖音正文' : '小红书正文'))
    assert.ok(!ui.text(tree).includes('其他草稿'))
    assert.ok(!ui.find(tree, node => node.type === 'button' && /新建.*草稿/.test(ui.text(node))))
    for (const label of ['编辑', '定时发布', '立即发布', '删除']) assert.ok(ui.find(tree, node => node.type === 'button' && ui.text(node) === label), label)
  }
})

test('发布草稿时只选择同平台账号并传递所选账号', async () => {
  for (const platform of ['xiaohongshu', 'douyin']) {
    const calls = []
    const ui = await setup({ remote: async input => { calls.push(input); return { ok: true, value: { message: '完成' } } } })
    ui.snapshot.value = { accounts: [{ id: 'x1', name: '小红书一' }, { id: 'x2', name: '小红书二' }], douyinAccounts: [{ id: 'd1', name: '抖音一' }, { id: 'd2', name: '抖音二' }], posts: [{ id: 'xpost', title: '小红书草稿', body: '正文', status: 'draft' }], douyinPosts: [{ id: 'dpost', title: '抖音草稿', body: '正文', status: 'draft' }] }
    const props = { initialPlatform: platform, initialTab: 'posts', targetId: platform === 'douyin' ? 'dpost' : 'xpost', managed: true }
    let tree = ui.render(props); let child
    if (platform === 'douyin') { child = ui.find(tree, node => typeof node.type === 'function' && node.type.name === 'DouyinWorkspace'); tree = ui.renderChild(child) }
    const rerender = () => child ? ui.renderChild(child, false) : ui.render(props)
    ui.click(tree, '立即发布'); tree = rerender()
    const select = ui.find(tree, node => node.type === 'label' && ui.text(node).startsWith('发布账号'))
    assert.ok(ui.text(select).includes(platform === 'douyin' ? '抖音二' : '小红书二'))
    assert.ok(!ui.text(select).includes(platform === 'douyin' ? '小红书二' : '抖音二'))
    ui.input(tree, '发布账号', platform === 'douyin' ? 'd2' : 'x2')
    ui.submit(rerender())
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(calls[0].action, platform === 'douyin' ? 'douyinPublish' : 'publish')
    assert.equal(calls[0].accountId, platform === 'douyin' ? 'd2' : 'x2')
    ui.click(rerender(), '定时发布'); tree = rerender()
    ui.input(tree, '发布账号', platform === 'douyin' ? 'd1' : 'x1')
    ui.input(rerender(), '发布时间', '2099-01-01T12:00')
    ui.submit(rerender())
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(calls[1].action, platform === 'douyin' ? 'douyinSchedule' : 'schedule')
    assert.equal(calls[1].accountId, platform === 'douyin' ? 'd1' : 'x1')
    assert.ok(Number.isFinite(Date.parse(calls[1].scheduledAt)))
  }
})

test('刷新小红书账号资料时保留已有内容，失败后显示错误', async () => {
  let rejectRefresh
  let calls = 0
  const ui = await setup({ effects: true, remote: async () => {
    if (++calls === 1) return { ok: true, value: { profile: { userBasicInfo: { nickname: '创作者' }, feeds: [] } } }
    return new Promise((_resolve, reject) => { rejectRefresh = reject })
  } })
  ui.snapshot.value = { accounts: [{ id: 'x', name: '小红书账号' }], posts: [] }
  const props = { initialTab: 'accounts', initialProfile: true, targetId: 'x', managed: true }
  ui.render(props)
  ui.effects.at(-1)()
  await new Promise(resolve => setImmediate(resolve))
  let tree = ui.render(props)
  assert.ok(ui.text(tree).includes('创作者'))
  ui.click(tree, '刷新数据')
  ui.render(props)
  ui.effects.at(-1)()
  tree = ui.render(props)
  assert.ok(ui.text(tree).includes('创作者'))
  assert.ok(ui.text(tree).includes('刷新中…'))
  assert.ok(!ui.find(tree, node => typeof node.type === 'function' && node.type.name === 'ProfileLoading'))
  rejectRefresh(new Error('连接失败'))
  await new Promise(resolve => setImmediate(resolve))
  tree = ui.render(props)
  assert.ok(ui.text(tree).includes('创作者'))
  assert.ok(ui.text(tree).includes('连接失败'))
})

test('工作台列表和账号详情只显示当前层级的返回入口', async () => {
  const ui = await setup({ unified: true, effects: true, effectFilter: deps => deps?.length === 5, remote: async () => ({ ok: true, value: { authState: 'online' } }) })
  ui.snapshot.value = { accounts: [{ id: 'x', name: '小红书账号' }], douyinAccounts: [], posts: [], douyinPosts: [] }
  let homeCalls = 0
  const props = { onHome: () => { homeCalls++ } }
  const visible = node => node && typeof node === 'object' && !node.props?.hidden ? [node, ...(node.children || []).flatMap(visible)] : []
  let tree = ui.render(props)
  let backs = visible(tree).filter(node => node.type === 'button' && ui.text(node).startsWith('← 返回'))
  assert.deepEqual(backs.map(ui.text), ['← 返回 deepOperation'])
  backs[0].props.onClick()
  assert.equal(homeCalls, 1)
  ui.click(ui.render(props), '账号管理')
  ui.render(props); ui.effects.at(-1)(); await new Promise(resolve => setImmediate(resolve))
  const account = ui.find(ui.render(props), node => node.type === 'button' && node.props['aria-label'] === '查看小红书账号 小红书账号')
  account.props.onClick({ stopPropagation() {} })
  tree = ui.render(props)
  backs = visible(tree).filter(node => node.type === 'button' && ui.text(node).startsWith('← 返回'))
  assert.deepEqual(backs.map(ui.text), ['← 返回账号管理'])
  backs[0].props.onClick()
  backs = visible(ui.render(props)).filter(node => node.type === 'button' && ui.text(node).startsWith('← 返回'))
  assert.deepEqual(backs.map(ui.text), ['← 返回 deepOperation'])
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
