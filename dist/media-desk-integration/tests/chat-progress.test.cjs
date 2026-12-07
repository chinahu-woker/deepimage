const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { transformSync,buildSync } = require('esbuild')
const { test } = require('node:test')

test('chat keeps reporting background production after its reply, and stops on terminal states', async () => {
  const { createDoHandwriting } = await import('../shared/do-handwriting.js')
  const { chatKey, inConversation } = await import('../media-desk/src/project-chat.js')
  const { getShotVideoTask, getShotVideoVersions } = await import('../media-desk/src/video-versions.js')
  const React = {
    createElement: (type, props, ...children) => ({ type, props: { ...props, children: children.flat(Infinity) } }),
    useState: value => [typeof value === 'function' ? value() : value, () => {}],
    useRef: value => ({ current: value }), useMemo: fn => fn(), useId: () => 'progress',
    useEffect() {}, useLayoutEffect() {},
  }
  const DoHandwriting = createDoHandwriting(React)
  const Loading = props => React.createElement(DoHandwriting, { compact: true, ...props })
  let snapshot
  const cancellations=[]
  const noop = () => null
  const imports = {
    react: React,
    './loading.jsx': { Loading },
    './agent-ui.jsx': {
      AgentPrompt: ({children}) => React.createElement('div',null,...children),
      AgentStatus: ({label}) => React.createElement('div',{role:'status'},label),
      AgentAppearance: noop,
      AgentCopyButton: noop,
    },
    './mention-editor.jsx': { UserMessageBody: ({message}) => React.createElement('span',null,message.text) },
    './util.js': { renderMarkdown: text => text },
    '../src/project-chat.js': { chatKey, inConversation },
    '../src/video-versions.js': { getShotVideoTask, getShotVideoVersions },
    './desk.js': { useDesk: selector => selector(snapshot),toast:noop,updateQueuedChat:async(...args)=>cancellations.push(args) },
    './turn-choices.jsx': { useConversationChoices: () => [{ models: {} }, noop, noop] },
    './i18n.js': { t: (text, values = {}) => text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '') },
    '@toonflow/node-shared/promptTemplates': { h3AgentTemplates: [] },
  }
  function load(name) {
    const output = { exports: {} }
    const source = fs.readFileSync(path.join(__dirname, '../media-desk/client/', name), 'utf8')
    const { code } = transformSync(source, { loader: 'jsx', format: 'cjs', jsxFactory: 'React.createElement' })
    vm.runInNewContext(code, { module: output, exports: output.exports, require: name => imports[name] || new Proxy({}, { get: () => noop }) })
    return output.exports
  }
  imports['./project-feedback.jsx'] = load('project-feedback.jsx')
  imports['./agent-activity.jsx'] = load('agent-activity.jsx')
  imports['./project-chat-timeline.js'] = load('project-chat-timeline.js')
  imports['./chat-execution.jsx'] = load('chat-execution.jsx')
  const { ChatPanel } = load('chat.jsx')
  const flatten = element => {
    if (!element || typeof element !== 'object') return []
    if (typeof element.type === 'function') return flatten(element.type(element.props))
    return [element, ...(element.props.children || []).flatMap(flatten)]
  }
  const render = (production, options = {}) => {
    snapshot = { state: { items: [{ id: options.otherProject ? 'other' : 'project', production, videoProject: options.videoProject }], chat: options.chat || [
      { id: 'reply', itemId: 'project', role: 'assistant', text: '任务已交给后台。',...options.reply },
    ] }, projectChats: options.projectActivity ? { [chatKey('project',options.threadId)]: options.projectActivity } : options.pendingVideo ? { project: { resumeVideo: options.pendingVideo } } : options.studioRun ? { [chatKey('project',options.threadId)]:{studioRun:options.studioRun} } : options.activity ? { project: { active: { id: 'turn', text: '继续创作' },cancelling:options.cancelling } } : {}, creativeDrafts: {}, thinking: false,activeProjectCanvas:options.activeProjectCanvas }
    return flatten(ChatPanel({ itemId: 'project', creative: true, suggestions: [], ...options }))
  }
  const statuses = (production, options) => render(production, options).filter(node => node.type === 'svg' && node.props.className?.includes('has-dots'))
  const feedback = nodes => nodes.find(node => node.type === 'section' && node.props['aria-label'] === '项目执行状态')
  const text = nodes => nodes.flatMap(node => node.props.children.filter(value => typeof value === 'string' || typeof value === 'number')).join(' ')
  const running = { status: 'running', stage: 'brief', article: '', images: [] }
  const stopButtons=nodes=>nodes.filter(node=>node.type === 'button' && node.props['aria-label'] === '停止')
  assert.equal(stopButtons(render(null)).length,0,'idle conversation shows no misleading stop action')
  const queuedStop=stopButtons(render(null,{activity:true}));assert.equal(queuedStop.length,1)
  await queuedStop[0].props.onClick()
  assert.equal(cancellations[0][1].turnId,'turn')
  const recovered=render(null,{studioRun:{id:'recovered',status:'running'},threadId:'other'})
  assert.equal(stopButtons(recovered).length,1,'a Harness run outside the old chat queue can be stopped')
  await stopButtons(recovered)[0].props.onClick()
  assert.equal(cancellations[1][0],'project');assert.equal(cancellations[1][1].turnId,'recovered');assert.equal(cancellations[1][1].threadId,'other')
  assert.ok(render(null,{activity:true,cancelling:true}).some(node=>node.type==='button' && node.props['aria-label']==='停止中…' && node.props.disabled))
  const scopedCanvas={itemId:'project',canvasId:'canvas',selectedNodeIds:['first','second']}
  assert.ok(!text(render(null,{canvasBound:true,activeProjectCanvas:scopedCanvas})).includes('已选中 2 个节点'),'selection stays implicit in the composer')
  assert.ok(!text(render(null,{canvasBound:true,activeProjectCanvas:{...scopedCanvas,itemId:'other'}})).includes('已选中 2 个节点'),'another project cannot become the agent target')
  assert.ok(!text(render(null,{canvasBound:true,activeProjectCanvas:{...scopedCanvas,editor:{revision:'one'}}})).includes('当前创作范围'))
  const openedCanvas=[]
  const execution=render(null,{onReceipt:(target,receipt)=>openedCanvas.push([target,receipt.nodeId]),reply:{
    receipts:[{kind:'harness',text:'studio_canvas · 已执行',callId:'call'},{kind:'workspace',target:'canvas',nodeId:'output',text:'查看产物'}],
    errors:['studio_canvas：'+JSON.stringify({code:'INVALID_ARGUMENT',message:'missing nodeIds'})],
  }})
  assert.ok(execution.some(node=>node.type==='button' && node.props['aria-expanded']===false && node.props.className==='md-thought-head'),'execution records start collapsed')
  assert.ok(text(execution).includes('missing nodeIds'),'show the actual actionable failure reason')
  assert.ok(execution.some(node=>node.type==='pre' && node.props.children.join('').includes('missing nodeIds')),'technical details are preserved for inspection')
  execution.find(node=>node.type==='button' && node.props.className?.includes('md-receipt')).props.onClick()
  assert.deepEqual(openedCanvas,[['canvas','output']],'the output still opens the actual canvas node')
  assert.equal(statuses(null, { activity: true }).length, 1, 'active reply shows one running indicator')
  assert.ok(!text(render(null, { activity: true })).includes('正在处理'), 'the waiting mark does not use a vague processing label')
  assert.equal(statuses(running).length, 1, 'background work remains visible after the reply ends')
  assert.equal(statuses({ ...running, stage: 'making' }).length, 1, 'writing remains visible')
  assert.equal(statuses({ ...running, stage: 'making', article: '稿件', images: [{ status: 'running' }] }).length, 1)
  for (const status of ['done', 'failed', 'cancelled']) assert.equal(statuses({ status }).length, 0, status + ' must stop the running indicator')
  assert.equal(statuses({ status: 'done', images: [{ status: 'running' }] }).length, 1, 'individual image regeneration is still work')
  assert.equal(statuses(running, { activity: true }).length, 1, 'reply and background work do not duplicate feedback')
  assert.equal(statuses(running, { otherProject: true }).length, 0, 'another project cannot make this conversation look busy')
  assert.equal(statuses(null, { planning: '后台分镜设计中' }).length, 1, 'background planning does not depend on an active reply')
  for (const field of ['videoTask', 'video']) {
    for (const status of ['submitting', 'processing']) assert.equal(statuses(null, { videoProject: { shots: [{ [field]: { status } }] } }).length, 1, 'background video execution stays visible')
    for (const status of ['ready', 'failed', 'cancelled', 'unknown', 'waiting']) assert.equal(statuses(null, { videoProject: { shots: [{ [field]: { status } }] } }).length, 0, 'stopped or uncertain video work must not appear to be running')
  }
  const done = { status: 'done', stage: 'done', article: '已经写好的稿件', cover: { status: 'done', src: 'cover.jpg' }, images: [{ status: 'done', src: 'image.jpg' }] }
  assert.equal(feedback(render(done)).props['data-state'], 'ready', 'completed output keeps a result card after the animation ends')
  assert.equal(feedback(render(done)).props['data-state'], 'ready', 'the saved project alone restores completion feedback')
  const partial = render({ ...done, images: [{ status: 'failed', error: '图片服务暂不可用' }] })
  assert.equal(feedback(partial).props['data-state'], 'error', 'a finished producer with failed images cannot report total success')
  assert.ok(text(partial).includes('图片服务暂不可用'), 'failure cause is visible without opening another panel')
  assert.equal(feedback(render({ ...done, cover: { status: 'skipped' }, needsProvider: true })).props['data-state'], 'partial')
  assert.equal(feedback(render({ ...done, cover: { status: 'idle', src: 'old-cover.jpg' } })).props['data-state'], 'partial', 'an interrupted redraw cannot count an old image as a newly completed result')
  assert.equal(feedback(render({ ...done, status: 'cancelled' })).props['data-state'], 'cancelled')
  assert.equal(feedback(render(null, { videoProject: { shots: [{ videoTask: { status: 'unknown', message: '请先确认原任务' } }] } })).props['data-state'], 'unknown')
  const remaining = render(null, { pendingVideo: { origin: 'request', canvasId: 'main', shots: [1, 2] }, videoProject: { shots: [{ videoTask: { status: 'ready', src: 'first.mp4' } }, {}] } })
  assert.equal(feedback(remaining).props['data-state'], 'partial', 'an unsubmitted requested shot remains part of the requested work')
  assert.ok(text(remaining).includes('1/2 镜'))
  const opened = []
  let openedDraft
  const result = render(done, { onReceipt: (target, receipt) => { opened.push(target); if (target === 'article') openedDraft = receipt }, videoProject: { shots: [{ videoTask: { status: 'ready', src: 'video.mp4' } }] } })
  for (const button of result.filter(node => node.type === 'button' && ['查看稿件', '查看配图', '查看视频'].some(label => node.props.children.includes(label)))) button.props.onClick()
  assert.deepEqual(opened, ['article', 'asset:cover.jpg', 'shot-video:0'], 'result actions address the current project output')
  assert.equal(openedDraft.card, 'article', 'the draft result opens the existing document editor')

  const chat = [
    {id:'old-question',turnId:'old',itemId:'project',role:'user',text:'生成关键帧'},
    {id:'old-answer',turnId:'old',itemId:'project',role:'assistant',text:'等待生成'},
  ]
  const studioActivity = {
    runs:[{id:'internal',input:{internal:true,parentRunId:'old'}}],
    jobs:[{id:'image',kind:'image',status:'unknown',request:{runId:'old'}},{id:'video',kind:'video',status:'completed',request:{runId:'internal'}}],
    approvals:[{id:'old-fee',runId:'old'},{id:'next-fee',runId:'next'}],
    renderApprovals: rows => React.createElement('div',null,rows.map(row=>row.id)),
  }
  const active = {id:'next',text:'继续',replyText:'正在读取画布'}
  const projectActivity = {active,studioRun:{id:'old',status:'awaiting_generation'}}
  const order = nodes => nodes.flatMap(node=>[...node.props.children,node.props.dangerouslySetInnerHTML?.__html])
  const inOrder = (parts,expected) => {
    let last = -1
    for (const part of expected) {
      const next = parts.indexOf(part)
      assert.ok(next > last,part + ' appears in the correct turn and order')
      last = next
    }
  }
  const transcript = render(null,{chat,canvasBound:true,studioActivity,projectActivity})
  inOrder(order(transcript),['等待生成','图片生成 · 待核对','视频生成 · 已完成','old-fee','继续','正在执行本轮创作…','正在读取画布','next-fee'])
  assert.equal(order(transcript).includes('等待原生成任务'),false)
  const nextTurn = {id:'following',text:'下一条',replyText:'下一条的回复'}
  const handoff = {active:nextTurn,transcriptHandoff:[active]}
  inOrder(order(render(null,{chat,canvasBound:true,studioActivity,projectActivity:handoff})),['old-fee','继续','正在读取画布','next-fee','下一条','下一条的回复'])
  const persisted = [
    ...chat,
    {id:'next-question',turnId:'next',itemId:'project',role:'user',text:'继续'},
    {id:'next-answer',turnId:'next',itemId:'project',role:'assistant',text:'已读取画布'},
  ]
  const finished = order(render(null,{chat:persisted,canvasBound:true,studioActivity,projectActivity:handoff}))
  inOrder(finished,['old-fee','继续','已读取画布','next-fee','下一条','下一条的回复'])
  assert.equal(finished.filter(value=>value==='继续').length,1)
  assert.equal(finished.includes('正在读取画布'),false)
})

