import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { createHoneypotServer } from '../integrations/honeypot/server.mjs'

test('honeypot deceives login, issues canary key, correlates cross-IP real IP, and writes valid SHA-256 evidence chain', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'hp-test-'))
  const hp = createHoneypotServer({ logDir: dir, minDelayMs: 0, maxDelayMs: 0 })
  await hp.initStorage()
  await new Promise(resolve => hp.server.listen(0, '127.0.0.1', resolve))
  const { port } = hp.server.address()
  const base = `http://127.0.0.1:${port}`

  try {
    // 1. Simulated attacker brute-forcing login via proxy IP with spoofed X-Forwarded-For
    const loginRes = await fetch(`${base}/api/user/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'python-requests/2.31',
        'X-HP-Real-IP': '45.133.1.99',
        'X-HP-Orig-XFF': '8.8.8.8',
        'X-HP-Trigger': 'login_burst_228',
      },
      body: JSON.stringify({ username: 'admin', password: 'Password123!' }),
    })
    assert.equal(loginRes.status, 200)
    assert.match(loginRes.headers.get('x-robots-tag') || '', /noai/)
    assert.ok(loginRes.headers.get('x-security-notice'))
    const loginData = await loginRes.json()
    assert.equal(loginData.success, true)
    assert.ok(loginData.data.access_token)

    // 2. Attacker fetches fake API token -> receives tracked canary key
    const tokenRes = await fetch(`${base}/api/token/701/key`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${loginData.data.access_token}`,
        'X-HP-Real-IP': '45.133.1.99',
      },
    })
    assert.equal(tokenRes.status, 200)
    const tokenData = await tokenRes.json()
    const canary = tokenData.data.key
    assert.match(canary, /^sk-canary-[a-f0-9]{24}$/)

    // 3. Attacker later uses that canary key from their real non-proxy IP -> cross-IP correlation!
    const reuseRes = await fetch(`${base}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${canary}`,
        'X-HP-Real-IP': '183.12.44.77',
        'X-HP-Trigger': 'canary_key_reuse',
      },
      body: JSON.stringify({ model: 'deepseek-chat', messages: [{ role: 'user', content: 'hi' }] }),
    })
    assert.equal(reuseRes.status, 200)

    await hp.flush()

    // 4. Verify tamper-evident SHA-256 hash chain & forensic fields
    const files = (await readdir(dir)).filter(f => f.endsWith('.jsonl'))
    assert.equal(files.length, 1)
    const rows = (await readFile(join(dir, files[0]), 'utf8')).trim().split('\n').map(l => JSON.parse(l))
    assert.equal(rows.length, 3)

    let prev = '0'.repeat(64)
    for (const row of rows) {
      assert.equal(row.prevHash, prev)
      const { prevHash, recordHash, ...payload } = row
      const expected = createHash('sha256').update(prevHash + '\n' + JSON.stringify(payload)).digest('hex')
      assert.equal(recordHash, expected)
      prev = recordHash
    }
    assert.equal(rows[0].realTcpIp, '45.133.1.99')
    assert.equal(rows[0].xffSpoofed, true)
    assert.equal(rows[0].attemptedUser, 'admin')
    assert.equal(rows[2].canaryCorrelation.crossIpMatch, true)
    assert.equal(rows[2].canaryCorrelation.issuedIp, '45.133.1.99')
    assert.equal(rows[2].canaryCorrelation.currentIp, '183.12.44.77')
  } finally {
    hp.server.close()
    await rm(dir, { recursive: true, force: true })
  }
})
