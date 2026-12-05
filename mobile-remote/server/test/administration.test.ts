import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import { Pool } from 'pg'
import { AdminRepository,configEncryptionKey,openConfig,relayConfigSchema,sealConfig } from '../src/admin-repository.js'
import { safeLogRoute } from '../src/administration.js'
import { NewApi } from '../src/newapi.js'
import { Store } from '../src/store.js'
import { createRemoteServer } from '../src/server.js'

const key=Buffer.alloc(32,7)
function fixture(){let role=10;const upstream:typeof fetch=async(url,options)=>{
  const path=new URL(url.toString()).pathname
  const value=options?.body?JSON.parse(String(options.body)):{}
  if(path==='/api/user/login')return Response.json({success:value.password==='fixture-password',data:{access_token:value.username==='ordinary'?'ordinary':'admin'}})
  if(path==='/api/user/auth/logout')return Response.json({success:true,data:{}})
  const access=new Headers(options?.headers).get('authorization')
  if(path==='/api/user/self'&&['Bearer admin','Bearer ordinary'].includes(access??''))return Response.json({success:true,data:{id:access==='Bearer admin'?7:8,role:access==='Bearer admin'?role:1,status:1,display_name:'验证管理员'}})
  return new Response('',{status:401})
  };return {newApi:new NewApi('https://newapi.test',upstream),demote(){role=1}}}
