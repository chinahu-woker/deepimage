import { studioError } from './repository.js'

export const CREATIVE_PHASES = ['brief', 'research', 'direction', 'production', 'assembly', 'review', 'delivered']
export const CREATIVE_GENRES = ['mv', 'advertisement', 'drama', 'promo', 'poster', 'presentation', 'web', 'motion', 'image', 'audio', 'editing']
const record = value => value && typeof value === 'object' && !Array.isArray(value)
const present = value => typeof value === 'string' && value.trim().length > 0
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const finite = value => typeof value === 'number' && Number.isFinite(value)
const refs = value => Array.isArray(value) && value.every(ref => record(ref) && present(ref.resourceId) && present(ref.versionId))

export function creativeGenre(message = '', intent) {
  if(['poster','presentation','image','audio'].includes(intent?.deliverable))return intent.deliverable
  if(intent?.deliverable==='web')return /UI.{0,6}动效|交互.{0,6}动效|界面.{0,6}动画/i.test(message)?'motion':'web'
  if (/\bMV\b|音乐录影带|音乐视频|音乐短片/i.test(message)) return 'mv'
  if (/短剧|连续剧|剧情|电影(?!级|感|质感)|卡司|\bPV\b|opening title/i.test(message)) return 'drama'
  if (/广告|产品短片|commercial/i.test(message)) return 'advertisement'
  if (/剪辑|拼接|替换镜头|合成成片/i.test(message)) return 'editing'
  if (/UI.{0,6}动效|交互.{0,6}动效|界面.{0,6}动画/i.test(message)) return 'motion'
  return ['poster', 'presentation', 'web', 'image', 'audio'].includes(intent?.deliverable) ? intent.deliverable : 'promo'
}

export function needsCreativePlan(message = '', intent) {
  if (!intent) return false
  return intent.deliverable === 'video' || intent.deliverable === 'presentation' && intent.pages > 3 ||
    intent.deliverable === 'web' && /动效|多页面|多状态|应用|\bUI\b/i.test(message)
}

export function draftCreativePlan(message, intent, input = {}) {
  const duration = /(?:^|[^\d])(\d+(?:\.\d+)?)\s*(?:秒|s\b|seconds?\b)/i.exec(message)
  return {
    genre: creativeGenre(message, intent),
    brief: { goal: message, deliverable: intent.deliverable, ...(duration && { duration: Number(duration[1]) }),
      ...(intent.size || {}), mustKeep: [], avoid: [] },
    bible: { style: '', characters: [], scenes: [], props: [] }, references: input.resourceReferences || [],
    shots: [], segments: [], decisions: [],
    delivery: { assemble: intent.deliverable === 'video', export: intent.deliverable === 'video', openEditor: false },
  }
}

