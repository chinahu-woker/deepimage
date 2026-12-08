import { measureReference } from '../reference-duration.js'
import { videoReferenceLimits, referenceLimitError } from '../../../src/reference-limits.js'
import { assertModelCandidate, assertNoUnresolvedGeneration, requireUncertainGeneration } from './model-alternatives.js'
import {abandonCanvasTask} from './canvas-task-queue.js'
import { randomUUID,createHash } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'
import { basename, extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mediaModelId } from '../toonflow.js'
import { fingerprint, studioError } from './repository.js'
import { assertPublicUrl } from '../harvest.js'
import { ZipFile } from 'yazl'
import { studioStaticRoot } from './static-assets.js'
import { nativeGenerationInput } from './generation-source.js'
import { createStudioMediaPreview } from './media-preview.js'
import { canvasLibraryOperation } from '../asset-library.js'
import {join} from 'node:path'

const ok=data => ({code:200,message:'成功',data})

export class StudioCanvasApi {
  constructor(studio) {
    this.studio=studio;this.workspace=studio.workspace;this.preparing=new Map();this.submitting=new Map();this.resultFiles=new Map();this.referenceDurations=new Map()
    this.workspace.db.exec('CREATE TABLE IF NOT EXISTS studio_canvas_preferences(id INTEGER PRIMARY KEY CHECK(id=1),settings_json TEXT NOT NULL,revision INTEGER NOT NULL)')
  }

  preferences(input) {
    const db=this.workspace.db
    const old=db.prepare('SELECT * FROM studio_canvas_preferences WHERE id=1').get()
    if(input) {
      if(old && input.expectedRevision !== old.revision)throw studioError('REVISION_CONFLICT','画布偏好已被修改，请重新读取。',409)
      const source=input.settings || {},settings={}
      // Keep editor preferences, never embedded-app accounts or model keys.
      for(const key of ['ui','general','stores'])if(source[key] && typeof source[key] === 'object')settings[key]=source[key]
      db.prepare('INSERT INTO studio_canvas_preferences VALUES(1,?,1) ON CONFLICT(id) DO UPDATE SET settings_json=excluded.settings_json,revision=revision+1').run(JSON.stringify(settings))
      return this.preferences()
    }
    return {settings:{...JSON.parse(old?.settings_json || '{}'),helloCompleted:true,multiTenantEnabled:false,customProviders:[],agentNodeTools:{},privacy:{dataCollectionEnabled:false}},revision:old?.revision || 0}
  }

  job(projectId,taskId) {return this.workspace.getJob(`native-${fingerprint([projectId,taskId]).slice(0,32)}`)}

  async models() {
    const desk=this.studio.desk
    const models=[]
    for (const [kind,adapter] of [['image',desk.imageAdapter],['video',desk.video.adapter],['audio',desk.audioAdapter]]) {
      for (const row of await (adapter?.listCanvas?.() || adapter?.list?.() || [])) models.push({...row,
        providerId:'deepoperation',providerLabel:'deepOperation',modelId:mediaModelId(kind,row.id),type:kind,
        aliases:row.aliases?.map(id => mediaModelId(kind,id)),supportsPrice:kind === 'video',rules:row.rules || [],
        mode:row.mode || ['text'],imageRatios:row.imageRatios || ['1:1','16:9','9:16'],imageSizes:row.imageSizes || ['1K']})
    }
    return models
  }

