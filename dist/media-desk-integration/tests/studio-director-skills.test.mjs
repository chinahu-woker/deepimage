import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import catalogue from '../media-desk/creative-reference/varg/catalogue.js'
import { DIRECTOR_METHODS, selectDirectorWorkflow, directorWorkflowContext, directorDocument } from '../media-desk/src/studio/director-skills.js'
import { creativeMethod } from '../media-desk/src/studio/skills.js'
import { compactToolValue } from '../media-desk/src/studio/tool-context.js'
import { localOutputIntent, replyOnlyCreativeRequest } from '../media-desk/src/studio/output-intent.js'
import { creativeGenre } from '../media-desk/src/studio/creative-plan-model.js'

test('the full pinned Varg catalogue and the two product collections work locally', () => {
  assert.equal(catalogue.upstream.length,85)
  assert.equal(DIRECTOR_METHODS.length,108)
  assert.equal(new Set(DIRECTOR_METHODS.map(row=>row.id)).size,DIRECTOR_METHODS.length)
  for (const {id} of catalogue.upstream) {
    const entry = DIRECTOR_METHODS.find(skill=>skill.id===id)
    assert.ok(entry)
    const path = entry.adapted ? 'upstream/SKILL.md' : 'SKILL.md'
    const {content,provenance} = directorDocument(id,path)
    assert.match(content,/^---\r?\n/)
    assert.equal(provenance.commit,catalogue.commit)
    assert.equal(provenance.path,id+'/SKILL.md')
    assert.equal(provenance.adapted,false)
    assert.ok(entry.documents.some(file=>file.path===path))
  }
  for (const category of ['packaging','showcase']) {
    const entries = DIRECTOR_METHODS.filter(skill=>skill.category===category)
    assert.equal(entries.length,10)
    for (const skill of entries) {
      assert.equal(skill.kind,'image')
      assert.match(directorDocument(skill.id).content,/studio_document/)
      assert.equal(directorDocument(skill.id,'upstream/SKILL.md').provenance.adapted,false)
    }
  }
  assert.equal(new Set(DIRECTOR_METHODS.filter(row=>row.cover).map(row=>row.cover.src)).size,7)
  for (const {id,source,cover,provenance} of DIRECTOR_METHODS) {
    assert.equal(source,'varg')
    assert.match(provenance.commit,/^[a-f0-9]{40}$/)
    if (!cover) continue
    assert.equal(cover.credit,'Varg AI')
    assert.match(cover.sourceUrl,/vargHQ\/ecommerce-ai-video-skills/)
    assert.equal(readFileSync(new URL('../'+cover.src,import.meta.url)).subarray(4,8).toString(),'ftyp')
    assert.equal(readFileSync(new URL('../'+cover.poster,import.meta.url)).subarray(0,2).toString('hex'),'ffd8')
  }
  for (const id of ['dramake','miora-video-studio','seedance-motion-studio']) assert.throws(()=>creativeMethod(id),{code:'SKILL_NOT_FOUND'})
})

test('the model can specialize its choice and explicit product selections take precedence', () => {
  const shot = selectDirectorWorkflow('制作游戏预告片',{intent:{deliverable:'video'},skillId:'code-game-trailer'})
  assert.equal(shot.primaryId,'code-game-trailer')
  assert.equal(shot.selectedBy,'agent')
  assert.match(directorWorkflowContext(shot),/本地 SKILL\.md/)
  const resumed = selectDirectorWorkflow('继续',{input:{creativeContinuation:true},previousWorkflow:shot})
  assert.equal(resumed.primaryId,shot.primaryId)
  const pack = selectDirectorWorkflow('设计一张礼盒包装稿',{intent:{deliverable:'poster'},skillId:'product-packaging-carton',input:{creativeSkill:{name:'deepoperation-director-product-packaging-gift'}}})
  assert.equal(pack.type,'product-packaging')
  assert.equal(pack.primaryId,'product-packaging-gift')
  assert.equal(pack.selectedBy,'user')
  assert.equal(selectDirectorWorkflow('做一张商品主图',{intent:{deliverable:'image'}}).type,'product-showcase')
  assert.equal(selectDirectorWorkflow('生成面霜瓶的图片',{intent:{deliverable:'image'},skillId:'gpt-image-2-6'}).nativeGenre,'image')
  assert.equal(selectDirectorWorkflow('制作移动端 UI 动画',{intent:{deliverable:'web'},skillId:'app-ui-mockups'}).nativeGenre,'web')
  assert.throws(()=>selectDirectorWorkflow('做个短片',{skillId:'unknown'}),{code:'SKILL_NOT_FOUND'})
})

