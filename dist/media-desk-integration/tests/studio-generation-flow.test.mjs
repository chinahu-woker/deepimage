import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm,writeFile,readFile,readdir,stat} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {promisify} from 'node:util'
import {execFile} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import {WorkspaceStore} from '../media-desk/src/db/workspace-store.js'
import {StudioService} from '../media-desk/src/studio/service.js'
import {StudioLegacyTasks} from '../media-desk/src/studio/legacy-tasks.js'
import {mediaModelId} from '../media-desk/src/toonflow.js'
import {generationSource,assertGenerationSource} from '../media-desk/src/studio/generation-source.js'
import {videoOutputIssue} from '../src/video-pricing.js'
import {createStudioMediaPreview} from '../media-desk/src/studio/media-preview.js'
import {prepareMediaTools,ffmpegPath,ffprobePath,openFilmEnv} from '../media-desk/src/openfilm-runtime.js'
import {makeVideoBody,prepareWanReferences} from '../src/video-generation.js'

async function fixture(t) {
  const root=await mkdtemp(join(tmpdir(),'studio-generation-')),workspace=new WorkspaceStore(root)
  workspace.createProject({id:'P',title:'镜头工程'})
  const provider={id:'newapi:1:video:wan3.0-video-prime',protocol:'newapi-video',model:'wan3.0-video-prime'}
  const modelKey=JSON.stringify(['deepoperation',mediaModelId('video',provider.id)])
  const graph={canvasId:'film.json',revision:'initial',nodes:['one','two'].map(id=>({id,type:'remote-videoGenerationNode',position:{x:0,y:0},data:{model:modelKey,prompt:id,ratio:'16:9',duration:3,resolution:'1080p'}})),edges:[]}
  const desk={workspaceStore:workspace,settings:{readRaw:async()=>({})},activeCatalog:()=>({id:'1'}),video:{adapter:{list:async()=>[provider],outputIssue:(_id,args)=>videoOutputIssue(provider,args)}}}
  const service=new StudioService({}, {root,read:async()=>({items:[{id:'P',title:'镜头工程'}]})},desk)
  new StudioLegacyTasks(service)
  service.project=async()=>({})
  service.readCanvas=async()=>structuredClone(graph)
  service.canvasFiles={read:async()=>({body:JSON.stringify(graph)})}
  desk.toonflow={canvasTarget:async()=>({canvasId:'film.json'}),call:async(name,args)=>{
    assert.equal(name,'studio:prepare-generation')
    // Another shot completes between the read and its browser action.
    graph.revision='updated-by-other-shot';graph.viewport={zoom:2};graph.nodes.find(n=>n.id!==args.nodeId).data.progress=100
    assertGenerationSource(graph,args.nodeId,args.source)
    const node=graph.nodes.find(n=>n.id===args.nodeId);node.data.model=args.model
    await service.canvasApi.prepare('P',{taskId:args.requestId,nodeId:node.id,canvasPath:'film.json',mediaType:'video',modelId:provider.id,prompt:node.data.prompt,duration:3,ratio:node.data.ratio,resolution:'1080p'})
    return {details:{status:'generating'}}
  }}
  t.after(async()=>{workspace.close();await rm(root,{recursive:true,force:true})})
  return {root,workspace,service,graph,provider,desk}
}

test('shot generation tolerates unrelated canvas changes and a confirmed request dispatches exactly once',async t=>{
  const {service,workspace,graph,provider}=await fixture(t)
  const approvals=await Promise.all(['one','two'].map(nodeId=>service.generate('P',{nodeId,modelId:provider.id,canvasId:'film.json'})))
  assert.equal(approvals.length,2)
  let submissions=0
  service.performGeneration=async(projectId,job)=>{
    await service.beforeGenerationRequest(job);submissions++
    workspace.updateJob(job.id,{status:'completed'})
    service.repository.settleApproval(projectId,job.request.approvalId,{jobId:job.id})
  }
  await assert.rejects(service.canvasApi.execute('P',approvals[0].id),{code:'APPROVAL_REQUIRED'})
  assert.equal(submissions,0)
  service.repository.decideApproval('P',approvals[0].id,true)
  graph.nodes[0].data.prompt='人工修改'
  await assert.rejects(service.canvasApi.execute('P',approvals[0].id),{code:'APPROVAL_STALE'})
  graph.nodes[0].data.prompt='one';graph.nodes[1].position.x=900
  const results=await Promise.allSettled([service.canvasApi.execute('P',approvals[0].id),service.canvasApi.execute('P',approvals[0].id)])
  await Promise.allSettled([...service.generations.values()])
  assert.equal(results.filter(row=>row.status==='fulfilled').length,1)
  assert.equal(submissions,1)
  assert.equal(service.repository.approval('P',approvals[1].id).status,'pending')
})

