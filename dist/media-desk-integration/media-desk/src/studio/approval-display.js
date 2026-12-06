export function conversationApprovals(project,projectId,threadId='main',decisions={}) {
  const rows=new Map((project?.approvals || []).map(row=>[row.id,row]))
  for(const action of Object.values(decisions)) {
    if(!action.approval || !(action.busy || action.error || action.settled))continue
    const previous=rows.get(action.approval.id)
    // A decision's exact re-read may be newer than a failed project refresh.
    // An immutable approval cannot move back from dispatch or a terminal state.
    const phase=status=>({pending:0,approved:1,submitting:2})[status] ?? 3
    if(!previous || phase(action.approval.status)>phase(previous.status))rows.set(action.approval.id,action.approval)
  }
  return [...rows.values()].filter(row=>row.projectId === projectId && row.binding?.origin !== 'canvas' &&
    (['pending','approved','submitting','unknown'].includes(row.status) || decisions[row.id]?.busy || decisions[row.id]?.error) &&
    (!row.runId || (row.threadId || 'main') === (threadId || 'main')))
}

export function approvalDisplay(approval,project) {
  const binding=approval.binding || {},input=binding.nativeInput || binding.args?.input || binding.args || binding.body || binding
  const args=binding.args || {},critic=binding.tool === 'studio_delegate' && args.role === 'critic'
  const references=args.resources || binding.review?.resources || []
  const nodeId=binding.nativeInput?.nodeId || binding.nodeId || args.args?.nodeId,canvasId=binding.nativeInput?.canvasPath || binding.canvasId
  const resource=nodeId && (project?.resources || []).find(row=>row.nodeId === nodeId && (!canvasId || row.canvasId === canvasId))
  const subjects=references.map(ref=>{
    const current=(project?.resources || []).find(row=>row.resourceId === ref.resourceId)
    const frozen=binding.review?.resources?.find(row=>row.resourceId === ref.resourceId)
    return {...ref,title:current?.title,kind:frozen?.kind || ref.kind || current?.kind}
  })
  const subject=subjects[0]
  const document=(project?.documents || []).find(row=>row.id === binding.documentId)
  const kind=binding.kind || binding.nativeInput?.mediaType
  const videoCount=subjects.filter(row=>row.kind === 'video').length
  const videoReview=critic && (args.frameTimes?.length || videoCount)
  const title=critic ? (videoReview ? '视频镜头分析' : '视觉检查') : resource?.title || document?.title || binding.targetName || binding.label ||
    ({video:'视频生成',image:'图片生成',audio:'音频生成'})[kind] || ({studio_workflow:'运行创作工作流',analyze_uploaded_video:'分析视频',generate_image:'生成图片',generate_video:'生成视频',generate_audio:'生成音频'})[binding.tool] || '创作操作'
  const model=String(binding.modelLabel || binding.review?.model?.model || binding.analysis?.route?.model || binding.modelId || args.modelId || args.model || args.provider || '')
    .replace(/^newapi:[^:]+:(?:video|image|audio):/,'')
  const quote=approval.quote || {},price=typeof quote.price === 'string' || typeof quote.price === 'number' ? String(quote.price) : quote.label
  const times=args.frameTimes || [],frameCount=videoReview ? (times.length || 3)*(videoCount || 1) : undefined
  const range=times.length ? `${Math.min(...times)}–${Math.max(...times)}` : ''
  return {title,model,subject:subject?.title || (critic ? '指定作品版本' : ''),subjects,frameCount,range,
    price:price && !/(?:以当前|以服务商|暂无费用估算)/.test(price) ? price : '按模型实际用量计费',account:binding.accountId,
    duration:input.duration ?? input.seconds ?? binding.seconds,resolution:input.resolution || input.size || binding.resolution,
    ratio:input.ratio || binding.ratio,prompt:binding.prompt || input.prompt,reason:approval.reason,
    parameters:Object.fromEntries(Object.entries(input).filter(([key])=>['duration','seconds','ratio','resolution','size','count','voice','target','index','action','number','numbers','modelId','provider'].includes(key))),
    generation:['native-generation','node-generation'].includes(binding.type)}
}

export function approvalState(approval,project,action={}) {
  const run=(project?.runs || []).find(row=>row.input?.approvalId === approval.id) || (project?.runs || []).find(row=>row.id === `approval-${approval.id}`)
  const running=run && ['queued','running','checking','repairing'].includes(run.status)
  const interrupted=run && ['needs_attention','cancelled'].includes(run.status)
  const error=approval.receipt?.error || (interrupted && run.error)
  const pending=approval.status === 'pending',approved=approval.status === 'approved'
  const compact=!pending || Boolean(action.busy && action.accepted)
  const status=action.busy && (!action.accepted || pending) ? (action.accepted ? '正在确认' : '正在拒绝…')
    : approved ? interrupted || error ? '执行未完成' : running && run.status !== 'queued' ? '正在执行' : '已允许，等待执行'
    : ({pending:'待确认费用',submitting:'正在执行',unknown:'提交结果待核对',completed:'已完成',rejected:'已拒绝',stale:'确认已失效'})[approval.status] || '需要处理'
  return {status,compact,canApprove:pending && !action.busy,canReject:(pending || approved) && !action.busy,
    canRetry:approved && !running && !action.busy && run?.status !== 'cancelled' && Boolean(action.error || error || interrupted),error:typeof error === 'string' ? error : error?.message}
}
