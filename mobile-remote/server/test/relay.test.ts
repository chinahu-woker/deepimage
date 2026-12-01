import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { WebSocket } from 'ws'
import { createControlFrame } from '@dsh-remote/protocol'
import { NoiseIkSession, createNoisePrologue, generateKeyPair, toBase64Url, fromBase64Url } from '../../upstream/ds-harness-remote/packages/crypto/src/index.js'
import { CloudChat } from '../src/cloud.js'
import { Store } from '../src/store.js'
import { NewApi } from '../src/newapi.js'
import { createRemoteServer } from '../src/server.js'

class Wire {
  messages: any[] = []
  constructor(readonly ws: WebSocket) { ws.on('message', raw => this.messages.push(JSON.parse(raw.toString()))) }
  send(type: Parameters<typeof createControlFrame>[0], payload: unknown) { const frame = createControlFrame(type, payload); this.ws.send(JSON.stringify(frame)); return frame }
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
  const mobileTokens = new Map<string, { id: number; name: string; status: number; model_limits_enabled: boolean; model_limits: string }>()
  return (async (url: any, init?: RequestInit) => {
    const path = new URL(url).pathname
    const input = init?.body ? JSON.parse(String(init.body)) : {}
    if (path === '/api/user/login') {
      if (input.password !== 'test-password') return Response.json({ success: false })
      if (input.username === '2fa') return Response.json({ success: true, data: { require_verification: true, flow_token: 'upstream-flow', methods: [{ method: '2fa', available: true }] } })
      return Response.json({ success: true, data: { access_token: input.username === 'bob' ? 'newapi-2' : 'newapi-1' } })
    }
    if (path === '/api/user/login/verify') return Response.json({ success: input.code === '123456', data: { access_token: 'newapi-1' } })
    const authorization = new Headers(init?.headers).get('authorization') ?? ''
    if (path === '/api/token/search') {
      const name = new URL(url).searchParams.get('keyword')
      if (name === 'deepOperation-mobile-model') {
        const token = mobileTokens.get(authorization)
        return Response.json({ success: true, data: { items: token ? [token] : [], total: token ? 1 : 0 } })
      }
      return Response.json({ success: true, data: { items: [{id: 7, name: 'deepImage',status: 1}], total: 1 } })
    }
    if (path === '/api/token/' && input.name === 'deepOperation-mobile-model') {
      assert.equal(input.model_limits_enabled, true)
      const id = authorization.endsWith('2') ? 902 : 901
      mobileTokens.set(authorization, { id, status: 1, name: input.name, model_limits_enabled: true, model_limits: input.model_limits })
      return Response.json({ success: true, data: {} })
    }
    if (path === '/api/token/' + mobileTokens.get(authorization)?.id + '/key') {
      return Response.json({ success: true, data: { key: authorization.endsWith('2') ? 'bob-mobile-test' : 'alice-mobile-test' } })
    }
    if (path === '/api/token/7/key') return Response.json({ success: true, data: {key: new Headers(init?.headers).get('authorization')?.endsWith('2') ? 'bob-model-key' : 'alice-model-key'} })
    if (path === '/api/user/self') {
      const auth = new Headers(init?.headers).get('authorization')
      if (!['Bearer newapi-1', 'Bearer newapi-2'].includes(auth || '')) return new Response('', { status: 401 })
      return Response.json({ success: true, data: { id: auth === 'Bearer newapi-2' ? 2 : 1, status: 1 } })
    }
    return new Response('', { status: 404 })
  }) as typeof fetch
}
async function setup(t: any, cloud?: CloudChat, fetcher = upstream()) {
  const app = createRemoteServer({ store: Store.memory(), newApi: new NewApi('https://newapi.example', fetcher), cloud, publicUrl: 'http://127.0.0.1' })
  app.server.listen(0, '127.0.0.1'); await once(app.server, 'listening')
  const base = `http://127.0.0.1:${(app.server.address() as any).port}`
  const sockets: WebSocket[] = []
  t.after(async () => { sockets.forEach(ws => ws.terminate()); await app.close() })
  async function request(path: string, method = 'GET', body?: unknown, token?: string) {
    const res = await fetch(base + '/api/v1' + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) })
    return { status: res.status, data: await res.json() as any, retryAfter: res.headers.get('retry-after') }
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
  return { app, base, request, login, device, socket, pair }
}

