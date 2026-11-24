import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'
import { spawn } from 'node:child_process'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { lstat, mkdir, readFile, writeFile } from 'node:fs/promises'

const PREFIX = 'deepoperation:v1:'
const SERVICE = 'cn.aikna.deepoperation.local-secrets.v1'
const keyLoads = new Map()

// Pipe secret material through stdin/stdout, never command arguments or error logs.
function runSecretProcess(command, args, input = '') {
  return new Promise((resolveResult, reject) => {
    const child = spawn(command, args, { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true })
    const chunks = []; let size = 0, done = false
    const timer = setTimeout(() => { child.kill(); finish(new Error('系统安全存储响应超时，请检查系统授权提示。')) }, 30000)
    function finish(error, value) { if (done) return; done = true; clearTimeout(timer); error ? reject(error) : resolveResult(value) }
    child.on('error', () => finish(new Error('无法访问系统安全存储。')))
    child.stdout.on('data', bytes => { size += bytes.length; if (size > 1024 * 1024) { child.kill(); finish(new Error('系统安全存储响应无效。')) } else chunks.push(bytes) })
    child.stderr.resume()
    child.on('close', code => { const error = new Error('系统安全存储操作未完成。'); error.exitCode = code; finish(code === 0 ? null : error, Buffer.concat(chunks).toString('utf8').trim()) })
    child.stdin.on('error', () => {})
    child.stdin.end(input)
  })
}
async function macKey(account, create, run) {
  const read = () => run('/usr/bin/security', ['find-generic-password', '-a', account, '-s', SERVICE, '-w'])
  let value
  try { value = await read() } catch (error) {
    if (!create || error.exitCode !== 44) throw new Error('无法解锁 deepOperation 的系统密钥，请检查钥匙串权限。')
    const candidate = randomBytes(32).toString('hex')
    // Fixed identifiers and hex-only key make this security CLI input non-interpolatable.
    await run('/usr/bin/security', ['-i'], `add-generic-password -a ${account} -s ${SERVICE} -w ${candidate}\n`).catch(() => {})
    value = await read().catch(() => { throw new Error('无法在系统钥匙串保存密钥；原有会话未被覆盖。') })
  }
  if (!/^[a-f0-9]{64}$/.test(value)) throw new Error('系统密钥格式无效。')
  return Buffer.from(value, 'hex')
}
async function dpapi(input, decrypt, run) {
  const script = `$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.Security; $bytes=[Convert]::FromBase64String([Console]::In.ReadToEnd()); $entropy=[Text.Encoding]::UTF8.GetBytes('${SERVICE}'); $out=[Security.Cryptography.ProtectedData]::${decrypt ? 'Unprotect' : 'Protect'}($bytes,$entropy,[Security.Cryptography.DataProtectionScope]::CurrentUser); [Console]::Out.Write([Convert]::ToBase64String($out))`
  const executable = join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')
  return Buffer.from(await run(executable, ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')], input.toString('base64')), 'base64')
}
async function windowsKey(home, create, run) {
  const directory = join(home, 'deepoperation-security'), file = join(directory, 'local-key-v1.dpapi')
  let wrapped
  try {
    const stat = await lstat(file)
    if (!stat.isFile() || stat.isSymbolicLink() || stat.size > 16384) throw new Error('系统密钥文件无效。')
    wrapped = await readFile(file)
  } catch (error) {
    if (error.code !== 'ENOENT' || !create) throw error
    await mkdir(directory, { recursive: true, mode: 0o700 })
    const encrypted = await dpapi(randomBytes(32), false, run)
    try { await writeFile(file, encrypted, { flag: 'wx', mode: 0o600 }) } catch (writeError) { if (writeError.code !== 'EEXIST') throw writeError }
    const stat = await lstat(file)
    if (!stat.isFile() || stat.isSymbolicLink() || stat.size > 16384) throw new Error('系统密钥文件无效。')
    wrapped = await readFile(file)
  }
  const key = await dpapi(wrapped, true, run)
  if (key.length !== 32) throw new Error('系统密钥无法解锁。')
  return key
}
export class LocalSecretBox {
  constructor(options = {}) {
    this.home = resolve(options.home || process.env.DSH_HOME || join(homedir(), '.dsh'))
    this.platform = options.platform || process.platform
    this.keyProvider = options.keyProvider
    this.run = options.run || runSecretProcess
  }
  async key(create) {
    if (this.keyProvider) return this.keyProvider(create)
    const id = createHash('sha256').update(this.home).digest('hex').slice(0, 32)
    const cacheId = `${this.platform}:${this.home}`
    if (!keyLoads.has(cacheId)) {
      const pending = this.platform === 'darwin' ? macKey(id, create, this.run) : this.platform === 'win32' ? windowsKey(this.home, create, this.run) : Promise.reject(new Error('当前系统暂不支持 deepOperation 会话安全存储。'))
      keyLoads.set(cacheId, pending)
      pending.catch(() => { if (keyLoads.get(cacheId) === pending) keyLoads.delete(cacheId) })
    }
    return keyLoads.get(cacheId)
  }
  async seal(text, context) {
    if (typeof text !== 'string' || Buffer.byteLength(text) > 1024 * 1024 || typeof context !== 'string' || !context) throw new Error('待保护的会话数据无效。')
    const nonce = randomBytes(12), cipher = createCipheriv('aes-256-gcm', await this.key(true), nonce, { authTagLength: 16 })
    cipher.setAAD(Buffer.from(`${PREFIX}${context}`))
    const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()])
    return PREFIX + Buffer.concat([nonce, cipher.getAuthTag(), encrypted]).toString('base64')
  }
  async open(value, context) {
    if (typeof value !== 'string' || !value.startsWith(PREFIX) || value.length > 2 * 1024 * 1024) throw new Error('会话密文格式无效。')
    const encoded = value.slice(PREFIX.length), bytes = Buffer.from(encoded, 'base64')
    if (bytes.length < 28 || bytes.toString('base64') !== encoded) throw new Error('会话密文格式无效。')
    const key = await this.key(false)
    try {
      const decipher = createDecipheriv('aes-256-gcm', key, bytes.subarray(0, 12), { authTagLength: 16 })
      decipher.setAAD(Buffer.from(`${PREFIX}${context}`)); decipher.setAuthTag(bytes.subarray(12, 28))
      return Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString('utf8')
    } catch { throw new Error('会话解密校验失败；原数据已保留，请重新登录或恢复系统密钥。') }
  }
}
export class SessionSecrets {
  constructor(credentials, box = new LocalSecretBox()) { this.credentials = credentials; this.box = box }
  async prepare() { await this.box.key(true) }
  async resolve(ref) {
    const record = await this.credentials.resolve(ref)
    if (!record?.value) return record
    if (record.value.startsWith('deepoperation:')) return { ...record, value: await this.box.open(record.value, ref) }
    // Legacy plaintext is preserved until a successful login/refresh commits a new encrypted value.
    return record
  }
  async set(ref, value) { return this.credentials.set(ref, await this.box.seal(value, ref)) }
  async unset(ref) { return this.credentials.unset(ref) }
}
