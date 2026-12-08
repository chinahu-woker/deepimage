import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { createStudioAgent } from '../media-desk/src/studio/creative-agent.js'
import { StudioAgentRuntime } from '../media-desk/src/studio/agent-runtime.js'
import { StudioRepository } from '../media-desk/src/studio/repository.js'
import { StudioService } from '../media-desk/src/studio/service.js'
import { registerStudioTools } from '../media-desk/src/studio/tools.js'
import { ProjectTurnQueue } from '../media-desk/src/project-turn-queue.js'
import { resolveRetryPolicy } from '@deepseek-ai/dsh-llm'
import { CINEMATIC_DIRECTION_GUIDE } from '../media-desk/src/cinematic-direction.js'
import { DIRECTOR_METHODS } from '../media-desk/src/studio/director-skills.js'
import { defineTool } from '@deepseek-ai/dsh-tools'

function fixture(t, modelStream, skillLibrary) {
  const db = new DatabaseSync(':memory:')
  db.exec("CREATE TABLE projects(id TEXT PRIMARY KEY); INSERT INTO projects VALUES('P')")
  t.after(() => db.close())
  const state = { items: [{ id: 'P', title: '片头制作' }], chat: [] }
  const store = { read: async () => state, mutate: async (_, fn) => fn(state) }
  const workspace = {
    db,
    emitProjectEvent() {},
    listJobs: () => [],
    getNode: (id) => ({ id, type: 'videoGen', projectId: 'P', label: id, data: { prompt: id + ' 分镜画面' } })
  }
  const repository = new StudioRepository(workspace)
  const adapter = { list: async () => [{ id: 'video-model' }], estimate: async () => ({ price: '1' }) }
  const llm = {
    prepareCall: async (config) => ({ config, retryPolicy: resolveRetryPolicy(undefined), stream: modelStream })
  }
  const ctx = {
    get(name) {
      if (name === 'llm') return llm
      if (name === 'agentDefaultModel')
        return { currentSelection: () => ({ provider: 'test', model: 'creative' }) }
      if (['agents', 'subagents', 'sessionController'].includes(name)) assert.fail('创作对话启动了宿主 Agent')
    }
  }
  const studio = {
    ctx,
    repository,
    workspace,
    project: async () => ({
      artifacts: { 'historical-turn': [] },
      runs: repository.listRuns('P'),
      approvals: repository.approvals('P')
    }),
    inspect: async () => ({ ok: true, issues: [] }),
    desk: { video: { adapter }, canvasEngine: { resolveNodeInputs: () => ({}) }, skillLibrary },
    configuration:async()=> 'fixture-configuration',
    checkedCanvas: StudioService.prototype.checkedCanvas,
    generate: StudioService.prototype.generate
  }
  studio.runtime = new StudioAgentRuntime(ctx, repository, studio)
  registerStudioTools(ctx, studio, { publish: false })
  const queue = new ProjectTurnQueue()
  const run = createStudioAgent(ctx, store, studio, queue)
  return {
    db,
    studio,
    repository,
    queue,
    state,
    run: (turnId, message, threadId = 'main') => run({ projectId: 'P', threadId, turnId, message })
  }
}

const done = { type: 'finish', reason: { kind: 'stop' } }

test('director skills are selected before the first creation call and persist with the run',async t=>{
  let requests=0
  const f=fixture(t,async function*(request){
    requests++
    assert.match(request.system,/varg-cinematic/)
    assert.match(request.system,/shots.dialogue/)
    assert.match(request.system,/剧本与声音节拍/)
    assert.match(request.system,/逐项说明实际连接的参考用于身份/)
    assert.match(request.system,/当前选定模型/)
    assert.ok(!request.system.includes('锁定产品外观'))
    yield {type:'text-delta',index:0,text:'雨巷动作分镜方案：动作因果、湿地反馈和连续性已列明，尚未生成视频。'}
    yield done
  })
  const result=await f.run('director-route','只输出15秒雨巷动作片的分镜方案，不要生成视频')
  assert.ok(!result.errors?.length)
  const saved=JSON.parse(f.db.prepare("SELECT state_json FROM studio_agent_loops WHERE run_id='director-route' AND lane='main'").get().state_json)
  assert.equal(saved.directorWorkflow.primaryId,'varg-cinematic')
  assert.equal(saved.directorWorkflow.mode,'plan')
  assert.equal(f.repository.approvals('P').length,0)
  await f.run('director-route','只输出15秒雨巷动作片的分镜方案，不要生成视频')
  assert.equal(requests,1)
})

