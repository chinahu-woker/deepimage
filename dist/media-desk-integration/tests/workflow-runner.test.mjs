import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Store } from '../media-desk/src/store.js'
import { WorkflowRunner } from '../media-desk/src/workflow-runner.js'
import { runCanvasAgent } from '../media-desk/src/canvas-agent.js'
import { CreativeRuns } from '../media-desk/src/creativeRuns.js'
import { createCreativeVideoTools } from '../media-desk/src/creativeVideoTools.js'
import { matchWorkflowRoute } from '../media-desk/src/creative-video-route.js'
import { Toonflow } from '../media-desk/src/toonflow.js'
import { StudioCanvasRuntime } from '../media-desk/src/studio/canvas-runtime.js'
import { StudioCanvasChannel } from '../media-desk/src/studio/canvas-channel.js'
import { projectMedia } from '../media-desk/src/project-board.js'
import { fetchWorkflowDetail, validateInputs, workflowQuote } from '../src/comfyui.js'

const row = { id:'text-video', name:'文生视频', available:true, kind:'minimax_h3', rates:[{ resolution:'480p', price:40, off_peak_price:30 }],
  fields:{ prompt:{type:'prompt',required:true},resolution:{type:'enum',default:'480p竖',options:['480p竖']},duration:{type:'integer',min:1,max:15,default:1} } }
const base = { id:'project', requestId:'req1', workflowId:row.id, inputs:{prompt:'车站'} }
test('workflow details use the provider output example to describe actual media types',async t=>{
  t.mock.method(globalThis,'fetch',async()=>Response.json({code:'Success',data:{uuid:'provider-example',name:'配音演示',price_type:'audio_sec_cost',
    billing_config:{audio_sec_cost:{price:3}},input_rules:{prompt_text:{type:'string',required:true}},
    output_example:JSON.stringify({data:{results:[{type:'audio',url:'https://example.invalid/example.wav'},{type:'audio'},{type:'json'}]}}),
  }}))
  const spec = await fetchWorkflowDetail('provider-example')
  assert.deepEqual(spec.outputKinds,['audio'])
  assert.equal(JSON.stringify(spec).includes('example.wav'),false)
})

