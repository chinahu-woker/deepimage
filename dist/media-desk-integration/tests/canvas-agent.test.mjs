import assert from 'node:assert/strict'
import test from 'node:test'
import { failedVideoRequest, runCanvasAgent } from '../media-desk/src/canvas-agent.js'
import { creativeChatTurn } from '../media-desk/src/creative-chat.js'
import { agentVideoSources } from '../media-desk/src/agent-video-sources.js'
import { syncStoryboardLinks } from '../media-desk/src/storyboard-links.js'
import { StudioCanvasRuntime } from '../media-desk/src/studio/canvas-runtime.js'
import { StudioCanvasChannel } from '../media-desk/src/studio/canvas-channel.js'

const item = { id: 'p', title: '雨声', videoProject: { toonflow: { canvasId: 'main' }, shots: [] } }
const tool = (tool, args, as) => ({ tool, args, as })
const tools = (...calls) => ({ mode: 'tools', calls })
const done = { mode: 'done', reply: '已完成。' }

test('project channels pin the intended canvas and reject inactive or foreign tabs', async () => {
  const channel=new StudioCanvasChannel({})
  channel.connect('original','original-tab',{canvasId:'film.json',active:true})
  channel.connect('other','other-tab',{canvasId:'other.json',active:true})
  const canvas=Object.assign(Object.create(StudioCanvasRuntime.prototype),{
    channel,files:{migrate:async()=>{},directory:id=>'/workspace/'+id},
  })
  assert.deepEqual(await canvas.canvasTarget('original','film.json',undefined,'original-tab'),
    {projectId:'original',connectionId:'original-tab',directory:'/workspace/original',canvasId:'film.json'})
  await assert.rejects(canvas.canvasTarget('original',undefined,undefined,'other-tab'),{code:'CANVAS_UNAVAILABLE'})
  channel.connect('original','original-tab',{active:false})
  await assert.rejects(canvas.canvasTarget('original',undefined,undefined,'original-tab'),{code:'CANVAS_UNAVAILABLE'})
})

test('a remounted tab resumes only the pinned project and canvas', async () => {
  const channel=new StudioCanvasChannel({})
  const runtime=Object.assign(Object.create(StudioCanvasRuntime.prototype),{channel,files:{migrate:async()=>{},directory:id=>id}})
  channel.connect('project','old',{canvasId:'film',active:true})
  channel.disconnect('old')
  channel.connect('foreign','other-project',{canvasId:'film',ready:true})
  channel.connect('project','other-canvas',{canvasId:'poster',ready:true})
  await assert.rejects(runtime.canvasTarget('project','film',undefined,'old'),{code:'CANVAS_UNAVAILABLE'})
  const pending=runtime.canvasTarget('project','film',AbortSignal.timeout(2500),'old')
  await new Promise(resolve=>setTimeout(resolve,25))
  channel.connect('project','replacement',{canvasId:'film',ready:true})
  const target=await pending
  assert.equal(target.connectionId,'replacement')
  await assert.rejects(runtime.canvasTarget('project','film',undefined,'other-project'),{code:'CANVAS_UNAVAILABLE'})
  assert.equal((await runtime.canvasTarget('project','film',undefined,'other-canvas')).connectionId,'replacement')
  channel.disconnect('replacement')
  await assert.rejects(runtime.canvasTarget('project','film',undefined,'other-canvas'),{code:'CANVAS_CHANGED'})
})

test('a delayed canvas reply cannot overwrite the newest binding or remount the wrong canvas', async()=>{
  const events=[]
  const channel=new StudioCanvasChannel({event(_project,type,payload){events.push({type,...payload})}})
  const runtime=Object.assign(Object.create(StudioCanvasRuntime.prototype),{channel,files:{migrate:async()=>{},directory:id=>id}})
  channel.connect('project','tab',{canvasId:'first.json',ready:true,sequence:1})
  const read=channel.call('project','studio:read',{}, {canvasId:'first.json',connectionId:'tab'})
  channel.connect('project','tab',{canvasId:'film.json',ready:true,sequence:3})
  channel.reply('project',{requestId:events[0].requestId,connectionId:'tab',result:{canvasId:'first.json'},state:{canvasId:'first.json',sequence:2}})
  assert.equal((await read).canvasId,'first.json')
  channel.connect('project','tab',{canvasId:'first.json',ready:true,sequence:2})
  assert.equal(channel.client('project','tab','film.json').state.canvasId,'film.json')
  const restart=runtime.restartProject('project','film.json','tab')
  await new Promise(resolve=>setImmediate(resolve))
  const reload=events.at(-1)
  assert.equal(reload.name,'studio:reload')
  assert.equal(reload.canvasId,'film.json')
  channel.reply('project',{requestId:reload.requestId,connectionId:'tab',result:{canvasId:'film.json'}})
  assert.equal((await restart).canvasId,'film.json')
})

