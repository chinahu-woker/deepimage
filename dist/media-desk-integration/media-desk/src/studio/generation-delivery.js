import {createHash} from 'node:crypto'
import {studioError,fingerprint} from './repository.js'

const canonical=value=>JSON.stringify(value,(_,row)=>row && !Array.isArray(row) && typeof row==='object' ? Object.fromEntries(Object.keys(row).sort().map(key=>[key,row[key]])) : row)
const same=(a,b)=>canonical(a)===canonical(b)
const parse=body=>{try {const graph=JSON.parse(Buffer.from(body).toString());return graph.toonflowCanvas && Array.isArray(graph.nodes) ? graph : null}catch{return null}}

// Apply a fixed result to its original task. The generated version survives a
// manual replacement, history selection, a new task, or deletion of the node.
export function applyGenerationDelivery(graph,delivery,{keepOutput=false}={}) {
  const node=graph.nodes.find(row=>row.id===delivery.nodeId)
  if(!node)return 'retained'
  const data=node.data ||= {},task=data.mediaTask,owns=task?.taskId===delivery.taskId && task.nodeId===node.id
  const output={url:delivery.path,mimeType:delivery.mimeType},current=data.outputs?.[delivery.kind]?.value
  if(delivery.kind==='video') {
    const history=Array.isArray(data.videoHistory) ? data.videoHistory : []
    if(current?.url && !history.some(row=>row.url===current.url))history.push({...current,id:current.url})
    if(!history.some(row=>row.id===delivery.taskId || row.url===output.url))history.push({...output,id:delivery.taskId,createdAt:delivery.createdAt})
    data.videoHistory=history
  }
  if(delivery.cancelled && owns){task.state='cancelled';task.resumable=false}
  if(!owns || task.state==='cancelled')return 'retained'
  const preserve=keepOutput || task.keepActiveVideo || task.applied && current?.url!==output.url
  if(!preserve) {
    data.outputs ||= {}
    data.outputs[delivery.kind]={dataType:delivery.kind.toUpperCase(),value:output}
  }
  task.state='succeeded';task.applied=true;task.resumable=false;delete task.error
  if(data.agentVideoResult?.requestId===delivery.taskId)data.agentVideoResult={...data.agentVideoResult,status:'completed'}
  return data.outputs?.[delivery.kind]?.value?.url===output.url ? 'applied' : 'retained'
}

