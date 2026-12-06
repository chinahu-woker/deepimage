import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,rm,stat} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,dirname} from 'node:path'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import yauzl from 'yauzl'
import {WorkspaceStore} from '../media-desk/src/db/workspace-store.js'
import {StudioRepository} from '../media-desk/src/studio/repository.js'
import {StudioTimelines} from '../media-desk/src/studio/timelines.js'
import {StudioService} from '../media-desk/src/studio/service.js'
import {StudioAgentRuntime} from '../media-desk/src/studio/agent-runtime.js'
import {createStudioAgent} from '../media-desk/src/studio/creative-agent.js'
import {registerStudioTools} from '../media-desk/src/studio/tools.js'
import {ProjectTurnQueue} from '../media-desk/src/project-turn-queue.js'
import {continuationAllowed,queueVideoAssembly} from '../media-desk/src/studio/auto-continuation.js'
import {prepareMediaTools,ffmpegPath,ffprobePath,openFilmEnv} from '../media-desk/src/openfilm-runtime.js'

const exec=promisify(execFile),done={type:'finish',reason:{kind:'stop'}}
const tools=(name,args)=>[{type:'block-end',index:0,block:{type:'tool-call',id:'call',name,arguments:JSON.stringify(args)}},{type:'finish',reason:{kind:'tool-calls'}}]
async function fixture(t){
  const root=await mkdtemp(join(tmpdir(),'studio-local-delivery-')),workspace=new WorkspaceStore(root)
  workspace.createProject({id:'P',title:'本地合成交付'});workspace.createProject({id:'Q',title:'隔离项目'})
  const repository=new StudioRepository(workspace)
  const studio={workspace,repository,runtime:{closed:false,active:new Map()},objects:{captureAsset:(_id,asset)=>({kind:asset.kind,resourceId:asset.id,versionId:'v1',title:asset.title})},desk:{},inspect:async()=>({ok:true,checked:[],issues:[]})}
  studio.timelines=new StudioTimelines(studio)
  studio.canAutoContinue=input=>continuationAllowed(studio,input)
  t.after(async()=>{await studio.timelines.stop();workspace.close();await rm(root,{recursive:true,force:true})})
  await prepareMediaTools()
  const run=args=>exec(ffmpegPath,['-nostdin','-v','error',...args],{env:openFilmEnv(),maxBuffer:1024*1024})
  const assets=[]
  for(const [name,color,size] of [['red','red','160x90'],['blue','blue','90x160']]){
    await run(['-f','lavfi','-i',`color=c=${color}:s=${size}:r=24`,...(name==='blue'?['-f','lavfi','-i','sine=frequency=880:sample_rate=48000','-c:a','aac']:[]),'-t','1','-c:v','libx264','-pix_fmt','yuv420p',join(workspace.filesDir,name+'.mp4')])
    assets.push(workspace.addAsset('P',{kind:'video',title:name,filePath:'media-desk/files/'+name+'.mp4'}))
  }
  await run(['-f','lavfi','-i','sine=frequency=440:sample_rate=48000','-t','2',join(workspace.filesDir,'music.wav')])
  const music=workspace.addAsset('P',{kind:'audio',filePath:'media-desk/files/music.wav'})
  const input={requestId:'delivery-one',title:'实际成片',shots:[{assetId:assets[0].id,sourceStart:0,duration:.5},{assetId:assets[1].id,sourceStart:.25,duration:.75}],audio:[{assetId:music.id,at:0,sourceStart:.25,duration:1.25}],fps:24,width:160,height:90}
  return {root,workspace,repository,studio,assets,music,input,run}
}

