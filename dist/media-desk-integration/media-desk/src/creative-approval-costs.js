const validAmount = value => Number.isSafeInteger(value) && value >= 0

export function workflowCost(quote,outputDuration) {
  const seconds = quote?.seconds ?? (quote?.kind === 'video_sec_cost' ? outputDuration : undefined)
  if (!quote ||
      ![quote.peak,quote.offPeak,quote.minimum].every(validAmount)) return
  if (quote.kind === 'local_comfyui') return {unit:'cny',low:0,high:0}
  if (['video_sec_cost','audio_sec_cost'].includes(quote.kind) && (!Number.isSafeInteger(seconds) || seconds < 1)) return
  const duration = seconds == null ? 1 : seconds
  if (!Number.isSafeInteger(duration) || duration < 1) return
  const [low,high] = [quote.peak,quote.offPeak].sort((a,b)=>a - b)
    .map(rate=>Math.max(quote.minimum,rate * duration) * 1000)
  if (validAmount(low) && validAmount(high)) return {unit:'cny',low,high}
}

export function creativeApprovalCostRows(run,steps,voices,cuts) {
  const rows = []
  for (const step of steps) {
    const {recipe} = step
    if (!recipe || step.error) continue
    rows.push(recipe.kind === 'footage' ? {kind:'footage',free:true} : {kind:'video',
      cost:recipe.kind === 'workflow' ? workflowCost(recipe.quote,step.output?.duration) : recipe.cost})
    for (const asset of recipe.visualAssets || []) {
      if (asset.file || !asset.provider) continue
      rows.push({kind:'reference',key:asset.id && (asset.seriesKey ? 'series/' + asset.id : run.id + '/' + asset.id),...(asset.cost && {cost:asset.cost})})
    }
    if (recipe.keyframe?.provider && !recipe.keyframe.reusableFrame) rows.push({kind:'keyframe',...(recipe.keyframe.cost && {cost:recipe.keyframe.cost})})
    if (run.auditAfterDelivery && !run.nextVideoOnly) rows.push({kind:'review'})
  }
  for (const step of voices) {
    if (step.recipe && !step.error) rows.push({kind:'voice',...(step.recipe.cost && {cost:step.recipe.cost})})
  }
  if (!run.nextVideoOnly) {
    if (!run.shotRevision && run.music?.status === 'draft' && (run.music.route || run.music.selection?.model)) {
      rows.push({kind:run.music.kind === 'vocal' ? 'singing' : 'music',...(run.music.cost && {cost:run.music.cost})})
    }
    if (run.stage === 'plan' && run.campaign?.poster?.recipe) rows.push({kind:'poster',...(run.campaign.poster.recipe.cost && {cost:run.campaign.poster.recipe.cost})})
    for (const _ of cuts) rows.push({kind:'cutReview'})
  }
  return rows
}

export function summarizeApprovalCosts(rows) {
  const groups = new Map()
  const unknown = {}
  const counted = new Set()
  let free = 0
  const countUnknown = kind=>{ unknown[kind] = (unknown[kind] || 0) + 1 }
  for (const {key,kind,cost,free:local} of rows) {
    if (key && counted.has(key)) continue
    if (key) counted.add(key)
    if (local) { free++; continue }
    if (!cost || !['cny','credits'].includes(cost.unit) || !validAmount(cost.low) || !validAmount(cost.high) || cost.high < cost.low) {
      countUnknown(kind)
      continue
    }
    const group = groups.get(cost.unit) || {unit:cost.unit,low:0,high:0,kinds:[]}
    group.low += cost.low
    group.high += cost.high
    group.kinds.push(kind)
    groups.set(cost.unit,group)
  }
  const totals = []
  for (const {kinds,...total} of groups.values()) {
    if (validAmount(total.low) && validAmount(total.high)) totals.push(total)
    else for (const kind of kinds) countUnknown(kind)
  }
  return {totals,unknown,free}
}
