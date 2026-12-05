import { createHash } from 'node:crypto'
import { readFile,readdir } from 'node:fs/promises'
import { basename,resolve } from 'node:path'
import { getShotVideoByRequest } from '../video-versions.js'

export class StudioLegacyTasks {
  constructor(studio,canvas) {
    this.studio=studio;this.canvas=canvas;this.db=studio.workspace.db;this.pending=new Map()
    this.db.exec('CREATE TABLE IF NOT EXISTS studio_legacy_tasks(project_id TEXT NOT NULL,id TEXT NOT NULL,record_json TEXT NOT NULL,PRIMARY KEY(project_id,id));CREATE TABLE IF NOT EXISTS studio_legacy_task_migrations(project_id TEXT PRIMARY KEY,created_at TEXT NOT NULL)')
  }
  async migrate(projectId) {
    if(this.db.prepare('SELECT project_id FROM studio_legacy_task_migrations WHERE project_id=?').get(projectId))return
    if(this.pending.has(projectId))return this.pending.get(projectId)
    const task=(async () => {
      const cwd=resolve(this.studio.workspace.root,'toonflow/workspaces',projectId),identity=process.platform === 'win32' ? cwd.toLowerCase() : cwd
      const directory=resolve(this.studio.workspace.root,'toonflow/mediaTasks','workspace'+createHash('sha256').update(identity).digest('hex'))
      const records=[]
      for(const name of await readdir(directory).catch(error => {if(error.code === 'ENOENT')return [];throw error})) {
        if(!/^task[a-f\d]{32}\.json$/i.test(name))continue
        let record
        // 单个损坏的任务文件不应阻止该项目完成迁移。
        try {record=JSON.parse(await readFile(resolve(directory,name),'utf8'))}catch(error){if(error instanceof SyntaxError)continue;throw error}
        if(typeof record?.taskId !== 'string')continue
        if((process.platform === 'win32' ? record.cwd?.toLowerCase() : record.cwd) !== identity)continue
        records.push(record)
      }
      this.studio.workspace.transaction(() => {
        for(const record of records)this.db.prepare('INSERT OR IGNORE INTO studio_legacy_tasks VALUES(?,?,?)').run(projectId,record.taskId,JSON.stringify(record))
        this.db.prepare('INSERT OR IGNORE INTO studio_legacy_task_migrations VALUES(?,?)').run(projectId,new Date().toISOString())
      })
    })()
    this.pending.set(projectId,task)
    try{return await task}finally{this.pending.delete(projectId)}
  }

  async status(projectId,taskId,resume=false) {
    await this.migrate(projectId)
    const row=this.db.prepare('SELECT record_json FROM studio_legacy_tasks WHERE project_id=? AND id=?').get(projectId,taskId)
    if(!row)return null
    const record=JSON.parse(row.record_json),data=record.checkpoint?.providerData
    const cancelled=()=>({taskId,nodeId:record.nodeId,canvasPath:record.canvasPath,state:'cancelled',resumable:false,result:{code:409,message:'已放弃本地任务。',data:null}})
    if(record.cancelRequested && !(resume && record.mediaType==='video' && data?.requestId && record.state!=='succeeded'))return cancelled()
    if(record.state !== 'succeeded' && record.mediaType === 'video' && data?.requestId && (!data.itemId || data.itemId === projectId)) {
      const state=await this.studio.legacy.read(),standalone=!data.itemId
      const item=(standalone ? state.canvasVideoJobs : state.items)?.find(item => item.id === (standalone ? data.requestId : projectId))
      const shot=item?.videoProject?.shots?.[data.index || 0],video=getShotVideoByRequest(shot,data.requestId)
      if(video?.status === 'ready' && video.src) {
        const source=this.studio.workspace.localFilePath(video.src)
        if(source) {
          const path='deepoperation/'+basename(video.src)
          await this.studio.canvasFiles.write(projectId,path,await readFile(source))
          record.state='succeeded';record.result={code:200,message:'成功',data:[{path,mimeType:/\.webm$/i.test(path) ? 'video/webm' : /\.mov$/i.test(path) ? 'video/quicktime' : 'video/mp4',mediaType:'video'}]}
          this.db.prepare("UPDATE studio_legacy_tasks SET record_json=json_set(record_json,'$.state','succeeded','$.result',json(?)) WHERE project_id=? AND id=?").run(JSON.stringify(record.result),projectId,taskId)
        }
      } else if(resume && video?.taskId && video.provider) {
        // Reconcile only the exact accepted provider task. No POST/generate.
        const runner=standalone ? this.canvas.canvasVideo : this.studio.desk.video
        await runner.resume(item.id,data.index || 0,video)
      }
      if(this.db.prepare("SELECT 1 FROM studio_legacy_tasks WHERE project_id=? AND id=? AND record_json->>'$.cancelRequested'=1").get(projectId,taskId))return cancelled()
    }
    return {taskId,canvasPath:record.canvasPath,nodeId:record.nodeId,state:record.state === 'running' ? 'interrupted' : record.state,
      resumable:record.state !== 'succeeded' && Boolean(data?.requestId),result:record.result || {code:409,message:'已保留原任务，请核对原服务商编号；不会重新提交。',data:null}}
  }
}
