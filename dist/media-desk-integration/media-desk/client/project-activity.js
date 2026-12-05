export function mergeProjectActivity(current, incoming, requestBase = current, full = false) {
  if (!incoming) return current
  if (!current) return incoming
  const sameHost = current.epoch === incoming.epoch
  const stale = sameHost ? current.revision > incoming.revision
    : current.epoch !== requestBase?.epoch
  if (!stale) return full ? incoming : { ...current, ...incoming }
  if (!sameHost) return current
  const { epoch, revision, active, waiting, steering, ...details } = incoming
  if (!full) return { ...current, ...details }
  const live = {epoch:current.epoch,revision:current.revision,active:current.active,waiting:current.waiting,steering:current.steering}
  return { ...details, ...live }
}
