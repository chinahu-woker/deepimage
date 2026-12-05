import { formatDramaScriptText } from './drama-script-text.js'
export { formatDramaScriptText } from './drama-script-text.js'
// 4-stage short-drama pipeline state manager: script -> bible -> storyboard -> render.
import { buildDramaStagePrompt, DRAMA_STAGES, DRAMA_STAGE_LABELS } from './creative-drama-prompts.js'
import { randomUUID } from 'node:crypto'
import { groupStoryboardShots } from './creative-video-splitter.js'
import { bindDramaAssets, syncDramaAssets } from './drama-assets.js'
import { syncCanvasProjectFolders } from './canvas-project-folders.js'
import { getActiveVideoVersionId, getShotVideoTask, getShotVideoVersions } from './video-versions.js'

const stagesByAction = { save_script:'script', save_bible:'bible', save_storyboard:'storyboard' }
const activeStates = new Set(['queued','submitting','waiting','processing','generating','unknown'])
const invalid = message => Object.assign(new Error(message), { status:400 })
const conflict = message => Object.assign(new Error(message), { status:409 })

function renderProgress(item, shots, saved) {
  const run = item?.creativeRuns?.find(row => row.id === saved.renderRunId && saved.renderRevision === saved.storyboardRevision)
  const results = shots.map((shot, index) => {
    const number = index + 1
    const step = run?.steps?.find(row => row.number === number)
    const task = getShotVideoTask(shot)
    const currentTask = task && !shot.previousDramaRequests?.includes(task.requestId || task.src) ? task : undefined
    const version = getShotVideoVersions(shot).find(row => row.id === getActiveVideoVersionId(shot) &&
      !shot.previousDramaRequests?.includes(row.requestId || row.src))
    let status = step?.status === 'completed' && step.src || version?.src ? 'completed'
      : step && !['draft','excluded'].includes(step.status) ? step.status
      : currentTask?.status || 'pending'
    if (status === 'ready') status = 'completed'
    return { number, status, ...((version?.src || step?.src) && { src:version?.src || step.src, versionId:version?.id || step.versionId }),
      ...((step?.error || currentTask?.status === 'failed' && currentTask.message) && { error:step?.error || currentTask.message }) }
  })
  const completed = results.filter(row => row.status === 'completed').length
  return { completed, total:results.length, shots:results, runId:run?.id,
    status:completed && completed === results.length ? 'completed'
      : results.some(row => activeStates.has(row.status) && row.status !== 'unknown') ? 'processing'
      : results.some(row => row.status === 'unknown') ? 'needsReview'
      : completed ? 'partial' : results.some(row => row.status === 'failed') ? 'failed' : 'pending' }
}

const STAGE_ORDER = Object.fromEntries(DRAMA_STAGES.map((stage, i) => [stage, i]))

function clampShotSeconds(value, fallback = 5) {
  const parsed = typeof value === 'string' ? Number.parseFloat(value) : Number(value)
  if (!Number.isFinite(parsed)) return fallback
  return Math.max(1, Math.min(15, Math.round(parsed)))
}

