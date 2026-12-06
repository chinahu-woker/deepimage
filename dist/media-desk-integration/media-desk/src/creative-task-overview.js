import { creativeBriefBatchView } from './creative-brief-batch.js'
import { freeCutVideoEditStatus } from './freecut-video-edit.js'
import { formatVideoFailureReason } from './video-runner.js'
import { getShotVideoByRequest } from './video-versions.js'
import { auditTargets, creativeDeliveredShots, needsEditGroup } from './creativeRuns.js'
import { findTurnAnswer, inConversation, trimConversation } from './project-chat.js'
import { newId } from './ops.js'

const activeStates = new Set(['queued','submitting','generating','processing','running','waiting','reading','rendering','saving','packing','preparing'])
const issueStates = new Set(['failed','unknown','needsReview','partial'])
const approvalStates = new Set(['draft','preview','review'])
const settledStates = new Set(['completed','ready','applied'])
const pausedStates = new Set(['paused','stopped','cancelled','closed','trackingStopped'])
const taskKinds = {
  creativeRuns:['creativeRunId','video'],
  workflowChains:['workflowChainId','workflow'],
  creativeImageSets:['creativeImageSetId','images'],
  creativeAudioProductions:['creativeAudioProductionId','audio'],
  creativeBriefBatches:['creativeBriefBatchId','batch'],
}
const text = value => typeof value === 'string' ? value.trim().slice(0,360).toWellFormed() : undefined
const shotFileIssue = step => step.status === 'completed' && ['blocked','unavailable'].includes(step.quality?.status)

export function chatVideoGeneration(state,item,{canvasId,nodeId,requestId}) {
  const graph = item.videoProject?.toonflow
  const index = graph?.canvasId === canvasId ? Object.keys(graph.shots || {}).find(key=>graph.shots[key] === nodeId) : undefined
  const shot = index === undefined ? state.canvasVideoJobs?.find(row=>row.id === requestId)?.videoProject?.shots?.[0] : item.videoProject.shots?.[index]
  return {index,video:getShotVideoByRequest(shot,requestId)}
}

export function savedWorkflowGeneration(item,{requestId,canvasId,nodeId}) {
  return item.workflowRuns?.find(row=>row.requestId === requestId && row.canvasId === canvasId && row.nodeId === nodeId)
}

export function recoverWorkflowGeneration(item,answer) {
  const receipt = answer.receipts?.length === 1 && answer.receipts[0]
  if (!answer.turnId || !answer.errors?.length || receipt?.target !== 'canvas' || !receipt.canvasId || !receipt.nodeId) return
  return savedWorkflowGeneration(item,{...receipt,requestId:answer.turnId})
}

function statusSummary(steps,{approval = false, active = false, issue, paused = false, waitingForCanvas = false} = {}) {
  const errors = steps.filter(step=>issueStates.has(step.status) || shotFileIssue(step))
  const done = steps.filter(step=>settledStates.has(step.status) && !shotFileIssue(step)).length
  active ||= steps.some(step=>activeStates.has(step.status))
  return {
    status:issue || errors.length ? 'attention' : approval ? 'approval' : active ? 'active'
      : paused || steps.some(step=>pausedStates.has(step.status)) ? 'paused'
      : steps.some(step=>approvalStates.has(step.status)) ? 'approval'
      : done && done === steps.length ? 'completed' : 'attention',
    active,done,total:steps.length,
    error:text(errors.map(step=>step.error || step.quality?.issues?.[0]).find(Boolean) || issue),
    ...(waitingForCanvas && {waitingForCanvas:true}),
  }
}

