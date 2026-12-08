import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, readFile, symlink, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { execFile } from 'node:child_process'
import dns from 'node:dns/promises'
import https from 'node:https'
import { EventEmitter } from 'node:events'
import { syncBuiltinESMExports } from 'node:module'
import { Readable } from 'node:stream'
import { promisify } from 'node:util'
import { createMediaServer } from '../../../integrations/autodl-comfyui/media/server.mjs'
import { Store } from '../media-desk/src/store.js'
import { WorkflowRunner } from '../media-desk/src/workflow-runner.js'
import { canvasMaterials, bindTurnMaterials, prepareWorkflowInputs, uploadWorkflowMedia } from '../media-desk/src/workflow-materials.js'
import { measureReference } from '../media-desk/src/reference-duration.js'
import { itemMaterials, turnMaterials } from '../media-desk/src/creative-materials.js'

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jZf8AAAAASUVORK5CYII=','base64')
const fields = {ref_image_0:{type:'image',required:true,accept_types:['image/png']},duration:{type:'integer',default:1},resolution:{type:'enum',options:['480p'],default:'480p'}}
test('replays a buffered reference upload after a transient network failure', async () => {
  let attempts = 0
  const path = '/autodl-comfyui/media/' + 'a'.repeat(48) + '.png'
  const url = await uploadWorkflowMedia({key:'test',mime:'image/png',bytes:png.length,body:png,fetcher:async (_, options) => {
    assert.equal(options.body, png)
    assert.equal(options.headers['content-length'], undefined)
    assert.equal(options.duplex, undefined)
    if (++attempts === 1) throw new TypeError('fetch failed')
    return Response.json({path}, {status:201})
  }})
  assert.equal(attempts, 2)
  assert.match(url, /autodl-comfyui\/media\/[a-f0-9]{48}\.png$/)
})
async function temporary(t) {
  const dir = await mkdtemp(join(tmpdir(),'workflow-media-'))
  t.after(() => rm(dir,{recursive:true,force:true}))
  return dir
}
test('scoped staging validates bytes and authorisation, supports range reads and expires on time',async t => {
  const dir = await temporary(t)
  let now = Date.now()
  const server = await createMediaServer({dir,authorize:async auth=>auth==='Bearer test',now:()=>now})
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>new Promise(resolve=>server.close(resolve)))
  const origin = 'http://127.0.0.1:'+server.address().port
  const upload = (data,auth) => fetch(origin+'/autodl-comfyui/media',{method:'POST',headers:{'content-type':'image/png',authorization:auth},body:data})
  assert.equal((await upload(png,'Bearer wrong')).status,403)
  assert.equal((await upload(Buffer.from('wrong format'),'Bearer test')).status,415)
  const uploaded = await upload(png,'Bearer test')
  assert.equal(uploaded.status,201)
  const {path,expires} = await uploaded.json()
  const staged = await uploadWorkflowMedia({key:'test',mime:'image/png',bytes:png.length,body:png,
    fetcher:(url, options) => fetch(origin + new URL(url).pathname, options)})
  assert.equal((await fetch(origin + new URL(staged).pathname, {method:'HEAD'})).headers.get('content-length'), String(png.length))
  const part = await fetch(origin+path,{headers:{Range:'bytes=1-3'}})
  assert.equal(part.status,206);assert.deepEqual(Buffer.from(await part.arrayBuffer()),png.subarray(1,4))
  now=expires
  assert.equal((await fetch(origin+path)).status,404)
})
test('saved canvas output and @ reference resolve to project media; retries share one paid submission',async t=>{
  const store = new Store(await temporary(t))
  const item = {id:'project',title:'测试',materials:[]}
  await store.mutate('',state=>{state.items.push(item,{id:'other',title:'其他',materials:[{kind:'image',title:'其他图片',src:'media-desk/files/other.png'}]})},{undoable:false})
  const dir=join(store.root,'toonflow','workspaces',item.id), assets=join(dir,'assets','shot')
  await mkdir(assets,{recursive:true})
  await writeFile(join(assets,'ok.png'),png)
  await symlink(join(assets,'ok.png'),join(assets,'alias.png'))
  const nodes = ['ok.png','alias.png','../../other/file.png'].map(name=>({id:name,data:{label:name,outputs:{image:{dataType:'IMAGE',value:{url:'assets/shot/'+name}}}}}))
  await writeFile(join(dir,'主画布.json'),JSON.stringify({toonflowCanvas:true,nodes}))
  const spec={id:'h3',name:'测试',available:true,kind:'minimax_h3',rates:[{resolution:'480p',price:40}],fields}
  let uploads=0,paid=0
  const runner = new WorkflowRunner({store,catalog:()=>({id:1,workflows:{rows:[spec]}}),key:async()=>'test', detail:async()=>spec, fetcher:async(url,opts)=>{
    if (url.endsWith('/media')) {
      const parts=[];for await (const chunk of opts.body) parts.push(chunk)
      assert.deepEqual(Buffer.concat(parts),png);uploads++
      return Response.json({path:'/autodl-comfyui/media/'+'a'.repeat(48)+'.png'},{status:201})
    }
    assert.equal(JSON.parse(opts.body).inputs.ref_image_0,'https://token.aikna.cn/autodl-comfyui/media/'+'a'.repeat(48)+'.png')
    paid++;return Response.json({task_id:'task'})
  }})
  t.after(()=>runner.stop())
  const materials=await runner.materials('project')
  assert.equal(materials.length,1);assert.equal(materials[0].file,undefined);assert.equal(materials[0].title,'ok.png')
  const state=await store.read()
  const other=itemMaterials(state.items.find(r=>r.id==='other'))[0]
  await assert.rejects(runner.start({id:'project',workflowId:'h3',inputs:{ref_image_0:{materialId:other.id}},requestId:'outside'}),/失效/)
  const [ref]=await turnMaterials(store,state,'project',[materials[0].id])
  assert.deepEqual(await readFile(join(store.filesDir,ref.src.split('/').pop())),png)
  const base={id:'project',workflowId:'h3',inputs:{}}
  const first=await runner.start(base,[ref],'turn-1')
  const second=await runner.start({...base,inputs:{ref_image_0:{materialId:ref.id}}},[ref],'turn-1')
  assert.equal(first.requestId,second.requestId);assert.equal(uploads,1);assert.equal(paid,1)
  const direct = await runner.start({...base,inputs:{ref_image_0:{materialId:materials[0].id}},
    requestId:'direct',canvasId:'主画布.json',nodeId:'workflow-node'})
  assert.equal(paid,2)
  assert.deepEqual(direct.configuration.find(row=>row.field==='ref_image_0'),{field:'ref_image_0',value:'ok.png'})
  assert.equal(direct.sourceManifest[0].field,'ref_image_0')
  assert.equal(direct.sourceManifest[0].origin.source,'ok.png')
  assert.deepEqual(await readFile(join(store.root,direct.sourceManifest[0].src.slice('media-desk/'.length))),png)
  await writeFile(join(assets,'ok.png'),'replacement image')
  assert.deepEqual(await readFile(join(store.root,direct.sourceManifest[0].src.slice('media-desk/'.length))),png)
  assert.doesNotMatch(JSON.stringify(direct.configuration),/token\.aikna|assets\/shot/)
  const canvas = {
    canvasTarget:async()=>({canvasId:'主画布.json',connectionId:'origin'}),
    call:async()=>({details:{nodes:[{type:'remote-comfyuiWorkflowNode'}]}}),
  }
  await assert.rejects(runner.startCanvas({...base,requestId:'later',canvasId:'主画布.json',nodeId:'other-workflow',
    references:[{field:'ref_image_0',nodeId:'ok.png',outputId:'image',expectedPath:'assets/shot/replaced.png'}]},canvas),/参考素材已变更/)
  assert.equal(paid,2)
  assert.throws(()=>bindTurnMaterials({first:{type:'image'},last:{type:'image'}},{},[ref]),/请指定/)
  assert.throws(()=>bindTurnMaterials({speaker:{type:'audio',required:true},emotion:{type:'audio'}},{},[{id:'1',kind:'audio',title:'情绪'},{id:'2',kind:'audio',title:'音色'}]),/请指定/)
  await mkdir(join(dir,'chapter'))
  await writeFile(join(dir,'chapter','nested.json'),JSON.stringify({toonflowCanvas:true,nodes:[nodes[0]]}))
  assert.deepEqual((await canvasMaterials(store,item)).map(r=>r.canvas).sort(),['chapter/nested','主画布'])

  const generatedPath = '04-生成任务与版本/current.png'
  await mkdir(join(dir,'04-生成任务与版本'))
  await writeFile(join(dir,generatedPath),png)
  await writeFile(join(dir,'主画布.json'),JSON.stringify({toonflowCanvas:true,nodes:[{
    id:'generated',data:{outputs:{image:{dataType:'IMAGE',value:{url:generatedPath}}}},
  }]}))
  const [cover] = await canvasMaterials(store,item,{onlyCanvas:'主画布.json'})
  assert.equal(cover.itemId,item.id)
  assert.equal(cover.nodeId,'generated')
  assert.equal(cover.path,generatedPath)
  assert.ok(cover.preview.includes('materialId=' + cover.id))
})