test('genre and subtypes choose relevant skills without confusing cinematic quality with narrative genre', () => {
  const cases=[
    ['电影级耳机产品广告','product-explainer','varg-product-lock'],
    ['设计品牌宣传片','brand-film','varg-product-lock'],
    ['制作新闻解说视频','news-explainer','varg-video-prompting'],
    ['设计科普视频','science-explainer','varg-video-prompting'],
    ['制作文旅电影，使用真实素材','travel-film','varg-cinematic'],
    ['旅拍照片自然动起来的视频','travel-photo-film','varg-image-to-video'],
    ['写一段雨巷动作片分镜','action-scene','varg-cinematic'],
    ['编写角色情绪表演提示词','emotional-performance','varg-cinematic'],
    ['创作角色定妆与场景设定','asset-design','varg-cinematic'],
    ['写一支音乐视频MV，有原创角色','music-video','varg-music-video'],
    ['用我上传的照片做图生视频','image-to-video','varg-image-to-video'],
    ['拍一条手机实拍感的 UGC 耳机广告','ugc-ad','varg-ugc-ad'],
    ['把这几段视频按顺序拼接起来','video-editing','varg-video-editing'],
    ['写剧情短片，角色从车站返家','narrative-film','varg-cinematic'],
    ['create a product explainer video','product-explainer','varg-product-lock'],
  ]
  for(const [message,type,id] of cases) {
    const route=selectDirectorWorkflow(message,{intent:{deliverable:'video'}})
    assert.equal(route.type,type,message);assert.equal(route.primaryId,id,message)
  }
  assert.equal(creativeGenre('电影级耳机产品广告',{deliverable:'video'}),'advertisement')
  const photo = '让这张图片动起来，镜头慢慢推进'
  assert.equal(localOutputIntent(photo).deliverable,'video')
  assert.equal(selectDirectorWorkflow(photo,{intent:localOutputIntent(photo)}).primaryId,'varg-image-to-video')
  const brand=selectDirectorWorkflow('写品牌宣传片',{intent:{deliverable:'video'}})
  assert.ok(brand.skillIds.includes('varg-video-prompting'))
  assert.match(directorWorkflowContext(brand),/用真实主图固定轮廓/)
})

test('non-video artifacts and ordinary chat keep their own workflows; planning does not admit generation', () => {
  for(const deliverable of ['poster','presentation','web','audio','image'])assert.equal(selectDirectorWorkflow('电影级产品广告封面，照片风格',{intent:{deliverable}}),null)
  assert.equal(selectDirectorWorkflow('你好'),null)
  for(const prefix of ['仅做制作方案','仅输出分镜方案','只写分镜','只输出提示词','先不生成视频，仅写方案']) {
    const message=prefix+'：15秒电影级耳机产品广告'
    assert.equal(localOutputIntent(message),null,message)
    assert.equal(selectDirectorWorkflow(message).mode,prefix==='只输出提示词'?'prompts':'plan',message)
  }
  assert.equal(selectDirectorWorkflow('先写脚本再自动生成产品视频',{intent:{deliverable:'video'}}).mode,'production')
  assert.equal(selectDirectorWorkflow('重写角色情绪表演提示词').mode,'repair')
  assert.equal(replyOnlyCreativeRequest('仅做广告制作方案，直接在回复中给出，不要保存画布或节点'),true)
  assert.equal(replyOnlyCreativeRequest('仅做广告制作方案，并保存到画布'),false)
  assert.equal(replyOnlyCreativeRequest('仅做广告制作方案，并保存到画布，直接在回复中给概览'),false)
  assert.equal(replyOnlyCreativeRequest('写好发布文案直接入库，并在回复中告诉我'),false)
  assert.equal(replyOnlyCreativeRequest('生成视频，但不要保存节点'),false)
  const mv=selectDirectorWorkflow('生成MV，主角追逐剧情，有电影级产品广告质感',{intent:{deliverable:'video'}})
  assert.equal(mv.type,'music-video');assert.equal(mv.primaryId,'varg-music-video')
})

