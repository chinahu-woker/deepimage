import { studioAgentContext } from './agent-context.js'
import { StudioContentLibrary } from './content-library.js'
import { StudioCreativeDirector } from './creative-director.js'
import { prepareModelAlternative, assertModelCandidate, assertNoUnresolvedGeneration, analysisRequestIdentity, uncertainGeneration, requireUncertainGeneration } from './model-alternatives.js'
import { continuationAllowed,queueVideoAssembly,queueGenerationRecovery } from './auto-continuation.js'
import { activeGenerationNodeIds, hasEdgeOutput, partitionGenerationShots } from './generation-dependencies.js'
import {abandonFailedCanvasTasks} from './canvas-task-queue.js'
import {StudioGenerationDelivery} from './generation-delivery.js'
import { randomUUID } from 'node:crypto'
import { setTimeout as delay } from 'node:timers/promises'
import { mediaModelId } from '../canvas-project.js'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { findBrowser } from '../../../xiaohongshu-plugin/src/account-browser.js'
import { StudioRepository, fingerprint, studioError } from './repository.js'
import { StudioAgentRuntime } from './agent-runtime.js'
import { createStudioDocument, normalizeStudioDocument, repairDocumentLayout } from './documents.js'
import { inspectStudioProject,inspectStudioTimeline } from './diagnostics.js'
import { exportStudioDocument } from './exports.js'
import { StudioCanvasApi } from './canvas-api.js'
import { renderDocumentSvg } from './page-renderer.js'
import { measureDocumentLayout } from './layout.js'
import { StudioTimelines } from './timelines.js'
import { StudioMotion } from './motion.js'
import { StudioEditorMedia } from './editor-media.js'
import { StudioCanvasLanguage } from './canvas-language.js'
import { StudioObjects } from './objects.js'
import { StudioCreativeTeam } from './team.js'
import { StudioWebDocuments } from './web-documents.js'
import { validateStudioMedia } from './media-validation.js'
import { generationSource } from './generation-source.js'
import { canvasConflicts,canvasDiff,canvasEditTargets,snapshotContent } from './canvas-merge.js'
import { repairStudioMedia } from './media-repair.js'
import { conversationVideo,digestVideo,visionRoute } from '../local-video.js'
import { measureReference } from '../reference-duration.js'

const missingGenerationReceipt = '原提交未留下可查询的服务商任务编号，现有产物已保留。'

function hasGenerationEstimate(quote) {
  if (!quote || quote.known===false) return false
  if (quote.cost) {
    const {unit,low,high}=quote.cost
    return Boolean(unit) && Number.isSafeInteger(low) && Number.isSafeInteger(high) && low>=0 && high>=low
  }
  const {price,currency}=quote
  return Boolean(currency) && (typeof price==='number' || typeof price==='string' && price.trim()!=='') &&
    Number.isFinite(Number(price)) && Number(price)>=0
}

export class StudioService {
  get canvasFiles(){return this._canvasFiles}
  set canvasFiles(files){this._canvasFiles=files;this.deliveries?.attach(files)}
  constructor(ctx, legacy, desk) {
    this.ctx = ctx; this.legacy = legacy; this.desk = desk; this.workspace = desk.workspaceStore
    this.repository = new StudioRepository(this.workspace)
    this.runtime = new StudioAgentRuntime(ctx,this.repository,this)
    this.generations = new Map()
    this.imageQueues = new Map()
    this.generationControllers=new Map()
    this.canvasApi = new StudioCanvasApi(this)
    this.deliveries=new StudioGenerationDelivery(this)
    this.timelines = new StudioTimelines(this)
    this.motion=new StudioMotion(this)
    this.editorMedia=new StudioEditorMedia(this)
    this.workspace.db.exec('CREATE TABLE IF NOT EXISTS studio_model_epoch(id INTEGER PRIMARY KEY CHECK(id=1),epoch TEXT NOT NULL)')
    this.workspace.db.prepare('INSERT OR IGNORE INTO studio_model_epoch VALUES(1,?)').run(randomUUID())
    this.modelConfigurationEpoch=this.workspace.db.prepare('SELECT epoch FROM studio_model_epoch WHERE id=1').get().epoch
    ctx.on?.('llm/adapters-updated',()=>{
      this.modelConfigurationEpoch=randomUUID()
      this.workspace.db.prepare('UPDATE studio_model_epoch SET epoch=? WHERE id=1').run(this.modelConfigurationEpoch)
    })
    this.canvasLanguage=new StudioCanvasLanguage(this)
    this.workspace.db.exec('CREATE TABLE IF NOT EXISTS studio_native_requests(task_id TEXT PRIMARY KEY,project_id TEXT NOT NULL,run_id TEXT,replaces_job_id TEXT)')
    if(!this.workspace.db.prepare("SELECT name FROM pragma_table_info('studio_native_requests') WHERE name='replaces_job_id'").get())
      this.workspace.db.exec('ALTER TABLE studio_native_requests ADD COLUMN replaces_job_id TEXT')
    this.workspace.db.exec('CREATE TABLE IF NOT EXISTS studio_document_nodes(document_id TEXT PRIMARY KEY,project_id TEXT NOT NULL,canvas_id TEXT NOT NULL,node_id TEXT NOT NULL)')
    this.objects=new StudioObjects(this)
    this.web=new StudioWebDocuments(this)
    this.team=new StudioCreativeTeam(this)
    this.director=new StudioCreativeDirector(this)
    this.content=new StudioContentLibrary(this)
  }

  async project(projectId) {
    const state = await this.legacy.read()
    const item = state.items.find(item => item.id === projectId)
    if (!item) throw studioError('PROJECT_NOT_FOUND','找不到创作项目。',404)
    this.workspace.ensureProject(projectId,{title:item.title,brief:item.body,aspectRatio:item.videoProject?.ratio})
    const declined=this.workspace.db.prepare("SELECT g.id FROM generation_jobs g JOIN studio_approvals a ON a.id=json_extract(g.request_json,'$.approvalId') WHERE g.project_id=? AND g.status='awaiting_approval' AND a.status IN ('rejected','cancelled')").all(projectId)
    for(const {id} of declined)this.workspace.updateJob(id,{status:'cancelled',error:'本次新增收费操作已拒绝，已有作品和素材已保留。'})
    const timelines=this.canvasFiles ? await this.timelines.list(projectId) : []
    const resources=this.objects.sync(projectId,{timelines})
    const jobs=this.workspace.listJobs(projectId),artifacts={}
    const endings = new Map(this.workspace.db.prepare(`SELECT payload_json->>'$.jobId' AS jobId,
      CASE WHEN type='generation.completed' THEN 'completed' ELSE payload_json->>'$.status' END AS status,
      MIN(created_at) AS endedAt FROM studio_events
      WHERE project_id=? AND type IN ('generation.completed','generation.failed') GROUP BY jobId,status`).all(projectId)
      .map(row=>[`${row.jobId}/${row.status}`,row.endedAt]))
    for (const job of jobs) {
      const endedAt = endings.get(`${job.id}/${job.status}`)
      if (endedAt) job.endedAt = endedAt
    }
    for(const job of jobs)if(job.outputAssetId && job.status === 'completed' && job.request.runId) {
      const ref=resources.find(row=>row.assetId === job.outputAssetId)
      if(ref)(artifacts[job.request.runId] ||= []).push(ref)
    }
    const generationPermissionAccount=String(this.desk.activeCatalog?.()?.id || '')
    const permissions=this.repository.generationPermissions(projectId,generationPermissionAccount)
    return {project:this.workspace.getProject(projectId),item,documents:this.repository.documents(projectId),runs:this.repository.listRuns(projectId),approvals:this.repository.approvals(projectId,{history:true}),
      generationPermissionAccount,generationPermissions:Object.keys(permissions),
      generationPermissionModes:Object.fromEntries(Object.entries(permissions).map(([id,grant])=>[id,grant.mode])),
      assets:this.workspace.listAssets(projectId),resources,artifacts,compositions:this.objects.compositions(projectId),webDocuments:this.web.list(projectId),delegations:this.team.list(projectId),jobs,workflowJobs:item.workflowRuns || [],timelines,motionJobs:this.motion.list(projectId)}
  }

  async toolBinding(projectId, tool, args,agent,executionScope) {
    args=this.desk.bindMediaTool?.(tool,args,agent) || args
    let analysisIdentity
    if(tool === 'studio_analysis') {
      if(['ocr','asr'].includes(args.category) && (typeof args.args?.materialId !== 'string' || !args.args.materialId))throw studioError('INVALID_ARGUMENT','请明确指定本次分析的素材编号。',400)
      const scope=executionScope || studioAgentContext(agent)
      assertModelCandidate(this,scope?.runId,args.category,args.model)
      if(this.desk.activeCatalog?.()?.modelDetails?.[args.model]?.category !== args.category)throw studioError('MODEL_UNAVAILABLE','分析模型不可用，请重新选择。',409)
      analysisIdentity=analysisRequestIdentity(args.category,args.args,this.desk.activeCatalog?.()?.id)
      const unresolved=this.repository.approvals(projectId).find(row=>row.id !== scope?.approvedId && row.binding.analysisIdentity === analysisIdentity && ['submitting','unknown'].includes(row.status))
      if(unresolved)throw studioError('SUBMISSION_UNCERTAIN','原分析请求的结果尚未确认，请先核对，不能切换模型重复提交。',409)
    }
    const {item} = await this.project(projectId)
    // Conversation changes do not invalidate approval; creative source changes do.
    const source = {script:item.drafts,storyboard:item.videoProject,materials:item.materials,memory:item.creativeMemory,
      documents:this.repository.documents(projectId).map(doc => [doc.id,doc.revision]),
      webDocuments:this.web.list(projectId).map(doc=>[doc.id,doc.revision]),
      graph:(()=>{const {nodes,edges}=this.desk.canvasEngine.getGraph(projectId);return {nodes,edges}})(),
      nativeFiles:this.canvasFiles?.revision(projectId)}
    const configuration=await this.configuration()
    const workflow=['studio_workflow','workflows/start'].includes(tool) && args.workflowId ? fingerprint(await this.desk.workflows.describe(args.workflowId)) : undefined
    let analysis,review
    if(tool === 'studio_delegate' && args.role === 'critic') {
      const selection=agent?.model?.current?.() || agent?.options
      if(!selection?.provider || !selection?.model)throw studioError('MODEL_REQUIRED','视觉评审需要当前 Harness 的实际模型。',409)
      const llm=this.ctx.get?.('llm')
      if(llm?.resolveModelInfo) {
        const info=await llm.resolveModelInfo(selection.provider,selection.model)
        if(info.inputModalities && !info.inputModalities.includes('image'))throw studioError('VISION_UNAVAILABLE','当前模型不支持看图，请先选择视觉模型，再准备镜头分析确认。',409)
      }
      review={resources:this.team.references(projectId,args).map(({resourceId,versionId,kind})=>({resourceId,versionId,kind})),model:{provider:selection.provider,model:selection.model},configurationEpoch:this.modelConfigurationEpoch}
    }
    if(tool === 'analyze_uploaded_video') {
      const attachment=conversationVideo(agent,args.filename),path=this.ctx.get('attachments')?.fileHostPath(attachment)
      if(!path)throw studioError('MISSING_ASSET','原视频附件已不可用。',409)
      const route=await visionRoute(this.ctx,agent.session.requestContext?.() || agent.options)
      analysis={attachmentId:attachment.attachmentId,sourceHash:await digestVideo(path),route,configurationEpoch:this.modelConfigurationEpoch}
    }
    return {type:'harness-tool',tool,args,...(analysisIdentity && {analysisIdentity}),accountId:String(this.desk.activeCatalog?.()?.id || ''),configuration,inputRevision:fingerprint(review ? {review} : {source,analysis}),workflow,analysis,review,...(args.provider && {modelId:args.provider}),...(tool === 'studio_analysis' && {modelId:args.model}),...(analysis?.route && {modelId:analysis.route.provider+'/'+analysis.route.model}),...(review && {modelId:review.model.provider+'/'+review.model.model,prompt:args.objective})}
  }

