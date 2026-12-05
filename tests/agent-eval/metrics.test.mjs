import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {validateCases,summarize,meteredLlm} from './metrics.mjs'
test('corpus is balanced and unmeasured values are not successes or zero-cost results',async()=>{
  const cases=validateCases(JSON.parse(await readFile(new URL('./cases.json',import.meta.url))).cases)
  assert.equal(cases.length,30)
  assert.deepEqual(summarize([{metrics:{delivered:null}},{metrics:{delivered:false,modelRounds:4,tokens:null}}]),{total:2,measured:1,deliveryRate:0,averageModelRounds:4,averageTokens:null,averageVersionConflicts:null,averageUserClicks:null})
})
test('meter counts failed attempts and never fabricates absent provider usage',async()=>{
  const record={},llm=meteredLlm({prepareCall:async()=>({stream:async function*(request){if(request.fail)throw new Error('lost');yield {type:'usage',usage:{inputTokens:10,outputTokens:5}}}})},record)
  for await(const _ of (await llm.prepareCall()).stream({})){}
  assert.equal(record.tokens,15)
  await assert.rejects(async()=>{for await(const _ of (await llm.prepareCall()).stream({fail:true})){}},/lost/)
  assert.equal(record.modelRounds,2);assert.equal(record.tokens,null)
})
