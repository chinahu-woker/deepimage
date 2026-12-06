import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {WorkspaceStore} from '../media-desk/src/db/workspace-store.js'
import {StudioCanvasFiles} from '../media-desk/src/studio/canvas-files.js'
import {StudioCanvasApi} from '../media-desk/src/studio/canvas-api.js'
import {StudioRepository} from '../media-desk/src/studio/repository.js'
import {StudioGenerationDelivery} from '../media-desk/src/studio/generation-delivery.js'
import {StudioService} from '../media-desk/src/studio/service.js'

async function fixture(t,{data={},nodes}={}) {
  const root=await mkdtemp(join(tmpdir(),'durable-generation-')),workspace=new WorkspaceStore(root)
  workspace.createProject({id:'P',title:'离线交付'})
  const repository=new StudioRepository(workspace),legacy={root,read:async()=>({items:[{id:'P'}]})}
  const files=new StudioCanvasFiles(workspace,legacy)
  const studio={workspace,repository,canvasFiles:files}
  studio.canvasApi=new StudioCanvasApi(studio)
  const deliveries=new StudioGenerationDelivery(studio);deliveries.attach(files)
  t.after(async()=>{await deliveries.stop();await files.stop();workspace.close();await rm(root,{recursive:true,force:true})})
  const graph={toonflowCanvas:true,nodes:nodes || [{id:'shot',type:'remote-videoGenerationNode',position:{x:10,y:30},data:{label:'镜头',outputs:{},mediaTask:{taskId:'task',nodeId:'shot',canvasPath:'main.json',state:'interrupted',mediaType:'video'},...data}},{id:'note',type:'text',data:{text:'原稿'}}],edges:[]}
  await files.write('P','main.json',JSON.stringify(graph))
  await writeFile(join(workspace.filesDir,'original.mp4'),'original immutable generation bytes')
  const asset=workspace.addAsset('P',{kind:'video',filePath:'media-desk/files/original.mp4'})
  const job=workspace.createJob('P',{id:'job',nodeId:'internal-task-node',kind:'video',status:'checking',request:{nativeTaskId:'task',nativeInput:{taskId:'task',nodeId:'shot',canvasPath:'main.json'}}})
  workspace.updateJob(job.id,{outputAssetId:asset.id})
  const getJob=()=>workspace.getJob(job.id),read=async()=>JSON.parse((await files.read('P','main.json')).body)
  return {studio,workspace,repository,files,deliveries,graph,asset,getJob,read}
}

test('a verified result is saved and acknowledged with no browser, then survives restart without duplicate versions or notices',async t=>{
  const f=await fixture(t)
  await f.deliveries.deliver(f.getJob())
  const saved=await f.read(),node=saved.nodes[0]
  assert.equal(node.data.mediaTask.state,'succeeded');assert.equal(node.data.mediaTask.applied,true)
  assert.equal(node.data.outputs.video.value.url,'04-生成任务与版本/original.mp4')
  assert.deepEqual((await f.files.read('P',node.data.outputs.video.value.url)).body,Buffer.from('original immutable generation bytes'))
  assert.equal(f.getJob().status,'completed')
  const next=new StudioGenerationDelivery(f.studio);next.attach(f.files)
  await next.recover(['P']);await next.recover(['P'])
  assert.equal((await f.read()).nodes[0].data.videoHistory.length,1)
  const notices=f.workspace.db.prepare('SELECT * FROM studio_background_notices WHERE seen_at IS NULL').all()
  assert.equal(notices.length,1)
  next.ack(notices.map(row=>row.id),['Other'])
  assert.equal(f.workspace.db.prepare('SELECT COUNT(*) AS n FROM studio_background_notices WHERE seen_at IS NULL').get().n,1)
  next.ack(notices.map(row=>row.id),['P']);await next.recover(['P'])
  assert.equal(f.workspace.db.prepare('SELECT COUNT(*) AS n FROM studio_background_notices WHERE seen_at IS NULL').get().n,0)
  await next.stop()
})

