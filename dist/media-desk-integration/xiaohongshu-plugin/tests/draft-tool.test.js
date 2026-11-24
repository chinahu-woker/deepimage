import test from 'node:test'
import assert from 'node:assert/strict'
import { apply } from '../src/index.js'

function harness(initial = {}) {
  let revision = 1
  let value = { accounts: [], posts: [], ...initial }
  let draftTool
  let conflicts = 0
  const settings = {
    writable: true,
    configure() {},
    describe: () => [{ ns: 'xiaohongshu-workspace', value, revision }],
    async mutate(_ns, ops, expected) {
      if (conflicts-- > 0 || expected !== revision) {
        const error = new Error('conflict'); error.code = 'SETTINGS_CONFLICT'; throw error
      }
      value = { ...value, [ops[0].path[0]]: ops[0].value }; revision++
    },
  }
  const ctx = { settings, fiber: {}, effect: fn => fn(), get: name => name === 'attachments' ? { async readImage() {} } : undefined, tools: { register(tool) { if (tool.name === 'save_xiaohongshu_draft') draftTool = tool }, get: () => draftTool }, systemPrompt: { section() {} }, inject(deps, fn) { if (!deps.includes('typert') && !deps.includes('xiaohongshuPublisher')) fn(ctx) } }
  apply(ctx)
  return { get tool() { return draftTool }, get value() { return value }, conflictOnce() { conflicts = 1 } }
}

test('对话工具保存图文草稿并保留已有草稿', async () => {
  const h = harness({ posts: [{ id: 'old', title: '旧草稿' }] })
  h.conflictOnce()
  const result = await h.tool.execute({ title: '标题', body: '正文', imageUrl: 'https://example.com/a.png', imageAttachment: '{"attachmentId":"img"}' }, {})
  assert.match(result, /not been published/)
  assert.equal(h.value.posts.length, 2)
  assert.equal(h.value.posts[1].imageUrl, 'https://example.com/a.png')
})

test('无法关联不存在的账号或不安全的图片地址', async () => {
  const h = harness()
  await assert.rejects(h.tool.execute({ title: '标题', body: '正文', accountId: 'missing' }, {}), /account label/)
  await assert.rejects(h.tool.execute({ title: '标题', body: '正文', imageUrl: 'file:///tmp/a.png' }, {}), /HTTP or HTTPS/)
  assert.equal(h.value.posts.length, 0)
})

test('Harness 注册上游能力发现和调用工具，并转交指定账号参数', async () => {
  const registered = new Map()
  const service = { async capabilities(id) { return [{ name: 'search_feeds', account: id }] }, async invoke(id, name, args) { return { id, name, args } } }
  const ctx = {
    settings: { configure() {} }, fiber: {}, effect: fn => fn(), plugin() { ctx.xiaohongshuPublisher = service }, typert: { register() {} },
    tools: { register(tool) { registered.set(tool.name, tool) }, get: name => registered.get(name) },
    systemPrompt: { section() {} }, inject(_deps, fn) { fn(ctx) },
  }
  apply(ctx)
  assert.ok(registered.has('xiaohongshu_mcp_capabilities'))
  assert.ok(registered.has('xiaohongshu_mcp_call'))
  const result = JSON.parse(await registered.get('xiaohongshu_mcp_call').execute({ accountId: 'a', toolName: 'search_feeds', argumentsJson: '{"keyword":"咖啡"}' }, {}))
  assert.deepEqual(result, { id: 'a', name: 'search_feeds', args: { keyword: '咖啡' } })
})
