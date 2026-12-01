import { resolve } from 'node:path'
import { batchShotCanvas, prepareCreativeBatchShot } from './creative-brief-batch.js'
import { briefBatchNeedsCanvas } from './creativeRuns.js'

const validId = value => typeof value === 'string' && /^[a-z0-9_-]{1,128}$/i.test(value)
const idle = {needed:false}

// The workbench supplies a separate, inactive canvas connection. One connection can serve each approved project in turn.
export class CreativeBatchCanvas {
  constructor(store,canvas,creativeRuns,renders) {
    Object.assign(this,{store,canvas,creativeRuns,renders})
    this.failures = new Map()
    this.renderBindings = new Map()
  }

  holdsProject(itemId,connectionId) {
    const binding = this.renderBindings.get(itemId)
    return binding?.connectionId !== connectionId && binding?.until > Date.now()
  }

  async withShotCanvas(itemId,canvasId,confirm) {
    const previous = this.reviewWork
    const work = (async ()=>{
      await previous?.catch(()=>{})
      this.reviewTarget = itemId
      try {
        let target
        try { target = await this.canvas.canvasTarget(itemId,canvasId,AbortSignal.timeout(12000)) }
        catch { throw Object.assign(new Error('原画布暂未连接，请等画布连接后再次确认。已保留本镜预览。'),{status:409}) }
        return await confirm(target.connectionId)
      } finally { this.reviewTarget = undefined }
    })()
    this.reviewWork = work
    try { return await work }
    finally { if (this.reviewWork === work) this.reviewWork = undefined }
  }

  async advance({workerId,connectionId,visibleItemId,visibleCanvasId,visibleConnectionId}) {
    if (!validId(workerId) || connectionId != null && (!validId(connectionId) || connectionId === visibleConnectionId)) {
      throw Object.assign(new Error('批次画布连接无效。'),{status:400})
    }
    const now = Date.now()
    if (this.lease?.id !== workerId && (this.work || this.lease?.until > now)) return idle
    if (this.work) return {needed:true}
    this.lease = {id:workerId,until:now + 9000}
    const task = this.connect(workerId,connectionId,visibleItemId,visibleCanvasId,visibleConnectionId)
    this.work = task
    try { return await task }
    finally {
      if (this.work === task) this.work = null
      if (this.lease?.id === workerId) this.lease.until = Date.now() + 9000
    }
  }

