import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp,rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { WorkspaceStore } from '../media-desk/src/db/workspace-store.js'
import { StudioService } from '../media-desk/src/studio/service.js'
import { StudioCanvasFiles } from '../media-desk/src/studio/canvas-files.js'
import { StudioObjects } from '../media-desk/src/studio/objects.js'
import {randomUUID} from 'node:crypto'
import {canvasTaskRows,abandonCanvasTask,abandonFailedCanvasTasks} from '../media-desk/src/studio/canvas-task-queue.js'
import {StudioLegacyTasks} from '../media-desk/src/studio/legacy-tasks.js'
import {fingerprint} from '../media-desk/src/studio/repository.js'
import {creativeTaskOverview} from '../media-desk/src/creative-task-overview.js'
import { nativeReply } from '../media-desk/src/harness-delegate.js'
import { readFile,writeFile } from 'node:fs/promises'
import { editLocalDocument,localEditorRequest } from '../media-desk/src/studio/local-editor.js'
import { renderWebDocument,WEB_PREVIEW_CSP } from '../media-desk/src/studio/web-preview.js'

async function fixture(t) {
  const root=await mkdtemp(join(tmpdir(),'studio-objects-')),workspace=new WorkspaceStore(root)
  const legacy={root,read:async()=>({items:[{id:'A',title:'品牌发布'},{id:'B',title:'另一项目'}]})}
  const service=new StudioService({},legacy,{workspaceStore:workspace})
  workspace.createProject({id:'A',title:'品牌发布'});workspace.createProject({id:'B',title:'另一项目'})
  service.canvasFiles=new StudioCanvasFiles(workspace,legacy)
  t.after(async()=>{await service.canvasFiles.stop();workspace.close();await rm(root,{recursive:true,force:true})})
  return {service,workspace,objects:service.objects,files:service.canvasFiles}
}
const node=(text='原脚本')=>({id:'script',type:'remote-textNode',position:{x:100,y:100},data:{label:'广告脚本',text}})

test('library assets become readable project files once, retaining manual edits and project ownership',async t=>{
  const {workspace,files}=await fixture(t)
  const source=join(workspace.filesDir,'reference.mp4')
  await writeFile(source,'original reference bytes')
  const asset=workspace.addAsset('A',{kind:'video',mimeType:'video/mp4',filePath:'media-desk/files/reference.mp4'})
  const [first,second]=await Promise.all([files.materializeAsset('A',asset.id),files.materializeAsset('A',asset.id)])
  assert.deepEqual(first,second)
  assert.equal((await files.read('A',first.path)).body.toString(),'original reference bytes')
  assert.equal(files.db.prepare('SELECT revision FROM studio_canvas_files WHERE project_id=? AND path=?').get('A',first.path).revision,1)
  await assert.rejects(files.materializeAsset('B',asset.id),{code:'ASSET_NOT_FOUND'})
  await files.write('A',first.path,'manual edit')
  await assert.rejects(files.materializeAsset('A',asset.id),{code:'ASSET_CONFLICT'})
  assert.equal((await files.read('A',first.path)).body.toString(),'manual edit')
  assert.equal((await readFile(source)).toString(),'original reference bytes')
})
const graph=(nodes=[node()])=>({toonflowCanvas:true,canvasId:'创作.json',nodes,edges:[]})

