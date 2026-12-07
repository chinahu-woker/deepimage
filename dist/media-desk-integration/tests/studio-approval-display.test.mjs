import test from 'node:test'
import assert from 'node:assert/strict'
import { conversationApprovals,approvalDisplay,approvalState } from '../media-desk/src/studio/approval-display.js'

test('inline confirmations stay in their project and conversation and exclude manual canvas requests',()=>{
  const rows=[{id:'a',projectId:'P',runId:'r',threadId:'one',status:'pending'},
    {id:'b',projectId:'P',runId:'s',threadId:'two',status:'pending'},
    {id:'manual',projectId:'P',status:'approved',binding:{origin:'canvas'}},
    {id:'foreign',projectId:'other',status:'pending'},
    {id:'done',projectId:'P',status:'submitting'}]
  assert.deepEqual(conversationApprovals({approvals:rows},'P','one').map(row=>row.id),['a'])
  assert.deepEqual(conversationApprovals({approvals:rows},'P','two').map(row=>row.id),['b'])
  assert.deepEqual(conversationApprovals({approvals:rows},'P','main').map(row=>row.id),['done'])
})
test('confirmation summary uses the matching canvas name and frozen provider quote without changing its binding',()=>{
  const approval={binding:{type:'native-generation',kind:'video',accountId:'account-1',modelId:'newapi:1:video:wan3.0-video-prime',prompt:'long prompt '.repeat(1000),
    nativeInput:{nodeId:'shot',canvasPath:'main.json',duration:3,resolution:'1080p',ratio:'16:9',modelId:'video-private-hash'}},quote:{price:0,label:'fallback'},reason:'局部重做'}
  const original=structuredClone(approval)
  const view=approvalDisplay(approval,{resources:[{nodeId:'shot',canvasId:'another.json',title:'其他画布'}, {nodeId:'shot',canvasId:'main.json',title:'镜2 · 发动机'}]})
  assert.equal(view.title,'镜2 · 发动机')
  assert.equal(view.model,'wan3.0-video-prime')
  assert.equal(view.price,'0')
  assert.equal(view.duration,3)
  assert.equal(view.prompt,approval.binding.prompt)
  assert.deepEqual(approval,original)
  const unrelated=approvalDisplay({binding:{type:'harness-tool'},quote:{label:'待估算'}},{resources:[{title:'不相关文档'}]})
  assert.equal(unrelated.title,'创作操作')
})

test('review approval identifies the exact resource, sampling scope and actual model without provider plumbing',()=>{
  const approval={binding:{type:'harness-tool',tool:'studio_delegate',modelId:'internal-channel/qwen4-max',review:{model:{provider:'internal-channel',model:'qwen4-max'}},
    args:{role:'critic',resources:[{resourceId:'ref',versionId:'v1'}],frameTimes:[0,2,4]}},quote:{known:false,label:'以当前模型服务报价为准'}}
  const view=approvalDisplay(approval,{resources:[{resourceId:'ref',kind:'video',title:'古堡参考片段'}]})
  assert.equal(view.title,'视频镜头分析');assert.equal(view.subject,'古堡参考片段');assert.equal(view.model,'qwen4-max')
  assert.equal(view.frameCount,3);assert.equal(view.range,'0–4');assert.equal(view.price,'按模型实际用量计费')
})

test('approved and executing operations are compact states, never another fee confirmation button',()=>{
  const approval={id:'a',status:'approved'}
  const queued=approvalState(approval,{runs:[{id:'approval-a',status:'queued'}]})
  assert.equal(queued.compact,true);assert.equal(queued.canApprove,false);assert.equal(queued.canRetry,false)
  const running=approvalState(approval,{runs:[{id:'approval-a',status:'running'}]},{busy:true,accepted:true})
  assert.equal(running.status,'正在执行');assert.equal(running.canReject,false);assert.equal(running.canRetry,false)
  const stale=approvalState({...approval,status:'stale'},{},{error:'已过期'})
  assert.equal(stale.canApprove,false);assert.equal(stale.canRetry,false);assert.equal(stale.canReject,false)
  const stopped=approvalState(approval,{runs:[{id:'retry-run',input:{approvalId:'a'},status:'needs_attention',error:{message:'执行器暂不可用'}}]})
  assert.equal(stopped.canRetry,true);assert.equal(stopped.status,'执行未完成');assert.equal(stopped.error,'执行器暂不可用')
  const submitted=approvalState({...approval,status:'submitting'},{})
  assert.equal(submitted.canApprove,false);assert.equal(submitted.canRetry,false);assert.equal(submitted.canReject,false)
})

