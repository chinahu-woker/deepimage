import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { execFile } from 'node:child_process'
import { WorkspaceStore } from '../media-desk/src/db/workspace-store.js'
import { CanvasEngine } from '../media-desk/src/engine/canvas-engine.js'
import { StudioService } from '../media-desk/src/studio/service.js'
import { StudioCreativeDirector } from '../media-desk/src/studio/creative-director.js'
import { normalizeCreativePlan, validateCreativePlan, affectedCreativeSegments, compileCreativeSegment, draftCreativePlan, creativeGenre, needsCreativePlan } from '../media-desk/src/studio/creative-plan-model.js'
import { bindStudioAgent } from '../media-desk/src/studio/agent-context.js'
import { protectionProfile } from '../scripts/release-protection.mjs'
import { continuationAllowed } from '../media-desk/src/studio/auto-continuation.js'
import { prepareMediaTools, ffmpegPath, openFilmEnv } from '../media-desk/src/openfilm-runtime.js'
import { createStudioAgent } from '../media-desk/src/studio/creative-agent.js'
import { registerStudioTools } from '../media-desk/src/studio/tools.js'

const signal = () => new AbortController().signal
const done = { type: 'finish', reason: { kind: 'stop' } }
function* call(name, args) {
  yield { type:'block-end', index:0, block:{ type:'tool-call', id:'call', name, arguments:JSON.stringify(args) } }
  yield { type:'finish', reason:{kind:'tool-calls'} }
}
function planBody() {
  return normalizeCreativePlan({ genre:'drama', brief:{goal:'制作两镜头六秒写实片头',deliverable:'video',duration:6,ratio:'16:9',mustKeep:[],avoid:['airbrushed skin']},
    bible:{style:'Practical hangar light, restrained contrast',characters:[{id:'pilot',description:'Adult pilot',outfit:'blue flight suit'}],scenes:[],props:[]},
    shots:[0,1].map(index=>({id:'shot'+index,segmentId:'segment'+index,start:index*3,end:(index+1)*3,purpose:index?'起飞前的决心':'建立人物与机械关系',
      characterIds:['pilot'],startState:{characters:{pilot:{outfit:'blue flight suit',glasses:'on face'}}},endState:{characters:{pilot:{outfit:'blue flight suit',glasses:'on face'}}},
      action:index?'looks toward the runway':'turns the wrench',camera:{framing:index?'close up':'medium',movement:index?'static':'slow lateral track'},lighting:'hangar door light from camera left',
      references:[],acceptance:['人物与参考一致','动作明确且可见']})),
    segments:[0,1].map(index=>({id:'segment'+index,nodeId:'node'+index,kind:'video',modelId:'video-model',duration:3,ratio:'16:9',resolution:'720p',shotIds:['shot'+index],dependsOn:[],references:[]})),
    references:[],decisions:[{decision:'保留原服装和角色',reason:'跨镜头连续性'}],delivery:{assemble:true,export:true,openEditor:false}})
}
async function fixture(t) {
  const root=await mkdtemp(join(tmpdir(),'studio-director-')),workspace=new WorkspaceStore(root)
  workspace.createProject({id:'P',title:'导演流程'});workspace.createProject({id:'Q',title:'其他项目'})
  const state={items:[{id:'P',title:'导演流程'}],chat:[]}
  const legacy={root,read:async()=>state,mutate:async(_label,fn)=>fn(state)}
  const video={list:async()=>[{id:'video-model',videoRatios:['16:9'],durationResolutionMap:[{duration:[3,6],resolution:['720p']}],supportsMultiShot:false}]}
  const desk={workspaceStore:workspace,canvasEngine:new CanvasEngine(workspace),video:{adapter:video},settings:{readRaw:async()=>({})},activeCatalog:()=>({id:'account'})}
  const ctx={get:()=>undefined}
  const service=new StudioService(ctx,legacy,desk)
  const scope={projectId:'P',runId:'root',input:{threadId:'main',mediaCandidates:{video:['video-model']}},signal:signal()}
  service.repository.createRun('P',{turnId:'root',message:'制作六秒两镜头片头',threadId:'main',mediaCandidates:{video:['video-model']}})
  service.inspect=async()=>({ok:true,issues:[],checked:[]})
  t.after(async()=>{await Promise.allSettled([...service.generations.values()]);workspace.close();await rm(root,{recursive:true,force:true})})
  return {root,workspace,state,legacy,desk,ctx,service,director:service.director,scope}
}
async function finished(f, plan, index, suffix='') {
  const name=`shot-${index}${suffix}.mp4`
  await writeFile(join(f.workspace.filesDir,name),'fixture media; inspect is independently tested in the generation suite')
  const asset=f.workspace.addAsset('P',{kind:'video',title:name,filePath:'media-desk/files/'+name})
  const job=f.workspace.createJob('P',{nodeId:plan.segments[index].nodeId,kind:'video',request:{runId:'root'}})
  return f.workspace.updateJob(job.id,{status:'completed',outputAssetId:asset.id})
}