test('submit once, resume on account return, import the playable result and reuse the same board asset', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'deepoperation-workflow-'))
  t.after(() => rm(dir, {recursive:true, force:true}))
  const store = new Store(dir)
  await store.mutate('', s => { s.items.push({ id:'project', title:'测试' }) }, {undoable:false})
  let posts = 0, imports = 0, account = 1
  const submitting = Promise.withResolvers()
  const accepted = Promise.withResolvers()
  t.after(() => accepted.resolve())
  const scope = { canvasId:'剪辑/画布.json', nodeId:'workflow-node' }
  const task = { ...base, ...scope, connectionId:'origin-frame' }
  await store.mutate('',state=>{
    state.items.find(item=>item.id===base.id).creativeRuns=[{stage:'execute',canvasId:scope.canvasId,steps:[
      {number:1,status:'queued',bound:true,recipe:{kind:'workflow'},nodeId:scope.nodeId,requestId:task.requestId},
    ]}]
  },{undoable:false})
  const runner = new WorkflowRunner({store, catalog:()=>({id:account, workflows:{rows:[row]}}), key:async()=> 'fixture', detail:async()=>row,
    onSaved:(_id, run, connectionId)=>{
      if (run.status === 'submitting') submitting.resolve({requestId:run.requestId,connectionId})
      if (run.status !== 'completed') return
      assert.equal(run.canvasId, scope.canvasId)
      assert.equal(run.nodeId, scope.nodeId)
      assert.equal(connectionId, task.connectionId)
      imports++
    },
    fetcher:async (url, options) => {
      if (options.method === 'POST') {
        assert.match(url,/\/v2\/workflows\/text-video$/); posts++
        assert.equal(JSON.parse(options.body).quote.seconds,1)
        await accepted.promise
        return Response.json({task_id:'task_fixture'})
      }
      if (url.endsWith('/tasks/task_fixture')) return Response.json({task_id:'task_fixture',status:'SUCCESS',results:[{key:'output-1',type:'video',url:'https://external.invalid/file'}]})
      assert.equal(url,'https://token.aikna.cn/v1/tasks/task_fixture/artifacts/output-1/content')
      return new Response('mp4fixture', {headers:{'content-type':'video/mp4'}})
    } })
  t.after(()=>runner.stop())
  const staleQuote = {...workflowQuote(row,validateInputs(row.fields,task.inputs)),peak:999}
  await assert.rejects(runner.start({...task,expectedQuote:staleQuote}),/计费已变化/)
  await assert.rejects(runner.start({...task,requestId:'manual-run'}),/已有 Agent 任务/)
  assert.equal(posts,0)
  assert.deepEqual(await runner.history(task.id),[])
  const requests = Promise.all([runner.start(task), runner.start(task)])
  assert.deepEqual(await submitting.promise,{requestId:task.requestId,connectionId:task.connectionId})
  const submittingRun = (await runner.history(task.id))[0]
  assert.equal(submittingRun.status,'submitting')
  const configuration = [{field:'prompt',value:'车站'}, {field:'resolution',value:'480p竖'}, {field:'duration',value:1}]
  assert.deepEqual(submittingRun.configuration,configuration)
  accepted.resolve()
  const started = await requests
  assert.equal(posts,1); assert.ok(started.some(r=>r.status==='queued'))
  await assert.rejects(runner.start({...task,inputs:{prompt:'另一个'}}),/其他任务/)
  await assert.rejects(runner.start({...task,nodeId:'different-node'}),/其他任务/)
  await assert.rejects(runner.start({...task,requestId:'another'}),/已有 Agent 任务/)
  await assert.rejects(runner.start({...task,expectedAccountId:2}),/账户已切换/)
  account = 2
  assert.deepEqual(await runner.history('project'),[])
  account = 1
  const results = await Promise.all([runner.status('project','req1'),runner.status('project','req1')])
  assert.equal(imports,1); assert.equal(results[0].status,'completed')
  assert.deepEqual(results[0].configuration,configuration)
  const assets = projectMedia((await store.read()).items.find(i=>i.id==='project'))
  assert.equal(assets.length,1); assert.equal(await readFile(join(store.filesDir,assets[0].id),'utf8'),'mp4fixture')
  assert.equal((await runner.status('project','req1')).outputs.length,1); assert.equal(posts,1)
  assert.equal((await runner.history('project'))[0].connectionId, undefined)
  await store.mutate('',s=>{s.items.find(i=>i.id==='project').workflowRuns.push({accountId:1,requestId:'left',status:'submitting'})})
  await runner.recover(); assert.equal((await runner.status('project','left')).status,'unknown')
})

test('a terminal workflow failure preserves the relay reason and original request', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'deepoperation-workflow-failure-'))
  const store = new Store(dir)
  await store.mutate('', state => { state.items.push({ id:'project', title:'测试' }) }, { undoable:false })
  const reason = '参考视频无法解码'
  const runner = new WorkflowRunner({ store, catalog:() => ({ id:1, workflows:{ rows:[row] } }),
    key:async () => 'fixture-key', detail:async () => row,
    fetcher:async (_url, options) => Response.json(options.method === 'POST' ? { task_id:'task_failed' }
      : { task_id:'task_failed', status:'FAILURE', error:{ message:reason + ' fixture-key' } }) })
  t.after(async () => { runner.stop(); await rm(dir, { recursive:true, force:true }) })
  await runner.start(base)
  const run = await runner.status(base.id, base.requestId)
  assert.equal(run.status, 'failed')
  assert.equal(run.taskId, 'task_failed')
  assert.equal(run.error, reason + ' [已隐藏]')
})

