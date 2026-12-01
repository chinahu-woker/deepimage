import { useItemsStore } from '@/features/timeline/stores/items-store'
import { useTimelineSettingsStore } from '@/features/timeline/stores/timeline-settings-store'
import { useTimelineCommandStore } from '@/features/timeline/stores/timeline-command-store'
import { captureSnapshot, restoreSnapshot, snapshotsEqual } from '@/features/timeline/stores/commands/snapshot'
import { useCompositionNavigationStore } from '@/features/timeline/stores/composition-navigation-store'
import { useCompositionsStore, type SubComposition } from '@/features/timeline/stores/compositions-store'
import { useSequencesStore } from '@/features/timeline/stores/sequences-store'
import { execute } from '@/features/timeline/stores/actions/shared'
import { useKeyframesStore } from '@/features/timeline/stores/keyframes-store'
import { useTransitionsStore } from '@/features/timeline/stores/transitions-store'
import { addItemsOnNewTracks, moveItems, updateItem } from '@/features/timeline/stores/actions/item-actions'
import { addEffect, updateEffect } from '@/features/timeline/stores/actions/effect-actions'
import { trimItemStart, trimItemEnd } from '@/features/timeline/stores/actions/edit/trim-actions'
import { rateStretchItemWithoutHistory } from '@/features/timeline/stores/actions/edit/rate-stretch-actions'
import { addTransition, removeTransition, updateTransition } from '@/features/timeline/stores/actions/transition-actions'
import { setTracks } from '@/features/timeline/stores/actions/track-actions'
import { getLinkedAndAttachedItemIds, getLinkedItems, getSynchronizedLinkedItems } from '@/features/timeline/utils/linked-items'
import { resolveEffectiveTrackStates } from '@/features/timeline/utils/group-utils'
import { isTrackSyncLockActive } from '@/features/timeline/utils/track-sync-lock'
import { areFramesAligned } from '@/features/timeline/utils/transition-utils'
import type { AudioItem, SubtitleSegmentItem, TextItem, TimelineItem, VideoItem, WorkbenchCaptionTranslation } from '@/types/timeline'
import type { MediaMetadata } from '@/types/storage'
import { buildEffectAnimatableProperty } from '@/types/keyframe'
import { buildCaptionTrackAbove, buildSubtitleSegmentForClip, findCompatibleCaptionTrack, findReplaceableCaptionItemsForClip, type CaptionTextItemTemplate } from '@/features/media-library/utils/caption-items'
import { MAX_SPEED, MIN_SPEED, timelineToSourceFrames } from '@/features/timeline/utils/source-calculations'
import { brightness, contrast, saturation, temperature } from '@/infrastructure/gpu-effects/effects/color'
import { gaussianBlur } from '@/infrastructure/gpu-effects/effects/blur'
import { transitionRegistry } from '@/shared/timeline/transitions'
import { setWorkbenchTimelinePreview } from './workbenchMode'
import { workbenchUiText } from './workbenchUiText'
import { applyWorkbenchFrame, workbenchCanvasInfo, workbenchFrameTargets, type FrameEdit } from './workbenchFrame'
import { applyWorkbenchSticker, type StickerEdit } from './workbenchSticker'
import { applyWorkbenchClip, type ClipEdit } from './workbenchClip'
import { addWorkbenchMusic, editWorkbenchAudioFades, inspectMusicClips, soundSequenceChanges, syncWorkbenchMusicCuts,
  type AddMusicEdit, type AudioFadesEdit, type MusicCutEdit } from './workbenchMusic'

export type TimelinePlayback = {
  requestId: string
  sequenceId: string | null
  before: ReturnType<typeof captureSnapshot>
  after: ReturnType<typeof captureSnapshot>
  deliveryVariants?: {name:string;after:ReturnType<typeof captureSnapshot>}[]
}

const effects = {
  brightness:{name:'亮度',definition:brightness,key:'amount'},
  contrast:{name:'对比度',definition:contrast,key:'amount'},
  saturation:{name:'饱和度',definition:saturation,key:'amount'},
  temperature:{name:'色温',definition:temperature,key:'temperature'},
  blur:{name:'高斯模糊',definition:gaussianBlur,key:'radius'},
} as const

export type SpeechCaptionClip = {id:string; mediaId:string; sourceFps:number; cues:{start:number; end:number; text:string; sourceText?:string}[]}
type CaptionAddress = {type:'text' | 'subtitle' | 'transcript'; id:string; cueId?:string}
type CaptionText = {text:string; workbenchCaptionTranslation?:WorkbenchCaptionTranslation}
type CaptionTranslation = CaptionAddress & {expected:string; source:string; text:string}
type CaptionLayout = {op:'captionLayout';rows:(CaptionAddress & {clipId?:string})[];vertical?:'top' | 'middle' | 'bottom';
  timing?:{kind:'shift';seconds:number} | {kind:'range';start:number;end:number;clipId?:string}}
const originalText = (row:CaptionText) => row.workbenchCaptionTranslation?.rendered === row.text ? row.workbenchCaptionTranslation.source : row.text

export function speechCaptionSource(clip: VideoItem, fps: number, mediaFps?: number) {
  const sourceFps = clip.sourceFps || mediaFps || fps
  const sourceStart = clip.sourceStart ?? clip.trimStart ?? clip.offset ?? 0
  const shownEnd = sourceStart + timelineToSourceFrames(clip.durationInFrames,clip.speed ?? 1,fps,sourceFps)
  return {...clip,sourceFps,sourceStart,sourceEnd:Math.min(clip.sourceEnd ?? shownEnd,shownEnd)}
}

export function hasSpeechCaptions(clip: VideoItem, items: TimelineItem[]) {
  return clip.transcriptCaptions?.enabled || findReplaceableCaptionItemsForClip(items,clip,'transcript').length > 0 ||
    items.some(item=>(item.type === 'subtitle' || item.type === 'text' && item.textRole === 'caption') &&
      clip.linkedGroupId && item.linkedGroupId === clip.linkedGroupId && item.from < clip.from + clip.durationInFrames &&
      clip.from < item.from + item.durationInFrames)
}

export type TimelineEdit =
  | { op:'trim'; id:string; edge:'start' | 'end'; seconds:number }
  | { op:'speed'; id:string; rate:number }
  | { op:'move'; id:string; anchor:string; placement:'before' | 'after' }
  | { op:'caption'; id:string; cue?:number; text:string }
  | { op:'addCaption'; id:string; text:string; start?:number; end?:number }
  | { op:'speechCaptions'; clips:SpeechCaptionClip[] }
  | { op:'translatedCaptions'; rows:CaptionTranslation[] }
  | CaptionLayout
  | FrameEdit
  | DeliveryVariantsEdit
  | StickerEdit
  | ClipEdit
  | AddMusicEdit
  | AudioFadesEdit
  | MusicCutEdit
  | { op:'effect'; id:string; effect:keyof typeof effects; value:number }
  | { op:'transition'; left:string; right:string; style:string; seconds?:number }
  | { op:'updateTransition'; left:string; right:string; style?:string; seconds?:number }
  | { op:'removeTransition'; left:string; right:string }
  | { op:'gain'; id:string; db:number }
  | { op:'audioMute'; id:string; muted:boolean }

type DeliveryVariantsEdit = Pick<FrameEdit,'mode' | 'anchor' | 'subjects'> & {
  op:'deliveryVariants'
  variants:{name:string;ratio:string}[]
}

const instance = crypto.randomUUID()
const seconds = (frames: number, fps: number) => Number((frames / fps).toFixed(3))
const endOf = (item: TimelineItem) => item.from + item.durationInFrames
const ordered = (items: TimelineItem[]) => [...items].sort((a,b) => a.from - b.from || a.trackId.localeCompare(b.trackId))
const transitionLabel = (id: string) => workbenchUiText(transitionRegistry.getDefinition(id)?.label || id)

export function workbenchTimelineRevision() {
  const { activeCompositionId } = useCompositionNavigationStore.getState()
  return `${instance}/${activeCompositionId || 'main'}/${useTimelineSettingsStore.getState().dirtyRevision}`
}

