import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import test from 'node:test'
import MediaDesk from '../media-desk/src/host.js'
import { ProjectTurnQueue } from '../media-desk/src/project-turn-queue.js'
import { Store } from '../media-desk/src/store.js'
import { itemMaterials } from '../media-desk/src/creative-materials.js'
import { WorkspaceStore } from '../media-desk/src/db/workspace-store.js'
import { StudioRepository } from '../media-desk/src/studio/repository.js'
import { createChatTurnRouter } from '../media-desk/src/creative-router.js'

test('shutdown drains active callbacks and preserves waiting instructions without starting them',async()=>{
  let snapshot,cleaned=false,startedWaiting=false
  const queue=new ProjectTurnQueue({save(_project,value){snapshot=structuredClone(value)}})
  const active=queue.submit('p',{turnId:'active',message:'当前指令'},signal=>new Promise(resolve=>{
    signal.addEventListener('abort',()=>setImmediate(()=>{cleaned=true;resolve({})}),{once:true})
  }))
  const waiting=queue.submit('p',{turnId:'waiting',message:'尚未执行'},async()=>{startedWaiting=true})
  const settled=Promise.allSettled([active,waiting])
  await queue.stop()
  assert.equal(cleaned,true);assert.equal(startedWaiting,false)
  assert.equal(snapshot.active.turnId,'active');assert.equal(snapshot.waiting[0].turnId,'waiting')
  assert.equal((await settled)[1].reason.code,'RUNTIME_CLOSING')
  assert.throws(()=>queue.submit('p',{turnId:'late'},async()=>{}),{code:'RUNTIME_CLOSING'})
})

test('the unified canvas agent receives the selected objects and the media models chosen for this message',async()=>{
  const state={items:[{id:'project',title:'角色设计'}],chat:[]}
  const store={read:async()=>state,mutate:async(_label,edit)=>{edit(state);return state}}
  const models={text:{provider:'fake',model:'fake'},image:'selected-image',video:'selected-video',audio:'selected-audio'}
  const {performChatTurn}=createChatTurnRouter({resolveTurn:async()=>({models})})
  const body={creative:true,focusId:'project',threadId:'main',turnId:randomUUID(),message:'重新生成这个角色图',canvasId:'canvas',connectionId:'connection',selectedNodeIds:['character']}
  const selection={canvasId:'canvas',nodes:[{id:'character',type:'image',label:'原角色',data:{prompt:'原始角色设定'}}]}
  let admitted
  const harness=async input=>{admitted=input;return {reply:'已读取选区',receipts:[]}}
  await performChatTurn({},store,{studio:{}},body,undefined,true,harness,undefined,new AbortController().signal,selection)
  assert.deepEqual(admitted.selectedNodeIds,['character']);assert.deepEqual(admitted.canvasSelection,[{id:'character',type:'image',label:'原角色'}])
  assert.deepEqual(admitted.mediaSelection,{image:'selected-image',video:'selected-video',audio:'selected-audio'})
  assert.equal(admitted.connectionId,'connection');assert.equal(admitted.canvasId,'canvas')
  await assert.rejects(performChatTurn({},store,{studio:{}},{...body,turnId:randomUUID()},undefined,true,harness,undefined,new AbortController().signal,{error:'所选节点已失效'}),/所选节点已失效/)
})

test('guidance waits for an admitted tool, takes priority over FIFO and targets only the observed turn', async () => {
  const queue = new ProjectTurnQueue()
  const tool = Promise.withResolvers()
  const log = []
  const submit = (project, id, target, run) => queue.submit(project, { turnId: id, message: id, steerOf: target }, run)
  const first = submit('one', 'A', null, async (signal, _, job) => {
    job.context = { ref: 'asset' }
    await tool.promise
    log.push('saved')
    assert(signal.aborted)
    return { answer: { interrupted: true } }
  })
  const next = submit('one', 'B', null, () => log.push('B'))
  const last = submit('one', 'C', null, () => log.push('C'))
  const gate = Promise.withResolvers()
  const guide = submit('one', 'D', 'A', async (signal, parent) => {
    assert.equal(parent.ref, 'asset')
    log.push('D')
    await gate.promise
    assert.equal(signal.aborted, false)
  })
  assert.equal(guide, submit('one', 'D', 'A', () => assert.fail('duplicate executed')))
  await submit('two', 'independent', null, () => log.push('other'))
  assert.deepEqual(queue.status('one').waiting.map(row => row.id), ['D','B','C'])
  assert.deepEqual(log, ['other'])
  tool.resolve()
  await first
  const stale = submit('one', 'E', 'A', (_signal, parent) => { assert.equal(parent, undefined); log.push('E') })
  gate.resolve()
  await Promise.all([next, last, guide, stale])
  assert.deepEqual(log, ['other','saved','D','E','B','C'])
  assert.equal(queue.status('one').active, null)
})