test('the Agent stops unsent workflow shots after media preparation and keeps accepted requests recoverable', {timeout:8000}, async t=>{
  const root = await mkdtemp(join(tmpdir(),'deepoperation-workflow-batch-stop-'))
  const store = new Store(root)
  const reference = {id:'a'.repeat(32),kind:'image',title:'白瓷杯',location:'project',src:'media-desk/files/cup.png'}
  const bytes = Buffer.from('cup-image-fixture')
  const canvasId = '画布1.json', nodeId = 'workflow-node'
  const shot = {prompt:'白瓷杯放在桌上',seconds:5}
  const plan = {ratio:'9:16',shots:[shot]}
  const spec = {...row,fields:{...row.fields,image_1:{type:'image',required:true},seed:{type:'integer',default:19}}}
  const route = matchWorkflowRoute(spec,{prompt:shot.prompt,duration:5,ratio:plan.ratio,refs:[reference]})
  assert.equal(route.inputs.seed,19)
  const step = {number:1,nodeId,bound:true,status:'submitting',requestId:'paused-upload',startedAt:Date.now(),
    recipe:{kind:'workflow',workflowId:spec.id,accountId:1,inputs:route.inputs,quote:route.quote,references:[reference]}}
  const run = {id:'batch',threadId:'main',version:1,canvasId,stage:'execute',status:'running',plan,steps:[step]}
  const scope = {itemId:base.id,runId:run.id,threadId:run.threadId}
  await store.mutate('',state=>{
    state.items = [{id:base.id,title:'瓷杯短片',videoProject:{...plan,toonflow:{canvasId}},creativeRuns:[run]}]
  },{undoable:false})
  await writeFile(join(store.filesDir,'cup.png'),bytes)
  const uploadStarted = Promise.withResolvers(), finishUpload = Promise.withResolvers()
  const providerStarted = Promise.withResolvers(), finishProvider = Promise.withResolvers()
  let uploads = 0
  const posts = []
  const providerSpec = {...spec,fields:{...spec.fields,seed:{type:'integer',default:42}}}
  const runner = new WorkflowRunner({store,catalog:()=>({id:1,workflows:{rows:[spec]}}),detail:async()=>providerSpec,key:async()=> 'fixture-key',
    fetcher:async(url,options)=>{
      if (url.endsWith('/autodl-comfyui/media')) {
        const chunks = []
        for await (const chunk of options.body) chunks.push(chunk)
        assert.deepEqual(Buffer.concat(chunks),bytes)
        if (++uploads === 1) {
          uploadStarted.resolve()
          await finishUpload.promise
        }
        return Response.json({path:'/autodl-comfyui/media/' + 'a'.repeat(48) + '.png'})
      }
      if (options.method === 'POST') {
        posts.push(JSON.parse(options.body))
        providerStarted.resolve()
        await finishProvider.promise
        return Response.json({task_id:'accepted_workflow'})
      }
      if (url.endsWith('/tasks/accepted_workflow')) return Response.json({task_id:'accepted_workflow',status:'SUCCESS',results:[{type:'video',key:'output-1'}]})
      assert.match(url,/\/tasks\/accepted_workflow\/artifacts\/output-1\/content$/)
      return new Response('video-fixture',{headers:{'content-type':'video/mp4'}})
    }})
  const {execute,reconcile} = createCreativeVideoTools(store,{workflows:runner})
  const service = new CreativeRuns({store,execute,reconcile})
  t.after(async()=>{
    finishUpload.resolve()
    finishProvider.resolve()
    service.stop()
    runner.stop()
    await rm(root,{recursive:true,force:true})
  })
  const current = async()=>(await store.read()).items[0].creativeRuns[0]
  const stop = async()=>service.action({...scope,version:(await current()).version,action:'stop'})
  const lock = {ensure(){},release:async()=>{}}
  const beforeDispatch = service.dispatchShot(scope,run,step,lock)
  await uploadStarted.promise
  await stop()
  finishUpload.resolve()
  await beforeDispatch
  assert.deepEqual(posts,[])
  assert.deepEqual(await runner.history(scope.itemId),[])
  assert.equal((await current()).steps[0].status,'paused')

  const resume = requestId=>store.mutate('',state=>{
    const saved = state.items[0].creativeRuns[0]
    Object.assign(saved,{stop:false,status:'running'})
    Object.assign(saved.steps[0],{status:'submitting',requestId,startedAt:Date.now()})
  },{undoable:false})
  await resume('paused-at-dispatch')
  let stoppedAfterReservation = false
  const unsubscribe = store.subscribe(async()=>{
    if (stoppedAfterReservation) return
    const item = (await store.read()).items[0]
    if (!item.workflowRuns?.some(job=>job.requestId === 'paused-at-dispatch' && job.status === 'submitting')) return
    stoppedAfterReservation = true
    await stop()
  })
  const reserved = await current()
  try { await service.dispatchShot(scope,reserved,reserved.steps[0],lock) }
  finally { unsubscribe() }
  assert.ok(stoppedAfterReservation)
  assert.deepEqual(posts,[])
  assert.deepEqual(await runner.history(scope.itemId),[])
  assert.equal((await current()).steps[0].status,'paused')

  await resume('continued-shot')
  const continued = await current()
  const afterDispatch = service.dispatchShot(scope,continued,continued.steps[0],lock)
  await providerStarted.promise
  await stop()
  finishProvider.resolve()
  await afterDispatch
  assert.equal(posts.length,1)
  assert.equal(posts[0].inputs.seed,19,'keep the confirmed seed even after the catalog default changes')
  const running = await current()
  assert.equal(running.steps[0].taskId,'accepted_workflow')
  await runner.status(scope.itemId,'continued-shot')
  const result = await reconcile(scope.itemId,running,running.steps[0])
  await service.updateStep(scope,running.steps[0],result)
  assert.equal((await current()).steps[0].versionId,'continued-shot')
  assert.equal((await current()).steps[0].status,'completed')
  assert.equal(posts.length,1)
})