export class StudioGenerationDelivery {
  constructor(studio) {
    this.studio=studio;this.db=studio.workspace.db;this.work=new Map();this.recoveries=new Set();this.closed=false
    this.db.exec(`CREATE TABLE IF NOT EXISTS studio_generation_deliveries(
      job_id TEXT PRIMARY KEY,project_id TEXT NOT NULL,canvas_id TEXT NOT NULL,node_id TEXT NOT NULL,task_id TEXT NOT NULL,
      asset_id TEXT NOT NULL,status TEXT NOT NULL,payload_json TEXT,error TEXT,created_at TEXT NOT NULL,updated_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS studio_background_notices(id TEXT PRIMARY KEY,project_id TEXT NOT NULL,job_id TEXT NOT NULL,
      status TEXT NOT NULL,message TEXT NOT NULL,created_at TEXT NOT NULL,seen_at TEXT);
      CREATE INDEX IF NOT EXISTS studio_generation_delivery_canvas ON studio_generation_deliveries(project_id,canvas_id,created_at);
      CREATE TABLE IF NOT EXISTS studio_background_meta(id TEXT PRIMARY KEY,value TEXT NOT NULL);`)
    this.db.prepare('INSERT OR IGNORE INTO studio_background_meta VALUES(?,?)').run('started',new Date().toISOString())
  }
  attach(files) {this.files=files;files.mergeConflict=(...args)=>this.mergeSave(...args);files.normalizeWrite=(...args)=>this.normalizeSave(...args)}
  enqueue(job) {
    const input=job.request.nativeInput
    if(!input?.taskId || !input.nodeId || !input.canvasPath || !job.outputAssetId)return
    const now=new Date().toISOString()
    this.db.prepare("INSERT OR IGNORE INTO studio_generation_deliveries VALUES(?,?,?,?,?,?,'pending',NULL,NULL,?,?)")
      .run(job.id,job.projectId,input.canvasPath,input.nodeId,input.taskId,job.outputAssetId,now,now)
  }
  notice(job,status,message) {
    const id=fingerprint([job.id,status,job.outputAssetId || ''])
    this.db.prepare('INSERT OR IGNORE INTO studio_background_notices VALUES(?,?,?,?,?,?,NULL)')
      .run(id,job.projectId,job.id,status,message,new Date().toISOString())
  }
  async deliver(job) {
    if(this.closed || !this.files)return
    this.enqueue(job)
    if(this.work.has(job.id))return this.work.get(job.id)
    const work=this.apply(job).finally(()=>this.work.delete(job.id))
    this.work.set(job.id,work);return work
  }
  async apply(job) {
    const row=this.db.prepare('SELECT * FROM studio_generation_deliveries WHERE job_id=?').get(job.id)
    if(!row || ['applied','retained'].includes(row.status))return
    try {
      const result=(await this.studio.canvasApi.completedResult(job.projectId,job))[0]
      const delivery={nodeId:row.node_id,taskId:row.task_id,kind:job.kind,path:result.path,mimeType:result.mimeType,createdAt:Date.parse(row.created_at),cancelled:Boolean(this.studio.workspace.getJob(job.id)?.request.cancelRequested)}
      this.db.prepare("UPDATE studio_generation_deliveries SET payload_json=?,status='pending',error=NULL WHERE job_id=?").run(JSON.stringify(delivery),job.id)
      let status='retained',previouslyApplied=false
      for(let round=0;round<3;round++) {
        let file
        try {file=await this.files.read(job.projectId,row.canvas_id)}catch(error){if(error.code==='ENOENT')break;throw error}
        const graph=parse(file.body)
        if(!graph)throw studioError('INVALID_CANVAS','原画布文件无法读取，结果已保存在素材库。',409)
        if(this.studio.workspace.getJob(job.id)?.request.cancelRequested)delivery.cancelled=true
        const node=graph.nodes.find(node=>node.id===row.node_id)
        previouslyApplied=Boolean(node?.data?.mediaTask?.taskId===row.task_id && node.data.mediaTask.applied)
        const before=canonical(graph)
        status=applyGenerationDelivery(graph,delivery)
        try {
          if(canonical(graph)!==before)await this.files.write(job.projectId,row.canvas_id,JSON.stringify(graph),{expectedRevision:file.revision,updateBody:body=>{
            const original=parse(body)
            if(!original)throw studioError('INVALID_CANVAS','原画布文件无法读取，结果已保存在素材库。',409)
            delivery.cancelled=Boolean(this.studio.workspace.getJob(job.id)?.request.cancelRequested)
            status=applyGenerationDelivery(original,delivery)
            return Buffer.from(JSON.stringify(original))
          }})
          const saved=parse((await this.files.read(job.projectId,row.canvas_id)).body)
          const target=saved?.nodes.find(node=>node.id===row.node_id)
          if(target && job.kind==='video' && !target.data?.videoHistory?.some(version=>version.url===delivery.path))throw studioError('DELIVERY_UNCONFIRMED','视频版本尚未保存，稍后继续回填。',409)
          if(target?.data?.mediaTask?.taskId===row.task_id && target.data.mediaTask.state!=='cancelled' && !target.data.mediaTask.applied)throw studioError('DELIVERY_UNCONFIRMED','节点尚未确认保存，稍后继续回填。',409)
          status=target?.data?.mediaTask?.state!=='cancelled' && target?.data?.outputs?.[delivery.kind]?.value?.url===delivery.path ? 'applied' : 'retained'
          break
        }catch(error){if(round===2 || error.code!=='REVISION_CONFLICT')throw error}
      }
      const notify=!previouslyApplied || job.updatedAt>=this.db.prepare("SELECT value FROM studio_background_meta WHERE id='started'").get().value
      this.studio.workspace.transaction(()=>{
        this.db.prepare('UPDATE studio_generation_deliveries SET status=?,payload_json=?,error=NULL,updated_at=? WHERE job_id=?').run(status,JSON.stringify(delivery),new Date().toISOString(),job.id)
        this.studio.workspace.updateJob(job.id,{status:'completed',error:null})
        if(job.request.approvalId)this.studio.repository.settleApproval(job.projectId,job.request.approvalId,{jobId:job.id,assetId:job.outputAssetId})
        if(notify)this.notice(job,status,status==='applied'?'生成完成，已保存到原画布节点。':'生成完成，已保留在素材库与历史版本；原节点或选中版本已变化。')
      })
      this.studio.repository.event(job.projectId,'generation.delivered',{jobId:job.id,nodeId:row.node_id,canvasId:row.canvas_id,status})
      if(job.request.runId)await this.studio.settleRun?.(job.projectId,job.request.runId)
      await this.studio.resumeDeferredGenerations?.(job.projectId)
    }catch(error) {
      this.db.prepare("UPDATE studio_generation_deliveries SET status='pending',error=?,updated_at=? WHERE job_id=?").run(error.message,new Date().toISOString(),job.id)
      this.studio.repository.event(job.projectId,'generation.delivery-pending',{jobId:job.id,error:error.message})
    }
  }
  recover(projectIds) {
    if(this.closed)return Promise.resolve()
    const task=this.recoverAll(projectIds).finally(()=>this.recoveries.delete(task))
    this.recoveries.add(task);return task
  }
  async recoverAll(projectIds) {
    if(!this.files || this.closed)return
    for(const projectId of projectIds)for(const row of this.db.prepare("SELECT g.id FROM generation_jobs g LEFT JOIN studio_generation_deliveries d ON d.job_id=g.id WHERE g.project_id=? AND (g.status IN ('completed','failed') OR d.status='pending')").all(projectId)) {
      const job=this.studio.workspace.getJob(row.id)
      if(this.closed)return
      if((job.status==='completed' || this.db.prepare("SELECT 1 FROM studio_generation_deliveries WHERE job_id=? AND status='pending'").get(job.id)) && job.outputAssetId)await this.deliver(job)
      if(job.status==='failed' && job.updatedAt>=this.db.prepare("SELECT value FROM studio_background_meta WHERE id='started'").get().value)this.notice(job,'failed',job.error || '生成失败，已有作品已保留。')
    }
  }
  pending(jobIds) {return jobIds.some(id=>this.db.prepare("SELECT 1 FROM studio_generation_deliveries WHERE job_id=? AND status='pending'").get(id))}
  ack(ids,projectIds) {
    if(!Array.isArray(ids) || ids.length>100 || ids.some(id=>typeof id!=='string' || id.length>128))throw studioError('INVALID_NOTICE','通知编号无效。')
    const allowed=new Set(projectIds)
    this.studio.workspace.transaction(()=>{for(const id of ids){const row=this.db.prepare('SELECT project_id FROM studio_background_notices WHERE id=?').get(id);if(row && allowed.has(row.project_id))this.db.prepare('UPDATE studio_background_notices SET seen_at=? WHERE id=?').run(new Date().toISOString(),id)}})
  }
  normalizeSave(projectId,path,body) {
    if(!path.endsWith('.json'))return
    const rows=this.db.prepare('SELECT job_id,payload_json FROM studio_generation_deliveries WHERE project_id=? AND canvas_id=? AND payload_json IS NOT NULL ORDER BY created_at,job_id').all(projectId,path)
    if(!rows.length)return
    const graph=parse(body)
    if(!graph)return
    const before=canonical(graph)
    for(const row of rows)applyGenerationDelivery(graph,this.payload(row))
    if(canonical(graph)!==before)return {body:Buffer.from(JSON.stringify(graph)),deliveryMerged:true}
  }
  async mergeSave(projectId,path,incoming,expectedRevision,current) {
    if(!path.endsWith('.json'))return
    const rows=this.db.prepare("SELECT job_id,payload_json FROM studio_generation_deliveries WHERE project_id=? AND canvas_id=? AND payload_json IS NOT NULL AND status IN ('pending','applied','retained') ORDER BY created_at,job_id").all(projectId,path)
    if(!rows.length)return
    const deliveries=rows.map(row=>this.payload(row)),latest=parse(current.body),next=parse(incoming)
    if(!latest || !next)return
    let base
    for(const row of this.db.prepare('SELECT body FROM studio_canvas_file_history WHERE project_id=? AND path=? AND body IS NOT NULL ORDER BY id DESC LIMIT 80').iterate(projectId,path)) {
      if(createHash('sha256').update(row.body).digest('hex')===expectedRevision){base=parse(row.body);break}
    }
    if(!base)return
    const projected=structuredClone(base)
    for(const delivery of deliveries)applyGenerationDelivery(projected,delivery)
    if(!same(projected,latest))return // Another user's change still requires a real conflict.
    for(const delivery of deliveries) {
      const original=base.nodes.find(node=>node.id===delivery.nodeId),edited=next.nodes.find(node=>node.id===delivery.nodeId)
      const keepOutput=!same(original?.data?.outputs?.[delivery.kind],edited?.data?.outputs?.[delivery.kind])
      applyGenerationDelivery(next,delivery,{keepOutput})
    }
    return {body:Buffer.from(JSON.stringify(next)),deliveryMerged:true}
  }
  payload(row){return {...JSON.parse(row.payload_json),cancelled:Boolean(this.studio.workspace.getJob(row.job_id)?.request.cancelRequested)}}
  async stop(){this.closed=true;await Promise.allSettled([...this.recoveries,...this.work.values()])}
}