test('director plans survive reopening, fixed versions and decisions remain readable, stale writes and cross-thread edits fail',async t=>{
  const f=await fixture(t),saved=f.director.save('P',{plan:planBody()},f.scope,'save-first')
  const restored=new StudioCreativeDirector(f.service)
  assert.deepEqual(restored.read('P',saved.plan.id).decisions,saved.plan.decisions)
  assert.equal(f.service.objects.read('P',saved.artifacts[0].resourceId,saved.artifacts[0].versionId).snapshot.plan.shots.length,2)
  assert.throws(()=>restored.read('Q',saved.plan.id),{code:'PLAN_NOT_FOUND'})
  assert.throws(()=>restored.read('P',saved.plan.id,'other-thread'),{code:'PLAN_NOT_FOUND'})
  const next=restored.save('P',{planId:saved.plan.id,baseRevision:1,plan:{...saved.plan,decisions:[...saved.plan.decisions,{decision:'只调整第二镜'}]}},f.scope,'save-second')
  assert.equal(next.plan.revision,2)
  assert.equal(f.service.objects.read('P',saved.artifacts[0].resourceId,saved.artifacts[0].versionId).snapshot.plan.revision,1)
  assert.equal(restored.save('P',{planId:saved.plan.id,baseRevision:1,plan:{...saved.plan,decisions:[...saved.plan.decisions,{decision:'只调整第二镜'}]}},f.scope,'save-second').replayed,true)
  assert.throws(()=>restored.save('P',{planId:saved.plan.id,baseRevision:1,plan:saved.plan},f.scope,'outdated'),{code:'REVISION_CONFLICT'})
  assert.throws(()=>restored.save('P',{plan:{...planBody(),brief:{goal:'另一个目标'}}},f.scope,'save-first'),{code:'REQUEST_CONFLICT'})
})

test('a follow-up with an explicit plan inherits it before an empty draft can bind the run; project and conversation scope remain enforced',async t=>{
  const f=await fixture(t),plan=f.director.save('P',{plan:planBody()},f.scope,'first').plan
  const make=(id,threadId='main')=>f.service.repository.createRun('P',{turnId:id,message:'继续实际制作 '+plan.id,threadId})
  make('followup')
  const input={message:'继续实际制作并修复原计划 '+plan.id,threadId:'main'}
  assert.equal(f.director.inherit('P','followup',input).id,plan.id)
  assert.equal(f.director.forRun('P','followup').id,plan.id)
  make('other-thread','other')
  assert.throws(()=>f.director.inherit('P','other-thread',{...input,threadId:'other'}),{code:'PLAN_NOT_FOUND'})
  f.service.repository.createRun('Q',{turnId:'other-project',message:input.message,threadId:'main'})
  assert.throws(()=>f.director.inherit('Q','other-project',input),{code:'PLAN_NOT_FOUND'})
})

test('preflight finds continuity, timing, music evidence and current model capability errors before approval',async t=>{
  const f=await fixture(t),body=planBody()
  assert.equal((await f.director.validate(body,f.scope)).ok,true)
  body.shots[1].startState.characters.pilot.glasses='on forehead'
  body.shots[0].camera={...body.shots[0].camera,orbitDegrees:360,degreesPerSecond:40}
  body.segments[0].ratio='21:9';body.segments[1].duration=10
  const bad=await f.director.validate(body,f.scope)
  for(const code of ['CONTINUITY_CONFLICT','CAMERA_TIMING_CONFLICT','UNSUPPORTED_RATIO','UNSUPPORTED_DURATION'])assert.ok(bad.issues.some(row=>row.code===code),code)
  body.genre='mv'
  const music=validateCreativePlan(body)
  assert.ok(music.issues.some(row=>row.code==='MUSIC_ANALYSIS_REQUIRED'))
  assert.ok(music.issues.some(row=>row.code==='MUSIC_INTENT_REQUIRED'))
  assert.equal(f.service.repository.approvals('P').length,0)
})

test('cyclic dependencies, missing shots, invalid arrays and contradictory coverage do not enter production',()=>{
  const body=planBody()
  body.segments[0].dependsOn=['segment1'];body.segments[1].dependsOn=['segment0']
  body.shots[1].start=2
  body.segments[1].shotIds=['missing']
  const codes=validateCreativePlan(body).issues.map(row=>row.code)
  for(const code of ['DEPENDENCY_CYCLE','SHOT_NOT_FOUND','SHOT_COVERAGE_GAP'])assert.ok(codes.includes(code))
  assert.throws(()=>normalizeCreativePlan({...body,segments:[{id:'bad',kind:'video',dependsOn:'segment0'}]}),{code:'INVALID_CREATIVE_PLAN'})
})

test('changing one shot invalidates only its segment and dependent work while stable object identities and human edits remain',async t=>{
  const f=await fixture(t),body=planBody()
  body.segments.push({id:'dependent',nodeId:'dependent',kind:'video',modelId:'video-model',duration:3,shotIds:[],dependsOn:['segment1']})
  const saved=f.director.save('P',{plan:body},f.scope,'first').plan
  await finished(f,saved,0);await finished(f,saved,1)
  const edited=structuredClone(saved);edited.shots[1].action='a restrained smile'
  assert.deepEqual(affectedCreativeSegments(saved,edited),['segment1','dependent'])
  const changed=f.director.save('P',{planId:saved.id,baseRevision:saved.revision,plan:edited},f.scope,'edit')
  assert.equal(changed.plan.id,saved.id)
  const progress=f.director.progress(changed.plan)
  assert.equal(progress.segments[0].status,'completed');assert.equal(progress.segments[1].status,'needs_generation')
  await finished(f,changed.plan,1,'-new')
  assert.equal(f.director.progress(changed.plan).segments[1].status,'completed')
  assert.equal(f.workspace.listAssets('P').length,3)
})

