import { createProject, getProject, getProjectMediaIds, updateProject } from '@/infrastructure/storage'
import { setWorkspaceRoot } from '@/infrastructure/storage/workspace-fs/root'
import { readJson, writeJsonAtomic } from '@/infrastructure/storage/workspace-fs/fs-primitives'
import { createProjectObject } from '@/features/projects/utils/project-helpers'
import { mediaLibraryService } from '@/features/media-library/services/media-library-service'
import { buildMediaTimelineItems } from '@/features/timeline/utils/media-timeline-item-builder'
import { createClassicTrack, createDefaultClassicTracks } from '@/features/timeline/utils/classic-tracks'
import { buildCaptionTrackAbove, buildSubtitleSegmentForClip } from '@/features/media-library/utils/caption-items'
import { saveTimeline } from '@/features/timeline/stores/timeline-persistence'
import { useTimelineSettingsStore } from '@/features/timeline/stores/timeline-settings-store'
import { useItemsStore } from '@/features/timeline/stores/items-store'
import { useTransitionsStore } from '@/features/timeline/stores/transitions-store'
import { getLinkedItems } from '@/features/timeline/utils/linked-items'
import { resolveTrackRenderState } from '@/runtime/composition-runtime/utils/scene-assembly'
import { getVideoTargetTimeSeconds } from '@/runtime/composition-runtime/utils/video-timing'
import { canAddTransition } from '@/features/timeline/utils/transition-utils'
import type { ProjectTimeline } from '@/types/project'
import type { MediaMetadata } from '@/types/storage'
import type { AudioItem, TimelineItem, TimelineTrack, VideoItem } from '@/types/timeline'
import { createWorkbenchDeliveryVariants, editWorkbenchTimeline, inspectWorkbenchTimeline, readWorkbenchCaptionText, workbenchTimelineRevision, type TimelineEdit, type TimelinePlayback } from './workbenchTimeline'
import { useCompositionNavigationStore } from '@/features/timeline/stores/composition-navigation-store'
import { useCompositionsStore } from '@/features/timeline/stores/compositions-store'
import { useSequencesStore } from '@/features/timeline/stores/sequences-store'
import { useMarkersStore } from '@/features/timeline/stores/markers-store'
import { getExportRange, hasInOutRange } from '@/features/export/utils/export-range'
import { scaledResolution } from '@/features/export/utils/export-options'
import { workbenchEmbedded, workbenchTimelinePreview } from './workbenchMode'
import { openWorkbenchDraft, recoverWorkbenchDraft } from './workbenchDraft'
import { prepareWorkbenchCaptions } from './workbenchCaptions'
import { readWorkbenchFrameSamples, workbenchCanvasInfo, workbenchFrameTargets } from './workbenchFrame'
import { findWorkbenchMediaAssets, loadWorkbenchMediaAssets, workbenchMediaHash } from './workbenchMedia'
import { readWorkbenchMusicBeats } from './workbenchMusic'
import { planWorkbenchContinuation } from './workbenchClip'
import type { AgentExportRequest, AgentExportState } from './workbenchAgentExport'

type Clip = { key: string; name: string; fileName: string; kind: 'IMAGE' | 'VIDEO' | 'AUDIO'; start?: number; end?: number; caption?: string; anchor?: string;
  musicTiming?: {from:number;to:number};
  soundtrack?: true; voiceTrack?: true; hasNarration?: boolean; dialogue?: { offset:number; limit:number }; effect?: { offset:number; limit:number; gain:number };
  voiceCues?: { startMs:number; endMs:number; text:string }[];
  dialogueCues?: { offset:number; limit:number; text:string }[] }
type Seed = { id: string; lockId: string; sessionId: string; name: string; clips: Clip[]; orderedBatch?: boolean }
type ImportedSource = string | { name: string; clipId?: string; mediaId?: string; sourceFile?: string }
type SeedAsset = { clip: Clip; media: MediaMetadata }
type DeliverySnapshot = {sequenceId: string | null; clips: Clip[]}
type Sequence = NonNullable<ProjectTimeline['compositions']>[number]
export type WorkbenchExportOptions = {
  container?: 'mp4' | 'mov' | 'webm' | 'mkv'
  shortEdge?: number
  fps?: number
  range?: 'full' | 'marked'
  subtitleMode?: 'sidecar'
}
export type WorkbenchExportRequest = {sequenceId: string | null; revision: string; options?: WorkbenchExportOptions}
const agentExports = new Map<string, AgentExportState & { revision: string }>()
const playablePreviews = new Map<string,string>()
const shotSlot = (key:string) => /^([a-z\d-]+\/[1-9]\d*)\/[^/]+$/i.exec(key)?.[1]
const orderedSequencePrefix = 'workbench-ordered-'
const deliveryPath = ['canvasDeliverySequence.json']
const indexPath = ['canvasSources.json']

function clipSlot(clip: Clip) {
  return clip.kind === 'VIDEO' ? shotSlot(clip.key) ?? clip.key : clip.key
}

function previousDeliverySnapshot(
  clips: Clip[],
  timeline: ProjectTimeline | undefined,
  imported: Readonly<Record<string,ImportedSource>>,
): DeliverySnapshot | null {
  if (!timeline) return null
  const sequenceId = timeline.topLevelSequenceIds?.findLast(id=>id.startsWith(orderedSequencePrefix))
  const base = sequenceId ? timeline.compositions?.find(row=>row.id === sequenceId) : timeline
  if (!base) return null
  const keys = [...new Set(base.items.filter(item=>item.type === 'video' && item.originId?.startsWith('workbench:'))
    .map(item=>item.originId!.slice('workbench:'.length)))]
  const sources = []
  for (const clip of clips) {
    const matches = clip.kind === 'VIDEO' ? keys.filter(key=>(shotSlot(key) ?? key) === clipSlot(clip)) : [clip.key]
    const [key] = matches
    if (matches.length !== 1 || !key) return null
    const old = imported[key]
    if (typeof old !== 'object' || !old.sourceFile) return null
    sources.push({...clip,key,fileName:old.sourceFile})
  }
  return {sequenceId:sequenceId ?? null,clips:sources}
}

function savedDeliverySequence(
  timeline: ProjectTimeline,
  original: DeliverySnapshot,
  metadata: {fps:number; width:number; height:number; backgroundColor?:string},
): Omit<Sequence,'id' | 'name' | 'editorKind'> | undefined {
  if (original.sequenceId) return timeline.compositions?.find(row=>row.id === original.sequenceId)
  return {
    tracks:timeline.tracks,items:timeline.items,transitions:timeline.transitions,keyframes:timeline.keyframes,
    busAudioEq:timeline.busAudioEq,markers:timeline.markers,inPoint:timeline.inPoint,outPoint:timeline.outPoint,
    durationInFrames:Math.max(0,...timeline.items.map(item=>item.from + item.durationInFrames)),...metadata,
  }
}

function recordedSubtitle(clip: Clip,audio: AudioItem,tracks: TimelineTrack[],
  {fps,width,height}: {fps:number; width:number; height:number}) {
  const order = Math.min(...tracks.filter(track=>track.kind === 'video').map(track=>track.order),tracks.length)
  const track = {...buildCaptionTrackAbove(tracks,order),id:'track-voice-captions-' + crypto.randomUUID(),name:'旁白字幕'}
  const subtitle = buildSubtitleSegmentForClip({trackId:track.id,clip:audio,timelineFps:fps,canvasWidth:width,canvasHeight:height,
    cues:clip.voiceCues!.map(({startMs,endMs,text},index)=>({id:'voice-' + index,startSeconds:startMs / 1000,endSeconds:endMs / 1000,text})),
    source:{type:'subtitle-import',format:'srt',fileName:'旁白录音',importedAt:Date.now()},label:'旁白字幕'})
  if (subtitle) return {track,subtitle:{...subtitle,originId:'workbench:' + clip.key}}
}

function captionedSavedSequence(timeline: ProjectTimeline,original: DeliverySnapshot | null,ordered: SeedAsset[],
  metadata: {fps:number; width:number; height:number; backgroundColor?:string}) {
  const voice = ordered.find(row=>row.clip.voiceCues?.length)
  const previousVoice = original?.clips.find(row=>row.voiceTrack)
  if (!voice || !original || !previousVoice || previousVoice.fileName !== voice.clip.fileName ||
      JSON.stringify(original.clips.filter(row=>!row.voiceTrack)) !== JSON.stringify(ordered.map(row=>row.clip).filter(row=>!row.voiceTrack))) return
  const previous = savedDeliverySequence(timeline,original,metadata)
  if (!previous) return
  const oldOrigin = 'workbench:' + previousVoice.key
  const previousItems = previous.items as TimelineItem[]
  const recorded = previousItems.filter((item):item is AudioItem=>item.type === 'audio' && item.originId === oldOrigin && item.mediaId === voice.media.id)
  if (!recorded.length || recorded.some(item=>item.isReversed)) {
    throw new Error('已保存的剪辑稿缺少可对齐的原旁白片段，请在 FreeCut 核对。')
  }
  const tracks = previous.tracks.map(track=>({...track,items:[] as TimelineItem[]}))
  const items = previousItems.filter(item=>item.type !== 'subtitle' || item.originId !== oldOrigin)
  const nextOrigin = 'workbench:' + voice.clip.key
  let captioned = false
  for (const clip of recorded) {
    const index = items.indexOf(clip)
    const audio = {...clip,originId:nextOrigin,linkedGroupId:clip.linkedGroupId || crypto.randomUUID()}
    items[index] = audio
    const result = recordedSubtitle(voice.clip,audio,tracks,previous)
    if (result) {
      captioned = true
      tracks.push(result.track)
      items.push(result.subtitle)
    }
  }
  if (!captioned) throw new Error('录音字幕没有落在剪辑后的旁白时间范围内。')
  return {...previous,tracks,items:items as ProjectTimeline['items']}
}

function carriedSequence(
  timeline: ProjectTimeline,
  original: DeliverySnapshot | null,
  ordered: SeedAsset[],
  originals: ReadonlyMap<string, MediaMetadata>,
  metadata: {fps:number; width:number; height:number; backgroundColor?:string},
): Omit<Sequence,'id' | 'name' | 'editorKind'> | undefined {
  if (!original || original.clips.length !== ordered.length) return
  const before = new Map(original.clips.map(clip=>[clipSlot(clip),clip]))
  const comparable = (clip:Clip) => JSON.stringify({...clip, name:undefined, key:clipSlot(clip),
    anchor:clip.anchor && (shotSlot(clip.anchor) ?? clip.anchor), fileName:clip.kind === 'VIDEO' ? undefined : clip.fileName})
  const revisions = new Map<string, SeedAsset>()
  for (const replacement of ordered) {
    const previous = before.get(clipSlot(replacement.clip))
    if (!previous || comparable(previous) !== comparable(replacement.clip)) return
    if (previous.key === replacement.clip.key && previous.fileName === replacement.clip.fileName) continue
    const oldMedia = originals.get(previous.key)
    const next = replacement.media
    if (!oldMedia || next.fps !== oldMedia.fps || next.width !== oldMedia.width || next.height !== oldMedia.height ||
        Boolean(next.audioCodec) !== Boolean(oldMedia.audioCodec) || next.duration + 1e-6 < oldMedia.duration) return
    revisions.set(previous.key,replacement)
  }
  if (!revisions.size) return
  const previousSequence = savedDeliverySequence(timeline,original,metadata)
  if (!previousSequence) return
  const found = new Set<string>()
  const items = []
  for (const item of previousSequence.items) {
    const key = item.originId?.startsWith('workbench:') && item.originId.slice('workbench:'.length)
    const replacement = key && revisions.get(key)
    if (!replacement) { items.push(item); continue }
    if (!key || item.mediaId !== originals.get(key)?.id || item.isReversed || item.reverseConformStatus ||
        item.type !== 'video' && item.type !== 'audio') return
    if (item.type === 'video') found.add(key)
    const {clip,media} = replacement
    items.push({...item,mediaId:media.id,originId:'workbench:' + clip.key,src:'',thumbnailUrl:undefined,
      waveformData:undefined,sourceDuration:Math.round(media.duration * (item.sourceFps || previousSequence.fps))})
  }
  if (found.size !== revisions.size) return
  return {...previousSequence,items}
}

