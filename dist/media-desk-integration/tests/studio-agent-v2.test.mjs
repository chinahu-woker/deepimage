import {locateWebSelection} from '../media-desk/src/studio/web-selection.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {StudioRepository} from '../media-desk/src/studio/repository.js'
import {StudioService} from '../media-desk/src/studio/service.js'
import {decideApprovalBatch} from '../media-desk/src/studio/batch-approvals.js'
import {continueAfterGeneration,continuationAllowed} from '../media-desk/src/studio/auto-continuation.js'
import {canvasRevision,canvasRevisionMatches,restoreNodeData} from '../media-desk/src/studio/canvas-revision.js'
import {toolContext} from '../media-desk/src/studio/tool-context.js'
import {localOutputIntent} from '../media-desk/src/studio/output-intent.js'
import {registerStudioTools} from '../media-desk/src/studio/tools.js'
import {StudioAgentRuntime} from '../media-desk/src/studio/agent-runtime.js'
import {createStudioAgent} from '../media-desk/src/studio/creative-agent.js'
import {ProjectTurnQueue} from '../media-desk/src/project-turn-queue.js'
import {readFile} from 'node:fs/promises'
function fixture(t){
  const db=new DatabaseSync(':memory:');db.exec("CREATE TABLE projects(id TEXT PRIMARY KEY);INSERT INTO projects VALUES('P'),('Q')")
  const workspace={db,emitProjectEvent(){},listJobs:()=>[],transaction(fn){db.exec('BEGIN IMMEDIATE');try{const value=fn();db.exec('COMMIT');return value}catch(error){db.exec('ROLLBACK');throw error}}}
  const repository=new StudioRepository(workspace),executed=[]
  const service={workspace,repository,runtime:{closed:false,cancelledAncestor:()=>false},checkConfiguration:async()=>{},
    async executeApproval(projectId,id){const row=repository.approval(projectId,id);if(row.status==='approved'){repository.claimApproval(projectId,id,row.binding);executed.push(id);repository.settleApproval(projectId,id,{ok:true})}return {approval:repository.approval(projectId,id)}},
    settleRun:async()=>{}}
  t.after(()=>db.close())
  return {db,workspace,repository,service,executed}
}
test('batch accepts only the exact displayed same-turn fees, survives concurrent replay and never double-dispatches',async t=>{
  const f=fixture(t);f.repository.createRun('P',{turnId:'root',message:'三镜头视频'})
  const rows=Array.from({length:3},(_,i)=>f.repository.requestApproval('P',{runId:'root',binding:{type:'node-generation',modelId:'m',nodeId:String(i)},quote:{price:1,currency:'CNY'},reason:'test'}))
  const input={requestId:'batch',items:rows.map(({id,bindingHash})=>({id,bindingHash}))}
  await Promise.all([decideApprovalBatch(f.service,'P',input),decideApprovalBatch(f.service,'P',input)])
  assert.equal(f.executed.length,3);assert.equal(new Set(f.executed).size,3)
  await decideApprovalBatch(f.service,'P',input);assert.equal(f.executed.length,3)
  await assert.rejects(decideApprovalBatch(f.service,'Q',input),{code:'REQUEST_CONFLICT'})
})
test('a stale or stopped batch accepts nothing; a rejected batch keeps existing outputs',async t=>{
  const f=fixture(t);f.repository.createRun('P',{turnId:'root',message:'视频'})
  const a=f.repository.requestApproval('P',{runId:'root',binding:{modelId:'m'},reason:'a'})
  await assert.rejects(decideApprovalBatch(f.service,'P',{requestId:'bad',items:[{id:a.id,bindingHash:'different'}]}),{code:'APPROVAL_STALE'})
  assert.equal(f.repository.approval('P',a.id).status,'pending')
  f.repository.updateRun('root',{status:'cancelled'})
  await assert.rejects(decideApprovalBatch(f.service,'P',{requestId:'stop',items:[{id:a.id,bindingHash:a.bindingHash}]}),{code:'RUN_STOPPED'})
  assert.equal(f.executed.length,0)
})
test('generation completion reserves one durable followup per parent, at most three, and new messages or stop block it',t=>{
  const f=fixture(t),calls=[]
  f.db.exec('CREATE TABLE studio_agent_loops(run_id TEXT,lane TEXT,state_json TEXT)')
  f.repository.createRun('P',{turnId:'root',message:'生成视频'});f.repository.updateRun('root',{status:'completed'})
  f.db.prepare('INSERT INTO studio_agent_loops VALUES(?,?,?)').run('root','main',JSON.stringify({output:'video'}))
  f.service.desk={harness:async body=>{calls.push(body)}}
  let parent=f.repository.getRun('root')
  for(let i=0;i<4;i++){
    const approval=f.repository.requestApproval('P',{runId:parent.id,binding:{id:i},reason:'test'});f.repository.settleApproval('P',approval.id,{})
    const id=continueAfterGeneration(f.service,'P',parent)
    if(i===3){assert.equal(id,undefined);break}
    assert.ok(id);assert.equal(continueAfterGeneration(f.service,'P',parent),undefined)
    assert.equal(f.repository.turnBody('P',id).generationContinuation,true)
    parent=f.repository.createRun('P',calls.at(-1));f.repository.updateRun(id,{status:'completed'})
  }
  assert.equal(calls.length,3)
  f.repository.createRun('P',{turnId:'new-user',message:'换个方案'})
  assert.equal(continuationAllowed(f.service,{projectId:'P',continuationRootId:'root'}),false)
  f.repository.updateRun('root',{status:'cancelled'})
  assert.equal(continuationAllowed(f.service,{projectId:'P',continuationRootId:'root'}),false)
})
test('persisted revisions ignore mount, viewport and progress but detect actual content; numeric ledger survives remount and undo',t=>{
  const f=fixture(t),graph={canvasId:'main',nodes:[{id:'a',type:'text',position:{x:0,y:0},data:{text:'original',loading:false}}],edges:[]}
  const first=canvasRevision(graph);graph.nodes[0].data.loading=true;graph.nodes[0].data.progress=.8;graph.viewport={x:30,y:40,zoom:2}
  assert.equal(canvasRevision(graph),first)
  const service={workspace:f.workspace,persistCanvasRevision:StudioService.prototype.persistCanvasRevision}
  const original=service.persistCanvasRevision('P',{...graph,revision:first}).revision
  assert.equal(service.persistCanvasRevision('P',{...graph,revision:canvasRevision(structuredClone(graph))}).revision,original)
  graph.nodes[0].data.text='changed';const next=service.persistCanvasRevision('P',{...graph,revision:canvasRevision(graph)}).revision
  assert.notEqual(next,original);assert.equal(next.split(':')[1],'2');assert.equal(canvasRevisionMatches(next,canvasRevision(graph)),true)
  const data={text:'changed',progress:.9};restoreNodeData(data,{text:'original'});assert.deepEqual(data,{text:'original',progress:.9})
})
test('100-node results remain legal JSON with every created ID and revision intact',()=>{
  const ids=Array.from({length:100},(_,i)=>'node-'+i)
  const value=JSON.parse(toolContext({revision:'v1',createdNodeIds:ids,receipts:ids.map(nodeId=>({nodeId})),html:'x'.repeat(500000),nodes:ids.map(id=>({id,text:'x'.repeat(9000)}))}))
  assert.deepEqual(value.createdNodeIds,ids);assert.equal(value.receipts.length,100);assert.equal(value.html.truncated,true);assert.equal(value.revision,'v1');assert.deepEqual(value.nodes.map(row=>row.id),ids)
})
test('all thirty formal and colloquial evaluation requests have structured intent',async()=>{
  const {cases}=JSON.parse(await readFile(new URL('../../../tests/agent-eval/cases.json',import.meta.url)))
  for(const entry of cases)assert.equal(localOutputIntent(entry.prompt)?.deliverable,entry.category,entry.id)
})
test('web intent preloads editing, follows selected output budget and preserves each streamed round through a truncated attempt',async t=>{
  const f=fixture(t),queue=new ProjectTurnQueue(),state={items:[{id:'P',title:'test'}],chat:[]},calls=[]
  const ctx={get(name){
    if(name==='agentDefaultModel')return {currentSelection:()=>({provider:'selected',model:'large'})}
    if(name==='llm')return {resolveModelInfo:async()=>({defaultMaxTokens:64000}),prepareCall:async config=>({config,stream:async function*(request){
      calls.push(request);assert.equal(request.maxTokens,32768);assert.ok(request.tools.some(t=>t.name==='studio_web'))
      if(calls.length===1){yield {type:'text-delta',index:0,text:'先创建布局。'};yield {type:'finish',reason:{kind:'max-tokens'}};return}
      if(calls.length===3){yield {type:'text-delta',index:0,text:'继续补充下半页。'};yield {type:'finish',reason:{kind:'max-tokens'}};return}
      if(calls.length===2){yield {type:'block-end',index:0,block:{type:'tool-call',id:'save',name:'studio_web',arguments:JSON.stringify({action:'create',title:'test',html:'<main>ready</main>'})}};yield {type:'finish',reason:{kind:'tool-calls'}};return}
      yield {type:'text-delta',index:0,text:'网页已保存。'};yield {type:'finish',reason:{kind:'stop'}}
    }})}
  }}
  const studio={...f.service,ctx,desk:{},project:async()=>({}),inspect:async()=>({ok:true,issues:[]}),web:{save:()=>({id:'doc',html:'<main>ready</main>'}),capture:()=>({resourceId:'res',versionId:'v1'})}}
  studio.runtime=new StudioAgentRuntime(ctx,f.repository,studio);registerStudioTools(ctx,studio,{publish:false})
  const store={read:async()=>state,mutate:async(_,fn)=>fn(state)}
  t.after(async()=>{await queue.stop();await studio.runtime.stop()})
  const result=await createStudioAgent(ctx,store,studio,queue)({projectId:'P',turnId:'long',message:'来个完整落地页'})
  assert.equal(result.status,'completed');assert.match(result.reply,/先创建布局/);assert.match(result.reply,/网页已保存/);assert.equal(calls.length,4)
})