test('a model-selected semantic route replaces the suggested skill context on the next round',async t=>{
  let requests=0
  const f=fixture(t,async function*(request){
    if(++requests===1)yield* call('studio_skill',{action:'route',request:'只输出这段短片的分镜方案',type:'emotional-performance'})
    else {
      assert.match(request.system,/varg-cinematic/)
      assert.match(request.system,/可复用的视觉设定/)
      yield {type:'text-delta',index:0,text:'方案已写好，尚未生成。'};yield done
    }
  })
  await f.run('semantic-route','只输出这段短片的分镜方案')
  const saved=JSON.parse(f.db.prepare("SELECT state_json FROM studio_agent_loops WHERE run_id='semantic-route' AND lane='main'").get().state_json)
  assert.equal(saved.directorWorkflow.type,'emotional-performance')
  assert.equal(requests,2);assert.equal(f.repository.approvals('P').length,0)
})

test('the first creation call uses the matched relay skill rather than requesting every body',async t=>{
  const requested=[]
  const row={id:'relay-unboxing',label:'快递开箱制作',description:'以拆箱动作展示卖点',category:'ads',kind:'video',
    keywords:['快递拆箱'],documents:[{path:'SKILL.md',chars:100}]}
  const entries=[...DIRECTOR_METHODS,row]
  const library={
    catalogue:async()=>entries,
    entry:id=>entries.find(skill=>skill.id===id),
    document:async id=>{
      requested.push(id)
      return {content:'按到货、拆封、拿起商品、演示的动作顺序组织。'}
    },
  }
  const f=fixture(t,async function*(request){
    assert.match(request.system,/relay-unboxing/)
    assert.match(request.system,/按到货、拆封、拿起商品、演示的动作顺序/)
    yield {type:'text-delta',index:0,text:'快递开箱分镜方案已列出。'}
    yield done
  },library)
  const result=await f.run('relay-route','只输出一份快递拆箱视频分镜方案，不要生成')
  assert.ok(!result.errors?.length)
  assert.deepEqual(requested,['relay-unboxing'])
})

test('reply-only planning exposes reference tools but excludes plan writes, canvas changes and charged generation',async t=>{
  const f=fixture(t,async function*(request){
    const names=request.tools.map(tool=>tool.name)
    assert.ok(names.includes('studio_skill'))
    for(const name of ['studio_plan','studio_canvas','studio_generate','studio_delegate','studio_web','studio_document'])assert.ok(!names.includes(name),name)
    assert.match(request.system,/仅开放资料查询/)
    yield {type:'text-delta',index:0,text:'分镜方案已在本回复中给出。'};yield done
  })
  const result=await f.run('reply-plan','本次仅做15秒动作片的制作方案，直接在回复中给出，不要保存画布或制作节点。')
  assert.ok(!result.errors?.length);assert.equal(f.repository.approvals('P').length,0)
})

function canvasWork(f,writes) {
  f.studio.creativeTools.set('studio_canvas',defineTool({name:'studio_canvas',description:'更新镜头配置',
    parameters:{action:{type:'string'},index:{type:'integer'}},output:{schema:{type:'object',additionalProperties:true},render:(_args,value)=>[{type:'text',text:JSON.stringify(value)}]},
    execute:async args=>{writes.push(args.index);return {revision:'revision-'+args.index,createdNodeIds:['node-'+args.index]}}
  }))
}

