import { runRelayModel } from '../relay-models.js'
import { registerDirectorTools } from './director-tools.js'
import { assertModelCandidate } from './model-alternatives.js'
import { importReferenceVideo } from './reference-video.js'
import { promptPage } from '../prompt-document.js'
import { randomUUID } from 'node:crypto'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { ToolExecutionPipeline } from '@deepseek-ai/dsh-tools/pipeline'
import { studioExecutionContext,bindStudioExecution } from './agent-context.js'
import { studioError,fingerprint } from './repository.js'
import { CREATIVE_METHODS,readCreativeMethod } from './skills.js'
import { DIRECTOR_TASK_TYPES, selectDirectorWorkflow } from './director-skills.js'
import { matchSkill } from './skill-library.js'
import { isReadOnlyCanvasTool } from './canvas-tool-policy.js'
import { activeGenerationNodeIds, partitionGenerationShots } from './generation-dependencies.js'

const object = {type:'object',additionalProperties:true}
const text = description => ({type:'string',description})

export function registerStudioTools(ctx,service,{publish=true}={}) {
  const repository=service.repository
  let pipeline
  service.creativeTools = new Map()
  function register(name,description,parameters,handler) {
    const tool = defineTool({name:`studio_${name}`,description,parameters,timeoutMs:300_000,
      output:{schema:object,render:(_args,value) => [{type:'text',text:JSON.stringify(value)}]},
      async execute(args,run) {
        const scope=studioExecutionContext(run)
        if (!scope || scope.runtime !== service.runtime) throw studioError('PROJECT_SCOPE','请从项目创作工作台发起操作。',403)
        run.signal.throwIfAborted()
        return handler(scope.projectId,args,run,scope)
      }})
    service.creativeTools.set(tool.name,tool)
    if (publish) ctx.tools.register(tool)
  }
  registerDirectorTools(register,service)
  register('content','为用户把已完成作品写成可编辑的发布草稿并直接入库。inspect 读取作品事实；save 保存你写好的标题、正文、标签及固定成品版本，重复入库保留人工修改；list/read/update 管理本项目草稿，update 必须带 baseRevision。仅保存内容，不提交社交平台。',{
    action:{type:'string',enum:['inspect','save','list','read','update'],required:true},
    canvasId:text('来源画布'),nodeId:text('已完成作品节点'),resourceId:text('固定作品资源'),versionId:text('固定版本'),
    itemId:text('内容库条目 ID'),title:text('自然、准确的发布标题'),body:text('完整发布正文'),tags:{type:'array',items:{type:'string'}},baseRevision:{type:'integer'},
  },async(id,args)=>{
    if(args.action === 'list')return {items:await service.content.list(id)}
    if(args.action === 'read')return {item:await service.content.read(id,args.itemId)}
    if(args.action === 'inspect')return service.content.inspect(id,args)
    return args.action === 'update' ? service.content.update(id,args) : service.content.save(id,args)
  })
  register('project','读取当前创作项目、作品、素材、任务、收费确认与模型清单。',{},async (id,_args,_run,scope) => {
    const project=await service.project(id)
    const thread=scope.input?.threadId || 'main'
    const {artifacts:projectArtifacts,...projectData}=project
    const models={}
    for(const [kind,adapter] of Object.entries({image:service.desk.imageAdapter,video:service.desk.video?.adapter,audio:service.desk.audioAdapter})) {
      models[kind]=(await (adapter?.listCanvas?.() || adapter?.list?.()) || []).map(({id,label,unavailableReason,mode,videoRatios,durationResolutionMap,audio})=>({id,label,unavailableReason,mode,videoRatios,durationResolutionMap,audio}))
    }
    return {canvasId:scope.input?.canvasId,selectedModels:scope.input?.mediaSelection || {},modelCandidates:scope.input?.mediaCandidates || {},models,analysisModels:Object.entries(service.desk.activeCatalog?.()?.modelDetails || {}).filter(([,row])=>['embedding','rerank','ocr','asr'].includes(row.category)).map(([id,row])=>({id,category:row.category,inputs:row.inputs})),
      selection:scope.input?.selectedNodeIds || [],selectedNodes:scope.input?.canvasSelection || [],resourceReferences:scope.input?.resourceReferences || [],
      turnMaterials:(scope.input?.materials || []).map(({id,kind,title,canvasId,nodeId})=>({materialId:id,kind,title,canvasId,nodeId})),
      ...projectData,creativePlans:service.director?.context(id,thread) || [],runs:(project.runs || []).filter(row=>row.threadId === thread).map(({id,status,createdAt})=>({id,status,createdAt})),
      approvals:(project.approvals || []).filter(row=>!row.runId || row.threadId === thread),
      delegations:(project.delegations || []).filter(row=>repository.ownsThreadRun(id,thread,row.runId)),
    }
  })
  register('request_document','分页读取本轮用户消息原文。offset 从 0 开始，使用返回的 nextOffset 读取下一页，null 表示全文结束。',{
    offset:{type:'integer'},
  },async (_id,args,_run,scope) => promptPage(scope.input?.message || '',args.offset))
  register('analysis','调用当前账号的 Embedding/Rerank/OCR/ASR 模型。model 必须来自本轮该类别候选；失败后可选择另一候选申请新的费用确认。素材 materialId 来自 studio_project 的 turnMaterials 或项目素材。',{
    category:{type:'string',enum:['embedding','rerank','ocr','asr'],required:true},model:{...text('目录中的实际模型 ID'),required:true},args:{...object,required:true},
  },async(id,args,run,scope)=>{
    assertModelCandidate(service,scope.runId,args.category,args.model)
    const account=service.desk.activeCatalog?.()
    if(account?.modelDetails?.[args.model]?.category !== args.category)throw studioError('MODEL_UNAVAILABLE','请重新选择当前账号中的分析模型。',409)
    const item=(await service.project(id)).item
    const rows=[...new Map([...(item?.materials || []),...(scope.input.materials || [])].map(row=>[row.id,row])).values()]
    return runRelayModel({store:service.legacy,account,category:args.category,model:args.model,args:args.args,rows,signal:run.signal,
      request:input=>service.desk.relayRequest({...input,beforeRequest:()=>scope.runtime.beforeChargedDispatch(scope,run.callId)})})
  })
  register('reference_video','下载一条公开参考视频，用本地 FFmpeg 截取指定秒段并存入当前项目素材库。返回经 FFprobe 核对的原片和片段信息，以及供剪辑或画面分析使用的资源版本。', {
    url:{type:'string',required:true,description:'B 站、抖音的作品链接或短链，或 HTTPS MP4/MOV/WebM 文件直链'},
    startSeconds:{type:'number',description:'起点，默认 0 秒'},endSeconds:{type:'number',description:'终点，默认原片结束'},
    mute:{type:'boolean',description:'移除音轨，默认保留原音'},
  },(id,args,run,scope)=>importReferenceVideo(service,id,args,scope.runId,run.signal))
  register('skill','按创作类型和需求匹配 Varg 技能。read 按需读取正文，documents 按页列出附带资料。技能来自中转站或本地缓存，方法应用到当前项目的工具与模型。保留用户选择的技能与现有收费授权。',{
    action:{type:'string',enum:['list','read','route','documents'],required:true},id:text('目录中的技能 ID，可指定用于路由的技能'),query:text('按名称、类别或描述搜索'),category:text('可选，目录返回的 category'),offset:{type:'integer'},limit:{type:'integer'},path:text('SKILL.md 或 documents 中的精确路径'),request:text('本次完整创作需求'),type:{type:'string',enum:DIRECTOR_TASK_TYPES},
  },async(_id,args,_run,scope)=>{
    const library=service.desk?.skillLibrary
    const entries=library ? await library.catalogue() : CREATIVE_METHODS.filter(row=>row.source === 'varg')
    if(args.action === 'read')return readCreativeMethod(library,args.id,args)
    const offset = Math.max(0,args.offset || 0)
    const limit = Math.max(1,Math.min(24,args.limit ?? 16))
    if (args.action === 'documents') {
      const entry=entries.find(row=>row.id===args.id)
      if (!entry) throw studioError('SKILL_NOT_FOUND','找不到该创作技能，请先查询技能目录。',404)
      const documents=entry.documents.slice(offset,offset+limit).map(({path,chars})=>({path,chars}))
      return {documents,total:entry.documents.length,offset,nextOffset:offset+documents.length<entry.documents.length ? offset+documents.length : null}
    }
    if(args.action === 'route') {
      if(!args.request?.trim())throw studioError('INVALID_CREATIVE_REQUEST','请提供要匹配的创作需求。',422)
      const lookup=id=>entries.find(skill=>skill.id === id)
      const kind=['product-packaging','product-showcase','asset-design'].includes(args.type) ? 'image'
        : args.type === 'web-motion' ? 'web' : args.type ? 'video' : undefined
      const skillId=args.id || matchSkill(entries,args.request,{kind,type:args.type})[0]?.id
      const workflow=selectDirectorWorkflow(args.request,{type:args.type,skillId,input:scope.input,lookup})
      return {workflow,...(workflow && {skills:workflow.skillIds.map(id=>{
        const {label,description,category,kind,documents}=lookup(id)
        return {id,label,description,category,kind,documentCount:documents.length,documents:documents.slice(0,12).map(({path,chars})=>({path,chars}))}
      })})}
    }
    const terms = (args.query || '').toLowerCase().trim().split(/\s+/).filter(Boolean)
    const matching = entries.filter(skill=>{
      if (args.category && skill.category !== args.category) return false
      const text = [skill.id,skill.label,skill.description,skill.category,...(skill.keywords || [])].join(' ').toLowerCase()
      return terms.every(term=>text.includes(term))
    })
    const skills = matching.slice(offset,offset+limit).map(({id,label,description,category,kind,source,documents})=>({id,label,description,category,kind,source,documentCount:documents.length}))
    return {skills,total:matching.length,offset,nextOffset:offset+skills.length<matching.length ? offset+skills.length : null}
  })
  register('delegate','把明确的一个创作阶段交给项目内的专业创作角色。explore/plan 只读；media 制作指定阶段；codegen 保存网页/UI；critic 只看指定版本实际画面，须逐次确认费用。不得嵌套。resources 必须指定固定版本；超过六页需通过 pageIds 明确范围。',{
    action:{type:'string',enum:['run','list'],required:true},role:{type:'string',enum:['explore','plan','media','critic','codegen']},objective:text('本阶段完整目标、约束与交付要求'),facts:text('已核实的事实与用户限制'),
    skills:{type:'array',items:{type:'string'}},resources:{type:'array',items:{type:'object',additionalProperties:false,properties:{resourceId:{type:'string',required:true},versionId:{type:'string',required:true}}}},pageIds:{type:'array',items:{type:'string'}},frameTimes:{type:'array',items:{type:'number'},description:'视频采样秒数，每次最多 6 帧；省略时只看三个采样帧，不能代替完整视频审查'},
  },async(id,args,run,scope)=>args.action === 'list' ? {delegations:service.team.list(id).filter(row=>repository.ownsThreadRun(id,scope.input?.threadId,row.runId))} : service.team.delegate(id,args,run,scope))
  register('web','保存可编辑网页/UI 作品。html 为页面内容，css/js 分开保存；预览在隔离 iframe 中运行，不能访问宿主，CSP 限制外部脚本、fetch 和表单。图片通过 assets 的固定资源版本引用，代码中使用 studio-resource://resourceId/versionId。update/append 必须有 baseRevision；append 只追加提供的 html/css/js 字符串。export 返回独立 HTML 文件；preview 返回实际预览内容。',{
    action:{type:'string',enum:['list','read','create','update','append','preview','export'],required:true},documentId:text('网页作品 ID'),title:text('标题'),html:text('HTML 内容'),css:text('CSS'),js:text('JavaScript'),baseRevision:{type:'integer'},
    viewport:{type:'object',additionalProperties:false,description:'作品设计视口，以 CSS 像素指定宽高；手机、横屏及自定义尺寸均适用。',properties:{width:{type:'integer',required:true},height:{type:'integer',required:true}}},
    assets:{type:'array',items:{type:'object',additionalProperties:false,properties:{resourceId:{type:'string',required:true},versionId:{type:'string',required:true}}}},
  },async(id,args)=>{
    if(args.action === 'list')return {documents:service.web.nodes(id)}
    if(args.action === 'read')return {document:service.web.read(id,args.documentId)}
    if(args.action === 'preview')return {html:await service.web.preview(id,service.web.read(id,args.documentId))}
    if(args.action === 'export')return service.web.export(id,args.documentId)
    if(args.action === 'append'){
      const old=service.web.read(id,args.documentId)
      args={...args,html:old.html+(args.html || ''),css:old.css+(args.css || ''),js:old.js+(args.js || '')}
    }
    const document=service.web.save(id,{...args,id:['update','append'].includes(args.action) ? args.documentId : undefined})
    return {document,artifacts:[service.web.capture(id,document)]}
  })
  register('document','海报/PPT 作品工具。append_pages 追加 content.pages，patch_elements 仅修改 content={pageId,elements:[{id,修改字段}]}。create/update 接受 content={pages:[{id,width,height,background,notes,elements:[{id,type:text|image|shape|table,x,y,width,height,text?,fontSize?,fill?,src?,rows?}]}]}。update 必须带 baseRevision；export 支持 pptx/pdf/png/svg。',{
    action:{type:'string',enum:['list','read','create','update','append_pages','patch_elements','undo','redo','export'],required:true},documentId:text('作品 ID'),kind:{type:'string',enum:['poster','presentation']},title:text('标题'),content:object,
    baseRevision:{type:'integer'},format:{type:'string',enum:['pptx','pdf','png','svg']},
  },async (id,args,run) => {
    if (args.action === 'list') return {documents:repository.documents(id)}
    if (args.action === 'read') {
      const document=repository.document(id,args.documentId)
      if (!document) throw studioError('DOCUMENT_NOT_FOUND','找不到作品。',404)
      return {document}
    }
    if(args.action === 'append_pages'){
      const old=repository.document(id,args.documentId)
      if(!old)throw studioError('DOCUMENT_NOT_FOUND','找不到作品。',404)
      args={...args,action:'update',content:{...old.content,pages:[...old.content.pages,...(args.content?.pages || [])]}}
    }
    if(args.action === 'patch_elements'){
      const old=repository.document(id,args.documentId)
      if(!old)throw studioError('DOCUMENT_NOT_FOUND','找不到作品。',404)
      const changes=args.content?.elements || [],selection=studioExecutionContext(run).input?.resourceReferences?.find(ref=>ref.documentId===args.documentId)
      if(!args.content?.pageId || !changes.length || changes.some(row=>!row.id || selection?.elementIds?.length&&!selection.elementIds.includes(row.id)))throw studioError('ELEMENT_SCOPE','只能修改本次指定的页面元素。',409)
      const page=old.content.pages.find(page=>page.id===args.content.pageId)
      if(!page || changes.some(row=>!page.elements.some(element=>element.id===row.id)))throw studioError('ELEMENT_NOT_FOUND','选中元素已变化。',409)
      args={...args,action:'update',content:{...old.content,pages:old.content.pages.map(page=>page.id===args.content.pageId?{...page,elements:page.elements.map(element=>({...element,...changes.find(row=>row.id===element.id)}))}:page)}}
    }
    if (args.action === 'create' || args.action === 'update') {
      if (args.action === 'update' && !Number.isInteger(args.baseRevision)) throw studioError('REVISION_REQUIRED','请先读取作品并提供 baseRevision。',409)
      const document=await service.saveDocument(id,{...args,id:args.action === 'update' ? args.documentId : undefined})
      return {document,artifacts:[service.objects.document(id,document)]}
    }
    if (args.action === 'export') return service.export(id,args.documentId,args.format || 'pptx',run.signal)
    const document=repository.undoDocument(id,args.documentId,args.action === 'redo',args.baseRevision)
    repository.event(id,'document.changed',{document})
    return {document,artifacts:[service.objects.document(id,document)]}
  })
  register('resource','读取当前项目的统一作品与素材版本。list 返回资源身份；read 可指定 versionId 读取当时的内容快照和原素材，省略则读取当前版本。修改仍使用原文档、画布或时间线工具，保持原对象身份。',{
    action:{type:'string',enum:['list','read'],required:true},resourceId:text('资源 ID'),versionId:text('固定版本 ID'),offset:{type:'integer',description:'正文分页起点'},limit:{type:'integer',description:'正文分页长度，最多 8000 字'},
  },async (id,args)=>args.action === 'list' ? {resources:(await service.project(id)).resources} : {resource:await service.objects.text(id,args.resourceId,args.versionId,args.offset,args.limit)})
  register('composition','组织广告、短剧、海报、PPT、宣传视频作品。成员是带 role 的 resourceId/versionId 引用，不复制素材；修改作品须带 baseRevision。内容修订仍更新原资源，再明确选用新版本。',{
    action:{type:'string',enum:['list','read','create','update'],required:true},compositionId:text('作品 ID'),kind:{type:'string',enum:['advertisement','drama','poster','presentation','promo','web','collection']},title:text('作品名称'),attributes:object,
    members:{type:'array',items:{type:'object',additionalProperties:false,properties:{role:text('成员用途'),resourceId:{...text('资源 ID'),required:true},versionId:{...text('版本 ID'),required:true}}}},baseRevision:{type:'integer'},
  },async(id,args)=>{
    if(args.action === 'list')return {compositions:service.objects.compositions(id)}
    if(args.action === 'read')return {composition:service.objects.composition(id,args.compositionId)}
    const composition=service.objects.saveComposition(id,{...args,id:args.action === 'update' ? args.compositionId : undefined})
    return {composition,artifacts:composition.members.map(member=>({...service.objects.reference(id,member.resourceId,member.versionId),role:member.role}))}
  })
  register('canvas','读取或修改共享画布。read 返回节点、连线和 revision。apply 支持 add_node/update_node/delete_nodes/connect/disconnect/auto_layout，需 baseRevision。调用 native 前先 describe（name 可选）读取当前原生工具的精确参数；未知节点先 findCanvasNodes，getCanvasNodes/getNodeTools 必须提供 nodeIds。节点业务操作先 getNodeTools 获取实际函数定义。修改需 baseRevision，保留人工编辑和原生撤销。',{
    action:{type:'string',enum:['read','describe','apply','native'],required:true},ops:{type:'array',items:object},baseRevision:text('画布 revision，取自 action=read 的返回值；apply 与修改类 native 必填，放在顶层，不放进 args'),nodeIds:{type:'array',items:{type:'string'}},offset:{type:'integer'},limit:{type:'integer'},requestId:text('幂等请求编号'),name:text('原画布工具名'),args:object,
  },async (id,args,run,scope) => {
    if(args.action==='read'){
      const graph=await service.readCanvas(id,scope.input?.canvasId,run.signal,scope.input?.connectionId)
      const filtered=args.nodeIds?.length?(graph.nodes || []).filter(row=>args.nodeIds.includes(row.id)):(graph.nodes || [])
      const offset=Math.max(0,args.offset || 0),limit=Math.max(1,Math.min(100,args.limit || 40)),nodes=filtered.slice(offset,offset+limit),ids=new Set(nodes.map(row=>row.id))
      return {...graph,nodes,edges:(graph.edges || []).filter(row=>ids.has(row.source)||ids.has(row.target)),total:filtered.length,nextOffset:offset+nodes.length<filtered.length?offset+nodes.length:null}
    }
    if (args.action === 'apply') {
      const result=await service.applyCanvas(id,{...args,requestId:args.requestId || run.callId,canvasId:scope.input?.canvasId,connectionId:scope.input?.connectionId},run.signal)
      return {revision:result.graph?.revision || result.revision,canvasId:result.graph?.canvasId,receipts:result.receipts,createdNodeIds:(result.receipts || []).filter(row=>row.op==='add_node').map(row=>row.nodeId),artifacts:result.artifacts}
    }
    const allowed=new Set(['getCanvas','getCanvasNodes','getCanvasEdges','findCanvasNodes','getNodeTools','addNode','nodeTools','connectNodes','disconnectEdges','deleteNodes','moveNodes','renameNodes','selectionAction','fitCanvas','arrangeCanvas','addCanvas','switchCanvas','workflowTemplateSnapshot','workflowChainSnapshot','insertWorkflowTemplate'])
    if(args.action === 'describe') {
      if(args.name && !allowed.has(args.name))throw studioError('INVALID_TOOL','不支持的画布工具。')
      const target=await service.desk.toonflow.canvasTarget(id,scope.input?.canvasId,run.signal,scope.input?.connectionId)
      const result=await service.desk.toonflow.call('studio:describe',{names:args.name ? [args.name] : [...allowed]},target,{signal:run.signal})
      return result.details
    }
    if (!allowed.has(args.name)) throw studioError('INVALID_TOOL','不支持的画布工具。')
    const target=await service.desk.toonflow.canvasTarget(id,scope.input?.canvasId,run.signal,scope.input?.connectionId)
    // Models often nest baseRevision inside the native args. Accept either
    // location and keep it out of the native call's own arguments.
    let {baseRevision:nestedRevision,...nativeArgs}=args.args || {}
    const baseRevision=typeof args.baseRevision === 'string' ? args.baseRevision : typeof nestedRevision === 'string' ? nestedRevision : undefined
    const readOnly=isReadOnlyCanvasTool(args.name,nativeArgs)
    if(args.name === 'nodeTools' && ['node:generateImage','node:generateVideo','node:generateAudio'].includes(nativeArgs.name))throw studioError('APPROVAL_REQUIRED','智能体生成媒体请使用 studio_generate 准备本次收费确认；画布生成按钮仅授权用户手动发起的请求。',409)
    if(!readOnly && !baseRevision)throw studioError('REVISION_REQUIRED','请先调用 studio_canvas(action="read") 读取画布，并把返回的 revision 作为顶层 baseRevision 传入（与 action、name、args 同级）。',409)
    if(args.name === 'nodeTools' && ['node:setVideo','node:setImage','node:setAudio'].includes(nativeArgs.name) && /^media-desk\/files\//.test(nativeArgs.args?.path || '')) {
      const asset=service.workspace.listAssets(id).find(row=>row.filePath === nativeArgs.args.path)
      if(!asset)throw studioError('ASSET_NOT_FOUND','找不到当前项目的素材，请从项目素材库重新选择。',404)
      const {path}=await service.canvasFiles.materializeAsset(id,asset.id)
      nativeArgs={...nativeArgs,args:{...nativeArgs.args,path}}
    }
    return readOnly ? await service.desk.toonflow.call(args.name,nativeArgs,target,{signal:run.signal}) || {} : service.checkedCanvas(id,{name:args.name,args:nativeArgs,baseRevision,requestId:args.requestId || run.callId},target,run.signal)
  })
  register('generate','为画布生成节点准备收费确认。单个节点用 nodeId/modelId，多镜头及上下游节点（如关键帧→视频）一起填入 shots。先恢复可查询的原任务。如果同一对话的原请求无法查询且没有产物，可直接为原节点准备带费用风险说明的重试确认。已经在执行的任务保留原编号，后续节点在上游回填后自动准备下一阶段确认。',{
    nodeId:text('单个生成节点 ID'),modelId:text('当前目录中的模型 ID'),
    shots:{type:'array',items:{type:'object',additionalProperties:false,properties:{
      nodeId:{...text('生成节点 ID'),required:true},modelId:{...text('当前目录中的模型 ID'),required:true},
    }}},
  },async (id,args,run,scope) => {
    const shots=args.shots || [{nodeId:args.nodeId,modelId:args.modelId}]
    if (!shots.length || shots.length > 50 || shots.some(shot=>!shot.nodeId || !shot.modelId) ||
        new Set(shots.map(shot=>shot.nodeId)).size !== shots.length || (args.shots && (args.nodeId || args.modelId))) {
      throw studioError('INVALID_ARGUMENT','请为每个镜头提供一个不同的节点编号与对应模型。')
    }
    const threadId=scope.input?.threadId || 'main'
    const recoveryApprovalId=scope.input?.recoveryApprovalId
    const automatic=scope.input?.generationRecovery
    if(automatic && shots.some(shot=>!automatic.some(row=>row.nodeId===shot.nodeId)))
      throw studioError('TASK_SCOPE','本次自动恢复只处理原批次仍缺失的节点。',409)
    const recoveryTask=recoveryApprovalId && service.conversationGeneration(id,threadId,recoveryApprovalId)
    const recoveryNode=recoveryTask?.request.nativeInput?.nodeId || recoveryTask?.nodeId
    if(recoveryTask && shots.some(shot=>shot.nodeId !== recoveryNode))
      throw studioError('TASK_SCOPE','本次恢复仅处理对话卡片绑定的原生成节点。',409)
    await service.recoverGenerations?.(id,{nodeIds:shots.map(shot=>shot.nodeId),threadId})
    if(recoveryTask) {
      const original=service.conversationGeneration(id,threadId,recoveryApprovalId)
      const job=original.request.replacedByJobId ? service.workspace.getJob(original.request.replacedByJobId) || original : original
      if(job.id !== original.id || job.outputAssetId || job.request.providerTaskId || job.status !== 'unknown')
        return {status:job.status === 'completed' ? 'reused' : 'tracking',tracking:[{nodeId:recoveryNode,
          jobId:job.id,status:job.status,assetId:job.outputAssetId,approvalId:job.request.approvalId}]}
    }
    const priorCheckpoint=repository.getRun(scope.runId)?.checkpoint || {}
    const priorDeferred=(priorCheckpoint.deferredGenerations || []).filter(row=>!shots.some(shot=>shot.nodeId === row.nodeId))
    const needsNative=shots.some(shot=>!service.workspace.getNode?.(shot.nodeId))
    const nativeGraph=needsNative && typeof service.readCanvas === 'function'
      ? await service.readCanvas(id,scope.input?.canvasId,run.signal,scope.input?.connectionId,Boolean(recoveryTask))
      : null
    const engineGraph=service.desk?.canvasEngine?.getGraph?.(id)
    const graph=nativeGraph && engineGraph?.nodes?.length
      ? {canvasId:nativeGraph.canvasId,nodes:[...nativeGraph.nodes,...engineGraph.nodes.filter(n=>!nativeGraph.nodes.some(m=>m.id===n.id))],edges:[...(nativeGraph.edges || []),...(engineGraph.edges || [])]}
      : nativeGraph || engineGraph || null
    const activeIds=activeGenerationNodeIds(service,id)
    const combined=partitionGenerationShots([...priorDeferred.map(row=>({nodeId:row.nodeId,modelId:row.modelId})),...shots],graph,activeIds)
    const requestedIds=new Set(shots.map(shot=>shot.nodeId))
    const reused=automatic ? combined.ready.filter(shot=>requestedIds.has(shot.nodeId) &&
      service.workspace.generationJobsForNode(id,shot.nodeId).some(job=>job.status==='completed' && job.outputAssetId &&
        [scope.input.continuationRootId,scope.runId].includes(job.request.runId))) : []
    const ready=combined.ready.filter(shot=>requestedIds.has(shot.nodeId) && !reused.includes(shot))
    const unmet=combined.unmet.filter(row=>requestedIds.has(row.shot.nodeId))
    if(shots.length === 1 && unmet.length === 1)throw studioError(unmet[0].code,unmet[0].message,422)
    const approvals=[],tracking=[],issues=unmet.map(row=>({nodeId:row.shot.nodeId,code:row.code,message:row.message})),failedIds=new Set(unmet.map(row=>row.shot.nodeId))
    const canvasId=nativeGraph?.canvasId || scope.input?.canvasId
    for (const shot of ready) {
      run.signal.throwIfAborted()
      service.runtime.beforePaidRequest(scope)
      try {
        const existing=repository.approvals(id).find(row=>row.runId === scope.runId && row.status === 'pending' &&
          (row.binding.nativeInput?.nodeId || row.binding.nodeId) === shot.nodeId &&
          [row.binding.modelId,row.binding.nativeInput?.modelId].includes(shot.modelId))
        if (!existing && activeIds.has(shot.nodeId)) {
          const original=service.workspace.generationJobsForNode?.(id,shot.nodeId).find(job=>
            ['awaiting_approval','queued','submitting','processing','waiting','checking'].includes(job.status) && job.request.runId &&
            repository.ownsThreadRun?.(id,threadId,job.request.runId))
          if(original) {
            tracking.push({nodeId:shot.nodeId,jobId:original.id,status:original.status,approvalId:original.request.approvalId})
            continue
          }
        }
        const approval=existing || await service.generate(id,{...shot,runId:scope.runId,canvasId,connectionId:scope.input?.connectionId})
        if (!approval?.id) throw studioError('PREPARATION_PENDING','请核对原节点的生成准备状态。')
        approvals.push(approval)
      } catch (error) {
        if(shots.length === 1 || run.signal.aborted)throw error
        failedIds.add(shot.nodeId)
        issues.push({nodeId:shot.nodeId,code:error.code,message:error.message})
      }
    }
    const validDeferred=combined.deferred.filter(row=>!row.waitingFor.some(dep=>failedIds.has(dep)))
    const checkpoint=repository.getRun(scope.runId)?.checkpoint || {}
    const pendingApprovals=repository.approvals(id).filter(row=>row.runId === scope.runId && row.status === 'pending')
    const pendingIds=pendingApprovals.map(row=>row.id)
    const approvedNodeIds=new Set(pendingApprovals.map(row=>row.binding?.nativeInput?.nodeId || row.binding?.nodeId).filter(Boolean))
    const nextDeferred=validDeferred
      .filter(row=>!approvedNodeIds.has(row.shot.nodeId))
      .map(row=>{
        const old=priorDeferred.find(prev=>prev.nodeId === row.shot.nodeId)
        return {nodeId:row.shot.nodeId,modelId:row.shot.modelId,canvasId:old?.canvasId || canvasId,connectionId:scope.input?.connectionId || old?.connectionId,waitingFor:row.waitingFor}
      })
    if (!approvals.length && !pendingIds.length && !nextDeferred.length) {
      if(tracking.length || reused.length)return {status:tracking.length ? 'tracking' : 'reused',tracking,reused,issues}
      throw studioError('GENERATION_PREPARATION_FAILED',issues.map(row=>row.nodeId+'：'+row.message).join('；'),422)
    }
    const remaining=(checkpoint.generationIssues || []).filter(issue=>!shots.some(shot=>shot.nodeId === issue.nodeId))
    const status=pendingIds.length ? 'awaiting_approval' : 'awaiting_generation'
    repository.updateRun(scope.runId,{status,checkpoint:{...checkpoint,approvalId:pendingIds[0] || checkpoint.approvalId,approvalIds:pendingIds,deferredGenerations:nextDeferred,generationIssues:[...remaining,...issues]}})
    run.concludeTurn()
    return {status,approval:approvals[0] || pendingApprovals[0] || null,approvals,deferred:nextDeferred,tracking,issues}
  })
  register('motion','将当前海报/PPT 的指定版本渲染为广告或宣传动效视频。使用本地 HyperFrames 渲染器，不调用收费生成模型。原页面仍可编辑；每页淡入与切换，render 返回任务，status 查询实际产物与校验结果。',{
    action:{type:'string',enum:['render','status','cancel'],required:true},documentId:text('主视觉/幻灯片作品编号'),baseRevision:{type:'integer'},pageSeconds:{type:'number'},fps:{type:'integer'},requestId:text('渲染任务 UUID'),
  },async (id,args,_run,scope) => args.action === 'render' ? {job:service.motion.start(id,{...args,runId:scope.runId})} : args.action === 'cancel' ? {job:service.motion.cancel(id,args.requestId)} : {jobs:args.requestId ? [service.motion.get(id,args.requestId)] : service.motion.list(id)})
  register('wait_approval','收费操作准备完成后暂停当前 Harness 轮次，等待用户确认。',{},async (id,_args,run) => {
    const approvals=repository.approvals(id).filter(row => row.status === 'pending' && row.runId === studioExecutionContext(run).runId)
    if(!approvals.length)throw studioError('APPROVAL_NOT_FOUND','当前没有等待确认的操作。',409)
    run.concludeTurn()
    return {status:'awaiting_approval',approvals}
  })
  register('workflow','读取或运行当前项目的 ComfyUI 工作流。先 describe 读取精确字段；start 的每次提交均需要收费确认，复查任务使用 status，禁止用新编号重复提交未决任务。',{
    action:{type:'string',enum:['list','describe','start','status'],required:true},workflowId:text('目录中的工作流编号'),inputs:object,requestId:text('原任务编号，start 可省略'),nodeId:text('关联当前画布节点'),
  },async (id,args,run,scope) => {
    const workflows=service.desk.workflows
    if(args.action === 'list')return workflows.list()
    if(args.action === 'describe')return workflows.describe(args.workflowId,run.signal)
    if(args.action === 'status') {
      const {item}=await service.project(id)
      const task=item.workflowRuns?.find(row => row.requestId === args.requestId)
      if(!task)throw studioError('TASK_NOT_FOUND','找不到当前项目的原工作流任务。',404)
      return {task}
    }
    const approvalId=scope.dispatches?.get(run.callId)?.approvalId
    if(!approvalId)throw studioError('APPROVAL_REQUIRED','请先确认这次工作流提交。',409)
    return workflows.start({id,workflowId:args.workflowId,inputs:args.inputs || {},requestId:args.requestId || randomUUID(),canvasId:scope.input?.canvasId,nodeId:args.nodeId,studioRunId:scope.runId},[],undefined,run.signal,service.workflowGuard(id,approvalId,scope,run.callId))
  })
  register('inspect','检查项目产物或执行受控本地修复。layout 需 documentId/baseRevision；reindex_assets 重建项目素材索引；transcode_media 为 assetId 生成兼容副本；clear_render_cache 重建指定 jobId 的本地渲染缓存；recover_jobs 自动核对当前对话原任务，可用 nodeIds 指定镜头；restart_renderer 重启当前项目画布。',{
    action:{type:'string',enum:['check','repair']},documentId:text('作品 ID'),webDocumentId:text('网页作品 ID；检查脚本语法和固定素材，不替代实际交互/视觉核验'),nodeIds:{type:'array',items:{type:'string'}},timelineId:text('剪辑工程 ID'),
    repair:{type:'string',description:'stop_waiting 仅在用户要求跳过指定镜头时停止本地追踪，需 nodeIds',enum:['layout','recover_jobs','stop_waiting','restart_renderer','reindex_assets','transcode_media','clear_render_cache']},baseRevision:{type:'integer'},assetId:text('当前项目素材编号'),jobId:text('当前项目本地渲染任务 UUID'),
  },async (id,args,run,scope) => args.action === 'repair' ? service.repair(id,{...args,action:args.repair,threadId:scope.input?.threadId || 'main',
    canvasId:scope.input?.canvasId,connectionId:scope.input?.connectionId},run.signal) : service.inspect(id,args,run.signal))
  register('timeline','后台组接并导出成片。deliver 不依赖浏览器编辑器，按 shots 顺序本地合成 MP4 和可编辑 OTIO 时间线，保留原素材；audio 可添加音乐或配音。不自动进入剪辑页面。native/export 失败时先读取实际素材，再用 deliver 切换本地方法，不重复生成镜头。所有时间必须是 JSON 数字，0 和小数均有效。list/read 返回 FreeCut 工程；create 默认后台装配；native 使用 inspectTimeline/previewTimeline/editTimeline 原语；export 的 args={groupId,revision?,requestId?,exportOptions?}，工程包 format=freecut/otioz。',{
    action:{type:'string',enum:['list','read','create','native','export','deliver'],required:true},timelineId:text('工程 ID'),nodeIds:{type:'array',items:{type:'string'}},title:text('工程标题'),args:object,
    shots:{type:'array',description:'按成片顺序排列；assetId 指向已完成的本地视频；可用本轮 completedGenerations 的 nodeId',items:{type:'object',additionalProperties:false,properties:{assetId:text('视频素材 ID'),nodeId:text('生成节点 ID'),sourceStart:{type:'number'},duration:{type:'number'}}}},
    audio:{type:'array',description:'音乐或配音；不指定时保留镜头原声。添加音轨时默认静音镜头原声，可显式 includeClipAudio',items:{type:'object',additionalProperties:false,properties:{assetId:{...text('项目音频素材 ID'),required:true},sourceStart:{type:'number'},at:{type:'number'},duration:{type:'number'},gain:{type:'number'}}}},
    duration:{type:'number',description:'可选成片目标秒数，仅裁切，不虚构画面'},fps:{type:'number'},width:{type:'integer'},height:{type:'integer'},includeClipAudio:{type:'boolean'},requestId:text('导出幂等编号；重试沿用此编号，改变剪辑方案需新编号'),open:{type:'boolean',description:'仅用户明确要求打开剪辑时为 true'},
  },async (id,args,run,scope) => {
    if (args.action === 'list') return {timelines:await service.timelines.list(id)}
    if (args.action === 'read') return {timeline:await service.timelines.read(id,args.timelineId)}
    if (args.action === 'create') return service.timelines.create(id,{...args,open:scope.input?.assemblyOnly?false:args.open,canvasId:scope.input?.canvasId,sourceAssets:scope.input?.completedGenerations || [],requestId:run.callId},run.signal)
    if(args.action === 'deliver'){
      const plan={...args.args,...args},requestId=plan.requestId || 'delivery-'+fingerprint([scope.runId,plan])
      return service.timelines.deliver(id,{...plan,requestId},scope.input || {},run.signal)
    }
    if(args.action === 'export')return service.timelines.export(id,{...args.args,requestId:args.args?.requestId || run.callId},scope.input || {},run.signal)
    return service.timelines.native(id,args.args || {},scope.input || {},run.signal)
  })
  register('execute_approved','执行用户已经确认的指定收费操作。仅接受有效且未使用的 approvalId；参数和输入版本由服务端锁定。',{
    approvalId:{...text('用户已确认的收费确认 ID'),required:true},
  },async (id,{approvalId},run,scope) => {
    const approval=repository.approval(id,approvalId)
    if (!approval || approval.status !== 'approved' || (approval.runId && approval.threadId !== (scope.input?.threadId || 'main'))) throw studioError('APPROVAL_REQUIRED','该收费操作尚未确认或已经使用。',409)
    if (approval.binding.type === 'node-generation') return service.executeGeneration(id,approvalId)
    if (approval.binding.type !== 'harness-tool') throw studioError('INVALID_APPROVAL','不支持的收费确认。')
    const previous=scope.approvedId
    scope.approvedId=approvalId
    let tools
    try {
      if (scope.invoke && service.creativeTools.has(approval.binding.tool)) {
        const result = await scope.invoke(approval.binding.tool,approval.binding.args)
        if (result.isError) throw studioError('APPROVED_TOOL_FAILED',result.error?.message || '操作未完成。',409)
        return {result:result.value}
      }
      if (scope.invoke) throw studioError('LEGACY_APPROVAL','这条确认使用旧版工具，请在画布重新核对生成参数。',409)
      pipeline ||= new ToolExecutionPipeline(ctx)
      tools=await ctx.tools.resolve({agent:run.agent,modelSelection:run.agent.model?.current?.() || run.agent.options,signal:run.signal})
      service.runtime.beforePaidRequest(scope)
      const callId=randomUUID(),release=bindStudioExecution({agent:run.agent,callId},scope)
      let result
      try {
        const prepared=await pipeline.prepare({name:approval.binding.tool,arguments:approval.binding.args,agent:run.agent,callId,rootCallId:run.rootCallId,parent:run.token,signal:run.signal,toolSet:tools})
        const outcome=prepared.kind === 'dispatch' ? await pipeline.dispatch(prepared.exec) : prepared
        result=await pipeline.complete(prepared.exec,outcome)
      }finally{release()}
      if (result.isError) throw studioError('APPROVED_TOOL_FAILED',result.error?.message || '已确认操作未完成。',502)
      for(const context of result.additionalContexts || [])run.deferContext(context)
      if(result.concludesTurn)run.concludeTurn()
      return {result:result.value,content:result.content}
    } finally { tools?.dispose?.(); scope.approvedId=previous }
  })
}