test('agent video source connections follow the opened version and exclude inputs used only to make a keyframe', () => {
  const asset = name=>({kind:'image',location:'project',src:'media-desk/files/' + name + '.jpg'})
  const [shared,frame,tail] = ['shared','frame','tail'].map(asset)
  const result = {status:'completed',number:1,nodeId:'video',recipe:{kind:'video',continuation:{inputId:'previous'},manifest:[{id:'previous'}]},src:'media-desk/files/clip.mp4'}
  const old = {...result,requestId:'request-old',versionId:'old',preparation:{result:{design:[shared],tail}}}
  const next = {...result,requestId:'request-new',versionId:'new',recipe:{kind:'video',keyframe:{}},preparation:{result:{design:[shared],frame}}}
  const shot = {activeVideoVersionId:'old',videoVersions:[{id:'old',requestId:old.requestId},{id:'new',requestId:next.requestId}]}
  const project = {videoProject:{shots:[shot]},creativeRuns:[{
    stage:'execute',canvasId:'main',steps:[next],shotTakeHistory:{1:[old]},
  }]}
  const sources = ()=>agentVideoSources(project,0,'main','video').map(row=>row.src)
  assert.deepEqual(sources(),[tail.src,shared.src])
  shot.activeVideoVersionId = 'new'
  assert.deepEqual(sources(),[frame.src])
  project.creativeRuns[0].steps[0] = {...next,recipe:{kind:'video',manifest:[{...frame,agentSource:true}]},preparation:undefined}
  assert.deepEqual(sources(),[frame.src])
  const mixed = [frame,{kind:'video',location:'canvas',path:'assets/old.mov'},
    {kind:'audio',location:'project',src:'media-desk/files/voice.wav'}]
  project.creativeRuns[0].steps[0].sourceManifest = mixed
  assert.deepEqual(agentVideoSources(project,0,'main','video',{activeId:'new'}),mixed)
  assert.deepEqual(agentVideoSources(project,undefined,'main','video',{requestId:next.requestId}),mixed)
  assert.deepEqual(agentVideoSources(project,0,'main','video',{activeId:undefined}),[])
  assert.deepEqual(agentVideoSources(project,0,'aux','video'),[])
  assert.deepEqual(agentVideoSources(project,0,'main','replacement-node'),[])
  shot.activeVideoVersionId = 'manual'
  assert.deepEqual(agentVideoSources(project,0,'main','video'),[])
})

test('source connections persist on a dedicated port and do not take ownership of editable references', async () => {
  const manual = {id:'manual',source:'shared',sourceHandle:'out',target:'video',targetHandle:'in'}
  let edges = [manual]
  let saved
  let writes = 0
  let replaced = false
  const asset = name=>({kind:'image',src:'media-desk/files/' + name + '.jpg',nodeId:name})
  const link = (references,restoreMissing = false) => syncStoryboardLinks({nodeId:'video',targetHandle:'agentSources',references,verify:true,restoreMissing,
    previous:saved,save:async row=>{ saved = row },mediaNode:row=>row.nodeId,listEdges:async()=>edges,
    async call(tool,args) {
      if (tool === 'getCanvasNodes') return {details:{nodes:args.nodeIds.map(id=>id === 'video'
        ? {id,ports:['in','agentSources'].map(port=>({id:port,type:'target',dataType:'IMAGE'}))}
        : {id,ports:[{id:'out',type:'source',dataType:'IMAGE'}],outputs:{out:{value:{url:'deepoperation/' + (replaced ? 'different' : id) + '.jpg'}}}})}}
      assert.equal(tool,'connectNodes')
      const created = args.connections.map(({edgeId,...row})=>({...row,id:edgeId}))
      edges = [...edges.filter(edge=>!args.replaceEdgeIds?.includes(edge.id)),...created]
      writes++
      return {details:{edges:created}}
    },
  })
  await link([asset('shared')])
  assert.equal(edges[1].targetHandle,'agentSources')
  await link([asset('frame')])
  assert.deepEqual(edges.map(({source,targetHandle})=>[source,targetHandle]),[['shared','in'],['frame','agentSources']])
  replaced = true
  await assert.rejects(link([asset('frame')]),/画布素材已更换/)
  edges = [manual]
  await link([asset('frame')])
  assert.equal(writes,2)
  assert.deepEqual(edges,[manual])
  replaced = false
  await link([asset('frame')],true)
  await link([asset('frame')],true)
  assert.equal(writes,3)
  assert.deepEqual(edges.map(({source,targetHandle})=>[source,targetHandle]),[['shared','in'],['frame','agentSources']])
})

