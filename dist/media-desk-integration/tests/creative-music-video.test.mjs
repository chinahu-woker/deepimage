import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { CreativeRuns, creativeSourceRevision, creativeVideoIntent, videoBriefOptions } from '../media-desk/src/creativeRuns.js'
import { analyzeMusicVideo, chooseMusicVideoTrack, musicVideoCaptions, musicVideoLyrics, musicVideoRange,
  musicVideoRequestText, musicVideoShotCaptions, planVocalMusicVideo, timeMusicVideoPcm, vocalMusicVideoRequested } from '../media-desk/src/creative-music-video.js'
import { creativeScoreSampleRate, renderCreativeScore } from '../media-desk/src/creative-music.js'
import { pcm16WaveBuffer } from '../media-desk/src/creative-wave.js'
import { finalizeVocalMusic, vocalMusicArtifact, writeVocalMusic } from '../media-desk/src/creative-vocal-music.js'
import { Store } from '../media-desk/src/store.js'
import { openVocalMusic, vocalMusicRoute } from '../src/vocal-music.js'
import { alignLyricCaptions, matchTimedLyrics } from '../media-desk/src/music-video-lyric-timing.js'

test('a music video preserves the source window and uses measured accents for frame-accurate cuts', async t => {
  const filesDir = await mkdtemp(join(tmpdir(),'dop-music-video-'))
  t.after(()=>rm(filesDir,{force:true,recursive:true}))
  const rate = 8000
  const wave = pcm16WaveBuffer(15 * rate,rate,1)
  for (let index = 0; index < 15 * rate; index++) {
    const at = index / rate
    const hit = [0.4,2.6,5.82,10.42,12.12].find(start=>at >= start && at < start + 0.18)
    const gain = hit === undefined ? 160 : 160 + 12_000 * Math.exp(-18 * (at - hit))
    wave.writeInt16LE(Math.round(gain * Math.sin(2 * Math.PI * 251 * at)),44 + index * 2)
  }
  const track = {id:'song',src:'media-desk/files/song.wav',kind:'audio',title:'雨中车站'}
  await writeFile(join(filesDir,'song.wav'),wave)
  const input = '用歌曲从第 2 秒开始取 12.3 秒制作 MV，三镜，每镜 5 秒'
  assert.equal(creativeVideoIntent(input),'batch')
  assert.equal(creativeVideoIntent('给这首歌策划 MV 分镜'),'draft')
  assert.equal(creativeVideoIntent('怎么做音乐视频？'),undefined)
  assert.equal(creativeVideoIntent('不要制作 MV'),undefined)
  assert.equal(creativeVideoIntent('给成片加一段背景配乐'),undefined)
  const range = musicVideoRange(input)
  assert.equal(range.sourceStart,2)
  assert.equal(range.totalSeconds,12.3)
  assert.equal(musicVideoRange('把歌曲第 6.5 至 14 秒做成 MV').totalSeconds,7.5)
  assert.equal(musicVideoRange('从第 4 秒到第 16 秒做 MV').sourceStart,4)
  assert.equal(musicVideoRange('截取第 4 秒开始的 12 秒做 MV').totalSeconds,12)
  const plan = await analyzeMusicVideo({filesDir},track,{...range,requestedShotCount:3,requestedShotSeconds:5})
  assert.equal(plan.sourceId,track.id)
  assert.equal(plan.duration,12.3)
  assert.equal(plan.sourceStart,2)
  assert.equal(plan.renderSeconds,5)
  assert.deepEqual(plan.cuts.map(({from,to,onBeat})=>({from,to,onBeat})),[
    {from:0,to:3.82,onBeat:true},
    {from:3.82,to:8.42,onBeat:true},
    {from:8.42,to:12.3,onBeat:false},
  ])
  const shotLimits = [5,4.3,5]
  const constrained = await analyzeMusicVideo({filesDir},track,{...range,requestedShotCount:3,requestedShotSeconds:5,shotLimits})
  assert.ok(constrained.cuts.every(({from,to},index)=>to - from <= shotLimits[index] + 1e-6))
  assert.equal(constrained.cuts.at(-1).to,12.3)
  await assert.rejects(analyzeMusicVideo({filesDir},track,{...range,requestedShotCount:2,requestedShotSeconds:5}),/无法覆盖/)
  await assert.rejects(analyzeMusicVideo({filesDir},track,{...range,sourceStart:10}),/请缩短/)
  await assert.rejects(analyzeMusicVideo({filesDir},null,range),/上传并引用/)
})

