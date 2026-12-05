// Compact values before serializing. Identity and revision fields never become
// a broken JSON substring; full tool replies remain in durable step records.
export function compactToolValue(value,{stringLimit=6000,arrayLimit=80}={}) {
  const seen=new WeakSet()
  function visit(row,key='',depth=0) {
    if(typeof row==='string')return row.length>stringLimit&&!/^(?:id|.*Id|revision|baseRevision|path|url)$/i.test(key)?{text:row.slice(0,stringLimit),truncated:true,totalChars:row.length}:row
    if(row===null || typeof row!=='object')return row??null
    if(seen.has(row))return {truncated:true,reason:'circular'}
    if(depth>16)return {truncated:true,reason:'depth'}
    seen.add(row)
    const result=Array.isArray(row)?(()=>{
      const preserve=/^(?:createdNodeIds|nodeIds|receipts|artifacts)$/.test(key)
      const kept=preserve?row:row.slice(0,arrayLimit)
      const values=kept.map(item=>visit(item,key,depth+1))
      if(kept.length<row.length){
        const omitted=row.slice(kept.length)
        if(omitted.every(item=>item && typeof item==='object' && (item.id || item.nodeId || item.resourceId)))values.push(...omitted.map(item=>({...Object.fromEntries(Object.entries(item).filter(([name])=>/^(?:id|.*Id|revision|type|label|title)$/.test(name)).map(([name,field])=>[name,visit(field,name,depth+1)])),truncated:true})))
        else values.push({truncated:true,omitted:omitted.length})
      }
      return values
    })():Object.fromEntries(Object.entries(row).map(([name,item])=>[name,visit(item,name,depth+1)]))
    seen.delete(row);return result
  }
  return visit(value)
}
export function toolContext(value) {
  let stringLimit=6000,arrayLimit=80,json
  for(let attempt=0;attempt<10;attempt++){
    json=JSON.stringify(compactToolValue(value??null,{stringLimit,arrayLimit}))
    if(json.length<=24000)return json
    if(stringLimit>100)stringLimit=Math.max(100,Math.floor(stringLimit/2))
    else arrayLimit=Math.max(4,Math.floor(arrayLimit/2))
  }
  return json // identity-bearing receipts take precedence over a byte budget
}