test('a failed text-only shot can resume alongside compatible shots without switching models or resubmitting a job', async () => {
  const project = { ...item, videoProject: { toonflow: { canvasId:'main', shots:{0:'v1',1:'v2',2:'v3'} }, shots:[{},{},{}] } }
  const instruction = '现在给分镜1-3生成视频，要电影级别的动作和运镜，不要固定镜头这些'
  const modeError = '当前连接了 1 张图片、0 段视频、0 段音频。「MiniMax」只支持文生视频。'
  const receipts = ['v1','v2','v3'].map(nodeId => ({target:'canvas', canvasId:'main', nodeId}))
  const user = text => ({role:'user', itemId:'p', id:'user-'+text, text})
  const bot = error => ({role:'assistant', itemId:'p', text:'失败', errors:[error], receipts})
  const chat = [user(instruction), bot(modeError), user('继续'), bot('本轮没有授权这项生成、删除或导出操作。已经完成的画布编辑已保留。'),
    user('继续'), bot('所选模式不受当前模型支持或不适用于当前引用，请根据模型能力及已连接素材选择'),
    user('继续任务'), {...bot('本轮没有授权这项生成、删除或导出操作。已经完成的画布编辑已保留。'),canvasId:'main',receipts:[]},
    user('为什么报错'), {role:'assistant',itemId:'p',canvasId:'main',text:'模型与参考图不匹配。',receipts:[]}]
  for (const prior of [[...chat,user('取消'),bot('已取消')], [user('解释怎么生成第1镜的视频'),bot(modeError)],
    [user(instruction),bot('供应商任务状态未知')], [user(instruction),{...bot(modeError), receipts:receipts.slice(0,1)}]]) {
    assert.equal(failedVideoRequest(prior, project, 'main', '继续'), undefined)
  }
  assert.equal(failedVideoRequest(chat, project, 'another', '继续'), undefined)
  const schemaFailure = {...bot('data/args/direction must be equal to one of the allowed values'),canvasId:'main',receipts:[]}
  const schemaTask = failedVideoRequest([user(instruction),schemaFailure], project,'main','继续任务')
  assert.deepEqual(schemaTask.shots.map(s => s.nodeId), ['v1','v2','v3'])
  assert.equal(failedVideoRequest([user('生成第1镜视频的提示词'),schemaFailure],project,'main','继续'),undefined)
  assert.equal(failedVideoRequest([...chat,user('改成写海报'),{role:'assistant',itemId:'p',text:'已完成'}],project,'main','继续'),undefined)
  const state = {items:[project], chat, styles:[]}
  const store = { read:async () => state, mutate:(_, change) => change(state) }
  const submitted = new Set(['v3'])
  let incompatible = true
  const bridge = { canvasTarget: async () => ({canvasId:'main'}), async call(tool, args) {
    if (tool === 'findCanvasNodes') return {details:{nodes:[]}}
    if (tool === 'getNodeTools') return {details:{nodeTools:args.names.map(name => ({nodeId:args.nodeIds[0],name}))}}
    if (args.name === 'node:getGenerationStatus') return {details:{status:submitted.has(args.nodeId) ? 'running' : 'idle'}}
    if (args.name === 'node:getConfig') return {details:{modeError:incompatible && args.nodeId === 'v2' ? modeError : undefined}}
    assert.equal(args.name, 'node:generateVideo')
    assert.ok(!submitted.has(args.nodeId) && !(incompatible && args.nodeId === 'v2'))
    submitted.add(args.nodeId)
    return {details:{status:'generating'}}
  }}
  const run = steps => creativeChatTurn({}, store, {}, {focusId:'p', message:'继续任务', canvasId:'main'}, {
    canvasAgent: input => runCanvasAgent({},bridge,{...input,listSkills:async()=>[]},async (_, {user}) => {
      const prompt = JSON.parse(user)
      assert.equal(prompt.message,instruction)
      assert.deepEqual(prompt.remainingVideoNodes,incompatible ? ['v1'] : ['v2'])
      assert.ok(steps.length)
      return {model:'fixture',text:JSON.stringify(steps.shift())}
    })
  })
  const generate = nodeId => tools(tool('nodeTools', {nodeId, name:'node:generateVideo', args:{}}))
  const first = await run([{mode:'read_skill',feature:'media'}, generate('foreign-node'), generate('v1'), done])
  assert.match(first.answer.text, /第 1 镜已开始处理/)
  assert.match(first.answer.text, /第 3 镜正在生成/)
  assert.deepEqual(first.answer.errors, ['第 2 镜：' + modeError])
  assert.deepEqual([...submitted], ['v3','v1'])
  incompatible = false
  const second = await run([generate('v2'), done])
  assert.match(second.answer.text, /第 2 镜已开始处理/)
  assert.deepEqual(second.answer.errors, [])
  assert.equal(submitted.size, 3)
})

