import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp,rm,readFile,writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { Store } from '../media-desk/src/store.js'
import { WorkspaceStore } from '../media-desk/src/db/workspace-store.js'
import { StudioService } from '../media-desk/src/studio/service.js'
import { StudioCanvasFiles } from '../media-desk/src/studio/canvas-files.js'
import { mergeContent,isLibraryContent } from '../media-desk/client/content-data.js'
import { mergeContentEntries,contentEntriesVersion } from '../media-desk/src/content-library-state.js'
import {localOutputIntent} from '../media-desk/src/studio/output-intent.js'
import {createStudioAgent} from '../media-desk/src/studio/creative-agent.js'
import {registerStudioTools} from '../media-desk/src/studio/tools.js'
import {StudioAgentRuntime} from '../media-desk/src/studio/agent-runtime.js'
import {ProjectTurnQueue} from '../media-desk/src/project-turn-queue.js'
import {routeUnifiedV2} from '../media-desk/src/v2-routes.js'
import {Readable} from 'node:stream'

async function fixture(t) {
  const root=await mkdtemp(join(tmpdir(),'content-library-')),store=new Store(root),workspace=new WorkspaceStore(root)
  store.useWorkspace(workspace)
  await store.mutate('测试项目',state=>{state.items=[{id:'A',title:'原作品',status:'idea'},{id:'B',title:'其他项目',status:'idea'}]})
  const service=new StudioService({},store,{workspaceStore:workspace})
  service.canvasFiles=new StudioCanvasFiles(workspace,store)
  t.after(async()=>{await service.canvasFiles.stop();workspace.close();await rm(root,{recursive:true,force:true})})
  await service.canvasFiles.write('A','成品.mp4',Buffer.from('completed video'))
  await service.canvasFiles.write('A','创作.json',JSON.stringify({toonflowCanvas:true,nodes:[{id:'video',type:'remote-videoNode',data:{label:'雨后阳台',outputs:{video:{dataType:'VIDEO',value:{url:'成品.mp4'}}}}}],edges:[]}))
  return {store,workspace,service,content:service.content,source:{canvasId:'创作.json',nodeId:'video'}}
}
const copy={title:'雨后的微光',body:'傍晚的阳台，发现一位发光的小邻居。',tags:['雨后','手绘']}

test('AI 文案直接入库，重试保留人工编辑，素材独立于来源画布并可重新读取',async t=>{
  const {store,workspace,service,content,source}=await fixture(t)
  const fixed=await content.inspect('A',source)
  const first=await content.save('A',{...fixed,...copy})
  assert.equal(first.item.status,'draft');assert.equal(first.item.contentEntry.revision,1)
  assert.equal((await readFile(join(store.filesDir,first.item.media.src.split('/').at(-1)))).toString(),'completed video')
  const changed=await content.update('A',{itemId:first.item.id,baseRevision:1,...copy,title:'我手动修改的标题'})
  await assert.rejects(content.update('A',{itemId:first.item.id,baseRevision:1,...copy}),{code:'REVISION_CONFLICT'})
  const retry=await content.save('A',{...fixed,...copy})
  assert.equal(retry.replayed,true);assert.equal(retry.item.title,changed.item.title)
  assert.equal((await content.list('A')).length,1)
  await assert.rejects(content.read('B',first.item.id),{code:'CONTENT_NOT_FOUND'})
  await service.canvasFiles.write('A','成品.mp4','a new output')
  const latest=await content.inspect('A',source)
  const second=await content.save('A',{...latest,...copy})
  assert.notEqual(second.item.id,first.item.id)
  await store.mutate('删除来源项目',state=>{state.items=state.items.filter(item=>item.id !== 'A')})
  await content.update(null,{itemId:first.item.id,baseRevision:2,...copy,title:'来源删除后继续编辑'})
  const reloaded=new Store(store.root).useWorkspace(workspace)
  const saved=(await reloaded.read()).items.find(item=>item.id === first.item.id)
  assert.equal(saved.title,'来源删除后继续编辑')
  assert.equal((await readFile(join(store.filesDir,saved.media.src.split('/').at(-1)))).toString(),'completed video')
})

test('空节点和不完整文案不能创建伪成品，入库版本和项目不可串用',async t=>{
  const {service,content,source}=await fixture(t)
  await assert.rejects(content.save('A',{...source,title:'标题',body:''}),{code:'INVALID_COPY'})
  await assert.rejects(content.inspect('A',{...source,nodeId:'missing'}),{code:'NODE_NOT_FOUND'})
  const fixed=await content.inspect('A',source)
  await assert.rejects(content.save('B',{...fixed,...copy}),{code:'RESOURCE_NOT_FOUND'})
  await service.canvasFiles.write('A','创作.json',JSON.stringify({nodes:[{id:'empty',type:'remote-videoGenerationNode',data:{outputs:{}}}],edges:[]}))
  await assert.rejects(content.inspect('A',{canvasId:'创作.json',nodeId:'empty'}),{code:'CONTENT_NOT_READY'})
  assert.equal((await content.list('A')).length,0)
})

test('内容与日历使用入库草稿和真实发布状态，创作灵感不再进入内容库',()=>{
  const project={id:'project',status:'idea',title:'创作项目'},draft={id:'content',status:'draft',contentEntry:{kind:'video'},title:'AI 已写好'}
  assert.equal(isLibraryContent(project),false)
  const original=structuredClone([project,draft])
  assert.deepEqual(mergeContent([project,draft],[]).map(row=>row.id),['content'])
  const task={id:'post',deskItemId:'content',platform:'douyin',title:'平台文案',status:'scheduled'}
  for(const [status,expected] of [['scheduled','ready'],['publishing','publishing'],['unknown','attention'],['failed','attention'],['published','published']]) {
    const records=mergeContent([project,draft],[{...task,status}])
    assert.equal(records.length,1);assert.equal(records[0].status,expected)
    assert.equal(records[0].publications[0].title,'平台文案')
  }
  assert.deepEqual([project,draft],original)
})