  async checkConfiguration(binding) {
    const configuration=await this.configuration()
    if(binding.configuration !== configuration || binding.accountId !== String(this.desk.activeCatalog?.()?.id || '') || (binding.analysis || binding.review) && (binding.analysis || binding.review).configurationEpoch !== this.modelConfigurationEpoch)throw Object.assign(studioError('APPROVAL_STALE','账号或模型配置已变化，未提交新的收费请求。',409),{definiteRejection:true})
  }

  async configuration(){return fingerprint({settings:await this.desk.settings.readRaw(),catalog:this.desk.activeCatalog?.(),routes:this.desk.generationConfigurationRevision?.()})}

  async autoApproveGenerations(projectId,runId) {
    const result={started:0,errors:[]}
    if(this.runtime.closed)return result
    const run=this.repository.getRun(runId)
    const account=String(this.desk.activeCatalog?.()?.id || '')
    const grant=run && this.repository.generationPermissions(projectId,account)[run.threadId]
    const allowed=()=>{
      const current=this.repository.getRun(runId)
      return current && current.status!=='cancelled' && !this.runtime.cancelledAncestor(current) &&
        (!current.input.internal && this.runtime.active.has(runId) || this.canAutoContinue({projectId,continuationRootId:runId}))
    }
    if(!grant || run.projectId!==projectId || run.input.assemblyOnly || !allowed())return result
    const candidates=this.repository.approvals(projectId).filter(row=>row.status==='pending' && row.runId===runId &&
      row.binding.accountId===account && row.binding.origin!=='canvas' &&
      ['native-generation','node-generation'].includes(row.binding.type) && !row.binding.replacesJobId &&
      (grant.mode==='all' || grant.mode==='assist' && hasGenerationEstimate(row.quote)))
    for(const row of candidates) {
      if(this.runtime.closed || this.repository.approval(projectId,row.id)?.status!=='pending' ||
          this.repository.generationPermissions(projectId,account)[run.threadId]?.id!==grant.id ||
          !allowed())continue
      this.repository.decideApproval(projectId,row.id,true,{generationGrant:grant.id})
      try {await this.executeApproval(projectId,row.id);result.started++}
      catch(error) {result.errors.push(error.message)}
    }
    return result
  }

  assertGenerationPermission(approval) {
    const grant=approval?.receipt?.generationGrant
    if(!grant)return
    const account=String(this.desk.activeCatalog?.()?.id || '')
    if(approval.binding.accountId !== account || this.repository.generationPermissions(approval.projectId,account)[approval.threadId]?.id!==grant)
      throw studioError('GENERATION_PERMISSION_REVOKED','自动允许已关闭。本次请求尚未提交，可在对话中确认。',409,{definiteRejection:true})
  }

  async executionState(projectId,runId) {
    const state=await this.legacy.read(),item=state.items.find(row=>row.id === projectId)
    const native=this.workspace.db.prepare("SELECT id FROM generation_jobs WHERE project_id=? AND json_extract(request_json,'$.runId')=?").all(projectId,runId).map(row=>this.workspace.getJob(row.id))
    const replaced=job=>{
      const seen=new Set()
      while(job?.request.alternativeApprovalId && !seen.has(job.id)) {
        seen.add(job.id)
        const id=job.request.alternativeApprovalId,approval=this.repository.approval(projectId,id)
        if(!approval || ['rejected','cancelled','stale'].includes(approval.status))return false
        if(approval.status !== 'failed')return true
        job=native.find(row=>row.request.approvalId === id)
      }
      return false
    }
    const effective=native.filter(job=>!job.request.replacedByJobId && !replaced(job))
    const jobs=[...effective,...(item?.workflowRuns || []).filter(row=>row.studioRunId === runId),...this.motion.list(projectId).filter(row=>row.runId === runId)]
    return {failed:jobs.filter(row=>['failed','unknown','needs_attention','cancelled'].includes(row.status)),pending:this.deliveries.pending(native.map(row=>row.id)) || jobs.some(row=>['awaiting_approval','submitting','processing','waiting','queued','running','rendering','repairing','checking'].includes(row.status))}
  }

  async executeApproval(projectId,approvalId) {
    try {return await this.startApprovedOperation(projectId,approvalId)}
    catch(error) {
      const approval=this.repository.approval(projectId,approvalId)
      if(approval?.status === 'approved') {
        if(error.code==='GENERATION_PERMISSION_REVOKED') {
          this.repository.settleApproval(projectId,approvalId,null,'pending')
          throw error
        }
        const stale=error.code === 'APPROVAL_STALE'
        this.repository.settleApproval(projectId,approvalId,{...approval.receipt,error:{code:error.code,message:error.message}},stale ? 'stale' : 'approved')
        if(stale && approval.binding.nativeInput) {
          const job=this.canvasApi.job(projectId,approval.binding.nativeInput.taskId)
          if(job?.status === 'awaiting_approval')this.workspace.updateJob(job.id,{status:'failed',error:error.message})
        }
      }
      throw error
    }
  }

  async startApprovedOperation(projectId,approvalId) {
    if(this.runtime.closed)throw studioError('RUNTIME_CLOSING','工作台正在关闭。',409)
    const approval=this.repository.approval(projectId,approvalId)
    if(!approval)throw studioError('APPROVAL_NOT_FOUND','找不到当前项目的确认记录。',404)
    if(approval.status !== 'approved')return {approval,replayed:true}
    if(approval.receipt?.generationGrant)this.assertGenerationPermission(approval)
    const parent=approval.runId && this.repository.getRun(approval.runId)
    if(parent?.status === 'cancelled')throw studioError('RUN_STOPPED','原任务已停止，未执行新的收费操作。',409)
    const type=approval.binding.type
    if(type === 'native-generation')return this.canvasApi.execute(projectId,approvalId)
    if(type === 'editor-media')return this.editorMedia.execute(projectId,approvalId)
    if(type === 'canvas-language')return this.canvasLanguage.execute(projectId,approvalId)
    if(type === 'node-generation')return this.executeGeneration(projectId,approvalId)
    if(type === 'desk-action')return this.executeDeskApproval(projectId,approvalId)
    if(type !== 'harness-tool')throw studioError('INVALID_APPROVAL','不支持的收费确认。',422)
    if(!this.desk.harness)throw studioError('HARNESS_UNAVAILABLE','创作执行器尚未就绪，确认已保存。',503)
    this.approvalContinuations ||= new Map()
    const live=this.approvalContinuations.get(approvalId)
    if(live)return {approval,runId:live.runId,status:'queued',replayed:true}
    const old=this.repository.approvalRun(projectId,approvalId)
    if(old?.status === 'cancelled')throw studioError('RUN_STOPPED','本次操作已停止，未提交新的费用。',409)
    const runId=old && ['completed','needs_attention'].includes(old.status) ? `approval-${approvalId}-retry-${randomUUID()}` : old?.id || `approval-${approvalId}`
    if(parent)this.repository.updateRun(parent.id,{checkpoint:{...parent.checkpoint,followupRunId:runId}})
    const task=this.desk.harness({...parent?.input,projectId,threadId:parent?.threadId,turnId:runId,parentRunId:approval.runId,
      approvalId,displayMessage:'执行已允许的创作操作',message:'执行本次已允许的创作操作并核对结果。'})
    this.approvalContinuations.set(approvalId,{runId,task})
    // The durable project queue owns the operation after acceptance. Returning
    // promptly keeps an HTTP timeout from masquerading as another fee decision.
    void Promise.resolve(task).catch(async error=>{
      let current=this.repository.approval(projectId,approvalId)
      if(current?.status === 'approved' && !this.runtime.closed && (error.code === 'TURN_CANCELLED' || error.name === 'AbortError')) {
        this.repository.settleApproval(projectId,approvalId,{error:{code:'RUN_STOPPED',message:'用户停止了本次操作。'}},'cancelled')
        current=this.repository.approval(projectId,approvalId)
      }
      this.repository.event(projectId,'approval.changed',{approval:current,error:error.message})
      const run=this.repository.getRun(runId)
      if(run && run.status !== 'cancelled')this.repository.updateRun(runId,{status:'needs_attention',error:{code:error.code || 'APPROVED_EXECUTION_FAILED',message:error.message}})
      const original=approval.runId && this.repository.getRun(approval.runId)
      if(original && original.status !== 'cancelled')this.repository.updateRun(original.id,{status:'needs_attention',error:{code:error.code || 'APPROVED_EXECUTION_FAILED',message:error.message},checkpoint:{...original.checkpoint,followupRunId:runId}})
    }).finally(()=>this.approvalContinuations.delete(approvalId))
    return {approval:this.repository.approval(projectId,approvalId),runId,status:'queued'}
  }

  canAutoContinue(input){return continuationAllowed(this,input)}

  async settleRun(projectId,runId,checkpoint={}) {
    const run=this.repository.getRun(runId)
    if(!run || run.status === 'cancelled' || this.runtime.closed)return
    const tasks=await this.executionState(projectId,runId)
    if(tasks.failed.length) {
      const retryable=tasks.failed.some(job=>job.status==='unknown' && job.request?.dispatchStarted &&
        !job.request.providerTaskId && !job.request.cancelRequested && !job.outputAssetId)
      return this.repository.updateRun(runId,{status:'needs_attention',
        error:{code:'TASKS_INCOMPLETE',message:tasks.failed.map(job=>job.error || `${job.name || job.kind || '任务'}尚未完成`).join('；')},
        checkpoint:{...run.checkpoint,...checkpoint,...(!retryable && {deferredGenerations:[]})}})
    }
    const approvals=this.repository.approvals(projectId).filter(row=>row.runId === runId)
    if(approvals.some(row=>row.status === 'unknown'))return this.repository.updateRun(runId,{status:'needs_attention',error:{code:'SUBMISSION_UNCERTAIN',message:'请先核对原收费操作的回执，不重复提交。'}})
    if (approvals.some(row=>row.status === 'pending')) {
      const automatic=await this.autoApproveGenerations(projectId,runId)
      if(automatic.started && !this.repository.approvals(projectId).some(row=>row.runId===runId && row.status==='pending'))
        return this.repository.getRun(runId)
      return this.repository.updateRun(runId,{status:'awaiting_approval',error:null})
    }
    const followup=checkpoint.followupRunId && this.repository.getRun(checkpoint.followupRunId)
    if(followup && ['needs_attention','cancelled'].includes(followup.status))return this.repository.updateRun(runId,{status:'needs_attention',error:followup.error || {code:'APPROVED_EXECUTION_FAILED',message:followup.result?.errors?.join('；') || '已允许操作尚未完成。'},checkpoint:{...run.checkpoint,...checkpoint,deferredGenerations:[]}})
    const approved=approvals.filter(row=>row.status === 'approved')
    const interrupted=approved.map(row=>this.repository.approvalRun(projectId,row.id)).find(row=>row && ['needs_attention','cancelled'].includes(row.status))
    if(interrupted)return this.repository.updateRun(runId,{status:'needs_attention',error:interrupted.error || {code:'APPROVED_EXECUTION_FAILED',message:'已允许的操作尚未执行完成，请查看原操作。'}})
    if(approved.length || approvals.some(row=>row.status === 'submitting') || tasks.pending)return this.repository.updateRun(runId,{status:'awaiting_generation',error:null})
    if ((run.checkpoint?.deferredGenerations || []).length) {
      const advanced=await this.advanceDeferredGenerations(projectId,runId,checkpoint)
      if(advanced) {
        if(advanced.status==='awaiting_approval')await this.autoApproveGenerations(projectId,runId)
        return this.repository.getRun(runId)
      }
    }
    const refreshed=this.repository.getRun(runId) || run
    if (refreshed.checkpoint?.generationIssues?.length) return this.repository.updateRun(runId,{status:'needs_attention',error:{code:'GENERATION_PREPARATION_FAILED',message:refreshed.checkpoint.generationIssues.map(row=>row.message).join('；')}})
    if(refreshed.checkpoint?.assemblyRunId){
      const assembly=this.repository.getRun(refreshed.checkpoint.assemblyRunId)
      return this.repository.updateRun(runId,{status:assembly?.status==='completed'?'completed':['needs_attention','cancelled'].includes(assembly?.status)?'needs_attention':'awaiting_generation',error:assembly?.error||null})
    }
    if((refreshed.status === 'needs_attention' && !checkpoint.followupRunId) || this.runtime.active.has(runId) || refreshed.status === 'queued')return
    const jobs=this.workspace.generationJobsForRun?.(projectId,runId)||this.workspace.listJobs(projectId).filter(job=>job.request.runId===runId)
    const refs=jobs.filter(job=>job.outputAssetId).map(job=>({assetId:job.outputAssetId,nodeId:job.nodeId}))
    const inspection=refs.length ? await this.inspect(projectId,{targets:refs}) : {ok:true,issues:[],checked:[]}
    if(this.repository.getRun(runId)?.status === 'cancelled')return
    const settled=this.repository.updateRun(runId,{status:inspection.ok ? 'completed' : 'needs_attention',checkpoint:{...refreshed.checkpoint,...checkpoint,inspection},error:inspection.ok ? null : {code:'INSPECTION_FAILED',message:'部分产物尚未通过检查。',issues:inspection.issues}})
    if(inspection.ok) {
      const plan=this.director?.forRun(projectId,runId)
      if(plan)await this.director.continueAfterGeneration(projectId,runId)
      else queueVideoAssembly(this,settled,jobs)
    }
    return this.repository.getRun(runId)
  }

