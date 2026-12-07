import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {randomUUID} from 'node:crypto'
import {promisify} from 'node:util'
import {execFile} from 'node:child_process'
import {Readable} from 'node:stream'
import {WorkspaceStore} from '../media-desk/src/db/workspace-store.js'
import {StudioService} from '../media-desk/src/studio/service.js'
import {StudioCanvasFiles} from '../media-desk/src/studio/canvas-files.js'
import {StudioLegacyTasks} from '../media-desk/src/studio/legacy-tasks.js'
import {registerStudioTools} from '../media-desk/src/studio/tools.js'
import {createStudioAgent} from '../media-desk/src/studio/creative-agent.js'
import {ProjectTurnQueue} from '../media-desk/src/project-turn-queue.js'
import {routeUnifiedV2} from '../media-desk/src/v2-routes.js'
import {prepareMediaTools,ffmpegPath,openFilmEnv} from '../media-desk/src/openfilm-runtime.js'

const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve}}

async function fixture(t) {
  const root=await mkdtemp(join(tmpdir(),'approved-execution-')),workspace=new WorkspaceStore(root)
  workspace.createProject({id:'P',title:'确认后的创作执行'})
  const state={items:[{id:'P',title:'镜头项目'}],chat:[]}
  const store={root,read:async()=>state,mutate:async(_,fn)=>fn(state)}
  const frames=[],started=deferred(),release=deferred(),calls={models:0,submit:0,resume:0}
  let modelFailure=false
  const llm={resolveModelInfo:async()=>({inputModalities:['text','image']}),prepareCall:async config=>({config,stream:async function*(request){
    calls.models++
    assert.ok(request.messages.some(m=>m.content.some(p=>p.type === 'image')),'confirmation must dispatch the actual visual review without a planning model call')
    started.resolve();await release.promise
    if(modelFailure)throw new Error('review transport disconnected')
    yield {type:'text-delta',index:0,text:JSON.stringify({status:'completed',summary:'已检查实际镜头采样，运镜与构图记录已完成。',findings:[],artifacts:[]})}
    yield {type:'finish',reason:{kind:'stop'}}
  }})}
  const ctx={get(name){
    if(name === 'llm')return llm
    if(name === 'agentDefaultModel')return {currentSelection:()=>({provider:'test',model:'vision'})}
    if(name === 'attachments')return {saveImage:async image=>{frames.push(image);return {attachmentId:'frame-'+frames.length,mediaType:image.mediaType}}}
    if(['agents','subagents','sessionController'].includes(name))assert.fail('host Agent must not execute the creative task')
  }}
  const provider={id:'newapi:1:video:test',model:'test',protocol:'newapi-video'}
  const adapter={list:async()=>[provider],estimate:async()=>({price:'test-only'}),outputIssue:()=>null,
    async generate(_input,onTask,_progress,_context,beforeRequest){await beforeRequest();calls.submit++;onTask(provider.id,'original-provider-task');return {provider:provider.id,taskId:'original-provider-task'}},
    async resume(_provider,id){assert.equal(id,'original-provider-task');calls.resume++;return {provider:provider.id,taskId:id,terminal:'success'}}}
  const desk={workspaceStore:workspace,settings:{readRaw:async()=>({})},activeCatalog:()=>({id:'1'}),video:{adapter,saveResult:async()=> 'media-desk/files/source.mp4'},canvasEngine:{getGraph:()=>({nodes:[],edges:[]})}}
  const service=new StudioService(ctx,store,desk);desk.studio=service
  const services=[service]
  new StudioLegacyTasks(service)
  const files=new StudioCanvasFiles(workspace,store)
  service.canvasFiles=files
  async function nativeTask(taskId) {
    await files.write('P','film.json',JSON.stringify({toonflowCanvas:true,nodes:[{id:'shot',type:'remote-videoGenerationNode',data:{prompt:'真实镜头',ratio:'16:9',duration:3,mediaTask:{taskId,nodeId:'shot',canvasPath:'film.json',state:'queued',mediaType:'video'}}}],edges:[]}))
  }
  await nativeTask('initial-task')
  service.project=async()=>({item:state.items[0],runs:service.repository.listRuns('P'),approvals:service.repository.approvals('P'),jobs:workspace.listJobs('P')})
  service.inspect=async()=>({ok:true,issues:[]})
  registerStudioTools(ctx,service,{publish:false})
  const queue=new ProjectTurnQueue();desk.harness=createStudioAgent(ctx,store,service,queue)
  await prepareMediaTools()
  await promisify(execFile)(ffmpegPath,['-nostdin','-v','error','-f','lavfi','-i','color=c=blue:s=160x90:r=10','-t','3','-c:v','libx264','-pix_fmt','yuv420p',join(workspace.filesDir,'source.mp4')],{env:openFilmEnv()})
  t.after(async()=>{release.resolve();await Promise.allSettled([...services.map(row=>row.stop()),queue.stop()]);workspace.close();await rm(root,{recursive:true,force:true})})
  async function review(runId='parent') {
    service.repository.createRun('P',{turnId:runId,message:'分析参考视频',selection:{provider:'test',model:'vision'},resourceReferences:[]})
    service.repository.updateRun(runId,{status:'awaiting_approval'})
    const asset=workspace.addAsset('P',{kind:'video',title:'参考镜头',filePath:'media-desk/files/source.mp4'})
    const ref=service.objects.captureAsset('P',asset)
    const args={action:'run',role:'critic',objective:'检查真实镜头的运镜和构图',resources:[{resourceId:ref.resourceId,versionId:ref.versionId}],frameTimes:[0,1,2]}
    const binding=await service.toolBinding('P','studio_delegate',args,{options:{provider:'test',model:'vision'}})
    return service.repository.requestApproval('P',{runId,binding,reason:'仅测试，不调用真实模型'})
  }
  async function decide(id,accepted=true) {
    const req=Readable.from([Buffer.from(JSON.stringify({accepted}))]);req.headers={}
    let status,body
    const res={writeHead(code){status=code},end(text){body=JSON.parse(text)}}
    const owner={get:()=>({admit:()=>({peer:{principal:{kind:'owner'}}})})}
    await routeUnifiedV2(owner,desk,req,res,new URL('http://localhost/'),'v2/projects/P/approvals/'+id,'POST')
    assert.equal(status,200,JSON.stringify(body));return body
  }
  return {service,services,ctx,store,queue,workspace,desk,state,frames,started,release,calls,review,decide,files,nativeTask,failModel:()=>{modelFailure=true}}
}

