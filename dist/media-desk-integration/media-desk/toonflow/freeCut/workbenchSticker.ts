import { getMediaType } from '@/features/media-library/utils/validation'
import { addItemsOnNewTracks, removeItems, updateItem } from '@/features/timeline/stores/actions/item-actions'
import { useItemsStore } from '@/features/timeline/stores/items-store'
import { createDefaultShapeItem } from '@/features/timeline/utils/generated-layer-items'
import { getLinkedAndAttachedItemIds } from '@/features/timeline/utils/linked-items'
import { buildMediaTimelineItem } from '@/features/timeline/utils/media-timeline-item-builder'
import { createOverlayLayerTrack } from '@/features/timeline/utils/new-track-zone-media'
import type { MaskVertex } from '@/types/masks'
import type { MediaMetadata } from '@/types/storage'
import type { ShapeItem, ShapeType, TimelineItem } from '@/types/timeline'
import { workbenchCanvasInfo, workbenchFrameTargets } from './workbenchFrame'
import type { WorkbenchMediaReference } from './workbenchMedia'

type Preset = 'star' | 'heart' | 'sparkle' | 'arrow' | 'check'
type Range = {start:number;end:number}
type Layout = {position?:'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center';size?:'small' | 'medium' | 'large';range?:Range}
export type StickerEdit =
  | ({op:'addSticker';clipId?:string;asset:{preset:Preset} | WorkbenchMediaReference} & Layout)
  | ({op:'updateSticker';id:string;clipId?:string;sequenceTime?:true} & Layout)
  | {op:'removeSticker';id:string;clipId?:string}

const points = (vertices: MaskVertex['position'][]): MaskVertex[] =>
  vertices.map(position=>({position,inHandle:[0,0],outHandle:[0,0]}))

const presets: Record<Preset,{label:string;shapeType:ShapeType;style:Partial<Pick<ShapeItem,'fillColor' | 'points' | 'innerRadius' | 'pathVertices'>>}> = {
  star:{label:'星星贴纸',shapeType:'star',style:{fillColor:'#ffce55',innerRadius:0.48}},
  heart:{label:'爱心贴纸',shapeType:'heart',style:{fillColor:'#ff6b91'}},
  sparkle:{label:'闪光贴纸',shapeType:'star',style:{fillColor:'#f6daff',points:4,innerRadius:0.24}},
  arrow:{label:'箭头贴纸',shapeType:'path',style:{fillColor:'#62c9ff',pathVertices:points(
    [[.08,.36],[.52,.36],[.52,.12],[.93,.5],[.52,.88],[.52,.64],[.08,.64]])}},
  check:{label:'对勾贴纸',shapeType:'path',style:{fillColor:'#55df98',pathVertices:points(
    [[.06,.52],[.20,.38],[.39,.59],[.80,.18],[.94,.32],[.39,.89]])}},
}

const endOf = (item:TimelineItem)=>item.from + item.durationInFrames
const scale = {small:.12,medium:.21,large:.34}

function place(item:TimelineItem,layout:Layout,{width,height}:ReturnType<typeof workbenchCanvasInfo>,initial = false) {
  const transform = item.transform
  if (!transform) throw new Error('贴纸没有可编辑的画面位置。')
  const {position,size} = layout
  const limit = scale[size ?? 'medium'] * Math.min(width,height)
  const currentWidth = transform.width ?? width
  const currentHeight = transform.height ?? height
  const factor = size || initial ? limit / Math.max(1,currentWidth,currentHeight) : 1
  const w = currentWidth * factor
  const h = currentHeight * factor
  const margin = Math.min(width,height) * .06
  return {...transform,width:w,height:h,
    x:!position ? transform.x : position === 'center' ? 0 : (position.endsWith('left') ? -1 : 1) * (width / 2 - w / 2 - margin),
    y:!position ? transform.y : position === 'center' ? 0 : (position.startsWith('top') ? -1 : 1) * (height / 2 - h / 2 - margin)}
}

function frames(range:Range | undefined,origin:number,limit:number,fps:number) {
  const from = origin + (range ? Math.round(range.start * fps) : 0)
  const end = range ? origin + Math.round(range.end * fps) : limit
  if (!Number.isSafeInteger(end) || !Number.isSafeInteger(from) || from < origin || end > limit || end <= from) {
    throw new Error('贴纸的显示范围须在目标片段或序列时长内，且至少一帧。')
  }
  return {from,durationInFrames:end - from}
}