test('workflow provenance records the exact MP4 uploaded after automatic trimming',async t=>{
  const store = new Store(await temporary(t))
  await store.read()
  const path = join(store.filesDir,'long.mp4')
  try {
    await promisify(execFile)('ffmpeg',['-nostdin','-v','error','-f','lavfi','-i','color=black:s=64x64:r=25:d=16',
      '-c:v','libx264','-pix_fmt','yuv420p',path])
  } catch (error) { if (error.code === 'ENOENT') return t.skip('FFmpeg is unavailable'); throw error }
  const uploads = []
  const sourceManifest = []
  const id = 'a'.repeat(32)
  const url = '/autodl-comfyui/media/' + 'a'.repeat(48) + '.mp4'
  const posted = await prepareWorkflowInputs({
    store,spec:{fields:{reference_video:{type:'video',accept_types:['video/mp4']}}},
    inputs:{reference_video:{materialId:id}},rows:[{id,kind:'video',src:'media-desk/files/long.mp4',title:'原参考视频'}],
    sourceManifest,key:'test',checkAccount(){},
    fetcher:async(_url,options)=>{
      uploads.push(options.body)
      return Response.json({path:url})
    },
  })
  assert.ok(posted.reference_video.endsWith(url))
  assert.equal(uploads.length,1)
  const [source] = sourceManifest
  assert.equal(source.field,'reference_video')
  assert.equal(source.trimmed,true)
  assert.ok(source.duration > 14.8 && source.duration <= 15)
  const archive = await readFile(join(store.filesDir,source.src.split('/').at(-1)))
  assert.deepEqual(archive,uploads[0])
  assert.equal(await measureReference('video',{data:archive}),source.duration)
})