export function inspectWorkbenchTimeline() {
  const { items, tracks } = useItemsStore.getState()
  const fps = useTimelineSettingsStore.getState().fps
  const clips = ordered(items.filter(item => !item.workbenchSticker && (item.type === 'video' || item.type === 'image')))
  const audio = ordered(items.filter(item=>item.type === 'audio' && !item.compositionId))
  const stickers = ordered(items.filter(item => item.workbenchSticker))
  const captions = ordered(items.filter(item => item.type === 'subtitle' || item.type === 'text' && item.textRole === 'caption'))
  const effective = resolveEffectiveTrackStates(tracks)
  const trackById = new Map(effective.map(track => [track.id, track]))
  const {width,height,resizable} = workbenchCanvasInfo()
  const {primary,visible} = workbenchFrameTargets({width,height,fps})
  const primaryIds = new Set(primary.map(item=>item.id))
  const linkedClip = (item:TimelineItem) => {
    if (!item.linkedGroupId) return undefined
    const candidates = clips.filter(clip=>clip.linkedGroupId === item.linkedGroupId && clip.from <= item.from && endOf(clip) >= endOf(item))
    return candidates.length === 1 ? candidates[0]?.id : candidates.find(clip=>item.label === clip.label + ' · 字幕')?.id
  }
  const info = (item: TimelineItem) => ({
    id:item.id, type:item.type, name:item.label.slice(0,100),
    track:trackById.get(item.trackId)?.name.slice(0,60), trackId:item.trackId, locked:!!trackById.get(item.trackId)?.locked,
    from:seconds(item.from,fps), duration:seconds(item.durationInFrames,fps),
  })
  return {
    revision:workbenchTimelineRevision(), sequenceId:useCompositionNavigationStore.getState().activeCompositionId ?? null,
    fps, clipCount:clips.length, captionCount:captions.length, stickerCount:stickers.length,
    ...inspectMusicClips(),
    audioEditClipCount:audio.length,
    audioEditClips:audio.slice(0,60).map(item=>({id:item.id,trackId:item.trackId,startFrame:item.from,name:item.label.length <= 255 ? item.label : null,
      track:trackById.get(item.trackId)?.name,locked:Boolean(trackById.get(item.trackId)?.locked)})),
    canvas:{width,height,resizable,primaryCount:primary.length,
      hasVisualCompound:items.some(item=>item.type === 'composition' && visible.has(item.trackId))},
    clips:clips.slice(0,60).map(item=>({...info(item),address:item.label.length <= 255 ? item.label : null,
      ...(item.type === 'video' && {speed:item.speed ?? 1}),
      visible:visible.has(item.trackId),primary:primaryIds.has(item.id),effects:Object.entries(effects).flatMap(([key,config])=>{
      const entry = item.effects?.find(row=>row.enabled && row.effect.gpuEffectType === config.definition.id)
      const value = entry?.effect.params[config.key]
      return typeof value === 'number' ? [{key,value}] : []
    })})),
    captions:captions.slice(0,32).map(item => ({ ...info(item),
      clipId:item.type === 'subtitle' && item.source.type === 'transcript' ? item.source.clipId
        : item.type === 'text' && item.captionSource?.clipId ? item.captionSource.clipId : linkedClip(item),
      ...(item.type === 'subtitle' ? { cues:item.cues.slice(0,6).map((cue,index) => ({ number:index+1,text:cue.text.slice(0,90) })), cueCount:item.cues.length }
        : item.type === 'text' ? { text:item.text.slice(0,120) } : {}),
    })),
    stickers:stickers.slice(0,60).map(item=>({...info(item),...item.workbenchSticker,visible:visible.has(item.trackId)})),
    transitionClips:ordered(items.filter(item=>!item.workbenchSticker && (item.type === 'video' || item.type === 'image' || item.type === 'composition')))
      .map(item=>({...info(item),startFrame:item.from,endFrame:endOf(item)})),
    transitions:useTransitionsStore.getState().transitions.map(({leftClipId,rightClipId,presentation,durationInFrames}) =>
      ({left:leftClipId,right:rightClipId,style:presentation,name:transitionLabel(presentation),duration:seconds(durationInFrames,fps)})),
    transitionStyles:transitionRegistry.getDefinitions().map(({id,label})=>({id,label,name:workbenchUiText(label)})),
    audioTracks:effective.filter(track=>track.kind === 'audio').map(({id,name,locked,volume})=>
      ({id,name,locked:Boolean(locked),db:volume ?? 0})),
  }
}

function visibleTranscriptSegment(item: VideoItem | AudioItem,fps:number) {
  const transcript = item.transcriptCaptions
  if (!item.mediaId || item.isReversed || !transcript?.enabled || !transcript.cues.length) return
  return buildSubtitleSegmentForClip({clip:item,cues:transcript.cues,trackId:item.trackId,timelineFps:fps,...captionCanvasSize(),
    source:{type:'transcript',mediaId:transcript.mediaId || item.mediaId,clipId:item.id},label:item.label,
    styleTemplate:transcript.style as CaptionTextItemTemplate | undefined}) ?? undefined
}

export function readWorkbenchCaptionText(clipIds?: string[], purpose?: 'layout') {
  const {items,tracks} = useItemsStore.getState()
  const {fps} = useTimelineSettingsStore.getState()
  const effective = resolveEffectiveTrackStates(tracks)
  const solo = effective.some(track=>track.solo)
  const activeTracks = new Map(effective.filter(track=>solo ? track.solo : track.visible !== false).map(track=>[track.id,track]))
  const requested = clipIds && new Set(clipIds)
  const clips = items.filter(item=>(item.type === 'video' || item.type === 'image') && activeTracks.has(item.trackId))
  const byId = new Map(items.map(item=>[item.id,item]))
  const rows: (CaptionAddress & {text?:string;source?:string;start:number;clipId?:string})[] = []
  const coveredClipIds = new Set<string>()
  let skipped = 0

  function add(address:CaptionAddress, row:CaptionText, start:number, locked:boolean, clipId?:string) {
    if (!row.text.trim()) return
    if (locked) { skipped++; return }
    if (rows.length >= 1500) throw new Error('字幕较多，请按片段分批处理。')
    rows.push({...address,start,...(purpose === 'layout' ? (clipId && {clipId}) : {text:row.text,source:originalText(row)})})
  }
  for (const item of ordered(items)) {
    const track = activeTracks.get(item.trackId)
    if (!track) continue
    if (item.type === 'subtitle' || item.type === 'text' && item.textRole === 'caption') {
      const sourceId = item.type === 'text' ? item.captionSource?.clipId
        : item.source.type === 'transcript' || item.source.type === 'embedded-subtitles' ? item.source.clipId : undefined
      const explicitOwner = sourceId ? byId.get(sourceId) : undefined
      const matchesRange = (start:number,end:number) => {
        const overlapping = clips.filter(clip=>clip.from < end && start < endOf(clip))
        const linked = item.linkedGroupId && overlapping.filter(clip=>clip.linkedGroupId === item.linkedGroupId)
        const explicitMatch = explicitOwner && explicitOwner.from <= start && endOf(explicitOwner) >= end
        const candidates = linked && linked.length ? linked : explicitMatch ? [explicitOwner] : overlapping
        const [owner] = candidates
        if (owner && candidates.length === 1 && sourceId && (owner.type === 'video' || owner.type === 'audio') && owner.isReversed) return false
        for (const clip of candidates) coveredClipIds.add(clip.id)
        if (!requested) return {}
        if (owner && candidates.length === 1 && requested.has(owner.id) && owner.from <= start && endOf(owner) >= end) return {id:owner.id}
      }
      if (item.type === 'text') {
        const match = matchesRange(item.from,endOf(item))
        if (match) add({type:'text',id:item.id},item,item.from / fps,Boolean(track.locked || purpose !== 'layout' && item.textSpans?.length),match.id)
      } else for (const cue of item.cues) {
        const start = Math.max(item.from,item.from + Math.round(cue.startSeconds * fps))
        const end = Math.min(endOf(item),item.from + Math.round(cue.endSeconds * fps))
        const match = start < end && matchesRange(start,end)
        if (match) add({type:'subtitle',id:item.id,cueId:cue.id},cue,start / fps,Boolean(track.locked),match.id)
      }
    } else if ((item.type === 'video' || item.type === 'audio') && (!requested || requested.has(item.id))) {
      const segment = visibleTranscriptSegment(item,fps)
      if (!segment) continue
      coveredClipIds.add(item.id)
      const cuesById = new Map(item.transcriptCaptions!.cues.map(cue=>[cue.id,cue]))
      for (const cue of segment.cues) {
        const stored = cuesById.get(cue.id)!
        add({type:'transcript',id:item.id,cueId:cue.id},stored,segment.from / fps + cue.startSeconds,Boolean(track.locked),requested ? item.id : undefined)
      }
    }
  }
  if (new TextEncoder().encode(JSON.stringify(rows)).byteLength > 900_000) throw new Error('字幕较多，请按片段分批处理。')
  return {revision:workbenchTimelineRevision(),rows:rows.sort((a,b)=>a.start - b.start).map(({start:_start,...row})=>row),
    coveredClipIds:[...coveredClipIds],skipped}
}

