// Three-way check for agent canvas edits. A stale baseRevision is accepted when
// every node/edge the edit touches is unchanged between the agent's snapshot
// and the live canvas, so unrelated manual edits no longer force a re-read.
import { canvasContent } from './canvas-revision.js'

const ALL = 'all', POSITIONS = 'positions'

function targetSet() { return { scope: null, nodes: new Map(), edges: new Set() } }
function addNode(set, id, mode) {
  if (typeof id !== 'string' || !id || id.startsWith('$')) return
  if (set.nodes.get(id) !== 'any') set.nodes.set(id, mode)
}
const ids = value => (Array.isArray(value) ? value : [value]).filter(id => typeof id === 'string')

// mode 'data': the edit changes content only, so a manual move of the same
// node is compatible. mode 'any': position or existence matters as well.
export function canvasEditTargets(kind, input = {}) {
  const set = targetSet()
  if (kind === 'apply') {
    for (const op of Array.isArray(input.ops) ? input.ops : []) {
      if (op?.op === 'add_node') continue
      if (op?.op === 'update_node') {
        const moved = op.position !== undefined || op.x !== undefined || op.y !== undefined
        addNode(set, op.nodeId || op.id, moved ? 'any' : 'data')
      } else if (op?.op === 'delete_node' || op?.op === 'delete_nodes') {
        for (const id of ids(op.nodeIds || op.nodeId || op.id)) addNode(set, id, 'any')
      } else if (op?.op === 'connect') {
        addNode(set, op.sourceNodeId || op.source, 'data'); addNode(set, op.targetNodeId || op.target, 'data')
      } else if (op?.op === 'disconnect') {
        for (const id of ids(op.edgeId)) set.edges.add(id)
      } else if (op?.op === 'auto_layout') {
        if (op.nodeIds?.length) for (const id of ids(op.nodeIds)) addNode(set, id, 'any')
        else set.scope ||= POSITIONS
      } else set.scope = ALL
    }
    return set
  }
  const args = input.args || {}
  switch (input.name) {
    case 'addNode': case 'addCanvas': break
    case 'nodeTools': addNode(set, args.nodeId, 'data'); break
    case 'connectNodes': for (const row of args.connections || []) { addNode(set, row.source, 'data'); addNode(set, row.target, 'data') } break
    case 'disconnectEdges': case 'deleteEdges': for (const id of ids(args.edgeIds)) set.edges.add(id); break
    case 'deleteNodes': for (const id of ids(args.nodeIds)) addNode(set, id, 'any'); break
    case 'moveNodes': for (const row of args.moves || []) addNode(set, row.nodeId, 'any'); break
    case 'renameNodes': for (const row of args.renames || []) addNode(set, row.nodeId, 'data'); break
    case 'insertWorkflowTemplate': for (const row of args.externalInputs || []) addNode(set, row.nodeId, 'data'); break
    case 'arrangeCanvas': set.scope = POSITIONS; break
    default: set.scope = ALL
  }
  return set
}

function index(content) {
  const graph = typeof content === 'string' ? JSON.parse(content) : content
  const nodes = new Map(), edges = new Map()
  for (const { position, ...node } of graph.nodes || []) nodes.set(node.id, { position: JSON.stringify(position ?? null), body: JSON.stringify(node) })
  for (const edge of graph.edges || []) edges.set(edge.id, { json: JSON.stringify(edge), source: edge.source, target: edge.target })
  return { nodes, edges }
}

export function canvasDiff(baseContent, currentContent) {
  const base = index(baseContent), current = index(currentContent)
  const nodes = new Map(), edges = new Set()
  const mark = (id, change) => { const old = nodes.get(id) || new Set(); old.add(change); nodes.set(id, old) }
  for (const [id, row] of base.nodes) {
    const now = current.nodes.get(id)
    if (!now) mark(id, 'deleted')
    else {
      if (now.position !== row.position) mark(id, 'moved')
      if (now.body !== row.body) mark(id, 'edited')
    }
  }
  for (const id of current.nodes.keys()) if (!base.nodes.has(id)) mark(id, 'added')
  for (const [id, row] of base.edges) {
    const now = current.edges.get(id)
    if (now?.json === row.json) continue
    edges.add(id)
    for (const node of [row.source, row.target, now?.source, now?.target]) if (node) mark(node, 'connections')
  }
  for (const [id, row] of current.edges) if (!base.edges.has(id)) { edges.add(id); mark(row.source, 'connections'); mark(row.target, 'connections') }
  return { nodes, edges }
}

export function canvasConflicts(targets, diff) {
  const conflicts = []
  const describe = (nodeId, changes) => ({ nodeId, changes: [...changes] })
  if (targets.scope === ALL) {
    for (const [id, changes] of diff.nodes) conflicts.push(describe(id, changes))
    for (const id of diff.edges) if (!conflicts.length) conflicts.push({ edgeId: id, changes: ['edited'] })
    return conflicts
  }
  if (targets.scope === POSITIONS) {
    for (const [id, changes] of diff.nodes) if (['moved', 'added', 'deleted'].some(change => changes.has(change))) conflicts.push(describe(id, changes))
  }
  for (const [id, mode] of targets.nodes) {
    const changes = diff.nodes.get(id)
    if (!changes || conflicts.some(row => row.nodeId === id)) continue
    const relevant = mode === 'any' ? [...changes] : [...changes].filter(change => change !== 'moved')
    if (relevant.length) conflicts.push(describe(id, relevant))
  }
  for (const id of targets.edges) if (diff.edges.has(id)) conflicts.push({ edgeId: id, changes: ['edited'] })
  return conflicts
}

export const snapshotContent = graph => canvasContent(graph)