test('a long productive creation reaches fee confirmation after forty model rounds without replaying work',async t=>{
  let requests=0;const writes=[]
  const f=fixture(t,async function*(){
    requests++
    yield* requests<=40 ? call('studio_canvas',{action:'apply',index:requests})
      : call('studio_generate',{shots:[{nodeId:'镜头1',modelId:'video-model'},{nodeId:'镜头2',modelId:'video-model'}]})
  })
  canvasWork(f,writes)
  const result=await f.run('long-creation','制作一个多镜头视频')
  assert.equal(result.status,'awaiting_approval')
  assert.equal(requests,41);assert.equal(new Set(writes).size,40)
  assert.equal(f.repository.approvals('P').length,2)
  const saved=JSON.parse(f.db.prepare("SELECT state_json FROM studio_agent_loops WHERE run_id='long-creation' AND lane='main'").get().state_json)
  assert.equal(saved.round,41)
  assert.equal(f.repository.getRun('long-creation').checkpoint.executionSegments.main.segment,1)
  assert.equal(f.db.prepare("SELECT count(DISTINCT id) AS n FROM studio_steps WHERE run_id='long-creation'").get().n,41)
  await f.run('long-creation','制作一个多镜头视频')
  assert.equal(requests,41);assert.equal(writes.length,40)
})

test('repeated reads receive evidence feedback and can continue past former limits to confirmation',async t=>{
  let requests=0,feedbackSeen=false
  const f=fixture(t,async function*(request){
    requests++
    if(requests>2)feedbackSeen ||= JSON.stringify(request.messages.at(-1)).includes('unchanged_read')
    if(requests<=45)yield* call('studio_project',{})
    else yield* call('studio_generate',{nodeId:'镜头1',modelId:'video-model'})
  })
  const result=await f.run('repeated-reads','制作一个视频')
  assert.equal(result.status,'awaiting_approval')
  assert.equal(requests,46);assert.equal(feedbackSeen,true)
  assert.equal(f.repository.approvals('P').length,1)
})

test('stable tool descriptions are reused while the agent remains able to continue',async t=>{
  let requests=0,reads=0
  const f=fixture(t,async function*(){
    if(++requests<=40)yield* call('studio_canvas',{action:'describe'})
    else yield* call('studio_generate',{nodeId:'镜头1',modelId:'video-model'})
  })
  f.studio.creativeTools.set('studio_canvas',defineTool({name:'studio_canvas',description:'查看节点工具说明',parameters:{action:{type:'string'}},
    output:{schema:{type:'object',additionalProperties:true},render:(_args,value)=>[{type:'text',text:JSON.stringify(value)}]},
    execute:async()=>{reads++;return {tools:[{name:'node:setConfig',description:'已加载的节点函数'}]}}
  }))
  assert.equal((await f.run('reuse-schema','制作视频')).status,'awaiting_approval')
  assert.equal(requests,41);assert.equal(reads,1)
})

test('repeated tool errors guide replanning without a repair-round cutoff',async t=>{
  let requests=0,writes=0,feedbackSeen=false
  const f=fixture(t,async function*(request){
    requests++
    feedbackSeen ||= JSON.stringify(request.messages.at(-1)).includes('repeated_error')
    if(requests<=5)yield* call('studio_canvas',{action:'apply',index:0})
    else if(requests===6)yield* call('studio_canvas',{action:'apply',index:1})
    else yield* call('studio_generate',{nodeId:'镜头1',modelId:'video-model'})
  })
  f.studio.creativeTools.set('studio_canvas',defineTool({name:'studio_canvas',description:'配置目标节点',parameters:{action:{type:'string'},index:{type:'integer'}},
    output:{schema:{type:'object',additionalProperties:true},render:(_args,value)=>[{type:'text',text:JSON.stringify(value)}]},
    execute:async args=>{if(!args.index)throw Object.assign(new Error('目标无效，请重新定位节点。'),{code:'INVALID_ARGUMENT'});writes++;return {revision:'correct-target'}}
  }))
  assert.equal((await f.run('replan','制作视频')).status,'awaiting_approval')
  assert.equal(requests,7);assert.equal(writes,1);assert.equal(feedbackSeen,true)
})

