const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { transformSync } = require('esbuild')
const { test } = require('node:test')

test('chat keeps reporting background production after its reply, and stops on terminal states', async () => {
  const { createDoHandwriting } = await import('../shared/do-handwriting.js')
  const { chatKey, inConversation } = await import('../media-desk/src/project-chat.js')
  const { getShotVideoTask, getShotVideoVersions } = await import('../media-desk/src/video-versions.js')
  const React = {
    createElement: (type, props, ...children) => ({ type, props: { ...props, children: children.flat(Infinity) } }),
    useState: value => [typeof value === 'function' ? value() : value, () => {}],
    useRef: value => ({ current: value }), useMemo: fn => fn(), useId: () => 'progress',
    useEffect() {}, useLayoutEffect() {},
  }
  const DoHandwriting = createDoHandwriting(React)
  const Loading = props => React.createElement(DoHandwriting, { compact: true, ...props })
  let snapshot
  const noop = () => null
  const imports = {
    react: React,
    './loading.jsx': { Loading },
    '../src/project-chat.js': { chatKey, inConversation },
    '../src/video-versions.js': { getShotVideoTask, getShotVideoVersions },
    './desk.js': { useDesk: selector => selector(snapshot) },
    './turn-choices.jsx': { useConversationChoices: () => [{ models: {} }, noop, noop] },
    './i18n.js': { t: (text, values = {}) => text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '') },
    '@toonflow/node-shared/promptTemplates': { h3AgentTemplates: [] },
  }
  function load(name) {
    const output = { exports: {} }
    const source = fs.readFileSync(path.join(__dirname, '../media-desk/client/', name), 'utf8')
    const { code } = transformSync(source, { loader: 'jsx', format: 'cjs', jsxFactory: 'React.createElement' })
    vm.runInNewContext(code, { module: output, exports: output.exports, require: name => imports[name] || new Proxy({}, { get: () => noop }) })
    return output.exports
  }
  imports['./project-feedback.jsx'] = load('project-feedback.jsx')
  const { ChatPanel } = load('chat.jsx')
  const flatten = element => {
    if (!element || typeof element !== 'object') return []
    if (typeof element.type === 'function') return flatten(element.type(element.props))
    return [element, ...(element.props.children || []).flatMap(flatten)]
  }
  const render = (production, options = {}) => {
    snapshot = { state: { items: [{ id: options.otherProject ? 'other' : 'project', production, videoProject: options.videoProject }], chat: [
      { id: 'reply', itemId: 'project', role: 'assistant', text: '任务已交给后台。' },
    ] }, projectChats: options.pendingVideo ? { project: { resumeVideo: options.pendingVideo } } : options.activity ? { project: { active: { id: 'turn', text: '继续创作' } } } : {}, creativeDrafts: {}, thinking: false }
    return flatten(ChatPanel({ itemId: 'project', creative: true, suggestions: [], ...options }))
  }
  const statuses = (production, options) => render(production, options).filter(node => node.type === 'svg' && node.props.className?.includes('has-dots'))
  const feedback = nodes => nodes.find(node => node.type === 'section' && node.props['aria-label'] === '项目执行状态')
  const text = nodes => nodes.flatMap(node => node.props.children.filter(value => typeof value === 'string' || typeof value === 'number')).join(' ')
  const running = { status: 'running', stage: 'brief', article: '', images: [] }
  assert.ok(render(null, { itemId: undefined, creative: false }).some(node => node.type === 'form'), 'the global assistant can open without an active project or canvas')
  assert.equal(statuses(null, { activity: true }).length, 1, 'active reply shows one running indicator')
  assert.ok(!text(render(null, { activity: true })).includes('正在处理'), 'the waiting mark does not use a vague processing label')
  assert.equal(statuses(running).length, 1, 'background work remains visible after the reply ends')
  assert.equal(statuses({ ...running, stage: 'making' }).length, 1, 'writing remains visible')
  assert.equal(statuses({ ...running, stage: 'making', article: '稿件', images: [{ status: 'running' }] }).length, 1)
  for (const status of ['done', 'failed', 'cancelled']) assert.equal(statuses({ status }).length, 0, status + ' must stop the running indicator')
  assert.equal(statuses({ status: 'done', images: [{ status: 'running' }] }).length, 1, 'individual image regeneration is still work')
  assert.equal(statuses(running, { activity: true }).length, 1, 'reply and background work do not duplicate feedback')
  assert.equal(statuses(running, { otherProject: true }).length, 0, 'another project cannot make this conversation look busy')
  assert.equal(statuses(null, { planning: '后台分镜设计中' }).length, 1, 'background planning does not depend on an active reply')
  for (const field of ['videoTask', 'video']) {
    for (const status of ['submitting', 'processing']) assert.equal(statuses(null, { videoProject: { shots: [{ [field]: { status } }] } }).length, 1, 'background video execution stays visible')
    for (const status of ['ready', 'failed', 'cancelled', 'unknown', 'waiting']) assert.equal(statuses(null, { videoProject: { shots: [{ [field]: { status } }] } }).length, 0, 'stopped or uncertain video work must not appear to be running')
  }
  const done = { status: 'done', stage: 'done', article: '已经写好的稿件', cover: { status: 'done', src: 'cover.jpg' }, images: [{ status: 'done', src: 'image.jpg' }] }
  assert.equal(feedback(render(done)).props['data-state'], 'ready', 'completed output keeps a result card after the animation ends')
  assert.equal(feedback(render(done)).props['data-state'], 'ready', 'the saved project alone restores completion feedback')
  const partial = render({ ...done, images: [{ status: 'failed', error: '图片服务暂不可用' }] })
  assert.equal(feedback(partial).props['data-state'], 'error', 'a finished producer with failed images cannot report total success')
  assert.ok(text(partial).includes('图片服务暂不可用'), 'failure cause is visible without opening another panel')
  assert.equal(feedback(render({ ...done, cover: { status: 'skipped' }, needsProvider: true })).props['data-state'], 'partial')
  assert.equal(feedback(render({ ...done, cover: { status: 'idle', src: 'old-cover.jpg' } })).props['data-state'], 'partial', 'an interrupted redraw cannot count an old image as a newly completed result')
  assert.equal(feedback(render({ ...done, status: 'cancelled' })).props['data-state'], 'cancelled')
  assert.equal(feedback(render(null, { videoProject: { shots: [{ videoTask: { status: 'unknown', message: '请先确认原任务' } }] } })).props['data-state'], 'unknown')
  const remaining = render(null, { pendingVideo: { origin: 'request', canvasId: 'main', shots: [1, 2] }, videoProject: { shots: [{ videoTask: { status: 'ready', src: 'first.mp4' } }, {}] } })
  assert.equal(feedback(remaining).props['data-state'], 'partial', 'an unsubmitted requested shot remains part of the requested work')
  assert.ok(text(remaining).includes('1/2 镜'))
  const opened = []
  let openedDraft
  const result = render(done, { onReceipt: (target, receipt) => { opened.push(target); if (target === 'article') openedDraft = receipt }, videoProject: { shots: [{ videoTask: { status: 'ready', src: 'video.mp4' } }] } })
  for (const button of result.filter(node => node.type === 'button' && ['查看稿件', '查看配图', '查看视频'].some(label => node.props.children.includes(label)))) button.props.onClick()
  assert.deepEqual(opened, ['article', 'asset:cover.jpg', 'shot-video:0'], 'result actions address the current project output')
  assert.equal(openedDraft.card, 'article', 'the draft result opens the existing document editor')
})