test('fee confirmation queues real frame sampling and completes one visual report without another planning call',async t=>{
  const f=await fixture(t),a=await f.review()
  const replies=await Promise.all([f.decide(a.id),f.decide(a.id)])
  assert.ok(replies.every(r=>r.runId === 'approval-'+a.id))
  const work=f.service.approvalContinuations.get(a.id).task
  await f.started.promise
  assert.equal(f.frames.length,3);assert.ok(f.frames.every(frame=>frame.data.length>0))
  assert.equal(f.service.repository.approval('P',a.id).status,'submitting')
  f.release.resolve();await work
  assert.equal(f.calls.models,1)
  assert.equal(f.service.repository.approval('P',a.id).status,'completed')
  assert.equal(f.service.repository.getRun('parent').status,'completed')
  assert.match(f.state.chat.at(-1).text,/已检查实际镜头采样/)
  assert.equal(f.state.chat.find(row=>row.turnId === 'approval-'+a.id && row.role === 'user').internal,true)
  await f.decide(a.id);assert.equal(f.calls.models,1)
  assert.equal(f.workspace.db.prepare('SELECT COUNT(*) n FROM studio_approvals').get().n,1)
})

test('a disconnected paid visual call keeps its original receipt and cannot create a replacement confirmation',async t=>{
  const f=await fixture(t),a=await f.review();f.failModel()
  await f.decide(a.id);const work=f.service.approvalContinuations.get(a.id).task
  await f.started.promise;f.release.resolve();await work
  assert.equal(f.calls.models,1);assert.equal(f.service.repository.approval('P',a.id).status,'unknown')
  await f.decide(a.id);assert.equal(f.calls.models,1)
  assert.equal(f.service.repository.getRun('parent').status,'needs_attention')
  assert.equal(f.workspace.db.prepare('SELECT COUNT(*) n FROM studio_approvals').get().n,1)
})

