import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { Pool } from 'pg'
import { AdminRepository } from '../src/admin-repository.js'
import { clientAddress, ipRegion, normalizeAddress } from '../src/client-address.js'

test('IP attribution requires an exact trusted peer and one valid address',()=>{
  const req=(peer:string,header:string)=>({socket:{remoteAddress:peer},headers:{'x-forwarded-for':header}})
  assert.equal(clientAddress(req('::ffff:127.0.0.1','1.2.4.8'),'127.0.0.1'),'1.2.4.8')
  assert.equal(clientAddress(req('10.0.0.1','1.2.4.8'),'127.0.0.1'),'10.0.0.1')
  assert.equal(clientAddress(req('127.0.0.1','1.2.4.8, 10.0.0.1'),'127.0.0.1'),null)
  assert.equal(normalizeAddress('::ffff:7f00:0001'),'127.0.0.1')
  assert.equal(ipRegion('1.2.4.8'),'北京市')
  assert.equal(ipRegion('::1'),'内网');assert.equal(ipRegion('240e::1'),'北京市')
})

for (const database of [false,true]) test('install deduplication, region totals, paging and anomaly attribution '+(database?'(Postgres)':'(memory)'), {skip:database&&!process.env.TEST_DATABASE_URL},async t=>{
  const schema='test_usage_'+randomUUID().replaceAll('-','')
  let repo=AdminRepository.memory()
  if(database){
    const admin=new Pool({connectionString:process.env.TEST_DATABASE_URL})
    await admin.query('CREATE SCHEMA '+schema)
    repo=new AdminRepository(new Pool({connectionString:process.env.TEST_DATABASE_URL,options:'-c search_path='+schema}))
    t.after(async()=>{await repo.close();await admin.query('DROP SCHEMA '+schema+' CASCADE');await admin.end()})
  }
  await repo.initialize();await repo.initialize()
  const row={id:randomUUID(),kind:'app' as const,platform:'android' as const,version:'1.0'}
  const send=()=>repo.installations.report(row,'1.2.4.8')
  await Promise.all([send(),send(),send()])
  const original=(await repo.analytics()).items[0]
  await repo.installations.report({...row,version:'2.0'},'127.0.0.1')
  await repo.installations.report({id:row.id,kind:'plugin',platform:'windows',version:'1.0'},'127.0.0.1')
  for(let i=0;i<39;i++) await repo.installations.report({...row,id:randomUUID()},'1.2.4.8')
  const log=(ip:string,status:number,age=0,route='/api/v1/auth/me')=>repo.appendLog({requestId:randomUUID(),at:new Date(Date.now()-age).toISOString(),method:'GET',route,status,code:'',durationMs:1,ip})
  for(let i=0;i<10;i++)await log('1.2.4.8',401)
  await log('127.0.0.1',429);await log('127.0.0.1',503);await log('127.0.0.1',200,0,'/health')
  await log('8.8.8.8',500,16*60_000)
  const view=await repo.analytics()
  assert.deepEqual(view.totals,{plugin:1,app:40,recent:41})
  assert.equal(view.regions.find(r=>r.region==='北京市')?.count,39)
  assert.equal(view.items.length,40);assert.ok(view.next)
  const next=await repo.analytics(Number(view.next))
  assert.equal(next.items.length,1);assert.equal(next.next,null)
  assert.equal(next.items[0].version,'2.0');assert.equal(+new Date(next.items[0].firstSeen),+new Date(original.firstSeen))
  assert.equal(view.traffic.length,2);assert.equal(view.traffic[0].denied,10)
  assert.deepEqual(view.traffic[1],{ip:'127.0.0.1',requests:2,denied:0,limited:1,failed:1,region:'内网'})
  assert.equal((await repo.listLogs({ip:'127.0.0.1',status:429})).items.length,1)
  assert.ok(!JSON.stringify(view).includes(row.id))
})