test('requests about the selected character keep the visible canvas selection in the submitted message',async()=>{
  const {outputFiles}=buildSync({entryPoints:[path.join(__dirname,'../media-desk/client/desk.js')],bundle:true,write:false,format:'cjs',platform:'browser',external:['react']})
  const output={exports:{}},submitted=[]
  const sandbox={module:output,exports:output.exports,require:()=>({}),crypto:globalThis.crypto,AbortSignal,URLSearchParams,setTimeout,clearTimeout,console,
    fetch:async(_url,options)=>{submitted.push(JSON.parse(options.body));return {ok:true,json:async()=>({epoch:'host',revision:submitted.length,active:{id:'turn'},waiting:[]})}}}
  vm.runInNewContext(outputFiles[0].text,sandbox)
  const {setDesk,sendChat}=output.exports
  setDesk({state:{items:[{id:'project'}],chat:[]},focusId:'project',activeProjectCanvas:{itemId:'project',canvasId:'canvas',connectionId:'connection',selectedNodeIds:['character'],selectedMediaOutputs:[{nodeId:'character',versionId:'take-2',outputs:[]}]}})
  for(const message of ['重新生成这个角色图','根据选中的节点设计角色素材','给选中的人物设定补充三视图']) {
    assert.equal(await sendChat(message,{creative:true,delivery:true,projectId:'project',references:[]}),true)
    const body=submitted.at(-1)
    assert.equal(body.selectedNodeIds.join(','),'character');assert.equal(body.canvasId,'canvas');assert.equal(body.connectionId,'connection');assert.equal(body.selectedVersionId,'take-2')
  }
})