async function completePartialSequence(
  project: NonNullable<Awaited<ReturnType<typeof getProject>>>,
  timeline: ProjectTimeline,
  original: DeliverySnapshot | null,
  ordered: SeedAsset[],
  imported: Record<string,ImportedSource>,
  warnings: string[],
): Promise<Omit<Sequence,'id' | 'name' | 'editorKind'> | undefined> {
  if (!original || original.clips.length >= ordered.length) return
  const previous = savedDeliverySequence(timeline,original,project.metadata)
  if (!previous) return
  const retained = new Map(original.clips.map(clip=>[clip.key,clip.fileName]))
  if (!original.clips.every(clip=>ordered.some(row=>row.clip.key === clip.key && row.clip.fileName === clip.fileName))) return
  const missing = ordered.filter(({clip})=>!retained.has(clip.key))
  if (original.clips.some(clip=>clip.soundtrack && clip.musicTiming)) {
    const videoKeys = new Set(missing.filter(({clip})=>clip.kind === 'VIDEO' && clip.musicTiming).map(({clip})=>clip.key))
    if (!videoKeys.size || !missing.every(({clip})=>videoKeys.has(clip.key) || clip.kind === 'AUDIO' && clip.anchor && videoKeys.has(clip.anchor))) return
    const addition = await buildSeedTimeline(project.id,missing,imported,warnings,{
      ...project,metadata:{...project.metadata,width:previous.width,height:previous.height,fps:previous.fps},
      timeline:{tracks:previous.tracks,items:[]},
    })
    const items = addition.timeline.items
    if (items.filter(item=>item.type === 'video').length !== videoKeys.size ||
        items.some(item=>previous.items.some(old=>old.trackId === item.trackId &&
          old.from < item.from + item.durationInFrames && item.from < old.from + old.durationInFrames))) return
    return {...previous,tracks:addition.timeline.tracks,items:[...previous.items,...items],
      durationInFrames:Math.max(previous.durationInFrames,...items.map(item=>item.from + item.durationInFrames))}
  }
  const picture = ordered.filter(({clip})=>clip.kind === 'VIDEO')
  const addedPictures = new Set(picture.filter(({clip})=>!retained.has(clip.key)).map(({clip})=>clip.key))
  const videoKeys = new Set(picture.map(({clip})=>clip.key))
  if (missing.some(({clip})=>!addedPictures.has(clip.key) &&
      !(clip.kind === 'AUDIO' && (clip.soundtrack || clip.voiceTrack || clip.anchor && videoKeys.has(clip.anchor))))) return
  const positions = new Map<string,number>()
  let lastEnd = 0
  for (const {clip} of picture) {
    if (!addedPictures.size) break
    if (!retained.has(clip.key)) continue
    const fragments = previous.items.filter(item=>item.type === 'video' && item.originId === 'workbench:' + clip.key)
    const from = Math.min(...fragments.map(item=>item.from))
    if (!fragments.length || from < lastEnd) return
    positions.set(clip.key,from)
    lastEnd = Math.max(...fragments.map(item=>item.from + item.durationInFrames))
  }
  const insertions = new Map<number,SeedAsset[]>()
  for (const [index,asset] of picture.entries()) {
    if (!addedPictures.has(asset.clip.key)) continue
    const following = picture.slice(index+1).find(row=>positions.has(row.clip.key))
    const at = following ? positions.get(following.clip.key)! : previous.durationInFrames
    if (!insertions.has(at)) insertions.set(at,[])
    insertions.get(at)!.push(asset,...missing.filter(({clip})=>clip.anchor === asset.clip.key))
  }
  const itemsById = new Map(previous.items.map(item=>[item.id,item]))
  // Keep the original draft available if the new clip crosses an existing edit.
  for (const at of insertions.keys()) {
    if (previous.items.some(item=>item.from < at && item.from + item.durationInFrames > at) ||
        previous.transitions?.some(transition=>(itemsById.get(transition.leftClipId)?.from ?? at) < at &&
          (itemsById.get(transition.rightClipId)?.from ?? -1) >= at)) return
  }
  let tracks = previous.tracks
  let shift = 0
  const added: ProjectTimeline['items'] = []
  const offsets: {at:number;frames:number}[] = []
  for (const [at,assets] of insertions) {
    const result = await buildSeedTimeline(project.id,assets,imported,warnings,{
      ...project,metadata:{...project.metadata,width:previous.width,height:previous.height,fps:previous.fps},
      timeline:{tracks,items:[]},
    })
    tracks = result.timeline.tracks
    added.push(...result.timeline.items.map(item=>({...item,from:item.from + at + shift})))
    const frames = Math.max(0,...result.timeline.items.map(item=>item.from + item.durationInFrames))
    shift += frames
    offsets.push({at,frames})
  }
  const shifted = (frame:number) => frame + offsets.reduce((sum,part)=>sum + (frame >= part.at ? part.frames : 0),0)
  let items = [...previous.items.map(item=>({...item,from:shifted(item.from)})),...added]
  const remainingAudio = missing.filter(({clip})=>clip.kind === 'AUDIO' && (!clip.anchor || !addedPictures.has(clip.anchor)))
  const score = addedPictures.size && ordered.find(({clip})=>clip.soundtrack && retained.has(clip.key))
  if (score) remainingAudio.push(score)
  if (remainingAudio.length) {
    const result = await buildSeedTimeline(project.id,remainingAudio,imported,warnings,{
      ...project,metadata:{...project.metadata,width:previous.width,height:previous.height,fps:previous.fps},
      timeline:{tracks,items},
    },Boolean(score),added)
    tracks = result.timeline.tracks
    items = result.timeline.items
  }
  return {...previous,tracks,items,
    durationInFrames:Math.max(previous.durationInFrames + shift,...items.map(item=>item.from + item.durationInFrames)),
    markers:previous.markers?.map(marker=>({...marker,frame:shifted(marker.frame)})),
    inPoint:previous.inPoint == null ? undefined : shifted(previous.inPoint),
    outPoint:previous.outPoint == null ? undefined : shifted(previous.outPoint),
  }
}

async function sameMediaBytes(left: Blob, right: Blob | null) {
  if (!right || left.size !== right.size) return false
  const chunkSize = 1024 * 1024
  for (let offset = 0; offset < left.size; offset += chunkSize) {
    const [expected,stored] = await Promise.all([
      left.slice(offset,offset + chunkSize).arrayBuffer(),right.slice(offset,offset + chunkSize).arrayBuffer(),
    ])
    const bytes = new Uint8Array(stored)
    if (!new Uint8Array(expected).every((byte,index)=>byte === bytes[index])) return false
  }
  return true
}

let activeProject = ''
let initialized = false
let saving: Promise<void> | undefined
let releaseDraft: (() => void) | undefined
let editorSession = ''
let initialSequence: string | undefined
let batchSequence: string | null | undefined
let batchImports: { key: string; kind: Clip['kind']; mediaId?: string; voiceCaptions?: boolean }[] | undefined
let editingTimeline = false
function trimOldest(map: Map<string, unknown>, limit = 50) {
  while (map.size > limit) map.delete(map.keys().next().value as string)
}
const timelineReceipts = new Map<string, { signature:string; changes:string[]; revision:string; dirtyRevision:number;
  changed:boolean; saved:boolean; sequenceIds?:string[] }>()

function send(type: string, data: Record<string, unknown> = {}) {
  window.parent.postMessage({ ...data, type: 'freecut:' + type }, window.location.origin)
}

function fromWorkbench(event: MessageEvent) {
  return event.source === window.parent && event.origin === window.location.origin
}

function request<T>(type: string, data: Record<string, unknown> = {}, timeout = 120_000): Promise<T> {
  const requestId = crypto.randomUUID()
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      window.clearTimeout(timer)
      window.removeEventListener('message', receive)
    }
    const receive = (event: MessageEvent) => {
      if (!fromWorkbench(event) || event.data?.type !== 'freecut:reply' || event.data.requestId !== requestId) return
      cleanup()
      if (event.data.error) reject(event.data.code === 'ENOENT'
        ? new DOMException(event.data.error, 'NotFoundError') : new Error(event.data.error))
      else resolve(event.data.value)
    }
    const timer = window.setTimeout(() => {
      cleanup()
      reject(new Error('创作工作台请求超时。'))
    }, timeout)
    window.addEventListener('message', receive)
    send(type, { ...data, requestId })
  })
}

async function acquireDraft(id: string) {
  await new Promise<void>((resolve, reject) => {
    void navigator.locks.request('deepoperation-freecut:' + id, { ifAvailable: true }, lock => {
      if (!lock) throw new Error('该剪辑组已在另一个页面打开。')
      return new Promise<void>(release => {
        releaseDraft = release
        resolve()
      })
    }).catch(reject)
  })
}

