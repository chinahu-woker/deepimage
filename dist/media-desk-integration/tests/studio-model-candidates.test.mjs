import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {modelChoicePayload,toggleModelChoice,resolveMediaChoices} from '../shared/model-candidates.js'
import {StudioLegacyTasks} from '../media-desk/src/studio/legacy-tasks.js'
import {StudioService} from '../media-desk/src/studio/service.js'
import {WorkspaceStore} from '../media-desk/src/db/workspace-store.js'
import {randomUUID} from 'node:crypto'
import {bindStudioExecution} from '../media-desk/src/studio/agent-context.js'
import {mediaModelId} from '../media-desk/src/canvas-project.js'
import {assertGenerationSource} from '../media-desk/src/studio/generation-source.js'
import {fingerprint} from '../media-desk/src/studio/repository.js'
import {prepareModelAlternative,assertModelCandidate,analysisRequestIdentity} from '../media-desk/src/studio/model-alternatives.js'

test('multi-selection preserves preference order and the legacy primary model contract',async()=>{
  const a={key:'a',selection:'A'},b={key:'b',selection:'B'},text={selection:{provider:'p',model:'chat'}}
  const video=toggleModelChoice(a,b)
  assert.deepEqual(modelChoicePayload({text,video,asr:[a,b]}),{models:{text:text.selection,video:'A',asr:'A'},modelCandidates:{video:['A','B'],asr:['A','B']}})
  assert.deepEqual(toggleModelChoice(video,a),[b])
  assert.deepEqual(modelChoicePayload({video:[]}),{models:{},modelCandidates:{}})
  const input={models:{video:'A',asr:'transcribe'},modelCandidates:{video:['A','B'],asr:['transcribe','backup']}}
  const resolved=await resolveMediaChoices(input,{video:{list:async()=>[{id:'A'},{id:'B'}]}},{transcribe:{category:'asr'},backup:{category:'asr'}})
  assert.deepEqual(resolved,input)
  await assert.rejects(resolveMediaChoices({...input,modelCandidates:{video:['B','A']}},{video:{list:async()=>[{id:'A'},{id:'B'}]}}),/候选无效/)
  await assert.rejects(resolveMediaChoices({models:{video:'A'},modelCandidates:{video:['A','missing']}},{video:{list:async()=>[{id:'A'}]}}),/不可用/)
  await assert.rejects(resolveMediaChoices({modelCandidates:{video:Array.from({length:13},(_,i)=>''+i)}},{video:{list:async()=>[]}}),/候选无效/)
})

test('analysis identity follows the normalized provider input rather than spelling or property order',()=>{
  const identity=args=>analysisRequestIdentity('rerank',args,'1')
  assert.equal(identity({query:'hello',documents:['world'],topN:1}),identity({ignored:'unused',topN:1,documents:[' world '],query:' hello '}))
  assert.equal(analysisRequestIdentity('embedding',{input:' hello '},'1'),analysisRequestIdentity('embedding',{input:['hello'],unused:true},'1'))
  assert.equal(analysisRequestIdentity('asr',{materialId:'voice',language:'invalid'},'1'),analysisRequestIdentity('asr',{materialId:'voice'},'1'))
  assert.notEqual(identity({query:'hello',documents:['world']}),identity({query:'different',documents:['world']}))
})

async function fixture(t){
  const root=await mkdtemp(join(tmpdir(),'model-candidates-')),workspace=new WorkspaceStore(root)
  workspace.createProject({id:'P',title:'候选模型'})
  const desk={workspaceStore:workspace,canvasEngine:{resolveNodeInputs:()=>({})},settings:{readRaw:async()=>({})},activeCatalog:()=>({id:'1'}),video:{adapter:{list:async()=>['A','B','C'].map(id=>({id,label:id}))}}}
  const service=new StudioService({}, {root,read:async()=>({items:[{id:'P',materials:[]}]})},desk)
  service.canAutoContinue=()=>true
  workspace.upsertNodes('P',[{id:'shot',type:'videoGen',label:'镜头',data:{prompt:'实拍镜头'}}])
  const run=service.repository.createRun('P',{turnId:'R',mediaSelection:{video:'A'},mediaCandidates:{video:['A','B','C']}})
  service.repository.updateRun(run.id,{status:'awaiting_generation'})
  const node=workspace.getNode('shot')
  const binding={type:'node-generation',nodeId:'shot',kind:'video',modelId:'A',accountId:'1',inputRevision:fingerprint(node.data)}
  const approval=service.repository.requestApproval('P',{runId:'R',binding,reason:'首选生成'})
  service.repository.settleApproval('P',approval.id,{error:'明确拒绝'},'failed')
  const job=workspace.createJob('P',{nodeId:'shot',kind:'video',modelId:'A',status:'failed',request:{...binding,runId:'R',approvalId:approval.id}})
  t.after(async()=>{workspace.close();await rm(root,{recursive:true,force:true})})
  return {workspace,service,job,desk}
}

