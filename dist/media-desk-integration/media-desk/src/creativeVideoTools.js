import { createHash, randomUUID } from 'node:crypto'
import { readFile, realpath, stat } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { workflowQuote } from '../../src/comfyui.js'
import { VIDEO_PROMPT_LIMIT } from '../../src/h3-video-prompt.js'
import { REFERENCE_SELECTION_LIMITS, referenceLimitError, soundtrackFileType } from '../../src/reference-limits.js'
import { matchesVideoQuote } from '../../src/video-pricing.js'
import { mediaModelId } from './toonflow.js'
import { creativeShotAsset, expectedShotVideo, extractCreativeTail, localClipPreview, mediaFingerprint, renderLocalClip } from './creative-quality.js'
import { archiveMediaBytes, canvasMimes, importCanvasMaterial, workflowFileLimit, workflowMimes } from './workflow-materials.js'
import { generateAgentAsset, imageApproval, recordGeneratedMaterial } from './agent-media.js'
import { approvedVideoReferences, continuationSource, creativeDeliveredShots, creativeDeliveryShotPlan, creativeShotVersions, existingCreativeVideo, readCreativeVideoResult, referencesForShot } from './creativeRuns.js'
import { agentVideoSources } from './agent-video-sources.js'
import { normalizeSoundEffects, soundEffectKinds } from './creative-effect-cues.js'
import { musicVideoShotCaptions } from './creative-music-video.js'
import { prepareCreativeEffect } from './creative-effects.js'
import { transcribeVoiceCaptions } from './creative-voice-captions.js'
import { getActiveVideoVersionId, getShotVideoByRequest, getShotVideoTask, getShotVideoVersions, playableVideo, rememberShotVideoFailure, videoVersion } from './video-versions.js'
import { formatVideoFailureReason } from './video-runner.js'
import { storyboardRevision } from './storyboard-editor.js'
import { projectShotBinding, usesAuxiliaryCanvas } from './storyboard-structure.js'
import { imageReady } from './settings.js'
import { isGenerationMaterial, itemMaterials, projectMaterialFile } from './creative-materials.js'
import { shotVisualAssets, visualAssetTitle, visualDesign, visualPrompt, visualReferences } from './visual-design.js'
import { creativeVisualAssets, visualAssetKey } from './creative-visual-assets.js'
import { dialogueLines, dialogueSlots, dialogueVoices } from './creative-dialogue.js'
import { matchVideoRoute, matchWorkflowRoute, roleForMode } from './creative-video-route.js'
import { imagePixelSize, measureReference } from './reference-duration.js'
import { ownedStoryboardEdges, syncStoryboardLinks } from './storyboard-links.js'
import { projectMedia } from './project-board.js'

const clipSize = 24 * 1024 * 1024
const digest = input => createHash('sha256').update(JSON.stringify(input)).digest('hex').slice(0,32)
const rejected = message => Object.assign(new Error(message), { status:400, definiteRejection:true })
const pending = message => Object.assign(new Error(message), { waitForCanvas:true })
const scopeError = error => /画布.*(?:连接|加载|页面|切换|启动)|工作区已切换|存在多个.*画布|检测到多个/.test(error?.message || '')
const imagePromptForShot = (plan,shot) => visualPrompt(shot.visual || shot.prompt,plan,shot)
const keyframeSignature = (plan,shot,recipe,assets = (recipe.visualAssets || []).map(asset=>asset.file || asset)) => digest([
  imagePromptForShot(plan,shot),recipe.ratio,recipe.accountId,recipe.keyframe.provider,Boolean(recipe.keyframe.conditionOnDesign),
  assets.map(asset=>asset.src ? [asset.src,asset.bytes,asset.modifiedAt] : [asset.id]),
])
const signedFrameTitle = (run,number,signature) => `第 ${number} 镜参考帧 · ${digest([run.id,number,signature]).slice(0,10)}`
const legacyFrameTitle = (run,step) => `第 ${step.number} 镜参考帧 · ${digest([run.id,step.number,step.recipe.prompt,step.recipe.keyframe.provider,
  ...(step.recipe.visualAssets?.length ? [step.recipe.visualAssets.map(asset=>asset.id)] : [])]).slice(0,10)}`
const frameTitle = (run,step) => step.recipe.keyframe.title || legacyFrameTitle(run,step)
const findFrame = (item,title) => item.materials?.find(row=>row.kind === 'image' && row.title === title)
const resolvedReferences = (refs,continuation,frame) => continuation ? refs?.map(ref=>ref.id === continuation.inputId ? frame : ref) : refs

function knownRoute(models, selection) {
  return models.find(model => model.id === selection || mediaModelId('video',model.id) === selection) ||
    models.find(model => [model.label, model.model, ...(model.aliases || [])]
    .filter(Boolean).some(name => name.toLowerCase() === selection.toLowerCase()))
}

function nativeInputs(input,origins = []) {
  if (!input) return []
  const byKind = {image:[],video:[],audio:[]}
  for (const origin of origins) if (Object.hasOwn(byKind,origin.kind)) byKind[origin.kind].push(origin)
  const binding = (row,kind,index,role) => ({...row,kind,...(role && {role}),origin:byKind[kind]?.[index]})
  return [
    ...(input.firstFrame ? [binding(input.firstFrame,'image',0,'first_frame')] : []),
    ...(input.lastFrame ? [binding(input.lastFrame,'image',input.firstFrame ? 1 : 0,'last_frame')] : []),
    ...(input.images || []).map((row,index) => binding(row,'image',index)),
    ...(input.videos || []).map((row,index) => binding(row,'video',index)),
    ...(input.audios || []).map((row,index) => binding(row,'audio',index)),
  ].map(row => ({ ...row, location:'canvas', title:row.path.split('/').at(-1) }))
}

async function incomingCanvasEdges(call,nodeId) {
  const edges = []
  let cursor
  do {
    const {details} = await call('getCanvasEdges',{nodeIds:[nodeId],direction:'incoming',limit:200,...(cursor && {cursor})})
    edges.push(...(details?.edges || []))
    cursor = details?.hasMore && details.nextCursor
  } while (cursor)
  return edges
}

async function canvasPositions(call) {
  const positions = []
  let cursor
  do {
    const {details} = await call('findCanvasNodes',{limit:100,...(cursor && {cursor})})
    const ids = (details?.nodes || []).map(row=>row.id)
    for (let start=0; start<ids.length; start+=24) {
      const {details:page} = await call('getCanvasNodes',{nodeIds:ids.slice(start,start+24),fields:['position']})
      positions.push(...(page?.nodes || []).map(row=>row.position).filter(Boolean))
    }
    cursor = details?.hasMore && details.nextCursor
  } while (cursor)
  return positions
}

function reserveCanvasPosition(positions,x,y) {
  while (positions.some(point=>Math.abs(point.x - x) < 420 && Math.abs(point.y - y) < 340)) y += 360
  const placed = {x,y}
  positions.push(placed)
  return placed
}

async function importedShotInputs(canvas,target,nodeId,record) {
  if (!(record?.edges?.length || record?.pending?.length)) return []
  return ownedStoryboardEdges(record,await incomingCanvasEdges((name,args)=>canvas.call(name,args,target),nodeId))
}

function materialInputs(refs) {
  return refs.filter(isGenerationMaterial).map(row => ({
    kind:row.kind,id:row.id,title:row.title,src:row.src,mimeType:row.mime,location:'project',
    ...(row.canvasId && row.nodeId && {origin:{canvasId:row.canvasId,source:row.nodeId,sourceHandle:row.outputId,path:row.canvasMediaPath}}),
  }))
}

function mediaFile(store, item, ref) {
  return ref.location === 'canvas' ? {root:item.videoProject?.toonflow?.directory,name:ref.path} : projectMaterialFile(store,ref.src) || {}
}