test('untimed lyrics can drive an instrumental MV and stay exact across shot boundaries', async () => {
  const command = '根据以下歌词做 12.3 秒的 MV，三镜。\n歌词：\n谁还在这座车站？\n关灯以前，等我回来。'
  assert.equal(creativeVideoIntent(command),'batch')
  const lyrics = musicVideoLyrics(command,[])
  assert.deepEqual(lyrics.lines,['谁还在这座车站？','关灯以前，等我回来。'])
  assert.equal(chooseMusicVideoTrack(lyrics,musicVideoRange(lyrics.request),{requestedShotCount:3}),12.3)
  const bar = {chord:[60,64,67],bass:40,energy:2,melody:[[0,3,67],[4,3,69],[8,8,64]]}
  const wave = await renderCreativeScore({bpm:120,instrument:'felt',bars:[bar,{...bar,bass:43,energy:1}]},12.3)
  assert.equal(wave.readInt32LE(40), Math.round(creativeScoreSampleRate * 12.3) * 4)
  const timing = {sourceStart:0,...timeMusicVideoPcm(wave.subarray(44),{
    rate:creativeScoreSampleRate,channels:2,duration:12.3,requestedShotCount:3,requestedShotSeconds:5,
  })}
  const captions = musicVideoCaptions(lyrics,timing,{generated:true})
  assert.deepEqual(captions.map(cue=>cue.text),lyrics.lines)
  assert.equal(captions.at(-1).to,12.3)
  const spans = timing.cuts.flatMap((_,index)=>musicVideoShotCaptions({...timing,captions},index + 1))
  assert.deepEqual([...new Set(spans.map(cue=>cue.text))],lyrics.lines)
  assert.ok(Math.abs(spans.reduce((sum,cue)=>sum + cue.limit,0) - 12.3) < 0.004)
  assert.equal(musicVideoCaptions(lyrics,timing,{generated:false}),undefined)
  assert.throws(()=>chooseMusicVideoTrack({...lyrics,request:'把歌词唱出来制作一支 MV'}, {}, {}),/人声/)
  const twoShots = '用原创器乐配乐策划一支 MV，两镜，每镜 3 秒'
  const instrumental = musicVideoLyrics(twoShots,[])
  assert.equal(chooseMusicVideoTrack(instrumental,musicVideoRange(twoShots),videoBriefOptions(twoShots)),6)
  assert.throws(()=>chooseMusicVideoTrack(instrumental,{totalSeconds:7},videoBriefOptions(twoShots)),/无法覆盖/)
  assert.equal(creativeVideoIntent('把歌词做成 MV，只做策划，不出片'),'draft')
  assert.deepEqual(musicVideoLyrics('用 @夜雨.txt 做 15 秒的 MV',[
    {title:'夜雨.txt',text:'雨中等你\n夜里有灯'},
  ],{usePlainDocument:true}).lines,['雨中等你','夜里有灯'])
  assert.equal(musicVideoRequestText('根据以下歌词策划一支 MV。\n歌词：\n画三幅插画\n雨中有人等我'),'根据以下歌词策划一支 MV')
})

