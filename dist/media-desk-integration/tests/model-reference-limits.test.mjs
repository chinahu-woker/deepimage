import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {videoReferenceLimits,syncedVideoReferenceLimits,referenceLimitError,referenceVideoBudget} from '../src/reference-limits.js'
import {videoCanvasOptions,estimateVideoPrice,matchesVideoQuote} from '../src/video-pricing.js'
import {makeVideoBody} from '../src/video-generation.js'
import {matchVideoRoute} from '../media-desk/src/creative-video-route.js'
import {prepareModelVideoReferences,fitReferenceVideos} from '../media-desk/src/reference-duration.js'
import {prepareMediaTools,ffmpegPath,ffprobePath,openFilmEnv} from '../media-desk/src/openfilm-runtime.js'
import {writeFile} from 'node:fs/promises'
import {StudioCanvasApi} from '../media-desk/src/studio/canvas-api.js'

const provider=model=>({id:`newapi:1:video:${model}`,model,label:model,protocol:'newapi-video',apiKeyEnv:'DEEPIMAGE_NEWAPI_1',endpoint:'https://token.aikna.cn/v1/videos',
  referenceLimits:syncedVideoReferenceLimits(model),billing:{quotaPerUnit:500000,cnyRate:7,ratios:[1],rules:[{plugin:'alibaba',resolutions:['720P'],expression:'tier("720P", u("seconds") * 0.1)'}]}})
const references=(kind,count,duration=2)=>Array.from({length:count},()=>({kind,url:'https://example.test/'+kind,duration,mimeType:kind==='audio'?'audio/mpeg':kind==='video'?'video/mp4':'image/png'}))

test('official per-model maxima survive sync, canvas capability and final submit validation',()=>{
  for(const [name,counts] of [['wan3.0-video',[10,5,5]],['wan3.0-video-prime',[10,5,5]],['happywan',[50,10,10]]]) {
    const p=provider(name),limits=videoReferenceLimits(p),options=videoCanvasOptions(p)
    const refs=['image','video','audio'].flatMap((kind,i)=>references(kind,counts[i]))
    assert.equal(referenceLimitError(refs,{limits}),'')
    assert.deepEqual(options.mode[1],counts.map((n,i)=>`${['image','video','audio'][i]}Reference:${n}`))
    assert.doesNotThrow(()=>makeVideoBody(p,{prompt:'镜头',duration:5,resolution:'720p',referenceMedia:refs}))
    assert.throws(()=>makeVideoBody(p,{prompt:'镜头',duration:5,referenceMedia:[...refs,...references('image',1)]}),/最多/)
    const lower={...p,referenceLimits:syncedVideoReferenceLimits(name,{image:2})}
    assert.equal(videoCanvasOptions(lower).mode[1][0],'imageReference:2')
    assert.equal(videoReferenceLimits({...p,referenceLimits:syncedVideoReferenceLimits(name,{image:999})}).image,counts[0])
  }
})

test('routing, quotes and validation reject impossible minimum clip budgets without dropping sources',()=>{
  const p=provider('wan3.0-video'),refs=references('video',2,5)
  assert.equal(referenceVideoBudget(p,29),1)
  assert.match(matchVideoRoute({...p,...videoCanvasOptions(p)},{duration:29,ratio:'16:9',refs,visualAssets:[]}).reason,/额度不足/)
  assert.match(estimateVideoPrice(p,{duration:29,resolution:'720p',hasReferences:true,referenceMedia:refs}).tips,/额度不足/)
  assert.match(referenceLimitError(references('video',1,1.9),{limits:videoReferenceLimits(provider('happywan'))}),/至少 2/)
})

