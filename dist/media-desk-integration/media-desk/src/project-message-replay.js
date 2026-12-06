import { inConversation } from './project-chat.js'
import { materialTag } from './material-mention.js'

export function originalQuestion(state,projectId,threadId,messageId) {
  const question=state.chat.find(row=>row.id===messageId && row.role==='user' && !row.internal && !row.taskRecord && !row.briefReplyTo && inConversation(row,projectId,threadId || 'main'))
  if(!question)throw Object.assign(new Error('当前对话中找不到这条用户消息。'),{status:404})
  return question
}

// Reconstruct only user choices. Queue identifiers, approvals and live connection
// handles belong to one execution and must never be copied to the next turn.
export function replayMessage(studio,item,question) {
  const stored=question.turnId && studio?.repository.turnBody(item.id,question.turnId)
  const queued=stored && (stored.threadId || 'main')===(question.threadId || 'main') ? stored : undefined
  const run=question.turnId && studio?.repository.getRun(question.turnId)
  const input=run?.projectId===item.id && run.threadId===(question.threadId || 'main') ? run.input : undefined
  if(question.internal || input?.approvalId)throw Object.assign(new Error('这是已确认操作的执行记录，请在原操作中查看结果或重试执行。'),{status:409})
  const source={...question.resend}
  for(const key of ['canvasId','selectedNodeIds','selectedVersionId','selectedMediaOutputs','turn','workflow','editorial','shotReference','timeline']){
    const value=queued?.[key] ?? input?.[key]
    if(value!==undefined)source[key]=value
  }
  if(input?.selection?.provider && input.selection.model && !source.turn?.models?.text) {
    source.turn={...source.turn,models:{...input.mediaSelection,...source.turn?.models,text:input.selection},...((source.turn?.modelCandidates || input.mediaCandidates) && {modelCandidates:source.turn?.modelCandidates || input.mediaCandidates})}
  }
  const tags=question.turnTags || []
  const rows=new Map([...(item.creativeReferences || []),...(input?.materials || [])].map(row=>[row.id,row]))
  const ids=queued?.materialIds ?? (input?.materials || []).map(row=>row.id)
  const byId=new Map(tags.filter(tag=>tag.kind).map(tag=>[tag.key,tag]))
  for(const id of ids){
    if(byId.has(id))continue
    const row=rows.get(id)
    if(!row)throw Object.assign(new Error('原消息引用的素材已不可用，请从输入框重新选择素材。'),{status:409})
    byId.set(id,materialTag(row,question.text,queued?.mentionOffsets))
  }
  return {id:question.id,itemId:item.id,threadId:question.threadId || 'main',text:question.text,
    sentText:queued?.message ?? question.text.slice(source.prefixLength || 0),resend:source,turnTags:[...byId.values()]}
}
