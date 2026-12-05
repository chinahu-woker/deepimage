import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { chatKey } from './project-chat.js'

const projectKey = (itemId, threadId) => itemId ? 'project/' + chatKey(itemId, threadId) : 'home'

// Keep ownership after a binding is cleared, so cleanup can be retried after a
// restart and undo can restore exactly the same conversation.
export function trackHarnessSession(state, key, sessionId, workspaceId) {
  state.harnessSessionOwners ||= {}
  state.harnessSessionOwners[sessionId] = { key, ...(workspaceId && { workspaceId }) }
}

export function bindHarnessTurn(state, answer) {
  const sessionId = answer.harnessSessionId
  if (!sessionId || !answer.itemId || state.harnessSessions?.home !== sessionId) return
  const key = projectKey(answer.itemId, answer.threadId)
  delete state.harnessSessions.home
  state.harnessSessions[key] ||= sessionId
  const owner = state.harnessSessionOwners?.[sessionId]
  trackHarnessSession(state, key, sessionId, owner?.workspaceId)
}

export function createHarnessSessions(ctx, store, {archiveLinked=false}={}) {
  const registry = ctx.workspaceRegistry
  const directory = join(store.root, 'harness-workspace')
  let pending = Promise.resolve()
  let stopped = false
  let retry
  let failed = false
  const titles = new Map()
  const sync = () => {
    const task = pending.catch(() => {}).then(async () => {
      if (stopped) return
      const state = await store.read()
      const errors = []
      const owners = state.harnessSessionOwners || {}
      const formerWorkspaces = new Set(Object.values(owners).map(owner => owner.workspaceId).filter(Boolean))
      for (const workspace of registry.list()) {
        for (const id of workspace.sessionIds) {
          if (Object.hasOwn(owners,id)) await workspace.detachSession(id)
        }
        if (formerWorkspaces.has(workspace.id) && workspace.path === directory && !workspace.sessionIds.length) {
          await registry.delete(workspace.id)
        }
      }
      for (const [sessionId, owner] of Object.entries(owners)) {
        const key = owner.key
        const item = key.startsWith('project/') && state.items.find(row => key === 'project/' + row.id || key.startsWith('project/' + row.id + '/'))
        const active = (key === 'home' || item) && state.harnessSessions?.[key] === sessionId
        try {
          if (archiveLinked || !active) {
            if (!registry.archivedSessionIds.includes(sessionId)) await registry.archiveSession(sessionId, { stopActivity: !archiveLinked })
            titles.delete(sessionId)
          } else {
            if (registry.archivedSessionIds.includes(sessionId)) await registry.unarchiveSession(sessionId)
            const title = 'deepOperation · ' + (item?.title || '创作工作台')
            if (titles.get(sessionId) !== title) {
              await ctx.sessionController.rename({ sessionId, title })
              titles.set(sessionId, title)
            }
          }
        } catch (error) {
          if (error.name !== 'WorkspaceUnknownSessionError' && error.code !== 'session/not-found') errors.push(error)
        }
      }
      if (errors.length) throw new AggregateError(errors, '关联会话同步失败')
    })
    pending = task
    return task
  }
  // The content write is already durable. A transient host failure must not
  // report that write as failed or permanently reject the delegate's readiness.
  const reconcile = async () => {
    try {
      await sync()
      clearTimeout(retry)
      retry = undefined
      failed = false
    } catch (error) {
      if (!failed) console.error('关联会话将稍后重试同步：', error.message)
      failed = true
      if (!retry && !stopped) {
        retry = setTimeout(() => { retry = undefined; void reconcile() }, 2000)
        retry.unref?.()
      }
    }
  }
  const unsubscribe = store.subscribe(reconcile)
  const ready = store.mutate('关联工作台会话', state => {
    for (const [key, id] of Object.entries(state.harnessSessions || {})) {
      if (!state.harnessSessionOwners?.[id]) trackHarnessSession(state, key, id)
    }
    for (const row of state.chat) {
      if (row.harnessSessionId && !state.harnessSessionOwners?.[row.harnessSessionId]) {
        trackHarnessSession(state, projectKey(row.itemId, row.threadId), row.harnessSessionId)
      }
    }
  }, { undoable: false })
  return {
    ready,
    async directory() {
      await ready
      await mkdir(directory, { recursive: true })
      return directory
    },
    dispose() { stopped = true; clearTimeout(retry); unsubscribe() },
  }
}
