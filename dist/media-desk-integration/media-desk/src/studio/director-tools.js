import { studioError } from './repository.js'
import { CREATIVE_PHASES } from './creative-plan-model.js'

const text = description => ({ type: 'string', description })
const object = { type: 'object', additionalProperties: true }
const references = { type: 'array', items: { type: 'object', additionalProperties: true, properties: {
  resourceId: { type: 'string', required: true }, versionId: { type: 'string', required: true },
} } }

export function registerDirectorTools(register, service) {
  const director = service.director
  if (!director) return
  register('plan', '持久化创作简报、设定、分镜、生成片段与创作决定。复杂创作先保存方案。plan={genre,brief:{goal,deliverable,duration?,ratio?,dialogueMode?:none|native|reference|dubbing|mixed,mustKeep:[],avoid:[]},bible:{style,characters:[{id,description,outfit,voiceId?,references:[]}],voices:[{id,characterId,description,references:[]}],scenes:[],props:[]},references:[],shots:[{id,segmentId,start,end,purpose,characterIds:[],startState:{characters:{}},endState:{characters:{}},action,beats:[{start,end,action}],dialogue:[{speakerId,text,voiceId?,emotion?,start?,end?,sourceType?:visible|offscreen|PA,visibleMouthOwner?}],audio:{ambience?,sfx?,music?,transition?},camera:{id?,fromShotId?,framing,movement},lighting,references:[],acceptance:[],musicIntent?,continuityNote?}],segments:[{id,nodeId,kind,modelId,duration,ratio,resolution,generateAudio?,shotIds:[],dependsOn:[],references:[]}],decisions:[],delivery:{assemble,export,openEditor:false}}。shots 的 start/end 是成片时间；beats 与 dialogue 的 start/end 以各镜起点为 0。台词保留原句和说话人，原生对白不能关闭生成音频；机位参考不代替真实生成依赖。update 提供完整合并后的 plan 和 baseRevision，沿用原 planId；compile 保留台词、声音、节拍与摄影设计，仍须按实际模型格式适配并实际连接参考。', {
    action: { type: 'string', required: true, enum: ['list','read','create','update','patch','validate','compile','progress','advance','capabilities'] },
    planId: text('原制作方案编号'), plan: object, baseRevision: { type: 'integer' }, segmentId: text('生成片段编号'),
    phase: { type: 'string', enum: CREATIVE_PHASES }, artifacts: references,
    shotChanges:{type:'array',items:object,description:'patch 专用：[{id,fields:{仅需修改的字段}}]，其余镜头与字段保持原样'},
    segmentChanges:{type:'array',items:object,description:'patch 专用：按片段 id 修改 fields'},decision:object,
    shotIds:{type:'array',items:{type:'string'}},segmentIds:{type:'array',items:{type:'string'}},offset:{type:'integer'},limit:{type:'integer'},
  }, async (id, args, run, scope) => {
    const thread = scope.input?.threadId || 'main'
    if (args.action === 'list') return { plans: director.context(id, thread) }
    if (args.action === 'capabilities') return director.capabilities(scope)
    if (args.action === 'patch') return director.patch(id,args,scope,run.callId)
    if (args.action === 'create' || args.action === 'update') {
      if (args.action === 'update' && !args.planId) throw studioError('PLAN_REQUIRED', '修改方案需沿用原 planId。', 422)
      return director.save(id, args, scope, run.callId)
    }
    const plan = director.read(id, args.planId, thread)
    director.bind(id, scope.runId, plan.id)
    if (args.action === 'read') {
      const offset=Math.max(0,args.offset || 0),limit=Math.max(1,Math.min(80,args.limit || 40))
      const shots=args.shotIds?.length?plan.shots.filter(row=>args.shotIds.includes(row.id)):plan.shots.slice(offset,offset+limit)
      const segments=args.segmentIds?.length?plan.segments.filter(row=>args.segmentIds.includes(row.id)):args.shotIds?.length?plan.segments.filter(row=>row.shotIds?.some(id=>args.shotIds.includes(id))):plan.segments.slice(offset,offset+limit)
      const partial=shots.length!==plan.shots.length || segments.length!==plan.segments.length
      const progress=director.progress(plan),ids=new Set(segments.map(row=>row.id))
      return {plan:{...plan,shots,segments,partial},progress:{...progress,segments:progress.segments.filter(row=>ids.has(row.id))},pagination:{offset,totalShots:plan.shots.length,totalSegments:plan.segments.length,nextOffset:offset+limit<Math.max(plan.shots.length,plan.segments.length)?offset+limit:null}}
    }
    if (args.action === 'validate') return { planId: plan.id, revision: plan.revision, ...await director.validate(plan, scope) }
    if (args.action === 'compile') return director.compile(id, args, scope)
    if (args.action === 'progress') return { progress: director.progress(plan) }
    return director.advance(id, args, scope, run.signal)
  })
  register('music', '本地分析实际音频固定版本，返回真实起音锚点、响度窗口、可用时长和建议剪切点，保存到原方案。不调用生成模型，不推断或编造 BPM、副歌和歌词。需要语义乐段时依据实际听音或用户证据补充 music.sections。', {
    planId: { ...text('制作方案编号'), required: true }, baseRevision: { type: 'integer', required: true },
    resourceId: { ...text('本地音乐素材编号'), required: true }, versionId: { ...text('音乐固定版本'), required: true },
    sourceStart: { type: 'number' }, duration: { type: 'number' },
  }, (id, args, run, scope) => director.analyzeMusic(id, args, scope, run.signal))
  register('review', '读取并记录制作方案实际画面检查。evidence 返回实际图片/页面/视频采样帧和 evidenceId；record 引用该 evidenceId，findings=[{resourceId,versionId,severity:P0|P1|P2,evidence,recommendation}]。采样帧不能证明完整动作、节奏或音画同步通过。沿用当前对话模型，不另起收费评审或擅自换模型。', {
    action: { type: 'string', required: true, enum: ['evidence','record','list'] }, planId: { ...text('本对话的制作方案编号'), required: true },
    resources: references, evidenceId: text('实际画面证据编号'), findings: { type: 'array', items: object },
    limitations: { type: 'array', items: { type: 'string' } }, pageIds: { type: 'array', items: { type: 'string' } }, frameTimes: { type: 'array', items: { type: 'number' } },
  }, async (id, args, run, scope) => {
    director.read(id, args.planId, scope.input?.threadId || 'main')
    if (args.action === 'list') return { reviews: director.db.prepare('SELECT id,body_json FROM studio_creative_reviews WHERE project_id=? AND plan_id=? ORDER BY rowid DESC LIMIT 20').all(id, args.planId).map(row => ({ reviewId: row.id, ...JSON.parse(row.body_json) })) }
    if (args.action === 'record') return director.recordReview(id, args, scope)
    const route = run.agent.model?.current?.() || run.agent.options
    const info = await service.ctx.get?.('llm')?.resolveModelInfo?.(route?.provider, route?.model, run.signal)
    if (!info?.inputModalities?.includes('image')) throw studioError('VISION_UNAVAILABLE', '当前模型未声明图片理解能力，未把采样帧当作已看过的画面。', 409)
    return director.evidence(id, args, scope, run.signal)
  })
}
