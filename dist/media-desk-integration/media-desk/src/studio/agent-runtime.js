import { maySwitchVideoModel } from '../../../src/video-generation.js'
import { STUDIO_SKILL_LABELS, isAuthoredCreativeSkill } from './skill-labels.js'
import { creativeSkillMetadata } from '../../../src/skill-download.js'
import { randomUUID } from 'node:crypto'
import { setTimeout as delay } from 'node:timers/promises'
import { externalSkillTools,isCreativeHomeAgent,studioAgentContext,studioExecutionContext, registerStudioResolver,bindStudioExecution } from './agent-context.js'
import { classifyStudioError } from './diagnostics.js'
import { fingerprint, studioError } from './repository.js'
import { creativeRoleAllows } from './roles.js'
import { isReadOnlyCanvasTool } from './canvas-tool-policy.js'

const paidActions = new Set(['start','generate','regenerate','render','retry','sample','test_image','import','refresh','review','reviewVideo','reviewBatch','reviewExport','reviewCut','confirm','confirmNarrationRetry','retryMusic','retryShot','retryNarration','retryAutomaticExport'])
const stoppableStatuses = new Set(['queued','running','checking','repairing','awaiting_approval','awaiting_generation'])
export function isStudioPaidTool(name, args = {}) {
  if(name === 'studio_delegate' && args.action !== 'list' && args.role === 'critic')return true
  if (/^generate_(image|video|audio)$/.test(name) || name === 'analyze_uploaded_video') return true
  if (name === 'studio_analysis') return true
  if (name === 'studio_generate') return false // prepares an approval only
  if(name === 'studio_workflow' && args.action === 'start')return true
  if (/^workbench_/.test(name) && paidActions.has(args.action)) return true
  if (/^workbench_/.test(name) && ['plan','extract','learn','read_link','capture'].includes(args.action)) return true
  if (name === 'workbench_edit' && /generate|produce|regenerate|render|workflow|revise/.test(args.operation || '')) return true
  if (name === 'workbench_edit' && ['produce','generate_image','generate_video','regenerate','run_workflow'].includes(args.op)) return true
  if (name === 'studio_canvas' && /generate|render|synthesize|runWorkflow|startWorkflow/i.test(String(args.args?.name || args.args?.action || ''))) return true
  return false
}

const failureResult = error => ({isError:true,error:{message:JSON.stringify(error)},content:[{type:'text',text:JSON.stringify(error)}]})
const successResult = value => ({isError:false,value,content:[{type:'text',text:JSON.stringify(value)}]})
const repositorySession=(repository,id)=>repository.db.prepare('SELECT 1 FROM studio_runs WHERE session_id=? LIMIT 1').get(id)
const toolOperation=(name,args)=>JSON.stringify([name,args.action,args.name,args.action === 'native' ? args.args?.name : undefined])

export class StudioAgentRuntime {
  constructor(ctx, repository, service) {
    this.ctx = ctx; this.repository = repository; this.service = service
    this.active = new Map()
    this.closed = false
  }

  attach(ctx) {
    ctx.effect(() => registerStudioResolver(agent => {
      const requestId=agent.session.snapshotEvents().findLast(event => event.type === 'user/message')?.data?.source?.rpcId
      const recovered=requestId && this.repository.db.prepare("SELECT id FROM studio_runs WHERE session_id=? AND json_extract(checkpoint_json,'$.resumeRequestId')=?").get(agent.id,requestId)
      const run=requestId && this.repository.getRun(recovered?.id || requestId)
      if(!run || run.sessionId !== agent.id || run.status === 'completed')return
      return {requestId,runId:run.id,projectId:run.projectId,runtime:this,input:run.input}
    }),'恢复 Harness 项目作用域')
    // Native slash gestures can inject instructions independently of tool admission.
    ctx.on('agent/pre-step', async ({agent}, next) => {
      const decision = await next()
      if (decision.kind === 'reject' || !decision.messages || (!isCreativeHomeAgent(agent) && !studioAgentContext(agent))) return decision
      const messages = decision.messages.filter(message => {
        const source = message.source
        if (source?.kind === 'skill-catalog') return false
        if (source?.kind !== 'skill-invocation') return true
        return Object.hasOwn(STUDIO_SKILL_LABELS, source.name) || (isAuthoredCreativeSkill(source.name) &&
          message.content?.some(block => block.type === 'text' && creativeSkillMetadata(block.text)))
      })
      return messages.length === decision.messages.length ? decision : {...decision, messages}
    }, {prepend:true})
    ctx.on('tools/execute',(exec,next) => this.executeTool(exec,next))
  }

