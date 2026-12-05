import { fingerprint } from './repository.js'
export function continuationAllowed(service,input) {
  if(!input.continuationRootId)return true
  const db=service.workspace.db,root=service.repository.getRun(input.continuationRootId)
  if(!root || root.projectId!==input.projectId || root.status==='cancelled' || service.runtime.closed)return false
  const newer=db.prepare(`SELECT input_json FROM studio_runs WHERE project_id=? AND thread_id=? AND rowid>(SELECT rowid FROM studio_runs WHERE id=?)`).all(root.projectId,root.threadId,root.id)
  if(newer.some(row=>{const value=JSON.parse(row.input_json);return !value.approvalId&&!value.generationContinuation&&!value.internal}))return false
  return !db.prepare(`SELECT body_json FROM studio_turn_queue WHERE project_id=? AND COALESCE(json_extract(body_json,'$.threadId'),'main')=? AND created_at>=? AND id<>? AND status IN ('queued','running')`).all(root.projectId,root.threadId,root.createdAt,root.id).some(row=>{const value=JSON.parse(row.body_json);return !value.approvalId&&!value.generationContinuation&&!value.internal})
}
export function continueAfterGeneration(service,projectId,run) {
  const db=service.workspace.db,rootId=run.input.continuationRootId || run.id,root=service.repository.getRun(rootId)
  if(!service.desk.harness || run.input.approvalId || !root || !continuationAllowed(service,{projectId,continuationRootId:rootId}))return
  const loop=db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='studio_agent_loops'").get() && db.prepare("SELECT state_json FROM studio_agent_loops WHERE run_id=? AND lane='main'").get(rootId)
  if(!loop || JSON.parse(loop.state_json).output!=='video')return
  const completed=db.prepare("SELECT id FROM studio_approvals WHERE project_id=? AND run_id=? AND status='completed' LIMIT 1").get(projectId,run.id)
  if(!completed)return
  const exported=db.prepare("SELECT 1 FROM studio_steps WHERE run_id=? AND tool='studio_timeline' AND status='completed' AND json_extract(input_json,'$.action')='export'").get(run.id)
  if(exported)return
  db.exec('CREATE TABLE IF NOT EXISTS studio_auto_continuations(root_id TEXT NOT NULL,ordinal INTEGER NOT NULL,run_id TEXT NOT NULL UNIQUE,parent_id TEXT NOT NULL UNIQUE,PRIMARY KEY(root_id,ordinal))')
  const prior=db.prepare('SELECT * FROM studio_auto_continuations WHERE parent_id=?').get(run.id)
  if(prior)return
  const rows=db.prepare('SELECT * FROM studio_auto_continuations WHERE root_id=? ORDER BY ordinal').all(rootId)
  if(rows.length>=3)return
  const ordinal=rows.length+1,id='auto-'+fingerprint([rootId,ordinal]).slice(0,32)
  const inputs=service.workspace.listJobs(projectId).filter(job=>job.request.runId===run.id&&job.status==='completed').map(job=>({jobId:job.id,assetId:job.outputAssetId,nodeId:job.request.nativeInput?.nodeId || job.nodeId}))
  // Reserve exactly once before dispatch; the durable queue owns recovery.
  const body={...root.input,projectId,turnId:id,threadId:root.threadId,parentRunId:run.id,continuationRootId:rootId,generationContinuation:true,internal:true,completedGenerations:inputs,
    message:'生成已完成，产物如下：'+JSON.stringify(inputs)+'。继续剩余步骤：将现有成功镜头按原需求拼入可编辑时间线并导出成片，检查结果；不要重生成或重复提交已有任务。新增收费仍需新的明确确认。原需求：'+root.input.message,
    displayMessage:'继续剪辑与交付',kind:'studio-continuation'}
  service.workspace.transaction(()=>{db.prepare('INSERT INTO studio_auto_continuations VALUES(?,?,?,?)').run(rootId,ordinal,id,run.id);service.repository.enqueueOpening(projectId,body)})
  const task=service.desk.harness(body)
  void Promise.resolve(task).catch(error=>service.repository.event(projectId,'agent.continuation-failed',{runId:id,error:error.message}))
  return id
}