// This is a production contract, not an instruction to expose model reasoning.
export function normalizeCreativePlan(value) {
  if (!record(value)) throw studioError('INVALID_CREATIVE_PLAN', '创作计划必须是对象。', 422)
  const plan = structuredClone(value)
  for (const key of ['id','projectId','threadId','rootRunId','revision','createdAt','updatedAt','partial']) delete plan[key]
  if (!CREATIVE_GENRES.includes(plan.genre))
    throw studioError('INVALID_CREATIVE_PLAN', 'plan.genre 必须为 '+CREATIVE_GENRES.join(', ')+'。导演工作流 type 是方法标签，不能直接填入 genre。', 422)
  if (!record(plan.brief) || !present(plan.brief.goal))
    throw studioError('INVALID_CREATIVE_PLAN', '请提供 plan.brief.goal，说明明确的创作目标。', 422)
  for(const key of ['mustKeep','avoid']) {
    plan.brief[key] ??= []
    if(!Array.isArray(plan.brief[key]) || plan.brief[key].some(value=>typeof value!=='string'))throw studioError('INVALID_CREATIVE_PLAN','必须保留与避免事项应为文本数组。',422)
  }
  if(plan.music && (!record(plan.music) || plan.music.sections!==undefined && !Array.isArray(plan.music.sections)))throw studioError('INVALID_CREATIVE_PLAN','音乐分析与乐段信息格式无效。',422)
  if(plan.brief.dialogueMode!==undefined && !['none','native','reference','dubbing','mixed'].includes(plan.brief.dialogueMode))throw studioError('INVALID_CREATIVE_PLAN','dialogueMode 使用 none、native、reference、dubbing 或 mixed。',422)
  for (const key of ['shots', 'segments', 'references', 'decisions']) {
    plan[key] ??= []
    if (!Array.isArray(plan[key]) || plan[key].length > 500) throw studioError('INVALID_CREATIVE_PLAN', `${key} 必须是至多 500 项的数组。`, 422)
  }
  if (!refs(plan.references)) throw studioError('VERSION_REQUIRED', '计划素材必须固定 resourceId/versionId。', 422)
  plan.bible ??= { style: '', characters: [], scenes: [], props: [] }
  if (!record(plan.bible)) throw studioError('INVALID_CREATIVE_PLAN', '共用创作设定必须是对象。', 422)
  for (const key of ['characters', 'scenes', 'props']) {
    plan.bible[key] ??= []
    if (!Array.isArray(plan.bible[key]) || plan.bible[key].some(row => !record(row) || !present(row.id)) ||
        new Set(plan.bible[key].map(row => row.id)).size !== plan.bible[key].length)
      throw studioError('INVALID_CREATIVE_PLAN', `${key} 需要互不重复的稳定编号。`, 422)
  }
  if(plan.bible.voices!==undefined && (!Array.isArray(plan.bible.voices) || plan.bible.voices.some(row=>!record(row)||!present(row.id)||row.references!==undefined&&!refs(row.references)) || new Set(plan.bible.voices.map(row=>row.id)).size!==plan.bible.voices.length))throw studioError('INVALID_CREATIVE_PLAN','声线需要稳定且唯一的 id，参考音频必须固定资源版本。',422)
  for (const key of ['shots', 'segments']) {
    if (plan[key].some(row => !record(row) || !present(row.id)) || new Set(plan[key].map(row => row.id)).size !== plan[key].length)
      throw studioError('INVALID_CREATIVE_PLAN', `${key} 需要互不重复的稳定编号。`, 422)
  }
  for (const segment of plan.segments) {
    if (!['image','video','audio'].includes(segment.kind)) throw studioError('INVALID_CREATIVE_PLAN', '生成片段必须声明 image、video 或 audio 类型。', 422)
    for (const key of ['shotIds','dependsOn']) if (segment[key] !== undefined && (!Array.isArray(segment[key]) || segment[key].some(id => !present(id))))
      throw studioError('INVALID_CREATIVE_PLAN', `${key} 必须是编号数组。`, 422)
    if (segment.references !== undefined && !refs(segment.references)) throw studioError('VERSION_REQUIRED', '生成片段参考必须固定版本。', 422)
  }
  for (const shot of plan.shots) {
    if (shot.characterIds !== undefined && (!Array.isArray(shot.characterIds) || shot.characterIds.some(id => !present(id)))) throw studioError('INVALID_CREATIVE_PLAN', '人物引用必须是编号数组。', 422)
    if (shot.references !== undefined && !refs(shot.references)) throw studioError('VERSION_REQUIRED', '分镜参考必须固定版本。', 422)
    for(const key of ['dialogue','beats'])if(shot[key]!==undefined && (!Array.isArray(shot[key]) || shot[key].some(row=>!record(row))))throw studioError('INVALID_CREATIVE_PLAN',key+' 必须是对象数组。',422)
    if(shot.audio!==undefined && !record(shot.audio))throw studioError('INVALID_CREATIVE_PLAN','镜头 audio 必须为声音设计对象。',422)
  }
  plan.delivery = { assemble: false, export: false, ...plan.delivery, openEditor: false }
  return plan
}