export function getDramaPipelineState(item) {
  const saved = item?.dramaPipeline || {}
  const shots = item?.videoProject?.shots || []
  const visualDesign = item?.videoProject?.visualDesign
  const hasScript = Boolean(saved.script?.acts?.length || saved.script?.scenes?.length || saved.script?.scriptText || item?.drafts?.script?.text)
  const hasBible = Boolean(saved.bible?.characters?.length || saved.bible?.environments?.length || saved.bible?.props?.length || visualDesign?.assets?.length || visualDesign?.characters?.length || visualDesign?.environments?.length || visualDesign?.props?.length)
  const hasStoryboard = Boolean(shots.length)
  const inferredStage = saved.stage && DRAMA_STAGES.includes(saved.stage)
    ? saved.stage
    : hasStoryboard ? 'render' : hasBible ? 'storyboard' : hasScript ? 'bible' : 'script'

  const groups = saved.groups?.length
    ? saved.groups
    : hasStoryboard
      ? groupStoryboardShots(shots, {
          maxGroupSize: saved.groupSize || 6,
          environments: saved.bible?.environments || visualDesign?.environments || [],
        })
      : []

  const render = renderProgress(item, shots, saved)
  return {
    stage: inferredStage,
    stageLabel: DRAMA_STAGE_LABELS[inferredStage],
    completedStages: {
      script: hasScript,
      bible: hasBible,
      storyboard: hasStoryboard,
      render: render.status === 'completed',
    },
    nextStage: DRAMA_STAGES[Math.min(DRAMA_STAGES.length - 1, (STAGE_ORDER[inferredStage] ?? 0) + 1)],
    script: saved.script || null,
    bible: saved.bible || (visualDesign ? {
      styleDirection: visualDesign.direction || item?.videoProject?.style || '',
      characters: visualDesign.characters || [],
      environments: visualDesign.environments || [],
      props: visualDesign.props || [],
    } : null),
    render,
    approvals: {
      script: Boolean(saved.scriptRevision && saved.approvedScript === saved.scriptRevision),
      bible: Boolean(saved.bibleRevision && saved.approvedBible === saved.bibleRevision),
      scriptRevision: saved.scriptRevision,
      bibleRevision: saved.bibleRevision,
    },
    storyboardRevision: saved.storyboardRevision,
    shotCount: shots.length,
    groups,
    groupCount: groups.length,
    updatedAt: saved.updatedAt || null,
  }
}

export function summarizeDramaPipeline(item, memory) {
  const state = getDramaPipelineState(item)
  const steps = DRAMA_STAGES.map(stage => ({
    stage,
    label: DRAMA_STAGE_LABELS[stage],
    done: state.completedStages[stage],
    current: state.stage === stage,
  }))
  const nextRecommendation = !state.completedStages.script
    ? '下一步：在画布完成阶段 1（剧本与分场节拍），明确场次、冲突与时长预算。'
    : state.approvals.scriptRevision && !state.approvals.script
      ? '请在画布审阅并确认当前剧本节点。'
    : !state.completedStages.bible
      ? '下一步：完成阶段 2（角色/场景/道具资产文件夹与定妆节点）。'
      : state.approvals.bibleRevision && !state.approvals.bible
        ? '请在画布确认角色/场景/道具资产设定。'
      : !state.completedStages.storyboard
        ? '下一步：完成阶段 3（按场景分组生成画布分镜节点与英文提示词）。'
        : `前 3 阶段已在画布就绪（共 ${state.shotCount} 镜，分为 ${state.groupCount} 个场景组），可预检路由并按授权额度生成成片。`
  return {
    ...state,
    steps,
    nextRecommendation,
    stagePrompt: buildDramaStagePrompt(state.stage, {
      totalSeconds: state.script?.totalSeconds || item?.videoProject?.totalSeconds,
      ratio: state.script?.ratio || item?.videoProject?.ratio,
      memory,
    }),
  }
}

export async function dramaPipelineAction(store, itemId, { action = 'status', stage, payload, groupSize = 6 }, signal) {
  signal?.throwIfAborted()
  const fullState = await store.read()
  const item = fullState.items.find(row => row.id === itemId)
  if (!item) throw Object.assign(new Error('找不到指定的项目。'), { status:404 })
  const mergedMemory = { ...(fullState.creativeMemory || {}), ...(item.creativeMemory || {}) }
  if (action === 'status') return summarizeDramaPipeline(item, mergedMemory)
  if (action === 'prompt') {
    const target = stage || getDramaPipelineState(item).stage
    if (!DRAMA_STAGES.includes(target) && target !== 'producer') throw invalid('未知的短剧阶段。')
    return { stage: target === 'producer' ? 'render' : target, prompt:buildDramaStagePrompt(target, {
      totalSeconds:item.dramaPipeline?.script?.totalSeconds || item.videoProject?.totalSeconds,
      ratio:item.dramaPipeline?.script?.ratio || item.videoProject?.ratio,
      memory: mergedMemory,
    }) }
  }
  if (action === 'group_shots') return saveDramaStage(store,itemId,'render',{}, { groupSize,signal })
  const next = stagesByAction[action]
  if (!next) throw invalid('未知的短剧阶段操作。')
  return saveDramaStage(store,itemId,next,payload,{ groupSize,signal })
}