function findEditable(id: string) {
  const { itemById, tracks } = useItemsStore.getState()
  const item = itemById[id]
  if (!item) throw new Error('目标剪辑已变化，请查看最新时间线。')
  const track = resolveEffectiveTrackStates(tracks).find(row=>row.id === item.trackId)
  if (!track || track.locked) throw new Error(`「${item.label}」所在轨道已锁定或不可用。`)
  return item
}

function findVisual(id: string) {
  const item = findEditable(id)
  if (item.type !== 'video' && item.type !== 'image') throw new Error('请选择时间线中的视频或图片片段。')
  return item
}

function linkedItems(item: TimelineItem) {
  return getLinkedAndAttachedItemIds(useItemsStore.getState().items, item.id).map(findEditable)
}

function preserveTransitions(before: ReturnType<typeof useTransitionsStore.getState>['transitions']) {
  const remaining = new Set(useTransitionsStore.getState().transitions.map(row => row.id))
  if (before.some(row => !remaining.has(row.id))) throw new Error('这个调整会移除现有转场，请先处理转场。')
}

function trim(edit: Extract<TimelineEdit, {op:'trim'}>, fps: number) {
  const item = findVisual(edit.id)
  const frames = Math.round(edit.seconds * fps)
  if (!Number.isSafeInteger(frames) || frames < 1 || frames >= item.durationInFrames) throw new Error('裁剪时长需在一帧与该片段长度之间。')
  const trimAction = edit.edge === 'start' ? trimItemStart : trimItemEnd
  const neighbors = linkedItems(item)
  const transitions = useTransitionsStore.getState().transitions
  const aligned = neighbors.filter(row => row.from === item.from && row.durationInFrames === item.durationInFrames)
  const delta = edit.edge === 'start' ? frames : -frames
  const edge = edit.edge === 'start' ? item.from + frames : endOf(item) - frames
  for (const row of neighbors.filter(row => !aligned.includes(row))) {
    const amount = edit.edge === 'start' ? edge - row.from : endOf(row) - edge
    if (amount >= row.durationInFrames) throw new Error(`本次裁剪会移除联动片段「${row.label}」，请先调整该片段。`)
    if (amount > 0) {
      trimAction(row.id, edit.edge === 'start' ? amount : -amount, {itemIds:[row.id]})
      const updated = findEditable(row.id)
      if ((edit.edge === 'start' ? updated.from : endOf(updated)) !== edge) throw new Error('联动片段无法裁到目标位置。')
    }
  }
  trimAction(item.id, delta, {itemIds:aligned.map(row => row.id)})
  const updated = findVisual(item.id)
  if (item.durationInFrames - updated.durationInFrames !== frames) throw new Error('片段或转场的可裁剪范围不足。')
  preserveTransitions(transitions)
  return `裁剪「${item.label}」${edit.edge === 'start' ? '开头' : '末尾'} ${seconds(frames,fps)} 秒`
}

function attachedClipId(item: TimelineItem) {
  if (item.type === 'subtitle' && item.source.type !== 'subtitle-import') return item.source.clipId
  if (item.type === 'text') return item.captionSource?.clipId
  return item.workbenchSticker?.clipId
}

