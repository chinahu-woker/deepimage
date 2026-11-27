import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'
import { WebSocket } from 'ws'
import { createControlFrame } from '@dsh-remote/protocol'
import { generateKeyPair } from '../../upstream/ds-harness-remote/packages/crypto/src/index.js'
import { Gateway } from '../src/relay/gateway.js'
import { RelayTelemetry } from '../src/relay/telemetry.js'
import { Store } from '../src/store.js'

test('traffic rates expire while lifetime totals survive; unavailable history is not zero', () => {
  let now = Date.UTC(2026, 10, 26, 0, 0, 0)
  const stats = new RelayTelemetry(() => now)
  stats.recordTraffic('host', 1024); stats.recordTraffic('client', 512)
  now += 30_000
  const first = stats.snapshot()
  assert.equal(first.traffic.totalBytes, 1536)
  assert.equal(first.traffic.bytesPerSecond, 1536 / 30)
  assert.equal(first.trend.at(-1)!.hostToClientBytes, 1024)
  assert.equal(first.trend[0].hostToClientBytes, null)
  now += 60_000
  assert.equal(stats.snapshot().traffic.bytesPerSecond, 0)
  assert.equal(stats.snapshot().traffic.totalBytes, 1536)
  now += 61 * 60_000
  assert.equal(stats.snapshot().trend.length, 60)
  assert.equal(stats.snapshot().trend.some(p => p.hostToClientBytes), false)
  assert.equal(new RelayTelemetry(() => now).snapshot().traffic.totalBytes, 0)
})

test('latency percentiles use actual samples and expire instead of becoming a zero RTT', () => {
  let now = Date.UTC(2026, 10, 26)
  const stats = new RelayTelemetry(() => now)
  assert.equal(stats.snapshot().latency.averageMs, null)
  for (let n = 1; n <= 100; n++) stats.recordLatency(n)
  assert.deepEqual(stats.snapshot().latency, { samples: 100, averageMs: 50.5, p95Ms: 95, windowMinutes: 5 })
  now += 5 * 60_000
  assert.equal(stats.snapshot().latency.samples, 0)
  assert.equal(stats.snapshot().latency.p95Ms, null)
  assert.equal(stats.snapshot().trend.at(-1)!.averageMs, null)
})

test('only a matching unconsumed heartbeat pong records latency', async t => {
  t.mock.timers.enable({ apis: ['setInterval'] })
  const store = Store.memory(), server = createServer()
  const gateway = new Gateway(server, store, 'http://127.0.0.1', { heartbeatIntervalMs: 5000, logLevel: 'silent' })
  server.listen(0, '127.0.0.1'); await once(server, 'listening')
  const id = randomUUID(), credentials = store.register({ deviceId: id, role: 'client', name: 'Phone', platform: 'android', identityKey: generateKeyPair().publicKey, clientVersion: '0.1.7' }, 'fixture')
  const ws = new WebSocket(`ws://127.0.0.1:${(server.address() as any).port}/ws/v1/connect`)
  t.after(async () => { ws.terminate(); gateway.close(); await new Promise<void>(resolve => server.close(() => resolve())); await store.close() })
  await once(ws, 'open')
  let response = once(ws, 'message')
  ws.send(JSON.stringify(createControlFrame('hello', { deviceId: id, role: 'client', accessToken: credentials.accessToken, protocols: [1], capabilities: ['transport.relay'] })))
  await response
  assert.equal(gateway.telemetry.snapshot().latency.samples, 0)
  response = once(ws, 'message'); t.mock.timers.tick(5000)
  const [raw] = await response, nonce = JSON.parse(raw.toString()).payload.nonce
  ws.send(JSON.stringify(createControlFrame('pong', { nonce: 'wrong-nonce' })))
  await new Promise(resolve => setTimeout(resolve, 10))
  assert.equal(gateway.telemetry.snapshot().latency.samples, 0)
  const pong = JSON.stringify(createControlFrame('pong', { nonce }))
  ws.send(pong); ws.send(pong)
  for (let i = 0; i < 50 && !gateway.telemetry.snapshot().latency.samples; i++) await new Promise(resolve => setTimeout(resolve, 10))
  assert.equal(gateway.telemetry.snapshot().latency.samples, 1)
  assert.ok(gateway.peers.get(id)!.rttMs! >= 0)
})