function runDetails(item,run,linkedImages) {
  const planned = run.stage === 'plan' || run.status === 'draft'
  const steps = planned ? (run.plan?.shots || []).map(()=>({status:'draft'}))
    : (run.steps || []).filter(step=>step.status !== 'excluded').map(step=>{
      if (run.stop && step.status === 'queued') return {...step,status:'paused'}
      if (step.status === 'failed' && step.error) return {...step,error:formatVideoFailureReason(step.error)}
      return step
    })
  const videoDelivery = run.output?.job
  const narration = run.narration?.filter(step=>step.status !== 'excluded') || []
  const comparison = run.shotComparison
  const trials = comparison?.variants.map(variant=>{
    if (!comparison.approved) return variant.step
    const child = item.creativeRuns.find(row=>row.id === variant.id && row.threadId === run.threadId && row.comparisonParentId === run.id)
    return child?.steps.find(step=>step.number === comparison.number)
  }) || []
  const awaitingDelivery = !planned && run.status === 'completed' && run.output?.options && !videoDelivery &&
    !run.stop && run.steps?.every(step=>step.status === 'completed')
  const delivered = !planned && run.steps?.length ? creativeDeliveredShots(run) : []
  const fileIssue = steps.find(shotFileIssue)
  const groupIssue = run.groupWarnings?.[0] || (fileIssue && !delivered.length && '先处理暂不可用的镜头文件，再同步剪辑组。')
  const group = !planned && (run.editGroupId || groupIssue || delivered.length) && {
    status:groupIssue ? 'failed' : run.steps?.length && needsEditGroup(run,item) ? 'waiting' : 'ready',error:groupIssue,
  }
  const deliveryError = fileIssue && delivered.length < steps.length ? '先处理暂不可用的镜头文件，再导出成片。'
    : group?.status === 'waiting' ? undefined : run.output?.error || groupIssue
  const incompleteScope = !videoDelivery && run.output?.options && (planned || !run.stop && run.status === 'completed' &&
    run.steps?.some(step=>step.status === 'excluded'))
  const stageRows = [
    ['storyboard',[{status:planned ? 'draft' : 'completed'}]],
    ['visuals',[...Object.values(run.visualJobs || {}),run.campaign?.poster,...(linkedImages?.images || [])]],
    ['shots',[...steps,...trials]],
    ['audio',[...narration,run.music,run.voiceCaptions]],
    ['review',auditTargets(run).flatMap(({audit})=>audit ? [{...audit,
      status:({done:'completed',checking:'running',interrupted:audit.automatic && !audit.dispatchedAt ? 'paused' : 'unknown'})[audit.status] || audit.status}] : [])],
    ['editing',[group]],
    ['delivery',[videoDelivery,run.campaign?.autoPackage,run.mixedDelivery,run.output?.variantPackage,
      awaitingDelivery && {status:deliveryError ? 'failed' : 'waiting',error:deliveryError},incompleteScope && {status:'draft'}]],
  ]
  const lanes = stageRows.flatMap(([kind,rows])=>{
    const stages = rows.filter(Boolean).map(step=>{
      if (step.status === 'planned') return {...step,status:'draft'}
      if (step.status === 'waiting' && run.stop && kind === 'delivery') return {...step,status:'paused'}
      if (step.status === 'waiting' && step.error) return {...step,status:'failed'}
      return step
    })
    return stages.length ? [{kind,...statusSummary(stages)}] : []
  })
  const active = lanes.some(lane=>lane.active) || !planned && run.status === 'running'
  const trouble = lanes.find(lane=>lane.status === 'attention')
  const status = statusSummary(steps,{
    approval:(planned && !active) || Boolean(comparison && !comparison.approved) || !active && lanes.some(lane=>lane.status === 'approval'),
    active,
    issue:run.error || comparison?.error || trouble?.error ||
      (issueStates.has(run.status) || trouble ? '原任务有步骤需要处理。' : undefined),
    paused:run.status === 'stopped' || lanes.some(lane=>lane.status === 'paused'),
    waitingForCanvas:!planned && !run.stop && steps.some(step=>step.status === 'queued' && !step.nodeId && step.preparation?.status !== 'preparing'),
  })
  return {title:run.plan?.title,...status,lanes}
}

function batchDetails(state,batch) {
  const view = creativeBriefBatchView(state,batch)
  const renderJobs = [...(view.render?.jobs || []),...(view.autoDeliveries || []).filter(row=>!row.packageKey).flatMap(row=>row.jobs)]
  const deliveryError = view.render?.packageError || view.autoDeliveries?.findLast(row=>!row.packageKey && row.packageError)?.packageError
  const stages = view.directions.map(direction=>({status:direction.missing ? 'failed' : direction.status || 'draft',error:direction.error || direction.errors?.[0]?.message}))
  const deliveryIssue = renderJobs.find(row=>issueStates.has(row.status))
  const followup = view.shotFollowup
  return {
    title:view.series?.title,
    ...statusSummary(stages,{
      approval:view.review?.status === 'review' || renderJobs.some(row=>approvalStates.has(row.status)),
      active:renderJobs.some(row=>activeStates.has(row.status)) || followup?.status === 'preparing',
      issue:deliveryError || (deliveryIssue && (deliveryIssue.error || '原交付任务需要处理。')) || (followup?.status === 'failed' && followup.error),
      waitingForCanvas:view.directions.some(row=>row.awaitingCanvas),
    }),
  }
}

function taskDetails(state,item,kind,task,imageSets) {
  if (kind === 'video') return runDetails(item,task,imageSets.get(task.imageSetId))
  if (kind === 'batch') return batchDetails(state,task)
  if (kind === 'workflow') return {title:task.title,...statusSummary(task.steps,{
    approval:task.stage === 'preview' || Boolean(task.repair),paused:task.stop,issue:task.groupError,
  })}
  if (kind === 'images') return {title:task.title,...statusSummary(task.images)}
  return {title:task.title,...statusSummary(task.lines,{
    issue:task.assemblyError,
    active:!task.output && !task.assemblyError && task.lines.every(line=>line.status === 'completed'),
  })}
}

