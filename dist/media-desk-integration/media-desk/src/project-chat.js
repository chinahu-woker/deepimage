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

// Prune only the conversation that just received a turn.
export function trimConversation(chat, last) {
  if (chat.length <= 300) return chat
  const excess = chat.filter(row => inConversation(row, last.itemId, last.threadId)).slice(0, -300)
  if (!excess.length) return chat
  const removed = new Set(excess)
  return chat.filter(row => !removed.has(row))
}
