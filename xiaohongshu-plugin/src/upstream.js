import { spawn } from 'node:child_process'
import { createHash, randomBytes } from 'node:crypto'
import { access, mkdir, readFile } from 'node:fs/promises'
import net from 'node:net'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as delay } from 'node:timers/promises'

const executables = {
  'darwin-arm64': { name: 'xiaohongshu-mcp-darwin-arm64', sha256: '1c1925a33e277343a4af73ac3fc518bad44bfae8a40dff09f35d0c4b4ef20802' },
  'win32-x64': { name: 'xiaohongshu-mcp-windows-amd64.exe', sha256: '5cfaaf01b46e15426eef0ed2999e5755e59230ef9ae000192ce5b6d23cf1ed17' },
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
    this.closed = false
    this.startQueue = Promise.resolve()
  }
  async instance(accountId) {
    if (this.closed) throw new Error('小红书服务已停止。')
    if (typeof accountId !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(accountId)) throw new Error('账号标识无效。')
    if (this.starting.has(accountId)) return this.starting.get(accountId)
    if (this.instances.has(accountId)) return this.instances.get(accountId)
    // The upstream browser download/cache is shared; initialize accounts one at a time.
    const pending = this.startQueue.catch(() => {}).then(() => this.start(accountId))
    this.starting.set(accountId, pending); this.startQueue = pending
    try { return await pending } finally { this.starting.delete(accountId) }
  }
  async start(accountId) {
    if (this.closed) throw new Error('小红书服务已停止。')
    const binary = executables[`${process.platform}-${process.arch}`]
    if (!this.binary && !binary) throw new Error('当前系统暂不支持内置的小红书 MCP（支持 macOS Apple Silicon 和 Windows x64）。')
    const executable = this.binary || fileURLToPath(new URL(`../native/${binary.name}`, import.meta.url))
    await access(executable).catch(() => { throw new Error('小红书 MCP 程序不存在，请重新安装插件。') })
    if (!this.binary && !this.verified) {
      const digest = createHash('sha256').update(await readFile(executable)).digest('hex')
      if (digest !== binary.sha256) throw new Error('小红书 MCP 程序校验失败，请重新安装插件。')
      this.verified = true
    }
    const root = path.join(this.profileDir, 'xiaohongshu-mcp')
    const account = path.join(root, 'accounts', accountId)
    const runtime = path.join(root, 'runtime')
    await mkdir(account, { recursive: true, mode: 0o700 }); await mkdir(runtime, { recursive: true, mode: 0o700 })
    const port = await this.port(); const token = randomBytes(32).toString('hex')
    const env = { PATH: process.env.PATH || '', HOME: runtime, USERPROFILE: runtime, LOCALAPPDATA: runtime, XDG_CACHE_HOME: path.join(runtime, 'cache'), TMPDIR: process.env.TMPDIR || process.env.TEMP || '', SYSTEMROOT: process.env.SYSTEMROOT || '', LANG: 'zh_CN.UTF-8', COOKIES_PATH: path.join(account, 'cookies.json'), AUTH_TOKEN: token }
    const child = this.spawn(executable, ['-headless=true', '-port', `127.0.0.1:${port}`], { cwd: account, env, stdio: 'ignore', windowsHide: true })
    const entry = { child, token, base: `http://127.0.0.1:${port}`, exited: false }
    child.on('error', () => { entry.exited = true })
    child.on('exit', () => { entry.exited = true; if (this.instances.get(accountId) === entry) this.instances.delete(accountId) })
    this.instances.set(accountId, entry)
    try {
      const deadline = Date.now() + 600000
      while (Date.now() < deadline && !entry.exited && !this.closed) {
        try { const res = await this.fetch(`${entry.base}/health`, { signal: AbortSignal.timeout(2000) }); if (res.ok) return entry } catch {}
        await delay(500)
      }
      throw new Error(entry.exited ? '小红书 MCP 启动失败；请检查系统是否支持及内置浏览器下载是否可用。' : '小红书 MCP 启动超时，请检查网络并重试。')
    } catch (error) { this.instances.delete(accountId); child.kill(); throw error }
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
  async stop(accountId) {
    const running = this.instances.get(accountId)
    if (running) { this.instances.delete(accountId); running.child.kill('SIGTERM') }
    if (this.starting.has(accountId)) await this.starting.get(accountId).catch(() => {})
    const entry = this.instances.get(accountId)
    if (!entry) return
    this.instances.delete(accountId); entry.child.kill('SIGTERM')
  }
  close() { this.closed = true; for (const entry of this.instances.values()) entry.child.kill('SIGTERM'); this.instances.clear() }
}