test('prompt compilation preserves concrete action, references, camera motivation and model parameters',()=>{
  const body=planBody(),compiled=compileCreativeSegment(body,'segment0')
  assert.equal(compiled.nodeId,'node0');assert.equal(compiled.duration,3)
  assert.match(compiled.prompt,/turns the wrench/);assert.match(compiled.prompt,/hangar door light/)
  assert.match(compiled.prompt,/Start:/);assert.match(compiled.prompt,/End:/)
  assert.equal(compiled.requiresModelAdaptation,true)
})

function dialoguePlan() {
  const body=planBody()
  body.brief.dialogueMode='native'
  body.bible.characters[0].voiceId='pilot-voice'
  body.bible.voices=[{id:'pilot-voice',characterId:'pilot',description:'低声、急促但清晰',references:[{resourceId:'voice-resource',versionId:'voice-version'}]}]
  body.shots[0].dialogue=[{speakerId:'pilot',text:'把信给我。',emotion:'压低声音催促',start:.3,end:1.5}]
  body.shots[0].audio={ambience:'连续雨声',sfx:'手掌拍门',music:'none',bridge:'雨声 L-cut 到下一镜'}
  body.shots[0].beats=[{start:0,end:1.5,action:'说话时扣紧袖口'},{start:1.5,end:3,action:'听到脚步后转头'}]
  body.shots[0].camera.id='door-medium'
  body.shots[1].camera.fromShotId='shot0'
  return body
}

test('spoken words, speaker identity, voice references and action beats survive prompt compilation',()=>{
  const body=dialoguePlan(),result=compileCreativeSegment(body,'segment0')
  assert.equal(validateCreativePlan(body).ok,true)
  for(const value of ['把信给我。','pilot-voice','压低声音催促','closed; listening reactions only','连续雨声','听到脚步后转头','door-medium'])assert.ok(result.prompt.includes(value),value)
  assert.ok(result.references.some(ref=>ref.resourceId==='voice-resource'&&ref.versionId==='voice-version'))
  assert.equal(result.duration,3);assert.ok(!result.prompt.includes('no dialogue'))
  assert.equal(result.generateAudio,true)
  body.segments.push({id:'portrait',kind:'image',characterIds:['pilot'],shotIds:[]})
  const portrait=compileCreativeSegment(body,'portrait')
  assert.equal(portrait.references.length,0);assert.ok(!portrait.prompt.includes('Voice'))
})

test('dialogue, mouth ownership, camera references and beat timing fail preflight when contradictory',()=>{
  for(const [change,expected] of [
    [p=>p.brief.dialogueMode='none','DIALOGUE_MODE_CONFLICT'],
    [p=>p.shots[0].dialogue[0].speakerId='unknown','DIALOGUE_SPEAKER_REQUIRED'],
    [p=>p.shots[0].dialogue[0].visibleMouthOwner='other','DIALOGUE_MOUTH_CONFLICT'],
    [p=>p.shots[0].dialogue[0].end=4,'DIALOGUE_TIMING_CONFLICT'],
    [p=>p.bible.voices[0].characterId='other','DIALOGUE_VOICE_CONFLICT'],
    [p=>p.segments[0].generateAudio=false,'DIALOGUE_AUDIO_DISABLED'],
    [p=>p.shots[0].beats[1].end=4,'INVALID_SHOT_BEAT'],
    [p=>p.shots[0].camera.fromShotId='shot1','CAMERA_REFERENCE_CONFLICT'],
  ]) {
    const body=dialoguePlan();change(body)
    assert.ok(validateCreativePlan(body).issues.some(issue=>issue.code===expected),expected)
  }
  assert.throws(()=>normalizeCreativePlan({...dialoguePlan(),brief:{goal:'test',dialogueMode:'guess'}}),{code:'INVALID_CREATIVE_PLAN'})
  const body=dialoguePlan();body.shots[0].dialogue={speakerId:'pilot'}
  assert.throws(()=>normalizeCreativePlan(body),{code:'INVALID_CREATIVE_PLAN'})
})

test('voice edits invalidate the speaking segment without regenerating portraits or independent silent shots',()=>{
  const body=dialoguePlan()
  body.segments.push({id:'portrait',kind:'image',nodeId:'portrait',modelId:'image',shotIds:[],characterIds:['pilot']})
  const next=structuredClone(body);next.bible.voices[0].description='语速较慢、疲惫'
  assert.deepEqual(affectedCreativeSegments(body,next),['segment0'])
  next.bible.voices.push({id:'new-voice',characterId:'pilot',description:'新声线'})
  next.bible.characters[0].voiceId='new-voice'
  assert.deepEqual(affectedCreativeSegments(body,next),['segment0'])
  next.segments[1].dependsOn=['segment0']
  assert.deepEqual(affectedCreativeSegments(body,next),['segment0','segment1'])
  const audio={id:'dub',kind:'audio',characterIds:['pilot'],shotIds:[]}
  body.segments.push(audio);next.segments.push(audio)
  assert.deepEqual(new Set(affectedCreativeSegments(body,next)),new Set(['segment0','dub','segment1']))
})