test('account switches around durable dispatch and polling keep the original request recoverable',async t=>{
  const root = await mkdtemp(join(tmpdir(),'deepoperation-workflow-account-race-'))
  const store = new Store(root)
  await store.mutate('',state=>{state.items = [{id:base.id,title:'账户联调'}]})
  let accountId = 1, postCount = 0, pollCount = 0, switchOnReceipt = true
  const mutate = store.mutate.bind(store)
  store.mutate = async (...args)=>{
    const result = await mutate(...args)
    if (switchOnReceipt && result?.status === 'submitting') {
      switchOnReceipt = false
      accountId = 2
    }
    return result
  }
  const runner = new WorkflowRunner({store,catalog:()=>({id:accountId,workflows:{rows:[row]}}),
    key:async()=> 'fixture-key',detail:async()=>row,fetcher:async(_url,options)=>{
      if (options.method === 'POST') {
        postCount++
        return Response.json({task_id:'original_task'})
      }
      pollCount++
      return Response.json({task_id:'original_task',status:'RUNNING'})
    }})
  t.after(async()=>{runner.stop(); await rm(root,{recursive:true,force:true})})
  const args = {...base,expectedAccountId:1}
  await assert.rejects(runner.start(args),{code:'WORKFLOW_ACCOUNT_CHANGED'})
  const read = store.read.bind(store)
  assert.deepEqual((await read()).items[0].workflowRuns,[])
  assert.equal(postCount,0)
  accountId = 1
  const accepted = await runner.start(args)
  assert.equal(accepted.taskId,'original_task')
  const key = JSON.stringify([base.id,base.requestId])
  clearTimeout(runner.timers.get(key))
  runner.timers.delete(key)
  const entered = Promise.withResolvers(), release = Promise.withResolvers()
  store.read = async()=>{
    entered.resolve()
    await release.promise
    return read()
  }
  runner.schedule(base.id,accepted,0)
  const deadline = setTimeout(()=>entered.reject(new Error('原任务未进入轮询')),2000)
  try {
    await entered.promise
    accountId = 2
    release.resolve()
    for (let i=0;i<100 && !runner.timers.has(key);i++) await new Promise(resolve=>setTimeout(resolve,10))
    assert.ok(runner.timers.has(key),'keep polling scheduled for the original account')
    assert.equal(pollCount,0)
  } finally { clearTimeout(deadline); release.resolve(); store.read = read }
  accountId = 1
  assert.equal((await runner.status(base.id,base.requestId)).status,'running')
  assert.equal(postCount,1)
  assert.equal(pollCount,1)
})

