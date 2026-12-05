import { execFile } from 'node:child_process'
import { constants } from 'node:fs'
import { open, access } from 'node:fs/promises'
import { createServer } from 'node:http'
import { isIP } from 'node:net'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { promisify } from 'node:util'

const run = promisify(execFile)
const unit = 'deepoperation-honeypot.service'
const directory = '/var/log/deepoperation-honeypot'
const windowBytes = 256 * 1024
const knownPaths = new Set(['/wp-login.php','/phpinfo.php','/backup.sql','/debug/pprof','/admin/config.json',
  '/api/admin/export','/api/v1/admin/keys','/api/v1/telemetry/ping','/api/user/login','/api/user/login/verify',
  '/api/user/auth/refresh','/api/user/register','/api/user/self','/api/token/','/v1/chat/completions','/v1/models','/api/status'])
const reasons = /^(quarantined:)?(bait_path|direct_honeypot|client_telemetry|canary_key_reuse|login_burst|refresh_flood)(?:_\d{1,8})?$/

// Return only display fields. Evidence may include attacker-controlled text and credentials.
function event(row) {
  if (!row || !Number.isFinite(Date.parse(row.at))) return null
  return {
    at: new Date(row.at).toISOString(), ip: isIP(row.realTcpIp) ? row.realTcpIp : null,
    method: ['GET','POST','PUT','PATCH','DELETE','OPTIONS','HEAD'].includes(row.method) ? row.method : '其他',
    path: knownPaths.has(row.path) ? row.path : '其他路径',
    trigger: reasons.test(row.triggerReason) ? row.triggerReason : '其他触发',
    crossIp: row.canaryCorrelation?.crossIpMatch === true, xffMismatch: row.xffSpoofed === true,
  }
}

export async function recentEvents(dir = directory, now = Date.now()) {
  await access(dir, constants.R_OK | constants.X_OK)
  const items = []
  let skipped = 0, limited = false
  // Fixed UTC filenames, fixed read budget even on a busy host.
  for (let days = 0; days < 7 && items.length < 50; days++) {
    const date = new Date(now - days * 86400000).toISOString().slice(0, 10)
    let file
    try {
      file = await open(join(dir, 'evidence-' + date + '.jsonl'), constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK)
    } catch (err) {
      if (err.code === 'ENOENT') continue
      throw err
    }
    try {
      const stat = await file.stat()
      if (!stat.isFile()) throw new Error('Invalid evidence file')
      const start = Math.max(0, stat.size - windowBytes)
      const buffer = Buffer.alloc(stat.size - start)
      const { bytesRead } = await file.read(buffer, 0, buffer.length, start)
      const lines = buffer.subarray(0, bytesRead).toString('utf8').split('\n')
      if (start) { lines.shift(); limited = true }
      // The last element may still be in the middle of an append.
      lines.pop()
      for (const line of lines.reverse()) {
        if (items.length >= 50) break
        try {
          const value = event(JSON.parse(line))
          if (value) items.push(value)
          else skipped++
        } catch { skipped++ }
      }
    } finally { await file.close() }
  }
  return { items, skipped, limited }
}

async function snapshot() {
  const [info, health, records] = await Promise.all([
    run('/usr/bin/systemctl', ['show', unit, '--property=LoadState,ActiveState,SubState,NRestarts'], {timeout: 2500}),
    fetch('http://127.0.0.1:14099/__honeypot/health', {signal: AbortSignal.timeout(1500), redirect: 'error'})
      .then(async r => r.ok && (await r.json()).ok === true).catch(() => false),
    recentEvents().catch(() => null),
  ])
  const properties = Object.fromEntries(info.stdout.trim().split('\n').map(line => line.split('=')))
  return { checkedAt: new Date().toISOString(), loaded: properties.LoadState === 'loaded',
    state: properties.ActiveState, subState: properties.SubState, restarts: Number(properties.NRestarts) || 0,
    responding: health, records }
}

// systemd owns the private Unix listener (fd 3). The relay has no shell, Docker or D-Bus access.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.env.LISTEN_PID !== String(process.pid) || process.env.LISTEN_FDS !== '1') throw new Error('Expected systemd socket')
  let reading, cached, expires = 0, starting
  const server = createServer(async (req, res) => {
    res.setHeader('Content-Type','application/json')
    res.setHeader('Cache-Control','no-store')
    try {
      if (req.method === 'POST' && req.url === '/start') {
        starting ??= run('/usr/bin/systemctl',['start', unit],{timeout: 5000}).finally(() => { starting = undefined })
        await starting
        expires = 0
        res.end('{"accepted":true}')
      } else if (req.method === 'GET' && req.url === '/status') {
        if (!cached || Date.now() >= expires) {
          reading ??= snapshot().finally(() => { reading = undefined })
          cached = await reading
          expires = Date.now() + 2000
        }
        res.end(JSON.stringify(cached))
      } else { res.writeHead(404); res.end('{}') }
    } catch { res.writeHead(503); res.end('{}') }
  })
  server.requestTimeout = 8000
  server.listen({fd: 3})
}