  async videoQuote(projectId,input,model) {
    const adapter=this.studio.desk.video.adapter
    model ||= (await adapter.list()).find(row=>row.id === input.modelId || mediaModelId('video',row.id) === input.modelId)
    if (!model || model.unavailableReason) return {price:'暂无费用估算',tips:'请重新选择已同步的视频模型。'}
    const refs=[]
    for (const [field,kind] of [['firstFrame','image'],['lastFrame','image'],['images','image'],['videos','video'],['audios','audio']]) {
      for (const row of [].concat(input[field] || [])) refs.push({...row,kind})
    }
    const issue=referenceLimitError(refs,{limits:videoReferenceLimits(model),requireDuration:false,allowVideoTrim:true})
    if(issue)return {price:'暂无费用估算',tips:issue}
    for(const row of refs) {
      if(row.kind === 'image')continue
      const file=await this.studio.canvasFiles.read(projectId,row.path)
      const key=JSON.stringify([projectId,row.path,file.revision,row.kind])
      if(!this.referenceDurations.has(key)) {
        if(this.referenceDurations.size >= 128)this.referenceDurations.delete(this.referenceDurations.keys().next().value)
        const pending=measureReference(row.kind,{data:file.body})
        this.referenceDurations.set(key,pending)
        pending.catch(()=>{if(this.referenceDurations.get(key)===pending)this.referenceDurations.delete(key)})
      }
      row.duration=await this.referenceDurations.get(key)
    }
    return adapter.estimate(model.id,{duration:input.duration,ratio:input.ratio,resolution:input.resolution,
      hasReferences:refs.length>0,referenceMedia:refs})
  }

  async sourceSnapshot(projectId,input) {
    const references=[]
    for (const row of [...(input.images || []),...(input.videos || []),...(input.audios || []),input.firstFrame,input.lastFrame,input.other?.mask].filter(Boolean)) {
      const file=await this.studio.canvasFiles.read(projectId,row.path)
      references.push([row.path,file.revision])
    }
    let node,incoming
    if (input.canvasPath && input.nodeId) {
      const file=await this.studio.canvasFiles.read(projectId,input.canvasPath)
      const graph=JSON.parse(file.body)
      node=graph.nodes?.find(row => row.id === input.nodeId)
      if (!node) throw studioError('NODE_NOT_FOUND','生成节点已不存在。',409)
      incoming=(graph.edges || []).filter(edge=>edge.target === input.nodeId).map(edge=>({id:edge.id,source:edge.source,sourceHandle:edge.sourceHandle,targetHandle:edge.targetHandle,output:graph.nodes.find(row=>row.id === edge.source)?.data?.outputs?.[edge.sourceHandle]}))
    }
    return fingerprint({references,node:node && nativeGenerationInput(node),incoming})
  }

  async prepare(projectId,input) {
    const key=`${projectId}:${input.taskId}`,hash=fingerprint(input)
    const old=this.preparing.get(key)
    if(old) {
      if(old.hash !== hash)throw studioError('REQUEST_CONFLICT','任务编号已用于另一组参数。',409)
      return old.task
    }
    const task=this.prepareTask(projectId,input)
    this.preparing.set(key,{hash,task})
    try{return await task}finally{if(this.preparing.get(key)?.task === task)this.preparing.delete(key)}
  }

  async submit(projectId,input) {
    const key=`${projectId}:${input.taskId}`,hash=fingerprint(input),old=this.submitting.get(key)
    if(old){if(old.hash!==hash)throw studioError('REQUEST_CONFLICT','任务编号已用于另一组参数。',409);return old.task}
    const task=(async()=>{
      const result=await this.prepare(projectId,input)
      const approval=this.studio.repository.approval(projectId,result.approvalId)
      // An Agent request is identified by the server's request ledger. Browser
      // input cannot expand its authorization or disguise it as a manual click.
      if(approval?.binding.origin==='canvas') {
        if(approval.status==='pending')this.studio.repository.decideApproval(projectId,approval.id,true)
        if(this.studio.repository.approval(projectId,approval.id).status==='approved')await this.execute(projectId,approval.id)
      }
      return result
    })()
    this.submitting.set(key,{hash,task})
    try{return await task}finally{if(this.submitting.get(key)?.task===task)this.submitting.delete(key)}
  }

