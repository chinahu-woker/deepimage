import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { matchSkill, SkillLibrary, SKILL_RELAY_PATH } from '../media-desk/src/studio/skill-library.js'
import { readCreativeMethod } from '../media-desk/src/studio/skills.js'
import { selectDirectorWorkflow } from '../media-desk/src/studio/director-skills.js'

const hash = data => createHash('sha256').update(data).digest('hex')
const object = (data,type) => ({sha256:hash(data),type,bytes:data.length})

test('skill matching only reads the chosen document and reuses the exact offline revision',async t=>{
  const root=await mkdtemp(join(tmpdir(),'skill-library-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const body=Buffer.from('# Product test\nSelected by matching the request.')
  const reference=Buffer.from('Unused second document')
  const manifest={schema:1,skills:[{id:'relay-product-test',label:'待拍样片',description:'A product fixture',
    kind:'video',category:'ads',keywords:['产品演示验证'],
    documents:[{...object(body,'text/markdown'),path:'SKILL.md'},{...object(reference,'text/markdown'),path:'references/test.md'}]}]}
  const requests=[]
  const origin='https://skill-relay.invalid'
  const online=new SkillLibrary(root,{origin,fetchImpl:async url=>{
    requests.push(url.pathname)
    if (url.pathname===SKILL_RELAY_PATH+'catalogue.json') return Response.json(manifest)
    assert.equal(url.pathname,SKILL_RELAY_PATH+'objects/'+hash(body)+'.md')
    return new Response(body)
  }})
  const entries=await online.catalogue()
  assert.equal(requests.length,1)
  const chosen=matchSkill(entries,'帮我做个产品演示验证视频',{kind:'video'})[0]
  assert.equal(chosen.id,'relay-product-test')
  assert.equal(selectDirectorWorkflow('生成产品演示验证视频',{skillId:chosen.id,lookup:id=>online.entry(id)}).primaryId,chosen.id)
  const [first,another]=await Promise.all([readCreativeMethod(online,chosen.id),readCreativeMethod(online,chosen.id)])
  assert.equal(first.content,another.content)
  assert.match(first.content,/Selected by matching the request/)
  assert.equal(requests.length,2)
  const revised=Buffer.from('# This next revision was listed but not downloaded yet')
  manifest.skills[0].documents[0]={...object(revised,'text/markdown'),path:'SKILL.md'}
  const refreshed=new SkillLibrary(root,{origin,fetchImpl:async()=>Response.json(manifest)})
  await refreshed.catalogue({fresh:true})
  const offline=new SkillLibrary(root,{origin,fetchImpl:async()=>{throw Error('network unavailable')}})
  assert.ok((await offline.catalogue()).some(row=>row.id===chosen.id))
  const stored=await offline.document(chosen.id)
  assert.equal(stored.content,body.toString())
  assert.equal(stored.provenance.cachedRevision,true)
  await assert.rejects(offline.document(chosen.id,'references/test.md'),{code:'SKILL_NOT_CACHED'})
  await assert.rejects(offline.document(chosen.id,'../private.json'),{code:'SKILL_DOCUMENT_NOT_FOUND'})
})

test('describes a specific Chinese requirement using the relay keyword catalogue',()=>{
  const entries=[
    {id:'base',label:'通用视频提示词',description:'撰写镜头、时长和画面',kind:'video'},
    {id:'unbox',label:'商品开箱',description:'从包装拆封到产品展示',kind:'video',keywords:['开箱','拆箱']},
    {id:'ugc',label:'用户分享广告',description:'演员讲解产品卖点',kind:'video',keywords:['口播带货']},
  ]
  assert.equal(matchSkill(entries,'拍个短视频，拿到快递拆箱，再讲卖点')[0].id,'unbox')
  assert.equal(matchSkill(entries,'生成一个 AI 口播带货短片')[0].id,'ugc')
  assert.equal(matchSkill(entries,'好的，继续吧').length,0)
  const product={id:'product-lock',label:'产品短片与品牌一致性',description:'固定商品外形',kind:'video',category:'ads'}
  assert.equal(matchSkill([product],'制作悬疑剧情短片，所有角色保持一致',{kind:'video',type:'narrative-film'}).length,0)
  assert.equal(matchSkill([{id:'mascot',label:'品牌吉祥物广告',description:'用角色帮助集中品牌卖点',kind:'video'}],'只写耳机品牌广告分镜').length,0)
})

test('media forwards byte ranges, caches the full video and uses the cache after restart',async t=>{
  const root=await mkdtemp(join(tmpdir(),'skill-media-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const body=Buffer.from('primary')
  const mp4=Buffer.from('test media byte content; a real MP4 is served identically')
  const meta=object(mp4,'video/mp4')
  const manifest={schema:1,skills:[{id:'relay-media',label:'Media',documents:[{...object(body,'text/markdown'),path:'SKILL.md'}],preview:{media:meta}}]}
  let online=true
  const ranges=[]
  const fakeFetch=async(url,options)=>{
    assert.ok(online,'preview should be served locally while offline')
    if (url.pathname.endsWith('catalogue.json')) return Response.json(manifest)
    const range=options.headers?.Range
    ranges.push(range || 'full')
    if (!range) return new Response(mp4)
    assert.equal(range,'bytes=5-9')
    return new Response(mp4.subarray(5,10),{status:206,headers:{'content-range':'bytes 5-9/'+mp4.length}})
  }
  let library=new SkillLibrary(root,{origin:'https://skill-relay.invalid',fetchImpl:fakeFetch})
  await library.catalogue()
  const sendCache=async(req,res,path,type)=>{
    const data=await readFile(path)
    res.writeHead(200,{'content-type':type,'content-length':data.length})
    res.end(data)
  }
  const server=createServer((req,res)=>{
    library.media(req,res,meta.sha256,sendCache).catch(error=>{
      if (res.headersSent) return res.destroy()
      res.writeHead(error.status || 500).end()
    })
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>new Promise(resolve=>server.close(resolve)))
  const url='http://127.0.0.1:'+server.address().port
  const response=await fetch(url,{headers:{Range:'bytes=5-9'}})
  assert.equal(response.status,206)
  assert.equal(response.headers.get('content-range'),'bytes 5-9/'+mp4.length)
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),mp4.subarray(5,10))
  await library.pending.get(meta.sha256)
  assert.deepEqual(ranges,['bytes=5-9','full'])
  online=false
  library=new SkillLibrary(root,{origin:'https://skill-relay.invalid',fetchImpl:fakeFetch})
  const cached=await fetch(url)
  assert.deepEqual(Buffer.from(await cached.arrayBuffer()),mp4)
})