function setClipSpeed(edit: Extract<TimelineEdit, {op:'speed'}>, fps: number) {
  const clip = findVisual(edit.id)
  if (clip.type !== 'video' || clip.workbenchSticker) throw new Error('请选择要变速的视频片段。')
  if (!Number.isFinite(edit.rate) || edit.rate < MIN_SPEED || edit.rate > MAX_SPEED) throw new Error('播放速度应在 0.1 至 16 倍之间。')
  const oldRate = clip.speed ?? 1
  if (Math.abs(edit.rate - oldRate) < 1e-9) return `「${clip.label}」已是 ${edit.rate} 倍速`

  const {items,tracks} = useItemsStore.getState()
  const transitions = useTransitionsStore.getState().transitions
  const linked = getLinkedItems(items,clip.id)
  const media = linked.filter((row): row is AudioItem | VideoItem => row.type === 'audio' || row.type === 'video')
  const synchronized = getSynchronizedLinkedItems(items,clip.id)
  const sourceWindow = (row: AudioItem | VideoItem) => {
    const sourceFps = row.sourceFps ?? fps
    const start = row.sourceStart ?? row.trimStart ?? row.offset ?? 0
    const end = row.sourceEnd ?? Math.min(row.sourceDuration ?? Infinity,
      start + timelineToSourceFrames(row.durationInFrames,row.speed ?? 1,fps,sourceFps))
    return {start,end,sourceFps}
  }
  const source = sourceWindow(clip)
  const sourceTimelineFrames = (source.end - source.start) / source.sourceFps * fps
  const duration = Math.max(1,Math.round(sourceTimelineFrames / edit.rate))
  if (sourceTimelineFrames <= 0 || !Number.isSafeInteger(clip.from + duration)) {
    throw new Error('片段太短或源素材范围无效，无法按该倍速调整。')
  }
  const shared = new Set(linked.map(row=>row.id))
  const mediaIds = new Set(media.map(row=>row.id))
  const overlays = items.filter(row=>!mediaIds.has(row.id) && (mediaIds.has(attachedClipId(row) ?? '') || shared.has(row.id)))
  for (const row of [...media,...overlays]) {
    findEditable(row.id)
    if (row.type === 'composition') throw new Error(`联动素材「${row.label}」是嵌套序列，请先在 FreeCut 中调整关联。`)
    if (row.from < clip.from || endOf(row) > endOf(clip)) throw new Error(`联动素材「${row.label}」跨越片段边界，请先分割该素材。`)
  }
  const ratio = duration / clip.durationInFrames
  const mappedInterval = (row: TimelineItem) => {
    const from = Math.min(clip.from + duration - 1,clip.from + Math.round((row.from - clip.from) * ratio))
    const end = Math.max(from + 1,clip.from + Math.round((endOf(row) - clip.from) * ratio))
    return {from,durationInFrames:end - from}
  }
  const linkedMediaIds = new Set(synchronized.filter(row=>mediaIds.has(row.id)).map(row=>row.id))
  const mediaChanges = media.map(row=>{
    const bounds = sourceWindow(row)
    const {from,durationInFrames} = mappedInterval(row)
    const speed = row.id === clip.id || linkedMediaIds.has(row.id) && bounds.sourceFps === source.sourceFps &&
      bounds.start === source.start && bounds.end === source.end ? edit.rate : (row.speed ?? 1) * edit.rate / oldRate
    if (bounds.end <= bounds.start || bounds.start < 0 || bounds.end > (row.sourceDuration ?? Infinity) ||
        !Number.isFinite(speed) || speed < MIN_SPEED || speed > MAX_SPEED) {
      throw new Error(`联动素材「${row.label}」无法同步到该倍速。`)
    }
    return {row,from,durationInFrames,speed,sourceStart:bounds.start,sourceEnd:bounds.end}
  })
  // Native rate stretch moves the primary track and natively synchronized audio tracks.
  // Keep the explicit source bounds and requested nominal rate across timeline-frame rounding.
  for (const {row,sourceStart,sourceEnd} of mediaChanges) {
    if (row.sourceStart == null || row.sourceEnd == null) updateItem(row.id,{sourceStart,sourceEnd})
  }
  const rippleTrackIds = new Set(resolveEffectiveTrackStates(tracks).filter(isTrackSyncLockActive).map(row=>row.id))
  for (const row of media) rippleTrackIds.add(row.trackId)
  rateStretchItemWithoutHistory(clip.id,clip.from,duration,edit.rate,{linkedMediaIds,rippleTrackIds})
  for (const {row,from,durationInFrames,speed} of mediaChanges) {
    const actual = findEditable(row.id)
    const stretch = durationInFrames / row.durationInFrames
    const fades = Object.fromEntries((['fadeIn','fadeOut','audioFadeIn','audioFadeOut'] as const)
      .flatMap(key=>row[key] ? [[key,row[key] * stretch]] : []))
    updateItem(row.id,{from,durationInFrames,speed,...fades})
    if (actual.durationInFrames !== durationInFrames) {
      useKeyframesStore.getState()._scaleKeyframesForItem(row.id,row.durationInFrames,durationInFrames)
    }
  }
  for (const row of overlays) {
    const {from,durationInFrames:span} = mappedInterval(row)
    const cues = row.type === 'subtitle' ? row.cues.map((cue,index)=>{
      const startSeconds = Math.min((span - 1) / fps,cue.startSeconds * ratio)
      const endSeconds = Math.min(span / fps,Math.max(startSeconds + 1 / fps,cue.endSeconds * ratio))
      const next = row.cues[index + 1]
      if (next && cue.endSeconds <= next.startSeconds && endSeconds > Math.min((span - 1) / fps,next.startSeconds * ratio) + 1e-9) {
        throw new Error(`「${row.label}」的连续字幕在此倍速下会重叠，请降低倍速或先调整字幕。`)
      }
      return {...cue,startSeconds,endSeconds}
    }) : undefined
    updateItem(row.id,{from,durationInFrames:span,...(cues && {cues})})
    useKeyframesStore.getState()._scaleKeyframesForItem(row.id,row.durationInFrames,span)
  }

  const beforeById = new Map(items.map(row=>[row.id,row]))
  const retimedIds = new Set([...mediaIds,...overlays.map(row=>row.id)])
  const nativeItems = useItemsStore.getState().itemById
  for (const row of items) {
    const ownerId = attachedClipId(row)
    const owner = ownerId && beforeById.get(ownerId)
    if (!owner || retimedIds.has(row.id)) continue
    const delta = nativeItems[owner.id]!.from - owner.from
    const offset = nativeItems[row.id]!.from - row.from
    if (offset && offset !== delta) throw new Error(`联动素材「${row.label}」无法随片段同步移动。`)
    if (delta && !offset) updateItem(row.id,{from:row.from + delta})
  }

  const after = useItemsStore.getState().items
  const afterById = useItemsStore.getState().itemById
  const bridgeStarts = new Map<string,number>()
  for (const transition of transitions) {
    const right = beforeById.get(transition.rightClipId)
    if (!linkedMediaIds.has(transition.leftClipId) || !right || right.from >= endOf(clip)) continue
    for (const id of getLinkedAndAttachedItemIds(items,right.id)) bridgeStarts.set(id,right.from)
    for (const row of items) if (attachedClipId(row) === right.id) bridgeStarts.set(row.id,right.from)
  }
  for (const row of items) {
    const parentId = row.transformParent?.parentItemId
    const parent = parentId && beforeById.get(parentId)
    if (!parent || retimedIds.has(row.id) && retimedIds.has(parent.id)) continue
    const current = afterById[row.id]!
    const parentAfter = afterById[parent.id]!
    if (current.from - row.from !== parentAfter.from - parent.from || current.durationInFrames !== row.durationInFrames ||
        parentAfter.durationInFrames !== parent.durationInFrames) {
      throw new Error(`变速会拆开「${row.label}」的位置绑定，请先在 FreeCut 中调整关联。`)
    }
  }
  const moved = after.filter(row=>row.from !== beforeById.get(row.id)!.from)
  if (moved.some(row=>!retimedIds.has(row.id) && beforeById.get(row.id)!.from < (bridgeStarts.get(row.id) ?? endOf(clip)))) {
    throw new Error('剪切点横跨一组已关联的片段，请先在 FreeCut 中调整关联范围。')
  }
  const touched = after.filter(row=>row.from !== beforeById.get(row.id)!.from || row.durationInFrames !== beforeById.get(row.id)!.durationInFrames)
  const overlap = (left:TimelineItem,right:TimelineItem) => Math.min(endOf(left),endOf(right)) - Math.max(left.from,right.from)
  for (const row of touched) {
    findEditable(row.id)
    if (row.from < 0 || after.some(other=>other.id !== row.id && other.trackId === row.trackId && overlap(row,other) > 0 &&
      overlap(row,other) > overlap(beforeById.get(row.id)!,beforeById.get(other.id)!))) {
      throw new Error(`变速会使「${row.label}」和同轨素材重叠或超出时间线。`)
    }
  }
  preserveTransitions(transitions)
  const remaining = new Map(useTransitionsStore.getState().transitions.map(row=>[row.id,row.durationInFrames]))
  if (transitions.some(row=>remaining.get(row.id) !== row.durationInFrames)) throw new Error('变速会改变已有转场时长，请先调整该转场。')
  const following = moved.filter(row=>row.type === 'video' || row.type === 'image' && !row.workbenchSticker && !shared.has(row.id)).length
  return `「${clip.label}」从 ${Number(oldRate.toFixed(3))} 倍调到 ${edit.rate} 倍，时长 ${seconds(clip.durationInFrames,fps)} → ${seconds(duration,fps)} 秒${following ? `，顺移 ${following} 个画面片段` : ''}`
}

function move(edit: Extract<TimelineEdit, {op:'move'}>) {
  const item = findVisual(edit.id)
  const anchor = findVisual(edit.anchor)
  if (anchor.id === item.id || anchor.trackId !== item.trackId) throw new Error('请指定同一视频轨上的两个不同片段。')
  const { items } = useItemsStore.getState()
  const lane = ordered(items.filter(row => row.trackId === item.trackId))
  const from = lane.indexOf(item), to = lane.indexOf(anchor)
  const first = Math.min(from,to), last = Math.max(from,to)
  const segment = lane.slice(first,last + 1)
  if (segment.some(row => row.type !== 'video' && row.type !== 'image') ||
      segment.some((row,index) => index > 0 && row.from < endOf(segment[index-1]!))) throw new Error('这段时间线含重叠或其他类型片段，请在 FreeCut 调整。')
  const arranged = segment.filter(row => row.id !== item.id)
  arranged.splice(arranged.indexOf(anchor) + Number(edit.placement === 'after'),0,item)
  const deltas = new Map<string,number>()
  let position = segment[0]!.from
  for (const [index,row] of arranged.entries()) {
    const delta = position - row.from
    position += row.durationInFrames + (index < segment.length - 1 ? segment[index+1]!.from - endOf(segment[index]!) : 0)
    if (!delta) continue
    for (const member of linkedItems(row)) {
      if (deltas.has(member.id) && deltas.get(member.id) !== delta) throw new Error('联动片段跨越多个目标，无法安全调整。')
      deltas.set(member.id,delta)
    }
  }
  const updates = items.flatMap(row => deltas.has(row.id) ? [{ id:row.id,from:row.from + deltas.get(row.id)! }] : [])
  if (!updates.length) return `「${item.label}」已在「${anchor.label}」${edit.placement === 'before' ? '前' : '后'}`
  const collides = updates.some(update => {
    const source = items.find(row => row.id === update.id)!
    return update.from < 0 || items.some(other => {
      if (source.id === other.id || source.trackId !== other.trackId) return false
      const otherFrom = other.from + (deltas.get(other.id) || 0)
      const overlaps = (left: number,right: number) => left < right + other.durationInFrames && right < left + source.durationInFrames
      return overlaps(update.from,otherFrom) && (deltas.get(source.id) !== deltas.get(other.id) || !overlaps(source.from,other.from))
    })
  })
  if (collides) throw new Error('调整会使片段和同轨素材重叠，请先处理这些素材。')
  const transitions = useTransitionsStore.getState().transitions
  moveItems(updates)
  preserveTransitions(transitions)
  return `把「${item.label}」移到「${anchor.label}」${edit.placement === 'before' ? '前' : '后'}`
}

function replaceCaption(edit: Extract<TimelineEdit, {op:'caption'}>) {
  const item = findEditable(edit.id)
  const text = edit.text
  if (!text.trim() || text.length > 500) throw new Error('字幕文字应在 1 至 500 字之间。')
  if (item.type === 'subtitle') {
    const index = (edit.cue ?? (item.cues.length === 1 ? 1 : 0)) - 1
    if (!Number.isInteger(index) || !item.cues[index]) throw new Error('请指定这个字幕片段里的第几条字幕。')
    updateItem(item.id, { cues:item.cues.map((row,i) => i === index ? { ...row,text } : row) })
  } else if (item.type === 'text' && item.textRole === 'caption' && (edit.cue == null || edit.cue === 1)) {
    updateItem(item.id, { text })
  } else throw new Error('目标不是可编辑的字幕。')
  return `将「${item.label}」的字幕改为「${text}」`
}