function setup(steps, options = {}) {
  const log = [], receipts = [], prompts = []
  const active = { connectionId: 'browser', directory: '/workspace/p', canvasId: options.canvasId || 'main' }
  const bridge = {
    async canvasTarget(id, canvasId) { assert.equal(id, item.id); assert.equal(canvasId, active.canvasId); return active },
    async call(name, args, target) {
      assert.deepEqual(target, active)
      log.push({ name, args })
      let details
      if (name === 'findCanvasNodes') details = { nodes: [{ id: args.query || 'selected-image' }] }
      else if (name === 'getCanvasNodes') details = { nodes: [{ value: '雨后的窗' }] }
      else if (name === 'getNodeTools') details = { nodeTools: args.names.map(name => ({ nodeId: args.nodeIds[0], name })) }
      else if (name === 'addNode') details = { node: { id: 'new-document', label: args.label } }
      else details = { ok: true }
      return { details }
    },
  }
  const run = message => runCanvasAgent({}, bridge, { item, receipts, canvasId: active.canvasId, listSkills: async () => [],
    ...options, message }, async (_ctx, input) => {
    assert.equal(log[0].name, 'findCanvasNodes')
    const prompt = JSON.parse(input.user)
    prompts.push(prompt)
    assert.deepEqual(prompt.selectedAtSend, [{ id: 'selected-image' }])
    assert.ok(steps.length, 'unexpected extra model round')
    const step = steps.shift()
    if (step instanceof Error) throw step
    return { text: typeof step === 'string' ? step : JSON.stringify(step), model: 'test-text' }
  })
  return { run, log, receipts, prompts }
}

test('edge queries can recover invalid directions and read both sides before continuing', async () => {
  const edges = direction => tools(tool('getCanvasEdges', {nodeIds:['v1'], direction}))
  const { run, log } = setup([edges('left'), edges('all'), done])
  await run('查看第1镜的连线')
  assert.deepEqual(log.filter(row => row.name === 'getCanvasEdges').map(row => row.args.direction), ['both'])
})

test('the pending video remains available after diagnostics, a stale link and a temporary canvas disconnect', async () => {
  const project = { ...item, videoProject: {toonflow: {canvasId:'main',shots:{0:'v1'}}, shots:[{}]} }
  const task = {instruction:'请生成第1镜的视频',shots:[{number:1,nodeId:'v1'}],origin:'original',canvasId:'main'}
  const state = {items:[project],styles:[],chat:[
    {role:'user',itemId:'p',id:'original',text:task.instruction},
    {role:'assistant',itemId:'p',canvasId:'main',text:'设置错误',errors:['错误'],pendingVideo:task},
    {role:'user',itemId:'p',text:'为什么报错'}, {role:'assistant',itemId:'p',text:'解释'},
  ]}
  const store = {read:async () => state,mutate:async(_,fn)=>fn(state)}
  const send = resumeFrom => creativeChatTurn({},store,{}, {focusId:'p',canvasId:'main',message:'继续任务',resumeFrom},
    {canvasAgent:async () => { throw new Error('画布未连接') }})
  const stale = await send('old')
  assert.ok(stale.answer.staleResume)
  const next = await send('original')
  assert.deepEqual(next.answer.pendingVideo,task)
  const review = [{role:'user',itemId:'p',text:'只检查分镜衔接，按镜号给出建议'},
    {role:'assistant',itemId:'p',text:'建议',canvasId:'main'}]
  assert.equal(failedVideoRequest([...state.chat,...review],project,'main','继续'), undefined)
  assert.deepEqual(failedVideoRequest([...state.chat,...review],project,'main','继续',true),task)
  assert.equal(failedVideoRequest(state.chat,project,'other','继续'),undefined)
})