test('stopping at a segment checkpoint prevents another model call and retains executed work',async t=>{
  let requests=0;const writes=[]
  const f=fixture(t,async function*(){requests++;yield* call('studio_canvas',{action:'apply',index:requests})})
  canvasWork(f,writes)
  const record=f.queue.recordProgress.bind(f.queue)
  f.queue.recordProgress=(projectId,runId,event)=>{
    record(projectId,runId,event)
    if(event.type === 'checkpoint')f.studio.runtime.cancel(projectId,runId)
  }
  await assert.rejects(f.run('stopped-at-checkpoint','制作一个视频'),{name:'AbortError'})
  assert.equal(requests,32);assert.equal(writes.length,32)
  assert.equal(f.repository.getRun('stopped-at-checkpoint').status,'cancelled')
  assert.equal(f.repository.approvals('P').length,0)
})

test('a fixed-version review runs once after confirmation even as project metadata and unrelated files change',async t=>{
  let phase='prepare',step=0,approvalId,reviews=0,revision=0
  const args={action:'run',role:'critic',objective:'分析指定镜头',resources:[{resourceId:'video',versionId:'v1'}],frameTimes:[0,1,2]}
  const f=fixture(t,async function*(){
    if(step++ === 0){yield* call(phase === 'prepare' ? 'studio_delegate' : 'studio_execute_approved',phase === 'prepare' ? args : {approvalId});return}
    yield {type:'text-delta',index:0,text:'已完成'};yield done
  })
  f.studio.project=async()=>({item:{videoProject:{lastOpenedAt:++revision}},runs:f.repository.listRuns('P'),approvals:f.repository.approvals('P')})
  f.studio.web={list:()=>[]}
  f.studio.canvasFiles={revision:()=>String(++revision)}
  f.studio.configuration=async()=> 'same-model-configuration'
  f.studio.modelConfigurationEpoch='fixed-epoch'
  f.studio.workspace.transaction=fn=>{f.db.exec('BEGIN IMMEDIATE');try{const result=fn();f.db.exec('COMMIT');return result}catch(error){f.db.exec('ROLLBACK');throw error}}
  f.studio.desk.activeCatalog=()=>({id:'1'})
  f.studio.desk.canvasEngine.getGraph=()=>({project:{updatedAt:++revision},nodes:[],edges:[]})
  f.studio.team={references:()=>[{resourceId:'video',versionId:'v1',kind:'video',currentVersionId:'changing-current-'+revision}],
    delegate:async(_id,_args,exec,scope)=>{f.studio.runtime.beforePaidRequest(scope,exec.callId);reviews++;return {status:'completed',summary:'完成实际检查'}}}
  f.studio.toolBinding=StudioService.prototype.toolBinding
  const prepared=await f.run('prepare-review','分析镜头')
  assert.equal(prepared.status,'awaiting_approval');assert.equal(reviews,0)
  approvalId=f.repository.approvals('P')[0].id
  f.repository.decideApproval('P',approvalId,true)
  phase='execute';step=0
  const executed=await f.run('execute-review','执行已允许操作')
  assert.equal(executed.status,'completed');assert.equal(reviews,1,JSON.stringify({executed,approval:f.repository.approval('P',approvalId),steps:f.db.prepare('SELECT tool,error_json FROM studio_steps WHERE run_id=?').all('execute-review')}))
  assert.equal(f.repository.approval('P',approvalId).status,'completed')
  assert.equal(f.db.prepare('SELECT count(*) AS n FROM studio_approvals').get().n,1)
})

function call(name, args) {
  return [
    {
      type: 'block-end',
      index: 0,
      block: { type: 'tool-call', id: 'provider-id', name, arguments: JSON.stringify(args) }
    },
    { type: 'finish', reason: { kind: 'tool-calls' } }
  ]
}

