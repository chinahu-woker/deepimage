// Only inputs that can change the generated work participate in this guard.
// Selection, layout, task progress and other shots do not invalidate a request.
export const nativeGenerationInput=node => Object.fromEntries(['prompt','inpaintPrompt','model','ratio','size','duration','resolution','other','generateAudio','voice','text','speed','referenceOrder','mode','sound','inpaint'].filter(key=>key in (node?.data || {})).map(key=>[key,node.data[key]]))

function canonical(value) {
  if(Array.isArray(value))return value.map(canonical)
  if(value && typeof value === 'object')return Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonical(value[key])]))
  return value
}

export function generationSource(graph,nodeId) {
  const node=graph.nodes?.find(row=>row.id === nodeId)
  if(!node)return null
  const incoming=(graph.edges || []).filter(edge=>edge.target === nodeId).map(edge=>({
    id:edge.id,source:edge.source,sourceHandle:edge.sourceHandle,targetHandle:edge.targetHandle,
    output:graph.nodes.find(row=>row.id === edge.source)?.data?.outputs?.[edge.sourceHandle],
  }))
  return JSON.stringify(canonical({nodeId,type:node.type,input:nativeGenerationInput(node),incoming}))
}

export function assertGenerationSource(graph,nodeId,expected) {
  const actual=generationSource(graph,nodeId)
  if(!actual)throw new Error('NODE_NOT_FOUND: 生成节点已不存在。')
  if(typeof expected !== 'string' || actual !== expected)throw new Error('REVISION_CONFLICT: 当前镜头的生成参数或参考素材已修改，请重新读取本镜头后继续。')
  const task=graph.nodes.find(row=>row.id === nodeId)?.data?.mediaTask
  if(task && !['failed','cancelled'].includes(task.state) && (task.state !== 'succeeded' || !task.applied))throw new Error('TASK_UNRESOLVED: 此镜头已有未决任务，请查询原任务，不重复提交。')
}
