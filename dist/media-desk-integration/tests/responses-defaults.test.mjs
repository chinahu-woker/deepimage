import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { readdir } from 'node:fs/promises'
import { fileURLToPath,pathToFileURL } from 'node:url'
import { join } from 'node:path'
import { responsesProtocolOps,installResponsesDefaults } from '../src/text-provider-protocol.js'

test('默认协议迁移只写协议字段，保留模型、密钥引用和显式原生服务商',()=>{
  const providers={custom:{api:'openai-completions',baseURL:'https://example.test/v1',apiKeyEnv:'CUSTOM',models:[{id:'m',input:['text','image']}]},
    native:{baseURL:'https://example.test/v1',models:[{id:'m'}]},
    anthropic:{api:'anthropic-messages',baseURL:'https://api.anthropic.com',models:[{id:'claude'}]},
    'deepimage-newapi-42-gemini':{api:'google-generative-ai',baseURL:'https://token.aikna.cn/v1beta',apiKeyEnv:'DEEPIMAGE_NEWAPI_42',models:[{id:'gemini'}]}}
  const before=structuredClone(providers),ops=responsesProtocolOps({value:{providers},user:{providers}})
  assert.deepEqual(ops.map(op=>op.path.join('.')).sort(),['providers.custom.api','providers.native.api','providers.deepimage-newapi-42-gemini.api','providers.deepimage-newapi-42-gemini.baseURL'].sort())
  assert.ok(ops.every(op=>op.value === 'openai-responses' || op.value === 'https://token.aikna.cn/v1'))
  assert.deepEqual(providers,before)
  const inherited=responsesProtocolOps({value:{providers},user:{providers:{}}})
  assert.ok(inherited.some(op=>op.path.join('.')==='providers.custom.api'),'继承的 Chat 配置同样迁移')
  assert.ok(inherited.every(op=>op.path.length===3),'仅写字段覆盖，不复制完整宿主服务商')
})

test('原生隐式协议及三处旧 compat 都能迁移，模型能力和 Responses 开关保留',()=>{
  const profile={api:'openai-completions',baseURL:'https://example.test/v1',compat:{supportsStore:true,supportsStrictMode:false},
    models:[{id:'deepseek',maxTokens:8192,input:['text','image'],compat:{thinkingFormat:'deepseek',supportsDeveloperRole:false}}],
    modelOverrides:{deepseek:{reasoningEfforts:false,compat:{requiresToolResultName:true,supportsLongCacheRetention:false}}}}
  const providers={custom:profile,deepseek:{models:[{id:'deepseek-chat'}]}}
  const ops=responsesProtocolOps({value:{providers},user:{providers}})
  const updates=Object.fromEntries(ops.map(op=>[op.path.join('.'),op.value]))
  assert.equal(updates['providers.deepseek.api'],'openai-responses')
  assert.deepEqual(updates['providers.custom.compat'],{supportsStrictMode:false})
  assert.deepEqual(updates['providers.custom.models'][0],{id:'deepseek',maxTokens:8192,input:['text','image'],compat:{supportsDeveloperRole:false}})
  assert.deepEqual(updates['providers.custom.modelOverrides'].deepseek,{reasoningEfforts:false,compat:{supportsLongCacheRetention:false}})
})

test('启动和配置变更均更新 Responses，冲突重读且不覆盖同时修改的模型',async()=>{
  const providers={custom:{api:'openai-completions',baseURL:'https://example.test/v1',models:[{id:'original'}]}}
  let revision=1,listener,cleanup,conflict=true,writes=0
  const settings={writable:true,describe:()=>[{ns:'llm-pi-ai',revision,value:{providers},user:{providers}}],async mutate(_ns,ops,expected){
    if(conflict){conflict=false;providers.custom.models=[{id:'edited'}];revision++;throw Object.assign(new Error('changed'),{code:'SETTINGS_CONFLICT'})}
    assert.equal(expected,revision)
    for(const op of ops)providers[op.path[1]][op.path[2]]=op.value
    revision++;writes++
    listener?.()
  }}
  installResponsesDefaults({get:()=>settings,on(_name,fn){listener=fn},effect(fn){cleanup=fn()},logger:{warn:message=>assert.fail(message)}})
  for(let i=0;i<10 && providers.custom.api !== 'openai-responses';i++)await new Promise(resolve=>setImmediate(resolve))
  assert.equal(providers.custom.api,'openai-responses');assert.equal(providers.custom.models[0].id,'edited');assert.equal(writes,1)
  providers.custom.api='openai-completions';listener()
  for(let i=0;i<10 && providers.custom.api !== 'openai-responses';i++)await new Promise(resolve=>setImmediate(resolve))
  assert.equal(providers.custom.api,'openai-responses');cleanup()
})