test('studio loads tool schemas through the catalog and returns resolved tool details before the next model step', async (t) => {
  let step = 0
  const f = fixture(t, async function* (request) {
    if (step++ === 0) {
      assert.ok(request.tools.some(tool => tool.name === 'studio_context'))
      assert.ok(!request.tools.some(tool => tool.name === 'studio_canvas'))
      yield* call('studio_context', { action: 'load_tools', groups: ['canvas'] })
    } else {
      assert.ok(request.tools.some(tool => tool.name === 'studio_canvas'))
      assert.match(JSON.stringify(request.messages.at(-1)), /studio_canvas/)
      assert.doesNotMatch(JSON.stringify(request.messages.at(-1)), /\[object Promise\]/)
      yield { type: 'text-delta', index: 0, text: '已加载画布功能。' }
      yield done
    }
  })
  const result = await f.run('catalog', '查看可用的画布功能')
  assert.equal(result.reply, '已加载画布功能。')
  assert.equal(step, 2)
  assert.equal(f.repository.approvals('P').length, 0)
})

test('independent studio prompt streams before completion; unrelated chat contains neither message nor work queue', async (t) => {
  const gate = Promise.withResolvers(),
    started = Promise.withResolvers(),
    views = []
  const f = fixture(t, async function* (request) {
    views.push(request)
    assert.match(request.system, /deepOperation/)
    assert.ok(request.system.includes(CINEMATIC_DIRECTION_GUIDE))
    assert.equal(request.model, 'creative')
    assert.ok(request.tools.length && request.tools.every((tool) => tool.name.startsWith('studio_')))
    if (views.length === 1) {
      yield { type: 'reasoning-delta', index: 0, text: 'internal' }
      yield { type: 'text-delta', index: 1, text: '你好' }
      started.resolve()
      await gate.promise
      yield { type: 'text-delta', index: 1, text: '，创作者。' }
    } else {
      assert.doesNotMatch(JSON.stringify(request.messages), /独立主对话/)
      yield { type: 'text-delta', index: 0, text: '第二条' }
    }
    yield done
  })
  const streamed = []
  f.queue.subscribe(
    'P',
    (reply) => {
      if (reply) streamed.push(reply.text)
    },
    'main'
  )
  const first = f.run('one', '独立主对话')
  await started.promise
  try {
    assert.equal(f.queue.status('P', 'main').active.replyText, '你好')
    assert.equal(f.state.chat.length, 0)
    assert.equal((await f.run('two', 'hi', 'second')).reply, '第二条')
    assert.ok(!streamed.includes('第二条'))
    assert.notEqual(views[0].sessionId, views[1].sessionId)
  } finally {
    gate.resolve()
  }
  assert.equal((await first).reply, '你好，创作者。')
  assert.equal(f.repository.getRun('one').sessionId, null)
  assert.equal(f.state.chat.length, 4)
})

test('a storyboard alone cannot finish a video request; all ready shots receive separate bound approvals', async (t) => {
  let rounds = 0
  const f = fixture(t, async function* (request) {
    if (rounds++ === 0) {
      yield { type: 'text-delta', index: 0, text: '已完成分镜，回复继续后开始生成。' }
      yield done
      return
    }
    assert.match(JSON.stringify(request.messages.at(-1)), /交付检查/)
    yield* call('studio_generate', {
      shots: [
        { nodeId: '镜头1', modelId: 'video-model' },
        { nodeId: '镜头2', modelId: 'video-model' }
      ]
    })
  })
  const result = await f.run('shoot', '制作一个两镜头视频')
  assert.equal(result.status, 'awaiting_approval')
  assert.equal(rounds, 2)
  const approvals = f.repository.approvals('P')
  assert.deepEqual(approvals.map((row) => row.binding.nodeId).sort(), ['镜头1', '镜头2'])
  assert.ok(
    approvals.every(
      (row) => row.threadId === 'main' && row.status === 'pending' && row.binding.modelId === 'video-model'
    )
  )
  await f.run('shoot', '制作一个两镜头视频')
  assert.equal(f.repository.approvals('P').length, 2)
  assert.equal(rounds, 2)
})

