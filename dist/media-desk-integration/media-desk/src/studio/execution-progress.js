import { fingerprint } from './repository.js'

// Checkpoints do not limit execution. Keep the lifetime round counter intact:
// it is part of durable tool-call identities.
export const executionSegmentRounds = 32
const transportKeys = new Set(['baseRevision','revision','requestId'])
const clockKeys = new Set(['at','createdAt','updatedAt','checkedAt','timestamp','elapsedMs'])
const operationInput = (value,observation=false) => Array.isArray(value) ? value.map(row=>operationInput(row,observation)) : value && typeof value === 'object'
  ? Object.fromEntries(Object.keys(value).sort().filter(key=>!transportKeys.has(key) && !(observation && clockKeys.has(key))).map(key=>[key,operationInput(value[key],observation)])) : value

function progress(state) {
  return state.executionProgress ||= {lastRound:state.round,segment:Math.floor(state.round/executionSegmentRounds)}
}

export function executionBoundary(state) {
  const current=progress(state)
  const segment=Math.floor(state.round/executionSegmentRounds)
  if(segment <= current.segment)return null
  current.segment=segment
  return 'checkpoint'
}

export function executionOperationKey(name,args) {
  const input=operationInput(args)
  if(args?.action === 'status' && args.requestId)input.requestId=args.requestId
  return fingerprint([name,input])
}

export function reusableToolRead(name,args={}) {
  return name === 'studio_request_document' || name === 'studio_skill' ||
    name === 'studio_canvas' && args.action === 'describe' ||
    name === 'studio_context' && args.action === 'load_tools'
}

export function observeExecutionOutcome(state,{name,args,value,isError,callId,historyOffset,readOnly}) {
  const current=progress(state),key=executionOperationKey(name,args)
  const outcome=fingerprint([Boolean(isError),operationInput(value,true)])
  current.observations ||= {}
  const entry=current.observations[key] ||= {outcomes:{}}
  const previous=entry.outcomes[outcome],revisited=previous && entry.lastOutcome !== outcome
  entry.lastOutcome=outcome
  if(!previous) {
    entry.outcomes[outcome]={callId,historyOffset}
    current.lastRound=state.round
    return null
  }
  return {kind:isError ? 'repeated_error' : revisited ? 'returned_state' : readOnly ? 'unchanged_read' : 'same_result',
    previousCallId:previous.callId,historyOffset:previous.historyOffset,
    guidance:isError ? '相同参数再次返回相同错误。先使用原错误和当前对象定位原因，修正参数或改用其他方法，不原样重试；已提交或结果未知的生成任务只查询原编号。'
      : revisited ? '当前结果回到了此前已见状态。核对目标，避免在几种方案间来回切换；若用户要求恢复这个状态，则沿用本次结果继续。'
        : readOnly ? '已核对本次结果与已有事实一致。复用原结果，继续剩余步骤；需要原文时用 studio_context.read_history 读取给出的 historyOffset。动态任务应等待状态变化，不以重复查询代替等待。'
          : '相同操作返回了相同结果。检查目标是否已经满足；若没有改变作品，重新定位元素、输入或方法，而不是原样重放。用户明确要求的新副本或恢复操作仍按用户目的执行。'}
}