test('resume checks a video whose acknowledgement was lost and leaves an idle unconfirmed job for reconciliation', async () => {
  const project = {...item,videoProject:{toonflow:{canvasId:'main',shots:{0:'v1'}},shots:[{}]}}
  const pending = {canvasId:'main',origin:'old',instruction:'生成第1镜的视频',shots:[{number:1,nodeId:'v1'}],uncertain:['v1']}
  const reads = []
  const bridge = {canvasTarget: async () => ({canvasId:'main'}), async call(tool,args) {
    if (tool === 'findCanvasNodes') return {details:{nodes:[]}}
    reads.push(args.name)
    return {details:{status:'idle'}}
  }}
  const result = await runCanvasAgent({},bridge,{item:project,receipts:[],canvasId:'main',message:'继续任务',retryVideo:pending})
  assert.deepEqual(reads,['node:getGenerationStatus'])
  assert.match(result.errors[0],/核对供应商任务/)
  assert.equal(result.pendingVideo.origin,'old')
})

test('the canvas assistant receives the contents of a referenced storyboard document', async () => {
  const reference = { kind: 'text', title: '第 2 镜', project: '雨声', text: '雨水沿车窗滑下。' }
  const { run, prompts } = setup([done], { item: { ...item, creativeReferences: [reference] } })
  await run('概括引用的分镜')
  assert.deepEqual(prompts[0].projectReferences, [reference])
})

test('preparing a native document and grouping resolves aliases and never submits media', async () => {
  const { run, log, receipts } = setup([tools(
    tool('addNode', { type: 'remote-textNode', position: { x: 2, y: 3 }, label: '旁白' }, 'doc'),
    tool('nodeTools', { nodeId: '$doc', name: 'node:setText', args: { text: '清晨的雨落了下来。' } }),
    tool('selectionAction', { command: 'group', nodeIds: ['$doc','selected-image'], label: '开场' })), done])
  await run('写一小段旁白到新文档，并和选中的图片编组为开场。不要生成媒体。')
  assert.equal(log.find(row => row.args.name === 'node:setText').args.nodeId, 'new-document')
  assert.deepEqual(log.at(-1).args.nodeIds, ['new-document', 'selected-image'])
  assert.ok(receipts.some(r => r.nodeId === 'new-document' && r.canvasId === 'main'))
})

test('a negative request, a read-only request, and project binding cannot trigger writes', async () => {
  for (const [message, call] of [
    ['不要生成图片，只写提示词', tool('nodeTools', { nodeId: 'selected-image', name: 'node:generateImage', args: {} })],
    ['只查看画布', tool('deleteNodes', { nodeIds: ['selected-image'] })],
    ['帮我调整设置', tool('nodeTools', { nodeId: 'selected-image', name: 'node:setConfig', args: { other: { itemId:'other' } } })],
    ['更新视频', tool('nodeTools', { nodeId: 'selected-image', name: 'node:setVideoVersions', args: {} })],
  ]) {
    const { run, log } = setup([tools(call)])
    await assert.rejects(run(message))
    assert.equal(log.some(row => ['nodeTools','deleteNodes'].includes(row.name)), false)
  }
})

test('chosen media model is applied before generation, and a repeated submission cannot run twice', async () => {
  for (const [kind, name, message] of [['image', 'node:generateImage', '给选中的图片节点生成一张图'], ['video', 'node:generateVideo', '用这个节点生成一段 5 秒视频']]) {
    const generate = tool('nodeTools', { nodeId: 'selected-image', name, args: {} })
    const { run, log } = setup([tools(generate, generate)], { turn: { models: { [kind]: 'chosen-model' } } })
    await assert.rejects(run(message), /本轮已/)
    assert.deepEqual(log.filter(row => row.name === 'nodeTools').map(row => row.args.name), ['node:setConfig', name])
    assert.ok(log.find(row => row.args.name === 'node:setConfig').args.args.modelId.startsWith(kind + '-'))
  }
})

test('a skill must be eligible and actually loaded before its suggested calls execute', async () => {
  const skill = { name: 'short-film', body: '按镜头设计' }
  const { run, prompts } = setup([{...tools(tool('deleteNodes', { nodeIds: ['selected-image'] })), skill: skill.name}, done], {
    listSkills: async () => [{...skill, modelInvocable:true},{ name:'manual-only', modelInvocable:false }],
    loadSkill: async (_item, options) => options?.automatic ? skill : undefined,
  })
  const result = await run('用适合的短片技能帮我看看')
  assert.deepEqual(prompts[0].skills.map(s => s.name), [skill.name])
  assert.deepEqual(prompts[1].skill, skill)
  assert.deepEqual(result.skill, skill)
})