async function setup(t:any){
  const f=fixture(),repository=AdminRepository.memory(key)
  const app=createRemoteServer({publicUrl:'http://127.0.0.1',store:Store.memory(),newApi:f.newApi,adminRepository:repository,reloadPush:async()=>{}})
  await app.initialize();app.server.listen(0,'127.0.0.1');await once(app.server,'listening')
  const base=`http://127.0.0.1:${(app.server.address()as any).port}`
  t.after(()=>app.close())
  let cookie='',csrf=''
  const request=async(path:string,method='GET',body?:unknown,options:{csrf?:boolean;bearer?:string;origin?:string}={})=>{
    const response=await fetch(base+path,{method,headers:{Origin:options.origin??'http://127.0.0.1','Content-Type':'application/json',...(cookie?{Cookie:cookie}:{}),...(csrf&&options.csrf!==false?{'X-CSRF-Token':csrf}:{}),...(options.bearer?{Authorization:`Bearer ${options.bearer}`}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})})
    if(response.headers.has('set-cookie'))cookie=response.headers.get('set-cookie')!.split(';')[0]
    const value=await response.json()as any;if(value.csrf)csrf=value.csrf
    return {response,value}
  }
  const login=()=>request('/api/admin/v1/auth/login','POST',{username:'admin',password:'fixture-password'})
  return {app,repository,base,request,login,demote:f.demote}
}
test('admin login revalidates New API role and never exposes the dashboard token',async t=>{
  const s=await setup(t)
  assert.equal((await s.request('/api/admin/v1/session')).response.status,401)
  assert.equal((await s.request('/api/admin/v1/auth/login','POST',{username:'ordinary',password:'fixture-password'})).response.status,403)
  const login=await s.login();assert.equal(login.response.status,200)
  assert.equal(login.response.headers.get('set-cookie')?.includes('HttpOnly'),true)
  assert.equal(JSON.stringify(login.value).includes('access_token'),false)
  assert.equal((await s.request('/api/admin/v1/session')).response.status,200)
  s.demote();assert.equal((await s.request('/api/admin/v1/overview')).response.status,403)
})
test('config requires CSRF, keeps secrets encrypted and blank input preserves previous credentials',async t=>{
  const s=await setup(t);await s.login()
  assert.equal((await s.request('/api/admin/v1/config','PUT',{revision:0,values:{androidAppSecret:'fixture-secret'}},{csrf:false})).response.status,403)
  let saved=await s.request('/api/admin/v1/config','PUT',{revision:0,values:{androidAppKey:'1234',androidAppSecret:'fixture-secret'}})
  assert.equal(saved.response.status,200);assert.equal(saved.value.revision,1)
  assert.equal(saved.value.secrets.androidAppSecret,true);assert.equal(JSON.stringify(saved.value).includes('fixture-secret'),false)
  saved=await s.request('/api/admin/v1/config','PUT',{revision:1,values:{androidAppSecret:''}})
  assert.equal(saved.response.status,200);assert.equal((await s.repository.config()).value.androidAppSecret,'fixture-secret')
  assert.equal((await s.request('/api/admin/v1/config','PUT',{revision:1,values:{pushEnabled:false}})).response.status,409)
  assert.equal((await s.request('/api/admin/v1/config','PUT',{revision:2,values:{accessKeySecret:'x'}},{origin:'https://evil.test'})).response.status,403)
})
test('App reports are authenticated, content-free, durable-ID deduplicated and admin-only readable',async t=>{
  const s=await setup(t),id=randomUUID(),installId=randomUUID()
  const report={id,at:new Date().toISOString(),source:'flutter',errorType:'StateError',code:'UNKNOWN_ERROR',stack:'package:dsh_app/ui/account/example.dart:12:7',version:'0.1.7+fixture',platform:'android'}
  assert.equal((await s.request('/api/v1/diagnostics/reports','POST',{installId,reports:[report]})).response.status,401)
  const first=await s.request('/api/v1/diagnostics/reports','POST',{installId,reports:[report]},{bearer:'ordinary'})
  assert.equal(first.value.accepted,1)
  const second=await s.request('/api/v1/diagnostics/reports','POST',{installId,reports:[report]},{bearer:'ordinary'})
  assert.equal(second.value.accepted,0)
  assert.equal((await s.request('/api/v1/diagnostics/reports','POST',{installId,reports:[{...report,id:randomUUID(),message:'private text'}]},{bearer:'ordinary'})).response.status,400)
  assert.equal((await s.request('/api/v1/diagnostics/reports','POST',{installId,reports:[{...report,id:randomUUID(),stack:'/Users/private/secret'}]},{bearer:'ordinary'})).response.status,400)
  assert.equal((await s.request('/api/admin/v1/errors')).response.status,401)
  await s.login();const list=await s.request('/api/admin/v1/errors');assert.equal(list.value.items[0].count,1)
  assert.equal((await s.request('/api/admin/v1/errors/'+list.value.items[0].fingerprint,'PATCH',{resolved:true})).response.status,200)
  const details=await s.request('/api/admin/v1/errors/'+list.value.items[0].fingerprint);assert.equal(details.value.items[0].resolved,true)
})
test('request logs discard queries, dynamic IDs and unknown paths',()=>{
  assert.equal(safeLogRoute('/api/v1/auth/newapi/login?token=private'),'/api/v1/auth/newapi/login')
  assert.equal(safeLogRoute('/api/v1/devices/sk-private/name'),'/api/v1/devices/:id/name')
  assert.equal(safeLogRoute('/api/v1/unknown-private-secret'),'/unknown')
})
test('only admins configure trend sources and collector credentials never leave configuration storage',async t=>{
  const s=await setup(t)
  const path='/api/v1/workbench/trends'
  const source={id:'industry',label:'行业热榜',url:'https://collector.example.com/trends',enabled:false}
  assert.equal((await s.request(path)).response.status,401)
  assert.deepEqual((await s.request(path,'GET',undefined,{bearer:'ordinary'})).value,{sources:[]})
  assert.equal((await s.request('/api/admin/v1/config','PUT',{revision:0,values:{trendSources:[source]}},{bearer:'ordinary'})).response.status,401)
  await s.login()
  const save=(revision:number,sources:unknown[])=>s.request('/api/admin/v1/config','PUT',{revision,values:{trendSources:sources}})
  assert.equal((await save(0,[{...source,url:'https://127.0.0.1/trends'}])).response.status,400)
  const saved=await save(0,[{...source,token:'fixture-trend-token'}])
  assert.equal(saved.response.status,200)
  assert.deepEqual(saved.value.values.trendSources,[{...source,hasToken:true}])
  assert.equal((await s.repository.config()).value.trendSources[0].token,'fixture-trend-token')
  await save(1,[{...source,url:'https://collector.example.com/new-path'}])
  assert.equal((await s.repository.config()).value.trendSources[0].token,'fixture-trend-token')
  await save(2,[{...source,url:'https://new-collector.example.com/trends'}])
  assert.equal((await s.repository.config()).value.trendSources[0].token,'')
  assert.deepEqual((await s.request(path,'GET',undefined,{bearer:'ordinary'})).value,{sources:[]})
})
test('configuration encryption rejects tampering and requires a canonical 32-byte key',()=>{
  const value=relayConfigSchema.parse({accessKeySecret:'fixture-secret'})
  const encrypted=sealConfig(value,key);assert.equal(encrypted.includes('fixture-secret'),false);assert.equal(openConfig(encrypted,key).accessKeySecret,'fixture-secret')
  assert.notEqual(encrypted,sealConfig(value,key));assert.throws(()=>openConfig(encrypted,Buffer.alloc(32,8)))
  assert.throws(()=>configEncryptionKey('not-a-key'))
})
const db=process.env.NOTICE_TEST_DATABASE_URL
if(db&&!new URL(db).pathname.startsWith('/do_notice_test_'))throw new Error('Use a disposable fixture database.')
test('PostgreSQL configuration compare-and-save, persistence and error grouping', {skip:!db}, async()=>{
  const repo=new AdminRepository(new Pool({connectionString:db}),key);await repo.initialize()
  try{
    const current=await repo.config();const version=current.revision
    const outcomes=await Promise.allSettled([repo.saveConfig(version,{androidAppKey:'111'}),repo.saveConfig(version,{androidAppKey:'222'})])
    assert.equal(outcomes.filter(r=>r.status==='fulfilled').length,1)
    const copy=new AdminRepository(new Pool({connectionString:db}),key);await copy.initialize()
    try{assert.equal((await copy.config()).revision,version+1)}finally{await copy.close()}
    const report={id:randomUUID(),at:new Date().toISOString(),source:'session' as const,errorType:'StateError',code:'FIXTURE',stack:'',version:'0.1.7',platform:'android' as const}
    assert.equal((await repo.ingest('fixture-owner',{installId:randomUUID(),reports:[report]})).accepted,1)
    assert.equal((await repo.listErrors()).items.some((r:any)=>r.code==='FIXTURE'),true)
  }finally{await repo.close()}
})

