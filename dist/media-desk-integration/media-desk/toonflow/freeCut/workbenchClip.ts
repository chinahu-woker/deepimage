import { buildCaptionTrackAbove, buildSubtitleSegmentForClip, type CaptionTextItemTemplate } from '@/features/media-library/utils/caption-items'
import { getMediaType } from '@/features/media-library/utils/validation'
import { addItemsOnNewTracks, moveItems, removeItems, updateItem } from '@/features/timeline/stores/actions/item-actions'
import { removeTransition } from '@/features/timeline/stores/actions/transition-actions'
import { isInTransitionOverlap } from '@/features/timeline/stores/actions/edit/shared'
import { applySplitBookkeeping, type SplitResultEntry } from '@/features/timeline/stores/actions/split-bookkeeping'
import { useItemsStore } from '@/features/timeline/stores/items-store'
import { useKeyframesStore } from '@/features/timeline/stores/keyframes-store'
import { useTransitionsStore } from '@/features/timeline/stores/transitions-store'
import { createClassicTrack } from '@/features/timeline/utils/classic-tracks'
import { resolveEffectiveTrackStates } from '@/features/timeline/utils/group-utils'
import { cloneVolumeKeyframes, makeGeneratedAudioItem } from '@/features/timeline/utils/legacy-av-track-repair'
import { getLinkedAndAttachedItemIds, getLinkedItems } from '@/features/timeline/utils/linked-items'
import { buildMediaTimelineItem } from '@/features/timeline/utils/media-timeline-item-builder'
import { timelineToSourceFrames } from '@/features/timeline/utils/source-calculations'
import { isTrackSyncLockActive } from '@/features/timeline/utils/track-sync-lock'
import { canAddTransition } from '@/features/timeline/utils/transition-utils'
import type { MediaMetadata } from '@/types/storage'
import type { ImageItem, TimelineItem, TimelineTrack, VideoItem } from '@/types/timeline'
import { workbenchCanvasInfo, workbenchFrameTargets } from './workbenchFrame'
import type { WorkbenchMediaReference } from './workbenchMedia'

export type ClipEdit =
  | {op:'insertClips';placement:'start' | 'end' | 'before' | 'after';anchorId?:string;assets:WorkbenchMediaReference[]}
  | {op:'insertContinuation';id:string;edge:'before' | 'after';seconds:number;asset:WorkbenchMediaReference}
  | {op:'replaceClip';id:string;asset:WorkbenchMediaReference;sourceStart?:number}
  | {op:'removeClip';id:string;closeGap?:true}
  | {op:'splitClip';id:string;clock:'clip' | 'timeline';points:number[]}

const endOf = (item:TimelineItem) => item.from + item.durationInFrames
const isPicture = (item:TimelineItem):item is VideoItem | ImageItem =>
  !item.workbenchSticker && (item.type === 'video' || item.type === 'image')
const seconds = (frames:number,fps:number) => Number((frames / fps).toFixed(2))
const captionOwnerId = (item:TimelineItem) => item.type === 'subtitle' && 'clipId' in item.source ? item.source.clipId
  : item.type === 'text' ? item.captionSource?.clipId : undefined

function editingGroup(items:TimelineItem[],item:TimelineItem) {
  const owner = item.type === 'subtitle' && 'clipId' in item.source ? item.source.clipId : undefined
  const ids = new Set(getLinkedAndAttachedItemIds(items,owner || item.id))
  if (!ids.size) ids.add(item.id)
  for (const row of items) {
    if (row.type === 'subtitle' && 'clipId' in row.source && ids.has(row.source.clipId)) ids.add(row.id)
  }
  return ids
}