test('keeps 429 and Retry-After without discarding two-factor sign-in', async t => {
  const next = upstream()
  let blocked = true
  const { request, login } = await setup(t, undefined, async (url, options) => {
    if (new URL(String(url)).pathname === '/api/user/login/verify' && blocked) {
      blocked = false
      return new Response('', { status: 429, headers: { 'Retry-After': '57' } })
    }
    return next(url, options)
  })
  const challenge = await login('2fa')
  const input = { challengeId: challenge.challengeId, code: '123456' }
  const retry = await request('/auth/newapi/verify', 'POST', input)
  assert.equal(retry.status, 429)
  assert.equal(retry.retryAfter, '57')
  assert.equal(retry.data.error.code, 'RATE_LIMITED')
  assert.equal((await request('/auth/newapi/verify', 'POST', input)).status, 200)
})

test('a device refresh limit affects only its authenticated owner on shared Wi-Fi', async t => {
  const { request, login, device } = await setup(t)
  const a = await device('client', (await login('alice')).token)
  const b = await device('client', (await login('bob')).token)
  let refreshToken = a.refreshToken
  for (let count = 0; count < 20; count++) {
    const result = await request('/auth/refresh', 'POST', { deviceId: a.deviceId, refreshToken })
    assert.equal(result.status, 200)
    refreshToken = result.data.refreshToken
  }
  const denied = await request('/auth/refresh', 'POST', { deviceId: a.deviceId, refreshToken })
  assert.equal(denied.status, 429)
  assert.ok(Number(denied.retryAfter) > 0)
  assert.equal((await request('/auth/refresh', 'POST', { deviceId: b.deviceId, refreshToken: b.refreshToken })).status, 200)
})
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
test('a phone keeps its pairing after discarding a successful refresh response', async t => {
  const { base, request, login, device, pair } = await setup(t)
  const account = await login('alice')
  const host = await device('host', account.token), phone = await device('client', account.token)
  await pair(host, phone)
  const rotate = () => fetch(base + '/api/v1/auth/refresh', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'c'.repeat(64) },
    body: JSON.stringify({ deviceId: phone.deviceId, refreshToken: phone.refreshToken }),
  })
  const lost = await rotate()
  assert.equal(lost.status, 200)
  await lost.body?.cancel()
  const recovered = await rotate()
  assert.equal(recovered.status, 200)
  const grant = await recovered.json() as { accessToken: string }
  const directory = await request('/devices', 'GET', undefined, grant.accessToken)
  assert.deepEqual(directory.data.items.map((entry: { deviceId: string }) => entry.deviceId), [host.deviceId])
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
  const { app, request, login, device, socket, pair } = await setup(t)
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
  const sent = client.send('relay', payload)
  assert.equal(new TextDecoder().decode(responder.decrypt(fromBase64Url((await host.next('relay')).ciphertext))), plaintext)
  const incomingBytes = Buffer.byteLength(JSON.stringify(sent))
  assert.equal(app.gateway.telemetry.snapshot().traffic.clientToHostBytes, incomingBytes)
  const reply = host.send('relay', { connectionId, targetDeviceId: c.deviceId, counter: 0, ciphertext: toBase64Url(responder.encrypt(new TextEncoder().encode('reply'))) })
  assert.equal(new TextDecoder().decode(initiator.decrypt(fromBase64Url((await client.next('relay')).ciphertext))), 'reply')
  const outgoingBytes = Buffer.byteLength(JSON.stringify(reply))
  assert.equal(app.gateway.telemetry.snapshot().traffic.hostToClientBytes, outgoingBytes)
  client.send('relay', payload)
  assert.equal((await client.next('error')).code, 'INVALID_MESSAGE')
  assert.equal(app.gateway.telemetry.snapshot().traffic.totalBytes, incomingBytes + outgoingBytes)
  assert.equal((await request(`/paired-clients/${c.deviceId}`, 'DELETE', undefined, h.accessToken)).status, 200)
  assert.equal((await request(`/devices/${h.deviceId}`, 'GET', undefined, c.accessToken)).status, 403)
})