test('actual native requests cannot silently drop dialogue, and changed voice plans invalidate fee authorization',async t=>{
  const f=await fixture(t),body=dialoguePlan()
  body.bible.voices[0].references=[]
  const plan=f.director.save('P',{plan:body},f.scope,'dialogue-plan').plan
  const preflight=await f.director.assertGeneration('P',[{nodeId:'node0',modelId:'video-model'}],f.scope)
  const make=(prompt,generateAudio=true)=>f.service.repository.requestApproval('P',{runId:'root',binding:{type:'native-generation',nodeId:'node0',kind:'video',modelId:'video-model',prompt,generateAudio},reason:'test'})
  const missing=make('Pilot moves silently')
  assert.throws(()=>f.director.bindApproval('P',missing,preflight),{code:'DIALOGUE_REQUEST_MISMATCH'})
  assert.equal(f.service.repository.approval('P',missing.id).status,'stale')
  const muted=make(compileCreativeSegment(plan,'segment0').prompt,false)
  assert.throws(()=>f.director.bindApproval('P',muted,preflight),{code:'DIALOGUE_REQUEST_MISMATCH'})
  const omitted=make(compileCreativeSegment(plan,'segment0').prompt,null)
  assert.throws(()=>f.director.bindApproval('P',omitted,preflight),{code:'DIALOGUE_REQUEST_MISMATCH'})
  const exact=make(compileCreativeSegment(plan,'segment0').prompt)
  f.director.bindApproval('P',exact,preflight)
  f.director.assertApprovedPlan({projectId:'P',request:{approvalId:exact.id}})
  const portrait={id:'portrait',kind:'image',characterIds:['pilot'],shotIds:[]}
  const changedVoice=structuredClone(plan);changedVoice.bible.characters[0].voiceId='another';changedVoice.bible.voices[0].description='different'
  assert.equal(f.director.segmentSignature(plan,portrait),f.director.segmentSignature(changedVoice,portrait))
  const next=structuredClone(plan);next.bible.voices[0].description='更沙哑的声线'
  f.director.save('P',{planId:plan.id,baseRevision:plan.revision,plan:next},f.scope,'voice-edit')
  assert.throws(()=>f.director.assertApprovedPlan({projectId:'P',request:{approvalId:exact.id}}),{code:'APPROVAL_STALE'})
})

test('genre routing follows the requested artifact rather than keywords inside a poster, cover or soundtrack brief',()=>{
  for(const [message,deliverable,expected] of [['做一张电影海报','poster','poster'],['生成MV封面图片','image','image'],['给广告做音乐','audio','audio'],['做UI动效网页','web','motion'],['做45秒Y2K MV','video','mv'],['生成三个镜头的产品广告','video','advertisement']]) {
    assert.equal(creativeGenre(message,{deliverable}),expected)
    if(['poster','image','audio'].includes(deliverable))assert.equal(needsCreativePlan(message,{deliverable}),false)
  }
})

test('hundred-shot plans are readable by page and exact id; idempotent patches preserve every other shot and its human details',async t=>{
  const f=await fixture(t),body=planBody(),template=structuredClone(body.shots[0])
  body.brief.duration=300
  body.shots=Array.from({length:100},(_,i)=>({...structuredClone(template),id:'shot'+i,segmentId:'segment'+i,start:i*3,end:(i+1)*3,action:'manual detail '+i}))
  body.segments=Array.from({length:100},(_,i)=>({...structuredClone(body.segments[0]),id:'segment'+i,nodeId:'node'+i,shotIds:['shot'+i]}))
  const saved=f.director.save('P',{plan:body},f.scope,'first')
  registerStudioTools(f.ctx,f.service,{publish:false})
  const agent={},release=bindStudioAgent(agent,{...f.scope,runtime:f.service.runtime})
  try {
    const tool=f.service.creativeTools.get('studio_plan'),run={agent,signal:signal(),callId:'read'}
    const page=await tool.execute({action:'read',planId:saved.plan.id},run)
    assert.equal(page.plan.shots.length,40);assert.equal(page.pagination.nextOffset,40)
    assert.equal(page.plan.partial,true)
    const exact=await tool.execute({action:'read',planId:saved.plan.id,shotIds:['shot99']},run)
    assert.equal(exact.plan.shots.length,1);assert.equal(exact.plan.segments[0].id,'segment99')
    assert.throws(()=>f.director.save('P',{planId:saved.plan.id,baseRevision:1,plan:page.plan},f.scope,'bad-replace'),{code:'PARTIAL_PLAN'})
    const change={planId:saved.plan.id,baseRevision:1,shotChanges:[{id:'shot99',fields:{action:'updated final action'}}],decision:{decision:'仅改最后一镜',reason:'用户指定'}}
    const patched=f.director.patch('P',change,f.scope,'patch-last')
    assert.equal(patched.plan.shots.length,100);assert.equal(patched.plan.shots[0].action,'manual detail 0')
    assert.equal(patched.plan.shots[99].action,'updated final action')
    assert.equal(f.director.patch('P',change,f.scope,'patch-last').replayed,true)
    assert.equal(f.director.read('P',saved.plan.id).revision,2)
  } finally {release()}
  const snapshot=f.service.objects.read('P',saved.artifacts[0].resourceId,saved.artifacts[0].versionId).snapshot
  assert.match(snapshot.text,/分镜方案/);assert.ok(!snapshot.text.includes('"nodeId"'))
  const file=await f.service.objects.media('P',saved.artifacts[0].resourceId,saved.artifacts[0].versionId)
  assert.equal(JSON.parse(file.body).shots.length,100)
})

