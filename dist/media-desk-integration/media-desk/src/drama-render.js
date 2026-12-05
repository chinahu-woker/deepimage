import { getActiveVideoVersionId } from './video-versions.js'
import { creativeApprovalCosts, creativeShotVersions } from './creativeRuns.js'
import { summarizeApprovalCosts } from './creative-approval-costs.js'
import { isGenerationMaterial, itemMaterials, turnMaterials } from './creative-materials.js'
import { inspectMediaFile, splitReferenceVideo } from './creative-video-splitter.js'
import { getDramaPipelineState } from './creative-drama-pipeline.js'
import { syncCanvasProjectFolders } from './canvas-project-folders.js'

const units = ['cny','credits']
const conflict = message => Object.assign(new Error(message),{status:409})
const account = desk => desk.activeCatalog?.()?.id ?? null
const costOf = (run, numbers) => summarizeApprovalCosts(creativeApprovalCosts({ ...run,nextNumbers:numbers,
  steps:run.steps.map(step => step.status === 'failed' && step.requestId ? {...step,error:undefined} : step) }))

function requireApproved(item) {
  const drama = item?.dramaPipeline
  if (!drama?.storyboardRevision || !item.videoProject?.shots?.length) throw conflict('请先保存分镜。')
  if (!drama.scriptRevision || drama.approvedScript !== drama.scriptRevision) throw conflict('请先确认当前剧本。')
  if (!drama.bibleRevision || drama.approvedBible !== drama.bibleRevision) throw conflict('请先确认当前定妆。')
  return drama
}

function quotedRun(run,revision) {
  return { ...costOf(run,run.steps.map(step => step.number)),scope:{revision,accountId:run.accountId ?? null,runId:run.id,version:run.version} }
}

export async function authorizeDramaBudget(store,desk,{ id,scope,limits }) {
  if (!limits || units.some(unit => !Number.isSafeInteger(limits[unit] ?? 0) || (limits[unit] ?? 0) < 0)) {
    throw Object.assign(new Error('请输入有效的费用上限。'),{status:400})
  }
  const accountId = account(desk)
  const revision = scope?.revision
  return store.mutate('授权短剧渲染费用',state => {
    const item = state.items.find(row => row.id === id)
    const drama = requireApproved(item)
    const run = item.creativeRuns?.find(row => row.id === scope?.runId)
    if (!run || drama.renderRunId !== run.id || run.version !== scope.version || drama.storyboardRevision !== revision ||
        (run.accountId ?? null) !== accountId || scope.accountId !== accountId) throw conflict('报价、账号或分镜已变化，请重新预检。')
    const budgets = drama.budgets ||= []
    const prior = budgets.find(row => row.accountId === accountId && row.revision === revision)
    const amounts = Object.fromEntries(units.map(unit => [unit,limits[unit] ?? 0]))
    const approved = { accountId,revision,limits:amounts,spent:prior?.spent || {} }
    if (prior) Object.assign(prior,approved)
    else budgets.push(approved)
    return approved
  },{undoable:false})
}

