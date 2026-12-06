import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Store } from '../media-desk/src/store.js'
import { prepareProjectAssets } from '../media-desk/src/project-assets.js'
import { projectAssetRequest } from '../media-desk/src/project-asset-intent.js'
import { projectBoard } from '../media-desk/src/project-board.js'
import { Toonflow } from '../media-desk/src/toonflow.js'
import { applyOps } from '../media-desk/src/ops.js'
import { CreativeRuns, creativeSourceRevision, referencesForShot } from '../media-desk/src/creativeRuns.js'
import { createCreativeVideoTools } from '../media-desk/src/creativeVideoTools.js'
import { libraryDocumentSaveIntent, librarySaveIntent } from '../media-desk/src/asset-library-intent.js'
import { importProjectLibraryAsset, listLibraryAssets, publicLibraryAsset, saveCanvasLibraryAssets, saveReferencedLibraryDocument, validateLibrarySnapshot } from '../media-desk/src/asset-library.js'
import { itemMaterials, turnMaterials } from '../media-desk/src/creative-materials.js'
import { creativeSourceRequest } from '../media-desk/src/creative-source-intent.js'
import { hideLocalSourceDetails, markCreativeSourceCoverage, referenceSearchResult, replyToSourceSearch, searchCreativeSources, selectCreativeSources } from '../media-desk/src/creative-source-search.js'
import { storyboardReferences } from '../media-desk/src/storyboard-references.js'
import { projectMaterialKey } from '../media-desk/src/material-mention.js'