function translateCaptions(rows: CaptionTranslation[]) {
  const targets = new Map<string,Map<string,CaptionTranslation>>()
  for (const row of rows) {
    const cues = targets.get(row.id) ?? new Map()
    const key = row.cueId || ''
    if (cues.has(key)) throw new Error('字幕预览存在重复条目。')
    cues.set(key,row)
    targets.set(row.id,cues)
  }
  let changed = 0
  for (const [id,requests] of targets) {
    const item = findEditable(id)
    const rewrite = <T extends CaptionText>(value:T,key:string,type:CaptionAddress['type']):T => {
      const row = requests.get(key)
      if (!row) return value
      requests.delete(key)
      if (row.type !== type || row.expected !== value.text || row.source !== originalText(value) || !row.text.trim()) {
        throw new Error('字幕原文已变化，请重新准备译文。')
      }
      if (row.text === value.text) return value
      changed++
      return {...value,text:row.text,workbenchCaptionTranslation:{source:row.source,rendered:row.text}}
    }
    const before = changed
    if (item.type === 'subtitle') {
      const cues = item.cues.map(cue=>rewrite(cue,cue.id,'subtitle'))
      if (changed !== before) updateItem(id,{cues})
    } else if (item.type === 'text' && item.textRole === 'caption' && !item.textSpans?.length) {
      const {text,workbenchCaptionTranslation} = rewrite(item,'','text')
      if (changed !== before) updateItem(id,{text,workbenchCaptionTranslation})
    } else if ((item.type === 'audio' || item.type === 'video') && item.transcriptCaptions?.enabled && !item.isReversed) {
      const transcriptCaptions = {...item.transcriptCaptions,cues:item.transcriptCaptions.cues.map(cue=>rewrite(cue,cue.id,'transcript'))}
      if (changed !== before) updateItem(id,{transcriptCaptions})
    }
    if (requests.size) throw new Error('当前时间线找不到对应的字幕。')
  }
  return changed ? `更新 ${changed} 条字幕文字` : '原字幕已与译文一致'
}

function captionTrack(item: TimelineItem, startFrame: number, endFrame: number) {
  const {tracks,items} = useItemsStore.getState()
  const effective = resolveEffectiveTrackStates(tracks)
  const visualTrack = effective.find(row=>row.id === item.trackId)!
  const existing = findCompatibleCaptionTrack(effective.filter(row=>/^字幕(?: \d+)?$/.test(row.name) &&
    row.order < visualTrack.order && row.parentTrackId === visualTrack.parentTrackId && Boolean(row.solo) === Boolean(visualTrack.solo)),
    items,startFrame,endFrame)
  const count = tracks.filter(row=>/^字幕(?: \d+)?$/.test(row.name)).length
  const track = existing || {...buildCaptionTrackAbove(tracks,visualTrack.order),
    id:crypto.randomUUID(),name:count ? `字幕 ${count + 1}` : '字幕',solo:visualTrack.solo,parentTrackId:visualTrack.parentTrackId}
  return {track,tracks:existing ? tracks : [...tracks,track]}
}

function captionCanvasSize() {
  const {activeCompositionId} = useCompositionNavigationStore.getState()
  const metadata = useCompositionsStore.getState().compositions.find(row=>row.id === activeCompositionId) || captureSnapshot().projectMetadata
  return {canvasWidth:metadata?.width ?? 1920,canvasHeight:metadata?.height ?? 1080}
}

function captionLink(item: TimelineItem) {
  const linkedGroupId = item.linkedGroupId || crypto.randomUUID()
  if (!item.linkedGroupId) {
    const members = getLinkedItems(useItemsStore.getState().items,item.id).map(member=>findEditable(member.id))
    for (const member of members) updateItem(member.id,{linkedGroupId})
  }
  return linkedGroupId
}