  async advanceDeferredGenerations(projectId,runId,checkpoint={}) {
    this.advancingDeferred ||= new Map()
    if(this.advancingDeferred.has(runId))return this.advancingDeferred.get(runId)
    const task=(async()=>{
      const current=this.repository.getRun(runId)
      if(!current || current.status === 'cancelled' || this.runtime.closed)return null
      const deferred=current.checkpoint?.deferredGenerations || []
      if(!deferred.length)return null
      if(this.canAutoContinue && !this.canAutoContinue({projectId,continuationRootId:runId})) {
        this.repository.updateRun(runId,{checkpoint:{...current.checkpoint,...checkpoint,deferredGenerations:[],waitingCanvasForDeferred:false}})
        return null
      }
      const activeIds=activeGenerationNodeIds(this,projectId)
      if(deferred.every(item=>(item.waitingFor || []).some(dep=>activeIds.has(dep)))) {
        return this.repository.updateRun(runId,{status:'awaiting_generation',error:null,checkpoint:{...current.checkpoint,...checkpoint}})
      }
      const canvasId=deferred.find(item=>item.canvasId)?.canvasId || current.input?.canvasId
      const preferredConn=deferred.find(item=>item.connectionId)?.connectionId || current.input?.connectionId
      const needsNative=deferred.some(item=>!this.workspace.getNode?.(item.nodeId))
      let nativeGraph=null,target=null
      if(needsNative && typeof this.readCanvas === 'function') {
        let diskGraph=null
        if(this.canvasFiles?.read && canvasId) {
          try {diskGraph=JSON.parse((await this.canvasFiles.read(projectId,canvasId)).body)} catch {}
        }
        const jobs=this.workspace.listJobs?.(projectId) || []
        const completedUpstream=[...new Set(deferred.flatMap(item=>item.waitingFor || []))].filter(nodeId=>{
          const diskNode=diskGraph?.nodes?.find(row=>row.id === nodeId)
          if(diskNode && hasEdgeOutput(diskNode))return true
          return jobs.some(job=>job.status === 'completed' && (job.request?.nativeInput?.nodeId || job.nodeId) === nodeId)
        })
        if(this.desk?.toonflow?.canvasTarget) {
          target=(preferredConn && await this.desk.toonflow.canvasTarget(projectId,canvasId,AbortSignal.timeout(1500),preferredConn).catch(()=>null)) ||
            await this.desk.toonflow.canvasTarget(projectId,canvasId,AbortSignal.timeout(1500)).catch(()=>null)
        }
        const connId=target?.connectionId || preferredConn
        const syncedWithCompleted=graph=>!graph?.nodes || completedUpstream.every(nodeId=>{
          const node=graph.nodes.find(row=>row.id === nodeId)
          return !node || hasEdgeOutput(node)
        })
        try {
          if(target && completedUpstream.length && this.desk?.toonflow?.call) {
            await this.desk.toonflow.call('studio:recover-generations',{nodeIds:completedUpstream},target).catch(()=>{})
          }
          nativeGraph=await this.readCanvas(projectId,canvasId,undefined,connId)
          for(let attempt=0;attempt<25 && !this.runtime.closed && !syncedWithCompleted(nativeGraph);attempt++) {
            await delay(150)
            if(target && this.desk?.toonflow?.call)await this.desk.toonflow.call('studio:recover-generations',{nodeIds:completedUpstream},target).catch(()=>{})
            nativeGraph=await this.readCanvas(projectId,canvasId,undefined,connId)
          }
        } catch (error) {
          if(['CANVAS_UNAVAILABLE','CANVAS_CHANGED'].includes(error.code)) {
            return this.repository.updateRun(runId,{status:'awaiting_approval',error:null,checkpoint:{...current.checkpoint,...checkpoint,waitingCanvasForDeferred:true}})
          }
          throw error
        }
      }
      const engineGraph=this.desk?.canvasEngine?.getGraph?.(projectId)
      const graph=nativeGraph && engineGraph?.nodes?.length
        ? {canvasId:nativeGraph.canvasId,nodes:[...nativeGraph.nodes,...engineGraph.nodes.filter(n=>!nativeGraph.nodes.some(m=>m.id===n.id))],edges:[...(nativeGraph.edges || []),...(engineGraph.edges || [])]}
        : nativeGraph || engineGraph || null
      const remainingDeferred=graph?.nodes ? deferred.filter(item=>graph.nodes.some(node=>node.id === item.nodeId)) : deferred
      if(!remainingDeferred.length) {
        this.repository.updateRun(runId,{checkpoint:{...current.checkpoint,...checkpoint,deferredGenerations:[],waitingCanvasForDeferred:false}})
        return null
      }
      const latestActiveIds=activeGenerationNodeIds(this,projectId)
      const partitioned=partitionGenerationShots(remainingDeferred,graph,latestActiveIds)
      const issues=partitioned.unmet.map(row=>({nodeId:row.shot.nodeId,code:row.code,message:row.message}))
      const failedIds=new Set(partitioned.unmet.map(row=>row.shot.nodeId))
      const waitingCanvas=[]
      for(const shot of partitioned.ready) {
        if(this.runtime.closed || this.repository.getRun(runId)?.status === 'cancelled')return null
        try {
          const existing=this.repository.approvals(projectId).find(row=>row.runId === runId && row.status === 'pending' &&
            (row.binding.nativeInput?.nodeId || row.binding.nodeId) === shot.nodeId &&
            [row.binding.modelId,row.binding.nativeInput?.modelId].includes(shot.modelId))
          if(!existing) {
            await this.generate(projectId,{nodeId:shot.nodeId,modelId:shot.modelId,runId,canvasId:shot.canvasId || nativeGraph?.canvasId || canvasId,connectionId:target?.connectionId || shot.connectionId || preferredConn})
          }
        } catch (error) {
          if(['CANVAS_UNAVAILABLE','CANVAS_CHANGED'].includes(error.code)) {
            waitingCanvas.push(shot)
            continue
          }
          failedIds.add(shot.nodeId)
          issues.push({nodeId:shot.nodeId,code:error.code,message:error.message})
        }
      }
      const latest=this.repository.getRun(runId) || current
      const pendingApprovals=this.repository.approvals(projectId).filter(row=>row.runId === runId && row.status === 'pending')
      const pendingIds=pendingApprovals.map(row=>row.id)
      const approvedNodeIds=new Set(pendingApprovals.map(row=>row.binding?.nativeInput?.nodeId || row.binding?.nodeId).filter(Boolean))
      const stillDeferred=[
        ...waitingCanvas,
        ...partitioned.deferred
          .filter(row=>!row.waitingFor.some(dep=>failedIds.has(dep)) && !approvedNodeIds.has(row.shot.nodeId))
          .map(row=>({...row.shot,waitingFor:row.waitingFor}))
      ]
      const mergedIssues=[...(latest.checkpoint?.generationIssues || []).filter(old=>!issues.some(cur=>cur.nodeId === old.nodeId)),...issues]
      const nextCheckpoint={
        ...latest.checkpoint,
        ...checkpoint,
        approvalId:pendingIds[0] || latest.checkpoint?.approvalId,
        approvalIds:pendingIds,
        deferredGenerations:stillDeferred,
        waitingCanvasForDeferred:waitingCanvas.length > 0,
        generationIssues:mergedIssues
      }
      if(pendingIds.length || waitingCanvas.length) {
        return this.repository.updateRun(runId,{status:'awaiting_approval',error:null,checkpoint:nextCheckpoint})
      }
      if(stillDeferred.length) {
        return this.repository.updateRun(runId,{status:'awaiting_generation',error:null,checkpoint:nextCheckpoint})
      }
      if(mergedIssues.length) {
        return this.repository.updateRun(runId,{status:'needs_attention',error:{code:'GENERATION_PREPARATION_FAILED',message:mergedIssues.map(row=>row.message).join('；')},checkpoint:nextCheckpoint})
      }
      this.repository.updateRun(runId,{checkpoint:nextCheckpoint})
      return null
    })().finally(()=>this.advancingDeferred.delete(runId))
    this.advancingDeferred.set(runId,task)
    return task
  }

  async resumeDeferredGenerations(projectId) {
    if(this.runtime.closed)return
    const runs=this.repository.listRuns(projectId).filter(run=>
      ['awaiting_approval','awaiting_generation'].includes(run.status) &&
      (run.checkpoint?.deferredGenerations || []).length > 0
    )
    for(const run of runs) {
      if(this.runtime.closed)return
      await this.settleRun(projectId,run.id)
    }
  }

  workflowGuard(projectId,approvalId,scope,callId) {
    const binding=this.repository.approval(projectId,approvalId)?.binding
    let dispatched=false
    return {
      authorize:()=>{if(scope)this.runtime.beforePaidRequest(scope);if(this.runtime.closed)throw studioError('RUNTIME_CLOSING','工作台正在关闭。',409)},
      validateSpec:spec=>{if(!binding?.workflow || fingerprint(spec)!==binding.workflow)throw studioError('APPROVAL_STALE','工作流版本已变化，请重新确认。',409)},
      beforeDispatch:async()=>{
        if(dispatched || this.repository.approval(projectId,approvalId)?.status !== 'submitting')throw studioError('APPROVAL_REQUIRED','此确认不允许再次提交。',409)
        await this.checkConfiguration(binding)
        const fresh=await this.toolBinding(projectId,binding.tool || binding.path,binding.args)
        if(fresh.inputRevision !== binding.inputRevision || fresh.workflow !== binding.workflow)throw studioError('APPROVAL_STALE','工作流输入或版本已经变化，未提交新任务。',409)
        if(scope)await this.runtime.beforeChargedDispatch(scope,callId)
        if(this.runtime.closed)throw studioError('RUNTIME_CLOSING','工作台正在关闭。',409)
        dispatched=true
      },
    }
  }

