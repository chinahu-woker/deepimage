// Runs the production loop with a deliberately non-delivering model. This is
// an intent/delivery-guard diagnostic, not a model quality benchmark.
import { DatabaseSync } from 'node:sqlite'
import { createStudioAgent } from '../../dist/media-desk-integration/media-desk/src/studio/creative-agent.js'
import { StudioAgentRuntime } from '../../dist/media-desk-integration/media-desk/src/studio/agent-runtime.js'
import { StudioRepository } from '../../dist/media-desk-integration/media-desk/src/studio/repository.js'
import { registerStudioTools } from '../../dist/media-desk-integration/media-desk/src/studio/tools.js'
import { ProjectTurnQueue } from '../../dist/media-desk-integration/media-desk/src/project-turn-queue.js'
export async function probeCase(entry) {
  const db = new DatabaseSync(':memory:')
  db.exec("CREATE TABLE projects(id TEXT PRIMARY KEY);INSERT INTO projects VALUES('eval')")
  const state={items:[{id:'eval',title:'评测项目'}],chat:[]}
  const store={read:async()=>state,mutate:async(_,fn)=>fn(state)}
  const workspace={db,emitProjectEvent(){},listJobs:()=>[]}
  const repository=new StudioRepository(workspace)
  let calls=0
  const ctx={get(name){
    if(name==='agentDefaultModel')return {currentSelection:()=>({provider:'isolated',model:'diagnostic'})}
    if(name==='llm')return {prepareCall:async config=>({config,stream:async function*(){
      calls++;yield {type:'text-delta',index:0,text:'已完成，请查看作品。'};yield {type:'finish',reason:{kind:'stop'}}
    }})}
  }}
  const studio={ctx,repository,workspace,desk:{},project:async()=>({runs:[],approvals:[]}),inspect:async()=>({ok:true,issues:[]})}
  studio.runtime=new StudioAgentRuntime(ctx,repository,studio)
  registerStudioTools(ctx,studio,{publish:false})
  const queue=new ProjectTurnQueue()
  try {
    const result=await createStudioAgent(ctx,store,studio,queue)({projectId:'eval',turnId:entry.id,message:entry.prompt})
    const loop=JSON.parse(db.prepare('SELECT state_json FROM studio_agent_loops WHERE run_id=?').get(entry.id).state_json)
    return {caseId:entry.id,detectedDeliverable:loop.output || null,expectedDeliverable:entry.expected.deliverable,
      deliveryGuard:result.status==='needs_attention',diagnosticModelRounds:calls,status:result.status}
  } finally {await queue.stop();await studio.runtime.stop();db.close()}
}