test('a queued main-thread message without explicit threadId supersedes generation continuation',t=>{
  const f=fixture(t);f.repository.createRun('P',{turnId:'root',message:'video'});f.repository.updateRun('root',{status:'completed'})
  f.repository.enqueueOpening('P',{turnId:'new-message',message:'换一个方向'})
  assert.equal(continuationAllowed(f.service,{projectId:'P',continuationRootId:'root'}),false)
})
test('ordinary generation quotes bind real configuration and batch confirmation accepts the unchanged route',async t=>{
  const f=fixture(t)
  Object.assign(f.service,{project:async()=>({}),configuration:async()=> 'configuration',generate:StudioService.prototype.generate,checkConfiguration:StudioService.prototype.checkConfiguration,
    desk:{activeCatalog:()=>({id:'account'}),video:{adapter:{list:async()=>[{id:'model'}]}},canvasEngine:{resolveNodeInputs:()=>({})}}})
  f.workspace.getNode=id=>({id,projectId:'P',type:'videoGen',data:{prompt:'shot'},label:'镜头'})
  f.repository.createRun('P',{turnId:'parent',message:'two shots'})
  const quotes=await Promise.all(['a','b'].map(nodeId=>f.service.generate('P',{nodeId,modelId:'model',runId:'parent'})))
  assert.ok(quotes.every(row=>row.binding.configuration==='configuration'))
  await decideApprovalBatch(f.service,'P',{requestId:'ordinary',items:quotes.map(({id,bindingHash})=>({id,bindingHash}))})
  assert.equal(f.executed.length,2)
})
test('native generation followup retains real canvas IDs and fixed generated assets',t=>{
  const f=fixture(t),calls=[]
  f.db.exec('CREATE TABLE studio_agent_loops(run_id TEXT,lane TEXT,state_json TEXT)')
  f.repository.createRun('P',{turnId:'root',message:'video'});f.repository.updateRun('root',{status:'completed'})
  f.db.prepare('INSERT INTO studio_agent_loops VALUES(?,?,?)').run('root','main',JSON.stringify({output:'video'}))
  const fee=f.repository.requestApproval('P',{runId:'root',binding:{},reason:'test'});f.repository.settleApproval('P',fee.id,{})
  f.workspace.listJobs=()=>[{id:'job',nodeId:'task-node-internal',status:'completed',outputAssetId:'fresh',request:{runId:'root',nativeInput:{nodeId:'real-canvas-shot'}}}]
  f.service.desk={harness:async value=>calls.push(value)}
  continueAfterGeneration(f.service,'P',f.repository.getRun('root'))
  assert.deepEqual(calls[0].completedGenerations,[{jobId:'job',nodeId:'real-canvas-shot',assetId:'fresh'}])
})
test('node style sizes are durable changes while measured dimensions are transient',()=>{
  const graph={nodes:[{id:'n',position:{x:0,y:0},style:{width:'300px',height:'300px'},data:{}}],edges:[]},before=canvasRevision(graph)
  graph.nodes[0].dimensions={width:300,height:300};assert.equal(canvasRevision(graph),before)
  graph.nodes[0].style.width='700px';assert.notEqual(canvasRevision(graph),before)
})

test('web element paths verify actual nodes and signatures distinguish shifted siblings',()=>{
  const path='body > main:nth-of-type(1) > button:nth-of-type(1)'
  assert.equal(locateWebSelection('<main><p>remaining</p></main>',path),null)
  const one=locateWebSelection('<main><button id="a">first</button><button id="b">second</button></main>',path)
  const shifted=locateWebSelection('<main><button id="b">second</button></main>',path)
  assert.notEqual(one.signature,shifted.signature)
})
