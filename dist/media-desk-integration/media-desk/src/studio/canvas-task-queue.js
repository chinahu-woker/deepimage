import {studioError} from './repository.js'

const states = {
  submitting:'active', queued:'active', processing:'active', running:'active', waiting:'active', checking:'active',
  awaiting_approval:'approval', interrupted:'attention', unknown:'attention', needs_attention:'attention',
  failed:'attention', completed:'completed', succeeded:'completed', cancelled:'paused',
}
const mediaKinds = {image:'imageNode',video:'videoNode',audio:'audioNode'}
const savedByProject=new WeakMap()
const nodeFields=`f.path AS canvasId,n.value->>'$.id' AS nodeId,n.value->>'$.data.label' AS title,
  n.value->>'$.data.mediaTask.taskId' AS taskId,n.value->>'$.data.mediaTask.nodeId' AS ownerId,
  n.value->>'$.data.mediaTask.state' AS state,n.value->>'$.data.mediaTask.mediaType' AS kind,
  n.value->>'$.data.mediaTask.modelId' AS model,n.value->>'$.data.mediaTask.error' AS error,
  n.value->>'$.data.mediaTask.applied' AS applied`
const graphNodes="json_each(CASE WHEN json_valid(CAST(f.body AS TEXT)) THEN CAST(f.body AS TEXT) END,'$.nodes') n"

