import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { Store } from '../media-desk/src/store.js'
import { WorkflowRunner } from '../media-desk/src/workflow-runner.js'
import { WorkflowChains } from '../media-desk/src/workflow-chains.js'
import { captureWorkflowComposition, replyToWorkflowComposition } from '../media-desk/src/workflowCompose.js'
import { workflowComposeIntent } from '../media-desk/src/workflow-compose-intent.js'
import { pinSelectedCanvasMedia } from '../media-desk/src/workflow-materials.js'
import { workflowChainFollowupIntent, workflowChainIntent } from '../media-desk/src/workflow-chain-intent.js'
import { captureWorkflowChainFollowup, replyToWorkflowChainFollowup } from '../media-desk/src/workflow-chain-chat.js'
import { ProjectTurnQueue } from '../media-desk/src/project-turn-queue.js'
import { checkCanvasIntent } from '../media-desk/src/canvas-agent.js'

const initial = {id:'image',name:'生图',available:true,kind:'audio_sec_cost',rates:{price:10},fields:{prompt:{type:'prompt',required:true}}}
const downstream = {id:'video',name:'参考生视频',available:true,kind:'minimax_h3',
  rates:[{resolution:'480p',price:50,off_peak_price:40}],
  fields:{prompt:{type:'prompt',required:true},image_0:{type:'image',required:true,accept_types:['image/png']},
    resolution:{type:'enum',default:'480p竖',options:['480p竖']},duration:{type:'integer',default:5}}}
const textVideo = {...downstream,id:'textVideo',fields:{...downstream.fields}}
delete textVideo.fields.image_0
const nodes = [
  {key:'n1',kind:'workflow',workflowId:'image',title:'上游',prompt:'白瓷杯',values:{}},
  {key:'n2',kind:'workflow',workflowId:'video',title:'下游',prompt:'拍摄 {{ref 1}}',values:{}},
  {key:'n3',kind:'workflow',workflowId:'textVideo',title:'独立',prompt:'静物',values:{}},
  {key:'n4',kind:'workflow',workflowId:'textVideo',title:'独立二',prompt:'窗边',values:{}},
]
const keyFor = message=>({itemId:'project',threadId:'conversation',runId:message.answer.workflowChainId})
const graph = {nodes,edges:[{source:'n1',target:'n2',port:'image',fields:['image_0']}]}
const scope = {focusId:'project',threadId:'conversation',canvasId:'原画布.json',connectionId:'original-frame',selectedNodeIds:['group'],
  message:'运行选中的工作流分组'}
const next = () => ({...scope,turnId:randomUUID()})
const response = data=>Response.json(data)

async function fixture(t) {
  const dir = await mkdtemp(join(tmpdir(),'workflow-chain-'))
  const store = new Store(dir)
  await store.mutate('',state=>{
    state.items = [{id:'project',title:'工作流测试'}]
    state.chat = []
  },{undoable:false})
  const directory = join(store.root,'toonflow','workspaces','project')
  await mkdir(join(directory,'assets'),{recursive:true})
  const state = {graph:structuredClone(graph),open:true,selected:['group'],accountId:1}
  let requested
  const canvas = {
    async canvasTarget(id,canvasId,_signal,connectionId) {
      assert.deepEqual([id,canvasId,connectionId],[scope.focusId,scope.canvasId,scope.connectionId])
      if (!state.open) throw new Error('原画布已关闭')
      return {directory,canvasId}
    },
    async call(tool,{nodeIds}) {
      assert.equal(tool,'workflowChainSnapshot')
      assert.deepEqual(nodeIds,state.selected)
      requested = structuredClone(state.graph)
      return {details:{graph:requested,bindings:Object.fromEntries(requested.nodes.map(({key})=>[key,
        key === 'n5' ? {nodeId:'reference',outputId:'image',value:'assets/cup.png'} : {nodeId:'node-' + key}]))}}
    },
  }
  const submitted = [], updated = [], uploads = [], polls = new Map()
  const rows = [initial,downstream,textVideo]
  const runner = new WorkflowRunner({store,catalog:()=>({id:state.accountId,workflows:{rows}}),key:async()=> 'fixture',
    detail:async id=>rows.find(row=>row.id === id),
    onSaved:(id,run,connectionId)=>updated.push({id,run,connectionId}),
    fetcher:async (url,options)=>{
      if (new URL(url).hostname === '127.0.0.1' && state.local) return state.local(new URL(url),options)
      if (url.endsWith('/autodl-comfyui/media')) {
        const content = await Array.fromAsync(options.body)
        uploads.push(Buffer.concat(content).toString())
        await state.uploadGate?.promise
        return response({path:'/autodl-comfyui/media/' + 'a'.repeat(48) + '.png'})
      }
      if (options.method === 'POST') {
        const id = 'task_' + (submitted.length+1)
        submitted.push({id,workflow:url.split('/').at(-1),...JSON.parse(options.body)})
        return response({task_id:id})
      }
      const task = url.match(/\/tasks\/(task_\d+)/)?.[1]
      assert.ok(task)
      if (!url.endsWith('/content')) return response({task_id:task,...polls.get(task)})
      const producer = submitted.find(row=>row.id === task)
      const image = producer.workflow === 'image'
      const mime = state.brokenArtifact ? 'text/plain' : image ? 'image/png' : 'video/mp4'
      return new Response(image ? 'exact-image-output' : 'exact-video-output',{headers:{'content-type':mime}})
    }})
  const engine = new WorkflowChains(store,canvas,runner)
  t.after(async ()=>{
    state.uploadGate?.resolve()
    engine.close()
    runner.stop()
    await Promise.allSettled([...engine.launching.values()].map(row=>row.promise))
    await engine.ticking
    await rm(dir,{recursive:true,force:true})
  })
  return {store,runner,engine,canvas,state,submitted,updated,uploads,polls,directory,rows}
}