test('fee grants bind the target shot design, tolerate unrelated shot edits and reject target edits at the final dispatch fence',async t=>{
  for(const target of ['other','same']) {
    const f=await fixture(t),plan=f.director.save('P',{plan:planBody()},f.scope,'first').plan
    f.workspace.upsertNodes('P',[0,1].map(i=>({id:'node'+i,type:'videoGen',label:'shot'+i,data:{prompt:'shot '+i,seconds:3,ratio:'16:9',resolution:'720p'}})))
    f.service.readCanvas=async()=>f.desk.canvasEngine.getGraph('P')
    const approval=await f.service.generate('P',{nodeId:'node0',modelId:'video-model',runId:'root'})
    assert.equal(approval.status,'pending')
    f.service.repository.decideApproval('P',approval.id,true)
    f.service.repository.claimApproval('P',approval.id,approval.binding)
    const job=f.workspace.createJob('P',{nodeId:'node0',kind:'video',status:'submitting',request:{...approval.binding,approvalId:approval.id,runId:'root'}})
    f.director.patch('P',{planId:plan.id,baseRevision:1,shotChanges:[{id:target==='same'?'shot0':'shot1',fields:{action:'new authorized action'}}]},f.scope,'edit')
    if(target==='same') {
      await assert.rejects(f.service.beforeGenerationRequest(job),{code:'APPROVAL_STALE'})
      assert.equal(f.workspace.getJob(job.id).request.dispatchStarted,undefined)
    } else {
      await f.service.beforeGenerationRequest(job)
      assert.equal(f.workspace.getJob(job.id).request.dispatchStarted,true)
    }
    assert.equal(f.workspace.db.prepare('SELECT COUNT(*) n FROM studio_approvals').get().n,1)
  }
})

test('declaring an old reference version cannot silently use newer bytes from the connected node',async t=>{
  const f=await fixture(t)
  await writeFile(join(f.workspace.filesDir,'reference.png'),'old bytes')
  const asset=f.workspace.addAsset('P',{kind:'image',filePath:'media-desk/files/reference.png'})
  const ref=f.service.objects.captureAsset('P',asset),body=planBody();body.segments[0].references=[ref]
  f.director.save('P',{plan:body},f.scope,'first')
  f.workspace.upsertNodes('P',[{id:'source',type:'media',data:{assetId:asset.id}},{id:'node0',type:'videoGen',data:{prompt:'test',seconds:3,ratio:'16:9',resolution:'720p'}}])
  f.workspace.connectEdges('P',[{id:'reference-edge',source:'source',target:'node0'}])
  f.service.readCanvas=async()=>f.desk.canvasEngine.getGraph('P')
  await writeFile(join(f.workspace.filesDir,'reference.png'),'new replacement bytes')
  await assert.rejects(f.service.generate('P',{nodeId:'node0',modelId:'video-model',runId:'root'}),{code:'REFERENCE_VERSION_MISMATCH'})
  assert.equal(f.service.repository.approvals('P').length,0)
})

test('new director modules and prompts remain inside the protected creative-core release profile',()=>{
  for(const name of ['creative-plan-model.js','creative-director.js','director-tools.js'])assert.equal(protectionProfile('media-desk/src/studio/'+name),'creative-core')
})

test('partial nested changes preserve the other character state fields and camera design',async t=>{
  const f=await fixture(t),plan=f.director.save('P',{plan:planBody()},f.scope,'first').plan
  const edited=f.director.patch('P',{planId:plan.id,baseRevision:1,shotChanges:[{id:'shot0',fields:{camera:{movement:'static'},startState:{characters:{pilot:{glasses:'on forehead'}}}}}]},f.scope,'nested')
  assert.equal(edited.plan.shots[0].camera.framing,'medium')
  assert.equal(edited.plan.shots[0].startState.characters.pilot.outfit,'blue flight suit')
  assert.equal(edited.plan.shots[1].startState.characters.pilot.glasses,'on face')
})

test('the film-quality benchmark controls model/reference variables and keeps unmeasured aesthetics separate from local workflow tests',async()=>{
  const rubric=JSON.parse(await readFile(new URL('../../../tests/agent-eval/director-rubric.json',import.meta.url),'utf8'))
  assert.equal(rubric.durationSeconds,45)
  assert.ok(rubric.controlledVariables.some(row=>row.includes('视频模型')))
  assert.ok(rubric.requiredEvidence.some(row=>row.includes('可播放成片')))
  assert.ok(rubric.humanRatings.some(row=>row.criterion.includes('音乐')))
  assert.match(rubric.measurementPolicy,/未运行的指标保持未知/)
})

test('actual PCM analysis persists frozen audio evidence and does not invent tempo or song sections',async t=>{
  const f=await fixture(t)
  await prepareMediaTools()
  await promisify(execFile)(ffmpegPath,['-nostdin','-v','error','-f','lavfi','-i','sine=frequency=440:duration=3','-c:a','pcm_s16le',join(f.workspace.filesDir,'music.wav')],{env:openFilmEnv()})
  const asset=f.workspace.addAsset('P',{kind:'audio',title:'实际音乐',filePath:'media-desk/files/music.wav',mimeType:'audio/wav'})
  const ref=f.service.objects.captureAsset('P',asset)
  const draft=draftCreativePlan('做3秒MV',{deliverable:'video',needsGeneration:true},{resourceReferences:[ref]})
  const saved=f.director.save('P',{plan:draft},f.scope,'music-plan').plan
  const analysis=await f.director.analyzeMusic('P',{planId:saved.id,baseRevision:1,resourceId:ref.resourceId,versionId:ref.versionId,duration:3},f.scope,signal())
  assert.equal(analysis.music.inspection,'local_pcm');assert.equal(analysis.music.versionId,ref.versionId)
  assert.equal(analysis.music.duration,3);assert.ok(analysis.music.energyWindows.length>=2)
  assert.equal(analysis.music.bpm,undefined);assert.deepEqual(analysis.music.sections,[])
  const fake=structuredClone(analysis.plan);fake.music.duration=45
  assert.throws(()=>f.director.save('P',{planId:saved.id,baseRevision:2,plan:fake},f.scope,'fake-analysis'),{code:'MUSIC_ANALYSIS_REQUIRED'})
  await assert.rejects(f.director.analyzeMusic('P',{planId:saved.id,baseRevision:1,resourceId:ref.resourceId,versionId:ref.versionId},f.scope,signal()),{code:'REVISION_CONFLICT'})
})

