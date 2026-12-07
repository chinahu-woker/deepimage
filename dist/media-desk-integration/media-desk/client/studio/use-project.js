import React from 'react'
import { request,setDesk,toast } from '../desk.js'

// The canvas editors and conversation consume the same project snapshot.
export function useStudioProject(projectId,foreground) {
  const [snapshot,setSnapshot]=React.useState(null),[decisions,setDecisions]=React.useState({})
  const sequence=React.useRef(0),pending=React.useRef(new Set())
  const currentProject=React.useRef(projectId)
  currentProject.current=projectId
  const refresh=React.useCallback(async()=>{
    if(currentProject.current !== projectId)return
    const id=++sequence.current
    const project=await request('v2/projects/'+encodeURIComponent(projectId))
    if(id !== sequence.current || currentProject.current !== projectId)return
    setSnapshot({projectId,project})
    setDesk(state=>({projectArtifacts:{...state.projectArtifacts,[projectId]:project.artifacts || {}}}))
  },[projectId])
  React.useEffect(()=>{
    if(!foreground)return
    let listening=true,timer,refreshing=false,queued=false
    const events=new EventSource(new URL(`media-desk/v2/projects/${encodeURIComponent(projectId)}/events?after=now`,document.baseURI))
    const update=()=>{
      queued=true
      if(refreshing || timer)return
      timer=setTimeout(async()=>{
        timer=null;refreshing=true;queued=false
        try{await refresh()}catch(error){if(listening)toast(error.message,{error:true})}
        finally{refreshing=false;if(listening && queued)update()}
      },80)
    }
    events.addEventListener('approval.changed',event=>{
      let approval
      try{approval=JSON.parse(event.data).approval}catch{return}
      if(approval?.projectId !== projectId)return
      setDecisions(value=>value[approval.id] ? {...value,[approval.id]:{...value[approval.id],approval,settled:true,
        ...(['completed','rejected','cancelled'].includes(approval.status) && {error:undefined})}} : value)
    })
    events.addEventListener('selection.warning',event=>{try{toast(JSON.parse(event.data).message)}catch{}})
    events.addEventListener('ready',update)
    for(const name of ['approval.required','approval.changed','agent.progress','document.changed','web.changed','generation.completed','generation.failed','generation.checked','generation.permission','job.updated'])events.addEventListener(name,update)
    return ()=>{listening=false;clearTimeout(timer);sequence.current++;events.close()}
  },[projectId,foreground,refresh])

  async function decide(approval,accepted,beforeApprove) {
    if(approval.projectId !== projectId || pending.current.has(approval.id))return
    pending.current.add(approval.id)
    setDecisions(value=>({...value,[approval.id]:{busy:true,accepted,approval}}))
    try {
      if(accepted)await beforeApprove?.()
      const result=await request(`v2/projects/${encodeURIComponent(projectId)}/approvals/${encodeURIComponent(approval.id)}`,{accepted})
      if(result.approval)setDecisions(value=>({...value,[approval.id]:{...value[approval.id],approval:result.approval}}))
      await refresh()
      setDecisions(value=>({...value,[approval.id]:{busy:false,approval:value[approval.id]?.approval,settled:true}}))
    }catch(error){
      // Re-read the server state before offering another action: a request may
      // have been accepted even though its response was lost.
      await refresh().catch(()=>{})
      const actual=await request(`v2/projects/${encodeURIComponent(projectId)}/approvals/${encodeURIComponent(approval.id)}`).catch(()=>null)
      setDecisions(value=>({...value,[approval.id]:{...value[approval.id],...(actual?.approval && {approval:actual.approval}),busy:false,error:error.message}}))
    }
    finally{pending.current.delete(approval.id)}
  }
  async function decideBatch(approvals,accepted,beforeApprove) {
    if(!approvals.length || approvals.some(row=>row.projectId!==projectId || pending.current.has(row.id)))return
    const ids=approvals.map(row=>row.id)
    ids.forEach(id=>pending.current.add(id))
    setDecisions(value=>({...value,...Object.fromEntries(approvals.map(approval=>[approval.id,{busy:true,accepted,approval}]))}))
    try {
      if(accepted)await beforeApprove?.()
      const result=await request(`v2/projects/${encodeURIComponent(projectId)}/approvals/batch`,{requestId:crypto.randomUUID(),accepted,items:approvals.map(({id,bindingHash})=>({id,bindingHash}))})
      setDecisions(value=>({...value,...Object.fromEntries(result.approvals.map(approval=>[approval.id,{approval,settled:true,busy:false}]))}))
      await refresh()
    }catch(error){
      await refresh().catch(()=>{})
      const actual=await Promise.all(ids.map(id=>request(`v2/projects/${encodeURIComponent(projectId)}/approvals/${id}`).catch(()=>null)))
      setDecisions(value=>({...value,...Object.fromEntries(approvals.map((row,index)=>[row.id,{approval:actual[index]?.approval || row,busy:false,error:error.message}]))}))
    }finally{ids.forEach(id=>pending.current.delete(id))}
  }
  async function setGenerationPermission(threadId,enabled) {
    const accountId=snapshot?.project?.generationPermissionAccount
    try {await request(`v2/projects/${encodeURIComponent(projectId)}/generation-permission`,{threadId,enabled,accountId})}
    finally {await refresh().catch(()=>{})}
  }
  return {decideBatch,project:snapshot?.projectId === projectId ? snapshot.project : null,refresh,decide,decisions,setGenerationPermission}
}
