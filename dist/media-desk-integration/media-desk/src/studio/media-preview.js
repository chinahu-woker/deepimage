import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {mkdtemp,readFile,writeFile,rm,stat,mkdir,link,unlink} from 'node:fs/promises'
import {createHash,randomUUID} from 'node:crypto'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {ffmpegPath,prepareMediaTools,openFilmEnv} from '../openfilm-runtime.js'
import {studioError} from './repository.js'

const exec=promisify(execFile),limit=100*1024*1024,queue=new Set()
const cachedPreviews=new Map()
let running=0
function acquire(signal) {
  signal.throwIfAborted()
  return new Promise((resolve,reject)=>{
    const cancel=()=>{queue.delete(start);reject(signal.reason)}
    const start=()=>{
      queue.delete(start);signal.removeEventListener('abort',cancel)
      if(signal.aborted){reject(signal.reason);return}
      running++
      resolve(()=>{running--;queue.values().next().value?.()})
    }
    if(running<2)start()
    else {queue.add(start);signal.addEventListener('abort',cancel,{once:true})}
  })
}

// A display-only derivative: no project writes, account access or paid requests.
// Keep the self-contained format restrictions from Toonflow's preview service.
export async function createStudioMediaPreview(content,kind,signal=new AbortController().signal,{cacheRoot}={}) {
  if(!['video','audio','image'].includes(kind))throw studioError('INVALID_MEDIA_KIND','请选择视频、图片或音频预览。',422)
  if(!Buffer.isBuffer(content) || !content.length || content.length>limit)throw studioError('INVALID_MEDIA','兼容预览须为 100 MB 以内的非空文件。',413)
  signal.throwIfAborted()
  if(!cacheRoot)return renderPreview(content,kind,signal)
  const mimeType={video:'video/mp4',audio:'audio/mpeg',image:'image/png'}[kind],extension={video:'mp4',audio:'mp3',image:'png'}[kind]
  const digest=createHash('sha256').update('studio-preview-v1:'+kind+':').update(content).digest('hex')
  const path=join(cacheRoot,digest+'.'+extension)
  const cached=await readFile(path).catch(error=>{if(error.code!=='ENOENT')throw error})
  signal.throwIfAborted()
  if(cached?.length)return {body:cached,mimeType}
  const previous=cachedPreviews.get(path)
  if(previous){await previous.catch(()=>{});signal.throwIfAborted();return createStudioMediaPreview(content,kind,signal,{cacheRoot})}
  const task=(async()=>{
    const result=await renderPreview(content,kind,signal)
    signal.throwIfAborted()
    await mkdir(cacheRoot,{recursive:true,mode:0o700})
    const temp=join(cacheRoot,'.preview-'+randomUUID()+'.part')
    try {
      await writeFile(temp,result.body,{flag:'wx',mode:0o600,signal})
      try{await link(temp,path)}catch(error){if(error.code!=='EEXIST')throw error}
    }finally{await unlink(temp).catch(error=>{if(error.code!=='ENOENT')throw error})}
    return result
  })()
  cachedPreviews.set(path,task)
  try{return await task}finally{if(cachedPreviews.get(path)===task)cachedPreviews.delete(path)}
}

async function renderPreview(content,kind,signal) {
  const active=AbortSignal.any([signal,AbortSignal.timeout(120000)]),release=await acquire(active)
  let directory
  try {
    await prepareMediaTools();active.throwIfAborted()
    directory=await mkdtemp(join(tmpdir(),'studio-media-preview-'))
    const source=join(directory,'source'),output=join(directory,kind === 'video' ? 'preview.mp4' : kind === 'audio' ? 'preview.mp3' : 'preview.png')
    await writeFile(source,content,{mode:0o600,signal:active})
    const mov=['ftyp','moov','mdat','wide','free','skip','pnot'].includes(content.toString('ascii',4,8))
    const input=mov ? ['-f','mov','-format_whitelist','mov','-enable_drefs','0','-use_absolute_path','0']
      : ['-format_whitelist','matroska,webm,avi,asf,mpeg,mpegts,ogg,wav,aiff,mp3,aac,flac,amr,ape,wv,tta,au,caf,tiff_pipe,png_pipe,jpeg_pipe,jpegls_pipe,jpegxl_pipe,webp_pipe,bmp_pipe,gif,apng,ico']
    const options=kind === 'video' ? ['-map','0:V:0','-map','0:a:0?','-c:v','libx264','-preset','fast','-crf','20','-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-pix_fmt','yuv420p','-c:a','aac','-ac','2','-movflags','+faststart']
      : kind === 'audio' ? ['-map','0:a:0','-c:a','libmp3lame','-b:a','192k','-ac','2']
      : ['-map','0:v:0','-frames:v','1','-c:v','png','-f','image2','-update','1']
    try {
      await exec(ffmpegPath,['-nostdin','-v','error','-n','-protocol_whitelist','file','-max_streams','32',...input,'-i',source,...options,'-threads','2','-map_metadata','-1','-fs',String(limit),output],
        {signal:active,env:{...openFilmEnv(),FFREPORT:''},cwd:directory,timeout:120000,maxBuffer:1024*1024,windowsHide:true})
    }catch(error){if(active.aborted)throw active.reason;throw studioError('UNDECODABLE_MEDIA','无法生成兼容预览，文件格式或编码不受支持。',422)}
    active.throwIfAborted()
    if((await stat(output)).size>=limit)throw studioError('PREVIEW_TOO_LARGE','兼容预览超过 100 MB，请使用较短或较小的文件。',413)
    return {body:await readFile(output),mimeType:kind === 'video' ? 'video/mp4' : kind === 'audio' ? 'audio/mpeg' : 'image/png'}
  }finally{try{if(directory)await rm(directory,{recursive:true,force:true})}finally{release()}}
}
