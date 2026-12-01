import { useProjectStore } from '@/features/timeline/deps/projects'
import { useItemsStore } from '@/features/timeline/stores/items-store'
import { useCompositionsStore } from '@/features/timeline/stores/compositions-store'
import { useCompositionNavigationStore } from '@/features/timeline/stores/composition-navigation-store'
import { useSequencesStore } from '@/features/timeline/stores/sequences-store'
import { useKeyframesStore } from '@/features/timeline/stores/keyframes-store'
import { useTimelineSettingsStore } from '@/features/timeline/stores/timeline-settings-store'
import { updateItem } from '@/features/timeline/stores/actions/item-actions'
import { resolveEffectiveTrackStates } from '@/features/timeline/utils/group-utils'
import { timelineToSourceFrames } from '@/features/timeline/utils/source-calculations'
import { getSourceDimensions, resolveTransform } from '@/runtime/composition-runtime/utils/transform-resolver'
import { DEFAULT_PROJECT_WIDTH, DEFAULT_PROJECT_HEIGHT } from '@/shared/projects/defaults'
import { mediaLibraryService } from '@/features/media-library/services/media-library-service'
import { generateThumbnail } from '@/features/media-library/utils/thumbnail-generator'
import { ensureProResDecoderRegistered } from '@/infrastructure/browser/register-prores-decoder'
import type { TimelineItem } from '@/types/timeline'
import type { TransformProperties } from '@/types/transform'

type Size = {width:number;height:number}
type View = Size & {fps:number}
type Anchor = 'center' | 'left' | 'right' | 'top' | 'bottom'
type SourceClip = Extract<TimelineItem,{type:'video' | 'image' | 'composition'}>
export type FrameEdit = {op:'reframe';ratio?:string;mode:'fit' | 'cover' | 'subject';anchor:Anchor;clipIds?:string[];keepCaptions?:true;
  deliveryCopy?:true;
  subjects?:{id:string;box:number[] | null}[]}

export function workbenchCanvasInfo() {
  const {activeCompositionId} = useCompositionNavigationStore.getState()
  const composition = activeCompositionId ? useCompositionsStore.getState().compositionById[activeCompositionId] : undefined
  const project = useProjectStore.getState().currentProject
  const dimensions = composition ?? project?.metadata
  const resizable = activeCompositionId ? Boolean(composition && useSequencesStore.getState().topLevelSequenceIds.includes(activeCompositionId)) : Boolean(project)
  return {width:dimensions?.width ?? DEFAULT_PROJECT_WIDTH,height:dimensions?.height ?? DEFAULT_PROJECT_HEIGHT,
    fps:useTimelineSettingsStore.getState().fps,resizable,composition,project}
}

const isPicture = (item:TimelineItem,compounds = false): item is SourceClip =>
  item.type === 'video' || item.type === 'image' || compounds && item.type === 'composition'

export function workbenchFrameTargets(size:View,compounds = false) {
  const {tracks,items} = useItemsStore.getState()
  const effective = resolveEffectiveTrackStates(tracks)
  const solo = effective.some(track=>track.solo)
  const visible = new Map(effective.filter(track=>solo ? track.solo : track.visible !== false).map(track=>[track.id,track]))
  const picture = items.filter(item=>isPicture(item,compounds) && !item.workbenchSticker && visible.has(item.trackId))
  const candidates = picture.filter(item=>{
    const {width,height,x,y} = resolveTransform(item,size,getSourceDimensions(item))
    return (width >= size.width * 0.9 || height >= size.height * 0.9) && Math.abs(x) < size.width * 0.35 && Math.abs(y) < size.height * 0.35
  })
  const primary = candidates.filter(item=>{
    const order = visible.get(item.trackId)!.order
    const underlying = candidates.filter(other=>other.id !== item.id && visible.get(other.trackId)!.order > order)
      .sort((a,b)=>a.from - b.from)
    let coveredUntil = item.from
    for (const other of underlying) {
      if (other.from > coveredUntil) break
      coveredUntil = Math.max(coveredUntil,other.from + other.durationInFrames)
    }
    // A full-canvas graphic placed over a backing shot is still an overlay.
    return coveredUntil < item.from + item.durationInFrames
  })
  return {visible,primary:primary.length || picture.length > 1 ? primary : picture}
}

