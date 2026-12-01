import { randomUUID } from 'node:crypto'
import { briefAutoDeliveryJobs, briefDeliveryExports, briefExportAsset, briefExportSelection, creativeBriefBatchView, directionRun, targetBatch } from './creative-brief-batch.js'
import { packageBriefDelivery } from './creative-brief-delivery.js'
import { creativeShotAsset } from './creative-quality.js'
import { readEditorExport } from './freecut-exports.js'
import { readExportSubtitle, sameExportSubtitle } from './freecut-subtitles.js'
import { newId } from './ops.js'
import { findTurnAnswer, inConversation, trimConversation } from './project-chat.js'
import { automaticVideoDeliverySource, usesRecordedCaptions } from './creativeRuns.js'
import { splitMixedPackage } from './image-set-intent.js'

const conflict = (message,status = 409)=>Object.assign(new Error(message),{status})
const inflight = job=>['submitting','rendering','saving'].includes(job.status)
const pending = job=>inflight(job) || ['reading','queued'].includes(job.status)
const automaticExportPaused = run=>[run?.campaign?.autoPackage,run?.mixedDelivery,run?.output?.variantPackage].some(job=>job?.status === 'paused')
const canPack = render=>render?.jobs.every(job=>job.status === 'completed') && !render.packageKey && !render.packageError
const revision = /^delivery\/[a-f0-9]{64}$/
const session = /^[a-f0-9-]{36}$/i
const errorText = error=>String(error?.message || error || 'FreeCut 未返回导出结果。').slice(0,400)
const markUnavailable = (delivery,selection,error)=>{
  const outputs = delivery.unavailableOutputs ||= {}
  outputs[selection.directionId] = {selection:selection.selection,error:errorText(error)}
}
export const briefRenderActive = render=>render?.jobs.some(job=>pending(job) || job.status === 'review') || canPack(render)
const visibleBatch = (state,root,batch)=>state.chat.some(row=>row.id === batch.id && row.role === 'assistant' &&
  inConversation(row,root.id,batch.threadId))
const visibleRun = (state,item,run)=>state.chat.some(row=>row.creativeRunId === run.id && row.role === 'assistant' &&
  inConversation(row,item.id,run.threadId))

function optionsFor(shortEdge,subtitleMode) {
  if (shortEdge !== undefined && ![720,1080].includes(shortEdge)) throw conflict('请选择剪辑稿尺寸、720p 或 1080p。',400)
  if (subtitleMode !== undefined && subtitleMode !== 'sidecar') throw conflict('字幕方式无效。',400)
  return {container:'mp4',range:'full',...(shortEdge && {shortEdge}),...(subtitleMode && {subtitleMode})}
}

function currentJobSource(state,batch,directionId) {
  const direction = batch.directions.find(row=>row.id === directionId)
  if (!direction) return
  const {item,run} = directionRun(state,batch,direction)
  const canvasId = run?.canvasId || item?.videoProject?.toonflow?.canvasId
  if (!item || run?.status !== 'completed' || !run.editGroupId || !canvasId) return
  return {item,run,canvasId}
}

function sameSource(state,batch,job) {
  const source = currentJobSource(state,batch,job.id)
  return source?.item.id === job.itemId && source.run.id === job.runId &&
    source.run.editGroupId === job.groupId && source.canvasId === job.canvasId ? source : undefined
}

function prepare(state,batch,directionIds,{shortEdge,subtitleMode}) {
  const options = optionsFor(shortEdge,subtitleMode)
  const previous = batch.renderBatch
  if (previous?.jobs.some(pending) || canPack(previous)) throw conflict('请先等这批导出或打包完成。')
  if (!Array.isArray(directionIds) || !directionIds.length || directionIds.length > batch.directions.length ||
      new Set(directionIds).size !== directionIds.length) throw conflict('请选择需要批量导出的方案。',400)
  const selected = new Set(directionIds)
  const jobs = batch.directions.filter(row=>selected.has(row.id)).map(direction=>{
    const source = currentJobSource(state,batch,direction.id)
    if (!source) throw conflict(`「${direction.title}」的原剪辑组尚未就绪，请等待完整成片。`)
    return {id:direction.id,title:source.item.title || direction.title,itemId:source.item.id,runId:source.run.id,
      canvasId:source.canvasId,groupId:source.run.editGroupId,status:'reading'}
  })
  if (jobs.length !== selected.size) throw conflict('所选方案不属于这组视频。',400)
  batch.renderBatch = {id:randomUUID(),version:1,options,jobs,createdAt:Date.now()}
}