  async workflowUpdated(projectId,job) {
    this.repository.event(projectId,'workflow.progress',{requestId:job.requestId,status:job.status})
    const run=job.studioRunId && this.repository.getRun(job.studioRunId)
    if(!run || run.status === 'cancelled' || !['completed','failed','unknown'].includes(job.status))return
    try {
      if(job.status !== 'completed')throw studioError('WORKFLOW_PENDING',job.error || '原工作流尚未交付可验证的产物。',409)
      if(!job.outputs?.length)throw studioError('MISSING_ASSET','工作流没有可验证的本地产物。',422)
      for(const output of job.outputs) {
        await validateStudioMedia(this.workspace,output.src,output.kind,{})
        if(!this.workspace.listAssets(projectId).some(asset=>asset.filePath === output.src))this.workspace.addAsset(projectId,{kind:output.kind,title:output.title,filePath:output.src,mimeType:output.mimeType,meta:{workflowRequestId:job.requestId,runId:run.id}})
      }
      await this.settleRun(projectId,run.id,{workflowRequestId:job.requestId})
    }catch(error){const current=this.repository.getRun(run.id);if(current.status !== 'cancelled')this.repository.updateRun(run.id,{status:'needs_attention',error:{code:error.code || 'WORKFLOW_INSPECTION',message:error.message},checkpoint:{...current.checkpoint,workflowRequestId:job.requestId}})}
  }

  persistCanvasRevision(projectId,graph) {
    if(!graph?.canvasId || !graph.revision?.startsWith('content-v2:'))return graph
    const db=this.workspace.db
    if(Array.isArray(graph.nodes))StudioService.prototype.saveCanvasSnapshot.call(this,projectId,graph)
    db.exec('CREATE TABLE IF NOT EXISTS studio_canvas_revisions(project_id TEXT NOT NULL,canvas_id TEXT NOT NULL,digest TEXT NOT NULL,revision INTEGER NOT NULL,PRIMARY KEY(project_id,canvas_id))')
    const old=db.prepare('SELECT * FROM studio_canvas_revisions WHERE project_id=? AND canvas_id=?').get(projectId,graph.canvasId)
    const revision=old?.digest===graph.revision ? old.revision : (old?.revision || 0)+1
    db.prepare('INSERT INTO studio_canvas_revisions VALUES(?,?,?,?) ON CONFLICT(project_id,canvas_id) DO UPDATE SET digest=excluded.digest,revision=excluded.revision').run(projectId,graph.canvasId,graph.revision,revision)
    return {...graph,revision:'canvas-v2:'+revision+':'+graph.revision.split(':').at(-1)}
  }

  // Keep the exact content behind each revision handed to the agent, so a
  // later edit with that revision can be compared against the live canvas.
  saveCanvasSnapshot(projectId,graph) {
    const db=this.workspace.db,digest=graph.revision.split(':').at(-1)
    db.exec('CREATE TABLE IF NOT EXISTS studio_canvas_snapshots(project_id TEXT NOT NULL,canvas_id TEXT NOT NULL,digest TEXT NOT NULL,content TEXT NOT NULL,created_at INTEGER NOT NULL,PRIMARY KEY(project_id,canvas_id,digest))')
    db.prepare('INSERT INTO studio_canvas_snapshots VALUES(?,?,?,?,?) ON CONFLICT(project_id,canvas_id,digest) DO UPDATE SET created_at=excluded.created_at').run(projectId,graph.canvasId,digest,snapshotContent(graph),Date.now())
    db.prepare('DELETE FROM studio_canvas_snapshots WHERE project_id=? AND canvas_id=? AND digest NOT IN (SELECT digest FROM studio_canvas_snapshots WHERE project_id=? AND canvas_id=? ORDER BY created_at DESC LIMIT 30)').run(projectId,graph.canvasId,projectId,graph.canvasId)
  }

  canvasSnapshot(projectId,canvasId,revision) {
    if(typeof revision !== 'string' || !canvasId)return null
    try {return this.workspace.db.prepare('SELECT content FROM studio_canvas_snapshots WHERE project_id=? AND canvas_id=? AND digest=?').get(projectId,canvasId,revision.split(':').at(-1))?.content || null}
    catch {return null}
  }

  // Run a revision-checked canvas edit. When only unrelated parts of the canvas
  // changed since the agent's read (manual edits, generation results), rebase
  // the same edit onto the live revision instead of failing the turn.
  async rebasedCanvasEdit(projectId,target,input,targets,attempt,signal) {
    let baseRevision=input.baseRevision,rebased=null
    for(let round=0;;round++) {
      try {
        const result=await attempt(baseRevision)
        return rebased ? {result,rebased} : {result}
      } catch(error) {
        const code=error.code || /^([A-Z_]+):/.exec(error.message || '')?.[1]
        if(code !== 'REVISION_CONFLICT' || round >= 2)throw error
        const base=StudioService.prototype.canvasSnapshot.call(this,projectId,target.canvasId,input.baseRevision)
        if(!base)throw studioError('REVISION_CONFLICT','画布在读取后已被修改，且找不到读取时的版本快照。请重新读取画布后重算本次改动。',409)
        const live=await StudioService.prototype.readCanvas.call(this,projectId,target.canvasId,signal,target.connectionId)
        const conflicts=canvasConflicts(targets,canvasDiff(base,snapshotContent(live)))
        if(conflicts.length) {
          const names=conflicts.slice(0,8).map(row=>row.nodeId ? `${row.nodeId}（${row.changes.join('、')}）` : `连线 ${row.edgeId}`).join('；')
          throw studioError('REVISION_CONFLICT',`本次要修改的对象在读取后已被改动：${names}。请用 studio_canvas(action="read",nodeIds=[...]) 读取这些节点，在最新内容上重算，保留用户的修改。`,409,{conflicts,revision:live.revision})
        }
        baseRevision=live.revision
        rebased={from:input.baseRevision,to:live.revision}
      }
    }
  }

  async readCanvas(projectId,canvasId,signal,connectionId,recovery=false) {
    const canvas=this.desk.toonflow
    let target
    try {target=await canvas.canvasTarget(projectId,canvasId,recovery ? undefined : signal,connectionId)}
    catch(error) {
      if(!recovery || !canvasId || !['CANVAS_UNAVAILABLE','CANVAS_CHANGED'].includes(error.code))throw error
      const current=await canvas.canvasTarget(projectId,undefined,signal,connectionId)
      await canvas.call('switchCanvas',{canvasId},current,{signal})
      target=await canvas.canvasTarget(projectId,canvasId,signal,current.connectionId)
    }
    const {details}=await canvas.call('studio:read',{},target,{signal})
    if(details?.canvasId !== target.canvasId)throw studioError('CANVAS_CHANGED','读取期间画布已切换，请回到原画布后重试。',409)
    return this.persistCanvasRevision(projectId,details)
  }

  async applyCanvas(projectId,input,signal) {
    if(typeof input.baseRevision !== 'string')throw studioError('REVISION_REQUIRED','请读取当前画布，提供其 baseRevision。',409)
    const id=input.requestId || randomUUID(),hash=fingerprint({projectId,canvasId:input.canvasId,ops:input.ops,baseRevision:input.baseRevision}),db=this.workspace.db
    const old=db.prepare('SELECT * FROM studio_native_commands WHERE id=?').get(id)
    if(old) {
      if(old.project_id !== projectId || old.input_hash !== hash)throw studioError('REQUEST_CONFLICT','修改请求编号已经用于另一项操作。',409)
      if(old.status === 'completed')return {...JSON.parse(old.result_json),replayed:true}
      if(old.error_json){const error=JSON.parse(old.error_json);throw studioError(error.code,error.message,error.status)}
      throw studioError('SUBMISSION_UNCERTAIN','原画布操作尚无持久化回执，请先读取实际画布，不重复应用。',409)
    }
    const target=await this.desk.toonflow.canvasTarget(projectId,input.canvasId,signal,input.connectionId)
    if(db.prepare('SELECT 1 FROM studio_native_commands WHERE id=?').get(id))return this.applyCanvas(projectId,{...input,requestId:id},signal)
    db.prepare("INSERT INTO studio_native_commands VALUES(?,?,?,'pending',NULL,NULL)").run(id,projectId,hash)
    try {
      const {result:{details},rebased}=await StudioService.prototype.rebasedCanvasEdit.call(this,projectId,target,input,canvasEditTargets('apply',input),
        baseRevision=>this.desk.toonflow.call('studio:apply',{ops:input.ops,baseRevision},target,{signal}),signal)
      if(rebased)details.rebased=rebased
      if(details.graph)details.graph=this.persistCanvasRevision(projectId,details.graph)
      const refs=this.objects.graph(projectId,details.graph)
      const touched=new Set((details.receipts || []).flatMap(row=>row.nodeId ? [row.nodeId] : row.nodeIds || []))
      const result={...details,requestId:id,artifacts:refs.filter(ref=>touched.has(ref.nodeId))}
      db.prepare("UPDATE studio_native_commands SET status='completed',result_json=? WHERE id=?").run(JSON.stringify(result),id)
      return result
    }catch(error) {
      db.prepare("UPDATE studio_native_commands SET status='failed',error_json=? WHERE id=?").run(JSON.stringify({code:error.code || 'CANVAS_RESULT_UNKNOWN',message:error.message,status:error.status || 409}),id)
      throw error
    }
  }

  async checkedCanvas(projectId,input,target,signal) {
    const db=this.workspace.db,id=input.requestId,hash=fingerprint({projectId,canvasId:target.canvasId,name:input.name,args:input.args,baseRevision:input.baseRevision})
    const old=db.prepare('SELECT * FROM studio_native_commands WHERE id=?').get(id)
    if(old){
      if(old.project_id!==projectId || old.input_hash!==hash)throw studioError('REQUEST_CONFLICT','操作编号已用于其他修改。',409)
      if(old.status==='completed')return {...JSON.parse(old.result_json),replayed:true}
      throw studioError('SUBMISSION_UNCERTAIN','原操作已有执行记录，请读取实际结果，未重复修改。',409)
    }
    db.prepare("INSERT INTO studio_native_commands VALUES(?,?,?,'pending',NULL,NULL)").run(id,projectId,hash)
    try {
      const {result,rebased}=await StudioService.prototype.rebasedCanvasEdit.call(this,projectId,target,input,canvasEditTargets('native',input),
        baseRevision=>this.desk.toonflow.call('studio:checked',{...input,baseRevision},target,{signal}),signal)
      if(result?.details?.revision) {
        // Capture the post-edit content so the next edit can also be rebased.
        let graph
        try {graph=await StudioService.prototype.readCanvas.call(this,projectId,target.canvasId,signal,target.connectionId)} catch {}
        if(graph?.revision?.split(':').at(-1) !== result.details.revision.split(':').at(-1))graph=StudioService.prototype.persistCanvasRevision.call(this,projectId,{canvasId:target.canvasId,revision:result.details.revision})
        result.details.revision=graph.revision
      }
      if(rebased && result?.details)result.details.rebased=rebased
      db.prepare("UPDATE studio_native_commands SET status='completed',result_json=? WHERE id=?").run(JSON.stringify(result || {}),id)
      return result || {}
    }catch(error){db.prepare("UPDATE studio_native_commands SET status='failed',error_json=? WHERE id=?").run(JSON.stringify({code:error.code,message:error.message}),id);throw error}
  }

  async artworkCanvas(projectId,{canvasId,connectionId,savedCanvas}) {
    if(!savedCanvas)return this.readCanvas(projectId,canvasId,undefined,connectionId)
    const file=await this.canvasFiles.read(projectId,canvasId)
    const graph=JSON.parse(file.body)
    if(!graph?.toonflowCanvas || !Array.isArray(graph.nodes))throw studioError('INVALID_CANVAS','请重新打开作品所在的画布。',409)
    return graph
  }

