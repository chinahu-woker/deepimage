import {spawn,execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {createHash,randomUUID} from 'node:crypto'
import {mkdir,readFile,writeFile,rename,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {regularMediaFile,fileIdentity,storageError,assertDiskSpace} from './media-storage.js'
import {prepareMediaTools,ffmpegPath,ffprobePath,openFilmEnv} from './openfilm-runtime.js'
import {createSceneDetector} from './media-scene-detector.js'

const exec=promisify(execFile),FPS=3,WIDTH=256,HEIGHT=144,FRAME_BYTES=WIDTH*HEIGHT*3
export class MediaSegments {
  constructor(store,db,{segmentSeconds=300}={}) {
    this.store=store;this.db=db;this.segmentSeconds=segmentSeconds;this.pending=new Map();this.controllers=new Map();this.queue=Promise.resolve();this.closed=false
    db.exec('CREATE TABLE IF NOT EXISTS media_analysis_jobs(id TEXT PRIMARY KEY,source TEXT NOT NULL,identity TEXT NOT NULL,options TEXT NOT NULL,state TEXT NOT NULL,progress REAL NOT NULL DEFAULT 0,error TEXT NOT NULL DEFAULT \'\',result TEXT)')
    db.prepare("UPDATE media_analysis_jobs SET state='queued' WHERE state='processing'").run()
    for(const row of db.prepare("SELECT id FROM media_analysis_jobs WHERE state='queued'").all())this.enqueue(row.id)
  }
  async request(source,options={}, {retry=false,cancel=false}={}) {
    if(this.closed)throw storageError('素材服务正在关闭。',409)
    const method=options.method || 'adaptive',threshold=Number(options.threshold ?? 3),minSceneSeconds=Number(options.minSceneSeconds ?? 1)
    createSceneDetector({method,threshold,minSceneSeconds})
    if(threshold>100 || minSceneSeconds>3600)throw storageError('分镜检测参数无效。',400)
    const settings={method,threshold,minSceneSeconds},identity=fileIdentity(await regularMediaFile(source))
    const id=createHash('sha256').update(JSON.stringify([1,source,identity,settings,this.segmentSeconds])).digest('hex')
    this.db.prepare("INSERT OR IGNORE INTO media_analysis_jobs(id,source,identity,options,state) VALUES(?,?,?,?,'queued')").run(id,source,identity,JSON.stringify(settings))
    if(cancel){this.db.prepare("UPDATE media_analysis_jobs SET state='paused' WHERE id=? AND state!='ready'").run(id);this.controllers.get(id)?.abort()}
    let row=this.db.prepare('SELECT * FROM media_analysis_jobs WHERE id=?').get(id)
    if(!cancel && (row.state==='paused' || retry && row.state==='error')){this.db.prepare("UPDATE media_analysis_jobs SET state='queued',error='' WHERE id=?").run(id);row={...row,state:'queued',error:''}}
    if(row.state==='queued')this.enqueue(id)
    return {id,state:row.state,progress:row.progress,error:row.error,...(row.result && {result:JSON.parse(row.result)})}
  }
  enqueue(id) {
    if(this.closed || this.pending.has(id))return
    const task=this.queue.catch(()=>{}).then(()=>this.run(id)).finally(()=>{this.pending.delete(id);if(!this.closed && this.db.prepare('SELECT state FROM media_analysis_jobs WHERE id=?').get(id)?.state==='queued')this.enqueue(id)})
    this.queue=task;this.pending.set(id,task);void task.catch(()=>{})
  }
  async run(id) {
    const job=this.db.prepare('SELECT * FROM media_analysis_jobs WHERE id=?').get(id)
    if(this.closed || job.state!=='queued')return
    const controller=new AbortController(),signal=controller.signal;this.controllers.set(id,controller)
    const folder=join(this.store.root,'media-analysis',id),settings=JSON.parse(job.options)
    try {
      this.db.prepare("UPDATE media_analysis_jobs SET state='processing' WHERE id=?").run(id)
      if(fileIdentity(await regularMediaFile(job.source))!==job.identity)throw storageError('分析素材已变化，请重新选择。',409)
      await prepareMediaTools();await mkdir(folder,{recursive:true});await assertDiskSpace(folder)
      const {stdout}=await exec(ffprobePath,['-v','error','-show_streams','-show_format','-of','json',job.source],{signal,timeout:30000,maxBuffer:2*1024*1024,windowsHide:true,env:openFilmEnv()})
      const probe=JSON.parse(stdout),video=probe.streams?.find(s=>s.codec_type==='video' && !s.disposition?.attached_pic)
      const offset=Math.max(0,(Number(video?.start_time)||0)-(Number(probe.format?.start_time)||0)),duration=Number(video?.duration)>0?Number(video.duration):Number(probe.format?.duration)-offset
      if(!video || !(duration>0))throw storageError('视频没有可分析的画面或有效时长。')
      const cuts=[],timestamps=[],segments=[];let lastCut=0
      for(let start=0,index=0;start<duration;start+=this.segmentSeconds,index++) {
        signal.throwIfAborted()
        const end=Math.min(duration,start+this.segmentSeconds),file=join(folder,index+'.json');let part
        try{part=JSON.parse(await readFile(file,'utf8'))}catch(error){if(error.code!=='ENOENT')throw error}
        if(!part) {
          const from=Math.max(0,start-Math.max(2,settings.minSceneSeconds+1)),detector=createSceneDetector(settings),detected=[]
          await decodeFrames(job.source,video.index,offset+from,Math.min(duration,end+Math.max(2,settings.minSceneSeconds+1))-from,signal,(frame,index)=>{
            const time=from+index/FPS;detected.push(...detector.processFrame(frame,time))
            if(time>=start && time<end)timestamps.push(time)
          })
          detected.push(...detector.finish())
          part={start,end,cuts:detected.filter(time=>time>=start && time<end),timestamps:timestamps.filter(time=>time>=start && time<end)}
          if(fileIdentity(await regularMediaFile(job.source))!==job.identity)throw storageError('视频在分析期间发生变化，结果未提交。',409)
          const temporary=file+'.'+randomUUID()+'.part';try{await writeFile(temporary,JSON.stringify(part),{mode:0o600});await rename(temporary,file)}finally{await rm(temporary,{force:true})}
        } else timestamps.push(...part.timestamps)
        for(const time of part.cuts)if(time>0 && time-lastCut>=settings.minSceneSeconds){cuts.push(time);lastCut=time}
        segments.push({start,end});this.db.prepare('UPDATE media_analysis_jobs SET progress=? WHERE id=?').run(end/duration,id)
      }
      signal.throwIfAborted()
      if(fileIdentity(await regularMediaFile(job.source))!==job.identity)throw storageError('视频在分析期间发生变化，结果未提交。',409)
      const result={duration,cuts,timestamps,segments,algorithm:'rgbHistogramSegmentedV1',sampleFps:FPS,notice:'已按 5 分钟分段扫描全片，每秒采样 3 帧；极短镜头和采样帧之间的变化可能遗漏。'}
      this.db.prepare("UPDATE media_analysis_jobs SET state='ready',progress=1,result=?,error='' WHERE id=?").run(JSON.stringify(result),id)
    } catch(error){
      const state=this.closed?'queued':signal.aborted?'paused':'error'
      this.db.prepare('UPDATE media_analysis_jobs SET state=?,error=? WHERE id=?').run(state,signal.aborted?'':error.message,id)
    } finally{this.controllers.delete(id)}
  }
  async stop(){this.closed=true;for(const controller of this.controllers.values())controller.abort();await Promise.allSettled([...this.pending.values()])}
}

async function decodeFrames(source,streamIndex,start,duration,signal,onFrame) {
  const child=spawn(ffmpegPath,['-nostdin','-v','error','-ss',String(start),'-i',source,'-t',String(duration),'-map','0:'+streamIndex,'-an','-vf',`fps=${FPS},scale=${WIDTH}:${HEIGHT}:force_original_aspect_ratio=decrease,pad=${WIDTH}:${HEIGHT}:(ow-iw)/2:(oh-ih)/2,format=rgb24`,'-threads','2','-f','rawvideo','pipe:1'],{signal,env:openFilmEnv(),windowsHide:true,stdio:['ignore','pipe','pipe']})
  let message='',buffer=Buffer.alloc(0),index=0
  child.stderr.on('data',data=>{message=(message+data).slice(-4000)})
  const exited=new Promise((resolve,reject)=>{child.once('error',reject);child.once('close',code=>code===0?resolve():reject(storageError('视频分段解码失败：'+message)))})
  void exited.catch(()=>{})
  try {
    for await(const chunk of child.stdout){
      signal.throwIfAborted();buffer=Buffer.concat([buffer,chunk])
      while(buffer.length>=FRAME_BYTES){onFrame(buffer.subarray(0,FRAME_BYTES),index++);buffer=buffer.subarray(FRAME_BYTES)}
      // Backpressure on stdout keeps at most a few decoded frames in memory.
      await new Promise(resolve=>setImmediate(resolve))
    }
    await exited
    if(buffer.length || !index)throw storageError('分段画面数据不完整，已保留已完成的分析。')
  }catch(error){child.kill();await exited.catch(()=>{});throw error}
}