  async executeTool(exec,next) {
    const scope = studioExecutionContext(exec)
    if ((scope?.runtime === this || isCreativeHomeAgent(exec.agent)) &&
        (externalSkillTools.has(exec.name) || (exec.name === 'read_workbench_skill' && exec.arguments?.skill === 'management'))) {
      return failureResult({code:'CREATIVE_SKILL_REQUIRED',message:'请使用 studio_skill 查询创作技能，或选择当前作品需要的创作工具。'})
    }
    if(!scope) {
      if(repositorySession(this.repository,exec.agent.id))return failureResult({code:'PROJECT_CONTEXT_REQUIRED',message:'项目执行上下文已失效，请从项目创作对话继续；未执行本次工具。'})
      return next()
    }
    if(scope.runtime !== this)return next()
    if(scope.role && !creativeRoleAllows(scope.role,exec.name,exec.arguments || {}))return failureResult({code:'ROLE_PERMISSION',message:'当前专业角色无权执行此操作，请把需求交回主创作 Agent。'})
    if(!scope.role && /^(?:subagent|spawn_agent|delegate_agent)(?:_|$)/i.test(exec.name))return failureResult({code:'CREATIVE_DELEGATE_REQUIRED',message:'项目子任务请使用 studio_delegate，以保留项目范围、角色权限与执行记录。'})
    const repository = this.repository
    const saved = repository.getRun(scope.runId)
    if (!saved || ['cancelled','needs_attention'].includes(saved.status) || exec.signal.aborted) return failureResult({code:'RUN_STOPPED',message:'创作任务已停止。'})
    if(this.cancelledAncestor(saved))return failureResult({code:'RUN_STOPPED',message:'原创作任务已停止，已取消后续操作。'})
    if(scope.input?.assemblyOnly && (isStudioPaidTool(exec.name,exec.arguments)||['studio_generate','studio_execute_approved','studio_workflow','studio_delegate'].includes(exec.name)))return failureResult({code:'ASSEMBLY_ONLY',message:'本次后台续跑只允许复用已完成素材进行组接和导出，不新增生成、分析或收费确认。请使用 studio_timeline.deliver。'})
    if (exec.name === 'workbench_project_chat') return failureResult({code:'NESTED_AGENT',message:'当前已在 Harness 创作循环中，请直接使用项目、画布或作品工具。'})
    if(exec.name.startsWith('workbench_') && isStudioPaidTool(exec.name,exec.arguments))return failureResult({code:'PER_OPERATION_REQUIRED',message:'旧批量创作入口会产生多个收费请求。请用 studio_canvas/studio_document 准备可编辑作品，并逐节点调用 studio_generate 确认；已有任务请查询原编号。'})
    if (exec.name !== 'workbench_edit' && /(?:^|[_:/.])(?:bash|shell|exec(?:_command)?|write(?:_file)?|edit(?:_file)?|apply_patch|remove_file|delete_file|move_file|http_request)(?:$|[_:/])/i.test(exec.name)) return failureResult({code:'PROJECT_TOOL_REQUIRED',message:'项目修复请使用 studio_inspect 和项目工具；运行环境通过受控修复操作处理。'})
    const args = exec.arguments || {}
    const input=args.input || args.fields || args
    const target = input.projectId || input.itemId || (exec.name.startsWith('workbench_') ? input.id : undefined)
    if (target && target !== scope.projectId && !(exec.name === 'workbench_read' || exec.name === 'workbench_materials' && args.action === 'list')) return failureResult({code:'PROJECT_SCOPE',message:'修改目标不属于当前项目。'})
    const readOnly = /^(?:read_|list_|check_)|^workbench_read$|^studio_project$/.test(exec.name) ||
        ['read','list','describe','status','inspect'].includes(args.action) ||
        exec.name === 'studio_canvas' && args.action === 'native' && isReadOnlyCanvasTool(args.name,args.args)
    const stepId = `${scope.runId}:${exec.callId}`
    const previous = repository.step(scope.runId,exec.name,args,stepId)
    // Local delivery has its own frozen-input ledger and atomic file publish.
    // It is safe to resume an interrupted render; paid submits are unchanged.
    const resumableDelivery=exec.name==='studio_timeline'&&args.action==='deliver'
    if (previous.status === 'completed' && previous.result) return previous.result
    if (previous.status === 'failed' && previous.error && !(resumableDelivery&&['RUN_STOPPED','ABORT_ERR','TIMEOUT','TRANSPORT'].includes(previous.error.code))) return failureResult(previous.error)
    if (previous.existing && previous.status === 'running' && !readOnly&&!resumableDelivery) return failureResult({code:'SUBMISSION_UNCERTAIN',message:'上次调用没有持久化回执。请先读取实际任务和产物，禁止重复提交。'})
    let approval
    if (isStudioPaidTool(exec.name,args)) {
      const binding = await this.service.toolBinding(scope.projectId,exec.name,args,exec.agent,scope)
      const accepted = scope.approvedId && repository.approval(scope.projectId,scope.approvedId)
      if(scope.approvedId && (!accepted || accepted.bindingHash !== fingerprint(binding))) {
        const error={code:'APPROVAL_STALE',message:'已确认操作的参数、素材版本或模型配置已变化，未提交新的费用。请重新准备本次操作。'}
        if(accepted?.status === 'approved')repository.settleApproval(scope.projectId,accepted.id,{error},'stale')
        repository.finishStep(stepId,null,error)
        return failureResult(error)
      }
      if (!accepted || accepted.bindingHash !== fingerprint(binding)) {
        const pending = repository.approvals(scope.projectId).find(row => row.runId === scope.runId && row.bindingHash === fingerprint(binding) && row.status === 'pending')
        approval = pending || repository.requestApproval(scope.projectId,{runId:scope.runId,binding,reason:'该操作会新增模型费用，需要确认后执行。',quote:{known:false,label:'以当前模型服务报价为准'}})
        repository.updateRun(scope.runId,{status:'awaiting_approval',checkpoint:{...saved.checkpoint,approvalId:approval.id}})
        const result = failureResult({code:'APPROVAL_REQUIRED',message:'本次收费操作已暂停。调用 studio_wait_approval 并向用户展示确认；不要重试提交。',approvalId:approval.id})
        repository.finishStep(stepId,result)
        return result
      }
      repository.claimApproval(scope.projectId,accepted.id,binding)
      scope.dispatches ||= new Map()
      scope.dispatches.set(exec.callId,{approvalId:accepted.id,dispatched:false})
      approval = accepted
    }
    let result
    const release=bindStudioExecution(exec,scope)
    const externalJob=exec.name === 'generate_video' && approval ? this.createProviderJob(scope,exec,approval) : null
    try {
      // Only reads are eligible for transport retries. A dispatched model/tool
      // mutation is never retried merely because its response was lost.
      for (let attempt=0; attempt<3; attempt++) {
        exec.signal.throwIfAborted()
        try { result = await next() }
        catch (error) { result = failureResult(classifyStudioError(error,exec.name)) }
        if (!result.isError || !readOnly) break
        const error = classifyStudioError(result.error,exec.name)
        if (!error.transient || attempt === 2) break
        if(error.retryAfterMs>120000)break
        await delay(Math.max(error.retryAfterMs,1000*2**attempt),undefined,{signal:exec.signal})
      }
    } catch (error) { result = failureResult(classifyStudioError(error,exec.name)) }
    finally {release()}
    if (result.isError) {
      const error = classifyStudioError(result.error,exec.name)
      const latest = repository.getRun(scope.runId)
      const old = latest.checkpoint || {}
      const operation=toolOperation(exec.name,args)
      const repairs=old.repairs || {}
      const prior=repairs[operation] || {}
      const errorInput=fingerprint(args)
      const repeated = prior.fingerprint === error.fingerprint && prior.input === errorInput ? (prior.repeated || 0)+1 : 1
      const repairRound = (prior.round || 0)+1
      repository.finishStep(stepId,null,error)
      repository.updateRun(scope.runId,{status:latest.status === 'cancelled' ? 'cancelled' : ['AUTH_REQUIRED','ACCOUNT_CHANGED'].includes(error.code) ? 'needs_attention' : 'repairing',repairRound,error,
        checkpoint:{...old,errorFingerprint:error.fingerprint,errorInput,repairOperation:operation,
          repairs:{...repairs,[operation]:{fingerprint:error.fingerprint,input:errorInput,repeated,round:repairRound}},repeated,lastTool:exec.name}})
      if (approval) {
        const analysis=exec.name === 'studio_analysis'
        const definite=analysis && (error.definiteRejection || !scope.dispatches?.get(exec.callId)?.dispatched)
        repository.settleApproval(scope.projectId,approval.id,{error},definite ? 'failed' : 'unknown')
        if(analysis && definite && error.definiteRejection) {
          const parent=repository.getRun(approval.runId),candidates=parent?.input.mediaCandidates?.[args.category] || []
          const next=candidates[candidates.indexOf(args.model)+1]
          if(next && candidates.includes(args.model) && maySwitchVideoModel(error.message) && this.service.canAutoContinue({projectId:scope.projectId,continuationRootId:parent.id})) {
            const binding={...approval.binding,args:{...approval.binding.args,model:next},modelId:next}
            const pending=repository.approvals(scope.projectId).find(row=>row.runId === parent.id && row.bindingHash === fingerprint(binding) && row.status === 'pending')
            const alternative=pending || repository.requestApproval(scope.projectId,{runId:parent.id,binding,reason:'原分析模型明确失败，申请换用所选候选模型。',quote:{known:false,label:'以当前模型服务报价为准'}})
            repository.updateRun(parent.id,{status:'awaiting_approval',error:null})
            repository.event(scope.projectId,'approval.changed',{approval:alternative})
          }
        }
      }
      if(externalJob) {
        const job=this.service.workspace.getJob(externalJob.id)
        this.service.workspace.updateJob(job.id,{status:job.request.providerTaskId ? 'waiting' : 'unknown',error:error.message})
      }
      return failureResult(error)
    }
    repository.finishStep(stepId,result)
    if(externalJob) {
      if(result.value?.terminal === 'success') {
        try {
          const src=await this.service.desk.video.saveResult(result.value)
          const asset=this.service.workspace.addAsset(scope.projectId,{kind:'video',title:'视频生成产物',filePath:src,meta:{jobId:externalJob.id}})
          this.service.workspace.updateJob(externalJob.id,{status:'completed',outputAssetId:asset.id})
        } catch(error) {this.service.workspace.updateJob(externalJob.id,{status:'waiting',error:error.message})}
      } else this.service.workspace.updateJob(externalJob.id,{status:result.value?.terminal === 'failed' ? 'failed' : 'waiting'})
    }
    if (approval) repository.settleApproval(scope.projectId,approval.id,{tool:exec.name,value:result.value})
    const latest = repository.getRun(scope.runId)
    if (!['awaiting_approval','awaiting_generation','cancelled','needs_attention'].includes(latest.status)) {
      const repaired=latest.checkpoint?.repairOperation === toolOperation(exec.name,args)
      const repairs={...latest.checkpoint?.repairs}
      delete repairs[toolOperation(exec.name,args)]
      repository.updateRun(scope.runId,{status:'running',error:repaired ? null : latest.error,
        repairRound:repaired ? 0 : latest.repairRound,
        checkpoint:{...latest.checkpoint,repairs,...(repaired && {errorFingerprint:null,errorInput:null,repairOperation:null,repeated:0}),lastTool:exec.name}})
    }
    return result
  }

