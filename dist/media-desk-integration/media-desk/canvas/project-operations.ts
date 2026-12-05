type Operation={op:string;[key:string]:any}
const aliases:Record<string,string>={text:'remote-textNode',media:'remote-imageNode',imageGen:'remote-imageGenerationNode',videoGen:'remote-videoGenerationNode',audioGen:'remote-audioGenerationNode',group:'canvasGroup'}
function nodeSize(flow:any,node:any) {
  const measured=flow.findNode(node.id)?.dimensions
  return {width:measured?.width || Number(node.width) || 400,height:measured?.height || Number(node.height) || 400}
}

function positionOf(op:Operation) {
  if(op.position !== undefined && (!op.position || !Number.isFinite(op.position.x) || !Number.isFinite(op.position.y)))throw new Error('INVALID_GEOMETRY: position 必须包含有效的 x、y 坐标。')
  if(op.position && (op.x !== undefined || op.y !== undefined))throw new Error('INVALID_GEOMETRY: 请使用 position 或 x、y 中的一种坐标格式。')
  return op.position || {x:op.x,y:op.y}
}

export function emptyPosition(flow:any,nodes:any[],size={width:420,height:440}) {
  const viewport=flow.viewport?.value || {x:0,y:0,zoom:1},zoom=viewport.zoom || 1
  const origin={x:(64-viewport.x)/zoom,y:(100-viewport.y)/zoom}
  for(let index=0;index<1000;index++){
    const columns=3,position={x:origin.x+(index%columns)*(size.width+80),y:origin.y+Math.floor(index/columns)*(size.height+100)}
    if(nodes.filter(row=>!row.parentNode).every(row=>{const dim=nodeSize(flow,row);return position.x+size.width+48<row.position.x || row.position.x+dim.width+48<position.x || position.y+size.height+48<row.position.y || row.position.y+dim.height+48<position.y}))return position
  }
  return {x:origin.x+1400,y:origin.y}
}
export function focusCreatedNodes(flow:any,ids:string[]) {
  for(const row of flow.getNodes?.value || [])row.selected=ids.includes(row.id)
  if(typeof window==='undefined')return
  let attempts=0
  const focus=()=>{
    const nodes=ids.map(id=>flow.findNode(id)).filter(Boolean)
    if(nodes.length!==ids.length || nodes.some(row=>row.selected===false))return
    if(nodes.every(row=>row.dimensions?.width>0 && row.dimensions?.height>0)){
      void flow.fitView?.({nodes:ids,padding:0.18,maxZoom:1,duration:200});return
    }
    if(++attempts<180)window.requestAnimationFrame(focus)
  }
  window.requestAnimationFrame(focus)
}