const finish = kind=>({status:'SUCCESS',results:[{key:'output-1',type:kind}]})
async function settle(engine) {
  await engine.ticking
  await Promise.allSettled([...engine.launching.values()].map(row=>row.promise))
}
async function stepRows(engine,key) {
  return (await engine.status(key)).steps.map(step=>[step.key,step.status])
}

async function captureFollowup(store,engine,body) {
  const intent = workflowChainFollowupIntent(body.message)
  assert.ok(intent)
  const captured = await captureWorkflowChainFollowup(await store.read(),engine,body,intent)
  return {intent,captured,reply:()=>replyToWorkflowChainFollowup(store,engine,body,intent,captured)}
}

test('Agent composes a catalog-backed workflow group from the pinned selection and previews once before dispatch',async t=>{
  const {store,runner,engine,canvas,state,submitted,directory} = await fixture(t)
  state.local = async url=>{
    assert.equal(url.pathname,'/system_stats')
    return response({system:{comfyui_version:'fixture'}})
  }
  const local = await runner.importLocalWorkflow({name:'本机画稿',graph:{
    '1':{class_type:'LoadImage',inputs:{image:'cup.png'}},'2':{class_type:'SaveImage',inputs:{}},
  }})
  await writeFile(join(directory,'assets','cup.png'),'pinned cup')
  const sourceId = 'source-cup'
  const item = (await store.read()).items[0]
  const reference = await pinSelectedCanvasMedia(store,item,{directory,canvasId:scope.canvasId},[{
    id:sourceId,label:'白瓷杯',outputs:{photo:{dataType:'IMAGE',value:{url:'assets/cup.png'}}},
  }],undefined,{library:true,keepBinding:true})
  const capturedMedia = async()=>({canvasId:scope.canvasId,connectionId:scope.connectionId,storyboardMaterials:reference})
  let inserted, groupId, insertCount = 0
  canvas.call = async (tool,args)=>{
    if (tool === 'insertWorkflowTemplate') {
      insertCount++
      assert.deepEqual(args.externalInputs,[{key:'n4',nodeId:sourceId,outputId:'photo',expectedPath:'assets/cup.png'}])
      assert.equal(args.graph.nodes[1].workflowId,local.id)
      assert.deepEqual(args.graph.edges,[
        {source:'n2',port:'image',target:'n3',fields:['image_0']},
        {source:'n4',port:'image',target:'n2',fields:['ref_image']},
      ])
      inserted ||= structuredClone(args)
      assert.deepEqual(args,inserted)
      groupId = 'group-' + args.requestId
      return {details:{groupId,nodeIds:[groupId,'local-node','relay-node']}}
    }
    assert.equal(tool,'workflowChainSnapshot')
    assert.deepEqual(args.nodeIds,[groupId])
    return {details:{graph:inserted.graph,bindings:{n1:{nodeId:groupId},n2:{nodeId:'local-node'},
      n3:{nodeId:'relay-node'},n4:{nodeId:sourceId,outputId:'photo',value:'assets/cup.png'}}}}
  }
  assert.equal(workflowComposeIntent('如何编排工作流「本机画稿」→「参考生视频」？'),undefined)
  assert.ok(workflowComposeIntent('编排工作流「本机画稿」→「参考生视频」可以吗？').error)
  const wrongPort = {...next(),message:'编排工作流「本机画稿」 → 视频 → 「video」'}
  const impossible = await captureWorkflowComposition(runner,wrongPort,workflowComposeIntent(wrongPort.message),capturedMedia)
  await assert.rejects(replyToWorkflowComposition(engine,wrongPort,impossible),/没有可以接收/)
  assert.equal(inserted,undefined)
  const body = {...next(),message:'用选中的素材编排工作流「本机画稿」 → 图片 → 「video」（提示词「拍摄白瓷杯」，时长6秒）'}
  const capture = await captureWorkflowComposition(runner,body,workflowComposeIntent(body.message),capturedMedia)
  await assert.rejects(replyToWorkflowComposition(engine,{...body,connectionId:'other-frame'},capture),/画布已变化/)
  state.accountId = 2
  await assert.rejects(replyToWorkflowComposition(engine,body,capture),/账户已变化/)
  assert.equal(inserted,undefined)
  state.accountId = 1
  const result = await replyToWorkflowComposition(engine,body,capture)
  assert.equal(result.answer.receipts[0].nodeId,groupId)
  assert.equal((await replyToWorkflowComposition(engine,body,capture)).answer.id,result.answer.id)
  await assert.rejects(replyToWorkflowComposition(engine,{...body,threadId:'other-thread'},capture),/属于另一条对话/)
  assert.equal(insertCount,1)
  const card = await engine.status(keyFor(result))
  assert.deepEqual(card.steps.map(step=>step.status),['preview','preview'])
  assert.deepEqual(card.steps.map(step=>step.nodeId),['local-node','relay-node'])
  assert.equal(card.steps[1].prompt,'拍摄白瓷杯')
  assert.equal(card.steps[1].quote.seconds,6)
  assert.equal(card.steps[1].references[0].uploadToRelay,true)
  assert.equal(submitted.length,0)
})