  async createDocumentAtNode(projectId,input) {
    const {canvasId,nodeId}=input
    const graph=await this.artworkCanvas(projectId,input)
    const node=graph.nodes.find(row=>row.type==='studio-document' && row.id===nodeId)
    if(!node)throw studioError('NODE_NOT_FOUND','海报节点已变化，请重新选择。',409)
    return this.workspace.transaction(()=>{
      const binding=this.workspace.db.prepare('SELECT document_id FROM studio_document_nodes WHERE project_id=? AND canvas_id=? AND node_id=?').get(projectId,canvasId,nodeId)
      if(binding)return this.repository.document(projectId,binding.document_id)
      const sourceId=node.data?.studioDocumentId
      const source=sourceId && this.repository.document(projectId,sourceId)
      if(sourceId && !source)throw studioError('DOCUMENT_NOT_FOUND','找不到当前项目中的海报。',404)
      const linked=source && this.workspace.db.prepare('SELECT 1 FROM studio_document_nodes WHERE document_id=?').get(source.id)
      const doc=source && !linked ? source : this.writeDocument(projectId,source ? {kind:source.kind,title:source.title,content:source.content} : {kind:'poster',title:node.data?.label || '海报'})
      this.bindDocumentNodes(projectId,[{canvasId,nodeId,documentId:doc.id}])
      return doc
    })
  }

  async saveDocument(projectId, input) {
    await this.project(projectId)
    return this.writeDocument(projectId,input)
  }

  writeDocument(projectId,input) {
    const old = input.id && this.repository.document(projectId,input.id)
    if (input.id && !old) throw studioError('DOCUMENT_NOT_FOUND','找不到作品。',404)
    if(old && !Number.isInteger(input.baseRevision))throw studioError('REVISION_REQUIRED','请读取作品的当前版本后保存。',409)
    const kind = old?.kind || input.kind || 'poster'
    if (!['poster','presentation'].includes(kind)) throw studioError('INVALID_DOCUMENT','请选择海报或演示稿。')
    const content = normalizeStudioDocument(input.content || old?.content || createStudioDocument(kind,input.title),kind)
    const doc = this.repository.saveDocument(projectId,{...input,kind,content})
    this.objects.document(projectId,doc)
    this.repository.event(projectId,'document.changed',{document:doc})
    return doc
  }

  async visualEvidence(projectId,references,signal) {
    const unique=[...new Map(references.map(ref=>[ref.resourceId,ref])).values()].slice(-2)
    const refs=unique.map(ref=>this.objects.reference(projectId,ref.resourceId,ref.versionId)).filter(ref=>['poster','presentation','web','image','video'].includes(ref.kind))
    if(!refs.length)return {content:[],coverage:[]}
    const pageIds=refs.flatMap(ref=>this.objects.read(projectId,ref.resourceId,ref.versionId).snapshot.content?.pages?.map(page=>page.id) || []).slice(0,6)
    return this.team.evidence(projectId,refs,{pageIds},signal)
  }

  async inspect(projectId, options = {}, signal) {
    const result=await inspectStudioProject(this.workspace,this.repository,this.desk.canvasEngine,projectId,options,signal)
    const targets=options.targets
    const webIds=targets ? [...new Set(targets.map(ref=>ref.webDocumentId).filter(Boolean))] : options.documentId ? [] : [options.webDocumentId]
    for(const webId of webIds) {
      const web=await this.web.inspect(projectId,webId)
      result.issues.push(...web.issues)
      result.checked.push(...web.checked)
    }
    if(this.canvasFiles)for(const timeline of await this.timelines.list(projectId))if(targets ? targets.some(ref=>ref.timelineId === timeline.id) : !options.timelineId || timeline.id === options.timelineId) {
      result.issues.push(...inspectStudioTimeline(timeline))
      result.checked.push({kind:'freecut',id:timeline.id,revision:timeline.revision})
    }
    const documents=options.documentId ? [this.repository.document(projectId,options.documentId)].filter(Boolean) : this.repository.documents(projectId)
    const affected=targets ? documents.filter(doc=>targets.some(ref=>ref.documentId === doc.id)) : documents
    if(affected.length) {
      const browser=await findBrowser(this.legacy.root)
      for(const document of affected) {
        for(const page of document.content.pages)for(const element of page.elements)if(element.type === 'image') {
          try {
            if(!element.src)throw studioError('MISSING_ASSET','图片尚未关联有效的项目素材。',422)
            if(!element.src.startsWith('data:'))await validateStudioMedia(this.workspace,element.src,'image',{signal})
          }catch(error){if(signal?.aborted)throw error;result.issues.push({...classifyStudioError(error,element.id),documentId:document.id,pageId:page.id})}
        }
        try {result.issues.push(...await measureDocumentLayout(document,{executablePath:browser?.path || browser?.executablePath || browser,signal}))}
        catch(error) {if(signal?.aborted)throw error;result.issues.push({code:'LAYOUT_CHECK_FAILED',documentId:document.id,message:error.message,recoverable:true})}
      }
    }
    result.ok=!result.issues.length
    return result
  }

  async repair(projectId,{documentId,baseRevision,action = 'layout',assetId,jobId,nodeIds,threadId,canvasId,connectionId},signal) {
    signal?.throwIfAborted()
    if (action === 'layout') {
      const doc = this.repository.document(projectId,documentId)
      if (!doc) throw studioError('DOCUMENT_NOT_FOUND','找不到需要修复的作品。',404)
      if (baseRevision !== doc.revision) throw studioError('REVISION_CONFLICT','作品已变化，请重新检查。',409)
      const result = repairDocumentLayout(doc)
      const browser=await findBrowser(this.legacy.root)
      const metrics=await measureDocumentLayout({...doc,content:result.content},{executablePath:browser?.path || browser?.executablePath || browser,signal})
      for(const metric of metrics.filter(row => row.repairable)) {
        const element=result.content.pages.find(page => page.id === metric.pageId)?.elements.find(row => row.id === metric.target)
        if(element){element.fontSize=metric.fontSize;result.changes.push(element.id)}
      }
      if (result.changes.length) await this.saveDocument(projectId,{id:doc.id,title:doc.title,content:result.content,baseRevision})
      return {...result,inspection:await this.inspect(projectId,{documentId},signal)}
    }
    if (action === 'recover_jobs') {
      await this.recoverGenerations(projectId,{nodeIds,threadId})
      if(!threadId && !nodeIds) {
        await this.desk.video.recoverAll()
        await this.desk.workflows?.recover?.()
      }
      const jobs=this.workspace.listJobs(projectId).filter(job=>
        (!threadId || job.request.runId && this.repository.ownsThreadRun(projectId,threadId,job.request.runId)) &&
        (!nodeIds || nodeIds.includes(job.request.nativeInput?.nodeId || job.nodeId)))
      return {status:'reconciled',jobs:jobs.map(job=>({jobId:job.id,nodeId:job.request.nativeInput?.nodeId || job.nodeId,
        status:job.status,approvalId:job.request.approvalId,assetId:job.outputAssetId,modelId:job.modelId,error:job.error,
        providerTaskId:job.request.providerTaskId,replacedByJobId:job.request.replacedByJobId,
        ...(job.status==='unknown' && !job.request.providerTaskId && !job.request.replacedByJobId && {nextAction:'prepare_replacement_approval'})}))}
    }
    if(action==='stop_waiting') {
      if(!threadId || !nodeIds?.length)throw studioError('TASK_SCOPE','请指定当前对话中要停止追踪的镜头。',422)
      return this.workspace.transaction(()=>{
        const jobs=this.workspace.listJobs(projectId).filter(job=>job.status==='unknown' && !job.request.providerTaskId &&
          !job.outputAssetId && !job.request.cancelRequested && job.request.runId && job.request.approvalId &&
          nodeIds.includes(job.request.nativeInput?.nodeId || job.nodeId) && this.repository.ownsThreadRun(projectId,threadId,job.request.runId))
        for(const job of jobs) {
          this.workspace.updateJob(job.id,{request:{...job.request,cancelRequested:true,stoppedTracking:true}})
          this.repository.settleApproval(projectId,job.request.approvalId,{jobId:job.id,error:job.error,outcome:'unknown',stoppedTracking:true},'cancelled')
        }
        return {status:'stopped_tracking',jobIds:jobs.map(job=>job.id)}
      })
    }
    if(['reindex_assets','transcode_media'].includes(action))return repairStudioMedia(this,projectId,{action,assetId},signal)
    if(action === 'clear_render_cache') {
      const job=this.motion.get(projectId,jobId)
      if(!job)throw studioError('JOB_NOT_FOUND','找不到当前项目的渲染任务。',404)
      if(this.motion.active.has(jobId))throw studioError('RENDER_ACTIVE','请先停止当前渲染，再重建该任务缓存。',409)
      const {rm}=await import('node:fs/promises')
      await rm(join(this.workspace.root,'.cache','motion',projectId,jobId),{recursive:true,force:true})
      this.motion.launch(job)
      return {status:'repairing',jobId}
    }
    if (action === 'restart_renderer') {
      const result=await this.desk.toonflow.restartProject(projectId,canvasId,connectionId,signal)
      return {status:'restarted',projectId,canvasId:result.canvasId}
    }
    throw studioError('INVALID_REPAIR','请选择排版、索引、媒体副本、任务核对或渲染修复。')
  }

  async export(projectId,documentId,format,signal,pageId) {
    const doc = this.repository.document(projectId,documentId)
    if (!doc) throw studioError('DOCUMENT_NOT_FOUND','找不到需要导出的作品。',404)
    const browser = ['png','pdf'].includes(format) ? await findBrowser(this.legacy.root) : undefined
    const asset = await exportStudioDocument(this.workspace,doc,format,{executablePath:browser?.path || browser?.executablePath || browser,signal,pageId})
    this.repository.event(projectId,'asset.created',{asset})
    return {asset,documentId,revision:doc.revision}
  }

  conversationGeneration(projectId,threadId,approvalId) {
    const approval=this.repository.approval(projectId,approvalId)
    const binding=approval?.binding
    const job=binding?.nativeInput ? this.canvasApi.job(projectId,binding.nativeInput.taskId)
      : binding?.type==='node-generation' && this.workspace.generationJobsForNode(projectId,binding.nodeId).find(row=>row.request.approvalId===approvalId)
    if(!job || !approval.runId || job.request.approvalId!==approvalId || binding.origin==='canvas' ||
        !this.repository.ownsThreadRun(projectId,threadId,approval.runId))
      throw studioError('TASK_SCOPE','找不到当前对话的原生成任务。',404)
    return job
  }

  async generate(projectId,input) {
    const run=input.runId && this.repository.getRun(input.runId),plan=run && this.director?.forRun(projectId,run.id)
    const graph=plan ? await this.readCanvas(projectId,input.canvasId,undefined,input.connectionId,Boolean(run.input.recoveryApprovalId)) : null
    const preflight=plan ? await this.director.assertGeneration(projectId,[{nodeId:input.nodeId,modelId:input.modelId}],{runId:run.id,input:run.input},graph) : null
    const approval=await StudioService.prototype.prepareGeneration.call(this,projectId,input)
    return preflight ? this.director.bindApproval(projectId,approval,preflight) : approval
  }

