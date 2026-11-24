import test from 'node:test'
import assert from 'node:assert/strict'
import { UpstreamManager } from '../src/upstream.js'
import { mkdtemp, mkdir, rm, readFile, writeFile } from 'node:fs/promises'
import { EventEmitter } from 'node:events'
import os from 'node:os'
import path from 'node:path'

test('MCP 请求使用对应账号的本机服务和独立凭据，透传工具列表及参数', async () => {
  const calls = []
  const manager = new UpstreamManager('/tmp/profile', { fetch: async (url, options) => {
    calls.push({ url, headers: options.headers, body: JSON.parse(options.body) })
    return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: calls.length === 1 ? { tools: [{ name: 'search_feeds', inputSchema: { type: 'object' } }] } : { content: [{ type: 'text', text: 'ok' }] } }), { status: 200 })
  } })
  manager.instances.set('a', { base: 'http://127.0.0.1:10101', token: 'token-a', ready: true })
  manager.instances.set('b', { base: 'http://127.0.0.1:10102', token: 'token-b', ready: true })
  assert.equal((await manager.list('a')).tools[0].name, 'search_feeds')
  await manager.call('b', 'search_feeds', { keyword: '咖啡' })
  assert.equal(calls[0].headers.Authorization, 'Bearer token-a')
  assert.equal(calls[1].headers.Authorization, 'Bearer token-b')
  assert.equal(calls[1].url, 'http://127.0.0.1:10102/mcp')
  assert.deepEqual(calls[1].body.params, { name: 'search_feeds', arguments: { keyword: '咖啡' } })
  await assert.rejects(manager.call('b', '../invalid', {}), /工具名称/)
})

test('上游工具错误不会被当成成功', async () => {
  const manager = new UpstreamManager('/tmp/profile', { fetch: async () => new Response(JSON.stringify({ result: { isError: true, content: [{ type: 'text', text: '测试错误' }] } })) })
  manager.instances.set('a', { base: 'http://127.0.0.1:10101', token: 'x', ready: true })
  await assert.rejects(manager.call('a', 'search_feeds', {}), /测试错误/)
})

test('小红书重启沿用账号独立的本地会话文件', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'xhs-session-')); t.after(() => rm(root, { recursive: true, force: true }))
  const executable = path.join(root, 'fake-mcp'); await writeFile(executable, '')
  const asset = process.platform === 'win32' ? 'windows-x64.zip' : 'macos-arm64.dmg'
  const archive = path.join(root, 'xiaohongshu-mcp', 'offline', '148.0.7778.215', asset)
  await mkdir(path.dirname(archive), { recursive: true }); await writeFile(archive, 'test')
  const files = []
  const spawn = (_file, _args, options) => {
    assert.equal(options.env.DEEPOPERATION_XHS_BROWSER_ARCHIVE, process.env.DEEPOPERATION_XHS_BROWSER_ARCHIVE || archive)
    assert.equal(options.env.HTTPS_PROXY, process.env.HTTPS_PROXY)
    assert.equal(options.cwd, path.join(root, 'xiaohongshu-mcp', 'runtime'))
    files.push(options.env.COOKIES_PATH)
    const child = new EventEmitter()
    child.kill = () => child.emit('exit')
    return child
  }
  const options = { binary: executable, port: async () => 12345, spawn, fetch: async () => new Response('ok') }
  const first = new UpstreamManager(root, options)
  await first.instance('a'); await writeFile(files[0], 'test-session'); await first.instance('b'); await first.close()
  const second = new UpstreamManager(root, options); await second.instance('a')
  assert.equal(files[0], files[2]); assert.notEqual(files[0], files[1])
  assert.equal(await readFile(files[2], 'utf8'), 'test-session')
  await second.close()
})

test('等待小红书进程实际退出再允许清理，关闭期间禁止同账号重启', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'xhs-stop-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const child = new EventEmitter()
  child.pid = 41
  const { promise: signaled, resolve: signal } = Promise.withResolvers()
  child.kill = () => { child.killed = true; signal() }
  const manager = new UpstreamManager(root, {
    binary: process.execPath, port: async () => 12345, spawn: () => child, fetch: async () => new Response('ok'),
  })
  await manager.instance('a')
  let stopped = false
  const stop = manager.stop('a').then(() => { stopped = true })
  await signaled
  assert.equal(stopped, false)
  await assert.rejects(manager.instance('a'), /正在退出/)
  child.emit('exit')
  await stop
  assert.equal(stopped, true)
  assert.equal(manager.instances.has('a'), false)
  await manager.close()
})