test('local ComfyUI imports, uses project media and recovers the exact task without a relay account', async t => {
  const root = await mkdtemp(join(tmpdir(),'deepoperation-comfy-api-'))
  const store = new Store(root)
  await store.mutate('',state=>state.items.push({id:base.id,title:'本机工作流'}),{undoable:false})
  const file = join(store.filesDir,'reference.png')
  await writeFile(file,'image-fixture')
  const nodeId = 'fixture-node', canvasId = '画布1.json', connectionId = 'fixture-canvas'
  let posted = 0, executing = true, lostClientId
  const imports = []
  const options = {store,catalog:()=>null,key:async()=>assert.fail('local execution must not request a relay key'),
    onSaved:(_id,run)=>{if (run.status === 'completed') imports.push([run.canvasId,run.nodeId,run.requestId])},
    fetcher:async (url,init)=>{
      assert.equal(new URL(url).origin,'http://127.0.0.1:8188')
      assert.equal(init.redirect,'error')
      const {pathname,searchParams} = new URL(url)
      if (pathname === '/system_stats') return Response.json({system:{comfyui_version:'fixture'}})
      if (pathname === '/upload/image') {
        assert.equal(await init.body.get('image').text(),'image-fixture')
        assert.equal(init.body.get('type'),'input')
        return Response.json({name:'reference.png',subfolder:'deepoperation',type:'input'})
      }
      if (pathname === '/prompt') {
        posted++
        const {prompt,prompt_id,client_id} = JSON.parse(init.body)
        assert.equal(prompt_id,client_id)
        assert.match(prompt_id,/^[a-f0-9-]{36}$/)
        assert.equal(prompt['1'].inputs.image,'deepoperation/reference.png')
        assert.equal(prompt['2'].inputs.text,'新提示词')
        assert.equal(prompt['3'].inputs.text,'颗粒')
        if (posted === 3) return Response.json({node_errors:{'4':{errors:[{details:'缺少本机模型'}]}}},{status:400})
        if (posted === 4) {
          lostClientId = client_id
          throw new TypeError('connection closed after accepting')
        }
        return Response.json({prompt_id:'fixture-' + posted})
      }
      if (pathname === '/history/' + lostClientId || pathname === '/history/fixture-5') return Response.json({})
      if (pathname === '/history/legacy-4') return Response.json({'legacy-4':{status:{completed:true},outputs:{
        '6':{audio:[{filename:'mixed.flac',type:'output'}]},
      }}})
      if (pathname === '/history/fixture-2') return Response.json({'fixture-2':{outputs:{},
        status:{status_str:'error',messages:[['execution_error',{exception_message:'尺寸超出本机显存'}]]}}})
      if (pathname === '/history/fixture-1') return Response.json(executing ? {} : {'fixture-1':{status:{completed:true},outputs:{
        '4':{videos:[{filename:'result.mp4',type:'output',subfolder:'深度'}, {filename:'../other.mp4',type:'output'}]},
        '5':{images:[{filename:'image.png',type:'output'}],audio:[{filename:'sound.wav',type:'output'}]},
      }}})
      if (pathname === '/queue') return Response.json({queue_running:[[0,'fixture-1'],...(lostClientId ? [[1,'legacy-4',{}, {client_id:lostClientId}]] : [])],queue_pending:[]})
      assert.equal(pathname,'/view')
      const name = searchParams.get('filename')
      assert.ok(['result.mp4','image.png','sound.wav','mixed.flac'].includes(name))
      assert.equal(searchParams.get('type'),'output')
      if (name === 'result.mp4') assert.equal(searchParams.get('subfolder'),'深度')
      return new Response(name,{headers:{'content-type':name === 'mixed.flac' ? 'audio/x-flac' : 'application/octet-stream'}})
    }}
  let runner = new WorkflowRunner(options)
  t.after(async()=>{runner.stop(); await rm(root,{recursive:true,force:true})})
  await assert.rejects(runner.importLocalWorkflow({name:'普通图',graph:{nodes:[],links:[]}}),/API 格式/)
  const graph = {
    '1':{class_type:'LoadImage',inputs:{image:'original.png'}},
    '2':{class_type:'CLIPTextEncode',inputs:{text:'原提示词'}},
    '3':{class_type:'CLIPTextEncode',inputs:{text:'颗粒'}},
    '4':{class_type:'KSampler',inputs:{seed:23,positive:['2',0],negative:['3',0]}},
  }
  const workflow = await runner.importLocalWorkflow({name:'保留工作流',graph})
  const spec = await runner.describe(workflow.id)
  assert.equal(spec.fields.ref_image.type,'image')
  assert.equal(spec.fields.prompt.default,'原提示词')
  assert.equal(spec.fields.negative_prompt.default,'颗粒')
  const id = 'a'.repeat(32)
  const payload = {id:base.id,nodeId,canvasId,connectionId,workflowId:workflow.id,expectedAccountId:workflow.accountId,
    inputs:{prompt:'新提示词',ref_image:{materialId:id}}}
  const references = [{id,file,kind:'image',mime:'image/png'}]
  await assert.rejects(runner.start({...payload,requestId:'external-asset',inputs:{ref_image:'https://example.com/img.png'}}),/项目中的本地文件/)
  await assert.rejects(runner.start({...payload,requestId:'wrong-route',expectedAccountId:1}),/账户已切换/)
  const duplicateRuns = await Promise.all([runner.start({...payload,requestId:'local-1'},references),runner.start({...payload,requestId:'local-1'},references)])
  assert.ok(duplicateRuns.some(run=>run.status === 'queued'))
  assert.ok(duplicateRuns.every(run=>run.requestId === 'local-1' && ['queued','submitting'].includes(run.status)))
  assert.equal(posted,1)
  assert.equal((await runner.status(base.id,'local-1')).status,'running')
  runner.stop()
  runner = new WorkflowRunner(options)
  await runner.recover()
  assert.equal(runner.list().rows[0].id,workflow.id)
  executing = false
  const ready = await runner.status(base.id,'local-1')
  assert.deepEqual(imports,[[canvasId,nodeId,'local-1']])
  assert.deepEqual(ready.outputs.map(output=>output.kind),['video','image','audio'])
  assert.deepEqual(await Promise.all(ready.outputs.map(output=>readFile(join(store.filesDir,output.id),'utf8'))),
    ['result.mp4','image.png','sound.wav'])
  assert.equal((await runner.start({...payload,requestId:'local-1'},references)).taskId,'fixture-1')
  assert.equal(posted,1)
  await runner.start({...payload,requestId:'local-2'},references)
  const failed = await runner.status(base.id,'local-2')
  assert.equal(failed.status,'failed')
  assert.equal(failed.error,'尺寸超出本机显存')
  const rejected = await runner.start({...payload,requestId:'local-3'},references)
  assert.equal(rejected.status,'failed')
  assert.match(rejected.error,/节点 4：缺少本机模型/)
  const ambiguous = await runner.start({...payload,requestId:'local-4'},references)
  assert.equal(ambiguous.taskId,lostClientId)
  assert.equal(ambiguous.localReceiptPending,true)
  runner.stop()
  runner = new WorkflowRunner(options)
  await runner.recover()
  assert.equal((await runner.status(base.id,'local-4')).taskId,'legacy-4')
  const recovered = await runner.status(base.id,'local-4')
  assert.equal(recovered.status,'completed')
  assert.equal(recovered.outputs[0].mimeType,'audio/flac')
  assert.equal(posted,4)
  await runner.start({...payload,requestId:'local-5'},references)
  const observed = await runner.status(base.id,'local-5')
  assert.ok(observed.localMissingSince)
  await store.mutate('',state=>{state.items.find(item=>item.id === base.id).workflowRuns.at(-1).localMissingSince -= 61_000})
  assert.equal((await runner.status(base.id,'local-5')).status,'unknown')
  await assert.rejects(runner.closeMissingLocalTask(base.id,'local-5',canvasId,'other-node'),/已变化/)
  assert.equal((await runner.closeMissingLocalTask(base.id,'local-5',canvasId,nodeId)).failureStage,'missing')
  assert.equal(posted,5)
  await store.mutate('',state=>{
    state.items.find(item=>item.id === base.id).materials = [{kind:'image',src:'media-desk/files/reference.png',title:'项目参考图'}]
  })
  const material = (await runner.materials(base.id)).find(row=>row.title === '项目参考图')
  const item = (await store.read()).items.find(row=>row.id === base.id)
  const target = {canvasId,connectionId}
  const receipts = []
  const canvas = {
    store,
    async canvasTarget(id,requestedCanvas,_signal,connection) {
      assert.deepEqual([id,requestedCanvas,connection],[base.id,canvasId,connectionId])
      return target
    },
    async call(tool,args) {
      if (tool === 'nodeTools') {
        assert.equal(args.name,'node:prepareWorkflow')
        return {details:{submission:{requestId:args.args.requestId,workflowId:workflow.id,expectedAccountId:workflow.accountId,
          inputs:{prompt:'新提示词',ref_image:{materialId:material.id}}}}}
      }
      assert.equal(tool,'getCanvasNodes')
      assert.deepEqual(args.nodeIds,[nodeId])
      return {details:{nodes:[{type:'remote-comfyuiWorkflowNode',data:{workflowDraft:{workflowId:workflow.id}}}]}}
    },
  }
  const agentResult = await runCanvasAgent({},canvas,{item,canvasId,connectionId,receipts,workflowRunner:runner,
    selection:{connectionId,nodes:[{id:nodeId,type:'remote-comfyuiWorkflowNode'}]},message:'运行选中的工作流节点'},
  ()=>assert.fail('must use the selected workflow without model inference'))
  assert.equal(agentResult.generation.nodeId,nodeId)
  assert.equal(agentResult.generation.requestId,(await runner.history(base.id)).at(-1).requestId)
  assert.equal(agentResult.generation.status,'queued')
  assert.equal(posted,6)
})