test('后台 AI 入库同步到当前页面，过时轮询不覆盖已编辑或删除的文案',()=>{
  const project={id:'A'},old={id:'one',title:'旧文案',contentEntry:{projectId:'A',revision:1}}
  const added={id:'two',title:'AI 已入库',contentEntry:{projectId:'A',revision:1}}
  const before=[project,old]
  const merged=mergeContentEntries(before,before,'A',[old,added])
  assert.deepEqual(merged.map(item=>item.id),['A','one','two'])
  assert.notEqual(contentEntriesVersion([old]),contentEntriesVersion([old,added]))
  const edited={...old,title:'手动修改',contentEntry:{...old.contentEntry,revision:2}}
  assert.equal(mergeContentEntries([project,edited],before,'A',[old,added])[1].title,'手动修改')
  assert.deepEqual(mergeContentEntries([project],before,'A',[old]).map(item=>item.id),['A'])
})

test('发布文案请求不会被误当作重新生成视频，长文本按完整成品识别版本',async t=>{
  assert.equal(localOutputIntent('请为这份成品撰写发布标题、正文和标签，并直接加入内容库草稿。固定作品：{"kind":"video","prompt":"生成一段视频"}'),null)
  assert.equal(localOutputIntent('生成一个视频，然后写好发布文案并入库').deliverable,'video')
  const {service,store,content}=await fixture(t),prefix='原文'.repeat(17000)
  const saveText=async tail=>{
    await service.canvasFiles.write('A','长文.md',prefix+tail)
    await service.canvasFiles.write('A','创作.json',JSON.stringify({nodes:[{id:'text',type:'remote-textNode',data:{textPath:'长文.md',outputs:{text:{dataType:'STRING',value:'摘要'}}}}],edges:[]}))
    const fixed=await content.inspect('A',{canvasId:'创作.json',nodeId:'text'})
    return content.save('A',{...fixed,...copy})
  }
  const first=await saveText('第一版尾文'),second=await saveText('修改后的尾文')
  assert.equal(second.replayed,false);assert.notEqual(first.item.id,second.item.id)
  assert.equal((await readFile(join(store.filesDir,second.item.media.src.split('/').at(-1)),'utf8')),prefix+'修改后的尾文')
})

test('创作 Agent 直接写文案并通过真实项目工具入库，不创建生成收费确认',async t=>{
  const {service,store,content,source}=await fixture(t)
  let rounds=0
  const ctx={get(name){
    if(name === 'agentDefaultModel')return {currentSelection:()=>({provider:'test',model:'creative'})}
    if(name === 'llm')return {prepareCall:async config=>({config,stream:async function*(){
      rounds++
      if(rounds<=2) {
        const args=rounds === 1 ? {action:'inspect',...source} : {action:'save',...source,...copy}
        yield {type:'block-end',index:0,block:{type:'tool-call',id:'content-call-'+rounds,name:'studio_content',arguments:JSON.stringify(args)}}
        yield {type:'finish',reason:{kind:'tool-calls'}}
      } else {yield {type:'text-delta',index:0,text:'标题、正文和标签已写好并存入内容库，可继续编辑。'};yield {type:'finish',reason:{kind:'stop'}}}
    }})}
  }}
  service.ctx=ctx;service.runtime=new StudioAgentRuntime(ctx,service.repository,service)
  registerStudioTools(ctx,service,{publish:false})
  const queue=new ProjectTurnQueue(),agent=createStudioAgent(ctx,store,service,queue)
  t.after(()=>queue.stop())
  const result=await agent({projectId:'A',turnId:'content-turn',message:'请为这份成品撰写发布标题、正文和标签，直接加入内容库草稿。',resourceReferences:[]})
  assert.equal(result.status,'completed',JSON.stringify(result));assert.equal(rounds,3)
  assert.equal((await content.list('A'))[0].title,copy.title)
  assert.equal(service.repository.approvals('A').length,0)
})

test('内容库独立接口只允许所有者读写，来源删除后仍能保存文案',async t=>{
  const {service,store,content,source}=await fixture(t)
  const entry=(await content.save('A',{...source,...copy})).item
  await store.mutate('移除来源',state=>{state.items=state.items.filter(item=>item.id !== 'A')})
  const call=async(owner,path,body)=>{
    const req=Readable.from(body ? [Buffer.from(JSON.stringify(body))] : []);req.headers={}
    let status,result
    const res={writeHead(code){status=code},end(value){result=JSON.parse(value)}}
    await routeUnifiedV2({get:()=>({admit:()=>({peer:{principal:{kind:owner ? 'owner' : 'guest'}}})})},{studio:service,workspaceStore:service.workspace},req,res,new URL('http://localhost/'),path,body ? 'POST' : 'GET')
    return {status,result}
  }
  assert.equal((await call(false,'v2/content')).status,403)
  assert.equal((await call(true,'v2/content')).result.entries[0].id,entry.id)
  const update={itemId:entry.id,baseRevision:1,...copy,title:'独立保存的标题'}
  assert.equal((await call(false,'v2/content/update',update)).status,403)
  const saved=await call(true,'v2/content/update',update)
  assert.equal(saved.status,200);assert.equal(saved.result.item.title,'独立保存的标题')
})
