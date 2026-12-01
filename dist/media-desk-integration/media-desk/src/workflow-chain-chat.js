import { workflowStepLabels } from './workflow-chain-intent.js'
import { findTurnAnswer, inConversation, trimConversation } from './project-chat.js'
import { ordinalNumber } from './storyboard-editor.js'
import { newId } from './ops.js'

const conflict = message => Object.assign(new Error(message),{status:409})
const runActions = {stop:'stop',resume:'resume',group:'group',recheck:'recheck',confirmRepair:'applyRepair'}
const replies = {
  stop:'已暂停这批工作流接下来的提交。已发出的任务会继续回填结果。',
  resume:'已恢复这批工作流。尚未提交的步骤会继续执行。',
  group:'已在原画布打开本批视频的 FreeCut 剪辑组。',
  recheck:'正在重新获取原任务结果。',
  confirmRepair:'已确认重试方案。Agent 会继续执行这次确认的失败步骤。',
}

function stepsInSelection(run,selected) {
  if (!selected.length || (selected.length === run.selectedNodeIds?.length && selected.every(id=>run.selectedNodeIds.includes(id)))) {
    return run.steps
  }
  const belongs = (step,id) => step.nodeId === id || step.groupNodeIds?.includes(id)
  if (!selected.every(id=>run.steps.some(step=>belongs(step,id)))) return []
  return run.steps.filter(step=>selected.some(id=>belongs(step,id)))
}

export async function captureWorkflowChainFollowup(state,service,body,intent) {
  const captured = {request:{action:'workflowChainFollowup',message:body.message.trim()},nodes:[]}
  const {focusId,threadId,canvasId,connectionId,selectedNodeIds} = body
  try {
    const item = state.items.find(row=>row.id === focusId)
    const history = state.chat.filter(row=>inConversation(row,focusId,threadId))
    const links = new Set(history.filter(row=>row.workflowChainId).map(row=>row.workflowChainId))
    const anchor = intent.latest && history.findLast(row=>links.has(row.workflowChainId || row.workflowChainFollowupId))
    const latestId = anchor && (anchor.workflowChainId || anchor.workflowChainFollowupId)
    const selected = intent.selected ? [...new Set(selectedNodeIds || [])] : []
    if (intent.selected && (!selected.length || !canvasId || !connectionId)) {
      throw conflict('请在原画布选中工作流节点或分组后重试。')
    }
    const number = intent.ordinal && ordinalNumber(intent.ordinal)
    if (intent.ordinal && !number) throw conflict('请指定有效的工作流步骤编号。')
    const candidates = (item?.workflowChains || []).filter(run=>run.threadId === (threadId || 'main') && links.has(run.id) &&
      (!canvasId || run.canvasId === canvasId) && (!latestId || run.id === latestId) &&
      (!intent.title || (run.title || item.title) === intent.title) &&
      (!number || run.steps[number-1]) && stepsInSelection(run,selected).length)
    if (candidates.length !== 1) throw conflict(candidates.length ? '当前对话有多批匹配的工作流。请选中原节点或用「分组名称」指定。'
      : '当前对话和画布没有匹配的工作流批次。请回到发起任务的画布。')
    const run = candidates[0]
    const steps = number ? [run.steps[number-1]] : stepsInSelection(run,selected)
    const targets = steps.map(({key,requestId})=>({key,requestId}))
    const scope = {runId:run.id,itemId:focusId,threadId,canvasId:run.canvasId,connectionId}
    if (intent.action === 'repairCanvas') {
      if (!connectionId || canvasId !== run.canvasId) throw conflict('请在原画布更新工作流节点配置后重新发送。')
      captured.snapshot = await service.capture({focusId,canvasId,connectionId,selectedNodeIds:run.selectedNodeIds})
      if (captured.snapshot.error) throw conflict(captured.snapshot.error)
    }
    return {...captured,...scope,targets,repairId:run.repair?.id}
  } catch (error) {
    return {...captured,error:error.message}
  }
}