test('target input, reference output and unresolved task changes are checked without using the global revision',()=>{
  const graph={nodes:[{id:'n',type:'remote-videoGenerationNode',data:{prompt:'original'}},{id:'ref',data:{outputs:{out:{value:{url:'a.png'}}}}}],edges:[{id:'e',source:'ref',sourceHandle:'out',target:'n'}]}
  const source=generationSource(graph,'n')
  graph.nodes[0].position={x:500,y:500};graph.nodes[0].data.agentVideoResult={status:'completed'}
  assert.doesNotThrow(()=>assertGenerationSource(graph,'n',source))
  graph.nodes[1].data.outputs.out.value.url='b.png'
  assert.throws(()=>assertGenerationSource(graph,'n',source),/REVISION_CONFLICT/)
  graph.nodes[1].data.outputs.out.value.url='a.png';graph.nodes[0].data.mediaTask={state:'running'}
  assert.throws(()=>assertGenerationSource(graph,'n',source),/TASK_UNRESOLVED/)
})

test('unsupported ratios fail before approval and a changed provider contract fails before charging',async t=>{
  const {service,graph,provider,desk,workspace}=await fixture(t)
  graph.nodes[0].data.ratio='21:9'
  await assert.rejects(service.generate('P',{nodeId:'one',modelId:provider.id}),{code:'INVALID_GENERATION_SPEC'})
  assert.equal(service.repository.approvals('P').length,0)
  graph.nodes[0].data.ratio='16:9'
  const approval=await service.generate('P',{nodeId:'one',modelId:provider.id})
  service.repository.decideApproval('P',approval.id,true)
  desk.video.adapter.outputIssue=()=> '该通道已不支持此画幅'
  service.performGeneration=()=>assert.fail('must not dispatch')
  await assert.rejects(service.canvasApi.execute('P',approval.id),{code:'INVALID_GENERATION_SPEC'})
  assert.equal(service.repository.approval('P',approval.id).status,'failed')
  assert.equal(workspace.listJobs('P')[0].status,'failed')
})

test('manual canvas submission dispatches once while Agent requests still wait for their own approval',async t=>{
  const {service,workspace,provider}=await fixture(t)
  const input={taskId:randomUUID(),nodeId:'one',canvasPath:'film.json',mediaType:'video',modelId:provider.id,prompt:'one',duration:3,ratio:'16:9',resolution:'1080p'}
  let submissions=0
  service.performGeneration=async(projectId,job)=>{
    await service.beforeGenerationRequest(job);submissions++
    workspace.updateJob(job.id,{status:'completed'})
    service.repository.settleApproval(projectId,job.request.approvalId,{jobId:job.id})
  }
  const manual=await Promise.all([service.canvasApi.submit('P',input),service.canvasApi.submit('P',input)])
  await Promise.allSettled([...service.generations.values()])
  assert.equal(manual[0].approvalId,manual[1].approvalId)
  assert.equal(submissions,1)
  assert.equal(service.repository.approval('P',manual[0].approvalId).binding.origin,'canvas')
  await service.canvasApi.submit('P',input);assert.equal(submissions,1)
  const agent={...input,taskId:randomUUID(),nodeId:'two',prompt:'two',origin:'canvas'}
  workspace.db.prepare('INSERT INTO studio_native_requests VALUES(?,?,NULL)').run(agent.taskId,'P')
  const pending=await service.canvasApi.submit('P',agent)
  assert.equal(service.repository.approval('P',pending.approvalId).status,'pending')
  assert.equal(service.repository.approval('P',pending.approvalId).binding.origin,'agent')
  assert.equal(submissions,1)
  service.repository.decideApproval('P',pending.approvalId,true)
  await service.canvasApi.execute('P',pending.approvalId)
  await Promise.allSettled([...service.generations.values()]);assert.equal(submissions,2)
})

