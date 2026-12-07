import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,mkdir,writeFile,readFile,readdir,copyFile,rm,symlink} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {Readable} from 'node:stream'
import {createHash} from 'node:crypto'
import {WorkspaceStore} from '../media-desk/src/db/workspace-store.js'
import {StudioCanvasFiles} from '../media-desk/src/studio/canvas-files.js'
import {StudioCanvasApi} from '../media-desk/src/studio/canvas-api.js'
import {routeUnifiedV2} from '../media-desk/src/v2-routes.js'
import {listLibraryAssets,copyLibraryAsset} from '../media-desk/src/asset-library.js'

async function fixture(t) {
  const root=await mkdtemp(join(tmpdir(),'canvas-library-')),workspace=new WorkspaceStore(root)
  for(const id of ['P','Q'])workspace.createProject({id,title:id})
  const legacy={root,filesDir:workspace.filesDir,read:async()=>({items:[{id:'P'},{id:'Q'}]})}
  const files=new StudioCanvasFiles(workspace,legacy)
  const studio={workspace,legacy,canvasFiles:files,runtime:{closed:false},project:async()=>({})}
  studio.canvasApi=new StudioCanvasApi(studio)
  const desk={studio,workspaceStore:workspace}
  t.after(async()=>{await files.stop();workspace.close();await rm(root,{recursive:true,force:true})})
  async function request(action,{method='GET',project='P',params={},body={},owner=true,raw=false,scope='assets'}={}) {
    const api='canvas-api/'+scope+'/'+action
    const url=new URL('http://localhost/media-desk/v2/projects/'+project+'/'+api)
    for(const [key,value] of Object.entries(params))url.searchParams.set(key,value)
    const req=raw && body instanceof Readable ? body : Readable.from(['GET','HEAD'].includes(method)?[]:[raw?body:Buffer.from(JSON.stringify(body))])
    req.method=method;req.headers={'content-type':raw?'application/octet-stream':'application/json'}
    const res={statusCode:200,headers:{},setHeader(k,v){this.headers[k]=v},writeHead(code,headers){this.statusCode=code;Object.assign(this.headers,headers)},end(value){this.body=value}}
    const ctx={get:()=>({admit:()=>({peer:{principal:{kind:owner?'owner':'viewer'}}})})}
    await routeUnifiedV2(ctx,desk,req,res,url,'v2/projects/'+project+'/'+api,method,{sendFile:async(_req,res,path,mime)=>{res.setHeader('content-type',mime);res.end(await readFile(path))}})
    return {...res,json:Buffer.isBuffer(res.body)?undefined:JSON.parse(res.body)}
  }
  return {root,workspace,legacy,files,studio,request}
}

test('generated and legacy local media remain readable by proxy previews and analysis',async t=>{
  const f=await fixture(t),bytes=Buffer.from('saved generation output')
  for(const path of ['generated.mp4','generated.wav']) {
    await f.files.write('P',path,bytes)
    const row=f.workspace.db.prepare('SELECT body,source_path FROM studio_canvas_files WHERE project_id=? AND path=?').get('P',path)
    assert.equal(row.body,null)
    assert.deepEqual(await readFile((await f.files.descriptor('P',path)).path),bytes)
  }
  // This is the storage shape used by earlier generation deliveries.
  await f.files.writeFile('P','legacy.mp4',bytes)
  assert.ok(f.workspace.db.prepare('SELECT body FROM studio_canvas_files WHERE project_id=? AND path=?').get('P','legacy.mp4').body)
  const seen=[]
  f.studio.desk={mediaImports:{
    proxies:{request:async path=>{seen.push(path);return {original:true}}},
    analysis:{request:async path=>{seen.push(path);return {status:'completed'}}}
  }}
  const proxy=await f.request('proxy',{scope:'media',params:{path:'legacy.mp4'}})
  assert.equal(proxy.statusCode,200);assert.equal(proxy.json.data.original,true)
  assert.equal((await f.request('analysis',{scope:'media',params:{path:'legacy.mp4'}})).statusCode,200)
  assert.deepEqual(seen,[join(f.files.directory('P'),'legacy.mp4'),join(f.files.directory('P'),'legacy.mp4')])
})

test('native asset API reads the existing global library including nested files and empty folders',async t=>{
  const f=await fixture(t),root=join(f.root,'toonflow/assets')
  await mkdir(join(root,'人物'),{recursive:true});await mkdir(join(root,'空文件夹'))
  await writeFile(join(root,'人物','主角.png'),'existing original')
  const result=await f.request('list')
  assert.equal(result.statusCode,200)
  assert.equal(result.json.data.entries.find(row=>row.name==='人物').children[0].path,'人物/主角.png')
  assert.deepEqual(result.json.data.entries.find(row=>row.name==='空文件夹').children,[])
  const media=await f.request('read',{project:'Q',params:{path:'人物/主角.png'}})
  assert.equal(media.body.toString(),'existing original');assert.equal(media.headers['content-type'],'image/png')
  assert.equal(media.headers['content-security-policy'],'sandbox')
})

