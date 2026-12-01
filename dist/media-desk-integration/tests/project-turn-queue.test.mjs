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

test('edited queued messages capture the new instruction and its remaining material references together', async () => {
  const queue = new ProjectTurnQueue()
  const gate = Promise.withResolvers()
  const active = queue.submit('film',{turnId:'active'},()=>gate.promise)
  const original = {turnId:'narration',message:'用 @片头旁白 做旁白，从 2 秒开始',materialIds:['voice'],mentionOffsets:{voice:2}}
  const waiting = queue.submit('film',original,(_signal,_parent,job)=>job.selectionOverride)
  const edit = (expectedText,message) => queue.update('film',{turnId:original.turnId,action:'edit',expectedText,message},
    async()=>[{id:'voice',title:'片头旁白'}], async(_body,_message,edited)=>({message:edited.message,
      materialIds:edited.materialIds,offsets:edited.mentionOffsets}))
  try {
    const changed = '请用 @片头旁白 做旁白，从 8 秒开始'
    await edit(original.message,changed)
    assert.deepEqual(queue.projects.get('film').waiting[0].selectionOverride,
      {message:changed,materialIds:['voice'],offsets:{voice:3}})
    await edit(changed,'先看看当前序列')
  } finally { gate.resolve() }
  await active
  assert.deepEqual(await waiting,{message:'先看看当前序列',materialIds:[],offsets:{}})
})