test('canvas conversations run independently and persist only their own queue transitions',async t => {
  const dir = await mkdtemp(join(tmpdir(),'thread-queue-'))
  const workspace = new WorkspaceStore(dir)
  t.after(async () => { workspace.close(); await rm(dir,{recursive:true,force:true}) })
  const repo = new StudioRepository(workspace)
  const queue = new ProjectTurnQueue({
    save:(id,snapshot) => repo.saveQueue(id,snapshot),
    assertOwner:(id,thread,turn) => repo.assertTurnOwner(id,thread,turn),
  })
  const release = Promise.withResolvers()
  const first = queue.submit('p',{turnId:'one',message:'first'},() => release.promise)
  const next = queue.submit('p',{turnId:'two',message:'next'},async () => {})
  const other = queue.submit('p',{threadId:'new',turnId:'three',message:'hi'},async signal => {
    assert.deepEqual(queue.status('p').waiting.map(job => job.id),['two'])
    assert.equal(queue.cancel('p','one','new'),false)
    assert.equal(signal.aborted,false)
  })
  assert.throws(() => queue.submit('p',{threadId:'new',turnId:'four',steerOf:'one'},async () => {}),/当前对话/)
  await other
  assert.deepEqual(repo.queuedTurns('p').map(row => row.id).sort(),['one','two'])
  assert.throws(() => queue.submit('p',{turnId:'three'},async () => {}),/另一个项目或对话/)
  assert.equal(queue.status('p','new').active,null)
  release.resolve()
  await Promise.all([first,next])
  assert.deepEqual(repo.queuedTurns('p'),[])
})

test('edited queued messages capture the new instruction and its remaining material references together', async () => {
  const queue = new ProjectTurnQueue()
  const gate = Promise.withResolvers()
  const active = queue.submit('film',{turnId:'active'},()=>gate.promise)
  const voice={id:'voice',title:'片头旁白'}
  const original = {turnId:'narration',message:'用 @片头旁白 做旁白，从 2 秒开始',materialIds:['voice'],mentionOffsets:{voice:2},frozenMaterials:[voice]}
  const waiting = queue.submit('film',original,(_signal,_parent,job)=>job.selectionOverride)
  const edit = (expectedText,message) => queue.update('film',{turnId:original.turnId,action:'edit',expectedText,message},
    async()=>[voice], async(_body,_message,edited)=>({message:edited.message,
      materialIds:edited.materialIds,offsets:edited.mentionOffsets,frozenMaterials:edited.frozenMaterials}))
  try {
    const changed = '请用 @片头旁白 做旁白，从 8 秒开始'
    await edit(original.message,changed)
    assert.deepEqual(queue.projects.get('film').waiting[0].selectionOverride,
      {message:changed,materialIds:['voice'],offsets:{voice:3},frozenMaterials:[voice]})
    await edit(changed,'先看看当前序列')
  } finally { gate.resolve() }
  await active
  assert.deepEqual(await waiting,{message:'先看看当前序列',materialIds:[],offsets:{},frozenMaterials:[]})
})

test('project chat refuses a missing Harness instead of falling back to a second model loop',async t => {
  const root=await mkdtemp(join(tmpdir(),'desk-harness-only-')),previous=process.env.DSH_HOME,cleanup=[]
  process.env.DSH_HOME=root
  t.after(async()=>{for(const stop of cleanup.reverse())await stop();if(previous === undefined)delete process.env.DSH_HOME;else process.env.DSH_HOME=previous;await rm(root,{recursive:true,force:true})})
  const store=new Store();await store.mutate('fixture',state=>{state.items=[{id:'project',title:'队列测试',body:'保留原始简报'}]})
  let handle,legacyCalls=0
  const services={connection:{requestRejection:()=>null,admit:()=>({peer:{principal:{kind:'owner'}}})},llm:{prepareCall:async()=>{legacyCalls++;throw new Error('legacy loop must not execute')}}}
  MediaDesk.apply({get:key=>services[key],effect(fn){const off=fn();if(off)cleanup.push(off)},webServer:{register(route){handle=route.handler}}})
  const req=Readable.from([Buffer.from(JSON.stringify({creative:true,focusId:'project',turnId:randomUUID(),message:'制作广告',materialIds:[]}))]);Object.assign(req,{method:'POST',url:'/media-desk/chat',headers:{}})
  let response
  const res={setHeader(){},end(value){response=JSON.parse(value)}}
  await handle(req,res)
  assert.equal(res.statusCode,503)
  assert.match(response.error,/Harness/)
  assert.equal(legacyCalls,0)
})

