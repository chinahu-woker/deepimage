import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { ToolExecutionPipeline } from '@deepseek-ai/dsh-tools/pipeline'
import { StudioRepository,fingerprint } from '../media-desk/src/studio/repository.js'
import { StudioAgentRuntime } from '../media-desk/src/studio/agent-runtime.js'
import { bindStudioAgent,studioExecutionContext } from '../media-desk/src/studio/agent-context.js'
import { registerStudioTools } from '../media-desk/src/studio/tools.js'
import { StudioCanvasApi } from '../media-desk/src/studio/canvas-api.js'
import { nativeReply } from '../media-desk/src/harness-delegate.js'
import { routeUnifiedV2 } from '../media-desk/src/v2-routes.js'
import { Readable } from 'node:stream'
import { StudioCreativeTeam } from '../media-desk/src/studio/team.js'
import { StudioService } from '../media-desk/src/studio/service.js'
import { CREATIVE_METHODS,creativeMethod } from '../media-desk/src/studio/skills.js'

function fixture(t) {
  const db=new DatabaseSync(':memory:')
  db.exec("CREATE TABLE projects(id TEXT PRIMARY KEY); INSERT INTO projects VALUES('A'),('B')")
  const workspace={db,emitProjectEvent(){},transaction(fn){db.exec('BEGIN IMMEDIATE');try{const v=fn();db.exec('COMMIT');return v}catch(e){db.exec('ROLLBACK');throw e}}}
  const repository=new StudioRepository(workspace),definitions=new Map(),disposers=[]
  repository.createRun('A',{turnId:'run'})
  const hooks=new Map()
  const ctx={effect(fn){const d=fn();disposers.push(d);return d},on(n,fn){hooks.set(n,fn)},tools:{register(d){definitions.set(d.name,d)},get:n=>definitions.get(n),executable:n=>definitions.get(n),checkGuards:()=>undefined,resolve:async()=>({dispose(){}})},events:{dispatch:()=>[]},logger:{warn(){}},async waterfall(_c,event,...a){return event==='tools/execute'?hooks.get(event)(a[0],a.at(-1)):a.at(-1)()}}
  const service={repository,workspace,project:async()=>({}),inspect:async()=>({ok:true,issues:[]}),toolBinding:async(_id,tool,args)=>({type:'harness-tool',tool,args,accountId:'A',inputRevision:'stable'})}
  service.checkedCanvas=StudioService.prototype.checkedCanvas
  service.runtime=new StudioAgentRuntime(ctx,repository,service);service.runtime.attach(ctx);registerStudioTools(ctx,service)
  const agent={id:'agent',options:{},session:{snapshotEvents:()=>[{type:'user/message',data:{source:{rpcId:'request'}}}]}}
  const release=bindStudioAgent(agent,{runtime:service.runtime,runId:'run',projectId:'A',requestId:'request',input:{}})
  const pipeline=new ToolExecutionPipeline(ctx);let serial=0
  const invoke=async(name,args={},options={})=>{const p=await pipeline.prepare({name,arguments:args,callId:options.callId || `call-${++serial}`,agent:options.agent || agent,signal:options.signal || new AbortController().signal});return pipeline.complete(p.exec,p.kind==='dispatch'?await pipeline.dispatch(p.exec):p)}
  t.after(()=>{release();for(const d of disposers)d?.();db.close()})
  return {repository,definitions,service,invoke,workspace,agent,ctx,hooks}
}

