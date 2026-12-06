import {textCatalog} from '../toonflow-text.js'
import {sniffImage} from '../creative-materials.js'
import {createAssistantMessage} from '@deepseek-ai/dsh-llm/message'
import {fingerprint,studioError} from './repository.js'

// A node's single text/vision call uses Harness model transport and the same
// project approval ledger. No provider credentials or Agent loop enter the UI.
export class StudioCanvasLanguage {
  constructor(studio) {
    this.studio=studio;this.active=new Map();this.listeners=new Map();this.closed=false
    studio.workspace.db.exec('CREATE TABLE IF NOT EXISTS studio_canvas_language(id TEXT PRIMARY KEY,project_id TEXT NOT NULL,input_json TEXT NOT NULL,input_hash TEXT NOT NULL,approval_id TEXT NOT NULL,status TEXT NOT NULL,result_json TEXT,error TEXT)')
    for(const row of studio.workspace.db.prepare("SELECT project_id,id,approval_id FROM studio_canvas_language WHERE status='submitting'").all()) {
      const error='上次模型调用未保存完整回执，请核对原请求，不自动重复提交。'
      studio.workspace.db.prepare("UPDATE studio_canvas_language SET status='unknown',error=? WHERE id=?").run(error,row.id)
      studio.repository.settleApproval(row.project_id,row.approval_id,{operationId:row.id,error},'unknown')
    }
  }
  get(projectId,id) {
    const row=this.studio.workspace.db.prepare('SELECT * FROM studio_canvas_language WHERE project_id=? AND id=?').get(projectId,id)
    return row && {...row,input:JSON.parse(row.input_json),result:JSON.parse(row.result_json || 'null')}
  }
  async models() {
    return (await textCatalog(this.studio.ctx,this.studio.desk.settings,this.studio.desk.activeCatalog?.())).filter(row=>row.provider && row.model).map(row=>({
      providerId:row.provider,providerLabel:row.label.slice(0,row.label.lastIndexOf(' · ')) || row.provider,modelId:row.model,label:row.model,
      protocol:'openai-completions',contextWindow:row.contextWindow,maxOutputTokens:row.maxOutputTokens,inputModalities:row.inputModalities,
      isDefault:row.isDefault,icon:row.icon,description:row.description,
    }))
  }
  async images(projectId,references) {
    if(!Array.isArray(references) || references.length>12)throw studioError('INVALID_ARGUMENT','节点请求一次最多引用 12 份素材。',422)
    return Promise.all(references.map(async ref=>{
      if(ref.dataType !== 'IMAGE' || typeof ref.value?.url !== 'string')throw studioError('UNSUPPORTED_REFERENCE','此节点模型入口支持文字和本地图片；视频请先拉片，其他文件请交给项目创作助手。',422)
      const path=this.studio.canvasFiles.path(ref.value.url),file=await this.studio.canvasFiles.read(projectId,path)
      if(file.body.length>8*1024*1024 || !sniffImage(file.body))throw studioError('INVALID_IMAGE','参考图片不可解码或超过 8 MB。',422)
      return {path,revision:file.revision,body:file.body,mediaType:sniffImage(file.body)}
    }))
  }
  async prepare(projectId,body) {
    if(this.closed)throw studioError('RUNTIME_CLOSING','工作台正在关闭。',409)
    if(!/^[a-f\d-]{36}$/i.test(body.requestId || '') || !body.providerId || !body.modelId)throw studioError('INVALID_ARGUMENT','节点模型请求缺少模型或请求编号。',422)
    if(body.directory && body.directory !== this.studio.canvasFiles.directory(projectId))throw studioError('PROJECT_SCOPE','素材目录不属于当前项目。',403)
    const input={providerId:body.providerId,modelId:body.modelId,context:body.context,references:body.references || []},hash=fingerprint(input)
    if(!Array.isArray(input.references) || input.references.length>12)throw studioError('INVALID_ARGUMENT','节点请求一次最多引用 12 份素材。',422)
    const old=this.get(projectId,body.requestId)
    if(old){if(old.input_hash !== hash)throw studioError('REQUEST_CONFLICT','请求编号已用于不同的输入。',409);return old}
    const context=input.context
    if(!context || (context.tools?.length) || typeof context.systemPrompt !== 'string' || !Array.isArray(context.messages) || !context.messages.length || context.messages.length>64 || JSON.stringify(context).length>300000)throw studioError('INVALID_ARGUMENT','此节点只允许一次文字或画面模型调用，复杂创作请使用项目助手。',422)
    for(const message of context.messages) {
      if(!['user','assistant'].includes(message.role) || !(typeof message.content === 'string' || Array.isArray(message.content) && message.content.every(part=>part.type === 'text' && typeof part.text === 'string')))throw studioError('INVALID_ARGUMENT','节点模型消息必须是文字，不允许客户端工具或系统消息。',422)
    }
    const refs=input.references.filter(ref=>ref.dataType !== 'STRING'),images=await this.images(projectId,refs)
    if(input.references.some(ref=>ref.dataType === 'STRING' && typeof ref.value !== 'string'))throw studioError('INVALID_ARGUMENT','文字参考内容无效。',422)
    const model=(await this.models()).find(row=>row.providerId === body.providerId && row.modelId === body.modelId)
    if(!model)throw studioError('MODEL_UNAVAILABLE','所选模型已不在当前配置中，请重新选择。',409)
    if(images.length && !model.inputModalities?.includes('image'))throw studioError('VISION_UNAVAILABLE','所选模型不支持图片理解，请选择视觉模型。',409)
    const binding={type:'canvas-language',origin:'canvas',operationId:body.requestId,accountId:String(this.studio.desk.activeCatalog?.()?.id || ''),providerId:model.providerId,modelId:model.modelId,modelLabel:model.modelId,
      targetName:images.length ? '镜头画面分析' : '画布文字生成',maxTokens:Math.min(model.maxOutputTokens || 4096,8000),configuration:await this.studio.configuration(),configurationEpoch:this.studio.modelConfigurationEpoch,
      inputHash:hash,sourceRevision:fingerprint(images.map(({path,revision})=>({path,revision}))),prompt:typeof context.messages.at(-1).content === 'string' ? context.messages.at(-1).content : context.messages.at(-1).content.map(part=>part.text).join('\n')}
    this.studio.workspace.transaction(()=>{
      const current=this.get(projectId,body.requestId)
      if(current){if(current.input_hash !== hash)throw studioError('REQUEST_CONFLICT','请求编号已用于不同的输入。',409);return}
      const approval=this.studio.repository.requestApproval(projectId,{binding,reason:`使用 ${model.modelId} 执行一次${images.length ? '画面分析' : '文字生成'}。`,quote:{known:false,label:'按模型实际用量计费'}})
      this.studio.workspace.db.prepare('INSERT INTO studio_canvas_language VALUES(?,?,?,?,?,?,?,?)').run(body.requestId,projectId,JSON.stringify(input),hash,approval.id,'awaiting_approval',null,null)
    })
    return this.get(projectId,body.requestId)
  }
  async validate(projectId,row) {
    const approval=this.studio.repository.approval(projectId,row.approval_id),binding=approval?.binding
    if(!binding || binding.type !== 'canvas-language' || binding.inputHash !== row.input_hash || binding.configurationEpoch !== this.studio.modelConfigurationEpoch)throw studioError('APPROVAL_STALE','原模型配置已变化，请重新准备本次操作。',409)
    await this.studio.checkConfiguration(binding)
    const images=await this.images(projectId,row.input.references.filter(ref=>ref.dataType !== 'STRING'))
    if(binding.sourceRevision !== fingerprint(images.map(({path,revision})=>({path,revision}))))throw studioError('APPROVAL_STALE','参考画面已经变化，未提交新的收费请求。',409)
    return {approval,binding,images}
  }
  async execute(projectId,approvalId) {
    const approval=this.studio.repository.approval(projectId,approvalId),row=approval && this.get(projectId,approval.binding.operationId)
    if(!row || row.approval_id !== approvalId)throw studioError('APPROVAL_NOT_FOUND','找不到原节点模型请求。',404)
    if(row.status !== 'awaiting_approval')return {operationId:row.id,status:row.status,replayed:true}
    const {binding}=await this.validate(projectId,row)
    this.studio.workspace.transaction(()=>{
      const latest=this.get(projectId,row.id)
      if(this.closed || this.studio.runtime.closed || latest?.status !== 'awaiting_approval')throw studioError('RUN_STOPPED','原节点操作已停止或已经提交。',409)
      this.studio.repository.claimApproval(projectId,approvalId,binding)
      this.studio.workspace.db.prepare("UPDATE studio_canvas_language SET status='submitting' WHERE id=?").run(row.id)
    })
    const controller=new AbortController(),work=this.perform(row,controller).finally(()=>this.active.delete(row.id))
    this.active.set(row.id,{controller,work});void work.catch(()=>{})
    return {operationId:row.id,status:'submitting'}
  }
  emit(id,event) {for(const listener of this.listeners.get(id) || [])listener(event)}
  async perform(row,controller) {
    const {studio}=this,signal=controller.signal;let dispatched=false
    try {
      const {images,binding}=await this.validate(row.project_id,row)
      const llm=studio.ctx.get('llm'),attachments=studio.ctx.get('attachments')
      const call=await llm.prepareCall({provider:binding.providerId,model:binding.modelId,maxTokens:binding.maxTokens},signal)
      if(images.length && !(call.inputModalities || (await llm.resolveModelInfo(binding.providerId,binding.modelId)).inputModalities)?.includes('image'))throw studioError('VISION_UNAVAILABLE','当前实际模型线路不支持图片理解。',409)
      if(images.length && !attachments?.saveImages)throw studioError('ATTACHMENT_UNAVAILABLE','图片附件服务不可用。',503)
      const refs=images.length ? await attachments.saveImages(images.map(({body,mediaType})=>({data:body,mediaType}))) : []
      if(refs.length !== images.length || refs.some(ref=>!ref))throw studioError('ATTACHMENT_UNAVAILABLE','未能载入完整参考画面。',503)
      const messages=row.input.context.messages.map(message=>{
        const content=typeof message.content === 'string' ? [{type:'text',text:message.content}] : [...message.content]
        return message.role === 'assistant' ? createAssistantMessage({source:{provider:binding.providerId,model:binding.modelId},content}) : {role:'user',content}
      })
      const last=messages.findLast(message=>message.role === 'user')
      if(!last)throw studioError('INVALID_ARGUMENT','缺少用户模型输入。',422)
      for(const ref of row.input.references.filter(ref=>ref.dataType === 'STRING'))last.content.push({type:'text',text:ref.value})
      for(const attachment of refs)last.content.push({type:'image',attachment})
      signal.throwIfAborted();if(this.closed || studio.runtime.closed)throw studioError('RUN_STOPPED','节点模型请求已停止。',409)
      await this.validate(row.project_id,row)
      signal.throwIfAborted()
      if(studio.repository.approval(row.project_id,row.approval_id)?.status !== 'submitting')throw studioError('APPROVAL_REQUIRED','本次请求已处理。',409)
      dispatched=true
      let text='',reasoning='',finished=false
      for await(const chunk of call.stream({...call.config,system:row.input.context.systemPrompt,messages,tools:[],sessionId:`studio-node-${row.project_id}-${row.id}`,signal})) {
        signal.throwIfAborted()
        if(chunk.type === 'text-delta'){text+=chunk.text;this.emit(row.id,{type:'text',delta:chunk.text})}
        if(chunk.type === 'thinking-delta'){reasoning+=chunk.text;this.emit(row.id,{type:'reasoning',delta:chunk.text})}
        if(chunk.type === 'finish') {
          if(!['stop','end-turn'].includes(chunk.reason?.kind))throw studioError('MODEL_INCOMPLETE',chunk.reason?.failure?.message || '模型未返回完整正文，已保留原操作记录。',502)
          finished=true
        }
      }
      if(!finished || !text.trim())throw studioError('MODEL_INCOMPLETE','模型输出不完整，未自动重复提交。',502)
      const message={role:'assistant',content:[...(reasoning ? [{type:'thinking',thinking:reasoning}] : []),{type:'text',text}],api:'openai-completions',provider:binding.providerId,model:binding.modelId,timestamp:Date.now(),stopReason:'stop',usage:{input:0,output:0,cacheRead:0,cacheWrite:0,totalTokens:0,cost:{input:0,output:0,cacheRead:0,cacheWrite:0,total:0}}}
      studio.workspace.db.prepare("UPDATE studio_canvas_language SET status='completed',result_json=? WHERE id=?").run(JSON.stringify(message),row.id)
      studio.repository.settleApproval(row.project_id,row.approval_id,{operationId:row.id,text})
      this.emit(row.id,{type:'done',message})
    }catch(error) {
      const status=dispatched ? 'unknown' : error.code === 'APPROVAL_STALE' ? 'stale' : 'failed'
      studio.workspace.db.prepare('UPDATE studio_canvas_language SET status=?,error=? WHERE id=?').run(status,error.message,row.id)
      studio.repository.settleApproval(row.project_id,row.approval_id,{error:{code:error.code,message:error.message}},status)
      this.emit(row.id,{type:'error',message:error.message})
    }
  }
  response(projectId,id,res) {
    return new Promise(resolve=>{
      let done=false
      const send=event=>{if(done || res.destroyed)return;res.write(`data: ${JSON.stringify(event)}\n\n`);if(['done','error'].includes(event.type)){done=true;cleanup();res.end();resolve()}}
      const finish=()=>{
        const row=this.get(projectId,id),approval=row && this.studio.repository.approval(projectId,row.approval_id)
        if(row?.status === 'completed')send({type:'done',message:row.result})
        else if(!row || !['awaiting_approval','submitting'].includes(row.status) || ['rejected','cancelled','stale','failed'].includes(approval?.status))send({type:'error',message:row?.error || '本次节点模型操作已取消或失效，已有拉片结果保留。'})
      }
      const listeners=this.listeners.get(id) || new Set();this.listeners.set(id,listeners);listeners.add(send)
      const stop=this.studio.workspace.subscribeProject(projectId,finish)
      const timer=setInterval(()=>{if(!done && !res.destroyed)res.write(': waiting for model operation\n\n')},15000);timer.unref?.()
      const close=()=>{if(done)return;done=true;cleanup();this.cancel(projectId,id);resolve()}
      const cleanup=()=>{clearInterval(timer);stop();listeners.delete(send);if(!listeners.size)this.listeners.delete(id);res.off('close',close)}
      res.writeHead(200,{'content-type':'text/event-stream; charset=utf-8','cache-control':'no-store','x-accel-buffering':'no'})
      res.once('close',close);finish()
    })
  }
  cancel(projectId,id) {
    const row=this.get(projectId,id);if(!row)return
    const approval=this.studio.repository.approval(projectId,row.approval_id)
    if(['pending','approved'].includes(approval?.status))this.studio.repository.decideApproval(projectId,approval.id,false)
    if(row.status === 'awaiting_approval')this.studio.workspace.db.prepare("UPDATE studio_canvas_language SET status='cancelled' WHERE id=?").run(id)
    this.active.get(id)?.controller.abort()
  }
  async stop() {this.closed=true;const tasks=[...this.active.values()];for(const task of tasks)task.controller.abort();await Promise.allSettled(tasks.map(task=>task.work));for(const [id] of this.listeners)this.emit(id,{type:'error',message:'工作台已关闭，原操作记录已保留。'})}
}
