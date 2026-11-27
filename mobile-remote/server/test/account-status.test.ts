import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import { WebSocket } from 'ws'
import { createControlFrame } from '@dsh-remote/protocol'
import { createRemoteServer } from '../src/server.js'
import { NewApi } from '../src/newapi.js'
import { Store, ApiError } from '../src/store.js'

async function fixture(t: any, active: (owner: string) => Promise<boolean>, interval = 15_000) {
  const store = Store.memory(), owner = 'newapi:https://newapi.test:7'
  const id = randomUUID(), account = store.account(owner)
  const credentials = store.register({ deviceId: id, identityKey: Buffer.alloc(32, 8).toString('base64url'), name: 'fixture', role: 'client', platform: 'android', clientVersion: '0.1.7' }, owner)
  const app = createRemoteServer({ publicUrl: 'http://127.0.0.1', store, newApi: new NewApi('https://newapi.test'), accountActive: active, accountCheckIntervalMs: interval })
  app.server.listen(0, '127.0.0.1'); await once(app.server, 'listening')
  const base = `http://127.0.0.1:${(app.server.address() as any).port}`
  const sockets: WebSocket[] = []
  t.after(async () => { for (const ws of sockets) ws.terminate(); await app.close() })
  async function refresh(token = credentials.refreshToken) {
    return fetch(base+'/api/v1/auth/refresh', { method: 'POST', headers: { 'Content-Type':'application/json', 'Idempotency-Key':'a'.repeat(64) }, body: JSON.stringify({ deviceId:id, refreshToken:token }) })
  }
  async function connect() {
    const ws = new WebSocket(base.replace('http:', 'ws:')+'/ws/v1/connect'); sockets.push(ws)
    const frames: any[]=[]; ws.on('message', b=>frames.push(JSON.parse(String(b))))
    await once(ws, 'open')
    ws.send(JSON.stringify(createControlFrame('hello', { accessToken:credentials.accessToken, deviceId:id, role:'client', protocols:[1], capabilities:['transport.relay'], clientVersion:'0.1.7' })))
    return {ws,frames}
  }
  return {app,store,owner,id,account,credentials,base,refresh,connect}
}
async function until(check:()=>boolean) {
  const end=Date.now()+3000
  while(!check() && Date.now()<end) await new Promise(r=>setTimeout(r,5))
  assert.ok(check())
}
test('a disabled or deleted New API account loses refresh, account token and existing relay connections',async t=>{
  let enabled=true
  const f=await fixture(t,async()=>enabled,20)
  const {ws,frames}=await f.connect();await until(()=>frames.some(f=>f.type==='hello.ack'))
  enabled=false
  await until(()=>ws.readyState===WebSocket.CLOSED)
  assert.equal((await f.refresh()).status,403)
  assert.throws(()=>f.store.owner(f.account.token))
  assert.throws(()=>f.store.authenticate(f.credentials.accessToken))
  enabled=true
  assert.equal((await f.refresh()).status,403,'reenabling cannot resurrect old credentials')
})
test('refresh fails closed on status outage, keeps retry-safe rotation and invalidates immediately on ban',async t=>{
  let mode='active'
  const f=await fixture(t,async()=>{if(mode==='outage')throw new ApiError('ACCOUNT_STATUS_UNAVAILABLE',503);return mode==='active'})
  mode='outage';assert.equal((await f.refresh()).status,503)
  mode='active';const first=await f.refresh();assert.equal(first.status,200);const value=await first.json()
  const retry=await f.refresh();assert.equal(retry.status,200);assert.deepEqual(await retry.json(),value)
  mode='disabled';assert.equal((await f.refresh(value.refreshToken)).status,401)
  assert.throws(()=>f.store.authenticate(value.accessToken))
})
test('HTTP account/device sessions and a new WebSocket hello recheck account state',async t=>{
  const f=await fixture(t,async()=>false)
  const response=await fetch(f.base+'/api/v1/me',{headers:{Authorization:'Bearer '+f.credentials.accessToken}})
  assert.equal(response.status,401)
  const {ws,frames}=await f.connect();await until(()=>ws.readyState===WebSocket.CLOSED)
  assert.equal(frames.some(f=>f.type==='hello.ack'),false)
})
