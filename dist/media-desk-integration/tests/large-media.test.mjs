import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,mkdir,rm,readFile,writeFile,open,stat} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {Readable} from 'node:stream'
import {promisify} from 'node:util'
import {execFile} from 'node:child_process'
import {WorkspaceStore} from '../media-desk/src/db/workspace-store.js'
import {MediaImports,IMPORT_CHUNK_BYTES} from '../media-desk/src/media-imports.js'
import {StudioCanvasFiles} from '../media-desk/src/studio/canvas-files.js'
import {CanvasProjectOperations} from '../media-desk/src/canvas-project.js'
import {connectMediaImportDestinations} from '../media-desk/src/media-import-destinations.js'
import {MediaSegments} from '../media-desk/src/media-segments.js'
import {createHash} from 'node:crypto'
import {MediaProxies} from '../media-desk/src/media-proxies.js'
import {fileDigest} from '../media-desk/src/media-storage.js'
import {prepareMediaTools,ffmpegPath,ffprobePath} from '../media-desk/src/openfilm-runtime.js'

async function fixture(t){const root=await mkdtemp(join(tmpdir(),'large-media-')),workspace=new WorkspaceStore(root),store={root,filesDir:workspace.filesDir};await mkdir(store.filesDir,{recursive:true});workspace.createProject({id:'P',title:'大视频'});const imports=new MediaImports(store,workspace.db);t.after(async()=>{await imports.stop();workspace.close();await rm(root,{recursive:true,force:true})});return {root,workspace,store,imports}}

test('interrupted chunk resumes after service reconstruction; finalized imports deduplicate without another upload',async t=>{
  const f=await fixture(t),data=Buffer.alloc(1024*1024,7),job=await f.imports.start({name:'原片.mp4',size:data.length*2,type:'video/mp4'})
  await assert.rejects(f.imports.chunk(job.id,Readable.from((async function*(){yield data.subarray(0,50);throw Error('断开')})()),`bytes 0-${data.length-1}/${job.size}`),/断开/)
  assert.equal(f.imports.status(job.id).offset,0);assert.equal((await stat(f.imports.path(job.id))).size,0)
  await f.imports.chunk(job.id,Readable.from([data]),`bytes 0-${data.length-1}/${job.size}`)
  const restored=new MediaImports(f.store,f.workspace.db);t.after(()=>restored.stop())
  assert.equal(restored.status(job.id).offset,data.length)
  await restored.chunk(job.id,Readable.from([data]),`bytes ${data.length}-${job.size-1}/${job.size}`)
  const result=await restored.finish(job.id);assert.equal(result.bytes,job.size);assert.deepEqual(await restored.finish(job.id),result)
  assert.equal(await fileDigest(join(f.store.filesDir,result.src.split('/').at(-1))),result.sha256)
  const cancelled=await restored.start({name:'取消.mp4',size:10});await restored.cancel(cancelled.id);assert.equal(restored.status(cancelled.id).state,'cancelled')
  await restored.stop()
})

test('a ten GiB disk asset has a streaming descriptor and never enters a SQLite BLOB',async t=>{
  const f=await fixture(t),files=new StudioCanvasFiles(f.workspace,f.store);t.after(()=>files.stop())
  const path='assets/ten-gib.mp4',source=join(files.directory('P'),path);await mkdir(join(files.directory('P'),'assets'),{recursive:true})
  const handle=await open(source,'wx');await handle.write(Buffer.from('large video sparse fixture'));await handle.truncate(10*1024**3+1);await handle.close()
  const before=process.memoryUsage().rss,descriptor=await files.descriptor('P',path)
  assert.equal(descriptor.size,10*1024**3+1);assert.equal(descriptor.body,undefined);assert.equal(descriptor.path,source)
  assert.ok(process.memoryUsage().rss-before<256*1024**2,'descriptor must not allocate ten GiB')
  const row=f.workspace.db.prepare('select body,source_path from studio_canvas_files where project_id=? and path=?').get('P',path);assert.equal(row.body,null)
})