test('successful workflow responses wait for delayed files and report a terminal missing result', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'deepoperation-workflow-files-'))
  const store = new Store(dir)
  await store.mutate('', state => { state.items.push({ id:base.id, title:'测试' }) }, {undoable:false})
  let posts = 0
  const runner = new WorkflowRunner({
    store, catalog:() => ({id:1,workflows:{rows:[row]}}), key:async () => 'fixture-key', detail:async () => row,
    fetcher:async (_url, options) => {
      if (options.method === 'POST') {
        posts++
        return Response.json({task_id:'task_missing'})
      }
      return Response.json({task_id:'task_missing',status:'SUCCESS',results:[]})
    },
  })
  t.after(async () => { runner.stop(); await rm(dir,{recursive:true,force:true}) })
  await runner.start(base)
  const waiting = await runner.status(base.id,base.requestId)
  assert.equal(waiting.status,'running')
  assert.match(waiting.error,/正在等待结果文件/)
  assert.equal((await runner.status(base.id,base.requestId)).artifactWaitSince,waiting.artifactWaitSince)
  await store.mutate('',state=>{
    state.items.find(item=>item.id===base.id).workflowRuns[0].artifactWaitSince = waiting.artifactWaitSince - 61_000
  },{undoable:false})
  const failed = await runner.status(base.id,base.requestId)
  assert.equal(failed.status,'failed')
  assert.equal(failed.taskId,waiting.taskId)
  assert.match(failed.error,/未在等待期限内返回结果文件/)
  assert.equal((await runner.start(base)).status,'failed')
  assert.equal(posts,1)
})