async function directRows(item,messages,readGenerations,add,turns) {
  const direct = new Map()
  for (const answer of messages) {
    const legacy = !answer.generation && recoverWorkflowGeneration(item,answer)
    const generation = answer.generation || (legacy && {...legacy,kind:'workflow'})
    if (!generation?.requestId) continue
    const {kind,requestId,canvasId,nodeId} = generation
    direct.set(JSON.stringify([kind,requestId,canvasId,nodeId,answer.threadId || 'main']),{answer,generation})
  }
  const originals = [...direct.values()].map(row=>row.answer)
  const checked = originals.length && readGenerations ? await readGenerations(item,originals) : {}
  for (const {answer,generation} of direct.values()) {
    let current = checked[answer.id]
    if (!current && generation.kind === 'video' && generation.status === 'generating' && Date.now() - Date.parse(answer.at) > 45_000) {
      current = {status:'unknown',error:'没有收到原生成任务的结果，请回到原节点核对。'}
    }
    const saved = current || generation
    if (!saved.status) continue
    add(answer,{
      id:answer.id,canvasTaskId:generation.requestId,canvasId:generation.canvasId,kind:({workflow:'workflowNode',video:'videoNode',image:'imageNode',audio:'audioNode'})[generation.kind],
      title:turns.get(JSON.stringify([answer.threadId || 'main',answer.turnId]))?.slice(0,100),
      ...statusSummary([saved]),...(saved.status === 'waiting' && saved.error && {error:text(saved.error)}),
    })
  }
}

export async function creativeTaskOverview(state,{readGenerations,listCanvasTasks,listExports,photoEditStatus,itemId,threadId,canvasId:scopeCanvas} = {}) {
  const messagesByProject = new Map()
  for (const row of state.chat) {
    if (!row.itemId || itemId && row.itemId !== itemId || threadId && !inConversation(row,itemId,threadId)) continue
    const messages = messagesByProject.get(row.itemId) || []
    messages.push(row)
    messagesByProject.set(row.itemId,messages)
  }
  const rows = await Promise.all(state.items.filter(item=>!item.sample && !item.archived && (!itemId || item.id===itemId) && (messagesByProject.has(item.id) || listCanvasTasks && !threadId)).map(async item=>{
    const validThreads = new Set(['main',...(item.chatThreads || []).map(row=>row.id)])
    const conversation = (messagesByProject.get(item.id) || []).filter(row=>validThreads.has(row.threadId || 'main'))
    const messages = conversation.filter(row=>row.role === 'assistant')
    const turns = new Map(conversation.filter(row=>row.role === 'user' && row.turnId && typeof row.text === 'string')
      .map(row=>[JSON.stringify([row.threadId || 'main',row.turnId]),row.text]))
    const tasks = []
    const add = (answer,task,key) => {
      const {id,canvasId,kind,title,...summary} = task
      if (!kind || scopeCanvas && canvasId !== scopeCanvas) return
      tasks.push({id:item.id + '/' + kind + '/' + id,kind,project:text(item.title),title:text(title),...summary,
        at:Number(answer.at) || Date.parse(answer.at) || 0,
        destination:{itemId:item.id,threadId:answer.threadId || 'main',messageId:answer.id,...(canvasId && {canvasId}),...(key && {[key]:id})}})
    }
    const byKind = Object.fromEntries(Object.entries(taskKinds).map(([property,[field]])=>{
      const byId = new Map()
      for (const row of messages) {
        if (!row[field]) continue
        const key = JSON.stringify([row.threadId || 'main',row[field]])
        if (property === 'creativeRuns' && byId.get(key)?.creativeImageSetId && !row.creativeImageSetId) continue
        byId.set(key,row)
      }
      return [property,byId]
    }))
    const linked = (property,task) => byKind[property].get(JSON.stringify([task.threadId || 'main',task.id]))
    const imageSets = new Map((item.creativeImageSets || []).filter(set=>linked('creativeImageSets',set)).map(set=>[set.id,set]))
    const videoRuns = new Map((item.creativeRuns || []).filter(run=>linked('creativeRuns',run) && !run.comparisonParentId).map(run=>[run.id,run]))
    for (const [property,[,kind]] of Object.entries(taskKinds)) {
      for (const task of item[property] || []) {
        const answer = linked(property,task)
        if (!answer || task.comparisonParentId || task.linkedRunId && videoRuns.get(task.linkedRunId)?.imageSetId === task.id) continue
        add(answer,{id:task.id,canvasId:task.canvasId,kind,...taskDetails(state,item,kind,task,imageSets)},kind === 'video' ? 'runId' : kind === 'batch' ? 'batchId' : undefined)
      }
    }
    const exports = listExports?.(item,messages)
    for (const answer of messages) {
      const photo = answer.canvasPhotoEdit && photoEditStatus?.(answer.canvasPhotoEdit)
      const edit = answer.freeCutVideoEdit && freeCutVideoEditStatus(state,answer)
      if (photo || edit) {
        const {status,error,reason} = photo || edit
        const canvasId = (photo ? answer.canvasPhotoEdit : answer.freeCutVideoEdit).canvasId
        add(answer,{id:answer.id,canvasId,kind:photo ? 'photoEdit' : 'videoEdit',...statusSummary([{status,error:error || reason}])})
      }
      const batch = exports?.[answer.id]
      if (!batch) continue
      const steps = batch.requiresResume ? batch.jobs.map(job=>activeStates.has(job.status) ? {...job,status:'paused'} : job) : batch.jobs
      const canvasId = answer.freeCutExportJob?.canvasId || answer.timelineDraft?.canvasId
      add(answer,{id:answer.id,canvasId,kind:'export',...statusSummary(steps,{issue:batch.waiting})})
    }
    await directRows(item,messages,readGenerations,add,turns)
    for(const row of listCanvasTasks?.(item) || []) {
      if(scopeCanvas && row.canvasId!==scopeCanvas)continue
      const linked=tasks.find(task=>task.canvasTaskId===row.taskId && task.kind===row.kind)
      if(threadId && !linked)continue
      const destination={...(linked?.destination || {itemId:item.id,threadId:'main'}),canvasId:row.canvasId,nodeId:row.nodeId}
      const merged={...row,id:linked?.id || item.id+'/canvas/'+row.taskId,title:row.title || linked?.title,project:text(item.title),at:row.at || linked?.at || 0,destination}
      if(linked)Object.assign(linked,merged)
      else tasks.push(merged)
    }
    return tasks
  }))
  const priority = {attention:0,approval:1,active:2,paused:3,completed:4,abandoned:5}
  return rows.flat().sort((a,b)=>priority[a.status]-priority[b.status] || b.at-a.at)
}

