import { createHash } from 'node:crypto'
import { readFile, realpath, stat } from 'node:fs/promises'
import { basename, dirname, extname, join, resolve, sep } from 'node:path'
import { sniffImage } from './creative-materials.js'
import { imageApproval } from './agent-media.js'
import { creativeVisualAssets, visualAssetKey } from './creative-visual-assets.js'
import { imagePixelSize } from './reference-duration.js'
import { findTurnAnswer, inConversation, trimConversation } from './project-chat.js'
import { chooseImageProvider } from './creative-chat.js'
import { newId } from './ops.js'

const failure = (message,status = 409) => Object.assign(new Error(message),{status,definiteRejection:true})
const hash = bytes=>createHash('sha256').update(bytes).digest('hex')
const fileTypes = {'.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp'}
const sourceLimit = 20 * 1024 * 1024
function phase(edit,running) {
  if (edit.status !== 'submitting' || running.has(edit.id)) return edit.status
  if (Number.isSafeInteger(edit.pid) && edit.pid > 0 && Date.now() - edit.startedAt < 12 * 60_000) {
    try { process.kill(edit.pid,0); return edit.status }
    catch (error) { if (error.code !== 'ESRCH') return edit.status }
  }
  return 'unknown'
}

async function readImage(path,mime) {
  if (!Object.values(fileTypes).includes(mime)) throw failure('请选择 PNG、JPEG 或 WebP 图片。',415)
  const parent = await realpath(dirname(path)).catch(()=>null)
  if (!parent || await realpath(path).catch(()=>null) !== join(parent,basename(path))) throw failure('原图文件已移除或路径已变化。')
  const info = await stat(path)
  if (!info.isFile() || !info.size || info.size > sourceLimit) throw failure('原图无法读取或超过 20 MB。',413)
  const bytes = await readFile(path)
  if (bytes.length !== info.size || sniffImage(bytes) !== mime) throw failure('原图格式不匹配或文件已变化。',415)
  return bytes
}

function modelRatio(sizes,width,height,message) {
  const ratios = Object.keys(sizes || {})
  const format = /(?:画幅|比例|\baspect ratio\b)\s*(?:(?:设为|调成|改为|改成|换成|为|to)\s*)?|(?:设为|调成|改为|改成|换成|裁成|扩成|使用)\s*/gi
  const ratiosRequested = [...message.matchAll(format)].map(({index,0:match})=>{
    const value = /^\s*[：:]?\s*(?:(\d{1,2})\s*[:：]\s*(\d{1,2})|(正方形|方图|横屏|竖屏))/.exec(message.slice(index + match.length))
    return value?.[3] ? {正方形:'1:1',方图:'1:1',横屏:'16:9',竖屏:'9:16'}[value[3]] : value && `${value[1]}:${value[2]}`
  }).filter(Boolean)
  if (new Set(ratiosRequested).size > 1) throw failure('一次请选择一种输出画幅。')
  const ratio = ratiosRequested[0]
  if (ratio && !ratios.includes(ratio)) throw failure(`该图片模型可用的画幅为 ${ratios.join('、')}。`)
  const distance = value=>{
    const [w,h] = value.split(':').map(Number)
    return Math.abs(Math.log(w / h / (width / height)))
  }
  return ratio || ratios.sort((a,b)=>distance(a)-distance(b))[0]
}