test('compound storyboard request continues on projected nodes without rebuilding or submitting images', async () => {
  let built = 0
  const { run, log } = setup([{ mode: 'storyboard', continueOnCanvas: true, shotCount: 2 },
    tools(tool('renameNodes', { renames: [{ nodeId:'desk-p-shot-image-1', label:'雨后定格' }] })), done], {
    stageStoryboard: async step => { built++; assert.equal(step.shotCount, 2); return { shots:[{}, {visual:'雨后的窗'}] } },
  })
  assert.equal((await run('创建两个分镜，再把第二镜图片节点命名为雨后定格')).mode, 'done')
  assert.equal(built, 1)
  assert.equal(log.at(-1).name, 'renameNodes')
  const aux = setup([{mode:'storyboard'}, done], { canvasId:'alternate' })
  assert.equal((await aux.run('仅查看分镜')).mode, 'done')
})

test('invalid planner JSON is regenerated before executing actions and earlier calls stay committed', async () => {
  const add = tools(tool('addNode', { type:'remote-textNode', position:{x:0,y:0} }))
  const ambiguous = JSON.stringify(add) + '\n' + JSON.stringify(done)
  const { run, log } = setup([add, ambiguous, done])
  assert.equal((await run('创建一个文档节点')).mode, 'done')
  assert.equal(log.filter(row => row.name === 'addNode').length, 1)
  const invalid = setup([ambiguous, ambiguous])
  await assert.rejects(invalid.run('创建一个文档节点'), /未返回有效的操作指令/)
  assert.equal(invalid.log.filter(row => row.name === 'addNode').length, 0)
  const truncated = setup([Object.assign(new Error('token limit'), { code:'REVIEW_OUTPUT_TRUNCATED' }), done])
  assert.equal((await truncated.run('查看画布')).mode, 'done')
  const network = setup([new Error('network')])
  await assert.rejects(network.run('查看画布'), /network/)
})

test('a plain numbered-shot request uses the mapped video node, and an existing task or clip is reused', async () => {
  const project = { ...item, videoProject: { toonflow: { canvasId: 'main', shots: { '0':'existing-video' } }, shots: [{}] } }
  const calls = [], receipts = []
  let nativeStatus = {status:'idle'}
  const bridge = {
    canvasTarget: async () => ({ connectionId: 'tab', directory: '/project', canvasId: 'main' }),
    call: async (tool, input) => {
      calls.push([tool, input])
      return { details: tool === 'findCanvasNodes' ? {nodes: []} : input.name === 'node:getGenerationStatus' ? nativeStatus : {status:'generating'} }
    },
  }
  const run = () => runCanvasAgent({}, bridge, { item: project, message: '帮我生成第一镜的视频', receipts, canvasId:'main' }, () => assert.fail('should not require a model decision'))
  assert.match((await run()).reply, /开始处理/)
  for (const state of ['processing','ready']) {
    project.videoProject.shots[0].video = {status:state, src: state === 'ready' ? 'shot.mp4' : undefined}
    assert.match((await run()).reply, /已有/)
  }
  project.videoProject.shots[0].videoTask = {status:'failed'}
  assert.match((await run()).reply, /已有成片/)
  project.videoProject.shots[0] = {}
  for (const status of ['idle', 'succeeded']) {
    nativeStatus = {status, outputs:{video:{value:{url:'shot.mp4'}}}}
    assert.match((await run()).reply, /已有成片/)
  }
  nativeStatus = {status:'failed', task:{state:'interrupted', resumable:true}}
  assert.match((await run()).reply, /复查原任务/)
  nativeStatus = {status:'idle'}
  project.videoProject.shots[0] = {videoVersions:[{id:'trial',src:'trial.mp4',comparisonOnly:true}]}
  assert.match((await run()).reply,/开始处理/)
  project.videoProject.shots[0].activeVideoVersionId = 'trial'
  assert.match((await run()).reply,/已有成片/)
  assert.equal(calls.filter(([,v]) => v.name === 'node:generateVideo').length, 2)
  assert.ok(receipts.every(r => r.nodeId === 'existing-video'))
})

test('a planner decision targeting an existing shot returns the current clip without another submission', async () => {
  const project = { ...item, videoProject: { toonflow:{canvasId:'main', shots:{0:'bound-video'}}, shots:[{video:{status:'ready',src:'shot.mp4'}}] } }
  const generate = tool('nodeTools', {nodeId:'bound-video', name:'node:generateVideo', args:{}})
  const { run, log, receipts } = setup([tools(generate), done], {item:project})
  await run('请把第1镜生成视频')
  assert.equal(log.some(call => call.args.name === 'node:generateVideo'), false)
  assert.equal(receipts[0].nodeId, 'bound-video')
})

