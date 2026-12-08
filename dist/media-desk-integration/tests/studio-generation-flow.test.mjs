import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm,writeFile,readFile,readdir,stat} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {promisify} from 'node:util'
import {execFile} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import {WorkspaceStore} from '../media-desk/src/db/workspace-store.js'
import {StudioService} from '../media-desk/src/studio/service.js'
import {StudioLegacyTasks} from '../media-desk/src/studio/legacy-tasks.js'
import {mediaModelId} from '../media-desk/src/toonflow.js'
import {generationSource,assertGenerationSource} from '../media-desk/src/studio/generation-source.js'
import {videoOutputIssue} from '../src/video-pricing.js'
import {createStudioMediaPreview} from '../media-desk/src/studio/media-preview.js'
import {prepareMediaTools,ffmpegPath,ffprobePath,openFilmEnv} from '../media-desk/src/openfilm-runtime.js'
import {makeVideoBody,prepareWanReferences} from '../src/video-generation.js'
import {decideApprovalBatch} from '../media-desk/src/studio/batch-approvals.js'
import {abandonCanvasTask,canvasTaskRows} from '../media-desk/src/studio/canvas-task-queue.js'
import {queueGenerationRecovery} from '../media-desk/src/studio/auto-continuation.js'

async function prepareImages(f, runId, nodeIds = ['one','two']) {
  const {service,workspace,desk,graph}=f
  const modelId='newapi:1:image:gpt-image-2.5-flare'
  desk.imageAdapter={list:async()=>[{id:modelId}],info:async()=>({levels:{'2K':{'16:9':'2048x1152'}}})}
  const refs=['ref1.png','ref2.png'].map(path=>({path,mimeType:'image/png'}))
  service.canvasFiles.read=async (_project,path)=>({body:Buffer.from(path==='film.json'?JSON.stringify(graph):path),revision:path})
  service.repository.createRun('P',{turnId:runId,message:'批量生成分镜首帧'})
  return Promise.all(nodeIds.map(async nodeId=>{
    const taskId=randomUUID()
    workspace.db.prepare('INSERT INTO studio_native_requests(task_id,project_id,run_id) VALUES(?,?,?)').run(taskId,'P',runId)
    const {approvalId}=await service.canvasApi.prepare('P',{taskId,nodeId,canvasPath:'film.json',mediaType:'image',modelId,prompt:nodeId,size:'2K',ratio:'16:9',images:refs})
    return {taskId,approval:service.repository.approval('P',approvalId)}
  }))
}

async function fixture(t) {
  const root=await mkdtemp(join(tmpdir(),'studio-generation-')),workspace=new WorkspaceStore(root)
  workspace.createProject({id:'P',title:'镜头工程'})
  const provider={id:'newapi:1:video:wan3.0-video-prime',protocol:'newapi-video',model:'wan3.0-video-prime'}
  const modelKey=JSON.stringify(['deepoperation',mediaModelId('video',provider.id)])
  const graph={canvasId:'film.json',revision:'initial',nodes:['one','two'].map(id=>({id,type:'remote-videoGenerationNode',position:{x:0,y:0},data:{model:modelKey,prompt:id,ratio:'16:9',duration:3,resolution:'1080p'}})),edges:[]}
  const desk={workspaceStore:workspace,settings:{readRaw:async()=>({})},activeCatalog:()=>({id:'1'}),video:{adapter:{list:async()=>[provider],outputIssue:(_id,args)=>videoOutputIssue(provider,args)}}}
  const service=new StudioService({}, {root,read:async()=>({items:[{id:'P',title:'镜头工程'}]})},desk)
  new StudioLegacyTasks(service)
  service.project=async()=>({})
  service.readCanvas=async()=>structuredClone(graph)
  service.canvasFiles={read:async()=>({body:JSON.stringify(graph)})}
  desk.toonflow={canvasTarget:async()=>({canvasId:'film.json'}),call:async(name,args)=>{
    assert.equal(name,'studio:prepare-generation')
    // Another shot completes between the read and its browser action.
    graph.revision='updated-by-other-shot';graph.viewport={zoom:2};graph.nodes.find(n=>n.id!==args.nodeId).data.progress=100
    assertGenerationSource(graph,args.nodeId,args.source)
    const node=graph.nodes.find(n=>n.id===args.nodeId);node.data.model=args.model
    await service.canvasApi.prepare('P',{taskId:args.requestId,nodeId:node.id,canvasPath:'film.json',mediaType:'video',modelId:provider.id,prompt:node.data.prompt,duration:3,ratio:node.data.ratio,resolution:'1080p'})
    return {details:{status:'generating'}}
  }}
  t.after(async()=>{workspace.close();await rm(root,{recursive:true,force:true})})
  return {root,workspace,service,graph,provider,desk}
}