export async function replyToCreativeTaskProgress(store,body,intent,readTasks) {
  const {focusId,threadId = 'main',turnId,message,canvasId} = body
  const area = intent.area || (focusId ? 'conversation' : 'workbench')
  const scope = area === 'workbench' ? {} : {itemId:focusId,
    ...(area === 'conversation' && {threadId}),...(area === 'canvas' && {canvasId})}
  const capturedAt = Date.now()
  const state = await store.read()
  const prior = findTurnAnswer(state.chat,focusId,turnId,threadId)
  if (prior) return {state,answer:prior}
  const unavailable = area !== 'workbench' && !focusId ? '打开要查询的项目后再查看进度。'
    : area === 'canvas' && !canvasId ? '打开要查询的画布后再查看画布进度。' : ''
  const tasks = unavailable ? [] : await readTasks(state,scope)
  const matching = tasks.filter(row=>{
    if (intent.title && row.title !== intent.title || intent.kind && !['video','videoNode','batch'].includes(row.kind)) return false
    if (intent.filter === 'active') return row.active
    if (intent.filter === 'attention') return row.status === 'attention'
    return intent.filter !== 'unfinished' || !['completed','abandoned'].includes(row.status)
  })
  return store.mutate('记录创作任务进度',draft=>{
    const existing = findTurnAnswer(draft.chat,focusId,turnId,threadId)
    if (existing) return {state:draft,answer:existing}
    if (focusId) {
      const item = draft.items.find(row=>row.id === focusId && !row.archived)
      if (!item || threadId !== 'main' && !item.chatThreads?.some(row=>row.id === threadId)) {
        throw Object.assign(new Error('当前项目或对话已不存在。'),{status:404})
      }
    }
    const base = {itemId:focusId,threadId,turnId,at:new Date().toISOString()}
    const answer = {...base,id:newId('c'),role:'assistant',text:unavailable,
      ...(!unavailable && {creativeTaskProgress:{area,filter:intent.filter,capturedAt,total:matching.length,rows:matching.slice(0,8)}})}
    draft.chat.push({...base,id:newId('c'),role:'user',text:message,...(area==='canvas' && canvasId && {resend:{canvasId}}),
      ...(body.regenerateOf && {regenerateOf:body.regenerateOf})},answer)
    draft.chat = trimConversation(draft.chat,answer)
    return {state:draft,answer}
  },{undoable:false})
}