test('workflow composition reserves the PNG-only input even when PNG was selected first',async t=>{
  const {store,runner,engine,canvas,rows,directory} = await fixture(t)
  rows.push({...initial,id:'mixed-inputs',fields:{...initial.fields,
    image_0:{type:'image',required:true,accept_types:['image/png','image/jpeg']},
    image_1:{type:'image',required:true,accept_types:['image/png']},
  }})
  const item = (await store.read()).items[0]
  const files = ['cup.png','cup.jpg']
  for (const file of files) await writeFile(join(directory,'assets',file),file)
  const selection = files.map(file=>({id:file,label:file,outputs:{photo:{dataType:'IMAGE',value:{url:'assets/' + file}}}}))
  const materials = await pinSelectedCanvasMedia(store,item,{directory,canvasId:scope.canvasId},selection,undefined,{library:true,keepBinding:true})
  const body = {...next(),message:'用选中的素材给第1步，编排工作流「mixed-inputs」（提示词「白瓷杯」） → 图片 → 「video」（提示词「窗边白瓷杯」）'}
  const captured = await captureWorkflowComposition(runner,body,workflowComposeIntent(body.message),async()=>
    ({canvasId:scope.canvasId,connectionId:scope.connectionId,storyboardMaterials:materials}))
  let inserted
  canvas.call = async (tool,args)=>{
    if (tool === 'insertWorkflowTemplate') {
      inserted = args
      return {details:{groupId:'group',nodeIds:['group','mixed-node','video-node']}}
    }
    assert.equal(tool,'workflowChainSnapshot')
    return {details:{graph:inserted.graph,bindings:{n1:{nodeId:'group'},n2:{nodeId:'mixed-node'},n3:{nodeId:'video-node'},
      n4:{nodeId:files[0],outputId:'photo',value:'assets/' + files[0]},n5:{nodeId:files[1],outputId:'photo',value:'assets/' + files[1]}}}}
  }
  const reply = await replyToWorkflowComposition(engine,body,captured)
  assert.deepEqual(inserted.graph.edges.slice(1),[
    {source:'n4',port:'image',target:'n2',fields:['image_1']},
    {source:'n5',port:'image',target:'n2',fields:['image_0']},
  ])
  assert.deepEqual((await engine.status(keyFor(reply))).steps.map(step=>step.status),['preview','preview'])
})

test('the Agent can choose real workflows from an ordinary request and repair incompatible inputs before writing',async t=>{
  const {store,runner,engine,canvas,rows,directory,submitted} = await fixture(t)
  const source = {id:'photo-node',label:'参考产品',outputs:{photo:{dataType:'IMAGE',value:{url:'assets/cup.png'}}}}
  const item = (await store.read()).items[0]
  await writeFile(join(directory,'assets','cup.png'),'pinned product')
  const materials = await pinSelectedCanvasMedia(store,item,{directory,canvasId:scope.canvasId},[source],undefined,{library:true,keepBinding:true})
  rows.push({...initial,id:'hero-frame',name:'生成商品首帧',fields:{...initial.fields,
    image_0:{type:'image',required:true,accept_types:['image/png']},
  }})
  const originalDetail = runner.detail
  runner.detail = async id=>{
    const spec = await originalDetail(id)
    return id === 'hero-frame' ? {...spec,outputKinds:['image']} : spec
  }
  const body = {...next(),selectedNodeIds:[source.id],selectedMediaOutputs:[{nodeId:source.id,outputs:[{outputId:'photo',dataType:'IMAGE',path:'assets/cup.png'}]}],
    message:'帮我搭建工作流，先基于这张产品图生成首帧，再把首帧做成 6 秒商品短片，先预览。'}
  const intent = workflowComposeIntent(body.message)
  assert.equal(intent.automatic,true)
  assert.equal(intent.selection,true)
  assert.equal(workflowComposeIntent('怎么用选中的图片做成一个工作流？'),undefined)
  assert.equal(workflowComposeIntent('我不想自动搭建工作流，先用选中的图片生成首帧。'),undefined)
  assert.equal(workflowComposeIntent('帮我搭建工作流，先生成首帧，再把首帧变成短片。先给我方案，不要在画布上创建节点。').readOnly,true)
  assert.equal(workflowComposeIntent('帮我搭建工作流，先生成首帧，再把首帧做成 6 秒短片。不要用这张产品图。').selection,false)
  assert.equal(workflowComposeIntent('帮我把选中的图片做成一个工作流：先生成首帧，再把首帧转成 6 秒短片。').selection,true)
  assert.equal(workflowComposeIntent('帮我搭建工作流，先用已选的两张产品图生成首帧，再把首帧做成 6 秒短片。').selection,true)
  assert.equal(workflowComposeIntent('帮我保存选中分组为工作流模板「广告」'),undefined)
  const captured = await captureWorkflowComposition(runner,body,intent,async()=>
    ({canvasId:scope.canvasId,connectionId:scope.connectionId,storyboardMaterials:materials}))
  let inserted
  canvas.call = async (tool,args)=>{
    if (tool === 'insertWorkflowTemplate') {
      assert.equal(inserted,undefined)
      inserted = args
      return {details:{groupId:'group',nodeIds:['group','image-node','video-node']}}
    }
    assert.equal(tool,'workflowChainSnapshot')
    return {details:{graph:inserted.graph,bindings:{n1:{nodeId:'group'},n2:{nodeId:'image-node'},n3:{nodeId:'video-node'},
      n4:{nodeId:source.id,outputId:'photo',value:'assets/cup.png'}}}}
  }
  const model = answer=>async()=>({text:JSON.stringify(answer)})
  await assert.rejects(replyToWorkflowComposition(engine,body,captured,undefined,model({stages:[{id:'invented'},{id:'video',from:'image'}]})),/目录里没有/)
  await assert.rejects(replyToWorkflowComposition(engine,body,captured,undefined,model({stages:[{id:'hero-frame'},{id:'hero-frame',from:'image'}]})),/不产出所需的视频/)
  const plan = {...body,turnId:randomUUID(),message:body.message + '只给方案，不要在画布上创建节点。'}
  const readOnly = await captureWorkflowComposition(runner,plan,workflowComposeIntent(plan.message),async()=>
    ({canvasId:scope.canvasId,connectionId:scope.connectionId,storyboardMaterials:materials}))
  const answer = await replyToWorkflowComposition(engine,plan,readOnly,undefined,model({selectionStep:1,stages:[
    {id:'hero-frame',prompt:'保持商品外观'},{id:'video',from:'image',prompt:'缓慢推进镜头'},
  ]}))
  assert.match(answer.answer.text,/工作流方案/)
  assert.equal(answer.answer.workflowChainId,undefined)
  assert.equal(inserted,undefined)
  const calls = []
  const result = await replyToWorkflowComposition(engine,body,captured,undefined,async({user})=>{
    const request = JSON.parse(user)
    calls.push(request)
    assert.deepEqual(request.materials,[{kind:'image',format:'image/png'}])
    assert.equal(user.includes('assets/cup.png'),false)
    assert.deepEqual(request.deliverable,{kind:'video',duration:6})
    assert.ok(request.catalog.some(row=>row.id==='hero-frame' && row.outputs.includes('image')))
    assert.equal(inserted,undefined)
    const invalidPort = calls.length === 1
    if (!invalidPort) {
      assert.match(request.validationError,/没有可以接收/)
      assert.ok(request.checkedInputs.some(row=>row.id==='video' && row.inputs.some(input=>input.name==='image_0')))
    }
    return {text:JSON.stringify({selectionStep:1,stages:[{id:'hero-frame',prompt:'保持商品外观'},
      {id:'video',from:invalidPort ? 'video' : 'image',prompt:'缓慢推进镜头'}]})}
  })
  assert.equal(calls.length,2)
  const task = await engine.status(keyFor(result))
  assert.deepEqual(task.steps.map(step=>[step.nodeId,step.status]),[['image-node','preview'],['video-node','preview']])
  assert.equal(task.steps[1].quote.seconds,6)
  assert.deepEqual(inserted.externalInputs,[{key:'n4',nodeId:source.id,outputId:'photo',expectedPath:'assets/cup.png'}])
  assert.deepEqual(result.state.chat.find(row=>row.role === 'user' && row.turnId === body.turnId).resend.selectedMediaOutputs,body.selectedMediaOutputs)
  assert.equal(submitted.length,0)
})

