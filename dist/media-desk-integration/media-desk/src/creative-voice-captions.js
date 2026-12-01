import { execFile } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { ffmpegPath, openFilmEnv, prepareMediaTools } from './openfilm-runtime.js'
import { transcribeAudioFile } from './video-material.js'

const exec = promisify(execFile)

export function voiceCaptionLocale(message) {
  return /(?:用|按)(?:英文|英语)\s*(?:转写|识别|生成字幕)|(?:转写|识别)(?:原声)?\s*(?:英文|英语)|识别语言[为：:]?\s*(?:英文|英语)|旁白(?:是|为)(?:英文|英语)|(?:英文|英语)旁白/.test(message) ? 'en-US' : 'zh-CN'
}

export function timedVoiceCaptions(spans, duration) {
  const lengthMs = Math.floor(duration * 1000)
  const intervals = (Array.isArray(spans) ? spans : []).flatMap(row => {
    if (!Number.isSafeInteger(row?.startMs) || !Number.isSafeInteger(row.endMs)) return []
    const text = typeof row.text === 'string' ? row.text.trim().replace(/\r?\n/g,' ').replace(/\[\s*[\d.]+s[^\]]{0,24}听不清\]/g,'[听不清]') : ''
    const startMs = Math.max(0,row.startMs)
    const endMs = Math.min(lengthMs,row.endMs)
    return text && endMs > startMs ? [{startMs,endMs,text}] : []
  }).sort((left,right)=>left.startMs - right.startMs || left.endMs - right.endMs)
  const cues = []
  for (const cue of intervals) {
    const previous = cues.at(-1)
    if (previous && previous.text === cue.text && cue.startMs < previous.endMs) {
      previous.endMs = Math.max(previous.endMs,cue.endMs)
      continue
    }
    const startMs = Math.max(cue.startMs,previous?.endMs || 0)
    if (startMs < cue.endMs) cues.push({...cue,startMs})
  }
  if (!cues.some(cue=>/[\p{L}\p{N}]/u.test(cue.text.replaceAll('[听不清]','')))) {
    throw new Error('录音中没有识别到可用的语音。请核对录音或转写语言。')
  }
  if (cues.length > 300 || cues.some(cue=>cue.text.length > 1000) || cues.reduce((total,cue)=>total + cue.text.length,0) > 24000) {
    throw new Error('录音字幕超出当前交付容量，请缩短录音后重新确认。')
  }
  return cues
}

export async function transcribeVoiceCaptions(file,locale,signal,checkSource) {
  if (process.platform !== 'darwin') throw new Error('录音自动转写需要支持本机语音识别的 macOS。')
  const directory = await mkdtemp(join(tmpdir(),'deepoperation-voice-captions-'))
  try {
    const input = join(directory,'voice.wav')
    await prepareMediaTools()
    signal.throwIfAborted()
    await exec(ffmpegPath,['-v','error','-nostdin','-protocol_whitelist','file','-i',file,
      '-map','0:a:0','-map_metadata','-1','-ac','1','-ar','16000','-c:a','pcm_s16le',input],
    {env:openFilmEnv(),signal,timeout:40_000,windowsHide:true}).catch(error=>{
      signal.throwIfAborted()
      throw new Error('无法解码已确认的旁白录音。请检查文件能否播放。',{cause:error})
    })
    await checkSource()
    return await transcribeAudioFile(input,directory,signal,locale,{captions:true}).catch(error=>{
      signal.throwIfAborted()
      throw new Error('本机未能完成语音识别。请检查系统语音模型和所选语言后重试。',{cause:error})
    })
  } finally { await rm(directory,{recursive:true,force:true}) }
}