export function describeCreativePlan(plan) {
  const lines=[`创作目标\n${plan.brief.goal}`,`交付规格\n${[plan.brief.duration && plan.brief.duration+' 秒',plan.brief.ratio,plan.brief.width && plan.brief.height && `${plan.brief.width} × ${plan.brief.height}`].filter(Boolean).join(' · ') || '按已确认的用途与规格制作'}`]
  if(plan.brief.mustKeep.length)lines.push('必须保留\n'+plan.brief.mustKeep.join('；'))
  if(plan.brief.avoid.length)lines.push('避免事项\n'+plan.brief.avoid.join('；'))
  if(plan.bible.style)lines.push('视觉方向\n'+plan.bible.style)
  if(plan.bible.characters.length)lines.push('共用人物设定\n'+plan.bible.characters.map(actor=>[actor.name || actor.id,actor.description,actor.outfit].filter(Boolean).join('：')).join('\n'))
  if(plan.music)lines.push(`音乐依据\n已读取实际音轨 ${plan.music.sourceStart || 0}–${(plan.music.sourceStart || 0)+plan.music.duration} 秒；起音与响度仅作为时间参考。`)
  if(plan.shots.length)lines.push('分镜方案\n'+plan.shots.map((shot,index)=>[
    `第 ${index+1} 镜 · ${shot.start}–${shot.end} 秒：${shot.purpose || '待完善镜头目的'}`,
    shot.action && '动作：'+shot.action,shot.camera && '摄影：'+[shot.camera.framing,shot.camera.movement].filter(Boolean).join('，'),
    shot.dialogue?.length && '对白：'+shot.dialogue.map(line=>`${line.speakerId}：${line.text}`).join('；'),
    shot.beats?.length && '节拍：'+shot.beats.map(beat=>`${beat.start}–${beat.end} 秒 ${beat.action}`).join('；'),
    shot.audio && '声音：'+JSON.stringify(shot.audio),
    shot.lighting && '光线：'+shot.lighting,shot.musicIntent && '音乐关系：'+shot.musicIntent,
    shot.acceptance?.length && '审阅重点：'+shot.acceptance.join('；'),
  ].filter(Boolean).join('\n')).join('\n\n'))
  if(plan.decisions.length)lines.push('已确定的创作选择\n'+plan.decisions.map(row=>typeof row==='string'?row:[row.decision,row.reason].filter(Boolean).join(' — ')).join('\n'))
  return lines.join('\n\n')
}

