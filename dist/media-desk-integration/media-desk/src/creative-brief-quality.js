import { createHash } from 'node:crypto'
import { briefAuditLocked, briefQualityShots, creativeBriefBatchView, directionRun, targetBatch } from './creative-brief-batch.js'
import { newId } from './ops.js'
import { findTurnAnswer, inConversation, trimConversation } from './project-chat.js'

const problem = (message,status=409) => Object.assign(new Error(message),{status})

function auditSelection(input) {
  const {requestId,mode,shots} = input
  if (typeof requestId !== 'string' || !/^[a-f\d-]{36}$/i.test(requestId) || !['files','frames'].includes(mode) ||
      !Array.isArray(shots) || !shots.length || shots.some(row=>typeof row?.directionId !== 'string' ||
        !Number.isSafeInteger(row?.number) || row.number < 1 || typeof row.versionId !== 'string' || !row.versionId)) {
    throw problem('请选择要审核的成片版本。',400)
  }
  const keys = shots.map(({directionId,number,versionId})=>JSON.stringify([directionId,number,versionId])).sort()
  if (new Set(keys).size !== shots.length) throw problem('同一成片只需选择一次。',400)
  return createHash('sha256').update(JSON.stringify([mode,keys])).digest('hex')
}

function exactProjects(state,batch,shots) {
  const projects = batch.directions.flatMap(direction=>{
    const input = shots.filter(row=>row.directionId === direction.id)
    if (!input.length) return []
    const {item,run} = directionRun(state,batch,direction)
    if (briefAuditLocked(batch,direction,run)) throw problem('请先完成或关闭此方案的镜头重做预览。')
    const candidates = briefQualityShots(run)
    if (input.some(row=>!candidates.some(shot=>shot.number === row.number && shot.versionId === row.versionId))) {
      throw problem(`「${item?.title || direction.title}」的成片版本已变化，请重新选择。`)
    }
    return [{item,run,shots:input}]
  })
  if (projects.reduce((sum,row)=>sum + row.shots.length,0) !== shots.length) throw problem('所选成片不属于这组视频方案。',404)
  return projects
}

export async function queueBriefAudit(store,service,input,{selection,signal,onQueued} = {}) {
  const identity = auditSelection(input)
  const {requestId,mode,shots} = input
  const state = await store.read()
  const batch = targetBatch(state,input)
  const findReceipt = current=>{
    const prior = current.qualityRequests?.find(row=>row.id === requestId)
    if (prior && prior.identity !== identity) throw problem('该审核请求已用于其他成片，请重新选择。')
    return prior
  }
  if (findReceipt(batch)) return creativeBriefBatchView(state,batch)
  const projects = exactProjects(state,batch,shots)
  const plans = await Promise.all(projects.map(project=>service.prepareShotAudit(project.run,{
    shots:project.shots,numbers:project.shots.map(row=>row.number),mode,selection,id:requestId,
  })))
  signal?.throwIfAborted()
  const {batch:view,woken} = await store.mutate('安排简报镜头审核',draft=>{
    signal?.throwIfAborted()
    const current = targetBatch(draft,input)
    if (findReceipt(current)) return {batch:creativeBriefBatchView(draft,current),woken:[]}
    const latest = exactProjects(draft,current,shots)
    for (const [index,{item,run}] of latest.entries()) {
      if (item.id !== projects[index].item.id || run.id !== projects[index].run.id) throw problem('审核范围已变化，请重新选择成片。')
      plans[index].apply(run)
      run.version++
      run.updatedAt = Date.now()
    }
    const requests = current.qualityRequests ||= []
    requests.push({id:requestId,identity})
    onQueued?.(draft,current,shots.length)
    return {batch:creativeBriefBatchView(draft,current),woken:latest.map(row=>row.item.id)}
  },{undoable:false})
  for (const id of woken) service.wakeAudit(id)
  return view
}

export function briefAuditIntent(message) {
  const command = message.trim().replace(/^(?:(?:帮我|给我|请|现在|再)\s*)+/,'').replace(/[。！!]+$/,'')
  if (/^(?:检查|审核|核对)\s*(?:这(?:一)?批|本批)\s*(?:所有)?已完成(?:的)?(?:镜头|成片)(?:的?文件)?$/.test(command)) return 'files'
  if (/^(?:用(?:当前)?(?:的)?(?:AI|模型|视觉模型))\s*(?:审核|复核|检查)\s*(?:这(?:一)?批|本批)\s*(?:所有)?已完成(?:的)?(?:镜头|成片)(?:的?画面)?$/i.test(command)) return 'frames'
}

export async function replyToBriefAudit(store,service,body,mode,{signal,model} = {}) {
  const {focusId:itemId,threadId = 'main',canvasId,message,turnId} = body
  const state = await store.read()
  const old = findTurnAnswer(state.chat,itemId,turnId,threadId)
  if (old) return {state,answer:old}
  const item = state.items.find(row=>row.id === itemId)
  const visible = new Set(state.chat.filter(row=>row.role === 'assistant' && inConversation(row,itemId,threadId)).map(row=>row.creativeBriefBatchId))
  const available = (item?.creativeBriefBatches || []).filter(row=>row.threadId === threadId && visible.has(row.id))
  if (!available.length) return
  const batches = available.filter(row=>!row.canvasId || row.canvasId === (canvasId || item.videoProject?.toonflow?.canvasId))
  if (!batches.length) throw problem('请回到发起这批方案的原画布。')
  if (batches.length !== 1) throw problem('这条对话有多组视频方案，请在对应方案卡选择要审核的镜头。')
  const [batch] = batches
  const shots = batch.directions.flatMap(direction=>{
    const {run} = directionRun(state,batch,direction)
    if (briefAuditLocked(batch,direction,run)) return []
    return briefQualityShots(run).filter(shot=>!shot.pending && (mode !== 'frames' || !shot.uncertain && shot.file?.status !== 'blocked'))
      .map(({number,versionId})=>({directionId:direction.id,number,versionId}))
  })
  if (!shots.length) throw problem('暂无可审核的已完成镜头。请查看原方案的生成或审核进度。')
  let answer
  await queueBriefAudit(store,service,{itemId,threadId,canvasId,batchId:batch.id,requestId:turnId,mode,shots},{
    selection:mode === 'frames' ? await model() : undefined,signal,onQueued:(draft,current,count)=>{
      answer = findTurnAnswer(draft.chat,itemId,turnId,threadId)
      if (answer) return
      const entry = {itemId,threadId,turnId,at:new Date().toISOString()}
      answer = {...entry,id:newId('c'),role:'assistant',creativeBriefBatchFocus:current.id,
        text:`已安排 ${count} 个镜头的${mode === 'frames' ? '模型画面复核' : '成片文件检查'}。结果会更新到原方案卡。`}
      draft.chat.push({...entry,id:newId('c'),role:'user',text:message,...(canvasId && {resend:{canvasId}})},answer)
      draft.chat = trimConversation(draft.chat,answer)
    },
  })
  const current = await store.read()
  return {state:current,answer:answer || findTurnAnswer(current.chat,itemId,turnId,threadId)}
}
