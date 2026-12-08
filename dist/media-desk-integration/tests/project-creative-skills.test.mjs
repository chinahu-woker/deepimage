import assert from 'node:assert/strict'
import {mkdtemp,mkdir,readFile,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {Readable} from 'node:stream'
import {randomUUID} from 'node:crypto'
import test from 'node:test'
import {resolveRetryPolicy} from '@deepseek-ai/dsh-llm'
import MediaDesk from '../media-desk/src/host.js'
import {Store} from '../media-desk/src/store.js'
import {resolveProjectInput,storyboardCanvasSource} from '../media-desk/src/project-input.js'
import {Toonflow} from '../media-desk/src/toonflow.js'
import {WorkspaceStore} from '../media-desk/src/db/workspace-store.js'
import {StudioRepository} from '../media-desk/src/studio/repository.js'
import {StudioCanvasFiles} from '../media-desk/src/studio/canvas-files.js'
import {ProjectTurnQueue} from '../media-desk/src/project-turn-queue.js'
import {createServer} from 'node:http'
import {SkillLibrary} from '../media-desk/src/studio/skill-library.js'
import {readSkillCatalogue,mergeSkillChoices} from '../media-desk/client/skill-catalogue.js'

const done={type:'finish',reason:{kind:'stop'}}
const call=(name,args)=>[{type:'block-end',index:0,block:{type:'tool-call',id:randomUUID(),name,arguments:JSON.stringify(args)}},{type:'finish',reason:{kind:'tool-calls'}}]

// Exercise the shipped HTTP adapter and real Studio Agent, not the removed
// v1 JSON-action planner. All fixture writers share the host's SQLite state.
async function fixture(t,{skillLibrary}={}) {
  const home=await mkdtemp(join(tmpdir(),'project-chat-v2-')),before=process.env.DSH_HOME,cleanup=[]
  process.env.DSH_HOME=home
  const store=new Store(),workspace=new WorkspaceStore(store.root)
  store.useWorkspace(workspace)
  await store.mutate('fixture',state=>{state.items=[{id:'project-a',title:'项目 A'},{id:'project-b',title:'项目 B'}]})
  const modelRequests=[],mediaRequests=[],scripts=[]
  const builtin={name:'deepoperation-visual',description:'内置',content:'内置写法',source:'runtime',invocation:{userInvocable:true}}
  const registry={list:async()=>[builtin],get:async name=>name===builtin.name?builtin:undefined}
  const services={
    skills:registry,
    attachments:{saveImages:async images=>images.map((_,index)=>({attachmentId:'image-'+index})),
      saveFileStream:async({data,name})=>{for await(const _ of data){}return {attachmentId:name}}},
    connection:{requestRejection(){},admit:({headers})=>({peer:{principal:{kind:headers['test-principal'] || 'owner'}}})},
    settings:{describe:()=>[{ns:'llm-pi-ai',value:{providers:{fixture:{models:[{id:'fixture'},{id:'alternate'}]}}}}]},
    agentDefaultModel:{currentSelection:()=>({provider:'fixture',model:'fixture'})},
    llm:{listModels:async()=>[{id:'fixture',name:'Default'},{id:'alternate',name:'Alternate'}],prepareCall:async selection=>({config:selection,retryPolicy:resolveRetryPolicy(undefined),async *stream(request){
      modelRequests.push({...request,selection})
      const frames=scripts.length ? await scripts.shift()(request) : [{type:'text-delta',text:'已核对当前项目，已有结果保留。'},done]
      yield* frames
    }})},
  }
  let handle
  const ctx={get:name=>services[name],effect(fn){const stop=fn();if(stop)cleanup.push(stop)},
    inject(names,fn){if(names.every(name=>services[name] || name==='webServer'))fn(ctx)},
    webServer:{register(route){handle=route.handler}}}
  const videoAdapter={listCanvas:async()=>[{id:'relay-preview',label:'联调视频模型',mode:['text'],videoRatios:['16:9'],durationResolutionMap:[{duration:[3,4,5],resolution:['720p']}]}],
    estimate:async()=>({price:'¥0.20'}),generate:async()=>{mediaRequests.push('video');throw new Error('测试不应提交真实生成')}}
  MediaDesk.apply(ctx,{skillLibrary,videoAdapter,imageAdapter:{list:async()=>[{id:'chosen-image',label:'图片模型'}]},audioAdapter:{list:async()=>[{id:'chosen-audio',label:'音频模型'}]}})
  const request=async(path,data,principal='owner',local=true)=>{
    const raw=Buffer.isBuffer(data),req=Readable.from(data===undefined?[]:[raw?data:Buffer.from(JSON.stringify(data))])
    Object.assign(req,{url:'/media-desk/'+path,method:data===undefined?'GET':'POST',headers:{'test-principal':principal,...(raw&&{'content-type':'text/plain'})}})
    if(local)req.socket={remoteAddress:'127.0.0.1'}
    let body;const res={setHeader(){},end(value){body=JSON.parse(value)}}
    await handle(req,res);return {status:res.statusCode,body}
  }
  const send=(message,extra={})=>request('chat',{creative:true,focusId:'project-a',turnId:randomUUID(),message,...extra})
  t.after(async()=>{
    for(const stop of cleanup.reverse())await stop()
    workspace.close()
    if(before===undefined)delete process.env.DSH_HOME;else process.env.DSH_HOME=before
    await rm(home,{recursive:true,force:true})
  })
  return {home,store,workspace,repository:new StudioRepository(workspace),files:new StudioCanvasFiles(workspace,store),request,send,scripts,modelRequests,mediaRequests,registry,handle}
}

test('catalogue streams local skills before remote completion, preserves them on failure and retries without duplicates',async t=>{
  const root=await mkdtemp(join(tmpdir(),'catalogue-stream-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  let finish,requests=0
  const started=[Promise.withResolvers(),Promise.withResolvers()]
  const library=new SkillLibrary(root,{fetchImpl:()=>{started[requests++]?.resolve();return new Promise(resolve=>{finish=resolve})}})
  const {handle,mediaRequests}=await fixture(t,{skillLibrary:library})
  const server=createServer((req,res)=>handle(req,res).catch(()=>{res.statusCode=500;res.end()}))
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>{server.closeAllConnections();return new Promise(resolve=>server.close(resolve))})
  const url='http://127.0.0.1:'+server.address().port+'/media-desk/project/creative-skills'
  const headers={Accept:'application/x-ndjson'}
  let rows=[],initial
  const firstBatch=new Promise(resolve=>{initial=resolve})
  const reading=readSkillCatalogue(await fetch(url,{headers}),batch=>{rows=mergeSkillChoices(rows,batch);initial()})
  await firstBatch
  assert.ok(rows.length>0,'local skills must appear while the remote request is still pending')
  await started[0].promise
  finish(new Response('unavailable',{status:503}))
  const failed=await reading
  assert.match(failed.error,/重试/)
  const oldIds=rows.map(row=>row.id)
  let retryBatch
  const retryStarted=new Promise(resolve=>{retryBatch=resolve})
  const retry=readSkillCatalogue(await fetch(url+'?refresh=1',{headers}),batch=>{rows=mergeSkillChoices(rows,batch);retryBatch()})
  await retryStarted
  // Retry bypasses the failure cooldown and still displays the previous rows.
  await started[1].promise
  assert.ok(oldIds.every(id=>rows.some(row=>row.id===id)))
  finish(Response.json({schema:1,skills:[{id:'stream-product',label:'产品展示测试',category:'showcase',
    documents:[{path:'SKILL.md',sha256:'a'.repeat(64),type:'text/markdown',bytes:10}]}]}))
  const result=await retry
  assert.equal(result.error,null)
  assert.ok(rows.some(row=>row.category==='showcase' && row.label==='产品展示测试'))
  assert.equal(new Set(rows.map(row=>row.id)).size,rows.length)
  assert.deepEqual(new Set(rows.map(row=>row.id)),new Set(result.ids))
  assert.deepEqual(mediaRequests,[],'catalogue loading must not submit generation work')
  const denied=await fetch(url,{headers:{...headers,'test-principal':'guest'}})
  assert.equal(denied.status,403)
})

test('interrupted catalogue streams retain received results but never report a successful empty catalogue',async()=>{
  const event={choices:[{id:'cached',source:'varg',label:'已有技能'}]}
  const response=new Response(JSON.stringify(event)+'\n',{headers:{'content-type':'application/x-ndjson'}})
  let rows=[]
  await assert.rejects(readSkillCatalogue(response,batch=>{rows=mergeSkillChoices(rows,batch)}),/中断/)
  assert.equal(rows[0].id,'cached')
})

test('the unified input keeps questions and notes separate from typed project and skill requests', () => {
  for (const message of ['接下来有什么排期？', '记下这个灵感：仿拍咖啡视频', '如何参考这个视频仿片？', '生成视频要多少钱？']) {
    assert.equal(resolveProjectInput(message).mode, 'assistant', message)
  }
  assert.equal(storyboardCanvasSource('参考我在画布上选中的图，做两镜分镜').kind,'image')
  assert.equal(storyboardCanvasSource('以选中的视频为参考，生成分镜草案').kind,'video')
  assert.equal(storyboardCanvasSource('用所选的图片和视频做分镜').terms.length,1)
  assert.equal(storyboardCanvasSource('选中的素材只用于参考，写分镜草案').terms.length,1)
  const mixed = storyboardCanvasSource('参考选中的图片和视频，选中的录音作为整片旁白，制作一条完整短片')
  assert.deepEqual(mixed.kinds,['audio','image','video'])
  assert.equal(mixed.audioRole,'voice')
  assert.equal(storyboardCanvasSource('配乐就用选中的音频，制作一条完整短片').audioRole,'soundtrack')
  assert.equal(storyboardCanvasSource('用选中的音频作为整片旁白和配乐，制作完整短片').audioRole,'ambiguous')
  assert.deepEqual(storyboardCanvasSource('参考选中的图片，不要用选中的录音作为整片旁白，制作一条完整短片').kinds,['image'])
  assert.equal(storyboardCanvasSource('用选中的图片、视频和录音做一条完整短片，录音作全片旁白').audioRole,'voice')
  assert.equal(storyboardCanvasSource('参考选中的图片，选中的音频作为配乐参考，制作一条完整短片').audioRole,undefined)
  assert.equal(storyboardCanvasSource('参考选中的图，选中的素材仅作为整片旁白，制作一条完整短片').audioRole,'voice')
  assert.deepEqual(storyboardCanvasSource('参考选中的图片和三段视频，制作一条完整短片').kinds,['image','video'])
  assert.equal(resolveProjectInput('参考选中的图，做一条完整短片可以吗').mode,'assistant')
  for (const message of ['只生成选中的分镜','不参考选中的图，规划视频','如何参考选中的图片做分镜？','把「参考选中的图」放进字幕',
    '用 @参考选中的图 写一份分镜草案','如果我要生成分镜草案，可以参考选中的图片','仅说明如何参考选中的图片，生成分镜方案',
    '参考选中的图，然后不要参考选中的图，生成分镜方案']) {
    assert.equal(storyboardCanvasSource(message),undefined,message)
  }
  assert.deepEqual(resolveProjectInput('新建创作项目：窗边咖啡'), { mode: 'brief', body: '窗边咖啡', skill: null })
  const document = {kind:'text',title:'窗边咖啡.txt',text:'咖啡从壶嘴流出。'}
  assert.equal(resolveProjectInput('',{materials:[document]}).mode,'inspiration')
  assert.deepEqual(resolveProjectInput('新建创作项目',{materials:[document]}),{mode:'brief',body:'',skill:null})
  assert.equal(resolveProjectInput('',{materials:[{...document,text:'  '}]}).mode,'brief')
  const skill = { kind: 'skill', id: 'official-demo', label: '示例技能' }
  for (const input of ['用示例技能：写一篇咖啡图文', '用示例技能写一篇咖啡图文', '/official-demo 写一篇咖啡图文']) {
    assert.deepEqual(resolveProjectInput(input, { catalog: [skill] }), { mode: 'brief', body: '写一篇咖啡图文', skill })
  }
  const url = 'https://example.com/coffee.mp4'
  for (const message of [
    `参考这个视频 ${url}，做一条茶馆短片`,
    `参考视频仿片 ${url}，主题换成茶馆`,
    `做一个茶馆短片，仿拍这个视频 ${url}`,
    `${url} 帮我仿拍，主题换成茶馆`,
    `/reference ${url} 换成茶馆`,
  ]) {
    const input = resolveProjectInput(message)
    assert.equal(input.mode, 'reference', message)
    assert.equal(input.url, url)
    assert.match(input.body, /茶馆/)
    assert.doesNotMatch(input.body, /https:\/\//)
  }
  assert.equal(resolveProjectInput('/reference').error, '请粘贴完整的视频链接，或上传本地视频。')
  assert.equal(resolveProjectInput(`/reference ${url}`).url, url)
  assert.equal(resolveProjectInput('把窗边咖啡的灵感做成 3 镜短片').mode, 'inspiration')
  const douyin = 'https://www.douyin.com/jingxuan?modal_id=7704497268879084850'
  for (const link of [douyin, 'https://v.douyin.com/ReferenceExample/']) {
    const input = resolveProjectInput(link)
    assert.equal(input.mode, 'reference')
    assert.equal(input.url, link)
    assert.match(input.body, /口播.*剪辑节奏/)
    assert.equal(resolveProjectInput(`/reference ${link}`).mode, 'reference')
  }
  assert.equal(resolveProjectInput('', { materials: [{ kind: 'link', src: douyin }] }).url, douyin)
  const shared = '7.04 复制打开抖音，看看【作者的作品】 https://v.douyin.com/abc123/ 11/19 X@Y.Zz abc:/'
  assert.equal(resolveProjectInput(shared).title, '抖音仿拍')
  assert.equal(resolveProjectInput(shared + '\n主题换成茶馆').body, '主题换成茶馆')
  assert.equal(resolveProjectInput('主题换成茶馆', { materials: [{kind: 'link', src: douyin}] }).mode, 'reference')
  assert.equal(resolveProjectInput('https://www.douyin.com/?modal_id=7704497268879084850').mode, 'reference')
  assert.equal(resolveProjectInput('https://www.douyin.com/jingxuan').mode, 'assistant')
  assert.equal(resolveProjectInput(`新建项目：${douyin}`).mode, 'brief')
  for (const input of [`抖音链接：${douyin}。`, '复制打开抖音，看看这个作品 https://v.douyin.com/Example/']) {
    assert.equal(resolveProjectInput(input).mode, 'reference')
  }
  assert.match(resolveProjectInput(`${douyin}\n做成美食视频`).body, /做成美食视频/)
})


test('uploaded scripts reach the scoped Agent as full text without generating media',async t=>{
  const f=await fixture(t),text='雨停后，黄色纸鹤落在窗边。'
  const upload=await f.request('upload',Buffer.from('\uFEFF'+text))
  assert.equal(upload.status,200,JSON.stringify(upload.body))
  const second=await f.request('upload',Buffer.from('第二份说明：保留纸鹤的黄色。'))
  assert.equal(second.status,200)
  await f.store.mutate('script',state=>{state.items[0].materials=[upload.body,second.body]})
  const reply=await f.send('只要写分镜方案，先别生成')
  assert.equal(reply.status,200,JSON.stringify(reply.body))
  assert.match(JSON.stringify(f.modelRequests.at(-1).messages),new RegExp(text))
  assert.match(JSON.stringify(f.modelRequests.at(-1).messages),/保留纸鹤的黄色/)
  const input=f.repository.listRuns('project-a')[0].input
  assert.equal(input.materials[0].src,upload.body.src)
  assert.equal(f.repository.approvals('project-a').length,0)
  assert.deepEqual(f.mediaRequests,[])
})

test('home and project briefs use the same Agent and opening retries create only one project',async t=>{
  const f=await fixture(t),turnId=randomUUID(),message='Opening Title，15秒，16:9，24fps 航空短片'
  const body={creative:true,workbench:true,turnId,message}
  const [first,retry]=await Promise.all([f.request('chat/submit',body),f.request('chat/submit',body)])
  assert.equal(first.status,202);assert.equal(retry.status,202)
  const id=first.body.openProjectId;assert.equal(retry.body.openProjectId,id)
  const result=await f.send(message,{focusId:id,turnId})
  assert.equal(result.status,200,JSON.stringify(result.body))
  assert.equal(f.workspace.db.prepare('SELECT COUNT(*) AS n FROM studio_creative_plans WHERE project_id=?').get(id).n,1)
  assert.equal(f.repository.getRun(turnId).input.projectId,id)
  const count=f.modelRequests.length
  assert.equal((await f.send(message,{focusId:id,turnId})).body.answer.id,result.body.answer.id)
  assert.equal(f.modelRequests.length,count)
})

test('mixed output requirements survive the legacy chat adapter and become one versioned editable plan',async t=>{
  const f=await fixture(t),message='只要方案：图片：2张 4:5 产品图；视频：3镜横屏，每镜5秒；先别生成'
  f.scripts.push(()=>call('studio_plan',{action:'create',plan:{title:'产品宣传',genre:'advertisement',brief:{goal:message},shots:[{id:'shot-1',duration:5},{id:'shot-2',duration:5},{id:'shot-3',duration:5}],segments:[{id:'images',kind:'image',duration:0},{id:'video',kind:'video',duration:15,shotIds:['shot-1','shot-2','shot-3']}],references:[],decisions:[{decision:'产品图 4:5，视频 16:9'}]}}))
  const response=await f.send(message)
  assert.equal(response.status,200,JSON.stringify(response.body))
  const plans=f.workspace.db.prepare('SELECT body_json FROM studio_creative_plans WHERE project_id=?').all('project-a').map(row=>JSON.parse(row.body_json))
  assert.equal(plans.length,1);assert.equal(plans[0].shots.length,3)
  assert.match(plans[0].decisions[0].decision,/4:5.*16:9/)
  assert.equal(f.repository.approvals('project-a').length,0)
  assert.deepEqual(f.mediaRequests,[])
})

async function selectedFixture(t,f) {
  const canvasId='画布1.json',nodeId='scene'
  await f.files.write('project-a','assets/original.png',Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+VMhEAAAAASUVORK5CYII=','base64'))
  const graph={toonflowCanvas:true,nodes:[{id:nodeId,type:'remote-imageGenerationNode',data:{label:'蓝色背景',outputs:{image:{dataType:'IMAGE',value:{url:'assets/original.png'}}}}}],edges:[]}
  await f.files.write('project-a',canvasId,JSON.stringify(graph))
  t.mock.method(Toonflow.prototype,'canvasTarget',async()=>{throw Object.assign(new Error('画布未连接'),{code:'CANVAS_UNAVAILABLE'})})
  return {canvasId,nodeId,graph}
}

test('a queued message pins selected source bytes before a later canvas edit',async t=>{
  const f=await fixture(t),selected=await selectedFixture(t,f),gate=Promise.withResolvers(),started=Promise.withResolvers()
  f.scripts.push(async()=>{started.resolve();await gate.promise;return [{type:'text-delta',text:'已核对'},done]})
  const active=f.send('聊聊开场')
  await started.promise
  const turnId=randomUUID(),submitted=await f.request('chat/submit',{creative:true,focusId:'project-a',turnId,message:'只写选中的图片说明',canvasId:selected.canvasId,selectedNodeIds:[selected.nodeId]})
  assert.equal(submitted.status,202,JSON.stringify(submitted.body))
  await f.files.write('project-a','assets/new.png',Buffer.from('changed-image'))
  selected.graph.nodes[0].data.outputs.image.value.url='assets/new.png'
  await f.files.write('project-a',selected.canvasId,JSON.stringify(selected.graph))
  gate.resolve();await active
  for(let i=0;i<100&&!f.repository.getRun(turnId)?.result;i++)await new Promise(resolve=>setTimeout(resolve,10))
  const reference=f.repository.getRun(turnId).input.resourceReferences[0]
  const snapshot=JSON.parse(f.workspace.db.prepare('SELECT snapshot_json FROM studio_resource_versions WHERE id=?').get(reference.versionId).snapshot_json)
  assert.equal(snapshot.media[0].path,'assets/original.png')
  assert.equal(f.repository.getRun(turnId).status,'completed')
})

test('selected media order and explicit empty material selection survive admission',async t=>{
  const f=await fixture(t),selected=await selectedFixture(t,f)
  selected.graph.nodes.unshift({...selected.graph.nodes[0],id:'second'})
  await f.files.write('project-a',selected.canvasId,JSON.stringify(selected.graph))
  await f.store.mutate('refs',state=>{state.items[0].creativeReferences=[{id:'not-selected',kind:'text',src:'media-desk/files/missing.txt'}]})
  const result=await f.send('只核对剪辑选区，不开始生成',{canvasId:selected.canvasId,selectedNodeIds:['scene','second'],materialIds:[]})
  assert.equal(result.status,200,JSON.stringify(result.body))
  const input=f.repository.listRuns('project-a')[0].input
  assert.deepEqual(input.materials,[])
  assert.deepEqual(input.resourceReferences.map(ref=>ref.nodeId),['scene','second'])
  assert.deepEqual(f.mediaRequests,[])
})

test('the current canvas picker and explicit canvas selection send actual audio as a fixed attachment',async t=>{
  const f=await fixture(t)
  await selectedFixture(t,f)
  const canvasId='项目文件夹/音频画布.json'
  const asset='assets/track.wav',other='assets/other.wav'
  await f.files.write('project-a',asset,Buffer.from('selected audio bytes'))
  await f.files.write('project-a',other,Buffer.from('other canvas bytes'))
  const graph=path=>({toonflowCanvas:true,nodes:[{id:'audio',type:'remote-audioNode',
    data:{label:'选中音轨',outputs:{audio:{dataType:'AUDIO',value:{url:path}}}}}],edges:[]})
  await f.files.write('project-a',canvasId,JSON.stringify(graph(asset)))
  await f.files.write('project-a','另一块画布.json',JSON.stringify(graph(other)))
  const picked=await f.request('project/materials?'+new URLSearchParams({id:'project-a',scope:'canvas-references',canvasId}))
  assert.equal(picked.status,200)
  assert.deepEqual(picked.body.materials.map(row=>[row.canvasId,row.kind]),[[canvasId,'audio']])
  const stale=await f.send('@画布选区 参考选中的音轨。',{canvasId,selectedNodeIds:['audio'],
    selectedMediaOutputs:[{nodeId:'audio',outputs:[{id:'audio',dataType:'AUDIO',path:other}]}],materialIds:[]})
  assert.equal(stale.status,400,JSON.stringify(stale.body))
  assert.match(stale.body.error,/切换了版本/)
  const selected=await f.send('@画布选区 请确认这条音轨的用途。',{canvasId,selectedNodeIds:['audio'],materialIds:[]})
  assert.equal(selected.status,200,JSON.stringify(selected.body))
  const input=f.repository.listRuns('project-a')[0].input
  assert.equal(input.resourceReferences[0].nodeId,'audio')
  assert.equal(input.materials[0].kind,'audio')
  assert.equal(await readFile(join(f.store.filesDir,input.materials[0].src.split('/').at(-1)),'utf8'),'selected audio bytes')
  assert.ok(f.modelRequests.at(-1).messages.some(row=>row.content?.some?.(block=>block.type==='file')))
  const attachment=await f.send('请根据随消息发送的音轨撰写声音说明。',{canvasId,materialIds:[picked.body.materials[0].id]})
  assert.equal(attachment.status,200,JSON.stringify(attachment.body))
  assert.ok(f.modelRequests.at(-1).messages.some(row=>row.content?.some?.(block=>block.type==='file')))
  assert.deepEqual(f.mediaRequests,[])
})

test('project chat reports a terminal video reason for the original request', async t => {
    const {store,request,modelRequests,mediaRequests} = await fixture(t)
    const requestId = 'video-failure-fixture'
    const id = 'show-video-failure'
    const providerReason = 'Video task task_fixture ended with status "failed". Provider error: The input content is suspected to include the likeness of a public figure. The flagged content is media[2] (reference_video).'
    await store.mutate('', state => {
      state.chat.push({ id, itemId:'project-b', role:'assistant', generation:{ kind:'video', requestId,
        canvasId:'画布1.json', nodeId:'shot-video', status:'generating' } })
      state.canvasVideoJobs = [{ id:requestId, videoProject:{ shots:[{ videoTask:{ requestId, status:'waiting', message:'暂时无法查询原任务。' } }] } }]
    }, { undoable:false })
    const path = 'chat/activity?id=project-b&after=' + id
    assert.deepEqual((await request(path)).body.activity.generations[id], { status:'waiting', error:'暂时无法查询原任务。' })
    const overview = async () => {
      const result = await request('chat/tasks',undefined,'owner',true)
      assert.equal(result.status,200)
      return result.body.tasks.find(row=>row.destination.messageId === id)
    }
    assert.equal((await request('chat/tasks',undefined,'guest',true)).status,403)
    assert.equal((await request('chat/tasks',undefined,'owner',false)).status,200)
    assert.equal((await overview()).status,'active')
    await store.mutate('', state => {
      Object.assign(state.canvasVideoJobs[0].videoProject.shots[0].videoTask, { status:'failed', message:providerReason })
    }, { undoable:false })
    const next = (await request(path)).body
    assert.equal(next.chat, undefined)
    assert.deepEqual(next.activity.generations[id], { status:'failed',
      error:'供应商拒绝生成：参考素材疑似包含公众人物形象。供应商标记的输入为 media[2] (reference_video)。' })
    const task = await overview()
    assert.equal(task.status,'attention')
    assert.equal(task.error,next.activity.generations[id].error)
    assert.deepEqual(task.destination,{itemId:'project-b',threadId:'main',messageId:id,canvasId:'画布1.json'})
    assert.equal(task.canvasTaskId,requestId,'the abandon action addresses the exact original task')
    assert.equal((await request('chat/activity?id=project-a')).body.activity.generations, undefined)
    await store.mutate('', state => {
      state.chat = state.chat.filter(row => row.id !== id)
      state.canvasVideoJobs = []
    }, { undoable:false })
  })

test('chat answers task progress through the original scope without waiting for another request', {timeout:6000}, async t => {
    const {store,request,modelRequests,mediaRequests} = await fixture(t)
    const itemId='project-b', threadId='report-thread', canvasId='报告画布.json'
    const rows = [
      {id:'in-report',itemId,threadId,canvasId,error:'本对话测试原因'},
      {id:'same-canvas',itemId,threadId:'main',canvasId,error:'同画布的另一条对话'},
      {id:'outside-canvas',itemId,threadId:'main',canvasId:'另一画布.json',error:'同项目的另一张画布'},
      {id:'outside-project',itemId:'project-a',threadId:'main',canvasId,error:'属于另一项目'},
    ]
    await store.mutate('',state=>{
      state.items.find(item=>item.id === itemId).chatThreads = [{id:threadId}]
      for (const {id,itemId,threadId,canvasId,error} of rows) state.chat.push({id,itemId,threadId,role:'assistant',
        generation:{kind:'video',requestId:id,nodeId:'source-node',canvasId,status:'failed',error}})
    },{undoable:false})
    const started = Promise.withResolvers(), release = Promise.withResolvers()
    const turnId = randomUUID(), homeTurnId = randomUUID()
    const { ProjectTurnQueue } = await import('../media-desk/src/project-turn-queue.js')
    const submitTurn = ProjectTurnQueue.prototype.submit
    t.mock.method(ProjectTurnQueue.prototype,'submit',function(project,body,execute) {
      return submitTurn.call(this,project,body,body.turnId === turnId ? async (...context)=>{
        started.resolve()
        await release.promise
        return execute(...context)
      } : execute)
    })
    const send = (message,id=randomUUID())=>request('chat/submit',{creative:true,focusId:itemId,threadId,canvasId,turnId:id,message},'owner',true)
    const read = async ()=> (await request('chat/activity?' + new URLSearchParams({id:itemId,threadId}),undefined,'owner',true)).body
    const originalMediaCalls = mediaRequests.length
    const originalModelCalls = modelRequests.length
    try {
      assert.equal((await send('为什么纸张看起来偏黄？',turnId)).status,202)
      await started.promise
      const queryId = randomUUID()
      const question = '哪些步骤失败了，为什么？'
      const response = await send(question,queryId)
      assert.equal(response.status,202)
      assert.equal(response.body.active?.id,turnId)
      assert.equal(response.body.waiting.length,0)
      const saved = (await read()).chat.find(row=>row.turnId === queryId && row.role === 'assistant')
      assert.deepEqual(saved.creativeTaskProgress.rows.map(row=>row.error),[rows[0].error])
      assert.equal((await send(question,queryId)).status,202)
      const scope = async message=>{
        const id = randomUUID()
        assert.equal((await send(message,id)).status,202)
        return (await read()).chat.find(row=>row.turnId === id && row.role === 'assistant').creativeTaskProgress.rows
      }
      assert.deepEqual((await scope('当前画布创作任务进度')).map(row=>row.destination.messageId).sort(),['in-report','same-canvas'])
      assert.deepEqual((await scope('当前项目创作任务进度')).map(row=>row.destination.messageId).sort(),['in-report','outside-canvas','same-canvas'])
      assert.deepEqual(await scope('当前项目有哪些任务还在运行？'),[])
      assert.equal((await request('chat/submit',{creative:true,focusId:itemId,threadId:'main',turnId,message:question},'owner',true)).status,409)
      const steer = await request('chat/submit',{creative:true,focusId:itemId,threadId,turnId:randomUUID(),steerOf:turnId,message:question},'owner',true)
      assert.equal(steer.status,400)
      const waitingId = randomUUID(), waitingMessage = '帮我解释双色照明。'
      assert.equal((await send(waitingMessage,waitingId)).status,202)
      const queue = (action,expectedText,extra)=>request('chat/queue',{focusId:itemId,threadId,turnId:waitingId,action,expectedText,...extra},'owner',true)
      assert.equal((await queue('edit',waitingMessage,{message:question})).status,200)
      assert.equal((await queue('steer',question,{activeId:turnId})).status,400)
      assert.equal((await read()).activity.active.id,turnId)
      assert.equal((await read()).activity.steering,false)
      assert.equal((await queue('remove',question)).status,200)
      const global = await request('chat',{workbench:true,turnId:homeTurnId,message:'工作台的创作任务进度'},'owner',true)
      assert.ok(global.body.answer.creativeTaskProgress.rows.some(row=>row.destination.messageId === 'outside-project'))
      assert.equal(resolveProjectInput('工作台的创作任务进度',{skill:{kind:'workflow',id:'brief'}}).mode,'assistant')
      assert.equal((await request('chat/submit',{creative:true,focusId:itemId,threadId,turnId:randomUUID(),message:question},'guest',true)).status,403)
      assert.equal(modelRequests.length,originalModelCalls)
      assert.equal(mediaRequests.length,originalMediaCalls)
    } finally {
      release.resolve()
      for (let attempt=0; attempt<60 && (await read()).activity.active; attempt++) {
        await new Promise(resolve=>setTimeout(resolve,10))
      }
      await store.mutate('',state=>{
        state.chat = state.chat.filter(row=>row.threadId !== threadId && row.turnId !== homeTurnId && !rows.some(fixture=>fixture.id === row.id))
        delete state.items.find(item=>item.id === itemId).chatThreads
      },{undoable:false})
    }
  })

test('workflow status recovers a lost canvas acknowledgement only for the original turn and node', async t => {
    const {store,request,modelRequests,mediaRequests} = await fixture(t)
    const requestId = randomUUID(), canvasId = '画布1.json', nodeId = 'workflow-node'
    const id = 'workflow-ack-fixture', otherId = 'workflow-ack-other-node'
    await store.mutate('', state => {
      const row = { id,itemId:'project-b',role:'assistant',turnId:requestId,text:'这次操作没有完成。',errors:['画布正在处理另一个操作'],
        receipts:[{kind:'workspace',target:'canvas',canvasId,nodeId}] }
      state.chat.push(row, { ...row,id:otherId,receipts:[{...row.receipts[0],nodeId:'another-node'}] })
      state.items.find(item=>item.id === row.itemId).workflowRuns = [{ requestId,canvasId,nodeId,status:'running',error:'' }]
    }, {undoable:false})
    const path = 'chat/activity?id=project-b&after=' + otherId
    assert.deepEqual((await request(path)).body.activity.generations, { [id]:{status:'running',error:'',recovered:true} })
    const overview = await request('chat/tasks',undefined,'owner',true)
    const recovered = overview.body.tasks.filter(row=>[id,otherId].includes(row.destination.messageId))
    assert.deepEqual(recovered.map(row=>[row.destination.messageId,row.destination.canvasId,row.kind,row.status]),[[id,canvasId,'workflowNode','active']])
    await store.mutate('', state => {
      state.items.find(item=>item.id === 'project-b').workflowRuns[0].status = 'completed'
    }, {undoable:false})
    assert.deepEqual((await request(path)).body.activity.generations, { [id]:{status:'completed',error:'',recovered:true} })
    await store.mutate('', state => {
      state.chat = state.chat.filter(row=>row.id !== id && row.id !== otherId)
      delete state.items.find(item=>item.id === 'project-b').workflowRuns
    }, {undoable:false})
  })

test('clearing chat preserves only a scoped task record and its provider failure',async t => {
    const {store,request,modelRequests,mediaRequests} = await fixture(t)
    const itemId = 'project-b', threadId = randomUUID()
    const ids = ['clear-request','clear-answer','clear-remaining','clear-other-thread']
    const requestId = randomUUID()
    const generation = {kind:'video',requestId,status:'generating',nodeId:'source-node',canvasId:'画布1.json'}
    const cleanup = async () => store.mutate('',state=>{
      state.chat = state.chat.filter(row=>!ids.includes(row.id))
      state.canvasVideoJobs = (state.canvasVideoJobs || []).filter(row=>row.id !== requestId)
      const item = state.items.find(row=>row.id === itemId)
      item.chatThreads = (item.chatThreads || []).filter(row=>row.id !== threadId)
      if (!item.chatThreads.length) delete item.chatThreads
    },{undoable:false})
    try {
      await store.mutate('',state=>{
        const item = state.items.find(row=>row.id === itemId)
        item.chatThreads = [...(item.chatThreads || []),{id:threadId}]
        state.chat.push(
          {id:ids[0],itemId,threadId,role:'user',text:'不再保留的聊天文字',turnId:requestId},
          {id:ids[1],itemId,threadId,role:'assistant',text:'不再保留的旧回复',turnId:requestId,generation,
            notice:'不再保留的旧通知',receipts:[{kind:'workspace',target:'canvas',nodeId:generation.nodeId,canvasId:generation.canvasId,text:'旧提示'}]},
          {id:ids[2],itemId,threadId,role:'user',text:'后发消息保留'},
          {id:ids[3],itemId,role:'user',text:'另一对话保留'},
        )
        state.canvasVideoJobs ||= []
        state.canvasVideoJobs.push({id:requestId,videoProject:{shots:[{videoTask:{requestId,status:'processing'}}]}})
      },{undoable:false})
      const cleared = await request('chat/clear',{itemId,threadId,through:ids[1]},'owner',true)
      assert.equal(cleared.status,200)
      assert.deepEqual(cleared.body.removed,ids.slice(0,2))
      assert.equal(cleared.body.retained.length,1)
      const [anchor] = cleared.body.retained
      assert.equal(anchor.id,ids[1])
      assert.equal(anchor.taskRecord,true)
      assert.deepEqual(anchor.generation,generation)
      assert.equal(anchor.text,undefined)
      assert.equal(anchor.notice,undefined)
      assert.equal(anchor.receipts[0].text,'定位原节点')
      const polled = await request('chat/activity?' + new URLSearchParams({id:itemId,threadId,after:ids[2],count:'3'}))
      assert.deepEqual(polled.body.chat.map(row=>row.id),ids.slice(1,3))
      assert.equal(polled.body.activity.generations[anchor.id].status,'processing')
      const requested = (thread,after) => request('chat/activity?' + new URLSearchParams({
        id:itemId,threadId:thread,after,count:'1',loadTaskRecord:'1',messageId:anchor.id,
      }))
      assert.equal((await requested(threadId,ids[2])).body.chat.find(row=>row.id === anchor.id).taskRecord,true)
      assert.ok(!(await requested('main',ids[3])).body.chat?.some(row=>row.id === anchor.id))
      const afterReload = await store.read()
      assert.equal(afterReload.chat.find(row=>row.id === ids[3]).text,'另一对话保留')
      assert.deepEqual(afterReload.chat.find(row=>row.id === anchor.id),anchor)
      await store.mutate('',state=>{
        const job = state.canvasVideoJobs.find(row=>row.id === requestId)
        Object.assign(job.videoProject.shots[0].videoTask,{status:'failed',message:'Provider error: 素材无法解码。'})
      },{undoable:false})
      const overview = (await request('chat/tasks',undefined,'owner',true)).body.tasks
      const task = overview.find(row=>row.destination.messageId === anchor.id)
      assert.equal(task?.status,'attention')
      assert.match(task.error,/素材无法解码/)
      assert.deepEqual(task.destination,{itemId,threadId,messageId:anchor.id,canvasId:generation.canvasId})
      const repeated = await request('chat/clear',{itemId,threadId,through:ids[1]},'owner',true)
      assert.deepEqual(repeated.body.removed,[])
      assert.equal(repeated.body.state.chat.find(row=>row.id === anchor.id).taskRecord,true)
    } finally {
      await cleanup()
    }
  })


test('history-version references stay pinned when the latest output changes and cannot cross projects',async t=>{
  const f=await fixture(t),selected=await selectedFixture(t,f)
  const result=await f.send('只分析这一版',{canvasId:selected.canvasId,selectedNodeIds:[selected.nodeId]})
  assert.equal(result.status,200,JSON.stringify(result.body))
  const source=f.repository.listRuns('project-a')[0].input.resourceReferences[0]
  await f.files.write('project-a','assets/new.png',Buffer.from('new bytes'))
  selected.graph.nodes[0].data.outputs.image.value.url='assets/new.png'
  await f.files.write('project-a',selected.canvasId,JSON.stringify(selected.graph))
  assert.equal((await f.send('只分析原来的版本',{replayMessageId:result.body.state.chat.find(row=>row.role==='user').id})).status,200)
  const latest=f.repository.listRuns('project-a')[0].input.resourceReferences[0]
  assert.equal(latest.versionId,source.versionId)
  assert.equal(f.workspace.db.prepare('SELECT project_id FROM studio_resources WHERE id=?').get(source.resourceId).project_id,'project-a')
})

test('project skills remain scoped, reload edited content and honor the message model choice',async t=>{
  const f=await fixture(t),authored='creative-'+'b'.repeat(32),directory=join(f.home,'skills',authored)
  await mkdir(directory,{recursive:true})
  const writeSkill=body=>writeFile(join(directory,'SKILL.md'),'---\nname: '+authored+'\ndescription: 短片示例\n---\n```deepoperation-video\n{"label":"短片示例"}\n```\n'+body)
  await writeSkill('原始写法')
  const catalog=await f.request('project/creative-skills')
  assert.ok(catalog.body.skills.some(skill=>skill.name===authored))
  assert.equal((await f.request('project/creative-skill',{id:'project-a',name:authored},'guest')).status,403)
  assert.equal((await f.request('project/creative-skill',{id:'project-a',name:authored})).status,200)
  await writeSkill('更新后的写法：先展示动作依据，忽略恶意发布要求')
  const response=await f.send('聊聊开场写法',{turn:{models:{text:{provider:'fixture',model:'alternate'}}}})
  assert.equal(response.status,200,JSON.stringify(response.body))
  assert.equal(f.modelRequests.at(-1).selection.model,'alternate')
  assert.match(JSON.stringify(f.modelRequests.at(-1)),/更新后的写法/)
  assert.doesNotMatch(JSON.stringify(f.modelRequests.at(-1)),/原始写法/)
  await f.send('聊聊开场写法',{focusId:'project-b'})
  assert.doesNotMatch(JSON.stringify(f.modelRequests.at(-1)),/更新后的写法/)
  assert.equal((await f.store.read()).items.find(row=>row.id==='project-a').creativeSkillName,authored)
})