test('真实 Responses SDK 流式传递文字及工具回执，时间数字和 call_id 不丢失',async t=>{
  const root=fileURLToPath(new URL('..',import.meta.url)),pnpm=join(root,'node_modules/.pnpm')
  const adapter=(await readdir(pnpm)).find(name=>name.startsWith('@deepseek-ai+dsh-llm-pi-ai@'))
  const sdk=join(pnpm,adapter,'node_modules/@earendil-works/pi-ai/dist')
  const {stream}=await import(pathToFileURL(join(sdk,'api/openai-responses.js')).href)
  const requests=[],server=createServer(async(req,res)=>{
    const body=JSON.parse(Buffer.concat(await Array.fromAsync(req)).toString());requests.push({path:req.url,body})
    res.writeHead(200,{'content-type':'text/event-stream'})
    const emit=event=>res.write('event: '+event.type+'\ndata: '+JSON.stringify(event)+'\n\n')
    const n=requests.length,id='resp_'+n,output=n===1
      ? {type:'function_call',id:'fc_1',call_id:'call_1',name:'inspect_content',arguments:'{"atSec":0,"duration":1.5}'}
      : {type:'message',id:'msg_1',role:'assistant',status:'completed',content:[{type:'output_text',text:'已完成',annotations:[]}]}
    emit({type:'response.created',response:{id,model:'fixture',status:'in_progress'}})
    emit({type:'response.output_item.added',output_index:0,item:n===1 ? {...output,arguments:''} : {...output,content:[]}})
    if(n===1)emit({type:'response.function_call_arguments.delta',item_id:'fc_1',output_index:0,delta:output.arguments})
    else {emit({type:'response.content_part.added',item_id:'msg_1',output_index:0,content_index:0,part:{type:'output_text',text:'',annotations:[]}});emit({type:'response.output_text.delta',item_id:'msg_1',output_index:0,content_index:0,delta:'已完成'})}
    emit({type:'response.output_item.done',output_index:0,item:output})
    emit({type:'response.completed',response:{id,status:'completed',model:'fixture',output:[output],usage:{input_tokens:10,output_tokens:5,total_tokens:15,input_tokens_details:{cached_tokens:0},output_tokens_details:{reasoning_tokens:0}}}})
    res.end()
  })
  server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>server.close())
  const model={id:'fixture',name:'fixture',api:'openai-responses',provider:'openai',baseUrl:`http://127.0.0.1:${server.address().port}/v1`,reasoning:false,input:['text','image'],cost:{input:0,output:0,cacheRead:0,cacheWrite:0},contextWindow:32768,maxTokens:4096}
  const context={messages:[{role:'user',content:[{type:'text',text:'检查成片'},{type:'image',data:'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a3FUAAAAASUVORK5CYII=',mimeType:'image/png'}],timestamp:Date.now()}],tools:[{name:'inspect_content',description:'检查指定时间',parameters:{type:'object',properties:{atSec:{type:'number'},duration:{type:'number'}},required:['atSec','duration'],additionalProperties:false}}]}
  const first=stream(model,context,{apiKey:'test-only',maxTokens:100}),reply=await first.result()
  assert.notEqual(reply.stopReason,'error',JSON.stringify(reply))
  const call=reply.content.find(block=>block.type === 'toolCall')
  assert.deepEqual(call.arguments,{atSec:0,duration:1.5})
  context.messages.push(reply,{role:'toolResult',toolCallId:call.id,toolName:call.name,content:[{type:'text',text:'检查通过'}],isError:false,timestamp:Date.now()})
  const second=stream(model,context,{apiKey:'test-only',maxTokens:100}),events=[]
  for await(const event of second)events.push(event)
  const final=await second.result()
  assert.equal(final.content.find(block=>block.type === 'text').text,'已完成')
  assert.ok(events.some(event=>event.type === 'text_delta' && event.delta === '已完成'))
  assert.deepEqual(requests.map(row=>row.path),['/v1/responses','/v1/responses'])
  assert.equal(requests[1].body.input.find(item=>item.type === 'function_call_output').call_id,'call_1')
  assert.ok(requests.every(row=>row.body.stream === true && !row.body.messages))
  assert.ok(requests[0].body.input.some(item=>item.content?.some(part=>part.type==='input_image' && part.image_url.startsWith('data:image/png;base64,'))))
})
