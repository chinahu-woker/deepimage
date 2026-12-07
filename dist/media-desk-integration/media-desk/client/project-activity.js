export function mergeProjectActivity(current, incoming, requestBase = current, full = false) {
  if (!incoming) return current
  if (!current) return incoming
  const sameHost = current.epoch === incoming.epoch
  const stale = sameHost ? current.revision > incoming.revision
    : current.epoch !== requestBase?.epoch
  if (!stale) return full ? incoming : { ...current, ...incoming }
  if (!sameHost) return current
  const { epoch, revision, active, waiting, steering, cancelling, ...details } = incoming
  if (!full) return { ...current, ...details }
  const live = {epoch:current.epoch,revision:current.revision,active:current.active,waiting:current.waiting,steering:current.steering,
    ...('cancelling' in current && {cancelling:current.cancelling})}
  return { ...details, ...live }
}

// An activity frame can retire a run before its saved messages reach this tab.
// Keep just the echo and last streamed text until a transcript poll catches up.
export function retainTurnHandoff(current, next, chat, snapshot) {
  if (!next || current?.epoch !== next.epoch) return next
  const caughtUp = snapshot && snapshot.epoch === next.epoch && snapshot.revision >= next.revision
  const answered = new Set(chat.filter(row => row.role === 'assistant').map(row => row.turnId))
  const pending = (caughtUp ? [] : current?.transcriptHandoff || []).filter(turn =>
    turn.id !== next.active?.id && !answered.has(turn.id))
  const previous = current?.active
  if (!caughtUp && previous && previous.id !== next.active?.id && !answered.has(previous.id) &&
      !next.waiting?.some(turn => turn.id === previous.id) && !pending.some(turn => turn.id === previous.id)) {
    const {id,text,replyText,internal,regenerateOf} = previous
    pending.push({id,text,replyText,internal,regenerateOf})
  }
  const {transcriptHandoff, ...activity} = next
  return pending.length ? {...activity,transcriptHandoff:pending.slice(-12)} : activity
}
