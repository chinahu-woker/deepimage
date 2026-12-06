import {setTimeout as delay} from 'node:timers/promises'
import {readEditorExport} from '../freecut-exports.js'
import {validateStudioMedia} from './media-validation.js'
import { randomUUID } from 'node:crypto'
import { extname,join } from 'node:path'
import { copyFile } from 'node:fs/promises'
import { prepareProjectHandoff } from '../freecut-handoff.js'
import { deliveryPackagePath } from '../creative-delivery-package.js'
import { fingerprint,studioError } from './repository.js'
import {StudioLocalDelivery} from './local-delivery.js'

// FreeCut's own project.json is the timeline document. It is stored by the
// same project file service used for manual saves, not a second timeline copy.
export class StudioTimelines {
  constructor(studio) {
    this.studio=studio
    this.local=new StudioLocalDelivery(studio)
    studio.workspace.db.exec('CREATE TABLE IF NOT EXISTS studio_timeline_previews(project_id TEXT NOT NULL,request_id TEXT NOT NULL,signature TEXT NOT NULL,result_json TEXT NOT NULL,PRIMARY KEY(project_id,request_id))')
  }
  async list(projectId) {
    const files=this.studio.canvasFiles
    await files.migrate(projectId)
    const rows=files.db.prepare("SELECT path FROM studio_canvas_files WHERE project_id=? AND path LIKE 'assets/freecut/%/projects/%/project.json'").all(projectId)
    const timelines=[]
    for(const {path} of rows) {
      const file=await files.read(projectId,path),document=JSON.parse(file.body)
      timelines.push({id:path,projectId,title:document.name || document.metadata?.name || '剪辑工程',revision:file.revision,document})
    }
    return timelines
  }
  async read(projectId,id) {
    const timeline=(await this.list(projectId)).find(row => row.id === id)
    if(!timeline)throw studioError('TIMELINE_NOT_FOUND','找不到当前项目的剪辑工程。',404)
    return timeline
  }
  async export(projectId,input,context={},signal) {
    if(!input.format || input.format==='mp4')return this.exportVideo(projectId,input,context,signal)
    const studio=this.studio,target=await studio.desk.toonflow.canvasTarget(projectId,context.canvasId,signal,context.connectionId)
    const args={...context.timeline,...input,requestId:input.requestId || randomUUID(),format:input.format || 'freecut'}
    const receipt=await prepareProjectHandoff(studio.legacy,studio.desk.toonflow,projectId,target,{},args,signal)
    const source=await deliveryPackagePath(studio.legacy,receipt,signal)
    if(!source)throw studioError('EXPORT_INCOMPLETE','工程包尚未通过完整性检查。',422)
    const filePath=`media-desk/files/handoff-${receipt.key}.zip`
    await copyFile(source,join(studio.workspace.filesDir,`handoff-${receipt.key}.zip`))
    const asset=studio.workspace.listAssets(projectId).find(row=>row.filePath === filePath) || studio.workspace.addAsset(projectId,{kind:'document',title:receipt.title+'.'+args.format+'.zip',filePath,bytes:receipt.bytes,mimeType:'application/zip',meta:{groupId:args.groupId,revision:args.revision,format:args.format,sha256:receipt.sha256}})
    studio.repository.event(projectId,'asset.created',{asset})
    return {asset,receipt}
  }
  async exportVideo(projectId,input,context={},signal=new AbortController().signal) {
    const studio=this.studio,groupId=input.groupId || context.timeline?.editorId
    if(!groupId)throw studioError('TIMELINE_REQUIRED','请指定已装配的剪辑组 groupId。',409)
    const read=await this.native(projectId,{action:'read',groupId},context,signal)
    if(!read.ready){for(let i=0;i<30;i++){await delay(500,undefined,{signal});const state=await this.native(projectId,{action:'read',groupId},context,signal);if(state.ready){Object.assign(read,state);break}}}
    if(!read.ready || !read.sessionId)throw studioError('EDITOR_NOT_READY','剪辑工程尚未就绪，已保留工程。',409)
    const snapshot=await this.native(projectId,{action:'inspectTimeline',groupId,sessionId:read.sessionId},context,signal)
    if(!snapshot.revision || input.revision && snapshot.revision!==input.revision)throw studioError('REVISION_CONFLICT','时间线已经修改，请读取当前版本后导出。',409)
    const sequenceId=input.sequenceId || snapshot.sequenceId || 'main',exportOptions=input.exportOptions || {container:'mp4',range:'full'}
    const prepared=await this.native(projectId,{action:'readDeliverySequences',groupId,sessionId:read.sessionId,sequenceIds:[sequenceId],revision:snapshot.revision,exportOptions},context,signal)
    const revision=prepared.sequences?.[0]?.revision
    if(!revision)throw studioError('EXPORT_INCOMPLETE',prepared.sequences?.[0]?.error || '未取得原序列的导出版本。',409)
    const db=studio.workspace.db,id=input.requestId || randomUUID()
    db.exec('CREATE TABLE IF NOT EXISTS studio_timeline_exports(id TEXT PRIMARY KEY,project_id TEXT NOT NULL,input_hash TEXT NOT NULL,request_id TEXT NOT NULL,status TEXT NOT NULL,result_json TEXT)')
    const signature=fingerprint({groupId,revision,options:input.exportOptions}),old=db.prepare('SELECT * FROM studio_timeline_exports WHERE id=?').get(id)
    if(old && (old.project_id!==projectId || old.input_hash!==signature))throw studioError('REQUEST_CONFLICT','导出编号已经用于其他版本。',409)
    if(old?.status==='completed')return JSON.parse(old.result_json)
    const requestId=old?.request_id || randomUUID(),args={groupId,sessionId:read.sessionId,requestId,revision}
    if(!old)db.prepare('INSERT INTO studio_timeline_exports VALUES(?,?,?,?,?,NULL)').run(id,projectId,signature,requestId,'rendering')
    let state=await this.native(projectId,{...args,action:old?'agentExportStatus':'startAgentExport',...(!old && {sequenceId,exportOptions})},context,signal)
    const deadline=Date.now()+240000
    while(!['completed','failed','changed','missing'].includes(state.status) && Date.now()<deadline){
      studio.repository.event(projectId,'agent.progress',{status:'rendering',label:'正在导出成片',progress:state.progress})
      await delay(1000,undefined,{signal});state=await this.native(projectId,{...args,action:'agentExportStatus'},context,signal)
    }
    if(state.status!=='completed')throw studioError('EXPORT_INCOMPLETE',state.error || '原导出尚未完成，保留原 requestId 后继续查询。',409)
    const item=(await studio.legacy.read()).items.find(row=>row.id===projectId)
    const file=await readEditorExport(studio.legacy,item,{id:requestId,canvasId:context.canvasId || item.videoProject?.toonflow?.canvasId,editorId:groupId,revision})
    if(!file?.src)throw studioError('EXPORT_INCOMPLETE','成片尚未保存到原画布，已保留原导出编号。',409)
    const inspection=await validateStudioMedia(studio.workspace,file.src,'video',{signal})
    const asset=studio.workspace.listAssets(projectId).find(row=>row.filePath===file.src) || studio.workspace.addAsset(projectId,{kind:'video',title:file.title || '剪辑成片',filePath:file.src,meta:{groupId,revision,requestId}})
    const result={asset,revision,requestId,inspection,artifacts:[studio.objects.captureAsset(projectId,asset)]}
    db.prepare("UPDATE studio_timeline_exports SET status='completed',result_json=? WHERE id=?").run(JSON.stringify(result),id)
    studio.repository.event(projectId,'asset.created',{asset});return result
  }