test('confirmed chain uses exact pinned upstream output, shares project slots and recovers task associations', async t=>{
  const {store,runner,engine,canvas,state,submitted,updated,uploads,polls} = await fixture(t)
  const body = next()
  assert.ok(workflowChainIntent(body.message))
  assert.ok(workflowChainIntent('把所选 ComfyUI 工作流节点按连线运行'))
  assert.equal(workflowChainIntent('运行选中的工作流节点'),false)
  const result = await engine.reply(body,await engine.capture(body))
  const key = keyFor(result)
  assert.equal((await engine.reply(body,await engine.capture(body))).answer.workflowChainId,key.runId)
  const draft = await engine.status(key)
  assert.equal(draft.steps[1].prompt,'拍摄 <Picture 1>')
  assert.equal(draft.steps[1].quote.seconds,5)
  assert.equal(draft.steps[1].references[0].upstream,'n1')
  assert.equal(submitted.length,0)
  await assert.rejects(engine.status({...key,threadId:'unrelated'}),/找不到/)
  state.graph.nodes[1].prompt = '已编辑'
  await assert.rejects(engine.action({...key,version:1,action:'confirm'}),/配置或参考版本已变化/)
  state.graph.nodes[1].prompt = nodes[1].prompt
  const confirmation = {...key,version:1,action:'confirm'}
  const confirms = await Promise.allSettled([engine.action(confirmation),engine.action(confirmation)])
  assert.equal(confirms.filter(row=>row.status === 'fulfilled').length,1)
  state.open = false
  await settle(engine)
  assert.deepEqual(submitted.map(row=>row.workflow),['image','textVideo'])
  await store.mutate('',state=>{
    const old = state.items[0].workflowChains[0]
    old.accountId = 1
    for (const step of old.steps) delete step.accountId
  },{undoable:false})
  const restore = new WorkflowChains(store,canvas,runner)
  t.after(()=>restore.close())
  await restore.tick()
  assert.deepEqual(await stepRows(restore,key),[['n1','running'],['n2','waiting'],['n3','running'],['n4','waiting']])
  const item = (await store.read()).items[0]
  const upstream = item.workflowRuns.find(row=>row.nodeId === 'node-n1')
  assert.ok(updated.some(({run,connectionId})=>run.status === 'submitting' && run.requestId === upstream.requestId && connectionId === scope.connectionId))
  polls.set(upstream.taskId,finish('image'))
  await runner.status(item.id,upstream.requestId)
  await restore.tick()
  await settle(restore)
  assert.deepEqual(uploads,['exact-image-output'])
  assert.equal(submitted.length,3)
  assert.equal(submitted[2].inputs.prompt,'拍摄 <Picture 1>')
  const running = (await store.read()).items[0].workflowRuns.find(row=>row.nodeId === 'node-n2')
  assert.equal(running.canvasId,scope.canvasId)
  polls.set(running.taskId,{status:'FAILURE',error:{message:'参考素材无法解码'}})
  await runner.status(item.id,running.requestId)
  await restore.tick()
  await settle(restore)
  let card = await restore.status(key)
  assert.equal(card.steps[1].status,'failed')
  assert.equal(card.steps[1].error,'参考素材无法解码')
  const concurrent = (await store.read()).items[0].workflowRuns.filter(row=>row.status === 'queued')
  for (const row of concurrent) {
    polls.set(row.taskId,finish('video'))
    await runner.status(item.id,row.requestId)
  }
  await restore.tick()
  card = await restore.status(key)
  await restore.action({...key,version:card.version,action:'retry',stepKey:'n2'})
  await settle(restore)
  const retry = (await store.read()).items[0].workflowRuns.filter(row=>row.nodeId === 'node-n2').at(-1)
  assert.notEqual(retry.requestId,running.requestId)
  assert.equal(submitted.filter(row=>row.workflow === 'image').length,1)
  assert.deepEqual(uploads,['exact-image-output','exact-image-output'])
  polls.set(retry.taskId,finish('video'))
  await runner.status(item.id,retry.requestId)
  await restore.tick()
  card = await restore.status(key)
  assert.equal(card.steps[1].status,'completed')
  assert.equal(await readFile(join(store.filesDir,card.steps[1].outputs[0].id),'utf8'),'exact-video-output')
})