test('finishing one approved review does not mark remaining approvals as completed',async t=>{
  const f=await fixture(t),a=await f.review()
  const binding=await f.service.toolBinding('P','studio_delegate',{...a.binding.args,frameTimes:[1,2]},{options:{provider:'test',model:'vision'}})
  const b=f.service.repository.requestApproval('P',{runId:'parent',binding,reason:'另一个范围'})
  await f.decide(a.id);const work=f.service.approvalContinuations.get(a.id).task
  await f.started.promise;f.release.resolve();await work
  assert.equal(f.service.repository.getRun('parent').status,'awaiting_approval')
  assert.equal(f.service.repository.approval('P',b.id).status,'pending')
  await f.decide(b.id);await f.service.approvalContinuations.get(b.id).task
  assert.equal(f.service.repository.getRun('parent').status,'completed');assert.equal(f.calls.models,2)
})

test('an unclaimed review confirmation survives service reconstruction and waits for its creative executor',async t=>{
  const f=await fixture(t),a=await f.review()
  f.service.repository.decideApproval('P',a.id,true)
  const restored=new StudioService(f.ctx,f.store,f.desk);f.services.push(restored)
  restored.canvasFiles=f.service.canvasFiles;restored.project=f.service.project;restored.inspect=f.service.inspect
  f.desk.studio=restored;f.desk.harness=undefined
  assert.equal(restored.modelConfigurationEpoch,f.service.modelConfigurationEpoch)
  await restored.checkConfiguration(a.binding)
  await restored.recoverApproved('P');assert.equal(f.calls.models,0)
  registerStudioTools(f.ctx,restored,{publish:false});f.desk.harness=createStudioAgent(f.ctx,f.store,restored,f.queue)
  await restored.recoverApproved('P');const work=restored.approvalContinuations.get(a.id).task
  await f.started.promise;f.release.resolve();await work
  assert.equal(restored.repository.approval('P',a.id).status,'completed');assert.equal(f.calls.models,1)
  await restored.recoverApproved('P');assert.equal(f.calls.models,1)
})

test('a genuinely stale confirmed review stops without claiming completion or opening another approval',async t=>{
  const f=await fixture(t),a=await f.review()
  f.service.modelConfigurationEpoch='changed-model-configuration'
  await f.decide(a.id);await f.service.approvalContinuations.get(a.id).task
  assert.equal(f.calls.models,0)
  assert.equal(f.service.repository.approval('P',a.id).status,'stale')
  assert.equal(f.service.repository.getRun('parent').status,'needs_attention')
  assert.equal(f.workspace.db.prepare('SELECT COUNT(*) n FROM studio_approvals').get().n,1)
})

test('a text-only model is rejected before a visual fee confirmation is created',async t=>{
  const f=await fixture(t)
  f.ctx.get('llm').resolveModelInfo=async()=>({inputModalities:['text']})
  await assert.rejects(f.review(),{code:'VISION_UNAVAILABLE'})
  assert.equal(f.service.repository.approvals('P').length,0);assert.equal(f.calls.models,0)
})