  createProviderJob(scope,exec,approval) {
    const id=`harness-${fingerprint([scope.runId,exec.callId]).slice(0,32)}`
    const old=this.service.workspace.getJob(id)
    if(old)return old
    const args=exec.arguments,nodeId=`tool-${fingerprint([scope.projectId,exec.callId]).slice(0,32)}`
    this.service.workspace.upsertNodes(scope.projectId,[{id:nodeId,type:'videoGen',label:'Harness 视频生成',data:{prompt:args.prompt,modelId:args.provider}}],{undoable:false})
    return this.service.workspace.createJob(scope.projectId,{id,nodeId,kind:'video',modelId:args.provider,status:'submitting',request:{runId:scope.runId,approvalId:approval.id,kind:'video',nodeId,modelId:args.provider,prompt:args.prompt,seconds:args.duration,ratio:args.ratio,resolution:args.resolution,upstream:{images:[],videos:[],audios:[]}}})
  }

  recordProviderTask(scope,callId,provider,taskId) {
    const id=`harness-${fingerprint([scope.runId,callId]).slice(0,32)}`,job=this.service.workspace.getJob(id)
    if(!job)throw studioError('CHECKPOINT_REQUIRED','无法持久化服务商任务编号，已停止后续操作。',500)
    this.service.workspace.updateJob(id,{status:'processing',request:{...job.request,provider,providerTaskId:taskId}})
    this.repository.event(scope.projectId,'generation.submitted',{jobId:id,provider,taskId})
  }

