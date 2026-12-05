import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFile, mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { isBilibiliPlaybackUrl, isVideoMaterialUrl, scriptSourceUrl } from '../media-desk/src/video-source-url.js'
import { resolveVideoShare } from '../media-desk/src/public-video-request.js'
import { downloadPlatformReference, selectPublicStreams } from '../media-desk/src/reference-extractor.js'
import { importReferenceVideo } from '../media-desk/src/studio/reference-video.js'
import { WorkspaceStore } from '../media-desk/src/db/workspace-store.js'
import { StudioService } from '../media-desk/src/studio/service.js'
import { StudioCanvasFiles } from '../media-desk/src/studio/canvas-files.js'
import { ffmpegPath, prepareMediaTools } from '../media-desk/src/openfilm-runtime.js'

const bili = 'https://www.bilibili.com/video/BV1GJ411x7h7/'
const douyin = 'https://www.douyin.com/video/7380000000000000123'
const signal = () => new AbortController().signal

test('read and download recognize both short links and expand only to a video on the same platform',async () => {
  const short = 'https://b23.tv/abcd'
  assert.ok(isVideoMaterialUrl(short))
  assert.equal(scriptSourceUrl(short+'?tracking=x'),short)
  assert.equal(await resolveVideoShare(short,signal(),async () => bili+'?p=2&extra=q'),bili+'?p=2')
  const dyShort = 'https://v.douyin.com/Ab_cd/'
  assert.ok(isVideoMaterialUrl(dyShort))
  assert.equal(await resolveVideoShare(dyShort,signal(),async () => douyin),douyin)
  let requests = 0
  await assert.rejects(resolveVideoShare(short,signal(),async () => { requests++; return 'https://example.com/video' }))
  assert.equal(requests,1)
  await assert.rejects(resolveVideoShare(dyShort,signal(),async () => bili))
  await assert.rejects(resolveVideoShare(short,signal(),async () => short))
})

test('choose actual direct public formats and pair audio; reject playlists, DRM, manifests and foreign CDNs', () => {
  const cdn = 'https://a.bilivideo.com/'
  const video = {url:cdn+'v',ext:'mp4',vcodec:'avc1',acodec:'none',height:1080,protocol:'https'}
  const audio = {url:cdn+'a',ext:'m4a',vcodec:'none',acodec:'aac',protocol:'https'}
  const forbidden = [{...video,height:2160},{...video,has_drm:true},{...video,manifest_url:cdn+'index.m3u8'},
    {...video,url:'https://example.com/v'},{...video,protocol:'m3u8_native'}]
  const info = {formats:[...forbidden,{...video,height:480},video,audio],title:'test'}
  assert.deepEqual(selectPublicStreams(info,isBilibiliPlaybackUrl),{url:video.url,audioUrl:audio.url,title:'test'})
  assert.throws(() => selectPublicStreams({formats:forbidden},isBilibiliPlaybackUrl))
  assert.throws(() => selectPublicStreams({...info,_type:'playlist'},isBilibiliPlaybackUrl))
  assert.ok(isBilibiliPlaybackUrl('https://a.mcdn.bilivideo.cn:8082/v'))
  assert.ok(!isBilibiliPlaybackUrl('https://a.mcdn.bilivideo.cn:22/v'))
})

test('provider order, missing optional extractor, terminal errors and cancellation', async () => {
  const calls=[]
  const fail = name => async () => {calls.push(name);throw new Error('unavailable')}
  const ok = name => async () => {calls.push(name);return {title:'reference'}}
  const save = async media => media.title
  assert.equal(await downloadPlatformReference(bili,'unused',signal(),{native:fail('native'),extract:ok('extract'),save}),'reference')
  assert.equal(await downloadPlatformReference(douyin,'unused',signal(),{native:ok('native'),extract:fail('extract'),save}),'reference')
  assert.deepEqual(calls,['native','extract','extract','native'])
  const blocked = async () => {throw Object.assign(new Error('denied'),{terminal:true})}
  await assert.rejects(downloadPlatformReference(bili,'unused',signal(),{native:blocked,extract:ok('invalid'),save}),/denied/)
  await assert.rejects(downloadPlatformReference(bili,'unused',AbortSignal.abort(),{native:ok('invalid'),save}),/abort/i)
  assert.equal(calls.length,4)
})

test('89–101s produces a verified silent project asset with stable version; preserve audio on request, reject invalid ranges',async t => {
  await prepareMediaTools()
  const dir=await mkdtemp(join(tmpdir(),'reference-project-')),workspace=new WorkspaceStore(dir)
  t.after(async()=>{workspace.close();await rm(dir,{recursive:true,force:true})})
  const studio=new StudioService({},{root:dir,read:async()=>({items:[]})},{workspaceStore:workspace})
  studio.canvasFiles=new StudioCanvasFiles(workspace,studio.legacy)
  workspace.createProject({id:'A',title:'reference test'})
  const original=join(dir,'original.mp4')
  execFileSync(ffmpegPath,['-nostdin','-v','error','-f','lavfi','-i','testsrc2=size=96x160:rate=12','-f','lavfi','-i','sine=frequency=220:sample_rate=8000','-t','103','-threads','1','-c:v','libx264','-pix_fmt','yuv420p','-c:a','aac',original])
  let downloads=0
  const download=async (_url,path)=>{ downloads++; await copyFile(original,path); return '原片' }
  const invoke = (run,options={}) => importReferenceVideo(studio,'A',{url:bili,startSeconds:89,endSeconds:101,mute:true,...options},run,signal(),download)
  const [first,concurrent]=await Promise.all([invoke('1'),invoke('1')])
  assert.deepEqual(first,concurrent)
  assert.equal(first.source.hasAudio,true)
  assert.equal(first.clip.hasAudio,false)
  assert.deepEqual([first.clip.duration,first.clip.width,first.clip.height],[12,96,160])
  assert.equal(first.artifacts[0].assetId,first.assetId)
  assert.match(first.path,/^03-参考与素材\//)
  assert.equal(first.canvasPath,first.path)
  assert.equal((await studio.canvasFiles.read('A',first.path)).mimeType,'video/mp4')
  assert.equal(workspace.listAssets('A').length,1)
  assert.deepEqual(await invoke('1'),first)
  assert.equal(downloads,2)
  const sound=await invoke('2',{mute:false,endSeconds:90})
  assert.equal(sound.clip.hasAudio,true)
  assert.equal(sound.clip.duration,1)
  await assert.rejects(invoke('3',{endSeconds:1}),/结束秒数/)
  await assert.rejects(invoke('3',{endSeconds:104}),/超出/)
  assert.equal(workspace.listAssets('A').length,2)
  assert.equal((await readdir(workspace.filesDir)).filter(name=>name.startsWith('.reference-')).length,0)
})
