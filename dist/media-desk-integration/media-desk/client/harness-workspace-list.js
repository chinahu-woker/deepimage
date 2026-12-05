import { CANVAS_SESSION_PREFIX } from '../src/project-chat.js'

// The Harness workspace derives grouped rows, ungrouped rows and search hits
// from this same client catalog. The canvas reads its own project transcripts.
export function hideCanvasSessions(ctx, loadOwners) {
  const catalog = ctx.sessions.list
  const controller = new AbortController()
  let owners = new Set()
  let retry, generation = 0

  function filter() {
    const snapshot = catalog.getSnapshot()
    const hidden = Object.keys(snapshot.byId).filter(id => id.startsWith(CANVAS_SESSION_PREFIX) || owners.has(id))
    if (!hidden.length) return
    const byId = {...snapshot.byId}
    const projectionsBySession = {...snapshot.projectionsBySession}
    for (const id of hidden) {
      delete byId[id]
      delete projectionsBySession[id]
    }
    catalog.set({...snapshot,ids:snapshot.ids.filter(id => !owners.has(id) && !id.startsWith(CANVAS_SESSION_PREFIX)),byId,projectionsBySession})
  }

  async function refresh() {
    const current = ++generation
    clearTimeout(retry)
    try {
      const {ids} = await loadOwners(controller.signal)
      if (controller.signal.aborted || current !== generation) return
      owners = new Set(ids)
      filter()
    } catch (error) {
      if (!controller.signal.aborted && current === generation && error.status !== 403) retry = setTimeout(refresh,5000)
    }
  }

  const unsubscribe = catalog.subscribe(filter)
  const reconnect = ctx.on('connection/reset',refresh)
  filter()
  void refresh()
  return () => {
    controller.abort()
    clearTimeout(retry)
    unsubscribe()
    reconnect()
    void ctx.sessions.refresh().catch(() => {})
  }
}