test('completed tasks schedule one durable continuation; reconnection, a new user message and stop cannot duplicate it',async t=>{
  const f=await fixture(t),calls=[]
  f.desk.harness=async input=>{calls.push(input);return {status:'completed'}}
  const plan=f.director.save('P',{plan:planBody()},f.scope,'first').plan
  const pending=f.workspace.createJob('P',{nodeId:'node1',kind:'video',status:'processing',request:{runId:'root'}})
  await finished(f,plan,0)
  assert.equal(await f.director.continueAfterGeneration('P','root'),null)
  const asset=f.workspace.addAsset('P',{kind:'video',filePath:'media-desk/files/second.mp4'})
  f.workspace.updateJob(pending.id,{status:'completed',outputAssetId:asset.id})
  await Promise.all([f.director.continueAfterGeneration('P','root'),f.director.continueAfterGeneration('P','root')])
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(calls.length,1);assert.equal(calls[0].completedGenerations.length,2)
  assert.ok(calls[0].creativeContinuation);assert.equal(calls[0].approvalId,undefined)
  assert.match(calls[0].message,/openEditor=false/)
  await new StudioCreativeDirector(f.service).recover('P');await new Promise(resolve=>setImmediate(resolve))
  assert.equal(calls.length,1)
  f.service.repository.createRun('P',{turnId:'new-message',message:'先别继续，修改片头'})
  assert.equal(continuationAllowed(f.service,calls[0]),false)
  f.service.repository.updateRun('root',{status:'cancelled'})
  assert.equal(await f.director.continueAfterGeneration('P','root'),null)
})

test('a completed prerequisite advances remaining planned work, but an existing confirmation is never duplicated',async t=>{
  const f=await fixture(t),calls=[]
  f.desk.harness=async input=>{calls.push(input);return {status:'awaiting_approval'}}
  const plan=f.director.save('P',{plan:planBody()},f.scope,'first').plan
  await finished(f,plan,0)
  await f.director.continueAfterGeneration('P','root');await new Promise(resolve=>setImmediate(resolve))
  assert.equal(calls.length,1);assert.equal(calls[0].assemblyOnly,false)
  assert.match(calls[0].message,/尚未完成的制作片段/)
  assert.match(calls[0].message,/不重做成功镜头/)
  await f.director.continueAfterGeneration('P','root');assert.equal(calls.length,1)
  const g=await fixture(t),blocked=[]
  g.desk.harness=async input=>{blocked.push(input);return {status:'completed'}}
  const other=g.director.save('P',{plan:planBody()},g.scope,'first').plan
  await finished(g,other,0)
  const approval=g.service.repository.requestApproval('P',{runId:'root',binding:{nodeId:'node1',modelId:'video-model'},reason:'Existing second-shot confirmation'})
  assert.equal(await g.director.continueAfterGeneration('P','root'),null)
  assert.equal(blocked.length,0)
  g.service.repository.decideApproval('P',approval.id,false)
  assert.equal(await g.director.continueAfterGeneration('P','root'),null)
  assert.equal(blocked.length,0,'rejecting a fee must not cause another automatic request for it')
})

test('music and character preparation resumes into music analysis rather than prematurely declaring a finished MV',async t=>{
  const f=await fixture(t),calls=[]
  f.desk.harness=async input=>{calls.push(input);return {status:'awaiting_approval'}}
  const body=draftCreativePlan('生成45秒Y2K MV',{deliverable:'video',needsGeneration:true})
  body.segments=[{id:'music',nodeId:'music',kind:'audio',modelId:'audio-model',duration:45,shotIds:[],dependsOn:[]}]
  const plan=f.director.save('P',{plan:body},f.scope,'first').plan
  const asset=f.workspace.addAsset('P',{kind:'audio',filePath:'media-desk/files/song.wav'})
  const job=f.workspace.createJob('P',{nodeId:'music',kind:'audio',request:{runId:'root'}})
  f.workspace.updateJob(job.id,{status:'completed',outputAssetId:asset.id})
  await f.director.continueAfterGeneration('P','root');await new Promise(resolve=>setImmediate(resolve))
  assert.equal(calls.length,1);assert.match(calls[0].message,/studio_music/)
  assert.match(calls[0].message,/批量费用确认/)
})

