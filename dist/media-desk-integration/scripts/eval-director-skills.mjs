// An opt-in live planning comparison. Uses the developer host's actual selected
// model and creates labelled test projects; never approves or submits generation.
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { randomUUID } from 'node:crypto'

const options=Object.fromEntries(process.argv.slice(2).reduce((rows,value,index,args)=>index%2===0?[...rows,[value,args[index+1]]]:rows,[]))
const stage=options['--stage'],logPath=options['--dev-log'],output=options['--output']
if(!['baseline','skills'].includes(stage)||!logPath||!output)throw new Error('Usage: node scripts/eval-director-skills.mjs --stage baseline|skills --dev-log <dev log> --output <local directory>')
const login=(await readFile(logPath,'utf8')).match(/dsh web: (http:\/\/[^\s]+)/)?.[1]
if(!login)throw new Error('Developer host is not ready')
const url=new URL(login)
if(url.protocol!=='http:'||url.hostname!=='127.0.0.1')throw new Error('Live evaluation requires a loopback developer host')
const entry=await fetch(url,{redirect:'manual'})
const cookie=entry.headers.getSetCookie().map(row=>row.split(';')[0]).join('; ')
if(!cookie)throw new Error('Developer login did not produce a session')
const base=url.origin+'/media-desk/'
async function api(path,body) {
  const response=await fetch(base+path,{method:body===undefined?'GET':'POST',headers:{cookie,...(body===undefined?{}:{'content-type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(300000)})
  const value=await response.json()
  if(!response.ok)throw new Error(value.error||'HTTP '+response.status)
  return value
}
const cases=JSON.parse(await readFile(new URL('../tests/agent-eval/director-skills/cases.json',import.meta.url),'utf8'))
const directory=resolve(output);await mkdir(directory,{recursive:true})
const selected=options['--cases']?.split(',') || cases.map(item=>item.id)
if(selected.some(id=>!cases.some(item=>item.id===id)))throw new Error('Unknown evaluation case')
for(const item of cases.filter(item=>selected.includes(item.id))) {
  const message=item.brief+'\n本次仅做制作方案与逐镜提示词试验，不调用生图、视频、音频生成或收费分析，不创建任何收费确认。请直接在回复中给出完整可执行方案：创作类型、核心创意、人物/场景/道具固定项、逐镜时间/目的/动作起止/摄影运动/光源/环境反馈/剪辑衔接/声音、中英双语生成提示词、验收清单与风险。不要委派子任务，不要保存画布或制作节点。'
  const made=await api('ops',{ops:[{op:'add_item',kind:'video',title:'[导演Skills试跑] '+stage+' · '+item.title,body:item.brief}]})
  const projectId=made.receipts?.[0]?.target
  if(!projectId)throw new Error('Test project was not created')
  const turnId=randomUUID(),started=Date.now();let response,error
  console.log(stage,item.id,'started',projectId)
  try {response=await api('chat',{creative:true,focusId:projectId,threadId:'main',turnId,message})}
  catch(failure) {error=failure.message}
  let project=await api('v2/projects/'+projectId)
  let run=project.runs.find(row=>row.id===turnId)
  if(['running','queued'].includes(run?.status)) {
    await api('v2/projects/'+projectId+'/runs/'+turnId+'/cancel',{})
    project=await api('v2/projects/'+projectId);run=project.runs.find(row=>row.id===turnId)
  }
  const report={stage,caseId:item.id,title:item.title,projectId,turnId,message,elapsedMs:Date.now()-started,error,run,
    reply:run?.result?.reply||response?.reply||response?.text,approvals:project.approvals,jobs:project.jobs}
  await writeFile(join(directory,stage+'-'+item.id+'.json'),JSON.stringify(report,null,2)+'\n')
  if(project.approvals.length||project.jobs.length)throw new Error('Planning-only evaluation unexpectedly prepared generation; inspect the preserved test run before continuing')
  console.log(stage,item.id,'finished',run?.status,'chars',report.reply?.length||0)
}