test('local assembly preserves numeric zero/fractions, shot order, portrait framing and music, and exports a usable editable timeline',async t=>{
  const f=await fixture(t),signal=new AbortController().signal
  const result=await f.studio.timelines.deliver('P',f.input,{},signal)
  assert.equal(result.method,'local-ffmpeg');assert.equal(result.inspection.width,160);assert.equal(result.inspection.height,90)
  assert.equal(result.inspection.hasAudio,true);assert.ok(Math.abs(result.inspection.duration-1.25)<.08)
  const file=f.workspace.localFilePath(result.asset.filePath)
  assert.ok(file);assert.ok((await stat(file)).size>1000)
  const probe=await exec(ffprobePath,['-v','error','-select_streams','v:0','-show_entries','stream=nb_frames','-of','json',file],{env:openFilmEnv()})
  assert.equal(Number(JSON.parse(probe.stdout).streams[0].nb_frames),30)
  // execFile must preserve RGB bytes for actual color comparison.
  const sample=async(time,x=80)=> (await exec(ffmpegPath,['-v','error','-ss',String(time),'-i',file,'-frames:v','1','-vf',`crop=2:2:${x}:44,scale=1:1`,'-f','rawvideo','-pix_fmt','rgb24','pipe:1'],{env:openFilmEnv(),encoding:'buffer'})).stdout
  const red=await sample(.2),blue=await sample(.8),border=await sample(.8,2)
  assert.ok(red[0]>180&&red[2]<50);assert.ok(blue[2]>180&&blue[0]<50);assert.ok(Math.max(...border)<20)
  // A successful stream decoder alone does not prove that the soundtrack is audible.
  const audio=await exec(ffmpegPath,['-v','info','-i',file,'-vn','-af','volumedetect','-f','null','-'],{env:openFilmEnv()})
  assert.match(audio.stderr,/mean_volume: -(?:[12]\d|3\d)\./)
  const timeline=JSON.parse(await readFile(f.workspace.localFilePath(result.timeline.filePath),'utf8'))
  assert.equal(timeline.OTIO_SCHEMA,'Timeline.1');assert.equal(timeline.metadata.deepOperation.fps,24)
  const clips=[];const walk=row=>{if(!row||typeof row!=='object')return;if(row.OTIO_SCHEMA==='Clip.2')clips.push(row);for(const value of Object.values(row))if(value&&typeof value==='object')Array.isArray(value)?value.forEach(walk):walk(value)};walk(timeline)
  assert.ok(clips.length>=3)
  for(const clip of clips){const target=clip.media_references.DEFAULT_MEDIA.target_url;assert.ok((await stat(join(dirname(file),target))).isFile())}
  const packageFile=f.workspace.localFilePath(result.projectPackage.filePath)
  const archive=await new Promise((resolve,reject)=>yauzl.open(packageFile,{lazyEntries:true},(error,zip)=>{
    if(error)return reject(error);const found={names:[],otio:null}
    zip.on('error',reject);zip.on('entry',entry=>{
      found.names.push(entry.fileName)
      if(entry.fileName!=='content.otio')return zip.readEntry()
      zip.openReadStream(entry,(error,stream)=>{
        if(error)return reject(error);const chunks=[]
        stream.on('error',reject);stream.on('data',chunk=>chunks.push(chunk));stream.on('end',()=>{found.otio=JSON.parse(Buffer.concat(chunks).toString());zip.readEntry()})
      })
    });zip.on('end',()=>resolve(found));zip.readEntry()
  }))
  assert.ok(archive.names.includes('content.otio'));assert.ok(archive.names.includes('version.txt'));assert.ok(archive.names.includes('edit-plan.json'))
  assert.equal(archive.otio.OTIO_SCHEMA,'Timeline.1')
  const packaged=[];const references=value=>{if(!value||typeof value!=='object')return;for(const [key,child] of Object.entries(value)){if(key==='target_url')packaged.push(child);else references(child)}};references(archive.otio)
  for(const path of packaged){assert.ok(path.startsWith('media/'));assert.ok(archive.names.includes(path))}
  assert.equal(f.workspace.getAsset(f.assets[0].id).filePath,f.assets[0].filePath)
  const replay=await f.studio.timelines.deliver('P',f.input,{},signal)
  assert.equal(replay.asset.id,result.asset.id);assert.equal(replay.replayed,true)
  assert.equal(f.workspace.listAssets('P').filter(row=>row.meta.localDelivery).length,1)
  await assert.rejects(f.studio.timelines.deliver('P',{...f.input,shots:[...f.input.shots].reverse()},{},signal),{code:'REQUEST_CONFLICT'})
})

test('invalid time types/ranges, missing or cross-project sources and a stopped render cannot publish an output',async t=>{
  const f=await fixture(t),deliver=input=>f.studio.timelines.deliver('P',{...f.input,...input},{})
  await assert.rejects(deliver({shots:[{assetId:f.assets[0].id,sourceStart:'0'}]}),{code:'INVALID_TIMING'})
  await assert.rejects(deliver({shots:[{assetId:f.assets[0].id,sourceStart:.8,duration:.8}]}),{code:'SOURCE_RANGE'})
  await assert.rejects(deliver({duration:5}),{code:'SOURCE_RANGE'})
  const foreign=f.workspace.addAsset('Q',{kind:'video',filePath:f.assets[0].filePath})
  await assert.rejects(deliver({shots:[{assetId:foreign.id}]}),{code:'MISSING_ASSET'})
  await assert.rejects(deliver({shots:[{assetId:'missing'}]}),{code:'MISSING_ASSET'})
  const controller=new AbortController();controller.abort()
  await assert.rejects(f.studio.timelines.deliver('P',f.input,{},controller.signal),{name:'AbortError'})
  assert.equal(f.workspace.listAssets('P').filter(row=>row.meta.localDelivery).length,0)
})