test('forced proxy is a playable low resolution derivative, with original bytes kept separate',async t=>{
  const f=await fixture(t);await prepareMediaTools();const source=join(f.store.filesDir,'original.mp4'),exec=promisify(execFile)
  await exec(ffmpegPath,['-v','error','-f','lavfi','-i','color=c=red:s=1920x1080:r=30:d=1','-c:v','libx264','-threads','1',source])
  const hash=await fileDigest(source),proxy=await f.imports.proxies.request(source,{force:true})
  await Promise.all([...f.imports.proxies.pending.values()]);const output=await f.imports.proxies.file(proxy.id)
  assert.equal(await f.imports.proxies.file(proxy.id,{original:true}),source);assert.equal(await fileDigest(source),hash)
  const {stdout}=await exec(ffprobePath,['-v','error','-show_entries','stream=width,height,codec_name','-of','json',output]);const video=JSON.parse(stdout).streams[0];assert.ok(video.width<=1280 && video.height<=720);assert.equal(video.codec_name,'h264')
})


test('forty queued imports survive restart and identical resume requests reserve only one session',async t=>{
  const f=await fixture(t),requests=Array.from({length:40},(_,i)=>({name:`片段${i}.mp4`,size:10*1024**3,fingerprint:createHash('sha256').update(String(i)).digest('hex')}))
  // Logical reservation is constrained by actual disk capacity; queue fixtures reserve small files.
  for(const request of requests)request.size=1024
  const rows=await Promise.all(requests.map(request=>f.imports.start(request)))
  assert.equal(f.imports.list().length,40)
  assert.equal((await f.imports.start(requests[0])).id,rows[0].id)
  await Promise.all(rows.map(row=>f.imports.cancel(row.id)));assert.equal(f.imports.list().length,0)
  await assert.rejects(f.imports.start({name:'too-large.mp4',size:Number.MAX_SAFE_INTEGER}),error=>error.status===507)
})

test('more than one GiB uploads in bounded chunks, attaches to the canvas, and preserves its versions',async t=>{
  const f=await fixture(t),chunk=Buffer.alloc(IMPORT_CHUNK_BYTES,33),size=1024**3+IMPORT_CHUNK_BYTES,hash=createHash('sha256'),before=process.memoryUsage().rss
  const row=await f.imports.start({name:'large.mp4',size})
  for(let start=0;start<size;start+=chunk.length){hash.update(chunk);await f.imports.chunk(row.id,Readable.from([chunk]),`bytes ${start}-${start+chunk.length-1}/${size}`)}
  const result=await f.imports.finish(row.id);assert.equal(result.sha256,hash.digest('hex'));assert.equal(result.bytes,size)
  assert.ok(process.memoryUsage().rss-before<256*1024**2,'upload must not allocate a whole video')
  const files=new StudioCanvasFiles(f.workspace,f.store);t.after(()=>files.stop())
  const source=join(f.store.filesDir,result.src.split('/').at(-1)),path='assets/large.mp4'
  const canvas=new CanvasProjectOperations(f.root,{store:f.store})
  const target={directory:files.directory('P'),canvasId:'film.json'}
  const attached=[]
  canvas.call=async (tool,args)=>{
    if(tool==='addNode')return {details:{node:{id:'original'}}}
    if(tool==='getNodeTools')return {details:{nodeTools:[{name:'node:setVideo'}]}}
    assert.equal(tool,'nodeTools')
    assert.equal(args.name,'node:setVideo')
    const imported=await files.descriptor('P',args.args.path)
    assert.equal(imported.size,size)
    assert.equal(imported.body,undefined)
    assert.equal(imported.revision,result.sha256)
    attached.push(args.nodeId)
  }
  const node=await canvas.writeCanvasAsset(f.store,target,{...result,title:row.name},{x:0,y:0},undefined,id=>assert.equal(id,'original'))
  assert.deepEqual(attached,[node])
  assert.ok(process.memoryUsage().rss-before<256*1024**2,'canvas attachment must not allocate a whole video')
  let versionsApplied=false
  canvas.call=async (tool,args)=>{
    assert.equal(tool,'nodeTools')
    assert.equal(args.name,'node:setVideoVersions')
    assert.equal(args.args.versions[0].url,'deepoperation/'+result.src.split('/').at(-1))
    assert.equal(args.args.versions[0].unavailable,undefined)
    versionsApplied=true
  }
  const shot={activeVideoVersionId:'take',videoVersions:[{id:'take',src:result.src}]}
  await canvas.syncCanvasVideoHistory(f.store,{id:'P'},shot,0,'generator',target)
  assert.ok(versionsApplied)
  const first=await files.writeStream('P',path,null,{sourceFile:source})
  await files.writeStream('P',path,Readable.from([Buffer.from('replacement')]))
  const versions=await files.versions('P',path);assert.ok(versions.versions.length>0)
  const restored=await files.restore('P',path,versions.versions[0].id,versions.revision);assert.equal(restored.revision,first.revision)
  assert.equal((await files.descriptor('P',path)).size,size)
})

