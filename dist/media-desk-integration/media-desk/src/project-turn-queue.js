import { MAX_PROJECT_MESSAGE, MESSAGE_LIMIT_ERROR, isPromptDocument } from './prompt-document.js'
// Keep the execution slot until an admitted tool has returned its outcome.
import { chatKey } from './project-chat.js'
import { AsyncLocalStorage } from 'node:async_hooks'
import { randomUUID } from 'node:crypto'

const conflict = message => Object.assign(new Error(message), { status: 409 })

// Match the original inline tags by material ID. Identical titles can belong to
// different assets, so reserve the unchanged text on both sides of the edit first.
function editMessage(job, message, materials) {
  const body = job.body
  const before = body.message
  let start = 0
  while (start < before.length && start < message.length && before[start] === message[start]) start++
  let end = before.length, nextEnd = message.length
  while (end > start && nextEnd > start && before[end - 1] === message[nextEnd - 1]) { end--; nextEnd-- }
  const inline = materials.map(row => ({ row, label: '@' + row.title, at: body.mentionOffsets?.[row.id] }))
    .filter(({ at, label }) => Number.isInteger(at) && at >= 0 && before.startsWith(label, at))
    .sort((a, b) => a.at - b.at)
  const offsets = {}
  const used = new Set()
  const keep = (row, at) => { offsets[row.id] = at; used.add(at) }
  for (const { row, label, at } of inline) {
    if (at + label.length <= start) keep(row, at)
    else if (at >= end) keep(row, at + nextEnd - end)
  }
  const removed = new Set()
  for (const { row, label } of inline) {
    if (offsets[row.id] !== undefined) continue
    let at = message.indexOf(label)
    while (at >= 0 && used.has(at)) at = message.indexOf(label, at + 1)
    if (at >= 0) keep(row, at)
    else removed.add(row.id)
  }
  const next = { ...body, message, mentionOffsets: offsets }
  if (removed.size) {
    job.editedReferences = true
    next.materialIds = body.materialIds.filter(id => !removed.has(id))
    if(body.frozenMaterials)next.frozenMaterials=body.frozenMaterials.filter(row=>!removed.has(row.id))
    if (body.shotReference && materials.some(row => removed.has(row.id) && row.itemId === body.focusId &&
        row.shotIndex === body.shotReference.index && row.versionId === body.shotReference.versionId)) {
      next.shotReference = undefined
      job.removedShot = true
    }
  }
  job.body = next
}

export class ProjectTurnQueue {
  constructor(persistence) {this.persistence=persistence}
  projects = new Map()
  removed = new Set()
  listeners = new Map()
  epoch = randomUUID()
  revision = 0
  closed = false
  drains = new Set()

  subscribe(projectId, listener, threadId) {
    let set = this.listeners.get(projectId)
    if (!set) {
      set = new Set()
      this.listeners.set(projectId, set)
    }
    const entry = {listener, threadId}
    set.add(entry)
    return () => {
      set.delete(entry)
      if (!set.size) this.listeners.delete(projectId)
    }
  }

  line(projectId, threadId) {
    return this.projects.get(chatKey(projectId, threadId))
  }

  findJob(projectId, turnId, activeOnly = false) {
    if (!turnId) return
    for (const line of this.projects.values()) {
      if (line.projectId !== projectId) continue
      if (line.active?.id === turnId) return line.active
      if (!activeOnly) {
        const job = line.waiting.find(entry => entry.id === turnId)
        if (job) return job
      }
    }
  }

  notify(projectId, threadId) {
    const line = this.line(projectId, threadId)
    this.persistence?.save(projectId,{threadId,active:line?.active?.body,waiting:line?.waiting.map(job => job.body) || []})
    this.publish(projectId, threadId)
  }

  publish(projectId, threadId, reply) {
    this.revision++
    const set = this.listeners.get(projectId)
    if (!set) return
    for (const {listener, threadId: subscribed} of [...set]) {
      if (subscribed && subscribed !== (threadId || 'main')) continue
      try { listener(reply) } catch { /* Isolate subscriber failures from queue draining. */ }
    }
  }

  streamReply(projectId,turnId,text) {
    const active = this.findJob(projectId,turnId,true)
    if (!active || active.controller.signal.aborted || active.replyText === text) return
    active.replyText = text
    this.publish(projectId, active.body.threadId, {id:turnId,text})
  }