function adjustCaptionLayout(edit: CaptionLayout, fps: number) {
  const {items,tracks,itemById} = useItemsStore.getState()
  const {timing,vertical} = edit
  const {canvasHeight} = captionCanvasSize()
  const timelineEnd = items.reduce((end,item)=>item.type === 'subtitle' || item.type === 'text' && item.textRole === 'caption'
    ? end : Math.max(end,endOf(item)),0) || Math.max(0,...items.map(endOf))
  const shift = timing?.kind === 'shift' ? Math.sign(timing.seconds) * Math.round(Math.abs(timing.seconds) * fps) : 0
  if (timing?.kind === 'shift' && !shift) throw new Error('字幕移动量小于一帧，请输入更长时间。')
  if (timing?.kind === 'range' && edit.rows.length !== 1) throw new Error('设置起止时间时须指定一条字幕。')
  const targets = new Map<string,Map<string,CaptionLayout['rows'][number]>>()
  for (const row of edit.rows) {
    const entries = targets.get(row.id) ?? new Map()
    const key = row.cueId || ''
    if (entries.has(key)) throw new Error('字幕调整含有重复条目。')
    entries.set(key,row)
    targets.set(row.id,entries)
  }
  const changedItems = new Map<string, (TextItem | SubtitleSegmentItem)[]>()
  const materialized: {owner:AudioItem | VideoItem; ids:Set<string>; segment:SubtitleSegmentItem}[] = []
  let timeChanges = 0, positionChanges = 0
  const side = vertical === 'top' ? -1 : vertical === 'bottom' ? 1 : 0
  const moveTransform = (item:TextItem | SubtitleSegmentItem) => {
    const height = item.transform?.height ?? canvasHeight * 0.16
    const y = Math.round(side * Math.max(0,canvasHeight * 0.4 - height / 2))
    return !vertical || (item.transform?.y ?? 0) === y ? item.transform : {...item.transform,y}
  }
  const near = (a:number,b:number) => Math.abs(a - b) < 1e-6
  const overlaps = (a:number,b:number,c:number,d:number) => b - c > 1e-6 && d - a > 1e-6
  const rounded = (frame:number) => near(frame,Math.round(frame)) ? Math.round(frame) : frame

  function adjust(start:number,end:number,row:CaptionLayout['rows'][number] | undefined,positionChanged:boolean) {
    if (!row) return {start,end,moved:false,placed:false}
    let nextStart = start, nextEnd = end
    const owner = row.clipId ? itemById[row.clipId] : undefined
    if (row.clipId && !owner) throw new Error('字幕所属片段已变化，请重新预览。')
    const clip = timing?.kind === 'range' && !timing.clipId ? undefined : owner
    if (timing?.kind === 'shift') {
      nextStart += shift
      nextEnd += shift
    } else if (timing?.kind === 'range') {
      if (timing.clipId && timing.clipId !== row.clipId) throw new Error('目标字幕已不在指定片段中。')
      const origin = timing.clipId && clip ? clip.from : 0
      nextStart = origin + Math.round(timing.start * fps)
      nextEnd = origin + Math.round(timing.end * fps)
    }
    const moved = !near(nextStart,start) || !near(nextEnd,end)
    if (moved && (nextStart < (clip?.from ?? 0) - 1e-6 ||
      nextEnd > (clip ? endOf(clip) : timelineEnd) + 1e-6 || Math.ceil(rounded(nextEnd)) <= Math.ceil(rounded(nextStart)))) {
      throw new Error(clip ? '字幕调整后超出所选片段，或不到一帧。请缩小偏移或更改起止时间。'
        : '字幕调整后超出当前时间线，或不到一帧。请缩小偏移或更改起止时间。')
    }
    if (moved) timeChanges++
    if (positionChanged) positionChanges++
    return {start:rounded(nextStart),end:rounded(nextEnd),moved,placed:positionChanged}
  }

  for (const [id,entries] of targets) {
    const item = findEditable(id)
    const text = item.type === 'text' && item.textRole === 'caption' ? item : undefined
    const owner = item.type === 'video' || item.type === 'audio' ? item : undefined
    const segment = item.type === 'subtitle' ? item : owner && visibleTranscriptSegment(owner,fps)
    const caption = text || segment
    if (!caption) throw new Error('目标字幕已变化，请重新预览。')
    const transform = moveTransform(caption)
    const placed = transform !== caption.transform
    const animation = useKeyframesStore.getState().getKeyframesForItem(id)
    if (!owner && placed && (caption.transformParent || caption.motionModifiers?.length || caption.motionLayers?.length ||
        animation?.properties.some(prop=>prop.property === 'y') || animation?.vectorProperties?.some(prop=>prop.property === 'position'))) {
      throw new Error(`「${caption.label}」的位置受父级或关键帧控制，请在 FreeCut 调整。`)
    }
    if (text) {
      const row = entries.get('')
      if (entries.size !== 1 || row?.type !== 'text') throw new Error('目标文字字幕已变化，请重新预览。')
      const next = adjust(text.from,endOf(text),row,placed)
      if (next.moved || next.placed) changedItems.set(id,[{...text,from:next.start,durationInFrames:next.end - next.start,transform}])
      continue
    }
    if (!segment) throw new Error('目标字幕已变化，请重新预览。')
    const cached = owner && new Map(owner.transcriptCaptions!.cues.map(cue=>[cue.id,cue]))
    const cues = segment.cues.map(cue=>{
      const row = entries.get(cue.id)
      if (row && row.type !== (owner ? 'transcript' : 'subtitle')) throw new Error('目标字幕格式已变化，请重新预览。')
      entries.delete(cue.id)
      const beforeStart = Math.max(segment.from,rounded(segment.from + cue.startSeconds * fps))
      const beforeEnd = Math.min(endOf(segment),rounded(segment.from + cue.endSeconds * fps))
      const next = adjust(beforeStart,beforeEnd,row,placed && Boolean(row))
      return {...next,cue:{...cue,...(cached && {workbenchCaptionTranslation:cached.get(cue.id)?.workbenchCaptionTranslation})},beforeStart,beforeEnd}
    })
    if (entries.size) throw new Error('当前剪辑稿找不到指定字幕。')
    if (!cues.some(row=>row.moved || row.placed)) continue
    for (const [index,row] of cues.entries()) {
      if (row.end <= row.start) throw new Error('字幕片段含有裁切范围外的条目，请先在 FreeCut 检查。')
      if (cues.slice(0,index).some(other=>overlaps(row.start,row.end,other.start,other.end) &&
          (row.placed !== other.placed || !overlaps(row.beforeStart,row.beforeEnd,other.beforeStart,other.beforeEnd)))) {
        throw new Error('字幕调整会与同一字幕片段内的其他字幕重叠。请修改时间或选择整段字幕。')
      }
    }
    const assigned = cues.filter(row=>!owner || row.moved || row.placed).sort((a,b)=>a.start - b.start)
    const batches: (typeof assigned)[] = []
    for (const row of assigned) {
      const prior = batches.at(-1)
      if (prior?.[0]?.placed === row.placed) prior.push(row)
      else batches.push([row])
    }
    const preserveEnvelope = !owner && batches.length === 1
    const animated = animation?.properties.length || animation?.vectorProperties?.length || segment.motionModifiers?.length ||
      segment.motionLayers?.length || Boolean(segment.fadeIn || segment.fadeOut)
    const native = batches.map(batch=>{
      const cueStart = Math.floor(batch[0]!.start)
      const cueEnd = Math.ceil(Math.max(...batch.map(row=>row.end)))
      const from = preserveEnvelope ? Math.min(segment.from,cueStart) : cueStart
      const end = preserveEnvelope ? Math.max(endOf(segment),cueEnd) : cueEnd
      if (!owner && animated && (from !== segment.from || end !== endOf(segment) || batches.length > 1)) {
        throw new Error('这组字幕带有淡入淡出或动画。请在字幕片段范围内调整时间，或统一移动整组字幕的位置。')
      }
      if (batches.length > 1 && (segment.transformParent || items.some(item=>item.transformParent?.parentItemId === id))) {
        throw new Error('这组字幕带有父级绑定，请调整组内全部字幕的位置。')
      }
      return {...segment,from,durationInFrames:end - from,transform:batch[0]!.placed ? transform : segment.transform,
        cues:batch.map(row=>preserveEnvelope && from === segment.from && !row.moved ? row.cue
          : {...row.cue,startSeconds:(row.start - from) / fps,endSeconds:(row.end - from) / fps})}
    })
    if (owner) {
      for (const [index,generated] of native.entries()) materialized.push({owner,
        ids:new Set(batches[index]!.map(row=>row.cue.id)),segment:{ ...generated,id:crypto.randomUUID() }})
    } else {
      const preserve = batches.findIndex(batch=>batch.every(row=>!row.placed))
      changedItems.set(id,native.map((row,index)=>({...row,id:index === Math.max(0,preserve) ? id : crypto.randomUUID()})))
    }
  }

  for (const [id,parts] of changedItems) {
    const original = itemById[id]!
    for (const after of parts) {
      const collision = items.some(other=>other.id !== id && other.trackId === after.trackId &&
        !overlaps(original.from,endOf(original),other.from,endOf(other)) &&
        (changedItems.get(other.id) || [other]).some(entry=>overlaps(after.from,endOf(after),entry.from,endOf(entry))))
      if (collision) throw new Error('字幕调整会与同一轨道上的其他片段重叠，请更改时间范围。')
    }
  }
  for (const [id,parts] of changedItems) {
    const {from,durationInFrames,transform,...rest} = parts.find(part=>part.id === id)!
    updateItem(id,{from,durationInFrames,transform,...('cues' in rest && {cues:rest.cues})})
    addItemsOnNewTracks(parts.filter(part=>part.id !== id),tracks)
  }
  for (const {owner,ids,segment} of materialized) {
    const current = findEditable(owner.id) as AudioItem | VideoItem
    const transcript = current.transcriptCaptions!
    const active = resolveEffectiveTrackStates(useItemsStore.getState().tracks)
    const lane = active.filter(track=>track.visible !== false && (!active.some(row=>row.solo) || track.solo))
      .sort((a,b)=>a.order - b.order)[0]
    const {track,tracks:nextTracks} = captionTrack({...owner,trackId:lane?.id ?? owner.trackId},segment.from,endOf(segment))
    const linkedGroupId = captionLink(current)
    addItemsOnNewTracks([{...segment,trackId:track.id,linkedGroupId}],nextTracks)
    updateItem(owner.id,{transcriptCaptions:{...transcript,workbenchLayoutEdited:true,cues:transcript.cues.filter(cue=>!ids.has(cue.id))}})
  }
  const summary = []
  if (timeChanges && timing?.kind === 'shift') summary.push(`将 ${timeChanges} 条字幕${shift < 0 ? '提前' : '延后'} ${seconds(Math.abs(shift),fps)} 秒`)
  if (timeChanges && timing?.kind === 'range') {
    summary.push(`将字幕调整到${timing.clipId ? '片段内' : '时间线'} ${seconds(Math.round(timing.start * fps),fps)}–${seconds(Math.round(timing.end * fps),fps)} 秒`)
  }
  if (positionChanges && vertical) summary.push(`把 ${positionChanges} 条字幕移到画面${{top:'顶部',middle:'中央',bottom:'底部'}[vertical]}`)
  return summary.length ? summary : ['字幕已在指定的时间和位置']
}

function addCaption(edit: Extract<TimelineEdit, {op:'addCaption'}>, fps: number) {
  const item = findVisual(edit.id)
  const text = edit.text
  if (!text.trim() || text.length > 500) throw new Error('字幕文字应在 1 至 500 字之间。')
  const start = Math.round((edit.start ?? 0) * fps)
  const end = edit.end === undefined ? item.durationInFrames : Math.round(edit.end * fps)
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || end > item.durationInFrames || end <= start) {
    throw new Error(`「${item.label}」长 ${seconds(item.durationInFrames,fps)} 秒。请指定片段内至少一帧的字幕区间。`)
  }
  const startFrame = item.from + start, endFrame = item.from + end
  const {track,tracks} = captionTrack(item,startFrame,endFrame)
  const caption = buildSubtitleSegmentForClip({
    trackId:track.id, clip:{...item,type:'video',sourceStart:0,sourceEnd:item.durationInFrames,
      sourceDuration:item.durationInFrames,sourceFps:fps,trimStart:0,trimEnd:0,speed:1,isReversed:false},
    ...captionCanvasSize(),timelineFps:fps,
    source:{type:'subtitle-import',format:'srt',fileName:'剪辑助手',importedAt:Date.now()},
    label:item.label + ' · 字幕',
    cues:[{id:crypto.randomUUID(),startSeconds:start / fps,endSeconds:end / fps,text}],
  })
  if (!caption) throw new Error('FreeCut 无法在指定区间添加字幕。')
  const {cues:[cue]} = caption
  if (!cue) throw new Error('字幕区间内没有有效文字。')
  addItemsOnNewTracks([{...caption,linkedGroupId:captionLink(item),from:startFrame,durationInFrames:end-start,
    cues:[{...cue,startSeconds:0,endSeconds:(end-start) / fps}]}],tracks)
  return `为「${item.label}」的 ${seconds(start,fps)}–${seconds(end,fps)} 秒添加字幕「${text}」`
}