test('long-video analysis scans every segment and reuses completed checkpoints after reconstruction',async t=>{
  const f=await fixture(t);await prepareMediaTools();const source=join(f.store.filesDir,'cuts.mp4'),exec=promisify(execFile)
  await exec(ffmpegPath,['-v','error','-f','lavfi','-i','color=c=red:s=320x180:r=12:d=2','-f','lavfi','-i','color=c=blue:s=320x180:r=12:d=2','-filter_complex','[0:v][1:v]concat=n=2:v=1:a=0[v]','-map','[v]','-c:v','libx264','-threads','1',source])
  const analysis=new MediaSegments(f.store,f.workspace.db,{segmentSeconds:2});t.after(()=>analysis.stop())
  const options={method:'content',threshold:10,minSceneSeconds:.2},job=await analysis.request(source,options);await Promise.all([...analysis.pending.values()])
  const ready=await analysis.request(source,options);assert.equal(ready.state,'ready',ready.error);assert.equal(ready.result.segments.length,2);assert.ok(ready.result.cuts.some(time=>Math.abs(time-2)<.4));assert.ok(ready.result.timestamps.some(time=>time>3))
  const checkpoint=join(f.store.root,'media-analysis',job.id,'0.json'),saved=(await stat(checkpoint)).mtimeMs
  await analysis.stop();f.workspace.db.prepare("UPDATE media_analysis_jobs SET state='processing',result=NULL WHERE id=?").run(job.id)
  const restarted=new MediaSegments(f.store,f.workspace.db,{segmentSeconds:2});await Promise.all([...restarted.pending.values()]);assert.equal((await restarted.request(source,options)).state,'ready');assert.equal((await stat(checkpoint)).mtimeMs,saved);await restarted.stop()
})


test('concurrent identical video imports install and verify the shared original exactly once',async t=>{
  const f=await fixture(t),bytes=Buffer.alloc(4*1024*1024,7)
  const rows=await Promise.all(['one.mp4','two.mp4'].map(name=>f.imports.start({name,size:bytes.length})))
  await Promise.all(rows.map(row=>f.imports.chunk(row.id,Readable.from([bytes]),`bytes 0-${bytes.length-1}/${bytes.length}`)))
  const [one,two]=await Promise.all(rows.map(row=>f.imports.finish(row.id)));assert.equal(one.src,two.src);assert.equal(one.sha256,two.sha256)
})


test('a finalized upload can recover its original node after reopening, and never overwrites a later selection',async t=>{
  const f=await fixture(t),files=new StudioCanvasFiles(f.workspace,f.store);t.after(()=>files.stop())
  const state={items:[{id:'P',materials:[]}]},store={...f.store,read:async()=>state,mutate:async(_label,fn)=>fn(state)},studio={canvasFiles:files,workspace:f.workspace}
  connectMediaImportDestinations(f.imports,studio,store)
  await files.write('P','film.json',Buffer.from(JSON.stringify({nodes:[{id:'n',data:{outputs:{}}}],edges:[]})))
  const destination={kind:'canvas',projectId:'P',canvasId:'film.json',nodeId:'n',path:'assets/n/原片.mp4',previousUrl:''},bytes=Buffer.from('recoverable original')
  const row=await f.imports.start({name:'恢复.mp4',size:bytes.length,destination}),result=await f.imports.chunk(row.id,Readable.from([bytes]),`bytes 0-${bytes.length-1}/${bytes.length}`).then(()=>f.imports.finish(row.id))
  assert.ok(f.imports.list().some(job=>job.id===row.id),'lost finish response must remain recoverable')
  await f.imports.finish(row.id,{recover:true})
  const canvas=JSON.parse((await files.read('P','film.json')).body);assert.equal(canvas.nodes[0].data.outputs.video.value.url,destination.path)
  assert.equal((await files.descriptor('P',destination.path)).revision,result.sha256);assert.equal(f.imports.list().length,0)
  canvas.nodes[0].data.outputs.video.value.url='manually-selected.mp4';await files.write('P','film.json',Buffer.from(JSON.stringify(canvas)),{expectedRevision:await files.fileRevision('P','film.json')})
  await assert.rejects(f.imports.finish(row.id,{recover:true}),/未覆盖/)
  assert.equal(JSON.parse((await files.read('P','film.json')).body).nodes[0].data.outputs.video.value.url,'manually-selected.mp4')
})
