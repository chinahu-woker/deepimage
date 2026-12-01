import { extname } from 'node:path'

const record = (schema,fields) => ({OTIO_SCHEMA:schema,...fields})
const rational = (value,rate) => record('RationalTime.1',{value,rate})
const range = (start,duration,rate) => record('TimeRange.1',{start_time:rational(start,rate),duration:rational(duration,rate)})
const composition = (schema,name,fields) => record(schema,{name,metadata:{},source_range:null,enabled:true,effects:[],markers:[],...fields})
const gap = (duration,fps) => composition('Gap.1','',{source_range:range(0,duration,fps)})
const positive = value => Number.isFinite(value) && value > 0
const label = (value,fallback) => typeof value === 'string' && value.trim() ? value.trim().slice(0,180) : fallback
const prefix = 'deepOperation'
const fail = message => Object.assign(new Error(message),{status:422})

export function toOtio(project,manifest,sequenceId) {
  const base = project.timeline
  if (!base) throw fail('FreeCut 工程没有时间线。')
  const nested = new Map((base.compositions || []).map(row=>[row.id,row]))
  const root = sequenceId ? nested.get(sequenceId) : {...base,...project.metadata}
  if (!root) throw fail('找不到发送时打开的剪辑序列。')
  const media = new Map(manifest.media.map(row=>[row.originalId,row]))
  const used = new Map()
  const notes = new Set()
  const captions = []
  let count = 0

  function source(item,fps) {
    const entry = media.get(item.mediaRef)
    if (!entry) throw fail(`片段「${label(item.label,'素材')}」在工程包中缺少原始媒体。`)
    if (!used.has(entry.originalId)) {
      const extension = extname(entry.relativePath).toLowerCase()
      if (!/^\.[a-z\d]{1,8}$/.test(extension)) throw fail('媒体扩展名不支持交换。')
      used.set(entry.originalId,{entry,path:'media/' + String(used.size + 1).padStart(3,'0') + extension})
    }
    const nativeRate = positive(item.sourceFps) ? item.sourceFps : positive(entry.metadata?.fps) ? entry.metadata.fps : fps
    const duration = positive(item.sourceDuration) ? item.sourceDuration
      : positive(entry.metadata?.duration) ? entry.metadata.duration * nativeRate : undefined
    const start = Number.isFinite(item.sourceStart) && item.sourceStart >= 0 ? item.sourceStart : Number(item.offset) || 0
    return {nativeRate,start,duration,path:used.get(entry.originalId).path}
  }

  function toClip(item,fps,chain,cursor,visible,projection,suppressEmbeddedAudio) {
    const title = label(item.label,'片段')
    const speed = positive(item.speed) ? item.speed : 1
    const metadata = {[prefix]:{kind:item.type,...(item.linkedGroupId && {linkedGroupId:item.linkedGroupId}),
      ...(suppressEmbeddedAudio && {embeddedAudioMuted:true}),
      ...(Number.isFinite(item.volume) && {volumeDb:item.volume}),
      ...(item.transform && {transform:item.transform}),...(item.crop && {crop:item.crop})}}
    if (suppressEmbeddedAudio) notes.add('接收剪辑器可能自动启用素材原声，请核对独立音轨和视频原声设置。')
    if (item.transform || item.crop || item.effects?.length || item.motionLayers?.length || item.motionModifiers?.length ||
        item.audioFadeIn || item.audioFadeOut || item.isReversed) notes.add('部分重构图、音量、调色、动效或倒放设置请在接收剪辑器中核对。')
    const effects = speed === 1 ? [] : [record('LinearTimeWarp.1',{name:'Speed',effect_name:'LinearTimeWarp',metadata:{},time_scalar:speed})]
    if (item.compositionId) {
      const child = nested.get(item.compositionId)
      if (!child) throw fail(`找不到嵌套序列「${title}」。`)
      const childFps = positive(child.fps) ? child.fps : fps
      const offset = (Number(item.sourceStart ?? item.offset) || 0) / (positive(item.sourceFps) ? item.sourceFps : childFps)
      return {...stack(child,chain,visible,{offset,start:cursor.start,
        end:cursor.end,scale:cursor.scale/speed,visibleFrom:cursor.visibleFrom},projection),
        name:title,metadata,effects,source_range:range(offset*childFps,item.durationInFrames/fps*childFps,childFps)}
    }
    const {nativeRate,start,duration,path} = source(item,fps)
    if (visible && !item.isReversed && item.transcriptCaptions?.enabled) {
      const trimStart = start / nativeRate
      for (const cue of item.transcriptCaptions.cues || []) {
        const begin = cursor.start + (Math.max(trimStart,cue.startSeconds) - trimStart) * cursor.scale / speed
        const end = Math.min(cursor.end,cursor.start + (cue.endSeconds - trimStart) * cursor.scale / speed)
        addCaption(Math.max(cursor.visibleFrom,begin),end,cue.text)
      }
    }
    return composition('Clip.2',title,{metadata,effects,
      source_range:range(start,item.durationInFrames / fps * nativeRate,nativeRate),
      media_references:{DEFAULT_MEDIA:record('ExternalReference.1',{metadata:{},name:title,
        available_range:duration ? range(0,duration,nativeRate) : null,target_url:path})},active_media_reference_key:'DEFAULT_MEDIA'})
  }

  function addCaption(start,end,text) {
    if (Number.isFinite(start) && end > start && typeof text === 'string' && text.trim()) {
      captions.push({start:Math.max(0,start),end,text:text.trim().replace(/\r/g,'').replace(/\n{2,}/g,'\n')})
    }
  }

  function stack(sequence,ancestry,visible,timing,projection) {
    if (ancestry.length > 16 || ancestry.includes(sequence)) throw fail('工程包含循环引用或嵌套过深。')
    const chain = [...ancestry,sequence]
    const fps = positive(sequence.fps) ? sequence.fps : positive(project.metadata?.fps) ? project.metadata.fps : 30
    const sequenceTracks = sequence.tracks || []
    const groups = new Map(sequenceTracks.filter(track=>track.isGroup).map(track=>[track.id,track]))
    const tracks = sequenceTracks.filter(track=>!track.isGroup).map(track=>{
      const group = groups.get(track.parentTrackId)
      if (!group) return track
      return {...track,visible:track.visible !== false && group.visible !== false,
        muted:track.muted || group.muted,solo:track.solo || group.solo,locked:track.locked || group.locked}
    }).sort((a,b)=>(b.order || 0) - (a.order || 0))
    const solo = tracks.some(track=>track.solo)
    const items = sequence.items || []
    const duration = items.reduce((end,item)=>Math.max(end,(item.from || 0) + (item.durationInFrames || 0)),0)
    const pairedAudio = new Map(items.filter(item=>item.type === 'audio' && item.linkedGroupId)
      .map(item=>[item.linkedGroupId,item.compositionId || item.mediaRef]))
    const hasCompanion = item => item.linkedGroupId && pairedAudio.get(item.linkedGroupId) === (item.compositionId || item.mediaRef)
    count += items.length
    if (count > 5000) throw fail('剪辑工程过大，请分序列交接。')
    const children = []
    const transitions = new Map((sequence.transitions || []).map(pair=>[pair.leftClipId + '/' + pair.rightClipId,pair]))
    const usedTransitions = new Set()
    for (const track of tracks) {
      const isAudioTrack = track.kind === 'audio'
      if (projection === 'Video' && isAudioTrack) continue
      const originalSound = projection === 'Audio' && !isAudioTrack
      const kind = isAudioTrack || originalSound ? 'Audio' : 'Video'
      const enabled = kind === 'Audio' ? !track.muted && (!solo || track.solo === true)
        : (solo ? track.solo === true : track.visible !== false)
      const bins = []
      const trackItems = items.filter(item=>item.trackId === track.id && positive(item.durationInFrames))
        .sort((a,b)=>a.from-b.from)
      for (const item of trackItems) {
        if (originalSound && (!['video','composition'].includes(item.type) || item.embeddedAudioMuted || hasCompanion(item))) continue
        if (!Number.isSafeInteger(item.from) || item.from < 0 || !Number.isSafeInteger(item.durationInFrames)) throw fail('剪辑片段的时间范围无效。')
        const start = timing.start + (item.from / fps - timing.offset) * timing.scale
        const end = Math.min(timing.end,start + item.durationInFrames / fps * timing.scale)
        if (item.type === 'text' && item.textRole === 'caption') {
          if (visible && enabled) addCaption(Math.max(timing.visibleFrom,start),end,item.text)
          continue
        }
        if (item.type === 'subtitle') {
          if (visible && enabled) for (const cue of item.cues || []) {
            const begin = start + Math.round(cue.startSeconds * fps) / fps * timing.scale
            const finish = start + Math.round(cue.endSeconds * fps) / fps * timing.scale
            addCaption(Math.max(timing.visibleFrom,start,begin),Math.min(end,finish),cue.text)
          }
          continue
        }
        if (!['audio','image','video','composition'].includes(item.type)) {
          if (visible && enabled) notes.add('标题、形状及调整图层可在原生 FreeCut 工程保留。')
          continue
        }
        let lane = bins.find(row=>row.end <= item.from)
        if (!lane) {
          lane = {end:0,clips:[],previous:null}
          bins.push(lane)
        }
        const transition = lane.previous && transitions.get(lane.previous.id + '/' + item.id)
        if (transition && lane.end === item.from && positive(transition.durationInFrames) &&
            ['fade','dissolve','crossfade'].includes(transition.presentation || transition.type)) {
          const total = Math.round(transition.durationInFrames)
          const head = Math.floor(total * (Number.isFinite(transition.alignment) ? Math.min(1,Math.max(0,transition.alignment)) : 0.5))
          lane.clips.push(record('Transition.1',{name:'Dissolve',metadata:{},transition_type:'SMPTE_Dissolve',
            in_offset:rational(head,fps),out_offset:rational(total - head,fps)}))
          usedTransitions.add(transition.id)
        }
        if (lane.end < item.from) lane.clips.push(gap(item.from - lane.end,fps))
        const childProjection = item.compositionId && (kind === 'Audio' ? 'Audio' : hasCompanion(item) ? 'Video' : undefined)
        lane.clips.push(toClip(item,fps,chain,{start,end,scale:timing.scale,visibleFrom:Math.max(timing.visibleFrom,start)},
          visible && enabled,childProjection,item.type === 'video' && kind === 'Video' &&
          (item.embeddedAudioMuted || hasCompanion(item) || projection === 'Video')))
        lane.end = item.from + item.durationInFrames
        lane.previous = item
      }
      for (const [index,lane] of bins.entries()) {
        if (lane.end < duration) lane.clips.push(gap(duration - lane.end,fps))
        children.push(composition('Track.1',label(track.name,kind) + (index ? ' · ' + (index + 1) : ''),
          {enabled,kind,children:lane.clips,metadata:{[prefix]:{
            ...(Number.isFinite(track.volume) && {volumeDb:track.volume}),...(track.locked && {locked:true}),
          }}}))
      }
    }
    if (usedTransitions.size < transitions.size) notes.add('部分专用转场已按切点交接，可在原生 FreeCut 工程查看原效果。')
    if (duration > 0 && !children.length) notes.add('该序列包含只有原生 FreeCut 支持的图层。')
    return composition('Stack.1',label(sequence.name,'时间线'),{children,markers:(sequence.markers || []).filter(mark=>Number.isSafeInteger(mark.frame) && mark.frame >= 0)
      .map(mark=>record('Marker.2',{name:label(mark.label,'标记'),metadata:{},color:'CYAN',marked_range:range(mark.frame,0,fps)}))})
  }

  const fps = positive(root.fps) ? root.fps : 30
  const duration = (root.items || []).reduce((max,row)=>Math.max(max,(row.from || 0)+(row.durationInFrames || 0)),0)/fps
  const tracks = stack(root,[],true,{start:0,end:duration,offset:0,scale:1,visibleFrom:0})
  if (!used.size) throw fail('当前序列没有可交换的视频、音频或图片素材。')
  const schema = record('Timeline.1',{name:label(root.name,project.name),metadata:{[prefix]:{fps,width:root.width,height:root.height}},tracks,
    global_start_time:rational(0,fps)})
  const timecode = seconds=>{
    const ms = Math.max(0,Math.round(seconds*1000))
    const segments = [Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60]
    return segments.map(value=>String(value).padStart(2,'0')).join(':')+','+String(ms%1000).padStart(3,'0')
  }
  const uniqueCaptions = new Map(captions.map(cue=>[JSON.stringify(cue),cue]))
  const subtitles = [...uniqueCaptions.values()].sort((a,b)=>a.start-b.start || a.end-b.end).map((cue,i)=>
    `${i+1}\n${timecode(cue.start)} --> ${timecode(cue.end)}\n${cue.text}\n`).join('\n')
  return {schema,media:[...used.values()],subtitles,warnings:[...notes]}
}
