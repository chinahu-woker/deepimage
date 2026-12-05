import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import { WebSocket } from 'ws'
import { createControlFrame } from '@dsh-remote/protocol'
import { generateKeyPair } from '../../upstream/ds-harness-remote/packages/crypto/src/index.js'
import { AdminRepository } from '../src/admin-repository.js'
import { NewApi } from '../src/newapi.js'
import { createRemoteServer } from '../src/server.js'
import { Store } from '../src/store.js'

test('admin overview reports authenticated live devices and clears them on disconnect', async t => {
  const upstream: typeof fetch = async (url, options) => {
    const path = new URL(url.toString()).pathname
    if (path === '/api/user/login') return Response.json({ success: true, data: { access_token: 'admin-token' } })
    if (path === '/api/user/self' && new Headers(options?.headers).get('authorization') === 'Bearer admin-token') return Response.json({ success: true, data: { id: 1, role: 10, status: 1, display_name: 'Admin' } })
    return new Response('', { status: 401 })
  }
  const store = Store.memory()
  const app = createRemoteServer({ publicUrl: 'http://127.0.0.1', store, newApi: new NewApi('https://newapi.test', upstream), adminRepository: AdminRepository.memory() })
  await app.initialize(); app.server.listen(0, '127.0.0.1'); await once(app.server, 'listening')
  const base = `http://127.0.0.1:${(app.server.address() as any).port}`
  const descriptor = { deviceId: randomUUID(), name: '测试电脑', role: 'host' as const, platform: 'macos', clientVersion: '0.6.3', identityKey: generateKeyPair().publicKey }
  const credentials = store.register(descriptor, 'fixture-owner')
  const ws = new WebSocket(base.replace('http:', 'ws:') + '/ws/v1/connect')
  t.after(async () => { ws.terminate(); await app.close() })
  await once(ws, 'open')
  const reply = once(ws, 'message')
  ws.send(JSON.stringify(createControlFrame('hello', { role: descriptor.role, deviceId: descriptor.deviceId, accessToken: credentials.accessToken, protocols: [1], capabilities: ['transport.relay'], clientVersion: descriptor.clientVersion })))
  const [message] = await reply; assert.equal(JSON.parse(message.toString()).type, 'hello.ack')
  const login = await fetch(base + '/api/admin/v1/auth/login', { method: 'POST', headers: { Origin: 'http://127.0.0.1', 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'admin', password: 'fixture' }) })
  assert.equal(login.status, 200)
  const cookie = login.headers.get('set-cookie')!.split(';')[0]
  const overview = async () => (await fetch(base + '/api/admin/v1/overview', { headers: { Cookie: cookie } })).json() as Promise<any>
  const usage = '/api/v1/usage/installations', id=randomUUID()
  for (const version of ['1.0','1.1']) {
    const result=await fetch(base+usage,{method:'POST',headers:{'Content-Type':'application/json','X-Forwarded-For':'1.2.4.8'},body:JSON.stringify({id,version,kind:'plugin',platform:'macos'})})
    assert.equal(result.status,200)
  }
  assert.equal((await fetch(base+'/api/admin/v1/analytics')).status,401)
  assert.equal((await fetch(base+usage,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,version:'1.0',kind:'app',platform:'android',ip:'1.2.4.8'})})).status,400)
  const analytics=async()=>(await fetch(base+'/api/admin/v1/analytics',{headers:{Cookie:cookie}})).json() as Promise<any>
  const summary=await analytics()
  assert.equal(summary.totals.plugin,1);assert.equal(summary.connections,1);assert.equal(summary.connectedDevices,1)
  assert.equal(summary.items[0].region,'内网');assert.equal(summary.items[0].version,'1.1')
  const denied = new WebSocket(base.replace('http:', 'ws:')+'/ws/v1/connect',{origin:'https://different.test'})
  assert.match(String((await once(denied,'error'))[0]),/403/)
  const wsLogs=await (await fetch(base+'/api/admin/v1/logs?status=403&ip=127.0.0.1',{headers:{Cookie:cookie}})).json() as any
  assert.ok(wsLogs.items.some((r:any)=>r.method==='WS' && r.code==='WS_UPGRADE_REJECTED'))
  const current = await overview()
  assert.equal(current.relay.connections, 1)
  assert.deepEqual(current.relay.onlineDevices.map(({ name, role, platform, version }: any) => ({ name, role, platform, version })), [{ name: '测试电脑', role: 'host', platform: 'macos', version: '0.6.3' }])
  assert.ok(current.relay.onlineDevices[0].connectedAt > 0)
  assert.equal(current.relay.storageReady, true)
  assert.ok(current.relay.memoryBytes > 0)
  assert.equal(current.relay.monitoring.traffic.totalBytes, 0)
  assert.equal(current.relay.monitoring.latency.averageMs, null)
  assert.equal(current.relay.onlineDevices[0].rttMs, null)
  assert.equal(JSON.stringify(current.relay.onlineDevices).includes(descriptor.identityKey), false)
  const closed = once(ws, 'close'); ws.close(); await closed
  for (let attempt = 0; attempt < 50 && app.gateway.peers.size; attempt++) await new Promise(resolve => setTimeout(resolve, 10))
  const after = await overview(); assert.equal(after.relay.connections, 0); assert.deepEqual(after.relay.onlineDevices, [])
  const disconnected=await analytics();assert.equal(disconnected.connections,0);assert.equal(disconnected.connectedDevices,1);assert.equal(disconnected.totals.plugin,1)
  store.revoke(descriptor.deviceId,'fixture-owner');assert.equal((await analytics()).connectedDevices,1)
  assert.equal((await fetch(base + '/api/admin/v1/overview')).status, 401)
})