export function validateCreativePlan(plan, { capabilities = {}, selectedModels = {}, ready = true } = {}) {
  const issues = [], add = (code, target, message, severity = 'error') => issues.push({ code, target, message, severity })
  const shots = plan.shots || [], segments = plan.segments || [], byShot = new Map(shots.map(row => [row.id, row]))
  const bySegment = new Map(segments.map(row => [row.id, row])), actors = new Map((plan.bible?.characters || []).map(row => [row.id, row]))
  const voices=new Map((plan.bible?.voices || []).map(row=>[row.id,row]))
  for(const voice of voices.values())if(voice.characterId && !actors.has(voice.characterId))add('UNKNOWN_VOICE_CHARACTER',voice.id,'声线所属角色不存在。')
  const duration = plan.brief?.duration
  if (duration !== undefined && (!finite(duration) || duration <= 0)) add('INVALID_DURATION', 'brief', '作品时长必须为正数。')
  if (ready && ['mv', 'drama', 'advertisement', 'promo'].includes(plan.genre) && !shots.length)
    add('SHOT_PLAN_REQUIRED', 'shots', '先保存有叙事目的、动作与摄影设计的分镜。')
  if (ready && plan.genre === 'mv' && (!plan.music?.resourceId || !plan.music?.versionId || plan.music?.inspection !== 'local_pcm'))
    add('MUSIC_ANALYSIS_REQUIRED', 'music', '先分析实际音乐版本；音乐尚未生成时先只准备音乐任务。')
  if (plan.music) {
    if (!finite(plan.music.duration) || plan.music.duration <= 0) add('INVALID_MUSIC_RANGE', 'music', '音乐分析缺少实际时长。')
    if (finite(duration) && finite(plan.music.duration) && Math.abs(duration - plan.music.duration) > .05)
      add('MUSIC_RANGE_MISMATCH', 'music', '实际选用的音乐区间必须与成片时长一致。')
    let edge = 0
    for (const section of plan.music.sections || []) {
      if (!finite(section.start) || !finite(section.end) || section.start < edge - .02 || section.end <= section.start || section.end > plan.music.duration + .02)
        add('INVALID_MUSIC_SECTION', 'music', '乐段必须按实际音轨时间排序，不能重叠或越界。')
      if (!present(section.label) || !present(section.evidence)) add('MUSIC_SECTION_EVIDENCE', 'music', '乐段命名需要听音或用户提供的依据；响度不等于副歌。')
      edge = section.end
    }
  }
  let edge = 0
  const carried = new Map()
  for (const [index, shot] of shots.entries()) {
    const target = shot.id
    if (!finite(shot.start) || !finite(shot.end) || shot.start < 0 || shot.end <= shot.start)
      add('INVALID_SHOT_RANGE', target, '镜头需要有效的成片起止时间。')
    else {
      if (Math.abs(shot.start - edge) > .05) add('SHOT_COVERAGE_GAP', target, '分镜应按成片顺序连续覆盖时间，不能重叠或留出未设计的空白。')
      edge = shot.end
    }
    if (ready) {
      for (const key of ['purpose', 'action']) if (!present(shot[key])) add('SHOT_DESIGN_REQUIRED', target, `镜头缺少 ${key === 'purpose' ? '叙事或情绪目的' : '可见动作'}。`)
      if (!record(shot.camera) || !present(shot.camera.framing) || !present(shot.camera.movement)) add('CAMERA_DESIGN_REQUIRED', target, '请明确景别和摄影机运动；固定机位也应显式说明。')
      if (!record(shot.startState) || !record(shot.endState)) add('SHOT_STATE_REQUIRED', target, '请保存镜头起始和结束状态。')
      if (!Array.isArray(shot.acceptance) || !shot.acceptance.length) add('SHOT_ACCEPTANCE_REQUIRED', target, '请明确本镜需要看见的内容与验收条件。')
    }
    if (shot.references && !refs(shot.references)) add('VERSION_REQUIRED', target, '镜头参考需固定素材版本。')
    const shotDuration=shot.end-shot.start
    let beatEnd=0
    for(const beat of shot.beats || []) {
      if(!finite(beat.start)||!finite(beat.end)||beat.start<beatEnd-.02||beat.end<=beat.start||beat.end>shotDuration+.02||!present(beat.action))add('INVALID_SHOT_BEAT',target,'节拍以本镜起点为 0 秒，按顺序填写有效起止时间与可见动作，不能越界。')
      beatEnd=beat.end
    }
    if(plan.brief.dialogueMode==='none' && shot.dialogue?.length)add('DIALOGUE_MODE_CONFLICT',target,'方案明确无对白，但镜头仍有台词。请保留用户意图并统一对白策略。')
    for(const line of shot.dialogue || []) {
      if(!actors.has(line.speakerId)||!present(line.text))add('DIALOGUE_SPEAKER_REQUIRED',target,'每句台词需要已登记的 speakerId 和完整原句 text。')
      if(line.start!==undefined||line.end!==undefined)if(!finite(line.start)||!finite(line.end)||line.start<0||line.end<=line.start||line.end>shotDuration+.02)add('DIALOGUE_TIMING_CONFLICT',target,'台词时段以本镜起点为 0 秒，不能超出本镜时长。')
      if(line.sourceType!==undefined&&!['visible','offscreen','PA'].includes(line.sourceType))add('INVALID_DIALOGUE_SOURCE',target,'对白声源使用 visible、offscreen 或 PA。')
      if((line.sourceType || 'visible')==='visible' && (line.visibleMouthOwner && line.visibleMouthOwner!==line.speakerId || !shot.characterIds?.includes(line.speakerId)))add('DIALOGUE_MOUTH_CONFLICT',target,'可见对白的嘴型主体必须是本镜中的说话人，其他角色只做倾听反应。')
      const voiceId=line.voiceId || actors.get(line.speakerId)?.voiceId,voice=voices.get(voiceId)
      if(voiceId && (!voice || voice.characterId && voice.characterId!==line.speakerId))add('DIALOGUE_VOICE_CONFLICT',target,'台词的声线未登记或属于另一角色。')
    }
    if(shot.camera?.fromShotId && (!byShot.has(shot.camera.fromShotId) || shots.findIndex(row=>row.id===shot.camera.fromShotId)>=index))add('CAMERA_REFERENCE_CONFLICT',target,'机位参考 fromShotId 必须指向之前已有的镜头；真实生成依赖另用 dependsOn 声明。')
    for (const characterId of shot.characterIds || []) {
      const anchor = actors.get(characterId)
      if (!anchor) { add('UNKNOWN_CHARACTER', target, `人物 ${characterId} 没有共用设定。`); continue }
      const start = shot.startState?.characters?.[characterId], end = shot.endState?.characters?.[characterId]
      if (!start || !end) { if (ready) add('CHARACTER_STATE_REQUIRED', target, `缺少 ${characterId} 的起止状态。`); continue }
      if (anchor.outfit && start.outfit && start.outfit !== anchor.outfit && !shot.continuityNote)
        add('COSTUME_CONFLICT', target, `${characterId} 的服装与角色设定不同，请说明有依据的换装。`)
      const previous = carried.get(characterId)
      for (const key of ['outfit', 'prop', 'glasses', 'injury']) {
        if (previous?.[key] !== undefined && start[key] !== undefined && !same(previous[key], start[key]) && !shot.continuityNote)
          add('CONTINUITY_CONFLICT', target, `${characterId} 的 ${key} 与上一镜结束状态不一致。`)
      }
      carried.set(characterId, end)
    }
    if (shot.camera?.orbitDegrees !== undefined && shot.camera?.degreesPerSecond !== undefined && finite(shot.start) && finite(shot.end) &&
        Math.abs(shot.camera.orbitDegrees - shot.camera.degreesPerSecond * (shot.end - shot.start)) > 1)
      add('CAMERA_TIMING_CONFLICT', target, '环绕角度、角速度和镜头时长互相矛盾。')
    if (plan.genre === 'mv' && ready && !present(shot.musicIntent)) add('MUSIC_INTENT_REQUIRED', target, '请说明这一镜与实际乐段、歌词或节奏的关系。')
    if (shot.segmentId && !bySegment.has(shot.segmentId)) add('SEGMENT_NOT_FOUND', target, '镜头关联的生成片段不存在。')
    if (index === shots.length - 1 && finite(duration) && Math.abs(edge - duration) > .05) add('SHOT_DURATION_MISMATCH', target, '分镜总时长未覆盖交付时长。')
  }
  const owners = new Set()
  for (const segment of segments) {
    const target = segment.id, kind = segment.kind || 'video', model = capabilities[segment.modelId]
    const candidates = selectedModels[kind]
    if (!present(segment.nodeId) || !present(segment.modelId)) add('GENERATION_BINDING_REQUIRED', target, '制作片段必须关联真实节点和模型。')
    if (candidates?.length && !candidates.includes(segment.modelId)) add('MODEL_NOT_SELECTED', target, '只能使用用户选定的模型候选。')
    if (Object.keys(capabilities).length && !model) add('MODEL_UNAVAILABLE', target, '该模型不在当前可用模型目录。')
    if (model?.unavailableReason) add('MODEL_UNAVAILABLE', target, model.unavailableReason)
    if (segment.ratio && model?.videoRatios?.length && !model.videoRatios.includes(segment.ratio)) add('UNSUPPORTED_RATIO', target, '该模型不支持指定比例。')
    const members = (segment.shotIds || []).map(id => byShot.get(id))
    if (members.some(row => !row)) add('SHOT_NOT_FOUND', target, '片段引用了不存在的镜头。')
    if(members.some(row=>row?.segmentId && row.segmentId!==segment.id))add('SHOT_SEGMENT_CONFLICT',target,'镜头与生成片段的双向关联不一致。')
    for (const id of segment.shotIds || []) {
      if (owners.has(id)) add('DUPLICATE_SHOT_GENERATION', target, '同一镜头只能属于一个生成片段。')
      owners.add(id)
    }
    if (kind === 'video' && ready && !members.length) add('SHOT_BINDING_REQUIRED', target, '视频片段需要关联分镜。')
    if(kind==='video' && ['native','reference'].includes(plan.brief.dialogueMode) && members.some(shot=>shot?.dialogue?.length) && segment.generateAudio===false)add('DIALOGUE_AUDIO_DISABLED',target,'原生或参考音频对白片段不能关闭音频生成。')
    const seconds = members.filter(Boolean).reduce((sum, row) => sum + row.end - row.start, 0)
    if (kind !== 'image' && (!finite(segment.duration) || segment.duration <= 0 || seconds > segment.duration + .05)) add('SEGMENT_TOO_SHORT', target, '生成时长不能短于该片段承载的镜头。')
    if (members.length > 1 && model?.supportsMultiShot === false) add('MULTISHOT_UNSUPPORTED', target, '该模型不支持片内多镜头，请拆分生成片段。')
    if (members.length > 1 && model?.supportsMultiShot === undefined) add('MULTISHOT_UNVERIFIED', target, '模型未声明片内多镜头能力，需依据当前说明核实。', 'warning')
    const map = model?.durationResolutionMap
    if (Array.isArray(map) && !map.some(tier => tier.duration?.includes(segment.duration) && (!segment.resolution || tier.resolution?.includes(segment.resolution)) && (!tier.ratios?.length || !segment.ratio || tier.ratios.includes(segment.ratio))))
      add('UNSUPPORTED_DURATION', target, '时长、分辨率或比例不符合当前模型的同一能力档位。')
    if (record(map) && segment.resolution && Array.isArray(map[segment.resolution]) && !map[segment.resolution].includes(segment.duration))
      add('UNSUPPORTED_DURATION', target, '时长不符合当前模型在该分辨率下的可用范围。')
    for (const dependency of segment.dependsOn || []) if (!bySegment.has(dependency)) add('DEPENDENCY_NOT_FOUND', target, '生成依赖不存在。')
  }
  const visited = new Set(), stack = new Set()
  function visit(id) {
    if (stack.has(id)) { add('DEPENDENCY_CYCLE', id, '生成依赖不能形成循环。'); return }
    if (visited.has(id)) return
    stack.add(id)
    for (const dependency of bySegment.get(id)?.dependsOn || []) if (bySegment.has(dependency)) visit(dependency)
    stack.delete(id); visited.add(id)
  }
  for (const segment of segments) visit(segment.id)
  if(ready)for(const shot of shots)if(!owners.has(shot.id))add('UNSCHEDULED_SHOT',shot.id,'该分镜尚未关联任何实际制作片段。')
  return { ok: !issues.some(row => row.severity === 'error'), issues }
}