function splitSourceWindow(item:TimelineItem,frame:number,fps:number) {
  if (item.type !== 'video' && item.type !== 'audio') return
  const start = item.sourceStart ?? item.trimStart ?? item.offset ?? 0
  const end = item.sourceEnd ?? start + timelineToSourceFrames(item.durationInFrames,item.speed ?? 1,fps,item.sourceFps)
  const played = timelineToSourceFrames(frame - item.from,item.speed ?? 1,fps,item.sourceFps)
  const cut = item.isReversed ? end - played : start + played
  if (!(start < cut && cut < end) || item.sourceDuration !== undefined && end > item.sourceDuration) {
    throw new Error(`「${item.label}」在该切点前后没有足够的源素材帧，请选择间隔更大的切点。`)
  }
  const low = {sourceStart:start,sourceEnd:cut}
  const high = {sourceStart:cut,sourceEnd:end}
  const exact = (frame - item.from) / fps * (item.sourceFps || fps) * (item.speed ?? 1)
  return {left:item.isReversed ? high : low,right:item.isReversed ? low : high,rounded:Math.abs(played - exact) > 1e-6}
}

function splitAtFrame(original:VideoItem | ImageItem,frame:number,fps:number) {
  const {items,itemById,tracks} = useItemsStore.getState()
  const ids = editingGroup(items,original)
  const members = items.filter(item=>ids.has(item.id))
  const linked = new Set(getLinkedItems(items,original.id).map(item=>item.id))
  if (members.some(item=>item.id !== original.id && item.type !== 'audio' &&
      item.type !== 'subtitle' && !(item.type === 'text' && item.captionSource))) {
    throw new Error('此片段关联了其他画面或图层，请在 FreeCut 中处理该组。')
  }
  if (members.some(item=>!linked.has(item.id) && getLinkedItems(items,item.id).length > 1)) {
    throw new Error('附带字幕还关联了其他片段，请在 FreeCut 中核对关联后再分割。')
  }
  if (items.some(item=>{
    const parent = item.transformParent?.parentItemId
    const stickerOwner = item.workbenchSticker?.clipId
    return item.transformParent && ids.has(item.id) || parent && ids.has(parent) || stickerOwner && ids.has(stickerOwner)
  })) {
    throw new Error('请先在 FreeCut 调整该片段的绑定图层或贴纸，再分割。')
  }
  const effective = new Map(resolveEffectiveTrackStates(tracks).map(track=>[track.id,track]))
  const crossing = members.filter(item=>item.from < frame && frame < endOf(item))
  const crossingIds = new Set(crossing.map(item=>item.id))
  for (const item of members) {
    const ownerId = captionOwnerId(item)
    if (ownerId) {
      const owner = itemById[ownerId]
      if (!owner || !ids.has(ownerId) || item.from < frame && owner.from >= frame ||
          endOf(item) > frame && endOf(owner) <= frame) {
        throw new Error(`「${item.label}」和它所属的原声或画面会落在切点两侧，请先在 FreeCut 核对字幕关联。`)
      }
    }
    if ((crossingIds.has(item.id) || item.from >= frame || linked.has(item.id) && linked.size > 1) &&
        (!effective.has(item.trackId) || effective.get(item.trackId)?.locked)) {
      throw new Error(`请先解锁「${item.label}」所在轨道，以便同步分割片段。`)
    }
  }
  for (const item of crossing) {
    if (useKeyframesStore.getState().getKeyframesForItem(item.id) ||
        item.motionModifiers?.length || item.motionLayers?.length || item.audioDucking || item.type === 'text' && item.textMotion) {
      throw new Error(`「${item.label}」含有动画或动态降音，请在 FreeCut 时间线处理切分。`)
    }
    const left = frame - item.from
    const right = endOf(item) - frame
    if (isInTransitionOverlap(item.id,left,item.durationInFrames) ||
        left < Math.max(item.fadeIn ?? 0,item.audioFadeIn ?? 0) * fps ||
        right < Math.max(item.fadeOut ?? 0,item.audioFadeOut ?? 0) * fps) {
      throw new Error(`切点落在「${item.label}」的转场或淡入淡出范围内，请选择其他时间。`)
    }
  }
  let rounded = false
  const entries:SplitResultEntry[] = crossing.map(item=>{
    const window = splitSourceWindow(item,frame,fps)
    const store = useItemsStore.getState()
    const result = store._splitItem(item.id,frame)
    if (!result) throw new Error('片段起止位置已变化，请重新预览。')
    if (window) {
      store._updateItem(result.leftItem.id,window.left)
      store._updateItem(result.rightItem.id,window.right)
      rounded ||= window.rounded
    }
    // Let the native bookkeeping relocate transitions. Membership for both
    // halves is assigned below so captions lying outside the cut can follow.
    return {originalId:item.id,originalLinkedGroupId:undefined,result}
  })
  const affectedTransitions = new Set(useTransitionsStore.getState().transitions.filter(row=>
    crossingIds.has(row.leftClipId) || crossingIds.has(row.rightClipId)).map(row=>row.id))
  applySplitBookkeeping(entries)
  const splitItems = useItemsStore.getState().itemById
  for (const row of useTransitionsStore.getState().transitions) {
    if (!affectedTransitions.has(row.id)) continue
    const left = splitItems[row.leftClipId], right = splitItems[row.rightClipId]
    if (!left || !right || !canAddTransition(left,right,row.durationInFrames,row.alignment,fps).canAdd) {
      throw new Error('该切点会使现有转场超出片段或素材范围，请选择其他时间。')
    }
  }
  const rights = new Map(entries.map(entry=>[entry.originalId,entry.result.rightItem.id]))
  const rightGroup = linked.size > 1 ? crypto.randomUUID() : undefined
  const leftGroup = rightGroup && (original.linkedGroupId || crypto.randomUUID())
  const itemsStore = useItemsStore.getState()
  for (const item of members) {
    const splitRight = rights.get(item.id)
    const rightId = splitRight || (item.from >= frame ? item.id : undefined)
    const leftId = item.from < frame ? item.id : undefined
    const associated = rightGroup && linked.has(item.id)
    if (leftId) itemsStore._updateItem(leftId,{
      ...(associated && {linkedGroupId:leftGroup}),
      ...(splitRight && item.fadeOut && {fadeOut:0}),
      ...(splitRight && item.audioFadeOut && {audioFadeOut:0}),
    })
    if (!rightId) continue
    const source = item.type === 'subtitle' ? item.source : undefined
    const ownerId = captionOwnerId(item)
    const rightOwner = ownerId && rights.get(ownerId)
    const caption = item.type === 'text' ? item.captionSource : undefined
    itemsStore._updateItem(rightId,{
      ...(associated && {linkedGroupId:rightGroup}),
      ...(!associated && splitRight && item.linkedGroupId && {linkedGroupId:undefined}),
      ...(splitRight && item.fadeIn && {fadeIn:0}),
      ...(splitRight && item.audioFadeIn && {audioFadeIn:0}),
      ...(source && rightOwner && {source:{...source,clipId:rightOwner}}),
      ...(caption && rightOwner && {captionSource:{...caption,clipId:rightOwner}}),
      ...(item.id === original.id && {label:`从 ${Number((frame / fps).toFixed(3))} 秒起 · ${original.label.slice(0,210)}`}),
    })
  }
  return rounded
}