  recordProgress(projectId, turnId, event) {
    if (!projectId || !event) return
    const active = this.findJob(projectId, turnId, true)
    if (!active) return
    const steps = active.steps ||= []
    const previous=event.callId && steps.find(row=>row.callId === event.callId)
    if(previous)Object.assign(previous,event)
    else steps.push({ at: new Date().toISOString(), ...event })
    if (steps.length > 24) steps.splice(0, steps.length - 24)
    this.notify(projectId, active.body.threadId)
  }

  status(projectId, threadId = 'main') {
    const line = this.line(projectId, threadId)
    const belongs = job => job && (job.body.threadId || 'main') === threadId
    const describe = ({ id, body, mode, startedAt, exportProgress, steps, replyText }) => ({ id, text: body.message, mode,
      ...(startedAt && {startedAt}), ...((body.approvalId || body.internal) && {internal:true}), ...(replyText && {replyText}), ...(body.regenerateOf && {regenerateOf:body.regenerateOf}),
      ...(body.briefReplyTo && {briefReplyTo:body.briefReplyTo}),...(exportProgress && {exportProgress}),
      ...(steps?.length && { steps: steps.slice(-12) }) })
    return {
      epoch: this.epoch,
      revision: this.revision,
      active: belongs(line?.active) ? describe(line.active) : null,
      waiting: line?.waiting.filter(belongs).map(describe) || [],
      steering: Boolean(belongs(line?.active) && line.active.controller.signal.aborted && line.active.abortMode !== 'cancel'),
      cancelling: Boolean(belongs(line?.active) && line.active.controller.signal.aborted && line.active.abortMode === 'cancel'),
    }
  }

  submit(projectId, body, execute) {
    if(this.closed)throw Object.assign(new Error('工作台正在关闭，未接受新的对话任务。'),{status:503,code:'RUNTIME_CLOSING'})
    const { turnId: id, steerOf } = body
    if (this.removed.has(projectId + '/' + id)) throw conflict('这条待处理消息已删除。')
    const threadId = body.threadId || 'main'
    const existing = this.findJob(projectId, id)
    if (existing && (existing.body.threadId || 'main') !== threadId) throw conflict('消息属于另一条对话。')
    if (existing) return existing.done
    this.persistence?.assertOwner?.(projectId, threadId, id)
    if (steerOf) {
      const target = this.findJob(projectId, steerOf)
      if (target && (target.body.threadId || 'main') !== threadId) throw conflict('只能引导当前对话。')
    }
    let line = this.line(projectId, threadId)
    if (!line) {
      line = { projectId, threadId, active: null, waiting: [] }
      this.projects.set(chatKey(projectId, threadId), line)
    }
    const { promise: done, resolve, reject } = Promise.withResolvers()
    const job = { id, body, mode: 'queue', controller: new AbortController(), done, resolve, reject, run: AsyncLocalStorage.bind(execute) }
    if (steerOf) this.guide(line, job, steerOf)
    else line.waiting.push(job)
    this.notify(projectId, line.threadId)
    if (!line.active) {
      const task=this.drain(projectId,line)
      this.drains.add(task)
      void task.finally(()=>this.drains.delete(task)).catch(()=>{})
    }
    return done
  }

  guide(line, job, target) {
    if (job.body.briefReplyTo || line.active?.id === target && line.active.body.briefReplyTo) {
      throw conflict('创作方向补充会在原请求中处理。')
    }
    job.mode = 'steer'
    const index = line.waiting.findIndex(entry => entry.mode !== 'steer')
    line.waiting.splice(index < 0 ? line.waiting.length : index, 0, job)
    if (line.active?.id === target && !line.active.controller.signal.aborted) {
      job.parent = line.active
      line.active.abortMode = 'steer'
      line.active.controller.abort(new DOMException('已收到新的引导。', 'AbortError'))
    }
  }

