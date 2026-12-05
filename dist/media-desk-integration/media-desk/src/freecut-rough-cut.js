import { creativeShotAsset } from './creative-quality.js'
import { itemMaterials, turnMaterials } from './creative-materials.js'
import { inspectMediaFile } from './creative-video-splitter.js'
import { materialTag } from './material-mention.js'
import { applyOps, newId } from './ops.js'
import { findTurnAnswer, inConversation, trimConversation } from './project-chat.js'
import { MAX_VIDEO_BYTES } from './upload-limits.js'

const rejected = (message,status = 400) => Object.assign(new Error(message),{status})
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i

export function roughCutSelectionContext({canvasId,selectedNodeIds,selectedMediaOutputs}) {
  if (canvasId && selectedMediaOutputs) return {resend:{canvasId,selectedNodeIds,selectedMediaOutputs}}
}

export async function prepareRoughCut({store,body,source,selection,signal}) {
  const {focusId,threadId,turnId,message,canvasId,materialIds,mentionOffsets} = body
  if (!uuid.test(turnId)) throw rejected('剪辑消息编号无效。')
  const state = await store.read()
  const existing = state.chat.find(row=>row.role === 'assistant' && row.turnId === turnId && row.roughCut &&
    (focusId ? inConversation(row,focusId,threadId) : row.roughCut.fromHome))
  if (existing) return {state,answer:existing,...(!focusId && {openProjectId:existing.itemId})}
  const focusItem = focusId ? state.items.find(row => row.id === focusId) : null
  let rows
  let context
  if (source === 'selection') {
    if (!focusId) throw rejected('请打开视频所在的项目，在画布里选中要剪辑的片段。')
    if (Object.keys(mentionOffsets || {}).length) throw rejected('请在画布选区和消息里引用的视频之间指定一组剪辑素材。')
    if (selection?.error) throw rejected(selection.error,409)
    rows = selection?.storyboardMaterials
    context = roughCutSelectionContext(body)
  } else if (focusId) {
    const referenced = await turnMaterials(store,state,focusId,materialIds || [],{fileLimit:MAX_VIDEO_BYTES})
    const mentions = referenced.map(row=>({row,offset:mentionOffsets?.[row.id]})).filter(({row,offset})=>
      Number.isSafeInteger(offset) && offset >= 0 && message.startsWith('@' + row.title,offset)).sort((a,b)=>a.offset - b.offset)
    let end = 0
    for (const {row,offset} of mentions) {
      if (offset < end || message.slice(end,offset).includes('@')) throw rejected('请用素材选择器引用每一个要剪辑的视频。')
      end = offset + 1 + row.title.length
    }
    if (message.slice(end).includes('@')) throw rejected('请用素材选择器引用每一个要剪辑的视频。')
    rows = mentions.length ? mentions.map(({row})=>row) : referenced
    context = rows.length ? {turnTags:rows.map(row=>materialTag(row,message,mentionOffsets))} : {}
    if (!rows.length && !message.includes('@')) {
      const uploadedVideos = itemMaterials(focusItem).filter(row => row.kind === 'video' && !row.splitFrom)
      if (uploadedVideos.length) {
        rows = uploadedVideos
      } else if (Array.isArray(focusItem?.videoProject?.shots)) {
        const readyShotVideos = focusItem.videoProject.shots
          .map((shot, idx) => shot?.video?.status === 'ready' && shot?.video?.src
            ? { id: `shot-${idx + 1}`, kind: 'video', title: `第 ${idx + 1} 镜`, src: shot.video.src }
            : null)
          .filter(Boolean)
        if (readyShotVideos.length) rows = readyShotVideos
      }
    }
  } else rows = Array.isArray(body.materials) ? body.materials : []

  if (!rows?.length) throw rejected(focusId ? '请在消息里引用要剪辑的视频，或在画布选中视频后重新发送。' : '请先上传要剪辑的视频。')
  if (rows.length > 100) throw rejected('一次最多剪辑 100 个视频片段。')
  const clips = []
  const mediaProbes = []
  for (const row of rows) {
    signal?.throwIfAborted()
    const title = String(row.title || '视频片段').trim().slice(0,180) || '视频片段'
    if (row.kind !== 'video') throw Object.assign(rejected(`「${title}」不是视频，请重新选择素材。`),{roughCutContext:context})
    const asset = await creativeShotAsset(store,row)
    if (!asset) throw Object.assign(rejected(`「${title}」的本地视频文件不可读取，请重新导入。`),{roughCutContext:context})
    const probed = await inspectMediaFile(store, row.src, signal, { item: focusItem }).catch(() => null)
    if (probed?.duration > 0) mediaProbes.push({ title, ...probed })
    clips.push({title,src:row.src,asset,...(row.canvasId === (selection?.canvasId || canvasId) && row.nodeId && {originNodeId:row.nodeId})})
  }
  signal?.throwIfAborted()
  const summaryText = (() => {
    if (clips.length === 1 && mediaProbes.length === 1) {
      const m = mediaProbes[0]
      const dims = m.width && m.height ? `，${m.width}×${m.height}` : ''
      const audioDesc = m.hasAudio ? '含原声音轨' : '无声素材'
      return `已分析「${m.title}」（约 ${m.duration} 秒${dims}，${audioDesc}），并为你准备好可编辑的 FreeCut 剪辑工程。点击下方按钮即可在画布剪辑台裁剪片段、添加字幕或导出成片。`
    }
    if (mediaProbes.length === clips.length && mediaProbes.length > 1) {
      const totalSec = Math.round(mediaProbes.reduce((sum, m) => sum + (m.duration || 0), 0) * 10) / 10
      return `已按顺序准备 ${clips.length} 个视频片段（总时长约 ${totalSec} 秒），点击下方按钮即可在画布剪辑台继续精剪。`
    }
    return `已按顺序准备 ${clips.length} 个视频片段。`
  })()
  return store.mutate('准备 FreeCut 粗剪',draft=>{
    let item = draft.items.find(row=>row.id === focusId)
    if (!focusId) {
      const key = 'rough-cut-home:' + turnId
      item = draft.items.find(row=>row.creationRequestId === key)
      if (!item) {
        const title = clips[0].title.replace(/\.[^.]+$/,'').slice(0,130)
        const added = applyOps(draft,[{op:'add_item',title:title + ' · 粗剪',body:message,materials:body.materials}])
        item = draft.items.find(row=>row.id === added.receipts[0]?.target)
        if (!item) throw rejected(added.errors[0] || '创建粗剪项目失败。')
        item.creationRequestId = key
      }
    }
    if (!item) throw rejected('找不到当前项目。',404)
    const prior = findTurnAnswer(draft.chat,item.id,turnId,threadId)
    if (prior) return {state:draft,answer:prior,...(!focusId && {openProjectId:item.id})}
    const scope = {itemId:item.id,threadId,turnId,at:new Date().toISOString()}
    const boundCanvas = selection?.canvasId || canvasId || item.videoProject?.toonflow?.canvasId
    const roughCut = {groupId:'creative-cut-' + turnId,canvasId:boundCanvas,clips,...(!focusId && {fromHome:true})}
    const answer = {...scope,id:newId('c'),role:'assistant',text:summaryText,roughCut,...(!focusId && {fromWorkbench:true})}
    draft.chat.push({...scope,id:newId('c'),role:'user',text:message,...context},answer)
    draft.chat = trimConversation(draft.chat,answer)
    return {state:draft,answer,...(!focusId && {openProjectId:item.id})}
  },{undoable:false})
}