test('native binary uploads retain exact bytes, appear in the existing picker and cannot overwrite an occupied name',async t=>{
  const f=await fixture(t),bytes=Buffer.from([0,255,34,123,128,10,66])
  assert.equal((await f.request('mkdir',{method:'POST',body:{path:'视频'}})).statusCode,200)
  const upload=()=>f.request('save',{method:'PUT',params:{path:'视频/片段.mp4'},raw:true,body:bytes})
  assert.equal((await upload()).statusCode,200);assert.equal((await upload()).statusCode,200)
  const rows=await listLibraryAssets(f.legacy,'P')
  assert.equal(rows.length,1);assert.equal(rows[0].libraryPath,'视频/片段.mp4')
  assert.deepEqual((await f.request('read',{params:{path:'视频/片段.mp4',download:'true'}})).body,bytes)
  const conflict=await f.request('save',{method:'PUT',raw:true,params:{path:'视频/片段.mp4'},body:Buffer.from('replacement')})
  assert.equal(conflict.statusCode,409)
  assert.deepEqual(await readFile(join(f.root,'toonflow/assets/视频/片段.mp4')),bytes)
})

test('local FreeCut imports preserve videos over 100 MB on disk without putting their bytes in SQLite',async t=>{
  const f=await fixture(t),path='assets/freecut/'+'a'.repeat(64)+'/media/shot/original.mp4'
  const chunk=Buffer.alloc(1024*1024,123),hash=createHash('sha256')
  function source(){return Readable.from((async function*(){for(let i=0;i<110;i++)yield chunk})())}
  for(let i=0;i<110;i++)hash.update(chunk)
  const uploaded=await f.request('write',{scope:'workspaces/files',method:'PUT',raw:true,body:source(),params:{path,editorDraft:'true'}})
  assert.equal(uploaded.statusCode,200)
  const expected=hash.digest('hex'),file=await f.files.read('P',path)
  assert.equal(file.body.length,110*1024*1024);assert.equal(file.revision,expected)
  const row=f.workspace.db.prepare('SELECT body,source_path FROM studio_canvas_files WHERE project_id=? AND path=?').get('P',path)
  assert.equal(row.body,null);assert.equal(row.source_path,join(f.files.directory('P'),path))
  // The library/Agent entry must accept the same local video, keep one
  // content-addressed project copy and preserve the original file.
  await copyFile(row.source_path,join(f.workspace.filesDir,'large.mp4'))
  const asset=f.workspace.addAsset('P',{kind:'video',filePath:'media-desk/files/large.mp4'})
  const imported=await f.files.materializeAsset('P',asset.id)
  assert.equal(await f.files.fileRevision('P',imported.path),expected)
  assert.deepEqual(await f.files.materializeAsset('P',asset.id),imported)
  assert.equal(f.workspace.db.prepare('SELECT body FROM studio_canvas_files WHERE project_id=? AND path=?').get('P',imported.path).body,null)
  // Ordinary local video writes use the same streaming path. Other principals
  // still cannot write into the project.
  assert.equal((await f.request('write',{scope:'workspaces/files',method:'PUT',raw:true,body:source(),params:{path:'ordinary.mp4'}})).statusCode,200)
  assert.equal((await f.request('write',{scope:'workspaces/files',method:'PUT',raw:true,body:Buffer.from('no'),owner:false,params:{path,editorDraft:'true'}})).statusCode,403)
})

