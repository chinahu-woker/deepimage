import test from 'node:test'
import assert from 'node:assert/strict'
import {observeExecutionOutcome,executionBoundary,reusableToolRead} from '../media-desk/src/studio/execution-progress.js'

const observe=(state,value,args={},isError=false)=>observeExecutionOutcome(state,{name:'studio_canvas',args:{action:'read',...args},value,isError,callId:'call-'+state.round,historyOffset:state.round,readOnly:true})

test('productive work crosses checkpoints without resetting durable round identities',()=>{
  let state={round:0},checkpoints=0
  for(let round=1;round<=140;round++) {
    state.round=round
    observe(state,{nodes:[{id:'shot-'+round}]})
    if(executionBoundary(state)==='checkpoint')checkpoints++
    state=JSON.parse(JSON.stringify(state))
  }
  assert.equal(state.round,140);assert.equal(checkpoints,4)
})

test('repeated facts are referenced without imposing any execution cutoff',()=>{
  const state={round:0}
  observe(state,{revision:'r0',nodes:[{id:'shot'}]})
  for(let round=1;round<=140;round++) {
    state.round=round
    const result=observe(state,{revision:'r'+round,updatedAt:new Date(round*1000).toISOString(),nodes:[{id:'shot'}]},{baseRevision:'r'+round,requestId:'nonce-'+round})
    assert.equal(result.kind,'unchanged_read');assert.equal(result.historyOffset,0)
    assert.notEqual(executionBoundary(state),'stalled')
  }
})

test('new facts and task identities stay fresh, and actual state cycles receive specific evidence',()=>{
  const state={round:0}
  assert.equal(observe(state,{status:'queued'},{action:'status',requestId:'A'}),null)
  state.round++
  assert.equal(observe(state,{status:'processing'},{action:'status',requestId:'A'}),null)
  state.round++
  assert.equal(observe(state,{status:'queued'},{action:'status',requestId:'B'}),null)
  state.round++
  const cycle=observe(state,{status:'queued'},{action:'status',requestId:'A'})
  assert.equal(cycle.kind,'returned_state');assert.equal(cycle.previousCallId,'call-0')
  assert.equal(reusableToolRead('studio_canvas',{action:'read'}),false)
  assert.equal(reusableToolRead('studio_workflow',{action:'status'}),false)
  assert.equal(reusableToolRead('studio_canvas',{action:'describe'}),true)
})

test('same errors carry a replanning hint while corrected arguments remain a new operation',()=>{
  const state={round:0},error={code:'INVALID_ARGUMENT',message:'请选择已有节点'}
  assert.equal(observe(state,error,{action:'apply',nodeId:'missing'},true),null)
  state.round++
  assert.equal(observe(state,error,{action:'apply',nodeId:'missing'},true).kind,'repeated_error')
  assert.equal(observe(state,{nodeId:'existing'},{action:'apply',nodeId:'existing'}),null)
})
