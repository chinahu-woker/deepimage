export const CANVAS_SESSION_PREFIX = 'session-deepoperation-'

// 只有回执全部指向同一创作项目时，才能确定这一轮对话的归属。
export function linkProjectTurn(items, question, answer) {
  if (answer?.role !== 'assistant' || answer.itemId || !answer.receipts?.length) return
  const id = answer.receipts[0]?.target
  if (!id || !answer.receipts.every(row => row?.kind === 'item' && row.target === id)) return
  if (!items.some(item => item.id === id && !item.sample && !item.imported && !item.parentId)) return
  answer.itemId = id
  answer.fromWorkbench = true
  if (question?.role === 'user' && !question.itemId && question.at && question.at === answer.at) {
    question.itemId = id
    question.fromWorkbench = true
  }
}

export function findTurnAnswer(chat, itemId, turnId, threadId) {
  return chat?.find(row => row.role === 'assistant' && row.turnId === turnId &&
    (itemId ? inConversation(row, itemId, threadId) : !row.itemId || row.fromWorkbench))
}

export function chatKey(itemId, threadId) {
  return threadId && threadId !== 'main' ? itemId + '/' + threadId : itemId
}

export function inConversation(row, itemId, threadId = 'main') {
  return (row.itemId ?? null) === (itemId ?? null) && (row.threadId || 'main') === threadId
}

export function conversationCursor(rows) {
  const visible = rows.filter(row=>!row.taskRecord && typeof row.id === 'string' && !row.id.startsWith('tmp_'))
  return {after:visible.at(-1)?.id || '',count:visible.length}
}

export function matchesTaskDestination(row,pin) {
  if (pin.messageId) return row.id === pin.messageId
  if (pin.runId) return row.creativeRunId === pin.runId
  return Boolean(pin.batchId && row.creativeBriefBatchId === pin.batchId)
}

const taskFields = [
  'creativeRunId','workflowChainId','creativeImageSetId','creativeAudioProductionId','creativeBriefBatchId',
  'generation','canvasPhotoEdit','freeCutVideoEdit','freeCutExportJob','freeCutExport','projectHandoff',
]

export function projectTaskRecord(row, recoveredGeneration) {
  if (!row.itemId || row.role !== 'assistant') return
  const fields = Object.fromEntries(taskFields.filter(key=>row[key]).map(key=>[key,row[key]]))
  if (recoveredGeneration) fields.generation ??= recoveredGeneration
  if (!Object.keys(fields).length &&
      !(row.timelineDraft?.status === 'applied' && row.timelineDraft.edits?.[0]?.op === 'deliveryVariants')) return
  if (row.timelineDraft && (fields.freeCutVideoEdit || row.timelineDraft.edits?.[0]?.op === 'deliveryVariants')) {
    fields.timelineDraft = row.timelineDraft
  }
  const receipts = row.receipts?.filter(receipt=>receipt.kind === 'workspace' && receipt.target === 'canvas' && receipt.canvasId && receipt.nodeId)
  const {id,itemId,threadId,turnId,at} = row
  return {id,itemId,threadId,turnId,at,role:'assistant',taskRecord:true,...fields,
    ...(row.fromWorkbench && {fromWorkbench:true}),
    ...(receipts?.length && {receipts:receipts.map(({kind,target,canvasId,nodeId})=>({kind,target,canvasId,nodeId,text:'定位原节点'}))})}
}

// Prune only the conversation that just received a turn.
export function trimConversation(chat, last) {
  if (chat.length <= 300) return chat
  const excess = chat.filter(row => !row.taskRecord && inConversation(row, last.itemId, last.threadId)).slice(0, -300)
  if (!excess.length) return chat
  const openPhotoEdits = new Set(excess.filter(row=>['submitting','unknown'].includes(row.canvasPhotoEdit?.status)).map(row=>row.turnId))
  const workflowTurns = new Set(chat.filter(row=>row.workflowChainId).map(row=>row.turnId))
  const imageSetTurns = new Set(chat.filter(row=>row.creativeImageSetId).map(row=>row.turnId))
  const audioTurns = new Set(chat.filter(row=>row.creativeAudioProductionId).map(row=>row.turnId))
  const exportTurns = new Set(chat.filter(row=>row.freeCutExportJob || row.creativeAutomaticExport).map(row=>row.turnId).filter(Boolean))
  const removed = new Set(excess.filter(row=>!openPhotoEdits.has(row.turnId) && !workflowTurns.has(row.turnId) && !imageSetTurns.has(row.turnId) &&
    !audioTurns.has(row.turnId) && !exportTurns.has(row.turnId) && !row.freeCutExportJob && !row.creativeCampaign && !row.creativeDeliverable && !row.projectHandoff &&
    !row.generation && !row.creativeRunId && !row.creativeBriefBatchId && row.creativeBriefQuestion?.status !== 'open' &&
    !(row.timelineDraft?.status === 'applied' && row.timelineDraft.edits?.[0]?.op === 'deliveryVariants')))
  return chat.filter(row => !removed.has(row))
}
