import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash, randomUUID } from 'node:crypto'
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { promisify } from 'node:util'
import { Store } from '../media-desk/src/store.js'
import { actOnFreeCutVideoEdit, freeCutVideoEditStatus, prepareFreeCutVideoEdit, videoEditIntent, videoExtensionIntent } from '../media-desk/src/freecut-video-edit.js'
import { actOnFreeCutDraft, runFreeCutAgent } from '../media-desk/src/freecut-agent.js'
import { makeVideoBody } from '../src/video-generation.js'
import { renderVideoEditFrame } from '../media-desk/src/reference-duration.js'

const exec = promisify(execFile)

test('visual edit instructions do not turn questions, local replacements, or missing targets into submissions',async()=>{
  assert.equal(videoEditIntent('把第2镜画面换成素材库里的「视频.mp4」'),undefined)
  assert.ok(videoEditIntent('不要把第2镜的背景换成雨夜')?.reply)
  assert.ok(videoEditIntent('请不要把第2镜的背景换成雨夜')?.reply)
  assert.ok(videoEditIntent('如何去掉第2镜画面里的瓶子')?.reply)
  assert.ok(videoEditIntent('用 AI 将第2镜里的瓶子换成花瓶')?.instruction)
  assert.ok(videoEditIntent('把「产品镜头」的背景改成暖色')?.instruction)
  const timeline = {editorId:'group',sessionId:randomUUID(),revision:'page/main/4'}
  const canvas = {canvasTarget:async()=>({}),call:async()=>({details:{
    revision:timeline.revision,clipCount:3,captions:[],clips:[{id:'a',name:'第 1 镜',type:'video'},
      {id:'b',name:'第 2 镜',type:'video'},{id:'unrelated',name:'海边',type:'video'}],
  }})}
  let prepared
  const run = message=>runFreeCutAgent({},canvas,{itemId:'film',canvasId:'画布1.json',connectionId:'page',timeline,requestId:randomUUID(),message,
    prepareVideoEdit:async(_target,_timeline,input)=>(prepared=input,{status:'pending'})},()=>assert.fail('does not use a text model'))
  assert.match((await run('用 AI 重绘镜头，去掉背景中的行人')).reply,/明确指定/)
  assert.match((await run('把「不存在的片段」的背景换成海边')).reply,/无法唯一定位/)
  assert.match((await run('用 AI 去掉镜头里写着第2镜的牌子')).reply,/明确指定/)
  assert.equal(prepared,undefined)
  assert.equal((await run('把第2镜的背景换成雨夜，保留原声')).freeCutVideoEdit.status,'pending')
  assert.equal(prepared.clipId,'b')
})

test('continuation instructions select a single editable timeline clip and keep read-only requests out of preparation',async()=>{
  const timeline = {editorId:'group',sessionId:randomUUID(),revision:'page/main/4'}
  const canvas = {canvasTarget:async()=>({}),call:async()=>({details:{
    revision:timeline.revision,clipCount:3,captions:[],clips:[{id:'a',name:'第 1 镜',type:'video'},
      {id:'b',name:'第 2 镜',type:'video',locked:true},{id:'c',name:'风景.mp4',type:'video'}],
  }})}
  const prepared = []
  const run = message=>runFreeCutAgent({},canvas,{itemId:'film',canvasId:'画布1.json',connectionId:'page',timeline,requestId:randomUUID(),message,
    prepareVideoEdit:async(_target,_timeline,input)=>(prepared.push(input),{status:'pending'})},()=>assert.fail('does not use a text model'))
  for (const message of ['怎么给第1镜续拍？','不要给第1镜续拍','在第2镜后续拍5秒：轻缓转身',
    '在第1镜和第2镜后续拍5秒，波光闪动','在第1镜后续拍5秒，同时导出整条时间线']) {
    assert.equal((await run(message)).freeCutVideoEdit,undefined,message)
  }
  assert.equal(prepared.length,0)
  assert.match((await run('给第1镜往后延长五秒，轻缓转身')).reply,/已准备片尾续拍/)
  assert.match((await run('在「风景.mp4」前补拍3秒：水面起雾，使用「万相 3.0」')).reply,/已准备片头补拍/)
  assert.deepEqual(prepared.map(({clipId,extension,model})=>[clipId,extension,model]),[
    ['a',{edge:'after',seconds:5},undefined],['c',{edge:'before',seconds:3},'万相 3.0'],
  ])
  assert.equal(videoExtensionIntent('把第1镜往后延长30秒，镜头缓慢升高').extension.seconds,30)
  assert.equal(videoExtensionIntent('在「风景.mp4」之后生成5秒的新视频，缓慢拉远').instruction,'缓慢拉远')
  assert.equal(videoExtensionIntent('在第1镜后接上5秒，起雾，用万相3.0').model,'万相3.0')
  assert.ok(videoExtensionIntent('在第1镜后续拍5秒。先别生成，给我看提示词。').reply)
  assert.equal(videoExtensionIntent('在「风景.mp4」之后生成5秒的字幕'),undefined)
  assert.ok(videoExtensionIntent('在第1镜后续拍5秒。').reply)
  assert.ok(videoExtensionIntent('在第1镜后续拍5秒，云层变薄，然后在第2镜前补拍5秒，太阳升起').reply)
})

