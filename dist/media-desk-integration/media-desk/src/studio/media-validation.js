import { readFile,stat } from 'node:fs/promises'
import { extname } from 'node:path'
import { chromium } from 'playwright-core'
import { findBrowser } from '../../../xiaohongshu-plugin/src/account-browser.js'
import { inspectMediaFile } from '../creative-video-splitter.js'
import { studioError } from './repository.js'

export async function validateStudioMedia(workspace,src,kind,{signal,ratio,seconds,requireAudio=false}={}) {
  signal?.throwIfAborted()
  const file=workspace.localFilePath(src),info=file && await stat(file).catch(()=>null)
  if(!info?.isFile() || !info.size)throw studioError('MISSING_ASSET','产物文件缺失或为空。',422)
  let result
  if(kind === 'image') {
    const found=await findBrowser(workspace.root),browser=await chromium.launch({headless:true,executablePath:found?.path || found?.executablePath || found})
    const abort=()=>{void browser.close()};signal?.addEventListener('abort',abort,{once:true})
    try {
      const page=await browser.newPage()
      const type=({'.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif'})[extname(file).toLowerCase()] || 'image/png'
      result=await page.evaluate(async src=>{const image=new Image();image.src=src;await image.decode();return {width:image.naturalWidth,height:image.naturalHeight}},`data:${type};base64,${(await readFile(file)).toString('base64')}`)
      if(!result.width || !result.height)throw studioError('UNDECODABLE_MEDIA','图片无法解码。',422)
    }finally{signal?.removeEventListener('abort',abort);await browser.close()}
  } else {
    result=await inspectMediaFile({root:workspace.root,filesDir:workspace.filesDir},src,signal)
    if(!(result.duration>0) || kind === 'video' && (!result.width || !result.height))throw studioError('UNDECODABLE_MEDIA','媒体没有有效的可播放画面或时长。',422)
    if(requireAudio && !result.hasAudio)throw studioError('AUDIO_MISSING','产物缺少要求的音轨。',422)
    if(seconds && kind === 'video' && Math.abs(result.duration-seconds)>.6)throw studioError('DURATION_MISMATCH',`成片时长 ${result.duration} 秒与要求的 ${seconds} 秒不一致，已保留产物。`,422)
  }
  const parts=/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/.exec(ratio || '')
  if(parts && result.width && Math.abs(result.width/result.height-Number(parts[1])/Number(parts[2]))>.03)throw studioError('RATIO_MISMATCH','产物画幅与确认的画幅不一致，已保留产物。',422)
  return {...result,bytes:info.size,verifiedAt:new Date().toISOString()}
}