test('shot generation tolerates unrelated canvas changes and a confirmed request dispatches exactly once',async t=>{
  const {service,workspace,graph,provider}=await fixture(t)
  const approvals=await Promise.all(['one','two'].map(nodeId=>service.generate('P',{nodeId,modelId:provider.id,canvasId:'film.json'})))
  assert.equal(approvals.length,2)
  let submissions=0
  service.performGeneration=async(projectId,job)=>{
    await service.beforeGenerationRequest(job);submissions++
    workspace.updateJob(job.id,{status:'completed'})
    service.repository.settleApproval(projectId,job.request.approvalId,{jobId:job.id})
  }
  await assert.rejects(service.canvasApi.execute('P',approvals[0].id),{code:'APPROVAL_REQUIRED'})
  assert.equal(submissions,0)
  service.repository.decideApproval('P',approvals[0].id,true)
  graph.nodes[0].data.prompt='人工修改'
  await assert.rejects(service.canvasApi.execute('P',approvals[0].id),{code:'APPROVAL_STALE'})
  graph.nodes[0].data.prompt='one';graph.nodes[1].position.x=900
  const results=await Promise.allSettled([service.canvasApi.execute('P',approvals[0].id),service.canvasApi.execute('P',approvals[0].id)])
  await Promise.allSettled([...service.generations.values()])
  assert.equal(results.filter(row=>row.status==='fulfilled').length,1)
  assert.equal(submissions,1)
  assert.equal(service.repository.approval('P',approvals[1].id).status,'pending')
})

test('target input, reference output and unresolved task changes are checked without using the global revision',()=>{
  const graph={nodes:[{id:'n',type:'remote-videoGenerationNode',data:{prompt:'original'}},{id:'ref',data:{outputs:{out:{value:{url:'a.png'}}}}}],edges:[{id:'e',source:'ref',sourceHandle:'out',target:'n'}]}
  const source=generationSource(graph,'n')
  graph.nodes[0].position={x:500,y:500};graph.nodes[0].data.agentVideoResult={status:'completed'}
  assert.doesNotThrow(()=>assertGenerationSource(graph,'n',source))
  graph.nodes[1].data.outputs.out.value.url='b.png'
  assert.throws(()=>assertGenerationSource(graph,'n',source),/REVISION_CONFLICT/)
  graph.nodes[1].data.outputs.out.value.url='a.png';graph.nodes[0].data.mediaTask={state:'running'}
  assert.throws(()=>assertGenerationSource(graph,'n',source),/TASK_UNRESOLVED/)
})

test('unsupported ratios fail before approval and a changed provider contract fails before charging',async t=>{
  const {service,graph,provider,desk,workspace}=await fixture(t)
  graph.nodes[0].data.ratio='21:9'
  await assert.rejects(service.generate('P',{nodeId:'one',modelId:provider.id}),{code:'INVALID_GENERATION_SPEC'})
  assert.equal(service.repository.approvals('P').length,0)
  graph.nodes[0].data.ratio='16:9'
  const approval=await service.generate('P',{nodeId:'one',modelId:provider.id})
  service.repository.decideApproval('P',approval.id,true)
  desk.video.adapter.outputIssue=()=> '该通道已不支持此画幅'
  service.performGeneration=()=>assert.fail('must not dispatch')
  await assert.rejects(service.canvasApi.execute('P',approval.id),{code:'INVALID_GENERATION_SPEC'})
  assert.equal(service.repository.approval('P',approval.id).status,'failed')
  assert.equal(workspace.listJobs('P')[0].status,'failed')
})