test('node workflow archives public image, audio and video inputs before the relay receives the task',async t=>{
  const store = new Store(await temporary(t))
  await store.mutate('',state=>{state.items = [{id:'project',title:'直链测试'}]},{undoable:false})
  const ffmpeg = promisify(execFile)
  const wav = join(store.filesDir,'linked-sample.wav')
  const long = join(store.filesDir,'linked-long.mp4')
  const short = join(store.filesDir,'linked-short.mp4')
  try {
    await Promise.all([
      ffmpeg('ffmpeg',['-v','error','-f','lavfi','-i','sine=frequency=550:duration=2',wav]),
      ...[[long,20],[short,4]].map(([path,seconds])=>ffmpeg('ffmpeg',['-v','error','-f','lavfi','-i',
        `color=red:s=64x64:r=25:d=${seconds}`,'-c:v','libx264','-pix_fmt','yuv420p',path])),
    ])
  } catch (error) { if (error.code === 'ENOENT') return t.skip('FFmpeg is unavailable'); throw error }
  const host = 'workflow-sources.example'
  const gif = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7','base64')
  const files = new Map([
    ['/image',[png,'application/octet-stream']], ['/sound',[await readFile(wav),'audio/wav']],
    ['/long',[await readFile(long),'video/mp4']], ['/short',[await readFile(short),'video/mp4']], ['/animation.gif',[gif,'image/gif']],
  ])
  const reads = []
  t.mock.method(dns,'lookup',async hostname=>{
    assert.equal(hostname,host)
    return [{address:'93.184.216.34',family:4}]
  })
  t.mock.method(https,'request',(url,_options,receive)=>{
    assert.equal(url.hostname,host)
    const request = new EventEmitter()
    request.setTimeout = ()=>request
    request.end = ()=>{
      reads.push(url.pathname)
      const file = files.get(url.pathname)
      const response = Readable.from(file ? [file[0]] : [])
      response.statusCode = file ? 200 : url.pathname === '/redirect' ? 302 : 404
      response.headers = file ? {'content-type':file[1],'content-length':String(file[0].length)}
        : url.pathname === '/redirect' ? {location:'/image'} : {}
      receive(response)
    }
    return request
  })
  syncBuiltinESMExports()
  t.after(()=>{ t.mock.restoreAll(); syncBuiltinESMExports() })

  const spec = {id:'linked-workflow',name:'直链联调',available:true,kind:'fixed',rates:{price:40},
    fields:{image:{type:'image'},sound:{type:'audio'},long:{type:'video'},short:{type:'video'},gif:{type:'image'}}}
  const staged = new Map()
  const posts = []
  const runner = new WorkflowRunner({store,catalog:()=>({id:1,workflows:{rows:[spec]}}),detail:async()=>spec,key:async()=> 'fixture-key',
    fetcher:async(url,options)=>{
      if (url.endsWith('/autodl-comfyui/media')) {
        const parts = Buffer.isBuffer(options.body) ? [options.body] : await Array.fromAsync(options.body)
        const mime = options.headers['content-type']
        const suffix = {'image/png':'png','audio/wav':'wav','video/mp4':'mp4'}[mime]
        assert.ok(suffix)
        const path = '/autodl-comfyui/media/' + String(staged.size + 1).padStart(48,'0') + '.' + suffix
        staged.set(path,Buffer.concat(parts))
        return Response.json({path})
      }
      assert.match(url,/\/v2\/workflows\/linked-workflow$/)
      posts.push(JSON.parse(options.body))
      return Response.json({task_id:'linked_task'})
    }})
  t.after(()=>runner.stop())
  const scope = {id:'project',canvasId:'画布1.json',nodeId:'workflow-node',workflowId:spec.id}
  const source = path=>'https://' + host + path
  await assert.rejects(runner.start({...scope,requestId:'missing-image',inputs:{image:source('/gone?signature=secret')}}),
    error=>error.status === 400 && /无法读取.*HTTPS 素材/.test(error.message) && !error.message.includes('signature=secret'))
  assert.equal(staged.size,0)
  assert.equal(posts.length,0)
  const run = await runner.start({...scope,requestId:'linked-run',inputs:{
    image:source('/redirect?signature=secret'),sound:source('/sound'),long:source('/long'),short:source('/short'),gif:source('/animation.gif'),
  }})
  assert.equal(run.status,'queued')
  assert.equal(posts.length,1)
  assert.equal(staged.size,4)
  assert.deepEqual(reads,['/gone','/redirect','/image','/sound','/long','/short','/animation.gif'])
  assert.equal(posts[0].inputs.gif,source('/animation.gif'))
  assert.match(run.configuration.find(row=>row.field==='gif').value,/文件未存档/)
  assert.equal(run.sourceManifest.find(row=>row.field==='gif').direct,true)
  assert.doesNotMatch(JSON.stringify(run),/signature=secret/)
  const saved = field=>run.sourceManifest.find(row=>row.field===field)
  for (const field of ['image','sound','long','short']) {
    const archive = await readFile(join(store.filesDir,saved(field).src.split('/').at(-1)))
    assert.deepEqual(archive,staged.get(new URL(posts[0].inputs[field]).pathname))
  }
  assert.equal(saved('long').trimmed,true)
  assert.equal(saved('long').duration,11)
  assert.equal(saved('short').linked,true)
  assert.equal(saved('short').trimmed,undefined)
  assert.equal(posts.length,1)
})

