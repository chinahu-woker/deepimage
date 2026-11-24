import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, readFile, symlink, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { createMediaServer } from '../../../integrations/autodl-comfyui/media/server.mjs'
import { Store } from '../media-desk/src/store.js'
import { WorkflowRunner } from '../media-desk/src/workflow-runner.js'
import { canvasMaterials, bindTurnMaterials } from '../media-desk/src/workflow-materials.js'
import { itemMaterials, turnMaterials } from '../media-desk/src/creative-materials.js'

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jZf8AAAAASUVORK5CYII=','base64')
const fields = {ref_image_0:{type:'image',required:true,accept_types:['image/png']},duration:{type:'integer',default:1},resolution:{type:'enum',options:['480p'],default:'480p'}}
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
  await runner.start({...base,inputs:{ref_image_0:{materialId:materials[0].id}},requestId:'direct'})
  assert.equal(paid,2)
  assert.throws(()=>bindTurnMaterials({first:{type:'image'},last:{type:'image'}},{},[ref]),/请指定/)
  assert.throws(()=>bindTurnMaterials({speaker:{type:'audio',required:true},emotion:{type:'audio'}},{},[{id:'1',kind:'audio',title:'情绪'},{id:'2',kind:'audio',title:'音色'}]),/请指定/)
  await mkdir(join(dir,'chapter'))
  await writeFile(join(dir,'chapter','nested.json'),JSON.stringify({toonflowCanvas:true,nodes:[nodes[0]]}))
  assert.deepEqual((await canvasMaterials(store,item)).map(r=>r.canvas).sort(),['chapter/nested','主画布'])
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
  assert.deepEqual((await turnMaterials(store,await store.read(),'p1',[row.id]))[0].src,row.src)
})