export function affectedCreativeSegments(before, after) {
  const changed = new Set(), prior = new Map((before.segments || []).map(row => [row.id, row]))
  const shots = new Map((before.shots || []).map(row => [row.id, row]))
  const visualActor=actor=>actor && Object.fromEntries(Object.entries(actor).filter(([key])=>key!=='voiceId'))
  const changedActors = new Set((after.bible?.characters || []).filter(actor => !same(visualActor(actor),visualActor((before.bible?.characters || []).find(row => row.id === actor.id)))).map(actor => actor.id))
  const changedVoiceActors=new Set((after.bible?.characters || []).filter(actor=>actor.voiceId!==(before.bible?.characters || []).find(row=>row.id===actor.id)?.voiceId).map(actor=>actor.id))
  const visualDirection = !same(before.bible?.style,after.bible?.style) || !same(before.bible?.scenes,after.bible?.scenes) || !same(before.bible?.props,after.bible?.props)
  const musicChanged = !same(before.music,after.music)
  const changedVoices=new Set([...(before.bible?.voices || []),...(after.bible?.voices || [])].map(voice=>voice.id).filter(id=>!same(before.bible?.voices?.find(v=>v.id===id),after.bible?.voices?.find(v=>v.id===id))))
  for (const segment of after.segments || []) {
    const members=(segment.shotIds || []).map(id => (after.shots || []).find(row => row.id === id))
    const actorChanged=members.some(shot => shot?.characterIds?.some(id => changedActors.has(id))) || segment.kind === 'image' && changedActors.size && !segment.characterIds?.length
    const voiceChanged=changedVoices.has(segment.voiceId) || members.some(shot=>shot?.dialogue?.some(line=>changedVoiceActors.has(line.speakerId) || changedVoices.has(line.voiceId || after.bible?.characters?.find(actor=>actor.id===line.speakerId)?.voiceId))) || segment.kind==='audio' && segment.characterIds?.some(id=>changedVoiceActors.has(id) || changedVoices.has(after.bible?.characters?.find(actor=>actor.id===id)?.voiceId))
    if (segment.kind !== 'audio' && (visualDirection || actorChanged) || segment.kind !== 'image' && (voiceChanged || before.brief?.dialogueMode!==after.brief?.dialogueMode) || segment.kind === 'video' && musicChanged || !same(segment,prior.get(segment.id)) ||
      members.some(shot => !same(shots.get(shot?.id),shot))) changed.add(segment.id)
  }
  let expanded = true
  while (expanded) {
    expanded = false
    for (const segment of after.segments || []) if (!changed.has(segment.id) && (segment.dependsOn || []).some(id => changed.has(id))) { changed.add(segment.id); expanded = true }
  }
  return [...changed]
}

