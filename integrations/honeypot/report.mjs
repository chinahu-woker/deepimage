#!/usr/bin/env node
// Forensic evidence verifier & summary reporter for deepoperation-honeypot.
import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

const LOG_DIR = process.env.HONEYPOT_LOG_DIR || '/var/log/deepoperation-honeypot'

function sha256(text) {
  return createHash('sha256').update(String(text)).digest('hex')
}

async function main() {
  const files = (await readdir(LOG_DIR).catch(() => [])).filter(f => /^evidence-\d{4}-\d{2}-\d{2}\.jsonl$/.test(f)).sort()
  if (!files.length) {
    console.log('暂无蜜罐取证记录：', LOG_DIR)
    return
  }

  let total = 0
  let brokenChains = 0
  const byIp = new Map()
  const crossIpHits = []

  for (const file of files) {
    const lines = (await readFile(join(LOG_DIR, file), 'utf8')).split('\n').filter(Boolean)
    let expectedPrev = null
    for (const line of lines) {
      total++
      const row = JSON.parse(line)
      const { prevHash, recordHash, ...payload } = row
      const recomputed = sha256(prevHash + '\n' + JSON.stringify(payload))
      if (recomputed !== recordHash || (expectedPrev && prevHash !== expectedPrev)) brokenChains++
      expectedPrev = recordHash

      const ip = row.realTcpIp || 'unknown'
      let stat = byIp.get(ip)
      if (!stat) {
        stat = { ip, count: 0, firstAt: row.at, lastAt: row.at, triggers: new Set(), paths: new Set(), users: new Set(), uas: new Set(), xffSpoofed: 0 }
        byIp.set(ip, stat)
      }
      stat.count++
      stat.lastAt = row.at
      if (row.triggerReason) stat.triggers.add(row.triggerReason)
      if (row.path) stat.paths.add(row.path)
      if (row.attemptedUser) stat.users.add(row.attemptedUser)
      if (row.headers?.userAgent) stat.uas.add(row.headers.userAgent.slice(0, 80))
      if (row.xffSpoofed) stat.xffSpoofed++
      if (row.canaryCorrelation?.crossIpMatch) crossIpHits.push(row.canaryCorrelation)
    }
  }

  console.log(`=== 蜜罐取证汇总 (${files.length} 个日志文件，共 ${total} 条记录) ===`)
  console.log(`SHA-256 证据链完整性：${brokenChains === 0 ? '通过（未被篡改）' : `异常（${brokenChains} 处断裂）`}\n`)

  const ranked = [...byIp.values()].sort((a, b) => b.count - a.count)
  for (const s of ranked.slice(0, 20)) {
    console.log(`IP: ${s.ip} | 请求数: ${s.count} | 伪造XFF次数: ${s.xffSpoofed}`)
    console.log(`  时间段: ${s.firstAt} ~ ${s.lastAt}`)
    console.log(`  触发原因: ${[...s.triggers].join(', ')}`)
    console.log(`  尝试账号: ${[...s.users].slice(0, 8).join(', ') || '-'}`)
    console.log(`  目标接口: ${[...s.paths].slice(0, 8).join(', ')}`)
    console.log(`  UA: ${[...s.uas].slice(0, 2).join(' | ') || '-'}\n`)
  }

  if (crossIpHits.length) {
    console.log(`=== 金丝雀令牌跨 IP 关联（疑似真实 IP 暴露）===`)
    for (const hit of crossIpHits) {
      console.log(`  令牌 ${hit.canary} | 诱捕IP: ${hit.issuedIp} -> 后续使用IP: ${hit.currentIp} (账号: ${hit.username})`)
    }
  }
}

main()