test('negating planning-only language admits the explicitly requested production while real planning limits remain',()=>{
  for(const phrase of ['不是仅写方案','不要只写方案','不只是做方案','并非只输出分镜','不仅要提示词','不能只给方案']) {
    const message='实际制作15秒雨巷动作片，'+phrase+'，生成三个5秒镜头，自动拼接并导出视频。'
    assert.equal(localOutputIntent(message).deliverable,'video',phrase)
    assert.equal(selectDirectorWorkflow(message).mode,'production',phrase)
    assert.equal(replyOnlyCreativeRequest(message),false,phrase)
  }
  assert.equal(localOutputIntent('先别生成视频，只写雨巷动作片方案'),null)
  assert.equal(selectDirectorWorkflow('先别生成视频，只写雨巷动作片方案').mode,'plan')
})

test('semantic type corrections, explicit user skills and continuity do not substitute another provider', () => {
  const route=selectDirectorWorkflow('只输出这段短片的分镜',{type:'emotional-performance'})
  assert.equal(route.primaryId,'varg-cinematic')
  assert.equal(route.nativeGenre,'drama')
  assert.equal(selectDirectorWorkflow('打戏镜头',{intent:{deliverable:'video'}}).nativeGenre,'drama')
  const explicit=selectDirectorWorkflow('产品短片',{intent:{deliverable:'video'},input:{creativeSkill:{name:'deepoperation-director-varg-video-prompting'}}})
  assert.equal(explicit.primaryId,'varg-video-prompting');assert.equal(explicit.selectedBy,'user')
  assert.deepEqual(explicit.skillIds,['varg-video-prompting'])
  const cinematicAd=selectDirectorWorkflow('制作一条护肤产品广告视频',{input:{creativeSkill:{name:'deepoperation-director-varg-cinematic'}}})
  assert.equal(cinematicAd.primaryId,'varg-cinematic')
  assert.equal(cinematicAd.nativeGenre,'advertisement')
  assert.equal(selectDirectorWorkflow('继续',{history:[{role:'user',text:'做一支有角色的45秒音乐视频MV'}]}).type,'music-video')
  assert.throws(()=>selectDirectorWorkflow('视频',{type:'../../other'}),{code:'INVALID_CREATIVE_TYPE'})
  const text=directorWorkflowContext(selectDirectorWorkflow('耳机产品广告',{intent:{deliverable:'video'}}))
  assert.match(text,/当前选定模型/);assert.match(text,/收费/);assert.match(text,/锁定产品外观/)
  assert.ok(text.length<16000)
  assert.ok(!text.includes('Module: News Explainer'))
})