  async prepareGeneration(projectId,input) {
    await this.project(projectId)
    const run=input.runId && this.repository.getRun(input.runId)
    const recoveryTask=run?.input.recoveryApprovalId && this.conversationGeneration(projectId,run.threadId,run.input.recoveryApprovalId)
    const recoveryTarget=recoveryTask?.request.nativeInput
    if(recoveryTask && ((recoveryTarget?.nodeId || recoveryTask.nodeId) !== input.nodeId || recoveryTarget && recoveryTarget.canvasPath !== input.canvasId))
      throw studioError('TASK_SCOPE','本次恢复仅处理对话卡片绑定的原生成节点。',409)
    if(recoveryTask && (recoveryTask.request.replacedByJobId || recoveryTask.outputAssetId || recoveryTask.request.providerTaskId || recoveryTask.status !== 'unknown'))
      throw studioError('TASK_STATE_CHANGED','原任务已有新状态，请复用已有产物或继续追踪原任务。',409)
    const node = this.workspace.getNode(input.nodeId)
    if(!node) {
      const graph=await this.readCanvas(projectId,input.canvasId,undefined,input.connectionId,Boolean(recoveryTask))
      const native=graph.nodes.find(row => row.id === input.nodeId)
      const kind={'remote-imageGenerationNode':'image','remote-videoGenerationNode':'video','remote-audioGenerationNode':'audio'}[native?.type]
      if(!native || !kind)throw studioError('NODE_NOT_FOUND','请选择当前画布的媒体生成节点。',404)
      const previous=native.data?.mediaTask
      const stored=previous?.taskId && this.canvasApi.job(projectId,previous.taskId)
      const replacement=input.runId ? uncertainGeneration(this,projectId,input.runId,native.id,graph.canvasId,recoveryTask?.id) : null
      const settledTaskId=stored && ['failed','cancelled'].includes(stored.status) ? previous.taskId : undefined
      const replacementTaskId=stored?.id === replacement?.id && replacement ? previous.taskId : undefined
      assertNoUnresolvedGeneration(this,projectId,native.id,undefined,replacement)
      if(!settledTaskId && !replacementTaskId && previous && !['failed','cancelled'].includes(previous.state) && (previous.state !== 'succeeded' || !previous.applied))throw studioError('TASK_UNRESOLVED','此节点已有未决任务，请先核对原任务，不重复提交。',409)
      const adapter={image:this.desk.imageAdapter,video:this.desk.video.adapter,audio:this.desk.audioAdapter}[kind]
      const model=(await adapter.list()).find(row => row.id === input.modelId || mediaModelId(kind,row.id) === input.modelId)
      if(!model || model.unavailableReason)throw studioError('MODEL_UNAVAILABLE','请从当前账号选择可用模型。',409)
      assertModelCandidate(this,input.runId,kind,model.id)
      const taskId=randomUUID(),modelKey=JSON.stringify(['deepoperation',mediaModelId(kind,model.id)])
      this.workspace.db.prepare('INSERT INTO studio_native_requests(task_id,project_id,run_id,replaces_job_id) VALUES(?,?,?,?)')
        .run(taskId,projectId,input.runId || null,replacement?.id || null)
      const target=await this.desk.toonflow.canvasTarget(projectId,graph.canvasId,undefined,input.connectionId)
      const {details}=await this.desk.toonflow.call('studio:prepare-generation',{nodeId:native.id,model:modelKey,source:generationSource(graph,native.id),requestId:taskId,settledTaskId,replacementTaskId},target)
      if(details?.status === 'failed')throw studioError('GENERATION_PREPARATION_FAILED',details.error || '节点参数未通过检查。',422)
      // The same node implementation used by manual generation prepares the
      // exact model, mask, frame roles and references, then waits for approval.
      for(let attempt=0;attempt<200;attempt++) {
        const job=this.canvasApi.job(projectId,taskId)
        if(job)return this.repository.approval(projectId,job.request.approvalId)
        if(this.runtime.closed || input.runId && this.repository.getRun(input.runId)?.status === 'cancelled')throw studioError('RUN_STOPPED','任务已停止。',409)
        await delay(50)
      }
      throw studioError('PREPARATION_PENDING','节点尚未返回准备结果。请读取原节点任务状态，不重复提交。',409)

    }
    if (!node || node.projectId !== projectId) throw studioError('NODE_NOT_FOUND','找不到当前项目的生成节点。',404)
    const kind = {imageGen:'image',videoGen:'video',audioGen:'audio'}[node.type]
    if (!kind) throw studioError('INVALID_NODE','请选择图片、视频或音频生成节点。')
    const adapter = {image:this.desk.imageAdapter,video:this.desk.video.adapter,audio:this.desk.audioAdapter}[kind]
    const catalog = await adapter?.list?.() || []
    const modelId = input.modelId || node.data?.modelId
    const model = catalog.find(row => row.id === modelId)
    if (!model || model.unavailableReason) throw studioError('MODEL_UNAVAILABLE','请从当前账号模型清单选择可用模型。',409)
    assertModelCandidate(this,input.runId,kind,model.id)
    const prompt = String(node.data?.prompt || node.data?.text || '').trim()
    if (!prompt) throw studioError('INVALID_ARGUMENT','请先填写生成提示词。')
    const replacement=input.runId ? uncertainGeneration(this,projectId,input.runId,node.id,undefined,recoveryTask?.id) : null
    assertNoUnresolvedGeneration(this,projectId,node.id,undefined,replacement)
    const binding = {configuration:await this.configuration(),type:'node-generation',nodeId:node.id,kind,modelId:model.id,accountId:String(this.desk.activeCatalog?.()?.id || ''),
      prompt,ratio:node.data.ratio || '16:9',imageSize:node.data.size,seconds:Number(node.data.seconds) || 5,inputRevision:fingerprint(node.data),upstream:this.desk.canvasEngine.resolveNodeInputs(projectId,node.id),
      ...(replacement && {replacesJobId:replacement.id})}
    let quote = {known:false,label:'以当前模型服务报价为准'}
    if (adapter.estimate && kind === 'video') quote = await adapter.estimate(model.id,{duration:binding.seconds,ratio:binding.ratio}).catch(() => quote)
    return this.repository.requestApproval(projectId,{runId:input.runId,binding,reason:`生成「${node.label}」将提交一次 ${model.label || model.id} 请求。`,quote})
  }

  async executeGeneration(projectId,approvalId) {
    const approval = this.repository.approval(projectId,approvalId)
    if (!approval || approval.binding.type !== 'node-generation') throw studioError('APPROVAL_REQUIRED','找不到生成确认。',409)
    const existing = this.workspace.listJobs(projectId).find(row => row.request?.approvalId === approvalId)
    if (existing && existing.status!=='awaiting_approval') return {job:existing}
    const {binding} = approval
    const node = this.workspace.getNode(binding.nodeId)
    if (!node || node.projectId !== projectId || fingerprint(node.data) !== binding.inputRevision ||
        fingerprint(this.desk.canvasEngine.resolveNodeInputs(projectId,node.id)) !== fingerprint(binding.upstream) ||
        String(this.desk.activeCatalog?.()?.id || '') !== binding.accountId)
      throw studioError('APPROVAL_STALE','生成节点或账号已变化，请重新确认。',409)
    const image = binding.kind === 'image'
    const job = this.workspace.transaction(() => {
      const replacement=binding.replacesJobId && requireUncertainGeneration(this,projectId,approval.runId,node.id,undefined,binding.replacesJobId)
      assertNoUnresolvedGeneration(this,projectId,node.id,approvalId,replacement)
      this.repository.claimApproval(projectId,approvalId,binding)
      if(existing)return this.workspace.updateJob(existing.id,{status:image ? 'queued' : 'submitting',error:null})
      return this.workspace.createJob(projectId,{nodeId:node.id,kind:binding.kind,providerId:binding.modelId,modelId:binding.modelId,
        status:image ? 'queued' : 'submitting',request:{...binding,approvalId,runId:approval.runId,...(image && {dispatchStarted:false})}})
    })
    if(approval.runId && this.repository.getRun(approval.runId)?.status !== 'cancelled')this.repository.updateRun(approval.runId,{status:'awaiting_generation'})
    this.launchGeneration(projectId,job,binding)
    return {job}
  }

  launchGeneration(projectId, job, binding) {
    if (this.generations.has(job.id)) return this.generations.get(job.id)
    const key = binding.kind === 'image' ? JSON.stringify([binding.accountId, binding.modelId]) : null
    const previous = key && this.imageQueues.get(key)
    const task = key ? (previous || Promise.resolve()).catch(() => {}).then(() => this.performGeneration(projectId,job,binding))
      : this.performGeneration(projectId,job,binding)
    if (key) this.imageQueues.set(key,task)
    this.generations.set(job.id,task)
    void task.finally(() => {
      this.generations.delete(job.id)
      if (key && this.imageQueues.get(key) === task) this.imageQueues.delete(key)
      queueGenerationRecovery(this,projectId,job.request.runId)
    }).catch(() => {})
    return task
  }

  async assertGenerationRequest(job) {
    if(this.runtime.closed)throw Object.assign(studioError('RUNTIME_CLOSING','工作台正在关闭，未提交新的收费请求。',409),{definiteRejection:true})
    const current=this.workspace.getJob(job.id)
    if(!current || current.status === 'cancelled' || current.request.cancelRequested)throw Object.assign(studioError('RUN_STOPPED','生成已停止，未提交新的收费请求。',409),{definiteRejection:true})
    if(job.request.approvalId)this.assertGenerationPermission(this.repository.approval(job.projectId,job.request.approvalId))
    if(job.request.runId)this.runtime.beforePaidRequest({runId:job.request.runId,approvalId:job.request.approvalId})
    if(job.request.configuration)await this.checkConfiguration(job.request)
    if(job.request.nativeInput && job.request.sourceRevision !== await this.canvasApi.sourceSnapshot(job.projectId,job.request.nativeInput))throw Object.assign(studioError('APPROVAL_STALE','节点输入或参考连线已变化，未提交新的收费请求。',409),{definiteRejection:true})
    if (job.kind === 'image' && job.request.type === 'node-generation') {
      const node = this.workspace.getNode(job.nodeId)
      const upstream = node && this.desk.canvasEngine.resolveNodeInputs(job.projectId,node.id)
      if (!node || node.projectId !== job.projectId || fingerprint(node.data) !== job.request.inputRevision || fingerprint(upstream) !== fingerprint(job.request.upstream))
        throw studioError('APPROVAL_STALE','排队期间节点或参考图已变化，本次请求未发出。',409,{definiteRejection:true})
    }
    if(this.runtime.closed || this.workspace.getJob(job.id)?.request.cancelRequested)throw Object.assign(studioError('RUN_STOPPED','任务已停止，未提交新的收费请求。',409),{definiteRejection:true})
    if(job.request.runId)this.runtime.beforePaidRequest({runId:job.request.runId,approvalId:job.request.approvalId})
    if(job.request.accountId !== undefined && String(this.desk.activeCatalog?.()?.id || '') !== job.request.accountId)throw Object.assign(studioError('ACCOUNT_CHANGED','账号已变化，未提交新的生成请求。',409),{definiteRejection:true})
    if(job.request.approvalId)this.assertGenerationPermission(this.repository.approval(job.projectId,job.request.approvalId))
  }