test('one phone retains separate grants for two computers with identical names', async t => {
  const { request, login, device, pair } = await setup(t)
  const account = await login('alice')
  const phone = await device('client', account.token)
  const unpaired = await device('client', account.token)
  const first = await device('host', account.token)
  const second = await device('host', account.token)
  const foreign = await device('host', (await login('bob')).token)
  await pair(first, phone)
  await pair(second, phone)
  await pair(first, phone)
  const phoneHosts = async () => (await request('/devices', 'GET', undefined, phone.accessToken)).data.items as { deviceId: string; name: string }[]
  const list = async () => (await phoneHosts()).map(host => host.deviceId).sort()
  assert.deepEqual(await list(), [first.deviceId, second.deviceId].sort())
  const directory = async () => (await request('/pairings', 'GET', undefined, first.accessToken)).data
  const before = await directory()
  assert.deepEqual(before.computers.map((d: { deviceId: string }) => d.deviceId).sort(), [first.deviceId, second.deviceId].sort())
  assert.ok(before.computers.every((d: any) => typeof d.online === 'boolean' && typeof d.lastSeenAt === 'number' && !('identityKey' in d)))
  const rename = (id: string, name: string, token = first.accessToken) => request(`/devices/${id}/name`, 'PATCH', { name }, token)
  assert.equal((await rename(foreign.deviceId, 'another account')).status, 404)
  assert.equal((await rename(unpaired.deviceId, 'unpaired phone')).status, 404)
  assert.equal((await rename(first.deviceId, 'phone cannot rename', phone.accessToken)).status, 403)
  assert.equal((await rename(first.deviceId, '图'.repeat(43))).status, 400)
  assert.equal((await rename(second.deviceId, '  剪辑电脑  ')).data.name, '剪辑电脑')
  assert.equal((await rename(phone.deviceId, '我的手机')).data.name, '我的手机')
  assert.equal((await phoneHosts()).find(d => d.deviceId === second.deviceId)?.name, '剪辑电脑')
  assert.equal((await directory()).computers.find((d: any) => d.deviceId === first.deviceId).name, first.name)
  assert.equal((await directory()).clients[0].name, '我的手机')
  assert.equal((await request('/paired-clients/' + phone.deviceId, 'DELETE', undefined, first.accessToken)).status, 200)
  assert.deepEqual(await list(), [second.deviceId])
  assert.equal((await request('/devices/' + second.deviceId, 'GET', undefined, phone.accessToken)).status, 200)
})

test('pairing renewal replaces an expired code and preserves an approval for an open page', async t => {
  let now = Date.now()
  t.mock.method(Date, 'now', () => now)
  const { request, login, device } = await setup(t)
  const account = await login('alice')
  const host = await device('host', account.token), phone = await device('client', account.token)
  const otherPhone = await device('client', account.token)
  const create = async (previousId?: string) => (await request('/pairings', 'POST', previousId ? { previousId } : {}, host.accessToken)).data
  const phase = async (id: string) => (await request('/pairings?pairingId=' + id, 'GET', undefined, host.accessToken)).data.pairing
  const claim = (pair: { id: string; code: string }) => request('/pairings/claim', 'POST', pair, phone.accessToken)
  const initial = await create()
  assert.equal(await phase(initial.id), 'active')
  assert.deepEqual(await create(initial.id), { phase: 'active', expiresAt: initial.expiresAt })
  now = initial.expiresAt + 1
  const lost = await create(initial.id)
  assert.equal(await phase(initial.id), 'expired')
  const renewed = await create(initial.id)
  assert.notEqual(renewed.id, initial.id)
  assert.notEqual(renewed.id, lost.id)
  assert.notEqual(renewed.code, initial.code)
  assert.equal((await claim({ id: initial.id, code: initial.code })).status, 403)
  assert.equal((await claim({ id: lost.id, code: lost.code })).status, 403)
  assert.equal((await claim({ id: renewed.id, code: renewed.code })).status, 200)
  assert.deepEqual(await create(initial.id), { phase: 'replaced' })
  assert.equal((await request(`/pairings/${renewed.id}/decision`, 'POST', { approve: true }, host.accessToken)).status, 200)
  now = renewed.expiresAt + 1
  assert.equal(await phase(renewed.id), 'approved')
  assert.deepEqual(await create(renewed.id), { phase: 'approved' })
  assert.equal((await claim({ id: renewed.id, code: renewed.code })).data.approved, true)
  assert.equal((await request('/pairings/claim', 'POST', { id: renewed.id, code: renewed.code }, otherPhone.accessToken)).status, 403)
  assert.deepEqual((await request('/devices', 'GET', undefined, phone.accessToken)).data.items.map((d: { deviceId: string }) => d.deviceId), [host.deviceId])
})

