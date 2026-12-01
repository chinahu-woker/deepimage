import type {CompositionInputProps} from '@/types/export'
import type {TimelineItem, TimelineTrack} from '@/types/timeline'
import {serializeSrt, type SubtitleCue} from '@/shared/utils/subtitles'
import {useCompositionsStore} from '@/features/timeline/stores/compositions-store'
import {appendVirtualTranscriptCaptionTrack} from '@/features/media-library/utils/caption-items'
import {resolveTrackRenderState} from '@/runtime/composition-runtime/utils/scene-assembly'
import {getRenderTimelineSourceStart} from '@/runtime/renderer/render-span'

export function isExportCaption(item: TimelineItem) {
  return item.type === 'subtitle' || item.type === 'text' && item.textRole === 'caption'
}

export function hasEditableCaptions(items: TimelineItem[]) {
  const compositions = useCompositionsStore.getState().compositionById
  const seen = new Set<string>()
  function has(rows: TimelineItem[]): boolean {
    return rows.some(item=>{
      if (isExportCaption(item)) return true
      if ((item.type === 'video' || item.type === 'audio') && !item.isReversed && item.transcriptCaptions?.enabled) return true
      if (item.type !== 'composition' || seen.has(item.compositionId)) return false
      seen.add(item.compositionId)
      return has(compositions[item.compositionId]?.items ?? [])
    })
  }
  return has(items)
}

export function omitCaptions(tracks: TimelineTrack[]) {
  return tracks.map(track=>({...track,items:track.items?.filter(item=>!isExportCaption(item))}))
}

export function editableSubtitleCues(composition: CompositionInputProps) {
  const nested = useCompositionsStore.getState().compositionById
  const cues = new Map<string,SubtitleCue>()
  const parents = new Set<string>()
  function collect(tracks: TimelineTrack[],fps: number,origin: number,scale: number,lower: number,upper: number) {
    const {visibleTracks} = resolveTrackRenderState(tracks)
    for (const track of visibleTracks) for (const item of track.items ?? []) {
      const from = origin + item.from / fps * scale
      const to = from + item.durationInFrames / fps * scale
      const begin = Math.max(from,lower)
      const end = Math.min(to,upper)
      if (end <= begin) continue
      const add = (id:string,startSeconds:number,endSeconds:number,text:string) => {
        if (endSeconds <= startSeconds || !text.trim()) return
        cues.set(JSON.stringify([startSeconds,endSeconds,text]),{id,text,startSeconds,endSeconds})
      }
      if (item.type === 'text' && item.textRole === 'caption') add(item.id,begin,end,item.text)
      if (item.type === 'subtitle') for (const cue of item.cues) {
        add(cue.id,Math.max(begin,from + cue.startSeconds * scale),Math.min(end,from + cue.endSeconds * scale),cue.text)
      }
      if (item.type !== 'composition' || parents.has(item.compositionId)) continue
      const child = nested[item.compositionId]
      if (!child || !child.fps) continue
      if (parents.size >= 16) throw new Error('字幕所在的嵌套序列过深，请分序列导出。')
      const childScale = scale * child.fps / ((item.sourceFps || child.fps) * (item.speed || 1))
      const childOrigin = from - getRenderTimelineSourceStart(item) / child.fps * childScale
      const childTracks = child.tracks.map(lane=>({...lane,items:child.items.filter(row=>row.trackId === lane.id)}))
      parents.add(child.id)
      collect(appendVirtualTranscriptCaptionTrack(childTracks,child.fps,child.width,child.height),child.fps,childOrigin,childScale,
        begin,Math.min(end,childOrigin + child.durationInFrames / child.fps * childScale))
      parents.delete(child.id)
    }
  }
  collect(composition.tracks,composition.fps,0,1,0,
    composition.durationInFrames !== undefined ? composition.durationInFrames / composition.fps : Infinity)
  return [...cues.values()]
}

export function editableSubtitleSidecar(composition: CompositionInputProps) {
  const content = serializeSrt(editableSubtitleCues(composition))
  return content ? {filename:'subtitles.srt',content} : undefined
}
