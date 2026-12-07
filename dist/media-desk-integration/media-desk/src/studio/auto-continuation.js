import {fingerprint} from './repository.js'
import {localOutputIntent} from './output-intent.js'

export function continuationAllowed(service,input) {
  // Retired automatic edit turns must not reopen an editor after reconnect.
  if(input.generationContinuation&&!input.assemblyOnly)return false
  if(input.generationContinuation&&!input.continuationRootId)return false
  if(!input.continuationRootId)return true
  const db=service.workspace.db,root=service.repository.getRun(input.continuationRootId)
  if(!root || root.projectId!==input.projectId || root.status==='cancelled' || service.runtime.closed)return false
  const newer=db.prepare(`SELECT input_json FROM studio_runs WHERE project_id=? AND thread_id=? AND rowid>(SELECT rowid FROM studio_runs WHERE id=?)`).all(root.projectId,root.threadId,root.id)
  if(newer.some(row=>{const value=JSON.parse(row.input_json);return !value.approvalId&&!value.generationContinuation&&!value.internal}))return false
  return !db.prepare(`SELECT body_json FROM studio_turn_queue WHERE project_id=? AND COALESCE(json_extract(body_json,'$.threadId'),'main')=? AND created_at>=? AND id<>? AND status IN ('queued','running')`).all(root.projectId,root.threadId,root.createdAt,root.id).some(row=>{const value=JSON.parse(row.body_json);return !value.approvalId&&!value.generationContinuation&&!value.internal})
}

export function queueGenerationRecovery(service,projectId,runId) {
  if(!runId || !service.desk.harness || service.runtime.closed)return
  const run=service.repository.getRun(runId)
  if(run?.projectId!==projectId || run.input.generationRecovery || run.input.assemblyOnly || run.checkpoint?.recoveryRunId ||
      !continuationAllowed(service,{projectId,continuationRootId:runId}))return
  const jobs=service.workspace.generationJobsForRun(projectId,runId)
  if(jobs.some(job=>['awaiting_approval','queued','submitting','processing','waiting','checking'].includes(job.status)))return
  const account=String(service.desk.activeCatalog?.()?.id || '')
  const blocked=jobs.filter(job=>job.status==='unknown' && job.request.dispatchStarted &&
    !job.outputAssetId && !job.request.providerTaskId && !job.request.cancelRequested &&
    job.request.accountId===account && ['native-generation','node-generation'].includes(job.request.type))
  if(!blocked.length)return
  const unsent=jobs.filter(job=>job.status==='failed' && job.request.dispatchStarted===false && job.request.accountId===account)
  const requests=[...blocked,...unsent].map(job=>({nodeId:job.request.nativeInput?.nodeId || job.nodeId,modelId:job.modelId}))
  const deferred=(run.checkpoint?.deferredGenerations || []).map(({nodeId,modelId})=>({nodeId,modelId}))
  const shots=[...new Map([...requests,...deferred].map(shot=>[shot.nodeId,shot])).values()]
  const turnId='recover-'+fingerprint([runId,shots]).slice(0,40)
  const input={...run.input,projectId,threadId:run.threadId,turnId,parentRunId:run.id,continuationRootId:run.id,
    kind:'studio-continuation',internal:true,generationRecovery:shots,recoveryApprovalId:undefined,
    displayMessage:'正在自动处理生成阻塞',
    message:'本批生成出现无法核对回执的请求。自动核对原任务并保留已完成素材，仅为以下原节点准备对话内重试确认：'+JSON.stringify(shots)+
      '。保留原批次中的镜头依赖。原请求可能已收费，任何新的生成都需用户在对话确认。不要让用户打开任务队列。'}
  service.workspace.transaction(()=>{
    service.repository.enqueueOpening(projectId,input)
    service.repository.updateRun(runId,{checkpoint:{...run.checkpoint,recoveryRunId:turnId}})
  })
  service.repository.event(projectId,'agent.progress',{runId:turnId,status:'queued',label:'正在自动处理生成阻塞'})
  void Promise.resolve().then(()=>service.desk.harness(input)).catch(error=>{
    if(!service.runtime.closed)service.repository.event(projectId,'generation.recovery.failed',{runId:turnId,error:error.message})
  })
}