test('failure between generation and canvas save remains pending and completes after a new delivery worker starts',async t=>{
  const f=await fixture(t),write=f.files.write
  f.files.write=async()=>{throw new Error('disk temporarily unavailable')}
  await f.deliveries.deliver(f.getJob())
  assert.equal(f.getJob().status,'checking')
  assert.equal(f.workspace.db.prepare('SELECT status FROM studio_generation_deliveries WHERE job_id=?').get('job').status,'pending')
  assert.equal(f.workspace.db.prepare('SELECT COUNT(*) AS n FROM studio_background_notices').get().n,0)
  f.files.write=write
  const next=new StudioGenerationDelivery(f.studio);next.attach(f.files)
  await next.recover(['P'])
  assert.equal(f.getJob().status,'completed')
  assert.equal((await f.read()).nodes[0].data.mediaTask.applied,true)
  assert.equal(f.workspace.db.prepare('SELECT COUNT(*) AS n FROM generation_jobs').get().n,1)
  await next.stop()
})

test('a crash after the canvas commit but before acknowledgement resumes once without another generation',async t=>{
  const f=await fixture(t),write=f.files.write
  f.files.write=async(...args)=>{const result=await write(...args);if(args[1]==='main.json')throw new Error('shutdown after committed save');return result}
  await f.deliveries.deliver(f.getJob())
  assert.equal((await f.read()).nodes[0].data.mediaTask.applied,true)
  assert.equal(f.getJob().status,'checking')
  f.files.write=write
  const next=new StudioGenerationDelivery(f.studio);next.attach(f.files);await next.recover(['P'])
  assert.equal(f.getJob().status,'completed');assert.equal((await f.read()).nodes[0].data.videoHistory.length,1)
  assert.equal(f.workspace.db.prepare('SELECT COUNT(*) AS n FROM studio_background_notices').get().n,1)
  await next.stop()
})

test('login snapshot fetches original pending jobs, scopes notices and waits for the submitting account',async t=>{
  const f=await fixture(t),queries=[]
  await f.deliveries.deliver(f.getJob())
  f.workspace.createJob('P',{id:'accepted',nodeId:'task-node',kind:'video',status:'waiting',request:{providerTaskId:'original-provider-id',accountId:'original-account'}})
  Object.assign(f.studio,{deliveries:f.deliveries,runtime:{closed:false},desk:{activeCatalog:()=>({id:'different-account'})},recoverGenerations:async id=>queries.push(id)})
  const state={items:[{id:'P',title:'项目'}]}
  const before=await StudioService.prototype.backgroundTasks.call(f.studio,state)
  assert.equal(before.notices.length,1);assert.equal(before.active[0].accountRequired,true);assert.equal(queries.length,0)
  f.studio.desk.activeCatalog=()=>({id:'original-account'})
  const after=await StudioService.prototype.backgroundTasks.call(f.studio,state)
  assert.equal(after.active[0].accountRequired,false);assert.deepEqual(queries,['P'])
  assert.equal(f.workspace.getJob('accepted').request.providerTaskId,'original-provider-id')
  assert.equal(f.workspace.db.prepare('SELECT COUNT(*) AS n FROM generation_jobs').get().n,2)
})

test('a manually changed project copy is kept and the original generation gets a separate immutable file',async t=>{
  const f=await fixture(t)
  await f.files.write('P','04-生成任务与版本/original.mp4','manually modified copy')
  await f.deliveries.deliver(f.getJob())
  const output=(await f.read()).nodes[0].data.outputs.video.value.url
  assert.notEqual(output,'04-生成任务与版本/original.mp4')
  assert.equal((await f.files.read('P','04-生成任务与版本/original.mp4')).body.toString(),'manually modified copy')
  assert.equal((await f.files.read('P',output)).body.toString(),'original immutable generation bytes')
})

test('a stale page saves manual edits without erasing a background result, including another save before its UI catches up',async t=>{
  const f=await fixture(t),base=await f.files.read('P','main.json')
  await f.deliveries.deliver(f.getJob())
  const stale=structuredClone(f.graph);stale.nodes[0].position={x:300,y:400};stale.nodes[1].data.text='人工新稿'
  const response=await f.files.write('P','main.json',JSON.stringify(stale),{expectedRevision:base.revision})
  assert.equal(response.deliveryMerged,true)
  let saved=await f.read()
  assert.equal(saved.nodes[1].data.text,'人工新稿');assert.deepEqual(saved.nodes[0].position,{x:300,y:400})
  assert.ok(saved.nodes[0].data.outputs.video.value.url)
  stale.nodes[1].data.text='接着修改'
  await f.files.write('P','main.json',JSON.stringify(stale),{expectedRevision:response.revision})
  saved=await f.read();assert.ok(saved.nodes[0].data.outputs.video.value.url);assert.equal(saved.nodes[1].data.text,'接着修改')
})