test('manual canvas submission dispatches once while Agent requests still wait for their own approval',async t=>{
  const {service,workspace,provider}=await fixture(t)
  const input={taskId:randomUUID(),nodeId:'one',canvasPath:'film.json',mediaType:'video',modelId:provider.id,prompt:'one',duration:3,ratio:'16:9',resolution:'1080p'}
  let submissions=0
  service.performGeneration=async(projectId,job)=>{
    await service.beforeGenerationRequest(job);submissions++
    workspace.updateJob(job.id,{status:'completed'})
    service.repository.settleApproval(projectId,job.request.approvalId,{jobId:job.id})
  }
  const manual=await Promise.all([service.canvasApi.submit('P',input),service.canvasApi.submit('P',input)])
  await Promise.allSettled([...service.generations.values()])
  assert.equal(manual[0].approvalId,manual[1].approvalId)
  assert.equal(submissions,1)
  assert.equal(service.repository.approval('P',manual[0].approvalId).binding.origin,'canvas')
  await service.canvasApi.submit('P',input);assert.equal(submissions,1)
  const agent={...input,taskId:randomUUID(),nodeId:'two',prompt:'two',origin:'canvas'}
  workspace.db.prepare('INSERT INTO studio_native_requests(task_id,project_id) VALUES(?,?)').run(agent.taskId,'P')
  const pending=await service.canvasApi.submit('P',agent)
  assert.equal(service.repository.approval('P',pending.approvalId).status,'pending')
  assert.equal(service.repository.approval('P',pending.approvalId).binding.origin,'agent')
  assert.equal(submissions,1)
  service.repository.decideApproval('P',pending.approvalId,true)
  await service.canvasApi.execute('P',pending.approvalId)
  await Promise.allSettled([...service.generations.values()]);assert.equal(submissions,2)
})

test('a dual-reference image batch stops sending on an uncertain gateway reply, retains its trace and unlocks only after reconciliation',async t=>{
  const f=await fixture(t),{service,desk,workspace}=f
  const [first,second]=await prepareImages(f,'shots')
  const started=Promise.withResolvers(),release=Promise.withResolvers(),submitted=[]
  const upstream='Provider returned HTTP 500. do_request_failed (request id: trace-image-123)'
  desk.imageAdapter.generate=async(_info,prompt,{beforeRequest,images})=>{
    assert.equal(images.length,2)
    await beforeRequest()
    submitted.push(prompt)
    started.resolve()
    await release.promise
    throw Object.assign(new Error(upstream),{httpStatus:500})
  }
  await decideApprovalBatch(service,'P',{requestId:'approve-images',items:[first,second].map(({approval})=>({id:approval.id,bindingHash:approval.bindingHash}))})
  await started.promise
  const job=task=>service.canvasApi.job('P',task.taskId)
  assert.deepEqual(submitted,['one'])
  assert.equal(job(second).status,'queued')
  assert.equal(job(second).request.dispatchStarted,false)
  release.resolve()
  await Promise.all([...service.generations.values()])
  assert.deepEqual(submitted,['one'])
  assert.equal(job(first).status,'unknown')
  assert.match(job(first).error,/trace-image-123/)
  assert.equal(job(second).status,'failed')
  assert.equal(job(second).request.dispatchStarted,false)
  assert.match(job(second).error,/本张请求未发出/)
  assert.equal(service.repository.approval('P',second.approval.id).status,'failed')
  const recoveryCursor=service.repository.lastEventId('P')
  await service.recoverGenerations('P')
  assert.equal(service.repository.lastEventId('P'),recoveryCursor)
  assert.match((await service.canvasApi.status('P',[first.taskId]))[0].result.message,/trace-image-123/)
  assert.equal(canvasTaskRows(service,'P').find(row=>row.taskId===first.taskId).canConfirmNotAccepted,true)

  // Prior versions overwrote the job message, but the original error event remains.
  await abandonCanvasTask(service.canvasApi,'P',first.taskId,{fromQueue:true})
  workspace.updateJob(job(first).id,{error:'原提交未留下服务商任务编号，已停止自动提交。请核对原请求，已有产物已保留。'})
  await service.recoverGenerations('P')
  assert.match(job(first).error,/trace-image-123/)
  await assert.rejects(abandonCanvasTask(service.canvasApi,'P',first.taskId,{confirmedNotAccepted:true}),{code:'TASK_NOT_RECONCILABLE'})
  const retryInput={...job(first).request.nativeInput,taskId:randomUUID()}
  await assert.rejects(service.canvasApi.prepare('P',retryInput),{code:'TASK_UNRESOLVED'})
  const result=await abandonCanvasTask(service.canvasApi,'P',first.taskId,{fromQueue:true,confirmedNotAccepted:true})
  assert.equal(result.retryAllowed,true)
  assert.equal(job(first).status,'cancelled')
  assert.match(job(first).error,/trace-image-123/)
  const retry=await service.canvasApi.prepare('P',retryInput)
  assert.equal(service.repository.approval('P',retry.approvalId).status,'pending')
  assert.deepEqual(submitted,['one'])
})

