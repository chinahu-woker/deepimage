import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { mkdtemp,rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import MediaDesk from '../media-desk/src/host.js'
import { Store } from '../media-desk/src/store.js'
import { WorkspaceStore } from '../media-desk/src/db/workspace-store.js'
import { fingerprint } from '../media-desk/src/studio/repository.js'

test('the task queue HTTP action abandons a missing node by project and task ID',async t=>{
  const home=await mkdtemp(join(tmpdir(),'studio-queue-route-'))
  const previous=process.env.DSH_HOME
  process.env.DSH_HOME=home
  t.after(async()=>{
    if(previous===undefined)delete process.env.DSH_HOME
    else process.env.DSH_HOME=previous
    await rm(home,{recursive:true,force:true})
  })
  const store=new Store(),db=new WorkspaceStore(store.root)
  t.after(()=>db.close())
  store.useWorkspace(db)
  await store.mutate('fixture',state=>{state.items=[{id:'A',title:'项目 A'},{id:'B',title:'项目 B'}]})
  const taskId=randomUUID(),jobId='native-'+fingerprint(['A',taskId]).slice(0,32)
  db.createJob('A',{id:jobId,nodeId:'job-node',kind:'video',status:'unknown',request:{
    nativeTaskId:taskId,nativeInput:{nodeId:'deleted',canvasPath:'旧画布.json'},dispatchStarted:true,
  }})
  let handler
  const connection={requestRejection(){},admit:({headers})=>({peer:{principal:{kind:headers['test-principal']}}})}
  MediaDesk.apply({get:name=>name==='connection'?connection:undefined,
    effect:(fn,label)=>{if(label.includes('routes'))fn()},webServer:{register:route=>{handler=route.handler}}})
  const server=createServer(handler)
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>new Promise(resolve=>server.close(resolve)))
  const list='http://127.0.0.1:'+server.address().port+'/media-desk/chat/tasks'
  const send=(itemId,principal='owner')=>fetch(list+'/abandon',{method:'POST',headers:{
    'content-type':'application/json','test-principal':principal},body:JSON.stringify({itemId,taskId})})
  const read=async()=>{const response=await fetch(list+'?itemId=A',{headers:{'test-principal':'owner'}})
    assert.equal(response.status,200)
    return (await response.json()).tasks.find(row=>row.taskId===taskId)}
  const before=await read()
  const permission=list.replace('/chat/tasks','/v2/projects/A/generation-permission')
  const configure=(data,principal='owner')=>fetch(permission,{method:'POST',headers:{'content-type':'application/json','test-principal':principal},body:JSON.stringify(data)})
  assert.equal((await configure({enabled:true,accountId:''},'guest')).status,403)
  assert.equal((await configure({enabled:true,accountId:'old-account'})).status,409)
  assert.equal((await configure({enabled:true,accountId:'',threadId:'not-in-project'})).status,422)
  assert.equal((await configure({mode:'unsupported',accountId:''})).status,422)
  assert.equal((await configure({enabled:true,accountId:''})).status,200)
  const grant=()=>db.db.prepare('SELECT mode,grant_id FROM studio_generation_permissions WHERE project_id=? AND thread_id=?').get('A','main')
  const full=grant()
  assert.equal(full.mode,'all')
  assert.deepEqual(await (await configure({mode:'assist',accountId:''})).json(),{threadId:'main',mode:'assist',enabled:true})
  const assist=grant()
  assert.equal(assist.mode,'assist')
  assert.notEqual(assist.grant_id,full.grant_id)
  assert.equal((await configure({mode:'assist',accountId:''})).status,200)
  assert.deepEqual(grant(),assist)
  assert.equal((await configure({enabled:false,accountId:''})).status,200)
  assert.equal(db.db.prepare('SELECT COUNT(*) AS n FROM studio_generation_permissions').get().n,0)
  assert.equal(before.canLocate,false)
  assert.equal(before.canAbandon,true)
  assert.equal((await send('A','guest')).status,403)
  assert.equal((await send('B')).status,404)
  assert.ok(!db.getJob(jobId).request.cancelRequested)
  const [first,second]=await Promise.all([send('A'),send('A')])
  assert.equal(first.status,200);assert.equal(second.status,200)
  assert.equal((await first.json()).taskId,taskId)
  const after=await read()
  assert.equal(after.status,'abandoned')
  assert.equal(after.canAbandon,false)
  assert.equal(db.getJob(jobId).status,'unknown')
  assert.equal(db.getJob(jobId).request.cancelRequested,true)
  assert.equal(db.listJobs('A').length,1)
})

test('home submissions persist one project and first turn before the canvas connects', async t => {
  const dir = await mkdtemp(join(tmpdir(),'studio-home-'))
  const previous = process.env.DSH_HOME
  process.env.DSH_HOME = dir
  t.after(async () => {
    if (previous === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = previous
    await rm(dir,{recursive:true,force:true})
  })
  let handler
  MediaDesk.apply({get:key => key === 'connection' ? {requestRejection(){},admit:() => ({peer:{principal:{kind:'owner'}}})} : undefined,
    effect:(fn,label) => {if (label.includes('routes')) fn()},webServer:{register:route => {handler=route.handler}}})
  const server = createServer(handler)
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(() => new Promise(resolve => server.close(resolve)))
  const base = 'http://127.0.0.1:'+server.address().port+'/media-desk/'
  const body = {creative:true,workbench:true,turnId:randomUUID(),threadId:'main',projectStart:{title:'镜头分析'},
    message:'请分析 1:29–1:41 这段的镜头运动，可以吗？',materials:[{kind:'link',src:'https://example.org/video',title:'参考视频'}]}
  const send = data => fetch(base+'chat/submit',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)})
  const [first,retry] = await Promise.all([send(body),send(body)])
  assert.equal(first.status,202)
  assert.equal(retry.status,202)
  const {openProjectId,activity,state} = await first.json()
  assert.equal((await retry.json()).openProjectId,openProjectId)
  assert.deepEqual(activity.opening,{id:body.turnId,text:body.message})
  assert.equal(state.chat.filter(row => row.turnId === body.turnId).length,0)
  assert.equal(state.items.filter(item => item.creationRequestId === 'studio-home:'+body.turnId).length,1)
  const stream=await fetch(base+'chat/stream?id='+openProjectId,{signal:AbortSignal.timeout(3000)})
  assert.equal(stream.status,200)
  assert.match(stream.headers.get('content-type'),/text\/event-stream/)
  const reader=stream.body.getReader()
  try {
    const firstFrame=await reader.read()
    assert.match(new TextDecoder().decode(firstFrame.value),/^event: activity\ndata: /)
  } finally { await reader.cancel() }
  const resumed = await (await fetch(base+'chat/activity?id='+openProjectId)).json()
  assert.deepEqual(resumed.activity.opening,activity.opening)
  const unrelated = await (await fetch(base+'chat/activity?id='+openProjectId+'&threadId=another')).json()
  assert.ok(!unrelated.activity.opening)
  assert.equal((await send({...body,message:'修改后的请求'})).status,409)
  const db = new WorkspaceStore(new Store().root)
  try {
    const row=db.db.prepare('SELECT status,body_json FROM studio_turn_queue WHERE project_id=? AND id=?').get(openProjectId,body.turnId)
    assert.equal(row.status,'queued')
    const submitted=JSON.parse(row.body_json)
    assert.equal(submitted.message,body.message)
    assert.equal(submitted.threadId,'main')
    assert.equal(submitted.materialIds.length,1)
  } finally {db.close()}
})