test('mixed workflow chains move exact files both ways, keep confirmed relay scope and resume local work independently', async t=>{
  const {store,runner,engine,canvas,state,submitted,uploads,polls,updated} = await fixture(t)
  const localSubmissions = new Map(), localResults = new Set(), localUploads = []
  state.local = async (url,options)=>{
    assert.equal(url.port,'8188')
    if (url.pathname === '/system_stats') return response({system:{comfyui_version:'fixture'}})
    if (url.pathname === '/upload/image') {
      const asset = options.body.get('image')
      localUploads.push(await asset.text())
      return response({name:asset.name,subfolder:'deepoperation',type:'input'})
    }
    if (url.pathname === '/prompt') {
      const {prompt,prompt_id} = JSON.parse(options.body)
      localSubmissions.set(prompt_id,prompt)
      return response({prompt_id})
    }
    if (url.pathname.startsWith('/history/')) {
      const id = url.pathname.split('/').at(-1)
      if (!localResults.has(id)) return response({})
      const video = localSubmissions.get(id)['3'].class_type === 'SaveVideo'
      return response({[id]:{status:{completed:true},outputs:{'3':{
        [video ? 'videos' : 'images']:[{filename:video ? 'local.mp4' : 'local.png',type:'output'}],
      }}}})
    }
    if (url.pathname === '/queue') return response({queue_running:[...localSubmissions.keys()].map(id=>[0,id]),queue_pending:[]})
    assert.equal(url.pathname,'/view')
    const video = url.searchParams.get('filename') === 'local.mp4'
    return new Response(video ? 'exact-local-video' : 'exact-local-image',{headers:{'content-type':video ? 'video/mp4' : 'image/png'}})
  }
  const addLocal = async (name,loader,outputsVideo)=>{
    const graph = {'1':{class_type:'CLIPTextEncode',inputs:{text:'默认提示'}},
      '3':{class_type:outputsVideo ? 'SaveVideo' : 'SaveImage',inputs:{}}}
    if (loader) graph['2'] = loader
    return (await runner.importLocalWorkflow({name,graph})).id
  }
  const image = await addLocal('本机画稿')
  const edit = await addLocal('本机后期',{class_type:'LoadVideo',inputs:{file:'prior.mp4'}},true)
  const localBranch = await addLocal('本机校色',{class_type:'LoadImage',inputs:{image:'prior.png'}})
  state.graph = {nodes:[
    {...nodes[0],workflowId:image,prompt:''},
    nodes[1],
    {...nodes[2],workflowId:edit},
    {...nodes[3],workflowId:localBranch},
  ],edges:[...graph.edges,{source:'n2',target:'n3',port:'video',fields:['ref_video']},
    {source:'n1',target:'n4',port:'image',fields:['ref_image']}]}
  const body = next()
  const key = keyFor(await engine.reply(body,await engine.capture(body)))
  let card = await engine.status(key)
  assert.deepEqual(card.steps.map(step=>step.quote.kind),['local_comfyui','minimax_h3','local_comfyui','local_comfyui'])
  assert.equal(card.steps[1].references[0].uploadToRelay,true)
  assert.equal(card.steps[2].references[0].uploadToRelay,undefined)
  const confirm = {...key,version:card.version,action:'confirm'}
  state.accountId = 2
  await assert.rejects(engine.action(confirm),/账户已变化/)
  assert.equal(localSubmissions.size,0)
  state.accountId = 1
  await engine.action(confirm)
  await settle(engine)
  const runFor = async node=>(await store.read()).items[0].workflowRuns?.findLast(row=>row.nodeId === 'node-' + node)
  const upstream = await runFor('n1')
  assert.equal(localSubmissions.get(upstream.taskId)['1'].inputs.text,'')
  state.open = false
  state.accountId = 2
  localResults.add(upstream.taskId)
  const first = await runner.status('project',upstream.requestId)
  assert.equal(first.outputs[0].kind,'image')
  const restored = new WorkflowChains(store,canvas,runner)
  t.after(async()=>{restored.close(); await settle(restored)})
  await restored.tick()
  await settle(restored)
  card = await restored.status(key)
  assert.deepEqual(card.steps.map(step=>[step.status,step.accountMismatch]),[
    ['completed',false],['waiting',true],['waiting',false],['running',false],
  ])
  assert.deepEqual(localUploads,['exact-local-image'])
  assert.equal(submitted.length,0)
  const branch = await runFor('n4')
  localResults.add(branch.taskId)
  await runner.status('project',branch.requestId)
  state.accountId = 1
  await restored.tick()
  await settle(restored)
  assert.deepEqual(uploads,['exact-local-image'])
  const relay = await runFor('n2')
  assert.equal(relay.accountId,1)
  assert.equal(relay.canvasId,scope.canvasId)
  assert.equal(submitted.length,1)
  polls.set(relay.taskId,finish('video'))
  const relayReceipt = await runner.status('project',relay.requestId)
  await restored.tick()
  await settle(restored)
  assert.deepEqual(localUploads,['exact-local-image','exact-video-output'])
  const post = await runFor('n3')
  localResults.add(post.taskId)
  const localReceipt = await runner.status('project',post.requestId)
  await restored.tick()
  assert.ok(updated.some(({run})=>run.requestId === post.requestId && run.nodeId === 'node-n3' && run.status === 'completed'))
  assert.deepEqual((await restored.status(key)).steps.map(step=>step.status),Array(4).fill('completed'))

  state.open = true
  let group
  const baseCall = canvas.call
  canvas.call = async (name,args,target)=>{
    if (name !== 'groupTimeline') return baseCall(name,args,target)
    group = args
    return {details:{groupId:args.groupId,count:args.sources.length,open:args.open}}
  }
  canvas.importCreativeMedia = async (_target,src)=>({path:'deepoperation/' + src.split('/').at(-1),mimeType:'video/mp4'})
  card = await restored.status(key)
  await restored.action({...key,version:card.version,action:'group',canvasId:scope.canvasId,connectionId:scope.connectionId})
  assert.deepEqual(group.sources.map(source=>source.path),
    [relayReceipt.outputs[0].id,localReceipt.outputs[0].id].map(file=>'deepoperation/' + file))
  assert.equal(group.open,true)
  assert.equal(localSubmissions.size,3)
})

