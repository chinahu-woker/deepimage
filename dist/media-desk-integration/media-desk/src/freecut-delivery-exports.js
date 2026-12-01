import { randomUUID } from 'node:crypto'
import { inConversation } from './project-chat.js'
import { readEditorExport } from './freecut-exports.js'

const uuid = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i
const revision = /^delivery\/[a-f\d]{64}$/
const active = job => ['queued','submitting','rendering','saving'].includes(job.status)
const canPrepare = batch => !batch.jobs.some(job=>job.requestId || job.priorExport || job.retryReview)
const conflict = (message,status=409) => Object.assign(new Error(message),{status})
const initialOptions = {container:'mp4',range:'full'}
const label = (value,fallback) => typeof value === 'string' && value.trim() ? value.trim().slice(0,500) : fallback

function exportOptions(input = {},single = false) {
  const {container,range,shortEdge,fps,subtitleMode} = input || {}
  if (container && container !== 'mp4' || range && range !== 'full' && !(single && range === 'marked') ||
      shortEdge !== undefined && ![360,480,540,720,1080,1440,2160].includes(shortEdge) ||
      fps !== undefined && (!(fps >= 1 && fps <= 120) || typeof fps !== 'number') ||
      subtitleMode !== undefined && subtitleMode !== 'sidecar') {
    throw conflict('交付版本可整条导出为 MP4。请检查分辨率和帧率。',400)
  }
  return {...initialOptions,...(range && {range}),...(shortEdge && {shortEdge}),...(fps && {fps}),...(subtitleMode && {subtitleMode})}
}

function ownerDraft(state,itemId,threadId,messageId) {
  const row = state.chat.find(row=>row.role === 'assistant' && row.id === messageId && inConversation(row,itemId,threadId))
  const item = state.items.find(row=>row.id === itemId)
  const single = row?.freeCutExportJob
  if (single && uuid.test(single.requestId)) {
    const batch = item?.freeCutDeliveryExports?.[single.requestId]
    if (!batch?.single || batch.groupId !== single.groupId || batch.canvasId !== single.canvasId || batch.jobs.length !== 1) {
      throw conflict('找不到原成片导出任务。',404)
    }
    return {item,draft:single,variants:batch.jobs,batch}
  }
  const draft = row?.timelineDraft
  const variants = draft?.edits?.[0]?.variants
  if (!item || draft?.status !== 'applied' || draft.edits?.[0]?.op !== 'deliveryVariants' ||
      !uuid.test(draft.requestId) || !Array.isArray(variants) || !variants.length || variants.length > 4) {
    throw conflict('请打开这批交付版本所在的原对话。',404)
  }
  return {item,draft,variants,batch:item.freeCutDeliveryExports?.[draft.requestId]}
}

function view(batch,workerId) {
  if (!batch) return
  const requiresResume = batch.worker !== workerId && batch.jobs.some(active)
  const waiting = requiresResume ? '请在原 FreeCut 剪辑组继续导出。' : batch.waiting
  return {id:batch.id,version:batch.version,progressVersion:batch.progressVersion || 0,options:batch.options,waiting,
    ...(requiresResume && {requiresResume}),
    canPrepare:!batch.single && canPrepare(batch),
    jobs:batch.jobs.map(({id,name,width,height,fps,status,error,file,progress,retryReview,options})=>
      ({id,name,width,height,fps,status,error,file,progress,retryReview,options}))}
}

const jobShape = (row,id,name) => row?.id === id && revision.test(row.revision) && Number.isSafeInteger(row.width) && row.width > 0 &&
  Number.isSafeInteger(row.height) && row.height > 0 && Number.isFinite(row.fps) && row.fps > 0
  ? {id,name:label(row.name,name),width:row.width,height:row.height,fps:row.fps,revision:row.revision,status:'review'}
  : {id,name:label(row?.name,name),status:'failed',error:label(row?.error,'无法读取交付序列。请在 FreeCut 核对。')}
const receiptBinding = (batch,job) => ({id:job.requestId,canvasId:batch.canvasId,editorId:batch.groupId,revision:job.revision,
  ...((job.options || batch.options).subtitleMode && {subtitleMode:'sidecar'})})
const readyToCheck = batch => (!batch.waiting || batch.retryAfter <= Date.now()) && batch.jobs.some(active)

export class FreeCutDeliveryExports {
  constructor(store,canvas,readExport=readEditorExport) {
    Object.assign(this,{store,canvas,readExport})
    this.workerId = randomUUID()
    this.workers = new Set()
    this.receiptChecks = new Map()
  }

