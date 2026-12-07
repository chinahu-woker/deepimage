import { copyMediaFile } from '../media-storage.js'
import { randomUUID } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { analyzeMusicVideo } from '../creative-music-video.js'
import { H3_WRITING_GUIDE, SHOT_WRITING_GUIDE, isH3VideoModel } from '../../../src/h3-video-prompt.js'
import { fingerprint, studioError } from './repository.js'
import { normalizeCreativePlan, validateCreativePlan, affectedCreativeSegments, compileCreativeSegment, describeCreativePlan, CREATIVE_PHASES } from './creative-plan-model.js'

const timestamp = () => new Date().toISOString()
const unwrap = row => row && { ...JSON.parse(row.body_json), id: row.id, projectId: row.project_id, threadId: row.thread_id,
  rootRunId: row.root_run_id, revision: row.revision, createdAt: row.created_at, updatedAt: row.updated_at }
const nodeOf = job => job.request?.nativeInput?.nodeId || job.nodeId
function mergeFields(before,patch) {
  return Object.fromEntries([...new Set([...Object.keys(before || {}),...Object.keys(patch)])].map(key=>{
    if(!Object.hasOwn(patch,key))return [key,before[key]]
    const value=patch[key],previous=before?.[key]
    const nested=value && typeof value==='object' && !Array.isArray(value) && previous && typeof previous==='object' && !Array.isArray(previous)
    return [key,nested ? mergeFields(previous,value) : value]
  }))
}