test('timestamped lyrics retain original audio offsets after trimming a song', () => {
  const lrc = musicVideoLyrics('用这份歌词制作 MV',[{title:'夜雨.lrc',text:
    '[offset:100]\n[00:01.90]潮声穿过旧车站\n[00:05.00]窗外忽明忽暗\n[00:08.00]\n[00:11.10]潮声穿过旧车站'}])
  const timing = {sourceStart:3,duration:9,cuts:[{from:0,to:4},{from:4,to:9}]}
  const captions = musicVideoCaptions(lrc,timing)
  assert.deepEqual(captions,[
    {from:0,to:2.1,text:'潮声穿过旧车站'},
    {from:2.1,to:5.1,text:'窗外忽明忽暗'},
    {from:8.2,to:9,text:'潮声穿过旧车站'},
  ])
  assert.deepEqual(musicVideoShotCaptions({...timing,captions},2),[
    {offset:0,limit:1.1,text:'窗外忽明忽暗'},
    {offset:4.2,limit:0.8,text:'潮声穿过旧车站'},
  ])
  const bilingual = musicVideoLyrics('制作双语歌词 MV',[{title:'歌词.lrc',
    text:'[00:00.00]Hello\n[00:00.00]你好\n[00:02.00]Bye\n[00:02.00]再见'}])
  assert.deepEqual(musicVideoCaptions(bilingual,{sourceStart:0,duration:4,cuts:[{from:0,to:4}]}).map(cue=>cue.text),
    ['Hello\n你好','Bye\n再见'])
})

test('lyric captions use recognized times, preserve the original spelling and omit unverified lines', async () => {
  const spans = [
    {startMs:720,endMs:950,text:'窗外'}, {startMs:950,endMs:1600,text:'下着雨'},
    {startMs:2010,endMs:2180,text:'再见'}, {startMs:2180,endMs:2360}, {startMs:2360,endMs:2800,text:'车站'},
    {startMs:3120,endMs:3430,text:'窗外'}, {startMs:3430,endMs:4000,text:'下着雨'},
    {startMs:4200,endMs:7900,text:'这句唱到片段之外'},
  ]
  const lines = ['窗外下着雨。','再见，车站。','窗外下着雨。','这句唱到片段之外']
  assert.deepEqual(matchTimedLyrics(lines,spans,6),[
    {text:lines[0],from:0.72,to:1.6},{text:lines[2],from:3.12,to:4},
  ])
  assert.deepEqual(matchTimedLyrics(['sun'],[{startMs:200,endMs:1900,text:'sunlight'}],8),[])
  assert.deepEqual(matchTimedLyrics(['夜风起'],[{startMs:200,endMs:1900,text:'今夜风起了'}],8),[])
  assert.deepEqual(matchTimedLyrics(['apart'],[
    {startMs:200,endMs:400,text:'a'},{startMs:400,endMs:800,text:'part'},
  ],8),[])
  assert.deepEqual(matchTimedLyrics(['不要回头','等候月光','不要回头'],[
    {},{startMs:2100,endMs:3100,text:'等候月光'},{startMs:4100,endMs:5100,text:'不要回头'},
  ],6),[{text:'等候月光',from:2.1,to:3.1},{text:'不要回头',from:4.1,to:5.1}])
  assert.deepEqual(await alignLyricCaptions(lines,{duration:6,transcribe:async()=>{throw Error('asset missing')}}),
    {lyricAlignment:{matched:0,total:4,unavailable:true}})
})

test('reusable clips in a music video draft do not open a FreeCut group before confirmation', async () => {
  const run = {id:'mv-1',stage:'plan',threadId:'main',plan:{musicVideo:{}},
    steps:[{status:'completed',src:'media-desk/files/old.mp4'}]}
  const store = {read:async()=>({items:[{id:'project',creativeRuns:[run]}]})}
  const service = new CreativeRuns({store,assemble:()=>assert.fail('An unconfirmed music video must not open a cut')})
  await assert.rejects(service.editGroup({itemId:'project',threadId:'main',runId:run.id},run),/确认 MV/)
})