test('owner upload route binds bytes to the selected project and exposes a reusable @ material ID',async t=>{
  const {default:MediaDesk} = await import('../media-desk/src/host.js')
  const {createServer} = await import('node:http')
  const previous=process.env.DSH_HOME
  process.env.DSH_HOME=await temporary(t)
  t.after(()=>{if (previous===undefined) delete process.env.DSH_HOME; else process.env.DSH_HOME=previous})
  const store=new Store()
  await store.mutate('',s=>{s.items=[{id:'p1',title:'A'},{id:'p2',title:'B'}]},{undoable:false})
  const connection={requestRejection:()=>undefined,admit:({headers})=>({peer:{principal:{kind:headers['x-test-role']}}})}
  let handler
  MediaDesk.apply({get:name=>name==='connection'&&connection,webServer:{register:route=>{handler=route.handler}},
    effect:(fn,label)=>{if(label.includes('routes')) fn()}},{})
  const server=createServer(handler)
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>new Promise(resolve=>server.close(resolve)))
  const url='http://127.0.0.1:'+server.address().port+'/media-desk/'
  const upload=role=>fetch(url+'workflows/upload?id=p1&name=sample.png',{method:'POST',headers:{'content-type':'image/png','x-test-role':role},body:png})
  assert.equal((await upload('guest')).status,403)
  const response=await upload('owner')
  assert.equal(response.status,200)
  const row=await response.json()
  assert.equal(row.kind,'image');assert.equal(row.title,'sample.png')
  const catalog=async id=>(await (await fetch(url+'workflows/materials?id='+id,{headers:{'x-test-role':'owner'}})).json()).materials
  assert.equal((await catalog('p1'))[0].id,row.id)
  assert.deepEqual(await catalog('p2'),[])
  const authoritative=(await (await fetch(url+'state',{headers:{'x-test-role':'owner'}})).json()).state
  assert.deepEqual((await turnMaterials(store,authoritative,'p1',[row.id]))[0].src,row.src)
})
