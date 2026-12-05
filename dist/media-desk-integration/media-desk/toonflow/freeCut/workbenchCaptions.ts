import { mediaLibraryService } from '@/features/media-library/services/media-library-service'
import { mediaTranscriptionService } from '@/features/media-library/services/media-transcription-service'
import { getCaptionRangeForClip } from '@/features/media-library/utils/caption-items'
import { useItemsStore } from '@/features/timeline/stores/items-store'
import { useTimelineSettingsStore } from '@/features/timeline/stores/timeline-settings-store'
import { resolveEffectiveTrackStates } from '@/features/timeline/utils/group-utils'
import { joinTranscriptWords } from '@/shared/utils/transcript-text'
import type { MediaTranscript } from '@/types/storage'
import { getWorkbenchAsrSelection, type WorkbenchAsrSelection } from './workbenchAudio'
import { hasSpeechCaptions, speechCaptionSource, workbenchTimelineRevision, type SpeechCaptionClip } from './workbenchTimeline'

type Preparation = { clips: SpeechCaptionClip[]; notices: string[] }
type CaptionRequest = { requestId: string; revision: string; clipIds: string[]; language?: string; deadline: number; cancel?: true }
type CaptionJob = { signature: string; pending: boolean; controller: AbortController; result?: Preparation; error?: string }
const jobs = new Map<string, CaptionJob>()

function verifyRevision(revision: string, job: CaptionJob) {
  if (job.controller.signal.aborted) throw new Error('已停止准备自动字幕。')
  if (revision !== workbenchTimelineRevision()) throw new Error('时间线已变化，请在新的剪辑版本上重新生成字幕预览。')
}

async function prepare(projectId: string,{revision,clipIds,language}: CaptionRequest,job: CaptionJob): Promise<Preparation> {
  verifyRevision(revision,job)
  const {items, itemById, tracks} = useItemsStore.getState()
  const fps = useTimelineSettingsStore.getState().fps
  const effective = new Map(resolveEffectiveTrackStates(tracks).map(track=>[track.id,track]))
  const media = new Map((await mediaLibraryService.getMediaForProject(projectId)).map(row=>[row.id,row]))
  const notices: string[] = []
  const clips: SpeechCaptionClip[] = []
  const transcripts = new Map<string, MediaTranscript>()
  let selection: Promise<WorkbenchAsrSelection> | undefined

  for (const clipId of clipIds) {
    verifyRevision(revision,job)
    const clip = itemById[clipId]
    if (!clip || clip.type !== 'video') throw new Error('有一个片段已变化，请在当前时间线重新选择视频。')
    const name = clip.label.slice(0,100)
    const track = effective.get(clip.trackId)
    const why = !track || track.locked || track.visible === false ? '视频轨道已锁定或隐藏'
      : clip.isReversed ? '倒放片段无法转写'
      : hasSpeechCaptions(clip,items) ? '已有字幕' : undefined
    if (why) { notices.push(`「${name}」${why}`); continue }
    const source = clip.mediaId && media.get(clip.mediaId)
    if (!source) { notices.push(`「${name}」的原素材不可读取`); continue }
    try {
      const readyClip = speechCaptionSource(clip,fps,source.fps)
      const start = readyClip.sourceStart / readyClip.sourceFps, end = Math.min(readyClip.sourceEnd / readyClip.sourceFps,source.duration)
      if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start) {
        notices.push(`「${name}」的原素材区间不可读取`)
        continue
      }
      const key = JSON.stringify([source.id,start,end])
      let transcript: MediaTranscript | null | undefined = transcripts.get(key) || await mediaTranscriptionService.getTranscript(source.id)
      if (transcript && language && transcript.language?.toLowerCase().split('-')[0] !== language) transcript = undefined
      if (transcript && source.audioCodec && transcript.segments.some(segment=>segment.start < end && segment.end > start &&
          (segment.start < start || segment.end > end) && !segment.words?.length)) transcript = undefined
      if (!transcript && !source.audioCodec) { notices.push(`「${name}」没有原声音轨`); continue }
      if (!transcript) {
        const relay = await (selection ??= getWorkbenchAsrSelection(job.controller.signal))
        verifyRevision(revision,job)
        transcript = await mediaTranscriptionService.transcribeMedia(source.id,{relay,language,draftOnly:true,
          sourceRange:{start,end},signal:job.controller.signal})
      }
      verifyRevision(revision,job)
      transcripts.set(key,transcript)
      const cues = transcript.segments.flatMap(segment=>{
        if (segment.end <= start || segment.start >= end) return []
        if (segment.start >= start && segment.end <= end) return [{start:segment.start,end:segment.end,text:segment.text.trim()}]
        const words = segment.words?.filter(word=>word.start >= start && word.end <= end && word.end > word.start) || []
        const first = words.at(0), last = words.at(-1)
        return first && last ? [{start:first.start,end:last.end,text:joinTranscriptWords(words.map(word=>word.text))}] : []
      }).filter(cue=>cue.text.length > 0 && cue.text.length <= 500 && Number.isFinite(cue.start) && Number.isFinite(cue.end) && cue.end > cue.start)
      if (!getCaptionRangeForClip(readyClip,cues,fps)) { notices.push(`「${name}」的剪辑区间没有识别到对白`); continue }
      if (cues.length > 1500) { notices.push(`「${name}」字幕过多，请分段准备`); continue }
      clips.push({id:clip.id,mediaId:source.id,sourceFps:readyClip.sourceFps,cues})
    } catch (cause) {
      verifyRevision(revision,job)
      const detail = cause instanceof Error ? cause.message : '语音识别失败。'
      notices.push(`「${name}」转写失败。${detail.slice(0,220)}`)
    }
  }
  return {clips,notices}
}

export function prepareWorkbenchCaptions(projectId: string, request: CaptionRequest) {
  const {requestId,revision,clipIds,language,deadline,cancel} = request
  const signature = JSON.stringify([projectId,revision,clipIds,language,deadline])
  const prior = jobs.get(requestId)
  if (prior && prior.signature !== signature) throw new Error('该字幕请求的片段或语言已变化，请重新发送。')
  if (cancel) {
    prior?.controller.abort()
    return {status:'cancelled'}
  }
  if (prior) return prior.error ? {status:'failed',error:prior.error}
    : prior.pending ? {status:'pending'} : {status:'ready',...prior.result}
  if ([...jobs.values()].some(job=>job.pending && !job.controller.signal.aborted)) throw new Error('当前剪辑页已有字幕分析在进行。')
  const job: CaptionJob = {signature,pending:true,controller:new AbortController()}
  verifyRevision(revision,job)
  if (deadline <= Date.now()) throw new Error('字幕请求已超时。')
  const expiry = setTimeout(()=>job.controller.abort(),Math.min(deadline - Date.now(),180_000))
  jobs.set(requestId,job)
  if (jobs.size > 6) {
    const oldest = jobs.keys().next().value!
    jobs.get(oldest)?.controller.abort()
    jobs.delete(oldest)
  }
  void prepare(projectId,request,job).then(result=>{ job.result = result },cause=>{
    job.error = cause instanceof Error ? cause.message : '无法准备字幕。'
  }).finally(()=>{ clearTimeout(expiry); job.pending = false })
  return {status:'pending'}
}