test('FreeCut pins only the trimmed picture, approves one background request and previews the exact result before saving',async t=>{
  try { await exec('ffmpeg',['-version']); await exec('ffprobe',['-version']) }
  catch { return t.skip('FFmpeg and FFprobe are required') }
  const directory = await mkdtemp(join(tmpdir(),'deepoperation-clip-edit-'))
  t.after(()=>rm(directory,{recursive:true,force:true}))
  const store = new Store(join(directory,'store'))
  const groupId = 'cut-fixture'
  const itemId = 'film', messageId = 'answer'
  const editor = {editorId:groupId,sessionId:randomUUID(),revision:'first/main/1'}
  const source = {clipId:'clip-2',mediaId:randomUUID(),sourceRevision:12,trackId:'video1',sequenceId:null,
    from:48,frames:72,seconds:3,start:2,width:320,height:180,fileName:'Raw.mp4',name:'第 2 镜'}
  const draftDir = join(directory,'canvas','assets','freecut',createHash('sha256').update(JSON.stringify(groupId)).digest('hex'),'media',source.mediaId)
  await mkdir(draftDir,{recursive:true})
  const sourceFile = join(draftDir,source.fileName)
  await exec('ffmpeg',['-v','error','-nostdin','-f','lavfi','-i','color=c=red:s=320x180:r=24:d=2',
    '-f','lavfi','-i','color=c=green:s=320x180:r=24:d=4','-f','lavfi','-i','sine=frequency=440:duration=6',
    '-filter_complex','[0:v][1:v]concat=n=2:v=1:a=0[out]','-map','[out]','-map','2:a','-c:v','libx264','-pix_fmt','yuv420p','-c:a','aac',sourceFile])
  await writeFile(join(draftDir,'metadata.json'),JSON.stringify({
    id:source.mediaId,updatedAt:source.sourceRevision,fileName:source.fileName,storageType:'workspace',
  }))
  const requestId = randomUUID()
  const target = {directory:join(directory,'canvas'),canvasId:'画布1.json',connectionId:'first'}
  const replacements = [], submissions = []
  let account = 7, price = '约 12 积分', changed = false
  let rechecked
  const readySource = '/media-desk/files/generated.mp4'
  const canvas = {
    listVideoModels:async()=>[{id:'wan-route',label:'wan3.0-video',route:'账户线路',videoRatios:['adaptive'],
      mode:[['videoReference:3']],durationResolutionMap:[{duration:[3],resolution:['480p','720p']}]}],
    canvasTarget:async(id,canvasId,_signal,connectionId)=>{
      assert.deepEqual([id,canvasId],[itemId,target.canvasId])
      return {...target,connectionId}
    },
    canvasVideo:{resume:async(id,index,video)=>{
      rechecked = [id,index,video.taskId]
    }},
    async call(name,args,bound) {
      assert.equal(name,'groupTimeline')
      assert.equal(args.groupId,groupId)
      assert.equal(bound.canvasId,target.canvasId)
      if (args.action === 'readVideoEditSource') return {details:{revision:args.revision,source:{...source,...(changed && {start:3})}}}
      if (args.action === 'importVideoEditResult') {
        assert.equal(args.filePath,'deepoperation/generated.mp4')
        assert.equal(args.requestId,requestId)
        return {details:{revision:args.revision,mediaId:'62e45ca3-d965-4d2e-85da-a4dd543770d2',sourceRevision:30}}
      }
      assert.ok(['previewTimeline','editTimeline'].includes(args.action))
      replacements.push(args)
      return {details:{revision:args.revision,changes:['替换原镜头画面'],changed:true}}
    },
    async submitCreativeVideo(input) {
      submissions.push(input)
      await store.mutate('模拟供应商接单',state=>{
        state.canvasVideoJobs = [{id:requestId,videoProject:{shots:[{video:{status:'processing',requestId,taskId:'original-task'}}]}}]
      },{undoable:false})
      return {status:'processing'}
    },
    async importCreativeMedia(scope,src) {
      assert.equal(scope.directory,target.directory)
      assert.equal(src,readySource)
      return {path:'deepoperation/generated.mp4',mimeType:'video/mp4'}
    },
  }
  const desk = {activeCatalog:()=>({id:account}),video:{adapter:{estimate:async()=>({price})}},toonflow:canvas}
  const edit = await prepareFreeCutVideoEdit(desk,target,editor,{clipId:source.clipId,requestId,instruction:'把背景换成雨夜'})
  assert.equal(edit.status,'pending')
  assert.equal(edit.route.quote,price)
  assert.equal(submissions.length,0)
  await store.mutate('准备项目对话',state=>{
    state.items.push({id:itemId,title:'测试'})
    state.chat.push({id:messageId,itemId,threadId:'main',role:'assistant',freeCutVideoEdit:edit})
  },{undoable:false})
  const act = (action,extras)=>actOnFreeCutVideoEdit(store,desk,{itemId,messageId,action,editor,connectionId:'first',...extras})
  changed = true
  await assert.rejects(act('confirm'),/原片段或取用范围已变化/)
  changed = false
  price = '约 15 积分'
  await assert.rejects(act('confirm'),/线路或费用已变化/)
  price = '约 12 积分'
  account = 8
  await assert.rejects(act('confirm'),/线路或费用已变化/)
  account = 7
  await Promise.all([act('confirm'),act('confirm')])
  assert.equal(submissions.length,1)
  const [sent] = submissions
  assert.deepEqual([sent.itemId,sent.requestId,sent.expectedProvider,sent.expectedAccountId,sent.ratio,sent.duration,sent.generateAudio],
    ['',requestId,'wan-route',7,'adaptive',3,false])
  const rendered = join(directory,'submitted.mp4')
  await writeFile(rendered,Buffer.from(sent.referenceMedia[0].url.split(',')[1],'base64'))
  const result = await exec('ffprobe',['-v','error','-show_entries','stream=codec_type,width,height:format=duration','-of','json',rendered])
  const picture = JSON.parse(result.stdout)
  assert.equal(Number(picture.format.duration),3)
  assert.deepEqual(picture.streams.map(row=>row.codec_type),['video'])
  assert.ok(picture.streams[0].height >= 240)
  const {stdout:pixel} = await exec('ffmpeg',['-v','error','-i',rendered,'-vf','scale=1:1','-frames:v','1','-pix_fmt','rgb24','-f','rawvideo','-'],{encoding:'buffer'})
  assert.ok(pixel[1] > pixel[0] && pixel[1] > pixel[2])
  const mutateJob = data=>store.mutate('模拟任务进度',state=>Object.assign(state.canvasVideoJobs[0].videoProject.shots[0].video,data),{undoable:false})
  await mutateJob({status:'waiting',message:'中转暂时无法查询'})
  await act('recheck')
  assert.deepEqual(rechecked,[requestId,0,'original-task'])
  await mutateJob({status:'failed',message:'供应商拒绝该片段'})
  const failed = await store.read()
  assert.equal(freeCutVideoEditStatus(failed,failed.chat[0]).reason,'供应商拒绝该片段')
  await mutateJob({message:'Video task ended with status "failed". Provider error: The input content is suspected to include the likeness of a public figure. The flagged content is media[1] (reference_image).'})
  const flagged = await store.read()
  assert.match(freeCutVideoEditStatus(flagged,flagged.chat[0]).reason,/疑似包含公众人物形象。供应商标记的输入为 media\[1\]/)
  await mutateJob({status:'ready',src:readySource})
  const reopened = {...editor,sessionId:randomUUID(),revision:'reopened/main/0'}
  await assert.rejects(act('stage',{editor:{...reopened,editorId:'different-cut'}}),/原 FreeCut/)
  const staged = await act('stage',{editor:reopened,connectionId:'reopened'})
  assert.equal(staged.status.src,readySource)
  assert.equal(staged.draft.revision,reopened.revision)
  assert.deepEqual(replacements.map(call=>call.action),['previewTimeline'])
  assert.deepEqual(staged.draft.edits,[{op:'replaceClip',id:source.clipId,asset:{mediaId:'62e45ca3-d965-4d2e-85da-a4dd543770d2',sourceRevision:30}}])
  changed = true
  await assert.rejects(actOnFreeCutDraft(store,canvas,{itemId,messageId,action:'apply',connectionId:'reopened'}),/原片段或取用范围已变化/)
  assert.deepEqual(replacements.map(call=>call.action),['previewTimeline'])
  changed = false
  const saved = await actOnFreeCutDraft(store,canvas,{itemId,messageId,action:'apply',connectionId:'reopened'})
  assert.equal(saved.status,'applied')
  assert.deepEqual(replacements.map(call=>call.action),['previewTimeline','editTimeline'])
  assert.equal(submissions.length,1)
})