function targetSize(current:Size, ratio:string):Size {
  const [width,height] = ratio.split(':').map(Number)
  const scale = Math.min(Math.max(current.width,current.height) / Math.max(width!,height!),7680 / width!,4320 / height!)
  const even = (n:number) => Math.max(2,Math.round(n / 2) * 2)
  return {width:even(width! * scale),height:even(height! * scale)}
}

function setWorkbenchCanvasSize(canvas:ReturnType<typeof workbenchCanvasInfo>, size:Size) {
  if (canvas.composition) {
    useCompositionsStore.getState().updateComposition(canvas.composition.id,size)
  } else if (canvas.project) {
    const changed = {...canvas.project,metadata:{...canvas.project.metadata,...size}}
    useProjectStore.setState(state=>({currentProject:changed,
      projects:state.projects.map(project=>project.id === changed.id ? changed : project)}))
  }
}

function fittedPicture(source:Size, size:Size, mode:FrameEdit['mode'], anchor:Anchor, subject?:number[] | null) {
  const fit = Math.min(size.width / source.width,size.height / source.height)
  const cover = Math.max(size.width / source.width,size.height / source.height)
  const fitting = {width:source.width * fit,height:source.height * fit,x:0,y:0}
  if (mode === 'fit') return {transform:fitting,fallback:false}
  const width = source.width * cover, height = source.height * cover
  const dx = Math.max(0,(width - size.width) / 2), dy = Math.max(0,(height - size.height) / 2)
  if (mode === 'cover') {
    return {transform:{width,height,x:anchor === 'left' ? dx : anchor === 'right' ? -dx : 0,
      y:anchor === 'top' ? dy : anchor === 'bottom' ? -dy : 0},fallback:false}
  }
  if (!subject) return {transform:fitting,fallback:true}
  const [l,t,r,b] = subject
  const axis = (start:number,end:number,picture:number,canvas:number,offset:number) => {
    const startWithMargin = Math.max(0,start - 0.025)
    const endWithMargin = Math.min(1,end + 0.025)
    const min = Math.max(-offset,picture * (0.5 - startWithMargin) - canvas / 2)
    const max = Math.min(offset,picture * (0.5 - endWithMargin) + canvas / 2)
    return min > max + 1e-6 ? undefined : Math.min(max,Math.max(min,picture * (0.5 - (start + end) / 2)))
  }
  const x = axis(l!,r!,width,size.width,dx), y = axis(t!,b!,height,size.height,dy)
  return x === undefined || y === undefined ? {transform:fitting,fallback:true} : {transform:{width,height,x,y},fallback:false}
}

function scaledTransform(item:TimelineItem, current:View, next:Size, caption:boolean):TransformProperties {
  const resolved = resolveTransform(item,current,getSourceDimensions(item))
  const scale = Math.min(next.width / current.width,next.height / current.height)
  return {...item.transform,width:resolved.width * (caption ? next.width / current.width : scale),height:resolved.height * scale,
    x:resolved.x * (caption ? next.width / current.width : scale),y:resolved.y * (caption ? next.height / current.height : scale),
    ...(item.transform?.anchorX !== undefined && {anchorX:item.transform.anchorX * (caption ? next.width / current.width : scale)}),
    ...(item.transform?.anchorY !== undefined && {anchorY:item.transform.anchorY * scale}),
    ...(item.transform?.cornerRadius && {cornerRadius:item.transform.cornerRadius * scale}),
  }
}

