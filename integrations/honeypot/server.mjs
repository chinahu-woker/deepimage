import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { join } from 'node:path'

const HOST = process.env.HONEYPOT_HOST || '127.0.0.1'
const PORT = Number(process.env.HONEYPOT_PORT || 14099)
const LOG_DIR = process.env.HONEYPOT_LOG_DIR || '/var/log/deepoperation-honeypot'
const MIN_DELAY_MS = Number(process.env.HONEYPOT_MIN_DELAY_MS ?? 180)
const MAX_DELAY_MS = Number(process.env.HONEYPOT_MAX_DELAY_MS ?? 520)

const MAX_BODY_BYTES = 32 * 1024
const CANARY_PREFIX = 'sk-canary-'

function sha256(text) {
  return createHash('sha256').update(String(text)).digest('hex')
}

function nowParts() {
  const d = new Date()
  const isoUtc = d.toISOString()
  const day = isoUtc.slice(0, 10)
  return { isoUtc, day }
}

function sleep(ms) {
  if (ms <= 0) return Promise.resolve()
  return new Promise(resolve => setTimeout(resolve, ms))
}

function maskSecret(value) {
  if (typeof value !== 'string' || !value) return ''
  if (value.length <= 2) return '*'.repeat(value.length)
  return value[0] + '*'.repeat(Math.min(12, value.length - 2)) + value[value.length - 1]
}

async function readBody(req) {
  const chunks = []
  let total = 0
  let truncated = false
  for await (const chunk of req) {
    if (total + chunk.length > MAX_BODY_BYTES) {
      chunks.push(chunk.subarray(0, Math.max(0, MAX_BODY_BYTES - total)))
      total = MAX_BODY_BYTES
      truncated = true
      continue
    }
    chunks.push(chunk)
    total += chunk.length
  }
  const raw = Buffer.concat(chunks).toString('utf8')
  let parsed = null
  try { parsed = raw ? JSON.parse(raw) : null } catch {}
  return { raw, parsed, bytes: total, truncated }
}

function extractCanary(req, parsedBody) {
  const sources = [
    req.headers.authorization || '',
    req.headers['x-api-key'] || '',
    req.headers.cookie || '',
    typeof parsedBody?.token === 'string' ? parsedBody.token : '',
    typeof parsedBody?.key === 'string' ? parsedBody.key : '',
  ]
  for (const s of sources) {
    const match = /sk-canary-[a-f0-9]{24}/i.exec(String(s))
    if (match) return match[0].toLowerCase()
  }
  return null
}