  async beforeGenerationRequest(job) {
    await this.assertGenerationRequest(job)
    this.director?.assertApprovedPlan(job)
    this.workspace.transaction(()=>{
      const latest=this.workspace.getJob(job.id)
      if(latest.request.approvalId)this.assertGenerationPermission(this.repository.approval(job.projectId,latest.request.approvalId))
      if(latest.request.dispatchStarted && !latest.request.providerTaskId)throw studioError('SUBMISSION_UNCERTAIN','原任务已开始提交，请先核对其结果，不重复提交。',409)
      if (job.kind === 'image' && job.request.runId) {
        const unresolved = this.workspace.generationJobsForRun(job.projectId,job.request.runId).find(other =>
          other.id !== job.id && other.kind === 'image' && other.modelId === job.modelId &&
          other.id !== latest.request.replacesJobId && !other.request.replacedByJobId && !other.request.stoppedTracking &&
          other.request.accountId === job.request.accountId && other.status === 'unknown')
        if (unresolved) throw studioError('IMAGE_BATCH_PAUSED',
          '同轮该模型已有一张图的提交结果待核对，本张请求未发出、未扣费。可重新准备此节点或选用其他模型。',409,{definiteRejection:true})
      }
      if(latest.request.replacesJobId) {
        const input=latest.request.nativeInput,nodeId=input?.nodeId || latest.nodeId
        const old=requireUncertainGeneration(this,job.projectId,latest.request.runId,nodeId,input?.canvasPath,latest.request.replacesJobId)
        assertNoUnresolvedGeneration(this,job.projectId,nodeId,latest.request.approvalId,old)
        this.workspace.updateJob(old.id,{request:{...old.request,cancelRequested:true,replacedByJobId:job.id}})
        this.repository.settleApproval(job.projectId,old.request.approvalId,{jobId:old.id,error:old.error,outcome:'unknown',replacementJobId:job.id},'cancelled')
        this.repository.event(job.projectId,'generation.replaced',{jobId:old.id,replacementJobId:job.id})
      }
      this.workspace.updateJob(job.id,{status:'submitting',request:{...latest.request,dispatchStarted:true}})
    })
  }

  async performGeneration(projectId,job,binding) {
    const controller=new AbortController(),signal=controller.signal
    this.generationControllers.set(job.id,controller)
    try {
      if (this.runtime.closed) throw studioError('RUNTIME_CLOSING','工作台正在关闭。',409)
      let buffer,ext,src
      const native=binding.nativeInput
      const reference=async (row,kind,role) => {
        const file=binding.frozenFiles?.get(row.path) || await this.canvasFiles.read(projectId,row.path)
        const duration=kind === 'image' ? undefined : await measureReference(kind,{data:file.body},signal).catch(error=>{error.definiteRejection=true;throw error})
        return {kind,role,duration,mimeType:row.mimeType,bytes:file.body,url:`data:${row.mimeType};base64,${file.body.toString('base64')}`}
      }
      if (binding.kind === 'image') {
        const info=await this.desk.imageAdapter.info(binding.modelId)
        const levels=info.levels || {'1K':info.sizesByRatio || {}}
        const tier=binding.imageSize || Object.keys(levels)[0]
        const size=levels[tier]?.[binding.ratio]
        if (!size) throw Object.assign(studioError('UNSUPPORTED_RATIO','当前模型不支持这组画幅与清晰度，请重新选择。',422),{definiteRejection:true})
        const images=[]
        for (const image of binding.upstream.images) {
          const path=this.workspace.localFilePath(image.src)
          if (!path) throw Object.assign(studioError('MISSING_ASSET','参考图片尚未存入本地项目。',422),{definiteRejection:true})
          images.push({bytes:await readFile(path),mimeType:/\.webp$/i.test(path) ? 'image/webp' : /\.jpe?g$/i.test(path) ? 'image/jpeg' : 'image/png'})
        }
        for (const image of native?.images || []) images.push(await reference(image,'image'))
        const mask=native?.other?.mask ? await reference(native.other.mask,'image') : undefined
        const result = await this.desk.imageAdapter.generate(info,binding.prompt,{signal,size,images,mask,quality:native?.other?.quality,background:native?.other?.background,expectedImageRoute:binding.imageRouteRevision,beforeRequest:() => this.beforeGenerationRequest(job)})
        buffer=result.buffer; ext=result.ext || 'png'
      } else if (binding.kind === 'audio') {
        const result = await this.desk.audioAdapter.generate({provider:binding.modelId,text:binding.prompt,voice:native?.voice,instructions:native?.other?.instructions,signal,beforeRequest:() => this.beforeGenerationRequest(job)})
        const chunks=[]; for await (const chunk of result.data) chunks.push(Buffer.from(chunk))
        buffer=Buffer.concat(chunks); ext=result.format || 'mp3'
      } else {
        const adapter = this.desk.video.adapter
        const referenceMedia=[]
        const old=job.request.providerTaskId
        if(!old) {
        for (const [kind,rows] of [['image',binding.upstream.images],['video',binding.upstream.videos],['audio',binding.upstream.audios]]) {
          for (const row of rows) {
            const path=this.workspace.localFilePath(row.src)
            if (!path) throw Object.assign(studioError('MISSING_ASSET','参考素材尚未存入本地项目。',422),{definiteRejection:true})
            const bytes=await readFile(path)
            const mimeType=kind === 'image' ? /\.jpe?g$/i.test(path) ? 'image/jpeg' : /\.webp$/i.test(path) ? 'image/webp' : 'image/png' : kind === 'video' ? 'video/mp4' : 'audio/mpeg'
            const duration=kind === 'image' ? undefined : await measureReference(kind,{file:path},signal).catch(error=>{error.definiteRejection=true;throw error})
            referenceMedia.push({...row,kind,duration,bytes:bytes.length,url:`data:${mimeType};base64,${bytes.toString('base64')}`})
          }
        }
        for (const [field,kind,role] of [['firstFrame','image','first_frame'],['lastFrame','image','last_frame'],['images','image'],['videos','video'],['audios','audio']]) {
          for (const row of [].concat(native?.[field] || [])) {const ref=await reference(row,kind,role);referenceMedia.push({...ref,bytes:ref.bytes.length})}
        }
        }
        let result = old ? await adapter.resume(job.request.provider || binding.modelId,old,progress => this.repository.event(projectId,'generation.progress',{jobId:job.id,...progress}),signal) : await adapter.generate({provider:binding.modelId,prompt:binding.prompt,duration:binding.seconds,ratio:binding.ratio,resolution:binding.resolution,generateAudio:binding.generateAudio,referenceMedia,allowFallback:false,skipPromptAuthoring:true,signal,beforeReferenceUpload:()=>this.assertGenerationRequest(job)},
          (provider,taskId) => this.workspace.updateJob(job.id,{status:'processing',request:{...this.workspace.getJob(job.id).request,providerTaskId:taskId,provider}}),
          progress => this.repository.event(projectId,'generation.progress',{jobId:job.id,...progress}),undefined,() => this.beforeGenerationRequest(job))
        while (!result.terminal && result.taskId && !result.needsAttention) {
          const started = Date.now()
          result = await adapter.resume(result.provider,result.taskId,
            progress => this.repository.event(projectId,'generation.progress',{jobId:job.id,...progress}),signal)
          // 适配器立即返回非终态时不能空转。
          if (!result.terminal && Date.now() - started < 1000) await delay(1000 - (Date.now() - started))
        }
        if (result.terminal !== 'success') throw Object.assign(studioError(
          ['failure','failed'].includes(result.terminal) ? 'GENERATION_FAILED' : 'GENERATION_PENDING',
          result.message || '请继续查询原生成任务。',409),{
          definiteRejection:result.definiteRejection === true,
          terminalFailure:['failure','failed'].includes(result.terminal),
        })
        src = await this.desk.video.saveResult(result)
      }
      if (!src) {
        if (!Buffer.isBuffer(buffer) || !buffer.length) throw studioError('EMPTY_OUTPUT','模型返回了空文件。',502)
        ext=String(ext).replace(/^\./,'')
        if (!/^[a-z0-9]{2,8}$/i.test(ext)) throw studioError('INVALID_MEDIA','生成文件格式无效。',502)
        const name=`studio-${randomUUID()}.${ext}`
        await writeFile(join(this.workspace.filesDir,name),buffer)
        src=`media-desk/files/${name}`
      }
      const asset=this.workspace.addAsset(projectId,{kind:binding.kind,title:`${binding.kind} · 生成产物`,filePath:src,bytes:buffer?.length || 0,meta:{nodeId:binding.nodeId,jobId:job.id,modelId:binding.modelId}})
      this.workspace.updateJob(job.id,{status:'checking',outputAssetId:asset.id})
      const inspection=await validateStudioMedia(this.workspace,src,binding.kind,{signal,ratio:binding.ratio,seconds:binding.seconds,requireAudio:binding.generateAudio === true})
      this.repository.event(projectId,'generation.checked',{jobId:job.id,inspection})
      const node=this.workspace.getNode(binding.nodeId)
      if (node?.projectId === projectId) this.workspace.upsertNodes(projectId,[{id:node.id,data:{assetId:asset.id,src,status:'completed',versions:[...(node.data.versions || []),{id:job.id,assetId:asset.id,src}],activeVersionId:job.id}}],{undoable:false})
      this.workspace.transaction(()=>{this.workspace.updateJob(job.id,{status:binding.nativeInput?'checking':'completed',outputAssetId:asset.id});this.deliveries.enqueue(this.workspace.getJob(job.id))})
      await this.deliveries.deliver(this.workspace.getJob(job.id))
      if(!binding.nativeInput)this.repository.settleApproval(projectId,job.request.approvalId,{jobId:job.id,assetId:asset.id})
      if(this.workspace.getJob(job.id).status==='completed')this.repository.event(projectId,'generation.completed',{jobId:job.id,asset})
      if(job.request.runId) {
        const run=this.repository.getRun(job.request.runId)
        if(run && ['awaiting_generation','awaiting_approval'].includes(run.status))await this.settleRun(projectId,run.id)
      }
      await this.resumeDeferredGenerations(projectId)
      return {asset,job:this.workspace.listJobs(projectId).find(row => row.id === job.id)}
    } catch (error) {
      const current=this.workspace.getJob(job.id)
      if(error.code==='GENERATION_PERMISSION_REVOKED' && !current?.request.dispatchStarted && !current?.request.providerTaskId) {
        this.workspace.transaction(()=>{
          this.workspace.updateJob(job.id,{status:'awaiting_approval',error:null})
          this.repository.settleApproval(projectId,job.request.approvalId,null,'pending')
          const run=job.request.runId && this.repository.getRun(job.request.runId)
          if(run && run.status!=='cancelled')this.repository.updateRun(run.id,{status:'awaiting_approval',error:null})
        })
        return {jobId:job.id,status:'awaiting_approval'}
      }
      const unsent = current?.request.dispatchStarted === false && !current.request.providerTaskId
      const cancelled = !current?.request.dispatchStarted && (current?.request.cancelRequested || error.code === 'RUN_STOPPED')
      const status=this.runtime.closed && current?.outputAssetId ? 'checking' : cancelled ? 'cancelled' :
        this.runtime.closed && job.kind === 'image' && unsent ? 'queued' :
        this.runtime.closed && !current?.request.dispatchStarted && !current?.request.providerTaskId ? 'awaiting_approval' :
        current?.outputAssetId ? 'needs_attention' : error.definiteRejection || error.terminalFailure || unsent ? 'failed' :
        current?.request?.providerTaskId ? 'waiting' : 'unknown'
      const message = error.message
      if (status === 'queued') return {jobId:job.id,status}
      this.workspace.transaction(() => {
        this.workspace.updateJob(job.id,{status,error:message})
        const prior=status==='awaiting_approval' && job.request.approvalId ? this.repository.approval(projectId,job.request.approvalId)?.receipt : null
        this.repository.settleApproval(projectId,job.request.approvalId,{...prior,jobId:job.id,error:message},status === 'awaiting_approval' ? 'approved' : status)
        this.repository.event(projectId,'generation.failed',{jobId:job.id,status,error:error.message,code:error.code,httpStatus:error.httpStatus})
      })
      if(status==='failed' && job.request.nativeTaskId && this.canvasFiles)await abandonFailedCanvasTasks(this.canvasApi,projectId)
      if(status==='failed')this.deliveries.notice(this.workspace.getJob(job.id),'failed',error.message)
      let alternative
      if(status === 'failed') {
        try {alternative=await prepareModelAlternative(this,projectId,job,error)}
        catch(preparationError){this.repository.event(projectId,'generation.alternative_unavailable',{jobId:job.id,error:preparationError.message})}
      }
      if(alternative)await this.autoApproveGenerations(projectId,alternative.runId)
      const run=job.request.runId && this.repository.getRun(job.request.runId)
      if(!alternative && run?.status === 'awaiting_generation' && ['failed','unknown','needs_attention'].includes(status))this.repository.updateRun(run.id,{status:'needs_attention',error:{code:error.code || 'GENERATION_FAILED',message,jobId:job.id}})
      return {error:message,jobId:job.id,status,...(alternative && {alternativeApprovalId:alternative.id,nextAction:'confirm_alternative_model'})}
    } finally {this.generationControllers.delete(job.id)}
  }