export function briefRenderIntent(message) {
  const text = message.trim().replace(/^(?:(?:请|帮我|现在|给我)\s*)+/,'').replace(/[。！!]+$/,'')
  const label = '(?:这(?:一)?批|本批|当前批次|这部短剧|本剧|这套剧集)(?:的)?(?:全部|所有)?(?:成片|视频|分集|剧集)'
  const shape = '(?:\\s*(?:为|成)?\\s*(?:(720|1080)p\\s*)?MP4)?'
  const tail = '(?:[，,、]?\\s*(?:并|同时|然后|另)?\\s*(附(?:带|上)?\\s*(?:独立\\s*)?SRT\\s*字幕))?(?:[，,、]?\\s*(?:并|然后)\\s*打包)?'
  const match = new RegExp(`^(?:批量)?导出\\s*${label}${shape}${tail}$`,'i').exec(text) ||
    new RegExp(`^(?:把|将)\\s*${label}\\s*(?:批量)?导出${shape}${tail}$`,'i').exec(text)
  if (match) return {...(match[1] && {shortEdge:Number(match[1])}),...(match[2] && {subtitleMode:'sidecar'})}
}

export function videoDeliveryIntent(message) {
  if (/[？?]\s*$/.test(message) || /(?:不要|不用|不必|无需|别|暂不|先别|稍后再)\s*(?:自动|直接)?(?:导出|交付)/.test(message)) return
  const match = /(?:^|[，,、；;。\n]|并且?|然后|最后|再)\s*(?:(?:确认(?:一次)?|(?:生成|制作|成片)?完成)后\s*(?:再\s*)?)?(?:自动|直接)?(?:导出|交付)\s*(?:整条(?:成片|视频)|成片|视频)?\s*(?:为|成)?\s*(?:(360p|480p|540p|720p|1080p|1440p|2160p|4K)\s*)?MP4(?:\s*(?:成片|视频))?(?:\s*[，,、]?\s*(?:并|同时|另)?\s*(?:附带?|附上|及|和|与|\/|\+)\s*((?:独立\s*)?SRT(?:\s*字幕)?))?\s*[。！!]*$/i.exec(message)
  if (!match || !match.index) return
  const shortEdge = match[1]?.toLowerCase() === '4k' ? 2160 : Number.parseInt(match[1],10)
  return {message:message.slice(0,match.index).trim().replace(/[，,、；;。]+$/,''),
    options:{...optionsFor(undefined,match[2] ? 'sidecar' : undefined),...(shortEdge && {shortEdge})}}
}

const deferAutomaticDelivery = message => /[？?]|(?:不要|不用|不必|无需|别|暂不|先别|稍后再)\s*(?:(?:任何|继续|自动|直接|立即)\s*)*(?:导出|打包|交付)|(?:等|待)\s*(?:我|用户)[^，,。；;\n]{0,20}(?:再|后)\s*(?:自动)?(?:导出|打包|交付)/.test(message)

export function briefAutoDeliveryIntent(message) {
  if (deferAutomaticDelivery(message)) return
  if (/(?:只|仅)\s*(?:自动)?(?:导出|打包|交付)\s*第\s*[一二两三四五六七八九十\d]+\s*[集条]|(?:导出|打包|交付)\s*(?:只|仅)\s*第/.test(message)) {
    return {error:'这次自动交付会覆盖所确认的方案。请在批次卡选择要生成并交付的方案，或生成后手动选择要打包的成片。'}
  }
  const packageClause = /(?:[，,、；;。\s]+|并|再)(?:(?:并|然后|再|最后)\s*)?(?:(?:成片|制作|生成)?完成后\s*(?:再\s*)?)?(?:自动\s*)?打包(?:交付|成\s*(?:一份|一个)?\s*ZIP(?:压缩包)?)?(?:给我)?[。！!\s]*$/i.exec(message)
  const request = packageClause ? message.slice(0,packageClause.index).trimEnd() : message
  const normalized = request.replace(/([，,、；;。\n]\s*)(?:(?:把|将)\s*)?(?:各[集条]|每[集条]|(?:全部|所有|本批|这批)(?:的)?(?:成片|分集|视频))\s*(?:统一\s*)?(?=(?:自动|直接)?(?:导出|交付))/g,'$1')
  const result = videoDeliveryIntent(normalized)
  if (result) return result
  if (/(?:导出|交付)[^，,。；;\n]{0,45}(?:MP4|MOV|WEBM|MKV|M4V|\d+p|4K|SRT)\b/i.test(request)) {
    return {error:'请用「导出为 720p MP4 并附带独立 SRT」指定批次交付格式。'}
  }
  if (packageClause && /交付|ZIP|自动|完成后/i.test(packageClause[0])) return {message:request,options:optionsFor()}
}

