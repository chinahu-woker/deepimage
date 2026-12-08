// Local/cache batches arrive before the remote refresh finishes. Never treat a
// truncated stream as an empty, successfully loaded catalogue.
export async function readSkillCatalogue(response,onBatch,signal) {
  const invalid=()=>new Error('技能目录加载中断，请重试。')
  if (!response.ok) {
    const data=await response.json().catch(()=>({}))
    throw new Error(data.error || '技能目录暂时无法加载，请重试。')
  }
  if (!response.headers.get('content-type')?.includes('application/x-ndjson')) {
    const data=await response.json()
    signal?.throwIfAborted()
    if (!Array.isArray(data.choices)) throw invalid()
    const choices=data.choices.filter(row=>row.source==='varg')
    onBatch(choices)
    return {done:true,ids:choices.map(row=>row.id)}
  }
  const reader=response.body.getReader(),decoder=new TextDecoder()
  let pending='',bytes=0
  try {
    while (true) {
      const chunk=await reader.read()
      signal?.throwIfAborted()
      if (chunk.done) throw invalid()
      bytes+=chunk.value.length
      if (bytes>6*1024*1024) throw invalid()
      pending+=decoder.decode(chunk.value,{stream:true})
      let end
      while ((end=pending.indexOf('\n'))>=0) {
        const event=JSON.parse(pending.slice(0,end))
        pending=pending.slice(end+1)
        if (event.done===true) return event
        if (!Array.isArray(event.choices) || event.choices.some(row=>!row?.id || row.source!=='varg')) throw invalid()
        onBatch(event.choices)
      }
    }
  } finally {
    await reader.cancel().catch(()=>{})
    reader.releaseLock()
  }
}

export function mergeSkillChoices(previous,choices) {
  const rows=new Map(previous.map(row=>[row.id,row]))
  for (const row of choices) rows.set(row.id,row)
  return [...rows.values()]
}
