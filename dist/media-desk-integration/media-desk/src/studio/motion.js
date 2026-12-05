import { randomUUID } from 'node:crypto'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { createRequire } from 'node:module'
import { mkdir,readFile,copyFile } from 'node:fs/promises'
import { dirname,join,resolve } from 'node:path'
import { findBrowser } from '../../../xiaohongshu-plugin/src/account-browser.js'
import { prepareMediaTools,ffmpegPath,openFilmEnv } from '../openfilm-runtime.js'
import { inspectMediaFile } from '../creative-video-splitter.js'
import { fingerprint,studioError } from './repository.js'
import { renderDocumentSvg } from './page-renderer.js'

const exec=promisify(execFile),require=createRequire(import.meta.url)
const hyperframes=dirname(require.resolve('hyperframes/package.json'))

export function motionHtml(document,{pageSeconds=3,fps=30}={}) {
  const pages=document.content.pages,{width,height}=pages[0]
  const scenes=pages.map((page,index)=>`<section id="scene-${index}" class="clip" data-start="${index*pageSeconds}" data-duration="${pageSeconds}" data-track-index="0">${renderDocumentSvg(page)}</section>`).join('')
  const animations=pages.map((_,index)=>`tl.fromTo('#scene-${index}',{opacity:0,y:24},{opacity:1,y:0,duration:.35},${index*pageSeconds});${index<pages.length-1 ? `tl.to('#scene-${index}',{opacity:0,duration:.2},${(index+1)*pageSeconds-.2});` : ''}`).join('')
  return `<!doctype html><html><head><meta charset="utf-8"><script src="assets/gsap.min.js"></script><style>*{margin:0;box-sizing:border-box}html,body,#root{width:${width}px;height:${height}px;overflow:hidden;background:#000}section{position:absolute;inset:0;opacity:0}</style></head><body><main id="root" data-composition-id="main" data-start="0" data-duration="${pages.length*pageSeconds}" data-width="${width}" data-height="${height}" data-fps="${fps}">${scenes}</main><script>window.__timelines=window.__timelines||{};const tl=gsap.timeline({paused:true});${animations}window.__timelines.main=tl;tl.seek(0);</script></body></html>`
}