  async prepareTask(projectId,input) {
    const {studio,workspace}=this
    if (!['image','video','audio'].includes(input.mediaType) || typeof input.prompt !== 'string' || !input.prompt.trim()) throw studioError('INVALID_ARGUMENT','媒体类型或提示词无效。')
    if (!/^[a-f\d-]{36}$/i.test(input.taskId || '')) throw studioError('INVALID_ARGUMENT','请提供持久化任务编号。')
    if(typeof input.nodeId !== 'string' || !input.nodeId || typeof input.canvasPath !== 'string' || !input.canvasPath.endsWith('.json'))throw studioError('CANVAS_SCOPE','请从当前画布的生成节点发起任务。',409)
    const old=this.job(projectId,input.taskId)
    if (old) {
      if (old.request.requestHash !== fingerprint(input)) throw studioError('REQUEST_CONFLICT','任务编号已经用于另一组参数。',409)
      return {taskId:input.taskId,approvalId:old.request.approvalId}
    }
    const origin=workspace.db.prepare('SELECT * FROM studio_native_requests WHERE task_id=? AND project_id=?').get(input.taskId,projectId)
    if(origin?.run_id)studio.runtime.beforePaidRequest({runId:origin.run_id})
    const replacement=()=>origin?.replaces_job_id && requireUncertainGeneration(studio,projectId,origin.run_id,input.nodeId,input.canvasPath,origin.replaces_job_id)
    assertNoUnresolvedGeneration(studio,projectId,input.nodeId,undefined,replacement())
    const kind=input.mediaType,adapter={image:studio.desk.imageAdapter,video:studio.desk.video.adapter,audio:studio.desk.audioAdapter}[kind]
    const models=await adapter?.list?.() || []
    const model=models.find(row => row.id === input.modelId || mediaModelId(kind,row.id) === input.modelId)
    if (!model || model.unavailableReason) throw studioError('MODEL_UNAVAILABLE','模型已变化，请重新选择当前账号中的可用模型。',409)
    assertModelCandidate(studio,origin?.run_id,kind,model.id)
    if(kind === 'video') {
      const issue=await adapter.outputIssue?.(model.id,{duration:input.duration,ratio:input.ratio,resolution:input.resolution})
      if(issue)throw Object.assign(studioError('INVALID_GENERATION_SPEC',issue,422),{definiteRejection:true})
    }
    const nodeId=`task-node-${fingerprint([projectId,input.taskId]).slice(0,32)}`
    workspace.upsertNodes(projectId,[{id:nodeId,type:{image:'imageGen',video:'videoGen',audio:'audioGen'}[kind],label:input.prompt.slice(0,40),data:{prompt:input.prompt,modelId:model.id,nativeTask:true}}],{undoable:false})
    const binding={type:'native-generation',origin:origin ? 'agent' : 'canvas',accountId:String(studio.desk.activeCatalog?.()?.id || ''),modelId:model.id,kind,nodeId,
      prompt:input.prompt,ratio:input.ratio || '16:9',imageSize:input.size,seconds:input.duration || 5,resolution:input.resolution,generateAudio:input.generateAudio,
      nativeInput:input,modelRevision:fingerprint(model),configuration:await studio.configuration(),imageRouteRevision:kind === 'image' ? (await adapter.info(model.id)).routeRevision : undefined,
      sourceRevision:await this.sourceSnapshot(projectId,input),upstream:{images:[],videos:[],audios:[]},
      ...(origin?.replaces_job_id && {replacesJobId:origin.replaces_job_id})}
    let quote={known:false,label:'以当前模型服务报价为准'}
    if (kind === 'video' && adapter.estimate) quote=await this.videoQuote(projectId,{...input,duration:binding.seconds},model).catch(() => quote)
    return workspace.transaction(()=>{
      const current=this.job(projectId,input.taskId)
      if(current){if(current.request.requestHash !== fingerprint(input))throw studioError('REQUEST_CONFLICT','任务编号已经用于另一组参数。',409);return {taskId:input.taskId,approvalId:current.request.approvalId}}
      const abandoned=workspace.db.prepare("SELECT 1 FROM studio_legacy_tasks WHERE project_id=? AND id=? AND record_json->>'$.cancelRequested'=1").get(projectId,input.taskId)
      if(abandoned)throw studioError('TASK_ABANDONED','此任务已放弃。',409)
      assertNoUnresolvedGeneration(studio,projectId,input.nodeId,undefined,replacement())
      const approval=studio.repository.requestApproval(projectId,{runId:origin?.run_id,binding,reason:`生成「${input.prompt.slice(0,32)}」将提交一次 ${model.label || model.id} 请求。`,quote})
      workspace.createJob(projectId,{id:`native-${fingerprint([projectId,input.taskId]).slice(0,32)}`,nodeId,kind,modelId:model.id,status:'awaiting_approval',request:{...binding,runId:origin?.run_id,nativeTaskId:input.taskId,requestHash:fingerprint(input),approvalId:approval.id}})
      return {taskId:input.taskId,approvalId:approval.id}
    })
  }

