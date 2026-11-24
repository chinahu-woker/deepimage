import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { WebSocket } from 'ws'
import { createControlFrame } from '@dsh-remote/protocol'
import { NoiseIkSession, createNoisePrologue, generateKeyPair, toBase64Url, fromBase64Url } from '../../upstream/ds-harness-remote/packages/crypto/src/index.js'
import { Store } from '../src/store.js'
import { NewApi } from '../src/newapi.js'
import { createRemoteServer } from '../src/server.js'

class Wire {
  messages: any[] = []
  constructor(readonly ws: WebSocket) { ws.on('message', raw => this.messages.push(JSON.parse(raw.toString()))) }
  send(type: Parameters<typeof createControlFrame>[0], payload: unknown) { this.ws.send(JSON.stringify(createControlFrame(type, payload))) }
  async next(type: string) {
    const until = Date.now() + 4000
    while (Date.now() < until) {
      const i = this.messages.findIndex(m => m.type === type)
      if (i >= 0) return this.messages.splice(i, 1)[0].payload
      await new Promise(r => setTimeout(r, 10))
    }
    throw new Error(`Missing ${type}`)
  }
}
function upstream(): typeof fetch {
  return (async (url: any, init?: RequestInit) => {
    const path = new URL(url).pathname
    const input = init?.body ? JSON.parse(String(init.body)) : {}
    if (path === '/api/user/login') {
      if (input.password !== 'test-password') return Response.json({ success: false })
      if (input.username === '2fa') return Response.json({ success: true, data: { require_verification: true, flow_token: 'upstream-flow', methods: [{ method: '2fa', available: true }] } })
      return Response.json({ success: true, data: { access_token: input.username === 'bob' ? 'newapi-2' : 'newapi-1' } })
    }
    if (path === '/api/user/login/verify') return Response.json({ success: input.code === '123456', data: { access_token: 'newapi-1' } })
    if (path === '/api/user/self') {
      const auth = new Headers(init?.headers).get('authorization')
      if (!['Bearer newapi-1', 'Bearer newapi-2'].includes(auth || '')) return new Response('', { status: 401 })
      return Response.json({ success: true, data: { id: auth === 'Bearer newapi-2' ? 2 : 1, status: 1 } })
    }
    return new Response('', { status: 404 })
  }) as typeof fetch
}
async function setup(t: any) {
  const app = createRemoteServer({ store: Store.memory(), newApi: new NewApi('https://newapi.example', upstream()), publicUrl: 'http://127.0.0.1' })
  app.server.listen(0, '127.0.0.1'); await once(app.server, 'listening')
  const base = `http://127.0.0.1:${(app.server.address() as any).port}`
  const sockets: WebSocket[] = []
  t.after(async () => { sockets.forEach(ws => ws.terminate()); await app.close() })
  async function request(path: string, method = 'GET', body?: unknown, token?: string) {
    const res = await fetch(base + '/api/v1' + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) })
    return { status: res.status, data: await res.json() as any }
  }
  async function login(username: string) { const res = await request('/auth/newapi/login', 'POST', { username, password: 'test-password' }); assert.equal(res.status, 200); return res.data }
  async function device(role: 'host' | 'client', account: string) {
    const keys = generateKeyPair(), descriptor = { deviceId: randomUUID(), identityKey: keys.publicKey, name: 'test-device', role, platform: 'linux', clientVersion: '0.6.3' }
    const res = await request('/devices/register', 'POST', { v: 1, device: descriptor }, account)
    assert.equal(res.status, 200)
    return { ...descriptor, keys, ...res.data }
  }
  async function socket(d: any) {
    const ws = new WebSocket(base.replace('http:', 'ws:') + '/ws/v1/connect'); sockets.push(ws)
    const wire = new Wire(ws); await once(ws, 'open')
    wire.send('hello', { role: d.role, deviceId: d.deviceId, accessToken: d.accessToken, protocols: [1], capabilities: ['transport.relay'], clientVersion: '0.6.3' })
    const ack = await wire.next('hello.ack'); assert.equal(ack.webrtcEnabled, false)
    return wire
  }
  async function pair(h: any, c: any) {
    const p = await request('/pairings', 'POST', {}, h.accessToken)
    assert.equal(p.status, 200)
    assert.equal((await request('/pairings/claim', 'POST', { id: p.data.id, code: p.data.code }, c.accessToken)).status, 200)
    assert.equal((await request(`/pairings/${p.data.id}/decision`, 'POST', { approve: true }, h.accessToken)).status, 200)
  }
  return { app, request, login, device, socket, pair }
}
test('New API login, 2FA, exchange and scoped device credentials', async t => {
  const { request, login, device } = await setup(t)
  const challenge = await login('2fa')
  assert.equal(challenge.requireVerification, true)
  assert.equal(JSON.stringify(challenge).includes('upstream-flow'), false)
  const verified = await request('/auth/newapi/verify', 'POST', { challengeId: challenge.challengeId, code: '123456' })
  assert.equal(verified.status, 200)
  assert.equal((await request('/auth/newapi/verify', 'POST', { challengeId: challenge.challengeId, code: '123456' })).status, 401)
  assert.equal((await request('/auth/newapi/exchange', 'POST', {}, 'sk-model-key')).status, 401)
  const h = await device('host', verified.data.token)
  assert.equal((await request('/devices/register', 'POST', {}, h.accessToken)).status, 401)
  const refreshed = await request('/auth/refresh', 'POST', { deviceId: h.deviceId, refreshToken: h.refreshToken })
  assert.equal(refreshed.status, 200)
  assert.equal((await request('/auth/refresh', 'POST', { deviceId: h.deviceId, refreshToken: h.refreshToken })).status, 401)
  assert.equal((await request('/me', 'GET', undefined, refreshed.data.accessToken)).status, 200)
})
test('cross-account and unpaired devices are rejected at HTTP and WebSocket boundaries', async t => {
  const { request, login, device, socket } = await setup(t)
  const alice = await login('alice'), bob = await login('bob')
  const h = await device('host', alice.token), c = await device('client', alice.token), foreign = await device('client', bob.token)
  const pairing = await request('/pairings', 'POST', {}, h.accessToken)
  assert.equal((await request('/pairings/claim', 'POST', { id: pairing.data.id, code: pairing.data.code }, foreign.accessToken)).status, 403)
  for (const client of [c, foreign]) {
    assert.deepEqual((await request('/devices', 'GET', undefined, client.accessToken)).data.items, [])
    assert.equal((await request(`/devices/${h.deviceId}`, 'GET', undefined, client.accessToken)).status, 403)
  }
  await socket(h)
  const client = await socket(foreign)
  client.send('connect.request', { hostDeviceId: h.deviceId, preferredTransports: ['relay'] })
  assert.equal((await client.next('error')).code, 'MEMBERSHIP_REQUIRED')
})
test('approved pair relays real Noise ciphertext, rejects replay, and revocation closes access', async t => {
  const { request, login, device, socket, pair } = await setup(t)
  const account = await login('alice'), h = await device('host', account.token), c = await device('client', account.token)
  await pair(h, c)
  assert.equal((await request('/devices', 'GET', undefined, c.accessToken)).data.items.length, 1)
  const host = await socket(h), client = await socket(c)
  client.send('connect.request', { hostDeviceId: h.deviceId, preferredTransports: ['relay'] })
  const { connectionId } = await host.next('connect.incoming')
  host.send('connect.accepted', { connectionId }); await client.next('connect.accepted')
  const prologue = createNoisePrologue(connectionId, h.deviceId, c.deviceId)
  const initiator = new NoiseIkSession({ role: 'initiator', localPrivateKey: c.keys.privateKey, localPublicKey: c.identityKey, remotePublicKey: h.identityKey, prologue })
  const responder = new NoiseIkSession({ role: 'responder', localPrivateKey: h.keys.privateKey, localPublicKey: h.identityKey, remotePublicKey: c.identityKey, prologue })
  t.after(() => { initiator.destroy(); responder.destroy() })
  client.send('secure.handshake', { connectionId, targetDeviceId: h.deviceId, step: 1, data: toBase64Url(initiator.writeHandshake()) })
  responder.readHandshake(fromBase64Url((await host.next('secure.handshake')).data))
  host.send('secure.handshake', { connectionId, targetDeviceId: c.deviceId, step: 2, data: toBase64Url(responder.writeHandshake()) })
  initiator.readHandshake(fromBase64Url((await client.next('secure.handshake')).data))
  const plaintext = 'private task: generate an image'
  const payload = { connectionId, targetDeviceId: h.deviceId, counter: 0, ciphertext: toBase64Url(initiator.encrypt(new TextEncoder().encode(plaintext))) }
  assert.equal(payload.ciphertext.includes(plaintext), false)
  client.send('relay', payload)
  assert.equal(new TextDecoder().decode(responder.decrypt(fromBase64Url((await host.next('relay')).ciphertext))), plaintext)
  client.send('relay', payload)
  assert.equal((await client.next('error')).code, 'INVALID_MESSAGE')
  assert.equal((await request(`/paired-clients/${c.deviceId}`, 'DELETE', undefined, h.accessToken)).status, 200)
  assert.equal((await request(`/devices/${h.deviceId}`, 'GET', undefined, c.accessToken)).status, 403)
})