test('unrelated changes by another editor still conflict while manual media and history choices remain intact',async t=>{
  const f=await fixture(t),base=await f.files.read('P','main.json')
  await f.deliveries.deliver(f.getJob())
  const current=await f.read();current.nodes[1].data.text='另一位用户的修改'
  await f.files.write('P','main.json',JSON.stringify(current))
  const stale=structuredClone(f.graph);stale.nodes[1].data.text='旧页面修改'
  await assert.rejects(f.files.write('P','main.json',JSON.stringify(stale),{expectedRevision:base.revision}),{code:'REVISION_CONFLICT'})
  assert.equal((await f.read()).nodes[1].data.text,'另一位用户的修改')
  const manual=await fixture(t,{data:{outputs:{video:{dataType:'VIDEO',value:{url:'manual.mp4',mimeType:'video/mp4'}}},mediaTask:{taskId:'task',nodeId:'shot',canvasPath:'main.json',state:'running',keepActiveVideo:true}}})
  await manual.deliveries.deliver(manual.getJob())
  const selected=(await manual.read()).nodes[0].data
  assert.equal(selected.outputs.video.value.url,'manual.mp4')
  assert.ok(selected.videoHistory.some(row=>row.url==='04-生成任务与版本/original.mp4'))
})

test('a newer task, a cancelled task, and deleted nodes retain the old asset without replacing the current edit',async t=>{
  for(const mode of ['newer','cancelled','deleted']) {
    const f=await fixture(t)
    const graph=await f.read()
    if(mode==='deleted')graph.nodes=[]
    else {graph.nodes[0].data.outputs={video:{dataType:'VIDEO',value:{url:'manual.mp4'}}};if(mode==='newer')graph.nodes[0].data.mediaTask.taskId='new-task';else graph.nodes[0].data.mediaTask.state='cancelled'}
    await f.files.write('P','main.json',JSON.stringify(graph))
    await f.deliveries.deliver(f.getJob())
    const saved=await f.read()
    assert.ok(f.workspace.getAsset(f.asset.id))
    if(mode==='deleted')assert.equal(saved.nodes.length,0)
    else {assert.equal(saved.nodes[0].data.outputs.video.value.url,'manual.mp4');assert.equal(saved.nodes[0].data.mediaTask[mode==='newer'?'taskId':'state'],mode==='newer'?'new-task':'cancelled')}
    assert.equal(f.workspace.db.prepare('SELECT status FROM studio_generation_deliveries WHERE job_id=?').get('job').status,'retained')
  }
})

test('abandoning a task while its canvas is closed keeps its result without replacing the selected video',async t=>{
  const f=await fixture(t,{data:{outputs:{video:{dataType:'VIDEO',value:{url:'selected.mp4',mimeType:'video/mp4'}}}}})
  f.workspace.updateJob('job',{request:{...f.getJob().request,cancelRequested:true}})
  await f.deliveries.deliver(f.getJob())
  const node=(await f.read()).nodes[0]
  assert.equal(node.data.outputs.video.value.url,'selected.mp4')
  assert.equal(node.data.mediaTask.state,'cancelled')
  assert.ok(node.data.videoHistory.some(row=>row.id==='task'))
  assert.equal(f.workspace.db.prepare('SELECT status FROM studio_generation_deliveries').get().status,'retained')
  const stale=structuredClone(f.graph)
  await f.files.write('P','main.json',JSON.stringify(stale))
  assert.equal((await f.read()).nodes[0].data.outputs.video.value.url,'selected.mp4')
})

test('cancelling after delivery enters the write queue still preserves the original selected output',async t=>{
  const f=await fixture(t,{data:{outputs:{video:{dataType:'VIDEO',value:{url:'selected.mp4'}}}}}),write=f.files.write
  f.files.write=async(...args)=>{
    if(args[1]==='main.json')f.workspace.updateJob('job',{request:{...f.getJob().request,cancelRequested:true}})
    return write(...args)
  }
  await f.deliveries.deliver(f.getJob())
  const saved=(await f.read()).nodes[0].data
  assert.equal(saved.outputs.video.value.url,'selected.mp4')
  assert.equal(saved.mediaTask.state,'cancelled')
  assert.ok(saved.videoHistory.some(row=>row.id==='task'))
  assert.equal(f.workspace.db.prepare('SELECT status FROM studio_generation_deliveries').get().status,'retained')
})