function splitWorkbenchClip(original:VideoItem | ImageItem,edit:Extract<ClipEdit,{op:'splitClip'}>,fps:number) {
  const base = edit.clock === 'clip' ? original.from : 0
  const frames = edit.points.map(point=>base + Math.round(point * fps)).sort((a,b)=>a - b)
  if (!frames.length || new Set(frames).size !== frames.length ||
      frames.some(frame=>!Number.isSafeInteger(frame) || frame <= original.from || frame >= endOf(original))) {
    throw new Error('分割点必须位于片段内。多个切点至少相隔一帧。')
  }
  let rounded = false
  for (const frame of [...frames].reverse()) {
    const current = useItemsStore.getState().itemById[original.id]
    if (!current || !isPicture(current)) throw new Error('目标片段已移除，请重新预览。')
    rounded = splitAtFrame(current,frame,fps) || rounded
  }
  const offsets = frames.map(frame=>Number(((frame - base) / fps).toFixed(3)) + ' 秒').join('、')
  const description = `在${edit.clock === 'clip' ? '片段内' : '时间线'} ${offsets} 处将「${original.label}」分割为 ${frames.length + 1} 段`
  return rounded ? [description,'部分切点按原素材帧取整，请播放核对切点附近的画面和声音。'] : description
}

function makeMediaClip(asset:MediaMetadata,trackId:string,from:number,durationInFrames:number,canvas:ReturnType<typeof workbenchCanvasInfo>,sourceStart = 0,speed = 1) {
  const mediaType = getMediaType(asset.mimeType)
  if (mediaType !== 'video' && mediaType !== 'image') throw new Error('剪辑素材需要是视频或图片。')
  const sourceFps = asset.fps || canvas.fps
  const firstFrame = Math.round(sourceStart * sourceFps)
  let sourceEnd = firstFrame + timelineToSourceFrames(durationInFrames,speed,canvas.fps,sourceFps)
  // Timeline rate stretching rounds to whole frames. A replacement with the
  // same duration can differ by one source frame; clamp that rounding residue.
  const availableEnd=Math.round(asset.duration * sourceFps)
  if(sourceEnd>availableEnd && sourceEnd<=availableEnd+1)sourceEnd=availableEnd
  if (mediaType === 'video' &&
    (!Number.isFinite(asset.duration) || sourceEnd > Math.round(asset.duration * sourceFps) || firstFrame < 0 || sourceEnd <= firstFrame)) {
    throw new Error(`「${asset.fileName}」从指定起点开始的可用时长不足，无法覆盖原片段。`)
  }
  if (mediaType === 'image' && sourceStart) throw new Error('图片素材无需设置取用起点。')
  return buildMediaTimelineItem({media:asset,mediaId:asset.id,mediaType,label:asset.fileName,projectFps:canvas.fps,
    blobUrl:'',canvasWidth:canvas.width,canvasHeight:canvas.height,placement:{trackId,from,durationInFrames},originId:crypto.randomUUID(),
    ...(mediaType === 'video' && {sourceStart:firstFrame,sourceEnd})}) as VideoItem | ImageItem
}