test('native media tools translate only project-owned library paths and retain revision checks',async t=>{
  const {service,invoke}=fixture(t),writes=[]
  let copies=0
  service.workspace.listAssets=id=>{assert.equal(id,'A');return [{id:'owned',filePath:'media-desk/files/reference.mp4'}]}
  service.canvasFiles={materializeAsset:async(id,assetId)=>{assert.equal(id,'A');assert.equal(assetId,'owned');copies++;return {path:'03-参考与素材/reference.mp4'}}}
  service.desk={toonflow:{canvasTarget:async()=>({canvasId:'original.json'}),call:async(name,args,target)=>{writes.push({name,args,target});return {details:{saved:true}}}}}
  const input={action:'native',name:'nodeTools',baseRevision:'original-revision',args:{nodeId:'video',name:'node:setVideo',args:{path:'media-desk/files/reference.mp4',mimeType:'video/mp4'}}}
  assert.equal((await invoke('studio_canvas',input)).isError,false)
  assert.equal(writes[0].args.baseRevision,'original-revision')
  assert.equal(writes[0].args.args.args.path,'03-参考与素材/reference.mp4')
  assert.equal(input.args.args.path,'media-desk/files/reference.mp4')
  assert.equal((await invoke('studio_canvas',{...input,args:{...input.args,args:{...input.args.args,path:'media-desk/files/foreign.mp4'}}})).isError,true)
  assert.equal((await invoke('studio_canvas',{...input,baseRevision:undefined})).isError,true)
  assert.equal(copies,1);assert.equal(writes.length,1)
})

test('native canvas edits accept a baseRevision nested in args and strip it from the native call',async t=>{
  const {service,invoke}=fixture(t),writes=[]
  service.desk={toonflow:{canvasTarget:async()=>({canvasId:'original.json'}),call:async(name,args)=>{writes.push({name,args});return {details:{saved:true}}}}}
  const nested={action:'native',name:'addNode',args:{type:'remote-htmlArtifactNode',label:'UI',baseRevision:'canvas-v2:1:abc'}}
  assert.equal((await invoke('studio_canvas',nested)).isError,false)
  assert.equal(writes[0].args.baseRevision,'canvas-v2:1:abc')
  assert.equal(writes[0].args.args.baseRevision,undefined)
  assert.equal(writes[0].args.args.label,'UI')
  const missing=await invoke('studio_canvas',{action:'native',name:'addNode',args:{type:'remote-htmlArtifactNode'}})
  assert.equal(missing.isError,true)
  assert.match(JSON.stringify(missing.error),/顶层 baseRevision/)
  assert.equal(writes.length,1)
})