export function applyWorkbenchFrame(edit:FrameEdit) {
  const current = workbenchCanvasInfo()
  const next = edit.ratio ? targetSize(current,edit.ratio) : {width:current.width,height:current.height}
  const resize = next.width !== current.width || next.height !== current.height
  if (resize && !current.resizable) throw new Error('请返回主时间线或独立序列再调整画幅。')
  const {items,itemById} = useItemsStore.getState()
  const {visible,primary} = workbenchFrameTargets(current,edit.deliveryCopy && edit.mode !== 'subject')
  const ids = edit.clipIds || primary.map(item=>item.id)
  const targets = new Set(ids)
  const subjects = new Map(edit.subjects?.map(value=>[value.id,value.box]))
  if (targets.size !== ids.length || ids.some(id=>!itemById[id] || !isPicture(itemById[id]!,edit.deliveryCopy))) throw new Error('目标画面片段已变化。')
  if (edit.mode === 'subject' && (!edit.subjects || subjects.size !== targets.size || edit.subjects.length !== targets.size ||
      [...targets].some(id=>!subjects.has(id)) || [...subjects.values()].some(box=>box &&
      (box.length !== 4 || box.some(n=>!Number.isFinite(n) || n < 0 || n > 1) || box[0]! >= box[2]! || box[1]! >= box[3]!)))) {
    throw new Error('自动构图结果与所选片段不一致。')
  }
  const updates: {id:string;patch:Partial<TimelineItem>}[] = []
  let fallbacks = 0
  let cropped = 0
  for (const item of items) {
    const caption = item.type === 'subtitle' || item.type === 'text' && item.textRole === 'caption'
    const layout = resize && item.type !== 'audio'
    const transcript = resize && (item.type === 'audio' || item.type === 'video') ? item.transcriptCaptions : undefined
    const captionStyle = transcript?.style
    const focus = targets.has(item.id) && (edit.mode !== 'fit' || !edit.ratio || Boolean(edit.clipIds))
    if (!layout && !focus && !captionStyle) continue
    const track = visible.get(item.trackId)
    if (!track) {
      if (focus) throw new Error(`「${item.label}」所在轨道已隐藏。`)
      continue
    }
    if (track.locked && !edit.deliveryCopy) throw new Error(`请先解锁「${track.name}」轨道，再调整画幅或构图。`)
    const scale = Math.min(next.width / current.width,next.height / current.height)
    const captionTransform = captionStyle?.transform
    const captionPatch = captionStyle && transcript ? {transcriptCaptions:{...transcript,style:{...captionStyle,
      ...(captionStyle.fontSize && !edit.keepCaptions && {fontSize:captionStyle.fontSize * scale}),...(captionTransform && {transform:{...captionTransform,
        ...(captionTransform.x !== undefined && {x:captionTransform.x * next.width / current.width}),
        ...(captionTransform.y !== undefined && {y:captionTransform.y * next.height / current.height}),
        ...(captionTransform.width !== undefined && {width:captionTransform.width * next.width / current.width}),
        ...(captionTransform.height !== undefined && {height:captionTransform.height * scale}),
      }}),
    }}} : {}
    if (!layout && !focus) {
      updates.push({id:item.id,patch:captionPatch})
      continue
    }
    const keyframes = useKeyframesStore.getState().getKeyframesForItem(item.id)
    if (item.transformParent || keyframes?.properties.some(track=>['x','y','width','height','anchorX','anchorY','rotation','fontSize','cornerRadius'].includes(track.property)) ||
        keyframes?.vectorProperties?.length ||
        item.motionLayers?.length || item.motionModifiers?.length || item.cornerPin) {
      throw new Error(`「${item.label}」带有绑定、透视或动画。请在 FreeCut 调整这个镜头的取景。`)
    }
    let patch:Partial<TimelineItem>
    if (focus) {
      const source = getSourceDimensions(item)
      if (!source) throw new Error(`无法读取「${item.label}」的素材尺寸。`)
      if (Math.abs(item.transform?.rotation ?? 0) > 1e-5 || item.crop && [item.crop.left,item.crop.right,item.crop.top,item.crop.bottom].some(Boolean) ||
          edit.mode === 'subject' && (item.transform?.flipHorizontal || item.transform?.flipVertical)) {
        throw new Error(`「${item.label}」带有旋转、翻转或原有裁切。请在 FreeCut 调整这个片段的取景。`)
      }
      const result = fittedPicture(source,next,edit.mode,edit.anchor,subjects.get(item.id))
      if (result.fallback) fallbacks++
      else if (edit.mode !== 'fit') cropped++
      const {width,height} = result.transform
      patch = {transform:{...item.transform,...result.transform,
        ...(item.transform?.anchorX !== undefined && {anchorX:width / 2}),
        ...(item.transform?.anchorY !== undefined && {anchorY:height / 2})}}
    } else {
      patch = {transform:scaledTransform(item,current,next,caption),
        ...((item.type === 'subtitle' || item.type === 'text') && item.fontSize && !(caption && edit.keepCaptions) && {fontSize:item.fontSize * scale})}
    }
    const existing = resolveTransform(item,current,getSourceDimensions(item))
    const geometry = patch.transform!
    if (!layout && ['width','height','x','y'].every(key=>Math.abs(geometry[key as keyof Size | 'x' | 'y']! - existing[key as keyof Size | 'x' | 'y']) < 1e-5)) continue
    updates.push({id:item.id,patch:{...patch,...captionPatch}})
  }
  if (!resize && !updates.length) return [fallbacks ? '样帧无法确认安全的裁切范围，当前完整画面无需修改' : '画面已符合所选画幅和构图']
  if (resize) setWorkbenchCanvasSize(current,next)
  for (const {id,patch} of updates) updateItem(id,patch)
  return [
    ...(resize ? [`将当前序列画幅改为 ${edit.ratio}（${next.width} × ${next.height}）`] : []),
    ...(cropped ? [edit.mode === 'subject' ? `按样帧为 ${cropped} 个镜头保留主体` : `按${{center:'居中',left:'靠左',right:'靠右',top:'靠上',bottom:'靠下'}[edit.anchor]}裁切 ${cropped} 个片段`] : []),
    ...(fallbacks ? [`${fallbacks} 个片段主体边界不明确或超出裁切范围，完整保留画面`] : []),
    ...(!cropped && !fallbacks && updates.length ? ['完整保留画面并适配当前画幅'] : []),
  ]
}

