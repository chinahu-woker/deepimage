import { approvedVideoReferences, creativeShotVersions } from './creativeRuns.js'
import { getActiveVideoVersionId, getShotVideoVersions } from './video-versions.js'

const active = new Set(['queued','submitting','generating','unknown'])

// Resolve the actual input files for the selected version. Source connections
// are informational and must not change the editable video node's inputs.
export function agentVideoSources(item,index,canvasId,nodeId,selection) {
  const shot = item.videoProject?.shots?.[index]
  const activeId = selection ? selection.activeId : getActiveVideoVersionId(shot)
  const requestId = selection?.requestId || getShotVideoVersions(shot).find(version=>version.id === activeId)?.requestId
  let selected
  for (const run of (item.creativeRuns || []).slice().reverse()) {
    if (run.stage !== 'execute' || (run.canvasId || item.videoProject?.toonflow?.canvasId) !== canvasId) continue
    const step = run.steps?.find(row=>row.nodeId === nodeId && nodeId) || run.steps?.find(row=>row.number === index + 1 && !row.nodeId)
    const scoped = row => row?.recipe?.kind === 'video' && row.requestId && (!row.nodeId || row.nodeId === nodeId)
    if (selection?.requestId && scoped(step) && step.requestId === requestId) {
      selected = step
    } else if (!selection?.requestId && activeId) {
      selected = creativeShotVersions(run,step).find(row=>row.versionId === activeId && scoped(row))
      if (!selected && requestId && step?.requestId === requestId && scoped(step)) selected = step
    } else if (!selection && scoped(step) && active.has(step.status)) selected = step
    if (selected) break
  }
  if (!selected) return []
  const refs = approvedVideoReferences(selected) || []
  return [...new Map(refs.filter(ref=>!ref.videoArchiveUnavailable && ['image','video','audio'].includes(ref.kind) &&
    (ref.location === 'canvas' && ref.path || ref.location === 'project' &&
      /^\/?media-desk\/(?:files|assets)\/[\w.-]+$/i.test(ref.src || '')))
    .map(ref=>[JSON.stringify([ref.kind,ref.location,ref.path || ref.src]),ref])).values()]
}