export function applyWorkbenchSticker(edit:StickerEdit,assets?:ReadonlyMap<string,MediaMetadata>) {
  const {items,itemById,tracks} = useItemsStore.getState()
  const canvas = workbenchCanvasInfo()
  const {visible} = workbenchFrameTargets(canvas)
  const fps = canvas.fps
  const end = items.filter(item=>!item.workbenchSticker && visible.has(item.trackId)).reduce((last,item)=>Math.max(last,endOf(item)),0)
  const anchor = (id:string)=>{
    const item = itemById[id]
    const track = item && visible.get(item.trackId)
    if (!item || item.workbenchSticker || !['video','image'].includes(item.type) || !track || track.locked) {
      throw new Error('目标镜头已移除、隐藏或锁定，请选择当前可编辑的镜头。')
    }
    return item
  }
  if (edit.op === 'addSticker') {
    if ([...visible.values()].some(track=>track.solo)) throw new Error('请先关闭轨道独奏，再添加贴纸。')
    const clip = edit.clipId ? anchor(edit.clipId) : undefined
    const timing = frames(edit.range,clip?.from ?? 0,clip ? endOf(clip) : end,fps)
    const overlay = createOverlayLayerTrack({tracks,activeTrackId:null})
    if (!overlay) throw new Error('无法在当前时间线中创建贴纸图层。')
    const {trackId} = overlay
    const props = {...timing,trackId,canvasWidth:canvas.width,canvasHeight:canvas.height}
    const preset = 'preset' in edit.asset ? presets[edit.asset.preset] : undefined
    let item:TimelineItem
    if (preset) {
      item = {...createDefaultShapeItem({...props,shapeType:preset.shapeType}),...preset.style,label:preset.label}
    } else {
      const asset = 'mediaId' in edit.asset ? assets?.get(edit.asset.mediaId) : undefined
      if (!asset) throw new Error('当前剪辑稿没有匹配的贴纸素材。')
      const mediaType = getMediaType(asset.mimeType)
      if (mediaType !== 'image' && mediaType !== 'lottie') throw new Error('贴纸素材需要是图片或 Lottie 动画。')
      item = buildMediaTimelineItem({...props,media:asset,mediaId:asset.id,mediaType,label:asset.fileName,
        projectFps:fps,blobUrl:'',placement:{...timing,trackId},originId:crypto.randomUUID()})
    }
    item.workbenchSticker = {clipId:edit.clipId,preset:'preset' in edit.asset ? edit.asset.preset : undefined}
    item.transform = place(item,{...edit,position:edit.position ?? 'top-right'},canvas,true)
    addItemsOnNewTracks([item],overlay.tracks.map(track=>track.id === trackId ? {...track,name:'贴纸'} : track))
    return `为${clip ? `「${clip.label}」` : '当前序列'}添加「${item.label}」`
  }
  const item = itemById[edit.id]
  const track = item && visible.get(item.trackId)
  if (!item?.workbenchSticker || !track || track.locked) throw new Error('目标贴纸已移除、隐藏或锁定，请先核对当前时间线。')
  if (edit.clipId) {
    const clip = anchor(edit.clipId)
    if (item.workbenchSticker.clipId !== clip.id || item.from < clip.from || endOf(item) > endOf(clip)) {
      throw new Error('贴纸已移出原镜头范围。请在 FreeCut 核对当前贴纸位置。')
    }
  }
  if (getLinkedAndAttachedItemIds(items,item.id).some(id=>id !== item.id)) throw new Error('该贴纸已与其他图层关联，请在 FreeCut 中调整。')
  if (item.transformParent || items.some(other=>other.transformParent?.parentItemId === item.id)) {
    throw new Error('该贴纸参与了图层变换绑定，请在 FreeCut 中调整。')
  }
  if (edit.op === 'removeSticker') {
    removeItems([item.id])
    return `移除「${item.label}」`
  }
  const clip = edit.range && !edit.sequenceTime && item.workbenchSticker.clipId ? anchor(item.workbenchSticker.clipId) : undefined
  const timing = edit.range ? frames(edit.range,clip?.from ?? 0,clip ? endOf(clip) : end,fps) : undefined
  if (timing && items.some(other=>other.id !== item.id && other.trackId === item.trackId &&
    other.from < timing.from + timing.durationInFrames && timing.from < endOf(other))) {
    throw new Error('目标时间已有同轨图层，请选择其他时间，或在 FreeCut 中将贴纸移到独立轨道。')
  }
  const transform = edit.position || edit.size ? place(item,edit,canvas) : undefined
  const workbenchSticker = edit.sequenceTime ? {...item.workbenchSticker,clipId:undefined} : item.workbenchSticker
  updateItem(item.id,{...timing,...(transform && {transform}),workbenchSticker})
  return `调整「${item.label}」`
}