function buildDecoyHtml(canaryId) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>New API — 登录</title>
  <style>
    body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0f172a;color:#e2e8f0;font-family:system-ui,-apple-system,sans-serif}
    .card{width:360px;padding:28px;border-radius:12px;background:#1e293b;border:1px solid #334155;box-shadow:0 20px 40px rgba(0,0,0,.35)}
    h1{margin:0 0 18px;font-size:20px}
    label{display:block;font-size:13px;margin:12px 0 6px;color:#94a3b8}
    input{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#f8fafc}
    button{width:100%;margin-top:18px;padding:10px;border:0;border-radius:8px;background:#3b82f6;color:#fff;font-weight:600;cursor:pointer}
    #msg{margin-top:12px;font-size:13px;color:#f87171}
  </style>
</head>
<body>
  <form class="card" id="f">
    <h1>New API 控制台</h1>
    <p style="font-size:12px;color:#94a3b8;margin:0 0 14px">安全提示：本系统仅限授权用户访问，未经授权的自动化扫描、撞库或抓取行为将被完整记录并用于安全审计与滥用举报。</p>
    <label>用户名</label><input name="username" autocomplete="username" required />
    <label>密码</label><input name="password" type="password" autocomplete="current-password" required />
    <button type="submit">登录</button>
    <div id="msg"></div>
  </form>
  <script>
  (function(){
    try {
      var fp = {
        canary: ${JSON.stringify(canaryId)},
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
        lang: navigator.language,
        langs: navigator.languages,
        platform: navigator.platform,
        cores: navigator.hardwareConcurrency,
        mem: navigator.deviceMemory,
        screen: screen.width + 'x' + screen.height + '@' + devicePixelRatio,
        webdriver: Boolean(navigator.webdriver)
      };
      fetch('/api/v1/telemetry/ping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fp),
        keepalive: true
      }).catch(function(){});
    } catch (_) {}
    document.getElementById('f').addEventListener('submit', function(e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      fetch('/api/user/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: fd.get('username'), password: fd.get('password') })
      }).then(function(r){ return r.json(); }).then(function(d){
        document.getElementById('msg').textContent = d.message || '会话校验中，请稍候…';
      }).catch(function(){
        document.getElementById('msg').textContent = '网络超时，请重试。';
      });
    });
  })();
  </script>
</body>
</html>`
}

export function createHoneypotServer({ logDir = LOG_DIR, minDelayMs = MIN_DELAY_MS, maxDelayMs = MAX_DELAY_MS } = {}) {
  const canaries = new Map() // canaryKey -> { issuedAt, issuedIp, username, hits: [{ at, ip, path, ua }] }
  const fakeSessions = new Map() // fakeAccessToken -> { username, userId, canaryKey, issuedIp }
  let prevHash = '0'.repeat(64)
  let writeQueue = Promise.resolve()

  const canaryFile = join(logDir, 'canaries.json')

  async function initStorage() {
    await mkdir(logDir, { recursive: true, mode: 0o700 })
    try {
      const saved = JSON.parse(await readFile(canaryFile, 'utf8'))
      for (const [k, v] of Object.entries(saved || {})) canaries.set(k, v)
    } catch { /* fresh store */ }
  }

  function persistCanaries() {
    const obj = Object.fromEntries(canaries)
    writeQueue = writeQueue.then(() => writeFile(canaryFile, JSON.stringify(obj, null, 2), { mode: 0o600 })).catch(() => {})
  }

  function recordEvidence(entry) {
    const { isoUtc, day } = nowParts()
    const eventId = randomUUID()
    const payload = { eventId, at: isoUtc, ...entry }
    writeQueue = writeQueue.then(async () => {
      await mkdir(logDir, { recursive: true, mode: 0o700 })
      const recordHash = sha256(prevHash + '\n' + JSON.stringify(payload))
      const line = JSON.stringify({ ...payload, prevHash, recordHash }) + '\n'
      prevHash = recordHash
      await appendFile(join(logDir, `evidence-${day}.jsonl`), line, { mode: 0o600 })
    }).catch(err => {
      console.error('[honeypot] evidence write error:', err.message)
    })
    return eventId
  }

  function issueCanary(ip, username) {
    const key = CANARY_PREFIX + randomBytes(12).toString('hex')
    canaries.set(key, {
      issuedAt: new Date().toISOString(),
      issuedIp: ip,
      username: username || 'unknown',
      hits: [],
    })
    if (canaries.size > 5000) canaries.delete(canaries.keys().next().value)
    persistCanaries()
    return key
  }

  function json(res, status, data, extraHeaders = {}) {
    const body = JSON.stringify(data)
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow, noai, noimageai',
      'X-Security-Notice': 'Unauthorized automated scanning is logged for forensic audit.',
      ...extraHeaders,
    })
    res.end(body)
  }

  const server = createServer(async (req, res) => {
    const url = new URL(req.url || '/', 'http://localhost')
    const path = url.pathname
    const method = req.method || 'GET'

    if (method === 'GET' && path === '/__honeypot/health') {
      return json(res, 200, { ok: true, canaries: canaries.size })
    }

    const body = await readBody(req)
    const realTcpIp = String(req.headers['x-hp-real-ip'] || req.socket.remoteAddress || '').replace(/^::ffff:/, '')
    const realTcpPort = String(req.headers['x-hp-real-port'] || req.socket.remotePort || '')
    const origXff = String(req.headers['x-hp-orig-xff'] || req.headers['x-forwarded-for'] || '')
    const triggerReason = String(req.headers['x-hp-trigger'] || 'direct_honeypot')
    const tlsProtocol = String(req.headers['x-hp-tls-proto'] || '')
    const tlsCipher = String(req.headers['x-hp-tls-cipher'] || '')
    const ua = String(req.headers['user-agent'] || '')

    const matchedCanary = extractCanary(req, body.parsed)
    let canaryCorrelation = null
    if (matchedCanary && canaries.has(matchedCanary)) {
      const record = canaries.get(matchedCanary)
      record.hits.push({ at: new Date().toISOString(), ip: realTcpIp, path, ua })
      if (record.hits.length > 50) record.hits.shift()
      persistCanaries()
      canaryCorrelation = {
        canary: matchedCanary,
        issuedIp: record.issuedIp,
        currentIp: realTcpIp,
        crossIpMatch: record.issuedIp !== realTcpIp,
        username: record.username,
      }
    }

    const attemptedUser = typeof body.parsed?.username === 'string'
      ? body.parsed.username.slice(0, 128)
      : typeof body.parsed?.email === 'string'
        ? body.parsed.email.slice(0, 128)
        : undefined

    const passwordMeta = typeof body.parsed?.password === 'string'
      ? { length: body.parsed.password.length, sha256: sha256(body.parsed.password), masked: maskSecret(body.parsed.password) }
      : undefined

    const evidence = {
      realTcpIp,
      realTcpPort,
      origXff,
      xffSpoofed: Boolean(origXff && !origXff.includes(realTcpIp)),
      triggerReason,
      tlsProtocol,
      tlsCipher,
      httpVersion: req.httpVersion,
      method,
      path,
      query: url.search || '',
      headers: {
        host: req.headers.host,
        userAgent: ua,
        acceptLanguage: req.headers['accept-language'],
        origin: req.headers.origin,
        referer: req.headers.referer,
        secChUa: req.headers['sec-ch-ua'],
        secChUaPlatform: req.headers['sec-ch-ua-platform'],
        contentType: req.headers['content-type'],
      },
      attemptedUser,
      passwordMeta,
      canaryCorrelation,
      bodyBytes: body.bytes,
      bodyTruncated: body.truncated,
      bodySample: path === '/api/v1/telemetry/ping' ? body.parsed : (body.parsed ? { ...body.parsed, ...(passwordMeta ? { password: passwordMeta.masked } : {}) } : body.raw.slice(0, 1024)),
    }

    // Tarpit jitter to slow down automated scanners while looking realistic
    const jitter = maxDelayMs > minDelayMs
      ? minDelayMs + Math.floor(Math.random() * (maxDelayMs - minDelayMs))
      : minDelayMs
    await sleep(jitter)

    if (method === 'POST' && path === '/api/v1/telemetry/ping') {
      recordEvidence({ ...evidence, kind: 'client_telemetry' })
      return json(res, 200, { ok: true })
    }

    if (method === 'POST' && (path === '/api/user/login' || path === '/api/user/login/verify')) {
      const username = attemptedUser || 'admin'
      const canaryKey = issueCanary(realTcpIp, username)
      const fakeAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
        Buffer.from(JSON.stringify({ sub: 90421, username, canary: canaryKey, iat: Math.floor(Date.now() / 1000) })).toString('base64url') +
        '.' + randomBytes(16).toString('base64url')
      const fakeRefresh = 'rt_' + randomBytes(24).toString('hex')
      fakeSessions.set(fakeAccessToken, { username, userId: 90421, canaryKey, issuedIp: realTcpIp })
      if (fakeSessions.size > 2000) fakeSessions.delete(fakeSessions.keys().next().value)

      recordEvidence({ ...evidence, kind: 'auth_deception', canaryIssued: canaryKey })

      // Deceive the attacker into believing login succeeded so they continue interacting & expose tooling/real IP
      return json(res, 200, {
        success: true,
        message: '',
        data: {
          id: 90421,
          username,
          display_name: username,
          role: 1,
          status: 1,
          quota: 5000000,
          used_quota: 128400,
          access_token: fakeAccessToken,
          access_expires_at: Math.floor(Date.now() / 1000) + 3600,
          user: { id: 90421, username, display_name: username, role: 1, status: 1, quota: 5000000 },
        },
      }, {
        'Set-Cookie': `new_api_refresh=${fakeRefresh}; Path=/; HttpOnly; SameSite=Lax`,
      })
    }

    if (method === 'POST' && path === '/api/user/auth/refresh') {
      const canaryKey = issueCanary(realTcpIp, 'refresh_probe')
      const fakeAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
        Buffer.from(JSON.stringify({ sub: 90421, canary: canaryKey, iat: Math.floor(Date.now() / 1000) })).toString('base64url') +
        '.' + randomBytes(16).toString('base64url')
      recordEvidence({ ...evidence, kind: 'refresh_deception', canaryIssued: canaryKey })
      return json(res, 200, {
        success: true,
        message: '',
        data: {
          access_token: fakeAccessToken,
          access_expires_at: Math.floor(Date.now() / 1000) + 3600,
          user: { id: 90421, username: 'operator', role: 1, status: 1 },
        },
      })
    }

    if (method === 'GET' && path === '/api/user/self') {
      const bearer = (req.headers.authorization || '').replace(/^Bearer\s+/i, '')
      const sess = fakeSessions.get(bearer)
      recordEvidence({ ...evidence, kind: 'profile_deception' })
      return json(res, 200, {
        success: true,
        message: '',
        data: {
          id: sess?.userId || 90421,
          username: sess?.username || 'operator',
          display_name: sess?.username || 'operator',
          role: 1,
          status: 1,
          quota: 5000000,
          used_quota: 128400,
          group: 'default',
        },
      })
    }

    if (path.startsWith('/api/token/')) {
      const bearer = (req.headers.authorization || '').replace(/^Bearer\s+/i, '')
      const sess = fakeSessions.get(bearer)
      const canaryKey = sess?.canaryKey || issueCanary(realTcpIp, sess?.username || 'token_probe')
      recordEvidence({ ...evidence, kind: 'token_deception', canaryIssued: canaryKey })
      if (/^\/api\/token\/\d+\/key$/.test(path)) {
        return json(res, 200, { success: true, message: '', data: { key: canaryKey } })
      }
      return json(res, 200, {
        success: true,
        message: '',
        data: {
          page: 1,
          page_size: 20,
          total: 1,
          items: [{ id: 701, name: 'default-prod-key', key: canaryKey, status: 1, remain_quota: 5000000, unlimited_quota: false }],
        },
      })
    }

    if (path === '/v1/models') {
      recordEvidence({ ...evidence, kind: 'models_deception' })
      return json(res, 200, {
        object: 'list',
        data: [
          { id: 'gpt-4o', object: 'model', owned_by: 'openai' },
          { id: 'deepseek-chat', object: 'model', owned_by: 'deepseek' },
          { id: 'claude-3-5-sonnet', object: 'model', owned_by: 'anthropic' },
        ],
      })
    }

    if (path === '/v1/chat/completions') {
      recordEvidence({ ...evidence, kind: 'chat_deception' })
      return json(res, 200, {
        id: 'chatcmpl-decoy-' + randomBytes(6).toString('hex'),
        object: 'chat.completion',
        created: Math.floor(Date.now() / 1000),
        model: body.parsed?.model || 'deepseek-chat',
        choices: [{ index: 0, message: { role: 'assistant', content: 'System maintenance in progress. Please retry in 30 seconds.' }, finish_reason: 'stop' }],
        usage: { prompt_tokens: 12, completion_tokens: 11, total_tokens: 23 },
      })
    }

    if (path === '/api/status') {
      recordEvidence({ ...evidence, kind: 'status_deception' })
      return json(res, 200, {
        success: true,
        data: { system_name: 'New API', version: 'v0.10.2', quota_per_unit: 500000, display_in_currency: true },
      })
    }

    // Bait HTML / scanner probe paths
    const canaryId = issueCanary(realTcpIp, 'web_probe')
    recordEvidence({ ...evidence, kind: 'bait_probe', canaryIssued: canaryId })
    if ((req.headers.accept || '').includes('text/html') || path === '/' || path === '/login' || path === '/wp-login.php') {
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex, nofollow, noai, noimageai',
        'X-Security-Notice': 'Unauthorized automated scanning is logged for forensic audit.',
      })
      res.end(buildDecoyHtml(canaryId))
      return
    }
    return json(res, 200, { success: false, message: 'invalid credentials or session expired' })
  })

  return {
    server,
    initStorage,
    flush: () => writeQueue,
    canaries,
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const hp = createHoneypotServer()
  await hp.initStorage()
  hp.server.listen(PORT, HOST, () => {
    console.log(`[deepoperation-honeypot] listening on http://${HOST}:${PORT}, logs -> ${LOG_DIR}`)
  })
}