test('a definite failure proposes exactly one fresh fee grant, and confirmation dispatches the selected alternative once',async t=>{
  const {service,workspace,job}=await fixture(t)
  const error=Object.assign(new Error('model unavailable'),{definiteRejection:true})
  const approval=await prepareModelAlternative(service,'P',job,error)
  assert.equal(approval.binding.modelId,'B');assert.equal(approval.status,'pending')
  assert.equal(service.repository.getRun('R').status,'awaiting_approval')
  assert.equal((await prepareModelAlternative(service,'P',job,error)).id,approval.id)
  assert.equal((await service.executionState('P','R')).failed.length,0)
  await assert.rejects(service.executeGeneration('P',approval.id),{code:'APPROVAL_REQUIRED'})
  service.repository.decideApproval('P',approval.id,true)
  let dispatched=0
  service.performGeneration=async(_id,current)=>{dispatched++;workspace.updateJob(current.id,{status:'completed'})}
  const first=await service.executeGeneration('P',approval.id),second=await service.executeGeneration('P',approval.id)
  assert.equal(first.job.id,second.job.id);assert.equal(dispatched,1)
  assert.throws(()=>assertModelCandidate(service,'R','video','not-selected'),{code:'MODEL_NOT_SELECTED'})
})

test('unknown submissions, changed sources, stopped runs and account changes never create alternative approvals',async t=>{
  const {service,workspace,job,desk}=await fixture(t)
  assert.equal(await prepareModelAlternative(service,'P',job,new Error('timeout')),null)
  const error=Object.assign(new Error('model unavailable'),{definiteRejection:true})
  workspace.upsertNodes('P',[{...workspace.getNode('shot'),data:{prompt:'用户刚修改'}}])
  assert.equal(await prepareModelAlternative(service,'P',job,error),null)
  workspace.upsertNodes('P',[{...workspace.getNode('shot'),data:{prompt:'实拍镜头'}}])
  service.canAutoContinue=()=>false
  assert.equal(await prepareModelAlternative(service,'P',job,error),null)
  service.canAutoContinue=()=>true;desk.activeCatalog=()=>({id:'2'})
  assert.equal(await prepareModelAlternative(service,'P',job,error),null)
  desk.activeCatalog=()=>({id:'1'})
  workspace.updateJob(job.id,{status:'unknown',request:{...job.request,dispatchStarted:true}})
  for(let i=0;i<105;i++)workspace.createJob('P',{nodeId:'other-'+i,kind:'video',status:'completed',request:{}})
  assert.equal(workspace.listJobs('P').some(row=>row.id === job.id),false,'the displayed queue may omit the old provider request')
  await assert.rejects(service.generate('P',{nodeId:'shot',modelId:'B',runId:'R'}),{code:'TASK_UNRESOLVED'})
  workspace.updateJob(job.id,{request:{...workspace.getJob(job.id).request,approvalId:undefined}})
  await assert.rejects(service.generate('P',{nodeId:'shot',modelId:'B',runId:'R'}),{code:'TASK_UNRESOLVED'})
  assert.equal(service.repository.approvals('P').length,0)
})

test('an unknown analysis request blocks a different model for the same input',async t=>{
  const {service,desk}=await fixture(t)
  desk.activeCatalog=()=>({id:'1',modelDetails:{asrA:{category:'asr'},asrB:{category:'asr'}}})
  const args={category:'asr',model:'asrA',args:{materialId:'voice',language:'zh'}}
  service.project=async()=>({item:{materials:[]}})
  service.web.list=()=>[]
  desk.canvasEngine={getGraph:()=>({nodes:[],edges:[]})}
  const binding=await service.toolBinding('P','studio_analysis',args,undefined,{runId:'R'})
  const approval=service.repository.requestApproval('P',{runId:'R',binding,reason:'转写'})
  service.repository.settleApproval('P',approval.id,{error:'断开'},'unknown')
  await assert.rejects(service.toolBinding('P','studio_analysis',{...args,model:'asrB',args:{language:'zh',materialId:'voice'}},undefined,{runId:'R'}),{code:'SUBMISSION_UNCERTAIN'})
})