function record(state,body,run,text,stepKey,committed) {
  const {focusId,threadId,turnId,message} = body
  const prior = findTurnAnswer(state.chat,focusId,turnId,threadId)
  if (prior) return {state,answer:prior}
  if (committed) {
    const item = state.items.find(row=>row.id === focusId)
    const turns = item.workflowChainActionTurns ||= []
    if (!turns.includes(turnId)) turns.push(turnId)
  }
  const entry = {itemId:focusId,threadId,turnId,at:new Date().toISOString()}
  const answer = {...entry,id:newId('c'),role:'assistant',text,workflowChainFollowupId:run.id,
    ...(stepKey && {workflowChainStepKey:stepKey})}
  state.chat.push({...entry,id:newId('c'),role:'user',text:message},answer)
  state.chat = trimConversation(state.chat,answer)
  return {state,answer}
}

export async function replyToWorkflowChainFollowup(store,service,body,intent,captured,signal) {
  if (captured?.request?.action !== 'workflowChainFollowup' || captured.request.message !== body.message.trim()) {
    throw conflict('这条工作流指令缺少匹配的原任务范围。')
  }
  if (captured.error) throw conflict(captured.error)
  const state = await store.read()
  const prior = findTurnAnswer(state.chat,body.focusId,body.turnId,body.threadId)
  if (prior) return {state,answer:prior}
  if (state.items.find(row=>row.id === body.focusId)?.workflowChainActionTurns?.includes(body.turnId)) {
    throw conflict('这条工作流操作已经处理。请查看原任务状态。')
  }
  const {itemId,threadId,runId,canvasId,connectionId,targets,snapshot,repairId} = captured
  const key = {itemId,threadId,runId}
  const run = await service.status(key)
  const chosen = run.steps.filter(step=>targets.some(target=>target.key === step.key))
  const stepKey = chosen.length === 1 ? chosen[0].key : undefined
  const save = (state,current,text)=>record(state,body,current,text,stepKey,intent.action !== 'inspect')
  const log = text=>store.mutate('',state=>save(state,run,text),{undoable:false})
  signal?.throwIfAborted()
  if (intent.action === 'inspect') {
    const done = chosen.filter(step=>step.status === 'completed').length
    const summary = chosen.map(step=>`「${step.title}」 · ${workflowStepLabels[step.status] || step.status}${step.error ? '。' + step.error : ''}`).join('\n')
    return log(`已完成 ${done}/${chosen.length} 步。\n` + summary)
  }
  if (intent.action === 'repair' || intent.action === 'repairCanvas') {
    const failed = chosen.filter(step=>step.status === 'failed' && (!step.failureStage || step.failureStage === 'missing' ||
      intent.action === 'repairCanvas' && step.failureStage === 'dependency'))
    if (!failed.length) {
      if (chosen.some(step=>step.failureStage === 'delivery')) throw conflict('工作流已完成生成，可以重新获取原结果。')
      if (chosen.some(step=>step.status === 'unknown')) throw conflict('工作流提交结果待核对，请先在原节点查询原任务。')
      throw conflict('所选范围没有可重试的失败步骤。')
    }
    if (intent.action === 'repairCanvas' && failed.length !== 1) {
      throw conflict('请指定一个失败步骤，或选中要按最新配置重试的原节点。')
    }
    return service.prepareRepair(key,targets.filter(target=>failed.some(step=>step.key === target.key)),snapshot,signal,
      (state,current)=>save(state,current,`已为 ${failed.length} 个失败步骤准备重试预览。请核对配置与费用。`))
  }
  let actionStep
  if (intent.action === 'recheck') {
    const candidates = chosen.filter(step=>step.failureStage === 'delivery')
    if (candidates.length !== 1) throw conflict(candidates.length ? '请指定一个需要重新获取结果的工作流步骤。'
      : '所选范围没有可重新获取的产物。请查看原任务状态。')
    actionStep = candidates[0].key
  }
  const args = {...key,version:run.version,action:runActions[intent.action],stepKey:actionStep,repairId,canvasId,connectionId,
    expectedRequestId:actionStep && targets.find(row=>row.key === actionStep)?.requestId}
  if (args.action === 'group') {
    await service.action(args,signal)
    return log(replies.group)
  }
  return service.action(args,signal,(state,current)=>save(state,current,replies[intent.action]))
}