export class StudioMotion {
  constructor(studio) {
    this.studio=studio;this.active=new Map();this.closed=false
    studio.workspace.db.exec('CREATE TABLE IF NOT EXISTS studio_motion_jobs(id TEXT PRIMARY KEY,project_id TEXT NOT NULL,run_id TEXT,input_json TEXT NOT NULL,status TEXT NOT NULL,checkpoint_json TEXT NOT NULL,result_json TEXT,error TEXT,created_at TEXT NOT NULL)')
  }
  list(projectId) {return this.studio.workspace.db.prepare('SELECT id FROM studio_motion_jobs WHERE project_id=? ORDER BY created_at DESC').all(projectId).map(row=>this.get(projectId,row.id))}
  get(projectId,id) {
    const row=this.studio.workspace.db.prepare('SELECT * FROM studio_motion_jobs WHERE id=? AND project_id=?').get(id,projectId)
    return row && {...row,projectId:row.project_id,runId:row.run_id,input:JSON.parse(row.input_json),checkpoint:JSON.parse(row.checkpoint_json),result:JSON.parse(row.result_json || 'null')}
  }
  update(job,patch) {
    const row={...this.get(job.projectId,job.id),...patch}
    this.studio.workspace.db.prepare('UPDATE studio_motion_jobs SET status=?,checkpoint_json=?,result_json=?,error=? WHERE id=?').run(row.status,JSON.stringify(row.checkpoint),JSON.stringify(row.result),row.error || null,row.id)
    this.studio.repository.event(job.projectId,'motion.progress',{jobId:job.id,status:row.status,error:row.error})
    return row
  }
  start(projectId,{documentId,baseRevision,pageSeconds=3,fps=30,requestId=randomUUID(),runId}) {
    if(!/^[a-f\d-]{36}$/i.test(requestId))throw studioError('INVALID_ARGUMENT','渲染请求编号必须是 UUID。')
    const document=this.studio.repository.document(projectId,documentId)
    if(!document)throw studioError('DOCUMENT_NOT_FOUND','请先创建可编辑的主视觉或演示稿。',404)
    if(document.revision !== baseRevision)throw studioError('REVISION_CONFLICT','作品已被修改，请重新读取。',409)
    if(!Number.isFinite(pageSeconds) || pageSeconds<1 || pageSeconds>30 || pageSeconds*document.content.pages.length>180 || ![24,25,30,50,60].includes(fps))throw studioError('INVALID_ARGUMENT','动效需在 180 秒以内，每页 1–30 秒。')
    const input={document,pageSeconds,fps},old=this.get(projectId,requestId)
    if(old){if(fingerprint(old.input)!==fingerprint(input))throw studioError('REQUEST_CONFLICT','此渲染编号已经用于另一作品版本。',409);return old}
    this.studio.workspace.db.prepare('INSERT INTO studio_motion_jobs VALUES(?,?,?,?,?,?,?,?,?)').run(requestId,projectId,runId || null,JSON.stringify(input),'queued','{}',null,null,new Date().toISOString())
    this.launch(this.get(projectId,requestId))
    return this.get(projectId,requestId)
  }
  launch(job) {
    if(this.closed || this.active.has(job.id))return
    const controller=new AbortController(),work=this.render(job,controller.signal).finally(()=>this.active.delete(job.id))
    this.active.set(job.id,{controller,work});void work.catch(()=>{})
  }
  async render(job,signal) {
    const {studio}=this,folder=resolve(studio.workspace.root,'projects',job.projectId,'motion',job.id)
    try {
      await mkdir(join(folder,'assets'),{recursive:true})
      const document=structuredClone(job.input.document)
      for(const page of document.content.pages)for(const element of page.elements)if(element.type === 'image') {
        const file=studio.workspace.localFilePath(element.src)
        if(file){const ext=/\.svg$/i.test(file)?'svg+xml':/\.gif$/i.test(file)?'gif':/\.webp$/i.test(file)?'webp':/\.jpe?g$/i.test(file)?'jpeg':'png';element.src=`data:image/${ext};base64,${(await readFile(file)).toString('base64')}`}
      }
      await studio.canvasFiles.write(job.projectId,`motion/${job.id}/index.html`,motionHtml(document,job.input))
      await copyFile(join(hyperframes,'dist/vendor/npm/gsap@3.15.0/dist/gsap.min.js'),join(folder,'assets/gsap.min.js'))
      const browser=await findBrowser(studio.legacy.root)
      await prepareMediaTools();signal.throwIfAborted()
      const output=join(studio.workspace.filesDir,`motion-${job.id}.mp4`)
      const checkpoint={...job.checkpoint,prepared:true,sourceRevision:document.revision,renderer:'hyperframes@0.10.10'}
      // Segment reuse is content-addressed and validated by HyperFrames. A
      // resumed local render never invokes any media-generation model.
      let lastFailure
      for(let round=0;round<3;round++) {
        this.update(job,{status:round ? 'repairing' : 'rendering',checkpoint:{...checkpoint,round}})
        try {
          await exec(process.execPath,[join(hyperframes,'bin/hyperframes.mjs'),'render',folder,'--output',output,'--fps',String(job.input.fps),'--workers','1','--resume','--keep-segments','--no-best-effort','--json'],{cwd:folder,signal,timeout:600000,maxBuffer:2*1024*1024,windowsHide:true,env:{...openFilmEnv(),HYPERFRAMES_BROWSER_PATH:browser?.path || browser?.executablePath || browser,HYPERFRAMES_FFMPEG_PATH:ffmpegPath,HYPERFRAMES_NO_TELEMETRY:'1',DO_NOT_TRACK:'1',HF_SEGMENTED_CAPTURE:'true',HYPERFRAMES_CACHE_DIR:join(studio.workspace.root,'.cache','motion',job.projectId,job.id)}})
          break
        }catch(error){const signature=fingerprint(String(error.stderr || error.message));if(signal.aborted || round===2 || signature === lastFailure)throw error;lastFailure=signature}
      }
      this.update(job,{status:'checking'})
      const src=`media-desk/files/motion-${job.id}.mp4`,inspection=await inspectMediaFile(studio.legacy,src,signal)
      const expected=document.content.pages.length*job.input.pageSeconds
      if(!inspection.width || Math.abs(inspection.duration-expected)>.15)throw studioError('INCOMPLETE_EXPORT','动效导出尺寸或时长不完整。',422)
      const asset=studio.workspace.addAsset(job.projectId,{kind:'video',title:document.title+' · 动效',filePath:src,meta:{motionJobId:job.id,documentId:document.id,revision:document.revision,inspection}})
      const path=`deepoperation/motion-${job.id}.mp4`
      await studio.canvasFiles.write(job.projectId,path,await readFile(output),{exclusive:true}).catch(error=>{if(error.code !== 'EEXIST')throw error})
      this.update(job,{status:'completed',result:{asset,inspection},checkpoint:{...checkpoint,verified:true}})
      try {
        const graph=await studio.readCanvas(job.projectId)
        if(!graph.nodes.some(node=>node.id===`motion-${job.id}`))await studio.applyCanvas(job.projectId,{baseRevision:graph.revision,ops:[{op:'add_node',id:`motion-${job.id}`,type:'remote-videoNode',label:document.title+' · 动效',x:500,y:100,data:{outputs:{video:{dataType:'VIDEO',value:{url:path,mimeType:'video/mp4'}}}}}]})
      }catch {/* The saved asset remains available when the canvas is closed. */}
      studio.repository.event(job.projectId,'generation.completed',{asset,motionJobId:job.id})
      const run=job.runId && studio.repository.getRun(job.runId)
      if(run?.status==='awaiting_generation') {
        await studio.settleRun(job.projectId,run.id,{motionInspection:inspection})
      }
    }catch(error) {
      const current=this.get(job.projectId,job.id)
      if(current?.status !== 'cancelled')this.update(job,{status:this.closed ? 'queued' : 'needs_attention',error:error.message.slice(-1400)})
    }
  }
  cancel(projectId,id) {const job=this.get(projectId,id);if(!job)throw studioError('JOB_NOT_FOUND','找不到当前项目的渲染任务。',404);this.update(job,{status:'cancelled'});this.active.get(id)?.controller.abort();return this.get(projectId,id)}
  recover() {for(const row of this.studio.workspace.db.prepare("SELECT project_id,id FROM studio_motion_jobs WHERE status IN ('queued','rendering','repairing','checking')").all())this.launch(this.get(row.project_id,row.id))}
  async stop() {this.closed=true;const tasks=[...this.active.values()];for(const task of tasks)task.controller.abort();await Promise.allSettled(tasks.map(task=>task.work))}
}
