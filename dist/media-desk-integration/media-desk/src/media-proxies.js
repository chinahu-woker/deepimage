import {spawn,execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {stat,mkdir,rename,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {regularMediaFile,fileIdentity,assertDiskSpace,storageError} from './media-storage.js'
import {prepareMediaTools,ffmpegPath,ffprobePath,openFilmEnv} from './openfilm-runtime.js'

const exec=promisify(execFile)
export class MediaProxies {
  constructor(store,db) {
    this.store=store;this.db=db;this.pending=new Map();this.controllers=new Set();this.queue=Promise.resolve();this.closed=false
    db.exec('CREATE TABLE IF NOT EXISTS media_proxy_jobs(id TEXT PRIMARY KEY,source TEXT NOT NULL,identity TEXT NOT NULL,state TEXT NOT NULL,progress REAL NOT NULL DEFAULT 0,error TEXT NOT NULL DEFAULT \'\',output TEXT)')
    db.prepare("UPDATE media_proxy_jobs SET state='queued',progress=0 WHERE state='processing'").run()
    for(const job of db.prepare("SELECT id FROM media_proxy_jobs WHERE state='queued'").all())this.enqueue(job.id)
  }
  async request(source,{force=false,retry=false}={}) {
    if(this.closed)throw storageError('素材服务正在关闭。',409)
    const info=await regularMediaFile(source),identity=fileIdentity(info),id=createHash('sha256').update(source+':'+identity+':proxy720-v1').digest('hex')
    if(!force && info.size<128*1024*1024 && /\.mp4$/i.test(source))return {state:'ready',original:true}
    this.db.prepare("INSERT OR IGNORE INTO media_proxy_jobs(id,source,identity,state) VALUES(?,?,?,'queued')").run(id,source,identity)
    let job=this.db.prepare('SELECT * FROM media_proxy_jobs WHERE id=?').get(id)
    if(job.state==='ready' && !await stat(job.output).catch(()=>null)){this.db.prepare("UPDATE media_proxy_jobs SET state='queued',progress=0 WHERE id=?").run(id);job={...job,state:'queued'}}
    if(retry && job.state==='error'){this.db.prepare("UPDATE media_proxy_jobs SET state='queued',progress=0,error='' WHERE id=?").run(id);job={...job,state:'queued',progress:0,error:''}}
    if(job.state==='queued')this.enqueue(id)
    return {id,state:job.state,progress:job.progress,error:job.error,previewSrc:'/media-desk/media/proxy/file?id='+id}
  }
  enqueue(id) {
    if(this.closed || this.pending.has(id))return
    const task=this.queue.catch(()=>{}).then(()=>this.render(id)).finally(()=>this.pending.delete(id))
    this.queue=task;this.pending.set(id,task);void task.catch(()=>{})
  }
  async render(id) {
    if(this.closed)return
    const job=this.db.prepare('SELECT * FROM media_proxy_jobs WHERE id=?').get(id),controller=new AbortController();this.controllers.add(controller)
    const directory=join(this.store.root,'media-proxies'),output=join(directory,id+'.mp4'),temp=join(directory,id+'.part.mp4')
    try {
      if(fileIdentity(await regularMediaFile(job.source))!==job.identity)throw storageError('源视频已变化，请重新生成预览。',409)
      this.db.prepare("UPDATE media_proxy_jobs SET state='processing' WHERE id=?").run(id)
      await prepareMediaTools();await mkdir(directory,{recursive:true});await assertDiskSpace(directory)
      const {stdout}=await exec(ffprobePath,['-v','error','-show_entries','format=duration','-of','json',job.source],{signal:controller.signal,timeout:30000,maxBuffer:1024*1024,windowsHide:true})
      const duration=Number(JSON.parse(stdout).format?.duration);if(!(duration>0))throw storageError('无法读取视频时长。')
      const estimate=Math.ceil(duration*220000);await assertDiskSpace(directory,estimate)
      await new Promise((resolve,reject)=>{
        const child=spawn(ffmpegPath,['-nostdin','-v','error','-y','-i',job.source,'-map','0:v:0','-map','0:a:0?','-vf',"scale=w='min(1280,iw)':h='min(720,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2,fps=24",'-c:v','libx264','-preset','veryfast','-crf','29','-maxrate','1500k','-bufsize','3000k','-pix_fmt','yuv420p','-c:a','aac','-b:a','96k','-threads','2','-movflags','+faststart','-progress','pipe:1',temp],{signal:controller.signal,env:openFilmEnv(),windowsHide:true,stdio:['ignore','pipe','pipe']})
        let error='',last=0,pending='';child.stderr.on('data',data=>{error=(error+data).slice(-4000)})
        child.stdout.on('data',data=>{pending+=data;const lines=pending.split('\n');pending=lines.pop();for(const line of lines){const m=/^out_time_us=(\d+)/.exec(line);if(m && Date.now()-last>500){last=Date.now();this.db.prepare('UPDATE media_proxy_jobs SET progress=? WHERE id=?').run(Math.min(.99,Number(m[1])/1e6/duration),id)}}})
        child.once('error',reject);child.once('close',code=>code===0 ? resolve() : reject(storageError('代理预览生成失败：'+error)))
      })
      if(fileIdentity(await stat(job.source))!==job.identity)throw storageError('源视频已变化，请重新生成预览。',409)
      await rename(temp,output);this.db.prepare("UPDATE media_proxy_jobs SET state='ready',progress=1,output=?,error='' WHERE id=?").run(output,id)
    }catch(error){this.db.prepare('UPDATE media_proxy_jobs SET state=?,error=? WHERE id=?').run(this.closed ? 'queued':'error',this.closed ? '':error.message,id)}
    finally{this.controllers.delete(controller);await rm(temp,{force:true})}
  }
  async file(id,{original=false}={}) {
    const job=this.db.prepare("SELECT * FROM media_proxy_jobs WHERE id=? AND state='ready'").get(id)
    if(!job || fileIdentity(await regularMediaFile(job.source))!==job.identity)throw storageError('代理预览不存在或原视频已变化。',404)
    return original ? job.source : job.output
  }
  async stop(){this.closed=true;for(const c of this.controllers)c.abort();await Promise.allSettled([...this.pending.values()])}
}