  async run(projectId, input, execute) {
    await this.service.project(projectId)
    const {signal:inputSignal,...savedInput}=input
    const previous=input.turnId && this.repository.getRun(input.turnId)
    savedInput.resourceReferences=previous?.input.resourceReferences || input.resourceReferences || await this.service.objects?.selection(projectId,savedInput,inputSignal) || []
    const run = this.repository.createRun(projectId,savedInput)
    if (run.result && ['completed','awaiting_approval','awaiting_generation','needs_attention'].includes(run.status)) return run.result
    if (run.status === 'cancelled') throw studioError('RUN_CANCELLED','任务已取消。',409)
    if (this.active.has(run.id)) return this.active.get(run.id).promise
    const controller = new AbortController()
    const signal = inputSignal ? AbortSignal.any([inputSignal,controller.signal]) : controller.signal
    this.repository.updateRun(run.id,{status:'running'})
    const promise = (async () => {
      try {
        let result = await execute({runId:run.id,requestId:run.checkpoint?.resumeRequestId,recovered:Boolean(run.checkpoint?.recovered),signal,runtime:this,input:run.input})
        const current = this.repository.getRun(run.id)
        if (signal.aborted) {
          this.repository.updateRun(run.id,{status:this.closed ? 'queued' : 'cancelled',result,checkpoint:{...current.checkpoint,interrupted:this.closed}})
          return result
        }
        if (result.conversationOnly && !result.status && current.status === 'running') {
          result={...result,status:'completed'}
          this.repository.updateRun(run.id,{status:'completed',result,error:null})
        } else if (!['awaiting_approval','awaiting_generation','needs_attention'].includes(current.status)) {
          this.repository.updateRun(run.id,{status:'checking'})
          const options=result.targets?.length ? {targets:result.targets} : {}
          let check = result.targets?.length ? await this.service.inspect(projectId,options,signal) : {ok:true,issues:[],checked:[]}
          const touched=new Set(this.repository.db.prepare("SELECT input_json,result_json FROM studio_steps WHERE run_id=? AND tool='studio_document' AND status='completed'").all(run.id).flatMap(row => {
            try {const args=JSON.parse(row.input_json),value=JSON.parse(row.result_json);return ['create','update'].includes(args.action) && value.value?.document?.id ? [value.value.document.id] : []}catch{return []}
          }))
          const checkedLayouts=new Set()
          let repairPass=0
          while(!check.ok) {
            signal.throwIfAborted()
            const ids=[...new Set(check.issues.filter(issue => touched.has(issue.documentId) && ['TEXT_OVERFLOW','ELEMENT_OVERFLOW'].includes(issue.code) && issue.recoverable).map(issue => issue.documentId))]
            if(!ids.length)break
            const layout=fingerprint(ids.map(id=>[id,this.repository.document(projectId,id)?.content]))
            if(checkedLayouts.has(layout))break
            checkedLayouts.add(layout)
            this.repository.updateRun(run.id,{status:'repairing',repairRound:++repairPass,checkpoint:{...current.checkpoint,inspection:check}})
            for(const id of ids) {
              const document=this.repository.document(projectId,id)
              await this.service.repair(projectId,{action:'layout',documentId:id,baseRevision:document.revision},signal)
            }
            check=await this.service.inspect(projectId,options,signal)
          }
          const workflows=(await this.service.project(projectId)).item?.workflowRuns || []
          const pending=workflows.some(job=>job.studioRunId === run.id && ['submitting','queued','running','unknown'].includes(job.status)) || this.service.workspace.listJobs(projectId).some(job => job.request.runId === run.id && ['submitting','processing','waiting','unknown'].includes(job.status)) || this.service.motion?.list(projectId).some(job => job.runId === run.id && ['queued','rendering','repairing','checking'].includes(job.status))
          const tasks=await this.service.executionState?.(projectId,run.id)
          const status=result.status === 'needs_attention' || !check.ok || tasks?.failed.length ? 'needs_attention' : tasks?.pending || pending ? 'awaiting_generation' : 'completed'
          result={...result,status,...(!check.ok && {errors:[...(result.errors || []),...check.issues.map(issue => issue.message)]})}
          this.repository.updateRun(run.id,{status,result,error:tasks?.failed.length ? {code:'TASKS_INCOMPLETE',message:'部分任务尚未交付，已保留成功产物。',jobs:tasks.failed.map(row=>row.id || row.requestId)} : check.ok ? null : {code:'INSPECTION_FAILED',message:'部分产物尚未通过检查，已保留进度。',issues:check.issues},checkpoint:{...current.checkpoint,inspection:check}})
        } else this.repository.updateRun(run.id,{result})
        return result
      } catch (error) {
        const latest=this.repository.getRun(run.id)
        this.repository.updateRun(run.id,{status:this.closed ? 'queued' : signal.aborted ? 'cancelled' : 'needs_attention',error:classifyStudioError(error,projectId),checkpoint:{...latest.checkpoint,interrupted:this.closed}})
        throw error
      } finally {
        this.active.delete(run.id)
        if(!this.closed && this.service.director?.forRun(projectId,run.id) && this.repository.getRun(run.id)?.status === 'awaiting_generation') {
          try {await this.service.settleRun(projectId,run.id)}
          catch(error){this.repository.event(projectId,'creative.settlement.failed',{runId:run.id,message:error.message})}
        }
      }
    })()
    this.active.set(run.id,{promise,controller})
    return promise
  }