test('chat stop cancels a persisted Harness run outside the queue and respects project and conversation scope',async t=>{
  const root=await mkdtemp(join(tmpdir(),'desk-chat-stop-')),previous=process.env.DSH_HOME,cleanup=[]
  process.env.DSH_HOME=root
  let workspace
  t.after(async()=>{workspace?.close();for(const stop of cleanup.reverse())await stop();if(previous === undefined)delete process.env.DSH_HOME;else process.env.DSH_HOME=previous;await rm(root,{recursive:true,force:true})})
  const store=new Store();await store.mutate('fixture',state=>{state.items=[{id:'project',title:'当前项目'}]})
  let handle
  const services={connection:{requestRejection:()=>null,admit:()=>({peer:{principal:{kind:'owner'}}})}}
  MediaDesk.apply({get:key=>services[key],effect(fn){const off=fn();if(off)cleanup.push(off)},webServer:{register(route){handle=route.handler}}})
  const dispatch=async(path,body)=>{
    const req=Readable.from(body ? [Buffer.from(JSON.stringify(body))] : []);Object.assign(req,{method:body?'POST':'GET',url:'/media-desk/'+path,headers:{}})
    let data;const res={setHeader(){},end(value){data=JSON.parse(value)}};await handle(req,res);return {status:res.statusCode,data}
  }
  await dispatch('state')
  workspace=new WorkspaceStore(store.root);const repository=new StudioRepository(workspace),id=randomUUID()
  repository.createRun('project',{turnId:id,threadId:'other',message:'测试停止'})
  const approval=repository.requestApproval('project',{runId:id,binding:{modelId:'fake'},reason:'不提交的测试确认'})
  assert.equal((await dispatch('chat/activity?id=project&threadId=main')).data.activity.studioRun,null)
  for (let i=0; i<101; i++) {
    const recent = repository.createRun('project',{turnId:randomUUID(),threadId:'main',message:'another conversation'})
    repository.updateRun(recent.id,{status:'completed'})
  }
  assert.equal((await dispatch('chat/activity?id=project&threadId=other')).data.activity.studioRun.id,id)
  const wrong=await dispatch('chat/queue',{focusId:'project',threadId:'main',turnId:id,action:'cancel'})
  assert.equal(wrong.status,409,JSON.stringify(wrong.data))
  assert.equal(repository.getRun(id).status,'queued')
  const stopped=await dispatch('chat/queue',{focusId:'project',threadId:'other',turnId:id,action:'cancel'})
  assert.equal(stopped.status,200);assert.equal(stopped.data.studioRun,null)
  assert.equal(repository.getRun(id).status,'cancelled');assert.equal(repository.approval('project',approval.id).status,'cancelled')
  for(const childId of ['approval-'+randomUUID(),'resume-'+id+'-1']) {
    repository.createRun('project',{turnId:childId,threadId:'other',message:'服务端后续执行'})
    assert.equal((await dispatch('chat/queue',{focusId:'project',threadId:'main',turnId:childId,action:'cancel'})).status,409)
    assert.equal(repository.getRun(childId).status,'queued')
    assert.equal((await dispatch('chat/queue',{focusId:'project',threadId:'other',turnId:childId,action:'cancel'})).status,200)
    assert.equal(repository.getRun(childId).status,'cancelled')
  }
  const completed=randomUUID();repository.createRun('project',{turnId:completed,threadId:'other',message:'已完成任务'})
  repository.updateRun(completed,{status:'completed'})
  assert.equal((await dispatch('chat/queue',{focusId:'project',threadId:'other',turnId:completed,action:'cancel'})).status,409)
  assert.equal(repository.getRun(completed).status,'completed','a late stop cannot erase successful delivery')
})

test('a queued canvas turn keeps its original selection and stops before the next tool in a batch', async () => {
  const { runCanvasAgent } = await import('../media-desk/src/canvas-agent.js')
  const controller = new AbortController()
  const calls = []
  const receipts = []
  const canvas = {
    canvasTarget: async () => ({canvasId:'main'}),
    async call(tool, args) {
      calls.push([tool,args])
      assert.equal(tool, 'selectionAction')
      controller.abort()
      return { details: { ok: true } }
    },
  }
  const result = runCanvasAgent({}, canvas, {
    item: {id:'p',title:'画布',videoProject:{toonflow:{canvasId:'main'},shots:[]}},
    signal: controller.signal, message: '将选中的节点横向排列', receipts, listSkills: async () => [],
    canvasId:'main', selection:{nodes:[{id:'chosen-at-send'}]},
  }, async (_, request) => {
    assert.deepEqual(JSON.parse(request.user).selectedAtSend, [{id:'chosen-at-send'}])
    return { model: 'stub', text: JSON.stringify({mode:'tools', calls:[
      {tool:'selectionAction',args:{command:'horizontal'}}, {tool:'selectionAction',args:{command:'vertical'}},
    ]}) }
  })
  await assert.rejects(result, {name:'AbortError'})
  assert.equal(calls.length, 1)
  assert.deepEqual(calls[0][1].nodeIds, ['chosen-at-send'])
  assert.equal(receipts[0].nodeId, 'chosen-at-send')
})