test('a conversation prepares an uncertain replacement without clearing or resubmitting the original',async t=>{
  const f=await fixture(t),{service,desk,workspace,graph}=f
  const [first,second]=await prepareImages(f,'original')
  const getJob=task=>service.canvasApi.job('P',task)
  const originalJobs=[first,second].map(row=>getJob(row.taskId))
  for(const [index,job] of originalJobs.entries()) {
    workspace.updateJob(job.id,{status:'unknown',error:'HTTP 500 (trace ID)',request:{...job.request,dispatchStarted:true}})
    service.repository.settleApproval('P',job.request.approvalId,{error:'HTTP 500 (trace ID)'},'unknown')
    Object.assign(graph.nodes[index],{type:'remote-imageGenerationNode'})
    graph.nodes[index].data.mediaTask={taskId:job.request.nativeTaskId,state:'interrupted'}
  }
  const candidate='newapi:1:image:next'
  desk.imageAdapter.list=async()=>[{id:candidate}]
  const send=[]
  desk.toonflow.call=async (name,{nodeId,model,requestId,replacementTaskId})=>{
    assert.equal(name,'studio:prepare-generation')
    const node=graph.nodes.find(row=>row.id===nodeId)
    assert.equal(replacementTaskId,node.data.mediaTask.taskId)
    const original=getJob(replacementTaskId)
    node.data.model=model
    await service.canvasApi.submit('P',{...original.request.nativeInput,taskId:requestId,modelId:candidate})
    node.data.mediaTask={taskId:requestId,state:'submitting'}
    return {details:{status:'generating'}}
  }
  service.performGeneration=async(_project,job)=>{
    await service.beforeGenerationRequest(job)
    send.push(job.request.nativeInput.nodeId)
    workspace.updateJob(job.id,{status:'completed'})
  }
  service.repository.createRun('P',{turnId:'other',threadId:'different',message:'继续'})
  await assert.rejects(service.generate('P',{nodeId:'one',modelId:candidate,runId:'other'}),{code:'TASK_UNRESOLVED'})
  const retryInput={...originalJobs[0].request.nativeInput,taskId:randomUUID(),modelId:candidate,replacesJobId:originalJobs[0].id}
  await assert.rejects(service.canvasApi.submit('P',retryInput),{code:'TASK_UNRESOLVED'})
  service.repository.createRun('P',{turnId:'recovery',message:'继续处理失败镜头',mediaCandidates:{image:[candidate]}})
  const approvals=[]
  for(const nodeId of ['one','two'])approvals.push(await service.generate('P',{nodeId,modelId:candidate,runId:'recovery'}))
  assert.deepEqual(approvals.map(row=>row.binding.replacesJobId),originalJobs.map(job=>job.id))
  for(const job of originalJobs)assert.equal(workspace.getJob(job.id).request.cancelRequested,undefined)
  assert.deepEqual(send,[])
  assert.equal(approvals[0].status,'pending')

  // A receipt recovered after the card was prepared prevents a replacement.
  workspace.updateJob(originalJobs[0].id,{status:'waiting',request:{...workspace.getJob(originalJobs[0].id).request,providerTaskId:'provider-original'}})
  const confirmation={requestId:'replace-in-chat',items:approvals.map(({id,bindingHash})=>({id,bindingHash}))}
  await decideApprovalBatch(service,'P',confirmation)
  await Promise.allSettled([...service.generations.values()])
  assert.deepEqual(send,['two'])
  assert.equal(service.repository.approval('P',approvals[0].id).status,'stale')
  const archived=workspace.getJob(originalJobs[1].id)
  assert.equal(archived.status,'unknown')
  assert.equal(archived.request.replacedByJobId,getJob(approvals[1].binding.nativeInput.taskId).id)
  assert.match(archived.error,/trace ID/)
  assert.equal(service.repository.approval('P',second.approval.id).receipt.outcome,'unknown')
  await decideApprovalBatch(service,'P',confirmation)
  assert.deepEqual(send,['two'])
  assert.throws(()=>service.conversationGeneration('P','different',first.approval.id),{code:'TASK_SCOPE'})
  service.repository.createRun('P',{turnId:'recover-first-card',message:'处理原任务',recoveryApprovalId:first.approval.id})
  await assert.rejects(service.generate('P',{nodeId:'one',canvasId:'film.json',modelId:candidate,runId:'recover-first-card'}),{code:'TASK_STATE_CHANGED'})
  assert.deepEqual((await service.repair('P',{action:'stop_waiting',nodeIds:['one','two'],threadId:'main'})).jobIds,[])
})