test('FreeCut continuation sends the retained edge, preserves provider roles, and stages a separate insert',async t=>{
  try { await exec('ffmpeg',['-version']); await exec('ffprobe',['-version']) }
  catch { return t.skip('FFmpeg and FFprobe are required') }
  const directory = await mkdtemp(join(tmpdir(),'deepoperation-clip-continuation-'))
  t.after(()=>rm(directory,{recursive:true,force:true}))
  const store = new Store(join(directory,'store'))
  const target = {directory,canvasId:'画布1.json',connectionId:'page'}
  const editor = {editorId:'continuation-fixture',sessionId:randomUUID(),revision:'page/main/1'}
  const source = {clipId:'original-shot',mediaId:randomUUID(),sourceRevision:12,trackId:'video1',sequenceId:null,
    from:48,frames:48,seconds:2,start:1,width:320,height:180,fileName:'Raw.mp4',name:'第 1 镜'}
  const mediaDir = join(directory,'assets','freecut',createHash('sha256').update(JSON.stringify(editor.editorId)).digest('hex'),'media',source.mediaId)
  await mkdir(mediaDir,{recursive:true})
  await exec('ffmpeg',['-v','error','-nostdin',...['red','green','yellow','blue'].flatMap(color=>[
    '-f','lavfi','-i',`color=c=${color}:s=320x180:r=24:d=1`]),
    '-filter_complex','[0:v][1:v][2:v][3:v]concat=n=4:v=1:a=0[out]','-map','[out]','-c:v','libx264',join(mediaDir,source.fileName)])
  await writeFile(join(mediaDir,'metadata.json'),JSON.stringify({
    id:source.mediaId,updatedAt:source.sourceRevision,fileName:source.fileName,storageType:'workspace',
  }))
  const submissions = [], commands = []
  const asset = {mediaId:randomUUID(),sourceRevision:30}
  const cost = {unit:'points',low:12,high:12}
  const mediaSrc = '/media-desk/files/continuation.mp4'
  let staleFrame = false
  let costChanged = false
  const canvas = {
    listVideoModels:async()=>[
      {id:'frame-route',model:'wan2.7-i2v',label:'图生视频',route:'账户线路',videoRatios:[],
        mode:['endFrameOptional'],durationResolutionMap:[{duration:[3],resolution:['720p']}]},
      {id:'reference-route',model:'wan3.0-video',label:'参考图视频',route:'账户线路',videoRatios:['adaptive'],
        mode:[['imageReference:9','videoReference:3']],durationResolutionMap:[{duration:[3],resolution:['480p']}]},
    ],
    canvasTarget:async()=>target,
    async call(name,args) {
      assert.equal(name,'groupTimeline')
      assert.equal(args.groupId,editor.editorId)
      assert.equal(args.revision,editor.revision)
      if (args.action === 'readVideoEditSource') {
        const before = args.extension.edge === 'before'
        return {details:{revision:args.revision,source:{...source,extension:{...args.extension,
          frameTime:staleFrame ? 2 : before ? 1 : 71/24,join:before ? 2 : 4,moves:before ? 3 : 1}}}}
      }
      if (args.action === 'importVideoEditResult') return {details:{revision:args.revision,...asset}}
      commands.push(args)
      return {details:{revision:args.revision,changes:['在原片段旁边加入续拍'],changed:true}}
    },
    async submitCreativeVideo(input) {
      submissions.push(input)
      await store.mutate('模拟供应商完成',state=>{
        state.canvasVideoJobs ||= []
        state.canvasVideoJobs.push({id:input.requestId,videoProject:{shots:[
          {video:{status:'ready',requestId:input.requestId,taskId:'recorded',src:mediaSrc.slice(1)}}]}})
      },{undoable:false})
    },
    importCreativeMedia:async()=>({path:'deepoperation/continuation.mp4',mimeType:'video/mp4'}),
  }
  const desk = {activeCatalog:()=>({id:7}),video:{adapter:{estimate:async()=>({price:'12 积分',cost:costChanged ? {...cost,high:15}:cost})}},toonflow:canvas}
  await store.mutate('',state=>{state.items.push({id:'film',title:'镜头联调'})},{undoable:false})
  for (const edge of ['after','before']) {
    const requestId = randomUUID()
    const edit = await prepareFreeCutVideoEdit(desk,target,editor,{clipId:source.clipId,requestId,instruction:'水面起雾',extension:{edge,seconds:3}})
    assert.equal(edit.status,'pending')
    assert.equal(edit.route.anchor,edge === 'before' ? 'reference' : 'first_frame')
    assert.equal(edit.route.provider,edge === 'before' ? 'reference-route' : 'frame-route')
    await store.mutate('',state=>state.chat.push({role:'assistant',id:requestId,itemId:'film',threadId:'main',freeCutVideoEdit:edit}),{undoable:false})
    const act = action=>actOnFreeCutVideoEdit(store,desk,{itemId:'film',connectionId:'page',editor,messageId:requestId,action})
    if (edge === 'after') {
      staleFrame = true
      await assert.rejects(act('confirm'),/原片段或取用范围已变化/)
      staleFrame = false
      costChanged = true
      await assert.rejects(act('confirm'),/线路或费用已变化/)
      costChanged = false
      assert.equal(submissions.length,0)
    }
    await Promise.all([act('confirm'),act('confirm')])
    const submitted = submissions.find(row=>row.requestId === requestId)
    assert.equal(submissions.filter(row=>row.requestId === requestId).length,1)
    assert.equal(submitted.duration,3)
    assert.equal(submitted.generateAudio,false)
    assert.deepEqual(submitted.expectedQuote,{price:'12 积分',cost})
    assert.match(submitted.prompt,edge === 'before' ? /原镜头开头之前/ : /原镜头的最后一帧/)
    const [ref] = submitted.referenceMedia
    assert.equal(ref.kind,'image')
    const body = makeVideoBody({model:edge === 'before' ? 'wan3.0-video' : 'wan2.7-i2v',protocol:'newapi-video'},submitted,()=>undefined)
    if (edge === 'before') assert.deepEqual(body.metadata.input.media,[{type:'reference_image',url:ref.url}])
    else assert.equal(body.metadata.input.first_frame_url,ref.url)
    const jpg = join(directory,edge + '.jpg')
    await writeFile(jpg,Buffer.from(ref.url.split(',')[1],'base64'))
    const {stdout:pixel} = await exec('ffmpeg',['-v','error','-i',jpg,'-vf','scale=1:1','-frames:v','1','-pix_fmt','rgb24','-f','rawvideo','-'],{encoding:'buffer'})
    if (edge === 'before') assert.ok(pixel[1] > pixel[0] && pixel[0] < 30 && pixel[2] < 30,'expected retained green opening')
    else assert.ok(pixel[0] > 180 && pixel[1] > 180 && pixel[2] < 40,'expected retained yellow ending')
    const staged = await act('stage')
    assert.deepEqual(staged.draft.edits,[{op:'insertContinuation',id:source.clipId,edge,seconds:3,asset}])
    const saved = await actOnFreeCutDraft(store,canvas,{itemId:'film',messageId:requestId,action:'apply',connectionId:'page'})
    assert.equal(saved.status,'applied')
  }
  assert.deepEqual(commands.map(({action})=>action),['previewTimeline','editTimeline','previewTimeline','editTimeline'])
})

