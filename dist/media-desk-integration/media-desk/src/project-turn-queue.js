// Keep the execution slot until an admitted tool has returned its outcome.
import { AsyncLocalStorage } from 'node:async_hooks'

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
    if (body.shotReference && materials.some(row => removed.has(row.id) && row.itemId === body.focusId &&
        row.shotIndex === body.shotReference.index && row.versionId === body.shotReference.versionId)) {
      next.shotReference = undefined
      job.removedShot = true
    }
  }
  job.body = next
}

export class ProjectTurnQueue {
  projects = new Map()
  removed = new Set()

  status(projectId, threadId = 'main') {
    const line = this.projects.get(projectId)
    const belongs = job => job && (job.body.threadId || 'main') === threadId
    const describe = ({ id, body, mode }) => ({ id, text: body.message, mode })
    return {
      active: belongs(line?.active) ? describe(line.active) : null,
      waiting: line?.waiting.filter(belongs).map(describe) || [],
      steering: Boolean(belongs(line?.active) && line.active.controller.signal.aborted),
    }
  }

  submit(projectId, body, execute) {
    const { turnId: id, steerOf } = body
    if (this.removed.has(projectId + '/' + id)) throw conflict('这条待处理消息已删除。')
    let line = this.projects.get(projectId)
    if (!line) {
      line = { active: null, waiting: [] }
      this.projects.set(projectId, line)
    }
    const existing = [line.active, ...line.waiting].find(job => job?.id === id)
    if (existing && (existing.body.threadId || 'main') !== (body.threadId || 'main')) throw conflict('消息属于另一条对话。')
    if (existing) return existing.done
    const { promise: done, resolve, reject } = Promise.withResolvers()
    const job = { id, body, mode: 'queue', controller: new AbortController(), done, resolve, reject, run: AsyncLocalStorage.bind(execute) }
    if (steerOf) this.guide(line, job, steerOf)
    else line.waiting.push(job)
    if (!line.active) void this.drain(projectId, line)
    return done
  }

  guide(line, job, target) {
    if (line.active?.id === target && (line.active.body.threadId || 'main') !== (job.body.threadId || 'main')) throw conflict('只能引导当前对话。')
    job.mode = 'steer'
    const index = line.waiting.findIndex(entry => entry.mode !== 'steer')
    line.waiting.splice(index < 0 ? line.waiting.length : index, 0, job)
    if (line.active?.id === target && !line.active.controller.signal.aborted) {
      job.parent = line.active
      line.active.controller.abort(new DOMException('已收到新的引导。', 'AbortError'))
    }
  }

  async update(projectId, { turnId, action, message, expectedText, activeId, threadId }, prepareChange) {
    const line = this.projects.get(projectId)
    const job = line?.waiting.find(entry => entry.id === turnId)
    if (!job || (job.body.threadId || 'main') !== (threadId || 'main') || job.mode !== 'queue') throw conflict('这条消息已离开等待队列。')
    if (job.body.message !== expectedText) throw conflict('待处理消息已更改，请查看最新内容。')

    if (action === 'edit') {
      if (typeof message !== 'string' || !message.trim() || message.length > 12000) {
        throw Object.assign(new Error('请输入 1 到 12000 字的消息。'), { status: 400 })
      }
      const body = job.body
      const materials = Object.keys(body.mentionOffsets || {}).length ? await prepareChange(body, action) : []
      if (!line.waiting.includes(job) || job.mode !== 'queue' || job.body !== body) throw conflict('待处理消息已更改，请查看最新内容。')
      editMessage(job, message.trim(), materials)
    } else if (action === 'remove') {
      line.waiting.splice(line.waiting.indexOf(job), 1)
      this.removed.add(projectId + '/' + turnId)
      if (this.removed.size > 1024) this.removed.delete(this.removed.values().next().value)
      job.reject(Object.assign(conflict('这条待处理消息已删除。'), { code: 'TURN_REMOVED' }))
    } else if (action === 'steer') {
      const body = job.body
      const canSteer = () => line.active?.id === activeId && (line.active.body.threadId || 'main') === (threadId || 'main') && !line.active.controller.signal.aborted &&
        line.waiting.includes(job) && job.mode === 'queue' && job.body === body
      if (!canSteer()) throw conflict('当前对话已变化，请重新选择要引导的消息。')
      await prepareChange(body, action)
      if (!canSteer()) throw conflict('当前对话已变化，请重新选择要引导的消息。')
      line.waiting.splice(line.waiting.indexOf(job), 1)
      this.guide(line, job, activeId)
    } else throw Object.assign(new Error('未知的队列操作。'), { status: 400 })

    return this.status(projectId, threadId)
  }

  async drain(projectId, line) {
    while (line.waiting.length) {
      const job = line.active = line.waiting.shift()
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
    this.projects.delete(projectId)
  }
}

export function turnSignal(signal, timeout) {
  const timer = AbortSignal.timeout(timeout)
  return signal ? AbortSignal.any([signal, timer]) : timer
}