export async function approveDramaStage(store,itemId,stage,revision) {
  if (!['script','bible'].includes(stage)) throw invalid('请选择剧本或定妆版本。')
  const saved = await store.mutate('确认短剧内容版本', state => {
    const item = state.items.find(row => row.id === itemId)
    const drama = item?.dramaPipeline
    if (!revision || drama?.[stage + 'Revision'] !== revision) throw conflict('内容已更新，请查看当前版本。')
    if (stage === 'bible' && drama.approvedScript !== drama.scriptRevision) throw conflict('请先确认剧本。')
    drama[stage === 'script' ? 'approvedScript' : 'approvedBible'] = revision
    return { state, item, summary: summarizeDramaPipeline(item, { ...(state.creativeMemory || {}), ...(item.creativeMemory || {}) }) }
  })
  await syncCanvasProjectFolders(store, saved.state, saved.item).catch(() => {})
  return saved.summary
}

export function invalidateDramaShots(item,indexes) {
  if (!item.dramaPipeline?.storyboardRevision || !indexes.length) return
  const run = item.creativeRuns?.find(row => row.id === item.dramaPipeline.renderRunId)
  if (run?.steps?.some(step => activeStates.has(step.status))) throw conflict('渲染批次仍有镜头在生成或待核对。')
  for (const index of indexes) {
    const shot = item.videoProject?.shots?.[index]
    if (!shot) continue
    shot.previousDramaRequests = [...new Set([...(shot.previousDramaRequests || []),
      ...getShotVideoVersions(shot).map(version => version.requestId || version.src),
      ...[run?.steps?.find(step => step.number === index + 1)?.requestId].filter(Boolean),
    ])]
  }
  item.dramaPipeline.storyboardRevision = randomUUID()
}

export function updateDramaDraftScript(item,text) {
  const drama = item.dramaPipeline
  if (!drama?.script || drama.script.scriptText === text) return
  invalidateDramaShots(item,(item.videoProject?.shots || []).map((_,index) => index))
  drama.script.scriptText = text
  drama.scriptRevision = randomUUID()
  delete drama.approvedBible
}

function scriptRatio(value) {
  const match = typeof value === 'string' && /^(\d+(?:\.\d+)?)\s*[:：]\s*(\d+(?:\.\d+)?)$/.exec(value.trim())
  if (!match || !match.slice(1).every(part => Number.isFinite(Number(part)) && Number(part) > 0)) {
    throw invalid('画幅须为有效的宽:高，例如 16:9、9:16 或 2.39:1。')
  }
  return match[1] + ':' + match[2]
}