test('native alternative preparation accepts a settled server task before the browser receives its terminal state',async t=>{
  const {service,workspace,job:original,desk}=await fixture(t),taskId=randomUUID()
  service.project=async()=>({})
  new StudioLegacyTasks(service)
  const input={taskId,nodeId:'native-shot',canvasPath:'film.json',mediaType:'video',modelId:'A',prompt:'实拍镜头',ratio:'16:9',duration:3}
  const graph={canvasId:'film.json',nodes:[{id:input.nodeId,type:'remote-videoGenerationNode',data:{model:JSON.stringify(['deepoperation',mediaModelId('video','A')]),prompt:input.prompt,mediaTask:{taskId,nodeId:input.nodeId,state:'processing'}}}],edges:[]}
  service.canvasFiles={read:async()=>({body:JSON.stringify(graph)})}
  service.readCanvas=async()=>structuredClone(graph)
  const job=workspace.createJob('P',{id:'native-'+fingerprint(['P',taskId]).slice(0,32),nodeId:'mirror',kind:'video',modelId:'A',status:'failed',request:{...original.request,type:'native-generation',nativeInput:input,nativeTaskId:taskId,sourceRevision:await service.canvasApi.sourceSnapshot('P',input)}})
  desk.toonflow={canvasTarget:async()=>({canvasId:'film.json'}),call:async(name,args)=>{
    assert.equal(name,'studio:prepare-generation');assert.equal(args.settledTaskId,taskId)
    const node=graph.nodes[0]
    assert.equal(node.data.mediaTask.state,'processing')
    // Same state reconciliation as the canvas entry, tied to the exact task ID.
    node.data.mediaTask={...node.data.mediaTask,state:'failed'}
    assertGenerationSource(graph,node.id,args.source)
    node.data.model=args.model
    await service.canvasApi.prepare('P',{...input,taskId:args.requestId,modelId:'B'})
    node.data.mediaTask={taskId:args.requestId,nodeId:node.id,state:'awaiting_approval'}
    return {details:{status:'generating'}}
  }}
  const alternative=await prepareModelAlternative(service,'P',job,Object.assign(new Error('unavailable'),{definiteRejection:true}))
  assert.equal(alternative.binding.modelId,'B');assert.equal(alternative.status,'pending')
  let calls=0
  service.performGeneration=async(_id,current)=>{calls++;workspace.updateJob(current.id,{status:'completed'})}
  service.repository.decideApproval('P',alternative.id,true)
  await service.canvasApi.execute('P',alternative.id)
  assert.equal(calls,1)
})

test('a definite analysis rejection proposes another selected model; an uncertain response does not',async t=>{
  for(const definite of [true,false]) {
    const f=await fixture(t),{service,desk}=f
    desk.activeCatalog=()=>({id:'1',modelDetails:{asrA:{category:'asr'},asrB:{category:'asr'}}})
    desk.canvasEngine.getGraph=()=>({nodes:[],edges:[]})
    service.project=async()=>({item:{materials:[]}});service.web.list=()=>[]
    const run=service.repository.createRun('P',{turnId:'analysis',mediaCandidates:{asr:['asrA','asrB']}})
    service.repository.updateRun(run.id,{status:'running'})
    const args={category:'asr',model:'asrA',args:{materialId:'voice'}}
    const scope={runtime:service.runtime,projectId:'P',runId:run.id,input:run.input}
    const binding=await service.toolBinding('P','studio_analysis',args,undefined,scope)
    const approval=service.repository.requestApproval('P',{runId:run.id,binding,reason:'分析'})
    service.repository.decideApproval('P',approval.id,true);scope.approvedId=approval.id
    const exec={name:'studio_analysis',arguments:args,agent:{},callId:'call-a',signal:new AbortController().signal}
    const release=bindStudioExecution(exec,scope)
    try {
      const result=await service.runtime.executeTool(exec,async()=>{
        await service.runtime.beforeChargedDispatch(scope,exec.callId)
        throw Object.assign(new Error(definite ? 'model unavailable' : 'request timeout'),{definiteRejection:definite})
      })
      assert.equal(result.isError,true)
      assert.equal(service.repository.approval('P',approval.id).status,definite ? 'failed' : 'unknown')
      const alternatives=service.repository.approvals('P').filter(row=>row.status === 'pending')
      assert.equal(alternatives.length,definite ? 1 : 0)
      if(definite)assert.equal(alternatives[0].binding.modelId,'asrB')
    } finally {release()}
  }
})
