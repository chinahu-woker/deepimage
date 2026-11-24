import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Store } from '../media-desk/src/store.js'
import { WorkflowRunner } from '../media-desk/src/workflow-runner.js'
import { projectMedia } from '../media-desk/src/project-board.js'
import { validateInputs, workflowQuote } from '../src/comfyui.js'

const row = { id:'text-video', name:'文生视频', available:true, kind:'minimax_h3', rates:[{ resolution:'480p', price:40, off_peak_price:30 }],
  fields:{ prompt:{type:'prompt',required:true},resolution:{type:'enum',default:'480p竖',options:['480p竖']},duration:{type:'integer',min:1,max:15,default:1} } }
const base = { id:'project', requestId:'req1', workflowId:row.id, inputs:{prompt:'车站'} }
test('submit once, resume on account return, import the playable result and reuse the same board asset', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'deepoperation-workflow-'))
  t.after(() => rm(dir, {recursive:true, force:true}))
  const store = new Store(dir)
  await store.mutate('', s => { s.items.push({ id:'project', title:'测试' }) }, {undoable:false})
  let posts = 0, imports = 0, account = 1
  const runner = new WorkflowRunner({store, catalog:()=>({id:account, workflows:{rows:[row]}}), key:async()=> 'fixture', detail:async()=>row,
    onSaved:()=>{ imports++ },
    fetcher:async (url, options) => {
      if (options.method === 'POST') {
        assert.match(url,/\/v2\/workflows\/text-video$/); posts++
        assert.equal(JSON.parse(options.body).quote.seconds,1)
        return Response.json({task_id:'task_fixture'})
      }
      if (url.endsWith('/tasks/task_fixture')) return Response.json({task_id:'task_fixture',status:'SUCCESS',results:[{key:'output-1',type:'video',url:'https://external.invalid/file'}]})
      assert.equal(url,'https://token.aikna.cn/v1/tasks/task_fixture/artifacts/output-1/content')
      return new Response('mp4fixture', {headers:{'content-type':'video/mp4'}})
    } })
  t.after(()=>runner.stop())
  const started = await Promise.all([runner.start(base), runner.start(base)])
  assert.equal(posts,1); assert.ok(started.some(r=>r.status==='queued'))
  await assert.rejects(runner.start({...base,inputs:{prompt:'另一个'}}),/其他任务/)
  await assert.rejects(runner.start({...base,expectedAccountId:2}),/账户已切换/)
  account = 2
  assert.deepEqual(await runner.history('project'),[])
  account = 1
  const results = await Promise.all([runner.status('project','req1'),runner.status('project','req1')])
  assert.equal(imports,1); assert.equal(results[0].status,'completed')
  const assets = projectMedia((await store.read()).items.find(i=>i.id==='project'))
  assert.equal(assets.length,1); assert.equal(await readFile(join(store.filesDir,assets[0].id),'utf8'),'mp4fixture')
  assert.equal((await runner.status('project','req1')).outputs.length,1); assert.equal(posts,1)
  await store.mutate('',s=>{s.items.find(i=>i.id==='project').workflowRuns.push({accountId:1,requestId:'left',status:'submitting'})})
  await runner.recover(); assert.equal((await runner.status('project','left')).status,'unknown')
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
