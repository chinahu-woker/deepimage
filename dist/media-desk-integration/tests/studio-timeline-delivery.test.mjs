import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm,readFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {WorkspaceStore} from '../media-desk/src/db/workspace-store.js'
import {StudioRepository} from '../media-desk/src/studio/repository.js'
import {StudioCanvasFiles} from '../media-desk/src/studio/canvas-files.js'
import {StudioTimelines} from '../media-desk/src/studio/timelines.js'
import {continueAfterGeneration} from '../media-desk/src/studio/auto-continuation.js'
import {prepareMediaTools,ffmpegPath,openFilmEnv} from '../media-desk/src/openfilm-runtime.js'
import {canvasSchemas} from '../../toonflow-integration/packages/tools/canvas/src/runtime.ts'

test('native generation hands its fresh immutable asset to an editable timeline and reads back the actual MP4 export',async t=>{
  const root=await mkdtemp(join(tmpdir(),'studio-timeline-v2-')),workspace=new WorkspaceStore(root)
  workspace.createProject({id:'P',title:'隔离交付验收'})
  const state={items:[{id:'P',title:'隔离交付验收',videoProject:{toonflow:{canvasId:'main.json'}}}]}
  const legacy={root,filesDir:workspace.filesDir,read:async()=>state,mutate:async(_,fn)=>fn(state)}
  const repository=new StudioRepository(workspace),files=new StudioCanvasFiles(workspace,legacy)
  state.items[0].videoProject.toonflow.directory=files.directory('P')
  t.after(async()=>{await files.stop();workspace.close();await rm(root,{recursive:true,force:true})})
  await prepareMediaTools()
  const source=join(workspace.filesDir,'new.mp4')
  await promisify(execFile)(ffmpegPath,['-nostdin','-v','error','-f','lavfi','-i','color=c=red:s=160x90:r=24','-t','1','-c:v','libx264','-pix_fmt','yuv420p',source],{env:openFilmEnv()})
  const bytes=await readFile(source),asset=workspace.addAsset('P',{kind:'video',filePath:'media-desk/files/new.mp4'})
  const graph={toonflowCanvas:true,nodes:[{id:'real-shot',type:'remote-videoGenerationNode',data:{label:'镜头'}}],edges:[]}
  await files.write('P','main.json',JSON.stringify(graph))
  const actions=[],sessionId='a1b2c3d4-1234-4321-abcd-000000000001',exportRevision='delivery/'+'a'.repeat(64)
  let assembled,exportRequest,continuation
  const studio={workspace,legacy,repository,canvasFiles:files,runtime:{closed:false},objects:{captureAsset:(_id,row)=>({resourceId:row.id,versionId:'v1'})},
    readCanvas:async()=>({...JSON.parse((await files.read('P','main.json')).body),canvasId:'main.json'}),desk:{harness:async body=>{continuation=body}}}
  studio.desk.toonflow={canvasTarget:async()=>({directory:files.directory('P'),canvasId:'main.json'}),call:async(name,args)=>{
    assert.equal(name,'groupTimeline');canvasSchemas.groupTimeline.parse(args);actions.push(args.action)
    if(args.action==='assemble'){assembled=args;return {details:{groupId:args.groupId}}}
    if(args.action==='read')return {details:{ready:true,sessionId}}
    if(args.action==='inspectTimeline')return {details:{revision:'timeline/1',sequenceId:null}}
    if(args.action==='readDeliverySequences')return {details:{sequences:[{id:'main',revision:exportRevision}]}}
    if(args.action==='startAgentExport'){assert.equal(args.revision,exportRevision);exportRequest=args;return {details:{status:'rendering'}}}
    if(args.action==='agentExportStatus'){
      const path=`assets/${exportRequest.requestId}/成片.mp4`
      await files.write('P',path,(await files.read('P',assembled.sources[0].path)).body)
      const current=JSON.parse((await files.read('P','main.json')).body)
      current.nodes.push({id:exportRequest.requestId,type:'remote-videoNode',data:{outputs:{video:{dataType:'VIDEO',value:{url:path,mimeType:'video/mp4'}}},freeCutExport:{editorId:assembled.groupId,sourceCanvas:'main.json',revision:exportRevision}}})
      await files.write('P','main.json',JSON.stringify(current));return {details:{status:'completed',revision:exportRevision}}
    }
    assert.fail('unexpected action '+args.action)
  }}
  repository.createRun('P',{turnId:'root',message:'制作视频',canvasId:'main.json'});repository.updateRun('root',{status:'completed'})
  workspace.db.exec('CREATE TABLE studio_agent_loops(run_id TEXT,lane TEXT,state_json TEXT)')
  workspace.db.prepare('INSERT INTO studio_agent_loops VALUES(?,?,?)').run('root','main',JSON.stringify({output:'video'}))
  const fee=repository.requestApproval('P',{runId:'root',binding:{},reason:'test'});repository.settleApproval('P',fee.id,{})
  workspace.listJobs=()=>[{id:'job',nodeId:'task-node-hidden',status:'completed',outputAssetId:asset.id,request:{runId:'root',nativeInput:{nodeId:'real-shot'}}}]
  continueAfterGeneration(studio,'P',repository.getRun('root'))
  studio.timelines=new StudioTimelines(studio)
  const created=await studio.timelines.create('P',{nodeIds:['real-shot'],sourceAssets:continuation.completedGenerations,requestId:'one-create'},new AbortController().signal)
  assert.deepEqual((await files.read('P',assembled.sources[0].path)).body,bytes)
  const result=await studio.timelines.export('P',{groupId:created.groupId,requestId:'one-export'},continuation,new AbortController().signal)
  assert.equal(result.asset.kind,'video');assert.equal(result.inspection.width,160);assert.equal(result.inspection.height,90)
  assert.deepEqual(await readFile(workspace.localFilePath(result.asset.filePath)),bytes)
  const replay=await studio.timelines.export('P',{groupId:created.groupId,requestId:'one-export'},continuation,new AbortController().signal)
  assert.equal(replay.asset.id,result.asset.id);assert.equal(actions.filter(x=>x==='startAgentExport').length,1)
})