export function applyProjectOperations(flow:any,ops:Operation[],available:string[]) {
  if(!Array.isArray(ops) || ops.length>500)throw new Error('一次画布修改应在 500 步以内。')
  const graph=flow.toObject(),nodes=JSON.parse(JSON.stringify(graph.nodes)),edges=JSON.parse(JSON.stringify(graph.edges)),receipts:any[]=[],refs=new Map<string,string>(),patches=new Map<string,any>()
  const resolve=(value:string) => value?.startsWith('$') ? refs.get(value.slice(1)) || value : value
  const node=(id:string) => {const found=nodes.find((row:any) => row.id === resolve(id));if(!found)throw new Error('NODE_NOT_FOUND: 节点已变化，请重新读取。');return found}
  for(const op of ops) {
    if(op.op === 'add_node') {
      const type=aliases[op.type] || op.type || 'remote-textNode'
      if(type !== 'canvasGroup' && !available.includes(type))throw new Error('INVALID_NODE_TYPE: 请读取当前画布的节点类型。')
      const id=op.id || crypto.randomUUID()
      if(nodes.some((row:any) => row.id === id))throw new Error('NODE_EXISTS: 节点编号已存在。')
      const position=positionOf(op)
      const free=emptyPosition(flow,nodes)
      nodes.push({id,type,position:{x:position.x === undefined ? free.x : Number(position.x),y:position.y === undefined ? free.y : Number(position.y)},data:{...op.data,label:op.label || '新节点'}})
      if(op.as)refs.set(op.as,id)
      receipts.push({op:op.op,nodeId:id})
    } else if(op.op === 'update_node') {
      const current=node(op.nodeId || op.id)
      const position=positionOf(op)
      if(position.x !== undefined)current.position.x=Number(position.x)
      if(position.y !== undefined)current.position.y=Number(position.y)
      current.data={...current.data,...op.data,...(op.label !== undefined && {label:op.label})}
      patches.set(current.id,{...patches.get(current.id),...op.data,...(op.label !== undefined && {label:op.label})})
      receipts.push({op:op.op,nodeId:current.id})
    } else if(op.op === 'delete_node' || op.op === 'delete_nodes') {
      const ids=(op.nodeIds || [op.nodeId || op.id]).map((id:string) => node(id).id)
      if(nodes.some((row:any) => ids.includes(row.parentNode) && !ids.includes(row.id)))throw new Error('GROUP_HAS_CHILDREN: 请保留或明确处理组内节点。')
      for(let i=nodes.length-1;i>=0;i--)if(ids.includes(nodes[i].id))nodes.splice(i,1)
      for(let i=edges.length-1;i>=0;i--)if(ids.includes(edges[i].source) || ids.includes(edges[i].target))edges.splice(i,1)
      receipts.push({op:op.op,nodeIds:ids})
    } else if(op.op === 'connect') {
      const source=node(op.sourceNodeId || op.source),target=node(op.targetNodeId || op.target)
      if(source.id === target.id)throw new Error('INVALID_EDGE: 不能连接到自身。')
      const edge={id:op.id || crypto.randomUUID(),source:source.id,target:target.id,sourceHandle:op.sourceHandle || 'text',targetHandle:op.targetHandle || 'in'}
      edges.push(edge);receipts.push({op:op.op,edgeId:edge.id})
    } else if(op.op === 'disconnect') {
      const index=edges.findIndex((row:any) => row.id === op.edgeId)
      if(index<0)throw new Error('EDGE_NOT_FOUND: 连线已变化。')
      edges.splice(index,1);receipts.push({op:op.op,edgeId:op.edgeId})
    } else if(op.op === 'auto_layout') {
      const selected=op.nodeIds?.length ? op.nodeIds.map((id:string) => node(id)) : nodes.filter((row:any) => !row.parentNode)
      if(selected.some((row:any)=>row.draggable === false || row.parentNode))throw new Error('INVALID_LAYOUT: 自动排布只支持可移动的顶层节点。')
      const ids=new Set(selected.map((row:any)=>row.id))
      const obstacles=nodes.filter((row:any)=>!row.parentNode && !ids.has(row.id))
      const startX=Math.max(100,...obstacles.map((row:any)=>row.position.x+nodeSize(flow,row).width+96))
      let x=startX,y=100,rowHeight=0
      selected.forEach((row:any,index:number) => {
        if(index && index%4 === 0){x=startX;y+=rowHeight+96;rowHeight=0}
        const size=nodeSize(flow,row)
        row.position={x,y};x+=size.width+96;rowHeight=Math.max(rowHeight,size.height)
      })
      receipts.push({op:op.op,nodeIds:selected.map((row:any) => row.id)})
    } else throw new Error(`INVALID_OPERATION: 不支持 ${op.op}`)
  }
  for(const row of nodes)if(!Number.isFinite(row.position.x) || !Number.isFinite(row.position.y))throw new Error('INVALID_GEOMETRY: 节点坐标无效。')
  // Validate the complete draft before publishing it to the shared canvas.
  flow.setNodes(nodes.map((draft:any) => {
    const existing=flow.findNode(draft.id)
    if(!existing)return draft
    existing.position=draft.position
    if(patches.has(draft.id))existing.data={...existing.data,...patches.get(draft.id)}
    return existing
  }))
  flow.setEdges(edges.map((draft:any) => flow.findEdge(draft.id) || draft))
  const createdNodeIds=receipts.filter(row=>row.op==='add_node').map(row=>row.nodeId)
  if(createdNodeIds.length)focusCreatedNodes(flow,createdNodeIds)
  return {receipts,createdNodeIds}
}
