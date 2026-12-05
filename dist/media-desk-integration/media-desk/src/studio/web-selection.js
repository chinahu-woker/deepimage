import {parse} from 'parse5'
function signature(node) {
  const text=row=>(row.childNodes || []).map(child=>child.nodeName==='#text'?child.value:text(child)).join('')
  return node.tagName+'|'+(node.attrs || []).map(row=>row.name+'='+row.value).sort().join('|')+'|'+text(node).replace(/\s+/g,' ').slice(0,500)
}
export function locateWebSelection(html,path) {
  if(typeof path!=='string' || path.length>2000 || !/^body(?: > [a-z][\w-]*:nth-of-type\(\d+\))*$/.test(path))return null
  const root=parse(html),find=row=>row.tagName==='body'?row:(row.childNodes || []).map(find).find(Boolean)
  let node=find(root)
  for(const part of path.split(' > ').slice(1)){
    const [,tag,index]=/^([a-z][\w-]*):nth-of-type\((\d+)\)$/.exec(part)
    node=node?.childNodes?.filter(row=>row.tagName===tag)[Number(index)-1]
    if(!node)return null
  }
  return node ? {signature:signature(node),tagName:node.tagName} : null
}
