import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Store } from '../media-desk/src/store.js'
import { creativeBatchIntent } from '../media-desk/src/creative-batch-intent.js'
import { creativeBatchShotIntent, creativeBriefBatchView, openCreativeDirection, prepareCreativeBatchGeneration, replyToCreativeBatch } from '../media-desk/src/creative-brief-batch.js'
import { CreativeRuns, creativeApprovalCosts } from '../media-desk/src/creativeRuns.js'
import { summarizeApprovalCosts, workflowCost } from '../media-desk/src/creative-approval-costs.js'
import { createCreativeVideoTools } from '../media-desk/src/creativeVideoTools.js'
import { itemMaterials } from '../media-desk/src/creative-materials.js'

const series = {title:'最后一班',premise:'同一位站务员寻找丢失的钥匙，三集依次解开线索。',visualDesign:{direction:'蓝灰雨夜',assets:[
  {key:'keeper',kind:'character',name:'站务员',description:'灰雨衣、银色眼镜'},
  {key:'station',kind:'scene',name:'车站',description:'长凳与铁制时钟',imageSource:'图1'},
]},voices:[{name:'站务员',description:'声音低稳，慢速说话'}]}
const proposed = {series,directions:[
  {title:'丢钥匙',angle:'发现储物柜打不开',hook:'最后一班车进站',dialogue:'我的钥匙呢？'},
  {title:'看见信封',angle:'从钥匙扣找到信封线索',hook:'站钟没有走',bridge:'站务员沿上一集的储物柜找到了线索。',dialogue:'这是给谁的？'},
  {title:'开门',angle:'用信封里的钥匙打开办公室',hook:'有人在等他',bridge:'上一集的信封里装着办公室钥匙。',dialogue:'门终于开了。'},
].map((row,index)=>({...row,ratio:index===1?'16:9':'9:16',shots:[
  {visual:row.angle,prompt:`拍摄线索 ${index+1}`,visualRefs:['keeper','station'],voice:'站务员：' + row.dialogue},
  {visual:row.hook,prompt:`反打 ${index+1}`,visualRefs:['station']},
]}))}

test('approval costs keep units separate and count only the selected steps and unique shared images',()=>{
  const image = {seriesKey:'hero',id:'shared-hero',provider:'image'}
  const perSecond = {kind:'video_sec_cost',peak:50,offPeak:40,minimum:200,seconds:null}
  const priced = {...perSecond,seconds:5}
  assert.equal(workflowCost(perSecond),undefined)
  assert.deepEqual(workflowCost(perSecond,5),{unit:'cny',low:200_000,high:250_000})
  assert.equal(workflowCost({...perSecond,kind:'audio_sec_cost'},5),undefined)
  assert.deepEqual(workflowCost(priced),{unit:'cny',low:200_000,high:250_000})
  const run = {stage:'plan',id:'first',status:'draft',nextNumbers:[1,2,3],
    music:{kind:'vocal',status:'draft',route:{model:'MiniMax-Music3'}},
    campaign:{poster:{recipe:{id:'poster'}}},narration:[
      {number:1,status:'draft',recipe:{kind:'voice'}},
      {number:2,status:'completed',recipe:{kind:'voice'}},
    ],steps:[
      {number:1,status:'draft',recipe:{kind:'workflow',quote:priced,visualAssets:[image]}},
      {number:2,status:'draft',recipe:{kind:'video',cost:{unit:'credits',low:2500,high:3000},
        visualAssets:[image],keyframe:{provider:'image'}}},
      {number:3,status:'draft',recipe:{kind:'footage'}},
      {number:4,status:'draft',recipe:{kind:'video',cost:{unit:'credits',low:99_000,high:99_000}}},
    ],
  }
  const sibling = {id:'second',stage:'plan',status:'draft',steps:[
    {number:1,status:'draft',recipe:{kind:'workflow',quote:perSecond,visualAssets:[image]}},
  ]}
  assert.deepEqual(summarizeApprovalCosts([...creativeApprovalCosts(run),...creativeApprovalCosts(sibling)]),{
    totals:[{unit:'cny',low:200_000,high:250_000},{unit:'credits',low:2500,high:3000}],
    unknown:{reference:1,keyframe:1,voice:1,singing:1,poster:1,video:1},free:1,
  })
  const retry = {...run,stage:'execute',nextNumbers:[2],nextVideoOnly:true,
    narration:[{number:2,status:'draft',recipe:{}}]}
  assert.deepEqual(summarizeApprovalCosts(creativeApprovalCosts(retry)),{
    totals:[{unit:'credits',low:2500,high:3000}],unknown:{reference:1,keyframe:1},free:0,
  })
})

