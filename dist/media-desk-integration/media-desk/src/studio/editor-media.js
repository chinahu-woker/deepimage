import { Readable,Writable } from 'node:stream'
import { readFile,writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { serveFreeCutAudio } from '../freecut-audio.js'
import { fingerprint,studioError } from './repository.js'

// FreeCut speech/transcription share the project approval ledger. The editor
// polls this receipt, so reconnecting never submits a second paid request.
export class StudioEditorMedia {
  constructor(studio) {
    this.studio=studio;this.active=new Map();this.preparing=new Map();this.closed=false
    studio.workspace.db.exec('CREATE TABLE IF NOT EXISTS studio_editor_media(id TEXT PRIMARY KEY,project_id TEXT NOT NULL,group_id TEXT NOT NULL,action TEXT NOT NULL,content_type TEXT NOT NULL,body BLOB NOT NULL,approval_id TEXT NOT NULL,status TEXT NOT NULL,result_json TEXT,error TEXT)')
  }
  get(projectId,id) {const row=this.studio.workspace.db.prepare('SELECT * FROM studio_editor_media WHERE project_id=? AND id=?').get(projectId,id);return row && {...row,result:JSON.parse(row.result_json || 'null')}}
  source(projectId,groupId) {
    const prefix=`assets/freecut/${fingerprint(groupId)}/projects/`
    return fingerprint(this.studio.workspace.db.prepare('SELECT path,revision FROM studio_canvas_files WHERE project_id=? AND path LIKE ? ORDER BY path').all(projectId,prefix+'%/project.json'))
  }
  configuration() {return fingerprint({catalog:this.studio.desk.activeCatalog?.(),routes:this.studio.desk.generationConfigurationRevision?.()})}
  async prepare(projectId,{id,groupId,action,contentType,body}) {
    const signature=fingerprint({groupId,action,contentType,body:body.toString('base64')}),key=`${projectId}:${id}`,old=this.preparing.get(key)
    if(old){if(old.signature !== signature)throw studioError('REQUEST_CONFLICT','同一请求编号的输入已经变化。',409);return old.task}
    const task=this.prepareOperation(projectId,{id,groupId,action,contentType,body})
    this.preparing.set(key,{signature,task})
    try{return await task}finally{if(this.preparing.get(key)?.task === task)this.preparing.delete(key)}
  }
  async prepareOperation(projectId,{id,groupId,action,contentType,body}) {
    if(this.closed)throw studioError('RUNTIME_CLOSING','工作台正在关闭。',409)
    if(!/^[a-f\d-]{36}$/i.test(id || '') || !/^[\w-]{1,200}$/.test(groupId || '') || !['speech','transcriptions'].includes(action))throw studioError('INVALID_ARGUMENT','剪辑生成请求无效。')
    if(body.length>26*1024*1024)throw studioError('FILE_TOO_LARGE','语音转写上传上限为 25 MB。',413)
    const old=this.get(projectId,id),hash=fingerprint(body.toString('base64'))
    const checkOld=old=>{if(old && (fingerprint(Buffer.from(old.body).toString('base64'))!==hash || old.group_id !== groupId || old.action !== action || old.content_type !== contentType))throw studioError('REQUEST_CONFLICT','请求编号已经用于另一份输入。',409)}
    checkOld(old);if(old)return this.status(projectId,id)
    let model,text
    if(action === 'speech'){const input=JSON.parse(body);model=input.model;text=input.text}
    else {const form=await new Response(body,{headers:{'content-type':contentType}}).formData();model=form.get('model');text='转写所选音频，保留时间轴'}
    const route=action === 'speech' ? (await this.studio.desk.audioAdapter?.listRelaySpeech?.())?.models.find(row=>row.id === model)?.routeRevision : undefined
    const binding={type:'editor-media',operationId:id,accountId:String(this.studio.desk.activeCatalog?.()?.id || ''),modelId:model,groupId,action,prompt:text,bodyHash:hash,sourceRevision:this.source(projectId,groupId),configuration:this.configuration(),audioRouteRevision:route}
    this.studio.workspace.transaction(()=>{
      const latest=this.get(projectId,id);checkOld(latest);if(latest)return
      const approval=this.studio.repository.requestApproval(projectId,{binding,reason:action === 'speech' ? '在当前剪辑工程中生成一次配音。' : '将当前选择的音频提交一次语音转写。',quote:{known:false,label:'以当前 New API 模型报价为准'}})
      this.studio.workspace.db.prepare('INSERT INTO studio_editor_media VALUES(?,?,?,?,?,?,?,?,?,?)').run(id,projectId,groupId,action,contentType,body,approval.id,'awaiting_approval',null,null)
    })
    return this.status(projectId,id)
  }
  status(projectId,id) {
    const row=this.get(projectId,id)
    if(!row)throw studioError('TASK_NOT_FOUND','找不到原剪辑任务。',404)
    const approval=this.studio.repository.approval(projectId,row.approval_id)
    if(['rejected','cancelled'].includes(approval.status))throw studioError('APPROVAL_REJECTED','本次收费操作已取消，原剪辑与素材已保留。',409)
    if(['failed','unknown','cancelled'].includes(row.status))throw studioError('SUBMISSION_UNCERTAIN',row.error || '任务已停止。请核对原服务商请求，不会自动重提。',409)
    return {operationId:id,status:row.status,approvalId:row.approval_id,result:row.result}
  }
  async execute(projectId,approvalId) {
    const approval=this.studio.repository.approval(projectId,approvalId),binding=approval?.binding
    if(!approval || binding.type !== 'editor-media')throw studioError('APPROVAL_REQUIRED','找不到剪辑生成确认。',409)
    if(binding.accountId !== String(this.studio.desk.activeCatalog?.()?.id || '') || binding.configuration !== this.configuration() || binding.sourceRevision !== this.source(projectId,binding.groupId))throw studioError('APPROVAL_STALE','剪辑、模型或账号已经变化，请重新准备确认。',409)
    const row=this.studio.workspace.transaction(()=>{
      const row=this.get(projectId,binding.operationId)
      if(!row || row.approval_id !== approvalId || row.status !== 'awaiting_approval' || fingerprint(Buffer.from(row.body).toString('base64')) !== binding.bodyHash)throw studioError('APPROVAL_CONFLICT','原请求已提交或不属于这次确认，不重复提交。',409)
      this.studio.repository.claimApproval(projectId,approvalId,binding)
      this.studio.workspace.db.prepare("UPDATE studio_editor_media SET status='submitting' WHERE id=?").run(row.id)
      return row
    })
    const controller=new AbortController(),work=this.perform(row,controller).finally(()=>this.active.delete(row.id))
    this.active.set(row.id,{controller,work});void work.catch(()=>{})
    return {operationId:row.id,status:'submitting'}
  }
  async perform(row,controller) {
    const studio=this.studio,db=studio.workspace.db
    let dispatched=false
    try {
      const guard=()=>{
        controller.signal.throwIfAborted()
        if(this.closed || this.get(row.project_id,row.id)?.status === 'cancelled')throw Object.assign(studioError('RUN_STOPPED','已停止本次提交。',409),{definiteRejection:true})
        const binding=studio.repository.approval(row.project_id,row.approval_id)?.binding
        if(!binding || binding.accountId !== String(studio.desk.activeCatalog?.()?.id || '') || binding.configuration !== this.configuration() || binding.sourceRevision !== this.source(row.project_id,row.group_id) || binding.bodyHash !== fingerprint(Buffer.from(row.body).toString('base64')))throw Object.assign(studioError('APPROVAL_STALE','剪辑输入、账号或配置已变化，未提交新的收费请求。',409),{definiteRejection:true})
        if(dispatched)throw studioError('SUBMISSION_UNCERTAIN','同一确认不能重复提交。',409)
        dispatched=true
      }
      const req=Readable.from([Buffer.from(row.body)]);req.method='POST';req.headers={'content-type':row.content_type}
      const chunks=[],headers={};let status=200
      const res=new Writable({write(chunk,_encoding,done){chunks.push(Buffer.from(chunk));done()}})
      res.writeHead=(code,values={})=>{status=code;Object.assign(headers,values);return res};res.setHeader=(key,value)=>{headers[key]=value}
      const finish=new Promise((resolve,reject)=>{res.once('finish',resolve);res.once('error',reject)})
      void finish.catch(()=>{})
      const abort=()=>res.destroy(controller.signal.reason);controller.signal.addEventListener('abort',abort,{once:true})
      try {
        const binding=studio.repository.approval(row.project_id,row.approval_id).binding
        await serveFreeCutAudio({...studio.desk.toonflow,audioAdapter:{...studio.desk.audioAdapter,generate:(args,signal)=>studio.desk.audioAdapter.generate({...args,expectedAudioRoute:binding.audioRouteRevision,beforeRequest:guard},signal)},relayRequest:args=>studio.desk.relayRequest({...args,beforeRequest:guard})},'/freecut-audio/'+row.action,req,res,(code,value)=>{res.writeHead(code,{'content-type':'application/json'});res.end(JSON.stringify(value))})
        await finish
      }finally{controller.signal.removeEventListener('abort',abort)}
      const bytes=Buffer.concat(chunks)
      if(status>=400)throw Object.assign(new Error(JSON.parse(bytes).error || '剪辑媒体请求失败。'),{definiteRejection:status<500 && ![408,409,429].includes(status)})
      const format=headers['x-audio-format'] || 'json',name=`editor-${row.id}.${format}`
      await writeFile(join(studio.workspace.filesDir,name),bytes)
      const asset=studio.workspace.addAsset(row.project_id,{kind:row.action === 'speech' ? 'audio' : 'document',title:row.action === 'speech' ? '剪辑配音' : '带时间轴的转写',filePath:'media-desk/files/'+name,meta:{editorOperationId:row.id}})
      const result={asset,headers}
      db.prepare("UPDATE studio_editor_media SET status='completed',result_json=? WHERE id=?").run(JSON.stringify(result),row.id)
      studio.repository.settleApproval(row.project_id,row.approval_id,result)
      studio.repository.event(row.project_id,'generation.completed',{asset})
    }catch(error) {
      const status=dispatched && !error.definiteRejection ? 'unknown' : 'failed'
      db.prepare('UPDATE studio_editor_media SET status=?,error=? WHERE id=?').run(status,error.message,row.id)
      studio.repository.settleApproval(row.project_id,row.approval_id,{error:error.message},status)
    }
  }
  cancel(projectId,id) {const row=this.get(projectId,id);if(!row)return;const approval=this.studio.repository.approval(projectId,row.approval_id);if(approval.status === 'pending')this.studio.repository.decideApproval(projectId,approval.id,false);this.studio.workspace.db.prepare("UPDATE studio_editor_media SET status='cancelled' WHERE id=? AND status='awaiting_approval'").run(id);this.active.get(id)?.controller.abort()}
  recover() {this.studio.workspace.db.prepare("UPDATE studio_editor_media SET status='unknown',error='原提交回执未保存，请核对原请求，不自动重新提交。' WHERE status='submitting'").run()}
  async response(projectId,id,res) {const state=this.status(projectId,id);if(state.status !== 'completed'){res.writeHead(202,{'content-type':'application/json','cache-control':'no-store'});res.end(JSON.stringify(state));return}const bytes=await readFile(this.studio.workspace.localFilePath(state.result.asset.filePath));res.writeHead(200,{...state.result.headers,'content-length':bytes.length,'cache-control':'no-store'});res.end(bytes)}
  async stop(){this.closed=true;const tasks=[...this.active.values()];for(const task of tasks)task.controller.abort();await Promise.allSettled(tasks.map(task=>task.work))}
}