export async function saveDramaStage(store, itemId, stage, payload = {}, { groupSize = 6, signal } = {}) {
  if (!DRAMA_STAGES.includes(stage)) {
    throw Object.assign(new Error(`未知的短剧阶段：${stage}。允许值：${DRAMA_STAGES.join(', ')}`), { status: 400 })
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw invalid('短剧阶段数据无效。')
  if (!Number.isInteger(groupSize) || groupSize < 1 || groupSize > 20) throw invalid('每组镜头数须在 1 到 20 之间。')
  const now = new Date().toISOString()
  return store.mutate(`更新短剧${DRAMA_STAGE_LABELS[stage]}`, draft => {
    signal?.throwIfAborted()
    const item = draft.items.find(row => row.id === itemId)
    if (!item) throw Object.assign(new Error('找不到指定的项目。'), { status: 404 })
    item.dramaPipeline ||= { stage: 'script', groupSize }
    item.dramaPipeline.updatedAt = now
    if (groupSize) item.dramaPipeline.groupSize = groupSize

    if (stage === 'script') {
      const ratio = payload.ratio == null ? undefined : scriptRatio(payload.ratio)
      if (payload.totalSeconds != null && (!Number.isSafeInteger(payload.totalSeconds) || payload.totalSeconds < 1 || payload.totalSeconds > 1800)) {
        throw invalid('剧本总时长须为 1 到 1800 之间的整数秒。')
      }
      if (!(Array.isArray(payload.acts) && payload.acts.length) && !(Array.isArray(payload.scenes) && payload.scenes.length) && !(typeof payload.scriptText === 'string' && payload.scriptText.trim())) throw invalid('请提供剧本正文或分场。')
      const normalizedScript = { ...payload, ...(ratio && {ratio}) }
      const scriptText = formatDramaScriptText(normalizedScript)
      if (scriptText) normalizedScript.scriptText = scriptText
      if (JSON.stringify(item.dramaPipeline.script) !== JSON.stringify(normalizedScript)) {
        invalidateDramaShots(item,(item.videoProject?.shots || []).map((_,index) => index))
        item.dramaPipeline.scriptRevision = randomUUID()
        delete item.dramaPipeline.approvedBible
      }
      item.dramaPipeline.script = normalizedScript
      item.dramaPipeline.stage = 'bible'
      if (payload.title && !item.title) item.title = String(payload.title).slice(0, 120)
      if (payload.logline && !item.body) item.body = String(payload.logline).slice(0, 2000)
      if (scriptText) {
        item.drafts ||= {}
        item.drafts.script = { text: scriptText, updatedAt: now }
      }
    } else if (stage === 'bible') {
      const characters = Array.isArray(payload.characters) ? payload.characters : []
      const environments = Array.isArray(payload.environments) ? payload.environments : []
      const props = Array.isArray(payload.props) ? payload.props : []
      if (!characters.some(row => row?.name) && !environments.some(row => row?.name) && !props.some(row => row?.name)) {
        throw invalid('请提供人物、场景或道具设定。')
      }
      invalidateDramaShots(item,(item.videoProject?.shots || []).map((_,index) => index))
      item.dramaPipeline.bibleRevision = randomUUID()
      item.dramaPipeline.bible = {
        styleDirection: String(payload.styleDirection || ''),
        palette: String(payload.palette || ''),
        lighting: String(payload.lighting || ''),
        negativeRules: String(payload.negativeRules || 'no text, no watermark'),
        characters,
        environments,
        props,
      }
      item.dramaPipeline.stage = 'storyboard'
      item.videoProject ||= {
        shots: [],
        ratio: item.dramaPipeline.script?.ratio || '9:16',
        seconds: 5,
        ...(item.dramaPipeline.script?.totalSeconds && { totalSeconds: item.dramaPipeline.script.totalSeconds }),
        style: String(payload.styleDirection || ''),
        status: 'storyboard',
        createdAt: now,
      }
      if (item.videoProject.seconds > 15 || !Number.isInteger(item.videoProject.seconds) || item.videoProject.seconds < 1) {
        item.videoProject.seconds = 5
      }
      if (item.dramaPipeline.script?.totalSeconds) item.videoProject.totalSeconds = item.dramaPipeline.script.totalSeconds
      item.videoProject.style = String(payload.styleDirection || item.videoProject.style || '')
      syncDramaAssets(item)
      item.dramaPipeline.assetsMigrated = true
    } else if (stage === 'storyboard') {
      const shots = Array.isArray(payload.shots) ? payload.shots : []
      if (!shots.length) throw Object.assign(new Error('分镜列表不能为空。'), { status: 400 })
      const ratio = scriptRatio(payload.ratio ?? item.dramaPipeline.script?.ratio ?? item.videoProject?.ratio ?? '9:16')
      if (shots.length > 120 || shots.some(shot => !shot || typeof shot !== 'object')) throw invalid('分镜须包含 1 到 120 个有效镜头。')
      const previous = item.videoProject?.shots || []
      const next = shots.map((shot, index) => {
        const no = Number(shot.no ?? index + 1)
        if (no !== index + 1) throw invalid('分镜镜号必须从 1 开始连续排列。')
        const rawSeconds = shot.seconds ?? 5
        const parsedNum = typeof rawSeconds === 'string' && /^\d+(?:\.\d+)?s?$/i.test(rawSeconds.trim())
          ? clampShotSeconds(rawSeconds, 5)
          : typeof rawSeconds === 'number' && Number.isFinite(rawSeconds)
            ? (Number.isInteger(rawSeconds) ? rawSeconds : clampShotSeconds(rawSeconds, 5))
            : NaN
        if (!Number.isInteger(parsedNum) || parsedNum < 1 || parsedNum > 15) throw invalid('镜头时长须在 1 到 15 秒之间。')
        const seconds = parsedNum
        const fields = {
          no, scene:shot.scene ? String(shot.scene) : undefined, shot:String(shot.shot || ''),
          visual:String(shot.visual || ''), voice:String(shot.voice || ''),
          prompt:String(shot.prompt || shot.visual || ''), seconds,
          visualRefs:Array.isArray(shot.visualRefs) ? shot.visualRefs.map(String) : [],
          continueFromPrevious:index > 0 && Boolean(shot.continueFromPrevious),
          ...(index > 0 && shot.continueFromPrevious && {continuityReason:'延续上一镜的动作'}),
          ...(shot.sourceFrom != null && shot.sourceFrom !== '' && Number.isFinite(Number(shot.sourceFrom)) && Number(shot.sourceFrom) >= 0 && {sourceFrom:Number(shot.sourceFrom)}),
        }
        if (!fields.prompt.trim()) throw invalid('每镜须提供画面描述或提示词。')
        const prior = previous[index]
        const candidate = { ...prior, ...fields, unresolvedVisualRefs:undefined }
        bindDramaAssets(candidate,item.videoProject?.visualDesign?.assets || [])
        const changed = !prior || ratio !== item.videoProject?.ratio || Object.keys(fields).some(key => JSON.stringify(candidate[key]) !== JSON.stringify(prior[key]))
        if (changed) candidate.previousDramaRequests = [...new Set([
          ...(prior?.previousDramaRequests || []),
          ...getShotVideoVersions(prior).map(version => version.requestId || version.src),
        ].filter(Boolean))]
        return candidate
      })
      const totalSeconds = next.reduce((sum, shot) => sum + shot.seconds, 0)
      const sortedDurations = next.map(s => s.seconds).sort((a, b) => a - b)
      const defaultShotSeconds = clampShotSeconds(sortedDurations[Math.floor(sortedDurations.length / 2)] || 5, 5)
      const revised = !item.dramaPipeline.storyboardRevision || ratio !== item.videoProject?.ratio ||
        next.length !== previous.length || next.some((shot,index) => JSON.stringify(shot) !== JSON.stringify(previous[index]))
      if (revised && (previous.some(shot => activeStates.has(getShotVideoTask(shot)?.status)) ||
          item.creativeRuns?.some(run => run.stage === 'execute' && run.steps?.some(step => activeStates.has(step.status))))) {
        throw conflict('分镜仍有生成或待核对的任务。')
      }
      if (revised && previous.length > next.length && previous.slice(next.length).some(shot => getShotVideoVersions(shot).length)) {
        throw conflict('请用分镜编辑器调整含已有成片的镜头。')
      }
      item.videoProject ||= { shots: [], ratio, seconds:defaultShotSeconds, totalSeconds, style:'', status:'storyboard', createdAt:now }
      item.videoProject.ratio = ratio
      item.videoProject.seconds = defaultShotSeconds
      item.videoProject.totalSeconds = totalSeconds
      if (payload.style) item.videoProject.style = String(payload.style)
      item.videoProject.shots = next
      if (revised) item.dramaPipeline.storyboardRevision = randomUUID()
      const environments = item.dramaPipeline.bible?.environments || item.videoProject.visualDesign?.environments || []
      item.dramaPipeline.groups = groupStoryboardShots(item.videoProject.shots, {
        maxGroupSize: groupSize,
        environments,
      })
      item.dramaPipeline.stage = 'render'
    } else if (stage === 'render') {
      item.dramaPipeline.stage = 'render'
      const shots = item.videoProject?.shots
      if (!shots?.length) throw invalid('当前项目还没有分镜。')
      item.dramaPipeline.groups = groupStoryboardShots(shots, { maxGroupSize:groupSize, environments:item.videoProject?.visualDesign?.environments || [] })
    }

    return { state: draft, item, summary: summarizeDramaPipeline(item, { ...(draft.creativeMemory || {}), ...(item.creativeMemory || {}) }) }
  }).then(async ({ state, item, summary }) => {
    await syncCanvasProjectFolders(store, state, item).catch(() => {})
    return summary
  })
}