  async execute(projectId,approvalId) {
    if(this.studio.runtime.closed)throw studioError('RUNTIME_CLOSING','工作台正在关闭。',409)
    const approval=this.studio.repository.approval(projectId,approvalId)
    if (!approval || approval.binding.type !== 'native-generation') throw studioError('APPROVAL_REQUIRED','找不到生成确认。',409)
    const binding=approval.binding
    const frozenFiles=new Map()
    const input=binding.nativeInput
    for(const row of [...(input.images || []),...(input.videos || []),...(input.audios || []),input.firstFrame,input.lastFrame,input.other?.mask].filter(Boolean))frozenFiles.set(row.path,await this.studio.canvasFiles.read(projectId,row.path))
    const adapter={image:this.studio.desk.imageAdapter,video:this.studio.desk.video.adapter,audio:this.studio.desk.audioAdapter}[binding.kind]
    const model=(await adapter.list()).find(row => row.id === binding.modelId)
    await this.studio.checkConfiguration(binding)
    if (binding.modelRevision !== fingerprint(model) || binding.sourceRevision !== await this.sourceSnapshot(projectId,binding.nativeInput) || binding.accountId !== String(this.studio.desk.activeCatalog?.()?.id || '')) throw studioError('APPROVAL_STALE','节点、参考素材、模型或账号已变化，请重新确认。',409)
    if(this.studio.runtime.closed)throw studioError('RUNTIME_CLOSING','工作台正在关闭。',409)
    const job=this.job(projectId,binding.nativeInput.taskId)
    if (!job) throw studioError('JOB_NOT_FOUND','找不到原生成任务。',404)
    if(job.request.cancelRequested || job.status==='cancelled')throw studioError('TASK_ABANDONED','此任务已放弃。',409)
    if (job.request.dispatchStarted || job.request.providerTaskId || job.outputAssetId)
      throw studioError('SUBMISSION_UNCERTAIN','此任务已有提交记录，请先读取原结果。',409)
    if(binding.kind === 'video') {
      const issue=await adapter.outputIssue?.(binding.modelId,{duration:binding.seconds,ratio:binding.ratio,resolution:binding.resolution})
      if(issue) {
        this.workspace.updateJob(job.id,{status:'failed',error:issue})
        this.studio.repository.settleApproval(projectId,approvalId,{jobId:job.id,error:issue},'failed')
        throw studioError('INVALID_GENERATION_SPEC',issue,422)
      }
    }
    const queued = this.workspace.transaction(() => {
      const replacement=binding.replacesJobId && requireUncertainGeneration(this.studio,projectId,approval.runId,input.nodeId,input.canvasPath,binding.replacesJobId)
      assertNoUnresolvedGeneration(this.studio,projectId,input.nodeId,approvalId,replacement)
      this.studio.repository.claimApproval(projectId,approvalId,binding)
      return this.workspace.updateJob(job.id,binding.kind === 'image'
        ? {status:'queued',request:{...job.request,dispatchStarted:false}} : {status:'submitting'})
    })
    if(approval.runId && this.studio.repository.getRun(approval.runId)?.status !== 'cancelled')this.studio.repository.updateRun(approval.runId,{status:'awaiting_generation'})
    this.studio.launchGeneration(projectId,queued,{...binding,frozenFiles})
    return {job:this.workspace.listJobs(projectId).find(row => row.id === job.id)}
  }