export async function readWorkbenchFrameSamples(projectId:string,clipId:string,verify:()=>void) {
  verify()
  const item = useItemsStore.getState().itemById[clipId]
  const {visible} = workbenchFrameTargets(workbenchCanvasInfo())
  if (!item || !isPicture(item) || !item.mediaId || !visible.has(item.trackId) || visible.get(item.trackId)?.locked) {
    throw new Error('目标不是当前剪辑中的可读画面片段。')
  }
  const media = (await mediaLibraryService.getMediaForProject(projectId)).find(row=>row.id === item.mediaId)
  const source = media && await mediaLibraryService.getMediaFile(media)
  if (!media || !source) throw new Error(`无法读取「${item.label}」的原素材。`)
  verify()
  const file = new File([source],media.fileName,{type:media.mimeType || source.type})
  const fps = useTimelineSettingsStore.getState().fps
  const sourceFps = item.sourceFps || media.fps || fps
  const start = item.type === 'video' ? item.sourceStart ?? item.trimStart ?? item.offset ?? 0 : 0
  const end = item.type === 'video' ? Math.min(item.sourceEnd ?? Infinity,media.duration > 0 ? media.duration * sourceFps : Infinity,
    start + Math.max(1,timelineToSourceFrames(item.durationInFrames,item.speed ?? 1,fps,sourceFps))) : 0
  const times = item.type === 'image' ? [0] : end > start ?
    (item.durationInFrames <= 5 ? [0.5] : [0.15,0.5,0.85]).map(part=>(start + (end - start) * part) / sourceFps) : []
  if (!times.length) throw new Error('当前片段没有可读取的画面区间。')
  async function sample(thumbnail:Blob) {
    verify()
    const bytes = new Uint8Array(await thumbnail.arrayBuffer())
    if (bytes.byteLength > 120_000) throw new Error('样帧过大，请将素材缩小后重试。')
    const data = []
    for (let offset=0; offset<bytes.length; offset+=8192) data.push(String.fromCharCode(...bytes.subarray(offset,offset + 8192)))
    return {mediaType:thumbnail.type,data:btoa(data.join(''))}
  }
  if (item.type === 'image') return [await sample(await generateThumbnail(file,{maxSize:384,quality:0.76}))]

  const [mb] = await Promise.all([import('mediabunny'),ensureProResDecoderRegistered()])
  const input = new mb.Input({source:new mb.BlobSource(file),formats:mb.ALL_FORMATS})
  try {
    const video = await input.getPrimaryVideoTrack()
    if (!video) throw new Error('素材没有可读取的视频轨。')
    const scale = Math.min(1,384 / Math.max(video.displayWidth,video.displayHeight))
    const sink = new mb.CanvasSink(video,{width:Math.max(1,Math.round(video.displayWidth * scale)),
      height:Math.max(1,Math.round(video.displayHeight * scale)),fit:'fill',poolSize:1})
    const frames = []
    for (const timestamp of times) {
      verify()
      const wrapped = await sink.getCanvas(timestamp)
      if (!wrapped || wrapped.timestamp >= end / sourceFps || wrapped.timestamp + wrapped.duration <= start / sourceFps) {
        throw new Error('无法读取指定裁切区间内的画面。')
      }
      const raster = wrapped.canvas
      const thumbnail = 'convertToBlob' in raster ? await raster.convertToBlob({type:'image/webp',quality:0.76})
        : await new Promise<Blob>((resolve,reject)=>raster.toBlob(blob=>blob ? resolve(blob) : reject(new Error('无法读取视频样帧。')),'image/webp',0.76))
      frames.push(await sample(thumbnail))
    }
    return frames
  } finally {
    input.dispose()
  }
}