test('malformed target arguments are corrected without replaying completed edits', async () => {
  const add = tool('addNode', { type: 'remote-textNode', position: { x: 0, y: 0 } }, 'doc')
  const { run, log } = setup([tools(add, tool('nodeTools', { nodeIds: ['$doc'], names: ['node:setText'] })),
    tools(tool('nodeTools', { nodeId: '$doc', name: 'node:setText', args: { text: '下雨了' } })), done])
  await run('创建一份文档，写上下雨了')
  assert.equal(log.filter(call => call.name === 'addNode').length, 1)
  assert.deepEqual(log.find(call => call.name === 'getNodeTools').args, { nodeIds: ['new-document'], names: ['node:setText'] })
})

test('an unavailable explicitly named generator cannot fall back to another image model', async () => {
  const { run, log } = setup([tools(tool('nodeTools', { nodeId: 'selected-image', name: 'node:generateImage', args: {} }))])
  await assert.rejects(run('生成第一镜的分镜图片，9:16，2k，调用gpt3.6生成'), /没有名为「gpt3.6」/)
  assert.ok(!log.some(call => call.args.name === 'node:generateImage'))
})

test('ComfyUI side agent can inspect parameter rules and invoke a workflow on the project', async () => {
  const calls = []
  const workflowRunner = { list:()=>({accountId:8,rows:[{id:'test-h3'}]}), describe:async id=>({id,fields:{prompt:{type:'prompt'}}}),
    start:async args=>{ calls.push(args); return { status:'queued', requestId:args.requestId, name:'H3 文生视频' } } }
  const start = tool('startWorkflow',{workflowId:'test-h3',inputs:{prompt:'车站'}})
  const { run, receipts } = setup([tools(tool('listWorkflows',{})),tools(tool('describeWorkflow',{workflowId:'test-h3'})),tools(start),done], {workflowRunner,workflowTurn:'test-turn'})
  await run('请运行 H3 工作流，生成一段车站的视频。')
  assert.equal(calls.length,1); assert.equal(calls[0].id,item.id); assert.equal(calls[0].expectedAccountId,8)
  assert.equal(receipts[0].target,'workflows')
  const readonly = setup([tools(start)],{workflowRunner,workflowTurn:'readonly'})
  await assert.rejects(readonly.run('只查询工作流参数，不要生成视频。'))
  assert.equal(calls.length,1)
})

test('视频准备使用最新分镜规格、保留独立提示词，补齐已连接的空分镜图后按素材切换模型', async () => {
  const { prepareShotVideo } = await import('../media-desk/src/prepare-shot-video.js')
  const item = { id:'p', title:'地铁', videoProject:{ ratio:'16:9', shots:[{ prompt:'缓慢推镜', visual:'车窗', seconds:8 }] } }
  let config = { providerId:'deepoperation', modelId:'text', ratio:'9:16', duration:5, resolution:'1080p',
    other:{ itemId:'p', index:0, expectedPrompt:'旧分镜', expectedRatio:'9:16', expectedDuration:5, sourceText:'地铁' } }
  let imageReady = false
  const writes = [], receipts = []
  const route = { providerId:'deepoperation', modelId:'i2v', mode:'singleImage', addImages:0, resolution:'1080p' }
  const details = () => ({ config, mediaCounts:{image:1, audio:0, video:0}, referenceRoutes:[route], modeError:config.modelId === 'text' ? '只接受文字' : '',
    emptyInputs:imageReady ? [] : [{ source:'img', dataType:'IMAGE' }] })
  const bridge = { async call(tool, args) {
    if (tool === 'getCanvasNodes') return { details:{ nodes: args.nodeIds.map(id => ({ type:'remote-imageGenerationNode', data:{prompt:id === 'img' ? '按分镜画出车窗' : '用户修改的运镜'} })) } }
    if (args.name === 'node:getConfig') return { details:details() }
    if (args.name === 'node:setConfig') { writes.push(args.args); config = { ...config, ...args.args }; return { details:details() } }
    if (args.name === 'node:getGenerationStatus') return { details:imageReady ? { status:'succeeded', outputs:{image:{value:{url:'frame.png'}}} } : { status:'idle' } }
    if (args.name === 'node:generateImage') { assert.equal(args.nodeId,'img'); assert.equal(imageReady,false); imageReady = true; return {details:{status:'generating'}} }
    assert.fail(tool + ' ' + args.name)
  } }
  const request = { bridge, target:{canvasId:'board'}, item, index:0, nodeId:'video', instruction:'生成第1镜视频', receipts }
  await prepareShotVideo(request)
  assert.equal(imageReady,true)
  assert.equal(config.modelId,'i2v')
  assert.equal(config.ratio,'16:9')
  assert.equal(config.duration,8)
  assert.equal(config.other.expectedPrompt,'缓慢推镜')
  assert.deepEqual(receipts.map(row=>row.nodeId), ['img','video'])
  await prepareShotVideo(request)
  assert.equal(writes.length,2)
})