test('settling an uncertain batch queues one internal recovery turn without another paid request',async t=>{
  const f=await fixture(t),{service,desk,workspace}=f
  const [first,second]=await prepareImages(f,'auto')
  const original=service.canvasApi.job('P',first.taskId),unsent=service.canvasApi.job('P',second.taskId)
  const queued=[]
  desk.harness=async input=>queued.push(input)
  workspace.updateJob(original.id,{status:'unknown',request:{...original.request,dispatchStarted:true}})
  service.repository.settleApproval('P',first.approval.id,{jobId:original.id},'unknown')
  queueGenerationRecovery(service,'P','auto')
  assert.equal(service.repository.queuedTurns('P').length,0)
  workspace.updateJob(unsent.id,{status:'failed',request:{...unsent.request,dispatchStarted:false}})
  queueGenerationRecovery(service,'P','auto')
  queueGenerationRecovery(service,'P','auto')
  await Promise.resolve()
  assert.equal(queued.length,1)
  assert.deepEqual(queued[0].generationRecovery.map(shot=>shot.nodeId),['one','two'])
  assert.equal(queued[0].internal,true)
  assert.equal(workspace.getJob(original.id).status,'unknown')
  assert.equal(workspace.getJob(unsent.id).request.dispatchStarted,false)
  assert.equal(service.repository.approval('P',first.approval.id).status,'unknown')
})

test('fully allowing generation is scoped, revocable, and leaves uncertain replacement fees for manual confirmation',async t=>{
  const f=await fixture(t),{service,desk,workspace}=f
  const [first,second]=await prepareImages(f,'allowed')
  const repo=service.repository
  const uncertain=repo.requestApproval('P',{runId:'allowed',binding:{...first.approval.binding,
    nativeInput:{...first.approval.binding.nativeInput,nodeId:'another-shot'},replacesJobId:'original-unknown'},reason:'重试'})
  const analysis=repo.requestApproval('P',{runId:'allowed',binding:{type:'harness-tool',accountId:'1'},reason:'单独分析'})
  const firstStarted=Promise.withResolvers(),releaseFirst=Promise.withResolvers(),requests=[]
  desk.imageAdapter.generate=async(_model,prompt,{beforeRequest})=>{
    await beforeRequest()
    requests.push(prompt)
    if(prompt==='one'){firstStarted.resolve();await releaseFirst.promise}
    throw Object.assign(new Error('fixture completed at the dispatch boundary'),{definiteRejection:true})
  }
  assert.equal((await service.autoApproveGenerations('P','allowed')).started,0)
  repo.setGenerationPermission('P','other','1','all')
  repo.setGenerationPermission('P','main','2','all')
  assert.equal((await service.autoApproveGenerations('P','allowed')).started,0)
  repo.setGenerationPermission('P','main','1','all')
  repo.enqueueOpening('P',{turnId:'following-ordinary-message',message:'下一项独立任务'})
  assert.equal(service.canAutoContinue({projectId:'P',continuationRootId:'allowed'}),false)
  service.runtime.active.set('allowed',{})
  try {
    const outputs=await Promise.all([service.autoApproveGenerations('P','allowed'),service.autoApproveGenerations('P','allowed')])
    assert.equal(outputs.reduce((total,row)=>total+row.started,0),2)
    await firstStarted.promise
    assert.equal(repo.approval('P',uncertain.id).status,'pending')
    assert.equal(repo.approval('P',analysis.id).status,'pending')
    const grant=repo.generationPermissions('P','1').main.id
    repo.setGenerationPermission('P','main','1','assist')
    assert.notEqual(repo.generationPermissions('P','1').main.id,grant)
    repo.setGenerationPermission('P','main','1','ask')
  } finally {service.runtime.active.delete('allowed');releaseFirst.resolve()}
  await Promise.allSettled([...service.generations.values()])
  assert.deepEqual(requests,['one'])
  const waiting=repo.approval('P',second.approval.id)
  assert.equal(waiting.status,'pending')
  assert.equal(service.canvasApi.job('P',second.taskId).request.dispatchStarted,false)
  repo.decideApproval('P',waiting.id,true)
  await service.executeApproval('P',waiting.id)
  await Promise.allSettled([...service.generations.values()])
  assert.deepEqual(requests,['one','two'])
  assert.equal(workspace.listJobs('P').length,2)
})

