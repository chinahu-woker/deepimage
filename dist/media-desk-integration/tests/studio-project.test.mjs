import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { WorkspaceStore } from '../media-desk/src/db/workspace-store.js'
import { CanvasEngine } from '../media-desk/src/engine/canvas-engine.js'
import { StudioRepository,fingerprint } from '../media-desk/src/studio/repository.js'
import { StudioService } from '../media-desk/src/studio/service.js'
import { StudioStateStorage } from '../media-desk/src/studio/state-storage.js'
import { createStudioDocument,elementBounds,repairDocumentLayout } from '../media-desk/src/studio/documents.js'
import { inspectStudioTimeline } from '../media-desk/src/studio/diagnostics.js'
import { StudioCanvasFiles } from '../media-desk/src/studio/canvas-files.js'
import { createHash } from 'node:crypto'
import { exportStudioDocument } from '../media-desk/src/studio/exports.js'
import { isStudioPaidTool } from '../media-desk/src/studio/agent-runtime.js'
import { revertChange } from '../media-desk/src/store.js'

async function fixture(t) {
  const root=await mkdtemp(join(tmpdir(),'studio-project-'))
  const workspace=new WorkspaceStore(root)
  const repository=new StudioRepository(workspace)
  workspace.createProject({id:'project',title:'产品发布'})
  const engine=new CanvasEngine(workspace)
  t.after(async () => {workspace.close();await rm(root,{recursive:true,force:true})})
  return {root,workspace,repository,engine}
}

test('generation progress uses the terminal event time after recovery updates the job',async t=>{
  const {workspace,root,engine}=await fixture(t)
  const service=new StudioService({}, {root,read:async()=>({items:[{id:'project'}]})},{workspaceStore:workspace,canvasEngine:engine})
  workspace.createJob('project',{id:'keyframe',nodeId:'shot',kind:'image',status:'unknown'})
  service.repository.event('project','generation.failed',{jobId:'keyframe',status:'unknown'})
  const endedAt='2026-01-01T00:01:00.000Z'
  workspace.db.prepare("UPDATE studio_events SET created_at=? WHERE type='generation.failed'").run(endedAt)
  workspace.updateJob('keyframe',{error:'恢复后补齐供应商错误详情'})
  const {jobs:[job]}=await service.project('project')
  assert.equal(job.endedAt,endedAt)
  assert.notEqual(job.endedAt,job.updatedAt)
})

test('layout repair follows actual document changes rather than a fixed pass count',async t=>{
  for(const cycle of [false,true]) {
    const {workspace,root,engine}=await fixture(t)
    const service=new StudioService({}, {root,read:async()=>({items:[{id:'project'}]})},{workspaceStore:workspace,canvasEngine:engine})
    service.project=async()=>({item:{}})
    const doc=service.repository.saveDocument('project',{kind:'poster',title:'海报',content:{pages:[{id:'page',width:100,height:100,elements:[{id:'title',type:'text',text:'标题',fontSize:10}]}]}})
    let repairs=0
    service.inspect=async()=>({ok:!cycle && repairs>=6,issues:!cycle && repairs>=6 ? [] : [{code:'TEXT_OVERFLOW',documentId:doc.id,recoverable:true,message:'标题溢出'}]})
    service.repair=async()=>{
      const current=service.repository.document('project',doc.id),content=structuredClone(current.content)
      repairs++
      content.pages[0].elements[0].fontSize=cycle ? (repairs%2 ? 11 : 10) : 10+repairs
      service.repository.saveDocument('project',{id:doc.id,content,baseRevision:current.revision})
    }
    const result=await service.runtime.run('project',{turnId:'layout',message:'修改标题'},async()=>{
      service.repository.step('layout','studio_document',{action:'update'},'edit')
      service.repository.finishStep('edit',{value:{document:{id:doc.id}}})
      return {reply:'已修改',targets:[{documentId:doc.id}]}
    })
    assert.equal(repairs,cycle ? 2 : 6)
    assert.equal(result.status,cycle ? 'needs_attention' : 'completed')
  }
})