test('web documents protect manual edits, preserve exact historical code and export the same isolated preview',async t=>{
  const {service,workspace,objects,files}=await fixture(t)
  const doc=service.web.save('A',{title:'产品交互',html:'<button id="action">试用</button>',css:'button{color:blue}',js:'document.querySelector("button").onclick=event=>event.target.textContent="已点击"'})
  const ref=service.web.capture('A',doc)
  const changed=service.web.save('A',{id:doc.id,baseRevision:doc.revision,css:'button{color:red}'})
  assert.throws(()=>service.web.save('A',{id:doc.id,baseRevision:doc.revision,html:'覆盖'}),{code:'REVISION_CONFLICT'})
  assert.throws(()=>service.web.read('B',doc.id),{code:'WEB_NOT_FOUND'})
  assert.equal(objects.read('A',ref.resourceId,ref.versionId).snapshot.webDocument.css,'button{color:blue}')
  assert.equal(service.web.read('A',doc.id).css,'button{color:red}')
  const syntax=service.web.save('A',{title:'有语法错误的草稿',html:'<main>草稿</main>',js:'const = ;'})
  assert.equal((await service.web.inspect('A',syntax.id)).issues[0].code,'WEB_SCRIPT_SYNTAX')
  const preview=await service.web.preview('A',changed),result=await service.web.export('A',doc.id)
  assert.equal(await readFile(workspace.localFilePath(result.asset.filePath),'utf8'),preview)
  assert.match(preview,/Content-Security-Policy/);assert.match(WEB_PREVIEW_CSP,/connect-src 'none'/)
  service.web.bind('A',[{documentId:doc.id,canvasId:'创作.json',nodeId:'web-node'}])
  const webGraph=graph([{id:'web-node',type:'studio-web',data:{studioWebId:doc.id}}])
  await files.write('A','创作.json',JSON.stringify(webGraph))
  const pinned=objects.graph('A',webGraph)[0]
  assert.equal(pinned.resourceId,ref.resourceId);assert.equal(pinned.nodeId,'web-node')
  const work=objects.saveComposition('A',{kind:'web',title:'产品网页',members:[{role:'交互作品',...pinned}]})
  assert.equal(work.members[0].resourceId,pinned.resourceId)
  assert.throws(()=>service.web.save('B',{title:'借用素材',html:'<img>',assets:[ref]}),{code:'RESOURCE_NOT_FOUND'})
  const escaped=renderWebDocument({title:'<script>escape</script>',html:'',css:'/* </style> */',js:'const t="</script>"'})
  assert.match(escaped,/&lt;script&gt;escape/);assert.ok(!escaped.includes('const t="</script>"'))
})

test('canvas uses authored or declared viewports and keeps the dimensions of pinned web versions',async t=>{
  const {service,objects}=await fixture(t)
  const doc=service.web.save('A',{title:'启动页',html:'<main><div class="screen"></div><button>重播</button></main>',
    css:'.screen{width:min(390px,92vw);height:min(844px,86vh)}'})
  assert.deepEqual(service.web.nodes('A')[0].viewport,{width:390,height:844})
  const ref=service.web.capture('A',doc)
  objects.saveComposition('A',{kind:'web',title:'评审',members:[{resourceId:ref.resourceId,versionId:ref.versionId,role:'预览'}]})
  const updated=service.web.save('A',{id:doc.id,baseRevision:doc.revision,viewport:{width:1600,height:900}})
  assert.deepEqual(service.web.nodes('A')[0].viewport,{width:1600,height:900})
  assert.deepEqual(objects.compositionNodes('A')[0].members[0].viewport,{width:390,height:844})
  assert.throws(()=>service.web.save('A',{id:doc.id,baseRevision:updated.revision,viewport:{width:0,height:900}}),{code:'INVALID_VIEWPORT'})
  const responsive=service.web.save('A',{id:doc.id,baseRevision:updated.revision,viewport:null,html:'<main><div class="screen"></div><div class="screen"></div></main>'})
  assert.deepEqual(service.web.previewSize(responsive),{width:1024,height:640})
})

test('a manually inserted web node creates one editable document in the same canvas',async t=>{
  const {service}=await fixture(t)
  service.readCanvas=async()=>({canvasId:'创作.json',nodes:[{id:'manual-web',type:'studio-web',data:{label:'人工新建网页'}}]})
  const first=await service.web.createAtNode('A',{canvasId:'创作.json',nodeId:'manual-web'})
  const again=await service.web.createAtNode('A',{canvasId:'创作.json',nodeId:'manual-web'})
  assert.equal(again.id,first.id);assert.equal(service.web.list('A').length,1)
  const ref=service.web.capture('A',first);assert.equal(ref.nodeId,'manual-web');assert.equal(ref.canvasId,'创作.json')
  await assert.rejects(service.web.createAtNode('A',{canvasId:'创作.json',nodeId:'missing'}),{code:'NODE_NOT_FOUND'})
})