test('stopping during upload pauses later dispatch and a changed local source invalidates the preview', async t=>{
  const {engine,state,submitted,uploads,directory} = await fixture(t)
  const source = join(directory,'assets','cup.png')
  await writeFile(source,'reference 1')
  state.graph = {nodes:[nodes[1],{key:'n5',kind:'image',title:'参考图'}],
    edges:[{source:'n5',target:'n2',port:'image',fields:['image_0']}]}
  const first = next()
  const preview = keyFor(await engine.reply(first,await engine.capture(first)))
  await writeFile(source,'reference 2 updated')
  await assert.rejects(engine.action({...preview,version:1,action:'confirm'}),/参考版本已变化/)
  const second = next()
  const key = keyFor(await engine.reply(second,await engine.capture(second)))
  assert.equal((await engine.status(key)).steps[0].references[0].uploadToRelay,true)
  state.uploadGate = Promise.withResolvers()
  await engine.action({...key,version:1,action:'confirm'})
  await engine.ticking
  for (let i=0; !uploads.length && i<50; i++) await new Promise(resolve=>setTimeout(resolve,10))
  assert.deepEqual(uploads,['reference 2 updated'])
  const current = await engine.status(key)
  assert.equal(current.steps[0].status,'submitting')
  await engine.action({...key,version:current.version,action:'stop'})
  state.uploadGate.resolve()
  await settle(engine)
  assert.equal(submitted.length,0)
  const paused = await engine.status(key)
  assert.equal(paused.steps[0].status,'paused')
  await writeFile(source,'reference 3 after approval')
  state.open = false
  await engine.action({...key,version:paused.version,action:'resume'})
  await settle(engine)
  assert.equal(submitted.length,1)
  assert.deepEqual(uploads,['reference 2 updated','reference 2 updated'])
})

test('a completed supplier task with an invalid file only retries retrieval under the original request', async t=>{
  const {engine,state,store,submitted,runner,polls} = await fixture(t)
  state.graph = {nodes:[nodes[0]],edges:[]}
  const body = next()
  const key = keyFor(await engine.reply(body,await engine.capture(body)))
  await engine.action({...key,version:1,action:'confirm'})
  await settle(engine)
  const task = (await store.read()).items[0].workflowRuns[0]
  polls.set(task.taskId,finish('image'))
  state.brokenArtifact = true
  await runner.status('project',task.requestId)
  await engine.tick()
  const failed = await engine.status(key)
  assert.equal(failed.steps[0].failureStage,'delivery')
  assert.match(failed.steps[0].error,/格式不匹配/)
  await assert.rejects(engine.action({...key,version:failed.version,action:'retry',stepKey:'n1'}),/状态|变化/)
  state.brokenArtifact = false
  await engine.action({...key,version:failed.version,action:'recheck',stepKey:'n1'})
  await runner.status('project',task.requestId)
  await engine.tick()
  assert.equal((await engine.status(key)).steps[0].status,'completed')
  assert.equal(submitted.length,1)
})

test('FreeCut delivery opens partial results and updates the same group in confirmed order with the original output versions', async t=>{
  const {engine,state,store,canvas,runner,polls,submitted} = await fixture(t)
  state.graph = {nodes:[nodes[2],nodes[3]],edges:[]}
  const originalCall = canvas.call
  let group
  const versions = new Map()
  canvas.call = async (tool,args,target)=>{
    if (tool === 'findCanvasNodes') return {details:{nodes:group ? [{id:group.groupId}] : []}}
    if (tool !== 'groupTimeline') return originalCall(tool,args,target)
    if (args.action === 'read') {
      assert.equal(args.groupId,group.groupId)
      return {details:{groupId:group.groupId,open:true}}
    }
    const manualEdit = group?.manualEdit
    group = {...args,manualEdit}
    return {details:{groupId:args.groupId,count:args.sources.length,open:args.open}}
  }
  canvas.importCreativeMedia = async (_target,src,kind,asset)=>{
    assert.equal(kind,'video')
    assert.ok(asset)
    const filename = src.split('/').at(-1)
    assert.equal(await readFile(join(store.filesDir,filename),'utf8'),'exact-video-output')
    versions.set(filename,src)
    return {path:'deepoperation/' + filename,mimeType:'video/mp4'}
  }
  const body = next()
  const key = keyFor(await engine.reply(body,await engine.capture(body)))
  await engine.action({...key,version:1,action:'confirm'})
  await settle(engine)
  const first = (await store.read()).items[0].workflowRuns.find(row=>row.nodeId === 'node-n3')
  const second = (await store.read()).items[0].workflowRuns.find(row=>row.nodeId === 'node-n4')
  polls.set(second.taskId,{status:'SUCCESS',results:[{key:'output-1',type:'video'},{key:'output-2',type:'video'}]})
  const secondResult = await runner.status('project',second.requestId)
  await engine.tick()
  const partial = await engine.status(key)
  const open = {...key,version:partial.version,action:'group',canvasId:scope.canvasId,connectionId:scope.connectionId}
  await assert.rejects(engine.action({...open,canvasId:'其他画布.json'}),/本批工作流所在画布/)
  const partialGroup = await engine.action(open)
  assert.equal(group.open,true)
  const secondKeys = secondResult.outputs.map((output,index)=>`${key.runId}/${101+index}/${second.requestId}-${output.id}`)
  assert.deepEqual(group.sources.map(source=>source.key),secondKeys)
  assert.equal(group.sources[0].path,'deepoperation/' + secondResult.outputs[0].id)
  group.manualEdit = '保留剪辑稿'
  // Match a different completed job on the same node only by its request, never its display version.
  const historical = {...secondResult,requestId:'older-version',outputs:[{...secondResult.outputs[0],src:'media-desk/files/older.mp4'}]}
  await store.mutate('',draft=>draft.items[0].workflowRuns.unshift(historical),{undoable:false})
  canvas.ready = true
  polls.set(first.taskId,finish('video'))
  const firstResult = await runner.status('project',first.requestId)
  await engine.tick()
  await engine.groupWorkers.get(key.runId)
  const completed = await engine.status(key)
  assert.equal(completed.editGroup.id,partialGroup.editGroup.id)
  assert.equal(group.manualEdit,'保留剪辑稿')
  assert.equal(group.open,false)
  const expected = [`${key.runId}/1/${first.requestId}-${firstResult.outputs[0].id}`,...secondKeys]
  assert.deepEqual(group.sources.map(source=>source.key),expected)
  assert.deepEqual([...versions.keys()],[...secondResult.outputs.map(row=>row.id),firstResult.outputs[0].id])
  group = undefined
  const reopened = await engine.action(open)
  assert.equal(reopened.editGroup.id,completed.editGroup.id)
  assert.equal(group.open,true)
  assert.deepEqual(group.sources.map(source=>source.key),expected)
  assert.equal(submitted.length,2)
})