export function mixedAutoDeliveryIntent(message) {
  if (deferAutomaticDelivery(message)) return
  const split = splitMixedPackage(message)
  if (!split) return
  const brief = split.message.replace(/([，,、；;。\n]\s*)(?:成片|视频)?\s*输出(?=\s*(?:为|成|\d|MP4|MOV|WEBM|4K))/gi,'$1导出')
  const result = briefAutoDeliveryIntent(brief + '，完成后打包交付')
  if (result?.options && /(?:附带?|附上|带|独立|另附|提供)\s*(?:独立\s*)?SRT\b/i.test(brief)) result.options.subtitleMode = 'sidecar'
  return result
}

function renderSource(state,ref) {
  const root = state.items.find(row=>row.id === ref.rootId)
  if (ref.automatic) {
    const run = root?.creativeRuns?.find(row=>row.id === ref.runId)
    const job = run?.output?.job
    if (!job || !visibleRun(state,root,run)) return {}
    const source = automaticVideoDeliverySource(root,run)
    const valid = source?.groupId === job.groupId && source?.canvasId === job.canvasId && source?.revision === job.sourceRevision
    return {render:run.output,run,job,receiptItem:root,source:valid ? {item:root,run} : undefined}
  }
  const batch = root?.creativeBriefBatches?.find(row=>row.id === ref.batchId)
  const render = batch?.renderBatch?.id === ref.renderId ? batch.renderBatch : undefined
  const job = render?.jobs.find(row=>row.id === ref.jobId)
  return {render,job,batch,source:job && sameSource(state,batch,job)}
}

export class CreativeBriefRenders {
  constructor(store,canvas,exports,readExport=readEditorExport) {
    Object.assign(this,{store,canvas,exports,readExport})
    this.packages = new Set()
  }

  watch() {
    const scan = ()=>void this.store.read().then(state=>this.packReady(state)).catch(error=>console.error('恢复批次成片打包失败',error.message))
    this.timer = setInterval(scan,5000)
    this.timer.unref?.()
    scan()
  }

  stop() { clearInterval(this.timer) }