// Node locations are optional navigation hints. A copied node can still carry its source's task ID.
function savedGraph(studio,projectId) {
  const db=studio.workspace.db
  if(!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='studio_canvas_files'").get())return {tasks:new Map(),history:new Map(),locations:new Map()}
  let projects=savedByProject.get(db)
  if(!projects){projects=new Map();savedByProject.set(db,projects)}
  const revisions=JSON.stringify(db.prepare("SELECT path,revision,updated_at FROM studio_canvas_files WHERE project_id=? AND kind='file' AND path LIKE '%.json' AND body IS NOT NULL ORDER BY path").all(projectId))
  const cached=projects.get(projectId)
  if(cached?.revisions===revisions)return cached
  const tasks=new Map(),history=new Map(cached?.history),locations=new Map()
  const historyId=db.prepare('SELECT MAX(id) AS id FROM studio_canvas_file_history WHERE project_id=?').get(projectId)?.id || 0
  for(const row of db.prepare(`SELECT ${nodeFields},f.created_at AS updatedAt FROM studio_canvas_file_history f,${graphNodes}
    WHERE f.project_id=? AND f.id>? AND f.id<=? AND f.path LIKE '%.json' AND n.type='object'
    AND n.value->>'$.data.mediaTask.taskId' IS NOT NULL ORDER BY f.id`).iterate(projectId,cached?.historyId || 0,historyId)) {
    if(row.nodeId===row.ownerId)history.set(row.taskId,row)
  }
  const nodes=db.prepare(`SELECT ${nodeFields},f.updated_at AS updatedAt FROM studio_canvas_files f,${graphNodes}
    WHERE f.project_id=? AND f.kind='file' AND f.path LIKE '%.json' AND n.type='object'
    ORDER BY (f.path=n.value->>'$.data.mediaTask.canvasPath'),f.updated_at,f.path`).iterate(projectId)
  for(const row of nodes) {
    if(!row.nodeId)continue
    if(!locations.has(row.nodeId))locations.set(row.nodeId,new Set())
    locations.get(row.nodeId).add(row.canvasId)
    if(row.taskId && row.nodeId===row.ownerId)tasks.set(row.taskId,row)
  }
  const result={revisions,tasks,history,historyId,locations}
  projects.set(projectId,result)
  return result
}

function needsApplication(node) {
  return Boolean(node && !['failed','cancelled'].includes(node.state) && (node.state!=='succeeded' || !node.applied))
}

function canConfirmImageNotAccepted(job) {
  return job?.kind === 'image' && job.status === 'unknown' && Boolean(job.request.nativeTaskId && job.request.dispatchStarted) &&
    !job.request.providerTaskId && !job.request.replacedByJobId && !job.outputAssetId
}

export function canvasTaskRows(studio,projectId) {
  const db=studio.workspace.db,graph=savedGraph(studio,projectId),byId=new Map([...graph.history,...graph.tasks])
  const legacy=db.prepare(`SELECT id AS taskId,record_json->>'$.mediaType' AS kind,record_json->>'$.nodeId' AS nodeId,
    record_json->>'$.canvasPath' AS canvasId,record_json->>'$.state' AS state,record_json->>'$.cancelRequested' AS abandoned,
    record_json->>'$.title' AS title,record_json->>'$.modelId' AS model,COALESCE(record_json->>'$.result.message',record_json->>'$.error') AS error,
    record_json->>'$.autoAbandoned' AS autoAbandoned
    FROM studio_legacy_tasks WHERE project_id=?`).all(projectId)
  for(const row of legacy)byId.set(row.taskId,{...byId.get(row.taskId),...row})
  for(const job of db.prepare(`SELECT kind,model_id AS model,status AS state,error,updated_at AS updatedAt,output_asset_id AS outputAssetId,
    request_json->>'$.nativeTaskId' AS taskId,request_json->>'$.nativeInput.canvasPath' AS canvasId,
    request_json->>'$.nativeInput.nodeId' AS nodeId,substr(request_json->>'$.nativeInput.prompt',1,60) AS title,
    request_json->>'$.dispatchStarted' AS dispatchStarted,request_json->>'$.providerTaskId' AS providerTaskId,request_json->>'$.replacedByJobId' AS replacedByJobId,
    request_json->>'$.cancelRequested' AS abandoned,request_json->>'$.autoAbandoned' AS autoAbandoned FROM generation_jobs
    WHERE project_id=? AND request_json->>'$.nativeTaskId' IS NOT NULL`).all(projectId))byId.set(job.taskId,job)
  return Array.from(byId.values()).flatMap(row=>{
    const saved=graph.tasks.get(row.taskId)
    const kind=mediaKinds[row.kind || saved?.kind]
    if(!kind)return []
    const nodeId=row.nodeId || saved?.nodeId,paths=graph.locations.get(nodeId)
    const canvasId=(saved?.nodeId===nodeId && saved?.canvasId) || row.canvasId
    const abandoned=Boolean(row.abandoned || row.state==='cancelled' || saved?.state==='cancelled')
    const waitingForNode=['completed','succeeded'].includes(row.state) && needsApplication(saved)
    const status=abandoned ? 'abandoned' : waitingForNode ? 'attention' : states[row.state] || 'attention'
    const canConfirmNotAccepted=canConfirmImageNotAccepted({kind:row.kind,status:row.state,outputAssetId:row.outputAssetId,
      request:{nativeTaskId:row.taskId,dispatchStarted:row.dispatchStarted,providerTaskId:row.providerTaskId,replacedByJobId:row.replacedByJobId}})
    return [{taskId:row.taskId,nodeId,canvasId,title:saved?.title || row.title,kind,model:row.model || saved?.model,
      status,abandoned,autoAbandoned:Boolean(row.autoAbandoned),failed:row.state==='failed',waitingForNode,active:status==='active',done:status==='completed' ? 1 : 0,total:1,
      canAbandon:!abandoned && status!=='completed',canConfirmNotAccepted,canLocate:Boolean(paths?.has(canvasId)),
      error:waitingForNode && !abandoned ? '生成结果等待写入原节点。' : status==='attention' || row.autoAbandoned || canConfirmNotAccepted ? row.error || saved?.error || (row.state==='interrupted' ? '上次提交的结果待核对。' : undefined) : undefined,
      at:Date.parse(row.updatedAt || '') || 0}]
  })
}

export async function abandonFailedCanvasTasks(api,projectId) {
  for(const row of canvasTaskRows(api.studio,projectId))if(row.failed && !row.abandoned)
    await abandonCanvasTask(api,projectId,row.taskId,{automatic:true})
}

export async function abandonCanvasTask(api,projectId,taskId,{fromQueue=false,automatic=false,confirmedNotAccepted=false}={}) {
  if(typeof taskId!=='string' || !taskId || taskId.length>256)throw studioError('TASK_REQUIRED','请选择要放弃的生成任务。',400)
  const {studio,workspace}=api,db=workspace.db
  if(!api.job(projectId,taskId))await studio.desk.toonflow.legacyTasks?.migrate(projectId)
  return workspace.transaction(()=>{
    const job=api.job(projectId,taskId)
    const old=!job && db.prepare('SELECT record_json FROM studio_legacy_tasks WHERE project_id=? AND id=?').get(projectId,taskId)
    const record=old && JSON.parse(old.record_json)
    const saved=savedGraph(studio,projectId).tasks.get(taskId)
    // A graph-only task may have lost its last live reference while the confirmation was open.
    const archived=!job && !record && !saved && db.prepare(`SELECT ${nodeFields} FROM studio_canvas_file_history f,${graphNodes}
      WHERE f.project_id=? AND f.path LIKE '%.json' AND instr(f.body,CAST(? AS BLOB))>0 AND n.type='object'
      AND n.value->>'$.data.mediaTask.taskId'=? AND n.value->>'$.data.mediaTask.nodeId'=n.value->>'$.id'
      ORDER BY f.id DESC LIMIT 1`).get(projectId,taskId,taskId)
    if(!job && !record && !saved && !archived)throw studioError('TASK_NOT_FOUND','此任务已不在当前项目中。',404)
    const origin=job?.request.nativeInput || record || saved || archived || {}
    const receipt={projectId,taskId,canvasId:saved?.canvasId || origin.canvasPath || origin.canvasId,nodeId:origin.nodeId}
    if (confirmedNotAccepted) {
      if (!fromQueue || !job || (job.request.confirmedNotAccepted !== true && !canConfirmImageNotAccepted(job)))
        throw studioError('TASK_NOT_RECONCILABLE','当前任务无法标记为服务商未受理。',409)
      if (job.request.confirmedNotAccepted === true) return {...receipt,retryAllowed:true}
      workspace.updateJob(job.id,{status:'cancelled',request:{...job.request,cancelRequested:true,confirmedNotAccepted:true}})
      studio.repository.settleApproval(projectId,job.request.approvalId,{jobId:job.id,error:job.error,confirmedNotAccepted:true},'cancelled')
      studio.repository.event(projectId,'canvas.task-abandoned',receipt)
      return {...receipt,retryAllowed:true}
    }
    if(job?.request.cancelRequested || record?.cancelRequested)return receipt
    const state=job?.status || origin.state
    if(automatic && state!=='failed')return receipt
    if(['completed','succeeded'].includes(state) && !needsApplication(saved || archived)) {
      if(fromQueue)throw studioError('TASK_SETTLED','任务已经完成，请查看最新结果。',409)
      return receipt
    }
    if(job) {
      if(job.status==='awaiting_approval' && ['pending','approved'].includes(studio.repository.approval(projectId,job.request.approvalId)?.status))
        studio.repository.decideApproval(projectId,job.request.approvalId,false)
      if (job.status === 'queued' && job.request.dispatchStarted === false)
        studio.repository.settleApproval(projectId,job.request.approvalId,{jobId:job.id},'cancelled')
      const keepTracking=job.outputAssetId || ['completed','failed','needs_attention','unknown'].includes(job.status) || job.request.providerTaskId || job.request.dispatchStarted
      workspace.updateJob(job.id,{status:keepTracking ? job.status : 'cancelled',request:{...job.request,cancelRequested:true,...(automatic && {autoAbandoned:true})}})
    } else {
      const updated={...origin,taskId,mediaType:origin.mediaType || origin.kind,canvasPath:receipt.canvasId,cancelRequested:true,...(automatic && {autoAbandoned:true})}
      db.prepare('INSERT INTO studio_legacy_tasks VALUES(?,?,?) ON CONFLICT(project_id,id) DO UPDATE SET record_json=excluded.record_json')
        .run(projectId,taskId,JSON.stringify(updated))
    }
    studio.repository.event(projectId,'canvas.task-abandoned',receipt)
    return receipt
  })
}