test('a request for singing is explicit and lyric formatting is preserved', () => {
  assert.ok(vocalMusicVideoRequested('别朗读，要演唱版'))
  assert.equal(vocalMusicVideoRequested('不用做演唱版，拍一支横屏 MV'),false)
  assert.equal(vocalMusicVideoRequested('用已有演唱音轨制作 MV，用这份歌词做字幕'),false)
  assert.equal(vocalMusicVideoRequested('用 @AI 演唱音轨 制作 MV'),false)
  assert.equal(vocalMusicVideoRequested('用上传的演唱版歌曲制作 MV'),false)
  assert.ok(vocalMusicVideoRequested('生成一条演唱音轨'))
  for (const message of ['把下面的歌词唱成一首歌并制作 MV','把这些歌词谱成歌','用这份歌词生成一首带人声的歌','唱出以下歌词']) {
    assert.ok(vocalMusicVideoRequested(message),message)
  }
  const lyrics = musicVideoLyrics('用以下歌词制作演唱版 MV\n歌词：\n[Verse]\n[00:00.00]窗外下着雨\n[Chorus]\n[00:03.00]再见了车站',[])
  assert.equal(lyrics.vocalText,'[Verse]\n窗外下着雨\n[Chorus]\n再见了车站')
  assert.equal(chooseMusicVideoTrack(lyrics,{totalSeconds:12.3},{requestedShotCount:3},{vocal:true}),12.3)
  assert.throws(()=>chooseMusicVideoTrack({request:'制作演唱版 MV',lines:[]},{},{},{vocal:true}),/歌词/)
})

test('the relay uses only the published singing route and streams a real WAV response', async () => {
  const account = {id:'relay',modelDetails:{'MiniMaxAI/MiniMax-Music3':{endpoints:['audio-speech']},'tts-1':{endpoints:['audio-speech']}}}
  const route = vocalMusicRoute(account)
  assert.equal(vocalMusicRoute({id:'relay',modelDetails:{'MiniMax-Music3':{endpoints:['openai']}}}),undefined)
  let marked = 0
  const song = {lyrics:'雨中见',direction:'轻柔流行',seconds:12.3}
  const config = {activeRoute:()=>route,key:id=>id === account.id && 'fixture',beforeDispatch:()=>{ marked++ }}
  const wave = pcm16WaveBuffer(1600,8000,1)
  const fetcher = async (url,request) => {
    assert.equal(new URL(url).pathname,'/v1/audio/speech')
    assert.equal(request.redirect,'error')
    assert.equal(marked,1)
    assert.deepEqual(JSON.parse(request.body),{
      model:route.model,input:song.lyrics,instructions:'创作约 12.3 秒的短歌，开头尽快进入演唱，使用输入的歌词。\n轻柔流行',
      response_format:'wav',max_new_tokens:333,stream:false,
    })
    return new Response(new ReadableStream({start(controller) {
      controller.enqueue(wave.subarray(0,8))
      controller.enqueue(wave.subarray(8))
      controller.close()
    }}),{headers:{'content-type':'audio/wav'}})
  }
  const response = await openVocalMusic(route,song,{...config,fetcher})
  assert.deepEqual(Buffer.concat(await Array.fromAsync(response.data)),wave)
  await assert.rejects(openVocalMusic(route,song,{
    ...config,activeRoute:()=>({...route,accountId:'changed'}),fetcher:()=>assert.fail('credential scope changed'),
  }),{definiteRejection:true})
  await assert.rejects(openVocalMusic(route,song,{
    ...config,fetcher:async()=>new Response('',{status:422}),providerError:async()=>'歌词参数无效',
  }),{definiteRejection:true,message:/歌词参数无效/})
  const invalid = await openVocalMusic(route,song,{
    ...config,fetcher:async()=>new Response('abcdefghijklmnopqrstuv',{headers:{'content-type':'audio/wav'}}),
  })
  await assert.rejects(Array.fromAsync(invalid.data),/不是 WAV/)
})

