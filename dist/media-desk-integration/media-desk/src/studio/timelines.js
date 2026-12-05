import { randomUUID } from 'node:crypto'
import { extname,join } from 'node:path'
import { copyFile } from 'node:fs/promises'
import { prepareProjectHandoff } from '../freecut-handoff.js'
import { deliveryPackagePath } from '../creative-delivery-package.js'
import { fingerprint,studioError } from './repository.js'

// FreeCut's own project.json is the timeline document. It is stored by the
// same project file service used for manual saves, not a second timeline copy.
export class StudioTimelines {
  constructor(studio) {
    this.studio=studio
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
  async create(projectId,{nodeIds=[],title='创作剪辑',canvasId},signal) {
    const studio=this.studio,graph=await studio.readCanvas(projectId,canvasId,signal),sources=[]
    for(const id of nodeIds) {
      const node=graph.nodes.find(row => row.id === id)
      if(!node)throw studioError('NODE_NOT_FOUND',`剪辑素材节点已不存在：${id}`,409)
      const output=Object.values(node.data?.outputs || {}).find(row => row.dataType === 'VIDEO' && row.value?.url)
      if(!output)throw studioError('MISSING_ASSET',`节点 ${id} 尚无可剪辑视频。`,409)
      const file=await studio.canvasFiles.read(projectId,output.value.url)
      const path=`deepoperation/studio-${fingerprint([id,file.revision]).slice(0,32)}${extname(output.value.url)}`
      if(!studio.canvasFiles.list(projectId,'deepoperation').some(row => row.path === path))await studio.canvasFiles.write(projectId,path,file.body,{exclusive:true})
      sources.push({key:`node/${id}/${file.revision}`,originNodeId:id,name:node.data?.label || id,path,mimeType:output.value.mimeType || 'video/mp4'})
    }
    if(!sources.length)throw studioError('MISSING_ASSET','请选择已有视频的画布节点。',409)
    return this.native(projectId,{action:'assemble',groupId:`creative-cut-${randomUUID()}`,title,sources,open:true},{canvasId:graph.canvasId},signal)
  }
  async native(projectId,args,context={},signal) {
    const target=await this.studio.desk.toonflow.canvasTarget(projectId,context.canvasId,signal,context.connectionId)
    const input={...(context.timeline || {}),...args}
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