test('native audio and video references carry measured durations to the provider before any paid dispatch',async t=>{
  const {service,workspace,root,desk,provider}=await fixture(t),exec=promisify(execFile)
  await prepareMediaTools()
  const audio=join(root,'reference.mp3'),video=join(root,'reference.mp4')
  await exec(ffmpegPath,['-nostdin','-v','error','-f','lavfi','-i','sine=frequency=440:duration=0.4',audio],{env:openFilmEnv()})
  await exec(ffmpegPath,['-nostdin','-v','error','-f','lavfi','-i','color=c=blue:s=64x96:r=5','-t','0.4','-c:v','libx264',video],{env:openFilmEnv()})
  const media=new Map([['ref.mp3',await readFile(audio)],['ref.mp4',await readFile(video)]])
  service.canvasFiles={read:async(_id,path)=>({body:media.get(path)})}
  let captured
  desk.video.adapter.generate=async args=>{
    captured=args
    throw Object.assign(new Error('Stopped before provider dispatch'),{definiteRejection:true})
  }
  const binding={type:'native-generation',kind:'video',modelId:provider.id,prompt:'test',seconds:3,ratio:'16:9',resolution:'1080p',upstream:{images:[],videos:[],audios:[]},
    nativeInput:{audios:[{path:'ref.mp3',mimeType:'audio/mpeg',duration:999}],videos:[{path:'ref.mp4',mimeType:'video/mp4'}]}}
  const approval=service.repository.requestApproval('P',{binding,reason:'Test reference durations',quote:{known:false}})
  const job=workspace.createJob('P',{nodeId:'one',kind:'video',status:'submitting',request:{...binding,approvalId:approval.id}})
  await service.performGeneration('P',job,binding)
  const uploads=[]
  const references=await prepareWanReferences(provider,captured.referenceMedia,async media=>{
    uploads.push(media);return `https://relay.example/reference-${uploads.length}`
  })
  assert.doesNotThrow(()=>makeVideoBody(provider,{...captured,referenceMedia:references}))
  assert.deepEqual(uploads.map(row=>row.body),[media.get('ref.mp4'),media.get('ref.mp3')])
  assert.ok(references.every(row=>row.url.startsWith('https://') && row.duration>0))
  assert.deepEqual(captured.referenceMedia.map(row=>row.kind),['video','audio'])
  assert.ok(captured.referenceMedia.every(row=>row.duration>0 && row.duration<1))
  assert.ok(captured.referenceMedia.every(row=>row.url.startsWith('data:')))
  assert.equal(workspace.getJob(job.id).request.dispatchStarted,undefined)
})

test('generated assets expose their media type and unsupported native codecs receive a display-only preview',async t=>{
  const {root,workspace,service}=await fixture(t),exec=promisify(execFile)
  await prepareMediaTools()
  const input=join(root,'lossless.mkv'),output=join(root,'preview.mp4')
  await exec(ffmpegPath,['-nostdin','-v','error','-f','lavfi','-i','color=c=blue:s=64x96:r=5','-t','0.4','-c:v','ffv1',input],{env:openFilmEnv()})
  const source=await readFile(input),cacheRoot=join(root,'previews'),preview=await createStudioMediaPreview(source,'video',undefined,{cacheRoot})
  const [cachedName]=await readdir(cacheRoot),cachedPath=join(cacheRoot,cachedName),cachedStat=await stat(cachedPath)
  const reopened=await createStudioMediaPreview(source,'video',undefined,{cacheRoot})
  assert.deepEqual(reopened.body,preview.body)
  assert.equal((await stat(cachedPath)).mtimeMs,cachedStat.mtimeMs)
  assert.equal((await readdir(cacheRoot)).length,1)
  assert.equal(preview.mimeType,'video/mp4');await writeFile(output,preview.body)
  const {stdout}=await exec(ffprobePath,['-v','error','-show_entries','stream=codec_name,width,height','-of','json',output],{env:openFilmEnv()})
  assert.equal(JSON.parse(stdout).streams[0].codec_name,'h264')
  assert.deepEqual(await readFile(input),source)
  await writeFile(join(workspace.filesDir,'generated.mp4'),preview.body)
  const asset=workspace.addAsset('P',{kind:'video',filePath:'media-desk/files/generated.mp4'})
  const ref=service.objects.captureAsset('P',asset)
  assert.equal((await service.objects.media('P',ref.resourceId,ref.versionId)).mimeType,'video/mp4')
  await assert.rejects(createStudioMediaPreview(Buffer.from('#EXTM3U\nhttp://example.com/private'),'video'),{code:'UNDECODABLE_MEDIA'})
})