async function describeFile(store, item, reference) {
  const { location, src, kind } = reference
  if (location === 'project' && /^https?:\/\//i.test(src || '')) return { ...reference, url:src }
  const {root,name:filename} = mediaFile(store,item,reference)
  if (!root || typeof filename !== 'string' || filename.split(/[\\/]/).some(part => !part || part === '..' || part === '.') ||
      location === 'canvas' && !/^(assets|deepoperation)\//.test(filename)) throw rejected('参考素材需要使用当前项目中已保存的文件。')
  const file = resolve(root, filename)
  const canonicalRoot = await realpath(root).catch(() => '')
  const canonicalFile = await realpath(file).catch(() => '')
  if (!canonicalRoot || !canonicalFile.startsWith(canonicalRoot + sep) || !file.startsWith(resolve(root) + sep)) throw rejected(`找不到参考素材「${reference.title || kind}」。`)
  const info = await stat(file)
  const extension = extname(file).toLowerCase()
  const mimeType = reference.soundtrack || reference.voiceTrack ? soundtrackFileType(src) : (reference.workflowArchive ? canvasMimes : workflowMimes)[extension] ||
    ({'.gif':'image/gif','.mov':'video/quicktime'})[extension]
  if (!info.isFile() || !info.size || info.size > workflowFileLimit || !mimeType?.startsWith(kind + '/')) throw rejected(`参考素材「${reference.title || kind}」格式或大小不可用。`)
  const publicSource = location === 'canvas' && kind === 'video' && /^public-[a-f0-9]{64}\.(mp4|mov|webm)$/.test(file.split(sep).at(-1))
  return { ...reference, mimeType, bytes:info.size, modifiedAt:info.mtimeMs, ...(publicSource && {publicSource:true}) }
}

async function verifiedReference(store, item, reference) {
  const current = await describeFile(store,item,reference)
  if (reference.bytes != null && (current.bytes !== reference.bytes || current.modifiedAt !== reference.modifiedAt)) {
    throw rejected(`参考素材「${reference.title || reference.kind}」已变化，请刷新生成方案。`)
  }
  return current
}

function historicalReferences(take) {
  const {recipe,preparation} = take
  const native = approvedVideoReferences(take,{replay:true})
  if (native) return recipe.keyframe ? native.map(frame=>({...frame,role:'first_frame'})) : native
  if (recipe.keyframe) {
    const frame = preparation?.result?.frame || recipe.keyframe.reusableFrame
    if (!frame) throw rejected('所选历史版本的生成首帧无法确认，请重新选择本镜参考素材。')
    return [{...frame,role:'first_frame'}]
  }
  const referenceFree = recipe.kind === 'video' && recipe.mode === 'text' || recipe.kind === 'workflow' && recipe.inputs &&
    !Object.values(recipe.inputs).some(value=>value?.materialId || typeof value === 'string' && /^https?:\/\//i.test(value))
  const inputs = (recipe.kind === 'workflow' ? recipe.references : recipe.manifest) ?? (referenceFree ? [] : undefined)
  const design = preparation?.result?.design ?? (recipe.visualAssets || []).map(asset=>asset.file && {...asset.file,id:asset.id})
  if (!Array.isArray(inputs) || design.some(asset=>!asset)) throw rejected('所选历史版本的参考素材无法确认，请重新选择本镜参考素材。')
  const resolved = resolvedReferences(inputs,recipe.continuation,preparation?.result?.tail)
  if (resolved.some(ref=>!ref)) throw rejected('所选历史版本的上一镜尾帧无法确认，请重新选择本镜参考素材。')
  return [...resolved,...design]
}

async function materialPayload(store, item, reference) {
  const current = await verifiedReference(store,item,reference)
  if (current.url) return { kind:current.kind, url:current.url }
  if (current.kind === 'video' && current.archiveReplay) return { kind:'video', archived:true }
  const {root,name} = mediaFile(store,item,current)
  const file = resolve(root,name)
  const bytes = await readFile(file)
  return { kind:current.kind, ...(current.role && {role:current.role}), url:`data:${current.mimeType};base64,${bytes.toString('base64')}` }
}

async function snapshotVideoReference(store,item,canvasId,reference) {
  const current = await verifiedReference(store,item,reference)
  if (current.location !== 'canvas') return current
  const {root,name} = mediaFile(store,item,current)
  const {path,bytes,modifiedAt,publicSource,...metadata} = current
  if (publicSource) {
    const publicVideo = projectMedia(item).find(row=>row.kind === 'video' && /^https?:\/\//i.test(row.src) &&
      name.split('/').at(-1).split('.')[0] === 'public-' + createHash('sha256').update(row.src).digest('hex'))
    if (publicVideo) return describeFile(store,item,{...metadata,src:publicVideo.src,location:'project'})
  }
  const id = digest([item.id,canvasId,current.path,current.bytes,current.modifiedAt])
  const {src} = await importCanvasMaterial(store,{...current,id,file:resolve(root,name),mtimeMs:current.modifiedAt,
    mime:current.mimeType},clipSize)
  return describeFile(store,item,{...metadata,src,location:'project',origin:{...metadata.origin,canvasId,path}})
}

async function archiveVideoReference(store,itemId,{data,extension,duration,trimmed},signal) {
  const digest = createHash('sha256').update(itemId).update('\0').update(data).digest('hex')
  const name = 'video-reference-' + digest + '.' + extension
  const {src,bytes,modifiedAt} = await archiveMediaBytes(store,name,data,signal)
  return {src,bytes,modifiedAt,duration,trimmed}
}

function seriesForEpisode(state,item,{attached = false} = {}) {
  const link = item?.creativeBatchSource
  if (!link?.episode) return
  const owner = state.items.find(row=>row.id === link.itemId)
  const batch = owner?.creativeBriefBatches?.find(row=>row.id === link.batchId && row.threadId === link.threadId && row.series)
  const episode = batch?.directions.find(row=>row.id === link.directionId && row.episode === link.episode)
  if (!episode || (attached || episode.projectId) && episode.projectId !== item.id) return
  return {owner,batch}
}

function sharedVisualId(series,key) {
  const asset = series?.batch.series.visualDesign.assets.find(row=>row.key === key)
  if (!asset) return
  return visualAssetKey([series.owner.id,series.batch.id,key,asset.kind,asset.name,asset.description,
    series.batch.series.visualDesign.direction,series.batch.series.assetRatio])
}

export function createCreativeVideoTools(store, desk) {
  const canvas = desk.toonflow
  const visualAssets = creativeVisualAssets(store,desk)
  const resumed = new Map()
  const itemById = async id => {
    const item = (await store.read()).items.find(row => row.id === id)
    if (!item) throw rejected('找不到创作项目。')
    return item
  }

  function visualOwner(state,item,asset) {
    if (!asset.seriesKey) return item
    const series = seriesForEpisode(state,item,{attached:true})
    if (sharedVisualId(series,asset.seriesKey) !== (asset.seriesAssetId || asset.id)) throw rejected('短剧共同设定已更新，请重新核对参考图。')
    return series.owner
  }

  async function sharedImage(id,asset,approval,guard,options,recover = false) {
    const generate = recover ? visualAssets.recover : visualAssets.ensure
    if (!asset.seriesKey) return generate(id,asset,approval,guard,options)
    const state = await store.read()
    const child = state.items.find(row=>row.id === id)
    const owner = visualOwner(state,child,asset)
    const sharedGuard = (current,latest)=>{
      const active = latest.items.find(row=>row.id === id)
      return active && current.id === visualOwner(latest,active,asset).id && guard(active)
    }
    const src = await generate(owner.id,asset,approval,sharedGuard,options)
    if (src) {
      await recordGeneratedMaterial(store,id,{src,kind:'image',title:asset.title,guard:(latest,all)=>Boolean(visualOwner(all,latest,asset)) && guard(latest)})
    }
    return src
  }

  async function materializedDesign(item,recipe) {
    const state = await store.read()
    return Promise.all((recipe.visualAssets || []).map(async asset=>{
      if (asset.file) return asset.file
      const owner = visualOwner(state,item,asset)
      const src = owner.creativeVisualAssets?.[asset.id]?.status === 'completed' && await visualAssets.generatedFile(asset)
      return src ? describeFile(store,item,{kind:'image',title:asset.title,location:'project',src}) : asset
    }))
  }
  async function visualAssetRecipe(item, run, asset, imageProfile, series) {
    const title = visualAssetTitle(asset)
    const pinned = run.visualReferences && Object.hasOwn(run.visualReferences,asset.key) && run.visualReferences[asset.key]
    const images = itemMaterials(item).filter(row => row.kind === 'image' && projectMaterialFile(store,row.src))
    const reference = pinned && [...images,...(run.references || [])].find(row => row.id === pinned &&
      row.kind === 'image' && projectMaterialFile(store,row.src))
    const rows = pinned ? [reference].filter(Boolean)
      : images.filter(row => row.title === title && !/^media-desk\/files\/visual-[a-f0-9]{32}\./.test(row.src))
    if (pinned && !rows.length) throw rejected('参考图「' + title + '」已移除，请重新选择。')
    if (rows.length > 1) throw rejected('存在多张同名图片「' + title + '」，请选择要使用的一张。')
    const local = rows[0] && await describeFile(store,item,materialInputs(rows)[0])
    if (item.creativeBatchSource?.episode && !series && !pinned && !local) throw rejected('原短剧共同设定不可用，请重新选择参考图。')
    const official = !pinned && !local && series?.batch.series.visualDesign.assets.find(row=>row.key === asset.key &&
      row.kind === asset.kind && row.name === asset.name && row.description === asset.description &&
      series.batch.series.visualDesign.direction === run.plan.visualDesign.direction)
    const sharedId = official && sharedVisualId(series,asset.key)
    const ratio = asset.kind === 'character' ? '2:3' : official ? series.batch.series.assetRatio : run.plan.ratio
    const prompt = [asset.description,run.plan.visualDesign.direction,
      asset.kind === 'character' ? '单个角色，完整外观，干净的背景，画面中无文字。' : '以环境和空间为主体，画面中无文字。'].filter(Boolean).join('\n')
    let profile
    if (!local && !sharedId) profile = await imageProfile()
    const accountId = desk.activeCatalog?.()?.id
    const localImage = profile && imageApproval(profile,ratio)
    const identity = [asset.kind,title,prompt,ratio,profile?.provider,accountId,local?.src]
    const scopedId = visualAssetKey([item.id,identity,localImage,local?.bytes,local?.modifiedAt])
    const legacyId = visualAssetKey(identity)
    const legacy = item.creativeVisualAssets?.[legacyId]
    const id = sharedId || (!local && !item.creativeVisualAssets?.[scopedId] && legacy && legacy.status !== 'failed' ? legacyId : scopedId)
    const owner = sharedId ? series.owner : item
    const record = owner.creativeVisualAssets?.[id]
    if (local) return {recipe:{id,kind:'image',title,file:local},materialId:rows[0].id}
    if (record?.status === 'completed') {
      const src = await visualAssets.generatedFile({id})
      if (!src) throw rejected('参考图「' + title + '」的文件不可读取，请重新选择。')
      const file = await describeFile(store,item,{kind:'image',title,location:'project',src})
      return {recipe:{id:visualAssetKey([id,file.bytes,file.modifiedAt]),kind:'image',title,file,
        ...(sharedId && {seriesKey:asset.key,seriesAssetId:id})},materialId:images.find(row=>row.src === src)?.id}
    }
    if (sharedId) profile = await imageProfile()
    if (!profile || !imageReady({image:profile}) || !profile.levels?.['1K']?.[ratio]) {
      throw rejected('需要「' + title + '」的图片，请选择项目素材或配置支持 ' + ratio + ' 的图片模型。')
    }
    const {provider} = profile
    return {recipe:{id,kind:'image',title,provider,prompt,ratio,accountId,expectedImage:localImage || imageApproval(profile,ratio),
      ...(sharedId && {seriesKey:asset.key})},model:profile.label || profile.model || provider,
      status:record?.status,error:record?.error}
  }

  async function prepareVisualAsset(item,run,key,provider) {
    const asset = run.plan?.visualDesign?.assets.find(row=>row.key === key)
    if (!asset) throw rejected('找不到当前方案中的人物或场景。')
    const series = item.creativeBatchSource?.episode && seriesForEpisode(await store.read(),item)
    return visualAssetRecipe(item,run,asset,async ()=>provider
      ? desk.imageAdapter?.info(provider) : (await desk.settings.read?.())?.image,series)
  }
  async function targetFor(id, canvasId, connectionId, { reconnected = false, timeout = 1600 } = {}) {
    if (!canvas.ready) return null
    const interrupted = error=>scopeError(error) || ['TimeoutError','AbortError'].includes(error.name)
    if (connectionId) {
      try { return await canvas.canvasTarget(id,canvasId,AbortSignal.timeout(timeout),connectionId) }
      catch (error) {
        if (!reconnected) throw pending(error.message)
        if (!interrupted(error)) throw error
      }
    }
    try { return await canvas.canvasTarget(id,canvasId,AbortSignal.timeout(timeout)) }
    catch (error) { if (interrupted(error)) throw pending('请回到任务所在画布，等画布连接后重试。'); throw error }
  }

  async function historicalPrompt(take,signal) {
    const {recipe} = take
    if (recipe.kind !== 'workflow') return
    if (typeof recipe.inputs?.prompt === 'string') return recipe.inputs.prompt
    const spec = await desk.workflows.describe(recipe.workflowId,signal,{cached:true})
    const promptField = Object.keys(spec.fields).find(key=>spec.fields[key].type === 'prompt')
    return recipe.inputs?.[promptField]
  }

  async function previewNarration(run,{preserveCast = false} = {}) {
    const narration = []
    if (!run.delivery?.narration || run.voiceTrack) return {narration}
    const audio = await desk.audioAdapter?.listRelaySpeech?.() || { models:[], defaultId:'' }
    const numbers = run.nextNumbers?.length ? run.nextNumbers : run.scopeNumbers
    const shots = run.plan.shots.filter(shot=>!shot.sourceClip)
    const selected = shots.filter(shot=>!numbers?.length || numbers.includes(shot.no))
    const voices = dialogueVoices(preserveCast ? shots : selected,run.plan.voiceDirections)
    const multiVoice = Math.max(voices.length,run.seriesVoiceCount || 0) > 1
    const directions = new Map(voices.map(row => [row.name,row.description]))
    const fallback = audio.models.find(row => row.id === audio.defaultId)
    const provider = run.audioModel ? audio.models.find(row => row.id === run.audioModel)
      : (voices.length || multiVoice) && !fallback?.voiceInstructions ? audio.models.find(row => row.voiceInstructions) || fallback : fallback
    for (const shot of selected) {
      const lines = dialogueSlots(shot)
      if (lines.length > 12) {
        narration.push({number:shot.no,status:'draft',error:'此镜对白超过 12 句，请拆成多个镜头。'})
        continue
      }
      if (lines.some(row => row.limit > 0 && row.limit < 0.2)) {
        narration.push({number:shot.no,status:'draft',error:'当前镜头时长无法容纳这几句对白，请延长镜头或精简台词。'})
        continue
      }
      for (const { text, speaker, line, offset, limit } of lines) {
        const instructions = speaker && provider?.voiceInstructions
          ? '音色和说话方式：' + directions.get(speaker) + '。只朗读输入给出的台词正文。' : undefined
        const error = !provider ? run.audioModel ? '所选配音模型已不可用，请重新选择。' : '中转站没有可用的配音模型。'
          : multiVoice && !provider.voiceInstructions ? '多角色对白需要支持音色描述的配音模型，请重新选择。' : undefined
        narration.push({ number:shot.no, status:'draft', ...(line && { line, speaker, offset, limit }),
          ...(error ? { error } : { route:provider.label || provider.id,price:'暂无配音费用估算',
            recipe:{ provider:provider.id, text, accountId:desk.activeCatalog?.()?.id, ...(instructions && {instructions}),
              ...(provider.routeRevision && {routeRevision:provider.routeRevision}) } }),
        })
      }
    }
    return {narration,audioModels:audio.models}
  }

  async function preview(item, run, {confirming = false} = {}) {
    const [models, settings, {narration,audioModels}] = await Promise.all([canvas.listVideoModels(), desk.settings.readRaw(), previewNarration(run)])
    const workflowRows = desk.workflows.list().rows.filter(row => row.available && row.kind !== 'audio_sec_cost' &&
      (row.kind !== 'local_comfyui' || row.videoOutput && (run.workflowId === row.id ||
        Object.values(run.shotRoutes || {}).some(route=>route?.workflowId === row.id))))
    const readyModels = models.filter(row => !row.unavailableReason)
    const choices = { models:readyModels.map(({id,label}) => ({id,label})), workflows:workflowRows.map(({id,name}) => ({id,label:name})),
      ...(audioModels && {audio:audioModels}) }
    const graph = item.videoProject?.toonflow
    const auxiliary = usesAuxiliaryCanvas(item,run)
    const canvasId = run.canvasId || graph?.canvasId
    let target
    if (canvasId && (!auxiliary || run.steps?.some(step=>step.nodeId) || run.shotRevision?.step?.nodeId)) {
      target = await targetFor(item.id, canvasId, run.connectionId, {reconnected:true,timeout:4500}).catch(() => null)
    }
    const freshWorkflows = new Map()
    const describeWorkflow = id => {
      if (!freshWorkflows.has(id)) freshWorkflows.set(id,desk.workflows.describe(id,AbortSignal.timeout(4500))
        .then(spec => ({id,spec}), error => ({id,error:error.message})))
      return freshWorkflows.get(id)
    }
    async function discoverWorkflows() {
      const deadline = AbortSignal.timeout(4500)
      let index = 0
      const results = []
      await Promise.all(Array.from({length:Math.min(5,workflowRows.length)},async () => {
        while (index < workflowRows.length && !deadline.aborted) {
          const position = index++
          const {id} = workflowRows[position]
          results[position] = await desk.workflows.describe(id,deadline,{cached:true})
            .then(spec => ({id,spec}), error => ({id,error:error.message}))
        }
      }))
      return workflowRows.map(({id},position) => results[position] || {id,error:'工作流尚未完成兼容性校验。'})
    }
    const workflowDetails = discoverWorkflows()
    const imageSizes = new Map()
    const audioDurations = new Map()
    async function inputImageSize(ref) {
      const {root,name} = mediaFile(store,item,ref)
      const file = resolve(root,name)
      if (!imageSizes.has(file)) imageSizes.set(file,imagePixelSize(file))
      return imageSizes.get(file)
    }
    async function referenceAudioDuration(ref) {
      const {root,name} = mediaFile(store,item,ref)
      const source = ref.url ? {url:ref.url} : {file:resolve(root,name)}
      const key = source.url || source.file
      if (!audioDurations.has(key)) audioDurations.set(key, measureReference('audio',source,AbortSignal.timeout(15_000)))
      return audioDurations.get(key)
    }
    const reusable = !run.shotRevision && !/重新生成|重做|重拍|再出一版/.test(run.message)
    let managedImage
    const imageProfile = () => managedImage ??= Promise.resolve(desk.settings.read?.()).then(settings=>settings?.image)
    const series = item.creativeBatchSource?.episode && seriesForEpisode(await store.read(),item)
    const visualSlots = await Promise.all((run.plan.visualDesign?.assets || []).map(async asset => {
      try { return {key:asset.key,...await visualAssetRecipe(item,run,asset,imageProfile,series)} }
      catch (error) { return {key:asset.key,error:error.message} }
    }))
    const designFiles = new Set(visualSlots.filter(slot=>slot.recipe?.file && (run.visualImages ||
      run.visualReferences && Object.hasOwn(run.visualReferences,slot.key))).map(slot=>slot.recipe.file.src))
    const steps = []
    for (const shot of run.plan.shots) {
      const prior = run.steps?.find(step => step.number === shot.no)
      const {shot:oldShot,nodeId:storyboardNode,references:savedLinks} = projectShotBinding(item,run,shot.no - 1)
      const priorBinding = auxiliary && (run.shotRevision?.number === shot.no ? run.shotRevision.step : prior)
      const nodeId = priorBinding?.recipe?.kind === 'video' ? priorBinding.nodeId : storyboardNode
      const row = { number:shot.no, nodeId:nodeId || undefined, status:'draft' }
      const references = referencesForShot(run,shot.no).filter(ref=>run.shotReferences && Object.hasOwn(run.shotReferences,shot.no) ||
        !designFiles.has(ref.src))
      const revision = shot.no === run.shotRevision?.number && run.shotRevision
      const source = revision?.source
      const originalRecipe = source?.recipe
      const reuseReferences = source && !revision.updatedReferences
      const technical = revision?.repair?.kind === 'technical'
      const fixedDuration = revision?.explicitDuration || source?.output?.duration || originalRecipe?.duration ||
        originalRecipe?.inputs?.duration || originalRecipe?.inputs?.video_duration
      const compared = run.comparisonParentId && source && expectedShotVideo(source,run.plan)
      const required = technical ? revision.repair.expected : compared
        ? {duration:compared.duration,ratio:compared.ratio}
        : fixedDuration ? {duration:shot.seconds} : undefined
      const shotRoute = run.shotRoutes?.[shot.no]
      const requested = shotRoute ||
        (!technical && (run.workflowId ? {kind:'workflow',id:run.workflowId} : run.model ? {kind:'video',id:run.model} : undefined))
      try {
        if (run.shotRevision && shot.no !== run.shotRevision.number) { steps.push(prior || row); continue }
        if (run.scopeNumbers?.length && !run.scopeNumbers.includes(shot.no)) {
          steps.push({...row,status:'excluded'})
          continue
        }
        const musicCut = run.plan.musicVideo?.cuts[shot.no - 1]
        if (musicCut && shot.seconds + 1e-6 < musicCut.to - musicCut.from) {
          throw rejected('生成时长短于该镜在歌曲中的时间，请延长生成时长。')
        }
        if (shot.sourceClip) {
          if (shotRoute) throw rejected('此镜同时选择了实拍素材和生成工具，请保留一种方式。')
          const {id,from} = shot.sourceClip
          const source = run.footageSources?.find(ref=>ref.id === id)
          if (!source || !/^media-desk\/files\//.test(source.src || '')) throw rejected('请重新引用可读取的本地视频素材。')
          const duration = shot.seconds
          const checked = await localClipPreview(store,source.src,from,duration)
          const title = source.title || '实拍素材'
          steps.push({...row,...(priorBinding?.recipe?.kind === 'footage' && {nodeId:priorBinding.nodeId}),
            route:'使用实拍选段',price:'无需生成费用',inputs:[source],
            output:{duration},recipe:{kind:'footage',src:source.src,title,from,duration,...checked}})
          continue
        }
        const continuity = []
        for (const asset of reuseReferences ? [] : shotVisualAssets(run.plan,shot)) {
          const pinned = run.visualReferences && Object.hasOwn(run.visualReferences,asset.key)
          const job = run.visualJobs && Object.hasOwn(run.visualJobs,asset.key) && run.visualJobs[asset.key]
          if (!run.visualImages && !pinned && !job) continue
          const slot = visualSlots.find(row=>row.key === asset.key)
          if (!slot?.recipe || !slot.recipe.file && (job || ['unknown','submitting'].includes(slot.status))) {
            throw rejected(job?.error || slot?.error || '请先完成本镜所需的视觉参考图。')
          }
          continuity.push(slot.recipe)
        }
        let live
        if (target && nodeId) {
          const lookup = (await canvas.call('getCanvasNodes',{nodeIds:[nodeId],fields:['type']},target)).details?.nodes
          if (!lookup?.some(node => node.id === nodeId && node.type === 'remote-videoGenerationNode')) throw rejected('原分镜视频节点已移除，请同步画布后再预览。')
          if (!reuseReferences) live = (await canvas.call('nodeTools', { nodeId,name:'node:readVideoInput',args:{} }, target)).details
        } else if (!target && nodeId && !run.comparisonParentId) {
          throw pending('请回到原画布核对镜头的模型和参考素材。')
        }
        if (live?.emptyInputs?.some(ref => ref.dataType !== 'STRING')) throw rejected('此镜有空的媒体引用，请补素材或移除空引用后更新预览。')
        // Links imported from a saved plan mirror project references. Use this run's frozen choices for that part of the input.
        const mirrored = live && await importedShotInputs(canvas,target,nodeId,savedLinks) || []
        const canvasInputs = nativeInputs(live?.input,live?.mediaOrigins).filter(row=>!mirrored.some(edge=>row.origin
          ? row.origin.source === edge.source && row.origin.sourceHandle === edge.sourceHandle : row.path === edge.path))
        const paths = new Set(canvasInputs.map(row=>row.path))
        const alreadyLinked = new Set(savedLinks?.materials?.filter(row=>paths.has(row.path)).map(row=>row.src))
        const timelineAudio = [run.voiceTrack,run.soundtrack].filter(track=>track?.src).map(track=>({track,
          node:graph?.audioNodes?.[track.src],file:projectMaterialFile(store,track.src)?.name}))
        const isTimelineAudio = ref=>ref.kind === 'audio' && timelineAudio.some(({track,node,file})=>{
          if (ref.src === track.src || node && ref.origin?.source === node || file && ref.path === 'deepoperation/' + file) return true
          if (track.canvasId !== target?.canvasId) return false
          if (track.canvasMediaPath && ref.path === track.canvasMediaPath) return true
          return track.nodeId && ref.origin?.source === track.nodeId &&
            (!track.outputId || !ref.origin.sourceHandle || ref.origin.sourceHandle === track.outputId)
        })
        const original = (reuseReferences ? historicalReferences(source) : [...canvasInputs, ...materialInputs(references.filter(row=>!alreadyLinked.has(row.src)))])
          .filter(ref=>!isTimelineAudio(ref))
        const completed = reusable && !(run.dramaRevision && oldShot?.previousDramaRequests?.length) && !shot.continueFromPrevious && !original.length && !continuity.length && !run.visualImages &&
          !prior?.requestId && prior?.status !== 'failed' && !prior?.previousFailure && oldShot &&
          (oldShot.prompt || oldShot.visual) === shot.prompt && oldShot.seconds === shot.seconds && !requested &&
          JSON.stringify([visualDesign(item.videoProject?.visualDesign),visualReferences(oldShot.visualRefs,visualDesign(item.videoProject?.visualDesign))]) ===
            JSON.stringify([visualDesign(run.plan.visualDesign),visualReferences(shot.visualRefs,visualDesign(run.plan.visualDesign))]) &&
          existingCreativeVideo(item,shot.no,run)
        if (completed) { steps.push({ ...row, ...completed, route:'沿用现有成片' }); continue }
        if (!reuseReferences && !live && shot.src && !original.some(row => row.src === shot.src)) original.push({ location:'project', kind:'image', src:shot.src, title:'分镜画稿' })
        const seen = new Set()
        const depthId = run.dramaRevision && oldShot?.directorReferences?.depth?.id
        const depthSource = depthId && itemMaterials(item).find(row => row.id === depthId && row.kind === 'image')
        const depthRef = depthSource && await describeFile(store,item,materialInputs([depthSource])[0])
        const sourceRefs = []
        const excludedOversized = []
        const canvasPaths = new Set(canvasInputs.map(c => c.path).filter(Boolean))
        for (const ref of original) {
          const saved = await (reuseReferences ? verifiedReference : describeFile)(store,item,ref)
          const key = JSON.stringify([saved.url || saved.path || saved.src,saved.role])
          if (seen.has(key)) continue
          seen.add(key)
          if (!reuseReferences && run.plan.shots.length > 1 && saved.kind === 'video' && !saved.archiveReplay && !saved.publicSource &&
              saved.bytes > clipSize && !canvasPaths.has(saved.path)) {
            excludedOversized.push(saved)
            continue
          }
          sourceRefs.push({...saved,id:saved.id || digest([item.id,key])})
        }
        if (excludedOversized.length) {
          const mb = Math.round((excludedOversized[0].bytes / (1024 * 1024)) * 10) / 10
          row.continuityNote = `已自动将超大原片（${mb} MB）仅用于剧本与节奏拆解，不直接作为单镜视频输入（超出 24 MB 上限）；如需引用原片画面，可按分镜自动切片。`
        }
        let continuationInput
        let continuation
        const suggestedTail = Boolean(shot.continuityReason)
        if (shot.continueFromPrevious && !reuseReferences) {
          const number = shot.no - 1
          const previous = run.steps?.find(step=>step.number === number)
          const candidate = steps.find(step=>step.number === number)
          const scope = run.nextNumbers?.length ? run.nextNumbers : run.scopeNumbers
          const generatingPrevious = !run.shotRevision && (!scope?.length || scope.includes(number)) && candidate?.recipe && !candidate.error
          const take = previous?.status === 'completed' ? previous
            : candidate?.status === 'completed' ? candidate
            : !generatingPrevious ? existingCreativeVideo(item,number,run) : undefined
          const alreadyFramed = sourceRefs.some(ref=>ref.role === 'first_frame')
          const asset = take && !alreadyFramed && await creativeShotAsset(store,take)
          const blockedTake = take && (!asset || take.quality?.status === 'blocked')
          if (alreadyFramed || !take && !generatingPrevious || blockedTake) {
            const previousErroredInBatch = !alreadyFramed && !blockedTake && !take && Boolean(candidate?.error)
            const reason = alreadyFramed ? '此镜已有指定的首帧。' : blockedTake ? `第 ${number} 镜的成片暂不可读取。`
              : previousErroredInBatch ? `第 ${number} 镜暂未匹配路线，待前置调整后自动衔接。` : `本次范围没有可用的第 ${number} 镜成片。`
            if (!suggestedTail && !previousErroredInBatch) throw rejected(alreadyFramed ? '此镜已有首帧。请移除该首帧或关闭尾帧衔接。'
              : blockedTake ? `第 ${number} 镜成片不可读取。请检查上一镜文件。` : `请先完成第 ${number} 镜，或把它纳入本次生成。`)
            row.continuityNote = [row.continuityNote, reason + '已按独立镜头预览。'].filter(Boolean).join(' ')
          } else {
            const id = digest([run.id,shot.no,'previous-tail'])
            const title = `第 ${number} 镜尾帧`
            continuationInput = {id,kind:'image',title,role:'first_frame',mimeType:'image/jpeg'}
            continuation = {number,inputId:id,...(take && {source:{versionId:take.versionId,version:take.versionNumber,src:take.src,asset}})}
          }
        }
        await Promise.all(sourceRefs.filter(ref=>ref.kind === 'audio').map(async ref=>{ref.duration = await referenceAudioDuration(ref)}))
        const usedImages = new Set(sourceRefs.flatMap(ref=>ref.kind === 'image' && ref.src ? [ref.src] : []))
        const designRefs = continuity.filter(asset => {
          if (!asset.file) return true
          if (usedImages.has(asset.file.src)) return false
          usedImages.add(asset.file.src)
          return true
        })
        const duration = required?.duration ?? shot.seconds
        const ratio = required?.ratio || source?.output?.ratio || originalRecipe?.ratio || run.plan.ratio
        const fromNode = !source && live?.input?.prompt && oldShot && (oldShot.prompt || oldShot.visual) === shot.prompt
        let plannedPrompt = run.comparisonParentId && originalRecipe?.prompt || (fromNode ? live.input.prompt : shot.prompt)
        const sourceText = [item.title,item.body].filter(Boolean).join('\n\n')
        plannedPrompt = plannedPrompt.split(/(?=(?:^|\n\n)参考 \d+：\n)/).filter(block => {
          const prefix = /^(?:\n\n)?参考 \d+：\n/.exec(block)
          return !prefix || block.slice(prefix[0].length) !== sourceText
        }).join('').trim()
        if (!source) plannedPrompt = visualPrompt(plannedPrompt,run.plan,shot)
        if (run.voiceTrack && plannedPrompt && !run.comparisonParentId) plannedPrompt = '本镜只制作画面。忽略下文的口播、旁白、对白或发声要求，成片声音由单独的录音轨提供。\n' + plannedPrompt
        const configured = live?.config?.providerId === 'deepoperation' && live?.config.modelId !== 'default' && live?.config.modelId
        const nodeModel = configured && knownRoute(models, configured)
        const defaultModel = settings.modelDefaults?.video && knownRoute(models, settings.modelDefaults.video)
        const explicit = requested?.kind === 'video' && (shotRoute ? models.find(model=>model.id === shotRoute.id) : knownRoute(models,requested.id))
        async function matchRoutes(continuationInput) {
          const prompt = continuationInput ? '从所给的首帧连续开始，保持主体、场景和已有动作，继续呈现以下镜头。\n' + plannedPrompt : plannedPrompt
          if (!prompt || prompt.length > VIDEO_PROMPT_LIMIT) return {routeError:'生成提示词为空或超过长度限制。'}
          const refs = continuationInput ? [continuationInput,...sourceRefs] : sourceRefs
          const withDesign = [...refs, ...designRefs.map(asset => asset.file || asset)]
          const inputs = [...refs,...designRefs]
          const countIssue = referenceLimitError(withDesign, {requireDuration:false, requireVisual:false,limits:REFERENCE_SELECTION_LIMITS})
          if (countIssue) return {routeError:countIssue}
          const prerequisites = [...(continuationInput ? [continuationInput.title + '作为首帧'] : []),
            ...designRefs.filter(asset => !asset.file).map(asset => asset.title + ' · ' +
            (item.creativeVisualAssets?.[asset.id]?.status === 'completed' ? '复用共享参考图' : '生成共享参考图 · 暂无费用估算'))]
          const profile = refs.length || run.comparisonParentId ? undefined : await imageProfile()
          const frame = refs.find(ref => ref.role === 'first_frame') || refs.find(ref => ref.kind === 'image')
          const [width,height] = ratio.split(':').map(Number)
          const imageSize = continuationInput && width && height ? {width,height} : frame && !frame.url && models.some(model => model.videoRatios?.length === 0 &&
            model.mode?.some(value => typeof value === 'string' && value !== 'text')) ? await inputImageSize(frame) : undefined
          const totalBytes = withDesign.reduce((sum, ref) => sum + (ref.archiveReplay || ref.publicSource ? 0 : ref.bytes || 0),0)
          const mediaIssue = totalBytes > clipSize ? '视频模型的本地参考素材合计最多 24 MB。'
            : referenceLimitError(withDesign,{limits:REFERENCE_SELECTION_LIMITS,requireDuration:false})
          const native = models.map(model => {
            const match = mediaIssue ? {reason:mediaIssue}
              : matchVideoRoute(model,{duration,ratio,resolution:required?.resolution || originalRecipe?.resolution || live?.config?.resolution,
                nativeMode:originalRecipe?.mode || live?.config?.mode,required,
                refs,visualAssets:designRefs,imageSize,imageProfile:profile && imageReady({image:profile}) ? profile : undefined})
            const reason = !match.reason && model.verifyCanvasOutput &&
              desk.video.adapter?.outputIssue?.(model.id,{duration,ratio,resolution:match.resolution})
            return {model,...match,...(reason && {reason})}
          })
          const compatible = native.filter(row => !row.reason)
          const confirmed = run.stage === 'execute' && (prior?.requestId || prior?.previousFailure) && prior?.recipe
          const previousVideo = confirmed?.kind === 'video' && compatible.find(row => row.model.id === confirmed.provider)
          const verified = compatible.filter(row => row.outputRatio)
          const preferred = previousVideo || verified.find(row => row.model === nodeModel) || verified.find(row => row.model === defaultModel)
          const known = verified.filter(row => row.model.mode?.length || row.model.durationResolutionMap?.length)
          const automatic = preferred || known.find(row => !row.keyframe) || known[0]
          const chosen = requested ? compatible.find(row => row.model === explicit) : automatic
          const routeChoices = native.filter(row => !row.model.unavailableReason || row.model === explicit)
            .map(({model,reason}) => ({kind:'video',id:model.id,label:model.label || model.id,reason,
              ...(run.comparisonParentId && {family:model.model,preferred:model === defaultModel})}))
          const workflowCandidates = []
          const details = [...await workflowDetails]
          const requestedWorkflowId = requested?.kind === 'workflow' ? requested.id
            : confirmed?.kind === 'workflow' ? confirmed.workflowId : confirming && prior?.recipe?.kind === 'workflow' ? prior.recipe.workflowId : undefined
          if (requestedWorkflowId) {
            const chosenSpec = await describeWorkflow(requestedWorkflowId)
            const position = details.findIndex(row => row.id === requestedWorkflowId)
            if (position < 0) details.push(chosenSpec)
            else details[position] = chosenSpec
          }
          for (const {id,spec,error} of details) {
            const option = {kind:'workflow',id,label:spec?.name || workflowRows.find(row => row.id === id)?.name}
            if (!spec) { routeChoices.push({...option,reason:error || '工作流尚未完成兼容性校验。'}); continue }
            try {
              let originalInputs
              if (originalRecipe?.kind === 'workflow' && originalRecipe.workflowId === id) {
                const originalRun = item.workflowRuns?.find(row=>row.requestId === source.versionId && row.status === 'completed' &&
                  row.accountId === originalRecipe.accountId && row.nodeId === source.nodeId && row.workflowId === id)
                const savedScalars = Object.fromEntries((originalRun?.configuration || []).filter(({field})=>
                  Object.hasOwn(spec.fields,field) && !isGenerationMaterial({kind:spec.fields[field].type})).map(({field,value})=>[field,value]))
                const savedInputs = {...savedScalars,...originalRecipe.inputs}
                originalInputs = reuseReferences ? savedInputs : Object.fromEntries(Object.entries(savedInputs)
                  .filter(([field])=>!isGenerationMaterial({kind:spec.fields[field]?.type})))
              }
              const depthField = depthRef && Object.keys(spec.fields).find(name => /(^|_)depth(_|$)/i.test(name) && spec.fields[name].type === 'image')
              const match = matchWorkflowRoute(spec,{prompt,duration,ratio,refs:depthField ? [...inputs,depthRef] : inputs,required,
                originalInputs:depthField ? {...originalInputs,[depthField]:{materialId:depthRef.id}} : originalInputs,
                automatic:requested?.kind !== 'workflow' || requested.id !== id})
              workflowCandidates.push({spec,...match,...(depthField && {depthRef})})
              routeChoices.push(option)
            } catch (error) { routeChoices.push({...option,reason:error.message}) }
          }
          const selectedWorkflow = requested
            ? requested.kind === 'workflow' && workflowCandidates.find(row => row.spec.id === requested.id)
            : workflowCandidates.find(row => confirmed?.workflowId === row.spec.id) || workflowCandidates.find(row => row.depthRef) ||
              (!chosen || chosen.keyframe && !preferred) && workflowCandidates[0]
          return {refs,withDesign,inputs,prerequisites,prompt,routeChoices,profile,previousVideo,chosen,selectedWorkflow}
        }
        let match = await matchRoutes(continuationInput)
        const preferredModelId = nodeModel?.id || defaultModel?.id
        const lostPreferred = !requested && preferredModelId && match.chosen?.model.id !== preferredModelId
        const noRoute = !match.chosen && !match.selectedWorkflow
        if (suggestedTail && continuation && (noRoute || lostPreferred)) {
          const standalone = await matchRoutes()
          if (noRoute && (standalone.chosen || standalone.selectedWorkflow) || standalone.chosen?.model.id === preferredModelId && lostPreferred) {
            match = standalone
            continuation = undefined
            row.continuityNote = '当前生成工具与上一镜尾帧不兼容，已按独立镜头预览。'
          }
        }
        if (match.routeError) throw rejected(match.routeError)
        const {refs,withDesign,inputs,prerequisites,prompt,routeChoices,profile,previousVideo,chosen,selectedWorkflow} = match
        if (selectedWorkflow) {
          const {spec,inputs:params,quote,output,depthRef} = selectedWorkflow
          const price = quote.kind === 'local_comfyui' ? '本机运行' : [...new Set([quote.offPeak,quote.peak])].sort((a,b) => a-b)
            .map(rate => '¥' + ((quote.seconds ? Math.max(quote.minimum,rate * quote.seconds) : rate) / 1000).toFixed(3))
            .join(' – ') + (quote.seconds ? '' : ' / 秒')
          const originalNode = !run.comparisonParentId && originalRecipe?.kind === 'workflow' && originalRecipe.workflowId === spec.id ? source.nodeId
            : priorBinding?.recipe?.kind === 'workflow' ? priorBinding.nodeId : undefined
          steps.push({ ...row,nodeId:originalNode,inputs,prerequisites,routeChoices,route:spec.name,price,output,
            routeReason:requested ? '按指定工作流' : '匹配本镜素材与输出规格的工作流',
            recipe:{kind:'workflow',workflowId:spec.id,accountId:spec.accountId,prompt,inputs:params,quote,visualAssets:designRefs,references:depthRef ? [...refs,depthRef] : refs,
              ...(continuation && {continuation}),
              ...(required?.hasAudio && {generateAudio:true})} })
        } else if (chosen) {
          const {model,mode,resolution,keyframe,outputRatio} = chosen
          const generateAudio = model.audio === 'optional' ? !run.voiceTrack && (required?.hasAudio || (originalRecipe?.generateAudio ??
            (!musicCut && !(run.delivery?.narration && shot.voice) && live?.input?.generateAudio !== false))) : undefined
          const estimate = await desk.video.adapter?.estimate?.(model.id, {duration,resolution,ratio,generateAudio,hasReferences:!!(withDesign.length || keyframe)}).catch(() => null)
          const recipe = { kind:'video', provider:model.id, prompt, duration, ratio, resolution, generateAudio,
            manifest:roleForMode(refs,mode),keyframe,visualAssets:designRefs,mode,quote:estimate?.price || '暂无费用估算',accountId:desk.activeCatalog?.()?.id,
            ...(estimate?.cost && {cost:estimate.cost}),
            ...(continuation && {continuation:{...continuation,...(model.videoRatios?.length === 0 && {requireRatio:true})}}) }
          let frameLabel = keyframe?.label
          if (keyframe) {
            const signature = keyframeSignature(run.plan,shot,recipe)
            const title = signedFrameTitle(run,shot.no,signature)
            const priorFrame = prior?.recipe?.keyframe
            const legacyMatch = priorFrame && !priorFrame.signature && run.stage === 'execute' && oldShot &&
              keyframeSignature(item.videoProject,oldShot,prior.recipe,await materializedDesign(item,prior.recipe)) === signature
            const oldTitle = priorFrame?.signature === signature ? priorFrame.title : legacyMatch ? legacyFrameTitle(run,prior) : undefined
            const saved = item.materials?.find(row=>row.kind === 'image' && projectMaterialFile(store,row.src) &&
              (row.title === title || oldTitle && row.title === oldTitle))
            const reusableFrame = saved && await describeFile(store,item,{kind:'image',title:saved.title,location:'project',src:saved.src})
            recipe.keyframe = {...keyframe,signature,title:reusableFrame?.title || title,
              ...(profile && {expectedImage:imageApproval(profile,ratio)}),...(reusableFrame && {reusableFrame})}
            if (reusableFrame) frameLabel = '复用已有分镜首帧'
          }
          const routeReason = requested ? '按指定模型' : previousVideo === chosen ? '沿用上一版确认的模型'
            : model === nodeModel ? '沿用兼容的节点模型' : model === defaultModel ? '沿用兼容的工作台默认模型' : '匹配本镜素材与输出规格的模型'
          steps.push({ ...row,inputs,routeChoices,route:model.label || model.id,routeReason,price:recipe.quote,
            output:{duration,ratio:outputRatio,resolution},
            prerequisites:[...prerequisites,...(frameLabel ? [frameLabel] : [])],recipe })
        } else {
          const choice = routeChoices.find(option => option.kind === requested?.kind && option.id === (explicit?.id || requested.id))
          const sharedReasons = [...new Set(routeChoices.map(option => option.reason).filter(Boolean))]
          const concreteReason = sharedReasons.length === 1 ? sharedReasons[0] : undefined
          steps.push({...row,inputs,routeChoices,prerequisites,error:choice?.reason || (requested ? '所选生成工具当前不可用。'
            : technical ? '暂无同时满足审核规格和当前参考素材的生成工具。'
            : concreteReason || '当前素材、时长与画幅没有匹配的生成路线，请调整本镜配置。')})
        }
      } catch (error) {
        steps.push({ ...row, inputs:references.filter(isGenerationMaterial), error:error.message,
          ...(error.waitForCanvas && {waitForCanvas:true}) })
      }
    }
    for (const kind of ['video','workflow']) {
      for (const option of choices[kind === 'video' ? 'models' : 'workflows']) {
        const incompatible = steps.find(step => !run.shotRoutes?.[step.number] &&
          step.routeChoices?.some(route => route.kind === kind && route.id === option.id && route.reason))
        if (incompatible) option.reason = `第 ${incompatible.number} 镜不兼容`
      }
    }
    let soundtrack = run.soundtrack
    let soundtrackError
    if (run.soundtrack) {
      try {
        if (!soundtrackFileType(run.soundtrack.src)) {
          throw rejected('配乐请选择已保存的 MP3、WAV、M4A、AAC、OGG 或 Opus 音频。')
        }
        if (run.stage === 'plan' || run.plan.musicVideo) {
          soundtrack = await describeFile(store,item,{...run.soundtrack,kind:'audio',location:'project',soundtrack:true})
          const {root,name} = mediaFile(store,item,soundtrack)
          soundtrack.duration = run.soundtrack.bytes === soundtrack.bytes && run.soundtrack.modifiedAt === soundtrack.modifiedAt && run.soundtrack.duration
            || await measureReference('audio',{file:resolve(root,name)})
          if (soundtrack.duration < 1) throw rejected('配乐至少需要 1 秒。')
          const timing = run.plan.musicVideo
          if (timing && (soundtrack.id !== timing.sourceId || soundtrack.bytes !== timing.bytes ||
              soundtrack.modifiedAt !== timing.modifiedAt || soundtrack.duration + 0.02 < timing.sourceStart + timing.duration)) {
            throw rejected('歌曲与分镜分析时的文件不同，请重新策划音乐视频。')
          }
        }
      } catch (error) { soundtrackError = error.message }
    }
    let voiceTrack = run.voiceTrack
    let voiceTrackError
    if (voiceTrack && run.stage === 'plan') {
      try {
        if (!/^media-desk\/files\/[^/]+$/.test(voiceTrack.src || '') || !soundtrackFileType(voiceTrack.src)) {
          throw rejected('请使用已保存到项目的 MP3、WAV、M4A、AAC、OGG 或 Opus 录音。')
        }
        const saved = await describeFile(store,item,{...voiceTrack,kind:'audio',location:'project',voiceTrack:true})
        voiceTrack = {...saved,duration:voiceTrack.bytes === saved.bytes && voiceTrack.modifiedAt === saved.modifiedAt && voiceTrack.duration
          || await referenceAudioDuration(saved)}
        const pictureSeconds = run.plan.shots.reduce((total,shot)=>total + (steps.find(row=>row.number === shot.no)?.output?.duration || shot.seconds),0)
        if (voiceTrack.duration <= 0) throw rejected('无法读取旁白录音时长。')
        if (voiceTrack.duration > pictureSeconds + 1e-6) {
          throw rejected(`旁白录音长 ${Number(voiceTrack.duration.toFixed(2))} 秒，当前画面约 ${Number(pictureSeconds.toFixed(2))} 秒。请延长分镜或换一份较短的录音。`)
        }
      } catch (error) { voiceTrackError = error.message }
    }
    return { steps, choices, narration, soundtrack, soundtrackError, voiceTrack, voiceTrackError, visualSlots }
  }

  async function bindWorkflowDraft(item, target, graph, nodeId, run, step) {
    const { recipe } = step
    const spec = await desk.workflows.describe(recipe.workflowId,undefined,{cached:true})
    if (spec.accountId !== recipe.accountId) throw rejected('中转站账户已切换，请更新生成预览。')
    const promptField = Object.keys(spec.fields).find(field=>spec.fields[field].type === 'prompt')
    const inputs = Object.entries(recipe.inputs)
    const refs = new Map([...(resolvedReferences(recipe.references,recipe.continuation,step.preparation?.result?.tail) || referencesForShot(run,step.number)), ...(recipe.visualAssets || [])
      .filter(asset=>asset.file).map(asset=>({...asset.file,id:asset.id})), ...(step.preparation?.result?.design || [])].filter(Boolean).map(ref=>[ref.id,ref]))
    const call = (name,args) => canvas.call(name,args,target)
    const checkpoint = update => store.mutate('',state => {
      const saved = state.items.find(row=>row.id === item.id)?.videoProject?.toonflow
      if (!saved || target.canvasId !== (run.canvasId || saved.canvasId)) throw pending('画布已切换，请回到原画布。')
      update(saved)
    },{undoable:false})
    const sources = new Map()
    const references = []
    const values = Object.fromEntries(inputs.filter(([field])=>field !== promptField && !['image','video','audio'].includes(spec.fields[field]?.type)))
    for (const [field, value] of inputs) {
      const kind = spec.fields[field]?.type
      if (!['image','video','audio'].includes(kind)) continue
      const source = typeof value === 'string' ? {kind,location:'project',src:value,title:'链接素材'} : refs.get(value?.materialId)
      if (!source) throw rejected(`找不到工作流参数「${field}」的已确认素材。`)
      const asset = await verifiedReference(store,item,{location:'project',...source})
      const local = /^\/?media-desk\/(?:assets|files)\/([\w.-]+)$/.exec(asset.src || '')
      const fingerprint = local && mediaFingerprint(local[1],{size:asset.bytes,mtimeMs:asset.modifiedAt})
      const path = asset.path || (fingerprint && `deepoperation/checked-${createHash('sha256').update(fingerprint).digest('hex')}${extname(local[1])}`)
      const key = JSON.stringify([target.canvasId,kind,path || asset.src])
      let binding = sources.get(key)
      if (!binding) {
        const prefix = asset.url && 'deepoperation/public-' + createHash('sha256').update(asset.url).digest('hex') + '.'
        const savedNode = graph.workflowReferenceNodes?.[key]
        const inspect = async (id, outputId) => {
          const node = (await call('getCanvasNodes',{nodeIds:[id],fields:['type','outputs']}).catch(error => {
            if (!error.message.includes(`节点不存在：${id}`)) throw error
          }))?.details?.nodes?.[0]
          const matches = Object.entries(node?.outputs || {}).find(([port, output])=>{
            const url = output?.value?.url
            return (!outputId || port === outputId) && output?.dataType === kind.toUpperCase() && typeof url === 'string' &&
              (path ? url === path : prefix && url.startsWith(prefix))
          })
          return { exists:node?.type === `remote-${kind}Node`, empty:!Object.keys(node?.outputs || {}).length, binding:matches &&
            {kind,title:asset.title,nodeId:id,outputId:matches[0],path:matches[1].value.url,src:asset.src} }
        }
        let emptyNode
        for (const candidate of new Set([asset.origin?.source,savedNode].filter(Boolean))) {
          const result = await inspect(candidate,candidate === asset.origin?.source ? asset.origin.sourceHandle : undefined)
          if (result.binding) { binding = result.binding; break }
          if (candidate === savedNode && result.exists && result.empty) emptyNode = candidate
        }
        if (!binding) {
          const id = await canvas.writeCanvasAsset(store,target,asset,{x:530,y:(step.number - 1) * 370 + sources.size * 235},emptyNode,async id=>{
            await checkpoint(row=>{ (row.workflowReferenceNodes ||= {})[key] = id })
            graph.workflowReferenceNodes ||= {}
            graph.workflowReferenceNodes[key] = id
          },asset.location === 'canvas' ? asset : {fingerprint})
          binding = (await inspect(id)).binding
        }
        if (!binding) throw rejected(`无法在画布读取工作流参考素材「${asset.title}」。`)
        sources.set(key,binding)
      }
      references.push({field,nodeId:binding.nodeId,outputId:binding.outputId,path:binding.path})
    }
    await syncStoryboardLinks({call,nodeId,references:[...sources.values()],mediaNode:asset=>asset.nodeId,
      previous:graph.workflowReferenceLinks?.[nodeId],
      listEdges:id => incomingCanvasEdges(call,id),
      save:async links=>{
        await checkpoint(row=>{ (row.workflowReferenceLinks ||= {})[nodeId] = links })
        graph.workflowReferenceLinks ||= {}
        graph.workflowReferenceLinks[nodeId] = links
      },
    })
    await call('nodeTools',{nodeId,name:'node:setWorkflowDraft',args:{
      requestId:step.requestId,workflowId:recipe.workflowId,name:spec.name.slice(0,180),prompt:recipe.inputs[promptField] || '',values,references,
    }})
  }

  async function syncWorkflowDrafts(item,target,graph) {
    const warnings = []
    const latest = new Map()
    for (const run of item.creativeRuns || []) for (const step of run.steps || []) {
      const {nodeId,requestId} = step
      if (run.stage === 'execute' && (step.bound ?? run.bound) && nodeId && requestId && step.recipe?.kind === 'workflow' &&
          (!step.recipe.continuation || step.preparation?.result?.tail) &&
          (!run.canvasId || run.canvasId === target.canvasId)) latest.set(nodeId,{run,step})
    }
    for (const [nodeId,{run,step}] of latest) {
      try {
        const {details} = await canvas.call('getCanvasNodes',{
          nodeIds:[nodeId],fields:['type','data'],dataKeys:['workflowDraftRequestId','workflowDraft'],
        },target)
        const node = details.nodes?.[0]
        if (node?.type !== 'remote-comfyuiWorkflowNode' || node.data?.workflowDraftRequestId === step.requestId) continue
        const draft = node.data?.workflowDraft
        if (draft?.workflowId || draft?.prompt || draft?.pending || Object.keys(draft?.mediaSlots || {}).length || Object.keys(draft?.values || {}).length) continue
        await bindWorkflowDraft(item,target,graph,nodeId,run,step)
      } catch (error) { warnings.push(`第 ${step.number} 镜工作流配置未同步：${error.message}`) }
    }
    return warnings
  }

  async function syncVideoSources(item,graph,target,nodeId,{index,selection,sourceKey,
    references = agentVideoSources(item,index,target.canvasId,nodeId,selection)} = {}) {
    if (!graph) return []
    const key = JSON.stringify([target.canvasId,nodeId])
    const previous = () => graph.agentInputLinks?.[key] ?? (index != null ? graph.agentShotReferenceLinks?.[index] : undefined)
    if (!references.length && !previous()) return []
    const call = (name,args) => canvas.call(name,args,target)
    const nodeCall = (name,args) => call('nodeTools',{nodeId,name,args})
    const display = (visible,preparing = false) => nodeCall('node:showAgentSources',{
      visible,...(sourceKey !== undefined && {sourceKey}),...(preparing && {preparing}),
    })
    const checkpoint = async (field,entry,value) => {
      await store.mutate('保存镜头素材来源',async state=>{
        const current = state.items.find(row=>row.id === item.id)?.videoProject?.toonflow
        const sameDirectory = current?.directory && target.directory && (current.directory === target.directory ||
          await realpath(current.directory).catch(()=>undefined) === await realpath(target.directory).catch(()=>null))
        if (!sameDirectory ||
            index != null && (current.canvasId !== target.canvasId || current.shots?.[index] !== nodeId)) {
          throw pending('原画布或镜头已变化。')
        }
        ;(current[field] ||= {})[entry] = value
      },{undoable:false})
      ;(graph[field] ||= {})[entry] = value
    }
    const readNode = async (id,fields) => {
      const result = await call('getCanvasNodes',{nodeIds:[id],fields}).catch(error=>{
        if (!error.message.includes(`节点不存在：${id}`)) throw error
      })
      return result?.details?.nodes?.find(row=>row.id === id)
    }
    const save = links=>checkpoint('agentInputLinks',key,links)
    const listEdges = id=>incomingCanvasEdges(call,id)
    const sync = (refs,record)=>syncStoryboardLinks({call,nodeId,references:refs,previous:record,
      targetHandle:'agentSources',restoreMissing:true,mediaNode:ref=>ref.nodeId,listEdges,save})
    const warnings = []
    const relatedNodes = {image:'imageNodes',video:'materialVideoNodes',audio:'audioNodes'}
    const bindings = []
    let positions
    for (const ref of references) {
      try {
        const asset = await verifiedReference(store,item,ref)
        const {root,name} = mediaFile(store,item,asset)
        const original = resolve(root,name)
        const matchesFile = async path => {
          const copy = await describeFile(store,item,{kind:asset.kind,location:'canvas',path,workflowArchive:asset.workflowArchive}).catch(()=>null)
          if (copy?.bytes !== asset.bytes) return false
          const file = resolve(target.directory,path)
          if (original === file) return true
          const [expected,actual] = await Promise.all([readFile(original),readFile(file)])
          return expected.equals(actual)
        }
        const type = asset.kind.toUpperCase()
        const locate = async (id,outputId,path) => {
          if (!id || id === nodeId) return
          const candidate = await readNode(id,['outputs','type'])
          const output = Object.entries(candidate?.outputs || {}).find(([port,value])=>
            (!outputId || port === outputId) && value.dataType === type && (!path || value.value?.url === path))
          if (!output || !await matchesFile(output[1].value?.url)) return
          return {...asset,path:output[1].value.url,nodeId:id,outputId:output[0]}
        }
        const origin = asset.origin
        let binding = origin && (!origin.canvasId || origin.canvasId === target.canvasId)
          ? await locate(origin.source,origin.sourceHandle,origin.path || asset.path) : undefined
        if (!binding && asset.kind === 'image' && asset.src) {
          binding = await locate(graph.imageSetOutputs?.[target.canvasId]?.[asset.src]?.nodeId)
        }
        if (!binding && graph.canvasId === target.canvasId && asset.src) {
          binding = await locate(graph[relatedNodes[asset.kind]]?.[asset.src])
        }
        if (!binding) {
          const workspaceFile = asset.location === 'canvas' ? asset
            : await canvas.stageCanvasReference(store,target,asset,mediaFingerprint(name,{size:asset.bytes,mtimeMs:asset.modifiedAt}))
          if (!await matchesFile(workspaceFile.path)) throw rejected('原始素材与画布副本不一致。')
          const assetKey = JSON.stringify([target.canvasId,asset.kind,workspaceFile.path])
          const savedNode = graph.agentSourceNodes?.[assetKey]
          binding = await locate(savedNode,undefined,workspaceFile.path)
          if (!binding) {
            const saved = savedNode && await readNode(savedNode,['outputs','type'])
            const empty = saved?.type === 'remote-' + asset.kind + 'Node' && !Object.keys(saved.outputs || {}).length ? savedNode : undefined
            const shot = await readNode(nodeId,['position'])
            if (!shot) throw pending('原镜头已移除。')
            positions ||= await canvasPositions(call)
            const position = reserveCanvasPosition(positions,shot.position.x - 460,shot.position.y + bindings.length * 245)
            const created = await canvas.writeCanvasAsset(store,target,asset,position,empty,
              id=>checkpoint('agentSourceNodes',assetKey,id),workspaceFile)
            binding = await locate(created,undefined,workspaceFile.path)
            if (!binding) throw rejected('画布未确认素材输出。')
          }
        }
        bindings.push(binding)
      } catch (error) {
        warnings.push(`素材「${ref.title}」未连线：${error.message}`)
      }
    }
    try {
      if ((await display(Boolean(bindings.length) || Boolean(previous()),true)).details?.applied === false) return warnings
      await sync(bindings,previous())
      if (bindings.length) await display(true)
      if (!bindings.length && !(await listEdges(nodeId)).some(edge=>edge.targetHandle === 'agentSources')) await display(false)
    } catch (error) {
      // A damaged source cannot keep the previous version's links visible.
      await sync([],previous()).then(async()=>{
        if (!(await listEdges(nodeId)).some(edge=>edge.targetHandle === 'agentSources')) await display(false)
      }).catch(()=>{})
      warnings.push(`镜头素材来源未同步：${error.message}`)
    }
    return warnings
  }

  async function syncAuxiliaryVideoTakes(item,target) {
    const nodes = new Map()
    for (const run of item.creativeRuns || []) {
      if (run.stage !== 'execute' || run.canvasId !== target.canvasId || !usesAuxiliaryCanvas(item,run)) continue
      for (const step of run.steps) {
        for (const take of creativeShotVersions(run,step)) {
          if (!take.nodeId || !['video','footage'].includes(take.recipe?.kind)) continue
          if (!nodes.has(take.nodeId)) nodes.set(take.nodeId,{versions:new Map()})
          nodes.get(take.nodeId).versions.set(take.versionId,{
            id:take.versionId,src:take.src,comparisonOnly:take.comparisonOnly || Boolean(run.comparisonParentId),
          })
        }
        if (!step.nodeId || !step.requestId || !['video','footage'].includes(step.recipe?.kind) ||
            !(step.bound ?? run.bound) && !['paused','failed'].includes(step.status)) continue
        if (!nodes.has(step.nodeId)) nodes.set(step.nodeId,{versions:new Map()})
        const row = nodes.get(step.nodeId)
        if (!row.step || !['queued','submitting','generating','unknown'].includes(row.step.status)) row.step = step
      }
    }
    const warnings = []
    for (const [nodeId,{step,versions}] of nodes) {
      try {
        const call = (name,args) => canvas.call('nodeTools',{nodeId,name,args},target)
        const saved = new Set((await call('node:getVideoVersions',{})).details?.versions?.map(row=>row.id))
        const added = []
        for (const {id,src,comparisonOnly} of versions.values()) {
          if (saved.has(id)) continue
          try {
            const file = await canvas.importCreativeMedia(target,src,'video')
            added.push({id,url:file.path,mimeType:file.mimeType,...(comparisonOnly && {comparisonOnly:true})})
          } catch (error) {
            warnings.push(`历史成片未同步：${error.message}`)
          }
        }
        const task = step && ['queued','submitting','generating','unknown','failed'].includes(step.status)
          ? {requestId:step.requestId,status:step.status,...(step.error && {error:step.error.slice(0,600)})} : null
        const {details} = await call('node:setAgentVideoTask',{task,trackSources:true,...(added.length && {versions:added})})
        if (details?.sourceKey != null) {
          const selection = details.viewingTask && task ? {requestId:task.requestId} : {activeId:details.activeId}
          warnings.push(...await syncVideoSources(item,item.videoProject?.toonflow,target,nodeId,{selection,sourceKey:details.sourceKey}))
        }
      } catch (error) {
        warnings.push(`镜头历史未同步：${error.message}`)
      }
    }
    return warnings
  }

  async function bind(id, run, numbers) {
    const item = await itemById(id)
    const graph = item.videoProject?.toonflow
    const target = await targetFor(id,run.canvasId || graph?.canvasId,run.connectionId,{reconnected:true})
    if (!target) return
    const pending = run.steps.filter(step=>step.status === 'queued' && (!numbers || numbers.includes(step.number)))
    if (usesAuxiliaryCanvas(item,run)) return bindAuxiliary(item,run,pending,target)
    const nodes = {}, errors = {}
    for (const step of pending.filter(row => row.nodeId && ['video','footage'].includes(row.recipe.kind))) {
      const rows = (await canvas.call('getCanvasNodes',{nodeIds:[step.nodeId],fields:['type']},target)).details?.nodes || []
      if (!rows.some(node => node.id === step.nodeId && node.type === 'remote-videoGenerationNode')) errors[step.number] = '原分镜视频节点已变化，请重新预览。'
    }
    if (pending.every(step=>errors[step.number])) return {nodes,errors,canvasId:target.canvasId,connectionId:target.connectionId}
    const knownGraph = item.videoProject.toonflow
    const imported = run.comparisonParentId && knownGraph?.canvasId === target.canvasId ? {canvasId:target.canvasId,graph:knownGraph}
      : await canvas.importStoryboard(store,id,{connectionId:target.connectionId,reveal:false})
    if (!imported.canvasId || imported.canvasId !== target.canvasId) return
    const currentGraph = (await itemById(id)).videoProject.toonflow || imported.graph
    for (const step of pending.filter(step=>!errors[step.number])) {
      if (['video','footage'].includes(step.recipe.kind)) {
        const nodeId = imported.graph.shots[step.number - 1]
        if (!nodeId || step.nodeId && step.nodeId !== nodeId) {
          errors[step.number] = '原分镜节点未连接到画布，请同步画布后重新预览。'
          continue
        }
        const {provider,duration,ratio,resolution,generateAudio} = step.recipe
        if (step.recipe.kind === 'video' && !run.comparisonParentId) await canvas.call('nodeTools',{nodeId,name:'node:setConfig',args:{
          providerId:'deepoperation',modelId:mediaModelId('video',provider),duration,ratio,
          ...(resolution && {resolution}), ...(generateAudio !== undefined && {generateAudio}),
        }},target)
        nodes[step.number] = nodeId
        continue
      }
      try {
        const key = JSON.stringify([run.id,step.number])
        if (step.nodeId && currentGraph.workflowShotNodes?.[key] && currentGraph.workflowShotNodes[key] !== step.nodeId) throw rejected('原工作流节点已变化，请更新生成方案。')
        let nodeId = currentGraph.workflowShotNodes?.[key] || step.nodeId
        if (nodeId) {
          const {details} = await canvas.call('getCanvasNodes',{nodeIds:[nodeId],fields:['type']},target)
          if (details.nodes?.[0]?.type !== 'remote-comfyuiWorkflowNode') throw rejected('原工作流节点已变化，请更新生成方案。')
        } else {
          const label = `第 ${step.number} 镜 · ${step.route.slice(0,100)} · ${run.id.slice(0,8)}`
          const found = (await canvas.call('findCanvasNodes',{query:label,types:['remote-comfyuiWorkflowNode'],limit:25},target)).details?.nodes || []
          const matches = found.filter(node=>node.label === label)
          if (matches.length > 1) throw rejected('找到多个同名工作流节点，请保留对应的任务节点。')
          nodeId = matches[0]?.id || (await canvas.call('addNode',{
            type:'remote-comfyuiWorkflowNode',label,position:{ x:900,y:(step.number - 1) * 370 },
          },target)).details?.node?.id
          if (!nodeId) throw rejected('无法连接原工作流节点，请同步画布后重新预览。')
        }
        if (currentGraph.workflowShotNodes?.[key] !== nodeId) {
          await store.mutate('',state=>{
            const saved = state.items.find(row=>row.id === id)?.videoProject?.toonflow
            if (!saved || saved.canvasId !== target.canvasId) throw pending('画布已切换，请回到原画布。')
            saved.workflowShotNodes ||= {}
            saved.workflowShotNodes[key] = nodeId
          },{undoable:false})
          currentGraph.workflowShotNodes ||= {}
          currentGraph.workflowShotNodes[key] = nodeId
        }
        nodes[step.number] = nodeId
      } catch (error) {
        if (error.waitForCanvas || scopeError(error)) throw pending(error.message)
        errors[step.number] = error.message
        continue
      }
      // History replacements execute the approved recipe without replacing the user's node draft.
      if (!run.shotRevision?.source && !run.comparisonParentId && (!step.recipe.continuation || step.preparation?.result?.tail)) {
        await bindWorkflowDraft(item,target,currentGraph,nodes[step.number],run,step).catch(()=>{})
      }
    }
    return { nodes,errors,canvasId:imported.canvasId,connectionId:target.connectionId }
  }

  async function bindAuxiliary(item,run,steps,target) {
    const nodes = {}, errors = {}
    const call = (name,args) => canvas.call(name,args,target)
    let positions, origin
    for (const step of steps) {
      const {recipe,number} = step
      const workflow = recipe.kind === 'workflow'
      const type = workflow ? 'remote-comfyuiWorkflowNode' : 'remote-videoGenerationNode'
      try {
        let nodeId = step.nodeId
        if (nodeId) {
          const {details} = await call('getCanvasNodes',{nodeIds:[nodeId],fields:['type']})
          if (!details.nodes?.some(node=>node.id === nodeId && node.type === type)) throw rejected('原镜头节点已变化，请重新预览。')
        } else {
          const label = `第 ${number} 镜 · ${run.plan.title.slice(0,80)} · ${run.id.slice(0,12)}`
          const found = (await call('findCanvasNodes',{query:label,types:[type],limit:25})).details?.nodes || []
          const matches = found.filter(node=>node.label === label)
          if (matches.length > 1) throw rejected('画布存在多个同名镜头节点，请保留原任务节点。')
          nodeId = matches[0]?.id
          if (!nodeId) {
            if (!origin) {
              const {details} = await call('getCanvas',{})
              const {x,y,zoom} = details.viewport
              positions = await canvasPositions(call)
              origin = {x:Math.max((180-x)/zoom,...positions.map(point=>point.x + 540)),y:(160-y)/zoom}
            }
            const position = reserveCanvasPosition(positions,origin.x + Math.floor((number - 1) / 4) * 460,
              origin.y + ((number - 1) % 4) * 360)
            nodeId = (await call('addNode',{type,label,position})).details?.node?.id
          }
        }
        if (!nodeId) throw rejected('画布未返回本镜节点。')
        const checkpointed = await store.mutate('保存辅助画布镜头节点',state=>{
          const owner = state.items.find(row=>row.id === item.id)
          const batch = owner?.creativeRuns?.find(row=>row.id === run.id && row.threadId === run.threadId && row.canvasId === target.canvasId)
          const live = batch?.steps.find(row=>row.number === number && row.requestId === step.requestId)
          if (!live || batch.stop || live.status !== 'queued' || live.nodeId && live.nodeId !== nodeId) return false
          live.nodeId = nodeId
          return true
        },{undoable:false})
        if (!checkpointed) continue
        if (workflow) {
          if (!run.shotRevision?.source && !run.comparisonParentId && (!recipe.continuation || step.preparation?.result?.tail)) {
            await bindWorkflowDraft(item,target,item.videoProject.toonflow,nodeId,run,step).catch(error=>{
              if (scopeError(error) || error.waitForCanvas) throw error
            })
          }
        } else {
          if (!step.previousDelivery && !run.comparisonParentId) {
            await call('nodeTools',{nodeId,name:'node:setPrompt',args:{prompt:run.plan.shots[number - 1].prompt}})
          }
          if (recipe.kind === 'video' && !run.comparisonParentId) {
            const {provider,duration,ratio,resolution,generateAudio} = recipe
            await call('nodeTools',{nodeId,name:'node:setConfig',args:{
              providerId:'deepoperation',modelId:mediaModelId('video',provider),duration,ratio,
              ...(resolution && {resolution}),...(generateAudio !== undefined && {generateAudio}),
            }})
          }
          await call('nodeTools',{nodeId,name:'node:setAgentVideoTask',args:{
            task:{requestId:step.requestId,status:'queued'},reserve:true,
          }})
          const saved = (await itemById(item.id)).creativeRuns?.find(row=>row.id === run.id && row.threadId === run.threadId)
          if (saved?.stop || !saved?.steps.some(row=>row.number === number && row.requestId === step.requestId && row.status === 'queued')) {
            await call('nodeTools',{nodeId,name:'node:setAgentVideoTask',args:{task:null,releaseRequestId:step.requestId}})
            continue
          }
        }
        nodes[number] = nodeId
      } catch (error) {
        if (error.waitForCanvas || scopeError(error)) {
          if (Object.keys(nodes).length || Object.keys(errors).length) break
          throw pending(error.message)
        }
        errors[number] = error.message
      }
    }
    return {nodes,errors,canvasId:target.canvasId,connectionId:target.connectionId}
  }

  async function reconcile(id, run, step, { resume = false } = {}) {
    const state = await store.read()
    const item = state.items.find(row=>row.id === id)
    if (!item) throw rejected('找不到创作项目。')
    const auxiliary = usesAuxiliaryCanvas(item,run)
    const shot = auxiliary
      ? state.canvasVideoJobs?.find(row=>row.id === step.requestId)?.videoProject?.shots?.[0] || null
      : item.videoProject?.shots?.[step.number - 1]
    if (step.recipe.kind === 'footage') return readCreativeVideoResult(item,step,shot)
    if (step.recipe.kind === 'video') {
      const job = getShotVideoByRequest(shot,step.requestId)
      if (job?.taskId && job.status === 'waiting' && (resume || step.status !== 'unknown')) {
        if (step.recipe.accountId != null && step.recipe.accountId !== desk.activeCatalog?.()?.id) {
          return { status:'unknown',taskId:job.taskId,error:'请登录提交这个视频的中转账户后复查原任务。' }
        }
        const previous = resumed.get(step.requestId)
        if (!resume && previous?.attempts >= 3 && Date.now() >= previous.at) {
          resumed.delete(step.requestId)
          return { status:'unknown',taskId:job.taskId,error:job.message || '请复查原视频任务。' }
        }
        if (resume || !previous || Date.now() >= previous.at) {
          resumed.set(step.requestId,{attempts:resume ? 1 : (previous?.attempts || 0) + 1,at:Date.now()+20_000})
          const runner = auxiliary ? canvas.canvasVideo : desk.video
          await runner.resume(auxiliary ? step.requestId : id,auxiliary ? 0 : step.number - 1,job).catch(() => {})
        }
      }
      const result = readCreativeVideoResult(item,step,shot)
      if (result?.status === 'failed') result.error = formatVideoFailureReason(result.error)
      if (result && ['completed','failed'].includes(result.status)) resumed.delete(step.requestId)
      if (!resume && step.status === 'unknown' && job?.status === 'waiting') return
      return result
    }
    let task = item.workflowRuns?.find(row => row.requestId === step.requestId && row.accountId === step.recipe.accountId)
    if (!task) return
    if (resume && task.taskId) task = await desk.workflows.status(id,step.requestId)
    if (task.taskId && ['queued','running'].includes(task.status)) {
      const accountMatches = desk.workflows.activeAccount?.(task.accountId) ?? task.accountId === desk.activeCatalog?.()?.id
      if (!resume && (!accountMatches || /令牌不可用|账户/.test(task.error || ''))) {
        return {status:'unknown',taskId:task.taskId,error:task.error || '请登录提交此工作流的账户后复查。'}
      }
      desk.workflows.schedule(id,task)
    }
    if (task.status === 'completed') {
      const result = task.outputs?.find(row => row.kind === 'video')
      return result ? { status:'completed', versionId:task.requestId, src:result.src, taskId:task.taskId, error:undefined }
        : { status:'failed', taskId:task.taskId, error:'此工作流未返回视频，请选择视频生成工作流。' }
    }
    if (['failed','unknown'].includes(task.status)) return { status:task.status, taskId:task.taskId, error:task.error }
    return { status:'generating', taskId:task.taskId }
  }

  async function canRecover(id,run,step) {
    const item = await itemById(id)
    const {recipe} = step
    if (!recipe?.visualAssets?.length && !recipe?.keyframe) return false
    let frame = recipe.keyframe && findFrame(item,frameTitle(run,step))
    if (!frame && recipe.keyframe?.signature && recipe.visualAssets?.some(asset=>!asset.file)) {
      const signature = keyframeSignature(run.plan,run.plan.shots[step.number - 1],recipe,await materializedDesign(item,recipe))
      frame = findFrame(item,signedFrameTitle(run,step.number,signature))
    }
    if (!frame && !step.dependencyPending && (recipe.keyframe || step.status === 'unknown')) return false
    const state = await store.read()
    for (const asset of recipe.visualAssets || []) if (!await visualAssets.recoverable(visualOwner(state,item,asset),[asset])) return false
    return true
  }

  async function approvedStep(id, run, step, ensureActive) {
    const {recipe} = step
    const checkAccount = () => {
      if (recipe.kind === 'footage' || recipe.kind === 'workflow' && desk.workflows.activeAccount?.(recipe.accountId)) return
      if ((recipe.accountId ?? null) !== (desk.activeCatalog?.()?.id ?? null)) throw rejected('中转站账户已切换，请刷新预览。')
    }
    checkAccount()
    const item = await itemById(id)
    const auxiliary = usesAuxiliaryCanvas(item,run)
    const planned = run.plan.shots[step.number - 1]
    const shot = auxiliary ? planned : item.videoProject?.shots?.[step.number - 1]
    if (!auxiliary && (!shot || (shot.prompt || shot.visual) !== planned.prompt || shot.seconds !== planned.seconds || item.videoProject.ratio !== run.plan.ratio ||
        Boolean(shot.continueFromPrevious) !== Boolean(planned.continueFromPrevious) ||
        JSON.stringify(shot.sourceClip) !== JSON.stringify(planned.sourceClip))) {
      throw rejected('当前分镜或项目规格已变化，请重新查看生成方案。')
    }
    const currentDesign = item.videoProject?.visualDesign
    const comparableCurrent = visualDesign(currentDesign)
    const comparablePlanned = visualDesign(run.plan.visualDesign)
    if (!auxiliary && JSON.stringify([comparablePlanned,visualReferences(planned.visualRefs,comparablePlanned)]) !==
        JSON.stringify([comparableCurrent,visualReferences(shot.visualRefs,comparableCurrent)])) {
      throw rejected('当前视觉设定已变化，请重新查看生成方案。')
    }
    const sourceKey = storyboardRevision(auxiliary ? run.plan : item.videoProject)
    const batchFrom = current=>current.creativeRuns?.find(row=>row.id === run.id && row.threadId === run.threadId)
    const preservedSource = current=>{
      const batch = auxiliary && batchFrom(current)
      return auxiliary
        ? batch?.canvasId === run.canvasId && storyboardRevision(batch.plan) === sourceKey
        : storyboardRevision(current.videoProject) === sourceKey &&
          (!run.dramaRevision || current.dramaPipeline?.storyboardRevision === run.dramaRevision)
    }
    const assertBeforeSubmit = current => {
      ensureActive?.()
      const batch = batchFrom(current)
      const live = batch?.steps.find(row=>row.number === step.number && row.requestId === step.requestId)
      if (batch?.stop || ensureActive && (!live || live.status !== step.status ||
          step.status === 'submitting' && live.startedAt !== step.startedAt ||
          live.preparation?.status !== step.preparation?.status || live.preparation?.startedAt !== step.preparation?.startedAt)) {
        throw Object.assign(new Error('本镜后续提交已停止。'),{paused:true})
      }
      checkAccount()
      if (!preservedSource(current) || step.status === 'submitting' && live &&
          (live.nodeId !== step.nodeId || batch.canvasId !== run.canvasId)) {
        throw rejected('分镜或画布节点已变化，请重新查看生成方案。')
      }
    }
    const checkBeforeSubmit = async () => assertBeforeSubmit(await itemById(id))
    return {item,shot,planned,sourceKey,preservedSource,auxiliary,checkBeforeSubmit,assertBeforeSubmit}
  }

  async function checkRoute(recipe) {
    if (recipe.kind === 'workflow') {
      const spec = await desk.workflows.describe(recipe.workflowId)
      if (JSON.stringify(workflowQuote(spec,recipe.inputs)) !== JSON.stringify(recipe.quote)) throw rejected('工作流计费已变化，请重新确认生成方案。')
      return
    }
    const selected = {
      duration:recipe.duration, resolution:recipe.resolution, ratio:recipe.ratio, generateAudio:recipe.generateAudio,
      hasReferences:!!(recipe.manifest.length || recipe.keyframe || recipe.visualAssets?.length),
    }
    const outputIssue = desk.video.adapter?.outputIssue?.(recipe.provider,selected)
    if (outputIssue) throw rejected(outputIssue)
    const currentPrice = await desk.video.adapter?.estimate?.(recipe.provider,selected).catch(() => null)
    if (!matchesVideoQuote(currentPrice,{price:recipe.quote,cost:recipe.cost})) {
      throw rejected('模型费用已更新，请重新确认生成方案。')
    }
  }

  async function collectPreparedInputs(id,run,step,{item,planned,preservedSource:guard,checkBeforeSubmit},recoverOnly) {
    const {recipe} = step
    let tail
    let tailSource
    if (recipe.continuation) {
      const from = recipe.continuation.number
      const source = continuationSource(run,step)
      if (!source?.src || !source.versionId) throw rejected(`第 ${from} 镜的原任务尚无可用成片。`)
      tailSource = {number:from,versionId:source.versionId,src:source.src,asset:source.asset || source.quality?.asset}
      try {
        const result = await extractCreativeTail(store,tailSource)
        tailSource.asset = result.asset
        tail = await describeFile(store,item,{id:recipe.continuation.inputId,kind:'image',title:`第 ${from} 镜尾帧`,
          role:'first_frame',location:'project',src:result.src})
        if (recipe.continuation.requireRatio) {
          const {root,name} = mediaFile(store,item,tail)
          const {width,height} = await imagePixelSize(resolve(root,name))
          const [w,h] = recipe.ratio.split(':').map(Number)
          if (!width || !height || Math.abs(width / height / (w / h) - 1) > 0.01) throw rejected('上一镜尾帧的画幅与本镜设置不符。')
        }
      } catch (error) {
        throw rejected(`第 ${from} 镜尾帧准备失败。${error.status ? error.message : '无法读取视频最后的画面，请检查上一镜文件。'}`)
      }
    }
    async function imageSource(asset,images) {
      const approval = (asset.seriesKey && step.preparation?.seriesApproval) || step.preparation?.approval || run.visualApproval
      if (!recoverOnly) {
        await checkBeforeSubmit()
        return sharedImage(id,asset,approval,guard,{images,beforeGenerate:checkBeforeSubmit})
      }
      const src = await sharedImage(id,asset,approval,guard,undefined,true)
      if (src) return src
      const state = await store.read()
      const original = visualOwner(state,state.items.find(row=>row.id === id),asset).creativeVisualAssets?.[asset.id]
      if (!original) throw Object.assign(new Error('仍有尚未提交的参考素材。'),{unstartedPreparation:true})
      if (['failed','completed'].includes(original.status)) {
        const message = original.error || '原参考图文件不可读取，请恢复项目素材或更新生成预览。'
        throw Object.assign(new Error(`「${asset.title}」：${message}`),{originalAssetFailed:true})
      }
      throw Object.assign(new Error(`「${asset.title}」的原任务结果待核对，请查看中转站生图记录。`),{visualAssetPending:true})
    }
    const design = []
    for (const asset of recipe.visualAssets || []) {
      if (asset.file && asset.seriesAssetId) {
        const state = await store.read()
        const owner = visualOwner(state,item,asset)
        if (owner.creativeVisualAssets?.[asset.seriesAssetId]?.status !== 'completed' ||
            asset.file.src !== await visualAssets.generatedFile({id:asset.seriesAssetId})) {
          throw rejected('这张跨集共用参考图已变化，请重新核对。')
        }
        await recordGeneratedMaterial(store,id,{src:asset.file.src,kind:'image',title:asset.title,
          guard:(current,all)=>Boolean(visualOwner(all,current,asset)) && guard(current)})
      }
      const file = asset.file ? await verifiedReference(store,item,asset.file)
        : await describeFile(store,item,{kind:'image',title:asset.title,location:'project',src:await imageSource(asset)})
      design.push({...file,id:asset.id})
    }
    let frame
    if (recipe.keyframe) {
      const signature = keyframeSignature(run.plan,planned,recipe,design)
      const title = recipe.keyframe.signature && recipe.visualAssets?.some(asset=>!asset.file) ? signedFrameTitle(run,step.number,signature) : frameTitle(run,step)
      const reusableFrame = recipe.keyframe.reusableFrame
      const currentFrame = findFrame(await itemById(id),title)
      if (reusableFrame && currentFrame?.src !== reusableFrame.src) throw rejected('复用的分镜首帧已移除或替换，请更新生成预览。')
      let src = currentFrame?.src
      if (!src) {
        const {provider,expectedImage,conditionOnDesign} = recipe.keyframe
        const images = !recoverOnly && conditionOnDesign ? await Promise.all(design.map(async file => {
          const {root,name} = mediaFile(store,item,await verifiedReference(store,item,file))
          return {mimeType:file.mimeType,bytes:await readFile(resolve(root,name))}
        })) : undefined
        src = await imageSource({id:visualAssetKey([id,run.id,step.number,signature,expectedImage]),title,provider,expectedImage,
          prompt:imagePromptForShot(run.plan,planned),ratio:recipe.ratio,accountId:recipe.accountId},images)
      }
      frame = reusableFrame ? await verifiedReference(store,item,reusableFrame)
        : await describeFile(store,item,{kind:'image',title,location:'project',src})
    }
    return {design,frame,...(tail && {tail,tailSource})}
  }

  async function prepareInputs(id,run,step,{ensureActive,recoverOnly = false} = {}) {
    const approval = await approvedStep(id,run,step,ensureActive)
    if (!recoverOnly) await checkRoute(step.recipe)
    try { return await collectPreparedInputs(id,run,step,approval,recoverOnly) }
    catch (error) {
      if (recoverOnly && error.unstartedPreparation) return null
      throw error
    }
  }

  async function execute(id, run, step, ensureActive) {
    const prior = await reconcile(id,run,step)
    if (prior) return prior
    const {recipe} = step
    const approval = await approvedStep(id,run,step,ensureActive)
    const {item,shot,planned,sourceKey,preservedSource,auxiliary,checkBeforeSubmit,assertBeforeSubmit} = approval
    if (!auxiliary && ['video','footage'].includes(recipe.kind) &&
        item.videoProject.toonflow?.shots?.[step.number - 1] !== step.nodeId) throw rejected('分镜对应的画布节点已变化。')
    if (recipe.kind === 'footage') {
      await checkBeforeSubmit()
      let file
      try { file = await renderLocalClip(store,recipe,step.requestId,checkBeforeSubmit) }
      catch (error) {
        if (error.paused) throw error
        throw rejected(error.status ? error.message : '无法读取实拍视频选段，请检查原文件后重试。')
      }
      return store.mutate('写入实拍选段版本',state=>{
        ensureActive?.()
        const project = state.items.find(row=>row.id === id)
        const current = project?.videoProject
        const selected = current?.shots?.[step.number - 1]
        const batch = project?.creativeRuns?.find(row=>row.id === run.id && row.threadId === run.threadId)
        const live = batch?.steps.find(row=>row.number === step.number && row.requestId === step.requestId)
        if (batch?.stop || live?.status !== 'submitting' || live.startedAt !== step.startedAt) {
          throw Object.assign(new Error('本镜后续提交已停止。'),{paused:true})
        }
        if (auxiliary ? !preservedSource(project) || live.nodeId !== step.nodeId
          : !selected || storyboardRevision(current) !== sourceKey || current.toonflow?.shots?.[step.number - 1] !== step.nodeId) {
          throw rejected('当前分镜或画布有变化，请重新查看选段预览。')
        }
        if (auxiliary) {
          const version = videoVersion(step.requestId,{...file,provider:'local-footage',requestId:step.requestId,
            updatedAt:new Date().toISOString()},planned.prompt)
          const jobs = state.canvasVideoJobs ||= []
          if (!jobs.some(row=>row.id === step.requestId)) {
            jobs.push({id:step.requestId,videoProject:{shots:[{video:playableVideo(version),videoVersions:[version]}]}})
          }
          return {status:'completed',src:version.src,versionId:version.id}
        }
        const task = getShotVideoTask(selected)
        if (task?.requestId !== step.requestId && ['queued','submitting','processing','waiting','unknown'].includes(task?.status)) {
          throw rejected('原节点已有视频任务，请处理后继续。')
        }
        const versions = getShotVideoVersions(selected)
        const version = versions.find(row=>row.requestId === step.requestId) || videoVersion(step.requestId,
          {...file,provider:'local-footage',requestId:step.requestId,updatedAt:new Date().toISOString()},selected.prompt || selected.visual)
        if (!versions.includes(version)) selected.videoVersions = [...versions,version]
        if (!versions.length || (selected.videoSelectionRevision ?? 0) === step.selectionRevision &&
            getActiveVideoVersionId(selected) === step.activeVersionId) {
          rememberShotVideoFailure(selected,task)
          selected.activeVideoVersionId = version.id
          selected.video = playableVideo(version)
        }
        if (project.status === 'idea') project.status = 'draft'
        return {status:'completed',src:version.src,versionId:version.id}
      },{undoable:false})
    }
    await checkRoute(recipe)
    const prepared = step.preparation?.result
    if (step.preparation && !prepared) throw rejected('本镜参考素材尚未准备完成。')
    const {design,frame,tail} = prepared ? {
      design:await Promise.all(prepared.design.map(ref=>verifiedReference(store,item,ref))),
      frame:prepared.frame && await verifiedReference(store,item,prepared.frame),
      tail:prepared.tail && await verifiedReference(store,item,prepared.tail),
    } : await collectPreparedInputs(id,run,step,approval,false)
    if (recipe.continuation && !tail) throw rejected('已确认的上一镜尾帧暂不可读取。')
    if (recipe.kind === 'workflow') {
      const refs = recipe.references ? await Promise.all(resolvedReferences(recipe.references,recipe.continuation,tail).map(async ref => {
        const current = await verifiedReference(store,item,ref)
        if (current.location !== 'canvas') return current
        return {...current,file:resolve(item.videoProject.toonflow.directory,current.path)}
      })) : referencesForShot(run,step.number)
      await checkBeforeSubmit()
      try {
        await desk.workflows.start({ id, canvasId:run.canvasId,nodeId:step.nodeId,requestId:step.requestId,workflowId:recipe.workflowId,
          expectedAccountId:recipe.accountId,expectedQuote:recipe.quote,connectionId:run.connectionId,inputs:recipe.inputs },
        [...refs,...design],undefined,undefined,{authorize:assertBeforeSubmit})
      } catch (error) {
        if (error.paused) throw error
        const result = await reconcile(id,run,step)
        if (result) return result
        throw rejected(error.message)
      }
      return await reconcile(id,run,step) || { status:'generating' }
    }
    const manifest = frame ? roleForMode([frame],recipe.mode) : [
      ...(recipe.continuation ? roleForMode(resolvedReferences(recipe.manifest,recipe.continuation,tail),recipe.mode) : recipe.manifest),...design,
    ]
    let sourceManifest, referenceMedia
    try {
      sourceManifest = await Promise.all(manifest.map(ref=>snapshotVideoReference(store,item,run.canvasId,ref)))
      if (sourceManifest.reduce((sum,ref) => sum + (ref.archiveReplay ? 0 : ref.bytes || 0),0) > clipSize) {
        throw rejected('本地参考素材总量不能超过 24 MB。')
      }
      referenceMedia = await Promise.all(sourceManifest.map(ref=>materialPayload(store,item,ref)))
    } catch (error) { throw rejected(error.message) }
    await checkBeforeSubmit()
    const saveManifest = refs=>store.mutate('固定已提交的视频参考素材',state=>{
      ensureActive?.()
      const batch = state.items.find(row=>row.id === id)?.creativeRuns?.find(row=>row.id === run.id && row.threadId === run.threadId)
      const live = batch?.steps.find(row=>row.number === step.number && row.requestId === step.requestId)
      if (batch?.stop || ensureActive && (live?.status !== 'submitting' || live.startedAt !== step.startedAt)) {
        throw Object.assign(new Error('本镜后续提交已停止。'),{paused:true})
      }
      if (live) live.sourceManifest = refs
    },{undoable:false})
    if (sourceManifest.length) await saveManifest(sourceManifest)
    const recordSources = sourceManifest.some(ref=>ref.kind === 'video') ? async (captures,signal)=>{
      await checkBeforeSubmit()
      const archived = [...sourceManifest]
      for (const capture of captures) {
        const ref = archived[capture.position]
        if (ref?.kind !== 'video') throw rejected('无法核对本镜的视频参考素材。')
        if (!capture.extension) {
          archived[capture.position] = {...ref,videoArchiveUnavailable:'link'}
          continue
        }
        try {
          const videoArchive = await archiveVideoReference(store,id,capture,signal)
          archived[capture.position] = {...ref,videoArchive}
        } catch {
          signal.throwIfAborted()
          if (capture.trimmed) throw rejected('无法保存本镜实际引用的裁剪片段，任务尚未提交。')
          archived[capture.position] = {...ref,videoArchiveUnavailable:'link'}
        }
      }
      signal.throwIfAborted()
      await checkBeforeSubmit()
      await saveManifest(archived)
    } : undefined
    const readArchived = sourceManifest.some(ref=>ref.archiveReplay) ? async (position,signal)=>{
      const ref = sourceManifest[position]
      if (!ref?.archiveReplay || ref.kind !== 'video') throw rejected('找不到本镜的历史参考片段。')
      const current = await verifiedReference(store,item,ref)
      const {root,name} = mediaFile(store,item,current)
      return readFile(resolve(root,name),{signal})
    } : undefined
    const guard = ensureActive && (state=>{
      const batch = state.items.find(row=>row.id === id)?.creativeRuns?.find(row=>row.id === run.id && row.threadId === run.threadId)
      if (batch?.stop || !batch?.steps.some(row=>row.number === step.number && row.requestId === step.requestId &&
          ['submitting','generating'].includes(row.status))) {
        throw Object.assign(new Error('本镜已停止，生成任务尚未提交。'),{paused:true,status:409})
      }
    })
    const response = await canvas.submitCreativeVideo({
      itemId:auxiliary ? '' : id,index:auxiliary ? 0 : step.number - 1,requestId:step.requestId,model:mediaModelId('video',recipe.provider),expectedProvider:recipe.provider,prompt:recipe.prompt,
      expectedAccountId:recipe.accountId,expectedQuote:{price:recipe.quote,cost:recipe.cost},
      ratio:recipe.ratio,duration:recipe.duration,resolution:recipe.resolution,generateAudio:recipe.generateAudio,referenceMedia,
      expectedPrompt:planned.prompt,expectedDuration:planned.seconds,expectedRatio:run.plan.ratio,
      expectedShotKey:shot.storyboardKey,
      expectedSource:[item.title,item.body].filter(Boolean).join('\n\n').slice(0,4000),expectedActiveVersionId:step.activeVersionId || getActiveVideoVersionId(shot),
      expectedSelectionRevision:step.selectionRevision,...(run.comparisonParentId && {frozenPrompt:true,keepActiveVersion:true}),
    },{record:recordSources,readArchived,guard})
    return await reconcile(id,run,step) || { status:'generating', taskId:response.taskId }
  }

  async function assemblyTarget(id, run) {
    if (canvas.importing) await Promise.race([canvas.importing, delay(3000, undefined, {ref:false})])
    const item = await itemById(id)
    const canvasId = run.canvasId || item.videoProject?.toonflow?.canvasId
    if (!canvasId) throw pending('请打开任务所在项目画布。')
    const target = await targetFor(id, canvasId,run.connectionId,{reconnected:true})
    if (!target) throw pending('请打开任务所在项目画布。')
    return {item,canvasId,target}
  }

  async function assemble(id,run,open,located) {
    const scope = located || await assemblyTarget(id,run)
    const {canvasId,target} = scope
    if (run.canvasId && run.canvasId !== canvasId) throw pending('请回到原画布打开剪辑组。')
    const item = located ? await itemById(id) : scope.item
    const delivered = creativeDeliveredShots(run)
    const hasTakeSelection = run.editGroupId && run.deliveryTakes
    const switchingTake = hasTakeSelection && delivered.some(step=>step.versionId !== run.editGroupTakes?.[step.number])
    const graph = item.videoProject?.toonflow
    let imported = {canvasId,graph:graph?.canvasId === canvasId ? graph : undefined}
    const hasBackgroundSources = !open && run.stage === 'execute' && run.status !== 'completed' &&
      imported.graph && delivered.every(step=>step.nodeId || imported.graph.shots?.[step.number - 1])
    if (!usesAuxiliaryCanvas(item,run) && !hasTakeSelection && !hasBackgroundSources) {
      try {
        imported = await canvas.importStoryboard(store,id,{connectionId:target.connectionId,reveal:false,expectedActiveCanvasId:canvasId,
          ...(canvasId !== graph?.canvasId && { workflowCanvasId:canvasId })})
      } catch (error) {
        if (run.stage !== 'execute' || !delivered.length || scopeError(error)) {
          if (!open || !run.editGroupId) throw error
          await canvas.call('groupTimeline',{groupId:run.editGroupId,action:'read'},target)
          return {groupId:run.editGroupId,warnings:['画布分镜暂未同步，已打开现有剪辑稿。'],preserved:true}
        }
      }
    }
    if (!imported.canvasId || imported.canvasId !== canvasId) throw pending('请回到原画布打开剪辑组。')
    const entries = []
    const takesSynced = {}
    const warnings = []
    const audioOrigin = src => {
      const originNodeId = imported.graph?.audioNodes?.[src]
      return originNodeId ? { originNodeId } : {}
    }
    const playableNumbers = new Set(delivered.map(step => step.number))
    const wasSynced = number => run.editGroupTakes ? Boolean(run.editGroupTakes[number]) : Boolean(run.editGroupId)
    const unavailable = run.steps.filter(step => !playableNumbers.has(step.number) &&
      (run.deliveryTakes?.[step.number] || wasSynced(step.number) &&
        [step,step.previousDelivery].some(take => take?.status === 'completed' && take.src && take.quality?.status === 'blocked')))
    let unreadableVideo = unavailable.length > 0
    let unavailableSelection = unavailable.some(step=>run.deliveryTakes?.[step.number])
    for (const step of unavailable) warnings.push(`第 ${step.number} 镜的剪辑版本暂不可用。${run.editGroupId ? '已保留现有剪辑组。' : ''}`)
    for (const step of delivered.sort((a,b) => a.number - b.number)) {
      let file
      try { file = await canvas.importCreativeMedia(target,step.src,'video',step.quality?.asset) }
      catch (error) {
        unreadableVideo ||= wasSynced(step.number)
        unavailableSelection ||= Boolean(run.deliveryTakes?.[step.number])
        warnings.push(`第 ${step.number} 镜无法导入剪辑组。${error?.code ? '视频文件不可读取。' : error?.message || '视频文件不可读取。'}`)
        continue
      }
      const key = `${run.id}/${step.number}/${step.versionId}`
      takesSynced[step.number] = step.versionId
      const takes = (run.narration || []).filter(row => row.number === step.number && !(step.lipSync && row.attachedDialogue))
      const shot = creativeDeliveryShotPlan(run,step.number)
      const musicCut = run.plan.musicVideo?.cuts[step.number - 1]
      const lines = !musicCut && !run.voiceTrack && shot && !shot.sourceClip && run.delivery?.subtitles ? dialogueSlots(shot) : []
      const dialogueCues = musicCut && run.delivery?.subtitles ? musicVideoShotCaptions(run.plan.musicVideo,step.number)
        : lines.length > 12 ? [] : lines.filter(row => Number.isInteger(row.line)).map(({offset,limit,text}) => ({offset,limit,text}))
      const caption = dialogueCues.length ? '' : lines.map(line => line.text).join('\n')
      const originNodeId = step.nodeId || imported.graph?.shots?.[step.number - 1]
      entries.push({ key, name:`第 ${step.number} 镜`, path:file.path, mimeType:file.mimeType, ...(caption && {caption}),
        ...(musicCut && {musicTiming:{from:musicCut.from,to:musicCut.to}}),
        ...(takes.length > 0 && {hasNarration:true}), ...(dialogueCues.length && {dialogueCues}), ...(originNodeId && {originNodeId}) })
      for (const voice of takes.filter(row => row.status === 'completed' && row.src)) {
        try {
          const audio = await canvas.importCreativeMedia(target, voice.src, 'audio')
          entries.push({ key:`${run.id}/voice/${voice.requestId}`, name:voiceTitle(voice),
            path:audio.path, mimeType:audio.mimeType, anchor:key, ...audioOrigin(voice.src),
            ...(voice.line && { dialogue:{ offset:voice.offset, limit:voice.limit } }),
          })
        } catch {
          unavailableSelection ||= Boolean(switchingTake)
          warnings.push(`「${voiceTitle(voice)}」的文件不可读取。`)
        }
      }
      const soundEffects = run.stage === 'execute' && run.effectNumbers?.includes(step.number) ? normalizeSoundEffects(shot?.soundEffects,60) : []
      for (const [index,cue] of soundEffects.entries()) {
        const name = `第 ${step.number} 镜 · ${soundEffectKinds[cue.kind]}`
        try {
          const src = await prepareCreativeEffect(store,cue)
          const audio = await canvas.importCreativeMedia(target,src,'audio')
          entries.push({ key:`${run.id}/effect/${step.number}/${index + 1}-${digest(JSON.stringify(cue))}`,
            name,path:audio.path,mimeType:audio.mimeType,anchor:key,effect:{ offset:cue.at,limit:cue.duration,gain:cue.gain } })
        } catch (error) {
          unavailableSelection ||= Boolean(switchingTake)
          warnings.push(`「${name}」音效未能导入。${error?.code ? '音频文件不可读取。' : error?.message || '音频文件不可读取。'}`)
        }
      }
    }
    if (!entries.length || unavailableSelection || run.editGroupId && unreadableVideo) {
      if (open && run.editGroupId) await canvas.call('groupTimeline',{groupId:run.editGroupId,action:'read'},target)
      return {groupId:run.editGroupId,warnings,preserved:Boolean(run.editGroupId)}
    }
    const groupId = run.editGroupId || 'creative-cut-' + run.id
    if (run.soundtrack) {
      try {
        const track = await verifiedReference(store,item,run.soundtrack)
        const fingerprint = mediaFingerprint(projectMaterialFile(store,track.src).name,{size:track.bytes,mtimeMs:track.modifiedAt})
        const audio = await canvas.importCreativeMedia(target,track.src,'audio',fingerprint)
        entries.push({key:`${run.id}/soundtrack/${digest(fingerprint)}`,name:track.title,path:audio.path,mimeType:audio.mimeType,soundtrack:true,
          ...(run.plan.musicVideo && {musicTiming:{from:run.plan.musicVideo.sourceStart,
            to:run.plan.musicVideo.sourceStart + run.plan.musicVideo.duration}}),
          ...audioOrigin(track.src)})
      } catch (error) {
        warnings.push(`「${run.soundtrack.title}」配乐未能导入。${error.message || '请核对原素材。'}`)
        const savedSoundtrack = run.editGroupSourceKeys?.some(key=>key.startsWith(run.id + '/soundtrack/'))
        if (savedSoundtrack || run.editGroupId && !run.editGroupSourceKeys || run.plan.musicVideo) {
          if (open && run.editGroupId) await canvas.call('groupTimeline',{groupId:run.editGroupId,action:'read'},target)
          return {groupId:run.editGroupId,warnings,preserved:Boolean(run.editGroupId)}
        }
      }
    }
    if (run.voiceTrack && delivered.length === run.plan.shots.length) {
      try {
        const track = await verifiedReference(store,item,run.voiceTrack)
        const fingerprint = mediaFingerprint(projectMaterialFile(store,track.src).name,{size:track.bytes,mtimeMs:track.modifiedAt})
        const audio = await canvas.importCreativeMedia(target,track.src,'audio',fingerprint)
        const captions = run.voiceCaptions?.status === 'completed' ? run.voiceCaptions : undefined
        const key = `${run.id}/recorded-voice/${digest(fingerprint)}`
        entries.push({key,name:track.title,path:audio.path,mimeType:audio.mimeType,
          voiceTrack:true,...(captions && {voiceCues:captions.cues}),...audioOrigin(track.src)})
      } catch (error) {
        warnings.push(`「${run.voiceTrack.title}」旁白录音未能导入。${error.code ? '音频文件不可读取。' : error.message}`)
        if (open && run.editGroupId) await canvas.call('groupTimeline',{groupId:run.editGroupId,action:'read'},target)
        return {groupId:run.editGroupId,warnings,preserved:Boolean(run.editGroupId)}
      }
    }
    await canvas.call('groupTimeline', { groupId,action:'assemble',title:run.plan.title,sources:entries,open }, target)
    return { groupId, warnings, takesSynced, sourceKeys:entries.map(row=>row.key),
      sourceFingerprint:createHash('sha256').update(JSON.stringify(entries.map(({key,path,voiceCues})=>[key,path,...(voiceCues ? [voiceCues] : [])]))).digest('hex') }
  }

  async function refresh(id, run) {
    if (!run.canvasId) return
    const target = await targetFor(id,run.canvasId,run.connectionId,{reconnected:true})
    if (!target) return
    const item = await itemById(id)
    if (usesAuxiliaryCanvas(item,run)) {
      await canvas.importStoryboard(store,id,{connectionId:target.connectionId,reveal:false,workflowCanvasId:run.canvasId,
        expectedActiveCanvasId:run.canvasId})
      return
    }
    if (run.comparisonParentId) {
      const step = run.steps.find(row=>row.nodeId && row.recipe?.kind === 'video')
      if (!step) return
      const index = step.number - 1
      const {toonflow,shots} = item.videoProject
      if (toonflow?.canvasId === run.canvasId && toonflow.shots?.[index] === step.nodeId) {
        await canvas.syncCanvasVideoHistory(store,item,shots[index],index,step.nodeId,target,toonflow.directory)
      }
      return
    }
    await canvas.importStoryboard(store,id,{connectionId:target.connectionId,reveal:false,expectedActiveCanvasId:run.canvasId})
  }

  async function recoverNarration(id, step) {
    if (!/^[a-f0-9-]{36}$/.test(step.requestId || '')) return
    const owner = item => item.creativeRuns?.some(run => run.narration?.some(row => row.requestId === step.requestId))
    if (!owner(await itemById(id))) return
    const base = 'voice-' + step.requestId
    for (const extension of ['mp3','wav','opus','aac','flac']) {
      const name = base + '.' + extension
      const file = await stat(resolve(store.filesDir, name)).catch(error => {
        if (error.code !== 'ENOENT') throw error
      })
      if (!file?.isFile() || !file.size) continue
      const src = 'media-desk/files/' + name
      await recordGeneratedMaterial(store,id,{src,kind:'audio',title:voiceTitle(step),guard:owner})
      return src
    }
  }

  async function narrate(id, run, step) {
    const { provider, text, accountId, instructions, routeRevision } = step.recipe
    if (accountId !== desk.activeCatalog?.()?.id) throw rejected('中转账户已切换，请重新预览配音方案。')
    const existing = await recoverNarration(id, step)
    if (existing) return existing
    const speech = await desk.audioAdapter?.listRelaySpeech?.()
    const model = speech?.models.find(row => row.id === provider && (!instructions || row.voiceInstructions))
    if (!model) throw rejected('配音模型已不可用，请重新预览。')
    if (routeRevision && model.routeRevision !== routeRevision) throw rejected('已确认的配音线路已变化，请更新预览。')
    if (accountId !== desk.activeCatalog?.()?.id) throw rejected('中转账户已切换，请重新预览配音方案。')
    return generateAgentAsset(store,desk,{ id, kind:'audio',title:voiceTitle(step), provider, prompt:text, instructions,expectedAudioRoute:routeRevision,
      fileId:'voice-' + step.requestId, signal:AbortSignal.timeout(180_000),
      guard:item => item.creativeRuns?.find(row => row.id === run.id)?.narration?.some(row => row.requestId === step.requestId && row.status === 'submitting'),
    })
  }

  async function transcribeVoiceTrack(id, track, locale, signal) {
    const item = await itemById(id)
    const check = ()=>verifiedReference(store,item,track)
    await check()
    const {root,name} = mediaFile(store,item,track)
    return transcribeVoiceCaptions(resolve(root,name),locale,signal,check)
  }

  return { preview, previewNarration, bind, execute, prepareInputs, reconcile, assemble, assemblyTarget, refresh, canRecover, narrate, recoverNarration, transcribeVoiceTrack,
    syncVideoSources,syncAuxiliaryVideoTakes,syncWorkflowDrafts,
    prepareVisualAsset, generateVisualAsset:sharedImage,recoverVisualAsset:(id,asset,approval,guard)=>sharedImage(id,asset,approval,guard,undefined,true), historicalPrompt }
}

function voiceTitle({ number, line, speaker }) {
  return `第 ${number} 镜 · ` + (line ? `第 ${line} 句 · ${speaker}` : '配音')
}
