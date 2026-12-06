import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { StudioService } from '../media-desk/src/studio/service.js'
import { canvasConflicts,canvasDiff,canvasEditTargets } from '../media-desk/src/studio/canvas-merge.js'
import { canvasRevision,canvasRevisionMatches } from '../media-desk/src/studio/canvas-revision.js'

const node=(id,x=0,data={})=>({id,type:'remote-textNode',position:{x,y:0},data:{label:id,...data}})
const conflicts=(kind,input,base,live)=>canvasConflicts(canvasEditTargets(kind,input),canvasDiff({nodes:base},{nodes:live}))

test('edits to other nodes or a manual move of the target do not conflict',()=>{
  const base=[node('a'),node('b')]
  assert.deepEqual(conflicts('apply',{ops:[{op:'update_node',nodeId:'a',data:{text:'x'}}]},base,[node('a',300),node('b',0,{text:'user'}),node('c')]),[])
  assert.deepEqual(conflicts('native',{name:'nodeTools',args:{nodeId:'a',name:'node:setVideo'}},base,[node('a'),node('b',0,{prompt:'manual'})]),[])
  assert.deepEqual(conflicts('native',{name:'addNode',args:{type:'remote-textNode'}},base,[node('a',0,{text:'manual'})]),[])
})

test('edits to a node the user changed, deleted or rewired still conflict',()=>{
  const base=[node('a'),node('b')]
  assert.deepEqual(conflicts('apply',{ops:[{op:'update_node',nodeId:'a',data:{text:'x'}}]},base,[node('a',0,{text:'user'}),node('b')])[0],{nodeId:'a',changes:['edited']})
  assert.deepEqual(conflicts('native',{name:'moveNodes',args:{moves:[{nodeId:'a',position:{x:1,y:1}}]}},base,[node('a',50),node('b')])[0].changes,['moved'])
  assert.deepEqual(conflicts('native',{name:'nodeTools',args:{nodeId:'a'}},base,[node('b')])[0].changes,['deleted'])
  const wired=canvasConflicts(canvasEditTargets('native',{name:'nodeTools',args:{nodeId:'a'}}),canvasDiff({nodes:base,edges:[]},{nodes:base,edges:[{id:'e',source:'b',target:'a'}]}))
  assert.deepEqual(wired[0],{nodeId:'a',changes:['connections']})
  assert.equal(conflicts('native',{name:'unknownTool',args:{}},base,[node('a'),node('b',0,{x:1})]).length,1)
})

function service(t) {
  const db=new DatabaseSync(':memory:')
  t.after(()=>db.close())
  db.exec("CREATE TABLE studio_native_commands(id TEXT PRIMARY KEY,project_id TEXT,input_hash TEXT,status TEXT,result_json TEXT,error_json TEXT)")
  const canvas={nodes:[node('a'),node('b')],edges:[]},calls=[]
  const read=()=>({canvasId:'main.json',revision:canvasRevision(canvas),nodes:structuredClone(canvas.nodes),edges:structuredClone(canvas.edges)})
  const svc=Object.create(StudioService.prototype)
  svc.workspace={db}
  svc.objects={graph:()=>[]}
  svc.desk={toonflow:{canvasTarget:async()=>({canvasId:'main.json'}),call:async(name,args)=>{
    calls.push({name,baseRevision:args.baseRevision})
    if(name === 'studio:read')return {details:read()}
    if(!canvasRevisionMatches(args.baseRevision,canvasRevision(canvas)))throw Object.assign(new Error('REVISION_CONFLICT: 画布已被修改'),{code:'REVISION_CONFLICT',status:409})
    if(name === 'studio:apply') {for(const op of args.ops)Object.assign(canvas.nodes.find(row=>row.id === op.nodeId).data,op.data);return {details:{receipts:[],graph:read()}}}
    canvas.nodes.find(row=>row.id === args.args.nodeId).data.video=args.args.args.path
    return {details:{revision:canvasRevision(canvas)}}
  }}}
  return {svc,canvas,calls}
}

test('a stale apply is rebased onto the live canvas when the user edited another node',async t=>{
  const {svc,canvas}=service(t)
  const {revision}=await svc.readCanvas('P','main.json')
  canvas.nodes[1].data.text='用户的手动修改'
  const result=await svc.applyCanvas('P',{canvasId:'main.json',baseRevision:revision,requestId:'r1',ops:[{op:'update_node',nodeId:'a',data:{text:'agent'}}]})
  assert.equal(canvas.nodes[0].data.text,'agent')
  assert.equal(canvas.nodes[1].data.text,'用户的手动修改')
  assert.equal(result.rebased.from,revision)
  assert.ok(canvasRevisionMatches(result.graph.revision,canvasRevision(canvas)))
})

test('a stale apply on a node the user changed is rejected with the conflicting node',async t=>{
  const {svc,canvas}=service(t)
  const {revision}=await svc.readCanvas('P','main.json')
  canvas.nodes[0].data.text='用户改了同一个节点'
  await assert.rejects(svc.applyCanvas('P',{canvasId:'main.json',baseRevision:revision,requestId:'r2',ops:[{op:'update_node',nodeId:'a',data:{text:'agent'}}]}),
    error=>error.code === 'REVISION_CONFLICT' && error.conflicts[0].nodeId === 'a' && /重算/.test(error.message))
  assert.equal(canvas.nodes[0].data.text,'用户改了同一个节点')
})

test('native edits rebase too, and the returned revision is reusable for the next edit',async t=>{
  const {svc,canvas}=service(t)
  const target={canvasId:'main.json'}
  const {revision}=await svc.readCanvas('P','main.json')
  canvas.nodes[1].position.x=999
  const first=await svc.checkedCanvas('P',{name:'nodeTools',args:{nodeId:'a',name:'node:setVideo',args:{path:'v1.mp4'}},baseRevision:revision,requestId:'n1'},target)
  assert.equal(canvas.nodes[0].data.video,'v1.mp4')
  assert.ok(first.details.rebased)
  canvas.nodes[1].data.text='又一次手动修改'
  await svc.checkedCanvas('P',{name:'nodeTools',args:{nodeId:'a',name:'node:setVideo',args:{path:'v2.mp4'}},baseRevision:first.details.revision,requestId:'n2'},target)
  assert.equal(canvas.nodes[0].data.video,'v2.mp4')
})

test('an unknown base revision still asks for a fresh read',async t=>{
  const {svc,canvas}=service(t)
  await svc.readCanvas('P','main.json')
  canvas.nodes[1].data.text='x'
  await assert.rejects(svc.applyCanvas('P',{canvasId:'main.json',baseRevision:'canvas-v2:1:unknown',requestId:'r3',ops:[{op:'update_node',nodeId:'a',data:{}}]}),
    error=>error.code === 'REVISION_CONFLICT' && /重新读取/.test(error.message))
})