  list(item,chat) {
    return Object.fromEntries((chat || []).flatMap(row=>{
      const batch = item?.freeCutDeliveryExports?.[row.freeCutExportJob?.requestId || row.timelineDraft?.requestId]
      return batch ? [[row.id,view(batch,this.workerId)]] : []
    }))
  }

  async editor(itemId,canvasId,connectionId,sessionId,groupId) {
    const target = await this.canvas.canvasTarget(itemId,canvasId,AbortSignal.timeout(9000),connectionId)
    const call = async args => (await this.canvas.call('groupTimeline',{groupId,sessionId,...args},target,{signal:AbortSignal.timeout(16_000)}))?.details
    return call
  }

  async prepareSingle({itemId,canvasId,groupId,connectionId,sessionId,requestId,activeRevision,sequenceId,options}) {
    const id = sequenceId === null ? 'main' : sequenceId
    if (!uuid.test(requestId) || !uuid.test(sessionId) || typeof id !== 'string' || !/^[a-z\d_-]{1,180}$/i.test(id) || id === 'batch' ||
        typeof activeRevision !== 'string' || !activeRevision) throw conflict('无法确认发消息时的 FreeCut 序列。',400)
    const normalized = exportOptions(options,true)
    const call = await this.editor(itemId,canvasId,connectionId,sessionId,groupId)
    const result = await call({action:'readDeliverySequences',sequenceIds:[id],revision:activeRevision,exportOptions:normalized})
    const job = jobShape(result?.sequences?.[0],id,'当前序列')
    if (job.status !== 'review') throw conflict(job.error)
    return {id:requestId,single:true,groupId,canvasId,connectionId,sessionId,options:normalized,
      jobs:[{...job,status:'queued',requestId}],worker:this.workerId,version:1}
  }

  async prepareFromChat({itemId,threadId,canvasId,groupId,connectionId,sessionId,options}) {
    const state = await this.store.read()
    const message = state.chat.findLast(row => row.role === 'assistant' && inConversation(row,itemId,threadId) &&
      row.timelineDraft?.status === 'applied' && row.timelineDraft.canvasId === canvasId &&
      row.timelineDraft.groupId === groupId && row.timelineDraft.edits?.[0]?.op === 'deliveryVariants')
    if (!message) return '请先在当前对话将交付版本保存为独立序列。'
    const normalized = exportOptions(options)
    const {batch} = ownerDraft(state,itemId,threadId,message.id)
    if (batch && !canPrepare(batch)) return '请在原交付版本卡查看这批导出的进度和成片。'
    if (!batch || JSON.stringify(batch.options) !== JSON.stringify(normalized)) {
      await this.action({itemId,threadId,messageId:message.id,connectionId,sessionId,action:'prepare',options:normalized,version:batch?.version})
    }
    return '批量导出预览已准备。请在交付版本卡核对规格后确认。'
  }

