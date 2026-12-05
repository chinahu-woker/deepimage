import { createHash } from 'node:crypto'
export const caseDigest = cases => createHash('sha256').update(JSON.stringify(cases)).digest('hex')
export function validateCases(cases) {
  if(cases.length!==30 || new Set(cases.map(x=>x.id)).size!==30)throw new Error('Expected 30 distinct cases')
  for(const kind of ['poster','presentation','web','image','video']) {
    const group=cases.filter(x=>x.category===kind)
    if(group.length!==6 || group.filter(x=>x.register==='colloquial').length!==3)throw new Error('Expected 6 cases and 3 colloquial cases per category: '+kind)
  }
  for(const row of cases)if(!row.prompt || row.expected.deliverable!==row.category)throw new Error('Invalid case '+row.id)
  return cases
}
export function emptyMetrics() {
  return {delivered:null,editable:null,modelRounds:null,tokens:null,versionConflicts:null,userClicks:null}
}
export function summarize(rows) {
  const measured=rows.filter(x=>typeof x.metrics?.delivered==='boolean')
  const average=field=>{const values=measured.map(x=>x.metrics[field]).filter(x=>typeof x==='number'&&Number.isFinite(x));return values.length?values.reduce((a,b)=>a+b,0)/values.length:null}
  return {total:rows.length,measured:measured.length,deliveryRate:measured.length?measured.filter(x=>x.metrics.delivered).length/measured.length:null,
    averageModelRounds:average('modelRounds'),averageTokens:average('tokens'),averageVersionConflicts:average('versionConflicts'),averageUserClicks:average('userClicks')}
}
// Wrap only the eval's own model service. Every stream attempt is counted;
// provider usage is used verbatim and absent usage stays unknown.
export function meteredLlm(llm, record) {
  return new Proxy(llm,{get(target,key){
    if(key!=='prepareCall'){const value=Reflect.get(target,key);return typeof value==='function'?value.bind(target):value}
    return async (...args)=>{
      const call=await target.prepareCall(...args)
      return {...call,stream:async function*(...params){
        record.modelRounds=(record.modelRounds || 0)+1
        let usage
        try {for await(const chunk of call.stream(...params)){if(chunk.type==='usage')usage=chunk.usage;yield chunk}}
        finally {
          const input=usage?.inputTokens ?? usage?.input,output=usage?.outputTokens ?? usage?.output
          record.usage ||= [];record.usage.push(usage || null)
          if(Number.isFinite(input)&&Number.isFinite(output))record.knownTokens=(record.knownTokens || 0)+input+output
          else record.usageMissing=true
          record.tokens=record.usageMissing ? null : record.knownTokens
        }
      }}
    }
  }})
}