async function seedProject(seed: Seed, directory: FileSystemDirectoryHandle) {
  const existing = await getProject(seed.id)
  if (!existing?.timeline && !seed.clips.length) throw new Error('组内没有可剪辑的素材。')
  const project = existing ?? await createProject(createProjectObject({
    name: seed.name, width: 1920, height: 1080, fps: 30,
  }, seed.id))
  const imported = await readJson<Record<string, ImportedSource>>(directory, indexPath) ?? {}
  const previousImports = {...imported}
  const storedDelivery = seed.orderedBatch ? await readJson<DeliverySnapshot>(directory,deliveryPath) : null
  const previousDelivery = storedDelivery ?? (seed.orderedBatch ? previousDeliverySnapshot(seed.clips,project.timeline,previousImports) : null)
  const newVoiceTrack = seed.clips.some(clip=>clip.voiceTrack &&
    !(clip.voiceCues?.length ? storedDelivery : previousDelivery)?.clips.some(old=>old.voiceTrack &&
      old.key === clip.key && JSON.stringify(old.voiceCues) === JSON.stringify(clip.voiceCues)))
  const assets: SeedAsset[] = []
  const savedItems = existing?.timeline?.items ?? []
  const savedSeedItems = [...savedItems,...(existing?.timeline?.compositions ?? []).flatMap(sequence=>sequence.items)]
  const knownShots = new Set<number>()
  const shotNumber = (key:string) => {
    const slot = shotSlot(key)
    return slot ? Number(slot.slice(slot.lastIndexOf('/') + 1)) : undefined
  }
  if (seed.orderedBatch) {
    const origins = savedSeedItems.flatMap(item=>
      item.type === 'video' && item.originId?.startsWith('workbench:') ? [item.originId.slice('workbench:'.length)] : [])
    for (const key of [...Object.keys(imported),...origins]) {
      const number = shotNumber(key)
      if (number !== undefined) knownShots.add(number)
    }
  }
  const lastKnownShot = Math.max(0,...knownShots)
  const sequenceUpdateSources = new Map<string, ImportedSource | undefined>()
  const names = new Set(Object.values(imported).map(value => typeof value === 'string' ? value : value.name))
  const unreadable: string[] = []
  let indexChanged = false
  const pendingEffects: {name: string; clipId?: string}[] = []
  let projectMedia: MediaMetadata[] | undefined
  const score = seed.orderedBatch ? seed.clips.find(clip=>clip.soundtrack) : undefined
  const existingScore = score && (imported[score.key] || savedItems.some(item=>item.originId === 'workbench:' + score.key))
  async function savedMedia(source: ImportedSource | undefined) {
    if (!source) return
    const name = typeof source === 'string' ? source : source.name
    projectMedia ??= await mediaLibraryService.getMediaForProject(seed.id)
    if (typeof source === 'object' && source.mediaId) return projectMedia.find(item=>item.id === source.mediaId)
    const matches = projectMedia.filter(item=>item.fileName.toLowerCase() === name)
    return matches.length === 1 ? matches[0] : undefined
  }
  async function importAsset(clip: Clip, blob: Blob) {
    const extension = /\.[^.]+$/.exec(clip.fileName)?.[0] ?? ''
    const base = clip.name.trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').slice(0, 100) || '素材'
    let fileName = base.toLowerCase().endsWith(extension.toLowerCase()) ? base : base + extension
    projectMedia ??= await mediaLibraryService.getMediaForProject(seed.id)
    for (let index = 2; ; index++) {
      if (!names.has(fileName.toLowerCase())) {
        const collision = projectMedia.find(media=>media.fileName.toLowerCase() === fileName.toLowerCase())
        if (!collision) {
          const media = await mediaLibraryService.importWorkbenchFile(new File([blob],fileName,{type:blob.type}),seed.id)
          projectMedia = undefined
          names.add(media.fileName.toLowerCase())
          return media
        }
        if (collision.fileSize === blob.size && await sameMediaBytes(blob,await mediaLibraryService.getMediaFile(collision))) {
          names.add(collision.fileName.toLowerCase())
          return collision
        }
      }
      fileName = `${base} (${index})${extension}`
    }
  }
  function remember(clip: Clip, media: MediaMetadata, clipId?: string) {
    imported[clip.key] = {name:media.fileName.toLowerCase(),mediaId:media.id,sourceFile:clip.fileName,...(clipId && {clipId})}
    indexChanged = true
  }
  for (const clip of seed.clips) {
    const priorSource = imported[clip.key]
    const movedSource = typeof priorSource === 'object' && priorSource.sourceFile && priorSource.sourceFile !== clip.fileName
    if (priorSource && !movedSource) {
      if (clip.effect && typeof priorSource === 'object' && !priorSource.clipId) {
        const priorItem = savedItems.find(item=>item.type === 'audio' && item.originId === 'workbench:' + clip.key)
        if (priorItem) {
          priorSource.clipId = priorItem.id
          indexChanged = true
        } else {
          const media = await savedMedia(priorSource)
          if (media) {
            assets.push({clip,media})
            pendingEffects.push(priorSource)
          }
        }
      }
      continue
    }
    send('progress', { message: `正在导入「${clip.name}」…` })
    try {
      const existingItem = movedSource ? undefined : savedSeedItems.find(item =>
        item.type === clip.kind.toLowerCase() && item.originId === 'workbench:' + clip.key)
      if (existingItem?.mediaId) {
        const metadata = await mediaLibraryService.getMedia(existingItem.mediaId)
        if (metadata) {
          const name = metadata.fileName.toLowerCase()
          names.add(name)
          imported[clip.key] = {name,clipId:existingItem.id,mediaId:metadata.id}
          indexChanged = true
          continue
        }
      }
      const blob = await request<Blob>('source', { key: clip.key })
      const media = await importAsset(clip,blob)
      const slot = seed.orderedBatch && clip.kind === 'VIDEO' && shotSlot(clip.key)
      const alternate = existing?.timeline && slot && (Object.keys(imported).some(key => shotSlot(key) === slot) ||
        savedItems.some(item => item.type === 'video' && item.originId?.startsWith('workbench:') && shotSlot(item.originId.slice('workbench:'.length)) === slot))
      if (!alternate) assets.push({ clip, media })
      const number = clip.kind === 'VIDEO' && seed.orderedBatch ? shotNumber(clip.key) : undefined
      if (alternate || (project.timeline && clip.musicTiming && clip.kind === 'VIDEO') ||
          (number !== undefined && !knownShots.has(number) && number < lastKnownShot)) {
        sequenceUpdateSources.set(clip.key,priorSource)
      }
      remember(clip,media)
    } catch (error) {
      send('sourceError')
      unreadable.push(`「${clip.name}」${error instanceof Error ? error.message : '素材读取失败'}`)
    }
  }
  if (score && existingScore && assets.some(({clip})=>clip.kind === 'VIDEO')) {
    const media = await savedMedia(imported[score.key])
    if (media) assets.push({clip:score,media})
    else unreadable.push(`「${score.name}」的配乐文件不在素材库中`)
  }
  let sequenceId: string | undefined
  if (!project.timeline) {
    if (!assets.length) throw new Error('组内素材无法导入：' + unreadable.join('，'))
    await updateProject(seed.id, await buildSeedTimeline(seed.id, assets, imported, unreadable))
  } else if (seed.orderedBatch && (newVoiceTrack || sequenceUpdateSources.size || project.timeline.topLevelSequenceIds?.some(id=>id.startsWith(orderedSequencePrefix)) ||
      previousDelivery?.clips.some(old=>old.kind === 'VIDEO' && seed.clips.some(now=>clipSlot(now) === clipSlot(old) && now.key !== old.key)))) {
    const ordered: SeedAsset[] = []
    for (const clip of seed.clips) {
      try {
        const entry = imported[clip.key]
        let media = await savedMedia(entry)
        if (!media || typeof entry !== 'object' || entry.sourceFile !== clip.fileName) {
          const blob = await request<Blob>('source',{key:clip.key})
          const recorded = media && await sameMediaBytes(blob,await mediaLibraryService.getMediaFile(media))
          media = recorded && media ? media : await importAsset(clip,blob)
          remember(clip,media,recorded && typeof entry === 'object' ? entry.clipId : undefined)
        }
        ordered.push({clip,media})
      } catch (error) {
        send('sourceError')
        unreadable.push(`「${clip.name}」${error instanceof Error ? error.message : '素材读取失败'}`)
      }
    }
    if (ordered.length === seed.clips.length && ordered.some(({clip})=>clip.kind === 'VIDEO')) {
      const bytes = new TextEncoder().encode(JSON.stringify(ordered.map(({clip:{name:_name,...source}})=>source)))
      const digest = await crypto.subtle.digest('SHA-256', bytes)
      const id = orderedSequencePrefix + Array.from(new Uint8Array(digest), value=>value.toString(16).padStart(2,'0')).join('')
      const { timeline } = project
      const existingSequence = timeline.compositions?.find(sequence=>sequence.id === id)
      if (!existingSequence) {
        const projectionIndex = structuredClone(imported)
        const originals = new Map<string,MediaMetadata>()
        for (const clip of previousDelivery?.clips || []) {
          if (clip.kind !== 'VIDEO') continue
          const media = await savedMedia(previousImports[clip.key])
          if (media) originals.set(clip.key,media)
        }
        let completed: Awaited<ReturnType<typeof completePartialSequence>>
        let carried: Awaited<ReturnType<typeof completePartialSequence>>
        let projection: Awaited<ReturnType<typeof buildSeedTimeline>> | undefined
        try {
          completed = await completePartialSequence(project,timeline,previousDelivery,ordered,projectionIndex,unreadable)
          carried = completed ?? (newVoiceTrack ? undefined : carriedSequence(timeline,previousDelivery,ordered,originals,project.metadata))
          if (!carried && newVoiceTrack) carried = captionedSavedSequence(timeline,previousDelivery,ordered,project.metadata)
          if (!carried && previousDelivery && previousDelivery.clips.length < ordered.length &&
              previousDelivery.clips.every(clip=>ordered.some(row=>row.clip.key === clip.key && row.clip.fileName === clip.fileName))) {
            send('warning',{message:'新素材已导入素材库。请在已保存的时间线中核对插入位置。'})
            return previousDelivery.sequenceId ?? undefined
          }
          if (!carried) projection = await buildSeedTimeline(seed.id,ordered,projectionIndex,unreadable,{...project,timeline:undefined})
        } catch (error) {
          if (!ordered.some(({clip})=>clip.voiceTrack)) throw error
          unreadable.push(String(error instanceof Error ? error.message : error))
          if (indexChanged) await writeJsonAtomic(directory,indexPath,imported)
          send('warning',{message:'剪辑素材提示：' + unreadable.join('，')})
          return previousDelivery?.sequenceId ?? undefined
        }
        const names = new Set((timeline.compositions || []).map(row=>row.name))
        let name = '分镜顺序'
        for (let index = 2; names.has(name); index++) name = `分镜顺序 ${index}`
        const sequence = { ...(carried ?? {tracks:projection!.timeline.tracks,items:projection!.timeline.items,
          durationInFrames:Math.max(0,...projection!.timeline.items.map(item=>item.from + item.durationInFrames)),
          width:projection!.metadata.width,height:projection!.metadata.height,fps:projection!.metadata.fps,
          backgroundColor:project.metadata.backgroundColor}), id,name,editorKind:'sequence' as const }
        await updateProject(seed.id,{timeline:{...timeline,compositions:[...(timeline.compositions || []),sequence],
          topLevelSequenceIds:[...(timeline.topLevelSequenceIds || []),id]}})
        for (const [key,source] of Object.entries(projectionIndex)) {
          const saved = imported[key]
          if (typeof source === 'object' && source.clipId && typeof saved === 'object' && !saved.clipId) {
            saved.clipId = source.clipId
            indexChanged = true
          }
        }
        send('warning',{message:completed ? `新片段已按顺序补入「${name}」。已保留此前保存的剪辑。`
          : carried ? `所选成片已套用到「${name}」。已保留上一条时间线的剪辑。`
          : `本批成片已按镜号排入「${name}」。原序列可继续剪辑。`})
      }
      if (!existingSequence || timeline.topLevelSequenceIds?.includes(id)) sequenceId = id
    } else {
      for (const [key,previousSource] of sequenceUpdateSources) {
        if (previousSource) imported[key] = previousSource
        else delete imported[key]
      }
    }
  } else if (seed.orderedBatch && assets.length) {
    await updateProject(seed.id,await buildSeedTimeline(seed.id, assets, imported, unreadable, project, Boolean(existingScore)))
  }
  indexChanged ||= pendingEffects.some(source=>Boolean(source.clipId))
  if (indexChanged) await writeJsonAtomic(directory, indexPath, imported)
  if (seed.orderedBatch && !unreadable.length && seed.clips.some(clip=>clip.kind === 'VIDEO')) {
    await writeJsonAtomic(directory,deliveryPath,{sequenceId:sequenceId ?? null,clips:seed.clips})
  }
  if (unreadable.length) send('warning', { message: '剪辑素材提示：' + unreadable.join('，') })
  return sequenceId
}