  async action(input) {
    const {itemId,threadId,messageId,action,connectionId,sessionId,version,sequenceId} = input
    if (!['prepare','confirm','retry','resume'].includes(action) || typeof itemId !== 'string' || !itemId ||
        typeof messageId !== 'string' || !messageId || threadId !== undefined && typeof threadId !== 'string' ||
        typeof sessionId !== 'string' || !uuid.test(sessionId) ||
        typeof connectionId !== 'string' || !/^[a-z\d-]{1,128}$/i.test(connectionId)) throw conflict('批量导出操作无效。',400)
    const state = await this.store.read()
    const {item,draft,variants,batch} = ownerDraft(state,itemId,threadId,messageId)
    if (action !== 'prepare' && !batch) throw conflict('请先准备这批交付版本的导出。')
    if (batch && version !== batch.version) throw conflict('导出预览已更新，请查看当前版本。')
    if (action === 'prepare' && batch && (batch.single || !canPrepare(batch))) throw conflict('请在原导出卡查看进度。')
    if ((action === 'confirm' || action === 'retry') && batch.jobs.some(active) &&
        (batch.worker !== this.workerId || batch.connectionId !== connectionId || batch.sessionId !== sessionId)) {
      throw conflict('请先在原 FreeCut 剪辑组继续这批导出。')
    }
    const ids = batch?.single ? batch.jobs.map(job=>job.id) : variants.map((_,index)=>`workbench-delivery-${draft.requestId}-${index + 1}`)
    const selected = action === 'retry' ? batch.jobs.filter(job=>job.id === sequenceId && job.status === 'failed')
      : action === 'confirm' ? batch.jobs.filter(job=>job.status === 'review' &&
        (sequenceId ? job.retryReview && job.id === sequenceId : !job.retryReview)) : []
    if (['retry','confirm'].includes(action) && !selected.length) throw conflict('没有待确认的版本。请查看当前导出进度。')
    if (action === 'resume' && !view(batch,this.workerId).waiting) return view(batch,this.workerId)
    const before = selected[0]
    const options = action === 'prepare' ? exportOptions(input.options) : action === 'retry' && input.options
      ? exportOptions({... (before.options || batch.options),...input.options},batch.single) : before?.options || batch.options
    const call = await this.editor(item.id,draft.canvasId,connectionId,sessionId,draft.groupId)
    const checking = action === 'prepare' ? ids : selected.map(job=>job.id)
    const recovering = action === 'retry' ? before.priorExport || before : before?.retryReview ? before.priorExport : undefined
    const receipt = recovering?.requestId ? await this.readExport(this.store,item,receiptBinding(batch,recovering)).catch(error=>{
      if (error.code !== 'FREECUT_SUBTITLE_INVALID') throw error
    }) : undefined
    let checked = []
    if (receipt) {
      checked = [{...before,...recovering,priorExport:undefined,retryReview:undefined,status:'completed',error:undefined,progress:100,file:receipt}]
    } else if (checking.length) {
      const {sequences} = await call({action:'readDeliverySequences',sequenceIds:checking,exportOptions:options}) || {}
      if (!Array.isArray(sequences) || sequences.length !== checking.length) throw conflict('FreeCut 未返回这批交付序列。')
      checked = checking.map(id=>jobShape(sequences.find(row=>row.id === id),id,variants[ids.indexOf(id)].name))
    } else {
      const status = await call({action:'inspectTimeline'})
      if (!status?.revision) throw conflict('请打开原 FreeCut 剪辑组后继续。')
    }
    const result = await this.store.mutate('更新 FreeCut 批量导出',current=>{
      const currentDraft = ownerDraft(current,itemId,threadId,messageId)
      const list = currentDraft.item.freeCutDeliveryExports ||= {}
      const prior = list[draft.requestId]
      if (prior?.version !== batch?.version) throw conflict('导出预览已更新，请查看当前版本。')
      const binding = {connectionId,sessionId,worker:this.workerId}
      if (action === 'prepare') {
        list[draft.requestId] = {id:draft.requestId,groupId:draft.groupId,canvasId:draft.canvasId,options,
          jobs:checked,...binding,version:(prior?.version || 0) + 1}
      } else {
        Object.assign(prior,binding,{waiting:undefined,retryAfter:undefined,version:prior.version + 1})
        for (const row of checked) {
          const index = prior.jobs.findIndex(job=>job.id === row.id)
          if (action === 'retry' && prior.jobs[index]?.status !== 'failed' || action === 'confirm' && prior.jobs[index]?.status !== 'review') {
            throw conflict('导出状态已更新，请查看当前版本。')
          }
          const former = prior.jobs[index]
          if (row.status === 'completed') {
            prior.jobs[index] = row
            continue
          }
          if (action === 'retry' || former.retryReview) {
            const {requestId,revision,width,height,fps,options:formerOptions} = former
            Object.assign(row,{options,retryReview:row.status === 'review',priorExport:former.priorExport ||
              (requestId && {requestId,revision,width,height,fps,options:formerOptions || prior.options})})
          }
          const confirmed = action === 'confirm' && row.status === 'review' && row.revision === former.revision
          prior.jobs[index] = confirmed ? {...row,status:'queued',retryReview:undefined,priorExport:undefined,requestId:randomUUID()} : row
          if (action === 'confirm' && row.status === 'review' && !confirmed) row.error = '此序列已更新，请核对后再确认。'
        }
      }
      return view(list[draft.requestId],this.workerId)
    },{undoable:false})
    this.wake(itemId)
    return result
  }

  watch() {
    const scan = async () => {
      for (const item of (await this.store.read()).items) {
        if (Object.values(item.freeCutDeliveryExports || {}).some(batch=>
          batch.worker === this.workerId ? readyToCheck(batch) : this.interruptedSingle(batch))) this.wake(item.id)
      }
    }
    this.timer = setInterval(()=>void scan().catch(()=>{}),1800)
    this.timer.unref?.()
    void scan().catch(()=>{})
  }

  stop() { this.closed = true; clearInterval(this.timer) }