test('chat retries a failed workflow only after changed canvas parameters are previewed and approved', async t=>{
  const {engine,state,store,runner,polls,submitted} = await fixture(t)
  state.graph.nodes = state.graph.nodes.slice(0,2)
  const request = next()
  const key = keyFor(await engine.reply(request,await engine.capture(request)))
  await engine.action({...key,version:1,action:'confirm'})
  await settle(engine)
  const upstream = (await store.read()).items[0].workflowRuns[0]
  polls.set(upstream.taskId,finish('image'))
  await runner.status('project',upstream.requestId)
  await engine.tick()
  await settle(engine)
  const down = (await store.read()).items[0].workflowRuns[1]
  polls.set(down.taskId,{status:'FAILURE',error:{message:'指定尺寸无法处理'}})
  await runner.status('project',down.requestId)
  await engine.tick()
  const read = await captureFollowup(store,engine,{...next(),message:'为什么第2步工作流失败了？'})
  assert.match((await read.reply()).answer.text,/指定尺寸无法处理/)
  const question = await captureFollowup(store,engine,{...next(),message:'能不能重试第2步工作流？'})
  assert.equal(question.intent.action,'inspect')
  await question.reply()
  assert.equal(submitted.length,2)
  state.graph.nodes[1].values.duration = 8
  const repairBody = {...next(),message:'用画布最新配置重试第2步工作流'}
  const repair = await captureFollowup(store,engine,repairBody)
  state.graph.nodes[1].values.duration = 12
  const preview = await repair.reply()
  assert.equal(preview.answer.workflowChainFollowupId,key.runId)
  let current = await engine.status(key)
  assert.equal(current.repair.steps[0].quote.seconds,8)
  assert.equal(current.steps[1].quote.seconds,5)
  assert.equal(submitted.length,2)
  const approvalBody = {...next(),message:'确认重试这批工作流'}
  const approved = await captureFollowup(store,engine,approvalBody)
  const applied = await approved.reply()
  await settle(engine)
  assert.match(applied.answer.text,/已确认重试方案/)
  assert.equal(submitted.length,3)
  assert.equal(submitted[2].inputs.duration,8)
  assert.equal(submitted.filter(row=>row.workflow === 'image').length,1)
  const item = (await store.read()).items[0]
  assert.equal(item.workflowRuns.find(row=>row.requestId === down.requestId).status,'failed')
  assert.equal(item.workflowRuns.at(-1).nodeId,down.nodeId)
  assert.equal((await approved.reply()).answer.id,applied.answer.id)
  current = await engine.status(key)
  assert.equal(current.repair,undefined)
  assert.equal(current.steps[0].status,'completed')

  const secondAttempt = item.workflowRuns.at(-1)
  polls.set(secondAttempt.taskId,{status:'FAILURE',error:{message:'另一条失败原因'}})
  await runner.status('project',secondAttempt.requestId)
  await engine.tick()
  const newProposal = await captureFollowup(store,engine,{...next(),message:'重试第2步工作流'})
  await newProposal.reply()
  await store.mutate('',draft=>{ draft.chat = draft.chat.filter(row=>row.turnId !== approvalBody.turnId) },{undoable:false})
  const replay = await captureFollowup(store,engine,approvalBody)
  assert.notEqual(replay.captured.repairId,approved.captured.repairId)
  await assert.rejects(replay.reply(),/已经处理/)
  assert.equal(submitted.length,3)

  let localPayload
  state.local = async (url,options)=>{
    if (url.pathname === '/system_stats') return response({system:{comfyui_version:'fixture'}})
    if (url.pathname === '/upload/image') {
      assert.equal(await options.body.get('image').text(),'exact-image-output')
      return response({name:'pinned.png',subfolder:'deepoperation',type:'input'})
    }
    assert.equal(url.pathname,'/prompt')
    localPayload = JSON.parse(options.body)
    return response({prompt_id:localPayload.prompt_id})
  }
  const local = await runner.importLocalWorkflow({name:'本机参考生成',graph:{
    '1':{class_type:'CLIPTextEncode',inputs:{text:''}},
    '2':{class_type:'LoadImage',inputs:{image:'input.png'}},
    '3':{class_type:'SaveVideo',inputs:{}},
  }})
  state.graph.nodes[1].workflowId = local.id
  state.graph.nodes[1].values = {}
  state.graph.edges[0].fields = ['ref_image']
  const swap = await captureFollowup(store,engine,{...next(),message:'用画布最新配置重试第2步工作流'})
  await swap.reply()
  const swappedPreview = await engine.status(key)
  assert.equal(swappedPreview.repair.steps[0].quote.kind,'local_comfyui')
  assert.equal(swappedPreview.repair.steps[0].references[0].uploadToRelay,undefined)
  assert.equal(localPayload,undefined)
  const applySwap = await captureFollowup(store,engine,{...next(),message:'确认重试这批工作流'})
  await applySwap.reply()
  await settle(engine)
  assert.equal(localPayload.prompt['2'].inputs.image,'deepoperation/pinned.png')
  assert.equal(submitted.length,3)
  const saved = (await store.read()).items[0].workflowChains[0]
  assert.equal(saved.steps[0].requestId,upstream.requestId)
  assert.equal(saved.steps[1].accountId,local.accountId)
  assert.notEqual(saved.steps[1].requestId,secondAttempt.requestId)
})