export function createCanvasPhotoEdits(store,desk) {
  const worker = creativeVisualAssets(store,desk)
  const running = new Map()
  const currentItem = (state,id)=>state.items.find(row=>row.id === id)
  function lookup(state,{itemId,threadId,messageId}) {
    const item = currentItem(state,itemId)
    const answer = item && state.chat.find(row=>row.id === messageId && row.role === 'assistant' && inConversation(row,itemId,threadId))
    if (!answer?.canvasPhotoEdit) throw failure('找不到当前对话中的图片修改。',404)
    return {item,answer,edit:answer.canvasPhotoEdit}
  }
  const publicStatus = (edit)=>({status:phase(edit,running),...(edit.result && {result:edit.result}),...(edit.error && {error:edit.error})})

  async function verifySource(item,edit,target) {
    const workspace = item.videoProject?.toonflow?.directory
    const root = workspace && await realpath(workspace).catch(()=>null)
    if (!root || (target && await realpath(target.directory).catch(()=>null) !== root)) throw failure('找不到原项目的画布。')
    const path = resolve(root,edit.source.path)
    if (!path.startsWith(root + sep) || await realpath(path).catch(()=>null) !== path) throw failure('原图路径已变化。',400)
    const original = await readImage(path,edit.source.mime)
    if (hash(original) !== edit.source.hash) throw failure('原图文件已更换，请从现在显示的版本重新发起。')
    return original
  }

  async function prepare(body,selection,selectedModel,signal,inspectOnly) {
    const {focusId:itemId,threadId,turnId,message} = body
    const state = await store.read()
    const existing = findTurnAnswer(state.chat,itemId,turnId,threadId)
    if (existing) return {state,answer:existing}
    const item = currentItem(state,itemId)
    if (!item) throw failure('找不到当前项目。',404)
    let edit, text = '选中一张图片后，说出要修改的内容，例如「把这张图的背景换成浅灰，保留主体」。'
    if (!inspectOnly) {
      if (selection?.error) throw failure(selection.error)
      const source = selection?.storyboardMaterials?.[0]
      const current = selection?.imageNode
      const path = current?.outputs?.image?.value?.url
      if (selection?.nodes?.length !== 1 || selection.storyboardMaterials?.length !== 1 ||
          source?.kind !== 'image' || source.nodeId !== current?.id || source.outputId !== 'image' || !path) {
        throw failure('请在原画布选中一张可编辑的图片后发送。',400)
      }
      if (!current || !['remote-imageNode','remote-imageGenerationNode'].includes(current.type)) throw failure('请选择图片或图片生成节点。',400)
      const named = /(?:把|将|修改|编辑)\s*[「“『"]([^」”』"]+)[」”』"]\s*(?:的)?\s*(?:图片|照片|原图|背景|光线|色调|模糊|画幅)/.exec(message)?.[1]?.trim()
      if (named && named !== current.label && named !== source.title) throw failure(`选中的图片是「${source.title}」。请选中「${named}」后重新发起。`)
      const pinnedName = basename(source.src)
      const file = resolve(store.filesDir,pinnedName)
      const bytes = await readImage(file,source.mime)
      const {width,height} = await imagePixelSize(file) || {}
      if (!width || !height) throw failure('无法读取原图的尺寸，请换一张图片。',415)
      const chosen = await chooseImageProvider(desk,message,selectedModel)
      const available = chosen ? await desk.imageAdapter?.info(chosen) : (await desk.settings.read()).image
      const sizeTier = /(?:分辨率|画质|输出|尺寸|高清|放大到|生成)\s*(?:为|设为|改成)?\s*(1K|2K|4K)\b/i.exec(message)?.[1].toUpperCase() || '1K'
      const supports = image=>image?.managed && image.ready && image.imageReferenceLimit >= 1 && image.levels?.[sizeTier] &&
        (!image.imageReferenceSizes?.length || image.imageReferenceSizes.includes(sizeTier))
      let image = available
      if (!supports(image) && !chosen) {
        const compatible = (await desk.imageAdapter?.listCanvas?.() || []).filter(row=>row.imageReferenceLimit >= 1 &&
          row.imageSizes?.includes(sizeTier) && (!row.imageReferenceSizes?.length || row.imageReferenceSizes.includes(sizeTier)))
        if (compatible.length === 1) image = await desk.imageAdapter.info(compatible[0].id)
      }
      if (!supports(image)) throw failure(`请选择支持 ${sizeTier} 参考图编辑的图片模型，然后重新发送。`)
      const ratio = modelRatio(image.levels[sizeTier],width,height,message)
      if (!ratio) throw failure('该线路未提供可用于图片编辑的尺寸。')
      const expectedImage = imageApproval(image,ratio,sizeTier)
      edit = {id:visualAssetKey(['photo-edit',item.id,selection.canvasId,current.id,turnId]),status:'draft',canvasId:selection.canvasId,nodeId:current.id,
        source:{path,src:source.src,mime:source.mime,hash:hash(bytes),width,height},title:source.title,ratio,
        provider:image.provider,expectedImage,sizeTier,accountId:desk.activeCatalog?.()?.id,
        prompt:`仅编辑所附原图。请按用户指示修改指定部分，保留未要求修改的主体、物品形状、细节和构图。输出一张完整的图片。\n${message.slice(0,2400)}`}
      text = '已准备好图片修改。生成后可以对照原图，再决定是否切换原节点的当前版本。'
    }
    signal?.throwIfAborted()
    return store.mutate('记录图片修改',draft=>{
      const previous = findTurnAnswer(draft.chat,itemId,turnId,threadId)
      if (previous) return {state:draft,answer:previous}
      if (!currentItem(draft,itemId)) throw failure('找不到当前项目。',404)
      const scope = {itemId,threadId,turnId,at:new Date().toISOString()}
      const answer = {...scope,id:newId('c'),role:'assistant',text,...(edit && {canvasPhotoEdit:edit,
        receipts:[{kind:'workspace',target:'canvas',nodeId:edit.nodeId,canvasId:edit.canvasId,text:'定位原图节点'}]})}
      draft.chat.push({...scope,id:newId('c'),role:'user',text:message},answer)
      draft.chat = trimConversation(draft.chat,answer)
      return {state:draft,answer}
    },{undoable:false})
  }

  async function mark(body,expected,status,values) {
    return store.mutate('更新图片修改状态',draft=>{
      const {edit} = lookup(draft,body)
      const previous = expected === 'unknown' ? phase(edit,running) : edit.status
      if (previous === expected) Object.assign(edit,{status,error:undefined,...values})
      return publicStatus(edit)
    },{undoable:false})
  }

  async function execute(body,item,edit) {
    try {
      const bytes = await verifySource(item,edit)
      const asset = {...edit,title:`${edit.title} · AI 修改`,recordInMaterials:false}
      const result = await worker.ensure(item.id,asset,edit.id,live=>live.videoProject?.toonflow?.directory === item.videoProject?.toonflow?.directory,
        {images:[{bytes,mimeType:edit.source.mime}]})
      await mark(body,'submitting','ready',{result})
    } catch (error) {
      const message = String(error.message || '图片修改失败。').replace(/Bearer\s+\S+|\bsk-[\w-]+/gi,'[已隐藏]')
        .replace(/https?:\/\/[^\s"<>]+/gi,'[中转地址]').slice(0,420)
      await mark(body,'submitting',error.visualAssetPending ? 'unknown' : 'failed',{error:message}).catch(()=>{})
    }
  }

  async function act(body) {
    const {item,edit} = lookup(await store.read(),body)
    if (body.editId !== edit.id || body.canvasId !== edit.canvasId) throw failure('原图片任务已变化，请重新打开。')
    if (body.action === 'confirm') {
      if (edit.status !== 'draft') return publicStatus(edit)
      await verifySource(item,edit)
      if (edit.accountId !== desk.activeCatalog?.()?.id) throw failure('中转账户已切换，请重新准备图片修改。')
      const accepted = await store.mutate('确认图片修改',state=>{
        const {edit:live} = lookup(state,body)
        if (live.status !== 'draft') return false
        if (state.chat.some(row=>row.itemId === item.id && row.canvasPhotoEdit?.nodeId === edit.nodeId && row.canvasPhotoEdit.canvasId === edit.canvasId &&
            ['submitting','unknown'].includes(row.canvasPhotoEdit.status))) throw failure('原图片节点还有进行中或待核对的修改。')
        Object.assign(live,{status:'submitting',pid:process.pid,startedAt:Date.now()})
        return true
      },{undoable:false})
      if (accepted) running.set(edit.id,execute(body,item,edit).finally(()=>running.delete(edit.id)))
      return publicStatus(lookup(await store.read(),body).edit)
    }
    if (body.action === 'recheck' || body.action === 'dismiss') {
      if (phase(edit,running) !== 'unknown') return publicStatus(edit)
      const result = await worker.generatedFile(edit)
      if (result) return mark(body,'unknown','ready',{result})
      return body.action === 'dismiss' ? mark(body,'unknown','closed') : publicStatus(edit)
    }
    if (body.action === 'apply') {
      if (edit.status === 'applied') return publicStatus(edit)
      if (edit.status !== 'ready' || !edit.result) throw failure('这张图片还没有可用的修改结果。')
      const target = await desk.toonflow.canvasTarget(item.id,edit.canvasId,undefined,body.connectionId)
      await verifySource(item,edit,target)
      const mimeType = fileTypes[extname(edit.result).toLowerCase()] || (edit.result.endsWith('.gif') ? 'image/gif' : '')
      if (!mimeType) throw failure('修改结果的图片格式不受支持。',415)
      await desk.toonflow.applyPhotoEdit(store,target,{nodeId:edit.nodeId,original:edit.source.path,src:edit.result,mimeType})
      return mark(body,'ready','applied')
    }
    throw failure('图片修改操作无效。',400)
  }
  return {prepare,act,publicStatus}
}
