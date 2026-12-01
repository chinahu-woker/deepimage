import { execFile } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { realpath, rename, rm, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { ffmpegPath, ffprobePath, openFilmEnv, prepareMediaTools } from './openfilm-runtime.js'

const exec = promisify(execFile)
const audioFormats = ['mp3','wav','opus','aac','flac']
const formats = 'mp3,wav,ogg,aac,flac'
const audioInput = /^media-desk\/files\/(speech-[a-f\d-]{36}\.(?:mp3|wav|opus|aac|flac))$/u

async function probe(path) {
  await prepareMediaTools()
  const {stdout} = await exec(ffprobePath,['-v','error','-protocol_whitelist','file','-format_whitelist',formats,
    '-select_streams','a:0','-show_entries','stream=codec_type:format=duration','-of','json',path],
  {env:openFilmEnv(),timeout:15000,windowsHide:true})
  const result = JSON.parse(stdout)
  const duration = Number(result.format?.duration)
  if (!result.streams?.some(row=>row.codec_type === 'audio') || !Number.isFinite(duration) || duration <= 0) throw new Error('音频文件无可播放内容。')
  return duration
}

export async function recoverSpeechSegment(store,requestId) {
  if (!/^[a-f\d-]{36}$/iu.test(requestId || '')) return
  const directory = await realpath(store.filesDir)
  for (const ext of audioFormats) {
    const name = `speech-${requestId}.${ext}`
    const path = join(directory,name)
    if (await realpath(path).catch(()=>null) !== path || !(await stat(path)).isFile()) continue
    await prepareMediaTools()
    const duration = await probe(path).catch(error=>{
      if (error.killed || typeof error.code === 'string') throw new Error('暂时无法校验已返回的音频文件。')
      throw Object.assign(new Error('中转返回的音频无法播放。'),{code:'INVALID_SPEECH_OUTPUT'})
    })
    return {src:'media-desk/files/' + name,duration}
  }
}

export async function assembleSpeech(store,production) {
  const directory = await realpath(store.filesDir)
  const name = 'audio-' + production.id + '.mp3'
  const path = join(directory,name)
  const temporary = join(directory,'.audio-' + randomUUID() + '.mp3')
  await prepareMediaTools()
  try {
    const paths = await Promise.all(production.lines.map(async row=>{
      const file = audioInput.exec(row.src)?.[1]
      const local = file && join(directory,file)
      if (!local || await realpath(local).catch(()=>null) !== local) throw new Error('找不到已生成的台词音频。')
      return local
    }))
    const inputs = paths.flatMap(file=>['-protocol_whitelist','file','-format_whitelist',formats,'-threads','1','-i',file])
    const clips = paths.map((_,index)=>`[${index}:a:0]aresample=24000,aformat=sample_fmts=fltp:channel_layouts=mono,asetpts=PTS-STARTPTS${index < paths.length - 1 ? ',apad=pad_dur=0.22' : ''}[a${index}]`)
    const concat = paths.map((_,index)=>`[a${index}]`).join('') + `concat=n=${paths.length}:v=0:a=1[out]`
    await exec(ffmpegPath,['-nostdin','-v','error','-filter_complex_threads','1',...inputs,'-filter_complex',[...clips,concat].join(';'),
      '-map','[out]','-c:a','libmp3lame','-b:a','96k','-map_metadata','-1',temporary],
    {env:openFilmEnv(),timeout:90_000,windowsHide:true})
    const duration = await probe(temporary)
    await rename(temporary,path)
    return {src:'media-desk/files/' + name,duration}
  } finally { await rm(temporary,{force:true}) }
}