export async function openRoughCut(store,canvas,{itemId,threadId,messageId,canvasId,connectionId}) {
  if (typeof connectionId !== 'string' || !/^[a-z0-9-]{1,128}$/i.test(connectionId) || typeof canvasId !== 'string' || !canvasId) {
    throw rejected('画布尚未连接，请在原项目中打开粗剪。',409)
  }
  const state = await store.read()
  const item = state.items.find(row=>row.id === itemId)
  const cut = item && state.chat.find(row=>row.id === messageId && row.role === 'assistant' && inConversation(row,itemId,threadId))?.roughCut
  if (!cut) throw rejected('找不到这份粗剪。',404)
  const expectedCanvas = cut.canvasId || item.videoProject?.toonflow?.canvasId
  if (expectedCanvas && expectedCanvas !== canvasId) throw rejected('请切回发起粗剪时的画布。',409)
  const target = await canvas.canvasTarget(itemId,canvasId,undefined,connectionId)
  const {groupId} = cut
  if (await openPinnedVideoGroup(canvas,target,groupId)) return {groupId}
  const title = cut.fromHome ? item.title : item.title.slice(0,165) + ' · 粗剪'
  const clips = cut.clips.map((clip,index)=>({...clip,key:`${groupId.slice('creative-cut-'.length)}/${index + 1}/source`}))
  await assemblePinnedVideoGroup(canvas,target,{groupId,title,clips,open:true})
  return {groupId}
}

export async function openPinnedVideoGroup(canvas,target,groupId) {
  let cursor
  do {
    const {details} = await canvas.call('findCanvasNodes',{query:groupId,types:['canvasGroup'],...(cursor && {cursor})},target)
    if (details?.nodes?.some(node=>node.id === groupId)) {
      await canvas.call('groupTimeline',{groupId,action:'read'},target)
      return true
    }
    cursor = details?.hasMore && details.nextCursor
  } while (cursor)
  return false
}

export async function assemblePinnedVideoGroup(canvas,target,{groupId,title,clips,open}) {
  const sources = []
  for (const {key,title,src,asset,originNodeId} of clips) {
    const file = await canvas.importCreativeMedia(target,src,'video',asset,MAX_VIDEO_BYTES).catch(error=>{
      throw rejected(`「${title}」无法导入 FreeCut。${error.message}`,409)
    })
    sources.push({key,name:title,...file,...(originNodeId && {originNodeId})})
  }
  return canvas.call('groupTimeline',{groupId,action:'assemble',title,sources,open},target)
}