test('drama routes preload dialogue, generation blocks and request compilation while continuations retain their workflow',()=>{
  const route=selectDirectorWorkflow('制作带两句对白的雨巷动作片，先定妆后生成成片',{intent:{deliverable:'video'}})
  assert.equal(route.type,'action-scene');assert.equal(route.primaryId,'varg-cinematic')
  assert.equal(selectDirectorWorkflow('24秒雨巷动作片有台词').primaryId,'varg-cinematic')
  assert.equal(selectDirectorWorkflow('24秒真人剧情动作短片').type,'action-scene')
  const text=directorWorkflowContext(route)
  for(const topic of ['剧本与声音节拍','将导演意图写成可见事件','shots.dialogue','studio_plan'])assert.ok(text.includes(topic),topic)
  for(const field of ['brief:{goal','durationSeconds','characters:{角色id','acceptance 必须为文字数组','references 留空'])assert.ok(text.includes(field),field)
  assert.ok(text.includes('outfit 逐字复用'))
  const followup=selectDirectorWorkflow('继续，复用定妆图与原分镜',{previousWorkflow:route,planGenre:'drama'})
  assert.equal(followup.type,'action-scene');assert.equal(followup.selectedBy,'continuation')
  const assembly=selectDirectorWorkflow('按原计划组装交付',{previousWorkflow:route,planGenre:'drama',input:{assemblyOnly:true,parentRunId:'original'}})
  assert.equal(assembly.primaryId,'varg-cinematic');assert.ok(assembly.skillIds.includes('varg-video-editing'))
  assert.match(directorWorkflowContext(assembly),/读取实际完成的固定版本与真实时长/)
  const old=selectDirectorWorkflow('继续实际制作，沿用已完成定妆图',{previousWorkflow:{type:'asset-design',nativeGenre:'image'},planGenre:'drama'})
  assert.equal(old.type,'narrative-film');assert.equal(old.primaryId,'varg-cinematic')
  assert.equal(selectDirectorWorkflow('另外创作角色定妆与场景设定',{intent:{deliverable:'image'},previousWorkflow:route}).primaryId,'varg-cinematic')
})

test('a Varg skill selected through the catalogue carries its workflow and pinned source', () => {
  const route = selectDirectorWorkflow('把已经完成的素材整理好', {
    intent:{deliverable:'video'}, input:{creativeSkill:{name:'deepoperation-director-varg-video-editing'}},
  })
  assert.equal(route.nativeGenre,'editing')
  assert.equal(route.selectedBy,'user')
  assert.deepEqual(route.skillIds,['varg-video-editing'])
  const page = creativeMethod(route.primaryId)
  assert.equal(page.provenance.adapted,true)
  assert.equal(page.provenance.repository,'https://github.com/vargHQ/skills')
  assert.match(page.provenance.commit,/^[a-f0-9]{40}$/)
  assert.match(page.content,/studio_timeline/)
  assert.match(directorWorkflowContext(route),/字幕进入和退出/)
  assert.throws(()=>creativeMethod(route.primaryId,{path:'scripts/run.py'}),{code:'SKILL_DOCUMENT_NOT_FOUND'})
})

test('reference pages reconstruct exact source without result compaction silently discarding half a page', () => {
  const id='varg-product-lock',path='SKILL.md',original=directorDocument(id,path)
  let offset=0,rebuilt=''
  for(;;) {
    const page=creativeMethod(id,{path,offset,limit:120})
    const compact=compactToolValue(page)
    assert.equal(typeof compact.content,'string')
    const end=page.nextOffset??page.totalChars
    const body=original.content.slice(offset,end);assert.ok(page.content.endsWith(body))
    rebuilt+=body;if(page.nextOffset===null)break;offset=page.nextOffset
  }
  assert.equal(rebuilt,original.content)
  const pathToPrompts='references/prompt-templates.md'
  const prompts=creativeMethod('varg-video-prompting',{path:pathToPrompts,limit:150})
  assert.equal(prompts.provenance.path,'varg-video-prompting/'+pathToPrompts)
  assert.equal(prompts.provenance.adapted,false)
  for(const path of ['../../../../package.json','scripts/miora_watch.py','references/unknown.md','__proto__','constructor'])assert.throws(()=>creativeMethod(id,{path}),{code:'SKILL_DOCUMENT_NOT_FOUND'})
})