test('cloud chat uses authenticated phones and the configured chat model', async t => {
  const sent: any[] = []
  const keys: string[] = []
  const cloud = new CloudChat({ endpoint: 'https://model.example/v1/chat/completions', model: 'configured-chat' }, async (_, init) => {
    keys.push(new Headers(init?.headers).get('authorization')!)
    sent.push(JSON.parse(String(init?.body)))
    return Response.json({ choices: [{ message: { content: 'cloud reply' } }] })
  })
  const { request, login, device } = await setup(t, cloud)
  const account = await login('alice')
  const phone = await device('client', account.token)
  const pc = await device('host', account.token)
  const messages = [{ role: 'user', content: 'hello' }]
  assert.equal((await request('/cloud/chat', 'POST', { messages })).status, 401)
  assert.equal((await request('/cloud/chat', 'POST', { messages }, pc.accessToken)).status, 403)
  assert.equal((await request('/cloud/chat', 'POST', { messages, model: 'other' }, phone.accessToken)).status, 400)
  const answer = await request('/cloud/chat', 'POST', { messages }, phone.accessToken)
  assert.equal(answer.status, 200)
  assert.deepEqual(answer.data, { text: 'cloud reply' })
  await request('/devices/self', 'DELETE', undefined, phone.accessToken)
  assert.notEqual((await request('/cloud/chat', 'POST', { messages }, phone.accessToken)).status, 200)
  const bob = await device('client', (await login('bob')).token)
  assert.equal((await request('/cloud/chat', 'POST', { messages }, bob.accessToken)).status, 200)
  assert.deepEqual(keys, ['Bearer sk-alice-model-key', 'Bearer sk-bob-model-key'])
  assert.equal(sent.length, 2)
  assert.deepEqual(sent[0].messages, messages)
  assert.equal(sent[0].model, 'configured-chat')
})

test('authorizing existing cloud credit preserves phone identity and desktop pairings', async t => {
  const cloud = new CloudChat({ endpoint: 'https://model.example/v1/chat/completions', model: 'chat' })
  const { request, login, device, pair } = await setup(t, cloud)
  const alice = await login('alice'), bob = await login('bob')
  const pc = await device('host', alice.token), phone = await device('client', alice.token)
  await pair(pc, phone)
  cloud.revoke(phone.deviceId)
  assert.equal((await request('/cloud/authorize', 'POST', {token: bob.token}, phone.accessToken)).status, 403)
  const account = await login('alice')
  assert.equal((await request('/cloud/authorize', 'POST', {token: account.token}, phone.accessToken)).status, 200)
  assert.deepEqual((await request('/devices', 'GET', undefined, phone.accessToken)).data.items.map((h: any) => h.deviceId), [pc.deviceId])
})

test('mobile-only users authorize one model-limited credential under their own account', async () => {
  let exists = false, creates = 0
  const api = new NewApi('https://account.example', async (url, init) => {
    const path = new URL(String(url))
    assert.equal(new Headers(init?.headers).get('authorization'), 'Bearer user-session')
    if (path.pathname === '/api/token/search') {
      const matches = exists && path.searchParams.get('keyword') === 'deepOperation-phone'
      return Response.json({data:{items: matches ? [{name:'deepOperation-phone',status:1,id:12}] : [],total:matches ? 1:0}})
    }
    if (path.pathname === '/api/token/') {
      const config = JSON.parse(String(init?.body))
      assert.equal(config.model_limits, 'selected-chat')
      assert.equal(config.model_limits_enabled, true)
      creates++; exists = true
      return Response.json({success:true})
    }
    if (path.pathname === '/api/token/12/key') return Response.json({data:{key:'account-scoped'}})
    throw new Error('Unexpected request')
  })
  await assert.rejects(api.cloudModelKey('user-session','owner','selected-chat',false))
  assert.equal(creates, 0)
  const results = await Promise.all([true,true].map(flag => api.cloudModelKey('user-session','owner','selected-chat',flag)))
  assert.deepEqual(results, ['sk-account-scoped','sk-account-scoped'])
  assert.equal(creates, 1)
})


test('Studio login provisions a scoped NewAPI model on password and 2FA login', async t => {
  const cloud = new CloudChat({ endpoint: 'https://model.example/v1/chat/completions', model: 'configured-chat' })
  const { request, login } = await setup(t, cloud)
  assert.equal((await login('alice')).studioModel, undefined)
  const signIn = (username: string) => request('/auth/newapi/login', 'POST', { username, password: 'test-password', forStudio: true })
  const alice = await signIn('alice')
  assert.equal(alice.status, 200)
  assert.deepEqual(alice.data.studioModel, { model: 'configured-chat', key: 'sk-alice-mobile-test' })
  const bob = await signIn('bob')
  assert.equal(bob.status, 200)
  assert.deepEqual(bob.data.studioModel, { model: 'configured-chat', key: 'sk-bob-mobile-test' })
  const challenge = await signIn('2fa')
  assert.equal(challenge.data.requireVerification, true)
  assert.equal(challenge.data.studioModel, undefined)
  const verified = await request('/auth/newapi/verify', 'POST', { challengeId: challenge.data.challengeId, code: '123456', forStudio: true })
  assert.equal(verified.status, 200)
  assert.deepEqual(verified.data.studioModel, alice.data.studioModel)
})