export function compileCreativeSegment(plan, segmentId) {
  const segment = plan.segments.find(row => row.id === segmentId)
  if (!segment) throw studioError('SEGMENT_NOT_FOUND', '找不到该制作片段。', 404)
  const shots = (segment.shotIds || []).map(id => plan.shots.find(row => row.id === id))
  if (shots.some(row => !row)) throw studioError('SHOT_NOT_FOUND', '片段中的分镜已变化，请重新读取。', 409)
  const characters = (plan.bible.characters || []).filter(actor => segment.characterIds?.includes(actor.id) || shots.some(shot => shot.characterIds?.includes(actor.id)))
  const voiceIds=new Set([segment.voiceId,...characters.map(actor=>actor.voiceId),...shots.flatMap(shot=>(shot.dialogue || []).map(line=>line.voiceId))].filter(Boolean))
  const voices=segment.kind==='image'?[]:(plan.bible.voices || []).filter(voice=>voiceIds.has(voice.id))
  const references = [...new Map([...(segment.references || []), ...shots.flatMap(shot => shot.references || []), ...characters.flatMap(actor => actor.references || []),...voices.flatMap(voice=>voice.references || [])].map(ref => [ref.resourceId + '/' + ref.versionId, ref])).values()]
  const lines = [plan.bible.style && `Visual direction: ${plan.bible.style}`,
    ...characters.map(actor => `Character ${actor.id}: ${actor.description || ''}; wardrobe: ${actor.outfit || 'as referenced'}.${segment.kind!=='image' && actor.voiceId?' Voice: '+actor.voiceId+'.':''}`),
    ...voices.map(voice=>`Voice ${voice.id}: ${JSON.stringify(voice)}.`),
    segment.kind!=='image' && plan.brief.dialogueMode && `Dialogue route: ${plan.brief.dialogueMode}.`,
    ...shots.map((shot, index) => `Shot ${index + 1} (${(shot.end - shot.start).toFixed(2)}s): ${shot.purpose}. Start: ${JSON.stringify(shot.startState)}. Action: ${shot.action}. Camera: ${JSON.stringify(shot.camera)}. Lighting: ${shot.lighting || 'consistent with the scene'}. End: ${JSON.stringify(shot.endState)}.${shot.transition ? ' Transition: ' + shot.transition + '.' : ''}`),
    ...shots.flatMap(shot=>[
      shot.beats?.length && `Shot ${shot.id} action timing (seconds from this shot's start): ${JSON.stringify(shot.beats)}.`,
      ...(shot.dialogue || []).map(line=>`Shot ${shot.id} dialogue: ${JSON.stringify({...line,sourceType:line.sourceType || 'visible',...((line.sourceType || 'visible')==='visible' && {visibleMouthOwner:line.visibleMouthOwner || line.speakerId,nonSpeakerMouthState:line.nonSpeakerMouthState || 'closed; listening reactions only'})})}. Preserve the exact words and speaker; no additional lines.`),
      shot.audio && `Shot ${shot.id} audio: ${JSON.stringify(shot.audio)}.`,
    ]),
    segment.prompt || '',
    plan.genre === 'mv' ? 'Use the approved soundtrack in post; do not invent lyrics or duplicate its music in this visual clip.' : '',
    plan.brief.avoid?.length ? `Avoid: ${plan.brief.avoid.join('; ')}.` : '',
  ].filter(Boolean)
  return { segmentId, nodeId: segment.nodeId, modelId: segment.modelId, prompt: lines.join('\n'), references,
    duration: segment.duration, ratio: segment.ratio || plan.brief.ratio, resolution: segment.resolution,
    ...(segment.kind==='video' && {generateAudio:segment.generateAudio ?? (['native','reference'].includes(plan.brief.dialogueMode) && shots.some(shot=>shot.dialogue?.length)?true:undefined)}),
    shotIds: segment.shotIds || [], promptFormat: 'cinematic-brief', requiresModelAdaptation: true,
    note: '此为结构化摄影设计的通用编译结果；特殊模型格式须按当前模型说明适配，参考素材仍需实际连接到节点。' }
}

