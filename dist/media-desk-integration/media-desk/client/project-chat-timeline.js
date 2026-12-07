// The transcript owns display order. Background updates only replace the
// activity attached to their original turn, regardless of arrival time.
export function projectChatTimeline(messages, liveTurns, pending, {runs=[], jobs=[], approvals=[]} = {}) {
  const slots = new Map()
  const trailing = []
  const orphans = {jobs:[],approvals:[]}
  const anchors = new Map()
  const runById = new Map(runs.map(run => [run.id,run]))
  const answers = new Set()
  for (const message of messages) {
    if (!message.turnId) continue
    if (message.role === 'assistant') answers.add(message.turnId)
    if (message.role === 'assistant' || !anchors.has(message.turnId)) anchors.set(message.turnId,message.id)
  }

  function slot(id) {
    if (!slots.has(id)) slots.set(id,{jobs:[],approvals:[],live:[]})
    return slots.get(id)
  }

  function anchor(turnId) {
    const visited = new Set()
    while (turnId && !visited.has(turnId)) {
      if (anchors.has(turnId)) return anchors.get(turnId)
      visited.add(turnId)
      const input = runById.get(turnId)?.input
      if (!input?.internal && !input?.approvalId) break
      turnId = input.parentRunId
    }
  }

  for (const turn of liveTurns) {
    if (answers.has(turn.id)) continue
    let key = anchor(turn.id)
    if (!key) {
      key = `live:${turn.id}`
      trailing.push(key)
      anchors.set(turn.id,key)
    }
    slot(key).live.push({...turn,showPrompt:!turn.internal && key === `live:${turn.id}`})
  }

  for (const job of jobs) {
    const key = anchor(job.request?.runId)
    const section = key ? slot(key) : orphans
    section.jobs.push(job)
  }
  for (const approval of approvals) {
    const key = anchor(approval.runId)
    const section = key ? slot(key) : orphans
    section.approvals.push(approval)
  }
  if (pending) {
    const saved = answers.has(pending.runId)
    const key = anchor(pending.runId)
    if (!saved || (['awaiting_approval','awaiting_generation'].includes(pending.status) && key && !slot(key).jobs.length && !slot(key).approvals.length)) {
      const pendingKey = key || `live:${pending.runId}`
      if (!key) trailing.push(pendingKey)
      slot(pendingKey).pending = pending
    }
  }
  return {slots,trailing,orphans}
}