export class StudioCreativeDirector {
  constructor(studio) {
    this.studio = studio; this.db = studio.workspace.db
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS studio_creative_plans(id TEXT PRIMARY KEY,project_id TEXT NOT NULL REFERENCES projects(id),thread_id TEXT NOT NULL,root_run_id TEXT NOT NULL,revision INTEGER NOT NULL,body_json TEXT NOT NULL,created_at TEXT NOT NULL,updated_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS studio_creative_plan_runs(run_id TEXT PRIMARY KEY,plan_id TEXT NOT NULL REFERENCES studio_creative_plans(id));
      CREATE TABLE IF NOT EXISTS studio_creative_plan_progress(plan_id TEXT PRIMARY KEY REFERENCES studio_creative_plans(id),body_json TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS studio_creative_plan_commands(id TEXT PRIMARY KEY,project_id TEXT NOT NULL,input_hash TEXT NOT NULL,result_json TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS studio_creative_evidence(id TEXT PRIMARY KEY,project_id TEXT NOT NULL,plan_id TEXT,coverage_json TEXT NOT NULL,created_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS studio_creative_reviews(id TEXT PRIMARY KEY,project_id TEXT NOT NULL,plan_id TEXT,evidence_id TEXT NOT NULL,body_json TEXT NOT NULL,created_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS studio_creative_continuations(id TEXT PRIMARY KEY,project_id TEXT NOT NULL,plan_id TEXT NOT NULL,body_json TEXT NOT NULL,status TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS studio_creative_generation_specs(approval_id TEXT PRIMARY KEY,project_id TEXT NOT NULL,plan_id TEXT NOT NULL,segment_id TEXT NOT NULL,signature TEXT NOT NULL);
    `)
  }
  list(projectId, threadId) {
    return this.db.prepare('SELECT * FROM studio_creative_plans WHERE project_id=? ORDER BY updated_at DESC,rowid DESC').all(projectId)
      .filter(row => threadId === undefined || row.thread_id === threadId).map(unwrap)
  }
  read(projectId, id, threadId) {
    const row = this.db.prepare('SELECT * FROM studio_creative_plans WHERE project_id=? AND id=?').get(projectId, id)
    if (!row || threadId !== undefined && row.thread_id !== threadId) throw studioError('PLAN_NOT_FOUND', '当前创作对话中找不到该计划。', 404)
    return unwrap(row)
  }
  forRun(projectId, runId) {
    const row = this.db.prepare('SELECT p.* FROM studio_creative_plans p JOIN studio_creative_plan_runs r ON r.plan_id=p.id WHERE r.run_id=? AND p.project_id=?').get(runId, projectId)
    return unwrap(row)
  }
  bind(projectId, runId, planId) {
    const run = this.studio.repository.getRun(runId), plan = this.read(projectId, planId)
    if (!run || run.projectId !== projectId || run.threadId !== plan.threadId) throw studioError('PLAN_SCOPE', '计划与当前对话不一致。', 403)
    const old = this.forRun(projectId, runId)
    if (old && old.id !== planId) throw studioError('PLAN_SCOPE', '本轮已绑定另一份创作计划。', 409)
    this.db.prepare('INSERT OR IGNORE INTO studio_creative_plan_runs VALUES(?,?)').run(runId, planId)
    return plan
  }
  inherit(projectId, runId, input) {
    if (this.forRun(projectId, runId)) return this.forRun(projectId, runId)
    const parent = input.parentRunId && this.forRun(projectId, input.parentRunId)
    if (parent) return this.bind(projectId, runId, parent.id)
    const newWork=/另做|全新作品|新建(?:作品|项目)/.test(input.message || '')
    // An explicit same-conversation plan is the strongest continuation anchor.
    // Resolve it before bootstrapping an empty plan, which would make a later
    // read/patch of the user's existing plan fail the one-plan-per-run guard.
    const mentioned=[...new Set((input.message || '').match(/\bplan-[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}\b/gi) || [])]
    if(!newWork && mentioned.length===1) {
      const plan=this.read(projectId,mentioned[0],input.threadId || 'main')
      return this.bind(projectId,runId,plan.id)
    }
    const selected = new Set((input.resourceReferences || []).map(ref => ref.resourceId))
    const selectedNodes=new Set([...(input.selectedNodeIds || []),...(input.resourceReferences || []).map(ref=>ref.nodeId).filter(Boolean)])
    const matched = this.list(projectId, input.threadId || 'main').filter(plan =>
      plan.segments.some(segment=>selectedNodes.has(segment.nodeId)) || plan.references.some(ref => selected.has(ref.resourceId)) || plan.shots.some(shot => shot.references?.some(ref => selected.has(ref.resourceId))))
    if (matched.length === 1) return this.bind(projectId, runId, matched[0].id)
    if (!selected.size && /刚才|之前|这(?:个|张|条|段)|第.{0,4}镜|修改|改成|重做|重新生成|^(?:请)?继续(?:实际)?(?:制作|生成|完成|交付)|^(?:请)?(?:继续(?:生成)?|开始生成|执行)[。！!\s]*$/.test(input.message || '') && !newWork) {
      const plans=this.list(projectId,input.threadId || 'main')
      const recent=plans.find(plan=>plan.shots.length || plan.segments.length) || plans[0]
      if(recent)return this.bind(projectId,runId,recent.id)
    }
  }
  state(planId) {
    return JSON.parse(this.db.prepare('SELECT body_json FROM studio_creative_plan_progress WHERE plan_id=?').get(planId)?.body_json || '{"phase":"brief","invalidatedJobs":{}}')
  }
  setState(planId, patch) {
    const state = { ...this.state(planId), ...patch }
    this.db.prepare('INSERT INTO studio_creative_plan_progress VALUES(?,?) ON CONFLICT(plan_id) DO UPDATE SET body_json=excluded.body_json').run(planId, JSON.stringify(state))
    return state
  }
  save(projectId, input, scope, requestId) {
    if(input.plan?.partial)throw studioError('PARTIAL_PLAN','分页方案不能覆盖原计划；请用 patch 局部修改指定镜头。',422)
    const normalized=normalizeCreativePlan(input.plan)
    const signature = fingerprint({ planId: input.planId, plan: normalized })
    const thread = scope.input?.threadId || 'main'
    return this.studio.workspace.transaction(() => {
      const oldCommand = requestId && this.db.prepare('SELECT * FROM studio_creative_plan_commands WHERE id=?').get(requestId)
      if (oldCommand) {
        if (oldCommand.project_id !== projectId || oldCommand.input_hash !== signature) throw studioError('REQUEST_CONFLICT', '请求编号已用于另一项计划修改。', 409)
        const result = JSON.parse(oldCommand.result_json)
        this.read(projectId, result.plan.id, thread)
        return { ...result, replayed: true }
      }
      const old = input.planId ? this.read(projectId, input.planId, thread) : null
      if (old && input.baseRevision !== old.revision) throw studioError('REVISION_CONFLICT', '创作方案已变化，请读取后合并修改。', 409, { revision: old.revision })
      const body = normalized
      for (const ref of [...body.references, ...body.shots.flatMap(shot => shot.references || []), ...body.segments.flatMap(segment => segment.references || []),
        ...body.bible.characters.flatMap(actor => actor.references || []),...(body.bible.voices || []).flatMap(voice=>voice.references || [])]) this.studio.objects.reference(projectId, ref.resourceId, ref.versionId)
      if (body.music) {
        const ref = this.studio.objects.reference(projectId, body.music.resourceId, body.music.versionId)
        const previousMusic = old?.music
        // Only this service's measured PCM facts may authorize music-led video.
        if (body.music.inspection === 'local_pcm' && (!previousMusic || previousMusic.resourceId !== ref.resourceId || previousMusic.versionId !== ref.versionId ||
          fingerprint({ ...previousMusic, sections: undefined }) !== fingerprint({ ...body.music, sections: undefined })))
          throw studioError('MUSIC_ANALYSIS_REQUIRED', '音乐测量结果由 studio_music 产生，不能在计划中编造或改写。', 422)
      }
      const id = old?.id || 'plan-' + randomUUID(), at = timestamp()
      const rootRunId = old?.rootRunId || scope.runId
      if (!this.studio.repository.getRun(rootRunId)) throw studioError('RUN_NOT_FOUND', '创作任务尚未建立。', 404)
      this.db.prepare('INSERT INTO studio_creative_plans VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET revision=excluded.revision,body_json=excluded.body_json,updated_at=excluded.updated_at')
        .run(id, projectId, thread, rootRunId, (old?.revision || 0) + 1, JSON.stringify(body), old?.createdAt || at, at)
      this.bind(projectId, scope.runId, id)
      const invalidatedJobs = { ...this.state(id).invalidatedJobs }
      if (old) for (const segmentId of affectedCreativeSegments(old, body)) {
        const prior = old.segments.find(segment => segment.id === segmentId)
        const job = this.jobs(old).find(job => nodeOf(job) === prior?.nodeId)
        invalidatedJobs[segmentId] = job?.id || null
      }
      const run=this.studio.repository.getRun(scope.runId)
      this.setState(id, { phase: 'direction', invalidatedJobs, ...(!run.input.internal && !run.input.approvalId && {executionRootRunId:scope.runId}), ...(old && { inspection: null, reviewedRevision: null, reviewId: null }) })
      const plan = this.read(projectId, id), artifact = this.capture(plan)
      const result = { plan, invalidatedSegmentIds: old ? affectedCreativeSegments(old, body) : [], artifacts: [artifact] }
      if (requestId) this.db.prepare('INSERT INTO studio_creative_plan_commands VALUES(?,?,?,?)').run(requestId, projectId, signature, JSON.stringify(result))
      this.studio.repository.event(projectId, 'creative.plan.changed', { planId: id, revision: plan.revision })
      return result
    })
  }
  capture(plan) {
    return this.studio.objects.capture(plan.projectId, { type: 'creative-plan', sourceId: plan.id, kind: 'document', title: plan.brief.goal.slice(0,100) + ' · 制作方案',
      locator: { planId: plan.id }, snapshot: { plan, text: describeCreativePlan(plan) } })
  }
  patch(projectId,input,scope,requestId) {
    return this.studio.workspace.transaction(()=>{
    const signature=fingerprint({planId:input.planId,shotChanges:input.shotChanges,segmentChanges:input.segmentChanges,decision:input.decision})
    const prior=requestId && this.db.prepare('SELECT * FROM studio_creative_plan_commands WHERE id=?').get(requestId)
    if(prior) {
      if(prior.project_id!==projectId || prior.input_hash!==signature)throw studioError('REQUEST_CONFLICT','请求编号已用于另一项计划修改。',409)
      const result=JSON.parse(prior.result_json)
      this.read(projectId,result.plan.id,scope.input?.threadId || 'main')
      return {...result,replayed:true}
    }
    const old=this.read(projectId,input.planId,scope.input?.threadId || 'main')
    const plan=structuredClone(old)
    for(const [field,changes] of [['shots',input.shotChanges || []],['segments',input.segmentChanges || []]]) {
      if(!Array.isArray(changes) || changes.some(change=>!change?.id || !change.fields || Array.isArray(change.fields) || typeof change.fields!=='object'))throw studioError('INVALID_PLAN_PATCH','局部修改需要 id 和 fields 对象。',422)
      for(const change of changes) {
        const index=plan[field].findIndex(row=>row.id===change.id)
        if(index<0)throw studioError('PLAN_TARGET_NOT_FOUND','指定的镜头或制作片段已经不存在。',404)
        if(change.fields.id && change.fields.id!==change.id)throw studioError('PLAN_IDENTITY','局部修改不能更换镜头身份。',422)
        plan[field][index]={...mergeFields(plan[field][index],change.fields),id:change.id}
      }
    }
    if(input.decision) {
      if(typeof input.decision.decision!=='string' || typeof input.decision.reason!=='string')throw studioError('DECISION_EVIDENCE_REQUIRED','创作决定需要内容和依据。',422)
      plan.decisions.push(input.decision)
    }
    const result=this.save(projectId,{planId:old.id,baseRevision:input.baseRevision,plan},scope)
    if(requestId)this.db.prepare('INSERT INTO studio_creative_plan_commands VALUES(?,?,?,?)').run(requestId,projectId,signature,JSON.stringify(result))
    return result
    })
  }
  jobs(plan) {
    return this.db.prepare("SELECT g.id FROM generation_jobs g JOIN studio_creative_plan_runs r ON r.run_id=json_extract(g.request_json,'$.runId') WHERE g.project_id=? AND r.plan_id=? ORDER BY g.rowid DESC")
      .all(plan.projectId, plan.id).map(row => this.studio.workspace.getJob(row.id))
  }
  progress(plan) {
    const jobs = this.jobs(plan), state = this.state(plan.id)
    const runIds=new Set(this.db.prepare('SELECT run_id FROM studio_creative_plan_runs WHERE plan_id=?').all(plan.id).map(row=>row.run_id))
    const approvals=this.studio.repository.approvals(plan.projectId).filter(row=>runIds.has(row.runId) && ['pending','approved','submitting','unknown'].includes(row.status))
    const segments = plan.segments.map(segment => {
      const job = jobs.find(job => nodeOf(job) === segment.nodeId)
      const approval=approvals.find(row=>(row.binding.nativeInput?.nodeId || row.binding.nodeId)===segment.nodeId)
      const asset = job?.outputAssetId && this.studio.workspace.getAsset(job.outputAssetId)
      const invalid = job && state.invalidatedJobs?.[segment.id] === job.id
      const complete = !invalid && job?.status === 'completed' && asset?.projectId === plan.projectId
      return { id: segment.id, nodeId: segment.nodeId, status: approval ? approval.status==='pending'?'awaiting_approval':approval.status==='unknown'?'unknown':'submitting' : invalid ? 'needs_generation' : complete ? 'completed' : job?.status === 'completed' ? 'missing_asset' : job?.status || 'planned',
        jobId: job?.id, ...(complete && { assetId: asset.id, artifact: this.studio.objects.captureAsset(plan.projectId, asset) }) }
    })
    return { ...state, planId: plan.id, revision: plan.revision, segments,
      productionComplete: segments.length > 0 && segments.every(row => row.status === 'completed'),
      pending: segments.some(row => ['submitting', 'processing', 'waiting', 'queued', 'running', 'awaiting_approval'].includes(row.status)) }
  }
  context(projectId, threadId = 'main') {
    return this.list(projectId, threadId).slice(0, 6).map(plan => ({ planId: plan.id, revision: plan.revision, genre: plan.genre, goal: plan.brief.goal.slice(0, 300),
      phase: this.state(plan.id).phase, shotCount: plan.shots.length, segmentCount: plan.segments.length,
      decisions: plan.decisions.slice(-6), music: plan.music && { resourceId: plan.music.resourceId, versionId: plan.music.versionId, duration: plan.music.duration } }))
  }
  async capabilities(scope) {
    const capabilities = {}, selectedModels = {}, input = scope.input || {}
    for (const [kind, adapter] of Object.entries({ image: this.studio.desk.imageAdapter, video: this.studio.desk.video?.adapter, audio: this.studio.desk.audioAdapter })) {
      const rows = await (adapter?.listCanvas?.() || adapter?.list?.() || [])
      for (const row of rows) {
        capabilities[row.id] = Object.fromEntries(['id','label','mode','videoRatios','durationResolutionMap','supportsMultiShot','unavailableReason','audio'].filter(key => row[key] !== undefined).map(key => [key,row[key]]))
        if(kind === 'video') {
          const h3=isH3VideoModel(row.model || row.id) || /(?:^|:)minimax[/-]h3(?:$|[-/])/i.test(row.id)
          capabilities[row.id].promptGuide=h3 ? H3_WRITING_GUIDE : SHOT_WRITING_GUIDE
          capabilities[row.id].targetPromptFormat=h3 ? 'h3-six-section' : 'model-native'
          if(h3 && row.supportsMultiShot === undefined)capabilities[row.id].supportsMultiShot=true
        }
      }
      const candidates = input.mediaCandidates?.[kind] || (input.mediaSelection?.[kind] ? [input.mediaSelection[kind]] : [])
      selectedModels[kind] = candidates.map(row => typeof row === 'string' ? row : row.id).filter(Boolean)
    }
    return { capabilities, selectedModels }
  }
  async validate(plan, scope, ready = true) {
    return validateCreativePlan(plan, { ...await this.capabilities(scope), ready })
  }
  async assertGeneration(projectId, shots, scope, graph) {
    const plan = this.forRun(projectId, scope.runId)
    if (!plan) return
    const segments = shots.map(shot => plan.segments.find(segment => segment.nodeId === shot.nodeId))
    if (segments.some(row => !row)) throw studioError('PLAN_GENERATION_REQUIRED', '先把本轮制作节点和实际模型写入原制作方案，再提交生成。', 422)
    for (const [index, segment] of segments.entries()) {
      if (segment.modelId !== shots[index].modelId) throw studioError('PLAN_MODEL_CHANGED', '生成模型与当前方案不同，请明确更新方案后重新确认。', 409)
    }
    const video = segments.some(row => row.kind === 'video')
    const checked = await this.validate(plan, scope, video)
    if (!checked.ok) throw studioError('CREATIVE_PLAN_INVALID', checked.issues.filter(row => row.severity === 'error').map(row => row.message).join('；'), 422, { issues: checked.issues })
    for (const segment of segments) {
      const node = graph?.nodes?.find(row => row.id === segment.nodeId)
      if(node) {
        const data=node.data || {},seconds=Number(data.duration ?? data.seconds)
        if(segment.kind==='video' && (!Number.isFinite(seconds) || Math.abs(seconds-segment.duration)>.02))throw studioError('PLAN_NODE_MISMATCH','视频节点时长与方案不同，请先把已规划参数写入原节点。',422)
        if(segment.ratio && data.ratio && segment.ratio!==data.ratio || segment.resolution && data.resolution && segment.resolution!==data.resolution)
          throw studioError('PLAN_NODE_MISMATCH','节点画幅或分辨率与方案不同，请先核对原节点配置。',422)
      }
      const declared=[...(segment.references || []),...plan.shots.filter(shot=>segment.shotIds?.includes(shot.id)).flatMap(shot=>shot.references || [])]
      for (const ref of declared) {
        const resource = this.studio.objects.read(projectId, ref.resourceId, ref.versionId)
        const sources=(graph?.edges || []).filter(edge=>edge.target===segment.nodeId).map(edge=>graph.nodes.find(row=>row.id===edge.source)).filter(Boolean)
        if (resource.nodeId && node && !sources.some(source=>source.id===resource.nodeId))
          throw studioError('REFERENCE_NOT_CONNECTED', '方案中声明的节点参考尚未实际连接到制作节点。', 422)
        const hashes=[resource.snapshot.sha256,...(resource.snapshot.media || []).map(row=>row.sha256)].filter(Boolean)
        if(node && hashes.length) {
          const actual=sources.flatMap(source=>{
            const paths=[source.data?.src,...Object.values(source.data?.outputs || {}).map(output=>typeof output?.value==='string'?output.value:output?.value?.url || output?.value?.path)].filter(path=>typeof path==='string')
            const asset=source.data?.assetId && this.studio.workspace.getAsset(source.data.assetId)
            return [...paths.map(path=>this.studio.objects.fileReference(projectId,path).sha256),asset && this.studio.objects.fileHash(this.studio.workspace.localFilePath(asset.filePath))].filter(Boolean)
          })
          if(!hashes.some(hash=>actual.includes(hash)))throw studioError('REFERENCE_VERSION_MISMATCH','实际连接素材与方案固定版本不同，请保留用户修改并连接正确的历史素材版本。',409)
        }
      }
    }
    this.setState(plan.id, { phase: 'production', ...(!scope.input?.internal && !scope.input?.approvalId && {executionRootRunId:scope.runId}) })
    return {planId:plan.id,segments:segments.map(segment=>({id:segment.id,signature:this.segmentSignature(plan,segment)}))}
  }
  segmentSignature(plan,segment) {
    const shots=(segment.shotIds || []).map(id=>plan.shots.find(row=>row.id===id))
    const actors=plan.bible.characters.filter(actor=>segment.characterIds?.includes(actor.id) || shots.some(shot=>shot?.characterIds?.includes(actor.id))).map(actor=>segment.kind==='image'?Object.fromEntries(Object.entries(actor).filter(([key])=>key!=='voiceId')):actor)
    const voiceIds=new Set([segment.voiceId,...actors.map(actor=>actor.voiceId),...shots.flatMap(shot=>(shot?.dialogue || []).map(line=>line.voiceId))].filter(Boolean))
    const voices=segment.kind==='image'?[]:plan.bible.voices?.filter(voice=>voiceIds.has(voice.id))
    return fingerprint({segment,shots,actors,voices:voices?.length?voices:undefined,dialogueMode:segment.kind==='video'?plan.brief.dialogueMode:undefined,style:segment.kind==='audio'?undefined:plan.bible.style,scenes:segment.kind==='audio'?undefined:plan.bible.scenes,props:segment.kind==='audio'?undefined:plan.bible.props,music:segment.kind==='video'?plan.music:undefined})
  }
  bindApproval(projectId,approval,preflight) {
    if(!preflight || !approval?.id)return approval
    const plan=this.read(projectId,preflight.planId),nodeId=approval.binding.nativeInput?.nodeId || approval.binding.nodeId
    const segment=plan.segments.find(row=>row.nodeId===nodeId),expected=preflight.segments.find(row=>row.id===segment?.id)
    const changed=!segment || !expected || expected.signature!==this.segmentSignature(plan,segment)
    const dialogue=segment?.kind==='video' && ['native','reference'].includes(plan.brief.dialogueMode) ? plan.shots.filter(shot=>segment.shotIds?.includes(shot.id)).flatMap(shot=>shot.dialogue || []) : []
    const compact=text=>String(text || '').normalize('NFKC').replace(/\s+/g,'')
    const missing=dialogue.length && (approval.binding.generateAudio!==true || dialogue.some(line=>!compact(approval.binding.prompt).includes(compact(line.text))))
    if(changed || missing) {
      const code=changed?'APPROVAL_STALE':'DIALOGUE_REQUEST_MISMATCH',message=changed?'生成准备期间镜头方案已变化，请读取后重新准备。':'实际视频请求漏掉了计划原句或未开启对白音频，未提交费用；请按当前方案编译并修正原节点。'
      this.studio.repository.settleApproval(projectId,approval.id,{error:{code,message}},'stale')
      for(const job of this.studio.workspace.listJobs(projectId))if(job.request.approvalId===approval.id && job.status==='awaiting_approval')this.studio.workspace.updateJob(job.id,{status:'failed',error:message})
      throw studioError(code,message,409,{definiteRejection:true})
    }
    this.db.prepare('INSERT INTO studio_creative_generation_specs VALUES(?,?,?,?,?) ON CONFLICT(approval_id) DO NOTHING').run(approval.id,projectId,plan.id,segment.id,expected.signature)
    return approval
  }
  assertApprovedPlan(job) {
    const spec=this.db.prepare('SELECT * FROM studio_creative_generation_specs WHERE approval_id=? AND project_id=?').get(job.request.approvalId,job.projectId)
    if(!spec)return
    const plan=this.read(job.projectId,spec.plan_id),segment=plan.segments.find(row=>row.id===spec.segment_id)
    if(!segment || spec.signature!==this.segmentSignature(plan,segment))throw studioError('APPROVAL_STALE','已确认镜头的创作方案发生变化，未提交新的费用。',409,{definiteRejection:true})
  }
  async analyzeMusic(projectId, input, scope, signal) {
    const plan = this.read(projectId, input.planId, scope.input?.threadId || 'main')
    if (input.baseRevision !== plan.revision) throw studioError('REVISION_CONFLICT', '请先读取当前制作方案。', 409)
    const ref = this.studio.objects.reference(projectId, input.resourceId, input.versionId)
    if (!input.versionId || ref.kind !== 'audio') throw studioError('MUSIC_RESOURCE_REQUIRED', '请指定实际音频素材的固定版本。', 422)
    const media = await this.studio.objects.media(projectId, ref.resourceId, ref.versionId)
    const ext = ({ 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/mp4': 'm4a', 'audio/aac': 'aac', 'audio/ogg': 'ogg', 'audio/flac': 'flac' })[media.mimeType] || 'mp3'
    const name = `director-music-${fingerprint([ref.resourceId, ref.versionId])}.${ext}`, path = join(this.studio.workspace.filesDir, name)
    try { if(media.path)await copyMediaFile(media.path,path,{signal});else await writeFile(path, media.body, { flag: 'wx' }) } catch (error) {
      if (error.code !== 'EEXIST') throw error
      if (!(await readFile(path)).equals(media.body)) throw studioError('MUSIC_CACHE_CHANGED', '本地分析副本已变化，请核对原音轨。', 409)
    }
    const measured = await analyzeMusicVideo(this.studio.workspace, { id: ref.resourceId, title: ref.title, src: 'media-desk/files/' + name },
      { sourceStart: input.sourceStart ?? 0, totalSeconds: input.duration ?? plan.brief.duration }, signal)
    const music = { resourceId: ref.resourceId, versionId: ref.versionId, sourceStart: measured.sourceStart, duration: measured.duration,
      anchors: measured.anchors || [], energyWindows: measured.energyWindows || [], suggestedCuts: measured.cuts,
      sections: [], inspection: 'local_pcm', limitations: ['本地响度和起音分析不证明 BPM、拍号、副歌位置或歌词。乐段语义需听音或用户提供依据。'] }
    // Measurement is trusted only on this path, never as model-authored plan JSON.
    const body = { ...plan, music }; for (const key of ['id','projectId','threadId','rootRunId','revision','createdAt','updatedAt']) delete body[key]
    return this.studio.workspace.transaction(() => {
      const current = this.read(projectId, plan.id)
      if (current.revision !== input.baseRevision) throw studioError('REVISION_CONFLICT', '分析期间方案已变化，未覆盖新方案。', 409)
      this.db.prepare('UPDATE studio_creative_plans SET body_json=?,revision=revision+1,updated_at=? WHERE id=?').run(JSON.stringify(body), timestamp(), plan.id)
      const next = this.read(projectId, plan.id)
      const invalidatedJobs={...this.state(plan.id).invalidatedJobs}
      for(const segmentId of affectedCreativeSegments(plan,next)) {
        const segment=plan.segments.find(row=>row.id===segmentId),job=this.jobs(plan).find(row=>nodeOf(row)===segment?.nodeId)
        invalidatedJobs[segmentId]=job?.id || null
      }
      this.setState(plan.id, { phase: 'direction', reviewedRevision: null, reviewId:null, invalidatedJobs })
      return { plan: next, music, artifacts: [this.capture(next)] }
    })
  }
  async evidence(projectId, input, scope, signal) {
    if (input.planId) this.read(projectId, input.planId, scope.input?.threadId || 'main')
    const refs = this.studio.team.references(projectId, { ...input, role: 'critic', objective: '检查本轮实际成果' })
    const evidence = await this.studio.team.evidence(projectId, refs, input, signal)
    const id = randomUUID()
    this.db.prepare('INSERT INTO studio_creative_evidence VALUES(?,?,?,?,?)').run(id, projectId, input.planId || null, JSON.stringify(evidence.coverage), timestamp())
    return { evidenceId: id, coverage: evidence.coverage, visualEvidence: evidence,
      limitations: refs.some(ref => ref.kind === 'video') ? ['仅采样帧，动作、节奏、音画同步未验证。'] : ['仅所列页面和视口，未验证未展示区域或交互。'] }
  }
  async automaticEvidence(projectId, references, scope, signal) {
    const plan=this.forRun(projectId,scope.runId)
    if(!plan)return null
    const refs=[...new Map(references.map(ref=>[ref.resourceId,ref])).values()]
      .map(ref=>this.studio.objects.reference(projectId,ref.resourceId,ref.versionId))
      .filter(ref=>['poster','presentation','web','image','video'].includes(ref.kind)).slice(-2)
    if(!refs.length)return null
    const pageIds=refs.flatMap(ref=>this.studio.objects.read(projectId,ref.resourceId,ref.versionId).snapshot.content?.pages?.map(page=>page.id) || []).slice(0,6)
    return this.evidence(projectId,{planId:plan.id,resources:refs,pageIds},scope,signal)
  }
  recordReview(projectId, input, scope) {
    const evidence = this.db.prepare('SELECT * FROM studio_creative_evidence WHERE id=? AND project_id=?').get(input.evidenceId, projectId)
    if (!evidence || evidence.plan_id !== (input.planId || null)) throw studioError('REVIEW_EVIDENCE_REQUIRED', '先读取本轮实际画面，再记录对应的检查结果。', 422)
    if (input.planId) this.read(projectId, input.planId, scope.input?.threadId || 'main')
    const coverage = JSON.parse(evidence.coverage_json)
    if (!Array.isArray(input.findings) || input.findings.some(row => !row || !row.resourceId || !row.versionId || !['P0','P1','P2'].includes(row.severity) || !row.evidence || !row.recommendation ||
      !coverage.some(ref => ref.resourceId === row.resourceId && ref.versionId === row.versionId))) throw studioError('REVIEW_EVIDENCE_REQUIRED', '每个问题必须对应已查看的具体版本，包含证据、级别和局部修复建议。', 422)
    if(input.limitations !== undefined && (!Array.isArray(input.limitations) || input.limitations.some(row=>typeof row!=='string')))throw studioError('INVALID_REVIEW','未覆盖范围必须是文本数组。',422)
    const limitations = [...new Set([...(input.limitations || []), ...(coverage.some(row => row.frameTime !== undefined) ? ['视频采样帧未验证完整动作、节奏和音画同步。'] : [])])]
    const report = { status: input.findings.some(row => ['P0','P1'].includes(row.severity)) ? 'needs_attention' : 'reviewed', findings: input.findings, coverage, limitations }
    const id = randomUUID()
    this.db.prepare('INSERT INTO studio_creative_reviews VALUES(?,?,?,?,?,?)').run(id, projectId, input.planId || null, input.evidenceId, JSON.stringify(report), timestamp())
    if (input.planId) this.setState(input.planId, { phase: 'review', reviewId: id, reviewedRevision: this.read(projectId, input.planId).revision })
    return { reviewId: id, ...report }
  }
  async advance(projectId, input, scope, signal) {
    const plan = this.read(projectId, input.planId, scope.input?.threadId || 'main')
    if (input.baseRevision !== plan.revision) throw studioError('REVISION_CONFLICT', '请先读取当前方案。', 409)
    if (!CREATIVE_PHASES.includes(input.phase)) throw studioError('INVALID_PHASE', '不支持的制作阶段。', 422)
    if (['production','assembly','review','delivered'].includes(input.phase)) {
      const check = await this.validate(plan, scope)
      if (!check.ok) throw studioError('CREATIVE_PLAN_INVALID', '制作方案尚未通过检查。', 422, { issues: check.issues })
    }
    const progress = this.progress(plan)
    if (['assembly','review','delivered'].includes(input.phase) && plan.segments.length && !progress.productionComplete) throw studioError('PRODUCTION_INCOMPLETE', '制作任务尚未全部交付实际素材。', 409)
    let inspection
    if (input.phase === 'delivered') {
      if (!Array.isArray(input.artifacts) || !input.artifacts.length) throw studioError('MISSING_ARTIFACT', '交付必须引用实际作品版本。', 422)
      const targets = input.artifacts.map(ref => this.studio.objects.reference(projectId, ref.resourceId, ref.versionId))
      if (targets.some(ref => ref.sourceType === 'creative-plan')) throw studioError('MISSING_ARTIFACT', '制作计划不能替代实际成品。', 422)
      if (plan.brief.deliverable && !targets.some(ref=>ref.kind === plan.brief.deliverable)) throw studioError('DELIVERABLE_MISMATCH','交付资源的类型与用户要求不一致。',422)
      if(plan.delivery.assemble && plan.segments.filter(segment=>segment.kind==='video').length>1) {
        const assembled=targets.some(ref=>{
          const asset=ref.assetId && this.studio.workspace.getAsset(ref.assetId)
          return asset?.kind==='video' && (asset.meta?.localDelivery && asset.meta?.editablePath || asset.meta?.groupId)
        })
        if(!assembled)throw studioError('ASSEMBLY_REQUIRED','多片段成品尚未组接为实际成片和可编辑工程。',409)
      }
      inspection = await this.studio.inspect(projectId, { targets }, signal)
      if (!inspection.ok) throw studioError('INSPECTION_FAILED', '本轮成品尚未通过检查。', 422, { issues: inspection.issues })
      const review = progress.reviewId && this.db.prepare('SELECT body_json FROM studio_creative_reviews WHERE id=?').get(progress.reviewId)
      if (review && JSON.parse(review.body_json).status === 'needs_attention') throw studioError('REVIEW_ISSUES_OPEN', '仍有待处理的画面问题，请局部修复后复查。', 409)
      if(plan.brief.deliverable==='video') {
        const video=targets.find(ref=>ref.kind==='video' && ref.assetId),measured=video && inspection.checked?.find(row=>row.id===video.assetId && Number.isFinite(row.duration))
        if(!measured)throw studioError('INSPECTION_INCOMPLETE','交付视频尚无实际文件时长检查，不能以节点或口头报告替代。',422)
        if(plan.brief.duration && Math.abs(measured.duration-plan.brief.duration)>.15)throw studioError('DELIVERY_DURATION_MISMATCH','实际成片时长与交付要求不一致，请使用原素材调整剪辑。',422)
        const ratio=/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/.exec(plan.brief.ratio || '')
        if(ratio && measured.width && measured.height && Math.abs(measured.width/measured.height-Number(ratio[1])/Number(ratio[2]))>.02)
          throw studioError('DELIVERY_RATIO_MISMATCH','实际成片比例与交付要求不一致，请调整组装画幅。',422)
      }
    }
    return { planId: plan.id, progress: this.setState(plan.id, { phase: input.phase, ...(inspection && { inspection, deliveryArtifacts: input.artifacts }) }) }
  }
  async compile(projectId, input, scope) {
    const plan = this.read(projectId, input.planId, scope.input?.threadId || 'main')
    if (input.baseRevision !== plan.revision) throw studioError('REVISION_CONFLICT', '请用当前方案编译镜头提示词。', 409)
    const segment=plan.segments.find(row=>row.id===input.segmentId)
    if(!segment)throw studioError('SEGMENT_NOT_FOUND','找不到该制作片段。',404)
    const capabilities=await this.capabilities(scope)
    const check=validateCreativePlan(plan,{...capabilities,ready:segment.kind==='video'})
    if(!check.ok)throw studioError('CREATIVE_PLAN_INVALID','先解决分镜与模型参数矛盾再编译。',422,{issues:check.issues})
    const model=capabilities.capabilities[segment.modelId]
    return { revision: plan.revision, ...compileCreativeSegment(plan, input.segmentId),modelGuide:model?.promptGuide,targetPromptFormat:model?.targetPromptFormat }
  }
  async continueAfterGeneration(projectId, runId) {
    const plan = this.forRun(projectId, runId)
    if (!plan || !this.studio.desk.harness || ['delivered','paused'].includes(this.state(plan.id).phase)) return null
    const progress = this.progress(plan), rootId=progress.executionRootRunId || plan.rootRunId
    const declined=this.db.prepare(`SELECT 1 FROM studio_approvals a JOIN studio_runs r ON r.id=a.run_id
      JOIN studio_creative_plan_runs p ON p.run_id=r.id WHERE a.project_id=? AND p.plan_id=? AND a.status IN ('rejected','cancelled')
      AND (a.receipt_json->>'$.replacementJobId') IS NULL
      AND (r.id=? OR json_extract(r.input_json,'$.continuationRootId')=? OR json_extract(r.input_json,'$.parentRunId')=?) LIMIT 1`).get(projectId,plan.id,rootId,rootId,rootId)
    if(declined)return null
    if (progress.pending || progress.segments.some(row=>['failed','unknown','cancelled','missing_asset','needs_attention'].includes(row.status)) ||
      !progress.segments.some(row=>row.status==='completed') || !this.studio.canAutoContinue({ projectId, continuationRootId: rootId })) return null
    const root = this.studio.repository.getRun(rootId)
    const completed=progress.segments.filter(row=>row.status==='completed')
    const artifacts = completed.map(row => row.artifact)
    const id = 'creative-' + fingerprint([plan.id, plan.revision, artifacts.map(ref => [ref.resourceId,ref.versionId])]).slice(0, 40)
    const previous = this.db.prepare('SELECT * FROM studio_creative_continuations WHERE id=?').get(id)
    if (previous) return { runId: id, status: previous.status, replayed: true }
    const inspection=await this.studio.inspect(projectId,{targets:artifacts})
    if(!inspection.ok) {
      this.setState(plan.id,{phase:'review',inspection})
      this.studio.repository.updateRun(root.id,{status:'needs_attention',error:{code:'INSPECTION_FAILED',message:'已生成素材尚未通过本地检查，保留原任务和产物。',issues:inspection.issues}})
      return null
    }
    const musicPreparation = plan.genre === 'mv' && !plan.music && !plan.segments.some(segment => segment.kind === 'video')
    const preparation=musicPreparation || !progress.productionComplete
    const input = { ...root.input, projectId, threadId: plan.threadId, turnId: id, parentRunId: root.id, continuationRootId: root.id, internal: true,
      assemblyOnly: !preparation && plan.brief.deliverable === 'video' && plan.delivery.assemble,
      creativeContinuation: { planId: plan.id, revision: plan.revision },
      completedGenerations: completed.map(row => ({ nodeId: row.nodeId, assetId: row.assetId })), resourceReferences: artifacts,
      displayMessage: '生成已完成，正在检查与交付作品',
      message: `原方案 ${plan.id} revision ${plan.revision} 的本阶段任务已交付。读取原计划和以下固定产物版本：${JSON.stringify(artifacts)}。${musicPreparation ? '现在先用 studio_music 分析已完成音乐，按真实音轨与已有角色素材完善分镜和视频任务，更新原方案并检查；再为视频阶段准备批量费用确认，不重做已完成音乐或角色。' : preparation ? '尚未完成的制作片段：'+JSON.stringify(progress.segments.filter(row=>row.status!=='completed'))+'。复用已完成素材，核对实际依赖与节点参数，只为尚未提交的计划片段准备下一阶段批量费用确认；不重做成功镜头、不复制已有确认。' : '只继续原需求的组装、检查与交付；不重新生成成功素材，不扩大费用。多片段成品按计划后台组装并导出，openEditor=false，用户继续在画布预览；单段效果只检查和展示。用 studio_review 查看实际画面并如实记录覆盖范围。完成后 studio_plan advance 到 delivered，引用真实成品。'}` }
    delete input.approvalId; delete input.generationContinuation
    const claim=this.db.prepare('INSERT OR IGNORE INTO studio_creative_continuations VALUES(?,?,?,?,?)').run(id, projectId, plan.id, JSON.stringify(input), 'queued')
    if(!claim.changes)return {runId:id,status:'queued',replayed:true}
    return this.dispatchContinuation(id, input)
  }
  dispatchContinuation(id, input) {
    if (this.studio.runtime.closed || !this.studio.canAutoContinue(input)) return null
    this.liveContinuations ||= new Set()
    if (this.liveContinuations.has(id)) return { runId: id, status: 'queued', replayed: true }
    this.liveContinuations.add(id)
    this.db.prepare("UPDATE studio_creative_continuations SET status='running' WHERE id=?").run(id)
    const root = this.studio.repository.getRun(input.continuationRootId)
    if (root && root.status !== 'cancelled') this.studio.repository.updateRun(root.id, {status:'awaiting_generation',checkpoint:{...root.checkpoint,creativeFollowupRunId:id}})
    void Promise.resolve().then(() => {
      if(this.studio.runtime.closed)return null
      if(!this.studio.canAutoContinue(input))throw studioError('CONTINUATION_SUPERSEDED','新消息已改变创作范围，未继续执行旧方案。',409)
      return this.studio.desk.harness(input)
    }).then(result => {
      if(this.studio.runtime.closed)return
      this.db.prepare('UPDATE studio_creative_continuations SET status=? WHERE id=?').run(result?.status || 'completed', id)
    }, error => {
      if(this.studio.runtime.closed)return
      this.db.prepare("UPDATE studio_creative_continuations SET status='needs_attention' WHERE id=?").run(id)
      this.studio.repository.event(input.projectId, 'creative.continuation.failed', { runId: id, message: error.message })
    }).finally(() => this.liveContinuations.delete(id))
    return { runId: id, status: 'queued' }
  }
  async recover(projectId) {
    if (!this.studio.desk.harness || this.studio.runtime.closed) return
    for (const row of this.db.prepare("SELECT * FROM studio_creative_continuations WHERE status IN ('queued','running')" + (projectId ? ' AND project_id=?' : '')).all(...projectId ? [projectId] : [])) {
      const input = JSON.parse(row.body_json), run = this.studio.repository.getRun(row.id)
      if (run && ['completed','needs_attention','cancelled','awaiting_approval','awaiting_generation'].includes(run.status)) {
        this.db.prepare('UPDATE studio_creative_continuations SET status=? WHERE id=?').run(run.status, row.id)
      } else this.dispatchContinuation(row.id, input)
    }
    const plans = projectId ? this.list(projectId) : this.db.prepare('SELECT * FROM studio_creative_plans').all().map(unwrap)
    for (const plan of plans) await this.continueAfterGeneration(plan.projectId, plan.rootRunId)
  }
}
