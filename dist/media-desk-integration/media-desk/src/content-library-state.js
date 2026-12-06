export const projectContentEntries = (items,id)=>items.filter(item=>item.contentEntry?.projectId === id)
export const contentEntriesVersion = entries=>JSON.stringify(entries.map(item=>[item.id,item.contentEntry.revision]).sort((a,b)=>a[0].localeCompare(b[0])))

// An activity response may arrive after the user has saved or deleted a draft.
// Only replace the entries that still match the snapshot sent with that request.
export function mergeContentEntries(current,before,projectId,incoming) {
  const belongs=item=>item.contentEntry && (projectId === null || item.contentEntry.projectId === projectId)
  const old=new Map(before.filter(belongs).map(item=>[item.id,item]))
  const next=new Map(incoming.map(item=>[item.id,item]))
  const rows=current.flatMap(item=>{
    if(!belongs(item) || item !== old.get(item.id))return [item]
    return next.has(item.id) ? [next.get(item.id)] : []
  })
  const present=new Set(current.map(item=>item.id))
  for(const item of incoming)if(!present.has(item.id) && !old.has(item.id))rows.push(item)
  return rows
}