function plannedSubtitleCues(text: string, start: number, duration: number) {
  const width = /\p{Script=Han}/u.test(text) ? 22 : 56
  const lines = (text.match(/[^，。！？；,.!?;\n]+[，。！？；,.!?;]?/gu) ?? [text]).flatMap(sentence => {
    const characters = Array.from(sentence.trim())
    return Array.from({length:Math.ceil(characters.length / width)}, (_,index) =>
      characters.slice(index * width, (index + 1) * width).join('').trim()).filter(Boolean)
  })
  const characters = lines.reduce((total,line) => total + line.length, 0)
  let offset = 0
  return lines.map((line,index) => {
    const startSeconds = start + offset / characters * duration
    offset += line.length
    return { id:`caption-${index}`, text:line, startSeconds, endSeconds:start + offset / characters * duration }
  })
}

async function buildSeedTimeline(projectId: string, assets: SeedAsset[],
  imported: Record<string, ImportedSource>, warnings: string[],
  previous?: Awaited<ReturnType<typeof getProject>>, extendingScore = false, insertedPictures:ProjectTimeline['items'] = []) {
  const firstVisual = assets.find(({ media }) => media.width > 0 && media.height > 0)?.media
  const width = previous?.metadata.width ?? firstVisual?.width ?? 1920
  const height = previous?.metadata.height ?? firstVisual?.height ?? 1080
  const sourceFps = assets.find(({ clip, media }) => clip.kind === 'VIDEO' && media.fps > 0)?.media.fps
  const fps = previous?.metadata.fps ?? (sourceFps ? Math.min(120, Math.max(1, Math.round(sourceFps))) : 30)
  const tracks = previous?.timeline ? previous.timeline.tracks.map(track => ({ ...track, items:[] })) : createDefaultClassicTracks()
  const priorItems = (previous?.timeline?.items ?? []) as TimelineItem[]
  const scoreTracks = new Set(priorItems.filter(item=>item.type === 'audio' && /^workbench:[a-f0-9-]{36}\/soundtrack\/[a-f0-9]{32}$/i.test(item.originId || ''))
    .map(item=>item.trackId))
  const effectTracks = new Set(priorItems.filter(item=>item.type === 'audio' && /^workbench:[a-f0-9-]{36}\/effect\//i.test(item.originId || ''))
    .map(item=>item.trackId))
  function editableTrack(kind: 'video' | 'audio') {
    const candidates = tracks.filter(track => track.kind === kind && !track.locked && !track.isGroup && !scoreTracks.has(track.id) && !effectTracks.has(track.id) &&
      !/^(?:分镜字幕|歌词字幕)(?: \d+)?$/.test(track.name) && !/^(?:配音|配乐|音效|整片旁白)(?: \d+)?$/.test(track.name) &&
      !priorItems.some(item => item.trackId === track.id && item.type === 'subtitle'))
    const existing = candidates.find(track => priorItems.some(item => item.trackId === track.id &&
      (kind === 'video' ? item.type === 'video' || item.type === 'image' : item.type === 'audio' && !!item.linkedGroupId))) || candidates[0]
    if (existing) return existing
    const created = createClassicTrack({tracks,kind,order:Math.max(-1,...tracks.map(track=>track.order)) + 1})
    tracks.push(created)
    return created
  }
  const visual = editableTrack('video')
  const linkedAudio = editableTrack('audio')
  const voiceTrack = assets.find(({clip})=>clip.voiceTrack)
  let musicVideoAudio = tracks.find(track=>track.kind === 'audio' && track.muted && !track.locked && track.name === '镜头原声')
  const backgroundTrack = assets.some(({ clip }) => clip.kind === 'AUDIO' && !clip.anchor && !clip.soundtrack && !clip.voiceTrack)
    ? createClassicTrack({ tracks, kind: 'audio', order: 2 })
    : linkedAudio
  if (backgroundTrack !== linkedAudio) tracks.push(backgroundTrack)
  const items: TimelineItem[] = []
  const endOfTracks = () => Math.max(...tracks.map(track => track.order)) + 1
  const isNarrationTrack = (track: (typeof tracks)[number]) => /^配音(?: \d+)?$/.test(track.name) && track.kind === 'audio'
  const isEffectTrack = (track: (typeof tracks)[number]) => /^音效(?: \d+)?$/.test(track.name) && track.kind === 'audio'
  const lyricSubtitles = assets.some(({clip})=>clip.kind === 'VIDEO' && clip.musicTiming)
  const subtitleName = lyricSubtitles ? '歌词字幕' : '分镜字幕'
  const subtitleNamePattern = lyricSubtitles ? /^歌词字幕(?: \d+)?$/ : /^分镜字幕(?: \d+)?$/
  let subtitleTrack = tracks.find(track => subtitleNamePattern.test(track.name) && track.kind === 'video' && !track.locked)
  function addSubtitle(clip: VideoItem, source: Clip) {
    if (!subtitleTrack) {
      const count = tracks.filter(track => subtitleNamePattern.test(track.name)).length
      subtitleTrack = {...buildCaptionTrackAbove(tracks, visual.order), name:count ? `${subtitleName} ${count + 1}` : subtitleName}
      tracks.push(subtitleTrack)
    }
    const sourceFps = clip.sourceFps || fps
    const cues = source.dialogueCues
      ? source.dialogueCues.flatMap(({text,offset,limit},index) => source.musicTiming
        ? [{id:`lyric-${index + 1}`,text,startSeconds:offset,endSeconds:offset + limit}]
        : plannedSubtitleCues(text,offset,limit).map(cue => ({...cue,id:`dialogue-${index + 1}-${cue.id}`})))
      : plannedSubtitleCues(source.caption || '', (clip.sourceStart ?? 0) / sourceFps, clip.durationInFrames * (clip.speed ?? 1) / fps)
    const subtitle = buildSubtitleSegmentForClip({
      trackId:subtitleTrack.id, clip, timelineFps:fps, canvasWidth:width, canvasHeight:height,
      cues, source:{type:'subtitle-import',format:'srt',fileName:source.musicTiming ? '歌词' : '分镜口播',importedAt:Date.now()},
      label:source.name + (source.musicTiming ? ' · 歌词' : ' · 字幕'),
    })
    if (subtitle) items.push(subtitle)
  }
  const videos = new Map<string, VideoItem[]>()
  function windowOf(clip: VideoItem) {
    const start = (clip.sourceStart ?? 0) / (clip.sourceFps || fps)
    return { start, end:start + clip.durationInFrames * (clip.speed ?? 1) / fps }
  }
  function anchorFor(clip: Clip) {
    if (!clip.anchor) return
    const candidates = videos.get(clip.anchor)
    const timing = clip.effect || clip.dialogue
    if (!timing || !candidates?.length) return candidates?.[0]
    const { offset,limit } = timing
    const overlap = (video: VideoItem) => {
      const { start,end } = windowOf(video)
      return video.isReversed ? 0 : Math.min(offset + limit,end) - Math.max(offset,start)
    }
    return [...candidates].sort((a,b) => overlap(b) - overlap(a))[0]
  }
  const lateAnchors = new Set(assets.flatMap(({clip}) => clip.anchor || []))
  const linkedAnchors = new Set(assets.flatMap(({clip})=>!clip.effect && clip.anchor ? [clip.anchor] : []))
  const anchorSlots = new Set([...lateAnchors].map(shotSlot).filter(Boolean))
  const seedVersions = Object.entries(imported).filter(([key]) => lateAnchors.has(key) || anchorSlots.has(shotSlot(key)))
  const legacy = seedVersions.some(([,source]) => typeof source === 'string')
    ? await mediaLibraryService.getMediaForProject(projectId) : []
  for (const [key, source] of seedVersions) {
    const mediaId = typeof source === 'string' ? legacy.find(media => media.fileName.toLowerCase() === source)?.id : undefined
    const fragments = priorItems.filter((item): item is VideoItem => item.type === 'video' &&
      (item.originId === 'workbench:' + key ||
        (typeof source === 'string' ? !!mediaId && item.mediaId === mediaId : item.id === source.clipId)))
    const first = fragments[0]
    if (first) {
      videos.set(key, fragments)
      if (typeof source === 'string') imported[key] = {name:source,clipId:first.id}
    }
  }
  for (const key of lateAnchors) {
    const slot = shotSlot(key)
    if (!slot || videos.has(key)) continue
    const earlier = [...videos].reverse().find(([candidate]) => shotSlot(candidate) === slot)
    if (earlier) videos.set(key,earlier[1])
  }
  const endFrame = Math.max(0,...priorItems.map(item => item.from + item.durationInFrames))
  let visualFrame = endFrame
  let audioFrame = endFrame
  for (const { clip, media } of [...assets.filter(({clip})=>!clip.anchor && !clip.soundtrack && !clip.voiceTrack),...assets.filter(asset=>asset.clip.anchor)]) {
    const mediaType = clip.kind === 'IMAGE' ? 'image' : clip.kind === 'AUDIO' ? 'audio' : 'video'
    const anchor = anchorFor(clip)
    if (clip.anchor && !anchor) {
      warnings.push(`「${clip.name}」已存入素材库，对应视频已不在时间线中`)
      continue
    }
    const mediaFps = media.fps || fps
    const sourceDuration = mediaType === 'image' ? 3 * fps : Math.max(1, Math.round(media.duration * mediaFps))
    const validTrim = Number.isFinite(clip.start) && Number.isFinite(clip.end) && clip.start! >= 0 && clip.end! > clip.start!
    let sourceStart = mediaType !== 'image' && validTrim
      ? Math.min(sourceDuration - 1, Math.round(clip.start! * mediaFps))
      : 0
    let sourceEnd = validTrim
      ? Math.max(sourceStart + 1, Math.min(sourceDuration, Math.round(clip.end! * mediaFps)))
      : sourceDuration
    let durationInFrames = Math.max(1, Math.round((sourceEnd - sourceStart) * fps / mediaFps))
    let from = anchor ? anchor.from : mediaType === 'audio' ? audioFrame : visualFrame
    if (mediaType === 'video' && clip.musicTiming) {
      from = Math.round(clip.musicTiming.from * fps)
      durationInFrames = Math.round(clip.musicTiming.to * fps) - from
      sourceStart = 0
      sourceEnd = Math.min(sourceDuration,Math.round(durationInFrames * mediaFps / fps))
      if (durationInFrames < 1 || sourceDuration + 1 < Math.round(durationInFrames * mediaFps / fps)) {
        warnings.push(`「${clip.name}」短于歌曲中的镜头时长，已留出对应位置。`)
        continue
      }
    }
    const anchorSpeed = anchor?.speed ?? 1
    let speed = 1
    const timing = clip.effect || clip.dialogue
    if (anchor && timing) {
      const { offset, limit } = timing
      const { start:visibleFrom, end:visibleTo } = windowOf(anchor)
      const stretch = clip.effect ? 1 : Math.max(1,media.duration / limit)
      speed = anchorSpeed * stretch
      if (stretch > 2 || speed > 10) {
        warnings.push(`「${clip.name}」太长，完整音频已存入素材库，可手动延长镜头或放入时间线`)
        continue
      }
      const start = Math.max(offset,visibleFrom)
      const soundEnd = offset + Math.min(limit, media.duration / stretch)
      const end = Math.min(soundEnd,visibleTo)
      const fromOffset = Math.max(0,Math.round((start - visibleFrom) * fps / anchorSpeed))
      if (anchor.isReversed || end <= start || fromOffset >= anchor.durationInFrames) {
        warnings.push(`「${clip.name}」已存入素材库，超出当前视频的可用范围`)
        continue
      }
      from += fromOffset
      durationInFrames = Math.max(1,Math.min(anchor.durationInFrames - fromOffset,Math.round((end - start) * fps / anchorSpeed)))
      sourceStart = Math.min(sourceDuration - 1,Math.round((start - offset) * stretch * mediaFps))
      sourceEnd = Math.min(sourceDuration,Math.max(sourceStart + 1,Math.round((end - offset) * stretch * mediaFps)))
      if (start > offset || end < soundEnd - 1 / fps) {
        warnings.push(`「${clip.name}」已适配剪辑后的视频范围，完整音频在素材库中`)
      }
    } else if (anchor && durationInFrames > anchor.durationInFrames) {
      warnings.push(`「${clip.name}」时间线已按镜头时长裁剪，完整配音在素材库中`)
      durationInFrames = anchor.durationInFrames
      sourceEnd = Math.min(sourceEnd, sourceStart + Math.max(1, Math.round(durationInFrames * mediaFps / fps)))
    }
    let track = mediaType === 'audio' ? backgroundTrack : visual
    if (anchor) {
      const belongs = clip.effect ? isEffectTrack : isNarrationTrack
      const name = clip.effect ? '音效' : '配音'
      const existing = tracks.find(candidate => belongs(candidate) && !candidate.locked &&
        ![...priorItems,...items].some(item => item.trackId === candidate.id && item.from < from + durationInFrames &&
          item.from + item.durationInFrames > from))
      if (existing) track = existing
      else {
        const count = tracks.filter(belongs).length
        track = {...createClassicTrack({tracks,kind:'audio',order:endOfTracks()}), name:count ? `${name} ${count + 1}` : name}
        tracks.push(track)
      }
    }
    const hasLinkedAudio = mediaType === 'video' && !!media.audioCodec && media.audioCodec !== 'none'
    if (hasLinkedAudio && (clip.musicTiming || voiceTrack) && !musicVideoAudio) {
      musicVideoAudio = {...createClassicTrack({tracks,kind:'audio',order:endOfTracks()}),name:'镜头原声',muted:true}
      tracks.push(musicVideoAudio)
    }
    const added = buildMediaTimelineItems({
      media, mediaId: media.id, mediaType, label: clip.name, projectFps: fps, blobUrl: '',
      canvasWidth: width, canvasHeight: height, sourceStart, sourceEnd,
      placements: {
        primary: { trackId: track.id, from, durationInFrames },
        linkedAudio: hasLinkedAudio ? { trackId: (clip.musicTiming || voiceTrack ? musicVideoAudio! : linkedAudio).id, from, durationInFrames } : undefined,
      },
      linkVideoAudio: hasLinkedAudio,
      createLinkedGroupId: !!clip.caption || !!clip.dialogueCues?.length || !!clip.hasNarration || linkedAnchors.has(clip.key),
    })
    for (const item of added) if (item.type === 'video' || item.type === 'audio' || item.type === 'image') {
      item.originId = 'workbench:' + clip.key
      if (anchor?.linkedGroupId && !clip.effect) item.linkedGroupId = anchor.linkedGroupId
      if (timing && item.type === 'audio' && speed !== 1) item.speed = speed
      if (clip.effect && item.type === 'audio') {
        item.volume = clip.effect.gain
        const source = imported[clip.key]
        if (typeof source === 'object') source.clipId = item.id
      }
    }
    items.push(...added)
    const video = added.find((item): item is VideoItem => item.type === 'video')
    if (video) {
      videos.set(clip.key, [video])
      const source = imported[clip.key]
      if (typeof source === 'object') source.clipId = video.id
      if (clip.caption?.trim() || clip.dialogueCues?.length) addSubtitle(video,clip)
    }
    if (!anchor) {
      if (mediaType === 'audio') audioFrame += durationInFrames
      else visualFrame += durationInFrames
    }
  }
  const score = assets.find(({clip})=>clip.soundtrack)
  if (score?.clip.musicTiming) {
    const sourceFps = score.media.fps || fps
    const {from,to} = score.clip.musicTiming
    const durationInFrames = Math.round((to - from) * fps)
    if ((score.media.duration - to) * fps < -1) throw new Error('原歌曲文件短于分镜分析时的长度。')
    const track = {...createClassicTrack({tracks,kind:'audio',order:endOfTracks()}),name:'配乐',volume:0}
    tracks.push(track)
    const added = buildMediaTimelineItems({media:score.media,mediaId:score.media.id,mediaType:'audio',label:score.clip.name,
      projectFps:fps,blobUrl:'',canvasWidth:width,canvasHeight:height,sourceStart:Math.round(from * sourceFps),
      sourceEnd:Math.min(Math.round(score.media.duration * sourceFps),Math.round(to * sourceFps)),
      placements:{primary:{trackId:track.id,from:0,durationInFrames}}})
    for (const item of added) items.push({...item,originId:'workbench:' + score.clip.key})
  } else if (score) {
    const sourceFps = score.media.fps || fps
    const loopLength = Math.round(score.media.duration * fps)
    if (Number.isFinite(loopLength) && loopLength >= fps) {
      const originId = 'workbench:' + score.clip.key
      const currentTrack = extendingScore && tracks.find(track=>track.kind === 'audio' && !track.locked &&
        priorItems.some(item=>item.trackId === track.id && item.originId === originId))
      const spans = (currentTrack ? [...items,...insertedPictures] : extendingScore ? [] : [...priorItems,...items])
        .filter(item=>item.type === 'video' || item.type === 'image')
        .map(item=>({start:item.from,end:item.from + item.durationInFrames})).sort((a,b)=>a.start - b.start)
      const ranges: {start:number;end:number}[] = []
      for (const span of spans) {
        const tail = ranges.at(-1)
        if (tail && span.start <= tail.end) tail.end = Math.max(tail.end,span.end)
        else ranges.push(span)
      }
      if (ranges.length) {
        const count = tracks.filter(track=>/^配乐(?: \d+)?$/.test(track.name)).length
        const track = currentTrack || {...createClassicTrack({tracks,kind:'audio',order:endOfTracks()}),name:count ? `配乐 ${count + 1}` : '配乐',volume:-18}
        if (!currentTrack) tracks.push(track)
        let openRanges = ranges
        for (const occupied of priorItems.filter(item=>item.trackId === track.id)) {
          const end = occupied.from + occupied.durationInFrames
          openRanges = openRanges.flatMap(range=>end <= range.start || occupied.from >= range.end ? [range] : [
            {start:range.start,end:Math.min(range.end,occupied.from)}, {start:Math.max(end,range.start),end:range.end},
          ].filter(span=>span.start < span.end))
        }
        const sourceDuration = Math.round(score.media.duration * sourceFps)
        for (const range of openRanges) for (let from = range.start; from < range.end;) {
          const offset = from % loopLength
          const length = Math.min(range.end - from,loopLength - offset)
          const sourceStart = Math.min(sourceDuration - 1,Math.round(offset * sourceFps / fps))
          const sourceEnd = Math.min(sourceDuration,Math.max(sourceStart + 1,Math.round((offset + length) * sourceFps / fps)))
          const added = buildMediaTimelineItems({media:score.media,mediaId:score.media.id,mediaType:'audio',label:score.clip.name,
            projectFps:fps,blobUrl:'',canvasWidth:width,canvasHeight:height,sourceStart,sourceEnd,
            placements:{primary:{trackId:track.id,from,durationInFrames:length}}})
          for (const item of added) items.push({...item,originId})
          from += length
        }
      }
    } else warnings.push(`「${score.clip.name}」的配乐时长不可用`)
  }
  if (voiceTrack) {
    const {clip,media} = voiceTrack
    const pictureEnd = Math.max(0,...[...priorItems,...items].filter(item=>item.type === 'video' || item.type === 'image')
      .map(item=>item.from + item.durationInFrames))
    const durationInFrames = Math.round(media.duration * fps)
    if (!Number.isFinite(durationInFrames) || durationInFrames < 1 || durationInFrames > pictureEnd) {
      throw new Error('旁白录音时长超出实际成片范围，请在 FreeCut 核对素材与画面时长。')
    }
    const count = tracks.filter(track=>/^整片旁白(?: \d+)?$/.test(track.name)).length
    const track = {...createClassicTrack({tracks,kind:'audio',order:endOfTracks()}),name:count ? `整片旁白 ${count + 1}` : '整片旁白',volume:0}
    tracks.push(track)
    const added = buildMediaTimelineItems({media,mediaId:media.id,mediaType:'audio',label:clip.name,
      projectFps:fps,blobUrl:'',canvasWidth:width,canvasHeight:height,sourceStart:0,sourceEnd:Math.round(media.duration * (media.fps || fps)),
      placements:{primary:{trackId:track.id,from:0,durationInFrames}}})
    const audio = added.find(item=>item.type === 'audio')
    if (audio && clip.voiceCues?.length) {
      audio.linkedGroupId = crypto.randomUUID()
      const result = recordedSubtitle(clip,audio,tracks,{fps,width,height})
      if (!result) throw new Error('录音字幕没有落在旁白时间范围内。')
      tracks.push(result.track)
      items.push(result.subtitle)
    }
    for (const item of added) items.push({...item,originId:'workbench:' + clip.key})
  }
  const timelineItems = [...priorItems,...items]
  return {
    metadata: { ...previous?.metadata, width, height, fps },
    duration: Math.max(0,...timelineItems.map(item=>item.from + item.durationInFrames)) / fps,
    timeline: { ...previous?.timeline, tracks, items: timelineItems as ProjectTimeline['items'] },
  }
}

export async function openWorkbench(navigate: (projectId: string) => Promise<void>) {
  let acquired = false
  try {
    const seed = await request<Seed>('open')
    if (!/^[a-f0-9]{64}$/.test(seed.id) || !/^[a-f0-9]{64}$/.test(seed.lockId)) throw new Error('剪辑组无效。')
    await acquireDraft(seed.lockId)
    acquired = true
    const access = <T>(data: Record<string, unknown>) => request<T>('draft', data)
    await recoverWorkbenchDraft(seed.lockId, access)
    const directory = openWorkbenchDraft(access)
    setWorkspaceRoot(directory)
    initialSequence = await seedProject(seed, directory)
    batchImports = undefined
    if (seed.orderedBatch) {
      const delivery = await readJson<DeliverySnapshot>(directory, deliveryPath)
      if (delivery && JSON.stringify(delivery.clips) === JSON.stringify(seed.clips)) {
        batchSequence = delivery.sequenceId
        const imports = await readJson<Record<string,ImportedSource>>(directory,indexPath)
        batchImports = delivery.clips.map(({key,kind,voiceCues})=>{
          const source = imports?.[key]
          return {key,kind,mediaId:typeof source === 'object' ? source.mediaId : undefined,voiceCaptions:Boolean(voiceCues?.length)}
        })
      }
    } else batchSequence = null
    activeProject = seed.id
    editorSession = seed.sessionId
    await navigate(seed.id)
  } catch (error) {
    if (acquired) releaseDraft?.()
    send('error', { message: error instanceof Error ? error.message : '无法打开 FreeCut。' })
    throw error
  }
}

export function workbenchEditorError(error: unknown) {
  if (workbenchEmbedded) send('error', { message: error instanceof Error ? error.message : 'FreeCut 时间线加载失败。' })
}

export function flushWorkbenchTimeline(projectId: string) {
  return saving ??= Promise.resolve().then(async () => {
    for (let attempt = 0; useTimelineSettingsStore.getState().isDirty; attempt++) {
      if (attempt >= 20) throw new Error('剪辑草稿持续变化，请稍后重试保存。')
      await saveTimeline(projectId)
    }
  }).finally(() => { saving = undefined })
}

export function workbenchEditorReady(projectId: string) {
  if (!workbenchEmbedded || activeProject !== projectId || initialized) return
  if (initialSequence) useCompositionNavigationStore.getState().switchToSequence(initialSequence)
  initialized = true
  let saveTimer: number | undefined
  let bindingScheduled = false
  const notifyBinding = () => {
    if (bindingScheduled) return
    bindingScheduled = true
    queueMicrotask(() => {
      bindingScheduled = false
      send('timeline-context',{sessionId:editorSession,revision:workbenchTimelineRevision()})
    })
  }
  const saveDraft = () => {
    void flushWorkbenchTimeline(projectId).catch(error => {
      send('saveError', { message: error instanceof Error ? error.message : 'FreeCut 草稿保存失败。' })
    })
  }
  useTimelineSettingsStore.subscribe((state, previous) => {
    if (workbenchTimelinePreview || state.dirtyRevision === previous.dirtyRevision) return
    window.dispatchEvent(new CustomEvent('deepoperation:timeline-preview-close'))
    notifyBinding()
    window.clearTimeout(saveTimer)
    saveTimer = window.setTimeout(saveDraft, 900)
  })
  useCompositionNavigationStore.subscribe((state, previous) => {
    if (state.activeCompositionId === previous.activeCompositionId) return
    window.dispatchEvent(new CustomEvent('deepoperation:timeline-preview-close'))
    notifyBinding()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') saveDraft()
  })
  send('ready')
  notifyBinding()
}

function readSequenceSources(items: readonly Pick<TimelineItem, 'mediaId' | 'compositionId'>[], compositions:Map<string,Sequence>) {
  const nested = new Map<string,Sequence>()
  const mediaIds = new Set<string>()
  let missing = false
  function collect(rows: typeof items) {
    for (const item of rows) {
      if (item.mediaId) mediaIds.add(item.mediaId)
      const childId = item.compositionId
      if (!childId || nested.has(childId)) continue
      const child = compositions.get(childId)
      if (!child) { missing = true; continue }
      nested.set(childId,child)
      collect(child.items)
    }
  }
  collect(items)
  return {nested,mediaIds,missing}
}

async function readDeliverySequences(ids:string[], options:WorkbenchExportOptions, deadline?:number, activeRevision?:string) {
  const revision = useTimelineSettingsStore.getState().dirtyRevision
  const verify = () => {
    if (!deadline || deadline <= Date.now() || revision !== useTimelineSettingsStore.getState().dirtyRevision || editingTimeline ||
        activeRevision && activeRevision !== workbenchTimelineRevision()) {
      throw new Error('序列已更新或读取超时，请重新准备导出。')
    }
  }
  verify()
  await flushWorkbenchTimeline(activeProject)
  const [draft,media] = await Promise.all([getProject(activeProject),mediaLibraryService.getMediaForProject(activeProject)])
  const timeline = draft?.timeline
  const compositions = new Map(timeline?.compositions?.map(row=>[row.id,row]))
  const byMediaId = new Map(media.map(row=>[row.id,row]))
  const entries = await Promise.all(ids.map(async id=>{
    const sourceId = id === 'batch' ? batchSequence : id === 'main' ? null : id
    if (sourceId === undefined) return {id,error:'当前剪辑稿未导入完整的分镜素材，请打开 FreeCut 检查素材。'}
    const main = sourceId === null
    const sequence = main && draft && timeline ? {
      name:'主时间线',width:draft.metadata.width,height:draft.metadata.height,fps:draft.metadata.fps,
      backgroundColor:draft.metadata.backgroundColor,items:timeline.items,tracks:timeline.tracks,
      transitions:timeline.transitions,keyframes:timeline.keyframes,busAudioEq:timeline.busAudioEq,
      ...(options.range === 'marked' && {inPoint:timeline.inPoint,outPoint:timeline.outPoint}),
    } : sourceId && compositions.get(sourceId)
    if (!sequence) return {id,error:'此导出序列已移除。'}
    const {nested,mediaIds,missing} = readSequenceSources(sequence.items,compositions)
    if (missing || [...mediaIds].some(key=>!byMediaId.has(key)) || !sequence.items.some(item=>item.durationInFrames > 0)) {
      return {id,name:sequence.name,error:'序列没有可导出的片段，或引用的素材缺失。'}
    }
    const marked = options.range === 'marked'
    const inPoint = sequence.inPoint ?? null
    const outPoint = sequence.outPoint ?? null
    if (marked && !hasInOutRange(inPoint,outPoint)) {
      return {id,name:sequence.name,error:'请先在原序列标记有效的入点和出点。'}
    }
    const range = getExportRange({timelineDurationFrames:Math.max(...sequence.items.map(item=>item.from + item.durationInFrames)),
      inPoint,outPoint,renderWholeProject:!marked})
    if (!range.duration) return {id,name:sequence.name,error:'当前导出范围没有内容。'}
    const content = JSON.stringify([sequence,[...nested.entries()].sort(([a],[b])=>a.localeCompare(b)),
      [...mediaIds].sort().map(key=>[key,byMediaId.get(key)?.updatedAt,byMediaId.get(key)?.fileName]),
      timeline?.masterBusDb ?? 0,[options.container,options.shortEdge,options.fps,options.range,...(options.subtitleMode ? [options.subtitleMode] : [])]], (_key,value)=>
      value && typeof value === 'object' && !Array.isArray(value)
        ? Object.fromEntries(Object.keys(value).sort().map(key=>[key,value[key]])) : value)
    const bytes = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(content))
    const signature = [...new Uint8Array(bytes)].map(n=>n.toString(16).padStart(2,'0')).join('')
    const scale = options.shortEdge ? options.shortEdge / Math.min(sequence.width,sequence.height) : 1
    const {width,height} = scaledResolution(sequence.width,sequence.height,scale)
    const duration = range.duration / sequence.fps
    const batchMediaMatch = id === 'batch' ? matchesBatchMedia(sequence.items,nested,mediaIds) : undefined
    const recorded = id === 'batch' && batchImports?.find(row=>row.voiceCaptions)
    const visible = recorded && new Set(resolveTrackRenderState(sequence.tracks.map(track=>({...track,items:[]}))).visibleTrackIds)
    const voiceCaptionMatch = Boolean(recorded && visible && (sequence.items as TimelineItem[]).some(item=>item.type === 'subtitle' &&
      item.originId === 'workbench:' + recorded.key && item.mediaId === recorded.mediaId && visible.has(item.trackId) &&
      item.cues.some(cue=>cue.text.trim() && Math.min(range.end / sequence.fps,(item.from + item.durationInFrames) / sequence.fps,
        item.from / sequence.fps + cue.endSeconds) > Math.max(range.start / sequence.fps,item.from / sequence.fps,item.from / sequence.fps + cue.startSeconds))))
    return { id,name:sequence.name,duration,width,height,fps:options.fps ?? sequence.fps,revision:'delivery/' + signature,
      ...(batchMediaMatch !== undefined && {batchMediaMatch,voiceCaptionMatch}) }
  }))
  verify()
  return entries
}