test('multi-video approvals show all sources and the total sampling scope',()=>{
  const approval={binding:{tool:'studio_delegate',args:{role:'critic',resources:[{resourceId:'a',versionId:'v1'},{resourceId:'b',versionId:'v2'}]}}}
  const view=approvalDisplay(approval,{resources:[{resourceId:'a',kind:'video',title:'视频甲'},{resourceId:'b',kind:'video',title:'视频乙'}]})
  assert.equal(view.title,'视频镜头分析');assert.equal(view.frameCount,6)
  assert.deepEqual(view.subjects.map(row=>[row.title,row.versionId]),[['视频甲','v1'],['视频乙','v2']])
})

test('a successful exact re-read cannot regress to a stale project confirmation',()=>{
  const pending={id:'a',projectId:'P',status:'pending'},completed={...pending,status:'completed'}
  const [row]=conversationApprovals({approvals:[pending]},'P','main',{a:{approval:completed,error:'项目刷新失败'}})
  assert.equal(row.status,'completed');assert.equal(approvalState(row,{}).canApprove,false)
  const [approved]=conversationApprovals({approvals:[pending]},'P','main',{a:{approval:{...pending,status:'approved'},error:'响应丢失'}})
  assert.equal(approvalState(approved,{}).canApprove,false)
  assert.deepEqual(conversationApprovals({approvals:[pending]},'P','main',{a:{approval:completed,settled:true}}),[])
})

test('a failed decision remains visible after server events settle it, using the actual server status and original scope',()=>{
  const pending={id:'a',projectId:'P',runId:'r',threadId:'one',status:'pending'}
  const decisions={a:{approval:pending,busy:false,error:'响应丢失'}}
  const unknown={...pending,status:'unknown'}
  assert.deepEqual(conversationApprovals({approvals:[unknown]},'P','one',decisions),[unknown])
  assert.deepEqual(conversationApprovals({approvals:[]},'P','one',decisions),[pending])
  assert.deepEqual(conversationApprovals({approvals:[]},'P','two',decisions),[])
  assert.deepEqual(conversationApprovals({approvals:[]},'other','one',decisions),[])
  assert.deepEqual(conversationApprovals({approvals:[]},'P','one',{a:{busy:false}}),[])
})

test('a new snapshot restores the confirmation when automatic permission is revoked during preparation',()=>{
  const submitting={id:'a',projectId:'P',status:'submitting',updatedAt:'2026-12-07T00:00:00.000Z'}
  const pending={...submitting,status:'pending',updatedAt:'2026-12-07T00:00:00.001Z'}
  const [row]=conversationApprovals({approvals:[pending]},'P','main',{a:{approval:submitting,settled:true}})
  assert.equal(row.status,'pending')
  assert.equal(approvalState(row,{}).canApprove,true)
})

test('uncertain tasks offer help in the original conversation and reflect the replacement decision',()=>{
  const original={id:'a',projectId:'P',runId:'old',threadId:'main',status:'unknown',receipt:{jobId:'job-a',error:'HTTP 500'},
    binding:{type:'native-generation',origin:'agent',nativeInput:{nodeId:'shot'}}}
  const replacement={...original,id:'b',runId:'retry',status:'pending',binding:{...original.binding,replacesJobId:'job-a'}}
  assert.equal(approvalState(original,{approvals:[original]}).canRecover,true)
  assert.equal(approvalDisplay(replacement).replacement,true)
  const waiting=approvalState(original,{approvals:[original,replacement]})
  assert.equal(waiting.canRecover,false)
  assert.equal(waiting.status,'已准备重试，等待确认')
  const history={...original,status:'cancelled',receipt:{...original.receipt,outcome:'unknown',replacementJobId:'job-b'}}
  assert.deepEqual(conversationApprovals({approvals:[history]},'P','main'),[history])
  assert.equal(approvalState(history,{}).replaced,true)
  assert.equal(approvalState(history,{}).canApprove,false)
})
