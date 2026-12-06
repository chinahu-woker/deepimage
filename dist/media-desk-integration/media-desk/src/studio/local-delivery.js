import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {copyFile,link,mkdir,realpath,rename,rm,stat,writeFile} from 'node:fs/promises'
import {basename,join,relative,sep} from 'node:path'
import {prepareMediaTools,ffmpegPath,openFilmEnv} from '../openfilm-runtime.js'
import {toOtio} from '../freecut-otio.js'
import {writeDeliveryArchive,deliveryPackagePath} from '../creative-delivery-package.js'
import {validateStudioMedia} from './media-validation.js'
import {fingerprint,studioError} from './repository.js'

const exec=promisify(execFile)
const number=(value,fallback,name,min=0)=>{
  const result=value===undefined ? fallback : value
  if(typeof result!=='number' || !Number.isFinite(result) || result<min)throw studioError('INVALID_TIMING',`${name} 必须是大于等于 ${min} 的数字，保留 0 和小数。`,422)
  return result
}
const mediaSrc=path=>'media-desk/files/'+path
const within=(root,path)=>{const part=relative(root,path);return part!==''&&!part.startsWith('..'+sep)&&part!=='..'&&!part.startsWith(sep)}

// A controlled local renderer, independent of the browser editor and provider.
// Source asset IDs and the edit decision list are frozen before any rendering.
export class StudioLocalDelivery {
  constructor(studio){
    this.studio=studio;this.active=new Map();this.closed=false
    studio.workspace.db.exec(`CREATE TABLE IF NOT EXISTS studio_local_deliveries(
      project_id TEXT NOT NULL,request_id TEXT NOT NULL,input_hash TEXT NOT NULL,status TEXT NOT NULL,
      plan_json TEXT NOT NULL,result_json TEXT,PRIMARY KEY(project_id,request_id))`)
  }
  async asset(projectId,ref,kind,context,signal){
    const workspace=this.studio.workspace
    let assetId=ref.assetId
    if(!assetId&&ref.nodeId)assetId=context.completedGenerations?.find(row=>row.nodeId===ref.nodeId)?.assetId
    const asset=assetId&&workspace.getAsset(assetId)
    if(!asset||asset.projectId!==projectId||asset.kind!==kind)throw studioError('MISSING_ASSET',`请指定当前项目内已完成的${kind==='video'?'视频':'音频'} assetId；不能用未完成的生成节点。`,422)
    const path=workspace.localFilePath(asset.filePath)
    if(!path||!within(await realpath(workspace.filesDir),await realpath(path)))throw studioError('PROJECT_SCOPE','合成只能读取项目本地素材。',403)
    const info=await validateStudioMedia(workspace,asset.filePath,kind,{signal})
    if(kind==='audio'&&!info.hasAudio)throw studioError('AUDIO_MISSING','指定音频没有可解码音轨，请检查素材或使用已修复的本地版本。',422)
    const file=await stat(path)
    return {assetId:asset.id,nodeId:ref.nodeId,path,filePath:asset.filePath,title:asset.title||asset.id,info,identity:[asset.filePath,file.size,file.mtimeMs]}
  }
  async prepare(projectId,input,context,signal){
    if(!Array.isArray(input.shots)||!input.shots.length)throw studioError('MISSING_ASSET','请按成片顺序提供 shots，包含实际视频 assetId。',422)
    if(input.includeClipAudio!==undefined&&typeof input.includeClipAudio!=='boolean')throw studioError('INVALID_ARGUMENT','includeClipAudio 必须是布尔值。',422)
    if(input.audio!==undefined&&!Array.isArray(input.audio))throw studioError('INVALID_ARGUMENT','audio 必须是音轨数组。',422)
    const fps=number(input.fps,30,'fps',1)
    if(fps>120)throw studioError('INVALID_TIMING','fps 超出本地导出范围。',422)
    const shots=[]
    for(const ref of input.shots){
      const source=await this.asset(projectId,ref,'video',context,signal)
      const sourceStart=number(ref.sourceStart,0,'sourceStart'),duration=number(ref.duration,source.info.duration-sourceStart,'duration',1/fps)
      if(sourceStart+duration>source.info.duration+0.04)throw studioError('SOURCE_RANGE','镜头裁切超出实际素材时长；先读取素材再修正，不能虚构剩余画面。',422)
      shots.push({...source,sourceStart,frames:Math.round(duration*fps)})
    }
    const available=shots.reduce((total,shot)=>total+shot.frames,0),frames=Math.round(number(input.duration,available/fps,'duration',1/fps)*fps)
    if(frames>available)throw studioError('SOURCE_RANGE','实际镜头不足目标时长；可缩短目标、调整裁切，新增生成仍需确认费用。',422)
    let remaining=frames
    const selected=shots.filter(shot=>{shot.frames=Math.min(remaining,shot.frames);remaining-=shot.frames;return shot.frames>0})
    const audio=[]
    for(const ref of input.audio||[]){
      const source=await this.asset(projectId,ref,'audio',context,signal)
      const at=number(ref.at,0,'audio.at'),sourceStart=number(ref.sourceStart,0,'audio.sourceStart')
      const duration=number(ref.duration,Math.min(source.info.duration-sourceStart,frames/fps-at),'audio.duration',1/fps)
      const gain=number(ref.gain,1,'audio.gain')
      if(at+duration>frames/fps+0.04||sourceStart+duration>source.info.duration+0.04||gain>8)throw studioError('SOURCE_RANGE','音轨的起点、裁切或音量超出范围，请核对实际音频。',422)
      audio.push({...source,at,sourceStart,duration,gain})
    }
    const width=number(input.width,selected[0].info.width,'width',2),height=number(input.height,selected[0].info.height,'height',2)
    if(!Number.isInteger(width)||!Number.isInteger(height)||width%2||height%2||width>4096||height>4096)throw studioError('INVALID_SIZE','导出宽高必须是 2–4096 的偶数；横屏和竖屏均支持。',422)
    return {title:String(input.title||'视频成片').slice(0,180),shots:selected,audio,fps,frames,width,height,includeClipAudio:input.includeClipAudio??!audio.length}
  }
  async deliver(projectId,input,context={},signal=new AbortController().signal){
    signal.throwIfAborted()
    if(this.closed)throw studioError('RUN_STOPPED','本地合成已停止。',409)
    const requestId=input.requestId
    if(!requestId)throw studioError('REQUEST_REQUIRED','本地导出需要稳定 requestId，重试时沿用原编号。',422)
    const plan=await this.prepare(projectId,input,context,signal)
    const signature=fingerprint({...plan,shots:plan.shots.map(({info,path,...row})=>row),audio:plan.audio.map(({info,path,...row})=>row)}),key=fingerprint([projectId,requestId]),db=this.studio.workspace.db
    const old=db.prepare('SELECT * FROM studio_local_deliveries WHERE project_id=? AND request_id=?').get(projectId,requestId)
    if(old&&old.input_hash!==signature)throw studioError('REQUEST_CONFLICT','该导出编号已绑定其他素材或裁切，修改方案请使用新编号。',409)
    if(old?.status==='completed'){
      const result=JSON.parse(old.result_json)
      await validateStudioMedia(this.studio.workspace,result.asset.filePath,'video',{signal,seconds:plan.frames/plan.fps})
      return {...result,replayed:true}
    }
    if(this.active.has(key))return this.active.get(key).task
    const controller=new AbortController(),bounded=AbortSignal.any([signal,controller.signal])
    if(!old)db.prepare('INSERT INTO studio_local_deliveries VALUES(?,?,?,?,?,NULL)').run(projectId,requestId,signature,'rendering',JSON.stringify(plan))
    else db.prepare("UPDATE studio_local_deliveries SET status='rendering' WHERE project_id=? AND request_id=?").run(projectId,requestId)
    const check=()=>{bounded.throwIfAborted();if((context.generationContinuation||context.creativeContinuation)&&!this.studio.canAutoContinue(context))throw studioError('CONTINUATION_SUPERSEDED','用户已发送新消息，停止后台自动合成。',409)}
    const task=this.render(projectId,requestId,key,plan,bounded,check).then(result=>{
      db.prepare("UPDATE studio_local_deliveries SET status='completed',result_json=? WHERE project_id=? AND request_id=?").run(JSON.stringify(result),projectId,requestId)
      return result
    }).catch(error=>{
      db.prepare("UPDATE studio_local_deliveries SET status='interrupted' WHERE project_id=? AND request_id=? AND status<>'completed'").run(projectId,requestId)
      throw error
    }).finally(()=>this.active.delete(key))
    this.active.set(key,{task,controller});return task
  }
  async render(projectId,requestId,key,plan,signal,check){
    const studio=this.studio,folder='studio-delivery-'+key,root=join(studio.workspace.filesDir,folder),work=join(root,'work')
    await prepareMediaTools();signal.throwIfAborted()
    await mkdir(work,{recursive:true});await mkdir(join(root,'media'),{recursive:true})
    const run=args=>exec(ffmpegPath,['-nostdin','-v','error','-threads','2','-filter_threads','1','-filter_complex_threads','1',...args],{env:openFilmEnv(),signal,windowsHide:true,maxBuffer:1024*1024})
    const clipNames=[]
    for(const [i,shot] of plan.shots.entries()){
      check()
      studio.repository.event(projectId,'agent.progress',{status:'rendering',label:`正在组接镜头 ${i+1}/${plan.shots.length}`})
      const name=`clip-${String(i).padStart(4,'0')}.mov`,duration=shot.frames/plan.fps,originalAudio=plan.includeClipAudio&&shot.info.hasAudio
      await run(['-y','-ss',String(shot.sourceStart),'-i',shot.path,...(!originalAudio?['-f','lavfi','-i','anullsrc=r=48000:cl=stereo']:[]),
        '-map','0:v:0','-map',originalAudio?'0:a:0':'1:a:0','-vf',`scale=${plan.width}:${plan.height}:force_original_aspect_ratio=decrease,pad=${plan.width}:${plan.height}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=${plan.fps}`,
        '-af','aresample=48000,apad','-t',String(duration),'-c:v','libx264','-threads:v','2','-preset','fast','-crf','18','-pix_fmt','yuv420p','-c:a','pcm_s16le','-ar','48000','-ac','2','-map_metadata','-1',join(work,name)])
      clipNames.push(`file '${name}'\nduration ${duration}`)
    }
    // PCM intermediates avoid cumulative AAC encoder padding at every cut.
    await writeFile(join(work,'clips.txt'),clipNames.join('\n'))
    const joined=join(work,'joined.mov'),temporary=join(work,'final.mp4'),total=plan.frames/plan.fps
    await run(['-y','-f','concat','-safe','1','-i',join(work,'clips.txt'),'-c','copy','-movflags','+faststart',joined])
    if(plan.audio.length){
      const filters=[],labels=[]
      if(plan.includeClipAudio){filters.push(`[0:a]apad,atrim=duration=${total},asetpts=PTS-STARTPTS[original]`);labels.push('[original]')}
      for(const [i,audio] of plan.audio.entries()){
        filters.push(`[${i+1}:a]atrim=start=${audio.sourceStart}:duration=${audio.duration},asetpts=PTS-STARTPTS,volume=${audio.gain},adelay=${Math.round(audio.at*1000)}:all=1,apad,atrim=duration=${total}[a${i}]`);labels.push(`[a${i}]`)
      }
      filters.push(`${labels.join('')}amix=inputs=${labels.length}:normalize=0,atrim=duration=${total}[mix]`)
      await run(['-y','-i',joined,...plan.audio.flatMap(audio=>['-i',audio.path]),'-filter_complex',filters.join(';'),'-map','0:v:0','-map','[mix]','-c:v','copy','-c:a','aac','-ar','48000','-ac','2','-t',String(total),'-movflags','+faststart',temporary])
    }else await run(['-y','-i',joined,'-map','0:v:0','-map','0:a:0','-c:v','copy','-c:a','aac','-t',String(total),'-movflags','+faststart',temporary])
    check()
    // Public asset URLs are flat files; never return an internal work directory
    // that WorkspaceStore/the authenticated file handler cannot serve.
    const pendingName=folder+'-pending.mp4',pending=join(studio.workspace.filesDir,pendingName)
    await copyFile(temporary,pending)
    const inspection=await validateStudioMedia(studio.workspace,mediaSrc(pendingName),'video',{signal,requireAudio:true,seconds:total})
    if(Math.abs(inspection.duration-total)>Math.max(0.08,1/plan.fps))throw studioError('EXPORT_INCOMPLETE','成片实际时长与剪辑方案不符，已保留原始素材。',422)
    const editable=await this.editable(root,plan,folder)
    const otioFile=join(studio.workspace.filesDir,folder+'.otio')
    await writeFile(otioFile,JSON.stringify(editable.schema,null,2))
    await writeFile(join(root,'edit-plan.json'),JSON.stringify({...plan,shots:plan.shots.map(({path,...shot})=>shot),audio:plan.audio.map(({path,...audio})=>audio)},null,2))
    const archive=await writeDeliveryArchive(studio.workspace,key,signal,zip=>{
      zip.addBuffer(Buffer.from(JSON.stringify(editable.packageSchema,null,2)+'\n'),'content.otio')
      zip.addBuffer(Buffer.from('1.0.0\n'),'version.txt')
      zip.addFile(join(root,'edit-plan.json'),'edit-plan.json')
      for(const file of editable.media)zip.addFile(join(root,file.path),file.path,{compress:false})
    },async()=>check())
    const archivePath=await deliveryPackagePath(studio.workspace,archive,signal)
    if(!archivePath)throw studioError('EXPORT_INCOMPLETE','可编辑工程包尚未通过完整性检查。',422)
    await copyFile(archivePath,join(studio.workspace.filesDir,folder+'.otioz'))
    check();await rename(pending,join(studio.workspace.filesDir,folder+'.mp4'))
    const find=src=>studio.workspace.listAssets(projectId).find(asset=>asset.filePath===src)
    const filePath=mediaSrc(folder+'.mp4'),editPath=mediaSrc(folder+'.otio')
    const result=studio.workspace.transaction(()=>{
      const asset=find(filePath)||studio.workspace.addAsset(projectId,{kind:'video',title:plan.title,filePath,bytes:inspection.bytes,durationSec:inspection.duration,width:inspection.width,height:inspection.height,hasAudio:inspection.hasAudio,mimeType:'video/mp4',meta:{requestId,localDelivery:true,sourceAssetIds:plan.shots.map(row=>row.assetId),editablePath:editPath}})
      const timeline=find(editPath)||studio.workspace.addAsset(projectId,{kind:'document',title:plan.title+' · 可编辑时间线',filePath:editPath,mimeType:'application/json',meta:{format:'otio',requestId,videoAssetId:asset.id}})
      const packagePath=mediaSrc(folder+'.otioz'),projectPackage=find(packagePath)||studio.workspace.addAsset(projectId,{kind:'document',title:plan.title+' · 可编辑工程包（含素材）',filePath:packagePath,bytes:archive.bytes,mimeType:'application/zip',meta:{format:'otioz',requestId,sha256:archive.sha256}})
      const value={asset,timeline,projectPackage,requestId,inspection:{...inspection,src:filePath},method:'local-ffmpeg',artifacts:[studio.objects.captureAsset(projectId,asset),studio.objects.captureAsset(projectId,projectPackage)]}
      studio.workspace.db.prepare("UPDATE studio_local_deliveries SET status='completed',result_json=? WHERE project_id=? AND request_id=?").run(JSON.stringify(value),projectId,requestId)
      return value
    })
    const {asset,timeline}=result
    studio.repository.event(projectId,'asset.created',{asset});studio.repository.event(projectId,'asset.created',{asset:timeline})
    await rm(work,{recursive:true,force:true}).catch(()=>{});return result
  }
  async editable(root,plan,folder){
    const entries=new Map(),items=[],tracks=[{id:'video',kind:'video'}]
    const add=source=>{
      if(!entries.has(source.assetId))entries.set(source.assetId,{originalId:source.assetId,relativePath:basename(source.path),metadata:{fps:source.info.fps||plan.fps,duration:source.info.duration},source:source.path})
    }
    let from=0
    for(const [i,shot] of plan.shots.entries()){
      add(shot);const rate=shot.info.fps||plan.fps
      items.push({id:'shot-'+i,type:'video',trackId:'video',mediaRef:shot.assetId,label:shot.title,from,durationInFrames:shot.frames,sourceStart:shot.sourceStart*rate,sourceFps:rate,embeddedAudioMuted:!plan.includeClipAudio});from+=shot.frames
    }
    for(const [i,audio] of plan.audio.entries()){
      add(audio);tracks.push({id:'audio-'+i,kind:'audio'})
      const rate=audio.info.fps||plan.fps
      items.push({id:'audio-'+i,type:'audio',trackId:'audio-'+i,mediaRef:audio.assetId,label:audio.title,from:Math.round(audio.at*plan.fps),durationInFrames:Math.round(audio.duration*plan.fps),sourceStart:audio.sourceStart*rate,sourceFps:rate,volume:audio.gain===0?-120:20*Math.log10(audio.gain)})
    }
    const result=toOtio({name:plan.title,metadata:{fps:plan.fps,width:plan.width,height:plan.height},timeline:{tracks,items}},{media:[...entries.values()]})
    const packageSchema=structuredClone(result.schema)
    for(const {entry,path} of result.media){try{await link(entry.source,join(root,path))}catch(error){if(error.code!=='EEXIST')await copyFile(entry.source,join(root,path))}}
    const paths=new Set(result.media.map(row=>row.path))
    const rewrite=value=>{if(!value||typeof value!=='object')return;for(const [key,child] of Object.entries(value)){if(key==='target_url'&&paths.has(child))value[key]=folder+'/'+child;else rewrite(child)}}
    rewrite(result.schema);return {schema:result.schema,packageSchema,media:result.media}
  }
  async stop(){this.closed=true;for(const row of this.active.values())row.controller.abort(new DOMException('本地合成已暂停，原素材已保留。','AbortError'));await Promise.allSettled([...this.active.values()].map(row=>row.task))}
}