function matchesBatchMedia(items: readonly Pick<TimelineItem,'type' | 'durationInFrames' | 'originId' | 'mediaId'>[],
  nested: Map<string,Sequence>, mediaIds: Set<string>) {
  if (!batchImports?.length || batchImports.some(row=>!row.mediaId)) return false
  const approved = new Set(batchImports.map(row=>row.mediaId))
  if ([...mediaIds].some(id=>!approved.has(id))) return false
  const videoOrigins = new Set([items,...[...nested.values()].map(row=>row.items)].flatMap(rows=>
    rows.filter(row=>row.type === 'video' && row.durationInFrames > 0).map(row=>JSON.stringify([row.originId,row.mediaId]))))
  return batchImports.filter(row=>row.kind === 'VIDEO')
    .every(row=>videoOrigins.has(JSON.stringify(['workbench:' + row.key,row.mediaId])))
}

async function runTimelineRequest(args: {
  action?: string; requestId?: string; revision?: string; edits?: TimelineEdit[]; deadline?: number; playback?: 'open' | 'close';
  exportOptions?: WorkbenchExportOptions; clipIds?: string[]; language?: string; cancel?: true; purpose?: 'layout' | 'audio'; clipId?: string; name?: string; names?: string[]
  filePath?: string; mimeType?: string; sha256?: string; displayName?: string
  extension?:{edge:'before' | 'after';seconds:number}
  sequenceIds?:string[]; sequenceId?:string
  format?: 'freecut' | 'otioz'
}) {
  if (args.action === 'inspectTimeline') return inspectWorkbenchTimeline()
  if (args.action === 'captureProjectHandoff') {
    const {requestId,revision,deadline,format} = args
    if (!requestId || !revision || !deadline || !format) throw new Error('缺少剪辑工程的发起信息。')
    const verify = () => {
      if (editingTimeline || workbenchTimelineRevision() !== revision || Date.now() >= deadline) {
        throw new Error('时间线已变化或工程打包超时，请核对原剪辑页。')
      }
    }
    verify()
    await flushWorkbenchTimeline(activeProject)
    const sequenceId = useCompositionNavigationStore.getState().activeCompositionId ?? null
    let sequenceMediaIds: string[] | undefined
    if (format === 'otioz') {
      const timeline = (await getProject(activeProject))?.timeline
      const nested = new Map(timeline?.compositions?.map(row=>[row.id,row]))
      const sequence = sequenceId ? nested.get(sequenceId) : timeline
      if (!sequence) throw new Error('找不到发送时打开的剪辑序列。')
      const {mediaIds,missing} = readSequenceSources(sequence.items,nested)
      if (missing) throw new Error('当前时间线所引用的嵌套序列缺失。')
      sequenceMediaIds = [...mediaIds]
    }
    const ids = sequenceMediaIds ?? await getProjectMediaIds(activeProject)
    let bytes = 0
    for (const id of ids) {
      verify()
      const media = await mediaLibraryService.getMedia(id)
      if (!media) throw new Error('工程里有无法读取的媒体记录，请在 FreeCut 核对素材。')
      bytes += media.fileSize || 0
      if (bytes > 216 * 1024 * 1024) throw new Error('工程素材超过在线打包上限。可在 FreeCut 的导出菜单使用工程包导出。')
    }
    verify()
    const {exportProjectBundle} = await import('@/features/project-bundle/services/bundle-export-service')
    const output = await exportProjectBundle(activeProject,verify,sequenceMediaIds)
    if (!output.blob || output.mediaCount !== ids.length) throw new Error('工程中有媒体无法读取，请在 FreeCut 核对素材。')
    verify()
    await request('project-handoff',{blob:output.blob,handoffId:requestId,revision,sequenceId,sessionId:editorSession},deadline - Date.now())
    return {saved:true,revision}
  }
  if (args.action === 'readMusicBeats') {
    const {clipId,revision,deadline} = args
    const verify = () => {
      if (revision !== workbenchTimelineRevision() || editingTimeline) throw new Error('时间线已变化，请重新准备卡点预览。')
    }
    if (!clipId || !deadline || deadline <= Date.now()) throw new Error('配乐分析请求已失效，请重新发送。')
    verify()
    return {revision,...await readWorkbenchMusicBeats(activeProject,clipId,verify,AbortSignal.timeout(deadline - Date.now()))}
  }
  if (args.action === 'readVideoEditSource') {
    const {revision,clipId,extension} = args
    const check = () => {
      if (!clipId || revision !== workbenchTimelineRevision() || editingTimeline) throw new Error('当前剪辑片段已变化，请重新发起画面修改。')
    }
    check()
    const {itemById,items} = useItemsStore.getState()
    const item = itemById[clipId!]
    const canvas = workbenchCanvasInfo()
    const track = item && workbenchFrameTargets(canvas).visible.get(item.trackId)
    if (item?.type !== 'video' || !item.mediaId || !track || track.locked) throw new Error('请选择当前时间线里可编辑的本地视频片段。')
    const duration = item.durationInFrames / canvas.fps
    if (!extension) {
      if (item.isReversed || (item.speed ?? 1) !== 1) throw new Error('请先在 FreeCut 将变速或倒放镜头处理为正向原速片段，再修改画面。')
      if (duration < 2 || duration > 15.000001) throw new Error('万相画面编辑需要 2 到 15 秒的完整片段。请先在 FreeCut 划定这次要修改的片段。')
    }
    const media = (await mediaLibraryService.getMediaForProject(activeProject)).find(row=>row.id === item.mediaId)
    check()
    if (media?.storageType !== 'workspace') throw new Error('请先把这个视频导入当前 FreeCut 工程的素材库。')
    const sourceFps = item.sourceFps || media.fps || canvas.fps
    const trimBefore = item.sourceStart ?? item.trimStart ?? item.offset ?? 0
    const source = {clipId:item.id,mediaId:media.id,sourceRevision:media.updatedAt,trackId:item.trackId,
      sequenceId:useCompositionNavigationStore.getState().activeCompositionId,from:item.from,frames:item.durationInFrames,seconds:duration,start:trimBefore/sourceFps,
      width:media.width,height:media.height,fileName:media.fileName,name:item.label.slice(0,180)}
    if (extension) {
      const plan = planWorkbenchContinuation(item.id,extension.edge,extension.seconds)
      const sourceFrames = Math.round(media.duration * sourceFps)
      const rate = item.speed ?? 1
      const trimEnd = item.sourceEnd ?? Math.min(sourceFrames,trimBefore + Math.round(duration * rate * sourceFps))
      if (trimBefore < 0 || trimEnd <= trimBefore || trimEnd > sourceFrames + 1) throw new Error('当前取用范围无法确定，请检查原视频文件。')
      const localFrame = extension.edge === 'before' ? 0 : item.durationInFrames-1
      const seconds = getVideoTargetTimeSeconds(trimBefore,sourceFps,localFrame,rate,canvas.fps,0,item.isReversed,trimEnd)
      const frameTime = Math.max(trimBefore / sourceFps,Math.min(trimEnd / sourceFps - 0.000002,media.duration - 0.000002,seconds))
      return {revision,source:{...source,extension:{...extension,frameTime,join:plan.from/canvas.fps,moves:plan.moves.length}}}
    }
    const needsAudioTrack = !item.embeddedAudioMuted && (Boolean(media.audioCodec || item.audioSrc)) &&
      !getLinkedItems(items,item.id).some(row=>row.type === 'audio')
    const transitions = useTransitionsStore.getState().transitions.filter(row=>row.leftClipId === item.id || row.rightClipId === item.id)
    if (needsAudioTrack && transitions.length) throw new Error('原片段的内嵌音频参与相邻转场。请在 FreeCut 分离原声后再修改画面。')
    const edited = {...item,sourceStart:0,sourceEnd:item.durationInFrames,sourceDuration:item.durationInFrames,sourceFps:canvas.fps}
    if (transitions.some(row=>{
      const left = row.leftClipId === item.id ? edited : itemById[row.leftClipId]
      const right = row.rightClipId === item.id ? edited : itemById[row.rightClipId]
      return !left || !right || !canAddTransition(left,right,row.durationInFrames,row.alignment,canvas.fps).canAdd
    })) throw new Error('相邻转场在镜头起止位置需要额外画面，当前选段无法保留这些画面。请在 FreeCut 调整转场后再生成。')
    return {revision,source}
  }
  if (args.action === 'importVideoEditResult' || args.action === 'importProjectAudio') {
    const {revision,requestId,filePath,mimeType,deadline,sha256,displayName} = args
    const projectAudio = args.action === 'importProjectAudio'
    const check = () => {
      if (revision !== workbenchTimelineRevision() || !deadline || deadline <= Date.now()) {
        throw new Error('时间线已变化或导入超时，请回到原剪辑稿重试。')
      }
    }
    const validSource = projectAudio
      ? /^deepoperation\/checked-[a-f\d]{64}\.(?:mp3|wav|opus|m4a|aac|flac|ogg)$/i.test(filePath || '') &&
        /^audio\/(?:mpeg|wav|ogg|mp4|aac|flac)$/.test(mimeType || '') && /^[a-f\d]{64}$/.test(sha256 || '') &&
        Boolean(displayName?.trim() && displayName.length <= 160)
      : /^[a-f0-9-]{36}$/i.test(requestId || '') && /^deepoperation\/[\w.-]+\.(?:mp4|mov|webm)$/i.test(filePath || '') &&
        /^video\/(?:mp4|webm|quicktime)$/.test(mimeType || '')
    if (editingTimeline || !filePath || !mimeType || !validSource) {
      throw new Error(projectAudio ? '项目音频文件无效。' : '画面修改文件无效。')
    }
    check()
    editingTimeline = true
    try {
      const blob = await request<Blob>(projectAudio ? 'project-audio' : 'video-edit-result',{path:filePath,sessionId:editorSession},35_000)
      check()
      if (!(blob instanceof Blob) || !blob.size) throw new Error(projectAudio ? '项目音频无法读取。' : '画面修改文件无法读取。')
      if (projectAudio && (blob.size > 100 * 1024 * 1024 || await workbenchMediaHash(blob) !== sha256)) {
        throw new Error('项目音频已变化，请重新选择素材。')
      }
      const extension = filePath.split('.').at(-1)!
      const base = (displayName || '').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_')
        .replace(/\.(?:mp3|wav|opus|m4a|aac|flac|ogg)$/i,'').trim().slice(0,100) || '项目音频'
      const name = projectAudio ? `${base} · ${sha256!.slice(0,12)}.${extension}` : `修改画面-${requestId}.${extension}`
      let media = (await mediaLibraryService.getMediaForProject(activeProject)).find(row=>row.fileName === name)
      if (media && !await sameMediaBytes(blob,await mediaLibraryService.getMediaFile(media))) {
        throw new Error('素材库里已有同名的其他文件，请先在 FreeCut 区分文件。')
      }
      check()
      media ??= await mediaLibraryService.importWorkbenchFile(new File([blob],name,{type:mimeType}),activeProject)
      check()
      if (projectAudio && (!Number.isFinite(media.duration) || media.duration <= 0)) throw new Error('无法读取这份项目音频的时长。')
      return {revision,mediaId:media.id,sourceRevision:media.updatedAt}
    } finally { editingTimeline = false }
  }
  if (args.action === 'readCaptionText') {
    if (args.revision !== workbenchTimelineRevision() || editingTimeline) throw new Error('字幕已变化，请核对当前时间线后重新发送。')
    return readWorkbenchCaptionText(args.clipIds,args.purpose === 'layout' ? 'layout' : undefined)
  }
  if (args.action === 'readStickerAsset' || args.action === 'readClipAssets') {
    const {revision,name,names} = args
    const sticker = args.action === 'readStickerAsset'
    const requested = sticker ? (name ? [name] : []) : names
    if (!requested?.length || revision !== workbenchTimelineRevision() || editingTimeline) throw new Error('时间线已变化，请重新选择素材。')
    const assets = await findWorkbenchMediaAssets(activeProject,requested,sticker ? 'sticker' : args.purpose === 'audio' ? 'audio' : 'clip')
    if (revision !== workbenchTimelineRevision() || editingTimeline) throw new Error('时间线已变化，请重新选择素材。')
    return sticker ? {...assets[0],revision} : {assets,revision}
  }
  if (args.action === 'readFrameSamples') {
    const {revision,clipId} = args
    if (!clipId) throw new Error('未指定要分析的画面片段。')
    const verify = () => {
      if (revision !== workbenchTimelineRevision() || editingTimeline) throw new Error('时间线已变化，请重新准备构图预览。')
    }
    const frames = await readWorkbenchFrameSamples(activeProject,clipId,verify)
    verify()
    return {revision,clipId,frames}
  }
  if (args.action === 'prepareCaptions') {
    const {requestId,revision,clipIds,language,cancel,deadline} = args
    if (!requestId || !revision || !clipIds?.length || !deadline || editingTimeline && !cancel) throw new Error('当前剪辑页尚未就绪，请稍后准备字幕。')
    return prepareWorkbenchCaptions(activeProject,{requestId,revision,clipIds,language,cancel,deadline})
  }
  if (args.action === 'readDeliverySequences') {
    if (!args.sequenceIds?.length || !args.exportOptions) throw new Error('未指定要导出的交付序列。')
    return {sequences:await readDeliverySequences(args.sequenceIds,args.exportOptions,args.deadline,args.revision)}
  }
  if (args.action === 'agentExportStatus') {
    const entry = agentExports.get(args.requestId || '')
    if (!entry && /^delivery\/[a-f\d]{64}$/.test(args.revision || '')) return {status:'missing',revision:args.revision}
    if (!entry || entry.revision !== args.revision) throw new Error('找不到这次导出，请核对原剪辑页。')
    return entry
  }
  if (args.action === 'prepareExport' || args.action === 'startAgentExport') {
    const {requestId, revision, exportOptions} = args
    if (!revision) throw new Error('未指定导出的序列版本。')
    if (args.action === 'startAgentExport') {
      if (!requestId || exportOptions?.container && exportOptions.container !== 'mp4') {
        throw new Error('当前剪辑页只支持直接交付 MP4。')
      }
      const existing = agentExports.get(requestId)
      if (existing) {
        if (existing.revision !== revision) throw new Error('导出记录与当前序列不符。')
        return existing
      }
    }
    const sequenceId = args.sequenceId
    const verifySequence = async (id:string,deadline?:number) => {
      const [row] = await readDeliverySequences([id],exportOptions || {},deadline)
      if (!row || !('revision' in row) || row.revision !== revision) throw new Error(row?.error || '本版序列已更新，请核对后重新确认。')
    }
    if (sequenceId && args.action === 'startAgentExport') {
      try { await verifySequence(sequenceId,args.deadline) }
      catch (error) {
        if (!(error instanceof Error)) throw error
        return {status:'changed',revision,error:error.message}
      }
    } else {
      if (args.revision !== workbenchTimelineRevision() || editingTimeline) throw new Error('发消息时的时间线已变化，请核对当前序列后重新发送。')
      await flushWorkbenchTimeline(activeProject)
      if (!args.deadline || args.deadline <= Date.now()) throw new Error('等待保存剪辑稿超时，请在当前剪辑页重试。')
      if (args.revision !== workbenchTimelineRevision()) throw new Error('发消息时的时间线已变化，请核对当前序列后重新发送。')
      const {inPoint,outPoint} = useMarkersStore.getState()
      if (args.exportOptions?.range === 'marked' && !hasInOutRange(inPoint,outPoint)) throw new Error('请先在当前时间线上标记入点和出点。')
    }
    window.dispatchEvent(new CustomEvent('deepoperation:timeline-preview-close'))
    let acknowledged = false
    let rejected: string | undefined
    const request: WorkbenchExportRequest = {
      sequenceId:sequenceId === 'batch' ? batchSequence ?? null : sequenceId === 'main' ? null :
        sequenceId ?? useCompositionNavigationStore.getState().activeCompositionId,revision,options:exportOptions,
    }
    if (args.action === 'startAgentExport' && requestId) {
      const existing = agentExports.get(requestId)
      if (existing) return existing
      if (agentExports.size >= 32) {
        const oldest = [...agentExports].find(([,entry]) => ['completed','failed'].includes(entry.status))
        if (oldest) agentExports.delete(oldest[0])
      }
      const report: AgentExportRequest['report'] = state => {
        agentExports.set(requestId, {...state, revision:request.revision})
      }
      const accept = (failure?: string) => {
        if (agentExports.has(requestId)) return
        report(failure ? {status:'failed',error:failure} : {status:'rendering',progress:0})
      }
      const verify = sequenceId ? () => verifySequence(sequenceId,Date.now() + 8000)
      : exportOptions?.subtitleMode === 'sidecar' ? async () => {
        if (revision !== workbenchTimelineRevision()) throw new Error('渲染期间时间线或字幕已更新，请核对后重新导出。')
      } : undefined
      window.dispatchEvent(new CustomEvent('deepoperation:agent-export',{detail:{request:{...request,id:requestId,report,verify},accept}}))
      accept('本地导出服务尚未就绪，请在当前剪辑页重试。')
      return agentExports.get(requestId)
    }
    window.dispatchEvent(new CustomEvent('deepoperation:export',{detail:{request,finish:(failure?:string)=>{
      acknowledged = true
      rejected = failure
    }}}))
    if (!acknowledged || rejected) throw new Error(rejected || '导出窗口尚未就绪，请在当前剪辑页重试。')
    return {ready:true,revision:args.revision}
  }
  if (!['previewTimeline','editTimeline'].includes(args.action || '') || typeof args.requestId !== 'string' || !/^[a-f0-9-]{36}$/i.test(args.requestId) ||
      typeof args.revision !== 'string' || !Array.isArray(args.edits) || !args.edits.length || args.edits.length > 12) {
    throw new Error('剪辑请求无效。')
  }
  // 尚未改动时间线的拒绝一律返回 rejected，让调用方回滚 attempted 标记。
  if (editingTimeline) return {status:'rejected',message:'剪辑助手正在处理上一个请求。'}
  const delivery = args.edits.find(edit=>edit.op === 'deliveryVariants')
  if (delivery && args.edits.length !== 1) throw new Error('请单独预览和保存交付版本。')
  const assetReferences = args.edits.flatMap(edit=>{
    if (edit.op === 'insertClips') return edit.assets
    if (edit.op === 'syncMusicCuts' || edit.op === 'addMusic') return [edit.asset]
    if (edit.op === 'replaceClip' || edit.op === 'insertContinuation') return [edit.asset]
    return edit.op === 'addSticker' && 'mediaId' in edit.asset ? [edit.asset] : []
  })
  const loadAssets = async () => {
    const result = await loadWorkbenchMediaAssets(activeProject,assetReferences)
    if (args.deadline !== undefined && args.deadline <= Date.now()) throw new Error('读取素材超时，请重新发送指令。')
    return result
  }
  editingTimeline = true
  let locked = true
  const unlock = () => { if (locked) { locked = false; editingTimeline = false } }
  try {
    if (args.action === 'previewTimeline') {
      const {requestId,revision,edits,playback} = args
      if (playback === 'close') {
        window.dispatchEvent(new CustomEvent('deepoperation:timeline-preview-close',{detail:requestId}))
        return {closed:true}
      }
      let snapshots: TimelinePlayback | undefined
      const sequenceId = useCompositionNavigationStore.getState().activeCompositionId
      const preview = delivery ? createWorkbenchDeliveryVariants(revision,delivery,requestId,true,playback === 'open' ? (before,variants)=>{
        snapshots = {requestId,before,after:variants[0]!.after,sequenceId,deliveryVariants:variants}
      } : undefined) : editWorkbenchTimeline(revision,edits,true,playback === 'open' ? (before,after) => {
        snapshots = {requestId,before,after,sequenceId}
      } : undefined,assetReferences.length ? await loadAssets() : undefined)
      let opened = false
      if (snapshots) {
        const ready=new Promise<void>((resolve,reject) => {
          const cleanup=() => {
            clearTimeout(timer)
            window.removeEventListener('deepoperation:timeline-preview-ready',complete)
            window.removeEventListener('deepoperation:timeline-preview-dismissed',dismiss)
            window.removeEventListener('deepoperation:timeline-preview-close',dismiss)
          }
          const complete=(event:Event) => {if((event as CustomEvent).detail.requestId === requestId){cleanup();resolve()}}
          const dismiss=(event:Event) => {
            const target = (event as CustomEvent).detail
            const id = typeof target === 'string' ? target : target?.requestId
            if(!id || id === requestId){cleanup();reject(new Error('预览已关闭，已有剪辑未修改。请重试预览。'))}
          }
          const timer=window.setTimeout(() => {cleanup();reject(new Error('预览尚未通过播放检查，已有剪辑未修改。请重试预览。'))},100_000)
          window.addEventListener('deepoperation:timeline-preview-ready',complete)
          window.addEventListener('deepoperation:timeline-preview-dismissed',dismiss)
          window.addEventListener('deepoperation:timeline-preview-close',dismiss)
        })
        ready.catch(()=>{})
        window.dispatchEvent(new CustomEvent('deepoperation:timeline-preview',{detail:{models:snapshots,onOpen:()=>{opened=true}}}))
        // 等待播放期间不持有编辑锁，避免关闭弹窗后阻塞所有时间线请求。
        if(opened) {unlock();await ready;playablePreviews.set(requestId,JSON.stringify([revision,edits]));trimOldest(playablePreviews)}
      }
      return {...preview,revision,playingPreview:opened,verified:opened}
    }
    const signature = JSON.stringify([args.revision,args.edits])
    if(playablePreviews.get(args.requestId) !== signature)return {status:'rejected',message:'请先播放并检查此版本的剪辑预览，再应用修改。'}
    const prior = timelineReceipts.get(args.requestId)
    if (prior && prior.signature !== signature) throw new Error('此剪辑请求编号已使用，请重新发送。')
    if (prior?.sequenceIds?.some(id=>!useCompositionsStore.getState().getComposition(id) ||
        !useSequencesStore.getState().isTopLevelSequence(id))) return {status:'stale'}
    if (!prior && args.revision !== workbenchTimelineRevision()) return {status:'stale'}
    let receipt = prior
    if (!receipt) {
      let result
      try { result = delivery ? createWorkbenchDeliveryVariants(args.revision,delivery,args.requestId,false)
        : editWorkbenchTimeline(args.revision,args.edits,false,undefined,assetReferences.length ? await loadAssets() : undefined) }
      catch (error) { return {status:'rejected',message:error instanceof Error ? error.message : '剪辑操作未能应用。'} }
      receipt = {...result,signature,revision:workbenchTimelineRevision(),dirtyRevision:useTimelineSettingsStore.getState().dirtyRevision,saved:false}
      timelineReceipts.set(args.requestId,receipt)
      trimOldest(timelineReceipts)
    }
    if (!receipt.saved) {
      if (receipt.dirtyRevision !== useTimelineSettingsStore.getState().dirtyRevision) throw new Error('上次保存未确认，时间线随后已有其他改动。请在 FreeCut 核对。')
      try { if (receipt.changed) await saveTimeline(activeProject) }
      catch { throw new Error('改动已应用到编辑器，草稿保存尚未确认。可核对本次保存结果。') }
      receipt.saved = true
    }
    return { changes:receipt.changes, revision:receipt.revision, changed:receipt.changed }
  } finally {
    unlock()
  }
}