test('reviews require real evidence for each fixed target, keep sampled-video limitations and cannot pass open defects',async t=>{
  const f=await fixture(t),body=planBody();body.delivery.assemble=false
  const plan=f.director.save('P',{plan:body},f.scope,'first').plan
  const refs=[]
  for(const index of [0,1]){const job=await finished(f,plan,index);refs.push(f.service.objects.captureAsset('P',f.workspace.getAsset(job.outputAssetId)))}
  f.service.team.evidence=async(_project,resources)=>({content:[{type:'image',attachment:{id:'sample'}}],coverage:resources.map(ref=>({resourceId:ref.resourceId,versionId:ref.versionId,frameTime:1,duration:3}))})
  const evidence=await f.director.evidence('P',{planId:plan.id,resources:refs},f.scope,signal())
  assert.equal(evidence.visualEvidence.content.length,1)
  assert.throws(()=>f.director.recordReview('P',{planId:plan.id,evidenceId:'made-up',findings:[]},f.scope),{code:'REVIEW_EVIDENCE_REQUIRED'})
  const report=f.director.recordReview('P',{planId:plan.id,evidenceId:evidence.evidenceId,findings:[{resourceId:refs[0].resourceId,versionId:refs[0].versionId,severity:'P1',evidence:'所查看帧中服装与设定不同',recommendation:'只重做第一镜，保留第二镜'}]},f.scope)
  assert.equal(report.status,'needs_attention');assert.ok(report.limitations.some(row=>row.includes('采样帧')))
  await assert.rejects(f.director.advance('P',{planId:plan.id,baseRevision:1,phase:'delivered',artifacts:refs},f.scope,signal()),{code:'REVIEW_ISSUES_OPEN'})
})

test('a plan or a submitted placeholder cannot stand in for a checked finished artifact',async t=>{
  const f=await fixture(t),saved=f.director.save('P',{plan:planBody()},f.scope,'first')
  await assert.rejects(f.director.advance('P',{planId:saved.plan.id,baseRevision:1,phase:'delivered',artifacts:saved.artifacts},f.scope,signal()),{code:'PRODUCTION_INCOMPLETE'})
  for(const index of [0,1])await finished(f,saved.plan,index)
  await assert.rejects(f.director.advance('P',{planId:saved.plan.id,baseRevision:1,phase:'delivered',artifacts:saved.artifacts},f.scope,signal()),{code:'MISSING_ARTIFACT'})
  const refs=f.director.progress(saved.plan).segments.map(row=>row.artifact)
  await assert.rejects(f.director.advance('P',{planId:saved.plan.id,baseRevision:1,phase:'delivered',artifacts:refs},f.scope,signal()),{code:'ASSEMBLY_REQUIRED'})
})

test('a follow-up modifies the same plan and a newly authorized revision can continue after the older request was superseded',async t=>{
  const f=await fixture(t),calls=[]
  f.desk.harness=async input=>{calls.push(input);return {status:'completed'}}
  const original=f.director.save('P',{plan:planBody()},f.scope,'first').plan
  f.service.repository.createRun('P',{turnId:'revision',threadId:'main',message:'把刚才第二镜改成静止镜头'})
  const scope={...f.scope,runId:'revision',input:{threadId:'main',message:'把刚才第二镜改成静止镜头'}}
  assert.equal(f.director.inherit('P','revision',scope.input).id,original.id)
  const plan=f.director.save('P',{planId:original.id,baseRevision:original.revision,plan:original},scope,'revision-plan').plan
  await finished(f,plan,0);await finished(f,plan,1)
  await f.director.continueAfterGeneration('P','revision');await new Promise(resolve=>setImmediate(resolve))
  assert.equal(calls.length,1);assert.equal(calls[0].continuationRootId,'revision')
})

test('music analysis and character direction changes preserve an already completed music task',()=>{
  const old=planBody();old.segments.push({id:'music',nodeId:'music',kind:'audio',modelId:'audio',duration:6,shotIds:[],dependsOn:[]})
  const next=structuredClone(old);next.bible.characters[0].description='same pilot, updated approved portrait'
  assert.deepEqual(affectedCreativeSegments(old,next),['segment0','segment1'])
  next.bible=old.bible;next.music={resourceId:'music',versionId:'v1',duration:6,inspection:'local_pcm'}
  assert.deepEqual(affectedCreativeSegments(old,next),['segment0','segment1'])
})

test('creative runtime preloads the Varg method, persists the plan and keeps all supplied constraints without an extra model planning call',async t=>{
  const f=await fixture(t),requests=[]
  f.ctx.get=name=>name==='agentDefaultModel'?{currentSelection:()=>({provider:'test',model:'creative'})}:name==='llm'?{
    prepareCall:async config=>({config,stream:async function*(request){requests.push(request);yield {type:'text-delta',index:0,text:'需要实际歌曲后继续分镜。'};yield done}}),
  }:undefined
  registerStudioTools(f.ctx,f.service,{publish:false})
  const agent=createStudioAgent(f.ctx,f.legacy,f.service)
  // No live model, provider or paid generation is used by this fixture.
  const result=await agent({projectId:'P',threadId:'other',turnId:'mv-request',message:'做一个45秒Y2K风格的MV，保留片名 REWIND',signal:signal()})
  assert.equal(requests.length,2) // normal response + existing delivery reminder, not a separate planning model
  assert.equal(result.status,'needs_attention')
  const plans=f.director.list('P','other')
  assert.equal(plans.length,1);assert.equal(plans[0].genre,'mv')
  assert.match(plans[0].brief.goal,/REWIND/)
  const context=JSON.parse(requests[0].messages[0].content[0].text.split('\n').slice(1).join('\n'))
  assert.equal(context.directorWorkflow.primaryId,'varg-music-video')
  assert.equal(context.method,undefined)
  assert.equal(context.creativePlan.planId,plans[0].id)
  assert.match(requests[0].system,/先以原歌确定时间/)
  assert.ok(requests[0].tools.some(row=>row.name==='studio_plan'))
  assert.ok(requests[0].tools.some(row=>row.name==='studio_music'))
  assert.equal(f.service.repository.approvals('P').length,0)
})