  async action(input) {
    const {action,renderId,version,directionId} = input
    if (action === 'packageCompletedAutoExports') return this.packageCompletedAutoExports(input)
    return this.store.mutate('更新批量成片导出',async state=>{
      const batch = targetBatch(state,input)
      if (action === 'retryAutoPackage' || action === 'adoptAutoExport') {
        const delivery = batch.autoDeliveries?.find(row=>row.id === renderId && row.version === version)
        if (!delivery) throw conflict('交付任务已更新，请在原批次卡查看状态。')
        if (action === 'adoptAutoExport') {
          const job = briefAutoDeliveryJobs(state,batch,delivery).find(row=>row.id === directionId)
          const file = job?.replacements?.find(row=>row.id === input.exportId && briefExportSelection(row) === input.selection)
          if (!file) throw conflict('成片版本或规格已变化，请从原方案重新选择。')
          if (await creativeShotAsset(this.store,file) !== (file.registeredAsset || file.fileCheck?.asset)) {
            throw conflict('所选成片文件已变化，请在 FreeCut 重新导出。')
          }
          await readExportSubtitle(this.store,file)
          const entry = delivery.entries.find(row=>row.directionId === directionId)
          entry.replacement = {exportId:file.id,selection:briefExportSelection(file)}
          if (delivery.unavailableOutputs) {
            delete delivery.unavailableOutputs[directionId]
            if (!Object.keys(delivery.unavailableOutputs).length) delete delivery.unavailableOutputs
          }
          Object.assign(delivery,{packageError:undefined,packageKey:undefined,rebuilding:undefined})
          delivery.version++
        } else {
          if (delivery.rebuilding) throw conflict('正在重建原交付包。')
          const jobs = briefAutoDeliveryJobs(state,batch,{...delivery,unavailableOutputs:undefined})
          if ((!delivery.packageError && !delivery.packageKey && !delivery.unavailableOutputs) || !jobs.every(job=>job.selection)) {
            throw conflict('交付任务已更新，请在原批次卡查看状态。')
          }
          Object.assign(delivery,{packageError:undefined,unavailableOutputs:undefined,rebuilding:true,version:version + 1})
        }
        return creativeBriefBatchView(state,batch)
      }
      const current = batch.renderBatch
      if (current?.id !== renderId || current?.version !== version) throw conflict('批量导出状态已更新，请查看最新批次。')
      if (action === 'prepare') prepare(state,batch,input.directionIds,input)
      else if (action === 'confirm') {
        if (!current || current.jobs.some(job=>job.status === 'reading') || !current.jobs.some(job=>job.status === 'review')) {
          throw conflict('请先等 FreeCut 读取所选剪辑稿。')
        }
        for (const job of current.jobs.filter(row=>row.status === 'review')) {
          if (!sameSource(state,batch,job)) throw conflict(`「${job.title}」的原剪辑组已变化，请重新准备批次。`)
          Object.assign(job,{status:'queued',requestId:randomUUID(),error:undefined})
        }
        current.version++
      } else if (action === 'retry') {
        const job = current?.jobs.find(row=>row.id === directionId && row.status === 'failed')
        if (!job) throw conflict('请在原批次卡选择一个失败的导出。')
        if (!sameSource(state,batch,job)) throw conflict('原剪辑组已变化，请重新准备批次。')
        Object.assign(job,{status:'reading',error:undefined,retryAt:undefined,
          ...(job.receiptRejected && {requestId:undefined,receiptRejected:undefined})})
        current.version++
      } else if (action === 'cancel' && current?.jobs.some(job=>['reading','review','queued'].includes(job.status))) {
        for (const job of current.jobs.filter(job=>['reading','review','queued'].includes(job.status))) job.status = 'cancelled'
        current.version++
      } else if (action === 'retryPackage' && current?.packageError && current.jobs.every(job=>job.status === 'completed')) {
        current.packageError = undefined
        current.version++
      } else throw conflict('无效的批次导出操作。',400)
      return creativeBriefBatchView(state,batch)
    },{undoable:false})
  }

  async packageCompletedAutoExports(input) {
    const {renderId,version,selections:picks} = input
    const state = await this.store.read()
    const batch = targetBatch(state,input)
    const delivery = batch.autoDeliveries?.find(row=>row.id === renderId && row.version === version)
    if (!delivery) throw conflict('交付任务已更新，请在原批次卡查看状态。')
    if (!Array.isArray(picks) || !picks.length || picks.length >= delivery.entries.length ||
        picks.some(pick=>typeof pick?.directionId !== 'string' || typeof pick.selection !== 'string' || !/^[a-f\d]{64}$/.test(pick.selection))) {
      throw conflict('请选择本批中已完成的部分方案。',400)
    }
    const selected = new Map(picks.map(row=>[row.directionId,row.selection]))
    if (selected.size !== picks.length) throw conflict('请勿重复选择要交付的方案。',400)
    const source = (workspace,group,record)=>briefAutoDeliveryJobs(workspace,group,record)
      .filter(row=>selected.has(row.id)).map(row=>row.selection?.selection === selected.get(row.id) ? row.selection : undefined)
    const selections = source(state,batch,delivery)
    if (selections.length !== selected.size || selections.some(row=>!row)) throw conflict('所选成片已变化，请核对原批次。')
    let view
    try {
      await packageBriefDelivery(this.store,{...input,selections},{onPackage:(draft,archive,current)=>{
        const active = current.autoDeliveries?.find(row=>row.id === renderId)
        if (!active || JSON.stringify(source(draft,current,active)) !== JSON.stringify(selections)) {
          throw conflict('所选成片已变化，请核对原批次。')
        }
        const keys = active.partialPackageKeys ||= []
        if (!keys.includes(archive.key)) keys.push(archive.key)
        view = creativeBriefBatchView(draft,current)
      }})
    } catch (error) {
      const failed = selections.find(row=>row.directionId === error.directionId)
      if (failed) await this.store.mutate('记录部分成片文件问题',draft=>{
        const current = targetBatch(draft,input)
        const active = current.autoDeliveries?.find(row=>row.id === renderId)
        const job = active && briefAutoDeliveryJobs(draft,current,active).find(row=>row.id === failed.directionId)
        if (job?.selection?.selection === failed.selection) {
          markUnavailable(active,failed,error)
          active.version++
        }
      },{undoable:false}).catch(()=>{})
      throw error
    }
    return view
  }

