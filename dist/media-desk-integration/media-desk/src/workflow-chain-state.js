const active = new Set(['submitting','running','unknown'])

export const chainStepActive = step => active.has(step.status)
export const maxProjectVideos = 2

export function workflowChainSlots(item) {
  return (item.workflowChains || []).reduce((total,run)=>total + run.steps.filter(chainStepActive).length,0)
}

export function workflowChainReserved(item,{canvasId,nodeId,requestId}) {
  return nodeId && (item.workflowChains || []).some(run=>run.canvasId === canvasId && run.steps.some(step=>
    step.nodeId === nodeId && step.requestId !== requestId &&
    (chainStepActive(step) || run.stage === 'execute' && !run.stop && step.status === 'waiting')))
}
