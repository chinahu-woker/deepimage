// 4-stage short-drama pipeline state manager: script -> bible -> storyboard -> render.
import { buildDramaStagePrompt, DRAMA_STAGES, DRAMA_STAGE_LABELS } from './creative-drama-prompts.js'
import { groupStoryboardShots } from './creative-video-splitter.js'

const STAGE_ORDER = Object.fromEntries(DRAMA_STAGES.map((stage, i) => [stage, i]))

export function getDramaPipelineState(item) {
  const saved = item?.dramaPipeline || {}
  const shots = item?.videoProject?.shots || []
  const visualDesign = item?.videoProject?.visualDesign
  const hasScript = Boolean(saved.script?.acts?.length || saved.script?.scenes?.length || item?.drafts?.script?.text)
  const hasBible = Boolean(saved.bible?.characters?.length || saved.bible?.environments?.length || visualDesign?.characters?.length || visualDesign?.environments?.length)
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

  return {
    stage: inferredStage,
    stageLabel: DRAMA_STAGE_LABELS[inferredStage],
    completedStages: {
      script: hasScript,
      bible: hasBible,
      storyboard: hasStoryboard,
      render: Boolean(item?.creativeRuns?.some(run => run.stage === 'execute' || run.steps?.some(s => s.status === 'completed'))),
    },
    nextStage: DRAMA_STAGES[Math.min(DRAMA_STAGES.length - 1, (STAGE_ORDER[inferredStage] ?? 0) + 1)],
    script: saved.script || null,
    bible: saved.bible || (visualDesign ? {
      styleDirection: visualDesign.direction || item?.videoProject?.style || '',
      characters: visualDesign.characters || [],
      environments: visualDesign.environments || [],
    } : null),
    shotCount: shots.length,
    groups,
    groupCount: groups.length,
    updatedAt: saved.updatedAt || null,
  }
}

export function summarizeDramaPipeline(item) {
  const state = getDramaPipelineState(item)
  const steps = DRAMA_STAGES.map(stage => ({
    stage,
    label: DRAMA_STAGE_LABELS[stage],
    done: state.completedStages[stage],
    current: state.stage === stage,
  }))
  const nextRecommendation = !state.completedStages.script
    ? '下一步：完成阶段 1（剧本与节拍），明确场次、冲突与时长预算。'
    : !state.completedStages.bible
      ? '下一步：完成阶段 2（人物与场景视觉圣经），固定角色外貌/服装与场景布局。'
      : !state.completedStages.storyboard
        ? '下一步：完成阶段 3（按场景分组生成分镜与专业英文提示词）。'
        : `前 3 阶段已就绪（共 ${state.shotCount} 镜，已分为 ${state.groupCount} 组），下一步可逐组预检路由并生成视频。`
  return {
    ...state,
    steps,
    nextRecommendation,
    stagePrompt: buildDramaStagePrompt(state.stage, {
      totalSeconds: state.script?.totalSeconds || item?.videoProject?.seconds,
      ratio: state.script?.ratio || item?.videoProject?.ratio,
    }),
  }
}