test('a queued follow-up is pinned before a newer batch or canvas can change its target', async t=>{
  const {engine,state,store,submitted} = await fixture(t)
  state.graph.nodes = state.graph.nodes.slice(0,2)
  const first = next()
  const firstKey = keyFor(await engine.reply(first,await engine.capture(first)))
  const command = await captureFollowup(store,engine,{...next(),message:'查看这批工作流状态'})
  state.graph.nodes[0].title = '新的第一步'
  const second = next()
  const secondKey = keyFor(await engine.reply(second,await engine.capture(second)))
  assert.notEqual(firstKey.runId,secondKey.runId)
  assert.equal((await command.reply()).answer.workflowChainFollowupId,firstKey.runId)
  const ambiguous = await captureFollowup(store,engine,{...next(),message:'查看第1步工作流状态'})
  assert.match(ambiguous.captured.error,/多批匹配/)
  const offCanvas = await captureFollowup(store,engine,{...next(),canvasId:'另一张画布.json',message:'暂停这批工作流'})
  assert.match(offCanvas.captured.error,/没有匹配/)
  assert.equal(submitted.length,0)
})

test('queued message edits rebind workflow scope and cannot reuse another intent capture', async t=>{
  const {engine,state,store} = await fixture(t)
  state.graph.nodes = state.graph.nodes.slice(0,2)
  const first = next()
  const firstKey = keyFor(await engine.reply(first,await engine.capture(first)))
  const body = {...next(),message:'查看这批工作流状态'}
  const initialCapture = await captureFollowup(store,engine,body)
  assert.equal(initialCapture.captured.runId,firstKey.runId)
  const queue = new ProjectTurnQueue()
  const gate = Promise.withResolvers()
  const active = queue.submit('project',next(),()=>gate.promise)
  t.after(()=>gate.resolve())
  const followup = queue.submit('project',body,(_signal,_parent,job)=>
    replyToWorkflowChainFollowup(store,engine,job.body,workflowChainFollowupIntent(job.body.message),
      job.selectionOverride?.selection || initialCapture.captured))
  const second = next()
  const secondKey = keyFor(await engine.reply(second,await engine.capture(second)))
  const edited = '为什么这批工作流失败了？'
  await assert.rejects(replyToWorkflowChainFollowup(store,engine,{...body,message:edited},workflowChainFollowupIntent(edited),
    initialCapture.captured),/缺少匹配/)
  await queue.update('project',{turnId:body.turnId,threadId:body.threadId,action:'edit',expectedText:body.message,message:edited},
    async()=>[],async(pending,message)=>{
      const {captured} = await captureFollowup(store,engine,{...pending,message})
      return {selection:captured}
    })
  gate.resolve()
  await active
  assert.equal((await followup).answer.workflowChainFollowupId,secondKey.runId)
})

test('a selected subgroup targets its own descendants and price questions cannot dispatch workflow tools', async t=>{
  const {engine,state,store} = await fixture(t)
  state.graph = {nodes:[{key:'n6',kind:'group',title:'甲'},{key:'n7',kind:'group',title:'乙'},
    {...nodes[2],parent:'n6'},{...nodes[3],parent:'n7'}],edges:[]}
  state.selected = ['node-n6','node-n7']
  const body = {...next(),selectedNodeIds:state.selected}
  await engine.reply(body,await engine.capture(body))
  const inspect = await captureFollowup(store,engine,{...next(),selectedNodeIds:['node-n6'],message:'查看选中的工作流分组状态'})
  assert.deepEqual(inspect.captured.targets.map(target=>target.key),['n3'])
  const mixed = await captureFollowup(store,engine,{...next(),selectedNodeIds:['node-n6','node-n4'],message:'查看选中的工作流状态'})
  assert.deepEqual(mixed.captured.targets.map(target=>target.key),['n3','n4'])
  for (const prompt of ['再次运行当前选中的工作流会扣多少钱？','运行这批工作流要花多少钱？',
    '工作流运行的时候会扣费吗','这批工作流能跑出多长的视频？','把失败的当前工作流时长改为8秒并重新运行']) {
    assert.throws(()=>checkCanvasIntent(prompt,'startWorkflow'),/仅查询|再确认运行/)
  }
  assert.doesNotThrow(()=>checkCanvasIntent('运行选中的 ComfyUI 工作流节点','startWorkflow'))
  assert.throws(()=>checkCanvasIntent('运行工作流生成视频会扣费吗','nodeTools',{name:'node:generateVideo'}),/仅查询/)
})