test('assisted approval submits only generation with a usable estimate',async t=>{
  const {service,workspace,provider,desk}=await fixture(t)
  const repo=service.repository
  const runId='assist'
  repo.createRun('P',{turnId:runId,message:'生成两段视频'})
  let quotes=0
  desk.video.adapter.estimate=async()=>++quotes===1
    ? {price:'约 ¥1.00',cost:{unit:'cny',low:1_000_000,high:1_000_000}}
    : {price:'暂无费用估算'}
  const inputs={projectId:'P',runId,modelId:provider.id,canvasId:'film.json'}
  const quoted=await service.generate('P',{...inputs,nodeId:'one'})
  const unquoted=await service.generate('P',{...inputs,nodeId:'two'})
  const submitted=[]
  service.performGeneration=async(projectId,job)=>{
    await service.beforeGenerationRequest(job)
    submitted.push(job.request.approvalId)
    workspace.updateJob(job.id,{status:'completed'})
    repo.settleApproval(projectId,job.request.approvalId,{jobId:job.id})
  }
  repo.setGenerationPermission('P','main','1','assist')
  service.runtime.active.set(runId,{})
  try {
    assert.deepEqual(await service.autoApproveGenerations('P',runId),{started:1,errors:[]})
    await Promise.allSettled([...service.generations.values()])
  } finally {service.runtime.active.delete(runId)}
  assert.deepEqual(submitted,[quoted.id])
  assert.equal(repo.approval('P',unquoted.id).status,'pending')
})

test('recovery submits a durably queued image only once and revalidates the original references',async t=>{
  const f=await fixture(t),{service,workspace,desk}=f
  f.graph.nodes.push({...structuredClone(f.graph.nodes[0]),id:'three'})
  const [first,second,third]=await prepareImages(f,'recover-images',['one','two','three'])
  for (const {taskId,approval} of [first,second,third]) {
    service.repository.decideApproval('P',approval.id,true)
    service.repository.claimApproval('P',approval.id,approval.binding)
    const job=service.canvasApi.job('P',taskId)
    workspace.updateJob(job.id,{status:'queued',request:{...job.request,dispatchStarted:false}})
  }
  const read=service.canvasFiles.read
  service.canvasFiles.read=async (...args)=>{
    const file=await read(...args)
    if (args[1]==='film.json') {
      const graph=JSON.parse(file.body)
      graph.nodes.find(node=>node.id==='two').data.prompt='edited after approval'
      return {...file,body:Buffer.from(JSON.stringify(graph))}
    }
    return file
  }
  const submitted=[]
  desk.imageAdapter.generate=async(_info,prompt,{beforeRequest})=>{
    await beforeRequest()
    submitted.push(prompt)
    throw Object.assign(new Error('provider explicitly rejected input'),{definiteRejection:true})
  }
  await Promise.all([service.recoverGenerations('P'),service.recoverGenerations('P')])
  await Promise.all([...service.generations.values()])
  assert.deepEqual(submitted,['one','three'])
  assert.match(service.canvasApi.job('P',second.taskId).error,/已变化/)
  assert.equal(service.canvasApi.job('P',second.taskId).request.dispatchStarted,false)
})

