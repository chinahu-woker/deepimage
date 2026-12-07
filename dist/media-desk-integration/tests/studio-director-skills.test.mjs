import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { DIRECTOR_METHODS, selectDirectorWorkflow, directorWorkflowContext, directorDocument } from '../media-desk/src/studio/director-skills.js'
import { creativeMethod } from '../media-desk/src/studio/skills.js'
import { compactToolValue } from '../media-desk/src/studio/tool-context.js'
import { localOutputIntent, replyOnlyCreativeRequest } from '../media-desk/src/studio/output-intent.js'
import { creativeGenre } from '../media-desk/src/studio/creative-plan-model.js'

test('seven pinned MIT skills preserve every source text hash and expose only inert documents', () => {
  const source=JSON.parse(readFileSync(new URL('../media-desk/creative-reference/director-skills/methods.json',import.meta.url),'utf8'))
  assert.equal(source.commit,'301e6e72199f28b8ea82cd48ff06ab9ae49d0ee5')
  assert.equal(source.license,'MIT');assert.equal(source.skills.length,7)
  for(const skill of source.skills)for(const [path,file] of Object.entries(skill.files)) {
    assert.match(path,/^(?:SKILL\.md|(?:references|modules|templates|assets\/templates)\/.*\.(?:md|csv|ya?ml|json|txt))$/)
    assert.equal(createHash('sha256').update(file.content).digest('hex'),file.sha256)
    assert.equal(directorDocument(skill.id,path).provenance.path,skill.id+'/'+path)
  }
  assert.equal(DIRECTOR_METHODS.find(s=>s.id==='miora-video-studio').execution,'reference-only')
})

test('Dramake is imported from its original MIT repository with exact paginated text and templates',()=>{
  const source=JSON.parse(readFileSync(new URL('../media-desk/creative-reference/dramake/methods.json',import.meta.url),'utf8'))
  assert.equal(source.license,'MIT');assert.equal(source.repository,'https://github.com/xixihhhh/ai-short-drama-skill')
  for(const [path,file] of Object.entries(source.skills[0].files)) {
    assert.match(path,/^(?:SKILL\.md|(?:references|assets\/templates)\/.*\.(?:md|csv|ya?ml|json|txt))$/)
    assert.equal(createHash('sha256').update(file.content).digest('hex'),file.sha256)
    const doc=directorDocument('dramake',path)
    assert.equal(doc.provenance.repository,source.repository);assert.equal(doc.provenance.path,'skills/dramake/'+path)
  }
  const original=directorDocument('dramake','SKILL.md').content
  let text='',offset=0
  do {const page=creativeMethod('dramake',{offset});text+=original.slice(offset,page.nextOffset??page.totalChars);offset=page.nextOffset}while(offset!==null)
  assert.equal(text,original)
  assert.throws(()=>creativeMethod('dramake',{path:'scripts/validate_plan.py'}),{code:'SKILL_DOCUMENT_NOT_FOUND'})
})

test('genre and subtypes choose relevant skills without confusing cinematic quality with narrative genre', () => {
  const cases=[
    ['电影级耳机产品广告','product-explainer','seedance-motion-studio'],
    ['设计品牌宣传片','brand-film','seedance-motion-studio'],
    ['制作新闻解说视频','news-explainer','seedance-motion-studio'],
    ['设计科普视频','science-explainer','seedance-motion-studio'],
    ['制作文旅电影，使用真实素材','travel-film','travel-skill'],
    ['旅拍照片自然动起来的视频','travel-photo-film','travel-photo-to-video'],
    ['写一段雨巷动作片分镜','action-scene','dramake'],
    ['编写角色情绪表演提示词','emotional-performance','dramake'],
    ['创作角色定妆与场景设定','asset-design','cinematic-asset-prompts'],
    ['写一支音乐视频MV，有原创角色','music-video','cinematic-asset-prompts'],
    ['写剧情短片，角色从车站返家','narrative-film','dramake'],
    ['create a product explainer video','product-explainer','seedance-motion-studio'],
  ]
  for(const [message,type,id] of cases) {
    const route=selectDirectorWorkflow(message,{intent:{deliverable:'video'}})
    assert.equal(route.type,type,message);assert.equal(route.primaryId,id,message)
  }
  assert.equal(creativeGenre('电影级耳机产品广告',{deliverable:'video'}),'advertisement')
  const brand=selectDirectorWorkflow('写品牌宣传片',{intent:{deliverable:'video'}})
  assert.equal(brand.documents[0].path,'modules/brand-promo.md')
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
  assert.equal(mv.type,'music-video');assert.ok(mv.skillIds.includes('action-fight-prompt'))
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
  assert.equal(route.primaryId,'dramake')
  assert.equal(route.nativeGenre,'drama')
  assert.equal(selectDirectorWorkflow('打戏镜头',{intent:{deliverable:'video'}}).nativeGenre,'drama')
  const explicit=selectDirectorWorkflow('产品短片',{intent:{deliverable:'video'},input:{creativeSkill:{name:'action-fight-prompt'}}})
  assert.equal(explicit.primaryId,'action-fight-prompt');assert.equal(explicit.selectedBy,'user')
  assert.deepEqual(explicit.skillIds,['action-fight-prompt'])
  assert.equal(selectDirectorWorkflow('继续',{history:[{role:'user',text:'做一支有角色的45秒音乐视频MV'}]}).type,'music-video')
  assert.throws(()=>selectDirectorWorkflow('视频',{type:'../../other'}),{code:'INVALID_CREATIVE_TYPE'})
  const text=directorWorkflowContext(selectDirectorWorkflow('耳机产品广告',{intent:{deliverable:'video'}}))
  assert.match(text,/当前选定模型/);assert.match(text,/收费/);assert.match(text,/nextOffset/)
  assert.ok(text.length<16000)
  assert.ok(!text.includes('Module: News Explainer'))
})

