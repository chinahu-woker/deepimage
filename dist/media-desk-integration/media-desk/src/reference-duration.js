import { referenceLimitError, videoReferenceLimits, referenceVideoBudget } from '../../src/reference-limits.js'
import { execFile } from 'node:child_process'
import { createWriteStream } from 'node:fs'
import { copyFile, lstat, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { delimiter, dirname, join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { promisify } from 'node:util'
import { responseFor } from './openfilm-reference.js'
import { prepareMediaTools, ffprobePath, ffmpegPath, openFilmEnv } from './openfilm-runtime.js'

const exec = promisify(execFile)
const maxRemoteBytes = 100 * 1024 * 1024
const unreadable = kind => Object.assign(new Error('无法读取参考' + (kind === 'video' ? '视频' : '音频') + '的时长，请选择可播放的素材。'), { status: 400 })

function mediaEnv() {
  const env = { ...process.env }
  if (process.platform === 'darwin') env.PATH = [env.PATH, '/opt/homebrew/bin', '/usr/local/bin', '/opt/local/bin'].filter(Boolean).join(delimiter)
  return env
}

async function inspect(path, kind, signal) {
  try {
    if (!(await lstat(path)).isFile()) throw unreadable(kind)
    await prepareMediaTools()
    const { stdout } = await exec(ffprobePath, ['-v', 'error', '-protocol_whitelist', 'file',
      '-format_whitelist', 'mov,matroska,webm,mp3,wav,aac,ogg,flac,aiff,ac3,amr', '-show_entries',
      'stream=codec_type,codec_name,width,height,start_time,duration,r_frame_rate:stream_disposition=attached_pic:format=start_time,duration,format_name:format_tags=major_brand', '-of', 'json', path],
    { env:openFilmEnv(), signal, timeout:15000, windowsHide:true })
    const { format, streams } = JSON.parse(stdout)
    const tracks = streams.filter(s => s.codec_type === kind && !s.disposition?.attached_pic)
    const durations = [format?.duration, ...tracks.map(s => s.duration)].map(Number).filter(n => Number.isFinite(n) && n > 0)
    if (tracks.length && durations.length) return { duration:Math.max(...durations), format, streams, tracks }
  } catch (error) {
    signal?.throwIfAborted()
    if (error.code === 'ENOENT' && error.syscall?.startsWith('spawn')) throw Object.assign(new Error('读取参考素材时长需要 FFprobe，请安装后重试。'), { status: 503 })
  }
  throw unreadable(kind)
}

export async function downloadReference(kind,input,path,signal,{httpsOnly = false} = {}) {
  const timeout = AbortSignal.timeout(30000)
  const downloadSignal = signal ? AbortSignal.any([signal,timeout]) : timeout
  const {response,url} = await responseFor(input,{accept:kind + '/*, application/octet-stream'},downloadSignal,
    httpsOnly ? value=>/^https:\/\//i.test(value) : undefined)
  const tooLarge = () => Object.assign(new Error('远程参考素材超过 100 MB，请选择较小的素材。'),{status:413})
  if (Number(response.headers['content-length']) > maxRemoteBytes) { response.destroy(); throw tooLarge() }
  await pipeline(response, async function* (source) {
    let size = 0
    for await (const chunk of source) {
      size += chunk.length
      if (size > maxRemoteBytes) throw tooLarge()
      yield chunk
    }
  },createWriteStream(path,{mode:0o600,flags:'wx'}),{signal:downloadSignal})
  return {mimeType:String(response.headers['content-type'] || '').split(';',1)[0].trim().toLowerCase(),url}
}

async function withReferenceFile(kind, { url, data, file }, action, signal) {
  const dir = await mkdtemp(join(tmpdir(), 'dop-reference-'))
  const path = join(dir, 'clip')
  try {
    signal?.throwIfAborted()
    if (file) await copyFile(file,path)
    else if (data) await writeFile(path, data, { mode: 0o600, signal })
    else await downloadReference(kind,url,path,signal)
    return await action(path)
  } finally { await rm(dir, { recursive: true, force: true }) }
}

export async function measureReference(kind, reference, signal) {
  if (reference.file) return (await inspect(reference.file, kind, signal)).duration
  return withReferenceFile(kind, reference, async file => (await inspect(file, kind, signal)).duration, signal)
}

export async function captureLinkedVideo(url, signal) {
  return withReferenceFile('video', {url}, async file => {
    const {duration,format} = await inspect(file,'video',signal)
    const data = await readFile(file,{signal})
    const formats = format?.format_name?.split(',') || []
    const extension = formats.includes('mp4') ? format.tags?.major_brand?.trim() === 'qt' ? 'mov' : 'mp4'
      : formats.includes('webm') && data.subarray(0,64).includes('webm') ? 'webm' : undefined
    return {duration,data,extension}
  },signal)
}

export async function imagePixelSize(path) {
  try {
    const {stdout} = await exec('ffprobe',['-v','error','-protocol_whitelist','file','-select_streams','v:0',
      '-show_entries','stream=width,height','-of','csv=p=0',path],{env:mediaEnv(),timeout:5000,windowsHide:true})
    const [width,height] = stdout.trim().split(',').map(Number)
    if (width > 0 && height > 0) return {width,height}
  } catch { /* An unreadable image cannot confirm the output aspect ratio. */ }
}

export async function prepareVideoReference(reference, maxSeconds, signal) {
  return withReferenceFile('video', reference, async source => {
    const info = await inspect(source, 'video', signal)
    const [picture] = info.tracks
    const resize = Math.min(picture.width, picture.height) > 480
    if (info.duration <= maxSeconds && !resize) return { duration:info.duration }
    const output = join(dirname(source), 'reference.mp4')
    const targetSeconds = Math.min(info.duration,maxSeconds)
    const origin = Number(info.format?.start_time ?? 0)
    const pictureDuration = Number(picture.duration)
    const pictureEnd = Math.max(pictureDuration, Number(picture.start_time ?? origin) - origin + pictureDuration)
    const copyPicture = !resize && info.tracks.length === 1 && picture.codec_name === 'h264' && pictureDuration > 0 && pictureEnd <= targetSeconds
    const [frames, seconds] = String(picture.r_frame_rate).split('/').map(Number)
    const frameLength = frames > 0 && seconds > 0 ? seconds / frames : 0.1

    async function trim(end, encodePicture) {
      const codec = encodePicture ? ['-c:v','libx264','-preset','veryfast','-crf',resize ? '23' : '18','-pix_fmt','yuv420p','-threads','2'] : ['-c:v','copy']
      const scale = resize ? ['-vf',"scale='if(gte(iw,ih),-2,480)':'if(gte(iw,ih),480,-2)'"] : []
      await exec(ffmpegPath, ['-v','error','-nostdin','-y','-filter_threads','1','-protocol_whitelist','file','-format_whitelist','mov,matroska,webm','-i',source,
        '-map','0:V:0','-map','0:a?', ...scale, ...codec, '-c:a','aac','-af',`atrim=end=${end}`,
        '-t',String(end),'-movflags','+faststart',output], { env:openFilmEnv(), signal, timeout:120000, windowsHide:true })
      return inspect(output, 'video', signal)
    }
    try {
      let normalized = await trim(targetSeconds, !copyPicture)
      // Container rounding can keep the last frame past the requested end.
      if (normalized.duration > targetSeconds) normalized = await trim(targetSeconds - Math.min(frameLength, targetSeconds / 2), true)
      if (normalized.duration > targetSeconds) throw new Error('自动截取结果仍超出时长上限')
      if (resize && Math.min(normalized.tracks[0].width,normalized.tracks[0].height) > 480) throw new Error('参考视频仍超过 480P')
      return { data:await readFile(output, { signal }), duration:normalized.duration }
    } catch (cause) {
      signal?.throwIfAborted()
      throw Object.assign(new Error('无法准备参考视频的 480P 副本或自动截取片段，请检查素材后重试。', { cause }), { status:422 })
    }
  }, signal)
}

export async function renderVideoEditReference(file,start,seconds,signal) {
  const dir = await mkdtemp(join(tmpdir(),'dop-freecut-edit-'))
  try {
    const source = await inspect(file,'video',signal)
    if (start + seconds > source.duration + 0.075) throw unreadable('video')
    const output = join(dir,'segment.mp4')
    const scale = "scale='if(gt(iw,ih),min(1920,max(240*iw/ih,iw)),-2)':'if(gt(iw,ih),-2,min(1920,max(240*ih/iw,ih)))'"
    await exec('ffmpeg',['-v','error','-nostdin','-protocol_whitelist','file','-format_whitelist','mov,matroska,webm',
      '-ss',String(start),'-i',file,'-map','0:V:0','-an','-sn','-dn','-map_metadata','-1','-map_chapters','-1',
      '-vf',scale + ',pad=ceil(iw/2)*2:ceil(ih/2)*2,setsar=1,fps=24','-t',String(Math.floor(seconds * 24 + 1e-5) / 24),
      '-c:v','libx264','-preset','veryfast','-crf','19','-maxrate','8M','-bufsize','8M','-pix_fmt','yuv420p','-movflags','+faststart',output],
    {env:mediaEnv(),signal,timeout:75_000,windowsHide:true})
    const [{duration},info] = await Promise.all([inspect(output,'video',signal),lstat(output)])
    if (duration > 15 || duration < seconds - 0.05 || info.size > 24 * 1024 * 1024) throw unreadable('video')
    return await readFile(output,{signal})
  } catch (error) {
    if (signal?.aborted) throw new Error('准备原视频选段超时，请检查文件后重试。')
    if (error.code === 'ENOENT' && error.syscall?.startsWith('spawn')) throw new Error('剪辑片段处理需要安装 FFmpeg。')
    throw Object.assign(new Error('无法读取当前镜头的完整选段，请核对可播放的原文件和裁剪范围。'),{status:422})
  } finally { await rm(dir,{recursive:true,force:true}) }
}

export async function renderVideoEditFrame(file,at,signal) {
  const dir = await mkdtemp(join(tmpdir(),'dop-freecut-frame-'))
  try {
    const {duration} = await inspect(file,'video',signal)
    if (!Number.isFinite(at) || at < 0 || at >= duration) throw new Error('参考帧超出源视频范围。')
    const target = join(dir,'frame.jpg')
    await exec('ffmpeg',['-v','error','-nostdin','-xerror','-threads','2','-filter_threads','1',
      '-protocol_whitelist','file','-format_whitelist','mov,matroska,webm','-copyts','-start_at_zero',
      '-noaccurate_seek','-ss',String(Math.max(0,at-0.0001)),'-i',file,
      '-map','0:V:0','-an','-sn','-dn','-fps_mode','passthrough',
      '-vf',`trim=end=${(at+0.001).toFixed(6)},scale='min(1440,iw)':'min(1440,ih)':force_original_aspect_ratio=decrease,setsar=1`,
      '-map_metadata','-1','-c:v','mjpeg','-pix_fmt','yuvj444p','-q:v','3','-f','image2','-update','1',target],
    {env:mediaEnv(),signal,timeout:18_000,windowsHide:true})
    const data = await readFile(target,{signal})
    if (!data.length || data[0] !== 0xff || data[1] !== 0xd8) throw new Error('未解码到边界画面。')
    return data
  } catch (error) {
    if (error.status === 503) throw error
    if (signal?.aborted || error.killed) throw Object.assign(new Error('截取参考帧超时，请核对本地视频后重试。'),{status:504})
    if (error.code === 'ENOENT' && error.syscall?.startsWith('spawn')) throw new Error('截取参考帧需要安装 FFmpeg。')
    throw Object.assign(new Error('无法截取剪辑接点的原视频画面，请核对文件和选段。'),{status:422})
  } finally { await rm(dir,{recursive:true,force:true}) }
}

export async function fitReferenceVideos(rows, maxSeconds, signal) {
  const results = new Map()
  // Keep shorter sources intact and share what remains between longer ones.
  const byLength = [...rows].sort((a,b) => a.entry.duration - b.entry.duration)
  let remaining = maxSeconds
  for (const [index,row] of byLength.entries()) {
    const limit = remaining / (byLength.length - index)
    // Even clips within the duration budget must be checked for oversized pixels.
    // Resize and trim in one encode; leave the original project file untouched.
    const trimmed = await prepareVideoReference(row.source,limit,signal)
    if (trimmed?.data) results.set(row,trimmed)
    remaining -= trimmed ? trimmed.duration : row.entry.duration
  }
  return results
}

// Shared preparation for canvas and Agent submissions. Work on a copy so the
// original project assets and already-running tasks remain unchanged.
export async function prepareModelVideoReferences(provider, references, duration, signal) {
  const limits = videoReferenceLimits(provider)
  const shape = referenceLimitError(references.map(({kind})=>({kind})),{limits,requireDuration:false,videoBudget:referenceVideoBudget(provider,duration)})
  if (shape) throw Object.assign(new Error(shape),{definiteRejection:true})
  const prepared = references.map(row=>({...row}))
  const videos = []
  for (const entry of prepared) {
    if (!['video','audio'].includes(entry.kind)) continue
    const inline = /^data:[^;,]+;base64,([A-Za-z0-9+/]+={0,2})$/.exec(entry.url || '')
    const source = inline ? {data:Buffer.from(inline[1],'base64')} : {url:entry.url}
    entry.duration = await measureReference(entry.kind,source,signal)
    if (entry.kind === 'video') videos.push({entry,source})
  }
  const budget = referenceVideoBudget(provider,duration)
  const measuredIssue=referenceLimitError(prepared,{limits,allowVideoTrim:true,videoBudget:budget})
  if (measuredIssue) throw Object.assign(new Error(measuredIssue),{definiteRejection:true})
  if (videos.length && !(budget > 0)) throw Object.assign(new Error('参考视频与输出视频合计超过该模型的时长上限，请缩短输出时长。'),{definiteRejection:true})
  for (const [{entry}, trimmed] of await fitReferenceVideos(videos,budget,signal)) {
    entry.duration=trimmed.duration
    entry.url=`data:video/mp4;base64,${trimmed.data.toString('base64')}`
  }
  const issue=referenceLimitError(prepared,{limits})
  if (issue) throw Object.assign(new Error(issue),{definiteRejection:true})
  return prepared
}