  async fromChat(body,options,signal) {
    const {focusId:itemId,threadId='main',turnId,canvasId,message} = body
    return this.store.mutate('记录批次导出请求',state=>{
      signal?.throwIfAborted()
      const existing = findTurnAnswer(state.chat,itemId,turnId,threadId)
      if (existing) return {state,answer:existing}
      const root = state.items.find(row=>row.id === itemId)
      const sameThread = (root?.creativeBriefBatches || []).filter(row=>row.threadId === threadId &&
        (!row.canvasId || row.canvasId === (canvasId || root.videoProject?.toonflow?.canvasId)) &&
        state.chat.some(entry=>entry.id === row.id && entry.role === 'assistant' && inConversation(entry,itemId,threadId)))
      if (sameThread.length !== 1) throw conflict(sameThread.length ? '请在需要导出的批次卡选择对应方案。' : '当前对话没有可导出的批次。')
      const batch = sameThread[0]
      if (briefRenderActive(batch.renderBatch)) {
        throw conflict('请在原批次卡查看导出预览或进度。')
      }
      prepare(state,batch,batch.directions.map(row=>row.id),options)
      const scope = {itemId,threadId,turnId,at:new Date().toISOString()}
      const answer = {...scope,id:newId('c'),role:'assistant',text:'正在读取本批各项目的 FreeCut 主时间线。请在原方案卡核对后确认批量导出。'}
      state.chat.push({...scope,id:newId('c'),role:'user',text:message},answer)
      state.chat = trimConversation(state.chat,answer)
      return {state,answer}
    },{undoable:false})
  }

  candidates(state) {
    const automatic = state.items.flatMap(item=>(item.creativeRuns || []).flatMap(run=>{
      const job = run.output?.job
      if (!job || !pending(job) || !visibleRun(state,item,run)) return []
      if (automaticExportPaused(run) && !inflight(job)) return []
      const ref = {id:item.id,rootId:item.id,runId:run.id,canvasId:job.canvasId,connectionId:job.connectionId,automatic:true,
        rendering:true,inflight:inflight(job),retryAt:job.retryAt,checkingReceipt:job.checkingReceipt}
      return [{...ref,valid:Boolean(renderSource(state,ref).source)}]
    }))
    return automatic.concat(state.items.flatMap(root=>(root.creativeBriefBatches || []).flatMap(batch=>{
      const render = batch.renderBatch
      if (!render || !visibleBatch(state,root,batch)) return []
      const busy = render.jobs.find(inflight)
      if (busy?.checkingReceipt && busy.retryAt > Date.now()) return []
      const job = busy || render.jobs.find(row=>pending(row) && !(row.retryAt > Date.now()))
      return job ? [{id:job.itemId,canvasId:job.canvasId,batchId:batch.id,rootId:root.id,renderId:render.id,jobId:job.id,
        rendering:true,inflight:inflight(job),valid:Boolean(sameSource(state,batch,job))}] : []
    })))
  }

  async update(ref,job,patch,{exactReceipt=false} = {}) {
    return this.store.mutate('写入批量成片导出进度',state=>{
      const {render,job:entry,run,source} = renderSource(state,ref)
      if (!entry || entry.status !== job.status || entry.requestId !== job.requestId || entry.revision !== job.revision ||
          ref.automatic && !source && !exactReceipt && patch.status !== 'failed') return false
      if (patch.status === 'submitting' && automaticExportPaused(run)) return false
      Object.assign(entry,{error:undefined,retryAt:undefined},patch)
      if (run) {
        run.version++
        run.updatedAt = Date.now()
      } else if (['reading','review','completed','failed'].includes(patch.status) && patch.status !== job.status) render.version++
      return true
    },{undoable:false})
  }