function planShift(items:TimelineItem[],tracks:TimelineTrack[],at:number,delta:number,editedTracks:Set<string>) {
  const byId = new Map(items.map(item=>[item.id,item]))
  const byTrack = new Map(tracks.map(track=>[track.id,track]))
  const moving = new Set<string>()
  for (const item of items) {
    if (item.from < at || !(editedTracks.has(item.trackId) || isTrackSyncLockActive(byTrack.get(item.trackId)))) continue
    for (const id of editingGroup(items,item)) {
      if (byId.has(id)) moving.add(id)
    }
  }
  const changes = [...moving].map(id=>{
    const item = byId.get(id)!
    const track = byTrack.get(item.trackId)
    if (!track || track.locked) throw new Error(`「${item.label}」所在轨道已锁定，无法同步移动。`)
    if (item.from < at) throw new Error('剪切点横跨一组已关联的片段，请先在 FreeCut 调整关联范围。')
    const from = item.from + delta
    if (from < 0 || items.some(other=>!moving.has(other.id) && other.trackId === item.trackId &&
      other.from < from + item.durationInFrames && from < endOf(other))) {
      throw new Error(`同步移动会与「${track.name}」上的其他片段重叠，请先调整该轨道。`)
    }
    return {id,from}
  })
  if (items.some(item=>{
    const parent = item.transformParent?.parentItemId
    return parent && byId.has(parent) && moving.has(item.id) !== moving.has(parent)
  })) {
    throw new Error('同步移动会拆开有位置绑定的图层，请在 FreeCut 调整。')
  }
  return changes
}

function preservingTransitions(ids:Set<string>) {
  const transitions = useTransitionsStore.getState().transitions
  const old = transitions.filter(row=>!ids.has(row.id))
  return () => {
    const surviving = new Map(useTransitionsStore.getState().transitions.map(row=>[row.id,row]))
    if (old.some(row=>JSON.stringify(surviving.get(row.id)) !== JSON.stringify(row))) {
      throw new Error('这项改动会影响其他转场，请先处理相邻转场或选择另一段素材。')
    }
  }
}