test('external web edits can be applied repeatedly and never overwrite newer canvas changes',async t=>{
  const {service}=await fixture(t)
  const doc=service.web.save('A',{title:'网页',html:'<h1>初稿</h1>',css:'',js:''})
  let paths
  const {session}=await editLocalDocument(service,'A','web-documents',doc.id,{action:'open'},files=>{paths=files;return true})
  const apply=()=>editLocalDocument(service,'A','web-documents',doc.id,{action:'apply',session})
  assert.equal((await apply()).applied,false)
  for(const color of ['red','blue']){
    await writeFile(paths[1],'h1{color:'+color+'}')
    assert.equal((await apply()).applied,true)
    assert.equal(service.web.read('A',doc.id).css,'h1{color:'+color+'}')
    assert.equal((await apply()).applied,false)
  }
  const current=service.web.read('A',doc.id)
  service.web.save('A',{id:doc.id,baseRevision:current.revision,html:'<h1>画布改稿</h1>'})
  await assert.rejects(apply(),{code:'REVISION_CONFLICT'})
  assert.equal(await readFile(paths[0],'utf8'),doc.html)
  assert.throws(()=>localEditorRequest({get:()=>null},{headers:{},socket:{}},service,'A','web-documents',doc.id,{}),{code:'LOCAL_EDITOR_REQUIRED'})
})

test('copied poster and web nodes get independent editable documents on first edit',async t=>{
  const {service}=await fixture(t)
  for(const web of [true,false]){
    const doc=web ? service.web.save('A',{title:'网页',html:'<h1>原稿</h1>'}) : await service.saveDocument('A',{kind:'poster',title:'海报'})
    const bind=(id)=>({documentId:doc.id,canvasId:'创作.json',nodeId:id})
    if(web)service.web.bind('A',[bind('original')])
    else service.bindDocumentNodes('A',[bind('original')])
    const data={[web ? 'studioWebId' : 'studioDocumentId']:doc.id}
    service.readCanvas=async()=>graph(['original','copy'].map(id=>({id,type:web ? 'studio-web' : 'studio-document',data})))
    const resolve=id=>web ? service.web.createAtNode('A',bind(id)) : service.createDocumentAtNode('A',bind(id))
    assert.equal((await resolve('original')).id,doc.id)
    const copy=await resolve('copy')
    assert.notEqual(copy.id,doc.id)
    assert.equal((await resolve('copy')).id,copy.id)
    assert.deepEqual(web ? copy.html : copy.content,web ? doc.html : doc.content)
    if(!web){
      let file
      const {session}=await editLocalDocument(service,'A','documents',copy.id,{action:'open'},paths=>{[file]=paths;return true})
      const layers=JSON.parse(await readFile(file,'utf8'))
      layers.title='海报副本'
      await writeFile(file,JSON.stringify(layers))
      await editLocalDocument(service,'A','documents',copy.id,{action:'apply',session})
      assert.equal(service.repository.document('A',copy.id).title,layers.title)
      assert.equal(service.repository.document('A',doc.id).title,'海报')
    }
  }
})

test('node editors resolve the flushed canvas even before Agent event transport connects',async t=>{
  const {files,service}=await fixture(t)
  const nodes=[{id:'web',type:'studio-web',data:{}},{id:'poster',type:'studio-document',data:{}}]
  await files.write('A','创作.json',JSON.stringify(graph(nodes)))
  const input={canvasId:'创作.json',savedCanvas:true,connectionId:'this-window'}
  assert.ok((await service.web.createAtNode('A',{...input,nodeId:'web'})).id)
  assert.ok((await service.createDocumentAtNode('A',{...input,nodeId:'poster'})).id)
  await assert.rejects(service.web.createAtNode('A',{...input,nodeId:'poster'}),{code:'NODE_NOT_FOUND'})
})