test('a workflow targets the submitting page even when duplicate views of the canvas are open', async () => {
  const canvas = Object.create(StudioCanvasRuntime.prototype)
  canvas.ready = {}
  const directory = join(tmpdir(), 'workspaces', 'project')
  const canvasId = '画布1.json'
  canvas.files={migrate:async()=>{},directory:()=>directory};canvas.channel=new StudioCanvasChannel({})
  for(const [id,value] of [['other-frame',canvasId],['origin-frame',canvasId],['other-canvas','画布2.json']])canvas.channel.connect('project',id,{canvasId:value})
  assert.deepEqual(await canvas.canvasTarget('project', canvasId, undefined, 'origin-frame'), {projectId:'project', connectionId:'origin-frame', directory, canvasId })
  assert.equal((await canvas.canvasTarget('project', '画布2.json')).connectionId,'other-canvas')
  await assert.rejects(canvas.canvasTarget('project', canvasId, undefined, 'other-canvas'), /画布已切换/)
})
test('an auxiliary canvas reports its synchronized identity without switching the project canvas', async t => {
  const root = await mkdtemp(join(tmpdir(),'ordered-aux-canvas-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const canvas = new Toonflow(root)
  const directory = join(root,'workspaces','project')
  const auxiliary = '辅助画布.json'
  const item = {id:'project',videoProject:{shots:[],toonflow:{directory,canvasId:'主画布.json'}}}
  let active = auxiliary
  canvas.call = async name => {
    assert.equal(name,'getAppState')
    return {workspaceRoot:join(root,'workspaces'),connections:[{id:'editor',state:{directory,canvasId:active}}]}
  }
  const options = {connectionId:'editor',reveal:false,workflowCanvasId:auxiliary}
  assert.deepEqual(await canvas.importStoryboard({read:async()=>({items:[item]})},item.id,options),{canvasId:auxiliary,warnings:[]})
  active = item.videoProject.toonflow.canvasId
  assert.deepEqual(await canvas.importStoryboard({read:async()=>({items:[item]})},item.id,options),{deferred:true,warnings:[]})
  assert.deepEqual(await canvas.importStoryboard({read:async()=>({items:[item]})},item.id,
    {connectionId:'editor',reveal:false,expectedActiveCanvasId:auxiliary}),{deferred:true,warnings:[]})
})

test('form and agent share parameter validation and quotes', () => {
  assert.throws(()=>validateInputs(row.fields,{}),/prompt/)
  assert.throws(()=>validateInputs(row.fields,{prompt:'车站',duration:18}),/duration/)
  assert.equal(workflowQuote(row,validateInputs(row.fields,base.inputs)).peak,40)
})

test('Harness main-chat workflow tool requires generation intent and deduplicates repeated tool calls', async () => {
  const {registerWorkbenchTools} = await import('../media-desk/src/workbench-tools.js')
  const tools = new Map(), sent = []
  registerWorkbenchTools({ tools:{ register(tool){tools.set(tool.name,tool)} } }, {}, async args=>{sent.push(args); return {ok:true}})
  const event = { type:'user/message', seq:19, data:{source:{kind:'user'},content:[{type:'text',text:'只查询工作流参数'}]} }
  const run = { callId:'first', agent:{id:'a',session:{snapshotEvents:()=>[event]}} }
  const tool = tools.get('workbench_workflow'), args = { action:'start', input:base }
  await assert.rejects(tool.execute(args,run))
  assert.equal(sent.length,0)
  event.data.content[0].text = '用 H3 工作流生成一段视频'
  await tool.execute(args,run); await tool.execute(args,{...run,callId:'second'})
  assert.equal(sent[0].body.requestId,sent[1].body.requestId)
  assert.equal(sent[0].path,'workflows/start')
})
