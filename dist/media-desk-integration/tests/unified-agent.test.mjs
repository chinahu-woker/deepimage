import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { Store } from '../media-desk/src/store.js'
import { runCanvasAgent } from '../media-desk/src/canvas-agent.js'
import { WorkflowRunner } from '../media-desk/src/workflow-runner.js'
import { resolveProjectInput } from '../media-desk/src/project-input.js'
import { itemMaterials } from '../media-desk/src/creative-materials.js'

const account = { id:1, modelDetails:{
  embed:{category:'embedding',inputs:['text']},
  rank:{category:'rerank',inputs:['text']},
  vision:{category:'ocr',inputs:['image']},
  whisper:{category:'asr',inputs:['audio'],endpoints:['openai']},
} }
const workbench = { system:'Manage workbench.', user:'Workbench context.' }
const raw = (tool,args) => ({ mode:'tools', calls:[{ tool,args }] })
const model = (...steps) => async () => ({ model:'mock',text:JSON.stringify(steps.shift() || {mode:'done',reply:'已执行'}) })
const home = { workbench, workflowTurn:'test-turn' }

async function setup(t) {
  const dir = await mkdtemp(join(tmpdir(),'unified-agent-'))
  t.after(() => rm(dir,{recursive:true,force:true}))
  const store = new Store(dir)
  await store.read()
  return store
}

test('home and project share workflow tool routing and input binding', async t => {
  const store = await setup(t)
  const spec = { id:'sample',name:'示例工作流',available:true,kind:'minimax_h3',
    rates:[{resolution:'480p',price:40}],fields:{ prompt:{type:'prompt',required:true},resolution:{type:'enum',options:['480p'],default:'480p'},duration:{type:'integer',min:1,default:1} } }
  const submissions = []
  const runner = new WorkflowRunner({ store,catalog:()=>({id:1,workflows:{rows:[spec]}}),key:async()=> 'test',
    detail:async()=>spec,fetcher:async (url,opts)=>{
      submissions.push(JSON.parse(opts.body).inputs.prompt)
      return Response.json({task_id:'task-'+submissions.length})
    },
  })
  t.after(()=>runner.stop())
  const env = { store, desk:{ activeCatalog:()=>account }, workflowRunner:runner, message:'帮我跑这个 ComfyUI 工作流' }
  const call = raw('startWorkflow',{workflowId:spec.id,inputs:{prompt:'train'}})
  const receipts = []
  await runCanvasAgent({}, null, { ...env,...home,receipts }, model(raw('describeWorkflow',{workflowId:spec.id}), call, call))
  assert.deepEqual(submissions,['train'])
  const state = await store.read()
  const item = state.items.find(row=>row.id === receipts[0].target)
  assert.equal(item.workflowRuns[0].status,'queued')
  assert.equal(item.workflowRuns.length,1)
  await runCanvasAgent({},null,{ ...env,item,workflowTurn:'project-turn',receipts:[] },model(call))
  assert.deepEqual(submissions,['train','train'])
})