test('an existing SVG image is editable as its original file and can be updated twice',async t=>{
  const {service}=await fixture(t)
  let svg='<svg xmlns="http://www.w3.org/2000/svg"><rect width="20" height="40"/></svg>'
  service.readCanvas=async()=>graph([{id:'img',type:'remote-imageNode',data:{outputs:{image:{value:{url:'art.svg'}}}}}])
  service.canvasFiles.read=async()=>({body:Buffer.from(svg)})
  const request={canvasId:'创作.json',connectionId:'browser'}
  let file
  const {session}=await editLocalDocument(service,'A','canvas-artworks','img',{...request,action:'open'},paths=>{[file]=paths;return true})
  for(const width of [22,44]){
    const next=svg.replace(/width="[0-9]+"/,'width="'+width+'"')
    await writeFile(file,next)
    const result=await editLocalDocument(service,'A','canvas-artworks','img',{...request,session,action:'apply'})
    assert.equal(result.mimeType,'image/svg+xml')
    assert.equal(Buffer.from(result.content,'base64').toString(),next)
    svg=next
  }
})

test('manual canvas edits and Agent snapshots share identity; movement does not create content versions',async t=>{
  const {objects,files,service}=await fixture(t)
  await files.write('A','创作.json',JSON.stringify(graph()))
  const [original]=objects.sync('A')
  const moved=graph();moved.nodes[0].position.x=800
  await files.write('A','创作.json',JSON.stringify(moved))
  const [same]=objects.sync('A')
  assert.equal(same.versionId,original.versionId)
  service.readCanvas=async()=>graph([node('用户尚在编辑的新内容')])
  const [selected]=await objects.selection('A',{canvasId:'创作.json',selectedNodeIds:['script']})
  assert.equal(selected.resourceId,original.resourceId);assert.notEqual(selected.versionId,original.versionId)
  objects.sync('A') // unchanged saved graph must not replace the live selection
  assert.equal(objects.read('A',selected.resourceId).snapshot.data.text,'用户尚在编辑的新内容')
  assert.equal(objects.read('A',original.resourceId,original.versionId).snapshot.data.text,'原脚本')
  assert.deepEqual(await objects.selection('A',{selectedNodeIds:['missing']}),[])
})

test('compositions pin versions, reject cross-project references and preserve human changes on conflict',async t=>{
  const {objects}=await fixture(t)
  const [first]=objects.graph('A',graph())
  const work=objects.saveComposition('A',{kind:'advertisement',title:'发布广告',members:[{role:'脚本',...first}]})
  objects.graph('A',graph([node('后来的修改')]))
  assert.equal(objects.read('A',work.members[0].resourceId,work.members[0].versionId).snapshot.data.text,'原脚本')
  const renamed=objects.saveComposition('A',{id:work.id,baseRevision:work.revision,title:'人工命名'})
  assert.throws(()=>objects.saveComposition('A',{id:work.id,baseRevision:work.revision,title:'覆盖人工输入'}),{code:'REVISION_CONFLICT'})
  assert.equal(objects.composition('A',work.id).title,renamed.title)
  assert.throws(()=>objects.saveComposition('B',{members:work.members}),{code:'RESOURCE_NOT_FOUND'})
  assert.throws(()=>objects.saveComposition('A',{members:[{resourceId:first.resourceId,versionId:'missing'}]}),{code:'VERSION_NOT_FOUND'})
  assert.throws(()=>objects.saveComposition('A',{members:[{resourceId:first.resourceId}]}),{code:'VERSION_REQUIRED'})
})

test('media versions retain original bytes after overwrite and reuse of the same path',async t=>{
  const {objects,files}=await fixture(t),path='assets/result.png'
  await files.write('A',path,Buffer.from('original image bytes'))
  files.db.prepare('UPDATE studio_canvas_files SET body=NULL WHERE project_id=? AND path=?').run('A',path)
  const canvas=graph([{id:'image',type:'remote-imageNode',data:{label:'主视觉',outputs:{image:{dataType:'IMAGE',value:{url:path}}}}}])
  const [first]=objects.graph('A',canvas)
  await files.write('A',path,Buffer.from('second image bytes'))
  const [second]=objects.graph('A',canvas)
  assert.notEqual(first.versionId,second.versionId)
  assert.equal((await objects.media('A',first.resourceId,first.versionId)).body.toString(),'original image bytes')
  await files.remove('A',path)
  await files.write('A',path,Buffer.from('reused path new bytes'))
  assert.equal((await objects.media('A',first.resourceId,first.versionId)).body.toString(),'original image bytes')
  await assert.rejects(objects.media('B',first.resourceId,first.versionId),{code:'RESOURCE_NOT_FOUND'})
})

