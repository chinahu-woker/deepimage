import { readFile,writeFile,mkdir } from 'node:fs/promises'
import { resolve,dirname } from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { probeCase } from './probe.mjs'
import { validateCases,caseDigest,emptyMetrics,summarize } from './metrics.mjs'
const root=fileURLToPath(new URL('../../',import.meta.url))
const args=process.argv.slice(2)
const value=name=>{const index=args.indexOf(name);return index<0?null:args[index+1]}
const cases=validateCases(JSON.parse(await readFile(new URL('cases.json',import.meta.url))).cases)
const output=resolve(root,value('--output') || 'tests/agent-eval/results/current.json')
let records
if(value('--records')){
  records=JSON.parse(await readFile(resolve(value('--records')),'utf8'))
  if(!Array.isArray(records))throw new Error('Records must be an array')
  if(new Set(records.map(x=>x.caseId)).size!==records.length || records.some(x=>!cases.some(c=>c.id===x.caseId)))throw new Error('Duplicate or unknown case ID')
  for(const row of records){
    if(row.metrics?.delivered===true && (!row.evidence?.length || row.metrics.editable!==true && cases.find(c=>c.id===row.caseId).expected.editability!=='media'))throw new Error('Completed cases need actual artifact/editability evidence: '+row.caseId)
    for(const key of ['modelRounds','tokens','versionConflicts','userClicks'])if(row.metrics?.[key]!=null && (!Number.isSafeInteger(row.metrics[key]) || row.metrics[key]<0))throw new Error('Invalid metric '+key)
  }
}
const rows=[]
for(const entry of cases)rows.push({caseId:entry.id,category:entry.category,register:entry.register,
  metrics:emptyMetrics(),...(records?.find(x=>x.caseId===entry.id)),...(!records && {diagnostic:await probeCase(entry)})})
const sourceDiff=execFileSync('git',['diff','HEAD','--','dist/media-desk-integration/media-desk/src','dist/media-desk-integration/media-desk/canvas','dist/media-desk-integration/media-desk/client','dist/media-desk-integration/scripts'],{cwd:root,encoding:'utf8',maxBuffer:16*1024*1024})
const report={schemaVersion:1,sourceDirty:Boolean(sourceDiff),createdAt:new Date().toISOString(),commit:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),
  corpusHash:caseDigest(cases),mode:records?'recorded-evaluation':'isolated-delivery-guard',
  note:records?'Only records with artifact evidence count as delivered.':'No external models or paid generations were called. Scripted diagnostics do not measure creative quality, tokens or user interactions.',
  summary:summarize(rows),...(!records&&{diagnosticSummary:{recognized:rows.filter(x=>x.diagnostic.detectedDeliverable===x.diagnostic.expectedDeliverable).length,guarded:rows.filter(x=>x.diagnostic.deliveryGuard).length,total:cases.length}}),cases:rows}
await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify({output,summary:report.summary,diagnosticSummary:report.diagnosticSummary},null,2))
