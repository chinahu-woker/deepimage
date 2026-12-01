import { mediaLibraryService } from '@/features/media-library/services/media-library-service'
import { rollingTrimItems } from '@/features/timeline/stores/actions/edit/trim-actions'
import { getSynchronizedLinkedCounterpartPairForEdit } from '@/features/timeline/stores/actions/linked-edit'
import { captureSnapshot, restoreSnapshot } from '@/features/timeline/stores/commands/snapshot'
import { useItemsStore } from '@/features/timeline/stores/items-store'
import { useKeyframesStore } from '@/features/timeline/stores/keyframes-store'
import { useTransitionsStore } from '@/features/timeline/stores/transitions-store'
import { resolveEffectiveTrackStates } from '@/features/timeline/utils/group-utils'
import { getLinkedAndAttachedItemIds } from '@/features/timeline/utils/linked-items'
import { buildMediaTimelineItem } from '@/features/timeline/utils/media-timeline-item-builder'
import { createClassicTrack } from '@/features/timeline/utils/classic-tracks'
import { addItemsOnNewTracks, updateItem } from '@/features/timeline/stores/actions/item-actions'
import { getCompoundClipDeletionImpact } from '@/features/timeline/stores/actions/composition-actions'
import { getMediaType } from '@/features/media-library/utils/validation'
import type { MediaMetadata } from '@/types/storage'
import type { TimelineItem } from '@/types/timeline'
import { prepareWorkbenchAudio } from './workbenchAudio'
import { workbenchCanvasInfo, workbenchFrameTargets } from './workbenchFrame'
import type { WorkbenchMediaReference } from './workbenchMedia'

export type MusicCutEdit = { op:'syncMusicCuts'; audioId:string; asset:WorkbenchMediaReference; beats:number[]; tolerance:number;
  cut?:{left:string;right:string} }
export type AddMusicEdit = {op:'addMusic';asset:WorkbenchMediaReference;from:number;to?:number;db:number;role?:'narration'}
export type AudioFadesEdit = {op:'audioFades';id:string;trackId:string;fadeIn?:number;fadeOut?:number}

const endOf = (item:TimelineItem) => item.from + item.durationInFrames
const musicName = /^(?:配乐|背景音乐|音乐|bgm|soundtrack|(?:background )?music)(?:\s*\d+)?$/i

export function soundSequenceChanges(description:string) {
  const {composition} = workbenchCanvasInfo()
  const shared = composition && getCompoundClipDeletionImpact([composition.id]).totalReferenceCount > 0
  return shared ? [description,'其他时间线中的此序列引用也会听到同一声音改动。'] : description
}

export function editWorkbenchAudioFades(edit:AudioFadesEdit,fps:number) {
  if (!workbenchCanvasInfo().resizable) throw new Error('请在主时间线或独立序列中调整声音。')
  const {itemById,tracks} = useItemsStore.getState()
  const item = itemById[edit.id]
  const track = resolveEffectiveTrackStates(tracks).find(row=>row.id === edit.trackId && row.kind === 'audio')
  if (item?.type !== 'audio' || item.compositionId || !track || item.trackId !== track.id || track.locked) {
    throw new Error('音频片段已移动、移除或锁定，请重新准备预览。')
  }
  const length = item.durationInFrames / fps
  const values = [[edit.fadeIn,'audioFadeIn','淡入'],[edit.fadeOut,'audioFadeOut','淡出']] as const
  const updates: {audioFadeIn?:number;audioFadeOut?:number} = {}
  const changes: string[] = []
  for (const [value,key,label] of values) {
    if (value === undefined) continue
    if (!Number.isFinite(value) || value < 0 || value > length) throw new Error(`${label}时长必须在 0 至片段时长以内。`)
    const original = item[key] ?? 0
    if (original === value) continue
    updates[key] = value
    changes.push(`${label}从 ${original} 秒改为 ${value} 秒`)
  }
  const name = `「${track.name}」上的「${item.label}」`
  if (!changes.length) return `${name}已是指定的淡入淡出设置`
  updateItem(item.id,updates)
  return soundSequenceChanges(`${name}${changes.join('，')}`)
}