test('unverified completion claims stay incomplete; a status read cannot see other conversations', async (t) => {
  let requests = 0
  const f = fixture(t, async function* (request) {
    if (request.sessionId === otherSession || !otherSession) {
      otherSession = request.sessionId
      yield { type: 'text-delta', index: 0, text: '已生成全部视频。' }
      yield done
      return
    }
    if (requests++ === 0) {
      yield* call('studio_project', {})
      return
    }
    assert.doesNotMatch(JSON.stringify(request.messages), /私密请求|private-run/)
    yield { type: 'text-delta', index: 0, text: '当前项目已打开。' }
    yield done
  })
  let otherSession
  assert.equal((await f.run('private-run', '制作视频：私密请求')).status, 'needs_attention')
  assert.equal((await f.run('other', '当前状态', 'second')).reply, '当前项目已打开。')
})

test('a missing canvas revision is repaired by reading before the checked write', async (t) => {
  let round = 0
  const f = fixture(t, async function* (request) {
    switch (round++) {
      case 0:
        yield* call('studio_canvas', { action: 'native', name: 'moveNodes', args: {} })
        return
      case 1:
        assert.match(JSON.stringify(request.messages.at(-1)), /REVISION_REQUIRED/)
        yield* call('studio_canvas', { action: 'read' })
        return
      case 2:
        assert.match(JSON.stringify(request.messages.at(-1)), /fresh-revision/)
        yield* call('studio_canvas', {
          action: 'native',
          name: 'moveNodes',
          baseRevision: 'fresh-revision',
          args: {}
        })
        return
      default:
        yield { type: 'text-delta', index: 0, text: '已移动节点。' }
        yield done
    }
  })
  let writes = 0
  f.studio.readCanvas = async () => ({ revision: 'fresh-revision', nodes: [{ id: 'n' }] })
  f.studio.desk.toonflow = {
    canvasTarget: async () => ({}),
    call: async (name, args) => {
      assert.equal(name, 'studio:checked')
      assert.equal(args.baseRevision, 'fresh-revision')
      writes++
      return { details: { nodeIds: ['n'] } }
    }
  }
  const answer = await f.run('move', '把节点向右移动')
  assert.equal(answer.status, 'completed')
  assert.equal(writes, 1)
  assert.equal(f.repository.getRun('move').error, null)
})

test('separate generation calls in one provider response each prepare one confirmation', async (t) => {
  const f = fixture(t, async function* () {
    for (const [index, nodeId] of ['一', '二'].entries()) {
      yield {
        type: 'block-end',
        index,
        block: {
          type: 'tool-call',
          id: 'shot-' + index,
          name: 'studio_generate',
          arguments: JSON.stringify({ nodeId, modelId: 'video-model' })
        }
      }
    }
    yield { type: 'finish', reason: { kind: 'tool-calls' } }
  })
  const result = await f.run('parallel', '生成一条宣传视频')
  assert.equal(result.status, 'awaiting_approval')
  assert.equal(f.repository.approvals('P').length, 2)
})

test('a transient provider timeout retries the same model step and never executes an unfinished tool call', async (t) => {
  let requests = 0
  const snapshots = []
  const f = fixture(t, async function* (request) {
    snapshots.push(JSON.stringify(request.messages))
    requests++
    if (requests === 1) {
      yield* call('studio_project', {})
      return
    }
    if (requests === 2) {
      yield {
        type: 'block-end',
        index: 0,
        block: {
          type: 'tool-call',
          id: 'discarded',
          name: 'studio_generate',
          arguments: JSON.stringify({ nodeId: '镜头', modelId: 'video-model' })
        }
      }
      yield {
        type: 'finish',
        reason: { kind: 'error', failure: { code: 'TIMEOUT', message: 'Request timed out.' } }
      }
      return
    }
    yield* call('studio_generate', { nodeId: '镜头', modelId: 'video-model' })
  })
  const result = await f.run('retry', '生成一条视频')
  assert.equal(result.status, 'awaiting_approval')
  assert.equal(requests, 3)
  assert.equal(snapshots[1], snapshots[2])
  assert.equal(f.repository.approvals('P').length, 1)
  assert.equal(f.db.prepare("SELECT count(*) n FROM studio_steps WHERE tool='studio_project'").get().n, 1)
})

