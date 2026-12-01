import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { Store } from '../media-desk/src/store.js'
import { resolveProjectInput } from '../media-desk/src/project-input.js'
import { audioProductionIntent } from '../media-desk/src/audio-production-intent.js'
import { CreativeAudioProductions, replyToAudioProduction } from '../media-desk/src/creative-audio-production.js'

function tone() {
  const rate=24000, samples=2400, data=Buffer.alloc(44+samples*2)
  data.write('RIFF',0);data.writeUInt32LE(data.length-8,4);data.write('WAVEfmt ',8)
  data.writeUInt32LE(16,16);data.writeUInt16LE(1,20);data.writeUInt16LE(1,22)
  data.writeUInt32LE(rate,24);data.writeUInt32LE(rate*2,28);data.writeUInt16LE(2,32);data.writeUInt16LE(16,34)
  data.write('data',36);data.writeUInt32LE(samples*2,40)
  for (let i=0;i<samples;i++) data.writeInt16LE(Math.round(Math.sin(i/8)*2000),44+i*2)
  return data
}

async function fixture(t) {
  const dir=await mkdtemp(join(tmpdir(),'audio-production-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const store=new Store(dir)
  await store.mutate('fixture',state=>{state.items=[{id:'another',title:'其他项目'}];state.chat=[]})
  return {dir,store}
}

async function complete(service) {
  while (service.workers.size) await Promise.all(service.workers.values())
}

test('podcast drafts are reusable, confirm a revised relay, retry one failed line and save the complete episode',async t=>{
  const {dir,store}=await fixture(t)
  const record=[]
  let revision='a'
  const desk={activeCatalog:()=>({id:7}),audioAdapter:{listRelaySpeech:async()=>({defaultId:'simple',models:[
    {id:'simple',label:'单声线'},
    {id:'speech',label:'指令配音',voiceInstructions:true,routeRevision:revision},
  ]}),generate:async args=>{
    record.push(args)
    if (args.text.includes('错误')) throw Object.assign(new Error('供应商拒绝该段文本。'),{httpStatus:422})
    return {format:'wav',data:Readable.from([tone()])}
  }}}
  const message='做一集双人播客\n主持人：今天来聊湿地。\n嘉宾：错误台词。\n主持人：谢谢收听。'
  assert.equal(resolveProjectInput(message).mode,'assistant')
  assert.equal(audioProductionIntent('怎么做一集播客？'),undefined)
  assert.equal(audioProductionIntent('给视频配音，参考播客语气'),undefined)
  assert.equal(audioProductionIntent('把这份文稿做成有声书'),'book')
  assert.equal(audioProductionIntent('请把这份小说改编成多人有声书'),'book')
  assert.equal(audioProductionIntent('为这份文稿制作多角色配音'),'dialogue')
  assert.equal(audioProductionIntent('帮我给这段对话制作双人配音'),'dialogue')
  const body={message,turnId:randomUUID()}
  const params={store,desk,body,kind:'podcast',direction:message,callText:()=>assert.fail('preserve supplied dialogue')}
  const result=await replyToAudioProduction(params)
  const productionId=result.answer.id, itemId=result.openProjectId
  const action={productionId,itemId,threadId:'main'}
  assert.equal((await replyToAudioProduction(params)).answer.id,productionId)
  assert.equal(record.length,0)
  const service=new CreativeAudioProductions(store,desk)
  t.after(()=>service.stop())
  await assert.rejects(service.action({...action,itemId:'another',version:1,action:'confirm',approvalId:randomUUID()}),{status:404})
  revision='b'
  const review=await service.action({...action,version:1,action:'confirm',approvalId:randomUUID()})
  assert.match(review.notice,/模型或账户有变化/)
  assert.deepEqual(review.choices.map(row=>row.id),['speech'])
  assert.equal(record.length,0)
  const approvalId=randomUUID()
  await Promise.all([1,2].map(()=>service.action({...action,version:review.version,action:'confirm',approvalId})))
  await complete(service)
  const read=async current=>(await current.read()).items.find(row=>row.id === itemId)
  const partial=(await read(store)).creativeAudioProductions[0]
  assert.deepEqual(partial.lines.map(row=>row.status),['completed','failed','completed'])
  assert.match(partial.lines[1].error,/供应商拒绝/)
  assert.equal(partial.output,undefined)
  assert.equal(record.length,3)
  assert.ok(record.every(row=>row.expectedAudioRoute === 'b'))
  assert.equal(record[0].instructions,record[2].instructions)
  assert.notEqual(record[0].instructions,record[1].instructions)

  const reopened=new Store(dir)
  const resumed=new CreativeAudioProductions(reopened,desk)
  t.after(()=>resumed.stop())
  const draft=await resumed.action({...action,version:partial.version,action:'review',provider:'speech',voices:partial.voices,
    lines:[{number:2,text:'湿地为候鸟提供栖息地。'}]})
  await resumed.action({...action,version:draft.version,action:'confirm',approvalId:randomUUID()})
  await complete(resumed)
  const item=await read(reopened)
  const final=item.creativeAudioProductions[0]
  assert.deepEqual(final.lines.map(row=>row.status),['completed','completed','completed'])
  assert.equal(final.lines[0].requestId,partial.lines[0].requestId)
  assert.equal(final.lines[2].requestId,partial.lines[2].requestId)
  assert.equal(record.length,4)
  assert.ok(final.output.duration>0.6)
  assert.equal(item.materials[0].src,final.output.src)
  assert.ok((await readFile(join(reopened.filesDir,final.output.src.split('/').at(-1)))).length>1000)
})

test('labeled audiobook roles stay distinct and an explicitly missing attachment cannot become invented copy',async t=>{
  const {store}=await fixture(t)
  const desk={audioAdapter:{listRelaySpeech:async()=>({models:[{id:'multi',label:'多角色',voiceInstructions:true}],defaultId:'multi'})}}
  const body={turnId:randomUUID(),message:'把附件做成多角色有声书'}
  const params={store,desk,body,kind:'book',direction:body.message,callText:()=>assert.fail('use the supplied source only')}
  await assert.rejects(replyToAudioProduction(params),/上传文稿/)
  const result=await replyToAudioProduction({...params,body:{...body,materials:[{kind:'text',title:'对话.md',src:'media-desk/files/book.md',
    text:'主持人：候鸟来了。\n嘉宾：它们沿海岸飞行。'}]}})
  const job=result.state.items.find(row=>row.id===result.openProjectId).creativeAudioProductions[0]
  assert.deepEqual(job.lines.map(row=>[row.speaker,row.text]),[['主持人','候鸟来了。'],['嘉宾','它们沿海岸飞行。']])
  assert.notEqual(job.voices[0].description,job.voices[1].description)
})

test('audiobooks preserve a supplied chapter and ambiguous requests are recovered from the original output',async t=>{
  const {dir,store}=await fixture(t)
  let submissions=0
  const desk={audioAdapter:{listRelaySpeech:async()=>({defaultId:'one',models:[{id:'one',label:'朗读'}]}),generate:async()=>{
    submissions++
    throw Object.assign(new Error('中转读取超时。'),{httpStatus:504})
  }}}
  const body={turnId:randomUUID(),message:'把附件做成有声书',materials:[{kind:'text',src:'media-desk/files/book.md',title:'湿地笔记.md',text:'水面平静。候鸟掠过。'}]}
  const result=await replyToAudioProduction({store,desk,body,kind:'book',direction:body.message,callText:()=>assert.fail('read provided text verbatim')})
  const service=new CreativeAudioProductions(store,desk)
  const scope={itemId:result.openProjectId,productionId:result.answer.id}
  await service.action({...scope,action:'confirm',version:1,approvalId:randomUUID()})
  await complete(service)
  service.stop()
  const restarted=new CreativeAudioProductions(new Store(dir),desk)
  t.after(()=>restarted.stop())
  await restarted.restore()
  await complete(restarted)
  const read=async()=>(await restarted.store.read()).items.find(row=>row.id === scope.itemId).creativeAudioProductions[0]
  const unknown=await read()
  assert.equal(unknown.lines[0].status,'unknown')
  assert.equal(unknown.lines[0].text,'水面平静。候鸟掠过。')
  assert.equal(submissions,1)
  await assert.rejects(restarted.action({...scope,action:'recheck',version:unknown.version,number:1}),/原配音结果/)
  await writeFile(join(store.filesDir,'speech-' + unknown.lines[0].requestId + '.wav'),tone())
  await restarted.action({...scope,action:'recheck',version:unknown.version,number:1})
  await complete(restarted)
  assert.equal(submissions,1)
  assert.ok((await read()).output?.src)
})

test('preparing a replacement for an unknown speech request never starts it without a new confirmation',async t=>{
  const {store}=await fixture(t)
  const calls=[]
  const desk={audioAdapter:{listRelaySpeech:async()=>({defaultId:'one',models:[{id:'one',label:'朗读'}]}),generate:async args=>{
    calls.push(args.text)
    if (calls.length === 1) throw Object.assign(new Error('中转读取超时。'),{httpStatus:504})
    return {format:'wav',data:Readable.from([tone()])}
  }}}
  const body={turnId:randomUUID(),message:'把附件做成有声书',materials:[{kind:'text',src:'media-desk/files/book.md',title:'笔记.md',text:'春季水量充沛。'}]}
  const created=await replyToAudioProduction({store,desk,body,kind:'book',direction:body.message,callText:()=>assert.fail('use the source chapter')})
  const service=new CreativeAudioProductions(store,desk)
  t.after(()=>service.stop())
  const scope={itemId:created.openProjectId,productionId:created.answer.id}
  const read=async()=>(await store.read()).items.find(row=>row.id === scope.itemId).creativeAudioProductions[0]
  const oldApproval=randomUUID()
  await service.action({...scope,action:'confirm',version:1,approvalId:oldApproval})
  await complete(service)
  const original=await read()
  const prepared=await service.action({...scope,action:'replaceUnknown',version:original.version,number:1})
  assert.equal(prepared.lines[0].replacesUnknown,true)
  await service.action({...scope,action:'confirm',version:prepared.version,approvalId:oldApproval})
  assert.equal(calls.length,1)
  await service.action({...scope,action:'confirm',version:prepared.version,approvalId:randomUUID()})
  await complete(service)
  const final=await read()
  assert.equal(calls.length,2)
  assert.ok(final.output?.src)
  assert.notEqual(final.lines[0].requestId,original.lines[0].requestId)
  assert.equal(final.lines[0].priorAttempts[0].requestId,original.lines[0].requestId)
})