test('an immediate project reply refreshes the transcript even without a queue event',async()=>{
  const {outputFiles}=buildSync({entryPoints:[path.join(__dirname,'../media-desk/client/desk.js')],bundle:true,write:false,format:'cjs',platform:'browser',external:['react']})
  const output={exports:{}}
  const activity={epoch:'host',revision:0,active:null,waiting:[]}
  const response=body=>({ok:true,json:async()=>body})
  let chat=[]
  let polls=0
  const timers=new Set()
  const sandbox={module:output,exports:output.exports,require:()=>({}),crypto:globalThis.crypto,AbortSignal,URLSearchParams,console,
    setTimeout:callback=>timers.add(callback),clearTimeout:()=>timers.clear(),
    fetch:async(url,options)=>{
      if (url==='media-desk/chat/submit') {
        const {turnId,message:text}=JSON.parse(options.body)
        chat=[{id:'question',itemId:'project',turnId,role:'user',text},{id:'answer',itemId:'project',turnId,role:'assistant',text:'任务进度'}]
        return response(activity)
      }
      assert.match(url,/^media-desk\/chat\/activity\?/)
      polls++
      return response({activity,chat})
    },
  }
  vm.runInNewContext(outputFiles[0].text,sandbox)
  const {setDesk,getDesk,sendChat,watchProjectChat}=output.exports
  setDesk({state:{items:[{id:'project'}],chat:[]}})
  const stop=watchProjectChat('project','main')
  try {
    await new Promise(resolve=>setImmediate(resolve))
    assert.equal(polls,1)
    assert.equal(await sendChat('查询进度',{creative:true,delivery:true,projectId:'project',references:[]}),true)
    await new Promise(resolve=>setImmediate(resolve))
    assert.equal(polls,2)
    assert.equal(getDesk().state.chat.map(row=>row.id).join(','),'question,answer')
  } finally { stop() }
})