test('documents stay editable through the original service while references survive reopening the index',async t=>{
  const {objects,service}=await fixture(t)
  const doc=await service.saveDocument('A',{kind:'poster',title:'可编辑海报'})
  const first=objects.document('A',doc)
  const content=structuredClone(doc.content);content.pages[0].elements[0].text='人工编辑标题'
  const changed=await service.saveDocument('A',{id:doc.id,baseRevision:doc.revision,title:doc.title,content})
  const reopened=new StudioObjects(service),current=reopened.document('A',changed)
  assert.equal(current.resourceId,first.resourceId);assert.notEqual(current.versionId,first.versionId)
  assert.equal(reopened.read('A',first.resourceId,first.versionId).snapshot.content.pages[0].elements[0].text,'可编辑海报')
  assert.equal(reopened.read('A',current.resourceId).snapshot.content.pages[0].elements[0].text,'人工编辑标题')
  service.readCanvas=async()=>graph([{id:'work',type:'studio-composition',data:{studioCompositionId:objects.saveComposition('A',{kind:'poster',members:[{role:'主视觉',...first}]}).id}}])
  const [selected]=await objects.selection('A',{selectedNodeIds:['work']})
  assert.equal(selected.versionId,first.versionId,'selecting a composition keeps its adopted version')
})

test('real native textPath documents change versions independently of their canvas JSON',async t=>{
  const {objects,files}=await fixture(t),path='assets/script/content.md'
  const canvas=graph([{id:'script',type:'remote-textNode',data:{label:'原生脚本',textPath:path,outputs:{}}}])
  const original='原始脚本正文\n'+'内容'.repeat(5000)
  await files.write('A',path,original)
  await files.write('A','创作.json',JSON.stringify(canvas))
  const [first]=objects.sync('A')
  await files.write('A',path,'人工修改的新脚本')
  const [second]=objects.sync('A')
  assert.equal(first.resourceId,second.resourceId);assert.notEqual(first.versionId,second.versionId)
  assert.equal(objects.read('A',first.resourceId).snapshot.text,'人工修改的新脚本')
  const page=await objects.text('A',first.resourceId,first.versionId,8000,8000)
  assert.equal(page.snapshot.text,original.slice(8000,16000));assert.equal(page.snapshot.nextOffset,null)
  assert.equal(objects.read('A',first.resourceId,first.versionId).snapshot.text,original)
})

test('Harness stores the admitted version and returns artifact references as navigable receipts',async t=>{
  const {objects,service}=await fixture(t)
  const [admitted]=objects.graph('A',graph())
  objects.graph('A',graph([node('排队期间的人工修改')]))
  service.inspect=async()=>({ok:true,issues:[]})
  await service.runtime.run('A',{turnId:'turn',message:'修改选中脚本',resourceReferences:[admitted]},async scope=>{
    assert.equal(scope.input.resourceReferences[0].versionId,admitted.versionId)
    return {reply:'完成'}
  })
  assert.equal(service.repository.getRun('turn').input.resourceReferences[0].versionId,admitted.versionId)
  const events=[{type:'user/message',data:{source:{rpcId:'request'}}},
    {type:'assistant/message',data:{turn:'t',message:{content:[{type:'tool-call',id:'call',name:'studio_document'}]}}},
    {type:'tool/result',data:{turn:'t',message:{toolCallId:'call',content:[{type:'text',text:JSON.stringify({artifacts:[admitted]})}]}}},
    {type:'turn/end',data:{turn:'t',reason:{kind:'completed'}}}]
  const answer=nativeReply(events,'request','session')
  assert.equal(answer.receipts[0].target,'resource');assert.equal(answer.receipts[0].versionId,admitted.versionId)
})

