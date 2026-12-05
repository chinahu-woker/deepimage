import { isIP } from 'node:net'
import type { IncomingMessage } from 'node:http'
import { IP2Region } from 'ip2region/node'

export function normalizeAddress(value: unknown): string | null {
  if (typeof value !== 'string' || value.includes('%') || !isIP(value)) return null
  if (isIP(value) === 4) return value
  const canonical = new URL('http://[' + value + ']').hostname.slice(1, -1)
  const mapped = /^::ffff:([\da-f]+):([\da-f]+)$/.exec(canonical)
  if (!mapped) return canonical
  return mapped.slice(1).flatMap(h => [parseInt(h,16) >> 8, parseInt(h,16) & 255]).join('.')
}

export function clientAddress(req: { socket: Pick<IncomingMessage['socket'],'remoteAddress'>; headers: IncomingMessage['headers'] }, trustedProxyIp?: string) {
  const socket = normalizeAddress(req.socket.remoteAddress)
  if (socket && trustedProxyIp && socket === normalizeAddress(trustedProxyIp)) {
    return normalizeAddress(req.headers['x-forwarded-for'])
  }
  return socket
}

let locator: IP2Region | undefined
export function ipRegion(ip: string | null) {
  if (!ip) return '未知'
  if (/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|::1$|f[cd][\da-f]{2}:|fe[89ab][\da-f]:)/i.test(ip)) return '内网'
  locator ??= new IP2Region()
  const place = locator.lookup(ip)
  const code = place?.country?.code
  if (code === 'CN') return place?.subdivisions?.[0]?.name || '国内省份未知'
  if (code === 'HK') return '香港'
  if (code === 'MO') return '澳门'
  if (code === 'TW') return '台湾'
  return code ? '境外' : '未知'
}