function addSpeechCaptions(clips: SpeechCaptionClip[], fps: number) {
  const size = captionCanvasSize()
  return clips.map(({id,mediaId,sourceFps,cues})=>{
    const clip = findVisual(id)
    if (clip.type !== 'video' || clip.mediaId !== mediaId || clip.isReversed) throw new Error('原视频已变化，请重新准备字幕。')
    if (hasSpeechCaptions(clip,useItemsStore.getState().items)) throw new Error(`「${clip.label}」已有字幕，请先在时间线上调整。`)
    if (cues.some(({start,end,text,sourceText})=>!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start ||
      !text.trim() || text.length > (sourceText === undefined ? 500 : 3000) || sourceText !== undefined && !sourceText.trim())) {
      throw new Error('字幕区间或文字无效。')
    }
    const entries = cues.map(({start,end,text,sourceText})=>({id:crypto.randomUUID(),startSeconds:start,endSeconds:end,text,sourceText}))
    const sources = new Map<string,string | undefined>(entries.map(cue=>[cue.id,cue.sourceText]))
    const caption = buildSubtitleSegmentForClip({trackId:clip.trackId,clip:speechCaptionSource(clip,fps,sourceFps),timelineFps:fps,...size,
      source:{type:'transcript',mediaId,clipId:id},label:clip.label + ' · 自动字幕',
      cues:entries,
    })
    if (!caption) throw new Error(`「${clip.label}」当前区间没有可显示的字幕。`)
    for (const cue of caption.cues) {
      const source = sources.get(cue.id)
      if (source !== undefined) cue.workbenchCaptionTranslation = {source,rendered:cue.text}
    }
    const {track,tracks} = captionTrack(clip,caption.from,endOf(caption))
    addItemsOnNewTracks([{...caption,trackId:track.id,linkedGroupId:captionLink(clip)}],tracks)
    return `为「${clip.label}」添加 ${caption.cues.length} 条自动字幕`
  })
}

function setVisualEffect(edit: Extract<TimelineEdit, {op:'effect'}>) {
  const item = findVisual(edit.id)
  const config = effects[edit.effect]
  const param = config?.definition.params[config.key]
  if (!config || param?.type !== 'number' || !Number.isFinite(edit.value) || edit.value < (param.min ?? -Infinity) || edit.value > (param.max ?? Infinity)) {
    throw new Error('画面特效数值超出 FreeCut 支持的范围。')
  }
  const matching = item.effects?.filter(row=>row.enabled && row.effect.gpuEffectType === config.definition.id) || []
  if (matching.length > 1) throw new Error(`「${item.label}」有多个已启用的${config.name}效果，请先在 FreeCut 选择要调整的效果。`)
  const active = matching[0]
  const previous = active?.effect.params[config.key] ?? (!active && edit.effect === 'blur' ? 0 : param.default)
  const describe = (value: number | boolean | string) => typeof value !== 'number' ? String(value)
    : edit.effect === 'blur' ? `${value} px` : `${Number((value * 100).toFixed(2))}%`
  if (active) {
    const key = buildEffectAnimatableProperty(config.definition.id,active.id,config.key)
    if (useKeyframesStore.getState().keyframes.some(row=>row.itemId === item.id &&
        row.properties.some(entry=>entry.property === key && entry.keyframes.length))) {
      throw new Error(`「${item.label}」的${config.name}已有关键帧，请先在 FreeCut 调整动画。`)
    }
  }
  if (previous === edit.value) return `「${item.label}」的${config.name}已是 ${describe(edit.value)}`
  if (active) {
    updateEffect(item.id,active.id,{effect:{...active.effect,params:{...active.effect.params,[config.key]:edit.value}}})
  } else addEffect(item.id,{type:'gpu-effect',gpuEffectType:config.definition.id,params:{[config.key]:edit.value}})
  return `将「${item.label}」的${config.name}从 ${describe(previous)} 调到 ${describe(edit.value)}`
}

function editTransition(edit: Extract<TimelineEdit, {op:'transition' | 'updateTransition' | 'removeTransition'}>, fps: number) {
  const left = findEditable(edit.left), right = findEditable(edit.right)
  const atCut = () => useTransitionsStore.getState().transitions.find(row=>row.leftClipId === left.id && row.rightClipId === right.id)
  const current = atCut()
  const eligible = (item: TimelineItem) => item.type === 'video' || item.type === 'image' || item.type === 'composition'
  if (!eligible(left) || !eligible(right) || left.trackId !== right.trackId || left.id === right.id ||
      !current && !areFramesAligned(endOf(left),right.from)) {
    throw new Error('请指定同一视频轨上前后相接的两个片段。')
  }
  const cut = `「${left.label}」与「${right.label}」之间`
  const summary = (row: NonNullable<typeof current>) => `${seconds(row.durationInFrames,fps)} 秒${transitionLabel(row.presentation)}转场`
  if (edit.op === 'removeTransition') {
    if (!current) return `${cut}已是直接切换`
    removeTransition(current.id)
    if (atCut()) throw new Error('FreeCut 没有移除该转场。')
    return `移除${cut}的${summary(current)}，改为直接切换`
  }
  const frames = edit.seconds === undefined ? undefined : Math.round(edit.seconds * fps)
  if (frames !== undefined && (!Number.isSafeInteger(frames) || frames < 1)) throw new Error('转场时长须至少达到一帧。')
  const definition = edit.style === undefined ? undefined : transitionRegistry.getDefinition(edit.style)
  if (edit.style !== undefined && !definition) throw new Error('请选择当前 FreeCut 转场目录中的样式。')
  if (edit.op === 'transition') {
    if (current) throw new Error('这个剪切点已有转场。请指定要修改的样式或时长。')
    if (!definition || !addTransition(left.id,right.id,'crossfade',frames,definition.id,definition.directions?.[0])) {
      throw new Error('这个剪切点的两侧素材没有足够的转场余量。')
    }
    const added = atCut()
    if (!added || frames !== undefined && added.durationInFrames !== frames) throw new Error('两侧素材无法提供指定的转场时长，请缩短后重试。')
    return `在${cut}添加 ${summary(added)}`
  }
  if (!current) throw new Error('这个剪切点还没有转场。请先添加转场。')
  const presentation = definition?.id || current.presentation
  const durationInFrames = frames ?? current.durationInFrames
  if (presentation === current.presentation && durationInFrames === current.durationInFrames) return `${cut}已是 ${summary(current)}`
  updateTransition(current.id, {durationInFrames,
    ...(definition && presentation !== current.presentation && {presentation,direction:definition.directions?.[0],presetId:undefined,properties:undefined}),
  })
  const updated = atCut()
  if (!updated || updated.id !== current.id || updated.durationInFrames !== durationInFrames || updated.presentation !== presentation) {
    throw new Error('两侧素材无法提供指定的转场时长，请缩短后重试。')
  }
  return `将${cut}的${summary(current)}改为 ${summary(updated)}`
}