  wake(itemId) {
    if (this.closed || this.workers.has(itemId)) return
    this.workers.add(itemId)
    void this.advance(itemId).catch(error=>console.error('更新批量导出失败：',error.message)).finally(()=>this.workers.delete(itemId))
  }

  async update(itemId,batch,job,patch) {
    return this.store.mutate('保存交付版本导出进度',state=>{
      const current = state.items.find(row=>row.id === itemId)?.freeCutDeliveryExports?.[batch.id]
      const entry = current?.jobs.find(row=>row.id === job.id && row.requestId === job.requestId && row.status === job.status)
      if (!entry || current.worker !== batch.worker || current.sessionId !== batch.sessionId || current.connectionId !== batch.connectionId) return false
      if (patch.waiting) Object.assign(current,{waiting:patch.waiting,retryAfter:Date.now()+12_000})
      else {
        Object.assign(current,{waiting:undefined,retryAfter:undefined})
        Object.assign(entry,patch)
      }
      current.progressVersion = (current.progressVersion || 0) + 1
      return true
    },{undoable:false})
  }

  interruptedSingle(batch) {
    const job = batch.jobs[0]
    return batch.single && batch.worker !== this.workerId && active(job) && job.status !== 'queued' &&
      (this.receiptChecks.get(batch.id) || 0) <= Date.now()
  }

  async advance(itemId) {
    const item = (await this.store.read()).items.find(row=>row.id === itemId)
    const batches = Object.values(item?.freeCutDeliveryExports || {})
    const batch = batches.find(row=>row.worker === this.workerId && readyToCheck(row))
    if (this.closed) return
    if (!batch) {
      const interrupted = batches.find(row=>this.interruptedSingle(row))
      if (!interrupted) return
      const [job] = interrupted.jobs
      this.receiptChecks.set(interrupted.id,Date.now()+12_000)
      const file = await this.readExport(this.store,item,receiptBinding(interrupted,job)).catch(()=>null)
      if (file) {
        await this.update(itemId,interrupted,job,{status:'completed',file,error:undefined,progress:100})
        this.receiptChecks.delete(interrupted.id)
      }
      return
    }
    let job = batch.jobs.find(row=>active(row) && row.status !== 'queued') || batch.jobs.find(active)
    const binding = receiptBinding(batch,job)
    const saved = () => this.readExport(this.store,item,binding)
    const complete = file => this.update(itemId,batch,job,{status:'completed',file,error:undefined,progress:100})
    try {
      if (job.status !== 'queued') {
        const file = await saved()
        if (file) return complete(file)
      }
      const call = await this.editor(itemId,batch.canvasId,batch.connectionId,batch.sessionId,batch.groupId)
      const args = {requestId:job.requestId,revision:job.revision}
      let reply
      if (job.status === 'queued') {
        if (this.closed || !await this.update(itemId,batch,job,{status:'submitting'})) return
        job = {...job,status:'submitting'}
        reply = await call({...args,action:'startAgentExport',sequenceId:job.id,exportOptions:job.options || batch.options})
      } else reply = await call({...args,action:'agentExportStatus'})
      if (reply?.revision !== job.revision) throw new Error('FreeCut 未返回对应版本的导出状态。')
      if (reply.status === 'completed') {
        const file = await saved()
        if (file) return complete(file)
        throw new Error('渲染已完成，原画布尚未返回对应的文件。')
      }
      if (['missing','changed','failed'].includes(reply.status)) {
        const file = await saved()
        if (file) return complete(file)
        return this.update(itemId,batch,job,{status:'failed',
          error:label(reply.error,reply.status === 'missing' ? '原渲染已中断，可以单独重试此版。' : '此版导出失败。')})
      }
      if (!['rendering','saving'].includes(reply.status)) throw new Error('FreeCut 未返回有效的导出进度。')
      const progress = Number.isFinite(reply.progress) ? Math.min(100,Math.max(0,Math.round(reply.progress))) : job.progress
      if (batch.waiting || job.status !== reply.status || job.progress !== progress) return this.update(itemId,batch,job,{status:reply.status,progress})
    } catch (error) {
      if (error.code === 'FREECUT_SUBTITLE_INVALID') return this.update(itemId,batch,job,{status:'failed',error:error.message})
      const file = await saved().catch(()=>null)
      if (file) return complete(file)
      return this.update(itemId,batch,job,{waiting:label(error.message,'请打开原 FreeCut 剪辑组后继续。')})
    }
  }
}
