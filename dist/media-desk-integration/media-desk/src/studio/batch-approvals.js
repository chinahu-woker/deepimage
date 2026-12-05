import { fingerprint,studioError } from './repository.js'
export async function decideApprovalBatch(service,projectId,{requestId,items,accepted=true}) {
  if(typeof requestId!=='string' || requestId.length>100 || !requestId || !Array.isArray(items) || !items.length || items.length>50 || new Set(items.map(x=>x.id)).size!==items.length)throw studioError('INVALID_BATCH','请明确选择本轮要确认的操作。')
  const db=service.workspace.db,hash=fingerprint({items,accepted})
  db.exec('CREATE TABLE IF NOT EXISTS studio_approval_batches(id TEXT PRIMARY KEY,project_id TEXT NOT NULL,input_hash TEXT NOT NULL,ids_json TEXT NOT NULL)')
  const old=db.prepare('SELECT * FROM studio_approval_batches WHERE id=?').get(requestId)
  if(old && (old.project_id!==projectId || old.input_hash!==hash))throw studioError('REQUEST_CONFLICT','批量确认编号已用于其他操作。',409)
  const rows=items.map(item=>{
    const row=service.repository.approval(projectId,item.id)
    if(!row || row.bindingHash!==item.bindingHash)throw studioError('APPROVAL_STALE','确认内容已变化，请核对当前操作。',409)
    return row
  })
  if(new Set(rows.map(x=>x.runId)).size!==1)throw studioError('BATCH_SCOPE','一次只能确认同一轮明确列出的操作。',409)
  const parent=rows[0].runId&&service.repository.getRun(rows[0].runId)
  if(parent?.status==='cancelled' || parent && service.runtime.cancelledAncestor(parent))throw studioError('RUN_STOPPED','任务已停止，未提交新增费用。',409)
  if(!old) {
    if(rows.some(row=>row.status!=='pending'))throw studioError('APPROVAL_CONFLICT','部分操作已被处理，请刷新后确认。',409)
    if(accepted)for(const row of rows)await service.checkConfiguration(row.binding)
    service.workspace.transaction(()=>{
      const concurrent=db.prepare('SELECT * FROM studio_approval_batches WHERE id=?').get(requestId)
      if(concurrent){if(concurrent.project_id!==projectId || concurrent.input_hash!==hash)throw studioError('REQUEST_CONFLICT','确认编号冲突。',409);return}
      for(const row of rows){const current=service.repository.approval(projectId,row.id);if(current.status!=='pending'||current.bindingHash!==row.bindingHash)throw studioError('APPROVAL_CONFLICT','确认状态已经变化。',409)}
      for(const row of rows)service.repository.decideApproval(projectId,row.id,accepted)
      db.prepare('INSERT INTO studio_approval_batches VALUES(?,?,?,?)').run(requestId,projectId,hash,JSON.stringify(items.map(x=>x.id)))
    })
  }
  const results=[]
  for(const row of rows){
    const current=service.repository.approval(projectId,row.id)
    if(accepted && current.status==='approved') {
      try {results.push(await service.executeApproval(projectId,row.id))}
      catch(error){results.push({approval:service.repository.approval(projectId,row.id),error:error.message})}
    } else results.push({approval:current,replayed:true})
  }
  if(!accepted){
    for(const row of rows){
      const taskId=row.binding.nativeInput?.taskId,job=taskId && service.canvasApi?.job(projectId,taskId)
      if(job?.status==='awaiting_approval')service.workspace.updateJob(job.id,{status:'cancelled',error:'本轮费用已拒绝，已有成果保留。'})
      if(row.binding.type==='canvas-language')service.canvasLanguage.cancel(projectId,row.binding.operationId)
    }
    if(parent)await service.settleRun(projectId,parent.id)
  }
  return {requestId,results,approvals:rows.map(row=>service.repository.approval(projectId,row.id)),replayed:Boolean(old)}
}