function mixAudioTrack(edit: Extract<TimelineEdit, {op:'gain' | 'audioMute'}>) {
  const tracks = useItemsStore.getState().tracks
  const track = resolveEffectiveTrackStates(tracks).find(row=>row.id === edit.id && row.kind === 'audio')
  if (!track || track.locked) throw new Error('请指定当前时间线中未锁定的音轨。')
  if (edit.op === 'audioMute') {
    if (!workbenchCanvasInfo().resizable) throw new Error('请在主时间线或独立序列中调整声音。')
    const original = tracks.find(row=>row.id === track.id)!
    const mutedGroup = original.parentTrackId && tracks.some(row=>row.id === original.parentTrackId && row.isGroup && row.muted)
    if (!edit.muted && mutedGroup) throw new Error('该音轨所在分组已静音。请先在 FreeCut 取消分组静音。')
    const state = edit.muted ? '静音' : '恢复声音'
    if (Boolean(original.muted) === edit.muted) return edit.muted ? `「${track.name}」音轨已静音` : `「${track.name}」音轨未静音`
    setTracks(tracks.map(row=>row.id === track.id ? {...row,muted:edit.muted} : row))
    return soundSequenceChanges(`将「${track.name}」音轨${state}`)
  }
  if (!Number.isFinite(edit.db) || edit.db < -60 || edit.db > 12) throw new Error('音轨音量应在 -60 至 +12 dB 之间。')
  if ((track.volume ?? 0) === edit.db) return `「${track.name}」音轨音量已是 ${edit.db} dB`
  setTracks(tracks.map(row=>row.id === track.id ? {...row,volume:edit.db} : row))
  return soundSequenceChanges(`将「${track.name}」音轨音量从 ${track.volume ?? 0} dB 调到 ${edit.db} dB`)
}

export const deliverySequencePrefix = 'workbench-delivery-'

function variantSequence(id:string,name:string,after:TimelinePlayback['after'],sequenceId:string | null) {
  const byId = new Map(after.compositions.map(row=>[row.id,row]))
  const nested = new Map<string,SubComposition>()
  function remap(items:TimelineItem[]):TimelineItem[] {
    return items.map(item=>{
      if (!('compositionId' in item) || !item.compositionId) return item
      const source = byId.get(item.compositionId)
      if (!source) throw new Error(`「${item.label}」的嵌套序列无法读取。`)
      let copy = nested.get(source.id)
      if (!copy) {
        copy = {...structuredClone(source),id:`${id}-nested-${nested.size + 1}`}
        nested.set(source.id,copy)
        copy.items = remap(copy.items)
      }
      return {...item,compositionId:copy.id}
    })
  }
  const size = (sequenceId && byId.get(sequenceId)) || after.projectMetadata
  if (!size) throw new Error('无法读取源序列的画幅。')
  const sequence:SubComposition = structuredClone({
    id,name,editorKind:'sequence',items:after.items,tracks:after.tracks,transitions:after.transitions,keyframes:after.keyframes,
    fps:after.fps,width:size.width,height:size.height,backgroundColor:size.backgroundColor,
    durationInFrames:after.items.reduce((end,item)=>Math.max(end,endOf(item)),0),
    busAudioEq:after.busAudioEq,markers:after.markers,inPoint:after.inPoint,outPoint:after.outPoint,
  })
  sequence.items = remap(sequence.items)
  return {sequence,nested:[...nested.values()]}
}

export function createWorkbenchDeliveryVariants(expected:string,edit:DeliveryVariantsEdit,requestId:string,preview:boolean,
  capture?: (before:TimelinePlayback['before'],variants:NonNullable<TimelinePlayback['deliveryVariants']>)=>void) {
  if (expected !== workbenchTimelineRevision()) throw new Error('源序列已变化，请重新生成交付预览。')
  if (!workbenchCanvasInfo().resizable) throw new Error('请返回主时间线或独立序列，再创建交付版本。')
  const before = captureSnapshot()
  if (!before.items.length) throw new Error('当前序列没有可用于交付的片段。')
  const sequenceId = useCompositionNavigationStore.getState().activeCompositionId
  const names = new Set(before.compositions.map(row=>row.name))
  const created = edit.variants.map(({name:label,ratio},index)=>{
    let name = label
    for (let suffix = 2; names.has(name); suffix++) name = `${label} (${suffix})`
    names.add(name)
    let after = before
    const {changes} = editWorkbenchTimeline(expected,[{op:'reframe',ratio,mode:edit.mode,anchor:edit.anchor,deliveryCopy:true,
      ...(edit.subjects && {subjects:edit.subjects})}],
      true,(_before,snapshot)=>{ after = snapshot })
    const copy = variantSequence(`${deliverySequencePrefix}${requestId}-${index+1}`,name,after,sequenceId)
    const {width,height} = copy.sequence
    const detail = changes.filter(text=>!text.startsWith('将当前序列画幅改为')).join('。')
    return {...copy,after,description:`「${name}」 ${width} × ${height}${detail ? ' · '+detail : ''}`}
  })
  if (preview) {
    capture?.(before,created.map(({sequence,after})=>({name:sequence.name,after})))
  } else {
    execute('剪辑助手',()=>{
      const {addComposition} = useCompositionsStore.getState()
      for (const row of created) {
        for (const child of row.nested) addComposition(child)
        addComposition(row.sequence)
      }
      useSequencesStore.getState().setTopLevelSequenceIds([...before.topLevelSequenceIds,...created.map(row=>row.sequence.id)])
    },{count:created.length})
    useTimelineSettingsStore.getState().markDirty()
  }
  return {changes:created.map(row=>row.description),changed:true,sequenceIds:created.map(row=>row.sequence.id)}
}

export function editWorkbenchTimeline(expected: string, edits: TimelineEdit[], preview = false,
  capturePlayback?: (before: TimelinePlayback['before'], after: TimelinePlayback['after']) => void,
  mediaAssets?: ReadonlyMap<string,MediaMetadata>) {
  if (expected !== workbenchTimelineRevision()) throw new Error('时间线已更新，请在最新版本上重新发送指令。')
  const musicEdit = edits.find(edit=>edit.op === 'syncMusicCuts')
  if (musicEdit && edits.length !== 1) throw new Error('请单独预览和应用配乐卡点。')
  const before = captureSnapshot()
  const { undoStack, redoStack, canUndo, canRedo } = useTimelineCommandStore.getState()
  const { isDirty, dirtyRevision, fps } = useTimelineSettingsStore.getState()
  const history = { undoStack,redoStack,canUndo,canRedo }
  let committed = false
  setWorkbenchTimelinePreview(true)
  try {
    const music = musicEdit && syncWorkbenchMusicCuts(musicEdit,fps)
    const changes = music ? music.changes : edits.flatMap(edit => {
      switch (edit.op) {
        case 'trim': return trim(edit,fps)
        case 'speed': return setClipSpeed(edit,fps)
        case 'move': return move(edit)
        case 'caption': return replaceCaption(edit)
        case 'addCaption': return addCaption(edit,fps)
        case 'speechCaptions': return addSpeechCaptions(edit.clips,fps)
        case 'translatedCaptions': return translateCaptions(edit.rows)
        case 'captionLayout': return adjustCaptionLayout(edit,fps)
        case 'reframe': return applyWorkbenchFrame(edit)
        case 'addSticker':
        case 'updateSticker':
        case 'removeSticker': return applyWorkbenchSticker(edit,mediaAssets)
        case 'insertClips':
        case 'insertContinuation':
        case 'replaceClip':
        case 'removeClip':
        case 'splitClip': return applyWorkbenchClip(edit,mediaAssets)
        case 'effect': return setVisualEffect(edit)
        case 'addMusic': return addWorkbenchMusic(edit,mediaAssets)
        case 'audioFades': return editWorkbenchAudioFades(edit,fps)
        case 'transition':
        case 'updateTransition':
        case 'removeTransition': return editTransition(edit,fps)
        case 'gain':
        case 'audioMute': return mixAudioTrack(edit)
        default: throw new Error('剪辑操作不受支持。')
      }
    })
    const after = captureSnapshot()
    const changed = music ? music.changed : !snapshotsEqual(before,after)
    if (preview && changed) capturePlayback?.(structuredClone(before),structuredClone(after))
    if (!preview && changed) {
      useTimelineCommandStore.setState(history)
      useTimelineCommandStore.getState().addUndoEntry({type:'剪辑助手',payload:{count:edits.length}},
        {...before,tracks:structuredClone(before.tracks)})
      committed = true
    }
    return {changes,changed}
  } finally {
    try {
      if (!committed) {
        restoreSnapshot(before)
        useTimelineCommandStore.setState(history)
        useTimelineSettingsStore.setState({isDirty,dirtyRevision})
      }
    } finally {
      setWorkbenchTimelinePreview(false)
      if (committed) useTimelineSettingsStore.getState().markDirty()
    }
  }
}