test('native editor failure is recoverable in the creative loop: it switches to local delivery and finishes with real MP4 receipts and no fees',async t=>{
  const f=await fixture(t),state={items:[{id:'P',title:'两镜头视频'}],chat:[]},store={read:async()=>state,mutate:async(_,fn)=>fn(state)}
  let turn=0
  const ctx={get(name){if(name==='agentDefaultModel')return {currentSelection:()=>({provider:'test',model:'creative'})};if(name==='llm')return {prepareCall:async config=>({config,stream:async function*(request){
    if(turn++===0)yield* tools('studio_timeline',{action:'native',args:{action:'read',groupId:'unavailable'}})
    else if(turn===2||turn===3){assert.ok(JSON.stringify(request.messages).includes('EDITOR_NOT_READY'));assert.match(JSON.stringify(request.messages),/alternate_local_delivery/);const {requestId,...plan}=f.input;yield* tools('studio_timeline',{action:'deliver',...plan})}
    else{yield {type:'text-delta',index:0,text:'已通过本地合成交付实际 MP4 和可编辑时间线。'};yield done}
  }})}}}
  Object.assign(f.studio,{ctx,project:async()=>({item:state.items[0]}),desk:{toonflow:{canvasTarget:async()=>{throw Object.assign(new Error('编辑器不可用'),{code:'EDITOR_NOT_READY',status:409})}}}})
  f.studio.runtime=new StudioAgentRuntime(ctx,f.repository,f.studio);registerStudioTools(ctx,f.studio,{publish:false})
  const agent=createStudioAgent(ctx,store,f.studio,new ProjectTurnQueue())
  f.repository.createRun('P',{turnId:'root',message:'做两镜头视频'});f.repository.updateRun('root',{status:'awaiting_generation'})
  const result=await agent({projectId:'P',turnId:'assemble',message:'组接现有镜头并导出成片',parentRunId:'root',continuationRootId:'root',generationContinuation:true,assemblyOnly:true,internal:true,resourceReferences:[],completedGenerations:f.assets.map(asset=>({assetId:asset.id,kind:'video'}))})
  assert.equal(result.status,'completed',JSON.stringify(result));assert.equal(f.repository.getRun('root').status,'completed')
  assert.ok(result.receipts.some(row=>row.resourceId&&row.kind==='workspace'));assert.equal(f.repository.approvals('P').length,0)
  assert.equal(f.workspace.listAssets('P').filter(row=>row.meta.localDelivery).length,1)
})

test('completed multi-shot generation queues exactly one durable background assembly, but preview-only, stopped and superseded tasks do not',async t=>{
  const f=await fixture(t),calls=[]
  f.studio.desk.harness=async input=>{calls.push(input);return {status:'completed'}}
  f.repository.createRun('P',{turnId:'root',message:'我想做一个 y2k 风格的 45s 的 mv 视频'});f.repository.updateRun('root',{status:'awaiting_generation'})
  for(const [index,asset] of f.assets.entries()){
    const job=f.workspace.createJob('P',{nodeId:'shot'+index,kind:'video',request:{runId:'root'}})
    f.workspace.updateJob(job.id,{status:'completed',outputAssetId:asset.id})
  }
  f.studio.executionState=async()=>({failed:[],pending:false})
  await StudioService.prototype.settleRun.call(f.studio,'P','root')
  await Promise.resolve();await Promise.resolve()
  assert.equal(calls.length,1);assert.equal(calls[0].assemblyOnly,true);assert.equal(calls[0].internal,true)
  assert.equal(calls[0].completedGenerations.length,2);assert.equal(f.repository.queuedTurns('P').length,1)
  assert.equal(f.repository.getRun('root').status,'awaiting_generation')
  await StudioService.prototype.settleRun.call(f.studio,'P','root');await Promise.resolve()
  assert.equal(calls.length,1)
  assert.equal(f.repository.getRun('root').status,'awaiting_generation')
  f.repository.createRun('P',{turnId:'new-user',message:'改一下片头'})
  assert.equal(continuationAllowed(f.studio,calls[0]),false)
  for(const [id,message] of [['preview','生成两段视频，只要素材'],['stop','制作两个镜头的视频']]){
    const run=f.repository.createRun('P',{turnId:id,message})
    if(id==='stop')f.repository.updateRun(id,{status:'cancelled'})
    assert.equal(queueVideoAssembly(f.studio,f.repository.getRun(id),f.workspace.generationJobsForRun('P','root')),false)
  }
})