export async function saveDramaStage(store, itemId, stage, payload = {}, { groupSize = 6 } = {}) {
  if (!DRAMA_STAGES.includes(stage)) {
    throw Object.assign(new Error(`未知的短剧阶段：${stage}。允许值：${DRAMA_STAGES.join(', ')}`), { status: 400 })
  }
  const now = new Date().toISOString()
  return store.mutate(`更新短剧${DRAMA_STAGE_LABELS[stage]}`, draft => {
    const item = draft.items.find(row => row.id === itemId)
    if (!item) throw Object.assign(new Error('找不到指定的项目。'), { status: 404 })
    item.dramaPipeline ||= { stage: 'script', groupSize }
    item.dramaPipeline.updatedAt = now
    if (groupSize) item.dramaPipeline.groupSize = groupSize

    if (stage === 'script') {
      item.dramaPipeline.script = payload
      item.dramaPipeline.stage = 'bible'
      if (payload.title && !item.title) item.title = String(payload.title).slice(0, 120)
      if (payload.logline && !item.body) item.body = String(payload.logline).slice(0, 2000)
      if (typeof payload.scriptText === 'string' && payload.scriptText.trim()) {
        item.drafts ||= {}
        item.drafts.script = { text: payload.scriptText.trim(), updatedAt: now }
      }
    } else if (stage === 'bible') {
      const characters = Array.isArray(payload.characters) ? payload.characters : []
      const environments = Array.isArray(payload.environments) ? payload.environments : []
      item.dramaPipeline.bible = {
        styleDirection: String(payload.styleDirection || ''),
        palette: String(payload.palette || ''),
        lighting: String(payload.lighting || ''),
        negativeRules: String(payload.negativeRules || 'no text, no watermark'),
        characters,
        environments,
      }
      item.dramaPipeline.stage = 'storyboard'
      item.videoProject ||= {
        shots: [],
        ratio: item.dramaPipeline.script?.ratio || '9:16',
        seconds: item.dramaPipeline.script?.totalSeconds || 60,
        style: String(payload.styleDirection || ''),
        status: 'storyboard',
        createdAt: now,
      }
      item.videoProject.style = String(payload.styleDirection || item.videoProject.style || '')
      item.videoProject.visualDesign = {
        direction: String(payload.styleDirection || ''),
        characters: characters.map((c, idx) => ({
          id: c.id || `char_${idx + 1}`,
          name: c.name || `角色 ${idx + 1}`,
          description: c.summary || c.description || '',
          prompt: c.visualPrompt || c.prompt || '',
        })),
        environments: environments.map((e, idx) => ({
          id: e.id || `env_${idx + 1}`,
          name: e.name || `场景 ${idx + 1}`,
          description: e.summary || e.description || '',
          prompt: e.visualPrompt || e.prompt || '',
        })),
      }
    } else if (stage === 'storyboard') {
      const shots = Array.isArray(payload.shots) ? payload.shots : []
      if (!shots.length) throw Object.assign(new Error('分镜列表不能为空。'), { status: 400 })
      const ratio = String(payload.ratio || item.dramaPipeline.script?.ratio || item.videoProject?.ratio || '9:16')
      const totalSeconds = shots.reduce((sum, s) => sum + Math.max(1, Number(s.seconds || 5)), 0)
      item.videoProject ||= { shots: [], ratio, seconds: totalSeconds, style: '', status: 'storyboard', createdAt: now }
      item.videoProject.ratio = ratio
      item.videoProject.seconds = totalSeconds
      if (payload.style) item.videoProject.style = String(payload.style)
      item.videoProject.shots = shots.map((s, idx) => ({
        no: Number(s.no || idx + 1),
        scene: s.scene ? String(s.scene) : undefined,
        shot: String(s.shot || ''),
        visual: String(s.visual || ''),
        voice: String(s.voice || ''),
        prompt: String(s.prompt || s.visual || ''),
        seconds: Math.max(1, Math.min(15, Number(s.seconds || 5))),
        visualRefs: Array.isArray(s.visualRefs) ? s.visualRefs.map(String) : [],
        continueFromPrevious: Boolean(s.continueFromPrevious),
      }))
      const environments = item.dramaPipeline.bible?.environments || item.videoProject.visualDesign?.environments || []
      item.dramaPipeline.groups = groupStoryboardShots(item.videoProject.shots, {
        maxGroupSize: groupSize,
        environments,
      })
      item.dramaPipeline.stage = 'render'
    } else if (stage === 'render') {
      item.dramaPipeline.stage = 'render'
      if (Array.isArray(payload.groups)) item.dramaPipeline.groups = payload.groups
    }

    return summarizeDramaPipeline(item)
  })
}