  async step(ref,target,{reconnect = false} = {}) {
    const state = await this.store.read()
    const {batch,render,source,receiptItem,run:automaticRun,job:stored} = renderSource(state,ref)
    let job = stored
    if (!job || !pending(job) || job.retryAt > Date.now()) return false
    if (automaticExportPaused(automaticRun) && !inflight(job)) return false
    let editorTarget = job.connectionId && {connectionId:job.connectionId,canvasId:job.canvasId,directory:job.editorDirectory}
    let editorSession = job.sessionId
    let releaseEditor = false
    const binding = ()=>({id:job.requestId,canvasId:job.canvasId,editorId:job.groupId,revision:job.revision,
      ...(render.options.subtitleMode && {subtitleMode:render.options.subtitleMode})})
    const readReceipt = async ()=>{
      const item = source?.item || receiptItem
      if (!item || !job.requestId || !revision.test(job.revision || '')) return false
      const pinned = await this.readExport(this.store,item,binding())
      if (!pinned) return false
      releaseEditor = true
      await this.exports.refresh(item,true)
      const latest = await this.store.read()
      const run = automaticRun ? renderSource(latest,ref).run : directionRun(latest,batch,batch.directions.find(row=>row.id===job.id)).run
      const file = briefDeliveryExports(run).find(file=>file.id===job.requestId && file.revision===job.revision)
      if (!file) {
        const receipt = run?.exports?.find(file=>file.id===job.requestId)
        if (!receipt) {
          await this.update(ref,job,{status:'saving',checkingReceipt:true,retryAt:Date.now()+6000,error:'成片已保存，等待文件检查。'},{exactReceipt:true})
          return true
        }
        if (receipt.checked === 'unavailable') {
          await this.update(ref,job,{status:'saving',checkingReceipt:true,retryAt:Math.max(Date.now() + 6000,(receipt.checkedAt || 0) + 60_000),
            error:'成片已保存，等待重新检查文件。'},{exactReceipt:true})
        } else await this.update(ref,job,{status:'failed',receiptRejected:true,error:receipt.error || '成片未通过文件检查。'})
      } else if (file.src !== pinned.src || !sameExportSubtitle(file.subtitle,pinned.subtitle)) {
        await this.update(ref,job,{status:'failed',receiptRejected:true,error:'原成片或 SRT 字幕与登记的版本不符。'})
      } else if (usesRecordedCaptions(automaticRun) && render.options.subtitleMode === 'sidecar' && !file.subtitle) {
        await this.update(ref,job,{status:'failed',receiptRejected:true,revision:undefined,error:'导出没有包含已确认的旁白 SRT，请在 FreeCut 核对原字幕轨。'})
      } else if (file.width !== job.width || file.height !== job.height || Math.abs(file.fps - job.fps) > 0.03 || !Number.isFinite(file.fps)) {
        await this.update(ref,job,{status:'failed',receiptRejected:true,error:'导出文件的尺寸或帧率与确认的规格不一致。'})
      } else await this.update(ref,job,{status:'completed',fileId:file.id,progress:100,...(ref.automatic && {receiptAsset:briefExportAsset(file)}),
        ...(file.subtitle !== undefined && {hasSubtitles:Boolean(file.subtitle)})},{exactReceipt:true})
      return true
    }
    const call = async (args,sessionId)=> (await this.canvas.call('groupTimeline',{groupId:job.groupId,
      ...(sessionId && {sessionId}),...(ref.automatic && {background:true}),...args},target,{signal:AbortSignal.timeout(16_000)}))?.details
    try {
      if ((job.status !== 'queued' || ref.automatic) && await readReceipt()) return true
      if (!source) {
        releaseEditor = true
        await this.update(ref,job,ref.automatic ? {status:'failed',requiresEditor:true,
          error:'原剪辑组或镜头版本已变化。请打开 FreeCut 核对后导出。'}
          : {status:'failed',error:'原项目或剪辑组已变化，请重新准备批次。'})
        return true
      }
      if (!target) return false
      const control = await call({action:'read',...(ref.automatic && {sourceKeys:job.sourceKeys,
        ...(job.sourceFingerprint && {sourceFingerprint:job.sourceFingerprint})})})
      editorTarget = target
      editorSession = control?.sessionId
      if (ref.automatic && control?.sourceChanged) {
        releaseEditor = true
        await this.update(ref,job,{status:'failed',requiresEditor:true,error:errorText(control.message)})
        return true
      }
      if (control?.message) {
        releaseEditor = !control.ready && !control.exporting
        if (ref.automatic || inflight(job)) {
          await this.update(ref,job,{error:errorText(control.message),retryAt:Date.now()+6000})
          return !ref.automatic && !control.ready && !control.exporting
        }
        await this.update(ref,job,{status:'failed',error:errorText(control.message)})
        return true
      }
      if ((!control?.ready || control.closing) && !control?.exporting || !session.test(control?.sessionId || '')) return false
      const {sessionId} = control
      if (ref.automatic && !inflight(job) &&
          JSON.stringify(control.clips?.map(row=>row.key)) !== JSON.stringify(job.sourceKeys)) {
        releaseEditor = true
        await this.update(ref,job,{retryAt:Date.now()+5000,
          error:'FreeCut 仍在显示旧剪辑稿。返回画布后，会重新打开完整剪辑组导出。'})
        return false
      }
      if (job.status === 'reading') {
        const [row] = (await call({action:'readDeliverySequences',sequenceIds:['batch'],exportOptions:render.options},sessionId))?.sequences || []
        if (!row || row.id !== 'batch' || row.error || !revision.test(row.revision) || !Number.isSafeInteger(row.width) ||
            !Number.isSafeInteger(row.height) || row.width < 1 || row.height < 1 || !(Number.isFinite(row.fps) && row.fps > 0)) {
          releaseEditor = true
          await this.update(ref,job,{status:'failed',error:errorText(row?.error || '无法读取 FreeCut 交付时间线。')})
        } else if (ref.automatic && row.batchMediaMatch !== true) {
          releaseEditor = true
          await this.update(ref,job,{status:'failed',requiresEditor:true,
            error:automaticRun.mixedDelivery ? '剪辑稿的实际素材与本批镜头不一致。请在 FreeCut 核对原镜头后重试自动导出。'
              : '剪辑稿的实际素材与本批镜头不一致。请在 FreeCut 核对后导出，再选择成片打包。'})
        } else if (usesRecordedCaptions(automaticRun) && row.voiceCaptionMatch !== true) {
          releaseEditor = true
          await this.update(ref,job,{status:'failed',
            error:'交付序列没有可见的旁白字幕。请在 FreeCut 核对字幕轨和导出范围。'})
        } else {
          await this.update(ref,job,{status:ref.automatic ? 'queued' : 'review',revision:row.revision,width:row.width,height:row.height,fps:row.fps,
            sequenceName:row.name,duration:row.duration,requestId:ref.automatic ? job.requestId : undefined,progress:undefined,
            ...(ref.automatic && {connectionId:target.connectionId,sessionId,editorDirectory:target.directory}),
            ...(!ref.automatic && job.error && {error:job.error})})
          return !ref.automatic
        }
        return true
      }
      let read
      if (job.status === 'queued') {
        const binding = ref.automatic ? {connectionId:target.connectionId,sessionId,editorDirectory:target.directory} : {}
        if (control.exporting || !await this.update(ref,job,{status:'submitting',...binding})) return false
        job = {...job,status:'submitting'}
        read = await call({action:'startAgentExport',requestId:job.requestId,revision:job.revision,
          sequenceId:'batch',exportOptions:render.options},sessionId)
      } else read = await call({action:'agentExportStatus',requestId:job.requestId,revision:job.revision},sessionId)
      if (read?.revision !== job.revision) throw new Error('FreeCut 未返回对应版本的导出状态。')
      if (read.status === 'completed') {
        if (await readReceipt()) return true
        throw new Error('正在等 FreeCut 保存对应成片。')
      }
      if (read.status === 'changed') {
        releaseEditor = true
        await this.update(ref,job,ref.automatic ? {status:'failed',requiresEditor:true,error:'剪辑稿已更新。请打开 FreeCut 核对后导出。'}
          : {status:'reading',requestId:undefined,error:'剪辑稿已更新，请核对新版本后重新确认。'})
        return true
      }
      if (read.status === 'missing' || read.status === 'failed') {
        if (await readReceipt()) return true
        const editor = `${target.connectionId}/${sessionId}`
        const canRestart = job.connectionId === target.connectionId || reconnect
        if (ref.automatic && read.status === 'missing' && canRestart && job.retriedEditor !== editor) {
          await this.update(ref,job,{status:'queued',retriedEditor:editor,connectionId:undefined,sessionId:undefined,progress:undefined})
          return false
        }
        releaseEditor = true
        await this.update(ref,job,{status:'failed',error:errorText(read.error || '原导出已中断，可单独重试此方案。')})
        return true
      }
      if (!['rendering','saving'].includes(read.status)) throw new Error('FreeCut 未返回有效的导出进度。')
      const progress = Number.isFinite(read.progress) ? Math.max(0,Math.min(100,Math.round(read.progress))) : job.progress
      if (job.status !== read.status || job.progress !== progress || job.error) await this.update(ref,job,{status:read.status,progress})
    } catch (error) {
      if (error.code === 'FREECUT_SUBTITLE_INVALID') {
        releaseEditor = true
        await this.update(ref,job,{status:'failed',receiptRejected:true,error:errorText(error)})
        return true
      }
      await this.update(ref,job,{error:errorText(error),retryAt:Date.now()+6000})
    } finally {
      if (ref.automatic && releaseEditor && editorTarget && session.test(editorSession || '')) {
        await this.canvas.call('groupTimeline',{groupId:job.groupId,action:'closeBackground',sessionId:editorSession},editorTarget,
          {signal:AbortSignal.timeout(2000)}).catch(()=>{})
      }
    }
    return false
  }