test('approved native video dispatches once, polls the original provider task and returns a playable project result',async t=>{
  const f=await fixture(t),taskId=randomUUID()
  await f.nativeTask(taskId)
  f.service.repository.createRun('P',{turnId:'video-parent',message:'生成视频'})
  f.workspace.db.prepare('INSERT INTO studio_native_requests(task_id,project_id,run_id) VALUES(?,?,?)').run(taskId,'P','video-parent')
  const {approvalId}=await f.service.canvasApi.prepare('P',{taskId,nodeId:'shot',canvasPath:'film.json',mediaType:'video',modelId:'newapi:1:video:test',prompt:'真实镜头',duration:3,ratio:'16:9',resolution:'1080p'})
  // An unrelated shot can fail while this exact operation remains authorized.
  f.service.repository.updateRun('video-parent',{status:'needs_attention'})
  await f.decide(approvalId);await f.decide(approvalId)
  await Promise.all([...f.service.generations.values()])
  const job=f.service.canvasApi.job('P',taskId)
  assert.equal(job.status,'completed',job.error)
  assert.equal(f.calls.submit,1);assert.equal(f.calls.resume,1)
  assert.equal(job.request.providerTaskId,'original-provider-task')
  assert.equal(f.service.repository.approval('P',approvalId).status,'completed')
  assert.equal(f.service.repository.getRun('video-parent').status,'completed')
  const [status]=await f.service.canvasApi.status('P',[taskId])
  assert.equal(status.state,'succeeded');assert.equal(status.result.data[0].mediaType,'video')
  assert.ok((await f.files.read('P',status.result.data[0].path)).body.length>0)
  assert.equal(JSON.parse((await f.files.read('P','film.json')).body).nodes[0].data.mediaTask.applied,true)
  await f.service.recoverGenerations('P');assert.equal(f.calls.submit,1)
})

for(const recovery of ['checking','waiting'])test(`video recovery from ${recovery} completes its parent and preserves the original task`,async t=>{
  const f=await fixture(t),taskId=randomUUID(),runId='video-parent'
  await f.nativeTask(taskId)
  f.service.repository.createRun('P',{turnId:runId,message:'生成视频'})
  f.workspace.db.prepare('INSERT INTO studio_native_requests(task_id,project_id,run_id) VALUES(?,?,?)').run(taskId,'P',runId)
  const {approvalId}=await f.service.canvasApi.prepare('P',{taskId,nodeId:'shot',canvasPath:'film.json',mediaType:'video',modelId:'newapi:1:video:test',prompt:'真实镜头',duration:3,ratio:'16:9'})
  f.service.repository.decideApproval('P',approvalId,true)
  const job=f.service.canvasApi.job('P',taskId)
  f.service.repository.claimApproval('P',approvalId,f.service.repository.approval('P',approvalId).binding)
  const asset=recovery === 'checking' ? f.workspace.addAsset('P',{kind:'video',filePath:'media-desk/files/source.mp4'}) : null
  f.workspace.updateJob(job.id,{status:recovery,outputAssetId:asset?.id,request:{...job.request,dispatchStarted:true,providerTaskId:'original-provider-task',provider:'newapi:1:video:test'}})
  f.workspace.upsertNodes('P',[{id:job.nodeId,data:{manualNote:'保留人工编辑'}}],{undoable:false})
  f.service.repository.updateRun(runId,{status:'awaiting_generation'})
  await f.service.recoverGenerations('P');await Promise.all([...f.service.generations.values()])
  assert.equal(f.service.canvasApi.job('P',taskId).status,'completed')
  assert.equal(f.service.repository.getRun(runId).status,'completed')
  assert.equal(f.service.repository.approval('P',approvalId).status,'completed')
  assert.equal(f.calls.submit,0);assert.equal(f.calls.resume,recovery === 'waiting' ? 1 : 0)
  const node=f.workspace.getNode(job.nodeId)
  assert.equal(node.data.manualNote,'保留人工编辑');assert.ok(node.data.assetId);assert.equal(node.data.versions.length,1)
  await f.service.recoverGenerations('P');assert.equal(f.workspace.getNode(job.nodeId).data.versions.length,1)
})
