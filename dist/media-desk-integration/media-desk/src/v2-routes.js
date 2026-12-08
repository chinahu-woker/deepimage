import { decideApprovalBatch } from './studio/batch-approvals.js'
import { WEB_PREVIEW_CSP } from './studio/web-preview.js'
import { renderDocumentSvg, documentPagesWithAssets } from './studio/exports.js'
import { localEditorRequest } from './studio/local-editor.js'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { studioStaticRoot } from './studio/static-assets.js'
import { studioError } from './studio/repository.js'
import { serveFreeCutAudio } from './freecut-audio.js'

const DIR=fileURLToPath(new URL('.',import.meta.url))
const MIME={'.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.html':'text/html; charset=utf-8','.woff2':'font/woff2','.wasm':'application/wasm','.svg':'image/svg+xml','.pptx':'application/vnd.openxmlformats-officedocument.presentationml.presentation','.pdf':'application/pdf'}
const json=(res,status,value) => {if (!res.destroyed && !res.writableEnded) {res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store'});res.end(JSON.stringify(value))}}

async function readBody(req,raw=false) {
  const chunks=[];let size=0
  for await (const chunk of req) {size+=chunk.length;if(size>100*1024*1024) throw studioError('BODY_TOO_LARGE','文件超过 100 MB。',413);chunks.push(chunk)}
  const body=Buffer.concat(chunks)
  if (raw) return body
  try {return body.length ? JSON.parse(body) : {}} catch {throw studioError('INVALID_JSON','请求不是有效的 JSON。')}
}

export async function routeUnifiedV2(ctx,desk,req,res,url,path,method,{sendFile} = {}) {
  if (!desk.studio) return false
  const studio=desk.studio,repository=studio.repository,workspace=desk.workspaceStore
  if (['GET','HEAD'].includes(method) && (path.startsWith('studio-canvas/') || /^freecut\//i.test(path))) {
    const canvas=path.startsWith('studio-canvas/')
    const root=await studioStaticRoot(canvas ? 'canvas' : 'freecut').catch(() => null)
    if (!root) {json(res,503,{error:'剪辑资源尚未构建，请运行 build:freecut。'});return true}
    const target=resolve(root,path.slice(canvas ? 14 : 8) || 'index.html')
    if (!target.startsWith(root+sep)) {json(res,400,{error:'资源路径无效。'});return true}
    if(/\.html$/.test(target) || canvas && /\/(?:canvas\.js|web\.css)$/.test(target))res.setHeader('cache-control','private, no-cache')
    await sendFile(req,res,target,MIME[extname(target)])
    return true
  }
  if (!path.startsWith('v2/')) return false
  try {
    // 与旧路由一致：写操作（包括收费确认、画布文件修改）仅工作区所有者可执行。
    if (!['GET','HEAD'].includes(method)) {
      const principal=ctx.get?.('connection')?.admit?.({headers:req.headers})?.peer?.principal
      if (principal?.kind !== 'owner') throw studioError('OWNER_REQUIRED','只有工作区所有者可以执行这项操作。',403)
    }
    if(studio.runtime.closed)throw studioError('RUNTIME_CLOSING','工作台正在关闭，项目进度已保留。',503)
    if(path === 'v2/content' && method === 'GET') {
      if(ctx.get?.('connection')?.admit?.({headers:req.headers})?.peer?.principal?.kind !== 'owner')throw studioError('OWNER_REQUIRED','内容库仅对工作区所有者开放。',403)
      json(res,200,{entries:await studio.content.list(null)});return true
    }
    if(path === 'v2/content/update' && method === 'POST') {
      const result=await studio.content.update(null,await readBody(req))
      json(res,200,{...result,state:await studio.legacy.read()});return true
    }
    if (path === 'v2/projects' && method === 'GET') {json(res,200,{projects:workspace.listProjects()});return true}
    const match=/^v2\/projects\/([^/]+)(?:\/(.*))?$/.exec(path)
    if (!match) throw studioError('NOT_FOUND','找不到项目接口。',404)
    const id=decodeURIComponent(match[1]),action=match[2] || ''
    if (!/^[\w-]{1,128}$/.test(id)) throw studioError('INVALID_PROJECT','项目编号无效。')
    if(action.startsWith('canvas-api/assets/') && ctx.get?.('connection')?.admit?.({headers:req.headers})?.peer?.principal?.kind!=='owner')throw studioError('OWNER_REQUIRED','素材库仅对工作区所有者开放。',403)
    // Canvas transport requests can arrive for every file and node during mount.
    // Check the same live item membership without hydrating all assets and chat history.
    const transport = action.startsWith('canvas/') || action.startsWith('canvas-api/') || action.endsWith('/frame') || action === 'events'
    let project, graph
    if (transport && studio.legacy.workspaceStorage) {
      const row = workspace.db.prepare(action === 'canvas/open'
        ? "SELECT json_extract(data_json,'$.videoProject.toonflow') AS graph FROM studio_item_state WHERE id=?"
        : 'SELECT 1 FROM studio_item_state WHERE id=?').get(id)
      if (!row) {
        if (workspace.db.prepare('SELECT 1 FROM studio_global_state WHERE id=1').get()) throw studioError('PROJECT_NOT_FOUND','找不到创作项目。',404)
        // The first request after an upgrade may itself need to import the legacy store.
        project = await studio.project(id)
        graph = project.item?.videoProject?.toonflow
      } else if (row.graph) graph = JSON.parse(row.graph)
    } else {
      project = await studio.project(id)
      graph = project.item?.videoProject?.toonflow
    }
    await studio.canvasFiles.migrate(id)
    if (method === 'GET' && !action) json(res,200,project)
    else if (method === 'POST' && action === 'content/source') json(res,200,await studio.content.inspect(id,await readBody(req)))
    else if (method === 'POST' && action === 'content/draft') {
      const input=await readBody(req)
      const inspected=await studio.content.inspect(id,input)
      const title=(typeof input.title === 'string' && input.title.trim()) || inspected.title || '未命名发布草稿'
      const body=(typeof input.body === 'string' && input.body.trim()) || inspected.text || inspected.prompt || title
      json(res,200,await studio.content.save(id,{resourceId:inspected.resourceId,versionId:inspected.versionId,title:title.slice(0,180),body:body.slice(0,40000),tags:Array.isArray(input.tags) ? input.tags : []}))
    }
    else if(action === 'freecut/audio/models' && method === 'GET')await serveFreeCutAudio(desk.toonflow,'/freecut-audio/models',req,res,(status,value)=>json(res,status,value))
    else if(method === 'POST' && /^freecut\/audio\/(?:speech|transcriptions)$/.test(action)) {
      const operationId=req.headers['x-studio-operation-id']
      await studio.editorMedia.prepare(id,{id:operationId,groupId:url.searchParams.get('groupId'),action:action.split('/').at(-1),contentType:req.headers['content-type'],body:await readBody(req,true)})
      await studio.editorMedia.response(id,operationId,res)
    }
    else if(/^freecut\/audio\/operations\/[a-f\d-]+$/.test(action)) {
      const operationId=action.split('/').at(-1)
      if(method === 'POST'){studio.editorMedia.cancel(id,operationId);json(res,200,{cancelled:true})}
      else await studio.editorMedia.response(id,operationId,res)
    }
    else if (method === 'POST' && action === 'canvas/open') {
      const files=studio.canvasFiles,directory=files.directory(id)
      let canvasId=graph?.canvasId
      if(!canvasId) {
        canvasId=files.list(id).find(row => row.type === 'file' && row.path.endsWith('.json'))?.path || '创作画布.json'
        if(!files.list(id).some(row => row.path === canvasId))await files.write(id,canvasId,JSON.stringify({toonflowCanvas:true,nodes:[],edges:[],viewport:{x:0,y:0,zoom:1}}),{exclusive:true})
      }
      if(graph && graph.directory !== directory)await studio.legacy.mutate('迁移项目目录',state => {
        const graph=state.items.find(row => row.id === id)?.videoProject?.toonflow
        if(graph)graph.directory=directory
      },{undoable:false})
      json(res,200,{...desk.toonflow.publicInfo(),directory,projectId:id,canvasId})
      // A pending media delivery must not hold the first canvas response. The
      // live canvas reconciles recovered results through the existing events.
      setImmediate(()=>{if(!studio.runtime.closed)void studio.deliveries.recover([id]).catch(error=>console.error('后台恢复画布结果失败：',error.message))})
    }
    else if (method === 'POST' && action === 'canvas/connect') {
      const body=await readBody(req)
      if (typeof body.connectionId !== 'string' || body.connectionId.length>100) throw studioError('INVALID_CONNECTION','画布连接无效。')
      const previous=desk.toonflow.channel.clients.get(body.connectionId)?.state
      const {state}=desk.toonflow.channel.connect(id,body.connectionId,body.state)
      if(state.ready && state.active !== false && (!previous?.ready || previous.active === false || previous.canvasId !== state.canvasId)){desk.resumeQueued?.(id);void studio.recoverApproved(id).catch(error=>console.error('恢复已确认任务失败：',error.message));void studio.resumeDeferredGenerations?.(id).catch(error=>console.error('恢复待衔接生成确认失败：',error.message))}
      json(res,200,{ok:true})
    } else if (method === 'POST' && action === 'canvas/reply') {desk.toonflow.channel.reply(id,await readBody(req));json(res,200,{ok:true})}
    else if (method === 'GET' && action === 'canvas/documents') json(res,200,{documents:studio.documentNodes(id,{inlinePreview:url.searchParams.get('preview')!=='frame'}),compositions:studio.objects.compositionNodes(id),webDocuments:studio.web.nodes(id)})
    else if (method === 'GET' && action === 'canvas/tools') {
      const target=await desk.toonflow.canvasTarget(id,url.searchParams.get('canvasId') || undefined)
      const name=url.searchParams.get('name')
      const {details}=await desk.toonflow.call('studio:describe',name ? {names:[name]} : {},target)
      json(res,200,details)
    }
    else if (method === 'POST' && action === 'canvas/documents') {const body=await readBody(req);studio.bindDocumentNodes(id,body.bindings);studio.objects.bindCompositions(id,body.compositionBindings);studio.web.bind(id,body.webBindings);json(res,200,{ok:true})}
    else if(action === 'canvas/history') {
      const client=desk.toonflow.channel.client(id)
      const path=client.state.canvasId
      if(method === 'GET')json(res,200,await studio.canvasFiles.versions(id,path))
      else {
        const body=await readBody(req)
        const target={projectId:id,canvasId:path,connectionId:client.id}
        await desk.toonflow.call('studio:flush',{},target)
        await studio.canvasFiles.restore(id,path,body.versionId,body.baseRevision)
        await desk.toonflow.channel.call(id,'studio:reload',{discardPending:true},target)
        json(res,200,await studio.canvasFiles.versions(id,path))
      }
    }
    else if (method === 'POST' && action === 'canvas/disconnect') {
      const body=await readBody(req),client=desk.toonflow.channel.clients.get(body.connectionId)
      if (client?.projectId === id) desk.toonflow.channel.disconnect(body.connectionId)
      json(res,200,{ok:true})
    } else if (action.startsWith('canvas-api/')) {
      const filePath=url.searchParams.get('path') || ''
      const editorMedia=method==='PUT' && (action==='canvas-api/workspaces/files/write' || action==='canvas-api/assets/save') &&
        !/\.(?:json|md|txt|srt)$/i.test(filePath) && (req.headers['content-type'] || '').startsWith('application/octet-stream')
      await studio.canvasApi.route(id,action.slice(11),method,editorMedia ? req : await readBody(req,method === 'PUT' && (action.endsWith('/write') || action==='canvas-api/assets/save') || action === 'canvas-api/media/preview'),url,req,res,sendFile)
    }
    else if (method === 'GET' && action === 'events') {
      res.writeHead(200,{'content-type':'text/event-stream; charset=utf-8','cache-control':'no-cache, no-transform',connection:'keep-alive','x-accel-buffering':'no'})
      const after=req.headers['last-event-id'] || url.searchParams.get('after')
      let cursor=after === 'now' ? repository.lastEventId(id) : Number(after || 0)
      const send=event => {
        if (res.destroyed || res.writableEnded || event.eventId && event.eventId <= cursor) return
        if (event.eventId) cursor=event.eventId
        res.write(`${event.eventId ? `id: ${event.eventId}\n` : ''}event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`)
      }
      // Replay persisted events before subscribing; both run synchronously on
      // this SQLite connection, so no mutation can fall between these phases.
      let batch
      do {batch=repository.events(id,cursor);for(const event of batch) send(event)} while(batch.length === 500)
      const stop=workspace.subscribeProject(id,send)
      res.write(`id: ${cursor}\nevent: ready\ndata: ${JSON.stringify({projectId:id,cursor})}\n\n`)
      const timer=setInterval(() => {if(!res.destroyed)res.write(': ping\n\n')},20000);timer.unref?.()
      res.once('close',() => {clearInterval(timer);stop()})
    } else if (method === 'GET' && action === 'resources') json(res,200,{resources:project.resources})
    else if (method === 'GET' && /^resources\/[^/]+$/.test(action)) json(res,200,{resource:await studio.objects.text(id,action.split('/')[1],url.searchParams.get('versionId') || undefined,Number(url.searchParams.get('offset') || 0),8000)})
    else if (method === 'GET' && /^resources\/[^/]+\/versions\/[^/]+\/web$/.test(action)) {
      const [,resourceId,,versionId]=action.split('/'),resource=studio.objects.read(id,resourceId,versionId)
      if(!resource.snapshot.webDocument)throw studioError('WEB_NOT_FOUND','该版本不是网页作品。',404)
      json(res,200,{html:await studio.web.preview(id,resource.snapshot.webDocument)})
    }
    else if (method === 'GET' && /^resources\/[^/]+\/versions\/[^/]+\/media$/.test(action)) {
      const [,resourceId,,versionId]=action.split('/')
      const file=await studio.objects.media(id,resourceId,versionId,Number(url.searchParams.get('index') || 0))
      if(file.mimeType?.includes('text/html')) {res.setHeader('content-disposition','attachment');res.setHeader('content-security-policy',"sandbox; default-src 'none'")}
      if(file.path)await sendFile(req,res,file.path,file.mimeType)
      else {
        const range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range || ''),size=file.body.length
        let start=0,end=size-1
        if(range) {
          start=range[1] ? Number(range[1]) : Math.max(0,size-Number(range[2]))
          end=range[1] && range[2] ? Math.min(Number(range[2]),size-1) : size-1
          if(start> end || start>=size){res.writeHead(416,{'content-range':`bytes */${size}`});res.end();return true}
        }
        res.writeHead(range ? 206 : 200,{'content-type':file.mimeType,'accept-ranges':'bytes','content-length':end-start+1,'cache-control':'private, no-cache',...(range && {'content-range':`bytes ${start}-${end}/${size}`})})
        res.end(file.body.subarray(start,end+1))
      }
    } else if(action === 'compositions' && method === 'GET')json(res,200,{compositions:studio.objects.compositions(id)})
    else if(action === 'compositions' && method === 'POST')json(res,200,{composition:studio.objects.saveComposition(id,await readBody(req))})
    else if (method === 'GET' && action === 'graph') json(res,200,{...await studio.readCanvas(id,url.searchParams.get('canvasId')),documents:repository.documents(id),assets:workspace.listAssets(id)})
    else if (method === 'POST' && action === 'ops') {
      const body=await readBody(req)
      json(res,200,await studio.applyCanvas(id,body))
    } else if(method === 'GET' && action === 'timelines')json(res,200,{timelines:await studio.timelines.list(id)})
    else if(method === 'POST' && action === 'timeline') {
      const body=await readBody(req)
      if(body.action === 'create')json(res,200,await studio.timelines.create(id,body))
      else if(body.action === 'export')json(res,200,await studio.timelines.export(id,body,body.context || {}))
      else json(res,200,await studio.timelines.native(id,body,body.context || {}))
    } else if(method === 'GET' && /^(?:(?:web-documents|documents)\/[^/]+|resources\/[^/]+\/versions\/[^/]+)\/frame$/.test(action)) {
      const [collection,docId,,versionId]=action.split('/')
      const snapshot=collection==='resources' && studio.objects.read(id,docId,versionId).snapshot
      const web=collection==='web-documents' || Boolean(snapshot?.webDocument)
      const doc=snapshot ? snapshot.webDocument || (snapshot.content?.pages && snapshot) : web ? studio.web.read(id,docId) : repository.document(id,docId)
      if(!doc)throw studioError('DOCUMENT_NOT_FOUND','找不到可预览的作品。',404)
      const etag='"'+docId+'-'+(versionId || doc.revision)+'"'
      if(req.headers['if-none-match']===etag){res.writeHead(304,{etag,'cache-control':'private, no-cache'});res.end();return true}
      const body=web ? await studio.web.preview(id,doc) : renderDocumentSvg((await documentPagesWithAssets(workspace,[doc.content.pages[0]]))[0])
      res.writeHead(200,{etag,'content-type':web ? 'text/html; charset=utf-8' : 'image/svg+xml; charset=utf-8',
        'content-security-policy': web ? "sandbox allow-scripts; frame-ancestors 'self'; "+WEB_PREVIEW_CSP : "sandbox; default-src 'none'; style-src 'unsafe-inline'; img-src data:",
        'cache-control':'private, no-cache','x-content-type-options':'nosniff','referrer-policy':'no-referrer'})
      res.end(body)
    } else if(method === 'POST' && /^(web-documents|documents|canvas-artworks)\/[^/]+\/local-editor$/.test(action)) {
      const [collection,docId]=action.split('/')
      json(res,200,await localEditorRequest(ctx,req,studio,id,collection,docId,await readBody(req)))
    } else if(action === 'web-documents' && method === 'GET')json(res,200,{documents:studio.web.nodes(id)})
    else if(action === 'web-documents' && method === 'POST') {const body=await readBody(req);json(res,200,{document:body.binding ? await studio.web.createAtNode(id,body.binding) : studio.web.save(id,body)})}
    else if(/^web-documents\/[^/]+(?:\/(?:preview|export))?$/.test(action)) {
      const [,docId,op]=action.split('/')
      if(method === 'GET' && op === 'preview') {const doc=studio.web.read(id,docId);json(res,200,{html:await studio.web.preview(id,doc),assets:await studio.web.resolveAssets(id,doc)})}
      else if(method === 'GET' && !op)json(res,200,{document:studio.web.read(id,docId)})
      else if(method === 'POST' && op === 'export')json(res,200,await studio.web.export(id,docId))
      else if(method === 'POST' && !op)json(res,200,{document:studio.web.save(id,{...await readBody(req),id:docId})})
      else throw studioError('METHOD_NOT_ALLOWED','不支持的网页作品操作。',405)
    }
    else if (method === 'GET' && action === 'documents') json(res,200,{documents:repository.documents(id)})
    else if (method === 'POST' && action === 'documents') {const body=await readBody(req);json(res,200,{document:body.binding ? await studio.createDocumentAtNode(id,body.binding) : await studio.saveDocument(id,body)})}
    else if (/^documents\/[^/]+(?:\/(?:export|undo|redo))?$/.test(action)) {
      const [,documentId,op]=action.split('/')
      if (method === 'GET') json(res,200,{document:repository.document(id,documentId)})
      else if (method === 'POST') {
        const body=await readBody(req)
        if (op === 'export') json(res,200,await studio.export(id,documentId,body.format || 'pptx',undefined,body.pageId))
        else if (op === 'undo' || op === 'redo') {const document=repository.undoDocument(id,documentId,op === 'redo',body.baseRevision);repository.event(id,'document.changed',{document});json(res,200,{document})}
        else json(res,200,{document:await studio.saveDocument(id,{...body,id:documentId})})
      } else throw studioError('METHOD_NOT_ALLOWED','不支持的操作。',405)
    } else if (method === 'POST' && action === 'inspect') json(res,200,await studio.inspect(id,await readBody(req)))
    else if (method === 'POST' && action === 'repair') json(res,200,await studio.repair(id,await readBody(req)))
    else if (method === 'POST' && action === 'generate') json(res,200,{approval:await studio.generate(id,await readBody(req))})
    else if (method === 'GET' && action === 'motion')json(res,200,{jobs:studio.motion.list(id)})
    else if (method === 'POST' && action === 'motion')json(res,200,{job:studio.motion.start(id,await readBody(req))})
    else if (method === 'POST' && /^motion\/[^/]+\/(?:cancel|resume)$/.test(action)) {
      const [,jobId,operation]=action.split('/'),job=studio.motion.get(id,jobId)
      if(!job)throw studioError('JOB_NOT_FOUND','找不到本地渲染任务。',404)
      if(operation === 'cancel')studio.motion.cancel(id,jobId)
      else if(['needs_attention','queued'].includes(job.status))studio.motion.launch(job)
      json(res,200,{job:studio.motion.get(id,jobId)})
    }
    else if(method==='POST' && action==='generation-permission') {
      const {threadId='main',enabled,accountId,mode=typeof enabled==='boolean' ? (enabled ? 'all' : 'ask') : undefined}=await readBody(req)
      if(!['ask','assist','all'].includes(mode) || (threadId!=='main' && !project.item.chatThreads?.some(thread=>thread.id===threadId)))
        throw studioError('INVALID_PERMISSION','请选择当前项目中要更新权限的对话。',422)
      const account=String(desk.activeCatalog?.()?.id || '')
      if(accountId!==account)throw studioError('ACCOUNT_CHANGED','计费账号已切换，请刷新对话后重新选择权限。',409)
      repository.setGenerationPermission(id,threadId,account,mode)
      json(res,200,{threadId,mode,enabled:mode!=='ask'})
      if(mode!=='ask')void (async()=>{
        const runIds=new Set(repository.approvals(id).filter(row=>row.threadId===threadId && row.status==='pending').map(row=>row.runId))
        for(const runId of runIds) {
          if(repository.getRun(runId)?.status==='awaiting_approval')await studio.autoApproveGenerations(id,runId)
        }
      })().catch(error=>console.error('自动允许生成失败：',error.message))
    }
    else if(method==='POST' && action==='approvals/batch')json(res,200,await decideApprovalBatch(studio,id,await readBody(req)))
    else if (method === 'GET' && action === 'approvals') json(res,200,{approvals:repository.approvals(id)})
    else if (method === 'GET' && /^approvals\/[^/]+$/.test(action)) {
      const approval=repository.approval(id,action.slice(10))
      if(!approval)throw studioError('APPROVAL_NOT_FOUND','找不到当前项目的确认记录。',404)
      json(res,200,{approval})
    }
    else if (method === 'POST' && /^approvals\/[^/]+$/.test(action)) {
      const body=await readBody(req),old=repository.approval(id,action.slice(10))
      if(old && !['pending','approved'].includes(old.status)) {json(res,200,{approval:old,replayed:true});return true}
      const approval=old?.status === 'approved' && body.accepted === true ? old : repository.decideApproval(id,action.slice(10),body.accepted === true)
      if (body.accepted === true) {
        json(res,200,await studio.executeApproval(id,approval.id))
      } else {
        if(approval.binding.type === 'editor-media')studio.editorMedia.cancel(id,approval.binding.operationId)
        if(approval.binding.type === 'canvas-language')studio.canvasLanguage.cancel(id,approval.binding.operationId)
        await studio.project(id)
        if (approval.runId) await studio.settleRun(id,approval.runId)
        json(res,200,{approval})
      }
    } else if (method === 'GET' && action === 'runs') json(res,200,{runs:repository.listRuns(id)})
    else if (method === 'POST' && /^runs\/[^/]+\/(?:cancel|resume)$/.test(action)) {
      const [,runId,op]=action.split('/'),run=repository.getRun(runId)
      if (!run || run.projectId !== id) throw studioError('RUN_NOT_FOUND','找不到当前项目的任务。',404)
      if (op === 'cancel') json(res,200,{run:studio.runtime.cancel(id,runId)})
      else {
        await studio.recoverGenerations(id)
        json(res,200,{result:await desk.harness({...run.input,projectId:id,parentRunId:run.id,turnId:`resume-${runId}-${Date.now()}`,displayMessage:'继续上次创作任务',message:`继续原任务 ${runId}。先检查持久化任务及实际产物，跳过已经成功的步骤；不重复提交收费操作。\n原需求：${run.input.message}`})})
      }
    } else throw studioError('NOT_FOUND','找不到项目操作。',404)
    return true
  } catch (error) {
    json(res,error.status || 500,{error:error.message,message:error.message,data:{code:error.code || 'STUDIO_ERROR'},code:error.code || 'STUDIO_ERROR',recoverable:error.recoverable,revision:error.revision})
    return true
  }
}