test('vocal MV recovery holds video submission and checks the original audio artifact after restart', async t => {
  const root = await mkdtemp(join(tmpdir(),'dop-vocal-mv-'))
  t.after(()=>rm(root,{force:true,recursive:true}))
  const store = new Store(root)
  const plan = {musicVideo:planVocalMusicVideo(6,{requestedShotCount:2,requestedShotSeconds:5}),shots:[{},{}]}
  const key = {itemId:'project',threadId:'thread',runId:'vocal-run'}
  const requestId = '6d2effb0-d377-41fc-9cee-fce1f7a8df6e'
  await store.mutate('seed',state=>{
    const item = {id:key.itemId,title:'作品',kind:'idea',status:'idea',materials:[],videoProject:structuredClone(plan)}
    item.creativeRuns = [{id:key.runId,threadId:key.threadId,version:1,stage:'execute',status:'running',
      plan,sourceRevision:creativeSourceRevision(item),steps:[{number:1,status:'queued'},{number:2,status:'queued'}],delivery:{subtitles:true},
      music:{kind:'vocal',status:'submitting',lyrics:'雨中见面\n等不到你',requestId,dispatchedAt:Date.now()}}]
    state.items = [item]
  },{undoable:false})
  let transcriptionCount = 0
  const service = new CreativeRuns({store,vocalAdapter:{
    generate:()=>assert.fail('Original request must never be resubmitted'),
    transcribe:async (pcm,rate,language)=>{
      transcriptionCount++
      assert.equal(pcm.length,6 * rate * 2)
      assert.equal(language,'zh-CN')
      return [{text:'雨中见面',startMs:2100,endMs:3800}]
    },
  }})
  service.wake = ()=>{}
  const current = async ()=>(await store.read()).items[0].creativeRuns[0]
  const work = []
  await service.scheduleVideos(key.itemId,work)
  assert.equal(work.length,0)
  await service.tickMusic(key.itemId)
  const unknown = await current()
  assert.equal(unknown.music.status,'unknown')
  assert.equal(unknown.status,'needsReview')
  await assert.rejects(service.action({...key,action:'retryMusic',version:unknown.version},{}),/核对中转站/)
  const wave = pcm16WaveBuffer(7 * 8000,8000,1)
  await writeVocalMusic(store,unknown.music,{data:[wave]})
  assert.ok(await vocalMusicArtifact(store,unknown.music))
  await service.action({...key,action:'retryMusic',version:unknown.version},{})
  await service.tickMusic(key.itemId)
  const silent = await current()
  assert.equal(silent.music.status,'failed')
  assert.match(silent.music.error,/没有可听见的声音/)
  await service.scheduleVideos(key.itemId,work)
  assert.equal(work.length,0)
  for (let index = 0; index < 7 * 8000; index++) {
    wave.writeInt16LE(Math.round(6000 * Math.sin(2 * Math.PI * 251 * index / 8000)),44 + index * 2)
  }
  await writeVocalMusic(store,silent.music,{data:[wave]})
  await service.action({...key,action:'retryMusic',version:silent.version},{})
  await service.tickMusic(key.itemId)
  const item = (await store.read()).items[0]
  const finished = item.creativeRuns[0]
  assert.equal(finished.music.requestId,requestId)
  assert.equal(finished.music.status,'completed',finished.music.error)
  assert.equal(finished.plan.musicVideo.pending,undefined)
  assert.equal(finished.plan.musicVideo.cuts.length,2)
  assert.equal(finished.plan.musicVideo.cuts.at(-1).to,6)
  assert.equal(transcriptionCount,1)
  assert.deepEqual(finished.plan.musicVideo.lyricAlignment,{matched:1,total:2})
  assert.deepEqual(finished.plan.musicVideo.captions,[{text:'雨中见面',from:2.1,to:3.8}])
  assert.equal(item.videoProject.musicVideo.captions[0].text,'雨中见面')
  assert.equal(item.materials[0].src,finished.soundtrack.src)
  assert.equal(item.videoProject.musicVideoTrack.src,finished.soundtrack.src)
  const provisional = planVocalMusicVideo(6,{requestedShotCount:2,requestedShotSeconds:5})
  const authored = {...finished,plan:{...finished.plan,musicVideo:{...provisional,authoredLyrics:true}}}
  const keepAuthored = await finalizeVocalMusic(store,authored,finished.music,()=>assert.fail('Authored timestamps govern the caption range'))
  assert.equal(keepAuthored.timing.authoredLyrics,true)
  assert.equal(keepAuthored.timing.lyricAlignment,undefined)
  assert.equal(keepAuthored.timing.captions,undefined)
  const disabled = await finalizeVocalMusic(store,{...finished,plan:{...finished.plan,musicVideo:provisional},delivery:{subtitles:false}},
    finished.music,()=>assert.fail('Subtitles were disabled'))
  assert.equal(disabled.timing.lyricAlignment,undefined)
  assert.equal(disabled.timing.captions,undefined)
})
