import { randomUUID } from 'node:crypto'
import { studioError } from './repository.js'

export class StudioCanvasChannel {
  constructor(repository) { this.repository=repository; this.clients=new Map(); this.pending=new Map() }
  connect(projectId,id,state = {}) {
    const old=this.clients.get(id)
    if (old && old.projectId !== projectId) throw studioError('CANVAS_SCOPE','画布连接属于另一项目。',403)
    if (old?.state.sequence !== undefined &&
      (!Number.isSafeInteger(state?.sequence) || state.sequence < old.state.sequence)) return old
    const client={...old,id,projectId,state:{...old?.state,...state},seen:Date.now()}
    this.clients.set(id,client)
    return client
  }
  disconnect(id) {
    this.clients.delete(id)
    for (const pending of [...this.pending.values()]) if (pending.connectionId === id)
      pending.cancel(studioError('CANVAS_DISCONNECTED','画布连接已更新，请重新读取实际状态后继续。',503))
  }
  client(projectId,id,canvasId) {
    const pinned=id && this.clients.get(id)
    const live=row => row.projectId === projectId && row.state.active !== false && Date.now()-row.seen <= 300000
    const ready=row=>live(row) && row.state.ready !== false && Boolean(row.state.canvasId)
    if (pinned && ready(pinned) && (!canvasId || pinned.state.canvasId === canvasId)) return pinned
    // Recover only the exact saved project and canvas, even when the original
    // tab has moved on or its renderer is briefly remounting.
    if (!id || (canvasId && (!pinned || pinned.projectId === projectId))) {
      const client=[...this.clients.values()].findLast(row => ready(row) && (!canvasId || row.state.canvasId === canvasId))
      if (client) return client
    }
    if (pinned && canvasId && ready(pinned) && pinned.state.canvasId !== canvasId)
      throw studioError('CANVAS_CHANGED','本轮绑定的画布仍是「'+canvasId+'」，目前没有连接到该画布。',409)
    throw studioError('CANVAS_UNAVAILABLE','未连接到本轮操作的画布，请打开该画布后继续。',409)
  }
  async call(projectId,name,args,target = {},signal) {
    signal?.throwIfAborted()
    const client=this.client(projectId,target.connectionId,target.canvasId)
    const id=randomUUID()
    return new Promise((resolve,reject) => {
      const cleanup=() => { clearTimeout(timer); signal?.removeEventListener('abort',abort); this.pending.delete(id) }
      const cancel=error => {
        try { this.repository.event(projectId,'canvas.cancel',{requestId:id,connectionId:client.id}) }
        finally { cleanup(); reject(error) }
      }
      const abort=() => cancel(signal.reason)
      const timer=setTimeout(() => cancel(studioError('CANVAS_TIMEOUT','画布操作未返回结果；请先读取实际状态后继续。',504)),120000)
      this.pending.set(id,{projectId,connectionId:client.id,cancel,resolve:value => { cleanup(); resolve(value) },reject:error => { cleanup(); reject(error) }})
      signal?.addEventListener('abort',abort,{once:true})
      this.repository.event(projectId,'canvas.call',{requestId:id,connectionId:client.id,name,args,canvasId:target.canvasId})
    })
  }
  reply(projectId,{requestId,connectionId,result,error,state}) {
    const pending=this.pending.get(requestId)
    if (!pending || pending.projectId !== projectId || pending.connectionId !== connectionId) throw studioError('CANVAS_SCOPE','画布操作已过期或不属于当前连接。',409)
    // Replies may finish after a navigation. A current renderer publishes its
    // state separately, so a late response cannot roll the connection back.
    if (this.clients.get(connectionId)?.state.sequence === undefined && state) this.connect(projectId,connectionId,state)
    if (error) pending.reject(studioError(error.code || 'CANVAS_TOOL_FAILED',error.message || String(error),error.status || 422))
    else pending.resolve(result)
  }
  stop() { for (const pending of [...this.pending.values()]) pending.cancel(studioError('CANVAS_STOPPED','画布工作台已关闭。',503)); this.clients.clear() }
}