  packReady(state) {
    for (const root of state.items) for (const batch of root.creativeBriefBatches || []) {
      if (!visibleBatch(state,root,batch)) continue
      const render = batch.renderBatch
      if (canPack(render) && !this.packages.has(render.id)) {
        this.packages.add(render.id)
        void this.pack(root,batch,render,state).finally(()=>this.packages.delete(render.id))
      }
      for (const delivery of batch.autoDeliveries || []) {
        if (delivery.packageKey && !delivery.rebuilding || delivery.packageError || this.packages.has(delivery.id)) continue
        const selections = briefAutoDeliveryJobs(state,batch,delivery).map(row=>row.selection)
        if (!selections.length || selections.some(row=>!row)) continue
        this.packages.add(delivery.id)
        void this.packAutomatic(root,batch,delivery,selections).finally(()=>this.packages.delete(delivery.id))
      }
    }
  }

  async packAutomatic(root,batch,delivery,selections) {
    const matches = current=>current.autoDeliveries?.find(row=>row.id === delivery.id && row.version === delivery.version && (!row.packageKey || row.rebuilding))
    const matchesSelections = (state,current,active)=>JSON.stringify(briefAutoDeliveryJobs(state,current,active).map(job=>job.selection)) === JSON.stringify(selections)
    try {
      await packageBriefDelivery(this.store,{itemId:root.id,batchId:batch.id,threadId:batch.threadId,canvasId:batch.canvasId,selections},{
        onPackage:(state,archive,current)=>{
          const active = matches(current)
          if (!active || !matchesSelections(state,current,active)) {
            throw conflict('本批确认的成片已变化，请在原批次查看交付记录。')
          }
          Object.assign(active,{packageKey:archive.key,rebuilding:undefined,version:active.version + 1})
        },
      })
    } catch (error) {
      await this.store.mutate('记录批次自动交付失败',state=>{
        const current = state.items.find(row=>row.id === root.id)?.creativeBriefBatches?.find(row=>row.id === batch.id)
        const active = current && matches(current)
        if (active && matchesSelections(state,current,active)) {
          const source = selections.find(row=>row.directionId === error.directionId)
          if (source) markUnavailable(active,source,error)
          Object.assign(active,{packageError:errorText(error),rebuilding:undefined,version:active.version + 1})
        }
      },{undoable:false}).catch(()=>{})
    }
  }

  async pack(root,batch,render,state) {
    try {
      const selections = render.jobs.map(job=>{
        const source = sameSource(state,batch,job)
        const file = briefDeliveryExports(source?.run).find(row=>row.id === job.fileId && row.revision === job.revision)
        if (!file) throw conflict(`「${job.title}」的成片文件已变化，请在批次卡重新选择交付版本。`)
        return {directionId:job.id,exportId:file.id,selection:briefExportSelection(file)}
      })
      await packageBriefDelivery(this.store,{itemId:root.id,batchId:batch.id,threadId:batch.threadId,canvasId:batch.canvasId,selections},{
        onPackage:(_state,archive,current)=>{
          if (current.renderBatch?.id !== render.id) throw conflict('批次已更新，请查看原交付包。')
          current.renderBatch.packageKey = archive.key
          current.renderBatch.version++
        },
      })
    } catch (error) {
      await this.store.mutate('保存批次打包结果',draft=>{
        const current = draft.items.find(row=>row.id===root.id)?.creativeBriefBatches?.find(row=>row.id===batch.id)?.renderBatch
        if (current?.id !== render.id || current.packageKey) return
        current.packageError = errorText(error)
        current.version++
      },{undoable:false}).catch(()=>{})
    }
  }
}