  cancel(projectId,id) {
    const run = this.repository.getRun(id)
    if (!run || run.projectId !== projectId) throw studioError('RUN_NOT_FOUND','找不到任务。',404)
    if(run.status === 'cancelled')return run
    if(!stoppableStatuses.has(run.status))throw studioError('RUN_FINISHED','任务已经结束，无需停止。',409)
    this.active.get(id)?.controller.abort(new DOMException('用户停止创作任务。','AbortError'))
    this.service.team?.cancelRun(id)
    for(const job of this.service.motion?.list(projectId) || [])if(job.runId === id && ['queued','rendering','repairing','checking'].includes(job.status))this.service.motion.cancel(projectId,job.id)
    this.repository.db.prepare("UPDATE studio_approvals SET status='cancelled',updated_at=? WHERE run_id=? AND status IN ('pending','approved')").run(new Date().toISOString(),id)
    if(run.input.approvalId) {
      const approval=this.repository.approval(projectId,run.input.approvalId)
      if(approval?.status === 'approved')this.repository.settleApproval(projectId,approval.id,{error:{code:'RUN_STOPPED',message:'用户停止了本次操作。'}},'cancelled')
    }
    return this.repository.updateRun(id,{status:'cancelled',checkpoint:{...run.checkpoint,deferredGenerations:[]}})
  }

