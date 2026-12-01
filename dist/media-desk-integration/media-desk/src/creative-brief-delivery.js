import { buildBriefDeliveryPackage, deliveryPackagePath } from './creative-delivery-package.js'
import { creativeShotAsset } from './creative-quality.js'
import { briefDeliveryExports, briefExportSelection, directionRun, targetBatch } from './creative-brief-batch.js'
import { newId } from './ops.js'
import { findTurnAnswer, inConversation, trimConversation } from './project-chat.js'

const problem = (message,status=409) => Object.assign(new Error(message),{status})
const pending = new WeakMap()

function deliverySource(state,batch,input) {
  const picks = input.selections
  if (!Array.isArray(picks) || !picks.length || picks.length > batch.directions.length ||
      picks.some(row=>!row || typeof row.directionId !== 'string' || typeof row.exportId !== 'string' || !/^[a-f\d]{64}$/.test(row.selection || '')) ||
      new Set(picks.map(row=>row.directionId)).size !== picks.length) throw problem('请选择要交付的成片版本。',400)
  const entries = batch.directions.flatMap(direction=>{
    const pick = picks.find(row=>row.directionId === direction.id)
    if (!pick) return []
    const {item,run} = directionRun(state,batch,direction)
    const file = briefDeliveryExports(run).find(row=>row.id === pick.exportId && briefExportSelection(row) === pick.selection)
    if (!file) throw Object.assign(problem(`「${item?.title || direction.title}」的导出版本已变化，请重新选择。`),{directionId:direction.id})
    return [{title:item.title || direction.title,file,scope:[direction.id,item.id,run.id,pick.selection]}]
  })
  if (entries.length !== picks.length) throw problem('选中的成片不属于这组视频方案。',404)
  const title = batch.series?.title || state.items.find(row=>row.id === input.itemId)?.title || '视频方案'
  const identity = JSON.stringify([input.itemId,batch.threadId,batch.id,title,entries.map(row=>[row.title,row.scope])])
  return {title,identity,entries,packages:batch.deliveryPackages}
}

export async function packageBriefDelivery(store,input,{signal,onPackage} = {}) {
  signal?.throwIfAborted()
  const state = await store.read()
  const batch = targetBatch(state,input)
  const source = deliverySource(state,batch,input)
  let jobs = pending.get(store)
  if (!jobs) {
    jobs = new Map()
    pending.set(store,jobs)
  }
  let work = jobs.get(source.identity)
  if (!work) {
    work = buildBriefDeliveryPackage(store,source,source.entries,AbortSignal.timeout(120_000))
      .finally(()=>jobs.delete(source.identity))
    jobs.set(source.identity,work)
  }
  const record = await work
  signal?.throwIfAborted()
  return store.mutate('保存批次成片交付包',async draft=>{
    signal?.throwIfAborted()
    const current = targetBatch(draft,input)
    const latest = deliverySource(draft,current,input)
    if (source.identity !== latest.identity) throw problem('导出版本已变化，请重新选择。')
    const fingerprints = await Promise.all(latest.entries.map(row=>creativeShotAsset(store,row.file)))
    const changed = fingerprints.findIndex((fingerprint,index)=>!fingerprint || fingerprint !== record.assets[index])
    if (changed >= 0) {
      const entry = latest.entries[changed]
      throw Object.assign(problem(`「${entry.title}」的导出文件已变化，请重新检查。`),{directionId:entry.scope[0]})
    }
    signal?.throwIfAborted()
    const packages = current.deliveryPackages ||= []
    const {assets,...archive} = record
    const index = packages.findIndex(row=>row.key === record.key)
    if (index < 0) packages.push(archive)
    else if (packages[index].sha256 !== record.sha256 || packages[index].bytes !== record.bytes) {
      packages[index] = {...archive,createdAt:packages[index].createdAt}
    }
    onPackage?.(draft,archive,current)
    const {key,createdAt,videos} = record
    return {key,createdAt,videos,canvasId:current.canvasId}
  },{undoable:false})
}

export async function readBriefDelivery(store,input) {
  const batch = targetBatch(await store.read(),input,{archived:true})
  const record = batch.deliveryPackages?.find(row=>row.key === input.packageKey)
  const path = await deliveryPackagePath(store,record)
  if (!path) throw problem('交付包暂不可读取，请在原方案卡重新打包。',404)
  return {path,title:record.title}
}

export function briefDeliveryIntent(message) {
  const text = message.trim().replace(/^(?:(?:请|帮我|现在|给我|重新)\s*)+/,'').replace(/[。！!]+$/,'')
  const batch = '(?:这(?:一)?批|本批|当前批次|这部短剧|本剧|这套剧集)(?:的)?(?:所有|全部)?(?:已导出(?:的)?|FreeCut\\s*导出(?:的)?)(?:成片|视频|剧集|分集)'
  return new RegExp(`^(?:打包\\s*${batch}|(?:把|将)?\\s*${batch}\\s*打包)(?:成?交付包)?$`,'i').test(text)
}

export async function replyToBriefDelivery(store,body,signal) {
  const {focusId:itemId,threadId = 'main',canvasId,message,turnId} = body
  const state = await store.read()
  const replay = findTurnAnswer(state.chat,itemId,turnId,threadId)
  if (replay) return {state,answer:replay}
  const item = state.items.find(row=>row.id === itemId)
  const canvas = canvasId || item?.videoProject?.toonflow?.canvasId
  const visible = new Set(state.chat.filter(row=>row.role === 'assistant' && inConversation(row,itemId,threadId)).map(row=>row.creativeBriefBatchId))
  const batches = (item?.creativeBriefBatches || []).filter(row=>row.threadId === threadId && visible.has(row.id) && (!row.canvasId || row.canvasId === canvas))
  if (batches.length !== 1) throw problem(batches.length ? '当前对话有多组视频方案，请在要交付的方案卡选择版本。' : '当前对话没有可打包的视频方案。')
  const [batch] = batches
  const selections = batch.directions.flatMap(direction=>{
    const {run} = directionRun(state,batch,direction)
    const file = briefDeliveryExports(run)[0]
    return file ? [{directionId:direction.id,exportId:file.id,selection:briefExportSelection(file)}] : []
  })
  if (!selections.length) throw problem('请先在 FreeCut 导出成片，待文件检查完成后再打包。')
  let answer
  await packageBriefDelivery(store,{itemId,threadId,canvasId,batchId:batch.id,selections},{signal,onPackage:(draft,record,current)=>{
    answer = findTurnAnswer(draft.chat,itemId,turnId,threadId)
    if (answer) return
    const entry = {itemId,threadId,turnId,at:new Date().toISOString()}
    const count = record.videos.length
    const remaining = current.directions.length - count
    answer = {...entry,id:newId('c'),role:'assistant',text:`已打包 ${count} 条 FreeCut 成片，每条采用通过文件检查的最新导出版本。${remaining ? `另有 ${remaining} 条方案暂无可交付的导出。` : ''}`,
      creativeBriefDelivery:{batchId:current.id,packageKey:record.key,canvasId:current.canvasId,videos:record.videos}}
    draft.chat.push({...entry,id:newId('c'),role:'user',text:message,...(canvasId && {resend:{canvasId}})},answer)
    draft.chat = trimConversation(draft.chat,answer)
  }})
  return {state:await store.read(),answer}
}