  async create(projectId,{nodeIds=[],title='创作剪辑',canvasId,sourceAssets=[],requestId,open=false},signal) {
    const studio=this.studio,graph=await studio.readCanvas(projectId,canvasId,signal),sources=[]
    for(const id of nodeIds) {
      const node=graph.nodes.find(row => row.id === id)
      if(!node)throw studioError('NODE_NOT_FOUND',`剪辑素材节点已不存在：${id}`,409)
      const frozen=sourceAssets.find(row=>row.nodeId===id),asset=frozen?.assetId && studio.workspace.getAsset(frozen.assetId)
      if(asset && (asset.projectId!==projectId || asset.kind!=='video'))throw studioError('PROJECT_SCOPE','剪辑素材不属于当前项目。',409)
      const imported=asset ? await studio.canvasFiles.materializeAsset(projectId,asset.id) : null
      const output=imported ? {value:{url:imported.path,mimeType:'video/mp4'}} : Object.values(node.data?.outputs || {}).find(row => row.dataType === 'VIDEO' && row.value?.url)
      if(!output)throw studioError('MISSING_ASSET',`节点 ${id} 尚无可剪辑视频。`,409)
      const file=await studio.canvasFiles.read(projectId,output.value.url)
      const path=`deepoperation/studio-${fingerprint([id,file.revision]).slice(0,32)}${extname(output.value.url)}`
      if(!studio.canvasFiles.list(projectId,'deepoperation').some(row => row.path === path))await studio.canvasFiles.write(projectId,path,file.body,{exclusive:true})
      sources.push({key:`node/${id}/${file.revision}`,originNodeId:id,name:node.data?.label || id,path,mimeType:output.value.mimeType || 'video/mp4'})
    }
    if(!sources.length)throw studioError('MISSING_ASSET','请选择已有视频的画布节点。',409)
    const hash=requestId && fingerprint([projectId,requestId]),uuid=hash ? [hash.slice(0,8),hash.slice(8,12),hash.slice(12,16),hash.slice(16,20),hash.slice(20,32)].join('-') : randomUUID()
    return this.native(projectId,{action:'assemble',groupId:'creative-cut-'+uuid,title,sources,open},{canvasId:graph.canvasId},signal)
  }
  deliver(projectId,input,context,signal){return this.local.deliver(projectId,input,context,signal)}
  stop(){return this.local.stop()}
  async native(projectId,args,context={},signal) {
    const target=await this.studio.desk.toonflow.canvasTarget(projectId,context.canvasId,signal,context.connectionId)
    const input={...(context.timeline || {}),...args}
    if(context.assemblyOnly){
      if(input.action==='assemble')input.open=false
      else if(input.open===true||input.playback==='open'||/^open/.test(input.action||''))throw studioError('BACKGROUND_ONLY','后台成片交付不打开剪辑页面；请使用 deliver 本地导出。',409)
    }
    const db=this.studio.workspace.db
    const signature=fingerprint({groupId:input.groupId,sessionId:input.sessionId,revision:input.revision,edits:input.edits})
    if(input.action === 'editTimeline') {
      const preview=db.prepare('SELECT * FROM studio_timeline_previews WHERE project_id=? AND request_id=?').get(projectId,input.requestId)
      if(!preview || preview.signature !== signature || !JSON.parse(preview.result_json).verified)throw studioError('PREVIEW_REQUIRED','请先用相同 requestId、revision、edits 打开并检查可播放预览，再应用修改。',409)
    }
    const {details}=await this.studio.desk.toonflow.call('groupTimeline',input,target,{signal})
    if(input.action === 'previewTimeline' && input.playback === 'open')db.prepare('INSERT INTO studio_timeline_previews VALUES(?,?,?,?) ON CONFLICT(project_id,request_id) DO UPDATE SET signature=excluded.signature,result_json=excluded.result_json').run(projectId,input.requestId,signature,JSON.stringify(details))
    if(input.action === 'editTimeline' && !['rejected','stale'].includes(details?.status))this.studio.repository.event(projectId,'timeline.changed',{groupId:input.groupId,revision:details?.revision})
    return details || {}
  }
}
