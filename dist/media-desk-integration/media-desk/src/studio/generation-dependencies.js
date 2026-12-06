const MEDIA_SOURCE_NODE_TYPES = new Set([
  'remote-imageGenerationNode',
  'remote-videoGenerationNode',
  'remote-audioGenerationNode',
  'remote-imageNode',
  'remote-videoNode',
  'remote-audioNode',
  'remote-comfyuiWorkflowNode',
  'remote-director3dNode',
  'imageGen',
  'videoGen',
  'audioGen',
  'media'
])

const GENERATABLE_NODE_TYPES = new Set([
  'remote-imageGenerationNode',
  'remote-videoGenerationNode',
  'remote-audioGenerationNode',
  'remote-comfyuiWorkflowNode',
  'imageGen',
  'videoGen',
  'audioGen'
])

const MEDIA_HANDLES = new Set(['image', 'video', 'audio'])

const DEFAULT_HANDLE_BY_TYPE = {
  'remote-imageGenerationNode': 'image',
  'remote-imageNode': 'image',
  'remote-videoGenerationNode': 'video',
  'remote-videoNode': 'video',
  'remote-audioGenerationNode': 'audio',
  'remote-audioNode': 'audio'
}

const ACTIVE_APPROVAL_STATUSES = new Set(['pending', 'approved', 'submitting'])
const ACTIVE_JOB_STATUSES = new Set([
  'awaiting_approval',
  'submitting',
  'processing',
  'waiting',
  'queued',
  'running',
  'checking'
])

export function isGeneratableNode(node) {
  return Boolean(node && GENERATABLE_NODE_TYPES.has(node.type))
}

export function hasEdgeOutput(sourceNode, sourceHandle) {
  if (!sourceNode) return false
  if (['imageGen', 'videoGen', 'audioGen', 'media'].includes(sourceNode.type)) {
    return Boolean(sourceNode.data?.src || sourceNode.data?.assetId)
  }
  if (MEDIA_SOURCE_NODE_TYPES.has(sourceNode.type) || MEDIA_HANDLES.has(sourceHandle)) {
    const handle = sourceHandle || DEFAULT_HANDLE_BY_TYPE[sourceNode.type]
    const output = handle
      ? sourceNode.data?.outputs?.[handle]
      : Object.values(sourceNode.data?.outputs || {})[0]
    const value = output?.value
    return Boolean(value && (typeof value === 'string' ? value.trim() : value.url || value.path))
  }
  return true
}

export function activeGenerationNodeIds(service, projectId) {
  const ids = new Set()
  for (const approval of service.repository?.approvals?.(projectId) || []) {
    if (!ACTIVE_APPROVAL_STATUSES.has(approval.status)) continue
    const nodeId = approval.binding?.nativeInput?.nodeId || approval.binding?.nodeId
    if (nodeId) ids.add(nodeId)
  }
  for (const job of service.workspace?.listJobs?.(projectId) || []) {
    const delivering = service.deliveries?.pending?.([job.id])
    if (!ACTIVE_JOB_STATUSES.has(job.status) && !delivering) continue
    const nodeId = job.request?.nativeInput?.nodeId || job.nodeId
    if (nodeId) ids.add(nodeId)
  }
  return ids
}

function nodeLabel(node, fallbackId) {
  return String(node?.data?.label || node?.label || fallbackId || '').trim() || String(fallbackId || '')
}

function collectUnreadyAncestors(nodeId, incomingByTarget, nodesById) {
  const result = []
  const visited = new Set([nodeId])
  const visit = (targetId) => {
    for (const edge of incomingByTarget.get(targetId) || []) {
      const source = nodesById.get(edge.source)
      if (hasEdgeOutput(source, edge.sourceHandle)) continue
      if (!visited.has(edge.source)) {
        visited.add(edge.source)
        visit(edge.source)
        result.push(edge.source)
      }
    }
  }
  visit(nodeId)
  return result
}