test('native audio and video references carry measured durations to the provider before any paid dispatch',async t=>{
  const {service,workspace,root,desk,provider}=await fixture(t),exec=promisify(execFile)
  await prepareMediaTools()
  const audio=join(root,'reference.mp3'),video=join(root,'reference.mp4')
  await exec(ffmpegPath,['-nostdin','-v','error','-f','lavfi','-i','sine=frequency=440:duration=2',audio],{env:openFilmEnv()})
  await exec(ffmpegPath,['-nostdin','-v','error','-f','lavfi','-i','color=c=blue:s=64x96:r=5','-t','2','-c:v','libx264',video],{env:openFilmEnv()})
  const media=new Map([['ref.mp3',await readFile(audio)],['ref.mp4',await readFile(video)]])
  service.canvasFiles={read:async(_id,path)=>({body:media.get(path)})}
  let captured
  desk.video.adapter.generate=async args=>{
    captured=args
    throw Object.assign(new Error('Stopped before provider dispatch'),{definiteRejection:true})
  }
  const binding={type:'native-generation',kind:'video',modelId:provider.id,prompt:'test',seconds:3,ratio:'16:9',resolution:'1080p',upstream:{images:[],videos:[],audios:[]},
    nativeInput:{audios:[{path:'ref.mp3',mimeType:'audio/mpeg',duration:999}],videos:[{path:'ref.mp4',mimeType:'video/mp4'}]}}
  const approval=service.repository.requestApproval('P',{binding,reason:'Test reference durations',quote:{known:false}})
  const job=workspace.createJob('P',{nodeId:'one',kind:'video',status:'submitting',request:{...binding,approvalId:approval.id}})
  await service.performGeneration('P',job,binding)
  const uploads=[]
  const references=await prepareWanReferences(provider,captured.referenceMedia,async media=>{
    uploads.push(media);return `https://relay.example/reference-${uploads.length}`
  })
  assert.doesNotThrow(()=>makeVideoBody(provider,{...captured,referenceMedia:references}))
  assert.deepEqual(uploads.map(row=>row.body),[media.get('ref.mp4'),media.get('ref.mp3')])
  assert.ok(references.every(row=>row.url.startsWith('https://') && row.duration>0))
  assert.deepEqual(captured.referenceMedia.map(row=>row.kind),['video','audio'])
  assert.ok(captured.referenceMedia.every(row=>row.duration>=2 && row.duration<2.2))
  assert.ok(captured.referenceMedia.every(row=>row.url.startsWith('data:')))
  assert.equal(workspace.getJob(job.id).request.dispatchStarted,undefined)
})

test('generated assets expose their media type and unsupported native codecs receive a display-only preview',async t=>{
  const {root,workspace,service}=await fixture(t),exec=promisify(execFile)
  await prepareMediaTools()
  const input=join(root,'lossless.mkv'),output=join(root,'preview.mp4')
  await exec(ffmpegPath,['-nostdin','-v','error','-f','lavfi','-i','color=c=blue:s=64x96:r=5','-t','0.4','-c:v','ffv1',input],{env:openFilmEnv()})
  const source=await readFile(input),cacheRoot=join(root,'previews'),preview=await createStudioMediaPreview(source,'video',undefined,{cacheRoot})
  const [cachedName]=await readdir(cacheRoot),cachedPath=join(cacheRoot,cachedName),cachedStat=await stat(cachedPath)
  const reopened=await createStudioMediaPreview(source,'video',undefined,{cacheRoot})
  assert.deepEqual(reopened.body,preview.body)
  assert.equal((await stat(cachedPath)).mtimeMs,cachedStat.mtimeMs)
  assert.equal((await readdir(cacheRoot)).length,1)
  assert.equal(preview.mimeType,'video/mp4');await writeFile(output,preview.body)
  const {stdout}=await exec(ffprobePath,['-v','error','-show_entries','stream=codec_name,width,height','-of','json',output],{env:openFilmEnv()})
  assert.equal(JSON.parse(stdout).streams[0].codec_name,'h264')
  assert.deepEqual(await readFile(input),source)
  await writeFile(join(workspace.filesDir,'generated.mp4'),preview.body)
  const asset=workspace.addAsset('P',{kind:'video',filePath:'media-desk/files/generated.mp4'})
  const ref=service.objects.captureAsset('P',asset)
  assert.equal((await service.objects.media('P',ref.resourceId,ref.versionId)).mimeType,'video/mp4')
  await assert.rejects(createStudioMediaPreview(Buffer.from('#EXTM3U\nhttp://example.com/private'),'video'),{code:'UNDECODABLE_MEDIA'})
})