if (workbenchEmbedded) {
  window.addEventListener('message', (event) => {
    if (!fromWorkbench(event) || !initialized) return
    if (event.data?.type === 'freecut:timeline') {
      const { requestId, sessionId, args } = event.data
      if (editorSession !== sessionId || typeof requestId !== 'string' || !args) return
      void runTimelineRequest(args).then(result => send('timeline-result',{requestId,result}))
        .catch(error => send('timeline-result',{requestId,error:error instanceof Error ? error.message : '剪辑未完成。'}))
      return
    }
    if (event.data?.type === 'freecut:showExport') {
      window.dispatchEvent(new Event('deepoperation:export'))
      return
    }
    if (event.data?.type === 'freecut:flush') {
      const { requestId } = event.data
      void flushWorkbenchTimeline(activeProject).then(() => send('flushed', { requestId }))
        .catch(error => send('flushed', { requestId, error: error instanceof Error ? error.message : '剪辑草稿保存失败。' }))
      return
    }
    if (event.data?.type !== 'freecut:saveAndClose') return
    const {requestId, sessionId} = event.data
    if (editorSession !== sessionId) return
    void (async () => {
      await flushWorkbenchTimeline(activeProject)
      send('close', { requestId })
      // A current session closes the frame after this receipt. A stale receipt
      // must leave its still-open editor holding the draft lock.
      if (typeof requestId !== 'string') releaseDraft?.()
    })().catch(() => send('closeError', { requestId, message: 'FreeCut 工程保存失败，请重试。' }))
  })
}

export async function sendWorkbenchExport(blob: Blob, rendered:{id:string; revision?:string; sequenceName?:string; exportRange?:'full'|'marked'}, subtitle?:string | null) {
  await request('export', {blob,exportId:rendered.id,revision:rendered.revision,sequenceName:rendered.sequenceName,
    exportRange:rendered.exportRange,subtitle,sessionId:editorSession}, 300_000)
}
