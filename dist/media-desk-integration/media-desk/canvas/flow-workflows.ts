type FlowNode={id:string;type?:string;parentNode?:string;hidden?:boolean;position:{x:number;y:number};data?:{label?:string}}
type FlowEdge={source:string;target:string}

// A workflow is a connected set of top-level nodes. Existing groups remain
// intact, so running the command again never creates nested copies of groups.
export function workflowNodeGroups<T extends FlowNode>(nodes:T[],edges:FlowEdge[]):T[][] {
  const byId=new Map(nodes.map(node=>[node.id,node]))
  const roots=nodes.filter(node=>!node.parentNode && !node.hidden && node.type!=='canvasGroup')
  const neighbours=new Map(roots.map(node=>[node.id,new Set<string>()]))
  const rootId=(id:string)=>{
    const visited=new Set<string>();let node=byId.get(id)
    while(node?.parentNode && !visited.has(node.id)){visited.add(node.id);node=byId.get(node.parentNode)}
    return node && !node.parentNode ? node.id : undefined
  }
  for(const edge of edges) {
    const source=rootId(edge.source),target=rootId(edge.target)
    if(source && target && source!==target && neighbours.has(source) && neighbours.has(target)) {
      neighbours.get(source)!.add(target);neighbours.get(target)!.add(source)
    }
  }
  const seen=new Set<string>(),groups:T[][]=[]
  for(const root of roots) {
    if(seen.has(root.id))continue
    const ids=[root.id];seen.add(root.id)
    for(let index=0;index<ids.length;index++)for(const id of neighbours.get(ids[index]!) || [])if(!seen.has(id)){seen.add(id);ids.push(id)}
    const members=ids.map(id=>byId.get(id)!)
    if(members.length>1)groups.push(members)
  }
  return groups
}