test('provider timeouts stop after two retries and keep the structured cause', async (t) => {
  let requests = 0
  const f = fixture(t, async function* () {
    requests++
    yield {
      type: 'finish',
      reason: { kind: 'error', failure: { code: 'TIMEOUT', message: 'Request timed out.' } }
    }
  })
  await assert.rejects(
    f.run('timeout', '继续'),
    (error) => error.code === 'TIMEOUT' && /响应超时/.test(error.message)
  )
  assert.equal(requests, 3)
  const run = f.repository.getRun('timeout')
  assert.equal(run.error.code, 'TIMEOUT')
  assert.equal(run.error.transient, true)
  assert.equal(run.status, 'needs_attention')
})

test('stopping during a provider retry cancels the wait and prevents another request', async (t) => {
  let requests = 0
  const f = fixture(t, async function* () {
    requests++
    yield {
      type: 'finish',
      reason: { kind: 'error', failure: { code: 'TIMEOUT', message: 'Request timed out.' } }
    }
  })
  const progress = f.queue.recordProgress.bind(f.queue)
  f.queue.recordProgress = (project, turn, event) => {
    progress(project, turn, event)
    if (event.type === 'model_retry') f.queue.cancel(project, turn)
  }
  await assert.rejects(f.run('stop-retry', 'hi'), (error) => error.name === 'AbortError')
  assert.equal(requests, 1)
  assert.equal(f.repository.getRun('stop-retry').status, 'cancelled')
})

test('native configuration reads work without a revision; independent repaired errors do not exhaust the run', async (t) => {
  let round = 0,
    writes = 0
  const f = fixture(t, async function* (request) {
    switch (round++) {
      case 0:
        yield* call('studio_canvas', { action: 'native', name: 'node:getConfig', args: { nodeId: '镜头' } })
        return
      case 1:
        yield* call('studio_canvas', {
          action: 'native',
          name: 'nodeTools',
          args: { nodeId: '镜头', name: 'node:getConfig', args: {} }
        })
        return
      case 2:
        assert.match(JSON.stringify(request.messages.at(-1)), /current-revision/)
        yield* call('studio_canvas', { action: 'native', name: 'moveNodes', baseRevision: 'stale', args: {} })
        return
      case 3:
        assert.match(JSON.stringify(request.messages.at(-1)), /REVISION_CONFLICT/)
        yield* call('studio_canvas', { action: 'read' })
        return
      case 4:
        yield* call('studio_canvas', {
          action: 'native',
          name: 'moveNodes',
          baseRevision: 'current-revision',
          args: {}
        })
        return
      case 5:
        yield* call('studio_canvas', { action: 'native', name: 'renameNodes', args: {} })
        return
      case 6:
        yield* call('studio_canvas', {
          action: 'native',
          name: 'renameNodes',
          baseRevision: 'after-move',
          args: {}
        })
        return
      default:
        yield { type: 'text-delta', index: 0, text: '已完成画布修改。' }
        yield done
    }
  })
  f.studio.readCanvas = async () => ({ revision: 'current-revision' })
  f.studio.desk.toonflow = {
    canvasTarget: async () => ({}),
    call: async (name, args) => {
      if (name === 'nodeTools') return { details: { config: {} }, revision: 'current-revision' }
      assert.equal(name, 'studio:checked')
      if (args.baseRevision === 'stale') throw Object.assign(Error('画布已修改'), { code: 'REVISION_CONFLICT' })
      writes++
      return { details: {}, revision: 'after-move' }
    }
  }
  const result = await f.run('repair', '继续整理画布')
  assert.equal(result.status, 'completed')
  assert.equal(writes, 2)
  assert.equal(f.repository.getRun('repair').repairRound, 0)
})