  async update(projectId, { turnId, action, message, expectedText, activeId, threadId }, prepareChange, captureEdit) {
    const line = this.line(projectId, threadId)
    const job = line?.waiting.find(entry => entry.id === turnId)
    if (!job || (job.body.threadId || 'main') !== (threadId || 'main') || job.mode !== 'queue') throw conflict('这条消息已离开等待队列。')
    if (job.body.message !== expectedText) throw conflict('待处理消息已更改，请查看最新内容。')

    if (action === 'edit') {
      if (typeof message !== 'string' || !message.trim() || message.length > MAX_PROJECT_MESSAGE) {
        throw Object.assign(new Error(typeof message === 'string' && message.length > MAX_PROJECT_MESSAGE ? MESSAGE_LIMIT_ERROR : '请输入消息。'), { status: 400 })
      }
      const body = job.body
      const materials = Object.keys(body.mentionOffsets || {}).length ? await prepareChange(body, action) : []
      const edited = {body}
      editMessage(edited,isPromptDocument(message) ? message : message.trim(),materials)
      const override = await captureEdit?.(body,edited.body.message,edited.body)
      if (!line.waiting.includes(job) || job.mode !== 'queue' || job.body !== body) throw conflict('待处理消息已更改，请查看最新内容。')
      Object.assign(job,edited)
      if (override) job.selectionOverride = override
    } else if (action === 'remove') {
      line.waiting.splice(line.waiting.indexOf(job), 1)
      this.removed.add(projectId + '/' + turnId)
      if (this.removed.size > 1024) this.removed.delete(this.removed.values().next().value)
      job.reject(Object.assign(conflict('这条待处理消息已删除。'), { code: 'TURN_REMOVED' }))
    } else if (action === 'steer') {
      const body = job.body
      if (body.briefReplyTo || line.active?.body.briefReplyTo) throw conflict('创作方向补充会在原请求中处理。')
      const canSteer = () => line.active?.id === activeId && (line.active.body.threadId || 'main') === (threadId || 'main') && !line.active.controller.signal.aborted &&
        line.waiting.includes(job) && job.mode === 'queue' && job.body === body
      if (!canSteer()) throw conflict('当前对话已变化，请重新选择要引导的消息。')
      await prepareChange(body, action)
      if (!canSteer()) throw conflict('当前对话已变化，请重新选择要引导的消息。')
      line.waiting.splice(line.waiting.indexOf(job), 1)
      this.guide(line, job, activeId)
    } else throw Object.assign(new Error('未知的队列操作。'), { status: 400 })

    this.notify(projectId, line.threadId)
    return this.status(projectId, threadId)
  }

  cancel(projectId, turnId, threadId = 'main') {
    const line = this.line(projectId, threadId)
    if (!line) return false
    const matches = job => job && (!turnId || job.id === turnId) && (job.body.threadId || 'main') === threadId
    if (matches(line.active)) {
      const active = line.active
      if (!active.controller.signal.aborted) {
        active.abortMode = 'cancel'
        active.controller.abort(new DOMException('任务已取消。', 'AbortError'))
        this.notify(projectId, line.threadId)
      } else if (active.abortMode === 'steer') {
        // 引导中途点取消：改为取消，并撤掉尚未开始的引导子任务。
        active.abortMode = 'cancel'
        for (const job of line.waiting.filter(entry => entry.mode === 'steer' && entry.parent === active)) {
          line.waiting.splice(line.waiting.indexOf(job), 1)
          this.removed.add(projectId + '/' + job.id)
          job.reject(Object.assign(conflict('这条待处理消息已取消。'), { code: 'TURN_CANCELLED' }))
        }
        this.notify(projectId, line.threadId)
      }
      return true
    }
    const index = line.waiting.findIndex(matches)
    if (index < 0) return false
    const [job] = line.waiting.splice(index, 1)
    this.removed.add(projectId + '/' + job.id)
    if (this.removed.size > 1024) this.removed.delete(this.removed.values().next().value)
    job.reject(Object.assign(conflict('这条待处理消息已取消。'), { code: 'TURN_CANCELLED' }))
    this.notify(projectId, line.threadId)
    return true
  }

  async drain(projectId, line) {
    while (!this.closed && line.waiting.length) {
      const job = line.active = line.waiting.shift()
      job.startedAt = new Date().toISOString()
      this.notify(projectId, line.threadId)
      try {
        const inherited = job.parent?.interrupted ? job.parent.context : undefined
        delete job.parent
        const result = await job.run(job.controller.signal, inherited, job)
        job.interrupted = result?.answer?.interrupted
        job.resolve(result)
      } catch (error) {
        job.reject(error)
      }
    }
    if(this.closed)return
    this.projects.delete(chatKey(projectId, line.threadId))
    this.notify(projectId, line.threadId)
  }

  async stop() {
    this.closed=true
    for(const line of this.projects.values()) {
      const { projectId } = line
      // Persist both the active instruction and untouched waiting instructions
      // before draining callbacks; restart will reconcile them with run records.
      this.notify(projectId, line.threadId)
      line.active?.controller.abort(new DOMException('工作台关闭，任务已保留供恢复。','AbortError'))
      for(const job of line.waiting)job.reject(Object.assign(new Error('任务已保存，等待工作台恢复。'),{code:'RUNTIME_CLOSING',status:503}))
    }
    await Promise.allSettled([...this.drains])
  }
}

export function turnSignal(signal, timeout) {
  const timer = AbortSignal.timeout(timeout)
  return signal ? AbortSignal.any([signal, timer]) : timer
}
