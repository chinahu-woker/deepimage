// Budget-guarded Canvas Auto-Pilot orchestrator for end-to-end short drama production.
// Runs inside the project turn queue so live steps stream to the stop bar and AbortSignal cancels cleanly.

import { randomUUID } from 'node:crypto'
import { setTimeout as delay } from 'node:timers/promises'
import { callModel, extractJson } from './ai.js'
import { generateAgentAsset } from './agent-media.js'
import { syncCanvasProjectFolders } from './canvas-project-folders.js'
import { approveDramaStage, getDramaPipelineState, saveDramaStage } from './creative-drama-pipeline.js'
import { buildDramaStagePrompt } from './creative-drama-prompts.js'
import { itemMaterials } from './creative-materials.js'
import { renderDramaPackaging } from './drama-packaging.js'
import { authorizeDramaBudget, runDramaRender } from './drama-render.js'
import { memoryContext, updateDramaAsset } from './drama-workspace.js'

const error = (message, status = 400) => Object.assign(new Error(message), { status })

function withinBudget(quote, limits) {
  if (!quote) return false
  if (Object.keys(quote.unknown || {}).length > 0) return false
  return (quote.totals || []).every(({ unit, high }) => (high || 0) <= (limits?.[unit] ?? 0))
}

async function generateStageJson(ctx, stage, context, userPrompt, signal, infer) {
  const system = buildDramaStagePrompt(stage, context) + '\n只输出严格合法的 JSON 对象，不要附加解释文字或 Markdown 说明。'
  const call = infer || ((args) => callModel(ctx, args))
  const res = await call({ system, user: userPrompt, maxTokens: 4200, signal })
  const parsed = extractJson(res?.text || '')
  if (!parsed || typeof parsed !== 'object') {
    throw error(`阶段「${stage}」模型未返回有效结构化 JSON，请重试。`, 502)
  }
  return parsed
}

