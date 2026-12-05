import test from 'node:test'
import assert from 'node:assert/strict'
import { originalQuestion,replayMessage } from '../media-desk/src/project-message-replay.js'
import { replyToCreativeTaskProgress } from '../media-desk/src/creative-task-overview.js'

test('replay recovers the submitted material, model and canvas while leaving execution permissions behind',()=>{
  const item={id:'project'}
  const question={id:'q',role:'user',turnId:'old',threadId:'t',itemId:item.id,text:'剪辑 @片段'}
  const row={id:'clip',title:'片段',kind:'video'}
  const outputs=[{nodeId:'n',outputs:[{id:'video',path:'v1.mp4',dataType:'VIDEO'}]}]
  const body={message:question.text,threadId:'t',canvasId:'A',connectionId:'obsolete',materialIds:['clip'],mentionOffsets:{clip:3},
    selectedNodeIds:['n'],selectedMediaOutputs:outputs,approvalId:'previous-approval',steerOf:'previous-turn'}
  const repository={turnBody:()=>body,getRun:()=>({projectId:item.id,threadId:'t',input:{selection:{provider:'local',model:'chosen'},materials:[row]}})}
  const stored=originalQuestion({chat:[question]},item.id,'t','q')
  const replay=replayMessage({repository},item,stored)
  assert.deepEqual(replay.resend,{canvasId:'A',selectedNodeIds:['n'],selectedMediaOutputs:outputs,turn:{models:{text:{provider:'local',model:'chosen'}}}})
  assert.equal(replay.sentText,question.text)
  assert.deepEqual(replay.turnTags,[{key:'clip',kind:'video',text:'@片段',offset:3}])
  assert.throws(()=>originalQuestion({chat:[question]},item.id,'another','q'),{status:404})
})

test('regenerated canvas progress records its canvas and the original prompt even outside the Harness queue',async()=>{
  const state={items:[{id:'p'}],chat:[]}
  const store={read:async()=>state,mutate:async(_label,fn)=>fn(state)}
  const body={focusId:'p',canvasId:'A',threadId:'main',message:'查看当前画布的任务进度',turnId:'one'}
  const scopes=[]
  const read=async(_state,scope)=>{scopes.push(scope);return []}
  await replyToCreativeTaskProgress(store,body,{area:'canvas'},read)
  const prompt=state.chat[0]
  assert.equal(replayMessage(null,state.items[0],prompt).resend.canvasId,'A')
  const retry={...body,turnId:'two',regenerateOf:prompt.id}
  await replyToCreativeTaskProgress(store,retry,{area:'canvas'},read)
  await replyToCreativeTaskProgress(store,retry,{area:'canvas'},read)
  assert.equal(state.chat.length,4)
  assert.equal(state.chat[2].regenerateOf,prompt.id)
  assert.deepEqual(scopes.map(row=>row.canvasId),['A','A'])
})

test('an internal approved continuation cannot be replayed as a fresh user request',()=>{
  const question={id:'q',role:'user',turnId:'continuation',itemId:'P',text:'执行已允许的创作操作'}
  assert.throws(()=>originalQuestion({chat:[{...question,internal:true}]},'P','main','q'),{status:404})
  const repository={turnBody:()=>null,getRun:()=>({projectId:'P',threadId:'main',input:{approvalId:'original-approval'}})}
  assert.throws(()=>replayMessage({repository},{id:'P'},question),{status:409})
})