test('a canvas task without a chat appears in the queue and abandoning it survives recovery without resubmission',async t=>{
  const {service,files,workspace}=await fixture(t)
  service.desk.toonflow={legacyTasks:new StudioLegacyTasks(service,{})}
  const taskId=randomUUID(),nodeId='shot',canvasId='创作.json'
  const mediaTask={taskId,nodeId,canvasPath:canvasId,state:'interrupted',mediaType:'video'}
  const graph={toonflowCanvas:true,nodes:[{id:nodeId,type:'remote-videoGenerationNode',data:{label:'片段1',mediaTask,outputs:{video:{value:{url:'previous.mp4'}}}}}]}
  await files.write('A',canvasId,JSON.stringify(graph))
  const job=workspace.createJob('A',{id:'native-'+fingerprint(['A',taskId]).slice(0,32),nodeId,kind:'video',status:'unknown',request:{nativeTaskId:taskId,nativeInput:{taskId,nodeId,canvasPath:canvasId},approvalId:'old',dispatchStarted:true}})
  const tasks=()=>creativeTaskOverview({items:[{id:'A',title:'项目'},{id:'B'}],chat:[]},{listCanvasTasks:item=>canvasTaskRows(service,item.id)})
  const [row]=await tasks()
  assert.equal(row.title,'片段1');assert.equal(row.status,'attention');assert.equal(row.canAbandon,true)
  await assert.rejects(abandonCanvasTask(service.canvasApi,'B',taskId),{code:'TASK_NOT_FOUND'})
  await abandonCanvasTask(service.canvasApi,'A',taskId)
  await abandonCanvasTask(service.canvasApi,'A',taskId)
  await service.recoverGenerations('A')
  const [after]=await tasks()
  assert.equal(after.status,'abandoned');assert.equal(after.canAbandon,false)
  assert.equal((await service.canvasApi.status('A',[taskId],true))[0].state,'cancelled')
  assert.equal(workspace.getJob(job.id).request.cancelRequested,true)
  assert.equal(workspace.listJobs('A').length,1)
  assert.deepEqual(JSON.parse((await files.read('A',canvasId)).body).nodes[0].data.outputs,graph.nodes[0].data.outputs)

  // A late provider result is retained but a broken node may still opt out of applying it.
  const done=randomUUID()
  graph.nodes[0].data.mediaTask={...mediaTask,taskId:done,state:'succeeded',applied:false}
  await files.write('A','改名.json',JSON.stringify(graph))
  const completed=workspace.createJob('A',{id:'native-'+fingerprint(['A',done]).slice(0,32),nodeId,kind:'video',status:'completed',
    request:{nativeTaskId:done,nativeInput:{taskId:done,nodeId,canvasPath:canvasId},approvalId:'old'}})
  const pending=(await tasks()).find(row=>row.taskId===done)
  assert.equal(pending.destination.canvasId,'改名.json');assert.equal(pending.canAbandon,true)
  await abandonCanvasTask(service.canvasApi,'A',done)
  assert.equal(workspace.getJob(completed.id).status,'completed')
  assert.equal((await tasks()).find(row=>row.taskId===done).status,'abandoned')

  // A graph can survive an old install while its provider receipt did not.
  const orphan=randomUUID();graph.nodes[0].data.mediaTask.taskId=orphan
  await files.write('A',canvasId,JSON.stringify(graph))
  const orphanRow=(await tasks()).find(row=>row.taskId===orphan)
  assert.equal(orphanRow.canLocate,true)
  await files.remove('A',canvasId)
  await abandonCanvasTask(service.canvasApi,'A',orphan,{fromQueue:true})
  assert.equal((await tasks()).find(row=>row.taskId===orphan).canLocate,false)
  assert.equal((await tasks()).find(row=>row.taskId===orphan).status,'abandoned')
  assert.equal((await service.canvasApi.status('A',[orphan],true))[0].state,'cancelled')
})