function nativeTeam(t,work) {
  const f=fixture(t),{ctx,service,agent,hooks,invoke}=f
  const children=new Map([[agent.id,agent]]);ctx.agents={get:id=>children.get(id)}
  service.ctx=ctx;service.objects={reference:(id,r,v)=>{assert.equal(id,'A');if(r !== 'image' || v !== 'v1')throw new Error('wrong version');return {resourceId:r,versionId:v,kind:'image',title:'主视觉'}},read:()=>({kind:'image',snapshot:{}}),media:async()=>({body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR1sAAAAASUVORK5CYII=','base64'),mimeType:'image/png'})}
  let starts=0,disposals=0,published
  const ready=new Promise(resolve=>{published=resolve})
  const subagents={getProvider:()=>true,async startActivation(options){
    starts++;const child={id:options.childId,options:agent.options,session:{snapshotEvents:()=>[]},ctx:{tools:{restrict({allow}){assert.ok(!allow.includes('studio_delegate'));return()=>{}}}}}
    children.set(child.id,child);await hooks.get('subagent/start')({id:child.id,parentSessionId:agent.id})
    let stop
    const cancelled=new Promise(resolve=>{stop=()=>resolve({stopReason:'aborted',output:[]})})
    const result=Promise.race([work({options,child,invoke,f}),cancelled]).finally(()=>hooks.get('subagent/end')({id:child.id,parentSessionId:agent.id}))
    published()
    return {childId:child.id,result,dispose:async()=>{disposals++;stop()}}
  }}
  ctx.get=name=>name === 'subagents' ? subagents : name === 'attachments' ? {saveImage:async input=>({attachmentId:'image',mediaType:input.mediaType})} : undefined
  service.team=new StudioCreativeTeam(service);service.team.attach(ctx)
  return {...f,ready,counts:()=>({starts,disposals})}
}

test('an expired explicit grant cannot create another approval while executing the confirmed operation',async t=>{
  const {repository,definitions,service,invoke}=fixture(t)
  let submissions=0
  definitions.set('generate_image',defineTool({name:'generate_image',description:'fake',parameters:{},output:{schema:{type:'object',additionalProperties:true},render:()=>[]},execute:()=>{submissions++;return {}}}))
  await invoke('generate_image',{prompt:'one'})
  const approval=repository.approvals('A')[0];repository.decideApproval('A',approval.id,true)
  service.toolBinding=async(_id,tool,args)=>({type:'harness-tool',tool,args,accountId:'A',inputRevision:'changed'})
  const result=await invoke('studio_execute_approved',{approvalId:approval.id})
  assert.equal(result.isError,true);assert.equal(submissions,0)
  assert.equal(repository.approval('A',approval.id).status,'stale')
  assert.equal(repository.db.prepare('SELECT count(*) AS n FROM studio_approvals').get().n,1)
})

test('oversized visual sampling is rejected before preparing a fee approval',t=>{
  const f=nativeTeam(t,()=>assert.fail('must not invoke any paid review'))
  assert.throws(()=>f.service.team.references('A',{role:'critic',objective:'逐帧检查',resources:[{resourceId:'image',versionId:'v1'}],frameTimes:Array.from({length:25},(_,i)=>i/2)}),{code:'REVIEW_SCOPE_REQUIRED'})
  assert.equal(f.repository.approvals('A').length,0)
})

test('adapted creative catalog is searchable, paginated and retains upstream provenance',async t=>{
  const {invoke}=fixture(t)
  const all=[]
  let offset=0
  do {
    const {value}=await invoke('studio_skill',{action:'list',offset})
    assert.equal(value.total,CREATIVE_METHODS.filter(skill=>skill.source==='varg').length)
    assert.ok(value.skills.length<=24)
    all.push(...value.skills)
    offset=value.nextOffset
  } while (offset!==null)
  assert.equal(all.length,108)
  assert.equal(new Set(all.map(skill=>skill.id)).size,all.length)
  assert.ok(all.every(skill=>skill.source==='varg'))
  const packaging=await invoke('studio_skill',{action:'list',category:'packaging'})
  assert.equal(packaging.value.total,10)
  assert.ok(packaging.value.skills.some(skill=>skill.id==='product-packaging-gift'))
  const result=await invoke('studio_skill',{action:'list',query:'产品短片'})
  assert.equal(result.isError,false);assert.ok(result.value.skills.length)
  const upstream=result.value.skills.find(skill=>skill.id === 'varg-product-lock')
  const first=creativeMethod(upstream.id,{limit:100}),second=creativeMethod(upstream.id,{offset:100,limit:100})
  assert.match(first.content,/收费/);assert.ok(first.provenance.commit);assert.equal(first.nextOffset,100);assert.equal(second.offset,100)
})

test('director routing uses the existing scoped read tool without creating fees or executing upstream commands',async t=>{
  const {invoke,repository}=fixture(t)
  const selected=await invoke('studio_skill',{action:'route',request:'只写一支15秒耳机品牌广告分镜',type:'brand-film'})
  assert.equal(selected.isError,false)
  assert.equal(selected.value.workflow.primaryId,'varg-product-lock')
  assert.equal(selected.value.workflow.mode,'plan')
  assert.ok(selected.value.skills[0].documents.some(row=>row.path==='SKILL.md'))
  const page=await invoke('studio_skill',{action:'read',id:'varg-product-lock',path:'SKILL.md',offset:0,limit:2000})
  assert.equal(page.isError,false);assert.match(page.value.content,/锁定产品外观/)
  assert.equal(page.value.provenance.commit,'a68e84b5a11490d1c71556b05ed999688b235212')
  assert.equal((await invoke('studio_skill',{action:'route',type:'brand-film'})).isError,true)
  assert.equal((await invoke('studio_skill',{action:'read',id:'varg-product-lock',path:'../../package.json'})).isError,true)
  assert.equal(repository.approvals('A').length,0)
})

test('native creative roles inherit project scope but cannot mutate, recurse or bypass tools',async t=>{
  const f=nativeTeam(t,async({child,invoke})=>{
    for(const [name,args] of [['studio_web',{action:'create',html:'overwrite'}],['studio_inspect',{action:'repair',repair:'restart_renderer'}],['studio_delegate',{action:'run',role:'media',objective:'escape'}]]) {
      const result=await invoke(name,args,{agent:child});assert.equal(JSON.parse(result.error.message).code,'ROLE_PERMISSION')
    }
    const read=await invoke('studio_resource',{action:'read',resourceId:'image',versionId:'v1'},{agent:child})
    // Resource body is intentionally unavailable in this fixture; policy still admits the read.
    assert.notEqual(JSON.parse(read.error?.message || '{}').code,'ROLE_PERMISSION')
    return {stopReason:'completed',structured:{status:'completed',summary:'完整策划正文',findings:[],artifacts:[]}}
  })
  const result=await f.invoke('studio_delegate',{action:'run',role:'plan',objective:'只规划脚本',skills:['advertisement']})
  assert.equal(result.isError,false,JSON.stringify(result.error));assert.equal(result.value.summary,'完整策划正文')
  assert.equal(f.service.team.list('A')[0].status,'completed');assert.equal(f.counts().starts,1)
})

test('critic receives actual fixed-version images only after a single-use fee approval',async t=>{
  const f=nativeTeam(t,async({options})=>{
    assert.equal(options.delivery,'caller');assert.equal(options.maxDepth,1)
    assert.equal(options.prompt.filter(block=>block.type === 'image').length,1)
    assert.match(options.prompt[0].text,/"versionId":"v1"/)
    return {stopReason:'completed',structured:{status:'completed',summary:'已查看指定图片',findings:[],artifacts:[{resourceId:'image',versionId:'v1'}]}}
  })
  f.service.checkConfiguration=async()=>{}
  const args={action:'run',role:'critic',objective:'检查主视觉',resources:[{resourceId:'image',versionId:'v1'}]}
  const gated=await f.invoke('studio_delegate',args)
  assert.equal(JSON.parse(gated.error.message).code,'APPROVAL_REQUIRED');assert.equal(f.counts().starts,0)
  const approval=f.repository.approvals('A')[0];f.repository.decideApproval('A',approval.id,true)
  const accepted=await f.invoke('studio_execute_approved',{approvalId:approval.id})
  assert.equal(accepted.isError,false,JSON.stringify(accepted.error));assert.equal(f.counts().starts,1)
  const again=await f.invoke('studio_execute_approved',{approvalId:approval.id})
  assert.equal(again.isError,true);assert.equal(f.counts().starts,1)
  assert.equal(f.repository.approval('A',approval.id).status,'completed')
})

test('stopping a project run disposes its native child and prevents repeated submission',async t=>{
  const f=nativeTeam(t,async()=>new Promise(()=>{})),controller=new AbortController(),toolController=new AbortController()
  // Native Harness tools have their own execution signal; root cancellation
  // must not depend on this separate tool signal being aborted first.
  const work=f.invoke('studio_delegate',{action:'run',role:'plan',objective:'等待指令'},{signal:toolController.signal})
  f.service.runtime.active.set('run',{controller,promise:work})
  await f.ready;f.service.runtime.cancel('A','run')
  await work
  assert.equal(toolController.signal.aborted,false)
  assert.ok(f.counts().disposals>0);assert.equal(f.service.team.list('A')[0].status,'cancelled')
  assert.equal(f.repository.getRun('run').status,'cancelled')
  const again=await f.invoke('studio_delegate',{action:'run',role:'plan',objective:'继续'})
  assert.equal(JSON.parse(again.error.message).code,'RUN_STOPPED');assert.equal(f.counts().starts,1)
})

test('interrupted creative turns surface the last actionable tool error',()=>{
  const result=nativeReply([
    {type:'user/message',data:{source:{rpcId:'request'}}},
    {type:'assistant/message',data:{turn:1,message:{content:[{type:'tool-call',id:'c',name:'studio_canvas'}]}}},
    {type:'tool/result',data:{turn:1,message:{toolCallId:'c',isError:true,content:[{type:'text',text:JSON.stringify({code:'CANVAS_UNAVAILABLE',message:'请打开本轮画布。'})}]}}},
    {type:'turn/end',data:{turn:1,reason:{kind:'aborted'}}},
  ],'request','session')
  assert.match(result.reply,/已中断.*请打开本轮画布/)
  assert.equal(result.errors.length,1)
})

test('canvas changes return a target in the original canvas and never link to deleted nodes',()=>{
  const events=value=>[
    {type:'user/message',data:{source:{rpcId:'request'}}},
    {type:'assistant/message',data:{turn:'turn',message:{content:[{type:'tool-call',id:'call',name:'studio_canvas'}]}}},
    {type:'tool/result',data:{turn:'turn',message:{toolCallId:'call',content:[{type:'text',text:JSON.stringify(value)}]}}},
    {type:'turn/end',data:{turn:'turn',reason:{kind:'completed'}}},
  ]
  const result=nativeReply(events({receipts:[{nodeIds:['deleted','kept']}],graph:{canvasId:'original',nodes:[{id:'kept'}]}}),'request','session')
  assert.equal(result.receipts[0].kind,'workspace');assert.equal(result.receipts[0].nodeId,'kept');assert.equal(result.receipts[0].canvasId,'original')
  const removed=nativeReply(events({receipts:[{nodeIds:['deleted']}],graph:{canvasId:'original',nodes:[]}}),'request','session')
  assert.ok(removed.receipts.every(row=>!row.nodeId),'a removed object has no misleading navigation action')
})

test('the project tool keeps the admitted canvas selection with the original turn',async t=>{
  const {service,agent,invoke}=fixture(t)
  service.desk={video:{}}
  const input={canvasId:'canvas',selectedNodeIds:['chosen'],canvasSelection:[{id:'chosen',type:'text',label:'用户选中的角色'}]}
  const release=bindStudioAgent(agent,{runtime:service.runtime,runId:'run',projectId:'A',requestId:'request',input})
  try {
    const result=await invoke('studio_project')
    assert.equal(result.isError,false,JSON.stringify(result.error));assert.equal(result.value.canvasId,'canvas')
    assert.deepEqual(result.value.selection,['chosen']);assert.deepEqual(result.value.selectedNodes,input.canvasSelection)
  }finally{release()}
})

test('the current turn document can be read losslessly across Harness tool pages',async t=>{
  const {agent,service,invoke}=fixture(t)
  const message=' '.repeat(5999)+'🚀'+('需求行\n'.repeat(6000))+'附录结尾\n'
  const release=bindStudioAgent(agent,{runtime:service.runtime,runId:'run',projectId:'A',requestId:'request',input:{message}})
  try {
    let offset=0, full=''
    do {
      const result=await invoke('studio_request_document',{offset})
      assert.equal(result.isError,false)
      assert.equal(result.value.offset,offset)
      assert.equal(result.value.total,message.length)
      assert.doesNotMatch(result.value.text,/[\uD800-\uDBFF]$/)
      full+=result.value.text
      offset=result.value.nextOffset
    } while(offset!==null)
    assert.equal(full,message)
  } finally {release()}
})

test('a confirmed Harness continuation retains the original canvas, selected versions and timeline',async t=>{
  const {repository,service}=fixture(t)
  const input={turnId:'parent',canvasId:'original.json',connectionId:'original-tab',selectedNodeIds:['chosen'],resourceReferences:[{resourceId:'res',versionId:'old'}],mediaSelection:{video:{model:'selected'}},timeline:{groupId:'cut',revision:3}}
  repository.createRun('A',input)
  const approval=repository.requestApproval('A',{runId:'parent',binding:{type:'harness-tool',tool:'studio_workflow',args:{workflowId:'workflow'}},reason:'确认本次工作流'})
  service.canvasFiles={migrate:async()=>{}}
  let received,status,response
  const desk={studio:service,harness:async input=>{received=input;return {reply:'accepted'}}}
  service.desk=desk;service.executeApproval=StudioService.prototype.executeApproval;service.startApprovedOperation=StudioService.prototype.startApprovedOperation
  const req=Readable.from([Buffer.from(JSON.stringify({accepted:true}))]);req.headers={}
  const res={writeHead(code){status=code},end(body){response=JSON.parse(body)}}
  const owner={get:()=>({admit:()=>({peer:{principal:{kind:'owner'}}})})}
  await routeUnifiedV2(owner,desk,req,res,new URL('http://localhost/'),'v2/projects/A/approvals/'+approval.id,'POST')
  assert.equal(status,200,JSON.stringify(response));assert.equal(received.turnId,'approval-'+approval.id)
  for(const field of ['canvasId','connectionId','selectedNodeIds','resourceReferences','mediaSelection','timeline'])assert.deepEqual(received[field],input[field])
  assert.equal(received.parentRunId,'parent');assert.equal(received.approvalId,approval.id)
})

test('the Agent can discover native canvas contracts without guessing arguments or mutating the canvas',async t=>{
  const {service,invoke}=fixture(t)
  service.desk={toonflow:{canvasTarget:async()=>({projectId:'A',canvasId:'original'}),call:async(name,args)=>{
    assert.equal(name,'studio:describe');assert.deepEqual(args.names,['getNodeTools'])
    return {details:{tools:[{name:'getNodeTools',parameters:{type:'object',required:['nodeIds']}}]}}
  }}}
  const result=await invoke('studio_canvas',{action:'describe',name:'getNodeTools'})
  assert.equal(result.isError,false,JSON.stringify(result.error))
  assert.deepEqual(result.value.tools[0].parameters.required,['nodeIds'])
})

test('real Harness pipeline pauses paid requests, preserves frozen args and executes each approval only once',async t => {
  const {repository,definitions,invoke}=fixture(t);let calls=0
  definitions.set('generate_image',defineTool({name:'generate_image',description:'fake paid tool',parameters:{},output:{schema:{type:'object',additionalProperties:true,properties:{provider:{type:'string',required:true},message:{type:'string',required:true}}},render:(_a,v)=>[{type:'text',text:v.message}]},execute:async(args,run)=>{assert(Object.isFrozen(args));assert(run.parent);calls++;run.concludeTurn();return {provider:'fake',message:'saved',receipt:'original-receipt'}}}))
  assert.equal((await invoke('generate_image',{prompt:'test'})).isError,true);assert.equal(calls,0)
  assert.equal((await invoke('studio_wait_approval')).concludesTurn,true)
  const approval=repository.approvals('A')[0];repository.decideApproval('A',approval.id,true)
  const done=await invoke('studio_execute_approved',{approvalId:approval.id})
  assert.equal(done.isError,false);assert.equal(done.value.result.receipt,'original-receipt');assert.equal(done.concludesTurn,true);assert.equal(calls,1)
  assert.equal((await invoke('studio_execute_approved',{approvalId:approval.id})).isError,true);assert.equal(calls,1)
})

test('cross-project mutation is denied before its tool body executes',async t => {
  const {definitions,invoke}=fixture(t);let calls=0
  definitions.set('workbench_materials',defineTool({name:'workbench_materials',description:'fake',parameters:{},output:{schema:{type:'object',additionalProperties:true},render:()=>[]},execute:async()=>{calls++;return {}}}))
  assert.equal((await invoke('workbench_materials',{action:'select',input:{id:'B'}})).isError,true)
  assert.equal(calls,0)
})

test('recovery restores a finished native reply into its original canvas conversation before settling it',async t => {
  const {service,repository}=fixture(t)
  repository.createRun('A',{turnId:'second',threadId:'side',message:'hello'})
  repository.updateRun('second',{status:'running',checkpoint:{resumeRequestId:'resume-second'}})
  const writes=[]
  const harness={
    readLinkedTurns:async (id,thread,requests) => {
      if (thread !== 'side') return []
      assert.equal(id,'A')
      assert.deepEqual(requests,['resume-second','second'])
      return [{turnId:'resume-second',reply:{reply:'done',sessionId:'side-session'}}]
    },
    saveAnswer:async (input,id,answer) => {
      assert.equal(repository.getRun(id).status,'running')
      writes.push([input.projectId,input.threadId,id,input.message,answer.sessionId])
    },
  }
  await service.runtime.recover(harness)
  assert.deepEqual(writes,[['A','side','second','hello','side-session']])
  assert.equal(repository.getRun('second').status,'completed')
})

test('shutdown preserves unfinished runs for recovery and rejects late paid dispatches',async t => {
  const {service,repository}=fixture(t)
  const running=service.runtime.run('A',{turnId:'shutdown',message:'创建广告'},scope => new Promise((_,reject)=>scope.signal.addEventListener('abort',()=>reject(scope.signal.reason),{once:true})))
  await new Promise(resolve=>setImmediate(resolve))
  const rejected=assert.rejects(running,/关闭/)
  await service.runtime.stop();await rejected
  assert.equal(repository.getRun('shutdown').status,'queued')
  assert(repository.recoverableRuns().some(run=>run.id === 'shutdown'))
  assert.throws(()=>service.runtime.beforePaidRequest({runId:'shutdown'}),/关闭/)
})

test('native approval binds the actual mask bytes and persists only editor preferences',async t => {
  const {workspace}=fixture(t)
  const files=new Map([['canvas.json',Buffer.from(JSON.stringify({nodes:[{id:'n',data:{prompt:'repair'}}]}))],['mask.png',Buffer.from('old')]])
  const api=new StudioCanvasApi({workspace,canvasFiles:{read:async(_id,path)=>({body:files.get(path),revision:fingerprint(files.get(path).toString('base64'))})}})
  const input={canvasPath:'canvas.json',nodeId:'n',other:{mask:{path:'mask.png'}}},before=await api.sourceSnapshot('A',input)
  files.set('mask.png',Buffer.from('changed'));assert.notEqual(await api.sourceSnapshot('A',input),before)
  api.preferences({settings:{ui:{language:'zh-CN'},customProviders:[{apiKey:'secret'}],token:'secret'},expectedRevision:0})
  const preferences=api.preferences();assert.equal(preferences.settings.ui.language,'zh-CN');assert.deepEqual(preferences.settings.customProviders,[])
  assert(!workspace.db.prepare('SELECT settings_json FROM studio_canvas_preferences').get().settings_json.includes('secret'))
  assert.throws(()=>api.preferences({settings:{},expectedRevision:0}),/已被修改/)
})

test('a newer queued message cannot replace the scope of an executing tool or revive a stopped run',async t=>{
  const {repository,definitions,invoke,agent}=fixture(t)
  definitions.set('check_original',defineTool({name:'check_original',description:'delayed read',parameters:{},output:{schema:{type:'object',additionalProperties:true},render:()=>[]},execute:async(_args,run)=>{
    agent.session.snapshotEvents=()=>[{type:'user/message',data:{source:{rpcId:'new-message'}}}]
    const release=bindStudioAgent(agent,{runId:'new-run',requestId:'new-message',projectId:'B'})
    try {assert.equal(studioExecutionContext(run).runId,'run');assert.equal(studioExecutionContext(run).projectId,'A')}
    finally{release()}
    repository.updateRun('run',{status:'cancelled'})
    throw new Error('interrupted during read')
  }}))
  assert.equal((await invoke('check_original')).isError,true)
  assert.equal(repository.getRun('run').status,'cancelled')
})

test('native generation confirmation is invalidated by upstream links and values, but not layout moves',async t=>{
  const {workspace}=fixture(t)
  const graph={nodes:[{id:'source',position:{x:0,y:0},data:{outputs:{out:{dataType:'IMAGE',value:{url:'original.png'}}}}},{id:'n',data:{prompt:'original'}}],edges:[{id:'edge',source:'source',sourceHandle:'out',target:'n',targetHandle:'in'}]}
  const api=new StudioCanvasApi({workspace,canvasFiles:{read:async()=>({body:JSON.stringify(graph)})}})
  const input={canvasPath:'canvas.json',nodeId:'n'},first=await api.sourceSnapshot('A',input)
  graph.nodes[0].position.x=500;assert.equal(await api.sourceSnapshot('A',input),first)
  graph.nodes[0].data.outputs.out.value.url='changed.png';assert.notEqual(await api.sourceSnapshot('A',input),first)
  graph.nodes[0].data.outputs.out.value.url='original.png';graph.edges=[];assert.notEqual(await api.sourceSnapshot('A',input),first)
})

for(const stopped of [false,true])test(`nested approved dispatch retains its original scope after a newer message (stopped=${stopped})`,async t=>{
  const {repository,definitions,service,invoke,agent,ctx}=fixture(t);let submissions=0
  definitions.set('generate_image',defineTool({name:'generate_image',description:'fake',parameters:{},output:{schema:{type:'object',additionalProperties:true},render:()=>[]},execute:async(_args,run)=>{
    const scope=studioExecutionContext(run);assert.equal(scope.runId,'run');service.runtime.beforePaidRequest(scope,run.callId);submissions++;return {saved:true}
  }}))
  await invoke('generate_image',{prompt:'one'})
  const approval=repository.approvals('A')[0];repository.decideApproval('A',approval.id,true)
  const original=ctx.tools.resolve
  ctx.tools.resolve=async()=>{
    agent.session.snapshotEvents=()=>[{type:'user/message',data:{source:{rpcId:'newer-message'}}}]
    if(stopped)service.runtime.cancel('A','run')
    return original()
  }
  const result=await invoke('studio_execute_approved',{approvalId:approval.id})
  assert.equal(result.isError,stopped);assert.equal(submissions,stopped?0:1)
  assert.notEqual(repository.approval('A',approval.id).status,'approved')
})

test('a queued message between prepare and dispatch cannot bypass the project approval gate',async t=>{
  const {repository,definitions,invoke,agent}=fixture(t);let submissions=0
  definitions.set('generate_image',defineTool({name:'generate_image',description:'fake',parameters:{},output:{schema:{type:'object',additionalProperties:true},render:()=>[]},execute:async()=>{submissions++;return {}}}))
  agent.session.snapshotEvents=()=>[{type:'user/message',data:{source:{rpcId:'newer-message'}}}]
  assert.equal((await invoke('generate_image',{prompt:'one'})).isError,true)
  assert.equal(repository.approvals('A').length,1);assert.equal(submissions,0)
})

test('creative Harness turns exclude publishing tools and unsolicited host skill instructions', async t => {
  const {agent, hooks} = fixture(t)
  const other = {id:'ordinary', session:{snapshotEvents:()=>[]}}
  const execute = hooks.get('tools/execute')
  for (const [name, args] of [
    ['skill',{name:'deepoperation-xiaohongshu'}], ['read_publishing_skill',{skill:'douyin'}],
    ['publish_xiaohongshu_draft',{}], ['publish_douyin_draft',{}], ['read_workbench_skill',{skill:'management'}],
  ]) {
    const denied = await execute({agent, name, arguments:args}, () => assert.fail('Publishing reached dispatch'))
    assert.match(JSON.stringify(denied), /CREATIVE_SKILL_REQUIRED/)
    assert.equal(await execute({agent:other, name, arguments:args}, () => 'ordinary'), 'ordinary')
  }
  const creative = {source:{kind:'skill-invocation', name:'deepoperation-director-varg-cinematic'}}
  const messages = [{source:{kind:'user'}}, creative, {source:{kind:'skill-invocation',name:'deepoperation-xiaohongshu'}}, {source:{kind:'skill-catalog'}}, {source:{kind:'skill-invocation',name:'deepoperation-create-poster'}}]
  const preStep = hooks.get('agent/pre-step')
  assert.deepEqual((await preStep({agent}, () => ({messages}))).messages, messages.slice(0,2))
  assert.equal((await preStep({agent:other}, () => ({messages}))).messages, messages)
})

test('canvas Harness exposes local reference import and validates the requested range before downloading',async t=>{
  const {invoke,definitions}=fixture(t)
  assert.ok(definitions.has('studio_reference_video'))
  const result=await invoke('studio_reference_video',{url:'https://b23.tv/Abc123',startSeconds:101,endSeconds:89})
  assert.equal(result.isError,true)
  assert.match(result.error.message,/结束秒数/)
})
