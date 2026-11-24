import { itemMaterials } from './creative-materials.js'
import { canvasMaterials, visibleMaterial, bindTurnMaterials, prepareWorkflowInputs } from './workflow-materials.js'
import { createHash, randomUUID } from 'node:crypto'
import { createWriteStream } from 'node:fs'
import { rename, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { fetchWorkflowDetail, relay, validateInputs, workflowQuote } from '../../src/comfyui.js'

export function workflowRequestId(turn, workflowId, inputs) {
  return digest(JSON.stringify([turn, workflowId, Object.entries(inputs || {}).sort(([a],[b]) => a.localeCompare(b))]))
}
const taskPattern = /^[\w-]{1,128}$/
const extByMime = { 'video/mp4': 'mp4', 'video/webm': 'webm', 'audio/mpeg': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/flac': 'flac', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }
const digest = value => createHash('sha256').update(value).digest('hex')
const errorWith = (status, message) => Object.assign(new Error(message), { status })
function project(state, id) {
  const item = state.items.find(row => row.id === id)
  if (!item) throw errorWith(404, '找不到这个创作项目。')
  return item
}

export class WorkflowRunner {
  constructor({ store, catalog, key, fetcher = fetch, detail = fetchWorkflowDetail, onSaved }) {
    Object.assign(this, { store, catalog, key, fetcher, detail, onSaved })
    this.polls = new Map()
    this.timers = new Map()
    this.closed = false
  }
  list() {
    const catalog = this.catalog()?.workflows
    return { accountId: this.catalog()?.id, rows: catalog?.rows || [], reason: catalog?.reason || (!catalog && '请在模型配置中登录并同步工作流。') || '' }
  }
  async materials(id) {
    const item = project(await this.store.read(),id)
    const rows = [...await canvasMaterials(this.store,item), ...itemMaterials(item)]
    return rows.filter(row => ['image','audio','video'].includes(row.kind)).map(visibleMaterial).filter(row => row.mime || /^https:\/\//i.test(row.src || ''))
  }
  async describe(workflowId) {
    const { rows, reason } = this.list()
    if (reason || !rows.find(row => row.id === workflowId)?.available) throw errorWith(409, reason || '工作流没有开放，请重新同步目录。')
    const accountId = this.catalog()?.id
    const detail = await this.detail(workflowId)
    if (accountId !== this.catalog()?.id) throw errorWith(409, '账户已切换，请刷新工作流。')
    return { ...detail, accountId }
  }
  async authorized(accountId) {
    if (!accountId || this.catalog()?.id !== accountId) throw errorWith(403, '请登录提交该任务的账户。')
    const key = await this.key(accountId)
    if (!key) throw errorWith(403, '工作流令牌不可用，请在模型配置中重新同步。')
    return key
  }
  async remote(path, key, body) {
    const res = await this.fetcher(relay + path, { method: body ? 'POST' : 'GET', redirect: 'error',
      signal: AbortSignal.timeout(45000), headers: { Authorization: 'Bearer ' + key, ...(body && { 'content-type': 'application/json' }) },
      ...(body && { body: JSON.stringify(body) }) })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      throw errorWith(res.status, '工作流中转站（' + res.status + '）' + String(data?.error?.message || data?.message || res.statusText).slice(0, 240))
    }
    return res
  }
  async history(id) {
    const runs = (project(await this.store.read(), id).workflowRuns || []).filter(run => run.accountId === this.catalog()?.id)
    for (const run of runs) this.schedule(id, run)
    return runs
  }
  async update(id, requestId, values) {
    return this.store.mutate('', state => {
      const run = project(state, id).workflowRuns?.find(r => r.requestId === requestId)
      if (!run) throw errorWith(404, '找不到工作流任务。')
      Object.assign(run, values)
      return { ...run }
    }, { undoable: false })
  }
  async start({ id, workflowId, inputs, requestId, expectedAccountId }, turnReferences = [], userTurn, signal) {
    signal?.throwIfAborted()
    if (!userTurn && (!taskPattern.test(requestId || '') || typeof requestId !== 'string')) throw errorWith(400, '缺少有效的请求编号。')
    const accountId = this.catalog()?.id
    if (expectedAccountId != null && accountId !== expectedAccountId) throw errorWith(409, '账户已切换，请重新打开工作流。')
    const spec = await this.describe(workflowId)
    const args = validateInputs(spec.fields,turnReferences.length ? bindTurnMaterials(spec.fields,inputs,turnReferences) : inputs)
    if (userTurn) requestId = workflowRequestId(userTurn,workflowId,args)
    const quote = workflowQuote(spec, args)
    const signature = workflowRequestId('', workflowId, args)
    const key = await this.authorized(accountId)
    const item = project(await this.store.read(),id)
    const prior = item.workflowRuns?.find(r => r.requestId === requestId)
    if (prior) {
      if (prior.signature !== signature || prior.accountId !== accountId) throw errorWith(409,'此请求编号已用于其他任务。')
      return prior
    }
    const checkAccount = () => {
      signal?.throwIfAborted()
      if (this.catalog()?.id !== accountId) throw errorWith(409,'账户已切换，请重新打开工作流。')
    }
    const rows = [...turnReferences, ...itemMaterials(item)]
    const missing = Object.values(args).some(v => v?.materialId && !rows.some(row => row.id === v.materialId))
    if (missing) rows.push(...await canvasMaterials(this.store,item))
    checkAccount()
    const prepared = await prepareWorkflowInputs({store:this.store,spec,inputs:args,rows,key,fetcher:this.fetcher,checkAccount,signal})
    let fresh = false
    const run = await this.store.mutate('', state => {
      checkAccount()
      const item = project(state, id)
      const runs = item.workflowRuns ||= []
      const existing = runs.find(r => r.requestId === requestId)
      if (existing) {
        if (existing.signature !== signature || existing.accountId !== accountId) throw errorWith(409, '此请求编号已用于其他任务。')
        return { ...existing }
      }
      fresh = true
      const row = { requestId, signature, accountId, workflowId, name: spec.name, status: 'submitting', createdAt: Date.now() }
      runs.push(row)
      return { ...row }
    }, { undoable: false })
    if (!fresh) return run
    if (signal?.aborted) {
      await this.store.mutate('', state => {
        const item = project(state,id)
        item.workflowRuns = item.workflowRuns.filter(row => row.requestId !== requestId)
      }, { undoable:false })
      signal.throwIfAborted()
    }
    let taskId
    try {
      if (this.catalog()?.id !== accountId) throw errorWith(403, '提交前账户已切换。')
      const data = await (await this.remote('/autodl-comfyui/v2/workflows/' + workflowId, key, { inputs: prepared, quote })).json()
      taskId = data.task_id
      if (typeof taskId !== 'string' || !taskPattern.test(taskId)) throw new Error('中转站未返回任务编号。')
    } catch (e) {
      const rejected = e.status >= 400 && e.status < 500 && ![408, 409].includes(e.status)
      return this.update(id, requestId, { status: rejected ? 'failed' : 'unknown', error: rejected ? e.message : '提交结果待核对，请查看中转站任务记录。' + e.message })
    }
    const saved = await this.update(id, requestId, { taskId, status: 'queued' })
    this.schedule(id, saved)
    return saved
  }
  schedule(id, run, delay = 6000) {
    const k = JSON.stringify([id, run.requestId])
    if (this.closed || this.timers.has(k) || !run.taskId || !['queued','running'].includes(run.status)) return
    const timer = setTimeout(async () => {
      this.timers.delete(k)
      try { const next = await this.status(id, run.requestId); this.schedule(id, next) }
      catch (e) {
        if (![403,404].includes(e.status)) {
          await this.update(id, run.requestId, { error: e.message }).catch(() => {})
          this.schedule(id, run, Math.min(180000, delay * 2))
        }
      }
    }, delay)
    timer.unref?.()
    this.timers.set(k, timer)
  }
  async recover() {
    for (const item of (await this.store.read()).items) for (const run of item.workflowRuns || []) {
      if (run.status === 'submitting' && !run.taskId) {
        await this.update(item.id, run.requestId, { status: 'unknown', error: '上次提交中断，请在中转站任务记录核对结果。' })
      } else if (run.accountId === this.catalog()?.id) this.schedule(item.id, run)
    }
  }
  stop() { this.closed = true; for (const timer of this.timers.values()) clearTimeout(timer); this.timers.clear() }
  async status(id, requestId) {
    const k = JSON.stringify([id, requestId])
    if (!this.polls.has(k)) this.polls.set(k, this.poll(id, requestId).finally(() => this.polls.delete(k)))
    return this.polls.get(k)
  }
  async poll(id, requestId) {
    const run = project(await this.store.read(), id).workflowRuns?.find(row => row.requestId === requestId && row.accountId === this.catalog()?.id)
    if (!run) throw errorWith(404, '找不到工作流任务。')
    if (!run.taskId || !['queued','running'].includes(run.status)) return run
    const key = await this.authorized(run.accountId)
    const result = await (await this.remote('/autodl-comfyui/tasks/' + run.taskId, key)).json()
    if (result.task_id !== run.taskId) throw new Error('返回的工作流任务编号不匹配。')
    if (result.status === 'FAILURE') return this.update(id, requestId, { status: 'failed', error: String(result.error || '工作流执行失败。').slice(0, 400) })
    if (result.status !== 'SUCCESS') {
      const status = ['IN_PROGRESS','RUNNING'].includes(result.status) ? 'running' : run.status
      return status === run.status ? run : this.update(id, requestId, { status })
    }
    if (!Array.isArray(result.results) || !result.results.length) throw new Error('任务已完成，正在等待结果文件。')
    const outputs = []
    for (const entry of result.results) if (['video','audio','image'].includes(entry.type)) outputs.push(await this.saveFile(run, entry, key))
    if (!outputs.length) throw new Error('工作流未返回可导入画布的媒体。')
    const saved = await this.update(id, requestId, { status: 'completed', outputs, error: '' })
    await Promise.resolve(this.onSaved?.(id)).catch(() => {})
    return saved
  }
  async saveFile(run, entry, key) {
    if (!/^output-[1-9]\d*$/.test(entry.key)) throw new Error('结果文件编号无效。')
    // Construct the authenticated route ourselves, even if a returned URL points elsewhere.
    const path = '/v1/tasks/' + run.taskId + '/artifacts/' + entry.key + '/content'
    const res = await this.remote(path, key)
    const mime = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
    const ext = extByMime[mime]
    if (!ext || !mime.startsWith(entry.type + '/')) { await res.body?.cancel(); throw new Error('工作流结果的媒体格式不匹配。') }
    const file = 'wf-' + digest(JSON.stringify([run.accountId, run.taskId, entry.key])) + '.' + ext
    const dest = join(this.store.filesDir, file)
    const tmp = dest + '.' + randomUUID() + '.part'
    const limit = 512 * 1024 * 1024
    async function* bounded() {
      let size = 0
      for await (const chunk of res.body) {
        size += chunk.byteLength
        if (size > limit) throw new Error('结果文件超过 512 MB。')
        yield chunk
      }
      if (!size) throw new Error('结果文件为空。')
    }
    try { await pipeline(bounded(), createWriteStream(tmp, { flags: 'wx', mode: 0o600 })); await rename(tmp, dest) }
    finally { await rm(tmp, { force: true }) }
    return { id: file, kind: entry.type, src: 'media-desk/files/' + file, title: run.name + ' · ' + entry.key }
  }
}