export function addWorkbenchMusic(edit:AddMusicEdit,assets?:ReadonlyMap<string,MediaMetadata>) {
  const asset = assets?.get(edit.asset.mediaId)
  if (!asset || asset.updatedAt !== edit.asset.sourceRevision || getMediaType(asset.mimeType) !== 'audio') {
    throw new Error('音频文件已更换或移除，请重新预览。')
  }
  const role = edit.role === 'narration' ? '旁白' : '配乐'
  const {items,tracks} = useItemsStore.getState()
  const canvas = workbenchCanvasInfo()
  if (!canvas.resizable) throw new Error(`请在主时间线或独立序列中加入${role}。`)
  const {fps,width,height} = canvas
  const effective = resolveEffectiveTrackStates(tracks)
  if (effective.some(track=>track.solo)) throw new Error(`请先关闭轨道独奏，以便试听新${role}。`)
  const videoTracks = new Set(effective.filter(track=>track.visible !== false && track.kind === 'video').map(track=>track.id))
  const pictureEnd = items.reduce((last,item)=>videoTracks.has(item.trackId) && !item.workbenchSticker &&
    ['video','image','composition'].includes(item.type) ? Math.max(last,endOf(item)) : last,0)
  const start = Math.round(edit.from * fps)
  const available = Math.floor(asset.duration * fps + 1e-6)
  if (!Number.isSafeInteger(available) || available < 1) throw new Error('无法读取这份音频的时长。')
  const end = edit.to !== undefined ? Math.round(edit.to * fps) : Math.min(start + available,pictureEnd || Infinity)
  const durationInFrames = end - start
  if (durationInFrames < 1) throw new Error('音频区间不足一帧，请选择更早的开始时间或延长区间。')
  if (durationInFrames > available) throw new Error(`「${asset.fileName}」不足以覆盖指定区间，请缩短音频时长。`)
  const names = new Set(tracks.map(track=>track.name))
  let name = role
  for (let number = 2; names.has(name); number++) name = `${role} ${number}`
  const order = tracks.reduce((last,track)=>Math.max(last,track.order),-1) + 1
  const track = {...createClassicTrack({tracks,kind:'audio',order}),name,volume:edit.db}
  const sourceFps = asset.fps || fps
  const sourceEnd = Math.max(1,Math.min(Math.round(asset.duration * sourceFps),Math.round(durationInFrames * sourceFps / fps)))
  const clip = buildMediaTimelineItem({media:asset,mediaId:asset.id,mediaType:'audio',label:asset.fileName,
    projectFps:fps,canvasWidth:width,canvasHeight:height,blobUrl:'',sourceStart:0,sourceEnd,
    placement:{trackId:track.id,from:start,durationInFrames},originId:crypto.randomUUID()})
  addItemsOnNewTracks([clip],[...tracks,track])
  const seconds = (frame:number)=>Number((frame / fps).toFixed(3))
  const description = `在「${name}」音轨加入「${asset.fileName}」，从 ${seconds(start)} 到 ${seconds(end)} 秒，音量 ${edit.db} dB`
  return soundSequenceChanges(description)
}

function musicClips() {
  const {items,tracks} = useItemsStore.getState()
  const effective = resolveEffectiveTrackStates(tracks)
  const solo = effective.some(track=>track.solo)
  const audioTracks = new Map(effective.filter(track=>track.kind === 'audio' && !track.muted &&
    track.visible !== false && (!solo || track.solo) && (track.volume ?? 0) > -60).map(track=>[track.id,track]))
  return items.flatMap(item=>{
    if (item.type !== 'audio' || !item.mediaId || (item.volume ?? 0) <= -60) return []
    const track = audioTracks.get(item.trackId)
    return track ? [{item,track}] : []
  })
}

export function inspectMusicClips() {
  const rows = musicClips()
  return {audioClipCount:rows.length,audioClips:rows.slice(0,60).map(({item,track})=>({
    id:item.id, name:item.label.slice(0,255), track:track.name.slice(0,255), music:musicName.test(track.name.trim()),
    startFrame:item.from,endFrame:endOf(item),
  }))}
}

