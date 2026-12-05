import { createHash } from 'node:crypto'
import { realpath, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { sourceFileRevision } from './asset-library.js'
import { briefExportSelection } from './creative-brief-batch.js'
import { creativeVisualFileHash, deliveryPackageFile } from './creative-delivery-package.js'
import { creativeShotAsset } from './creative-quality.js'
import { numberedCreativeExports } from './creativeRuns.js'
import { readExportSubtitle } from './freecut-subtitles.js'
import { newId } from './ops.js'
import { findTurnAnswer, inConversation, trimConversation } from './project-chat.js'

const problem = (message,status=404)=>Object.assign(new Error(message),{status})
const hash = value=>createHash('sha256').update(JSON.stringify(value)).digest('hex')
const archiveKey = /^[a-f\d]{64}$/
const imageTypes = {png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif'}
const titleOf = (value,fallback)=>typeof value === 'string' && value.trim() ? value.trim().slice(0,180) : fallback
const when = value=>Number.isFinite(value) ? value : typeof value === 'string' ? Date.parse(value) || 0 : 0
const href = (route,params)=>'/media-desk/' + route + '?' + new URLSearchParams(params)

export function projectDeliveryScope(state,id) {
  const root = state.items.find(row=>row.id === id)
  if (!root) throw problem('找不到当前项目。')
  const children = new Map()
  for (const batch of root.creativeBriefBatches || []) for (const direction of batch.directions || []) {
    const child = direction.projectId && state.items.find(row=>row.id === direction.projectId &&
      row.creativeBatchSource?.itemId === root.id && row.creativeBatchSource?.batchId === batch.id &&
      row.creativeBatchSource?.directionId === direction.id)
    const linked = child?.creativeRuns?.find(run=>run.id === direction.runId && (run.threadId || 'main') === 'main')
    if (child && child.id !== root.id && linked?.stage === 'execute' && (linked.briefBatchApprovalId || linked.confirmedNumbers?.length ||
        linked.steps?.some(step=>step.requestId))) children.set(child.id,{item:child,runId:linked.id})
  }
  return [{item:root},...children.values()]
}

function deliveryEntries(state,id) {
  const rows = []
  for (const {item,runId} of projectDeliveryScope(state,id)) {
    const chat = state.chat.filter(row=>row.itemId === item.id && row.role === 'assistant')
    const seenVideos = new Set()
    const origin = (threadId,select,destination)=>chat.some(row=>inConversation(row,item.id,threadId) && select(row)) &&
      {itemId:item.id,threadId,...destination}
    const add = (kind,components,entry)=>rows.push({id:hash([item.id,kind,...components]),kind,project:item.title,projectId:item.id,...entry})
    const addImage = (image,components,entry)=>{
      if (image?.status !== 'completed') return
      const match = /^media-desk\/files\/(visual-[a-f\d]{32}\.(png|jpe?g|webp|gif))$/.exec(image.src || '')
      if (!match) return
      add('image',components,{...entry,file:{name:match[1],extension:match[2],choice:hash([image.src,image.requestId]),
        ...(image.sha256 && {sha256:image.sha256})}})
    }
    for (const run of item.creativeRuns || []) {
      if (runId && run.id !== runId) continue
      const threadId = run.threadId || 'main'
      const scope = {itemId:item.id,threadId,runId:run.id}
      const title = titleOf(run.plan?.title,item.title)
      const fromRun = (destination)=>origin(threadId,row=>row.creativeRunId === run.id,{runId:run.id,...(run.canvasId && {canvasId:run.canvasId}),...destination})
      for (const file of numberedCreativeExports(run)) {
        seenVideos.add(file.src)
        const ready = ['passed','warning'].includes(file.checked) && !file.error && Boolean(file.registeredAsset || file.fileCheck?.asset)
        const {width,height,duration,exportRange} = file
        add('video',[run.id,file.id],{title,sequence:file.sequenceName,version:file.versionNumber,at:when(file.exportedAt),width,height,duration,exportRange,
          status:ready ? file.checked : 'unavailable',origin:fromRun({exportId:file.id}),
          ...(ready && {file:{data:file,choice:briefExportSelection(file)},hasSubtitles:Boolean(file.subtitle)}),
          ...(archiveKey.test(file.deliveryPackage?.key || '') && {archiveRecord:file.deliveryPackage,archive:href('chat/runs/delivery-package',{
            ...scope,exportId:file.id,packageKey:file.deliveryPackage.key,
          })})})
      }
      for (const record of run.campaign?.packages || []) {
        if (!archiveKey.test(record.key || '')) continue
        add('campaign',[run.id,record.key],{title,at:when(record.createdAt),videos:record.versions?.length,
          origin:fromRun({packageKey:record.key}),archiveRecord:record,archive:href('chat/runs/campaign-package',{...scope,packageKey:record.key})})
      }
      const mixed = run.mixedDelivery?.record
      if (archiveKey.test(mixed?.key || '')) {
        add('mixed',[run.id,mixed.key],{title:titleOf(mixed.title,title),at:when(mixed.createdAt),videos:mixed.videos?.length,images:mixed.imageCount,
          origin:fromRun({mixedPackageKey:mixed.key,runVersion:run.version}),archiveRecord:mixed,archive:href('chat/runs/mixed-package',{...scope,packageKey:mixed.key})})
      }
      const variants = run.output?.variantPackage?.record
      if (archiveKey.test(variants?.key || '')) {
        add('variants',[run.id,variants.key],{title:titleOf(variants.title,title),at:when(variants.createdAt),videos:variants.videos?.length,
          origin:fromRun({variantPackageKey:variants.key,runVersion:run.version}),archiveRecord:variants,
          archive:href('chat/runs/variant-package',{...scope,packageKey:variants.key})})
      }
      const poster = run.campaign?.poster
      addImage(poster,[run.id,'poster'],{title,poster:true,at:when(poster?.dispatchedAt),origin:fromRun({poster:true,posterVersion:poster?.version || 0})})
    }
    // A parent includes only the approved runs in its own directions. Other work in a child remains with that project.
    if (runId) continue
    for (const set of item.creativeImageSets || []) {
      const threadId = set.threadId || 'main'
      const answer = chat.find(row=>row.creativeImageSetId === set.id && inConversation(row,item.id,threadId))
      for (const image of set.images || []) addImage(image,[set.id,image.number],{
        title:titleOf(image.title,item.title),collection:titleOf(set.title,item.title),at:when(image.dispatchedAt || answer?.at),
        origin:answer && {itemId:item.id,threadId,messageId:answer.id,...(set.canvasId && {canvasId:set.canvasId}),
          imageSetId:set.id,imageSetVersion:set.version || 0,imageNumber:image.number},
      })
    }
    for (const batch of item.creativeBriefBatches || []) {
      const threadId = batch.threadId || 'main'
      const scope = {itemId:item.id,threadId,batchId:batch.id,...(batch.canvasId && {canvasId:batch.canvasId})}
      const partials = new Set((batch.autoDeliveries || []).flatMap(record=>record.partialPackageKeys || []))
      for (const record of batch.deliveryPackages || []) {
        if (!archiveKey.test(record.key || '')) continue
        add('batch',[batch.id,record.key],{title:titleOf(record.title,item.title),at:when(record.createdAt),videos:record.videos?.length,
          partial:partials.has(record.key),origin:origin(threadId,row=>row.creativeBriefBatchId === batch.id,{batchId:batch.id,...(batch.canvasId && {canvasId:batch.canvasId})}),
          archiveRecord:record,archive:href('chat/creative-batch/delivery-package',{...scope,packageKey:record.key})})
      }
    }
    const addExport = (file,details,scope)=>{
      if (!/^media-desk\/files\/canvas-[a-f\d]{32}\.mp4$/.test(file?.src || '') || seenVideos.has(file.src)) return
      seenVideos.add(file.src)
      add('video',[file.id || file.src],{...details,title:titleOf(file.title,details.title),origin:scope,
        file:{data:file,choice:briefExportSelection(file)},hasSubtitles:Boolean(file.subtitle)})
    }
    for (const file of item.packagedVideos || []) {
      addExport(file,{title:item.title,sequence:file.sequenceName,at:when(file.exportedAt),width:file.width,height:file.height,
        duration:file.duration,status:file.checked})
    }
    const exportOrigin = new Map(chat.flatMap(message=>{
      const id = message.freeCutExportJob?.requestId || message.timelineDraft?.requestId
      return id ? [[id,message]] : []
    }))
    for (const batch of Object.values(item.freeCutDeliveryExports || {})) {
      const answer = exportOrigin.get(batch.id)
      const scope = answer && {itemId:item.id,threadId:answer.threadId || 'main',messageId:answer.id,...(batch.canvasId && {canvasId:batch.canvasId})}
      for (const job of batch.jobs || []) if (job.status === 'completed') {
        const {width,height} = job
        addExport(job.file,{title:job.name || item.title,width,height,at:when(batch.createdAt || answer?.at),
          exportRange:(job.options || batch.options)?.range},scope)
      }
    }
    for (const message of chat) {
      const scope = {itemId:item.id,threadId:message.threadId || 'main',messageId:message.id}
      const canvasId = message.freeCutExportJob?.canvasId || message.timelineDraft?.canvasId
      const destination = {...scope,...(canvasId && {canvasId})}
      if (message.freeCutExport) addExport(message.freeCutExport,{title:item.title,at:when(message.at)},destination)
      const record = message.projectHandoff
      if (!archiveKey.test(record?.key || '') || !['freecut','otioz'].includes(record.format)) continue
      add('handoff',[message.id],{title:titleOf(record.title,item.title),at:when(record.createdAt || message.at),format:record.format,
        origin:{...destination,...(record.canvasId && {canvasId:record.canvasId})},archiveRecord:record,archive:href('chat/timeline/project-handoff',scope)})
    }
    for (const production of item.creativeAudioProductions || []) {
      const {output} = production
      const name = /^media-desk\/files\/(audio-[a-z\d_-]{1,96}\.mp3)$/i.exec(output?.src || '')?.[1]
      if (!name || name !== `audio-${production.id}.mp3`) continue
      const threadId = production.threadId || 'main'
      const answer = chat.find(row=>inConversation(row,item.id,threadId) && row.creativeAudioProductionId === production.id)
      add('audio',[production.id],{title:titleOf(production.title,item.title),at:when(production.updatedAt || production.createdAt || answer?.at),
        duration:output.duration,origin:answer && {itemId:item.id,threadId,messageId:answer.id,...(production.canvasId && {canvasId:production.canvasId})},
        file:{name,choice:hash([production.id,output.src])}})
    }
  }
  return rows.sort((a,b)=>b.at - a.at || a.id.localeCompare(b.id))
}

async function deliveryMedia(store,{data,name,sha256}) {
  const directory = await realpath(store.filesDir)
  const path = join(directory,name || data.src.split('/').at(-1))
  if (await realpath(path).catch(()=>null) !== path) return
  const info = await stat(path).catch(()=>null)
  if (!info?.isFile() || !info.size) return
  const revision = sourceFileRevision(info)
  if (sha256) {
    const digest = await creativeVisualFileHash(store,'media-desk/files/' + name,'交付图片').catch(()=>null)
    const after = await stat(path).catch(()=>null)
    if (digest !== sha256 || !after || sourceFileRevision(after) !== revision) return
  }
  return {path,revision}
}

const imageChoice = (file,revision)=>hash([file.choice,revision])

export async function projectDeliveries(store,id) {
  const entries = deliveryEntries(await store.read(),id)
  return Promise.all(entries.map(async ({file,archiveRecord,...row})=>{
    const asset = file?.data && (file.data.registeredAsset || file.data.fileCheck?.asset)
    const local = file && !asset && await deliveryMedia(store,file)
    const missing = file && (asset ? await creativeShotAsset(store,file.data) !== asset : !local)
    const choice = file?.extension && local ? imageChoice(file,local.revision) : file?.choice
    const params = file && {id,record:row.id,choice}
    const preview = file?.extension && local && href('project/deliveries/file',{...params,format:'preview'})
    if (archiveRecord && !await deliveryPackageFile(store,archiveRecord)) {
      delete row.archive
      row.archiveUnavailable = true
    }
    return {...row,...(missing && {status:'unavailable'}),...(preview && {preview}),...(params && {
      ...(!missing && {media:href('project/deliveries/file',params)}),
      ...(row.hasSubtitles && {subtitle:href('project/deliveries/file',{...params,format:'srt'})})})}
  }))
}

export function projectDeliveryLookupIntent(message) {
  const command = message.normalize('NFKC').trim().replace(/^(?:(?:请|帮我|给我|现在)\s*)+/,'').replace(/[。！!？?]+$/,'')
  const project = '(?:(?:本|当前|这个|该)?项目)(?:的)?'
  const resource = '(?:交付记录|交付成果|交付包|已(?:交付|导出)的成片)'
  return new RegExp(`^(?:(?:查看|看看|打开|列出|找一下|查询)\\s*(?:${project})?${resource}|${project}(?:${resource}(?:在哪(?:里)?|有哪些)|有哪些${resource}))$`).test(command)
}

export function replyToProjectDeliveries(store,{focusId:itemId,threadId='main',turnId,message},signal) {
  return store.mutate('记录项目交付查询',state=>{
    signal?.throwIfAborted()
    const previous = findTurnAnswer(state.chat,itemId,turnId,threadId)
    if (previous) return {state,answer:previous}
    projectDeliveryScope(state,itemId)
    const scope = {itemId,threadId,turnId,at:new Date().toISOString()}
    const answer = {...scope,id:newId('c'),role:'assistant',projectDeliveryLookup:true,
      text:'可以在交付记录查看本项目的成片、图片、字幕、音频和交付包。'}
    state.chat.push({...scope,id:newId('c'),role:'user',text:message},answer)
    state.chat = trimConversation(state.chat,answer)
    return {state,answer}
  },{undoable:false})
}

export async function readProjectDeliveryFile(store,{id,record,choice,format}) {
  const entry = deliveryEntries(await store.read(),id).find(row=>row.id === record)
  const changed = ()=>problem('交付版本已变化，请更新交付记录。',409)
  if (!entry?.file || !entry.file.extension && entry.file.choice !== choice) throw changed()
  const {data,extension} = entry.file
  const filename = entry.version ? `${entry.title} · V${entry.version}` : entry.title + (entry.poster ? ' · 宣传海报' : '')
  if (format === 'srt') {
    const body = data && await readExportSubtitle(store,data)
    if (!body) throw problem('此成片没有独立字幕。')
    return {body,mime:'application/x-subrip; charset=utf-8',filename:filename + '.srt'}
  }
  const preview = format === 'preview' && Boolean(extension)
  if (format != null && !preview) throw problem('交付文件格式无效。',400)
  const asset = data && (data.registeredAsset || data.fileCheck?.asset)
  if (asset && await creativeShotAsset(store,data) !== asset) {
    throw problem('此成片的文件已变化，请打开原任务核对。',409)
  }
  const local = await deliveryMedia(store,entry.file)
  if (!local) throw problem('交付文件暂不可读取。')
  if (extension && imageChoice(entry.file,local.revision) !== choice) throw changed()
  if (preview) return {path:local.path,revision:local.revision,choice,preview:true}
  return {path:local.path,mime:extension ? imageTypes[extension] : data ? 'video/mp4' : 'audio/mpeg',
    filename:filename + '.' + (extension || (data ? 'mp4' : 'mp3'))}
}