function rootBlockingNodes(nodeId, incomingByTarget, nodesById, scheduled) {
  const roots = []
  const seen = new Set([nodeId])
  const walk = (targetId) => {
    const blockingEdges = (incomingByTarget.get(targetId) || []).filter(
      (edge) => !hasEdgeOutput(nodesById.get(edge.source), edge.sourceHandle) && !scheduled.has(edge.source)
    )
    for (const edge of blockingEdges) {
      if (seen.has(edge.source)) continue
      seen.add(edge.source)
      const sourceNode = nodesById.get(edge.source)
      if (!sourceNode) {
        roots.push({ id: edge.source, node: null })
        continue
      }
      const deeper = (incomingByTarget.get(edge.source) || []).some(
        (inner) => !hasEdgeOutput(nodesById.get(inner.source), inner.sourceHandle) && !scheduled.has(inner.source)
      )
      if (deeper) walk(edge.source)
      else roots.push({ id: edge.source, node: sourceNode })
    }
  }
  walk(nodeId)
  return roots
}

export function partitionGenerationShots(shots, graph, activeNodeIds = new Set()) {
  if (!graph?.nodes?.length) {
    return { ready: [...shots], deferred: [], unmet: [] }
  }
  const nodesById = new Map(graph.nodes.map((node) => [node.id, node]))
  const incomingByTarget = new Map()
  for (const edge of graph.edges || []) {
    if (!edge?.source || !edge?.target) continue
    let list = incomingByTarget.get(edge.target)
    if (!list) incomingByTarget.set(edge.target, (list = []))
    list.push(edge)
  }
  const unreadyIncoming = (nodeId) =>
    (incomingByTarget.get(nodeId) || []).filter(
      (edge) => !hasEdgeOutput(nodesById.get(edge.source), edge.sourceHandle)
    )

  const scheduled = new Set(activeNodeIds)
  const shotIds = new Set(shots.map((shot) => shot.nodeId))
  let changed = true
  while (changed) {
    changed = false
    for (const id of shotIds) {
      if (scheduled.has(id) || !nodesById.has(id)) continue
      if (unreadyIncoming(id).every((edge) => scheduled.has(edge.source))) {
        scheduled.add(id)
        changed = true
      }
    }
  }

  const ready = []
  const deferred = []
  const unmet = []
  for (const shot of shots) {
    if (!nodesById.has(shot.nodeId)) {
      ready.push(shot)
      continue
    }
    const unready = unreadyIncoming(shot.nodeId)
    if (!unready.length) {
      ready.push(shot)
      continue
    }
    if (unready.every((edge) => scheduled.has(edge.source))) {
      deferred.push({
        shot,
        waitingFor: collectUnreadyAncestors(shot.nodeId, incomingByTarget, nodesById)
      })
      continue
    }
    const blockers = rootBlockingNodes(shot.nodeId, incomingByTarget, nodesById, scheduled)
    const primary = blockers[0]
    if (primary?.node && isGeneratableNode(primary.node)) {
      const label = nodeLabel(primary.node, primary.id)
      unmet.push({
        shot,
        code: 'UPSTREAM_GENERATION_REQUIRED',
        blockingNodeIds: blockers.map((row) => row.id),
        message: `引用节点暂无内容：上游生成节点「${label}」(${primary.id}) 尚未生成输出，请先为该上游节点调用 studio_generate（或将上下游节点一并填入 shots 按阶段自动衔接）。`
      })
    } else if (primary?.node) {
      const label = nodeLabel(primary.node, primary.id)
      unmet.push({
        shot,
        code: 'UPSTREAM_CONTENT_EMPTY',
        blockingNodeIds: blockers.map((row) => row.id),
        message: `引用节点暂无内容，请先补充上游节点「${label}」(${primary.id}) 的引用内容或移除空连线。`
      })
    } else {
      unmet.push({
        shot,
        code: 'UPSTREAM_CONTENT_EMPTY',
        blockingNodeIds: blockers.map((row) => row.id),
        message: '引用节点暂无内容，请先补充引用内容。'
      })
    }
  }
  return { ready, deferred, unmet }
}