test('project chat HTTP routes cancel inference, carry the original task and references, and recover accepted IDs', { timeout: 12000 }, async t => {
  const root = await mkdtemp(join(tmpdir(), 'desk-chat-'))
  const previous = process.env.DSH_HOME
  process.env.DSH_HOME = root
  const cleanup = []
  t.after(async () => {
    for (const stop of cleanup.reverse()) stop()
    if (previous === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = previous
    await rm(root, { recursive: true, force: true })
  })
  const calls = []
  const started = Promise.withResolvers()
  const guideStarted = Promise.withResolvers()
  const finishGuide = Promise.withResolvers()
  const services = {
    connection: { requestRejection: () => null, admit: () => ({peer:{principal:{kind:"owner"}}}) },
    agentDefaultModel: { currentSelection: () => ({ provider: 'test', model: 'local' }) },
    llm: { prepareCall: async () => ({ async *stream({ messages, signal }) {
      const input = JSON.parse(messages[0].content[0].text)
      calls.push(input)
      if (calls.length === 1) {
        started.resolve()
        await new Promise(resolve => signal.addEventListener('abort', resolve, { once: true }))
        // A provider can finish late even after receiving the signal.
        yield { type: 'text-delta', text: '{"action":"script","script":"过时脚本"}' }
        return
      }
      if (input.currentMessage === '改成竖屏') {
        guideStarted.resolve()
        await finishGuide.promise
        yield { type: 'text-delta', text: '{"action":"script","script":"竖屏脚本"}' }
      } else yield { type: 'text-delta', text: '{"action":"reply","reply":"收到"}' }
    } }) },
  }
  let handle
  MediaDesk.apply({ get: key => services[key], effect(fn) { const off = fn(); if (off) cleanup.push(off) },
    webServer: { register(route) { handle = route.handler } } })
  async function api(path, body) {
    const req = Readable.from(body ? [Buffer.from(JSON.stringify(body))] : [])
    Object.assign(req, { method: body ? 'POST' : 'GET', url: '/media-desk/' + path, headers: {} })
    let json
    const res = { setHeader() {}, end(data) { json = JSON.parse(data) } }
    await handle(req, res)
    return { status: res.statusCode, json }
  }
  const store = new Store()
  const item = { id: 'project', title: '队列测试', body: '雨后的车站', materials: [{kind:'text', title:'美术说明', text:'暖光'}] }
  await store.mutate('fixture', s => { s.items = [item] })
  const ref = itemMaterials(item).find(row => row.title === '美术说明')
  const turn = message => ({ creative: true, focusId: item.id, message, turnId: randomUUID(), materialIds: [] })
  const first = { ...turn('写一份脚本'), materialIds: [ref.id] }
  const original = api('chat', first)
  await started.promise
  const queued = turn('最后再回答')
  assert.equal((await api('chat/submit', queued)).status, 202)
  assert.equal((await api('chat/clear', {itemId:item.id})).status, 409)
  const change = (row, action, extra = {}) => api('chat/queue', {
    focusId: item.id, turnId: row.turnId, expectedText: row.message, action, ...extra,
  })
  const attached = { ...turn('参考 @美术说明'), materialIds:[ref.id], mentionOffsets:{[ref.id]:3} }
  await api('chat/submit', attached)
  await change(attached, 'edit', {message:'先参考 @美术说明'})
  attached.message = '先参考 @美术说明'
  assert.equal((await change(attached, 'edit', {message:'只看文字'})).status, 200)
  attached.message = '只看文字'
  const removed = turn('删除这一条')
  await api('chat/submit', removed)
  assert.equal((await change(removed, 'remove')).status, 200)
  assert.equal((await api('chat/submit', removed)).status, 409)
  const guide = turn('改成方形')
  await api('chat/submit', guide)
  assert.equal((await change(guide, 'edit', {message:'改成竖屏'})).status, 200)
  assert.equal((await change(guide, 'remove')).status, 409)
  guide.message = '改成竖屏'
  assert.equal((await change(guide, 'steer', {activeId:randomUUID()})).status, 409)
  assert.equal((await change(guide, 'steer', {activeId:first.turnId})).status, 200)
  await guideStarted.promise
  assert.equal((await original).json.answer.interrupted, true)
  assert.equal((await store.read()).items[0].drafts?.script, undefined)
  assert.deepEqual(calls[1].interruptedTask.instructions, [first.message])
  assert.match(JSON.stringify(calls[1].references), /暖光/)
  await api('chat/submit', guide)
  finishGuide.resolve()
  await api('chat', attached)
  await api('chat/submit', guide)
  const { json } = await api('chat/activity?id=project')
  assert.equal(calls.length, 4)
  assert.equal(calls[3].currentMessage, attached.message)
  assert.doesNotMatch(JSON.stringify(calls[3].references), /暖光/)
  assert.equal(json.activity.active, null)
  assert.equal(json.item.drafts.script.text, '竖屏脚本')
  assert.deepEqual(json.chat.filter(m => m.role === 'user').map(m => m.text), [first.message,guide.message,queued.message,attached.message])
  assert.equal((await api('chat/activity?id=project&after=' + json.chat.at(-1).id)).json.chat, undefined)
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

test('a delegated native tool can enter its own project slot while ordinary followups wait', {timeout:7000}, async t => {
  const root = await mkdtemp(join(tmpdir(), 'desk-native-turn-'))
  const previous = process.env.DSH_HOME
  process.env.DSH_HOME = root
  const stops = []
  t.after(async () => {
    for (const stop of stops.reverse()) stop()
    if (previous === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = previous
    await rm(root, {recursive:true,force:true})
  })
  const nativeEvents = []
  const sessionId = 'native-delegate'
  const idle = Promise.withResolvers()
  const promptStarted = Promise.withResolvers()
  const allowNested = Promise.withResolvers()
  const agent = {id:sessionId,session:{snapshotEvents:()=>nativeEvents},whenIdle:()=>idle.promise}
  const agents = new Map([[sessionId,agent]])
  const tools = new Map()
  const messages = []
  let handler
  const ctx = {
    agents, tools:{register(tool){tools.set(tool.name,tool)}},
    workspaceRegistry:{create:async()=>({id:'workbench'}),archivedSessionIds:[],archiveSession:async()=>{},unarchiveSession:async()=>{}},
    connection:{requestRejection(){},admit(){return {peer:{principal:{kind:'owner'}}}}},
    webServer:{register(route){handler=route.handler}},
    get(key){return this[key]},
    effect(fn){const off=fn();if(typeof off==='function')stops.push(off)},
    inject(keys,fn){if(keys.every(k=>this[k]))fn(this)},
    agentDefaultModel:{currentSelection:()=>({provider:'test',model:'local'})},
    llm:{resolveCallConfig:async()=>({}),prepareCall:async()=>({async *stream({messages:input}){
      const {message}=JSON.parse(input[0].content[0].text)
      messages.push(message)
      yield {type:'text-delta',text:JSON.stringify({mode:'done',reply:'已回答 '+message})}
    }})},
    sessionController:{
      create:async()=>({sessionId}),rename:async()=>{},agents:{selectForNextRequest(){}},
      async prompt({requestId}){
        nativeEvents.push({type:'user/message',data:{source:{rpcId:requestId,kind:'user'}}})
        promptStarted.resolve()
        await allowNested.promise
        const result=await tools.get('workbench_project_chat').execute({id:'one',message:'查看选中的节点'}, {agent,callId:'nested',signal:new AbortController().signal})
        assert.equal(result.reply,'已回答 查看选中的节点')
        nativeEvents.push({type:'assistant/message',data:{turn:1,message:{content:[{type:'text',text:'原生任务完成'}]}}},
          {type:'turn/end',data:{turn:1,reason:{kind:'completed'}}})
        idle.resolve()
      },
    },
  }
  MediaDesk.apply(ctx)
  await new Store().mutate('fixture',s=>{s.items=[{id:'one',title:'项目'}]})
  async function chat(path,message){
    const req=Readable.from([Buffer.from(JSON.stringify({focusId:'one',creative:true,turnId:randomUUID(),message}))])
    Object.assign(req,{url:'/media-desk/'+path,method:'POST',headers:{},socket:{remoteAddress:'127.0.0.1'}})
    let data
    await handler(req,{setHeader(){},end(raw){data=JSON.parse(raw)}})
    return data
  }
  const parent=chat('chat','/harness 查看项目画布')
  await promptStarted.promise
  const activity=await chat('chat/submit','之后再问')
  assert.equal(activity.waiting.length,1)
  allowNested.resolve()
  assert.equal((await parent).answer.text,'原生任务完成')
  await chat('chat','最后一条')
  assert.deepEqual(messages,['查看选中的节点','之后再问','最后一条'])
})