test('必需首帧使用本镜图片节点；显式禁止补图时不会调用图片模型', async () => {
  const { prepareShotVideo } = await import('../media-desk/src/prepare-shot-video.js')
  const { checkCanvasIntent } = await import('../media-desk/src/canvas-agent.js')
  const item = { id:'p', title:'站台', videoProject:{ratio:'9:16', shots:[{seconds:5, visual:'火车进站'}]} }
  const model = { providerId:'deepoperation', modelId:'i2v' }
  const other = {itemId:'p', index:0, sourceText:'站台',expectedRatio:'9:16',expectedDuration:5,expectedPrompt:'火车进站'}
  const config = { ...model, ratio:'9:16', duration:5, resolution:'720p', other }
  const route = { ...model, resolution:'720p', addImages:1, mode:'singleImage' }
  const source = 'desk-p-shot-image-0'
  let ready=false, connected=false, generated=0
  const bridge = {async call(tool,args) {
    if (tool === 'findCanvasNodes') return {details:{nodes:args.query === source ? [{id:source}] : []}}
    if (tool === 'getCanvasNodes') return {details:{nodes:[{type:'remote-imageGenerationNode',data:{prompt:'火车进站'}}]}}
    if (tool === 'getCanvasEdges') return {details:{edges:[]}}
    if (tool === 'connectNodes') { assert.deepEqual(args.connections,[{source,sourceHandle:'image',target:'v',targetHandle:'in'}]); connected=true;return {details:{}} }
    if (args.name === 'node:getConfig') return {details:{config, mediaCounts:{image:0}, modeError:'需要首帧', referenceRoutes:[route]}}
    if (args.name === 'node:getGenerationStatus') return {details:ready ? {status:'succeeded',outputs:{image:{value:{url:'first.png'}}}} : {status:'idle'}}
    if (args.name === 'node:generateImage') {assert.equal(args.nodeId,source);generated++;ready=true;return {details:{status:'generating'}}}
    if (args.name === 'node:setConfig') { assert(connected); return {details:{config}} }
    assert.fail(tool + ' ' + args.name)
  }}
  const run = instruction => prepareShotVideo({bridge,target:{canvasId:'main'},item,index:0,nodeId:'v',receipts:[],instruction,
    checkPrerequisite:name => checkCanvasIntent(instruction,'nodeTools',{name},true)})
  await assert.rejects(run('生成第1镜视频，不要生成图片'),/没有授权/)
  assert.equal(generated,0)
  await run('生成第1镜视频')
  assert.equal(generated,1)
  assert(connected)
})

test('home and project planners send only a feature directory until a guide is requested', async () => {
  for (const home of [false, true]) {
    const prompts = []
    const workbench = home ? {system:'私有工作台操作规范',user:'工作台详情及历史'} : undefined
    const workflowRunner = {list: () => ({accountId:'test'})}
    const canvas = {canvasTarget: async () => ({canvasId:'main'}), call: async () => ({details:{nodes:[]}})}
    await runCanvasAgent({}, canvas, {workbench, item:home ? undefined : item, message:'工作流有哪些？',
      workflowRunner, receipts:[], signal:new AbortController().signal}, async (_, request) => {
      prompts.push(request)
      const action = prompts.length === 1 ? {mode:'read_skill',feature:'workflow'} : done
      return {model:'offline',text:JSON.stringify(action)}
    })
    assert.equal(prompts.length, 2)
    assert.match(prompts[0].system, /ComfyUI/)
    assert.doesNotMatch(prompts[0].system + prompts[0].user, /describeWorkflow|patchStoryboard|subject_definitions|私有工作台操作规范|工作台详情及历史/)
    assert.match(prompts[1].system, /describeWorkflow/)
    assert.doesNotMatch(prompts[1].system, /subject_definitions|patchStoryboard|私有工作台操作规范/)
  }
})
