import test from 'node:test'
import assert from 'node:assert/strict'
import { UpstreamManager } from '../src/upstream.js'

test('MCP 请求使用对应账号的本机服务和独立凭据，透传工具列表及参数', async () => {
  const calls = []
  const manager = new UpstreamManager('/tmp/profile', { fetch: async (url, options) => {
    calls.push({ url, headers: options.headers, body: JSON.parse(options.body) })
    return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: calls.length === 1 ? { tools: [{ name: 'search_feeds', inputSchema: { type: 'object' } }] } : { content: [{ type: 'text', text: 'ok' }] } }), { status: 200 })
  } })
  manager.instances.set('a', { base: 'http://127.0.0.1:10101', token: 'token-a', child: { kill() {} } })
  manager.instances.set('b', { base: 'http://127.0.0.1:10102', token: 'token-b', child: { kill() {} } })
  assert.equal((await manager.list('a')).tools[0].name, 'search_feeds')
  await manager.call('b', 'search_feeds', { keyword: '咖啡' })
  assert.equal(calls[0].headers.Authorization, 'Bearer token-a')
  assert.equal(calls[1].headers.Authorization, 'Bearer token-b')
  assert.equal(calls[1].url, 'http://127.0.0.1:10102/mcp')
  assert.deepEqual(calls[1].body.params, { name: 'search_feeds', arguments: { keyword: '咖啡' } })
  await assert.rejects(manager.call('b', '../invalid', {}), /工具名称/)
  manager.close()
})

test('上游工具错误不会被当成成功', async () => {
  const manager = new UpstreamManager('/tmp/profile', { fetch: async () => new Response(JSON.stringify({ result: { isError: true, content: [{ type: 'text', text: '测试错误' }] } })) })
  manager.instances.set('a', { base: 'http://127.0.0.1:10101', token: 'x', child: { kill() {} } })
  await assert.rejects(manager.call('a', 'search_feeds', {}), /测试错误/)
  manager.close()
})