// Broadband attacks are candidates for cuts. The adaptive gate excludes steady tones
// and sustained audio, and picks the strongest attack within each 180 ms window.
export function findMusicAttacks(samples:Float32Array, rate:number) {
  const hop = Math.round(rate / 100)
  const levels = Array.from({length:Math.floor(samples.length / hop)},(_,index)=>{
    let energy = 0
    for (let i = index * hop; i < (index + 1) * hop; i++) energy += samples[i]! ** 2
    return Math.sqrt(energy / hop)
  })
  const rise = levels.map((level,index)=>{
    if (index < 3) return 0
    const baseline = (levels[index - 1]! + levels[index - 2]! + levels[index - 3]!) / 3
    return Math.max(0,level - 1.17 * baseline)
  })
  const ranked = [...rise].sort((a,b)=>a-b)
  const gate = Math.max(0.003,(ranked[Math.floor(ranked.length * 0.85)] ?? 0) * 2.5)
  const attacks:number[] = []
  for (let i = 3; i < rise.length; i++) {
    if (rise[i]! < gate) continue
    let peak = i
    for (let j = i + 1; j < Math.min(i + 12,rise.length); j++) if (rise[j]! > rise[peak]!) peak = j
    attacks.push(peak * hop / rate)
    i = peak + 17
  }
  return attacks
}

export async function readWorkbenchMusicBeats(projectId:string,audioId:string,verify:()=>void,signal:AbortSignal) {
  const audio = musicClips().find(row=>row.item.id === audioId)?.item
  if (!audio) throw new Error('请指定当前时间线上可听见的配乐片段。')
  if (audio.isReversed) throw new Error('请使用正向播放的配乐片段进行卡点。')
  const {fps} = workbenchCanvasInfo()
  const speed = audio.speed ?? 1
  const duration = audio.durationInFrames / fps * speed
  if (duration > 180) throw new Error('请选择三分钟以内的配乐片段进行卡点。')
  const media = (await mediaLibraryService.getMediaForProject(projectId)).find(row=>row.id === audio.mediaId)
  const file = media && await mediaLibraryService.getMediaFile(media)
  verify()
  if (!media || !file) throw new Error('配乐文件无法读取，请在 FreeCut 中重新链接。')
  const start = (audio.sourceStart ?? audio.trimStart ?? audio.offset ?? 0) / (audio.sourceFps || media.fps || fps)
  const source = file instanceof File ? file : new File([file],media.fileName,{type:media.mimeType})
  const wav = await prepareWorkbenchAudio(source,duration,signal,{start,end:start + duration})
  const buffer = await new OfflineAudioContext(1,1,16000).decodeAudioData(await wav.arrayBuffer())
  signal.throwIfAborted()
  verify()
  const beats = [...new Set(findMusicAttacks(buffer.getChannelData(0),buffer.sampleRate)
    .map(time=>audio.from + Math.round(time * fps / speed)).filter(frame=>frame > audio.from && frame < endOf(audio)))].slice(0,1500)
  return {audioId,asset:{mediaId:media.id,sourceRevision:media.updatedAt},beats}
}

