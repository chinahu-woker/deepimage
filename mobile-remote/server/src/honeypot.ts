import { request as requestHoneypot } from 'node:http'
import { ApiError } from './store.js'

export function honeypotRequest(action: 'status' | 'start', socketPath = '/run/deepoperation-honeypot-admin/monitor.sock'): Promise<unknown> {
  const failure = () => new ApiError(action === 'start' ? 'HONEYPOT_START_FAILED' : 'HONEYPOT_MONITOR_UNAVAILABLE', 503)
  return new Promise((resolve, reject) => {
    const req = requestHoneypot({ socketPath, path: '/' + action, method: action === 'start' ? 'POST' : 'GET',
      signal: AbortSignal.timeout(7000) }, res => {
      let size = 0
      const chunks: Buffer[] = []
      res.on('error', () => reject(failure()))
      res.on('data', (chunk: Buffer) => {
        size += chunk.length
        if (size > 65536) req.destroy(failure())
        else chunks.push(chunk)
      })
      res.on('end', () => {
        if (res.statusCode !== 200) return reject(failure())
        try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))) } catch { reject(failure()) }
      })
    })
    req.on('error', () => reject(failure()))
    req.end()
  })
}