test('error groups remain reachable after the first 50 entries',async()=>{
  const repository=AdminRepository.memory(key),installId=randomUUID()
  for(let n=0;n<53;n++)await repository.ingest('fixture-pagination',{installId,reports:[{id:randomUUID(),at:new Date().toISOString(),source:'flutter',errorType:'StateError',code:`FIXTURE_${n}`,stack:'',version:'0.1.7',platform:'android'}]})
  const first=await repository.listErrors();assert.equal(first.items.length,50);assert.ok(first.nextCursor)
  const second=await repository.listErrors(false,first.nextCursor!);assert.equal(second.items.length,3)
  assert.equal(new Set([...first.items,...second.items].map(r=>r.fingerprint)).size,53)
})

test('mobile search configuration is authenticated and grants cannot authorize management or bypass service disable',async t=>{
  const s=await setup(t)
  assert.equal((await s.request('/api/v1/mobile/search-config')).response.status,401)
  await s.repository.saveConfig(0,{searchEnabled:true,deepseekSearchApiKey:'fixture-search-secret'})
  const config=await s.request('/api/v1/mobile/search-config','GET',undefined,{bearer:'ordinary'})
  assert.equal(config.response.status,200);assert.equal(config.response.headers.get('cache-control'),'no-store')
  assert.equal(config.value.enabled,true);assert.equal(JSON.stringify(config.value).includes('fixture-search-secret'),false)
  assert.equal((await s.request('/api/v1/mobile/web/search','POST',{query:'test'},{bearer:'ordinary'})).response.status,401)
  assert.equal((await s.request('/api/admin/v1/config','GET',undefined,{bearer:config.value.token})).response.status,401)
  assert.equal((await s.request('/api/v1/mobile/web/search','POST',{query:'test',extra:'invalid'},{bearer:config.value.token})).response.status,400)
  await s.repository.saveConfig(1,{searchEnabled:false})
  assert.equal((await s.request('/api/v1/mobile/web/search','POST',{query:'test'},{bearer:config.value.token})).response.status,503)
})

test('honeypot inspection requires a current administrator and starting requires same-origin CSRF',async t=>{
  const s=await setup(t), path='/api/admin/v1/honeypot'
  assert.equal((await s.request(path)).response.status,401)
  assert.equal((await s.request(path+'/start','POST')).response.status,401)
  await s.login()
  assert.equal((await s.request(path+'/start','POST',undefined,{csrf:false})).response.status,403)
  assert.equal((await s.request(path+'/start','POST',undefined,{origin:'https://example.invalid'})).response.status,403)
  s.demote()
  assert.equal((await s.request(path)).response.status,403)
})