test('project commands are idempotent, detect manual changes and roll back batched writes without leaking events',async t => {
  const {workspace,repository,engine}=await fixture(t)
  const events=[];workspace.subscribeProject('project',event => events.push(event))
  const initial=repository.revision('project','graph')
  workspace.upsertNodes('project',[{id:'one',type:'text',data:{text:'用户手改'}}])
  assert.throws(() => repository.command('project',{target:'graph',baseRevision:initial,input:[]},() => null),/已被修改/)
  const revision=repository.revision('project','graph')
  const command={requestId:'command-1',target:'graph',baseRevision:revision,input:[{op:'update_node',nodeId:'one',data:{text:'已确认修改'}}]}
  const first=repository.command('project',command,() => engine.applyOps('project',command.input))
  const replay=repository.command('project',command,() => assert.fail('must not execute twice'))
  assert.equal(replay.replayed,true)
  assert.equal(replay.revision,first.revision)
  const beforeEvents=events.length
  assert.throws(() => workspace.transaction(() => {workspace.upsertNodes('project',[{id:'bad',type:'text'}]);throw new Error('rollback')}),/rollback/)
  assert.equal(workspace.getNode('bad'),null)
  assert.equal(events.length,beforeEvents)
})

test('paid approvals bind all source inputs, are single-use and survive opening another repository',async t => {
  const {workspace,repository}=await fixture(t)
  const binding={accountId:'1',modelId:'image-pro',inputRevision:'original',params:{prompt:'产品图'}}
  const approval=repository.requestApproval('project',{binding,reason:'重做第一张图',quote:{credits:10}})
  assert.throws(() => repository.claimApproval('project',approval.id,binding),/先确认/)
  repository.decideApproval('project',approval.id,true)
  const resumed=new StudioRepository(workspace)
  assert.throws(() => resumed.claimApproval('project',approval.id,{...binding,accountId:'2'}),/已变化/)
  resumed.claimApproval('project',approval.id,binding)
  assert.throws(() => resumed.claimApproval('project',approval.id,binding),/先确认/)
  assert.equal(resumed.approval('project',approval.id).status,'submitting')
  assert.equal(isStudioPaidTool('studio_canvas',{action:'native',name:'nodeTools',args:{name:'node:runWorkflow'}}),true)
})

test('SQLite compatibility projection preserves concurrent messages and updates',async t => {
  const {workspace,root}=await fixture(t)
  const storage=new StudioStateStorage(workspace,(before,desired,current) => revertChange(desired,before,current))
  const initial={items:[{id:'project',title:'产品发布',body:''}],chat:[{id:'old',itemId:'project',role:'assistant',text:'处理中',status:'running',at:'2026-01-01T00:00:00.000Z'}]}
  storage.save(initial)
  const snapshot=await storage.load(join(root,'unused.json'),() => initial,value => value)
  workspace.updateMessageMeta('old',{status:'completed',assetId:'new-asset'})
  workspace.appendMessage('project',{id:'new',role:'assistant',text:'生成完成'})
  storage.save(snapshot)
  const messages=workspace.listMessages('project')
  assert.equal(messages.find(row => row.id === 'old').meta.status,'completed')
  assert.equal(messages.find(row => row.id === 'old').meta.assetId,'new-asset')
  assert.ok(messages.some(row => row.id === 'new'))
})

