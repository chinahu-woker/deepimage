import { createHash, randomUUID } from 'node:crypto'
import { REFERENCE_SELECTION_LIMITS, referenceLimitError } from '../../src/reference-limits.js'

const edgeKey = ({source,sourceHandle,target,targetHandle}) => JSON.stringify([source,sourceHandle,target,targetHandle])
const accepts = (port,type) => port.type === 'target' && [port.dataType].flat().includes(type)
const canvasFileMatches = (src,path) => {
  const local = /^\/?media-desk\/(?:assets|files)\/([\w.-]+)$/.exec(src)
  return local ? path === 'deepoperation/' + local[1]
    : /^https?:\/\//i.test(src) && path.startsWith('deepoperation/public-' + createHash('sha256').update(src).digest('hex') + '.')
}

export function ownedStoryboardEdges(record,edges) {
  const byId = new Map(edges.map(edge=>[edge.id,edgeKey(edge)]))
  return [...(record?.edges || []),...(record?.pending || [])].filter(edge=>byId.get(edge.id) === edgeKey(edge))
}

// Store only edges created by this import. A coincident manual link can fulfill a reference without becoming ours.
export const storyboardLinkSelection = (nodeId,references) => JSON.stringify([nodeId,(references || []).map(
  ({kind,src,path,outputId,nodeId:source})=>path ? [kind,src,path,outputId,source] : [kind,src])])

export async function syncStoryboardLinks({call,listEdges,save,nodeId,references,mediaNode,previous,targetHandle,verify = false,restoreMissing = false}) {
  const desired = storyboardLinkSelection(nodeId,references)
  const unchanged = desired === previous?.desired
  if (unchanged && !verify && !restoreMissing || !references?.length && !previous) return
  const limit = targetHandle !== 'agentSources' && referenceLimitError(references || [],{requireDuration:false,requireVisual:false,limits:REFERENCE_SELECTION_LIMITS})
  if (limit) throw new Error(limit)
  const sources = (references || []).map(row=>({...row,nodeId:mediaNode(row)}))
  const missing = sources.find(row=>!row.nodeId)
  if (missing) throw new Error(`找不到已导入的参考素材「${missing.title}」。`)

  const edges = await listEdges(nodeId)
  const owned = ownedStoryboardEdges(previous,edges)
  if (unchanged && !owned.length && !restoreMissing) return
  const bindings = new Map()
  if (sources.length) {
    const nodeIds = [...new Set([nodeId,...sources.map(row=>row.nodeId)])]
    const {details} = await call('getCanvasNodes',{nodeIds,fields:['ports','outputs']})
    const nodes = new Map((details?.nodes || []).map(row=>[row.id,row]))
    const target = nodes.get(nodeId)
    for (const row of sources) {
      const type = row.kind.toUpperCase()
      const source = nodes.get(row.nodeId)
      const port = source?.ports?.find(port=>port.type === 'source' && port.dataType === type &&
        (!row.outputId || port.id === row.outputId) && source.outputs?.[port.id]?.value?.url)
      const input = target?.ports?.find(port=>accepts(port,type) && (!targetHandle || port.id === targetHandle))
      if (!port || !input || row.nodeId === nodeId) throw new Error(`「${row.title}」没有可用的${row.kind === 'image' ? '图片' : row.kind === 'video' ? '视频' : '音频'}连接。`)
      const path = source.outputs[port.id].value.url
      if (typeof path !== 'string' || (row.path ? path !== row.path : !canvasFileMatches(row.src,path))) {
        throw new Error(`「${row.title}」的画布素材已更换，请重新选择对应版本。`)
      }
      const link = {source:row.nodeId,sourceHandle:port.id,target:nodeId,targetHandle:input.id}
      bindings.set(edgeKey(link),{link,src:row.src,path})
    }
  }
  if (unchanged && !restoreMissing) return
  const existing = new Set(edges.map(edgeKey))
  const additions = [...bindings].filter(([key])=>!existing.has(key)).map(([,row])=>({...row.link,id:randomUUID(),path:row.path}))
  const remove = owned.filter(edge=>!bindings.has(edgeKey(edge)))
  const keep = owned.filter(edge=>bindings.has(edgeKey(edge)))
  if (unchanged && !additions.length && !remove.length) return

  if (additions.length) {
    const materials = [...bindings.values()].map(({src,path})=>({src,path}))
    await save({edges:owned,pending:additions,materials:[...(previous?.materials || []),...materials]})
    const {details} = await call('connectNodes',{
      connections:additions.map(({id,path,...link})=>({...link,edgeId:id})),
      ...(remove.length && {replaceEdgeIds:remove.map(edge=>edge.id)}),
    })
    const returned = new Map((details?.edges || []).filter(edge=>edge.id).map(edge=>[edgeKey(edge),edge.id]))
    if (additions.some(edge=>!returned.has(edgeKey(edge)))) throw new Error('画布未确认全部参考素材连线，请同步后复查。')
    keep.push(...additions.filter(edge=>returned.get(edgeKey(edge)) === edge.id))
  } else if (remove.length) await call('deleteEdges',{edgeIds:remove.map(edge=>edge.id)})
  await save({desired,edges:keep,materials:[...bindings.values()].map(({src,path})=>({src,path}))})
}