  async completedResult(projectId,job) {
    const asset=this.workspace.getAsset(job.outputAssetId)
    if(!asset || asset.projectId!==projectId)throw studioError('ASSET_NOT_FOUND','原任务结果不属于当前项目。',404)
    const files=this.studio.canvasFiles,cached=this.resultFiles.get(job.id)
    if(cached?.assetId===asset.id && files.db.prepare('SELECT revision FROM studio_canvas_files WHERE project_id=? AND path=?').get(projectId,cached.path)?.revision===cached.revision)return cached.result
    const name=basename(asset.filePath),bytes=await readFile(this.workspace.localFilePath(asset.filePath)),hash=createHash('sha256').update(bytes).digest('hex')
    let path=`04-生成任务与版本/${name}`
    let existing=await files.read(projectId,path).catch(error=>{if(error.code!=='ENOENT')throw error})
    if(existing && existing.revision!==hash){path=`04-生成任务与版本/${hash.slice(0,16)}-${name}`;existing=await files.read(projectId,path).catch(error=>{if(error.code!=='ENOENT')throw error})}
    if(!existing) {
      try {await files.write(projectId,path,bytes,{exclusive:true})}
      catch(error){if(error.code!=='EEXIST')throw error}
    }
    if((await files.read(projectId,path)).revision!==hash)throw studioError('ASSET_CONFLICT','生成版本的项目文件已变化，保留已有文件并等待恢复。',409)
    const mimeType=({'.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4','.webm':'video/webm','.mp3':'audio/mpeg','.wav':'audio/wav'}[extname(name)] || `${job.kind}/octet-stream`)
    const result=[{path,mimeType,mediaType:job.kind}]
    this.resultFiles.set(job.id,{assetId:asset.id,path,result,revision:files.db.prepare('SELECT revision FROM studio_canvas_files WHERE project_id=? AND path=?').get(projectId,path).revision})
    return result
  }

  async status(projectId,ids,resume=false) {
    const tasks=await Promise.all(ids.map(async taskId => {
      const job=this.job(projectId,taskId)
      if (!job) return await this.studio.desk.toonflow.legacyTasks?.status(projectId,taskId,resume) || {taskId,state:'interrupted',resumable:false,result:{code:404,message:'找不到原任务，请检查历史任务。',data:null}}
      if(job.status==='failed' && !job.request.cancelRequested) {
        await abandonCanvasTask(this,projectId,taskId,{automatic:true})
        return {taskId,state:'cancelled',resumable:false,result:{code:422,data:null,message:job.error || '生成失败，已自动放弃本地任务。'}}
      }
      if(job.request.cancelRequested)return {taskId,state:'cancelled',resumable:false,result:{code:409,data:null,message:'已放弃本地任务。'}}
      const approval=this.studio.repository.approval(projectId,job.request.approvalId)
      if (approval?.status === 'rejected' && job.status === 'awaiting_approval') this.workspace.updateJob(job.id,{status:'cancelled',error:'用户拒绝本次收费生成，已有素材已保留。'})
      const current=this.workspace.getJob(job.id)

      if (current.status === 'completed') {
        return {taskId,canvasPath:job.request.nativeInput?.canvasPath,nodeId:job.request.nativeInput?.nodeId,state:'succeeded',resumable:false,result:ok(await this.completedResult(projectId,current))}
      }
      if (['failed','cancelled','needs_attention'].includes(current.status)) return {taskId,state:current.status === 'needs_attention' ? 'failed' : current.status,resumable:false,result:{code:422,data:null,message:current.error || '任务未完成。'}}
      if (['unknown','waiting'].includes(current.status)) return {taskId,state:'interrupted',resumable:Boolean(current.request.providerTaskId),result:{code:409,data:null,message:current.error || '已保留原任务，需要核对服务商状态。'}}
      return {taskId,state:'running',resumable:false,approvalId:approval?.id,message:current.status === 'awaiting_approval' ? '请在工作台确认本次费用后继续。' : '处理中'}
    }))
    return tasks.map(task=>{
      const input=this.job(projectId,task.taskId)?.request.nativeInput
      return input ? {...task,nodeId:input.nodeId,canvasPath:input.canvasPath} : task
    })
  }