test('provider retry policy covers an empty response and a stream closed before its finish frame', async (t) => {
  let requests = 0
  const f = fixture(t, async function* () {
    requests++
    if (requests === 1) {
      yield {
        type: 'finish',
        reason: { kind: 'error', failure: { code: 'EMPTY_RESPONSE', message: 'empty response' } }
      }
      return
    }
    if (requests === 2) {
      yield { type: 'text-delta', index: 0, text: '不完整片段' }
      return
    }
    yield { type: 'text-delta', index: 0, text: '连接已恢复。' }
    yield done
  })
  const result = await f.run('empty', 'hi')
  assert.equal(requests, 3)
  assert.equal(result.reply, '连接已恢复。')
  assert.equal(result.status, 'completed')
})

test('a thrown transport failure retries a canvas read inside its existing tool step', async (t) => {
  let rounds = 0,
    reads = 0
  const f = fixture(t, async function* (request) {
    if (rounds++ === 0) {
      yield* call('studio_canvas', { action: 'read' })
      return
    }
    assert.match(JSON.stringify(request.messages.at(-1)), /fresh-canvas/)
    yield { type: 'text-delta', index: 0, text: '已读取画布。' }
    yield done
  })
  f.studio.readCanvas = async () => {
    reads++
    if (reads === 1) throw Object.assign(Error('connection closed'), { code: 'TRANSPORT' })
    return { revision: 'fresh-canvas' }
  }
  const result = await f.run('read-retry', '检查当前画布')
  assert.equal(result.status, 'completed')
  assert.equal(reads, 2)
  assert.equal(rounds, 2)
  assert.equal(f.db.prepare("select count(*) n from studio_steps where tool='studio_canvas'").get().n, 1)
})

test('a cancelled canvas request sends its exact cancellation to the browser connection', async (t) => {
  const { StudioCanvasChannel } = await import('../media-desk/src/studio/canvas-channel.js')
  const events = []
  const channel = new StudioCanvasChannel({
    event(project, type, body) {
      events.push({ project, type, body })
    }
  })
  channel.connect('P', 'tab', { canvasId: '画布', ready: true })
  const stop = new AbortController()
  const request = channel.call(
    'P',
    'nodeTools',
    { name: 'node:setConfig' },
    { connectionId: 'tab', canvasId: '画布' },
    stop.signal
  )
  stop.abort(new DOMException('停止', 'AbortError'))
  await assert.rejects(request, (error) => error.name === 'AbortError')
  assert.equal(channel.pending.size, 0)
  assert.equal(events[1].type, 'canvas.cancel')
  assert.equal(events[1].body.requestId, events[0].body.requestId)
  assert.equal(events[1].body.connectionId, 'tab')
})

test('disconnecting an obsolete tab releases its pending read and targets the current canvas on recovery', async (t) => {
  const { StudioCanvasChannel } = await import('../media-desk/src/studio/canvas-channel.js')
  const events = []
  const channel = new StudioCanvasChannel({
    event(project, type, body) {
      events.push({ project, type, body })
    }
  })
  channel.connect('P', 'old', { canvasId: '画布', ready: true })
  const request = channel.call('P', 'studio:read', {}, { connectionId: 'old', canvasId: '画布' })
  channel.connect('P', 'current', { canvasId: '画布', ready: true })
  channel.disconnect('old')
  await assert.rejects(request, (error) => error.code === 'CANVAS_DISCONNECTED')
  assert.equal(channel.pending.size, 0)
  assert.equal(channel.client('P', 'old', '画布').id, 'current')
  assert.equal(events.at(-1).type, 'canvas.cancel')
})