test('analysis tools dispatch real specialized protocols, authorize current-turn intent and preserve vectors', async t => {
  const store = await setup(t)
  const image = {kind:'image',title:'时刻表',src:'media-desk/files/test.png'}
  const audio = {kind:'audio',title:'录音',src:'media-desk/files/test.wav'}
  await writeFile(join(store.filesDir,'test.png'),Buffer.from([1,2,3]))
  await writeFile(join(store.filesDir,'test.wav'),Buffer.from([4,5,6]))
  await store.mutate('',s=>{s.items.push({id:'timetable',title:'车站时刻表',materials:[image,audio]})},{undoable:false})
  const actual = []
  const desk = { activeCatalog:()=>account, relayRequest:async ({path,body})=>{
    actual.push(path)
    if (path === '/v1/embeddings') return { data:[{index:0,embedding:[1,2,3]}] }
    if (path === '/v1/rerank') return { results:[{index:1,relevance_score:.9}] }
    if (path === '/v1/chat/completions') {
      assert.equal(body.messages[0].content[0].image_url.url,'data:image/png;base64,AQID')
      return { choices:[{message:{content:'往北'}}] }
    }
    assert(body instanceof FormData)
    assert.equal(body.get('model'),'whisper')
    assert.deepEqual(Buffer.from(await body.get('file').arrayBuffer()),Buffer.from([4,5,6]))
    return {text:'北行末班车'}
  } }
  const analysis = (category,args) => raw('runRelayModel',{category,args})
  const receipts = []
  await runCanvasAgent({},null,{...home,store,desk,receipts,message:'把「末班车」转成向量'},model(analysis('embedding',{input:'末班车'})))
  assert.deepEqual(JSON.parse(await readFile(join(store.filesDir,receipts[0].href.split('/').at(-1)))).data,[{index:0,embedding:[1,2,3]}])
  await runCanvasAgent({},null,{...home,store,desk,receipts:[],message:'用 Rerank 按相关性排序'},model(analysis('rerank',{query:'甲',documents:['乙','甲']}),raw('runRelayModel',{category:'rerank',model:'rank',args:{documents:['乙','甲'],query:'甲'}})))
  assert.equal(resolveProjectInput('这张图片上写了什么？',{materials:[image]}).mode,'assistant')
  await runCanvasAgent({},null,{...home,store,desk,receipts:[],message:'车站时刻表项目的图片上写了什么？'},model(analysis('ocr',{})))
  const item = (await store.read()).items.find(row=>row.id==='timetable')
  const row = itemMaterials(item).find(row=>row.kind==='audio')
  await runCanvasAgent({},null,{store,desk,receipts:[],item:{...item,creativeReferences:[row]},message:'把录音转换成文本'},model(analysis('asr',{})))
  await assert.rejects(runCanvasAgent({},null,{...home,store,desk,receipts:[],materials:[image],message:'不要用 OCR，只解释 OCR 怎么工作'},model(analysis('ocr',{}))),/本轮需要明确/)
  await assert.rejects(runCanvasAgent({},null,{...home,store,desk,receipts:[],materials:[image],message:'这个 OCR 模型支持什么图片格式？'},model(analysis('ocr',{}))),/本轮需要明确/)
  assert.deepEqual(actual,['/v1/embeddings','/v1/rerank','/v1/chat/completions','/v1/audio/transcriptions'])
})

test('cancelling a workflow while the detail is in flight prevents submission', async t => {
  const store = await setup(t)
  await store.mutate('',s=>{s.items.push({id:'example',title:'Example'})},{undoable:false})
  const controller = new AbortController()
  const spec = { id:'sample',name:'Test',available:true,kind:'minimax_h3',rates:[{resolution:'480p',price:40}],
    fields:{ resolution:{type:'enum',options:['480p'],default:'480p'}, duration:{type:'integer',default:1} } }
  const runner = new WorkflowRunner({ store, catalog:()=>({id:1,workflows:{rows:[spec]}}),key:async()=> 'test',
    detail:async()=>{controller.abort();return spec},fetcher:()=>assert.fail('cancelled workflow must not reach the relay'),
  })
  t.after(()=>runner.stop())
  await assert.rejects(runner.start({id:'example',workflowId:spec.id,inputs:{}},[],'cancel-turn',controller.signal),/aborted/)
  assert.equal((await store.read()).items.find(row=>row.id==='example').workflowRuns,undefined)
})

test('the creation home corrects a model that tries to delegate an ordinary workbench request', async () => {
  const result = await runCanvasAgent({}, null, {
    ...home, receipts:[], message:'给我几个咖啡短剧选题',
    harness:() => assert.fail('ordinary home requests stay in the workbench'),
  }, model({mode:'harness'}, {mode:'done',reply:'可用的短剧选题'}))
  assert.equal(result.mode,'done')
  assert.equal(result.reply,'可用的短剧选题')
})