export async function runDramaRender(store,desk,input,signal) {
  const { id,action,threadId,canvasId,connectionId } = input
  signal?.throwIfAborted()
  const state = await store.read()
  const item = state.items.find(row => row.id === id)
  const drama = ['stop','edit','recheck'].includes(action) ? item?.dramaPipeline : requireApproved(item)
  if (!drama) throw conflict('当前项目没有短剧流程。')
  const revision = drama.storyboardRevision
  const accountId = account(desk)
  const project = item.videoProject
  let bound = item.creativeRuns?.find(row => row.id === drama.renderRunId && drama.renderRevision === revision)
  const selection = { itemId:id,threadId:bound?.threadId || threadId || 'main',canvasId,connectionId }
  if (action === 'prepare_render') {
    const referenceMotion = input.useReferenceMotion === true
    if (bound && ['running','submitting','generating'].includes(bound.status) && Boolean(bound.dramaReferenceMotion) !== referenceMotion) {
      throw conflict('请先暂停当前渲染批次。')
    }
    if (!input.force && bound && Boolean(bound.dramaReferenceMotion) === referenceMotion && bound.accountId === (accountId ?? undefined) &&
        !['draft','stopped','failed'].includes(bound.status) && !bound.steps?.some(step => step.error)) {
      return { runId:bound.id,render:getDramaPipelineState(item).render,quote:quotedRun(bound,revision) }
    }
    const scoped = input.materialIds === undefined ? drama.referenceMaterials || item.creativeReferences || [] : await turnMaterials(store,state,id,input.materialIds)
    const source = referenceMotion && [...scoped, ...itemMaterials(item)].find(row => row.kind === 'video' && !row.splitFrom && /^\/?media-desk\/files\//.test(row.src))
    const normalizedSourceSrc = source?.src?.startsWith('/') ? source.src.slice(1) : source?.src
    const clips = new Map((item.materials || []).filter(row => source && row.splitFrom === normalizedSourceSrc && row.storyboardRevision === revision)
      .map(row => [row.shotNumber,row]))
    if (source && !clips.size && (await inspectMediaFile(store,normalizedSourceSrc,signal)).needsSplit) {
      const cuts = await splitReferenceVideo(store,id,{src:normalizedSourceSrc,shots:project.shots,maxClipSeconds:15,maxClips:120,storyboardRevision:revision},signal)
      for (const clip of cuts.clips) clips.set(clip.shotNumber,clip)
    }
    const savedItem = clips.size ? (await store.read()).items.find(row => row.id === id) : item
    const refs = new Map([...scoped,...itemMaterials(savedItem)].filter(isGenerationMaterial).map(row => [row.id,row]))
    const materialBindings = Object.fromEntries(project.shots.map((shot,index) => {
      const assetIds = (shot.visualAssetRefs || []).flatMap(({assetId,versionId}) => {
        const asset = project.visualDesign?.assets?.find(row => row.id === assetId)
        const targetVersionId = versionId || asset?.activeVersionId
        const version = asset?.versions?.find(row => row.id === targetVersionId) || asset?.versions?.at(-1)
        const primary = version?.views?.front || version?.views?.wide || Object.values(version?.views || {})[0]
        return [primary].filter(key => refs.has(key))
      })
      const composition = shot.directorReferences?.composition?.id
      const clip = clips.get(index + 1)
      const clipId = clip && [...refs.values()].find(row => row.src === clip.src)?.id
      const ids = [...new Set([...scoped.filter(row => row.kind === 'image' || referenceMotion && row.kind === 'video' && !(clips.size && row.id === source.id)).map(row => row.id),...assetIds,composition,clipId].filter(id => refs.has(id)))]
      return [index + 1,ids]
    }))
    const memoryModel = item.creativeMemory?.model || state.creativeMemory?.model
    const chosenModel = typeof input.model === 'string' && input.model.trim()
      ? input.model.trim().slice(0, 160)
      : (typeof memoryModel === 'string' && memoryModel.trim() ? memoryModel.trim().slice(0, 160) : undefined)
    const run = await desk.creativeRuns.create({ ...selection,turnId:'drama/' + revision + '/' + (accountId || 'local') + '/' + (referenceMotion ? 'motion' : 'analysis'),
      canvasId:canvasId || project.toonflow?.canvasId,accountId:accountId ?? undefined,dramaRevision:revision,
      intent:'video',message:'按当前分镜生成短剧视频',inheritShotReferences:true,
      ...(chosenModel && {model:chosenModel}),
      deliveryDefaults:{narration:false,subtitles:true},
      plan:{ ...project,materialBindings,visualImages:false },references:[...refs.values()],
    },{onSave:(draft,saved) => {
      signal?.throwIfAborted()
      const current = requireApproved(draft.items.find(row => row.id === id))
      if (current.storyboardRevision !== revision || account(desk) !== accountId) throw conflict('分镜或账号已变化。')
      current.renderRunId = saved.id
      current.renderRevision = revision
      saved.dramaRevision = revision
      saved.dramaReferenceMotion = referenceMotion
    }})
    const latestState = await store.read()
    const latestItem = latestState.items.find(row => row.id === id)
    const saved = latestItem?.creativeRuns?.find(row => row.id === run.id)
    await syncCanvasProjectFolders(store, latestState, latestItem).catch(() => {})
    return { runId:run.id, quote:quotedRun(saved,revision), render:getDramaPipelineState(latestItem || item).render }
  }
  if (!bound) throw conflict('请先预检当前分镜。')
  if (action === 'edit') {
    const synced = await store.mutate('同步画布选中的剪辑版本',draft => {
      const target = draft.items.find(row => row.id === id)
      const run = target?.creativeRuns?.find(row => row.id === bound.id)
      if (!run || target.dramaPipeline?.storyboardRevision !== revision) throw conflict('分镜已更新，请重新预检。')
      const previous = run.deliveryTakes || {}
      const picks = {...previous}
      for (const step of run.steps) {
        const versions = creativeShotVersions(run,step)
        if (!versions.some(take => take.lipSync)) continue
        const active = getActiveVideoVersionId(target.videoProject.shots[step.number - 1])
        if (versions.some(take => take.versionId === active)) picks[step.number] = active
        else if (versions.some(take => take.versionId === picks[step.number] && take.lipSync)) delete picks[step.number]
      }
      if (JSON.stringify(previous) !== JSON.stringify(picks)) {
        run.deliveryTakes = picks
        run.version++
      }
      return run
    },{undoable:false})
    bound = synced
  }
  if (['stop','edit','recheck'].includes(action)) {
    return desk.creativeRuns.action({...selection,runId:bound.id,version:bound.version,number:input.number,
      action:action === 'edit' ? 'group' : action})
  }
  if ((bound.accountId ?? null) !== accountId) throw conflict('账号已切换，请重新预检和授权。')
  if (bound.stop && input.resume !== true) throw conflict('渲染已暂停，请在画布上恢复。')
  if (action !== 'render') throw conflict('未知渲染操作。')
  const budget = drama.budgets?.find(row => row.accountId === accountId && row.revision === revision)
  const fits = quote => !Object.keys(quote.unknown).length && quote.totals.every(({unit,high}) =>
    high + (budget?.spent[unit] || 0) <= (budget?.limits[unit] || 0))
  const group = input.groupIndex == null ? undefined : drama.groups?.find(row => row.groupIndex === input.groupIndex)
  if (input.groupIndex != null && !group) throw conflict('分镜组已变化，请重新选择。')
  const groupShots = group && new Set(group.shotNumbers)
  const numbers = []
  const blocked = []
  for (const step of bound.steps) {
    if (groupShots && !groupShots.has(step.number) || input.number != null && input.number !== step.number || !['draft','needsReview','paused','failed'].includes(step.status)) continue
    if (!step.recipe || step.error && step.status !== 'failed') {
      blocked.push({ number:step.number,error:step.error || '没有可用的生成线路。' })
      continue
    }
    if (item.videoProject.shots[step.number - 1]?.unresolvedVisualRefs?.length) {
      blocked.push({ number:step.number,error:'请修复分镜的资产引用。' })
      continue
    }
    if (input.retryOnly && (step.status !== 'failed' || !step.requestId)) continue
    if (step.status === 'failed' && step.requestId && (bound.dramaRetries?.[step.number] || 0) >= 1 && input.number == null) continue
    const continuation = step.recipe.continuation
    if (continuation && !continuation.source && !numbers.includes(continuation.number)) {
      blocked.push({ number:step.number,error:'请先完成依赖的前一镜。' })
      continue
    }
    if (fits(costOf(bound,[...numbers,step.number]))) numbers.push(step.number)
    else blocked.push({ number:step.number,error:'超出授权额度或费用待核对。' })
  }
  if (!numbers.length) return { runId:bound.id,blocked, render:getDramaPipelineState(item).render }
  const run = await desk.creativeRuns.action({ ...selection,runId:bound.id,version:bound.version,action:'confirm' },{
    signal,dramaNumbers:numbers,
    authorizeDrama:(target,current,quote) => {
      if (input.number == null) current.dramaAutoRetry = true
      const latest = requireApproved(target)
      const remaining = latest.budgets?.find(row => row.accountId === accountId && row.revision === revision)
      if (latest.storyboardRevision !== revision || latest.renderRunId !== current.id || account(desk) !== accountId ||
          Object.keys(quote.unknown).length || quote.totals.some(({unit,high}) =>
            high + (remaining?.spent[unit] || 0) > (remaining?.limits[unit] || 0))) throw conflict('分镜、账号或额度已变化。')
      for (const {unit,high} of quote.totals) if (high) remaining.spent[unit] = (remaining.spent[unit] || 0) + high
      for (const step of current.steps) if (numbers.includes(step.number) && step.status === 'failed' && step.requestId) {
        const retried = current.dramaRetries ||= {}
        retried[step.number] = (retried[step.number] || 0) + 1
      }
    },
  })
  return { runId:run.id,status:run.status,blocked }
}

export function autoRetryDrama(store,desk) {
  const seen = new Map()
  const pending = new Set()
  return item => {
    const drama = item.dramaPipeline
    const run = item.creativeRuns?.find(row => row.id === drama?.renderRunId && row.dramaRevision === drama.storyboardRevision)
    if (!run?.dramaAutoRetry || run.stop || !['partial','failed'].includes(run.status) ||
        !run.steps.some(step => step.status === 'failed' && step.requestId && !run.dramaRetries?.[step.number])) return
    const token = JSON.stringify([run.id,run.version,account(desk),drama.budgets])
    if (pending.has(item.id) || seen.get(item.id) === token) return
    if (seen.size > 256) seen.delete(seen.keys().next().value)
    seen.set(item.id,token)
    pending.add(item.id)
    if (desk.studio) {
      // A failed accepted request can require another paid submission. Budget
      // authorization is not approval for an additional generation.
      void desk.studio.toolBinding(item.id,'workbench_drama_pipeline',{id:item.id,action:'render',retryOnly:true}).then(binding => {
        desk.studio.repository.requestApproval(item.id,{binding,reason:'失败镜头需要重新提交，可能产生新增费用。请确认本次重试。',quote:quotedRun(run,drama.storyboardRevision)})
      }).catch(() => {}).finally(() => pending.delete(item.id))
      return
    }
    void runDramaRender(store,desk,{id:item.id,action:'render',retryOnly:true})
      .catch(() => {})
      .finally(() => pending.delete(item.id))
  }
}