  activity(projectId,threadId='main') {
    const run=this.repository.latestThreadRun(projectId,threadId,stoppableStatuses)
    return run ? {id:run.id,status:run.status,createdAt:run.createdAt,text:run.input.displayMessage || run.input.message || ''} : null
  }

  beforePaidRequest(scope,callId) {
    if(this.closed)throw Object.assign(studioError('RUNTIME_CLOSING','工作台正在关闭，未提交新的收费请求。',409),{definiteRejection:true})
    const run=this.repository.getRun(scope.runId)
    const confirmed=run && scope.approvalId && this.repository.approval(run.projectId,scope.approvalId)
    const admitted=confirmed?.status === 'submitting' && confirmed.runId === run?.id
    if(!run || run.status === 'cancelled' || run.status === 'needs_attention' && !admitted || this.cancelledAncestor(run))throw Object.assign(studioError('RUN_STOPPED','任务已停止，未提交新的收费请求。',409),{definiteRejection:true})
    if(callId) {
      const grant=scope.dispatches?.get(callId)
      if(!grant || grant.dispatched)throw Object.assign(studioError('APPROVAL_REQUIRED','此确认仅允许一次实际提交。',409),{definiteRejection:true})
      grant.dispatched=true
    }
  }

  async beforeChargedDispatch(scope,callId) {
    this.beforePaidRequest(scope)
    const grant=scope.dispatches?.get(callId),approval=grant && this.repository.approval(scope.projectId,grant.approvalId)
    if(!approval || approval.status !== 'submitting')throw studioError('APPROVAL_REQUIRED','本次调用没有有效的收费确认。',409)
    await this.service.checkConfiguration(approval.binding)
    this.beforePaidRequest(scope,callId)
  }