  async route(projectId,path,method,body,url,req,res,sendFile) {
    const files=this.studio.canvasFiles
    const send=(data,status=200) => {res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store'});res.end(JSON.stringify(ok(data)))}
    if (path === 'nodes/get') {
      const entries=await readdir(resolve(await studioStaticRoot('canvas'),'nodes'))
      send(entries.filter(name => /^[a-z][a-zA-Z\d]*\.umd\.js$/.test(name)).map(file => ({name:file.slice(0,-7),displayName:file.slice(0,-7),url:`/api/nodes/files?name=${file.slice(0,-7)}`,enabled:true,builtin:true,config:{},canConfigure:false,configRules:[]})))
    } else if (path === 'nodes/files') {
      const name=url.searchParams.get('name') || ''
      if (!/^[a-z][a-zA-Z\d]*$/.test(name)) throw studioError('INVALID_PATH','节点名称无效。')
      await sendFile(req,res,resolve(await studioStaticRoot('canvas'),'nodes',name+'.umd.js'),'text/javascript; charset=utf-8')
    } else if (path === 'settings/get' || path === 'settings/save') {
      const preferences=this.preferences(path.endsWith('/save') ? body : undefined)
      res.setHeader('x-toonflow-settings-revision',preferences.revision);send(preferences.settings)
    }
    else if (path === 'ai/media/models') send(await this.models())
    else if (path === 'ai/models') send(await this.studio.canvasLanguage.models())
    else if (path === 'ai/generate' && method === 'POST') {
      const operation=await this.studio.canvasLanguage.prepare(projectId,body)
      const approval=this.studio.repository.approval(projectId,operation.approval_id)
      if(approval?.binding.origin==='canvas') {
        if(approval.status==='pending')this.studio.repository.decideApproval(projectId,approval.id,true)
        if(this.studio.repository.approval(projectId,approval.id).status==='approved')await this.studio.canvasLanguage.execute(projectId,approval.id)
      }
      await this.studio.canvasLanguage.response(projectId,operation.id,res)
    }
    else if (path === 'ai/media/generate' && method === 'POST') send(await this.submit(projectId,body))
    else if (path === 'ai/media/tasks/status') {if(body.resume)await this.studio.recoverGenerations(projectId);send(await this.status(projectId,body.taskIds || [],body.resume === true))}
    else if (path === 'ai/media/tasks/cancel') {
      for(const taskId of body.taskIds || [])await abandonCanvasTask(this,projectId,taskId)
      send(await this.status(projectId,body.taskIds || []))
    } else if (path === 'ai/media/price') send(body.mediaType === 'video' ? await this.videoQuote(projectId,body) : {price:'以当前模型服务报价为准',tips:'费用按模型实际用量结算。'})
    else if(path === 'media/preview' && method === 'POST') {
      const controller=new AbortController(),cancel=()=>controller.abort()
      req.once('aborted',cancel);res.once('close',cancel)
      try {
        if(req.aborted || res.destroyed)controller.abort()
        const preview=await createStudioMediaPreview(body,url.searchParams.get('kind'),controller.signal,{cacheRoot:resolve(this.studio.legacy.root,'material-previews','media')})
        controller.signal.throwIfAborted()
        res.writeHead(200,{'content-type':preview.mimeType,'cache-control':'no-store'});res.end(preview.body)
      }finally{req.off('aborted',cancel);res.off('close',cancel)}
    }
    else if(path==='media/analysis' && ['GET','POST'].includes(method)) {
      const params=method==='GET'?Object.fromEntries(url.searchParams):body
      const file=await files.descriptor(projectId,params.path)
      if(!file.path)throw studioError('INVALID_MEDIA','请先保存本地视频素材。',422)
      send(await this.studio.desk.mediaImports.analysis.request(file.path,params,{retry:params.retry==='true',cancel:params.cancel===true}))
    }
    else if(path==='media/proxy' && method==='GET') {
      const file=await files.descriptor(projectId,url.searchParams.get('path'))
      if(!file.path)throw studioError('INVALID_MEDIA','请先保存本地视频素材。',422)
      const proxy=await this.studio.desk.mediaImports.proxies.request(file.path,{force:url.searchParams.get('force')==='true',retry:url.searchParams.get('retry')==='true'})
      send(proxy.original ? {...proxy,previewSrc:'/media-desk/v2/projects/'+encodeURIComponent(projectId)+'/canvas-api/workspaces/files/read?path='+encodeURIComponent(url.searchParams.get('path'))} : proxy)
    }
    else if(path.startsWith('assets/')) {
      const action=path.slice(7),methods={list:'GET',read:'GET',save:'PUT',mkdir:'POST',rename:'POST',remove:'DELETE'}
      if(methods[action]!==method)throw studioError('INVALID_METHOD','不支持的素材库操作。',405)
      const params=['GET','PUT'].includes(method) ? Object.fromEntries(url.searchParams) : body
      if(action==='save' && !(req.headers['content-type'] || '').startsWith('application/octet-stream'))throw studioError('INVALID_FILE','请发送文件原始内容。')
      const result=await canvasLibraryOperation(this.studio.legacy,action,params,body)
      if(action==='read') {
        res.setHeader('content-security-policy','sandbox');res.setHeader('x-content-type-options','nosniff');res.setHeader('cache-control','no-store')
        if(params.download==='true')res.setHeader('content-disposition',`attachment; filename*=UTF-8''${encodeURIComponent(basename(params.path))}`)
        await sendFile(req,res,result.file,result.mimeType)
      } else send(result)
    }
    else if (path.startsWith('workspaces/files/')) {
      const action=path.slice('workspaces/files/'.length),params=['GET','HEAD'].includes(method) ? Object.fromEntries(url.searchParams) : body
      if (action === 'list') {await files.syncDirectory(projectId,params.path);send({directory:files.directory(projectId),empty:!files.list(projectId).length,entries:files.list(projectId,params.path)})}
      else if (action === 'read') {
        const file=await files.descriptor(projectId,params.path)
        res.setHeader('x-studio-revision',file.revision)
        if (params.snapshot === 'true') {
          if(file.size>32*1024*1024)throw studioError('TEXT_TOO_LARGE','文本快照超过 32 MB。',413)
          send({text:(file.body || await readFile(file.path)).toString('utf8'),revision:file.revision,encoding:'utf-8'})
        } else if(file.path)await sendFile(req,res,file.path,file.mimeType)
        else {res.writeHead(200,{'content-type':file.mimeType,'cache-control':'no-store'});res.end(file.body)}
      } else if (action === 'write' && method === 'PUT') {
        const path=files.path(url.searchParams.get('path')),expectedRevision=url.searchParams.get('expectedRevision') ?? undefined
        if(path.endsWith('.json') && expectedRevision === undefined && files.db.prepare('SELECT path FROM studio_canvas_files WHERE project_id=? AND path=?').get(projectId,path))throw studioError('REVISION_REQUIRED','请先读取文件的版本，再保存修改。',409)
        const options={exclusive:url.searchParams.get('exclusive') === 'true',expectedRevision}
        send(await (body===req ? files.writeStream(projectId,path,req,options) : files.write(projectId,path,body,options)))
      }
      else if(action==='importMedia' && method==='POST') {
        const name=/^media-desk\/files\/([\w.-]+)$/.exec(params.src || '')?.[1]
        if(!name)throw studioError('INVALID_MEDIA','请选择已导入的本地素材。',422)
        send(await files.writeStream(projectId,params.path,null,{exclusive:params.exclusive===true,sourceFile:join(this.studio.legacy.filesDir,name)}))
      }
      else if (action === 'mkdir') {await files.mkdir(projectId,params.path);send({})}
      else if (action === 'remove') {await files.remove(projectId,params.path,params.recursive);send({})}
      else if (action === 'copy' || action === 'rename') {await files.copy(projectId,params.path,params.target,action === 'rename');send({})}
      else if (action === 'reveal') send({path:files.directory(projectId)})
      else if(action === 'importImage') {
        let bytes,type
        const local=this.workspace.localFilePath(params.url)
        if(local){bytes=await readFile(local);type=extname(local).toLowerCase() === '.webp' ? 'image/webp' : /\.jpe?g$/i.test(local) ? 'image/jpeg' : 'image/png'}
        else if(/^data:image\/(png|jpeg|webp);base64,[A-Za-z\d+/=]+$/.test(params.url || '')) {const match=/^data:([^;]+);base64,(.*)$/.exec(params.url);type=match[1];bytes=Buffer.from(match[2],'base64')}
        else {
          const target=await assertPublicUrl(params.url)
          const response=await fetch(target,{redirect:'error',signal:AbortSignal.timeout(30000)})
          type=(response.headers.get('content-type') || '').split(';')[0]
          if(!response.ok || !['image/png','image/jpeg','image/webp'].includes(type))throw studioError('INVALID_IMAGE','该链接没有返回可导入图片。',422)
          const chunks=[];let size=0
          for await(const chunk of response.body){size+=chunk.length;if(size>25*1024*1024)throw studioError('FILE_TOO_LARGE','图片超过 25 MB。',413);chunks.push(chunk)}
          bytes=Buffer.concat(chunks)
        }
        if(!bytes?.length || bytes.length>25*1024*1024)throw studioError('INVALID_IMAGE','图片为空或超过 25 MB。',422)
        const path=`assets/imported/${randomUUID()}.${type === 'image/jpeg' ? 'jpg' : type.split('/')[1]}`
        await files.write(projectId,path,bytes,{exclusive:true});send({path,mimeType:type})
      }
      else if(action === 'export' && method === 'GET') {
        const zip=new ZipFile()
        const rows=files.db.prepare("SELECT path FROM studio_canvas_files WHERE project_id=? AND kind='file' ORDER BY path").all(projectId)
        for(const row of rows){const file=await files.descriptor(projectId,row.path);if(file.path)zip.addFile(file.path,files.path(row.path));else zip.addBuffer(file.body,files.path(row.path))}
        res.writeHead(200,{'content-type':'application/zip','content-disposition':'attachment; filename="creation-project.zip"','cache-control':'no-store'})
        zip.outputStream.on('error',error => res.destroy(error));zip.outputStream.pipe(res);zip.end()
      }
      else throw studioError('UNSUPPORTED_FILE_OPERATION','请使用工作台素材导入或交付导出。',422)
    } else if (path.startsWith('agent')) throw studioError('HARNESS_REQUIRED','创作指令请交给工作台中的 Harness 助手。',409)
    else throw studioError('UNKNOWN_CANVAS_API',`画布接口未接入：${path}`,404)
  }
}
