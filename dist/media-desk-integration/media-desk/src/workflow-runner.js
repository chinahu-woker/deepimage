import { itemMaterials } from './creative-materials.js'
import { canvasMaterials, visibleMaterial, bindTurnMaterials, prepareWorkflowInputs, redactWorkflowRequestText } from './workflow-materials.js'
import { creativeVideoReserved } from './creativeRuns.js'
import { workflowChainReserved } from './workflow-chain-state.js'
import { createHash, randomUUID } from 'node:crypto'
import { createWriteStream } from 'node:fs'
import { rename, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { fetchWorkflowDetail, relay, validateInputs, workflowQuote } from '../../src/comfyui.js'
import { LocalComfyUI, localComfyAccount } from './localComfyUI.js'

export function workflowRequestId(turn, workflowId, inputs) {
  return digest(JSON.stringify([turn, workflowId, Object.entries(inputs || {}).sort(([a],[b]) => a.localeCompare(b))]))
}
export const isWorkflowDeliveryFailure = run => run?.status === 'failed' && run.failureStage === 'delivery' && Boolean(run.taskId)
const taskPattern = /^[\w-]{1,128}$/
const artifactWaitMs = 60_000
const extByMime = { 'video/mp4': 'mp4', 'video/webm': 'webm', 'audio/mpeg': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/flac': 'flac', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }
const localMimeAliases = {'audio/x-wav':'audio/wav','audio/x-flac':'audio/flac','audio/x-aac':'audio/aac',
  'audio/mp4a-latm':'audio/mp4','audio/x-m4a':'audio/mp4','video/x-m4v':'video/mp4','application/ogg':'audio/ogg'}
const digest = value => createHash('sha256').update(value).digest('hex')
const errorWith = (status, message) => Object.assign(new Error(message), { status })
const accountChanged = (status,message) => Object.assign(errorWith(status,message),{code:'WORKFLOW_ACCOUNT_CHANGED'})
function remoteFailure(data, fallback, key) {
  const failure = [data?.error?.message, data?.error?.detail, data?.error, data?.failure_reason, data?.fail_reason, data?.message]
    .find(value => typeof value === 'string' && value.trim())
  return redactWorkflowRequestText(failure || fallback, key)
    .replace(/https?:\/\/[^\s"<>]+/gi, '[中转地址]').slice(0, 400)
}
function project(state, id) {
  const item = state.items.find(row => row.id === id)
  if (!item) throw errorWith(404, '找不到这个创作项目。')
  return item
}

export class WorkflowRunner {
  constructor({ store, catalog, key, fetcher = fetch, detail = fetchWorkflowDetail, onSaved,onUpdated }) {
    Object.assign(this, { store, catalog, key, fetcher, detail, onSaved,onUpdated })
    this.polls = new Map()
    this.timers = new Map()
    this.canvasConnections = new Map()
    this.previewDetails = new Map()
    if (store.root) this.local = new LocalComfyUI(store.root,fetcher)
    this.closed = false
    this.shutdown=new AbortController()
    this.submissions=new Set()
    this.notifications=new Set()
  }
  list() {
    const catalog = this.catalog()?.workflows
    const local = this.local?.rows() || []
    const reason = catalog?.reason || (!catalog && '请在模型配置中登录并同步工作流。') || ''
    if (!local.length) return {accountId:this.catalog()?.id, rows:catalog?.rows || [], reason}
    return {accountId:this.catalog()?.id, rows:[...local,...(catalog?.rows || []).map(row=>reason ? {...row,available:false} : row)],reason:''}
  }
  activeAccount(accountId) {
    return accountId === localComfyAccount || this.catalog()?.id === accountId
  }
  async importLocalWorkflow(input) {
    return this.local.add(input)
  }
  async materials(id) {
    const item = project(await this.store.read(),id)
    const rows = [...await canvasMaterials(this.store,item), ...itemMaterials(item)]
    return rows.filter(row => ['image','audio','video'].includes(row.kind)).map(visibleMaterial).filter(row => row.mime || /^https:\/\//i.test(row.src || ''))
  }
  async describe(workflowId, signal, {cached = false} = {}) {
    if (typeof workflowId === 'string' && workflowId.startsWith(localComfyAccount + '-')) {
      if (!this.local) throw errorWith(404,'本机工作流不可用。')
      return this.local.describe(workflowId)
    }
    const catalog = this.catalog()?.workflows
    if (!catalog || catalog.reason || !catalog.rows?.find(row => row.id === workflowId)?.available) {
      throw errorWith(409,catalog?.reason || (!catalog ? '请在模型配置中登录并同步工作流。' : '工作流没有开放，请重新同步目录。'))
    }
    const accountId = this.catalog()?.id
    const key = JSON.stringify([accountId,workflowId])
    const previous = this.previewDetails.get(key)
    if (cached && previous?.until > Date.now()) return previous.spec
    const detail = await this.detail(workflowId, signal)
    if (accountId !== this.catalog()?.id) throw accountChanged(409,'账户已切换，请刷新工作流。')
    const spec = { ...detail, accountId }
    this.previewDetails.set(key,{ spec,until:Date.now() + 30_000 })
    return spec
  }
  async authorized(accountId) {
    if (!accountId || this.catalog()?.id !== accountId) throw accountChanged(403,'请登录提交该任务的账户。')
    const key = await this.key(accountId)
    if (!key) throw errorWith(403, '工作流令牌不可用，请在模型配置中重新同步。')
    return key
  }
  async remote(path, key, body) {
    const res = await this.fetcher(relay + path, { method: body ? 'POST' : 'GET', redirect: 'error',
      signal: AbortSignal.any([this.shutdown.signal,AbortSignal.timeout(45000)]), headers: { Authorization: 'Bearer ' + key, ...(body && { 'content-type': 'application/json' }) },
      ...(body && { body: JSON.stringify(body) }) })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      throw Object.assign(errorWith(res.status, '工作流中转站（' + res.status + '）' + remoteFailure(data, res.statusText || '请求失败', key)), { remote:true })
    }
    return res
  }
  async history(id) {
    const runs = (project(await this.store.read(), id).workflowRuns || []).filter(run => this.activeAccount(run.accountId))
    for (const run of runs) this.schedule(id, run)
    return runs
  }
  async update(id, requestId, values) {
    const updated = await this.store.mutate('', state => {
      const run = project(state, id).workflowRuns?.find(r => r.requestId === requestId)
      if (!run) throw errorWith(404, '找不到工作流任务。')
      Object.assign(run, values)
      return { ...run }
    }, { undoable: false })
    if (updated.nodeId && values.status !== 'completed' && (values.status || Object.hasOwn(values,'error'))) {
      void this.notifySaved(id, updated)
    }
    await this.onUpdated?.(id,updated)
    return updated
  }
  notifySaved(...args) {
    const task=this.notifySavedNow(...args).finally(()=>this.notifications.delete(task))
    this.notifications.add(task)
    return task
  }
  async notifySavedNow(id, run) {
    const key = JSON.stringify([id, run.requestId])
    const connectionId = this.canvasConnections.get(key)
    if (['completed','failed','unknown'].includes(run.status)) this.canvasConnections.delete(key)
    try { await this.onSaved?.(id, run, connectionId) } catch { /* The saved result can sync when the canvas reconnects. */ }
  }
  async startCanvas(body, canvas, signal, guard) {
    const { id, canvasId, nodeId, connectionId, references, inputs } = body
    const validId = value => typeof value === 'string' && !!value && value.length <= 256
    if (typeof id !== 'string' || !validId(canvasId) || !validId(nodeId) ||
        (connectionId !== undefined && (typeof connectionId !== 'string' || !/^[a-z0-9-]{1,128}$/i.test(connectionId)))) {
      throw errorWith(400, '工作流画布无效。')
    }
    const target = await canvas.canvasTarget(id, canvasId, signal, connectionId)
    const { details } = await canvas.call('getCanvasNodes',{nodeIds:[nodeId],fields:['type','data'],dataKeys:['workflowDraft']},target,{signal})
    const node = details.nodes?.[0]
    if (node?.type !== 'remote-comfyuiWorkflowNode') throw errorWith(409, '请回到原 ComfyUI 工作流节点后重试。')
    const workflow = node.data?.workflowDraft?.workflowId
    if (workflow && workflow !== body.workflowId || typeof body.workflowId === 'string' && body.workflowId.startsWith(localComfyAccount + '-') && !workflow) {
      throw errorWith(409,'工作流配置已变化，请回到原节点确认所选工作流。')
    }
    if (references !== undefined) {
      if (!Array.isArray(references) || references.length > 32 ||
          references.some(ref => !validId(ref?.field) || !validId(ref.nodeId) || !validId(ref.outputId) ||
            (ref.expectedPath !== undefined && (typeof ref.expectedPath !== 'string' || !ref.expectedPath || ref.expectedPath.length > 2048))) ||
          new Set(references.map(ref => ref.field)).size !== references.length || !inputs || typeof inputs !== 'object' || Array.isArray(inputs)) {
        throw errorWith(400, '工作流参考素材无效。')
      }
      if (references.length) {
        const rows = (await canvasMaterials(this.store,project(await this.store.read(),id))).filter(row => row.canvasId === canvasId)
        const bound = new Map(Object.entries(inputs))
        for (const ref of references) {
          const row = rows.find(row => row.nodeId === ref.nodeId && row.outputId === ref.outputId)
          if (!row || ref.expectedPath !== undefined && row.path !== ref.expectedPath) {
            throw errorWith(400, '画布参考素材已变更，请检查连线或重新选择素材。')
          }
          bound.set(ref.field, { materialId:row.id })
        }
        body = { ...body, inputs:Object.fromEntries(bound) }
      }
    }
    return this.start({ ...body, connectionId:target.connectionId }, [], undefined, signal,guard)
  }
  start(...args) {
    if(this.closed)return Promise.reject(errorWith(409,'工作流服务正在关闭，未提交新的任务。'))
    const task=this.startOperation(...args).finally(()=>this.submissions.delete(task))
    this.submissions.add(task)
    return task
  }
  async startOperation({ id, workflowId, inputs, requestId, expectedAccountId, expectedQuote, canvasId, nodeId, connectionId,studioRunId }, turnReferences = [], userTurn, signal, guard) {
    signal?.throwIfAborted()
    if (!userTurn && (!taskPattern.test(requestId || '') || typeof requestId !== 'string')) throw errorWith(400, '缺少有效的请求编号。')
    const local = typeof workflowId === 'string' && workflowId.startsWith(localComfyAccount + '-')
    if (expectedAccountId != null && expectedAccountId !== (local ? localComfyAccount : this.catalog()?.id)) {
      throw accountChanged(409,'工作流账户已切换，请重新打开工作流。')
    }
    const spec = await this.describe(workflowId)
    const accountId = spec.accountId
    if (expectedAccountId != null && accountId !== expectedAccountId) throw accountChanged(409,'工作流账户已切换，请重新打开工作流。')
    const localPort = local ? this.local.port(workflowId) : undefined
    guard?.validateSpec?.(spec)
    let args, quote
    try {
      args = validateInputs(spec.fields,turnReferences.length ? bindTurnMaterials(spec.fields,inputs,turnReferences) : inputs)
      quote = workflowQuote(spec, args)
    } catch (error) { throw errorWith(error.status || 400, error.message) }
    if (userTurn) requestId = workflowRequestId(userTurn,workflowId,args)
    const signature = workflowRequestId('', workflowId, args)
    const key = local ? undefined : await this.authorized(accountId)
    const item = project(await this.store.read(),id)
    const prior = item.workflowRuns?.find(r => r.requestId === requestId)
    if (prior) {
      if (prior.signature !== signature || prior.accountId !== accountId || prior.canvasId !== canvasId || prior.nodeId !== nodeId) throw errorWith(409,'此请求编号已用于其他任务。')
      return prior
    }
    if (expectedQuote && JSON.stringify(expectedQuote) !== JSON.stringify(quote)) {
      throw errorWith(409,'工作流计费已变化，请重新确认生成方案。')
    }
    const checkNode = item => {
      if (nodeId && (creativeVideoReserved(item,{canvasId,nodeId,requestId,includeQueuedWorkflow:!guard}) ||
          workflowChainReserved(item,{canvasId,nodeId,requestId}))) {
        throw errorWith(409, '此节点已有 Agent 任务，请在创作对话中查看进度。')
      }
      if (nodeId && item.workflowRuns?.some(run => run.canvasId === canvasId && run.nodeId === nodeId &&
          ['submitting','queued','running','unknown'].includes(run.status))) {
        throw errorWith(409, '此节点还有未完成或待核对的任务。')
      }
    }
    checkNode(item)
    const checkAccount = () => {
      signal?.throwIfAborted()
      if (!this.activeAccount(accountId)) throw accountChanged(409,'账户已切换，请重新打开工作流。')
    }
    const rows = [...turnReferences, ...itemMaterials(item)]
    const missing = Object.values(args).some(v => v?.materialId && !rows.some(row => row.id === v.materialId))
    if (missing) rows.push(...await canvasMaterials(this.store,item))
    checkAccount()
    const sourceManifest = nodeId ? [] : undefined
    const prepared = await prepareWorkflowInputs({store:this.store,spec,inputs:args,rows,key,fetcher:this.fetcher,checkAccount,signal,sourceManifest,
      ...(local && {uploadLocal:(file,innerSignal)=>this.local.upload(localPort,file,innerSignal)})})
    const configuration = nodeId ? Object.entries(spec.fields).flatMap(([field, rule]) => {
      const value = args[field]
      if (['image', 'video', 'audio'].includes(rule.type)) {
        if (value == null) return []
        const source = sourceManifest?.find(row=>row.field === field)
        if (source?.direct) return [{field,value:`${source.title} · 中转站按链接读取，文件未存档`}]
        if (source?.linked || source?.trimmed) return [{field,value:source.title}]
        const material = rows.find(row => row.id === value.materialId)
        const title = typeof material?.title === 'string' ? redactWorkflowRequestText(material.title, key).trim().slice(0, 180) : ''
        return [{ field, value: title || (material ? '画布或项目素材' : '链接素材') }]
      }
      const effective = value ?? rule.default
      if (typeof effective === 'string') return [{ field, value:redactWorkflowRequestText(effective, key) }]
      return ['number', 'boolean'].includes(typeof effective) ? [{ field, value:effective }] : []
    }) : undefined
    let fresh = false
    const localPromptId = local ? randomUUID() : undefined
    const run = await this.store.mutate('', state => {
      checkAccount()
      const item = project(state, id)
      const runs = item.workflowRuns ||= []
      const existing = runs.find(r => r.requestId === requestId)
      if (existing) {
        if (existing.signature !== signature || existing.accountId !== accountId || existing.canvasId !== canvasId || existing.nodeId !== nodeId) throw errorWith(409, '此请求编号已用于其他任务。')
        return { ...existing }
      }
      checkNode(item)
      guard?.authorize(item)
      fresh = true
      const row = { requestId, signature, accountId, workflowId, name: spec.name, status: 'submitting', createdAt: Date.now(),
        ...(studioRunId && {studioRunId}),
        ...(local && {localPort,localPromptId}),
        ...(canvasId && { canvasId, nodeId }), ...(configuration && { configuration }),
        ...(sourceManifest?.length && {sourceManifest}) }
      runs.push(row)
      return { ...row }
    }, { undoable: false })
    if (!fresh) return run
    try {
      // Persistence listeners can yield after the reservation is committed.
      const current = guard && project(await this.store.read(),id)
      signal?.throwIfAborted()
      if (!this.activeAccount(accountId)) throw accountChanged(409,'提交前账户已切换。')
      if (current) guard.authorize(current)
    } catch (error) {
      await this.store.mutate('', state => {
        const item = project(state,id)
        item.workflowRuns = item.workflowRuns.filter(row => row.requestId !== requestId)
      }, { undoable:false })
      throw error
    }
    if (nodeId && connectionId) this.canvasConnections.set(JSON.stringify([id, requestId]), connectionId)
    let taskId, warning
    try {
      try {await guard?.beforeDispatch?.()}catch(error){error.definiteRejection=true;throw error}
      if(nodeId)void this.notifySaved(id,run)
      if (local) ({taskId,warning} = await this.local.submit(workflowId,prepared,localPromptId))
      else taskId = (await (await this.remote('/autodl-comfyui/v2/workflows/' + workflowId,key,{inputs:prepared,quote})).json()).task_id
      if (typeof taskId !== 'string' || !taskPattern.test(taskId)) throw new Error('工作流服务未返回有效的任务编号。')
    } catch (e) {
      const rejected = e.definiteRejection || e.status >= 400 && e.status < 500 && ![408, 409].includes(e.status)
      if (local && !rejected) return this.recoverLocalReceipt(id,run,e.message)
      const check = local ? '提交结果待核对，请查看本机 ComfyUI 队列。' : '提交结果待核对，请查看中转站任务记录。'
      return this.update(id,requestId,{status:rejected ? 'failed' : 'unknown',error:rejected ? e.message : check + e.message})
    }
    const saved = await this.update(id,requestId,{taskId,status:'queued',...(warning && {warning})})
    this.schedule(id, saved)
    return saved
  }
  schedule(id, run, delay = 6000) {
    const k = JSON.stringify([id, run.requestId])
    if (this.closed || this.timers.has(k) || !run.taskId || !['queued','running'].includes(run.status)) return
    const timer = setTimeout(async () => {
      this.timers.delete(k)
      if (!this.activeAccount(run.accountId)) {
        this.schedule(id, run, 30000)
        return
      }
      try { const next = await this.status(id, run.requestId); this.schedule(id, next) }
      catch (e) {
        if (e.code === 'WORKFLOW_ACCOUNT_CHANGED') {
          this.schedule(id,run,30000)
          return
        }
        if (e.status !== 404 || e.remote || run.accountId === localComfyAccount) {
          await this.update(id, run.requestId, { error: e.message }).catch(() => {})
          this.schedule(id, run, Math.max(6000,Math.min(180000, delay * 2)))
        }
      }
    }, delay)
    timer.unref?.()
    this.timers.set(k, timer)
  }
  recover() {
    const task=this.recoverNow().finally(()=>this.submissions.delete(task));this.submissions.add(task);return task
  }
  async recoverNow() {
    await this.local?.ready
    if(this.closed)return
    for (const item of (await this.store.read()).items) for (const run of item.workflowRuns || []) {
      if(this.closed)return
      if (run.status === 'submitting' && !run.taskId) {
        if (run.localPromptId) { await this.recoverLocalReceipt(item.id,run); continue }
        const where = run.accountId === localComfyAccount ? '本机 ComfyUI 队列' : '中转站任务记录'
        await this.update(item.id,run.requestId,{status:'unknown',error:'上次提交中断，请在' + where + '核对结果。'})
      } else this.schedule(item.id, run)
    }
  }
  async recoverLocalReceipt(id,run,reason) {
    const saved = await this.update(id,run.requestId,{status:'queued',taskId:run.localPromptId,localReceiptPending:true,
      error:'正在核对本机 ComfyUI 是否已接单。' + (reason || '')})
    this.schedule(id,saved)
    return saved
  }
  async stop() { this.closed = true;this.shutdown.abort(); for (const timer of this.timers.values()) clearTimeout(timer); this.timers.clear(); this.canvasConnections.clear();await Promise.allSettled([...this.submissions,...this.polls.values()]);await Promise.allSettled([...this.notifications]) }
  async status(id, requestId) {
    const k = JSON.stringify([id, requestId])
    if (!this.polls.has(k)) this.polls.set(k, this.poll(id, requestId).finally(() => this.polls.delete(k)))
    return this.polls.get(k)
  }
  async closeMissingLocalTask(id,requestId,canvasId,nodeId) {
    const original = project(await this.store.read(),id).workflowRuns?.find(row=>row.requestId === requestId &&
      row.accountId === localComfyAccount && row.canvasId === canvasId && row.nodeId === nodeId)
    if (!original || original.status !== 'unknown' || !original.taskId) throw errorWith(409,'原工作流任务状态已变化。')
    const checked = await this.status(id,requestId)
    if (checked.status !== 'unknown' || checked.taskId !== original.taskId) return checked
    const saved = await this.store.mutate('',state=>{
      const run = project(state,id).workflowRuns?.find(row=>row.requestId === requestId)
      if (!run || run.status !== 'unknown' || run.taskId !== checked.taskId) throw errorWith(409,'原工作流任务状态已变化。')
      Object.assign(run,{status:'failed',failureStage:'missing',error:'在本机队列和历史中找不到原任务，已结束追踪。'})
      return {...run}
    },{undoable:false})
    await this.notifySaved(id,saved)
    return saved
  }
  async poll(id, requestId) {
    let run = project(await this.store.read(), id).workflowRuns?.find(row => row.requestId === requestId)
    if (!run) throw errorWith(404, '找不到工作流任务。')
    if (!this.activeAccount(run.accountId)) throw accountChanged(403,'请登录提交该任务的账户。')
    const local = run.accountId === localComfyAccount
    if (!run.taskId || !['queued','running'].includes(run.status) && !(local && run.status === 'unknown')) return run
    const key = local ? undefined : await this.authorized(run.accountId)
    const result = local ? await this.local.result(run) : await (await this.remote('/autodl-comfyui/tasks/' + run.taskId,key)).json()
    if (local && run.localReceiptPending && result.status !== 'MISSING' && typeof result.task_id === 'string' && taskPattern.test(result.task_id)) {
      run = await this.update(id,requestId,{taskId:result.task_id,localReceiptPending:undefined})
    }
    if (result.task_id !== run.taskId) throw new Error('返回的工作流任务编号不匹配。')
    if (['FAILURE','FAILED','CANCELED','CANCELLED'].includes(result.status)) {
      return this.update(id, requestId, { status: 'failed', error: remoteFailure(result, '工作流执行失败。', key) })
    }
    if (result.status === 'MISSING') {
      if (run.status === 'unknown') return run
      const now = Date.now()
      if (!run.localMissingSince) return this.update(id,requestId,{localMissingSince:now})
      if (now - run.localMissingSince < artifactWaitMs) return run
      return this.update(id,requestId,{status:'unknown',error:'本机 ComfyUI 队列和历史已找不到原任务，请在 ComfyUI 核对。'})
    }
    if (result.status !== 'SUCCESS') {
      const status = ['IN_PROGRESS','RUNNING'].includes(result.status) ? 'running' : run.status === 'unknown' ? 'queued' : run.status
      const saved = status === run.status && !run.error && !run.localMissingSince ? run
        : this.update(id, requestId, {status,error:'',...(run.localMissingSince && {localMissingSince:undefined})})
      if (local && run.status === 'unknown') this.schedule(id,await saved)
      return saved
    }
    if (!Array.isArray(result.results) || !result.results.length) {
      const now = Date.now()
      if (local) return this.update(id,requestId,{status:'failed',failureStage:'delivery',error:'工作流完成，但没有可导入的媒体。请在 ComfyUI 图中添加保存输出节点。'})
      if (!run.artifactWaitSince) return this.update(id, requestId, { status:'running', artifactWaitSince:now, error:'中转已完成生成，正在等待结果文件。' })
      if (now - run.artifactWaitSince < artifactWaitMs) return run
      return this.update(id, requestId, { status:'failed', failureStage:'delivery', error:'中转已完成生成，但未在等待期限内返回结果文件。' })
    }
    const media = result.results.filter(entry => ['video','audio','image'].includes(entry?.type))
    if (!media.length) return this.update(id, requestId, { status:'failed', failureStage:'delivery', error:'工作流未返回可导入画布的媒体。' })
    const outputs = []
    try {
      for (const entry of media) outputs.push(await this.saveFile(run, entry, key))
    } catch (error) {
      if (local && error.status === 404) {
        const now = Date.now()
        if (!run.artifactWaitSince) return this.update(id,requestId,{status:'running',artifactWaitSince:now,error:'本机工作流已完成，正在读取原结果文件。'})
        if (now - run.artifactWaitSince < artifactWaitMs) return run
        return this.update(id,requestId,{status:'failed',failureStage:'delivery',error:'ComfyUI 历史中的原结果文件已不可读。请检查工作流的保存输出位置。'})
      }
      if (!error.invalidArtifact) throw error
      return this.update(id, requestId, { status:'failed', failureStage:'delivery', error:error.message })
    }
    const saved = await this.update(id, requestId, { status:'completed',outputs,error:run.warning || '',failureStage:undefined })
    await this.notifySaved(id, saved)
    return saved
  }
  async saveFile(run, entry, key) {
    const invalidArtifact = message => Object.assign(new Error(message), { invalidArtifact:true })
    if (!/^output-[1-9]\d*$/.test(entry.key)) throw invalidArtifact('结果文件编号无效。')
    // Construct the authenticated route ourselves, even if a returned URL points elsewhere.
    const path = '/v1/tasks/' + run.taskId + '/artifacts/' + entry.key + '/content'
    const local = run.accountId === localComfyAccount
    const res = local ? await this.local.file(run,entry) : await this.remote(path,key)
    const contentType = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
    const mime = local ? ['', 'application/octet-stream'].includes(contentType) ? entry.mime : localMimeAliases[contentType] || contentType : contentType
    const ext = local ? (mime === entry.mime ? entry.extension : undefined) : extByMime[mime]
    if (!ext || !mime.startsWith(entry.type + '/')) { await res.body?.cancel(); throw invalidArtifact('工作流结果的媒体格式不匹配。') }
    if (!res.body) throw invalidArtifact('工作流结果文件为空。')
    const file = 'wf-' + digest(JSON.stringify([run.accountId, ...(local ? [run.localPort] : []),run.taskId,entry.key])) + '.' + ext
    const dest = join(this.store.filesDir, file)
    const tmp = dest + '.' + randomUUID() + '.part'
    const limit = 512 * 1024 * 1024
    async function* bounded() {
      let size = 0
      for await (const chunk of res.body) {
        size += chunk.byteLength
        if (size > limit) throw invalidArtifact('工作流结果文件超过 512 MB。')
        yield chunk
      }
      if (!size) throw invalidArtifact('工作流结果文件为空。')
    }
    try { await pipeline(bounded(), createWriteStream(tmp, { flags: 'wx', mode: 0o600 })); await rename(tmp, dest) }
    finally { await rm(tmp, { force: true }) }
    return { id: file, kind: entry.type, mimeType:mime, src: 'media-desk/files/' + file, title: run.name + ' · ' + entry.key }
  }
}