test('interrupted or oversized editor copies keep the original file and reject stale or duplicate writes',async t=>{
  const f=await fixture(t),path='assets/freecut/'+'b'.repeat(64)+'/media/shot/original.mp4',bytes=Buffer.from('original video bytes')
  const first=await f.files.writeStream('P',path,Readable.from([bytes]))
  await assert.rejects(f.files.writeStream('P',path,Readable.from((async function*(){yield Buffer.from('partial');throw new Error('interrupted')})())),/interrupted/)
  await assert.rejects(f.files.writeStream('P',path,Readable.from([Buffer.alloc(20)]),{maxBytes:10}),error=>error.code==='BODY_TOO_LARGE')
  await assert.rejects(f.files.writeStream('P',path,Readable.from([bytes]),{exclusive:true}),error=>error.code==='EEXIST')
  await assert.rejects(f.files.writeStream('P',path,Readable.from([bytes]),{expectedRevision:'stale'}),error=>error.code==='REVISION_CONFLICT')
  const emit=f.workspace.emitProjectEvent
  f.workspace.emitProjectEvent=()=>{throw new Error('commit failed')}
  await assert.rejects(f.files.writeStream('P',path,Readable.from([Buffer.from('replacement')])),/commit failed/)
  f.workspace.emitProjectEvent=emit
  const saved=await f.files.read('P',path)
  assert.deepEqual(saved.body,bytes);assert.equal(saved.revision,first.revision)
  assert.deepEqual(f.files.list('P',path.slice(0,path.lastIndexOf('/'))).map(row=>row.name),['original.mp4'])
  assert.deepEqual(await readdir(join(f.files.directory('P'),path.slice(0,path.lastIndexOf('/')))),['original.mp4'])
  const occupied=path.replace('original.mp4','occupied.mp4')
  await writeFile(join(f.files.directory('P'),occupied),bytes)
  await assert.rejects(f.files.writeStream('P',occupied,Readable.from([Buffer.from('replacement')]),{exclusive:true}),error=>error.code==='EEXIST')
  assert.deepEqual(await readFile(join(f.files.directory('P'),occupied)),bytes)
})

test('folder moves and explicit removal preserve existing project references',async t=>{
  const f=await fixture(t)
  await f.request('mkdir',{method:'POST',body:{path:'原目录'}})
  await f.request('save',{method:'PUT',raw:true,params:{path:'原目录/海报.png'},body:Buffer.from('poster bytes')})
  const [row]=await listLibraryAssets(f.legacy,'P')
  const imported=await copyLibraryAsset(f.legacy,{path:row.libraryPath,id:row.id})
  assert.equal((await f.request('rename',{method:'POST',body:{path:'原目录',target:'新目录'}})).statusCode,200)
  assert.equal((await f.request('remove',{method:'DELETE',body:{path:'新目录'}})).statusCode,409)
  assert.equal((await f.request('remove',{method:'DELETE',body:{path:'新目录/海报.png'}})).statusCode,200)
  assert.equal((await f.request('remove',{method:'DELETE',body:{path:'新目录'}})).statusCode,200)
  assert.equal((await readFile(f.workspace.localFilePath(imported.src))).toString(),'poster bytes')
  assert.deepEqual((await f.request('list',{project:'Q'})).json.data.entries,[])
})

test('native image formats receive their display MIME and renaming never replaces another saved file',async t=>{
  const f=await fixture(t),svg=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>')
  await f.request('save',{method:'PUT',raw:true,params:{path:'海报.svg'},body:svg})
  await f.request('save',{method:'PUT',raw:true,params:{path:'保留.svg'},body:Buffer.from('manual original')})
  assert.equal((await f.request('read',{params:{path:'海报.svg'}})).headers['content-type'],'image/svg+xml')
  assert.equal((await f.request('rename',{method:'POST',body:{path:'海报.svg',target:'保留.svg'}})).statusCode,409)
  assert.equal((await f.request('read',{params:{path:'保留.svg'}})).body.toString(),'manual original')
  assert.equal((await f.request('rename',{method:'POST',body:{path:'海报.svg',target:'新海报.svg'}})).statusCode,200)
  assert.deepEqual((await f.request('read',{params:{path:'新海报.svg'}})).body,svg)
})

test('library API denies non-owner reads and writes and rejects path or symlink escapes',async t=>{
  const f=await fixture(t)
  assert.equal((await f.request('list',{owner:false})).statusCode,403)
  assert.equal((await f.request('save',{owner:false,method:'PUT',raw:true,params:{path:'x.txt'},body:Buffer.from('no')})).statusCode,403)
  await f.request('mkdir',{method:'POST',body:{path:'安全目录'}})
  await writeFile(join(f.root,'private.txt'),'private bytes')
  await symlink(f.root,join(f.root,'toonflow/assets/外部目录'))
  await symlink(join(f.root,'private.txt'),join(f.root,'toonflow/assets/外部.txt'))
  for(const path of ['../../private.txt','/private.txt','外部目录/private.txt','外部.txt','.'])assert.notEqual((await f.request('read',{params:{path}})).statusCode,200,path)
  for(const path of ['外部目录/new.txt','../new.txt'])assert.notEqual((await f.request('save',{method:'PUT',raw:true,params:{path},body:Buffer.from('no')})).statusCode,200,path)
  assert.deepEqual((await f.request('list')).json.data.entries.map(row=>row.name),['安全目录'])
  assert.equal((await f.request('save',{method:'POST',body:{path:'no.txt'}})).statusCode,405)
})