test('real media uses model-specific trim budget; price route measures the same files and retains an approved ceiling',async t=>{
  const root=await mkdtemp(join(tmpdir(),'model-reference-test-'));t.after(()=>rm(root,{recursive:true,force:true}))
  await prepareMediaTools()
  const file=join(root,'source.mp4')
  await promisify(execFile)(ffmpegPath,['-v','error','-f','lavfi','-i','color=size=240x240:rate=24','-t','50','-an','-c:v','libx264','-preset','ultrafast','-pix_fmt','yuv420p',file],{env:openFilmEnv()})
  const bytes=await readFile(file),original={kind:'video',duration:50,url:`data:video/mp4;base64,${bytes.toString('base64')}`}
  for(const [model,limit] of [['happywan',45],['wan3.0-video',15]]) {
    const p=provider(model),refs=await prepareModelVideoReferences(p,[original],5)
    assert(refs[0].duration<=limit && refs[0].duration>limit-0.1)
    assert.equal(original.duration,50)
    assert.notEqual(refs[0].url,original.url)
    const actual=estimateVideoPrice(p,{duration:5,resolution:'720p',hasReferences:true,referenceMedia:refs})
    const api=Object.create(StudioCanvasApi.prototype)
    api.referenceDurations=new Map()
    api.studio={canvasFiles:{read:async()=>({body:bytes,revision:'v1'})},desk:{video:{adapter:{list:async()=>[p],estimate:async(_,args)=>estimateVideoPrice(p,args)}}}}
    const preview=await api.videoQuote('P',{modelId:p.id,duration:5,resolution:'720p',videos:[{path:'source.mp4'}]})
    assert(preview.cost)
    assert(matchesVideoQuote(actual,preview))
    assert(!matchesVideoQuote({...actual,cost:{...actual.cost,high:preview.cost.high+1}},preview))
    assert.equal(api.referenceDurations.size,1)
    assert.doesNotThrow(()=>makeVideoBody(p,{duration:5,prompt:'镜头',referenceMedia:refs.map(row=>({...row,url:'https://example.test/trimmed.mp4'}))}))
  }
  const p=provider('happywan'),short={...original,duration:20}
  // The reader must measure real bytes, rather than trusting the claimed duration.
  const result=await prepareModelVideoReferences(p,[short],5)
  assert(result[0].duration<=45 && result[0].duration>44.9)
  await assert.rejects(prepareModelVideoReferences(provider('wan3.0-video'),[original,original],29),/额度不足/)
})

test('reference preparation downsizes landscape and portrait to 480P, preserves audio and never upscales or overwrites originals',async t=>{
  const root=await mkdtemp(join(tmpdir(),'reference-480p-'));t.after(()=>rm(root,{recursive:true,force:true}))
  await prepareMediaTools()
  const run=promisify(execFile)
  for(const [width,height] of [[1280,720],[720,1280],[640,360],[854,480]]) {
    const file=join(root,`${width}x${height}.mp4`)
    await run(ffmpegPath,['-v','error','-f','lavfi','-i',`testsrc2=size=${width}x${height}:rate=24`,'-f','lavfi','-i','sine=frequency=440:duration=3',
      '-t','3','-c:v','libx264','-preset','ultrafast','-threads','2','-c:a','aac',file],{env:openFilmEnv()})
    const original=await readFile(file),row={entry:{duration:3.1},source:{file}}
    const results=await fitReferenceVideos([row],15)
    if(Math.min(width,height)>480) {
      const prepared=results.get(row)
      assert(prepared?.data && prepared.data.length<original.length)
      const output=join(root,`prepared-${width}.mp4`);await writeFile(output,prepared.data)
      const {stdout}=await run(ffprobePath,['-v','error','-show_entries','stream=codec_type,width,height:format=duration','-of','json',output],{env:openFilmEnv()})
      const info=JSON.parse(stdout),video=info.streams.find(s=>s.codec_type==='video')
      assert.equal(Math.min(video.width,video.height),480)
      assert(Math.abs(video.width/video.height-width/height)<0.005)
      assert(info.streams.some(s=>s.codec_type==='audio'))
      assert(prepared.duration>=2.9 && prepared.duration<3.1)
      const p=provider('happywan'),before=estimateVideoPrice(p,{duration:5,resolution:'720p',referenceMedia:[{kind:'video',duration:3.1}],hasReferences:true})
      const after=estimateVideoPrice(p,{duration:5,resolution:'720p',referenceMedia:[{kind:'video',duration:prepared.duration}],hasReferences:true})
      assert(matchesVideoQuote(after,before))
    } else assert.equal(results.size,0)
    assert.deepEqual(await readFile(file),original)
    const abort=new AbortController();abort.abort()
    await assert.rejects(fitReferenceVideos([row],15,abort.signal),{name:'AbortError'})
  }
})