test('document rename preserves manual elements and export embeds local artwork',async t => {
  const {workspace,root,engine}=await fixture(t)
  const desk={workspaceStore:workspace,canvasEngine:engine}
  const service=new StudioService({}, {root,read:async () => ({items:[{id:'project',title:'产品发布'}]})},desk)
  const content=createStudioDocument('presentation','原稿')
  content.pages[0].elements[0].text='人工修改内容'
  const created=await service.saveDocument('project',{kind:'presentation',title:'原稿',content})
  const renamed=await service.saveDocument('project',{id:created.id,title:'新标题',baseRevision:created.revision})
  assert.equal(renamed.content.pages[0].elements[0].text,'人工修改内容')
  const image='media-desk/files/local.svg'
  await writeFile(join(workspace.filesDir,'local.svg'),'<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><rect width="160" height="160" fill="red"/></svg>')
  renamed.content.pages[0].elements.push({id:'image',type:'image',x:20,y:300,width:160,height:160,src:image})
  const exported=await exportStudioDocument(workspace,renamed,'svg')
  assert.match(await readFile(workspace.localFilePath(exported.filePath),'utf8'),/href="data:image\/svg\+xml;base64,/)
  const pptx=await exportStudioDocument(workspace,renamed,'pptx')
  const bytes=await readFile(workspace.localFilePath(pptx.filePath))
  assert.equal(bytes.readUInt16LE(0),0x4b50)
  assert.throws(()=>service.repository.undoDocument('project',created.id,false,created.revision),/已被其他操作修改/)
  const undone=service.repository.undoDocument('project',created.id,false,renamed.revision)
  assert.equal(undone.title,'新标题')
  assert.equal(undone.content.pages[0].elements[0].text,'人工修改内容')
})

test('layout repair fits rotated elements without deleting editable content',()=>{
  const document={content:{pages:[{width:640,height:360,elements:[{id:'text',type:'text',x:500,y:-20,width:300,height:100,rotation:45,text:'人工编辑'}]}]}}
  const result=repairDocumentLayout(document),bounds=elementBounds(result.content.pages[0].elements[0])
  assert(bounds.x>=-.001 && bounds.y>=-.001 && bounds.x+bounds.width<=640.001 && bounds.y+bounds.height<=360.001)
  assert.equal(result.content.pages[0].elements[0].text,'人工编辑')
  assert.equal(document.content.pages[0].elements[0].x,500)
})

test('actual FreeCut validation detects overrun source trims and linked caption ranges',()=>{
  const document={metadata:{fps:30},timeline:{tracks:[{id:'video'},{id:'captions'}],items:[
    {id:'clip',trackId:'video',type:'video',from:0,durationInFrames:90,sourceStart:30,sourceDuration:100,sourceFps:30,speed:1,linkedGroupId:'group'},
    {id:'caption',trackId:'captions',type:'text',textRole:'caption',from:80,durationInFrames:30,linkedGroupId:'group'},
  ]}}
  assert.deepEqual(inspectStudioTimeline({id:'cut',document}).map(issue=>issue.code),['SOURCE_RANGE_OVERFLOW','SUBTITLE_RANGE'])
  document.timeline.items[0].sourceDuration=180;document.timeline.items[1].durationInFrames=10
  assert.deepEqual(inspectStudioTimeline({id:'cut',document}),[])
})

test('new FreeCut drafts accept the editor raw-byte revision and preserve concurrent-save checks',async t=>{
  const {workspace,root}=await fixture(t)
  const files=new StudioCanvasFiles(workspace,{root,read:async()=>({items:[]})})
  const path='assets/freecut/test/projects/cut/project.json',body=JSON.stringify({name:'新工程'})
  await files.write('project',path,body,{exclusive:true})
  const editorRevision=createHash('sha256').update(body).digest('hex')
  assert.equal((await files.read('project',path)).revision,editorRevision)
  await files.write('project',path,JSON.stringify({name:'人工保存'}),{expectedRevision:editorRevision})
  await assert.rejects(files.write('project',path,'{}',{expectedRevision:editorRevision}),{code:'REVISION_CONFLICT'})
  assert.equal(JSON.parse((await files.read('project',path)).body).name,'人工保存')
})

test('rejecting a generation confirmation settles its pending job while preserving source nodes',async t=>{
  const {workspace,root,engine}=await fixture(t)
  const service=new StudioService({}, {root,read:async()=>({items:[{id:'project',title:'原项目'}]})},{workspaceStore:workspace,canvasEngine:engine})
  workspace.upsertNodes('project',[{id:'original',type:'imageGen',data:{prompt:'原输入'}}])
  const approval=service.repository.requestApproval('project',{binding:{type:'node-generation',nodeId:'original'},reason:'验证拒绝新生成'})
  const job=workspace.createJob('project',{nodeId:'original',kind:'image',status:'awaiting_approval',request:{approvalId:approval.id}})
  service.repository.decideApproval('project',approval.id,false)
  await service.project('project')
  assert.equal(workspace.getJob(job.id).status,'cancelled')
  assert.equal(workspace.getNode('original').data.prompt,'原输入')
})

test('native failure states keep their canvas destination and explicit build rejection never resumes submission',async t=>{
  const {workspace,root,engine}=await fixture(t)
  const service=new StudioService({}, {root,read:async()=>({items:[{id:'project'}]})},{workspaceStore:workspace,canvasEngine:engine})
  workspace.upsertNodes('project',[{id:'video',type:'videoGen',data:{prompt:'原输入'}}])
  const make=(taskId,error)=>{
    const binding={type:'native-generation',nativeInput:{taskId,nodeId:'video',canvasPath:'film.json'}}
    const approval=service.repository.requestApproval('project',{binding,reason:'测试'})
    const job=workspace.createJob('project',{id:`native-${fingerprint(['project',taskId]).slice(0,32)}`,nodeId:'video',kind:'video',status:'unknown',request:{...binding,nativeTaskId:taskId,approvalId:approval.id,dispatchStarted:true}})
    workspace.updateJob(job.id,{error})
    return job
  }
  const rejected=make('explicit','Provider returned HTTP 400. hook buildSubmitRequest failed: invalid ratio')
  const uncertain=make('uncertain','Request timed out')
  service.performGeneration=()=>assert.fail('no accepted provider task may be submitted again')
  await service.recoverGenerations('project')
  assert.equal(workspace.getJob(rejected.id).status,'failed')
  assert.equal(workspace.getJob(uncertain.id).status,'unknown')
  for(const status of ['failed','cancelled','unknown','awaiting_approval']){
    workspace.updateJob(rejected.id,{status})
    const [task]=await service.canvasApi.status('project',['explicit'])
    assert.equal(task.nodeId,'video')
    assert.equal(task.canvasPath,'film.json')
  }
})

test('migrated binary originals remain restorable after replacement and deletion',async t=>{
  const {workspace,root}=await fixture(t),files=new StudioCanvasFiles(workspace,{root})
  const path='assets/original.mp4'
  await files.write('project',path,Buffer.from('original bytes'))
  workspace.db.prepare('UPDATE studio_canvas_files SET body=NULL WHERE project_id=? AND path=?').run('project',path)
  const revision=(await files.read('project',path)).revision
  await files.write('project',path,Buffer.from('new bytes'),{expectedRevision:revision})
  const version=workspace.db.prepare('SELECT id,body FROM studio_canvas_file_history WHERE project_id=? AND path=?').get('project',path)
  assert.equal(Buffer.from(version.body).toString(),'original bytes')
  await files.remove('project',path)
  assert.equal(Buffer.from(workspace.db.prepare('SELECT body FROM studio_canvas_file_history WHERE id=?').get(version.id).body).toString(),'original bytes')
})

test('workflow final dispatch validates the approved specification and consumes one dispatch',async t=>{
  const {workspace,root,engine}=await fixture(t)
  let spec={id:'workflow',name:'原工作流',fields:{}}
  const desk={workspaceStore:workspace,canvasEngine:engine,settings:{readRaw:async()=>({})},activeCatalog:()=>({id:'account'}),workflows:{describe:async()=>spec}}
  const service=new StudioService({}, {root,read:async()=>({items:[{id:'project',title:'原项目'}]})},desk)
  const args={action:'start',workflowId:'workflow',inputs:{}},binding=await service.toolBinding('project','studio_workflow',args)
  const prepare=()=>{const approval=service.repository.requestApproval('project',{binding,reason:'运行一次工作流'});service.repository.decideApproval('project',approval.id,true);service.repository.claimApproval('project',approval.id,binding);return service.workflowGuard('project',approval.id)}
  const guard=prepare();guard.validateSpec(spec);await guard.beforeDispatch();await assert.rejects(guard.beforeDispatch(),{code:'APPROVAL_REQUIRED'})
  const stale=prepare();spec={...spec,name:'更新工作流'}
  assert.throws(()=>stale.validateSpec(spec),{code:'APPROVAL_STALE'})
  await assert.rejects(stale.beforeDispatch(),{code:'APPROVAL_STALE'})
})

test('a later successful workflow cannot hide an earlier failure from the same creative run',async t=>{
  const {workspace,root,engine}=await fixture(t)
  const state={items:[{id:'project',workflowRuns:[{requestId:'first',studioRunId:'run',status:'failed',error:'第一镜失败'},{requestId:'second',studioRunId:'run',status:'completed'}]}]}
  const service=new StudioService({}, {root,read:async()=>state},{workspaceStore:workspace,canvasEngine:engine})
  service.repository.createRun('project',{turnId:'run'});service.repository.updateRun('run',{status:'awaiting_generation'})
  service.inspect=async()=>({ok:true,issues:[]})
  await service.settleRun('project','run')
  await service.settleRun('project','run')
  assert.equal(service.repository.getRun('run').status,'needs_attention')
  assert.match(service.repository.getRun('run').error.message,/第一镜失败/)
})

test('shutdown drains accepted file projections and rejects new saves before SQLite closes',async t=>{
  const {workspace,root}=await fixture(t),files=new StudioCanvasFiles(workspace,{root})
  const save=files.write('project','assets/last-save.bin',Buffer.alloc(1024*1024,7))
  await files.stop();await save
  assert.equal(files.pending.size,0)
  assert.equal((await readFile(join(files.directory('project'),'assets/last-save.bin'))).length,1024*1024)
  await assert.rejects(files.write('project','assets/late.bin','no'),{code:'RUNTIME_CLOSING'})
})

test('a canvas file whose database write committed before the disk write is repaired from the database',async t=>{
  const {workspace,root}=await fixture(t),files=new StudioCanvasFiles(workspace,{root})
  await files.write('project','doc.json',Buffer.from('{"v":1}'))
  const physical=join(files.directory('project'),'doc.json')
  await files.write('project','doc.json',Buffer.from('{"version":2}'))
  await writeFile(physical,'{"v":1}')
  const past=new Date(Date.now()-60_000)
  await (await import('node:fs/promises')).utimes(physical,past,past)
  assert.equal((await files.read('project','doc.json')).body.toString(),'{"version":2}')
  assert.equal(await readFile(physical,'utf8'),'{"version":2}')
})