  async stop() {
    const tasks=[...this.generations.values()]
    for(const controller of this.generationControllers.values())controller.abort(new DOMException('工作台关闭，保留原任务编号。','AbortError'))
    await Promise.allSettled([this.runtime.stop(),this.team.stop(),this.motion.stop(),this.timelines.stop(),this.editorMedia.stop(),this.canvasLanguage.stop(),...tasks])
    while(this.resumingApprovals?.size)await delay(10)
    await this.deliveries.stop()
    await this.canvasFiles?.stop()
  }

  async recoverGenerations(projectId,{nodeIds,threadId}={}) {
    const jobs=this.workspace.db.prepare(`SELECT id FROM generation_jobs WHERE
      (status IN ('submitting','processing','waiting','unknown','checking') OR (status='queued' AND kind='image' AND request_json->>'$.dispatchStarted'=0))
      ${projectId ? 'AND project_id=?' : ''} ORDER BY rowid`).all(...(projectId ? [projectId] : []))
    for (const {id} of jobs) {
      if(this.runtime.closed)return
      const job = this.workspace.getJob(id)
      if (!job || !['queued','submitting','processing','waiting','unknown','checking'].includes(job.status)) continue
      if(job.request.replacedByJobId || job.request.stoppedTracking || nodeIds && !nodeIds.includes(job.request.nativeInput?.nodeId || job.nodeId) ||
          threadId && (!job.request.runId || !this.repository.ownsThreadRun(job.projectId,threadId,job.request.runId)))continue
      if(!job.outputAssetId && job.request.accountId && job.request.accountId!==String(this.desk.activeCatalog?.()?.id || ''))continue
      if(this.generations.has(job.id))continue
      if(!job.request.providerTaskId && /returned HTTP (?:400|422)\b/.test(job.error || '') && /buildSubmitRequest failed/.test(job.error)) {
        this.workspace.updateJob(job.id,{status:'failed'})
        this.repository.settleApproval(job.projectId,job.request.approvalId,{jobId:job.id,error:job.error},'failed')
        this.repository.event(job.projectId,'generation.failed',{jobId:job.id,status:'failed',error:job.error})
        if(job.request.runId)await this.settleRun(job.projectId,job.request.runId)
        continue
      }
      // Abandoned ambiguous requests retain their trace for reconciliation,
      // but must never be re-submitted by recovery.
      if(job.request.cancelRequested && job.status !== 'unknown' && !job.request.providerTaskId && !job.outputAssetId)continue
      if (job.kind === 'image' && ['queued','submitting'].includes(job.status) && job.request.dispatchStarted === false &&
          !job.request.providerTaskId && !job.outputAssetId && job.request.approvalId &&
          this.repository.approval(job.projectId,job.request.approvalId)?.status === 'submitting') {
        this.launchGeneration(job.projectId,job,job.request)
        continue
      }
      if(job.status === 'checking' && job.outputAssetId) {
        const asset=this.workspace.getAsset(job.outputAssetId)
        try {
          const inspection=await validateStudioMedia(this.workspace,asset.filePath,job.kind,{ratio:job.request.ratio,seconds:job.request.seconds,requireAudio:job.request.generateAudio === true})
          const node=this.workspace.getNode(job.nodeId)
          if(node?.projectId === job.projectId)this.workspace.upsertNodes(job.projectId,[{id:node.id,data:{assetId:asset.id,src:asset.filePath,status:'completed',
            versions:(node.data.versions || []).some(version=>version.id === job.id) ? node.data.versions : [...(node.data.versions || []),{id:job.id,assetId:asset.id,src:asset.filePath}],activeVersionId:job.id}}],{undoable:false})
          this.workspace.transaction(()=>{this.workspace.updateJob(job.id,{status:job.request.nativeInput?'checking':'completed'});this.deliveries.enqueue(this.workspace.getJob(job.id))})
          await this.deliveries.deliver(this.workspace.getJob(job.id))
          if(!job.request.nativeInput)this.repository.settleApproval(job.projectId,job.request.approvalId,{jobId:job.id,assetId:asset.id,inspection})
          if(this.workspace.getJob(job.id).status==='completed')this.repository.event(job.projectId,'generation.completed',{jobId:job.id,asset,recovered:true})
        }catch(error){
          this.workspace.updateJob(job.id,{status:'needs_attention',error:error.message})
          this.repository.settleApproval(job.projectId,job.request.approvalId,{jobId:job.id,error:error.message},'needs_attention')
          this.repository.event(job.projectId,'generation.failed',{jobId:job.id,status:'needs_attention',error:error.message})
        }
        if(job.request.runId)await this.settleRun(job.projectId,job.request.runId)
        continue
      }
      if (job.request.providerTaskId) {
        this.launchGeneration(job.projectId,job,job.request)
      } else {
        let error = job.error
        if (!error || error === 'null' || error === missingGenerationReceipt || error.startsWith('原提交未留下服务商任务编号')) {
          const original = this.workspace.db.prepare(`SELECT payload_json->>'$.error' AS error FROM studio_events
            WHERE project_id=? AND type='generation.failed' AND payload_json->>'$.jobId'=?
            AND NULLIF(payload_json->>'$.error','') IS NOT NULL ORDER BY id DESC LIMIT 1`).get(job.projectId,job.id)?.error
          error = original || missingGenerationReceipt
        }
        if (job.kind === 'image' && job.request.nativeTaskId && job.request.dispatchStarted)
          error=error.replace(/\n请核对服务商的接单和扣费记录。确认未受理后，可在任务队列解除重试限制。$/, '')
        if (job.status === 'unknown' && job.error === error) continue
        this.workspace.transaction(() => {
          this.workspace.updateJob(job.id,{status:'unknown',error})
          this.repository.settleApproval(job.projectId,job.request.approvalId,{jobId:job.id,error},'unknown')
        })
        if(job.request.runId && !job.request.cancelRequested)await this.settleRun(job.projectId,job.request.runId)
      }
    }
    if(this.canvasFiles && (nodeIds || threadId)) {
      const matching=job=>(!nodeIds || nodeIds.includes(job.request.nativeInput?.nodeId || job.nodeId)) &&
        (!threadId || job.request.runId && this.repository.ownsThreadRun(projectId,threadId,job.request.runId))
      for(const job of this.workspace.listJobs(projectId).filter(matching))
        if(job.outputAssetId && this.deliveries.pending([job.id]))await this.deliveries.deliver(job)
    } else if(this.canvasFiles) {
      const state=await this.legacy.read()
      await this.deliveries.recover(state.items.filter(item=>!item.archived && (!projectId || item.id===projectId)).map(item=>item.id))
    }
  }

  async backgroundTasks(state) {
    const items=state.items.filter(row=>!row.archived && !row.sample),ids=items.map(row=>row.id),allowed=new Map(items.map(row=>[row.id,row]))
    await this.deliveries.recover(ids)
    if(this.runtime.closed)throw studioError('RUNTIME_CLOSING','工作台正在关闭，后台进度已保存。',503)
    const active=[]
    for(const id of ids)for(const row of this.workspace.db.prepare(`SELECT id FROM generation_jobs WHERE project_id=?
      AND (status IN ('submitting','processing','waiting','unknown','checking') OR (status='queued' AND kind='image' AND request_json->>'$.dispatchStarted'=0))
      AND COALESCE(json_extract(request_json,'$.cancelRequested'),0)=0`).all(id)) {
      const job=this.workspace.getJob(row.id)
      const accountRequired=Boolean(!job.outputAssetId && job.request.accountId && job.request.accountId!==String(this.desk.activeCatalog?.()?.id || ''))
      active.push({id:job.id,projectId:id,project:allowed.get(id).title,kind:job.kind,status:accountRequired?'awaiting_account':job.status,accountRequired,nodeId:job.request.nativeInput?.nodeId,canvasId:job.request.nativeInput?.canvasPath})
    }
    for(const id of new Set(active.filter(row=>!row.accountRequired).map(row=>row.projectId)))void this.recoverGenerations(id).catch(error=>console.error('查询原后台任务失败：',error.message))
    const notices=this.workspace.db.prepare('SELECT * FROM studio_background_notices WHERE seen_at IS NULL ORDER BY created_at DESC').all().filter(row=>allowed.has(row.project_id)).map(row=>({id:row.id,projectId:row.project_id,project:allowed.get(row.project_id).title,jobId:row.job_id,status:row.status,message:row.message,at:row.created_at}))
    return {active,notices}
  }

  async recoverApproved(projectId) {
    this.resumingApprovals ||= new Set()
    this.approvalRecoveryTried ||= new Set()
    const rows=this.workspace.db.prepare("SELECT project_id,id FROM studio_approvals WHERE status='approved'"+(projectId ? ' AND project_id=?' : '')).all(...(projectId ? [projectId] : []))
    for(const row of rows) {
      if(this.runtime.closed || this.resumingApprovals.has(row.id) || this.approvalRecoveryTried.has(row.id))continue
      const approval=this.repository.approval(row.project_id,row.id)
      if(approval.binding.type === 'harness-tool' && !this.desk.harness)continue
      if(approval.binding.accountId !== String(this.desk.activeCatalog?.()?.id || '')) {
        this.repository.settleApproval(row.project_id,row.id,{error:{code:'APPROVAL_STALE',message:'账号已变化，未提交原收费操作。'}},'stale')
        continue
      }
      this.resumingApprovals.add(row.id)
      this.approvalRecoveryTried.add(row.id)
      try {
        await this.executeApproval(row.project_id,row.id)
      }catch(error){this.repository.event(row.project_id,'approval.changed',{approval,error:error.message})}
      finally{this.resumingApprovals.delete(row.id)}
    }
    await this.director?.recover(projectId)
  }

  documentNodes(projectId,{inlinePreview=true}={}) {
    return this.repository.documents(projectId).map(doc => {
      const binding=this.workspace.db.prepare('SELECT * FROM studio_document_nodes WHERE document_id=? AND project_id=?').get(doc.id,projectId)
      return {...doc,content:undefined,...(inlinePreview && {preview:renderDocumentSvg(doc.content.pages[0])}),pages:doc.content.pages.length,nodeId:binding?.node_id,canvasId:binding?.canvas_id}
    })
  }

  bindDocumentNodes(projectId,bindings) {
    this.workspace.transaction(() => {
      for(const row of bindings || []) {
        if(!this.repository.document(projectId,row.documentId) || typeof row.nodeId !== 'string' || typeof row.canvasId !== 'string') throw studioError('DOCUMENT_SCOPE','作品节点不属于当前项目。',409)
        this.workspace.db.prepare('INSERT INTO studio_document_nodes VALUES(?,?,?,?) ON CONFLICT(document_id) DO UPDATE SET canvas_id=excluded.canvas_id,node_id=excluded.node_id').run(row.documentId,projectId,row.canvasId,row.nodeId)
      }
    })
  }

  async executeDeskApproval(projectId,id) {
    const approval=this.repository.approval(projectId,id)
    if(!approval || approval.status !== 'approved' || approval.binding.type !== 'desk-action')throw studioError('APPROVAL_REQUIRED','本次操作尚未确认或已经执行。',409)
    return this.dispatchApproved(projectId,approval)
  }
}