export function queueVideoAssembly(service,run,jobs) {
  if(run.input.assemblyOnly||run.checkpoint?.assemblyRunId||!service.desk.harness)return false
  const videos=jobs.filter(job=>job.kind==='video'&&job.status==='completed'&&job.outputAssetId)
  if(videos.length<2)return false
  const history=service.repository.listRuns(run.projectId).filter(row=>row.threadId===run.threadId&&row.createdAt<=run.createdAt&&!row.input.approvalId&&!row.input.internal).reverse().map(row=>({role:'user',text:row.input.message}))
  const followup=/^(?:可以|好的|确认|请)?(?:继续(?:生成)?|开始生成|执行)[。！!\s]*$/i
  const message=followup.test(run.input.message||'') ? history.findLast(row=>!followup.test(row.text||''))?.text||run.input.message : String(run.input.message||'')
  if(/只(?:要|需|在).{0,12}(?:素材|原节点|预览)|不要(?:拼接|组接|导出|成片)|单镜头/.test(message))return false
  const db=service.workspace.db,hasLoop=db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='studio_agent_loops'").get()
  const stored=hasLoop&&db.prepare("SELECT state_json FROM studio_agent_loops WHERE run_id=? AND lane='main'").get(run.id)
  const intent=stored&&JSON.parse(stored.state_json).intent || localOutputIntent(message,history)
  if(intent?.deliverable!=='video')return false
  const completed=jobs.filter(job=>job.status==='completed'&&job.outputAssetId).map(job=>({jobId:job.id,nodeId:job.request?.nativeInput?.nodeId||job.nodeId,assetId:job.outputAssetId,kind:job.kind}))
  const turnId='assembly-'+fingerprint([run.id,completed]).slice(0,40)
  const input={...run.input,turnId,projectId:run.projectId,threadId:run.threadId,parentRunId:run.id,approvalId:undefined,
    continuationRootId:run.id,generationContinuation:true,assemblyOnly:true,internal:true,kind:'studio-continuation',completedGenerations:completed,
    displayMessage:'镜头已完成，正在后台制作成片',
    message:'继续完成用户原需求：'+message+'\n本轮生成已完成，素材索引：'+JSON.stringify(completed)+'\n这是后台成片交付阶段：先读取实际素材和原有分镜/音乐方案，按用户要求组接镜头、加入已有音乐或配音，使用 studio_timeline.deliver 导出实际 MP4 和可编辑时间线。不得打开剪辑界面，不新增模型生成、分析或收费卡。编辑器工具失败时诊断后切换本地合成；沿用成功素材，不重复生成。没有可靠拍点时按已确认分镜时长剪接，不编造节拍。返回真实文件及检查结果，不能只报告镜头已完成。'}
  if(!continuationAllowed(service,input))return false
  // Commit the continuation with the parent checkpoint, before handing it to
  // the project queue. A crash/reconnect cannot create a second assembly turn.
  service.workspace.transaction(()=>{
    service.repository.enqueueOpening(run.projectId,input)
    service.repository.updateRun(run.id,{status:'awaiting_generation',checkpoint:{...service.repository.getRun(run.id).checkpoint,assemblyRunId:turnId}})
  })
  service.repository.event(run.projectId,'agent.progress',{runId:turnId,status:'queued',label:'镜头已完成，正在后台组接并导出成片'})
  void Promise.resolve().then(()=>service.desk.harness(input)).catch(error=>{
    const current=service.repository.getRun(run.id)
    if(current?.status!=='cancelled')service.repository.updateRun(run.id,{status:'needs_attention',error:{code:error.code||'ASSEMBLY_INCOMPLETE',message:error.message}})
  })
  return true
}