test('task history survives node reuse and only definite failures are automatically abandoned',async t=>{
  const {service,files,workspace}=await fixture(t)
  service.desk.toonflow={legacyTasks:new StudioLegacyTasks(service,{})}
  const failed=randomUUID(),unknown=randomUUID(),completed=randomUUID(),graphOnly=randomUUID(),canvasId='创作.json'
  const make=(taskId,state,id)=>({id,type:'remote-videoGenerationNode',data:{label:id,mediaTask:{taskId,nodeId:id,canvasPath:canvasId,mediaType:'video',state}}})
  const historyOnly=make(graphOnly,'failed','history-only');historyOnly.data.mediaTask.error='旧服务商明确拒绝'
  await files.write('A',canvasId,JSON.stringify({nodes:[make(failed,'failed','old'),make(unknown,'interrupted','unknown'),make(completed,'running','ready'),historyOnly]}))
  for(const [taskId,status,nodeId] of [[failed,'failed','old'],[unknown,'unknown','unknown'],[completed,'completed','ready']]) {
    const job=workspace.createJob('A',{id:'native-'+fingerprint(['A',taskId]).slice(0,32),nodeId,kind:'video',status,
      request:{nativeTaskId:taskId,nativeInput:{taskId,nodeId,canvasPath:canvasId}}})
    if(status==='failed')workspace.updateJob(job.id,{error:'服务商明确拒绝参数'})
  }
  await files.write('A',canvasId,JSON.stringify({nodes:[make(randomUUID(),'submitting','old'),make(unknown,'interrupted','unknown'),make(completed,'running','ready')]}))
  await abandonFailedCanvasTasks(service.canvasApi,'A')
  await abandonFailedCanvasTasks(service.canvasApi,'A')
  const rows=canvasTaskRows(service,'A'),old=rows.find(row=>row.taskId===failed)
  assert.equal(old.status,'abandoned');assert.equal(old.autoAbandoned,true);assert.match(old.error,/明确拒绝/)
  assert.equal(rows.find(row=>row.taskId===graphOnly).status,'abandoned')
  assert.equal(rows.find(row=>row.taskId===graphOnly).error,'旧服务商明确拒绝')
  assert.equal(rows.find(row=>row.taskId===unknown).status,'attention')
  const waiting=rows.find(row=>row.taskId===completed)
  assert.equal(waiting.waitingForNode,true);assert.equal(waiting.abandoned,false)
  // Old graph-only task IDs also remain visible after the node is reused.
  assert.ok(rows.length>=4)
  assert.equal(workspace.listJobs('A').length,3)
})

for(const code of ['CANVAS_DISCONNECTED','CANVAS_TIMEOUT'])test(`selection falls back to its saved project snapshot on ${code}`,async t=>{
  const {service,objects,files}=await fixture(t)
  await files.write('A','创作.json',JSON.stringify(graph()))
  service.desk.toonflow={canvasTarget:async()=>{throw Object.assign(Error('connection unavailable'),{code})}}
  const refs=await objects.selection('A',{canvasId:'创作.json',selectedNodeIds:['script']})
  assert.equal(refs.length,1);assert.equal(refs[0].nodeId,'script')
  assert.equal(service.repository.events('A').some(row=>row.type==='selection.warning'),true)
})
test('rendered asset identities keep unchanged webpage image selections while deleted elements are removed',async t=>{
  const {service,workspace,objects}=await fixture(t)
  const {locateWebSelection}=await import('../media-desk/src/studio/web-selection.js')
  await writeFile(join(workspace.filesDir,'tiny.png'),Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR1sAAAAASUVORK5CYII=','base64'))
  const asset=workspace.addAsset('A',{kind:'image',filePath:'media-desk/files/tiny.png'}),ref=objects.captureAsset('A',asset)
  const doc=service.web.save('A',{title:'产品页',html:`<main><img alt="产品图" src="studio-resource://${ref.resourceId}/${ref.versionId}"></main>`,assets:[ref]})
  const domPath='body > main:nth-of-type(1) > img:nth-of-type(1)',domSignature=locateWebSelection(await service.web.preview('A',doc),domPath).signature
  const selected=await objects.selection('A',{elementSelection:{webDocumentId:doc.id,domPath,domSignature}})
  assert.equal(selected.length,1);assert.equal(selected[0].domPath,domPath)
  service.web.save('A',{id:doc.id,baseRevision:doc.revision,html:'<main><p>替换后的内容</p></main>'})
  assert.deepEqual(await objects.selection('A',{elementSelection:{webDocumentId:doc.id,domPath,domSignature}}),[])
})