  cancelledAncestor(run) {
    if((run?.input.generationContinuation || run?.input.creativeContinuation) && this.service.canAutoContinue && !this.service.canAutoContinue({...run.input,projectId:run.projectId}))return true
    const seen=new Set()
    while(run?.input?.parentRunId && !seen.has(run.id)) {
      seen.add(run.id);run=this.repository.getRun(run.input.parentRunId)
      if(run?.status === 'cancelled')return true
    }
    return false
  }

  async recover(harness) {
    for (const run of this.repository.recoverableRuns()) {
      if (this.closed) return
      try {
        const requestIds = [run.checkpoint?.resumeRequestId,run.id].filter(Boolean)
        const linked = await harness.readLinkedTurns?.(run.projectId,run.threadId,requestIds) || []
        const completed = linked.find(row => row.reply)?.reply
        if (completed && !run.checkpoint?.interrupted) {
          const check=await this.service.inspect(run.projectId,{})
          await harness.saveAnswer?.({...run.input,projectId:run.projectId,threadId:run.threadId},run.id,completed)
          this.repository.updateRun(run.id,{status:['awaiting_approval','awaiting_generation'].includes(completed.status) ? completed.status : completed.status === 'needs_attention' || completed.errors?.length || !check.ok ? 'needs_attention' : 'completed',result:completed,checkpoint:{...run.checkpoint,recovered:true,inspection:check}})
        }
        else {
          const check = await this.service.inspect(run.projectId,{})
          this.repository.updateRun(run.id,{status:'queued',checkpoint:{...run.checkpoint,recovered:true,resumeRequestId:`recover-${run.id}`,inspection:check},error:{code:'RECOVERY_PENDING',message:'已核对上次执行，打开项目后将从检查点继续。'}})
        }
      } catch (error) { this.repository.updateRun(run.id,{status:'needs_attention',error:classifyStudioError(error,run.projectId)}) }
    }
  }

  stop() {
    this.closed=true
    const pending=[...this.active.values()]
    for(const entry of pending)entry.controller.abort(new DOMException('工作台正在关闭，将在重启后核对并继续。','AbortError'))
    return Promise.allSettled(pending.map(entry => entry.promise))
  }
}