test('the retained edge can fall inside a long displayed frame in variable-frame-rate media',async t=>{
  try { await exec('ffmpeg',['-version']); await exec('ffprobe',['-version']) }
  catch { return t.skip('FFmpeg and FFprobe are required') }
  const dir = await mkdtemp(join(tmpdir(),'deepoperation-vfr-join-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const file = join(dir,'held-frame.mp4')
  await exec('ffmpeg',['-v','error','-f','lavfi','-i','color=c=red:s=320x180:r=30:d=1','-f','lavfi','-i','color=c=green:s=320x180:r=30:d=3',
    '-filter_complex',"[0:v][1:v]concat=n=2:v=1:a=0,select='not(between(t,1,2.5))'[v]",'-map','[v]',
    '-fps_mode','vfr','-c:v','libx264',file])
  const frame = await renderVideoEditFrame(file,2.2,AbortSignal.timeout(15_000))
  const still = join(dir,'edge.jpg')
  await writeFile(still,frame)
  const {stdout:pixel} = await exec('ffmpeg',['-v','error','-i',still,'-vf','scale=1:1','-frames:v','1','-pix_fmt','rgb24','-f','rawvideo','-'],{encoding:'buffer'})
  assert.ok(pixel[0] > 180 && pixel[1] < 40 && pixel[2] < 40,'expected the red frame held through the timestamp gap')
})