export function planWorkbenchContinuation(id:string,edge:'before' | 'after',durationSeconds:number) {
  const {items,itemById,tracks} = useItemsStore.getState()
  const canvas = workbenchCanvasInfo()
  const anchor = itemById[id]
  const track = anchor && workbenchFrameTargets(canvas).visible.get(anchor.trackId)
  if (!anchor || anchor.type !== 'video' || !anchor.mediaId || !track || track.locked) {
    throw new Error('请选择当前时间线里可编辑的本地视频片段。')
  }
  if (!Number.isInteger(durationSeconds) || durationSeconds < 1 || durationSeconds > 60 || !['before','after'].includes(edge)) {
    throw new Error('续拍时长须为 1 至 60 整秒。')
  }
  const duration = Math.round(durationSeconds * canvas.fps)
  const from = edge === 'before' ? anchor.from : endOf(anchor)
  if (items.some(item=>item.trackId === track.id && item.from < from && endOf(item) > from)) {
    throw new Error('续拍接点位于重叠片段内部，请先在 FreeCut 调整这一处。')
  }
  const moves = planShift(items,resolveEffectiveTrackStates(tracks),from,duration,new Set([track.id]))
  const shifted = new Set(moves.map(row=>row.id))
  if (items.some(row=>row.workbenchSticker?.clipId && shifted.has(row.id) !== shifted.has(row.workbenchSticker.clipId))) {
    throw new Error('续拍会拆开片段和已绑定的贴纸，请先调整贴纸轨道的同步设置。')
  }
  if (useTransitionsStore.getState().transitions.some(row=>shifted.has(row.leftClipId) !== shifted.has(row.rightClipId))) {
    throw new Error('续拍接点已有转场，请先在 FreeCut 调整这个转场。')
  }
  return {from,duration,anchor,tracks,canvas,moves}
}