test('selected output is reusable from the shared library and exact bytes survive replacing its source', async t => {
  const dir=await mkdtemp(join(tmpdir(),'shared-assets-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const store=new Store(dir)
  await store.mutate('',state=>{state.items=[{id:'origin',title:'原项目'},{id:'other',title:'后续项目'}]})
  const media='media-desk/files/take-one.mp4'
  const bytes='selected original take'
  await writeFile(join(store.filesDir,'take-one.mp4'),bytes)
  assert.equal(librarySaveIntent('怎么把选中的视频保存到素材库？'),undefined)
  assert.equal(librarySaveIntent('不要把选中的视频保存到素材库'),undefined)
  const message='把选中的视频保存到素材库，命名为「白瓷杯」'
  const request=librarySaveIntent(message)
  assert.deepEqual(request,{kind:'video',name:'白瓷杯'})
  const scope={focusId:'origin',threadId:'main',turnId:randomUUID(),message}
  const selection={libraryScope:{purpose:'save-library',kind:'video'},storyboardMaterials:[{src:media,title:'镜头 1',kind:'video'}]}
  await assert.rejects(saveCanvasLibraryAssets(store,scope,{...request,kind:'image'},selection),{status:409})
  const first=await saveCanvasLibraryAssets(store,scope,request,selection)
  assert.match(first.answer.text,/白瓷杯\.mp4/)
  assert.equal((await saveCanvasLibraryAssets(store,scope,request,selection)).answer.id,first.answer.id)
  const copy=await saveCanvasLibraryAssets(store,{...scope,turnId:randomUUID()},request,selection)
  assert.deepEqual(copy.answer.errors,[])
  const lib=join(dir,'toonflow','assets')
  const rows=await listLibraryAssets(store,'other')
  assert.deepEqual(rows.map(r=>r.libraryPath),['白瓷杯.mp4'])
  const asset=publicLibraryAsset(rows[0])
  assert.ok(!asset.file && !asset.revision)
  const input={itemId:'other',path:asset.libraryPath,id:asset.id}
  const imported=await importProjectLibraryAsset(store,input)
  assert.equal((await importProjectLibraryAsset(store,input)).id,imported.id)
  assert.equal(imported.librarySourceId,asset.id)
  assert.equal((await store.read()).items[1].materials.length,1)
  await writeFile(join(store.filesDir,'take-one.mp4'),'different current take')
  const collision=await saveCanvasLibraryAssets(store,{...scope,turnId:randomUUID()},request,selection)
  assert.match(collision.answer.errors[0],/已有同名素材/)
  assert.equal(await readFile(join(lib,asset.libraryPath),'utf8'),bytes)
  await writeFile(join(lib,asset.libraryPath),'library file replaced')
  await assert.rejects(importProjectLibraryAsset(store,input),{status:409})
  await symlink(join(store.filesDir,'take-one.mp4'),join(lib,'不允许的链接.mp4'))
  await mkdir(join(lib,'隐藏'),{recursive:true})
  await writeFile(join(lib,'隐藏','.partial.mp4'),'incomplete copy')
  assert.deepEqual((await listLibraryAssets(store,'other')).map(r=>r.libraryPath),['白瓷杯.mp4'])
  await assert.rejects(importProjectLibraryAsset(store,{...input,path:'../take-one.mp4'}),{status:400})
  const restarted=new Store(dir)
  const [reference]=await turnMaterials(restarted,await restarted.read(),'other',[imported.id])
  assert.equal(reference.id,imported.id)
  assert.equal(await readFile(join(restarted.filesDir,reference.src.split('/').at(-1)),'utf8'),bytes)
})

test('a changed node must still own the library snapshot in its exact named history',async ()=>{
  const node={id:'workflow',type:'remote-comfyuiWorkflowNode',data:{workflowHistoryActiveId:'other'},
    outputs:{video:{dataType:'VIDEO',value:{url:'assets/other.mp4'}}}}
  const snap={versionId:'one',outputs:[{id:'video',dataType:'VIDEO',path:'assets/one.mp4'}]}
  const canvas={call:async (name,args)=>{
    assert.equal(name,'getCanvasNodes')
    assert.deepEqual(args.path,['data','workflowHistory'])
    return {details:{nodes:[{value:[{id:'one',media:{video:[{url:'assets/one.mp4'}]}}]}]}}
  }}
  await validateLibrarySnapshot(canvas,{},node,snap,'video')
  await assert.rejects(validateLibrarySnapshot(canvas,{},node,{...snap,outputs:[{...snap.outputs[0],path:'assets/not-owned.mp4'}]},'video'),
    /素材版本已变化/)
  await assert.rejects(validateLibrarySnapshot(canvas,{},node,{...snap,versionId:undefined},'video'),/素材版本已变化/)
})

test('the shared library finds document text and reuses the exact revision across projects',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'shared-documents-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const store=new Store(dir)
  const text='杯口规格\n云釉杯的容量为 310 毫升，奶油白外盒带蓝色细线。\n供货批次请另行确认。'
  await store.mutate('',state=>{state.items=[{id:'origin',title:'商品资料',materials:[{kind:'text',title:'包装规格.md',src:'media-desk/files/spec.md',text}]},
    {id:'other',title:'广告项目',body:'私人日记，云釉杯'}]})
  await writeFile(join(store.filesDir,'spec.md'),text)
  const [document]=itemMaterials((await store.read()).items[0])
  const message='把 @包装规格.md 保存到共享素材库，命名为「商品手册」'
  const body={focusId:'origin',threadId:'main',turnId:randomUUID(),message,materialIds:[document.id],mentionOffsets:{[document.id]:message.indexOf('@')}}
  const save=libraryDocumentSaveIntent(message)
  await assert.rejects(saveReferencedLibraryDocument(store,{...body,mentionOffsets:{}},save),{status:409})
  const saved=await saveReferencedLibraryDocument(store,body,save)
  assert.match(saved.answer.text,/商品手册\.md/)
  assert.deepEqual(saved.state.chat.find(row=>row.turnId === body.turnId && row.role === 'user').turnTags,
    [{key:document.id,text:'@包装规格.md',kind:'text',offset:body.mentionOffsets[document.id]}])
  assert.equal((await saveReferencedLibraryDocument(store,body,save)).answer.id,saved.answer.id)
  assert.equal(libraryDocumentSaveIntent('不要把 @包装规格.md 保存到素材库'),undefined)
  const library=join(dir,'toonflow','assets')
  await writeFile(join(library,'无法读取.pdf'),'not PDF')
  const [asset]=(await listLibraryAssets(store,'other')).filter(row=>row.libraryPath === '商品手册.md')
  assert.equal(asset.kind,'text')
  assert.ok(!publicLibraryAsset(asset).text && !publicLibraryAsset(asset).preview)

  const lookup='从共享文档库找「云釉杯」，再策划三张商品图'
  const req=creativeSourceRequest(lookup)
  assert.equal(req.kind,'text')
  assert.equal(req.remainder,'再策划三张商品图')
  const item=(await store.read()).items[1]
  const result=await searchCreativeSources(store,item,req)
  assert.equal(result.total,1)
  assert.equal(result.skippedDocuments,1)
  assert.equal(result.results[0].row.id,asset.id)
  assert.match(result.results[0].excerpt,/容量为 310 毫升/)
  const chat=await replyToSourceSearch(store,{focusId:item.id,threadId:'main',turnId:randomUUID(),message:lookup},req)
  assert.equal(chat.answer.sourceSearch.results[0].libraryPath,'商品手册.md')
  const imported=await referenceSearchResult(store,{itemId:item.id,threadId:'main',messageId:chat.answer.id,sourceId:asset.id})
  assert.equal(imported.text,text)
  const {selected,discovery}=await selectCreativeSources(store,item,result,[])
  assert.equal(selected[0].text,'云釉杯的容量为 310 毫升，奶油白外盒带蓝色细线。')
  assert.equal(discovery.sources[0].libraryPath,'商品手册.md')
  const {replyToImageSet}=await import('../media-desk/src/creative-image-sets.js')
  await assert.rejects(replyToImageSet({store,desk:{settings:{read:async()=>({})}},
    body:{focusId:'origin',message:lookup,turnId:randomUUID()},intent:{count:3,ratio:'1:1'},sourceRequest:req,
    callText:async()=>{throw new Error('simulated planner failure')}}),/simulated planner failure/)
  assert.deepEqual((await store.read()).items.find(row=>row.id === 'origin').materials.map(row=>row.title),['包装规格.md'])
  const imageSet=await replyToImageSet({store,desk:{settings:{read:async()=>({})}},
    body:{message:lookup,turnId:randomUUID()},intent:{count:3,ratio:'1:1'},sourceRequest:req,
    callText:async({user})=>{
      const [source]=JSON.parse(user).documents
      assert.equal(source.title,'商品手册.md')
      assert.ok(JSON.stringify(source).includes('310 毫升'))
      assert.ok(!user.includes('私人日记') && !user.includes('供货批次'))
      return {text:JSON.stringify({title:'商品手册组图',images:[1,2,3].map(i=>({title:`商品图 ${i}`,prompt:`Composition ${i}`}))})}
    }})
  const homeProject=(await store.read()).items.find(row=>row.id === imageSet.openProjectId)
  assert.equal(homeProject.materials[0].librarySourceId,asset.id)
  assert.equal(homeProject.creativeImageSets[0].sourceDiscovery.sources[0].libraryPath,'商品手册.md')
  assert.ok(homeProject.creativeImageSets[0].images.every(row=>row.status === 'draft'))

  const {openCreativeDirection,replyToCreativeBatch}=await import('../media-desk/src/creative-brief-batch.js')
  const batch=await replyToCreativeBatch({store,count:2,sourceLookup:{query:'云釉杯 6 镜横屏'},planningMessage:'策划两条独立视频',
    body:{focusId:item.id,turnId:randomUUID(),message:'从共享文档库找「云釉杯 6 镜横屏」，再策划两条独立视频'},
    prepareReferences:async requested=>{
      assert.deepEqual(requested,[])
      return {references:selected,sourceDiscovery:discovery}
    },
    callText:async({user})=>{
      assert.ok(user.includes('310 毫升') && !user.includes('供货批次') && !user.includes('私人日记'))
      assert.equal(JSON.parse(user).shotsPerVideo,undefined)
      assert.equal(JSON.parse(user).fixedRatio,undefined)
      return {text:JSON.stringify({directions:[1,2].map(i=>({title:`方案 ${i}`,angle:`视角 ${i}`,hook:`开场 ${i}`,
        shots:[{visual:`杯子侧面 ${i}`,prompt:`Glazed cup shot ${i}`,seconds:5}]}))})}
    }})
  const proposal=batch.state.items.find(row=>row.id === item.id).creativeBriefBatches[0]
  const children=await openCreativeDirection(store,{prepareDraft:async(child,{plan})=>{
    assert.equal(plan.sourceDiscovery.sources[0].libraryPath,'商品手册.md')
    assert.equal(child.materials[0].text,text)
    assert.equal(child.materials[0].librarySourceId,asset.id)
    return {id:'prepared-run',plan,steps:[]}
  }},{itemId:item.id,threadId:'main',batchId:proposal.id,directionId:proposal.directions[0].id})
  assert.ok(children.directions[0].projectId)
  await writeFile(join(library,'商品手册.md'),'云釉杯修订为 350 毫升。')
  await assert.rejects(referenceSearchResult(store,{itemId:item.id,threadId:'main',messageId:chat.answer.id,sourceId:asset.id}),{status:409})
  assert.equal(await readFile(join(store.filesDir,imported.src.split('/').at(-1)),'utf8'),text)
  await writeFile(join(library,'云釉杯.jpg'),'test image')
  const mixed=await searchCreativeSources(store,(await store.read()).items.find(row=>row.id === item.id),
    creativeSourceRequest('从本项目文档、项目画布和共享文档库找「云釉杯」'))
  assert.ok(mixed.results.some(row=>row.origin === 'project' && row.row.id === imported.id))
  assert.ok(mixed.results.some(row=>row.origin === 'library' && row.row.text.includes('350 毫升')))
  assert.ok(mixed.results.every(row=>row.row.kind === 'text'))
})

test('Agent pins cross-project search results and copies only the selected version', async t => {
  const dir=await mkdtemp(join(tmpdir(),'project-source-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const store=new Store(dir)
  await store.mutate('',state=>{
    state.items=[
      {id:'target',title:'本次创作',materials:[{kind:'text',title:'云釉规格',text:'当前项目内容'}]},
      {id:'former',title:'晨光和晚风',materials:[{kind:'text',title:'云釉规格',text:'云釉杯原始容量 310 毫升'}]},
      {id:'hidden',title:'其他制作',materials:[{kind:'text',title:'云釉规格',text:'云釉杯临时数据 900 毫升'}]},
    ]
  })
  const workspace=join(store.root,'toonflow','workspaces','former')
  await mkdir(join(workspace,'assets'),{recursive:true})
  const first=join(workspace,'assets','云釉杯原始.mp4')
  await writeFile(first,'original approved bytes')
  await writeFile(join(workspace,'作品.json'),JSON.stringify({toonflowCanvas:1,nodes:[{
    id:'node-reference',type:'remote-videoNode',data:{label:'云釉杯宣传片',outputs:{
      video:{dataType:'VIDEO',value:{url:'assets/云釉杯原始.mp4'}},
    }},
  }]}))
  const command='在项目「晨光和晚风」的画布中搜「云釉杯」视频'
  const scope={focusId:'target',threadId:'main',turnId:randomUUID(),message:command}
  const target=()=>store.read().then(s=>s.items.find(row=>row.id==='target'))
  const searched=await replyToSourceSearch(store,scope,creativeSourceRequest(command))
  const [result]=searched.answer.sourceSearch.results
  assert.equal(searched.answer.sourceSearch.total,1)
  assert.deepEqual([result.sourceItemId,result.sourceProjectTitle,result.canvas],['former','晨光和晚风','作品'])
  assert.match(result.preview,/id=former.*revision=[a-f\d]{64}$/)
  assert.equal((await target()).materials.length,1)
  const input={itemId:'target',threadId:'main',messageId:searched.answer.id,sourceId:result.id}
  await assert.rejects(referenceSearchResult(store,{...input,threadId:'another'}),{status:404})
  await assert.rejects(referenceSearchResult(store,{...input,itemId:'hidden'}),{status:404})
  const pinned=await referenceSearchResult(store,input)
  assert.equal((await referenceSearchResult(store,input)).id,pinned.id)
  assert.equal((await target()).materials.length,2)
  assert.deepEqual([pinned.sourceProject.id,pinned.sourceProject.materialId],['former',result.id])
  await writeFile(first,'replacement media bytes')
  await assert.rejects(referenceSearchResult(store,input),{status:409})
  const [saved]=await turnMaterials(store,await store.read(),'target',[pinned.id])
  assert.equal(await readFile(join(store.filesDir,saved.src.split('/').at(-1)),'utf8'),'original approved bytes')
  const docs=await searchCreativeSources(store,await target(),creativeSourceRequest('从其他项目文档查找「云釉」文档'))
  assert.deepEqual(new Set(docs.results.map(row=>row.row.itemId)),new Set(['former','hidden']))
  const named=await searchCreativeSources(store,await target(),creativeSourceRequest('从项目「晨光和晚风」文档查找「云釉」文档'))
  const {selected,attachments}=await selectCreativeSources(store,await target(),named,[])
  assert.equal(selected.length,1)
  assert.equal(selected[0].text,'云釉杯原始容量 310 毫升')
  assert.equal(attachments[0].sourceProject.id,'former')
  const spec='source-spec.md'
  const uploaded=join(store.filesDir,spec)
  await writeFile(uploaded,'白瓷原件容量 310 毫升。')
  await store.mutate('',state=>state.items.find(row=>row.id==='target').materials.push(
    {kind:'text',title:'白瓷原件',src:'media-desk/files/' + spec,text:'旧缓存容量 290 毫升。'}))
  const documentCommand='在本项目文档中搜「白瓷原件」'
  const findDocument=()=>replyToSourceSearch(store,{...scope,message:documentCommand,turnId:randomUUID()},creativeSourceRequest(documentCommand))
  const oldDocument=(await findDocument()).answer
  assert.match(oldDocument.sourceSearch.results[0].excerpt,/310 毫升/)
  const documentInput={...input,messageId:oldDocument.id,sourceId:oldDocument.sourceSearch.results[0].id}
  const cited=await referenceSearchResult(store,documentInput)
  assert.equal(cited.text,'白瓷原件容量 310 毫升。')
  assert.notEqual(cited.src,'media-desk/files/' + spec)
  await writeFile(uploaded,'白瓷原件容量已修订为 350 毫升。')
  await assert.rejects(referenceSearchResult(store,documentInput),{status:409})
  const newerDocument=(await findDocument()).answer.sourceSearch.results.find(row=>row.id===documentInput.sourceId)
  assert.match(newerDocument.excerpt,/350 毫升/)
  assert.equal(await readFile(join(store.filesDir,cited.src.split('/').at(-1)),'utf8'),'白瓷原件容量 310 毫升。')
  await store.mutate('',state=>state.items.find(row=>row.id==='hidden').title='晨光和晚风')
  await assert.rejects(searchCreativeSources(store,await target(),creativeSourceRequest(command)),{status:409})
})

test('a batch preserves both source projects and binds each shot to its chosen child-project reference', async t => {
  const dir=await mkdtemp(join(tmpdir(),'project-source-batch-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const store=new Store(dir)
  const src='media-desk/files/white-cup.jpg'
  await store.mutate('',state=>{
    state.items=[
      {id:'target',title:'本次创作'},
      {id:'catalog',title:'商品项目',materials:[{kind:'image',title:'云釉杯包装图',src},{kind:'text',title:'品牌词',text:'主文案以手工釉面为题。'}]},
      {id:'listing',title:'上架项目',materials:[{kind:'image',title:'云釉杯侧面图',src}]},
    ]
  })
  await writeFile(join(store.filesDir,'white-cup.jpg'),await readFile(new URL('../media-desk/assets/style-cover-minimax-skill-ad-creative.jpg',import.meta.url)))
  const target=(await store.read()).items[0]
  const query=creativeSourceRequest('搜索所有创作项目「云釉杯」图片')
  const search=await searchCreativeSources(store,target,query)
  assert.equal(search.total,2)
  const images=await selectCreativeSources(store,target,search,[])
  const docs=await selectCreativeSources(store,target,await searchCreativeSources(store,target,
    creativeSourceRequest('在项目「商品项目」文档中查找「品牌词」')),[])
  const references=[...images.selected,...docs.selected]
  assert.equal(images.selected[0].src,images.selected[1].src)
  assert.notEqual(images.selected[0].id,images.selected[1].id)
  const media=await storyboardReferences({},store,references,{},async ({referenceImages})=>{
    assert.equal(referenceImages.length,1)
    return {text:JSON.stringify({'图1':'白瓷杯的釉面反光'})}
  })
  assert.equal(media.sources.length,2)
  assert.deepEqual(new Set(media.sources.map(row=>row.project)),new Set(['商品项目','上架项目']))
  const discovery=markCreativeSourceCoverage({...images.discovery,sources:[...images.discovery.sources,...docs.discovery.sources]},media)
  assert.equal(discovery.sources.length,3)
  assert.ok(discovery.sources.every(row=>!row.unread))
  const {openCreativeDirection,replyToCreativeBatch}=await import('../media-desk/src/creative-brief-batch.js')
  const reply=await replyToCreativeBatch({store,count:2,
    body:{focusId:'target',turnId:randomUUID(),message:'策划两条独立的云釉杯短片'},
    prepareReferences:async()=>({references,media,sourceDiscovery:discovery,sourceAttachments:[...images.attachments,...docs.attachments]}),
    callText:async({user})=>{
      const projectKeys = Object.fromEntries(JSON.parse(user).sources.map(row=>[row.project,row.key]))
      assert.notEqual(projectKeys['商品项目'],projectKeys['上架项目'])
      return {text:JSON.stringify({directions:[1,2].map(index=>({title:`方案 ${index}`,angle:`角度 ${index}`,hook:`开场 ${index}`,
        shots:[{visual:`首镜 ${index}`,prompt:`Cup take ${index}`,referenceKeys:[projectKeys['商品项目'],'图99']},
          {visual:`次镜 ${index}`,prompt:`Side take ${index}`,referenceKeys:[projectKeys['上架项目']]},
          {visual:`尾镜 ${index}`,prompt:`Title card ${index}`,referenceKeys:[]}]}))})}
    },
  })
  const batch=reply.state.items[0].creativeBriefBatches[0]
  assert.equal(batch.materials.length,3)
  const service=new CreativeRuns({store,preview:async (_,run)=>({choices:{},steps:run.plan.shots.map(({no})=>({number:no,status:'draft'}))}),execute:assert.fail})
  t.after(()=>service.stop())
  const view=await openCreativeDirection(store,service,{itemId:'target',threadId:'main',batchId:batch.id,directionId:batch.directions[0].id})
  const child=(await store.read()).items.find(row=>row.id===view.directions[0].projectId)
  const materials=itemMaterials(child).filter(row=>row.sourceProject)
  assert.equal(materials.length,3)
  assert.deepEqual(new Set(materials.filter(row=>row.kind==='image').map(row=>row.sourceProject.id)),new Set(['catalog','listing']))
  assert.equal(materials.find(row=>row.kind==='text').text,'主文案以手工釉面为题。')
  assert.deepEqual(child.creativeRuns[0].plan.sourceDiscovery.sources.map(row=>row.id).sort(),materials.map(row=>row.id).sort())
  assert.deepEqual(referencesForShot(child.creativeRuns[0],1).map(row=>row.sourceProject.id),['catalog'])
  assert.deepEqual(referencesForShot(child.creativeRuns[0],2).map(row=>row.sourceProject.id),['listing'])
  assert.deepEqual(referencesForShot(child.creativeRuns[0],3),[])
  const reexport=await searchCreativeSources(store,child,creativeSourceRequest('搜索项目「本次创作」的「云釉杯」图片'))
  assert.equal(reexport.total,2)
  const reused=await selectCreativeSources(store,child,reexport,[])
  assert.deepEqual(new Set(reused.attachments.map(row=>row.sourceProject.id)),new Set(['catalog','listing']))
  const guest=JSON.parse(JSON.stringify(child,hideLocalSourceDetails))
  assert.equal(guest.materials.length,0)
  assert.equal(guest.creativeRuns[0].references.length,0)
})

test('asset intent asks for plans and images first, and keeps shot requests and inquiries separate', () => {
  const request = projectAssetRequest('根据剧本生成人物素材、环境并存入资产，先不生成视频')
  assert.deepEqual(request, { cast:true, scenes:true, images:true, count:4 })
  assert.equal(projectAssetRequest('先写人物设定，不要生成图片').images,false)
  assert.equal(projectAssetRequest('如何设计人物设定？'),null)
  assert.equal(projectAssetRequest('请先不要生成人物素材和场景素材'),null)
  assert.equal(projectAssetRequest('把第三镜已生成的人物素材加入项目素材'),null)
  assert.equal(projectAssetRequest('生成第1镜的分镜图，沿用人物设定'),null)
  assert.equal(projectAssetRequest('我想知道怎么生成店主人物参考图'),null)
  assert.equal(projectAssetRequest('只想了解生成店主人物参考图的费用'),null)
  assert.equal(projectAssetRequest('给当前分镜里的店主生成人物参考图'),null)
  assert.deepEqual(projectAssetRequest('先生成资产图片，人物设定，分镜环境设计这些'),request)
})

test('saving an open materials dialog preserves assets generated after it opened', () => {
  const asset = filename => ({ kind:'image', src:'media-desk/files/' + filename })
  const use = asset('keep.png')
  const remove = asset('remove.png')
  const generated = asset('generated.png')
  const upload = asset('upload.png')
  const item = { id:'show', title:'雨夜', materials:[use, remove, generated] }
  const result = applyOps({ items:[item] }, [{
    op:'update_item', id:item.id, materials:[use, upload],
    originalMaterialSources:[use.src, remove.src],
  }])
  assert.deepEqual(result.errors,[])
  assert.deepEqual(item.materials.map(row=>row.src),[use.src, generated.src, upload.src])
})

test('saving materials removes only the selected source when references share bytes', () => {
  const pinned = (id,kind='image') => ({kind,src:kind === 'image' ? 'media-desk/files/shared.jpg' : undefined,
    title:id,text:kind === 'text' ? '本地文档' : undefined,sourceProject:{id,materialId:'original'}})
  const removed = pinned('removed'), kept = pinned('kept'), doc = pinned('document','text'), later = pinned('generated')
  const initial = [removed,kept,doc]
  const item = {id:'project',title:'成片',materials:[...initial,later]}
  applyOps({items:[item]},[{op:'update_item',id:item.id,materials:[kept],originalMaterialKeys:initial.map(projectMaterialKey),
    keptMaterialKeys:[projectMaterialKey(kept)]}])
  assert.deepEqual(item.materials,[kept,later])
  item.materials.push(doc)
  const link = {kind:'link',title:'链接',src:'https://example.com/detail'}
  applyOps({items:[item]},[{op:'update_item',id:item.id,materials:[...item.materials,link]}])
  assert.deepEqual(item.materials,[kept,later,doc,link])
})

test('asset planning works without a live canvas, stores designs first and reuses existing images', async t => {
  const dir = await mkdtemp(join(tmpdir(),'project-assets-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const store = new Store(dir)
  await store.mutate('',state=>{state.items=[{ id:'show',title:'雨夜',body:'独立简报',drafts:{script:{text:'江彻进入隔离舱。'}},
    materials:[{ kind:'image',title:'人物资产 · 江彻',src:'media-desk/files/cast.png' }] }]})
  const item = (await store.read()).items[0]
  const receipts = [],steps = [],imageCalls = []
  const desk = { settings:{read:async()=>({image:{ready:true,managed:true,levels:{'1K':{'16:9':'1280x720'}}}})},
    imageAdapter:{generate:async (_,prompt,{size})=>{
      const stored = (await store.read()).items[0]
      assert.deepEqual(stored.materials.filter(row=>row.kind==='text').map(row=>row.title), ['人物设定','分镜环境设计'])
      imageCalls.push([prompt,size])
      return { ext:'.png',buffer:Buffer.from('fixture') }
    }},video:{start:()=>assert.fail('an asset request must not generate video')} }
  const result = await prepareProjectAssets({},store,desk,{
    item,request:projectAssetRequest('生成人物素材、环境并存入资产'),message:'生成人物素材和环境图',receipts,onProgress:m=>steps.push(m),
  }, async (_,{user})=>{
    assert.equal(JSON.parse(user).script,'江彻进入隔离舱。')
    return {model:'fixture',text:JSON.stringify({mode:'assets', characters:'## 江彻\n深灰外套。',environments:'## 隔离舱\n冷白顶光。',
      images:[{type:'character',name:'江彻',prompt:'重复人物应复用'},{type:'environment',name:'隔离舱',prompt:'空置舱室的宽幅图'}]})}
  })
  assert.deepEqual(imageCalls,[['空置舱室的宽幅图','1280x720']])
  assert.match(result.reply,/新增 1 张资产图/)
  assert.equal(steps.length,2)
  const saved = (await store.read()).items[0]
  assert.equal(saved.drafts.script.text,'江彻进入隔离舱。')
  assert.equal(saved.materials.length,4)
  const board = projectBoard(saved,{ directory:dir,canvasId:'board' })
  for(const receipt of receipts) assert(board.targets[receipt.card])
  for(const row of saved.materials.filter(row=>row.kind==='text')) {
    assert.equal(await readFile(join(store.filesDir,row.src.split('/').at(-1)),'utf8'),row.text)
  }
})

test('canvas node commands reconnect only to the pinned project and canvas',async ()=>{
  const bridge=new Toonflow('/tmp')
  bridge.files={migrate:async()=>{},directory:id=>'/tmp/projects/'+id}
  let calls=0
  bridge.channel={client(projectId,connectionId,canvasId){
    if(++calls===1)throw Object.assign(new Error('画布未连接'),{code:'CANVAS_UNAVAILABLE'})
    if(projectId!=='it' || canvasId!=='expected')throw Object.assign(new Error('画布已切换'),{code:'CANVAS_CHANGED'})
    return {id:'new-connection',state:{canvasId:'expected'}}
  }}
  assert.deepEqual(await bridge.canvasTarget('it','expected',AbortSignal.timeout(2000)),{projectId:'it',connectionId:'new-connection',directory:'/tmp/projects/it',canvasId:'expected'})
  await assert.rejects(bridge.canvasTarget('it','another'),/画布已切换/)
})

test('opening a project uses its existing canvas and preserves a brief edited on that canvas', async t => {
  const root = await mkdtemp(join(tmpdir(), 'project-canvas-owner-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const store = new Store(root)
  const directory = join(root, 'project')
  const canvasId = '画布1.json'
  await store.mutate('fixture', state => { state.items = [{ id: 'project', title: '原项目', body: '原简报' }] })
  const bridge = new Toonflow(root, { store })
  let brief
  let writes = 0
  bridge.call = async (tool, args, target) => {
    if (tool === 'getAppState') return { workspaceRoot: root, connections: [{ id: 'tab', state: { directory, canvasId } }] }
    assert.equal(target.directory, directory)
    if (tool === 'getCanvas') return { details: { id: canvasId, availableNodeTypes: ['remote-textNode', 'remote-videoGenerationNode'].map(type => ({ type })) } }
    assert.equal(target.canvasId, canvasId)
    if (tool === 'findCanvasNodes') return { details: { nodes: brief === undefined ? [] : [{ id: 'brief' }] } }
    if (tool === 'addNode') return { details: { node: { id: 'brief' } } }
    if (tool === 'getNodeTools' || tool === 'fitCanvas') return { details: {} }
    if (tool === 'getCanvasEdges') return { details: { edges: [] } }
    if (tool === 'nodeTools' && args.name === 'node:setText') { brief = args.args.text; writes++; return { details: {} } }
    if (tool === 'nodeTools' && args.name === 'node:getText') return { details: { text: brief, nextOffset: null } }
    assert.fail('unexpected canvas operation ' + tool)
  }

  assert.equal((await bridge.importStoryboard(store, 'project', { connectionId: 'tab' })).canvasId, canvasId)
  assert.equal(brief, '原项目\n\n原简报')
  brief = '我在画布编辑的简报'
  await store.mutate('更新简报', state => { state.items[0].body = '工作台简报变化' })
  await bridge.importStoryboard(store, 'project', { connectionId: 'tab', sync: true })
  assert.equal(brief, '我在画布编辑的简报')
  assert.equal(writes, 1)
})

test('existing storyboard artwork connects to video input once without a duplicate image generator', async t => {
  const root = await mkdtemp(join(tmpdir(), 'draft-video-input-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const store = new Store(root)
  const src = 'media-desk/files/frame.png'
  const graph = { directory: join(root, 'project'), canvasId: 'main', textNode: 'brief', textInitialized: true,
    shots: {}, initialized: {}, imageNodes: { [src]: 'drawing' }, mediaReady: { [src]: 'drawing' } }
  await store.mutate('', state => { state.items = [{ id: 'project', title: '原稿', body: '原简报',
    production: { status: 'done', article: '原稿正文', shots: [{ src, visual: '已有画稿' }] },
    videoProject: { ratio: '9:16', seconds: 5, toonflow: graph, shots: [{ src, visual: '已有画稿', prompt: '保留原镜头', seconds: 5 }] } }] })
  await writeFile(join(store.filesDir, 'frame.png'), 'local fixture')
  const nodes = new Map([['brief', 'text'], ['drawing', 'image']])
  const edges = []
  const added = []
  const bridge = new Toonflow(root, { store })
  let modelUnavailable = true
  let configured = 0
  bridge.call = async (tool, args) => {
    if (tool === 'getAppState') return { workspaceRoot: root, connections: [{ id: 'tab', state: { directory: graph.directory, canvasId: 'main' } }] }
    if (tool === 'getCanvas') return { details: { availableNodeTypes: ['remote-textNode', 'remote-videoGenerationNode'].map(type => ({ type })), viewport: { x: 20, y: 20, zoom: 2 } } }
    if (tool === 'findCanvasNodes') return { details: { nodes: [...nodes.keys()].map(id => ({ id })) } }
    if (tool === 'getCanvasEdges') return { details: { edges: edges.filter(edge => args.nodeIds.some(id => args.direction === 'outgoing' ? edge.source === id : edge.target === id)) } }
    if (tool === 'addNode') { assert.equal(args.type, 'remote-videoGenerationNode'); added.push(args); nodes.set('video', 'video'); return { details: { node: { id: 'video' } } } }
    if (tool === 'getNodeTools') return { details: { nodeTools: args.names.map(name => ({ name })) } }
    if (tool === 'nodeTools') {
      if (args.name === 'node:getConfig') return { details: { config: { providerId: 'deepoperation', modelId: 'default' }, models: [{ providerId: 'deepoperation', modelId: 'default', ...(modelUnavailable && { unavailableReason: '请先选择视频模型' }) }] } }
      assert.ok(['node:setPrompt', 'node:setConfig', 'node:setText'].includes(args.name), 'preparing existing artwork must not generate media')
      if (args.name === 'node:setConfig') { assert.equal(modelUnavailable, false); configured++ }
      return { details: {} }
    }
    if (tool === 'getCanvasNodes') return { details: { nodes: args.nodeIds.map(id => ({ id, ports: nodes.get(id) === 'video'
      ? [{ id: 'in', type: 'target', dataType: ['STRING', 'IMAGE'] }]
      : [{ id: nodes.get(id), type: 'source', dataType: nodes.get(id) === 'image' ? 'IMAGE' : 'STRING' }] })) } }
    if (tool === 'connectNodes') { edges.push(...args.connections); return { details: {} } }
    assert.fail('unexpected canvas operation ' + tool)
  }
  for (let attempt = 0; attempt < 3; attempt++) {
    const result = await bridge.importStoryboard(store, 'project', { connectionId: 'tab' })
    assert.equal(result.graph.shotImages[0], 'drawing')
    if (modelUnavailable) { assert.match(result.warnings[0], /请先选择视频模型/); assert.equal(configured, 0) }
    else assert.equal(configured, 1, 'configure once when the model becomes available')
    const item = (await store.read()).items[0]
    const board = projectBoard(item, result.graph)
    assert.ok(!board.cards.some(card => card.key === 'shot-image-0'), 'use the existing native image instead of creating a blank generator')
    assert.equal(new Set(board.cards.map(card => card.id)).size, board.cards.length)
    modelUnavailable = false
  }
  assert.equal(added.length, 1)
  assert.equal(edges.filter(edge => edge.source === 'drawing' && edge.target === 'video').length, 1)
  assert.equal(edges.filter(edge => edge.source === 'brief' && edge.target === 'video').length, 1)
})

test('saving a storyboard wires its per-shot media and replaces only the links owned by the assistant',async t=>{
  const root = await mkdtemp(join(tmpdir(),'storyboard-links-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const store = new Store(root)
  const id = 'storyboard-project', canvasId = '主画布.json', directory = join(root,id)
  const graph = {directory,canvasId,textNode:'brief',textInitialized:true,shots:{0:'first',1:'second'},initialized:{0:true,1:true}}
  const material = (tag,kind,name) => ({id:tag.repeat(32),kind,title:name,src:'media-desk/files/' + name})
  const blue = material('a','image','blue.png'), gold = material('b','image','gold.png')
  const video = material('c','video','approach.mp4'), audio = material('d','audio','wind.wav')
  const plan = {title:'窗边灯光',ratio:'9:16',seconds:5,shots:[{visual:'窗边近景',seconds:5},{visual:'独立镜头',seconds:5}]}
  await store.mutate('',state=>state.items.push({id,title:plan.title,videoProject:{...plan,toonflow:graph}}),{undoable:false})
  for (const ref of [blue,gold,video,audio]) await writeFile(join(store.filesDir,ref.title),ref.title)
  const service = new CreativeRuns({store,preview:async (_,run)=>({choices:{},steps:run.plan.shots.map(({no})=>({number:no,status:'draft'}))}),execute:assert.fail})
  t.after(()=>service.stop())
  const draft = await service.create({itemId:id,turnId:'initial',canvasId,intent:'draft',message:'拟定分镜',plan,
    references:[blue,gold,video,audio],deliveryDefaults:{narration:false}})
  const action = (run,op,extra)=>service.action({itemId:id,runId:run.id,version:run.version,canvasId,action:op,...extra})
  const readItem = async ()=>(await store.read()).items.find(row=>row.id===id)
  const initialRevision = creativeSourceRevision(await readItem())
  const saved = await action(draft,'save',{referenceIds:{1:[blue.id,video.id,audio.id],2:[]}})
  assert.deepEqual((await readItem()).videoProject.shots.map(shot=>shot.referenceMaterials.map(row=>row.id)),[[blue.id,video.id,audio.id],[]])
  assert.notEqual(creativeSourceRevision(await readItem()),initialRevision)

  const native = new Map([['brief',{kind:'STRING'}],['manual',{kind:'IMAGE'}],['first',{target:true}],['second',{target:true}]])
  let next = 0, interrupt = '', race = false
  const link = (id,source,target,sourceHandle) => ({id,source,target,sourceHandle,targetHandle:'in'})
  let edges = [link('brief-one','brief','first','text'),link('brief-two','brief','second','text'),link('manual-preserved','manual','first','out')]
  const bridge = new Toonflow(root,{store})
  bridge.call = async (tool,args,target)=>{
    if (tool === 'getAppState') return {workspaceRoot:root,connections:[{id:'tab',state:{directory,canvasId}}]}
    assert.equal(target.canvasId,canvasId)
    if (tool === 'getCanvas') return {details:{id:canvasId,viewport:{x:30,y:30,zoom:1},availableNodeTypes:['remote-textNode','remote-videoGenerationNode'].map(type=>({type}))}}
    if (tool === 'findCanvasNodes') return {details:{nodes:[...native.keys()].map(id=>({id}))}}
    if (tool === 'getNodeTools') return {details:{nodeTools:args.names.map(name=>({name}))}}
    if (tool === 'addNode') {
      const id = 'imported-' + ++next
      native.set(id,{kind:/^remote-(image|audio|video)Node$/.exec(args.type)[1].toUpperCase(),label:args.label})
      return {details:{node:{id}}}
    }
    if (tool === 'nodeTools' && /^node:set(?:Image|Video|Audio)$/.test(args.name)) {
      native.get(args.nodeId).path = args.args.path
      return {details:{}}
    }
    if (tool === 'nodeTools' && args.name === 'node:readVideoInput') {
      const images = edges.filter(edge=>edge.target === args.nodeId && native.get(edge.source).kind === 'IMAGE')
      return {details:{input:{images:images.map(edge=>({path:native.get(edge.source).path}))},
        mediaOrigins:images.map(({source,sourceHandle})=>({kind:'image',source,sourceHandle}))}}
    }
    if (tool === 'getCanvasNodes') return {details:{nodes:args.nodeIds.map(id=>{
      const row = native.get(id)
      return {id,type:row.target ? 'remote-videoGenerationNode' : undefined,ports:row.target ? [{id:'in',type:'target',dataType:['STRING','IMAGE','VIDEO','AUDIO']}]
        : [{id:'out',type:'source',dataType:row.kind}],outputs:row.path ? {out:{value:{url:row.path}}} : {}}
    })}}
    if (tool === 'getCanvasEdges') return {details:{edges:edges.filter(edge=>args.nodeIds.includes(args.direction === 'outgoing' ? edge.source : edge.target))}}
    if (tool === 'connectNodes') {
      if (interrupt === 'before') { interrupt = ''; throw new Error('temporary interruption before changing the canvas') }
      const retained = edges.filter(edge=>!args.replaceEdgeIds?.includes(edge.id))
      const made = args.connections.map(({edgeId,...edge})=>({...edge,id:race ? 'manual-race' : edgeId}))
      race = false
      assert.ok(retained.some(edge=>edge.id==='manual-preserved'))
      edges = [...retained,...made]
      if (interrupt === 'after') { interrupt = ''; throw new Error('temporary interruption after changing the canvas') }
      return {details:{edges:made}}
    }
    if (tool === 'deleteEdges') {
      assert.ok(args.edgeIds.every(id=>!id.startsWith('manual-')))
      edges = edges.filter(edge=>!args.edgeIds.includes(edge.id))
      return {details:{edgeIds:args.edgeIds}}
    }
    assert.fail('unexpected canvas operation ' + tool)
  }
  const sync = () => bridge.importStoryboard(store,id,{connectionId:'tab',reveal:false})
  const autoPaths = () => edges.filter(edge=>edge.target === 'first' && /^[a-f0-9-]{36}$/.test(edge.id)).map(edge=>native.get(edge.source).path)
  assert.deepEqual((await sync()).warnings,[])
  assert.deepEqual(autoPaths(),['deepoperation/blue.png','deepoperation/approach.mp4','deepoperation/wind.wav'])
  assert.equal(edges.filter(edge=>edge.target === 'second').length,1)
  await sync()
  assert.equal(autoPaths().length,3)
  assert.equal(await readFile(join(directory,'deepoperation','blue.png'),'utf8'),'blue.png')

  const inherit = await service.create({itemId:id,turnId:'inherit',canvasId,intent:'batch',message:'沿用分镜',plan,references:[gold],inheritShotReferences:true})
  const restored = (await readItem()).creativeRuns.find(row=>row.id===inherit.id)
  assert.deepEqual(referencesForShot(restored,1).map(row=>row.id),[blue.id,video.id,audio.id])
  assert.deepEqual(referencesForShot(restored,2),[])

  const replaced = await action(saved,'save',{referenceIds:{1:[gold.id]}})
  interrupt = 'before'
  assert.match((await sync()).warnings[0],/interruption before/)
  assert.deepEqual(autoPaths(),['deepoperation/blue.png','deepoperation/approach.mp4','deepoperation/wind.wav'])
  interrupt = 'after'
  assert.match((await sync()).warnings[0],/interruption after/)
  assert.deepEqual(autoPaths(),['deepoperation/gold.png'])
  assert.deepEqual((await sync()).warnings,[])
  assert.deepEqual(autoPaths(),['deepoperation/gold.png'])
  assert.ok(edges.some(edge=>edge.id==='manual-preserved'))
  native.get('manual').path = 'deepoperation/manual.png'
  await writeFile(join(directory,'deepoperation','manual.png'),'manual media')
  bridge.ready = {}
  bridge.listVideoModels = async()=>[
    {id:'model',mode:['text',['imageReference:2']],durationResolutionMap:[{duration:[5],resolution:['720p']}]},
  ]
  const tools = createCreativeVideoTools(store,{toonflow:bridge,settings:{readRaw:async()=>({})},workflows:{list:()=>({rows:[]})},
    video:{adapter:{estimate:async()=>({price:'¥1'})}}})
  const item = await readItem()
  const updated = item.creativeRuns.find(row=>row.id===draft.id)
  bridge.canvasTarget=async()=>({projectId:id,directory,canvasId,connectionId:'tab'})
  const preview = await tools.preview(item,updated)
  assert.deepEqual(preview.steps[0].recipe.manifest.map(row=>row.path || row.src),['deepoperation/manual.png',gold.src])
  const automaticallyLinked = edges.find(edge=>/^[a-f0-9-]{36}$/.test(edge.id))
  native.get(automaticallyLinked.source).path = 'deepoperation/mutated.png'
  native.set('manual-same',{kind:'IMAGE',path:'deepoperation/gold.png'})
  edges.push(link('manual-same-path','manual-same','first','out'))
  const withoutAutomatic = await tools.preview(item,{...updated,shotReferences:{1:[],2:[]}})
  assert.deepEqual(withoutAutomatic.steps[0].recipe.manifest.map(row=>row.path),['deepoperation/manual.png','deepoperation/gold.png'])
  edges = edges.filter(edge=>edge.id !== automaticallyLinked.id)
  await sync()
  assert.deepEqual(autoPaths(),[],'a hand-removed link stays removed on an unrelated sync')

  race = true
  const withRace = await action(replaced,'save',{referenceIds:{1:[blue.id]}})
  assert.deepEqual((await sync()).warnings,[])
  assert.ok(edges.some(edge=>edge.id==='manual-race'))
  await action(withRace,'save',{referenceIds:{1:[]}})
  await sync()
  assert.ok(edges.some(edge=>edge.id==='manual-race'),'a concurrent manual connection never becomes an automatic link')
})

test('an image set approves exact references and route, then revises only a failed image',async t=>{
  const {CreativeImageSets,imageSetIntent,replyToImageSet} = await import('../media-desk/src/creative-image-sets.js')
  const {itemMaterials} = await import('../media-desk/src/creative-materials.js')
  const dir = await mkdtemp(join(tmpdir(),'creative-image-set-'))
  t.after(()=>rm(dir,{recursive:true,force:true,maxRetries:3}))
  const store = new Store(dir)
  const src = 'media-desk/files/product.png'
  const image = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a8x8AAAAASUVORK5CYII=','base64')
  const item = {id:'cup-project',title:'白瓷杯',body:'保留杯柄的圆形外观',materials:[{kind:'image',title:'商品实拍',src}],
    videoProject:{toonflow:{canvasId:'origin.json'}}}
  await store.mutate('',state=>{state.items=[item]},{undoable:false})
  await writeFile(join(store.filesDir,'product.png'),image)
  const material = itemMaterials(item).find(row=>row.kind === 'image')
  let routeRevision = 'v1'
  const calls = []
  const profile = ()=>({provider:'image-route',model:'fixture',label:'联调生图',managed:true,ready:true,routeRevision,
    imageReferenceLimit:1,imageReferenceSizes:['2K'],levels:{'2K':{'1:1':'2048x2048'}}})
  const desk = {activeCatalog:()=>({id:42}),settings:{read:async()=>({image:profile()})},imageAdapter:{
    list:async()=>[{id:'image-route',label:'联调生图'}],info:async()=>profile(),
    generate:async(_profile,prompt,{images,size,expectedImageRoute})=>{
      calls.push({prompt,size,expectedImageRoute,bytes:images[0].bytes})
      if (prompt === '需要失败的细节') throw Object.assign(new Error('供应商明确拒绝此图'),{httpStatus:422})
      return {buffer:image,ext:'.png'}
    },
  }}
  const worker = new CreativeImageSets(store,desk)
  t.after(()=>worker.stop())
  const message = '参考商品实拍，做三张商品图'
  const body = {focusId:item.id,threadId:'original',canvasId:'origin.json',turnId:randomUUID(),message,materialIds:[material.id]}
  assert.deepEqual(imageSetIntent(message),{count:3,ratio:'1:1'})
  assert.equal(imageSetIntent('不要生成组图'),undefined)
  assert.equal(imageSetIntent('生成一张封面'),undefined)
  const plan = await replyToImageSet({store,desk,body,intent:imageSetIntent(message),callText:async({user,referenceImages})=>{
    assert.equal(JSON.parse(user).count,3)
    assert.deepEqual(referenceImages[0].data,image)
    return {text:JSON.stringify({title:'白瓷杯商品图',images:[
      {title:'首图',prompt:'白底正面'},{title:'细节图',prompt:'需要失败的细节'},{title:'使用场景',prompt:'温暖窗边'},
    ]})}
  }})
  assert.equal(calls.length,0)
  const setId = plan.answer.creativeImageSetId
  const scope = {itemId:item.id,threadId:body.threadId,canvasId:body.canvasId,setId}
  const read = async()=> (await store.read()).items[0].creativeImageSets[0]
  const confirm = (version,approvalId=randomUUID(),extra={})=>worker.action({...scope,action:'confirm',version,approvalId,...extra})
  await assert.rejects(confirm(1,randomUUID(),{canvasId:'other.json'}),/原画布/)
  await assert.rejects(confirm(1,randomUUID(),{threadId:'other'}),/原项目和对话/)
  routeRevision = 'v2'
  const price = await confirm(1)
  assert.match(price.notice,/有变化/)
  assert.equal(calls.length,0)
  await writeFile(join(store.filesDir,'product.png'),Buffer.concat([image,Buffer.from([0])]))
  await assert.rejects(confirm(price.version),/参考图文件已变化/)
  await writeFile(join(store.filesDir,'product.png'),image)
  const approved = randomUUID()
  await Promise.all([confirm(price.version,approved),confirm(price.version,approved)])
  while (worker.workers.has(item.id)) await worker.workers.get(item.id)
  const first = await read()
  assert.deepEqual(first.images.map(row=>row.status),['completed','failed','completed'])
  assert.match(first.images[1].error,/供应商明确拒绝/)
  const review = await worker.action({...scope,action:'review',version:first.version,ratio:'1:1',
    images:[{number:2,title:'杯柄细节',prompt:'杯柄侧面自然光'}]})
  await confirm(review.version)
  while (worker.workers.has(item.id)) await worker.workers.get(item.id)
  const last = await read()
  assert.deepEqual(last.images.map(row=>row.status),['completed','completed','completed'])
  assert.deepEqual(calls.map(row=>row.prompt),['白底正面','需要失败的细节','温暖窗边','杯柄侧面自然光'])
  assert(calls.every(row=>row.size === '2048x2048' && row.expectedImageRoute === 'v2' && row.bytes.equals(image)))
  assert.equal(first.images[0].src,last.images[0].src)
  assert.equal(first.images[2].src,last.images[2].src)
  assert.equal((await store.read()).items[0].materials.filter(row=>row.src.startsWith('media-desk/files/visual-')).length,3)
})

test('restoring an image set cannot reclaim its live submission and stopping leaves it resumable',async t=>{
  const {CreativeImageSets,imageSetIntent,replyToImageSet} = await import('../media-desk/src/creative-image-sets.js')
  const {resolveProjectInput} = await import('../media-desk/src/project-input.js')
  const root = await mkdtemp(join(tmpdir(),'creative-image-claims-'))
  t.after(()=>rm(root,{recursive:true,force:true,maxRetries:3}))
  const store = new Store(root)
  assert.equal(imageSetIntent('我已经生成三张图，帮我放到画布'),undefined)
  assert.equal(imageSetIntent('只分析，不要生成组图'),undefined)
  assert.equal(imageSetIntent('参考选中的图片做三张角色图'),undefined)
  const message = '参考附件做两张白瓷杯的商品图'
  const planned = resolveProjectInput(message,{models:{image:'image-fixture'},materials:[{kind:'image',src:'media-desk/files/cup.png'}]})
  assert.equal(planned.mode,'assistant')
  const entered = Promise.withResolvers(), release = Promise.withResolvers()
  const image = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a8x8AAAAASUVORK5CYII=','base64')
  let waiting = true
  const calls = []
  const profile = {provider:'image-fixture',model:'image',label:'联调生图',managed:true,ready:true,
    levels:{'1K':{'1:1':'1024x1024'}}}
  const desk = {settings:{read:async()=>({image:profile})},imageAdapter:{
    list:async()=>[{id:profile.provider,label:profile.label}],
    info:async()=>{
      if (waiting) {
        entered.resolve()
        await release.promise
      }
      return profile
    },
    generate:async(_profile,prompt)=>{calls.push(prompt);return {buffer:image,ext:'.png'}},
  }}
  const reply = await replyToImageSet({store,desk,body:{message,turnId:randomUUID()},intent:imageSetIntent(message),
    callText:async()=>({text:JSON.stringify({title:'白瓷杯',images:[{title:'主图',prompt:'正面'},{title:'副图',prompt:'侧面'}]})})})
  const itemId = reply.openProjectId, setId = reply.answer.creativeImageSetId
  const scope = {itemId,setId,version:1}
  const first = new CreativeImageSets(store,desk)
  const second = new CreativeImageSets(store,desk)
  t.after(()=>{release.resolve(); first.stop(); second.stop()})
  const approvalId = randomUUID()
  await first.action({...scope,action:'confirm',approvalId})
  await entered.promise
  const read = async()=> (await store.read()).items.find(row=>row.id === itemId).creativeImageSets[0]
  const initial = (await read()).images[0]
  await second.restore()
  while (second.workers.has(itemId)) await second.workers.get(itemId)
  assert.equal((await read()).images[0].claimId,initial.claimId)
  assert.ok(second.polling.has(itemId))
  const stopped = await second.action({...scope,action:'stop',approvalId})
  assert.deepEqual(stopped.images.map(row=>row.status),['paused','paused'])
  waiting = false
  release.resolve()
  while (first.workers.has(itemId)) await first.workers.get(itemId)
  assert.deepEqual(calls,[])
  const reviewed = await second.action({...scope,action:'review',version:stopped.version,images:stopped.images})
  await second.action({...scope,action:'confirm',version:reviewed.version,approvalId:randomUUID()})
  while (second.workers.has(itemId)) await second.workers.get(itemId)
  assert.deepEqual(calls,['正面','侧面'])
  assert.deepEqual((await read()).images.map(row=>row.status),['completed','completed'])
})
