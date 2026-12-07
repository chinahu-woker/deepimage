import { fingerprint, studioError } from './repository.js'
import { maySwitchVideoModel } from '../../../src/video-generation.js'
import { normalizeRelayAnalysisArgs } from '../relay-models.js'

export function analysisRequestIdentity(category,args,accountId) {
  const canonical=value=>Array.isArray(value) ? value.map(canonical) : value && typeof value === 'object'
    ? Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonical(value[key])])) : value
  return fingerprint({category,args:canonical(normalizeRelayAnalysisArgs(category,args)),accountId:String(accountId || '')})
}

export function assertModelCandidate(service,runId,kind,modelId) {
  if(!runId)return
  const input=service.repository.getRun(runId)?.input
  const candidates=input?.mediaCandidates?.[kind] || (input?.mediaSelection?.[kind] ? [input.mediaSelection[kind]] : [])
  if(candidates.length && !candidates.includes(modelId))throw studioError('MODEL_NOT_SELECTED','请先选择此模型作为候选，再申请生成费用。',409)
}

export function assertNoUnresolvedGeneration(service,projectId,nodeId,approvalId,replacement) {
  const unresolved=new Set(['awaiting_approval','submitting','processing','waiting','queued','running','checking','unknown','needs_attention'])
  const jobs=service.workspace.generationJobsForNode?.(projectId,nodeId) || service.workspace.listJobs(projectId).filter(row=>(row.request?.nativeInput?.nodeId || row.nodeId) === nodeId)
  const job=jobs.find(row=>
    row.id !== replacement?.id && !row.request?.replacedByJobId &&
    (!approvalId || row.request?.approvalId !== approvalId) && unresolved.has(row.status))
  const approval=service.repository.approvals(projectId).find(row=>row.id !== approvalId && row.id !== replacement?.request.approvalId &&
    (row.binding.nativeInput?.nodeId || row.binding.nodeId) === nodeId && ['pending','approved','submitting','unknown'].includes(row.status))
  if(job || approval)throw Object.assign(studioError('TASK_UNRESOLVED','此节点已有未决任务或费用确认，请先核对原任务，不重复提交。',409),{jobId:job?.id,approvalId:approval?.id || job?.request?.approvalId})
}

export function uncertainGeneration(service,projectId,runId,nodeId,canvasId,jobId) {
  const run=runId && service.repository.getRun(runId)
  if(run?.projectId !== projectId || run.status === 'cancelled')return null
  const jobs=jobId ? [service.workspace.getJob(jobId)] : service.workspace.generationJobsForNode?.(projectId,nodeId) ||
    service.workspace.listJobs(projectId).filter(job=>(job.request?.nativeInput?.nodeId || job.nodeId)===nodeId)
  const accountId=String(service.desk.activeCatalog?.()?.id || '')
  const candidates=jobs.filter(job=>{
    if(job?.projectId !== projectId || job.status !== 'unknown' || job.outputAssetId || service.generations?.has(job.id))return false
    const request=job.request
    const target=request.nativeInput
    const sameTarget=target ? request.origin === 'agent' && target.nodeId === nodeId && target.canvasPath === canvasId
      : request.type === 'node-generation' && job.nodeId === nodeId
    if(!sameTarget || request.accountId !== accountId || !request.dispatchStarted || request.providerTaskId || request.replacedByJobId ||
        request.cancelRequested && !request.stoppedTracking || !request.runId || !request.approvalId ||
        !service.repository.ownsThreadRun(projectId,run.threadId,request.runId))return false
    const approval=service.repository.approval(projectId,request.approvalId)
    return approval?.status === 'unknown' || approval?.receipt?.stoppedTracking === true
  })
  return candidates.length === 1 ? candidates[0] : null
}

export function requireUncertainGeneration(service,projectId,runId,nodeId,canvasId,jobId) {
  const old=uncertainGeneration(service,projectId,runId,nodeId,canvasId,jobId)
  if(!old)throw studioError('APPROVAL_STALE','原任务状态已变化。本次重试未提交，正在保留原任务记录。',409,{definiteRejection:true})
  return old
}

// A failed model may propose another selected model, never reuse its paid grant.
export async function prepareModelAlternative(service, projectId, failedJob, error) {
  if (!(error.definiteRejection || error.terminalFailure) || !maySwitchVideoModel(error.message) ||
      ['RUN_STOPPED','RUNTIME_CLOSING','ACCOUNT_CHANGED','APPROVAL_STALE','APPROVAL_REQUIRED'].includes(error.code)) return null
  const job=service.workspace.getJob(failedJob.id), run=job?.request.runId && service.repository.getRun(job.request.runId)
  if (!run || !['failed','cancelled'].includes(job.status) || service.runtime.closed || run.status === 'cancelled' || job.outputAssetId ||
      job.request.cancelRequested && !job.request.autoAbandoned || job.request.accountId !== String(service.desk.activeCatalog?.()?.id || '') ||
      !service.canAutoContinue({projectId,continuationRootId:run.id})) return null
  if (job.request.alternativeApprovalId) return service.repository.approval(projectId,job.request.alternativeApprovalId)
  const candidates=run.input.mediaCandidates?.[job.kind] || []
  const nodeId=job.request.nativeInput?.nodeId || job.nodeId
  const jobs=service.workspace.generationJobsForNode?.(projectId,nodeId) || service.workspace.listJobs(projectId)
  const tried=new Set(jobs.filter(row=>row.request.runId === run.id &&
    (row.request.nativeInput?.nodeId || row.nodeId) === nodeId).map(row=>row.modelId || row.request.modelId))
  const next=candidates.find(id=>!tried.has(id))
  if (!next) return null
  // Preserve manual edits made during the asynchronous request.
  if (job.request.nativeInput) {
    if (job.request.sourceRevision !== await service.canvasApi.sourceSnapshot(projectId,job.request.nativeInput)) return null
  } else {
    const node=service.workspace.getNode(nodeId)
    if (!node || fingerprint(node.data) !== job.request.inputRevision) return null
  }
  const pending=service.repository.approvals(projectId).find(row=>row.runId === run.id && row.status === 'pending' &&
    row.binding.modelId === next && (row.binding.nativeInput?.nodeId || row.binding.nodeId) === nodeId)
  const approval=pending || await service.generate(projectId,{nodeId,modelId:next,runId:run.id,
    canvasId:job.request.nativeInput?.canvasPath || run.input.canvasId,connectionId:run.input.connectionId})
  if (!approval?.id) throw studioError('PREPARATION_PENDING','备选模型仍在准备，请查看原任务。',409)
  if (service.runtime.closed || job.request.accountId !== String(service.desk.activeCatalog?.()?.id || '') ||
      !service.canAutoContinue({projectId,continuationRootId:run.id})) {
    if(service.repository.approval(projectId,approval.id)?.status === 'pending')service.repository.decideApproval(projectId,approval.id,false)
    for(const prepared of service.workspace.listJobs(projectId).filter(row=>row.request.approvalId === approval.id && row.status === 'awaiting_approval')) {
      service.workspace.updateJob(prepared.id,{status:'cancelled',request:{...prepared.request,cancelRequested:true}})
    }
    return null
  }
  const current=service.workspace.getJob(job.id)
  service.workspace.updateJob(job.id,{request:{...current.request,alternativeApprovalId:approval.id}})
  const refreshed=service.repository.getRun(run.id)
  if(refreshed.status !== 'cancelled') service.repository.updateRun(run.id,{status:'awaiting_approval',error:null})
  service.repository.event(projectId,'generation.alternative',{jobId:job.id,modelId:next,approvalId:approval.id})
  return approval
}
