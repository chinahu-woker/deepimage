import { spawn } from 'node:child_process'
import { createHash, randomBytes } from 'node:crypto'
import { access, mkdir, readFile } from 'node:fs/promises'
import desktopRuntime from '../../src/desktop-runtime.cjs'
import accountBrowser from '../../src/cache-account-browser.cjs'
import net from 'node:net'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as delay } from 'node:timers/promises'

const executables = {
  'darwin-arm64': { name: 'xiaohongshu-mcp-darwin-arm64', sha256: 'e9dfa37da98b5d4c2fdf4400d65ec81a51230d0ed1e91e2272259fdba65ddb68' },
  'win32-x64': { name: 'xiaohongshu-mcp-windows-amd64.exe', sha256: '71b1ca98a77f8355dd554a338066b499d71c675eebf8cef52c4b4f5a34076192' },
}

async function freePort() {
  const server = net.createServer()
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve))
  const port = server.address().port
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
  return port
}

export class UpstreamManager {
  constructor(profileDir, options = {}) {
    this.profileDir = profileDir
    this.fetch = options.fetch || globalThis.fetch
    this.spawn = options.spawn || spawn
    this.binary = options.binary
    this.port = options.port || freePort
    this.instances = new Map()
    this.starting = new Map()
    this.stopping = new Map()
    this.closed = false
    this.startQueue = Promise.resolve()
  }
  async instance(accountId) {
    if (this.closed) throw new Error('小红书服务已停止。')
    if (typeof accountId !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(accountId)) throw new Error('账号标识无效。')
    if (this.stopping.has(accountId)) throw new Error('该小红书账号正在退出。')
    if (this.starting.has(accountId)) return this.starting.get(accountId)
    const existing = this.instances.get(accountId)
    if (existing?.ready) return existing
    if (existing) {
      await this.stop(accountId)
      return this.instance(accountId)
    }
    // The upstream browser download/cache is shared; initialize accounts one at a time.
    const pending = this.startQueue.catch(() => {}).then(() => this.start(accountId))
    this.starting.set(accountId, pending); this.startQueue = pending
    try { return await pending } finally { this.starting.delete(accountId) }
  }
  async start(accountId) {
    const check = () => {
      if (this.closed) throw new Error('小红书服务已停止。')
      if (this.stopping.has(accountId)) throw new Error('该小红书账号正在退出。')
    }
    check()
    const binary = executables[`${process.platform}-${process.arch}`]
    if (!this.binary && !binary) throw new Error('当前系统暂不支持内置的小红书 MCP（支持 macOS Apple Silicon 和 Windows x64）。')
    const executable = this.binary || fileURLToPath(new URL(`../native/${binary.name}`, import.meta.url))
    await access(executable).catch(() => { throw new Error('小红书 MCP 程序不存在，请重新安装插件。') })
    if (!this.binary && !this.verified) {
      const digest = createHash('sha256').update(await readFile(executable)).digest('hex')
      if (digest !== binary.sha256) throw new Error('小红书 MCP 程序校验失败，请重新安装插件。')
      this.verified = true
    }
    if (!this.binary && desktopRuntime.packaged) await accountBrowser.prepare(this.profileDir)
    check()
    const root = path.join(this.profileDir, 'xiaohongshu-mcp')
    const account = path.join(root, 'accounts', accountId)
    const runtime = path.join(root, 'runtime')
    await mkdir(account, { recursive: true, mode: 0o700 }); await mkdir(runtime, { recursive: true, mode: 0o700 })
    const archiveName = process.platform === 'win32' ? 'windows-x64.zip' : 'macos-arm64.dmg'
    const bundled = path.join(root, 'offline', '148.0.7778.215', archiveName)
    const archive = process.env.DEEPOPERATION_XHS_BROWSER_ARCHIVE || (await access(bundled).then(() => bundled, () => undefined))
    check()
    const port = await this.port(); const token = randomBytes(32).toString('hex')
    const env = { PATH: process.env.PATH || '', HOME: runtime, USERPROFILE: runtime, LOCALAPPDATA: runtime, XDG_CACHE_HOME: path.join(runtime, 'cache'), TMPDIR: process.env.TMPDIR || process.env.TEMP || '', SYSTEMROOT: process.env.SYSTEMROOT || '', LANG: 'zh_CN.UTF-8', COOKIES_PATH: path.join(account, 'cookies.json'), AUTH_TOKEN: token }
    if (archive) env.DEEPOPERATION_XHS_BROWSER_ARCHIVE = archive
    for (const key of ['DEEPOPERATION_XHS_BROWSER_MIRROR', 'HTTP_PROXY', 'HTTPS_PROXY', 'NO_PROXY', 'http_proxy', 'https_proxy', 'no_proxy']) {
      if (process.env[key]) env[key] = process.env[key]
    }
    check()
    // The Windows process and its browser inherit cwd. Keep it outside removable account data.
    const child = this.spawn(executable, ['-headless=true', '-port', `127.0.0.1:${port}`], { cwd: runtime, env, stdio: 'ignore', windowsHide: true })
    const { promise: done, resolve } = Promise.withResolvers()
    const entry = { child, token, base: `http://127.0.0.1:${port}`, exited: false, done }
    const finish = () => {
      entry.exited = true
      if (this.instances.get(accountId) === entry) this.instances.delete(accountId)
      resolve()
    }
    child.on('error', () => { if (!child.pid) finish() })
    child.once('exit', finish)
    this.instances.set(accountId, entry)
    try {
      const deadline = Date.now() + 600000
      while (Date.now() < deadline && !entry.exited && !this.closed && !this.stopping.has(accountId)) {
        const res = await this.fetch(`${entry.base}/health`, { signal: AbortSignal.timeout(2000) }).catch(() => null)
        check()
        if (res?.ok && !entry.exited) {
          entry.ready = true
          return entry
        }
        await delay(500)
      }
      check()
      if (archive) throw new Error('小红书浏览器启动失败，请检查离线包是否完整、系统架构是否匹配，以及是否有足够的磁盘空间。')
      throw new Error('小红书浏览器准备失败，请检查下载网络或代理后重试，也可以使用附带浏览器的安装器。')
    } catch (error) {
      await this.terminate(entry).catch(() => {})
      throw error
    }
  }
  async rpc(accountId, method, params = {}) {
    const entry = await this.instance(accountId)
    const response = await this.fetch(`${entry.base}/mcp`, { method: 'POST', headers: { Authorization: `Bearer ${entry.token}`, 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }), signal: AbortSignal.timeout(300000) })
    if (!response.ok) throw new Error(`小红书 MCP 请求失败（HTTP ${response.status}）。`)
    const text = await response.text()
    if (Buffer.byteLength(text) > 16 * 1024 * 1024) throw new Error('小红书 MCP 响应过大。')
    let parsed
    try { parsed = JSON.parse(text) } catch { throw new Error('小红书 MCP 返回了无效数据。') }
    if (parsed.error) throw new Error(parsed.error.message || '小红书 MCP 请求失败。')
    if (!parsed.result || typeof parsed.result !== 'object') throw new Error('小红书 MCP 没有返回结果。')
    return parsed.result
  }
  async list(accountId) { return this.rpc(accountId, 'tools/list') }
  async call(accountId, name, args = {}) {
    if (typeof name !== 'string' || !/^[a-z][a-z0-9_]{0,80}$/.test(name)) throw new Error('无效的工具名称。')
    if (!args || typeof args !== 'object' || Array.isArray(args)) throw new Error('工具参数必须是 JSON 对象。')
    const result = await this.rpc(accountId, 'tools/call', { name, arguments: args })
    if (result.isError) throw new Error((result.content || []).filter(item => item.type === 'text').map(item => item.text).join('\n').slice(0, 500) || '小红书操作失败。')
    return result
  }
  async terminate(entry) {
    if (!entry || entry.exited) return
    if (!entry.child.killed) entry.child.kill('SIGTERM')
    const timeout = new AbortController()
    try {
      const exited = await Promise.race([entry.done.then(() => true), delay(5000, false, { signal: timeout.signal, ref: false })])
      if (!exited) throw new Error('小红书进程尚未退出。请完全退出 Harness 后重新打开，再重试。')
    } finally { timeout.abort() }
  }
  stop(accountId) {
    if (this.stopping.has(accountId)) return this.stopping.get(accountId)
    const stop = Promise.resolve().then(async () => {
      await this.terminate(this.instances.get(accountId))
      await this.starting.get(accountId)?.catch(() => {})
    }).finally(() => this.stopping.delete(accountId))
    this.stopping.set(accountId, stop)
    return stop
  }
  async close() {
    this.closed = true
    await Promise.allSettled([...this.instances.values()].map(entry => this.terminate(entry)))
  }
}