test('assembly continuation cannot prepare another paid request even if the model attempts it',async t=>{
  const f=await fixture(t)
  const run=f.repository.createRun('P',{turnId:'root',message:'做视频'})
  let streams=0
  const ctx={get(name){if(name==='agentDefaultModel')return {currentSelection:()=>({provider:'test',model:'creative'})};if(name==='llm')return {prepareCall:async config=>({config,stream:async function*(request){
    if(streams++===0)yield* tools('studio_generate',{shots:[{nodeId:'shot'}]})
    else{assert.match(JSON.stringify(request.messages),/ASSEMBLY_ONLY/);yield {type:'text-delta',index:0,text:'当前素材缺失，保留原任务。'};yield done}
  }})}}}
  f.studio.ctx=ctx;f.studio.project=async()=>({item:{id:'P'}})
  f.studio.runtime=new StudioAgentRuntime(ctx,f.repository,f.studio);registerStudioTools(ctx,f.studio,{publish:false})
  const agent=createStudioAgent(ctx,{read:async()=>({items:[{id:'P'}],chat:[]}),mutate:async()=>{}},f.studio,new ProjectTurnQueue())
  const result=await agent({projectId:'P',turnId:'protected',message:'组接并输出视频',parentRunId:run.id,continuationRootId:run.id,generationContinuation:true,assemblyOnly:true,resourceReferences:[]})
  assert.equal(result.status,'needs_attention');assert.equal(f.repository.approvals('P').length,0)
})

test('an interrupted render resumes from the persisted input and concurrent retries publish only one output',async t=>{
  const f=await fixture(t),controller=new AbortController(),event=f.repository.event.bind(f.repository)
  f.repository.event=(projectId,type,value)=>{event(projectId,type,value);if(type==='agent.progress')controller.abort()}
  await assert.rejects(f.studio.timelines.deliver('P',f.input,{},controller.signal),error=>error.name==='AbortError'||error.code==='ABORT_ERR')
  assert.equal(f.workspace.listAssets('P').filter(row=>row.meta.localDelivery).length,0)
  assert.equal(f.workspace.db.prepare('SELECT status FROM studio_local_deliveries').get().status,'interrupted')
  await f.studio.timelines.stop();f.studio.timelines=new StudioTimelines(f.studio)
  let clips=0;f.repository.event=(projectId,type,value)=>{event(projectId,type,value);if(type==='agent.progress')clips++}
  const [one,two]=await Promise.all([f.studio.timelines.deliver('P',f.input,{}),f.studio.timelines.deliver('P',f.input,{})])
  assert.equal(one.asset.id,two.asset.id);assert.equal(clips,2)
  assert.equal(f.workspace.listAssets('P').filter(row=>row.meta.localDelivery).length,1)
})

test('six cuts with mixed silent and audible source clips retain frame-accurate duration without cumulative audio padding',async t=>{
  const f=await fixture(t)
  const result=await f.studio.timelines.deliver('P',{...f.input,requestId:'six-cuts',shots:Array.from({length:6},(_,i)=>({assetId:f.assets[i%2].id,sourceStart:.25,duration:.5})),audio:[],width:90,height:160},{})
  assert.ok(Math.abs(result.inspection.duration-3)<.05)
  assert.equal(result.inspection.width,90);assert.equal(result.inspection.height,160)
  const path=f.workspace.localFilePath(result.asset.filePath)
  const probe=await exec(ffprobePath,['-v','error','-select_streams','v:0','-show_entries','stream=nb_frames','-of','json',path],{env:openFilmEnv()})
  assert.equal(Number(JSON.parse(probe.stdout).streams[0].nb_frames),72)
  const samples=await exec(ffmpegPath,['-v','info','-ss','0.7','-i',path,'-t','0.2','-vn','-af','volumedetect','-f','null','-'],{env:openFilmEnv()})
  assert.match(samples.stderr,/mean_volume: -(?:[12]\d|3\d)\./)
})

test('a newer user message during automatic assembly prevents publication while preserving all source assets',async t=>{
  const f=await fixture(t),event=f.repository.event.bind(f.repository)
  f.repository.createRun('P',{turnId:'root',message:'做两镜头视频'})
  let steered=false
  f.repository.event=(id,type,value)=>{event(id,type,value);if(type==='agent.progress'&&!steered){steered=true;f.repository.createRun('P',{turnId:'new-input',message:'先改一下音乐'})}}
  await assert.rejects(f.studio.timelines.deliver('P',f.input,{projectId:'P',continuationRootId:'root',generationContinuation:true,assemblyOnly:true}),{code:'CONTINUATION_SUPERSEDED'})
  assert.equal(f.workspace.listAssets('P').filter(row=>row.meta.localDelivery).length,0)
  for(const asset of f.assets)assert.ok((await stat(f.workspace.localFilePath(asset.filePath))).size>0)
})