test('a series pins the same reference assets and voices across episodes, with one shared image in the paid preview',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'creative-series-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const store=new Store(dir)
  await store.mutate('fixture',state=>{state.items=[{id:'brief',title:'短剧简报',body:'雨中的车站',materials:[
    {kind:'image',title:'车站原始照片',src:'media-desk/files/station.png'},
  ]}];state.chat=[]})
  await writeFile(join(store.filesDir,'station.png'),'fixture station image')
  const message='策划三集连续短剧，每集两镜，全剧共31秒'
  assert.deepEqual(creativeBatchIntent(message),{count:3,series:true})
  assert.deepEqual(creativeBatchIntent('把这份剧本拆成三集'),{count:3,series:true})
  assert.deepEqual(creativeBatchIntent('把这份脚本拆成三集'),{count:3,series:true})
  assert.deepEqual(creativeBatchIntent('制作一部连续短剧，分为三集'),{count:3,series:true})
  assert.deepEqual(creativeBatchIntent('生成 3 集连续短剧'),{count:3,series:true})
  assert.deepEqual(creativeBatchIntent('策划两集彼此独立的短剧'),{count:2})
  assert.equal(creativeBatchIntent('做三集短剧海报'),undefined)
  assert.equal(creativeBatchIntent('写三集短剧的脚本'),undefined)
  assert.equal(creativeBatchIntent('做三集短剧的预告片'),undefined)
  assert.deepEqual(creativeBatchIntent('做三条独立短片'),{count:3})
  assert.equal(creativeBatchShotIntent('重试第二集第 1 镜').episode,2)
  const draft = async (response=proposed)=>replyToCreativeBatch({store,series:true,count:3,
    body:{focusId:'brief',turnId:randomUUID(),message},route:{accountId:1},
    prepareReferences:async references=>({references,media:{sources:[{id:references[0].id,key:'图1',kind:'image',title:'车站原始照片',notes:'长凳和时钟'}]}}),
    callText:async({system,user})=>{
      const args=JSON.parse(user)
      assert.match(system,/所有集沿用同一人物/)
      assert.equal(args.secondsPerSeries,31)
      assert.equal(args.shotsPerVideo,2)
      return {text:JSON.stringify(response)}
    }})
  const {answer}=await draft()
  const scope={itemId:'brief',threadId:'main',batchId:answer.id}
  const read=()=>store.read()
  const findBatch=state=>state.items.find(row=>row.id === 'brief').creativeBriefBatches.find(batch=>batch.id === scope.batchId)
  const initial=(await read()).items.find(row=>row.id === 'brief').creativeBriefBatches[0]
  assert.equal(initial.series.title,'最后一班')
  assert.deepEqual(initial.directions.map(row=>row.plan.shots.reduce((sum,shot)=>sum+shot.seconds,0)),[11,10,10])
  assert.deepEqual(initial.directions.map(row=>row.episode),[1,2,3])
  assert.ok(initial.directions[1].bridge.includes('上一集'))
  const invalid=structuredClone(proposed)
  invalid.directions[1].shots[0].visualRefs=['other-person']
  await assert.rejects(draft(invalid),/使用短剧共用/)

  const images=[]
  let profile={managed:true,ready:true,provider:'image',model:'original-image',label:'生图线路',
    levels:{'1K':{'2:3':'832x1248','9:16':'768x1344'}}}
  const desk={activeCatalog:()=>({id:1}),settings:{read:async()=>({image:profile}),readRaw:async()=>({modelDefaults:{video:'video'}})},
    workflows:{list:()=>({rows:[]})},imageAdapter:{info:async()=>profile,generate:async (_,prompt)=>{
      images.push(prompt)
      return {buffer:Buffer.from('fixture keeper'),ext:'.png'}
    }},toonflow:{listVideoModels:async()=>[{id:'video',label:'视频线路',mode:[['imageReference:3']],videoRatios:['9:16','16:9']}],
      submitCreativeVideo:async()=>assert.fail('a cost preview does not submit a video')},video:{adapter:{estimate:async()=>({price:'¥1'})}}}
  const tools=createCreativeVideoTools(store,desk)
  const runner=new CreativeRuns({store,...tools})
  t.after(()=>runner.stop())
  const batchView=await prepareCreativeBatchGeneration(store,runner,{...scope,directionIds:initial.directions.map(row=>row.id)})
  assert.equal(batchView.series.title,series.title)
  assert.deepEqual(batchView.review.sharedImages.map(row=>row.title),['人物资产 · 站务员'])
  assert.equal(images.length,0)
  const state=await read()
  const batch=findBatch(state)
  const projects=batch.directions.map(row=>state.items.find(item=>item.id === row.projectId))
  const recipes=projects.map(project=>{
    const [run]=project.creativeRuns
    assert.equal(run.plan.voiceDirections[0].description,series.voices[0].description)
    assert.equal(run.references.find(row=>row.title === '车站原始照片').src,'media-desk/files/station.png')
    assert.equal(run.visualReferences.station,itemMaterials(project).find(row=>row.title === '车站原始照片').id)
    return run.visualSlots.find(row=>row.key === 'keeper').recipe
  })
  assert.equal(new Set(recipes.map(row=>row.id)).size,1)
  const changedRoute={...recipes[1],provider:'another',expectedImage:{...recipes[1].expectedImage,routeRevision:'new-revision'}}
  const first=tools.generateVisualAsset(projects[0].id,recipes[0],randomUUID(),()=>true)
  await assert.rejects(tools.generateVisualAsset(projects[1].id,changedRoute,randomUUID(),()=>true),/另一条生成线路/)
  const files=await Promise.all(projects.map((project,index)=>tools.generateVisualAsset(project.id,recipes[index],randomUUID(),item=>item.id === project.id)))
  assert.equal(await first,files[0])
  assert.equal(images.length,1)
  assert.equal(new Set(files).size,1)
  assert.equal(await readFile(join(store.filesDir,files[0].split('/').at(-1)),'utf8'),'fixture keeper')
  profile={...profile,provider:'new',model:'new'}
  const next=await read()
  const newest=next.items.find(row=>row.id === projects[2].id)
  const slot=await tools.prepareVisualAsset(newest,newest.creativeRuns[0],'keeper')
  assert.equal(slot.recipe.file.src,files[0])
  assert.ok(next.items.find(row=>row.id === 'brief').materials.some(row=>row.src === files[0]))
  assert.ok(projects.every(project=>next.items.find(row=>row.id === project.id).materials.some(row=>row.src === files[0])))
  const separate=await draft()
  const other=separate.state.items.find(row=>row.id === 'brief').creativeBriefBatches.at(-1)
  const otherView=await openCreativeDirection(store,runner,{...scope,batchId:other.id,directionId:other.directions[0].id})
  const otherProject=(await read()).items.find(row=>row.id === otherView.directions[0].projectId)
  const otherRecipe=otherProject.creativeRuns[0].visualSlots.find(row=>row.key === 'keeper').recipe
  assert.notEqual(otherRecipe.id,recipes[0].id)
  assert.deepEqual(creativeBriefBatchView(next,findBatch(next)).directions.map(row=>row.episode),[1,2,3])

  const textOnly=structuredClone(proposed)
  textOnly.directions=textOnly.directions.slice(0,2)
  textOnly.directions[1].shots[0].voice='乘客：现在可以走了吗？'
  textOnly.series.voices.push({name:'乘客',description:'声音高亮，语速轻快'})
  async function textDraft(value) {
    return replyToCreativeBatch({store,series:true,count:2,body:{focusId:'brief',turnId:randomUUID(),
      message:'策划两集连续短剧，每集10秒，每镜5秒，要配音，只用文字设定，不使用参考图'},route:{accountId:1},
      prepareReferences:async references=>({references,media:{sources:[{id:references.find(row=>row.title==='车站原始照片').id,key:'图1',kind:'image',notes:'长凳与时钟'}]}}),
      callText:async ({user})=>{
        assert.equal(JSON.parse(user).secondsPerVideo,10)
        assert.equal(JSON.parse(user).shotsPerVideo,2)
        return {text:JSON.stringify(value)}
      }})
  }
  const tooShort=structuredClone(textOnly)
  tooShort.directions[0].shots.pop()
  await assert.rejects(textDraft(tooShort),/分镜数量不完整/)
  desk.audioAdapter={listRelaySpeech:async()=>({models:[{id:'plain',label:'单一音色'}],defaultId:'plain'})}
  const words=await textDraft(textOnly)
  const wordsBatch=words.state.items.find(row=>row.id === 'brief').creativeBriefBatches.at(-1)
  const wordsView=await openCreativeDirection(store,runner,{...scope,batchId:wordsBatch.id,directionId:wordsBatch.directions[1].id})
  const wordsProject=(await read()).items.find(row=>row.id === wordsView.directions[1].projectId)
  const [wordsRun]=wordsProject.creativeRuns
  assert.ok(!wordsRun.visualImages && !wordsRun.visualReferences)
  assert.ok(wordsRun.references.every(row=>row.kind !== 'image'))
  assert.equal(wordsRun.plan.shots.reduce((sum,shot)=>sum+shot.seconds,0),10)
  assert.equal(wordsRun.seriesVoiceCount,2)
  assert.match(wordsRun.narration[0].error,/音色描述/)
})