export function applyWorkbenchClip(edit:ClipEdit,assets?:ReadonlyMap<string,MediaMetadata>) {
  const {items,itemById,tracks} = useItemsStore.getState()
  const canvas = workbenchCanvasInfo()
  const fps = canvas.fps
  const {visible,primary} = workbenchFrameTargets(canvas)
  const effective = resolveEffectiveTrackStates(tracks)
  const target = (id:string)=>{
    const item = itemById[id]
    const track = item && visible.get(item.trackId)
    if (!item || !isPicture(item) || !track || track.locked) throw new Error('目标片段已移除、隐藏或锁定，请在 FreeCut 核对。')
    return item
  }
  const media = ({mediaId,sourceRevision}:WorkbenchMediaReference)=>{
    const asset = assets?.get(mediaId)
    if (!asset || asset.updatedAt !== sourceRevision) throw new Error('所选素材已更换或移除，请重新预览。')
    return asset
  }
  const trackOrder = tracks.reduce((last,track)=>Math.max(last,track.order),-1)

  if (edit.op === 'insertContinuation') {
    const {from,duration,anchor,tracks,canvas,moves} = planWorkbenchContinuation(edit.id,edit.edge,edit.seconds)
    const asset = media(edit.asset)
    if (getMediaType(asset.mimeType) !== 'video') throw new Error('续拍产物需要是视频。')
    const actualFrames = Math.round(asset.duration * canvas.fps)
    if (actualFrames < duration) throw new Error('续拍视频短于已确认的时长。可以从素材库手动使用生成的片段。')
    const sourceFps = asset.fps || canvas.fps
    const sourceFrames = timelineToSourceFrames(duration,1,canvas.fps,sourceFps)
    const start = edit.edge === 'before' ? Math.max(0,Math.round(asset.duration * sourceFps)-sourceFrames)/sourceFps : 0
    const inserted = makeMediaClip(asset,anchor.trackId,from,duration,canvas,start)
    if (inserted.type !== 'video') throw new Error('续拍产物需要是视频。')
    inserted.label = anchor.label + (edit.edge === 'before' ? ' · 补拍' : ' · 续拍')
    inserted.embeddedAudioMuted = true
    const verify = preservingTransitions(new Set())
    if (moves.length) moveItems(moves)
    addItemsOnNewTracks([inserted],tracks)
    verify()
    return [`在「${anchor.label}」${edit.edge === 'before' ? '之前' : '之后'}加入 ${edit.seconds} 秒的新画面`,
      ...(moves.length ? [`顺移 ${moves.length} 个后续片段`] : [])]
  }
  if (edit.op === 'insertClips') {
    const anchor = edit.anchorId ? target(edit.anchorId) : undefined
    const visual = primary.length ? primary : items.filter(item=>isPicture(item) && visible.has(item.trackId))
    if (!anchor && new Set(visual.map(item=>item.trackId)).size > 1) throw new Error('当前有多个画面轨道，请指定插入在哪个片段之前或之后。')
    const preferredTrack = anchor?.trackId ?? visual[0]?.trackId
    const videoTrack = preferredTrack ? visible.get(preferredTrack) : effective.find(track=>visible.has(track.id) && !track.isGroup && !track.locked && track.kind === 'video')
    if (videoTrack?.locked || !videoTrack && effective.some(track=>track.kind === 'video' && !track.isGroup)) {
      throw new Error('没有可编辑的画面轨道。请在 FreeCut 解锁或显示轨道。')
    }
    const firstAudio = effective.filter(row=>row.kind === 'audio').reduce((order,row)=>Math.min(order,row.order),trackOrder + 2)
    const track = videoTrack ?? createClassicTrack({tracks,kind:'video',order:firstAudio - 1})
    const from = anchor ? (edit.placement === 'before' ? anchor.from : endOf(anchor))
      : edit.placement === 'start' ? 0 : items.reduce((last,item)=>Math.max(last,endOf(item)),0)
    if (items.some(item=>item.trackId === track.id && item.from < from && endOf(item) > from)) {
      throw new Error('插入点位于同轨片段内部，请改在片段开始或结束处。')
    }
    let position = from
    let nextTracks = videoTrack ? tracks : [...tracks,track]
    let newAudioTrack: TimelineTrack | undefined
    const inserted = edit.assets.flatMap<TimelineItem>(reference=>{
      const asset = media(reference)
      const duration = getMediaType(asset.mimeType) === 'image' ? Math.round(fps * 3) : Math.floor(asset.duration * fps + 1e-6)
      if (!Number.isSafeInteger(duration) || duration < 1) throw new Error(`无法确认「${asset.fileName}」的可用时长。`)
      const item = makeMediaClip(asset,track.id,position,duration,canvas)
      position = endOf(item)
      if (item.type !== 'video' || !asset.audioCodec) return [item]
      if ([...visible.values()].some(row=>row.solo)) throw new Error('请先关闭轨道独奏，以便播放新素材的原声。')
      if (!newAudioTrack) {
        newAudioTrack = createClassicTrack({tracks:nextTracks,kind:'audio',order:Math.max(trackOrder,track.order) + 1})
        nextTracks = [...nextTracks,newAudioTrack]
      }
      item.linkedGroupId = crypto.randomUUID()
      return [item,makeGeneratedAudioItem(item,newAudioTrack.id,()=>crypto.randomUUID())]
    })
    const moves = planShift(items,effective,from,position - from,new Set([track.id]))
    const shifted = new Set(moves.map(row=>row.id))
    const crossing = useTransitionsStore.getState().transitions.filter(row=>shifted.has(row.leftClipId) !== shifted.has(row.rightClipId) &&
      itemById[row.leftClipId]?.trackId === track.id && endOf(itemById[row.leftClipId]!) === from && itemById[row.rightClipId]?.from === from)
    const verify = preservingTransitions(new Set(crossing.map(row=>row.id)))
    for (const row of crossing) removeTransition(row.id)
    if (moves.length) moveItems(moves)
    addItemsOnNewTracks(inserted,nextTracks)
    verify()
    return [`在 ${seconds(from,fps)} 秒处按顺序加入 ${inserted.filter(isPicture).map(item=>`「${item.label}」`).join('、')}`,
      ...(moves.length ? [`后续 ${moves.length} 个片段向后移动 ${seconds(position - from,fps)} 秒`] : []),
      ...(crossing.length ? ['插入处原有转场已随原剪切点移除'] : [])]
  }

  const original = target(edit.id)
  if (edit.op === 'splitClip') return splitWorkbenchClip(original,edit,fps)
  if (edit.op === 'removeClip') {
    const ids = editingGroup(items,original)
    const peers = [...ids].map(id=>itemById[id]!).filter(Boolean)
    if (peers.some(item=>item.id !== original.id && isPicture(item))) throw new Error('该片段与其他画面片段关联，请在 FreeCut 中选择整组或解除关联。')
    if (peers.some(item=>effective.find(track=>track.id === item.trackId)?.locked)) throw new Error('片段的关联音频或字幕所在轨道被锁定。')
    const remaining = items.filter(item=>!ids.has(item.id))
    if (remaining.some(item=>item.transformParent?.parentItemId && ids.has(item.transformParent.parentItemId))) {
      throw new Error('其他图层依附此片段的位置，请先在 FreeCut 解除图层绑定。')
    }
    const moves = edit.closeGap ? planShift(remaining,effective,endOf(original),-original.durationInFrames,new Set(peers.map(item=>item.trackId))) : []
    const removedTransitions = useTransitionsStore.getState().transitions.filter(row=>ids.has(row.leftClipId) || ids.has(row.rightClipId))
    const verify = preservingTransitions(new Set(removedTransitions.map(row=>row.id)))
    removeItems([...ids])
    if (moves.length) moveItems(moves)
    verify()
    return [`从时间线移除「${original.label}」${peers.length > 1 ? `及 ${peers.length - 1} 个关联片段` : ''}`,
      ...(moves.length ? [`后续 ${moves.length} 个片段向前移动 ${seconds(original.durationInFrames,fps)} 秒`] : []),
      ...(removedTransitions.length ? [`移除连接该片段的 ${removedTransitions.length} 个转场`] : [])]
  }

  const asset = media(edit.asset)
  if (original.isReversed || original.reverseConformStatus) throw new Error('当前镜头使用了倒放素材，请先在 FreeCut 处理倒放再换画面。')
  if (original.mediaId === asset.id && edit.sourceStart === undefined) return [`「${original.label}」已使用这项素材。`]
  const companion = getLinkedItems(items,original.id).filter(item=>item.type === 'audio')
  const oldMedia = original.mediaId ? assets?.get(original.mediaId) : undefined
  if (original.type === 'video' && !original.embeddedAudioMuted && !companion.length && !oldMedia && !original.audioSrc) {
    throw new Error('无法读取原视频的音频信息。请在 FreeCut 重新链接原素材后再更换画面。')
  }
  const hasAudio = original.type === 'video' && !original.embeddedAudioMuted && !companion.length && Boolean(original.audioSrc || oldMedia?.audioCodec)
  if (hasAudio && [...visible.values()].some(track=>track.solo)) throw new Error('请先关闭轨道独奏，以便保留原片段声音。')
  if (hasAudio && useTransitionsStore.getState().transitions.some(row=>row.leftClipId === original.id || row.rightClipId === original.id)) {
    throw new Error('原片段的内嵌音频参与相邻转场。请先在 FreeCut 分离音频或处理转场，再换画面。')
  }
  const oldTrack = effective.find(track=>track.id === original.trackId)
  const sourceTrack = tracks.find(track=>track.id === original.trackId)
  const additions:TimelineItem[] = []
  let nextTracks = tracks
  let audioKeys: ReturnType<typeof cloneVolumeKeyframes> = null
  const transcript = original.transcriptCaptions
  const nextGroup = original.linkedGroupId ?? companion[0]?.linkedGroupId ??
    (hasAudio || companion.length || transcript?.enabled ? crypto.randomUUID() : undefined)
  if (hasAudio && original.type === 'video') {
    const audioTrack = createClassicTrack({tracks,kind:'audio',order:trackOrder + 1})
    const audio = makeGeneratedAudioItem({...original,linkedGroupId:nextGroup},audioTrack.id,()=>crypto.randomUUID())
    audio.src = original.audioSrc || original.src
    audio.label = original.label + ' · 原声'
    audio.audioDucking = original.audioDucking
    audioKeys = cloneVolumeKeyframes(useKeyframesStore.getState().getKeyframesForItem(original.id),audio.id)
    additions.push(audio)
    nextTracks = [...tracks,{...audioTrack,parentTrackId:sourceTrack?.parentTrackId,muted:Boolean(sourceTrack?.muted),
      visible:sourceTrack?.visible ?? true,volume:oldTrack?.volume ?? 0,audioEq:oldTrack?.audioEq}]
  }
  if (original.type === 'video' && original.mediaId && transcript?.enabled && transcript.cues.length) {
    if ([...visible.values()].some(row=>row.solo)) throw new Error('请先关闭轨道独奏，以便保留原字幕的显示。')
    const topOrder = nextTracks.reduce((top,row)=>Math.min(top,row.order),oldTrack?.order ?? 0)
    const captionTrack = {...buildCaptionTrackAbove(nextTracks,topOrder),id:`track-captions-${crypto.randomUUID()}`}
    const subtitle = buildSubtitleSegmentForClip({trackId:captionTrack.id,cues:transcript.cues,clip:original,
      timelineFps:fps,canvasWidth:canvas.width,canvasHeight:canvas.height,label:original.label + ' · 字幕',
      source:{type:'transcript',mediaId:transcript.mediaId || original.mediaId,clipId:original.id},styleTemplate:transcript.style as CaptionTextItemTemplate | undefined})
    if (subtitle) {
      nextTracks = [...nextTracks,captionTrack]
      additions.push({...subtitle,linkedGroupId:nextGroup})
    }
  }
  const originalStart=(original.sourceStart ?? original.trimStart ?? original.offset ?? 0)/(original.sourceFps || canvas.fps)
  const replacement = makeMediaClip(asset,original.trackId,original.from,original.durationInFrames,canvas,edit.sourceStart ?? originalStart,original.speed)
  const {sourceFps,sourceStart,sourceEnd,sourceDuration,sourceWidth,sourceHeight,transform} = replacement
  const box = original.transform
  const scale = box?.width && box.height && transform?.width && transform.height ? Math.min(box.width / transform.width,box.height / transform.height) : 1
  const fitted = box && transform?.width && transform.height ? {...box,width:transform.width * scale,height:transform.height * scale} : box ?? transform
  const verify = preservingTransitions(new Set())
  if (companion.some(row=>row.linkedGroupId !== nextGroup && effective.find(track=>track.id === row.trackId)?.locked)) {
    throw new Error('原声音轨已锁定。解锁后可在换画面时保留原声关联。')
  }
  // Keep the original item ID, timeline range, effects and keyed edit addresses.
  updateItem(original.id,{type:replacement.type,mediaId:asset.id,src:'',thumbnailUrl:undefined,from:original.from,durationInFrames:original.durationInFrames,
    sourceFps,sourceStart,sourceEnd,sourceDuration,sourceWidth,sourceHeight,transform:fitted,offset:0,trimStart:0,trimEnd:0,
    audioSrc:undefined,embeddedAudioMuted:true,linkedGroupId:nextGroup,transcriptCaptions:undefined})
  for (const row of companion) if (row.linkedGroupId !== nextGroup) updateItem(row.id,{linkedGroupId:nextGroup})
  if (additions.length) addItemsOnNewTracks(additions,nextTracks)
  if (audioKeys) {
    const keyframes = useKeyframesStore.getState()
    keyframes.setKeyframes([...keyframes.keyframes,audioKeys])
  }
  verify()
  return [`将「${original.label}」的画面换为「${asset.fileName}」，保留原位置、时长和原声`]
}