test('drama routes preload dialogue, generation blocks and request compilation while continuations retain their workflow',()=>{
  const route=selectDirectorWorkflow('制作带两句对白的雨巷动作片，先定妆后生成成片',{intent:{deliverable:'video'}})
  assert.equal(route.type,'action-scene');assert.equal(route.primaryId,'dramake')
  assert.equal(selectDirectorWorkflow('24秒雨巷动作片有台词').primaryId,'dramake')
  assert.equal(selectDirectorWorkflow('24秒真人剧情动作短片').type,'action-scene')
  const text=directorWorkflowContext(route)
  for(const topic of ['audio-and-dubbing','generation-blocks-and-edit-beats','prompt-compiler','speaker_id','片段','studio_plan'])assert.ok(text.includes(topic),topic)
  for(const field of ['brief:{goal','durationSeconds','characters:{角色id','acceptance 必须为文字数组','references 留空'])assert.ok(text.includes(field),field)
  assert.ok(text.includes('outfit 逐字复用'))
  const followup=selectDirectorWorkflow('继续，复用定妆图与原分镜',{previousWorkflow:route,planGenre:'drama'})
  assert.equal(followup.type,'action-scene');assert.equal(followup.selectedBy,'continuation')
  const assembly=selectDirectorWorkflow('按原计划组装交付',{previousWorkflow:route,planGenre:'drama',input:{assemblyOnly:true,parentRunId:'original'}})
  assert.equal(assembly.primaryId,'dramake');assert.ok(assembly.documents.some(d=>d.path.includes('editing-delivery')))
  const old=selectDirectorWorkflow('继续实际制作，沿用已完成定妆图',{previousWorkflow:{type:'asset-design',nativeGenre:'image'},planGenre:'drama'})
  assert.equal(old.type,'narrative-film');assert.equal(old.primaryId,'dramake')
  assert.equal(selectDirectorWorkflow('另外创作角色定妆与场景设定',{intent:{deliverable:'image'},previousWorkflow:route}).primaryId,'cinematic-asset-prompts')
})

test('reference pages reconstruct exact source without result compaction silently discarding half a page', () => {
  const id='seedance-motion-studio',path='references/shot-design.md',original=directorDocument(id,path)
  let offset=0,rebuilt=''
  for(;;) {
    const page=creativeMethod(id,{path,offset,limit:16000})
    const compact=compactToolValue(page)
    assert.equal(typeof compact.content,'string')
    const end=page.nextOffset??page.totalChars
    const body=original.content.slice(offset,end);assert.ok(page.content.endsWith(body))
    rebuilt+=body;if(page.nextOffset===null)break;offset=page.nextOffset
  }
  assert.equal(rebuilt,original.content)
  const drama=creativeMethod('dramake',{limit:4000})
  assert.equal(compactToolValue(drama).content,drama.content)
  for(const path of ['../../../../package.json','scripts/miora_watch.py','references/unknown.md','__proto__','constructor'])assert.throws(()=>creativeMethod(id,{path}),{code:'SKILL_DOCUMENT_NOT_FOUND'})
})