  async connect(workerId,connectionId,visibleItemId,visibleCanvasId,visibleConnectionId) {
    const state = await this.store.read()
    this.renders?.packReady(state)
    const renderJobs = this.renders?.candidates(state) || []
    for (const [id,binding] of this.renderBindings) {
      if (!renderJobs.some(job=>job.automatic && job.valid && job.runId === binding.runId)) this.renderBindings.delete(id)
    }
    for (const job of renderJobs.filter(job=>!job.valid)) await this.renders.step(job)
    for (const job of renderJobs.filter(job=>job.valid && job.inflight)) {
      if (await this.renders.step(job)) return {needed:true,reconnect:Boolean(connectionId &&
        (job.automatic ? job.connectionId === connectionId : !renderJobs.some(row=>row.automatic && row.connectionId === connectionId)))}
    }
    const jobs = state.items.flatMap(item=>{
      const followup = item.creativeBatchSource && batchShotCanvas(state,item)
      const active = item.creativeRuns?.find(run=>(item.creativeBatchSource || run.output) && briefBatchNeedsCanvas(run))
      const run = active || followup?.run
      if (!run) return []
      const canvasId = run.canvasId || item.videoProject?.toonflow?.canvasId
      if (!followup && item.id === visibleItemId && (!canvasId || !visibleCanvasId || visibleCanvasId === canvasId)) return []
      return [{id:item.id,canvasId,preparing:followup?.followup.status === 'preparing',active:Boolean(active)}]
    }).concat(renderJobs.filter(job=>job.valid)).sort((a,b)=>Number(b.runId === this.renderBindings.get(b.id)?.runId && b.automatic === true) -
      Number(a.runId === this.renderBindings.get(a.id)?.runId && a.automatic === true) || Number(Boolean(b.inflight)) - Number(Boolean(a.inflight)) ||
      Number(b.id === this.reviewTarget) - Number(a.id === this.reviewTarget) ||
      Number(b.preparing) - Number(a.preparing) || Number(b.active) - Number(a.active))
    for (const id of this.failures.keys()) if (!jobs.some(job=>job.id === id)) this.failures.delete(id)
    if (!jobs.length) {
      this.lease = null
      return idle
    }
    if (!connectionId || this.canvas.importing) return {needed:true}
    if (!this.canvas.ready) return {needed:true,reconnect:true}
    const app = await this.canvas.call('getAppState',{},undefined,{signal:AbortSignal.timeout(4000)})
    if (!app?.workspaceRoot) return {needed:true}
    const connections = app.connections || []
    const worker = connections.find(row=>row.id === connectionId)
    if (!worker || this.lease?.id !== workerId) return {needed:true,reconnect:!worker}
    const matches = (job,row)=>row.state?.directory === job.directory && row.state.canvasId &&
      (!job.canvasId || job.canvasId === row.state.canvasId)
    const candidates = jobs.map(job=>{
      const directory = resolve(app.workspaceRoot,job.id.replace(/[^a-zA-Z0-9_-]/g,'_'))
      // Another canvas in the same project can retain this canvas's in-memory graph.
      const other = connections.filter(row=>row.id !== worker.id && (job.automatic ? row.state?.directory === directory : matches({...job,directory},row)))
      const foreground = job.automatic && other.length === 1 && !matches({...job,directory},worker) &&
        (other[0].id === job.connectionId || job.id === visibleItemId && other[0].id === visibleConnectionId) ? other[0] : undefined
      if (job.rendering && other.length && !foreground && !(job.inflight && matches({...job,directory},worker))) {
        this.failures.set(job.id,{error:'该方案正在另一个画布页面中打开。关闭该页后即可继续导出。',at:Date.now()})
      } else if (job.rendering && this.failures.get(job.id)?.error.startsWith('该方案正在')) this.failures.delete(job.id)
      return {...job,directory,other,foreground}
    }).filter(job=>(!(job.retryAt > Date.now()) || job.inflight && !job.checkingReceipt && job.connectionId === worker.id) &&
      (!job.other.length || job.preparing || job.foreground || job.inflight && matches(job,worker)))
    const foreground = candidates.find(row=>row.foreground)
    if (foreground) await this.render(foreground,worker,connections,matches)
    const job = candidates.find(row=>!row.foreground &&
      (matches(row,worker) || Date.now() - (this.failures.get(row.id)?.at || 0) >= 5000))
    if (!job && candidates.length) return {needed:true}
    if (!job && renderJobs.some(row=>row.valid)) return {needed:true}
    if (!job) {
      this.lease = null
      return idle
    }
    if (job.rendering) {
      return {needed:true,reconnect:await this.render(job,worker,connections,matches)}
    }
    const latest = await this.store.read()
    const item = latest.items.find(item=>item.id === job.id)
    if (!item || !item.creativeRuns?.some(briefBatchNeedsCanvas) && !batchShotCanvas(latest,item)) return {needed:true}
    if (this.reviewTarget && this.reviewTarget !== job.id && jobs.some(row=>row.id === this.reviewTarget)) return {needed:true}
    try {
      const attached = job.other.length === 1 ? job.other[0] : matches(job,worker) ? worker : undefined
      if (job.other.length > 1) throw new Error('方案的原画布已在多个页面打开，请保留一个后继续。')
      const linked = attached?.state || await this.canvas.importStoryboard(this.store,job.id,{connectionId:worker.id,reveal:true,restoreCanvasId:job.canvasId})
      if (linked?.deferred || !linked?.canvasId || job.canvasId && linked.canvasId !== job.canvasId) throw new Error('原画布尚未连接。')
      if (job.preparing) await prepareCreativeBatchShot(this.store,this.creativeRuns,job.id,linked.canvasId,attached?.id || worker.id)
      this.failures.delete(job.id)
      if (job.active) this.creativeRuns.wake(job.id)
    } catch (error) {
      this.failures.set(job.id,{error:String(error.message || error).slice(0,220),at:Date.now()})
    }
    return {needed:true}
  }

  async render(job,worker,connections,matches) {
    try {
      const target = {connectionId:job.foreground?.id || worker.id,directory:job.directory}
      if (job.automatic) {
        if (this.canvas.importing) return false
        this.renderBindings.set(job.id,{runId:job.runId,connectionId:target.connectionId,until:Date.now()+45_000})
      }
      if (!job.foreground) {
        if (worker.state?.directory !== job.directory) await this.canvas.call('openProject',{directory:job.directory},{connectionId:worker.id})
        if (!matches(job,worker)) await this.canvas.call('switchCanvas',{canvasId:job.canvasId},target)
      }
      const reconnect = job.automatic && job.connectionId && !connections.some(row=>row.id === job.connectionId && row.state?.directory === job.directory)
      const done = await this.renders.step(job,{...target,canvasId:job.canvasId},{reconnect})
      this.failures.delete(job.id)
      if (done && job.automatic) this.renderBindings.delete(job.id)
      // Release the hidden editor only after the previous step has flushed its draft.
      return Boolean(done && !job.foreground)
    } catch (error) {
      this.failures.set(job.id,{error:String(error.message || error).slice(0,220),at:Date.now()})
      return false
    }
  }
}
