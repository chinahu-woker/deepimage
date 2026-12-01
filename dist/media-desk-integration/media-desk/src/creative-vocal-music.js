import { createWriteStream } from 'node:fs'
import { rename, rm, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { randomUUID } from 'node:crypto'
import { analyzeMusicVideo, musicVideoLyrics } from './creative-music-video.js'

const nameOf = requestId => 'vocal-' + requestId + '.wav'

export async function vocalMusicArtifact(store,job) {
  const file = nameOf(job.requestId)
  const info = await stat(join(store.filesDir,file)).catch(()=>null)
  if (!info?.isFile() || info.size <= 44) return
  return {id:job.requestId,title:'AI 演唱音轨',kind:'audio',location:'project',soundtrack:true,mimeType:'audio/wav',
    src:'media-desk/files/' + file,bytes:info.size,modifiedAt:info.mtimeMs}
}

export async function writeVocalMusic(store,job,stream) {
  const path = join(store.filesDir,nameOf(job.requestId))
  const temp = path + '.' + randomUUID() + '.part'
  try {
    await pipeline(stream.data,createWriteStream(temp,{flags:'wx',mode:0o600}),{signal:stream.signal})
    await rename(temp,path)
  } finally {
    await rm(temp,{force:true}).catch(()=>{})
  }
}

export async function finalizeVocalMusic(store,run,job,transcribe) {
  const track = await vocalMusicArtifact(store,job)
  if (!track) throw new Error('演唱结果文件未保存，请核对中转站任务记录。')
  const plan = run.plan.musicVideo
  const stepLengths = new Map(run.steps.map(step=>[step.number,step.output?.duration]))
  const shotLimits = run.plan.shots.map((shot,index)=>stepLengths.get(index + 1) ?? shot.seconds ?? plan.renderSeconds)
  const lyricLines = run.delivery?.subtitles && !plan.authoredLyrics && !plan.captions?.length && job.lyrics
    ? musicVideoLyrics('歌词：\n' + job.lyrics,[]).lines : undefined
  const timing = await analyzeMusicVideo(store,track,{
    totalSeconds:plan.duration,requestedShotCount:plan.cuts.length,requestedShotSeconds:Math.max(...shotLimits),shotLimits,lyricLines,transcribe,
  })
  return {track:{...track,duration:timing.duration},timing:{...timing,sourceKind:'vocal',
    ...(plan.authoredLyrics && {authoredLyrics:true}),...(plan.captions && {captions:plan.captions})}}
}