export async function runDramaAutopilot({
  ctx,
  store,
  desk,
  id,
  idea = '',
  limits = { cny: 0, credits: 0 },
  options = {},
  onProgress,
  signal,
  infer,
}) {
  signal?.throwIfAborted()
  if (!limits || typeof limits !== 'object' || ['cny', 'credits'].some(unit => !Number.isSafeInteger(limits[unit] ?? 0) || (limits[unit] ?? 0) < 0)) {
    throw error('请为自动成片指定有效的预算上限（人民币微元与积分整数）。', 400)
  }

  const readItem = async () => {
    const state = await store.read()
    const item = state.items.find(row => row.id === id)
    if (!item) throw error('找不到创作项目。', 404)
    return { state, item, memory: memoryContext(state, item) }
  }

  const stepsCompleted = []
  let { state, item, memory } = await readItem()
  const ratio = options.ratio || item.dramaPipeline?.script?.ratio || item.videoProject?.ratio || (memory['常用画幅']?.includes('16:9') ? '16:9' : '9:16')
  const totalSeconds = Number.isInteger(options.totalSeconds) ? options.totalSeconds : (item.dramaPipeline?.script?.totalSeconds || 60)
  const brief = String(idea || item.body || item.title || '').trim()

  onProgress?.({ type: 'autopilot', stage: 'folders', label: '正在初始化画布项目文件夹结构…' })
  const folderInfo = await syncCanvasProjectFolders(store, state, item).catch(() => null)

  // Stage 1: Script
  let pipeline = getDramaPipelineState(item)
  if (!pipeline.completedStages.script) {
    if (!brief) throw error('请先填写项目创意简报或输入一句话短剧想法。', 400)
    signal?.throwIfAborted()
    onProgress?.({ type: 'autopilot', stage: 'script', label: '阶段 1/5 · 正在创作短剧分场剧本并写入画布…' })
    const scriptPayload = await generateStageJson(ctx, 'script', { ratio, totalSeconds, memory },
      `请根据以下创意生成完整短剧分场剧本 JSON：\n${brief}`, signal, infer)
    pipeline = await saveDramaStage(store, id, 'script', { ratio, totalSeconds, ...scriptPayload }, { signal })
    stepsCompleted.push('script')
  }
  if (pipeline.approvals.scriptRevision && !pipeline.approvals.script) {
    pipeline = await approveDramaStage(store, id, 'script', pipeline.approvals.scriptRevision)
  }

  // Stage 2: Visual Bible (Characters / Scenes / Props)
  ;({ state, item, memory } = await readItem())
  pipeline = getDramaPipelineState(item)
  if (!pipeline.completedStages.bible) {
    signal?.throwIfAborted()
    onProgress?.({ type: 'autopilot', stage: 'bible', label: '阶段 2/5 · 正在提取角色/场景/道具资产设定…' })
    const biblePayload = await generateStageJson(ctx, 'bible', { ratio, totalSeconds, memory },
      `基于以下剧本生成全片不可变视觉圣经（人物、场景、关键道具）JSON：\n${JSON.stringify(pipeline.script).slice(0, 12000)}`, signal, infer)
    pipeline = await saveDramaStage(store, id, 'bible', biblePayload, { signal })
    stepsCompleted.push('bible')
  }

  // Optional anchor image generation into project asset folders when an image adapter is configured
  if (options.generateAnchors === true && desk?.imageAdapter) {
    ;({ state, item } = await readItem())
    const assets = item.videoProject?.visualDesign?.assets || []
    const pendingAssets = assets.filter(a => !a.versions?.length).slice(0, Math.max(1, Math.min(8, Number(options.maxAnchors) || 4)))
    if (pendingAssets.length) {
      const availableImages = (await desk.imageAdapter.list().catch(() => [])).filter(row => !row.unavailableReason)
      const settings = await desk.settings?.readRaw?.().catch(() => ({}))
      const preferred = availableImages.find(row => row.id === settings?.modelDefaults?.image) || availableImages[0]
      if (preferred) {
        for (const asset of pendingAssets) {
          signal?.throwIfAborted()
          onProgress?.({ type: 'autopilot', stage: 'assets', label: `正在为资产「${asset.name}」生成标准定妆参考并存入项目文件夹…` })
          const anchorPrompt = asset.prompt || asset.description || asset.name
          const src = await generateAgentAsset(store, desk, {
            id,
            title: `${asset.name} · 定妆参考`,
            kind: 'image',
            prompt: anchorPrompt,
            provider: preferred.id,
            signal,
          }).catch(() => null)
          if (src) {
            const latestItem = (await store.read()).items.find(row => row.id === id)
            const mat = itemMaterials(latestItem).find(row => row.src === src)
            if (mat) {
              const primaryView = asset.kind === 'scene' ? 'wide' : 'front'
              await updateDramaAsset(store, {
                id,
                assetId: asset.id,
                label: '自动定妆',
                allowSingleAnchor: true,
                preserveApproval: true,
                views: { [primaryView]: mat.id },
              }, signal).catch(() => {})
            }
          }
        }
        stepsCompleted.push('asset_anchors')
      }
    }
  }

  ;({ item } = await readItem())
  pipeline = getDramaPipelineState(item)
  if (pipeline.approvals.bibleRevision && !pipeline.approvals.bible) {
    pipeline = await approveDramaStage(store, id, 'bible', pipeline.approvals.bibleRevision)
  }

  // Stage 3: Scene-grouped Storyboard
  ;({ state, item, memory } = await readItem())
  pipeline = getDramaPipelineState(item)
  if (!pipeline.completedStages.storyboard) {
    signal?.throwIfAborted()
    onProgress?.({ type: 'autopilot', stage: 'storyboard', label: '阶段 3/5 · 正在生成场景分组分镜表并排布画布…' })
    const sbPayload = await generateStageJson(ctx, 'storyboard', { ratio, totalSeconds, memory },
      `基于以下剧本与视觉圣经资产输出场景分组分镜 JSON：\n剧本：${JSON.stringify(pipeline.script).slice(0, 8000)}\n资产：${JSON.stringify(pipeline.bible).slice(0, 6000)}`, signal, infer)
    pipeline = await saveDramaStage(store, id, 'storyboard', { ratio, ...sbPayload }, { groupSize: options.groupSize || 6, signal })
    stepsCompleted.push('storyboard')
  }

  // Stage 4: Pre-check, Budget Guardrail Authorization, and Render
  if (options.skipRender === true) {
    ;({ state, item } = await readItem())
    const synced = await syncCanvasProjectFolders(store, state, item).catch(() => folderInfo)
    return {
      status: 'storyboard_ready',
      stepsCompleted,
      projectFolder: synced?.libraryFolder || folderInfo?.libraryFolder,
      pipeline: getDramaPipelineState(item),
    }
  }

  signal?.throwIfAborted()
  onProgress?.({ type: 'autopilot', stage: 'prepare_render', label: '阶段 4/5 · 正在预检全片分镜路由与费用预算…' })
  const prepared = await runDramaRender(store, desk, {
    id,
    action: 'prepare_render',
    force: true,
    useReferenceMotion: options.useReferenceMotion === true,
    model: options.model,
    canvasId: options.canvasId,
    connectionId: options.connectionId,
    threadId: options.threadId,
  }, signal)

  if (!withinBudget(prepared.quote, limits)) {
    ;({ state, item } = await readItem())
    await syncCanvasProjectFolders(store, state, item).catch(() => {})
    return {
      status: 'budget_exceeded',
      message: '本集预估费用超出你设定的自动预算上限（或存在待核对报价），已安全暂停等待人工确认。',
      quote: prepared.quote,
      limits,
      stepsCompleted,
      projectFolder: folderInfo?.libraryFolder,
      pipeline: getDramaPipelineState(item),
    }
  }

  await authorizeDramaBudget(store, desk, { id, scope: prepared.quote.scope, limits })
  stepsCompleted.push('budget_authorized')

  signal?.throwIfAborted()
  onProgress?.({ type: 'autopilot', stage: 'render', label: '正在预算护栏内启动画布分镜视频渲染…' })
  const renderResult = await runDramaRender(store, desk, {
    id,
    action: 'render',
    resume: true,
    canvasId: options.canvasId,
    connectionId: options.connectionId,
    threadId: options.threadId,
  }, signal)
  stepsCompleted.push('render_started')

  if (options.waitForRender === true) {
    const deadline = Date.now() + Math.min(30 * 60_000, Number(options.renderTimeoutMs) || 15 * 60_000)
    while (Date.now() < deadline) {
      signal?.throwIfAborted()
      const current = (await store.read()).items.find(row => row.id === id)
      const status = getDramaPipelineState(current).render
      onProgress?.({ type: 'autopilot', stage: 'render', label: `正在渲染分镜视频（已完成 ${status.completed}/${status.total} 镜）…` })
      if (['completed', 'failed', 'partial', 'needsReview'].includes(status.status) && status.status !== 'processing') break
      await delay(2500, undefined, { signal })
    }
  }

  // Stage 5: Optional Packaging & Final Folder Sync
  ;({ state, item } = await readItem())
  let packaged = null
  if (options.autoPackage === true && options.packageTemplate) {
    const latestExport = (item.creativeRuns || []).flatMap(r => r.exports || []).find(f => !f.packaging)
    if (latestExport?.src) {
      onProgress?.({ type: 'autopilot', stage: 'package', label: '阶段 5/5 · 正在为导出成片渲染片头与动效包装…' })
      packaged = await renderDramaPackaging(store, {
        id,
        src: latestExport.src,
        backend: options.packageBackend || 'local',
        template: options.packageTemplate,
      }, signal).catch(() => null)
      if (packaged) stepsCompleted.push('packaged')
    }
  }

  ;({ state, item } = await readItem())
  const finalFolder = await syncCanvasProjectFolders(store, state, item).catch(() => folderInfo)
  return {
    status: 'completed',
    runId: renderResult.runId || prepared.runId,
    blocked: renderResult.blocked || [],
    quote: prepared.quote,
    packaged: packaged?.file || null,
    stepsCompleted,
    projectFolder: finalFolder?.libraryFolder,
    pipeline: getDramaPipelineState(item),
    requestId: randomUUID(),
  }
}