export const CREATIVE_DIRECTOR_GUIDE = `创作导演流程：先确定目标与规格，只询问会改变整体交付的缺失事实并提供推荐；能推断的常规细节自行决定。先读取项目现有资源、角色设定、历史版本与实际模型能力，避免重复生成。
复杂任务使用 studio_plan 持久化 brief、bible、references、shots、segments、decisions、delivery；简单修改不强制建立计划。先保存可审阅方案，再制作；计划是项目数据，不是必须逐项让用户点击的清单。capabilities 返回当前模型能力和提示词说明；direction 阶段用 validate 检查，再适配提示词。read 支持 shotIds/segmentIds 或 offset/limit 分页；修改指定镜头用 patch 的 shotChanges/segmentChanges，不用分页数据覆盖整份计划。progress 只根据实际任务和产物计算，不把排队、占位节点或口头总结称为成品。
shots 每镜包含 id、start/end（成片秒数）、purpose、characterIds、startState/endState（characters 按角色编号记录 outfit/prop/glasses 等）、action、camera:{id,framing,movement,fromShotId?}、lighting、references、acceptance。同一机位复用 camera.id，换机位参考用 fromShotId 指向之前的镜头；人物、机位和真实生成依赖分开保存。beats:[{start,end,action}] 和 dialogue 的 start/end 均以本镜起点为 0 秒。一个模型生成段可容纳多个剪辑节拍，但复杂接触不能无限塞入一次请求。
短剧明确 brief.dialogueMode:none|native|reference|dubbing|mixed，不自行默认无台词。bible.voices:[{id,characterId,description,references?}] 锁定每个角色的独立声线；人物可用 voiceId 关联。shots.dialogue:[{speakerId,text,emotion?,start?,end?,sourceType:visible|offscreen|PA,visibleMouthOwner?,voiceId?}] 保留原句、情绪和唯一说话人；听者闭嘴并有反应。shots.audio:{ambience,sfx,music,bridge} 设计声音边界和 J/L cut。配音时长来自真实音频，不凭字数声称测量完成；原生对白片段开启 generateAudio，能力不支持时安排独立配音/口型或画外声。
segments 是实际模型任务，含 id/nodeId/kind/modelId/duration/ratio/resolution/generateAudio/shotIds/dependsOn。一个生成片段能否容纳多镜头由当前模型能力决定，不强制长镜头，不把所有 MV 均分成慢速推镜。只有实际需要前段退出状态的任务才串行依赖；下游使用经过检查的真实状态和关键帧，不假装计划已经发生。服装或道具变化要有 continuityNote 的真实依据。
MV 先生成或选择实际音乐，调用 studio_music 分析固定音轨版本；再按实际锚点、乐段和歌词确定镜头密度与叙事。响度变化不等于副歌，不编造 BPM 或乐段。音乐尚未完成时只提交音乐和可独立制作的角色素材，不预先冻结视频分镜。写实摄影要交代动作原因、真实材质、光源方向和有目的的摄影机运动；画面风格遵从用户，不强行写实。
收费确认后直接执行已绑定操作，不重新策划或复制确认卡；已有任务只查询原编号，未明确失败不换模型。新收费仍遵守授权范围。完成后在画布预览；多片段成品可后台保存可编辑工程，openEditor=false，不切走用户界面。单段效果无需另建工程。
studio_review 先 evidence 获取实际画面，再 record 记录逐对象的问题、证据、局部修改建议和未覆盖范围。视频采样帧只能支持画面检查，不能证明动作/节奏/音画同步通过。修改复用原对象并增加版本，仅使受影响的片段及其下游失效；保留未受影响素材、人工编辑与用户固定选区。创作决定和选用素材版本随计划保存，后续“刚才那张”优先查最近产物索引。`
