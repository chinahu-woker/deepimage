export function continuationAllowed(service,input) {
  // Retired automatic edit turns must not reopen an editor after reconnect.
  if(input.generationContinuation)return false
  if(!input.continuationRootId)return true
  const db=service.workspace.db,root=service.repository.getRun(input.continuationRootId)
  if(!root || root.projectId!==input.projectId || root.status==='cancelled' || service.runtime.closed)return false
  const newer=db.prepare(`SELECT input_json FROM studio_runs WHERE project_id=? AND thread_id=? AND rowid>(SELECT rowid FROM studio_runs WHERE id=?)`).all(root.projectId,root.threadId,root.id)
  if(newer.some(row=>{const value=JSON.parse(row.input_json);return !value.approvalId&&!value.generationContinuation&&!value.internal}))return false
  return !db.prepare(`SELECT body_json FROM studio_turn_queue WHERE project_id=? AND COALESCE(json_extract(body_json,'$.threadId'),'main')=? AND created_at>=? AND id<>? AND status IN ('queued','running')`).all(root.projectId,root.threadId,root.createdAt,root.id).some(row=>{const value=JSON.parse(row.body_json);return !value.approvalId&&!value.generationContinuation&&!value.internal})
}
