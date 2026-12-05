const transient=new Set(['loading','progress','selected','mediaTask','error','status','studioPreview','studioRevision','studioPages','studioMembers','studioBoundNodeId'])
export function persistentNodeData(data={}) {
  return Object.fromEntries(Object.entries(data).filter(([key])=>!transient.has(key)))
}
export function restoreNodeData(current,saved) {
  for(const key of Object.keys(current))if(!transient.has(key))delete current[key]
  Object.assign(current,saved)
  return current
}
export function canvasContent(graph) {
  const sort=value=>Array.isArray(value)?value.map(sort):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().filter(key=>value[key]!==undefined).map(key=>[key,sort(value[key])])):value
  const runtime=new Set(['computedPosition','handleBounds','selected','dimensions','isParent','resizing','dragging','events','initialized','sourceNode','targetNode','sourceX','sourceY','targetX','targetY'])
  const persistent=row=>Object.fromEntries(Object.entries(row).filter(([key,value])=>!runtime.has(key)&&typeof value!=='function'))
  return JSON.stringify(sort({nodes:(graph.nodes || []).map(({data,...node})=>({...persistent(node),data:persistentNodeData(data)})),edges:(graph.edges || []).map(persistent)}))
}
// A revision is derived from persisted content, so mount/reload and progress
// cannot invalidate it. Four independent lanes avoid a short 32-bit digest.
export function canvasRevision(graph) {
  const text=canvasContent(graph),seeds=[2166136261,3339675911,2654435761,2246822519]
  for(let i=0;i<text.length;i++)for(let lane=0;lane<4;lane++)seeds[lane]=Math.imul(seeds[lane]^text.charCodeAt(i),16777619+lane*2)>>>0
  return 'content-v2:'+seeds.map(value=>value.toString(16).padStart(8,'0')).join('')
}

export const canvasRevisionMatches=(expected,actual)=>typeof expected==='string' && expected.split(':').at(-1)===actual.split(':').at(-1)
