import { chromium } from 'playwright-core'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdtemp,writeFile,readFile,rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { findBrowser } from '../../../xiaohongshu-plugin/src/account-browser.js'
import { prepareMediaTools,ffmpegPath,ffprobePath } from '../openfilm-runtime.js'
import { studioError } from './repository.js'

const exec=promisify(execFile)
export async function screenshotWeb(studio,projectId,document,signal) {
  signal.throwIfAborted()
  const found=await findBrowser(studio.legacy.root),browser=await chromium.launch({headless:true,executablePath:found?.path || found?.executablePath || found})
  const abort=()=>{void browser.close()};signal.addEventListener('abort',abort,{once:true})
  const timeout=setTimeout(abort,20000)
  try {
    const viewport=studio.web.previewSize(document)
    const deviceScaleFactor=Math.min(1,1440/Math.max(viewport.width,viewport.height))
    const page=await browser.newPage({viewport,deviceScaleFactor,acceptDownloads:false})
    await page.route('**/*',route=>route.abort())
    const html=await studio.web.preview(projectId,document)
    // This browser has no host session/cookies. Using its blank page avoids
    // Chromium's srcdoc/opaque-origin crash; every network request is aborted.
    await page.setContent(html,{waitUntil:'domcontentloaded',timeout:10000})
    // Capture the stated viewport only. This is not a full interaction audit.
    return {body:await page.screenshot({type:'png',timeout:10000}),viewport}
  }finally{clearTimeout(timeout);signal.removeEventListener('abort',abort);await browser.close()}
}

export async function sampleVideo(body,times,signal) {
  await prepareMediaTools();signal.throwIfAborted()
  const dir=await mkdtemp(join(tmpdir(),'studio-review-'))
  try {
    const source=body?.path || join(dir,'source.mp4');if(!body?.path)await writeFile(source,body?.body || body)
    const {stdout}=await exec(ffprobePath,['-v','error','-protocol_whitelist','file','-format_whitelist','mov,matroska,webm','-show_entries','format=duration','-of','json',source],{signal,timeout:20000,maxBuffer:1024*1024})
    const duration=Number(JSON.parse(stdout).format?.duration)
    if(!(duration>0))throw studioError('UNDECODABLE_MEDIA','视频没有有效时长。',422)
    const requested=times?.length ? times : [.1,.5,.9].map(part=>Math.min(duration-.01,duration*part))
    if(!Array.isArray(requested) || requested.length>6 || requested.some(time=>!Number.isFinite(time) || time<0 || time>=duration))throw studioError('REVIEW_SCOPE_REQUIRED','视频采样时间必须在实际时长内，一次最多 6 帧。')
    const frames=[]
    for(const [i,time] of requested.entries()) {
      const path=join(dir,i+'.png')
      await exec(ffmpegPath,['-v','error','-protocol_whitelist','file','-format_whitelist','mov,matroska,webm','-ss',String(time),'-i',source,'-frames:v','1','-vf','scale=1280:720:force_original_aspect_ratio=decrease','-y',path],{signal,timeout:20000,maxBuffer:1024*1024})
      frames.push({body:await readFile(path),time,duration})
    }
    return frames
  }finally{await rm(dir,{recursive:true,force:true})}
}
