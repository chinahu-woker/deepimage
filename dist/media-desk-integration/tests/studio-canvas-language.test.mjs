import test from 'node:test'
import assert from 'node:assert/strict'
import {EventEmitter} from 'node:events'
import {mkdtemp,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {randomUUID} from 'node:crypto'
import {WorkspaceStore} from '../media-desk/src/db/workspace-store.js'
import {StudioService} from '../media-desk/src/studio/service.js'
import {fingerprint} from '../media-desk/src/studio/repository.js'
import {runAgentLoop} from '../media-desk/canvas/agent.ts'

const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR1sAAAAASUVORK5CYII=','base64')
async function fixture(t) {
  const root=await mkdtemp(join(tmpdir(),'canvas-language-')),workspace=new WorkspaceStore(root)
  workspace.createProject({id:'P'});workspace.createProject({id:'Q'})
  let calls=0,fail=false
  const seen=[],models=[{id:'vision',inputModalities:['text','image']},{id:'text',inputModalities:['text']}]
  const llm={listProviders:async()=>[{id:'provider',name:'已配置服务商'}],listModels:async()=>models,
    resolveModelInfo:async(_provider,model)=>({...models.find(row=>row.id === model),context:{contextWindow:16000},defaultMaxTokens:2048}),
    prepareCall:async config=>({config,inputModalities:models.find(row=>row.id === config.model).inputModalities,stream:async function*(input){
      calls++;seen.push(input)
      yield {type:'text-delta',text:'实际'}
      if(fail)throw new Error('connection lost')
      yield {type:'text-delta',text:'镜头描述'};yield {type:'finish',reason:{kind:'stop'}}
    }})}
  const ctx={get:name=>name === 'llm' ? llm : name === 'agentDefaultModel' ? {currentSelection:()=>({provider:'provider',model:'vision'})} : name === 'attachments' ? {saveImages:async rows=>rows.map((row,index)=>({attachmentId:'local-'+index,mediaType:row.mediaType}))} : undefined}
  const desk={workspaceStore:workspace,activeCatalog:()=>({id:'1'}),settings:{readRaw:async()=>({modelDefaults:{text:{provider:'provider',model:'vision'}}})}}
  const service=new StudioService(ctx,{root},desk)
  const images=new Map([['frames/one.png',{body:png,revision:fingerprint(png)}]])
  service.canvasFiles={stop:async()=>{},path:path=>{if(path.startsWith('/') || path.includes('..'))throw new Error('invalid project path');return path},directory:id=>join(root,id),read:async(id,path)=>{assert.equal(id,'P');if(!images.has(path))throw new Error('missing file');return images.get(path)}}
  t.after(async()=>{await service.stop();workspace.close();await rm(root,{recursive:true,force:true})})
  const input=(model='vision',references=[{dataType:'IMAGE',value:{url:'frames/one.png'}}])=>({requestId:randomUUID(),providerId:'provider',modelId:model,directory:join(root,'P'),context:{systemPrompt:'分析实际画面',messages:[{role:'user',content:'描述这个镜头'}],tools:[]},references})
  return {service,workspace,images,input,seen,calls:()=>calls,fail:()=>{fail=true}}
}
function response() {
  const res=new EventEmitter();res.output='';res.writeHead=()=>{};res.write=text=>{res.output+=text};res.end=text=>{res.output+=text || '';res.writableEnded=true};return res
}

test('canvas language catalog uses configured model identities and limits, without provider secrets',async t=>{
  const f=await fixture(t),models=await f.service.canvasLanguage.models()
  assert.equal(models.length,2);assert.equal(models[0].providerId,'provider');assert.equal(models[0].modelId,'vision')
  assert.equal(models[0].isDefault,true);assert.equal(models[0].maxOutputTokens,2048)
  assert.deepEqual(models[1].inputModalities,['text'])
  assert.ok(!JSON.stringify(models).includes('apiKey'))
  const res=response();await f.service.canvasApi.route('P','ai/models','GET',{},new URL('http://localhost/'),{},res)
  assert.equal(JSON.parse(res.output).data[0].modelId,'vision')
})

test('a manual node model request starts immediately, streams output and never creates an Agent confirmation',async t=>{
  const f=await fixture(t),input=f.input(),res=response()
  await f.service.canvasApi.route('P','ai/generate','POST',input,new URL('http://localhost/'),{},res)
  assert.equal(f.calls(),1)
  assert.match(res.output,/"type":"done"/)
  const operation=f.service.canvasLanguage.get('P',input.requestId)
  assert.equal(operation.status,'completed')
  assert.equal(f.service.repository.approval('P',operation.approval_id).binding.origin,'canvas')
  const replay=response()
  await f.service.canvasApi.route('P','ai/generate','POST',input,new URL('http://localhost/'),{},replay)
  assert.match(replay.output,/实际镜头描述/);assert.equal(f.calls(),1)
})

test('node vision request waits for one approval, streams the selected Harness model and replays the saved result',async t=>{
  const f=await fixture(t),input=f.input(),operation=await f.service.canvasLanguage.prepare('P',input)
  assert.equal(f.calls(),0)
  const res=response(),stream=f.service.canvasLanguage.response('P',operation.id,res)
  assert.equal(res.writableEnded,undefined)
  f.service.repository.decideApproval('P',operation.approval_id,true)
  const results=await Promise.allSettled([f.service.executeApproval('P',operation.approval_id),f.service.executeApproval('P',operation.approval_id)])
  assert.ok(results.some(row=>row.status === 'fulfilled'))
  await Promise.all([...f.service.canvasLanguage.active.values()].map(row=>row.work));await stream
  assert.equal(f.calls(),1)
  assert.equal(f.seen[0].model,'vision');assert.equal(f.seen[0].tools.length,0)
  assert.ok(f.seen[0].messages.at(-1).content.some(part=>part.type === 'image'))
  assert.match(res.output,/'?"type":"text"/);assert.match(res.output,/'?"type":"done"/)
  assert.equal(f.service.repository.approval('P',operation.approval_id).status,'completed')
  const replay=await f.service.canvasLanguage.prepare('P',input),again=response()
  await f.service.canvasLanguage.response('P',replay.id,again)
  assert.match(again.output,/实际镜头描述/);assert.equal(f.calls(),1)
  await f.service.executeApproval('P',operation.approval_id);assert.equal(f.calls(),1)
})

test('text requests preserve the selected model and construct valid Harness assistant history',async t=>{
  const f=await fixture(t),input=f.input('text',[])
  input.context.messages.unshift({role:'assistant',content:[{type:'text',text:'已有正文'}]})
  const op=await f.service.canvasLanguage.prepare('P',input)
  f.service.repository.decideApproval('P',op.approval_id,true);await f.service.executeApproval('P',op.approval_id)
  await Promise.all([...f.service.canvasLanguage.active.values()].map(row=>row.work))
  assert.equal(f.seen[0].model,'text')
  assert.equal(f.seen[0].messages[0].source.provider,'provider');assert.equal(f.seen[0].messages[0].source.model,'text')
})

test('text-only selection, foreign project directories and changed reference versions never dispatch',async t=>{
  const f=await fixture(t)
  await assert.rejects(f.service.canvasLanguage.prepare('P',f.input('text')),{code:'VISION_UNAVAILABLE'})
  const foreign={...f.input(),directory:'some-other-project'}
  await assert.rejects(f.service.canvasLanguage.prepare('P',foreign),{code:'PROJECT_SCOPE'})
  const body=f.input(),op=await f.service.canvasLanguage.prepare('P',body)
  await assert.rejects(f.service.canvasLanguage.prepare('Q',{...body,directory:f.service.canvasFiles.directory('Q')}))
  f.service.repository.decideApproval('P',op.approval_id,true)
  f.images.set('frames/one.png',{body:png,revision:'changed-version'})
  await assert.rejects(f.service.executeApproval('P',op.approval_id),{code:'APPROVAL_STALE'})
  assert.equal(f.service.repository.approval('P',op.approval_id).status,'stale');assert.equal(f.calls(),0)
})

test('cancelled waiting calls cannot submit and an interrupted paid stream cannot be auto-repeated',async t=>{
  const f=await fixture(t),op=await f.service.canvasLanguage.prepare('P',f.input())
  f.service.repository.decideApproval('P',op.approval_id,true);f.service.canvasLanguage.cancel('P',op.id)
  await f.service.executeApproval('P',op.approval_id);assert.equal(f.calls(),0)
  const next=await f.service.canvasLanguage.prepare('P',f.input());f.fail()
  f.service.repository.decideApproval('P',next.approval_id,true)
  await f.service.executeApproval('P',next.approval_id)
  await Promise.all([...f.service.canvasLanguage.active.values()].map(row=>row.work))
  assert.equal(f.service.repository.approval('P',next.approval_id).status,'unknown')
  await f.service.executeApproval('P',next.approval_id);assert.equal(f.calls(),1)
})

test('canvas adapter performs exactly one server call and refuses browser tool loops',async()=>{
  const message={role:'assistant',content:[{type:'text',text:'完成'}],stopReason:'stop'},signal=new AbortController().signal
  let calls=0
  const stream=async(_model,context)=>{calls++;assert.equal(context.systemPrompt,'节点提示词');assert.equal(context.messages[0].content,'用户输入');return {result:async()=>message}}
  assert.deepEqual((await runAgentLoop([{role:'user',content:'用户输入'}],{systemPrompt:'节点提示词'},{model:{id:'selected'}},null,signal,stream)).at(-1),message)
  assert.equal(calls,1)
  await assert.rejects(runAgentLoop([],{tools:[{name:'tool'}]},{model:{id:'selected'}},null,signal,stream),/Harness/)
  assert.equal(calls,1)
})