export function syncWorkbenchMusicCuts(edit:MusicCutEdit, fps:number) {
  const sameAudio = musicClips().find(row=>row.item.id === edit.audioId && row.item.mediaId === edit.asset.mediaId)
  if (!sameAudio) throw new Error('原配乐已变化，请重新准备卡点预览。')
  const {item:audio} = sameAudio
  const {primary,visible} = workbenchFrameTargets(workbenchCanvasInfo())
  const {items} = useItemsStore.getState()
  const transitions = useTransitionsStore.getState().transitions
  const neighbors = new Map(primary.map(clip=>[`${clip.trackId}/${clip.from}`,clip]))
  const trackStates = new Map(resolveEffectiveTrackStates(useItemsStore.getState().tracks).map(track=>[track.id,track]))
  const plans = primary.flatMap(left=>{
    const right = neighbors.get(`${left.trackId}/${endOf(left)}`)
    return right && (!edit.cut || edit.cut.left === left.id && edit.cut.right === right.id) &&
      right.from > audio.from && right.from < endOf(audio) ? [{left,right,at:right.from}] : []
  }).sort((a,b)=>a.at-b.at)
  if (!plans.length) throw new Error('配乐范围内没有可对齐的相邻主画面剪切点。')
  const limit = Math.floor(edit.tolerance * fps + 1e-6)
  const aligned:string[] = []
  const skipped = new Map<string,number>()
  const usedBeats = new Set<number>()
  for (const {left,right,at} of plans) {
    const name = `「${left.label.slice(0,48)}」和「${right.label.slice(0,48)}」`
    const skip = (reason:string) => skipped.set(reason,1 + (skipped.get(reason) ?? 0))
    const candidates = edit.beats.filter(beat=>!usedBeats.has(beat) && Math.abs(beat - at) <= limit && beat > audio.from && beat < endOf(audio))
      .sort((a,b)=>Math.abs(a-at)-Math.abs(b-at) || a-b)
    if (!candidates.length) { skip('附近没有清晰节奏点'); continue }
    if (candidates[0] === at) { usedBeats.add(at); skip('已对齐'); continue }
    if (visible.get(left.trackId)?.locked || transitions.some(transition=>[left.id,right.id].some(id=>
      transition.leftClipId === id || transition.rightClipId === id))) { skip('轨道锁定或镜头已有转场'); continue }
    const sourceItems = useItemsStore.getState().itemById
    const isCaption = (item:TimelineItem) => item.type === 'subtitle' || item.type === 'text' && item.textRole === 'caption'
    const attachments = (id:string) => {
      const ids = new Set(getLinkedAndAttachedItemIds(items,id))
      for (const item of items) {
        if (item.type === 'subtitle' && 'clipId' in item.source && item.source.clipId === id) ids.add(item.id)
      }
      ids.delete(left.id)
      ids.delete(right.id)
      return [...ids].flatMap(other=>sourceItems[other] ? [sourceItems[other]!] : [])
    }
    const leftAttachments = attachments(left.id)
    const rightAttachments = attachments(right.id)
    const linked = [...new Set([...leftAttachments,...rightAttachments].filter(item=>!isCaption(item)).map(item=>item.id))]
    const pair = linked.length === 2 && getSynchronizedLinkedCounterpartPairForEdit(items,left.id,right.id,true)
    if (linked.length && (!pair || pair.leftCounterpart.type !== 'audio' || pair.rightCounterpart.type !== 'audio' ||
        ![pair.leftCounterpart,pair.rightCounterpart].every(clip=>linked.includes(clip.id) && clip.id !== audio.id && !trackStates.get(clip.trackId)?.locked))) {
      skip('关联片段无法同步'); continue
    }
    const keys = useKeyframesStore.getState().keyframesByItemId
    if ([left.id,right.id,...linked].some(id=>keys[id]?.properties.length || keys[id]?.vectorProperties?.length)) {
      skip('镜头或关联音频带有关键帧'); continue
    }
    if ([left,right].some(item=>item.type === 'video' && item.transcriptCaptions?.enabled)) {
      skip('镜头带有原声内嵌字幕'); continue
    }
    const before = captureSnapshot()
    const leftStart = sourceItems[left.id]!.from
    const rightEnd = endOf(sourceItems[right.id]!)
    let captionBlocked = false
    let moved = false
    for (const beat of candidates) {
      if (beat <= leftStart || beat >= rightEnd) continue
      if (leftAttachments.some(item=>isCaption(item) && endOf(item) > beat) ||
          rightAttachments.some(item=>isCaption(item) && item.from < beat)) { captionBlocked = true; continue }
      rollingTrimItems(left.id,right.id,beat-at,{forceLinked:true})
      const {itemById} = useItemsStore.getState()
      if (endOf(itemById[left.id]!) === beat && itemById[right.id]?.from === beat &&
          itemById[left.id]?.from === leftStart && endOf(itemById[right.id]!) === rightEnd &&
          (!pair || endOf(itemById[pair.leftCounterpart.id]!) === beat && itemById[pair.rightCounterpart.id]?.from === beat)) {
        usedBeats.add(beat)
        aligned.push(`${name} · ${(at / fps).toFixed(3)} → ${(beat / fps).toFixed(3)} 秒`)
        moved = true
        break
      }
      restoreSnapshot(before)
    }
    if (!moved) skip(captionBlocked ? '移动会切到相邻字幕' : '素材没有足够的裁剪余量')
  }
  const changes = aligned.slice(0,8)
  if (aligned.length > changes.length) changes.push(`另有 ${aligned.length - changes.length} 处剪切点已对齐`)
  if (skipped.size) changes.push([...skipped].map(([reason,count])=>`${count} 处${reason}`).join('，'))
  return {changes,changed:aligned.length > 0}
}