test('the durable director continuation produces a real MP4 and editable timeline, reviews actual frames and finishes on canvas without new fees',async t=>{
  const f=await fixture(t),saved=f.director.save('P',{plan:planBody()},f.scope,'first').plan
  await prepareMediaTools()
  const exec=promisify(execFile),assets=[]
  for(const [index,color] of ['red','blue'].entries()) {
    const name=`actual-${index}.mp4`
    await exec(ffmpegPath,['-nostdin','-v','error','-f','lavfi','-i',`color=c=${color}:s=160x90:r=24`,'-t','3','-c:v','libx264','-pix_fmt','yuv420p',join(f.workspace.filesDir,name)],{env:openFilmEnv()})
    const asset=f.workspace.addAsset('P',{kind:'video',title:name,filePath:'media-desk/files/'+name});assets.push(asset)
    const job=f.workspace.createJob('P',{nodeId:'node'+index,kind:'video',request:{runId:'root'}})
    f.workspace.updateJob(job.id,{status:'completed',outputAssetId:asset.id})
  }
  const requests=[],attachments=[]
  function toolValues(request) {
    return request.messages.filter(row=>row.role==='tool').flatMap(row=>row.content.filter(part=>part.type==='text').flatMap(part=>{try{return [JSON.parse(part.text)]}catch{return []}}))
  }
  f.ctx.get=name=>name==='agentDefaultModel'?{currentSelection:()=>({provider:'test',model:'creative'})}:name==='attachments'?{
    saveImage:async input=>{assert.ok(input.data.length>0);attachments.push(input);return {attachmentId:'frame-'+attachments.length}},
  }:name==='llm'?{
    resolveModelInfo:async()=>({inputModalities:['text','image'],maxOutputTokens:4096}),
    prepareCall:async config=>({config,stream:async function*(request){
      requests.push(request)
      const rendered=toolValues(request).find(value=>value.method==='local-ffmpeg')
      if(requests.length===1)yield* call('studio_plan',{action:'read',planId:saved.id})
      else if(requests.length===2)yield* call('studio_timeline',{action:'deliver',title:'实际成片',shots:assets.map(asset=>({assetId:asset.id,sourceStart:0,duration:3})),fps:24,width:160,height:90,requestId:'director-final'})
      else if(requests.length===3) {
        assert.ok(request.messages.some(row=>row.content?.some(part=>part.type==='image')),'the model must receive actual sampled images')
        const evidence=request.messages.flatMap(row=>row.content || []).find(part=>part.type==='text'&&part.text.includes('用 studio_review record'))
        const evidenceId=/证据编号 ([a-f\d-]+)/.exec(evidence.text)[1]
        yield* call('studio_review',{action:'record',planId:saved.id,evidenceId,findings:[],limitations:['实际查看了所列采样帧，完整动作与声音同步未验证。']})
      } else if(requests.length===4)yield* call('studio_plan',{action:'advance',planId:saved.id,baseRevision:0,phase:'delivered',artifacts:rendered.artifacts})
      else if(requests.length===5){yield {type:'text-delta',index:0,text:'已经完成。'};yield done}
      else if(requests.length===6){
        assert.match(JSON.stringify(request.messages),/交付状态核对/)
        yield* call('studio_plan',{action:'read',planId:saved.id})
      }
      else if(requests.length===7)yield* call('studio_plan',{action:'advance',planId:saved.id,baseRevision:toolValues(request).findLast(value=>value.plan?.id===saved.id).plan.revision,phase:'delivered',artifacts:rendered.artifacts.map(({resourceId,versionId})=>({resourceId,versionId}))})
      else {yield {type:'text-delta',index:0,text:'已导出实际成片和可编辑时间线；仅完成采样帧检查。'};yield done}
    }}),
  }:undefined
  f.service.inspect=(...args)=>StudioService.prototype.inspect.call(f.service,...args)
  registerStudioTools(f.ctx,f.service,{publish:false})
  const agent=createStudioAgent(f.ctx,f.legacy,f.service)
  let work,starts=0
  f.desk.harness=input=>{starts++;assert.equal(input.assemblyOnly,true);work=agent({...input,signal:signal()});return work}
  f.service.repository.updateRun('root',{status:'awaiting_generation'})
  await f.service.settleRun('P','root');await new Promise(resolve=>setImmediate(resolve));await work
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(starts,1);assert.equal(requests.length,8)
  assert.ok(attachments.length>=3)
  assert.equal(f.director.state(saved.id).phase,'delivered',JSON.stringify(f.workspace.db.prepare("SELECT tool,error_json FROM studio_steps WHERE run_id<>? AND status='failed'").all('root')))
  assert.equal(f.service.repository.getRun('root').status,'completed')
  assert.equal(f.workspace.db.prepare('SELECT COUNT(*) n FROM studio_approvals').get().n,0)
  const final=f.workspace.listAssets('P').find(asset=>asset.meta.localDelivery)
  assert.ok(final);assert.ok(final.meta.editablePath)
  assert.deepEqual(final.meta.sourceAssetIds,assets.map(asset=>asset.id))
  assert.equal(f.workspace.listAssets('P').filter(asset=>asset.meta.localDelivery).length,1)
  assert.equal(f.director.state(saved.id).inspection.ok,true)
  await f.service.settleRun('P','root');assert.equal(starts,1)
})
