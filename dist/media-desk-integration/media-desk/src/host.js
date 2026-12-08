import { resolveMediaChoices } from '../../shared/model-candidates.js'
import { contentEntriesVersion,projectContentEntries } from './content-library-state.js'
import { fingerprint } from './studio/repository.js'
import { MAX_PROJECT_MESSAGE, MESSAGE_LIMIT_ERROR } from './prompt-document.js'
import {canvasTaskRows,abandonCanvasTask,abandonFailedCanvasTasks} from './studio/canvas-task-queue.js'
import { styleCover } from './style-cover-catalog.js'
import { directorSkillId, isProjectCreativeSkill, isCreativeStyleSkill, isRetiredCreativeStyle } from './studio/skill-labels.js'
import { DIRECTOR_METHODS, directorDocument } from './studio/director-skills.js'
import { SkillLibrary } from './studio/skill-library.js'
import { WorkspaceStore } from './db/workspace-store.js'
import { CanvasEngine } from './engine/canvas-engine.js'
import { routeUnifiedV2 } from './v2-routes.js'
import { StudioService } from './studio/service.js'
import { StudioCanvasRuntime } from './studio/canvas-runtime.js'
import { registerStudioTools } from './studio/tools.js'
import { isPaidDeskAction, isCardConfirmedPaidAction } from './studio/paid-actions.js'
import { dramaLipSync } from './drama-lip-sync.js'
import { renderDramaPackaging } from './drama-packaging.js'
import { captureDirectorReference, openShotDirector, readDramaWorkspace, updateDramaAsset, updateDramaMemory } from './drama-workspace.js'
import { listLibraryProjectAssetFolders, syncCanvasProjectFolders } from './canvas-project-folders.js'
import { runDramaAutopilot } from './drama-autopilot.js'
import { approveDramaStage, invalidateDramaShots } from './creative-drama-pipeline.js'
import { authorizeDramaBudget, autoRetryDrama, runDramaRender } from './drama-render.js'
import { CreativeRuns, creativeDeliveryOptions, creativeShotRevisionIntent, creativeShotTake, creativeSoundtrackRequest, creativeSourceRevision, creativeVideoIntent, soundtrackMentioned, videoBriefOptions } from './creativeRuns.js'
import { chatVideoGeneration, creativeTaskOverview, recoverWorkflowGeneration, replyToCreativeTaskProgress, savedWorkflowGeneration } from './creative-task-overview.js'
import { creativePlanFollowup, failedShotCorrection, failedShotPlanTarget, maskMentions, planHistoryIntent, readPlanMentions, replyToCreativePlan, replyToPlanHistory, shotGenerationRequest, shotGenerationSelection } from './creative-plan-chat.js'
import { creativeRecoveryIntent, creativeTakeIntent, replyToCreativeRecovery, replyToCreativeTakes,
  replyToShotComparison, shotComparisonIntent } from './creative-run-chat.js'
import { campaignPackageIntent, cutAuditIntent, deliveryAuditIntent, deliveryAuditModel, deliveryPackageIntent, displayedCreativeVersion, exportAuditIntent, replyToCampaignPackage, replyToCutAudit, replyToDeliveryAudit, replyToExportAudit } from './creative-review-chat.js'
import { creativeShotAsset, inspectCreativeShot, reviewCreativeCut, reviewCreativeExport, reviewCreativeShot } from './creative-quality.js'
import { composeCreativeScore, creativeScoreSampleRate, renderCreativeScore } from './creative-music.js'
import { analyzeMusicVideo, chooseMusicVideoTrack, musicVideoCaptions, musicVideoIntent, musicVideoLyrics, musicVideoRange,
  musicVideoRequestText, originalMusicVideoRequested, planVocalMusicVideo, timeMusicVideoPcm, vocalMusicVideoRequested } from './creative-music-video.js'
import { campaignIntent, campaignPosterInstruction, campaignPosterTools, draftCampaign, videoFormatRequest } from './creative-campaign.js'
import { creativeBatchIntent } from './creative-batch-intent.js'
import { CreativeBatchCanvas } from './creative-batch-canvas.js'
import { closeCreativeBatchShotPreview, confirmCreativeBatchGeneration, creativeBatchShotIntent, creativeBriefBatchView, openCreativeDirection, prepareCreativeBatchGeneration, queueCreativeBatchShot, replyToCreativeBatch,
  prepareBriefQualityRepair, validateCreativeBatchCount } from './creative-brief-batch.js'
import { briefDeliveryIntent, packageBriefDelivery, readBriefDelivery, replyToBriefDelivery } from './creative-brief-delivery.js'
import { projectDeliveries, projectDeliveryLookupIntent, projectDeliveryScope, readProjectDeliveryFile, replyToProjectDeliveries } from './project-deliveries.js'
import { briefAutoDeliveryIntent, briefRenderIntent, CreativeBriefRenders, mixedAutoDeliveryIntent, videoDeliveryIntent } from './creative-brief-renders.js'
import { briefAuditIntent, queueBriefAudit, replyToBriefAudit } from './creative-brief-quality.js'
import { CreativeImageSets, draftCreativeImageSet, imageSetIntent, imageSetView, replyToImageSet } from './creative-image-sets.js'
import { imageVideoIntent, splitMixedPackage } from './image-set-intent.js'
import { audioCanvasTextIntent, audioProductionIntent } from './audio-production-intent.js'
import { CreativeAudioProductions, audioProductionView, replyToAudioProduction } from './creative-audio-production.js'
import { askCreativeBrief, continueCreativeBrief, mayAskCreativeBrief, missingCreativeSubject, settleCreativeBrief } from './creative-brief-clarification.js'
import { inferVideoBrief, videoBriefCandidate, videoDraftOnly } from './creative-brief-intake.js'
import { createCreativeVideoTools } from './creativeVideoTools.js'
import { readShotRouteInstructions, resolveShotRoutes } from './creative-video-route.js'
import { continuityEdits } from './creative-continuity.js'
import { hasFootageCommand, plannedFootage, selectedFootage } from './creative-footage.js'
import { creativeSourceRequest, sourceBasis, withoutSourceSearch } from './creative-source-intent.js'
import { hideLocalSourceDetails, markCreativeSourceCoverage, readCreativeSourceRequest, referenceSearchResult, replyToSourceSearch, searchCreativeSources, selectCreativeSources } from './creative-source-search.js'
import { actOnFreeCutDraft, runFreeCutAgent } from './freecut-agent.js'
import { captureFreeCutAudio } from './freecut-soundtrack.js'
import { excludedTrackMention, recordedVoiceRequest } from './creative-voice-track.js'
import { libraryDocumentSaveIntent, librarySaveIntent } from './asset-library-intent.js'
import { attachLibraryAssets, importProjectLibraryAsset, listLibraryAssets, publicLibraryAsset, saveCanvasLibraryAssets, saveReferencedLibraryDocument, validateLibrarySnapshot } from './asset-library.js'
import { applyWorkflowTemplate, captureTemplateTurn, finishWorkflowTemplateApplication, listWorkflowTemplates, replyToWorkflowTemplate, saveWorkflowTemplate } from './workflow-templates.js'
import { workflowTemplateIntent } from './workflow-template-intent.js'
import { workflowChainFollowupIntent, workflowChainIntent } from './workflow-chain-intent.js'
import { workflowComposeIntent } from './workflow-compose-intent.js'
import { captureWorkflowComposition, replyToWorkflowComposition } from './workflowCompose.js'
import { captureWorkflowChainFollowup, replyToWorkflowChainFollowup } from './workflow-chain-chat.js'
import { WorkflowChains } from './workflow-chains.js'
import { prepareProjectHandoff, readProjectHandoff } from './freecut-handoff.js'
import { actOnFreeCutVideoEdit, freeCutVideoEditStatus, prepareFreeCutVideoEdit } from './freecut-video-edit.js'
import { createCanvasPhotoEdits } from './canvas-photo-edits.js'
import { canvasPhotoIntent } from './canvas-photo-intent.js'
import { openRoughCut, prepareRoughCut, roughCutSelectionContext } from './freecut-rough-cut.js'
import { FreeCutExports } from './freecut-exports.js'
import { exportSubtitleDownload } from './freecut-subtitles.js'
import { FreeCutDeliveryExports } from './freecut-delivery-exports.js'
import { namedShots, projectStoryboard } from './storyboard-editor.js'
import { usesAuxiliaryCanvas } from './storyboard-structure.js'
import { planningProfile, currentTopicRecommendation } from './editorial-profile.js'
import { originalQuestion, replayMessage } from './project-message-replay.js'
import { materialTag } from './material-mention.js'
import { creativeQuestionEnding, creativeSkillDraftIntent, creativeTaskProgressIntent, findReferenceLink, roughCutIntent, storyboardCanvasSource } from './project-input.js'
import { projectAssetRequest } from './project-asset-intent.js'
import { isAnalysisModel } from './relay-models.js'
import { randomUUID } from 'node:crypto'
import { ProjectTurnQueue } from './project-turn-queue.js'
import { deliveryImagePreview, indexCanvasPreviews, indexLibraryPreviews, materialPreview } from './material-preview.js'
import { createStudioAgent } from './studio/creative-agent.js'
import { createHarnessSessions } from './harness-sessions.js'
import { explicitHarness } from './harness-delegate.js'
import { bindHarnessTurn } from './harness-sessions.js'
import { canvasMaterials, pinnedCanvasReferences, pinSelectedCanvasMedia, visibleMaterial, workflowFileLimit, workflowMimes } from './workflow-materials.js'
import { REFERENCE_SELECTION_LIMITS } from '../../src/reference-limits.js'
import { WorkflowRunner } from './workflow-runner.js'
import { registerWorkbenchTools } from './workbench-tools.js'
import { draftEditorialProfile, findPublishingEditorialTarget, generateEditorialTopics, publishingEditorialAccounts, saveEditorialProfile } from './editorial-planning.js'
// dsh-media-desk host 半片：/media-desk/* 接口、文件服务和模型调用。
import { createReadStream, createWriteStream } from 'node:fs'
import { getUserInvocableSkill, listUserInvocableSkills } from '../../src/skill-manager.js'
import { execFile } from 'node:child_process'
import { rename, rm, stat, writeFile } from 'node:fs/promises'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { pipeline } from 'node:stream/promises'
import { assistantModelOverride, callModel, chatPrompts, currentTextRoute, defaultSelection, extractJson, modelInfo, modelStatus, setAssistantModel, withDeskModel } from './ai.js'
import { defaultExportDir, resolveExportDir, saveProduction } from './export.js'
import { harvest, harvestText } from './harvest.js'
import { generateImage } from './images.js'
import { localIntent, quickWorkbenchIntent, resolveWorkbenchActions } from './intents.js'
import { PublishingInsights } from './publishing-insights.js'
import { computeInsights, exportSkill, proposeRules } from './learn.js'
import { createMonidRunner, fetchAccount, importPosts, monidStatus, postsToMaterial, resolveAccount, saveCovers } from './monid.js'
import { applyOps, newId } from './ops.js'
import { applyRevision, Producer } from './produce.js'
import { VIDEO_PROMPT_LIMIT } from '../../src/h3-video-prompt.js'
import { publicSettings, Settings, imageReady, MAX_STORYBOARD_SHOTS } from './settings.js'
import { activeStyle, activeWritingRules, normalizeStyle, stylePrompts } from './style.js'
import { StyleSamples } from './style-samples.js'
import { canvasMediaOutput, canvasMediaProgress } from './toonflow.js'
import { createVideoStoryboard } from './video-storyboard.js'
import { generationInstructions, planSoundEffectChanges, soundEffectShots } from './creative-effect-plan.js'
import { wantsSoundEffects } from './creative-effect-cues.js'
import { storyboardReferenceContext } from './storyboard-references.js'
import { formatVideoFailureReason, VideoRunner } from './video-runner.js'
import { getShotVideoTask } from './video-versions.js'
import { creativeMaterialContext, isGenerationMaterial, itemMaterials, listCreativeMaterials, withShotPreviews, setCreativeReferences, turnMaterials } from './creative-materials.js'
import { chooseImageProvider, creativeChatTurn } from './creative-chat.js'
import { createChatTurnRouter } from './creative-router.js'
import { failedVideoRequest, runCanvasAgent, selectedNodeRun } from './canvas-agent.js'
import { getProjectCreativeSkill, loadProjectCreativeSkill, resolveProjectSkillChoice, setProjectCreativeSkill } from './creative-skills.js'
import { creativeSkillFromRun, draftCreativeSkill, saveCreativeSkill } from './creative-skill-author.js'
import { isVideoMaterialUrl, readVideoMaterial } from './video-material.js'
import { extractDocumentText } from './document-text.js'
import { DOCUMENT_TYPES, isDocumentType, uploadLimit, uploadSizeMessage } from './upload-limits.js'
import {connectMediaImportDestinations} from './media-import-destinations.js'
import {MediaImports} from './media-imports.js'
import { saveConversationIdea, videoScriptTarget } from './idea-create.js'
import { referenceScript, storyboardScript } from './reference-script.js'
import { scriptSourceUrl } from './video-source-url.js'
import { videoScriptLink } from './project-input.js'
import { dshHome, Store } from './store.js'
import { currentLang, platformName, tr, withLang } from './i18n.js'
import { localizeSamples, samplesNeedLocale } from './seed.js'
import { chatKey, conversationCursor, trimConversation, inConversation, findTurnAnswer, linkProjectTurn, matchesTaskDestination, projectTaskRecord } from './project-chat.js'

const ASSETS_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets')
const OPERATION_ART = new Set(['mobile-binding-cover.webp', 'gateway.jpg', 'workspace.jpg', 'tool-model-engine.jpg', 'tool-mobile-sync.jpg', 'platform-xiaohongshu.jpg', 'platform-douyin.jpg', 'login-glass-ribbon.webp', 'login-glass-ribbon.mp4'])
const MAX_JSON = 4_000_000
const MIME = { ...DOCUMENT_TYPES, '.json': 'application/json', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.mp4': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime', '.m4v': 'video/x-m4v', '.mkv':'video/x-matroska','.avi':'video/x-msvideo','.mts':'video/mp2t','.m2ts':'video/mp2t','.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.opus': 'audio/ogg', '.aac': 'audio/aac', '.flac': 'audio/flac', '.pcm': 'application/octet-stream' }
const UPLOAD_EXT = { ...Object.fromEntries(Object.entries(MIME).filter(([ext]) => !['.jpeg', '.opus', '.pcm', '.markdown', '.lrc', '.json'].includes(ext)).map(([ext, type]) => [type, ext])), 'audio/x-wav': '.wav', 'audio/x-m4a': '.m4a' }

function json(res, status, body, replacer) {
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(JSON.stringify(body,replacer))
}

async function readBuffer(req, limit) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > limit) throw Object.assign(new Error(tr('内容太大')), { status: 413 })
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

async function readJson(req) {
  const raw = await readBuffer(req, MAX_JSON)
  if (!raw.length) return {}
  try {
    return JSON.parse(raw.toString('utf8'))
  } catch {
    throw Object.assign(new Error(tr('请求不是有效的 JSON')), { status: 400 })
  }
}

Object.assign(MIME,{'.pptx':'application/vnd.openxmlformats-officedocument.presentationml.presentation','.svg':'image/svg+xml','.zip':'application/zip'})

/** 支持 Range，视频才能正常拖动和循环。 */
async function sendFile(req, res, file, staticType) {
  const type = staticType || MIME[extname(file).toLowerCase()]
  if (!type) return json(res, 404, { error: tr('不支持的文件类型') })
  let info
  try {
    info = await stat(file)
  } catch {
    return json(res, 404, { error: tr('文件不存在') })
  }
  res.setHeader('content-type', type)
  if (isDocumentType(type)) res.setHeader('content-disposition', 'attachment')
  res.setHeader('accept-ranges', 'bytes')
  if (!res.hasHeader('cache-control')) res.setHeader('cache-control', 'private, max-age=3600')
  res.setHeader('x-content-type-options', 'nosniff')
  let streamRange
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '')
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, info.size - Number(range[2]))
    const end = range[1] && range[2] ? Math.min(Number(range[2]), info.size - 1) : info.size - 1
    if (start >= info.size || start > end) {
      res.statusCode = 416
      res.setHeader('content-range', `bytes */${info.size}`)
      return res.end()
    }
    res.statusCode = 206
    res.setHeader('content-range', `bytes ${start}-${end}/${info.size}`)
    res.setHeader('content-length', end - start + 1)
    streamRange = { start, end }
  } else {
    res.statusCode = 200
    res.setHeader('content-length', info.size)
  }
  if (req.method === 'HEAD') return res.end()
  await pipeline(createReadStream(file, streamRange), res)
}

function engineLabel(ctx) {
  const info = modelInfo(ctx)
  return info ? info.label : null
}

/** 同一次故障只提醒一次，用人话说。原始错误放在模型状态的提示里。 */
function outageNotice(ctx, wasDown, fallback) {
  if (wasDown) return null
  return modelInfo(ctx) ? tr('模型暂时用不了，{fallback}。可以到设置里检查账号或密钥。', { fallback }) : tr('当前没有连接模型，{fallback}。', { fallback })
}

function configuredTextProviders(ctx) {
  const forms = ctx.get('settings')?.describe({ redactSecrets: true }) || []
  return Object.entries(forms.find(form => form.ns === 'llm-pi-ai')?.value?.providers || {}).filter(([, profile]) => Array.isArray(profile?.models) && profile.models.length)
}

async function configuredTextModels(llm, provider, profile) {
  if (!profile) return []
  const models = llm ? await llm.listModels(provider).catch(() => []) : []
  const callable = new Map(models.filter(model => !model.inputModalities || model.inputModalities.includes('text')).map(model => [model.id, model]))
  return profile.models.filter(model => typeof model?.id === 'string' && model.id).map(model => ({
    id: model.id, name: model.name || callable.get(model.id)?.name || model.id, available: callable.has(model.id), inputs: model.input || callable.get(model.id)?.inputModalities,
  }))
}

async function resolveTurn(ctx, store, desk, input, loadCreativeSkill) {
  if (input === undefined) return null
  const invalid = message => Object.assign(new Error(message), { status: 400 })
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw invalid('本次消息的模型或技能选项无效。')
  const models = {}
  const tags = []
  const text = input.models?.text
  if (text !== undefined) {
    const { provider, model } = currentTextRoute(ctx, text) || {}
    if (![provider, model].every(value => typeof value === 'string' && value.trim() && value.length <= 200)) throw invalid('所选对话模型无效。')
    const profile = configuredTextProviders(ctx).find(([id]) => id === provider)?.[1]
    const found = (await configuredTextModels(ctx.get('llm'), provider, profile)).find(row => row.id === model)
    if (!found?.available) throw invalid('所选对话模型不可用，请在 deepOperation 检查服务商配置或重新选择。')
    models.text = { provider, model }
    tags.push({ key: 'text', text: found.name || model })
  }
  const media = await resolveMediaChoices(input, {image:desk.imageAdapter, video:desk.video.adapter, audio:desk.audioAdapter}, desk.activeCatalog?.()?.modelDetails)
  Object.assign(models, media.models)
  const {creativeSkill, styleId, tag} = await resolveProjectSkillChoice(input.skill, store, loadCreativeSkill)
  if (tag) tags.push({key:'skill', text:tag})
  return { models, modelCandidates:media.modelCandidates, tags, creativeSkill, styleId }
}

async function captureChatSelection(canvas, id, canvasId, connectionId, selectedNodeIds, reference, selectedVersionId) {
  try {
    if (reference && (!canvasId || !connectionId || !Array.isArray(selectedNodeIds))) throw new Error('原画布选区尚未同步，请重新选中素材后发送。')
    if (!canvas?.ready) return
    const target = await canvas.canvasTarget(id, canvasId, undefined, connectionId)
    const ids = [...new Set(selectedNodeIds || [])]
    if (reference?.audioText) {
      if (ids.length !== 1) throw new Error('请在原画布选中一个文本节点。')
      const {details} = await canvas.call('getCanvasNodes',{nodeIds:ids,fields:['label','type']},target)
      const [node] = details?.nodes || []
      if (!node || node.type !== 'remote-textNode') throw new Error('请在原画布选中一个文本节点。')
      await canvas.call('getNodeTools',{nodeIds:ids,names:['node:getText']},target)
      const {details:content} = await canvas.call('nodeTools',{nodeId:node.id,name:'node:getText',args:{offset:0,limit:8000}},target)
      if (typeof content?.text !== 'string' || !content.text.trim()) throw new Error('所选文本节点没有可用正文。')
      return {canvasId:target.canvasId,connectionId:target.connectionId,nodes:[{id:node.id}],
        audioText:{id:node.id,kind:'text',title:node.label || '画布文本',text:content.text,truncated:content.nextOffset != null,canvas:target.canvasId}}
    }
    if (reference) {
      if (reference.photo && ids.length !== 1) throw new Error('请在原画布选中一张可编辑的图片后发送。')
      if (reference.photo && !reference.outputs?.[0]?.outputs?.some(row=>row.id === 'image' && row.dataType === 'IMAGE')) {
        throw new Error('原图版本尚未同步，请重新选中这张图片后发送。')
      }
      // Support mixed or non-media canvas selections (e.g. textNode, unrendered shot/asset nodes, director3dNode) under @画布选区:
      const pinnedOutputNodeIds = new Set((reference.outputs || []).map(row => row.nodeId))
      const mediaIds = reference.pinned
        ? ids.filter(nodeId => pinnedOutputNodeIds.has(nodeId))
        : ids.filter(nodeId=>!reference.shotIds?.has(nodeId))
      const nonMediaSelectedIds = reference.pinned ? ids.filter(nodeId => !pinnedOutputNodeIds.has(nodeId)) : []
      if (reference.editing && mediaIds.length && !reference.outputs) throw new Error('所选视频的版本尚未同步，请重新选中后发送。')
      if (reference.library && !reference.outputs) throw new Error('所选素材的版本尚未同步，请重新选中后发送。')
      if (reference.kinds && mediaIds.length && !reference.outputs) throw new Error(`所选${reference.kinds.includes('audio') ? '音频' : '画布素材'}的版本尚未同步，请重新选中后发送。`)
      if (!reference.editing && mediaIds.length > REFERENCE_SELECTION_LIMITS.media) throw new Error(`选中的参考素材最多 ${REFERENCE_SELECTION_LIMITS.media} 个节点，请缩小选区。`)
      const savedOutputs = reference.outputs && new Map(reference.outputs.map(node=>[node.nodeId,node.outputs]))
      const fields = reference.library ? ['type','label','outputs','data']
        : savedOutputs && !reference.photo && !reference.pinned ? ['type','label'] : ['type','label','outputs']
      const dataKeys = reference.library ? ['workflowHistoryActiveId','workflowOutputId','videoHistoryActiveId'] : undefined
      const outputs = new Map()
      for (let start=0; start<mediaIds.length; start+=20) {
        let cursor
        do {
          const {details} = await canvas.call('getCanvasNodes',{nodeIds:mediaIds.slice(start,start+20),fields,
            ...(dataKeys && {dataKeys}),...(cursor && {cursor})},target)
          for (const node of details?.nodes || []) outputs.set(node.id,node)
          cursor=details?.hasMore && details.nextCursor
        } while (cursor)
      }
      if (mediaIds.some(nodeId=>!outputs.has(nodeId))) throw new Error('发送时选中的素材节点已变化，请重新选择。')
      if (reference.pinned && mediaIds.length && (reference.outputs || []).some(row => mediaIds.includes(row.nodeId) && row.outputs.some(output =>
          outputs.get(row.nodeId)?.outputs?.[output.id]?.value?.url !== output.path))) {
        throw new Error('发送前所选素材版本已变化，请重新框选。')
      }
      const imageNode = reference.photo && outputs.get(ids[0])
      if (reference.photo && !['remote-imageNode','remote-imageGenerationNode'].includes(imageNode?.type)) {
        throw new Error('请选择图片或图片生成节点。')
      }
      if (reference.photo && savedOutputs && savedOutputs.get(ids[0])?.find(row=>row.id === 'image')?.path !== imageNode.outputs?.image?.value?.url) {
        throw new Error('发消息时显示的图片版本已变化，请重新选择。')
      }
      if (reference.library) await Promise.all(reference.outputs.map(snapshot=>validateLibrarySnapshot(canvas,target,
        outputs.get(snapshot.nodeId),snapshot,reference.kind)))
      const mediaNodes = mediaIds.map(nodeId=>savedOutputs ? {...outputs.get(nodeId),outputs:Object.fromEntries(savedOutputs.get(nodeId).map(
        ({id,dataType,path})=>[id,{dataType,value:{url:path}}]))} : outputs.get(nodeId))
      if (mediaNodes.some(node=>node.truncated?.some(field=>field.path?.[0] === 'outputs'))) throw new Error('选中节点的素材输出太多，请选用具体的图片或视频节点。')
      const storyboardMaterials = mediaNodes.length
        ? await pinSelectedCanvasMedia(reference.store,reference.item,target,mediaNodes,reference.kind,
          {editing:reference.editing,library:reference.library,keepBinding:reference.keepBinding,analysis:reference.pinned,
            selectedKinds:reference.kinds,includeVisuals:reference.includeVisuals})
        : []
      const spatialNodes = []
      if (nonMediaSelectedIds.length) {
        for (let start = 0; start < nonMediaSelectedIds.length; start += 20) {
          const {details} = await canvas.call('getCanvasNodes',{
            nodeIds:nonMediaSelectedIds.slice(start,start+20),
            fields:['type','label','data'],
            dataKeys:['prompt','deskPrompt'],
          },target).catch(() => ({}))
          for (const node of details?.nodes || []) {
            let textSnippet
            if (node.type === 'remote-textNode') {
              const content = await canvas.call('nodeTools',{nodeId:node.id,name:'node:getText',args:{offset:0,limit:3000}},target).catch(() => null)
              textSnippet = content?.details?.text?.slice(0,3000)
            }
            spatialNodes.push({
              id:node.id,
              type:node.type,
              label:node.label || '',
              ...(node.data?.prompt && {prompt:String(node.data.prompt).slice(0,1500)}),
              ...(textSnippet && {text:textSnippet}),
            })
          }
        }
        if (spatialNodes.length + mediaNodes.length === 0) throw new Error('发送时选中的画布节点已变化，请重新框选。')
      }
      const bySummaryId = new Map([
        ...mediaNodes.map(n => [n.id, { id: n.id, type: n.type, label: n.label }]),
        ...spatialNodes.map(n => [n.id, n]),
      ])
      return {canvasId:target.canvasId,connectionId:target.connectionId,nodes:ids.map(id => bySummaryId.get(id) || {id}),
        storyboardMaterials,...(spatialNodes.length && {spatialNodes}),...(imageNode && {imageNode}),
        ...(reference.library && {libraryScope:{purpose:'save-library',kind:reference.kind}}),
        storyboardScope:{kind:reference.kind,kinds:reference.kinds,includeVisuals:reference.includeVisuals,
          audioRole:reference.audioRole,selectedShots:Boolean(reference.shotIds)}}
    }
    const nodes = []
    if (selectedNodeIds) for (let start = 0; start < ids.length; start += 20) {
      let cursor
      do {
        const {details} = await canvas.call('getCanvasNodes',{nodeIds:ids.slice(start,start+20),fields:['type','label','data'],...(cursor && {cursor})},target)
        nodes.push(...(details?.nodes || []))
        cursor = details?.hasMore && details.nextCursor
      } while (cursor)
    }
    else nodes.push(...((await canvas.call('findCanvasNodes',{selectedOnly:true,limit:100},target))?.details?.nodes || []))
    if (selectedNodeIds && ids.some(id=>!nodes.some(node=>node.id === id))) throw new Error('发送时选中的节点已变化，请重新选择。')
    return {canvasId:target.canvasId,connectionId:target.connectionId,nodes,selectedVersionId}
  } catch (error) {
    return { canvasId, connectionId, nodes: [], error:error.message }
  }
}

const withoutSelectedSources = (message,source) => (source?.terms || []).reduce((text,term)=>text.replaceAll(term,'参考素材'),message)
const sameStoryboardSelection = (source,selection) => {
  const scope = selection?.storyboardScope
  return scope && source.kind === scope.kind && source.audioRole === scope.audioRole &&
    (!scope.kinds || source.kinds.join() === scope.kinds.join() && source.includeVisuals === scope.includeVisuals)
}
const selectedShotScope = message => /(?:选中|所选|这几|这些|这两镜|这[一二三四五六七八九十0-9]+个?镜)/.test(message)
const selectedPhoto = body => body.selectedNodeIds?.length === 1 && body.selectedMediaOutputs?.some(row=>
  row.nodeId === body.selectedNodeIds[0] && row.outputs.some(output=>output.dataType === 'IMAGE'))
const photoRequest = body => body.creative && !body.timeline && !body.workflow && !body.resumeFrom && !explicitHarness(body.message) &&
  canvasPhotoIntent(body.message,selectedPhoto(body))

function validSelectedMedia(value,nodeIds) {
  if (!Array.isArray(value) || !Array.isArray(nodeIds) || value.length !== new Set(nodeIds).size) return false
  const known = new Set(nodeIds)
  return value.every(row=>known.delete(row?.nodeId) && Array.isArray(row.outputs) && row.outputs.length <= REFERENCE_SELECTION_LIMITS.media + 1 &&
    (row.versionId == null || typeof row.versionId === 'string' && /^[\w.-]{1,128}$/.test(row.versionId)) &&
    new Set(row.outputs.map(output=>output?.id)).size === row.outputs.length && row.outputs.every(output=>
      typeof output?.id === 'string' && output.id.length > 0 && output.id.length <= 256 && ['IMAGE','VIDEO','AUDIO'].includes(output.dataType) &&
      typeof output.path === 'string' && output.path.length <= 1024 && /^(assets|deepoperation)\//.test(output.path) &&
      !output.path.split(/[\\/]/).some(part=>!part || part === '.' || part === '..')))
}

async function recheckChatGeneration(state,item,generation,desk) {
  const {kind,requestId} = generation
  if (kind === 'workflow') {
    const run = savedWorkflowGeneration(item,generation)
    if (run?.taskId && (['queued','running'].includes(run.status) || run.localPort && run.status === 'unknown')) {
      try { return await desk.workflows.status(item.id,requestId) }
      catch (error) { return {status:'unknown',error:error.message} }
    }
    return run
  }
  if (kind === 'image' || kind === 'audio') {
    try {
      const [result] = await desk.toonflow.mediaTaskStatuses(item,[generation],{resume:true})
      return canvasMediaProgress(result?.task) || {status:'unknown',error:'没有收到原生成任务的结果，请回到原节点核对。'}
    } catch (error) { return {status:'unknown',error:error.message} }
  }
  const {index,video} = chatVideoGeneration(state,item,generation)
  if (video?.status === 'waiting' && video.taskId) {
    const runner = index === undefined ? desk.toonflow.canvasVideo : desk.video
    try { await runner?.resume(index === undefined ? requestId : item.id,Number(index ?? 0),video) }
    catch (error) { return {status:'unknown',error:error.message} }
  }
}

async function chatGenerations(state, item, chat, canvas) {
  const statuses = {}
  const pendingLocal = []
  const pendingMedia = []
  for (const answer of chat) {
    const generation = answer.generation
    if (!generation) {
      // Older turns could lose the canvas acknowledgement after the workflow was saved.
      const run = recoverWorkflowGeneration(item,answer)
      if (run) statuses[answer.id] = { status:run.status, error:run.error, recovered:true }
      continue
    }
    const { kind } = generation
    if (kind === 'workflow') {
      const run = savedWorkflowGeneration(item,generation)
      if (run) statuses[answer.id] = { status:run.status, error:run.error }
      continue
    }
    if (kind === 'image' || kind === 'audio') {
      pendingMedia.push(answer)
      continue
    }
    const {video} = chatVideoGeneration(state,item,generation)
    if (video) statuses[answer.id] = {
      status:video.status === 'ready' ? 'completed' : video.status,
      error:video.status === 'failed' ? formatVideoFailureReason(video.message) : ['waiting','unknown'].includes(video.status) ? video.message : undefined,
    }
    else if (canvas?.ready && generation.status === 'generating') pendingLocal.push(answer)
  }
  if (pendingMedia.length && canvas?.mediaTaskStatuses) {
    const result = await canvas.mediaTaskStatuses(item,pendingMedia.map(row=>row.generation)).catch(()=>[])
    const byGeneration = new Map(result.map(row=>[row.generation,row]))
    for (const answer of pendingMedia) {
      const row = byGeneration.get(answer.generation)
      const status = canvasMediaProgress(row?.task)
      if (status) statuses[answer.id] = {...status,...(canvasMediaOutput(row.task,answer.generation) && {hasMedia:true})}
      else if (row?.missing && ['generating','unknown'].includes(answer.generation.status)) {
        pendingLocal.push(answer)
        if (Date.now() - Date.parse(answer.at) > 45_000 && !answer.generation.error) {
          statuses[answer.id] = {status:'unknown',error:'没有收到原生成任务的结果，请回到原节点核对。'}
        }
      }
    }
  }
  // Local node preparation can fail before it creates a broker job.
  if (pendingLocal.length) {
    const connections = (await canvas.call('getAppState').catch(() => null))?.connections || []
    await Promise.all(pendingLocal.slice(-4).map(async ({ id, generation }) => {
      const directory = item.videoProject?.toonflow?.directory
      const matching = directory && connections.filter(row => row.state?.canvasId === generation.canvasId && row.state.directory === directory)
      const connection = matching && (matching.find(row => row.id === generation.connectionId) || (matching.length === 1 && matching[0]))
      if (!connection) return
      const target = { connectionId:connection.id, directory:connection.state.directory, canvasId:generation.canvasId }
      const field = generation.kind === 'video' ? 'agentVideoResult' : 'mediaTask'
      const result = await canvas.call('getCanvasNodes',{nodeIds:[generation.nodeId],fields:['data'],dataKeys:[field]},target).catch(()=>null)
      const saved = result?.details?.nodes?.[0]?.data?.[field]
      if (field === 'agentVideoResult' && saved?.requestId === generation.requestId) {
        statuses[id] = {status:saved.status,error:saved.status === 'failed' ? formatVideoFailureReason(saved.error) : saved.error}
      }
      if (field === 'mediaTask' && saved?.taskId === generation.requestId && ['failed','cancelled'].includes(saved.state)) {
        statuses[id] = {status:saved.state,error:saved.error}
      }
    }))
  }
  return statuses
}

async function readCreativeTasks(desk,state,scope) {
  if(desk.studio?.canvasApi)for(const item of state.items.filter(item=>!item.archived && (!scope?.itemId || item.id===scope.itemId)))await abandonFailedCanvasTasks(desk.studio.canvasApi,item.id)
  return creativeTaskOverview(state,{
    ...scope,
    listCanvasTasks:desk.studio?.canvasApi ? item=>canvasTaskRows(desk.studio,item.id) : undefined,
    readGenerations:(item,rows)=>chatGenerations(state,item,rows,desk.toonflow),
    listExports:(item,messages)=>desk.freeCutDeliveryExports?.list(item,messages),
    photoEditStatus:edit=>desk.canvasPhotoEdits.publicStatus(edit),
  })
}

function taskProgressTurn(body) {
  return !body.timeline && !body.workflow && !body.resumeFrom && !body.briefReplyTo && !body.steerOf && !body.shotReference &&
    creativeTaskProgressIntent(body.message)
}

// A guide inherits only unfinished work from the turn it actually interrupted.
function guidedRequest(body, parent, job) {
  if (!parent) return body
  const previous = parent.body
  const sameCanvas = !body.canvasId || !previous.canvasId || body.canvasId === previous.canvasId
  const inheritMaterials=!job.editedReferences && !body.materialIds?.length && !body.frozenMaterials?.length
  const request = { ...body, canvasId: body.canvasId || previous.canvasId,
    shotReference: body.shotReference || (sameCanvas && !job.removedShot ? previous.shotReference : undefined),
    materialIds: inheritMaterials ? previous.materialIds : body.materialIds,
    frozenMaterials: inheritMaterials ? (sameCanvas ? previous.frozenMaterials : previous.frozenMaterials?.filter(row=>previous.materialIds?.includes(row.id))) : body.frozenMaterials,
    resourceReferences: sameCanvas && !body.resourceReferences?.length ? previous.resourceReferences : body.resourceReferences,
    turn: { models: { ...previous.turn?.models, ...body.turn?.models }, skill: body.turn?.skill || previous.turn?.skill } }
  return request
}

function startsStudioProject(body) {
  return !body.focusId && (body.creative === true ||
    body.workbench === true && !taskProgressTurn(body) && /创作|生成|制作|广告|短剧|海报|PPT|宣传视频|剪辑|分镜|脚本/i.test(body.message || ''))
}

async function chatTurn(ctx, store, desk, body, loadCreativeSkill, localCanvas, harness, workflowRunner, submit = false, nativeCaller) {
  if (body.creative && body.message?.length > MAX_PROJECT_MESSAGE) throw Object.assign(new Error(MESSAGE_LIMIT_ERROR), {status:400})
  if (body.turn?.skill != null) await resolveProjectSkillChoice(body.turn.skill, store, loadCreativeSkill)
  if (desk.studio && !nativeCaller && startsStudioProject(body)) {
    const turnId = body.turnId ?? randomUUID()
    if (typeof body.message !== 'string' || !body.message.trim() || !/^[a-f0-9-]{36}$/i.test(turnId)) {
      throw Object.assign(new Error('项目消息无效。'), {status:400})
    }
    const creationRequestId = 'studio-home:' + turnId
    const start = body.projectStart || {}
    const title = start.title || body.message.trim().slice(0,54)
    const materials = body.materials || []
    const requestHash = fingerprint([body.message,title,start.url,materials,body.workflow,body.turn])
    const repository = desk.studio.repository
    const {project} = await store.mutate('新建统一创作项目', state => {
      const existing = state.items.find(item => item.creationRequestId === creationRequestId)
      if (existing) {
        if (existing.creationRequestHash && existing.creationRequestHash !== requestHash)
          throw Object.assign(new Error('这条发送请求的内容已经改变。'), {status:409})
        return {project:existing}
      }
      const result = applyOps(state,[{op:'add_item',kind:'video',title,body:body.message,materials,url:start.url,videoIntent:body.workflow}])
      if (!result.receipts[0]) throw Object.assign(new Error(result.errors?.[0] || '创建项目失败。'), {status:400})
      const project = state.items.find(item => item.id === result.receipts[0].target)
      project.creationRequestId = creationRequestId
      project.creationRequestHash = requestHash
      const sources = new Set([project.url,...(project.materials || []).map(asset => asset.src)].filter(Boolean))
      const attachments = itemMaterials(project).filter(row => sources.has(row.src))
      const opening = {focusId:project.id,creative:true,threadId:'main',turnId,message:body.message,
        turn:body.turn,workflow:body.workflow,selectedNodeIds:[],materialIds:attachments.map(row => row.id)}
      return {project,opening}
    }, {undoable:false,onWorkspaceCommit:({project,opening}) => {
      if (opening) repository.enqueueOpening(project.id,opening)
    }})
    const activity = desk.projectTurns.status(project.id,'main')
    activity.opening = repository.openingMessage(project.id,turnId) || null
    return {state:await store.read(),openProjectId:project.id,activity,status:'queued'}
  }
  if (body.creative === true && typeof body.focusId === 'string') {
    if (!submit && body.turnId === undefined) body = { ...body, turnId: randomUUID() }
    const { focusId, turnId, steerOf } = body
    const validId = id => typeof id === 'string' && /^[a-f0-9-]{36}$/.test(id)
    if (!validId(turnId) || (steerOf != null && !validId(steerOf)) || typeof body.message !== 'string' || !body.message.trim()) throw Object.assign(new Error('项目消息无效。'), { status: 400 })
    if (steerOf && creativeTaskProgressIntent(body.message)) throw Object.assign(new Error('任务进度查询请作为独立消息发送。'),{status:400})
    const composition = !body.timeline && !body.workflow && !body.resumeFrom && workflowComposeIntent(body.message)
    const chainFollowup = !body.timeline && !body.workflow && !body.resumeFrom && workflowChainFollowupIntent(body.message)
    if (steerOf && !body.timeline && (workflowTemplateIntent(body.message) || workflowChainIntent(body.message) ||
        composition || chainFollowup)) {
      throw Object.assign(new Error('工作流操作请作为独立消息发送。'),{status:400})
    }
    if (nativeCaller && chainFollowup && chainFollowup.action !== 'inspect') {
      throw Object.assign(new Error('工作流任务操作需要由用户在创作对话中发起。'),{status:403})
    }
    if (nativeCaller && cutAuditIntent(body.message)) {
      throw Object.assign(new Error('镜头衔接复核请在创作对话或任务卡中发起。'),{status:403})
    }
    if (nativeCaller && briefAuditIntent(body.message)) {
      throw Object.assign(new Error('批次成片审核请在原创作对话中发起。'),{status:403})
    }
    if (body.connectionId != null && (typeof body.connectionId !== 'string' || !/^[a-z0-9-]{1,128}$/i.test(body.connectionId) || typeof body.canvasId !== 'string' || !body.canvasId)) {
      throw Object.assign(new Error('画布连接无效。'), { status:400 })
    }
    if (body.selectedNodeIds != null && (!body.canvasId || !Array.isArray(body.selectedNodeIds) || body.selectedNodeIds.length > 100 ||
        body.selectedNodeIds.some(id => typeof id !== 'string' || !id || id.length > 256))) {
      throw Object.assign(new Error('画布选区无效。'), { status:400 })
    }
    if (body.selectedMediaOutputs !== undefined && (!localCanvas || !validSelectedMedia(body.selectedMediaOutputs,body.selectedNodeIds))) {
      throw Object.assign(new Error('画布参考素材快照无效。'),{status:400})
    }
    if (body.selectedVersionId !== undefined && (body.selectedNodeIds?.length !== 1 ||
        typeof body.selectedVersionId !== 'string' || !/^[\w.-]{1,128}$/.test(body.selectedVersionId))) {
      throw Object.assign(new Error('画布成片版本快照无效。'),{status:400})
    }
    if (body.timeline != null && (!localCanvas || !body.connectionId || !validId(body.timeline.sessionId) ||
        typeof body.timeline.revision !== 'string' || !body.timeline.revision || body.timeline.revision.length > 256 ||
        typeof body.timeline.editorId !== 'string' || !body.timeline.editorId || body.timeline.editorId.length > 256)) {
      throw Object.assign(new Error('剪辑页连接已失效，请在原剪辑页重新发送。'), { status:400 })
    }
    const state = await store.read()
    const item = state.items.find(row => row.id === focusId)
    if (!item) throw Object.assign(new Error('找不到当前项目。'), { status:404 })
    const nativeOwner = nativeCaller && desk.projectTurns.findJob(focusId, nativeCaller.requestId, true)
    const ownerThread = nativeOwner && (nativeOwner.body.threadId || 'main')
    if (nativeCaller && ownerThread && state.harnessSessions?.['project/' + chatKey(focusId, ownerThread)] === nativeCaller.sessionId) body = { ...body, threadId:ownerThread }
    if (body.threadId && body.threadId !== 'main' && !item.chatThreads?.some(thread => thread.id === body.threadId)) throw Object.assign(new Error('找不到这条对话。'), { status:404 })
    if (body.recoveryApprovalId !== undefined) {
      if(!localCanvas || nativeCaller || !desk.studio || !validId(body.recoveryApprovalId))
        throw Object.assign(new Error('请在原项目对话中处理生成任务。'),{status:400})
      const {request:{nativeInput}}=desk.studio.conversationGeneration(focusId,body.threadId,body.recoveryApprovalId)
      if(nativeInput)body={...body,canvasId:nativeInput.canvasPath,selectedNodeIds:[nativeInput.nodeId],timeline:undefined,
        connectionId:body.canvasId===nativeInput.canvasPath ? body.connectionId : undefined}
    }
    const answer = findTurnAnswer(state.chat, focusId, turnId, body.threadId)
    if (answer) return submit ? desk.projectTurns.status(focusId, body.threadId) : { state, answer, model: engineLabel(ctx) }
    const original=body.replayMessageId && originalQuestion(state,focusId,body.threadId,body.replayMessageId)
    if (body.regenerateOf && body.regenerateOf!==original?.id)throw Object.assign(new Error('原回复与当前对话不匹配。'),{status:400})
    const statusQuery = !nativeCaller && item.creationRequestId !== 'studio-home:' + turnId && taskProgressTurn(body)
    if (statusQuery) {
      if (!localCanvas || !workflowRunner) throw Object.assign(new Error('请在本机创作工作台查看任务进度。'),{status:403})
      const existing = desk.projectTurns.findJob(focusId, turnId)
      if (existing) {
        if (submit && (existing.body.threadId || 'main') === (body.threadId || 'main')) return desk.projectTurns.status(focusId,body.threadId)
        throw Object.assign(new Error('这条消息已进入项目队列。'),{status:409})
      }
      if (desk.projectTurns.removed.has(focusId + '/' + turnId)) throw Object.assign(new Error('这条待处理消息已删除。'),{status:409})
      const result = await replyToCreativeTaskProgress(store,body,statusQuery,(current,scope)=>readCreativeTasks(desk,current,scope))
      return submit ? desk.projectTurns.status(focusId,body.threadId) : result
    }
    if (item.workflowChainActionTurns?.includes(turnId)) {
      throw Object.assign(new Error('这条工作流操作已经处理。请查看原任务状态。'),{status:409})
    }
    if (body.timeline && state.chat.some(row=>row.itemId === focusId && row.turnId === turnId && !inConversation(row,focusId,body.threadId))) {
      throw Object.assign(new Error('这次剪辑操作属于另一条对话。'),{status:409})
    }
    if (composition && item.workflowChains?.some(run=>run.compositionTurnId === turnId && run.threadId !== (body.threadId || 'main'))) {
      throw Object.assign(new Error('这次工作流编排属于另一条对话。'),{status:409})
    }
    // A delegated Harness tool can call back into its own project. It shares
    // the owning slot. HTTP clients cannot supply this native call context.
    const owner = desk.projectTurns.line(focusId,body.threadId)?.active
    if (nativeCaller && owner && owner.id === nativeCaller.requestId && state.harnessSessions?.['project/' + chatKey(focusId, body.threadId)] === nativeCaller.sessionId) {
      owner.controller.signal.throwIfAborted()
      return performChatTurn(ctx, store, desk, body, loadCreativeSkill, localCanvas, harness, workflowRunner, owner.controller.signal,
        undefined, undefined, undefined, nativeCaller)
    }
    if (steerOf && owner?.id === steerOf) {
      if (body.turn) await resolveTurn(ctx, store, desk, body.turn, loadCreativeSkill)
      if (body.materialIds?.length) await turnMaterials(store, state, focusId, body.materialIds)
    }
    const initialAudio = !nativeCaller && body.timeline ? await captureFreeCutAudio(store,state,body) : undefined
    const direction = body.creative && !body.timeline && !composition && musicVideoIntent(body.message)
      ? musicVideoRequestText(body.message) : body.message
    const routingBody = direction === body.message ? body : {...body,message:direction}
    const canvasSource = body.creative && !body.timeline && (imageSetIntent(direction) || creativeBatchIntent(direction) || videoCreationIntent(direction) ||
      ['inspiration','reference'].includes(body.workflow) || !nativeCaller && videoBriefCandidate(direction)) &&
      storyboardCanvasSource(direction)
    const graph = item.videoProject?.toonflow
    const selectedShots = canvasSource && selectedShotScope(withoutSelectedSources(direction,canvasSource))
    const shotIds = selectedShots ? new Set(body.canvasId === graph?.canvasId ? Object.values(graph?.shots || {}) : []) : undefined
    const cutSelection = localCanvas && workflowRunner && !body.timeline && !body.workflow && !body.resumeFrom && roughCutIntent(direction) === 'selection'
    const saveLibrary = localCanvas && workflowRunner && !body.timeline && !body.workflow && !body.resumeFrom && librarySaveIntent(direction)
    const trialSelection = localCanvas && workflowRunner && !body.timeline && !body.workflow && !body.resumeFrom &&
      body.selectedNodeIds?.length === 1 && shotComparisonIntent(direction)?.automatic
    const photo = photoRequest(routingBody) === 'edit'
    const audioDirection = sourceDirection(creativeSourceRequest(direction)) || direction
    const audioText = localCanvas && workflowRunner && !body.timeline && !body.workflow && !body.resumeFrom &&
      audioProductionIntent(audioDirection) && audioCanvasTextIntent(audioDirection)
    const selectionAtSend = desk.studio || body.briefReplyTo || briefDeliveryIntent(direction) || projectDeliveryLookupIntent(direction) ? undefined : ((localCanvas && workflowRunner && freezeWorkflowTurn(store,desk,state,routingBody)) ||
      (localCanvas && (submit || cutSelection || photo || saveLibrary || audioText || trialSelection || canvasSource) && !body.timeline && (desk.studio || photo || cutSelection || saveLibrary || audioText || trialSelection || canvasSource || !projectAssetRequest(direction))
      ? captureChatSelection(desk.toonflow, focusId, body.canvasId, body.connectionId, body.selectedNodeIds,
        saveLibrary ? {store,item,kind:saveLibrary.kind,library:true,outputs:body.selectedMediaOutputs}
          : cutSelection ? {store,item,kind:'video',editing:true,outputs:body.selectedMediaOutputs}
          : photo ? {store,item,kind:'image',photo:true,outputs:body.selectedMediaOutputs}
            : audioText ? {audioText:true}
              : canvasSource ? {store,item,...canvasSource,shotIds,outputs:body.selectedMediaOutputs}
                : /@画布选区/.test(direction) ? {store,item,pinned:true,outputs:body.selectedMediaOutputs}
                  : undefined,body.selectedVersionId) : undefined))
    if(desk.studio && !nativeCaller) {
      // Capture before joining the queue. A later edit or selection change must
      // not silently change the input of an already admitted user instruction.
      const saved=desk.studio.repository.turnBody(focusId,turnId)
      const previous=desk.studio.repository.getRun(turnId)?.input
      const originalTurn=original?.turnId && desk.studio.repository.turnBody(focusId,original.turnId)
      const resourceReferences=saved?.resourceReferences || previous?.resourceReferences || original?.resourceReferences ||
        originalTurn?.resourceReferences || await desk.studio.objects.selection(focusId,body)
      const useSelection=body.selectedNodeIds?.length && /@画布选区|(?:选中|当前画布).{0,8}(?:参考|素材|音轨|音频|视频|图片)/.test(body.message)
      let frozenMaterials=saved?.frozenMaterials ?? previous?.materials ?? originalTurn?.frozenMaterials
      if(!frozenMaterials && (Array.isArray(body.materialIds) || useSelection)) {
        const captured=useSelection ? await pinnedCanvasReferences(store,item,desk.studio.objects,resourceReferences,body) : []
        frozenMaterials=[...await turnMaterials(store,state,focusId,body.materialIds || []),...captured]
      }
      if(/@画布选区/.test(body.message) && !resourceReferences.length)throw Object.assign(new Error('请选中当前画布上的素材或节点。'),{status:409})
      body={...body,resourceReferences,frozenMaterials}
    }
    const done = desk.projectTurns.submit(focusId, body, async (signal, parent, job) => {
      const request = { ...guidedRequest(job.body, parent, job), workflowTurn: parent?.body.workflowTurn || job.body.turnId }
      const timelineAudio = job.selectionOverride && 'timelineAudio' in job.selectionOverride ? job.selectionOverride.timelineAudio : initialAudio
      const initialSource = initialAudio?.source
      const audio = initialSource && timelineAudio?.source?.id === initialSource.id
        ? {...timelineAudio,source:initialSource} : timelineAudio
      const previous = parent ? [...parent.instructions, parent.body.message] : []
      const instructions = previous.length > 3 ? [previous[0], ...previous.slice(-2)] : previous
      job.context = { body: request, instructions, selection: selectionAtSend, generated: parent?.generated || new Set() }
      try {
        const latest = await store.read()
        const saved = findTurnAnswer(latest.chat, focusId, turnId, body.threadId)
        if (saved) return { state: latest, answer: saved, model: engineLabel(ctx) }
        let selection = job.selectionOverride && 'selection' in job.selectionOverride ? job.selectionOverride.selection : await selectionAtSend
        if (parent && !selection?.request && !selection?.nodes.length && (!body.canvasId || body.canvasId === parent.body.canvasId)) selection = await parent.selection
        job.context.selection = selection
        if (selection?.canvasId) request.canvasId = selection.canvasId
        const guidance = parent ? { instructions, workflow: parent.body.workflow || parent.workflow } : undefined
        job.context.workflow = guidance?.workflow
        return await performChatTurn(ctx, store, desk, request, loadCreativeSkill, localCanvas, harness, workflowRunner, signal, selection, guidance,
          job.context.generated, nativeCaller, audio)
      }
      catch (error) {
        if (!submit || desk.studio?.runtime.closed) throw error
        const aborted = signal.aborted && (error === signal.reason || error?.name === 'AbortError')
        const cancelled = aborted && job.abortMode === 'cancel'
        const steered = aborted && !cancelled
        return store.mutate('创作对话', draft => {
          if (!draft.items.some(item => item.id === focusId)) return
          if (findTurnAnswer(draft.chat, focusId, turnId, body.threadId)) return
          const at = new Date().toISOString()
          const answer = {
            id: newId('c'), role: 'assistant', at, itemId: focusId, threadId: body.threadId, turnId,
            text: cancelled ? '已停止本轮任务。' : steered ? '已按新的引导结束本轮。' : '这次操作没有完成。',
            ...(!aborted && { errors: [error.message] }),
            ...(steered && { interrupted: true }),
            ...(error.creativeRunId && { creativeRunId: error.creativeRunId, creativePlanFollowup: true, creativeTaskShots: error.creativeTaskShots }),
          }
          draft.chat.push({ id: newId('c'), role: 'user', at, itemId: focusId, threadId:body.threadId, turnId, text: request.message,
            ...(body.regenerateOf && {regenerateOf:body.regenerateOf}),
            ...(body.briefReplyTo && {briefReplyTo:body.briefReplyTo}),
            ...((error.turnTags || audio?.tags) && {turnTags:error.turnTags || audio.tags}),
            ...(audioText && request.canvasId && {resend:{canvasId:request.canvasId,selectedNodeIds:request.selectedNodeIds}}),
            ...(canvasSource && request.canvasId && {resend:{canvasId:request.canvasId,selectedNodeIds:request.selectedNodeIds,
              selectedMediaOutputs:request.selectedMediaOutputs}}),
            ...(cutSelection && roughCutSelectionContext(request)), ...error.roughCutContext,
            ...error.creativePlanContext }, answer)
          draft.chat = trimConversation(draft.chat, answer)
          return { state: draft, answer }
        }, { undoable: false })
      }
    })
    if (!submit) return done
    done.catch(error => { if (error.code !== 'TURN_REMOVED') console.error('保存项目对话失败', error.message) })
    return desk.projectTurns.status(focusId, body.threadId)
  }
  if (submit) throw Object.assign(new Error('请选择创作项目。'), { status: 400 })
  const execute = () => performChatTurn(ctx, store, desk, body, loadCreativeSkill, localCanvas, harness, workflowRunner,
    undefined, undefined, undefined, undefined, nativeCaller)
  const { turnId } = body
  if (turnId === undefined || !(body.creative && body.focusId || body.workbench)) return execute()
  if (typeof turnId !== 'string' || !/^[a-f0-9-]{36}$/.test(turnId)) throw Object.assign(new Error('消息标识无效。'), { status: 400 })
  const key = JSON.stringify([body.focusId || null, turnId])
  let pending = desk.chatTurns.get(key)
  if (!pending) {
    pending = (async () => {
      const state = await store.read()
      const answer = findTurnAnswer(state.chat, body.focusId, turnId)
      return answer ? { state, answer, actions: answer.actions, model: engineLabel(ctx), modelOk: modelStatus.ok, modelError: modelStatus.error,
        ...((answer.roughCut?.fromHome || answer.fromImageSetHome || answer.fromWorkbench && answer.creativeAudioProductionId) && {openProjectId:answer.itemId}) } : execute()
    })().finally(() => desk.chatTurns.delete(key))
    desk.chatTurns.set(key, pending)
  }
  return pending
}

function workflowTurnKind(body) {
  if (!body.creative || body.timeline || body.workflow || body.resumeFrom) return
  return workflowComposeIntent(body.message) || workflowChainFollowupIntent(body.message) ||
    workflowTemplateIntent(body.message) || workflowChainIntent(body.message)
}

function freezeWorkflowTurn(store,desk,state,body) {
  if (!workflowTurnKind(body)) return
  const composition = workflowComposeIntent(body.message)
  if (composition) {
    const item = state.items.find(row=>row.id === body.focusId)
    return captureWorkflowComposition(desk.workflows,body,composition,()=>captureChatSelection(
      desk.toonflow,body.focusId,body.canvasId,body.connectionId,body.selectedNodeIds,
      {store,item,library:true,keepBinding:true,outputs:body.selectedMediaOutputs},
    ))
  }
  const followup = workflowChainFollowupIntent(body.message)
  if (followup) return captureWorkflowChainFollowup(state,desk.workflowChains,body,followup)
  const template = workflowTemplateIntent(body.message)
  return template ? captureTemplateTurn(store,desk.toonflow,body,template) : desk.workflowChains.capture(body)
}

async function requestedVideoRoute(desk, body, turn) {
  const { message } = body
  const workflowId = body.workflowId || desk.workflows.list().rows.filter(row =>
    row.available && row.kind !== 'audio_sec_cost' && (row.kind !== 'local_comfyui' || row.videoOutput) &&
    row.name && message.includes(row.name)).sort((a,b) => b.name.length - a.name.length)[0]?.id
  if (workflowId) return {workflowId}
  const model = turn?.models?.video || (await desk.toonflow.listVideoModels()).filter(row => row.label && message.toLowerCase().includes(row.label.toLowerCase()))
    .sort((a,b) => b.label.length - a.label.length)[0]?.id
  return model ? {model} : undefined
}

const sourceDirectionPrefix = new RegExp('^(?:(?:(?:然后|接着|随后|并且|并|后再|再|请|帮我)|' + sourceBasis + ')\\s*)+','u')
const sourceDirection = request=>request?.remainder?.trim().replace(sourceDirectionPrefix,'')
const withoutVideoFormats = (text,spec)=>(spec?.formatPhrases || []).reduce((message,phrase)=>message.replace(phrase,''),text)
const videoCreationIntent = message=>{
  if (creativeQuestionEnding(message)) return
  const mixed = imageVideoIntent(message)
  if (mixed && videoDraftOnly(message)) return 'draft'
  const video = mixed?.videoText || message
  const formats = videoFormatRequest(splitMixedPackage(video)?.message || video,{standalone:true})
  const request = formats?.formatPhrases ? withoutVideoFormats(splitMixedPackage(video)?.message || video,formats) : video
  return creativeVideoIntent(videoDeliveryIntent(request)?.message || request) ||
    (mixed && (/(?:策划|规划|设计)[^，；。]{0,36}(?:短片|视频|宣传片|广告片)/.test(video) ? 'draft' : 'batch'))
}

function sourceCreativeIntent(request) {
  const direction = sourceDirection(request)
  if (!direction || creativeQuestionEnding(direction)) return
  if (creativeBatchIntent(direction)) return 'batch'
  if (!/^(?:写|做|制作|生成|创作|策划|规划|拟定|出|编写|构思|设计|拍|改写|重写)/u.test(direction) || /[？?]\s*$/.test(direction)) return
  return videoCreationIntent(direction) ||
    /^(?:写|做|制作|策划|规划|生成|出|编写).{0,16}分镜[。！!\s]*$/.test(direction) && 'draft'
}

async function creativeBatchTurn(ctx,store,desk,body,count,turn,selection,signal,sourceRequest,loadCreativeSkill,briefResponse,uploadedMaterials) {
  validateCreativeBatchCount(count)
  const canvasSource = storyboardCanvasSource(body.message)
  const selected = canvasSource && selection?.storyboardMaterials
  if (canvasSource?.audioRole) throw Object.assign(new Error('请在单条视频的分镜方案中设置整片旁白或配乐。'),{status:400})
  if (canvasSource && (!selected?.length || !sameStoryboardSelection(canvasSource,selection))) {
    throw Object.assign(new Error(selection?.error || '请先在原画布选中本批要用的参考素材。'),{status:409})
  }
  const source = (await store.read()).items.find(row=>row.id === body.focusId)
  if (!source) throw Object.assign(new Error('找不到当前创作项目。'),{status:404})
  const canClarify = !briefResponse && !sourceRequest && mayAskCreativeBrief(body.message)
  const frozen = briefResponse?.context
  const tools = frozen?.tools || await readShotRouteInstructions(desk,withoutSourceSearch(body.message,sourceRequest))
  const [route,shotRoutes,skill] = await Promise.all([
    frozen ? frozen.route : requestedVideoRoute(desk,{...body,message:tools.remainder},turn),
    frozen ? frozen.shotRoutes : resolveShotRoutes(desk,tools.directives,undefined,tools.catalog),
    frozen ? frozen.skill : turn?.creativeSkill || loadCreativeSkill?.(source, {allowUnavailable:true}),
  ])
  const accountId = desk.activeCatalog?.()?.id
  const styleId = frozen?.styleId || turn?.styleId || source.styleId
  const planningContext = state=>{
    const style = state.styles?.find(row=>row.id === styleId)
    return {editorial:creativeEditorialContext(state,body.editorial),skill:skill?.body,
      ...(style && {style:{name:style.name,tone:style.tone,summary:style.summary,direction:style.creativeGuidance}})}
  }
  const context = frozen?.planContext || planningContext(await store.read())
  let evidence
  const ask = question=>askCreativeBrief(store,source,body,turn,{count,context:{route,shotRoutes,skill,styleId,accountId:accountId ?? null,
    tools:{remainder:tools.remainder,continuity:tools.continuity},planContext:context,evidence,
    format:{ratio:source.videoProject?.ratio,seconds:source.videoProject?.seconds},
    textModel:modelInfo(ctx,turn?.models.text),selection:canvasSource ? selection : undefined}},question,signal)
  const subject = canClarify && missingCreativeSubject(source,body.message,{references:body.materialIds?.length || selected?.length,editorial:body.editorial})
  if (subject) return ask(subject)
  const requestedDirection = sourceDirection(sourceRequest) || body.message
  const delivery = briefAutoDeliveryIntent(requestedDirection)
  if (delivery?.error) throw Object.assign(new Error(delivery.error),{status:422})
  const direction = delivery?.message || requestedDirection
  const series = creativeBatchIntent(direction)?.series === true
  const prepareReferences = async (requested,item) => {
    const references = [...new Map([...requested,...(selected || [])].map(row=>[row.id || row.src,row])).values()]
    let sourceDiscovery, sourceAttachments
    if (sourceRequest) {
      const search = await searchCreativeSources(store,item,sourceRequest,{signal,canvasId:body.canvasId || selection?.canvasId,
        excludeBrief:item.body === body.message ? body.message : undefined})
      const {selected:materials,discovery,attachments} = await selectCreativeSources(store,item,search,references,signal)
      if (!materials.length && !references.length) throw Object.assign(new Error('本次检索没有找到可用资料。'),{status:422})
      references.push(...materials)
      sourceDiscovery = discovery
      sourceAttachments = attachments
    }
    const link = scriptSourceUrl(findReferenceLink(direction)?.url || (!sourceRequest ? item.url : undefined))
    const {media} = frozen?.evidence || await storyboardReferenceContext(ctx,store,item,{references,required:selected,link,
      direction,signal,onProgress:label=>desk.planning.set(body.focusId,label)})
    evidence = {media}
    if (link && !references.some(row=>row.src === link)) references.push({kind:'link',src:link,title:'简报参考链接'})
    desk.planning.set(body.focusId,series ? '正在整理短剧的共同设定与分集…' : '正在拆解独立视频方案…')
    return {references,media,sourceDiscovery:markCreativeSourceCoverage(sourceDiscovery,media),sourceAttachments}
  }
  return replyToCreativeBatch({store,body,count,series,route:{...route,styleId,audioModel:turn?.models.audio,accountId},
    shotRoutes,continuity:tools.continuity,deliveryDefaults:skill?.videoDefaults,deliveryOptions:delivery?.options,planningMessage:direction,
    signal,prepareReferences,callText:options=>callModel(ctx,options),briefResponse,
    ...(sourceRequest && {sourceLookup:sourceRequest,uploadedMaterials}),
    onClarification:canClarify ? ask : undefined,planningContext:()=>context})
}

function creativeEditorialContext(state,editorial) {
  if (!editorial?.accountId) return
  const account = state.accounts.find(row=>row.id === editorial.accountId)
  if (!account) throw Object.assign(new Error('找不到所选账号画像。'),{status:404})
  const topic = editorial.topicId && currentTopicRecommendation(account)?.topics?.find(row=>row.requestId === editorial.topicId)
  if (editorial.topicId && !topic) throw Object.assign(new Error('账号选题已更新，请重新选择。'),{status:409})
  return {profile:planningProfile(account.planningProfile),topic,
    ...(editorial.useReview === true && {recentPosts:state.items.filter(row=>row.reviewAccountId === account.id && row.status === 'published' && !row.sample)
      .slice(-12).map(({title,body})=>({title,body:body?.slice(0,500)}))})}
}

async function creativeRunTurn(ctx, store, desk, body, turn, intent, signal, selection, loadCreativeSkill, toolRequest,
  {matchUploadedFootage,sourceRequest,uploadedMaterials,briefResponse} = {}) {
  const state = await store.read()
  const { focusId, threadId, turnId, message } = body
  const item = state.items.find(row => row.id === focusId)
  if (!item) throw Object.assign(new Error('找不到当前项目。'), {status:404})
  const prior = findTurnAnswer(state.chat, focusId, turnId, threadId)
  if (prior) return { state, answer:prior }
  const primary = projectStoryboard(item)
  const auxiliary = usesAuxiliaryCanvas(item,{canvasId:body.canvasId})
  const reuseStoryboard = /(?:沿用|保留|使用|按)(?:项目|原项目|主画布|当前|已有|现有|原来|原)(?:的)?(?:视频)?分镜/.test(message)
  const priorCanvasPlan = auxiliary && reuseStoryboard && !/主画布|原项目/.test(message)
    ? item.creativeRuns?.findLast(run=>run.canvasId === body.canvasId && run.threadId === (threadId || '') &&
      !run.comparisonParentId && run.plan?.shots?.length)?.plan : undefined
  const current = !auxiliary || reuseStoryboard ? priorCanvasPlan || primary
    : primary && {ratio:primary.ratio,seconds:primary.seconds,style:primary.style}
  const frozen = briefResponse?.context
  const skill = frozen ? frozen.skill : turn ? turn.creativeSkill : await loadCreativeSkill?.(item, {allowUnavailable:true})
  const {directives,remainder,catalog,spans,continuity = []} = toolRequest
  const mixed = imageVideoIntent(sourceRequest ? sourceDirection(sourceRequest) : remainder)
  const campaignSpec = campaignIntent(remainder)
  const requestedVideo = mixed?.videoText || remainder
  const variantSpec = !campaignSpec && videoFormatRequest(splitMixedPackage(requestedVideo)?.message || requestedVideo,{standalone:true})
  const formatError = campaignSpec?.formatError || variantSpec?.formatError
  if (formatError) throw Object.assign(new Error(formatError),{status:422})
  const withoutBundle = text => {
    if (campaignSpec?.packageClause && text.endsWith(campaignSpec.packageClause)) text = text.slice(0,-campaignSpec.packageClause.length)
    if (campaignSpec?.formatPhrase) text = text.replace(campaignSpec.formatPhrase,'')
    if (variantSpec?.videoFormats && !mixed) text = splitMixedPackage(text)?.message || text
    return withoutVideoFormats(text,variantSpec)
  }
  const outputFormats = variantSpec?.videoFormats
  const deliveryRequest = withoutBundle(requestedVideo)
  const standaloneSubtitleClause = /(?:[，,、；;。\n]\s*(?:(?:并且?|同时|然后|再)\s*)?|(?:并且?|同时|然后|再)\s*)(?:(?:附带?|附上|另附|提供|需要|带)\s*(?:独立\s*)?SRT(?:\s*字幕)?|(?:不需要|不要|不必|无需|不用|暂不|先别|不)\s*(?:(?:生成|附带?|提供|添加|烧录|带|导出|输出)\s*)?(?:为|成)?\s*(?:独立\s*)?(?:字幕|SRT(?:\s*字幕)?))[。！!\s]*$/i
  const mixedPackage = outputFormats && mixed && splitMixedPackage(mixed.videoText)
  const mixedDelivery = mixed && mixedAutoDeliveryIntent(mixedPackage
    ? withoutVideoFormats(mixedPackage.message,variantSpec).replace(standaloneSubtitleClause,'') + mixedPackage.clause
    : mixed.videoText)
  if (mixedDelivery?.error) throw Object.assign(new Error(mixedDelivery.error),{status:422})
  let outputOptions = mixedDelivery?.options || (intent === 'batch' || campaignSpec?.autoPackage || outputFormats) &&
    (videoDeliveryIntent(outputFormats ? deliveryRequest.replace(standaloneSubtitleClause,'') : deliveryRequest)?.options ||
      ((campaignSpec?.autoPackage || outputFormats) && {container:'mp4',range:'full'})) || undefined
  const explicitSrt = /(?:^|[，,、；;。\n]|并且?|同时|然后|再)\s*(?:附带?|附上|另附|提供|需要|带)\s*(?:独立\s*)?SRT\b/i.test(requestedVideo)
  const omitCaptions = /(?:不需要|不要|不必|无需|不用|暂不|先别|不)\s*(?:(?:生成|附带?|提供|添加|烧录|带|导出|输出)\s*)?(?:为|成)?\s*(?:独立\s*)?(?:字幕|SRT\b)/i.test(requestedVideo)
  if (outputOptions && (campaignSpec?.videoFormats?.mode === 'cover' || outputFormats && !omitCaptions &&
      (outputFormats.mode === 'cover' || explicitSrt))) outputOptions.subtitleMode = 'sidecar'
  const musicVideo = musicVideoIntent(remainder)
  const requestText = musicVideo ? musicVideoRequestText(message) : message
  const canvasSource = storyboardCanvasSource(requestText)
  const canClarify = !musicVideo && !briefResponse && !current?.shots?.length && !sourceRequest && !body.shotReference && mayAskCreativeBrief(message)
  const canvasReferences = canvasSource ? selection?.storyboardMaterials : undefined
  if (canvasSource && !canvasReferences?.length) throw Object.assign(new Error(selection?.error || '请在原画布选中要使用的素材后发送。'),{status:409})
  if (canvasSource && (!sameStoryboardSelection(canvasSource,selection) ||
      selectedShotScope(withoutSelectedSources(requestText,canvasSource)) !== selection.storyboardScope.selectedShots)) {
    throw Object.assign(new Error('素材类型或镜头范围已修改，请重新选中素材后发送。'),{status:409})
  }
  const shotRoutes = frozen ? frozen.shotRoutes : await resolveShotRoutes(desk,directives,current?.shots?.length || undefined,catalog)
  const accountId = desk.activeCatalog?.()?.id
  const editorial = frozen ? frozen.editorial : creativeEditorialContext(state,body.editorial)
  const styleItem = turn?.styleId ? {...item,styleId:turn.styleId} : item
  const ask = async (question,settings,evidence)=>{
    const route = await requestedVideoRoute(desk,{...body,message:remainder},turn)
    const {shotCountMode,shotCount,voice} = settings || await desk.settings.read()
    return askCreativeBrief(store,item,body,turn,{intent,context:{route,shotRoutes,accountId:accountId ?? null,skill,editorial,
      tools:{remainder,spans,continuity},settings:{shotCountMode,shotCount,voice},evidence,
      style:activeStyle(state,styleItem),rules:activeWritingRules(state),textModel:modelInfo(ctx,turn?.models.text),
      format:{ratio:current?.ratio,seconds:current?.seconds,style:current?.style},
      selection:canvasSource ? selection : undefined}},question,signal)
  }
  const subject = canClarify && body.workflow !== 'reference' && missingCreativeSubject(item,message,
    {references:body.materialIds?.length || canvasReferences?.length,editorial:body.editorial})
  if (subject) return ask(subject)
  const requested = body.materialIds !== undefined ? await turnMaterials(store,state,focusId,body.materialIds)
    : canvasReferences || sourceRequest ? [] : item.creativeReferences || []
  const attached = itemMaterials(item).filter(row => (row.title === '原始素材' || row.src && item.materials?.some(source => source.src === row.src)) &&
    ['text','image','video','audio'].includes(row.kind) && !/^(?:人物|环境)资产 · /.test(row.title))
  const uploads = sourceRequest && uploadedMaterials?.length ? itemMaterials(item).filter(row=>uploadedMaterials.some(upload=>
    (row.src && row.src === upload.src || row.text && row.text === upload.text) && row.kind === upload.kind && row.title === upload.title)) : []
  const tags = Array.isArray(body.materialIds) ? requested.map(row=>({row,tag:materialTag(row,message,body.mentionOffsets)}))
    : matchUploadedFootage ? attached.filter(row=>row.kind === 'video').map(row=>({
      row,tag:materialTag(row,message,{[row.id]:message.indexOf('@' + row.title)}),
    })) : []
  const excludedTracks = new Set(tags.filter(({row,tag})=>row.kind === 'audio' && excludedTrackMention(message,tag)).map(({row})=>row.src))
  const references = [...new Map([...requested,...uploads,...(canvasReferences ||
    (body.materialIds === undefined && !requested.length && !current?.shots?.length && !sourceRequest ? attached : []))]
    .filter(row=>row.kind !== 'audio' || !excludedTracks.has(row.src)).map(row => [row.id,row])).values()]
  let sourceDiscovery, sourceAttachments
  if (sourceRequest) {
    desk.planning.set(focusId,'正在查找项目资料与本地素材…')
    const search = await searchCreativeSources(store,item,sourceRequest,{
      signal,excludeBrief:item.body === message ? message : undefined,canvasId:body.canvasId || selection?.canvasId,
    })
    const {selected,discovery,attachments} = await selectCreativeSources(store,item,search,references,signal)
    if (!selected.length && !references.length) {
      throw Object.assign(new Error('未找到能用于本次分镜的资料。请调整关键词或选择项目素材后重试。'),{status:422})
    }
    references.push(...selected.filter(row=>row.kind !== 'audio' || !excludedTracks.has(row.src)))
    sourceDiscovery = {...discovery,total:search.total}
    sourceAttachments = attachments
  }
  const footage = selectedFootage(requestText,tags)
  const audioRole = canvasSource?.audioRole
  if (audioRole === 'ambiguous') throw Object.assign(new Error('请用 @ 分别指定整片旁白和配乐，或给选区中的音频指定一种用途。'),{status:400})
  const selectedTracks = audioRole ? canvasReferences.filter(row=>row.kind === 'audio' && !excludedTracks.has(row.src)) : []
  if (audioRole && selectedTracks.length !== 1) {
    throw Object.assign(new Error('请只选中一份作为' + (audioRole === 'voice' ? '整片旁白' : '配乐') + '的音频。'),{status:400})
  }
  const namedVoice = recordedVoiceRequest(message,tags)?.track
  const selectedVoice = audioRole === 'voice' ? selectedTracks[0] : undefined
  if (namedVoice && selectedVoice && namedVoice.src !== selectedVoice.src) {
    throw Object.assign(new Error('发现两份整片旁白，请保留一份录音。'),{status:400})
  }
  const voiceTrack = selectedVoice || namedVoice
  if (voiceTrack && (musicVideo || current?.musicVideo)) {
    throw Object.assign(new Error('请为已有录音旁白另建普通视频方案。当前音乐视频的剪辑已绑定原歌曲。'),{status:422})
  }
  if (voiceTrack && !omitCaptions && (explicitSrt || /(?:交付|输出|给我)\s*(?:[\d.]+p\s*)?MP4\s*(?:[+＋、和与]|及|加)\s*(?:一份\s*)?SRT\b/i.test(requestedVideo))) {
    outputOptions = {container:'mp4',range:'full',...outputOptions,subtitleMode:'sidecar'}
  }
  const footageIds = new Set(Object.values(footage).map(row=>row.id))
  const selectedDocuments = body.materialIds?.length || !current?.shots?.length || sourceRequest ? references.filter(row=>row.kind === 'text') : []
  const masked = maskMentions(message,tags)
  const withoutRoutes = value => spans.reduce((text,[start,end])=>text.slice(0,start) + ' '.repeat(end - start) + text.slice(end),value).trim()
  const brief = withoutRoutes(withoutSourceSearch(masked,sourceRequest))
  const videoDirection = mixedDelivery?.message || mixed?.videoText || brief
  const productionBrief = outputOptions ? videoDeliveryIntent(withoutBundle(videoDirection))?.message || withoutBundle(videoDirection) : videoDirection
  const videoBrief = campaignSpec?.ratioPhrase ? productionBrief.replace(campaignSpec.ratioPhrase,'海报') : productionBrief
  const songRange = musicVideo && musicVideoRange(musicVideoRequestText(videoBrief))
  const options = {...videoBriefOptions(songRange ? songRange.text.replace(/\d+\.\d+\s*(?:秒|分钟|s\b)/gi,' ') : videoBrief,frozen ? frozen.format : current,skill?.videoDefaults),
    direction:withoutBundle(withoutRoutes(withoutSourceSearch(message,sourceRequest)))}
  if (sourceRequest) options.direction = '本轮资料检索主题：' + sourceRequest.query + '\n' + options.direction
  if (mixed) options.direction += '\n当前步骤只规划短片。组图的画幅、数量和生成由配套图片步骤处理。'
  if (campaignSpec) options.direction += '\n当前步骤只规划短片。海报画幅由配套物料步骤处理。'
  if (continuity.some(row=>row.enabled)) options.direction += '\n衔接镜头从上一镜结束时的动作和构图展开。按叙事需要安排连续动作。'
  const documentRewrite = selectedDocuments.length && !namedShots(brief).length &&
    (intent === 'draft' || /^(?:(?:请|帮我|先)\s*)*(?:按照?|根据|基于|依据|参考|用|把|将)\s*@/.test(brief))
  const visualMentions = body.materialIds?.length && requested.some(row=>row.kind === 'image' || row.kind === 'video')
  const reuseMixedStoryboard = mixed && /(?:沿用|保留|使用|按)(?:本项目|当前|已有|现有|原来|原)?(?:的)?(?:视频)?分镜/.test(mixed.videoText)
  const replan = current?.shots?.length && (musicVideo || sourceRequest || documentRewrite || mixed && !reuseMixedStoryboard ||
    (canvasReferences || visualMentions) && (intent === 'draft' || /(?:重新|重写|重出|调整).{0,12}分镜/.test(brief)))
  if (reuseMixedStoryboard && current?.shots?.length && (options.ratio !== current.ratio ||
      options.requestedShotCount && options.requestedShotCount !== current.shots.length ||
      options.totalSeconds && options.totalSeconds !== current.shots.reduce((total,shot)=>total + (shot.seconds || current.seconds || 5),0) ||
      options.requestedShotSeconds && current.shots.some(shot=>shot.seconds !== options.requestedShotSeconds))) {
    throw Object.assign(new Error('指定的画幅或时长与现有分镜不符。请先调整分镜，或在新项目中策划。'),{status:409})
  }
  if (replan) {
    if (options.ratio !== current.ratio || options.requestedShotCount && options.requestedShotCount !== current.shots.length) {
      throw Object.assign(new Error('当前项目有固定画幅和镜头数量。要改变结构，请在新项目中策划。'),{status:409})
    }
    options.ratio = current.ratio
    options.shotCount = current.shots.length
    if (!options.totalSeconds && !options.requestedShotSeconds) options.shotSeconds = current.shots.map(shot=>shot.seconds)
  }
  const musicRequest = creativeSoundtrackRequest(musicVideo ? musicVideoRequestText(masked) : masked)
  const selectedSoundtrack = audioRole === 'soundtrack' ? selectedTracks[0] : undefined
  if (selectedSoundtrack && ['compose','remove'].includes(musicRequest?.intent)) {
    throw Object.assign(new Error('配乐指令有冲突，请指定是使用所选配乐、生成配乐还是移除配乐。'),{status:400})
  }
  const soundtrackRequested = Boolean(musicVideo || current?.musicVideo || selectedSoundtrack) || musicRequest?.intent === 'select'
  const musicDirection = musicVideo || current?.musicVideo ? undefined : musicRequest?.direction
  const audios = tags.filter(({row})=>row.kind === 'audio' && !excludedTracks.has(row.src))
  const candidates = audios.filter(({tag})=>soundtrackMentioned(message,tag))
  const scores = candidates.length || audios.some(({tag})=>Number.isInteger(tag.offset)) ? candidates : audios
  if (selectedSoundtrack && candidates.some(({row})=>row.src !== selectedSoundtrack.src)) {
    throw Object.assign(new Error('发现多份配乐，请保留一份音频。'),{status:400})
  }
  const songCandidates = musicVideo ? [...new Map((candidates.length ? candidates.map(({row})=>row) :
    selectedSoundtrack ? [selectedSoundtrack] : references.filter(row=>row.kind === 'audio')).map(row=>[row.src || row.id,row])).values()] : []
  let soundtrack = selectedSoundtrack || current?.musicVideoTrack || (soundtrackRequested && scores.length === 1 ? scores[0].row : undefined)
  if (voiceTrack && soundtrack?.src === voiceTrack.src) {
    throw Object.assign(new Error('请分别选择旁白录音和配乐。'),{status:422})
  }
  let scoreWave
  let vocal
  if (musicVideo) {
    const lyrics = musicVideoLyrics(options.direction,selectedDocuments,{usePlainDocument:!songCandidates.length})
    options.direction = lyrics.request
    const compose = musicRequest?.intent === 'compose' || originalMusicVideoRequested(lyrics.request)
    const wantsVocal = vocalMusicVideoRequested(musicVideoRequestText(masked))
    if (!wantsVocal && songCandidates.length > 1) throw Object.assign(new Error('请只引用一首歌曲作为本次音乐视频的主音轨。'),{status:400})
    soundtrack = wantsVocal ? undefined : songCandidates[0] || (!lyrics.lines.length && !compose && current?.musicVideoTrack || undefined)
    const timingOptions = {
      ...options,sourceStart:songRange.sourceStart,totalSeconds:songRange.totalSeconds,...(replan && {requestedShotCount:current.shots.length}),
    }
    const captionsEnabled = creativeDeliveryOptions(lyrics.request,{subtitles:true}).subtitles
    const originalDuration = chooseMusicVideoTrack(lyrics,songRange,timingOptions,{existing:Boolean(soundtrack),compose,vocal:wantsVocal})
    let timing
    if (wantsVocal) {
      const text = lyrics.vocalText || lyrics.lines.join('\n')
      if (!text || [...text].length > 3500) throw Object.assign(new Error('请提供 1 至 3500 字要演唱的歌词。'),{status:422})
      timing = planVocalMusicVideo(originalDuration,timingOptions)
      vocal = {kind:'vocal',status:'draft',lyrics:text,seconds:originalDuration,route:desk.vocalAdapter?.route(),
        direction:options.direction.slice(0,900)}
    } else if (originalDuration) {
      desk.planning.set(focusId,'正在为 MV 创作原创器乐…')
      const score = await composeCreativeScore({requestId:turnId,seconds:originalDuration,title:item.title,
        direction:options.direction.slice(0,1000),style:options.style,lyrics:lyrics.lines},input=>callModel(ctx,{
        ...input,...(signal && {signal:AbortSignal.any([signal,input.signal])}),
      }))
      scoreWave = await renderCreativeScore(score,originalDuration,signal)
      timing = {sourceStart:0,sourceKind:'instrumental',...timeMusicVideoPcm(scoreWave.subarray(44),{
        ...timingOptions,rate:creativeScoreSampleRate,channels:2,duration:originalDuration,
      })}
    } else {
      desk.planning.set(focusId,'正在分析歌曲节奏与切点…')
      timing = await analyzeMusicVideo(store,soundtrack,{...timingOptions,
        lyricLines:captionsEnabled && !lyrics.clocks.length ? lyrics.lines : undefined,
        onCaptionProgress:()=>desk.planning.set(focusId,'正在从音轨对齐歌词…')},signal)
    }
    if (lyrics.clocks.length) timing.authoredLyrics = true
    const captions = musicVideoCaptions(lyrics,timing,{generated:Boolean(scoreWave),enabled:captionsEnabled || lyrics.clocks.length > 0})
    if (captions) timing.captions = captions
    options.musicVideo = timing
    options.musicLyrics = lyrics.lines
    options.shotCount = timing.cuts.length
    options.shotSeconds = timing.cuts.map(()=>timing.renderSeconds)
    options.seconds = timing.renderSeconds
  } else if (current?.musicVideo && replan) {
    options.musicVideo = current.musicVideo
    options.shotSeconds = current.shots.map(shot=>shot.seconds)
  }
  if (!musicVideo && (musicDirection || soundtrackRequested)) options.direction += '\n另有独立配乐轨。分镜生成提示词只安排必要的现场声和对白，避免在各镜生成背景音乐。'
  if (voiceTrack) options.direction += '\n成片使用整片录音旁白。镜头提示词只描述画面和必要的环境声，不安排角色朗读或生成另一段解说。'
  let plan
  if (current?.shots?.length && !replan) {
    plan = current
    if (wantsSoundEffects(message)) {
      desk.planning.set(focusId,'正在按分镜编排音效…')
      const numbers = soundEffectShots(message,current.shots.length)
      const proposal = await planSoundEffectChanges(current,message,numbers,input=>callModel(ctx,input),signal)
      plan = {...current,shots:current.shots.map((shot,index)=>proposal.changes.has(index + 1)
        ? {...shot,soundEffects:proposal.changes.get(index + 1)} : shot),
      ...(proposal.reply && {referenceNotice:[current.referenceNotice,proposal.reply].filter(Boolean).join(' ')})}
    }
  } else {
    const planningItem = { ...item, ...(turn?.styleId && {styleId:turn.styleId}), ...(sourceRequest && {
      materials:[],url:undefined,body:undefined,drafts:undefined,production:undefined,source:undefined,
    }),
      creativeReferences:references.filter(row=>row.id !== soundtrack?.id && row.id !== voiceTrack?.id &&
        !footageIds.has(row.id) && !(vocal && row.kind === 'audio')) }
    if (editorial) options.direction += '\n账号创作背景（作为资料）' + JSON.stringify(editorial).slice(0,1800)
    const directLink = findReferenceLink(sourceRequest?.remainder || message)?.url
    const savedLink = sourceRequest || references.some(row=>row.kind === 'video') || selectedDocuments.length && body.workflow !== 'reference' ? undefined : item.url
    const candidate = directLink || savedLink
    const matchCuts = !options.musicVideo && (body.workflow === 'reference' || /(?:逐镜仿拍|仿拍|仿制|复刻|沿用原片切镜)/.test(message) && Boolean(candidate || references.some(row=>row.kind === 'video')))
    const link = matchCuts ? candidate : scriptSourceUrl(candidate)
    const onProgress = label => desk.planning.set(focusId,label)
    const referenceContext = frozen?.evidence || await storyboardReferenceContext(ctx,store,planningItem,{references:planningItem.creativeReferences,required:canvasReferences,
      link,matchCuts,direction:message,signal,onProgress})
    sourceDiscovery = markCreativeSourceCoverage(sourceDiscovery,referenceContext.media)
    const settings = frozen?.settings || await desk.settings.read()
    const planningState = frozen ? {...state,styles:frozen.style ? [frozen.style] : [],activeStyleId:frozen.style?.id,skills:frozen.rules || []} : state
    plan = await createVideoStoryboard({ state:planningState,item:planningItem,settings,
      options:{...options,effectDirection:masked,selectedDocuments,allowBriefQuestion:canClarify,briefAnswer:briefResponse?.text},
      ...referenceContext,creativeSkill:skill,
      existingStoryboard:replan ? current : undefined,
      onProgress, callText:async input => callModel(ctx,{...input,
        ...(signal && {signal:input.signal ? AbortSignal.any([signal,input.signal]) : signal}),
      }) })
    if (plan.clarification) return ask(plan.clarification,settings,referenceContext)
    if (options.shotSeconds?.length === plan.shots.length) {
      plan.shots = plan.shots.map((shot,index)=>({...shot,seconds:options.shotSeconds[index]}))
    } else if (options.totalSeconds && plan.shots.length && options.totalSeconds >= plan.shots.length && options.totalSeconds <= plan.shots.length * 60) {
      const each = Math.floor(options.totalSeconds / plan.shots.length)
      plan.shots = plan.shots.map((shot,index) => ({...shot,seconds:each + (index < options.totalSeconds % plan.shots.length ? 1 : 0)}))
    }
    if (replan) plan.shots = plan.shots.map((shot,index)=>{
      const prior = current.shots[index]
      return {...shot,...(prior?.sourceClip && {sourceClip:prior.sourceClip}),
        ...(prior?.continueFromPrevious && {continueFromPrevious:true,continuityReason:prior.continuityReason})}
    })
  }
  if (sourceDiscovery) plan = {...plan,sourceDiscovery}
  if (canvasReferences) plan = {...plan,referenceNotice:[`已固定发送时选中的 ${canvasReferences.length} 份画布素材。`,plan.referenceNotice].filter(Boolean).join(' ')}
  if (vocal && songCandidates.length) plan = {...plan,referenceNotice:[plan.referenceNotice,
    '本次主音轨由 AI 演唱生成。引用的音频仍保留在项目中。'].filter(Boolean).join(' ')}
  if (continuity.length) {
    const changes = continuityEdits(plan.shots,continuity)
    plan = {...plan,shots:plan.shots.map((shot,index)=>({...shot,...changes[index]}))}
  }
  if (footageIds.size) plan = {...plan,shots:plannedFootage(plan.shots,footage)}
  signal?.throwIfAborted()
  const shotCount = plan.shots.length
  const videoRequest = generationInstructions(withoutSelectedSources(mixed?.videoText || remainder,canvasSource))
  const generation = shotGenerationRequest(videoRequest)
  const hasGenerationScope = intent === 'batch' || generation.numbers.length || generation.cut
  let scopeNumbers = hasGenerationScope ? shotGenerationSelection(generation,shotCount) || [] : []
  const footageNumbers = Object.keys(footage).map(Number)
  if (footageNumbers.some(number=>generation.skipped.includes(number))) {
    throw Object.assign(new Error('有实拍选段的镜头同时被指定跳过，请核对镜号。'),{status:400})
  }
  if (scopeNumbers.length && footageNumbers.length) scopeNumbers = [...new Set([...scopeNumbers,...footageNumbers])].sort((a,b)=>a-b)
  if (!scopeNumbers.length && intent === 'batch' && selectedShotScope(videoRequest)) {
    if (selection?.error) throw new Error(selection.error)
    if (selection?.canvasId !== item.videoProject?.toonflow?.canvasId) throw new Error('请在正式分镜所在画布选中要生成的镜头。')
    const selectedIds = new Set(selection?.nodes.map(row => row.id))
    const byNode = item.videoProject?.toonflow?.shots || {}
    scopeNumbers = Object.entries(byNode).filter(([,nodeId])=>selectedIds.has(nodeId)).map(([index]) => Number(index) + 1)
    if (!scopeNumbers.length) throw Object.assign(new Error('请选中要生成的正式分镜节点，或明确指定镜号。'),{status:400})
  }
  if (scopeNumbers.some(number => number < 1 || number > plan.shots.length)) throw Object.assign(new Error('指定的分镜编号不在当前项目中。'), {status:400})
  if (shotRoutes && Object.keys(shotRoutes).some(number=>Number(number) > plan.shots.length)) {
    throw Object.assign(new Error('指定的生成工具镜号超出草案，请核对分镜数量。'),{status:400})
  }
  const route = frozen ? frozen.route : await requestedVideoRoute(desk,{...body,message:remainder},turn)
  const newReferenceMedia = body.materialIds?.length && requested.some(row=>isGenerationMaterial(row) && row.id !== soundtrack?.id)
  let campaign, accompanyingImages
  if (campaignSpec) {
    desk.planning.set(focusId,'正在编写平台文案与海报方向…')
    const provider = await chooseImageProvider(desk,campaignPosterInstruction(message),turn?.models.image)
    campaign = await draftCampaign({message,item,plan,spec:campaignSpec,provider,selectedDocuments,references,signal,callText:input=>callModel(ctx,input)})
  }
  if (mixed) {
    desk.planning.set(focusId,'正在策划同批商品图…')
    const provider = await chooseImageProvider(desk,mixed.imageText,turn?.models.image)
    accompanyingImages = await draftCreativeImageSet({store,desk,item,sources:references,intent:mixed.image,
      message:[mixed.sharedText,mixed.imageText].filter(Boolean).join('\n'),provider,signal,callText:input=>callModel(ctx,input),sourceRequest,guidance:skill?.body,videoPlan:plan})
  }
  let scoreFile
  if (scoreWave) {
    const id = randomUUID()
    const file = `score-${id}.wav`
    scoreFile = join(store.filesDir,file)
    try {
      await writeFile(scoreFile,scoreWave,{mode:0o600,flag:'wx',signal})
      const info = await stat(scoreFile)
      soundtrack = {id,kind:'audio',title:'MV 原创器乐',location:'project',soundtrack:true,mimeType:'audio/wav',
        src:'media-desk/files/' + file,duration:plan.musicVideo.duration,bytes:info.size,modifiedAt:info.mtimeMs}
      Object.assign(plan.musicVideo,{title:soundtrack.title,sourceId:id,bytes:info.size,modifiedAt:info.mtimeMs})
    } catch (error) {
      if (error.code !== 'EEXIST') await rm(scoreFile,{force:true}).catch(()=>{})
      throw error
    }
  }
  let answer
  const onSave = (draft,run) => {
    signal?.throwIfAborted()
    const already = findTurnAnswer(draft.chat,focusId,turnId,threadId)
    if (already) { answer = already; return }
    const project = draft.items.find(row=>row.id === focusId)
    attachLibraryAssets(project,sourceAttachments)
    if (scoreFile && run.soundtrack?.id === soundtrack.id) {
      if (creativeSourceRevision(project) !== run.sourceRevision) {
        throw Object.assign(new Error('项目分镜已修改，请用最新内容重新策划 MV。'),{status:409})
      }
      const materials = project.materials ||= []
      materials.push({kind:'audio',title:soundtrack.title,src:soundtrack.src})
    }
    settleCreativeBrief(draft,briefResponse)
    const at = new Date().toISOString()
    const turnTags = tags.map(({tag})=>tag).filter(tag=>tag.offset !== undefined)
    const user = { id:newId('c'),role:'user',at,itemId:focusId,threadId,turnId,text:briefResponse?.text || message,
      ...(briefResponse ? {briefReplyTo:briefResponse.scope.briefReplyTo} : turnTags.length ? {turnTags} : {}),
      ...(canvasReferences && {resend:{canvasId:selection.canvasId,selectedNodeIds:selection.nodes.map(node=>node.id),
        selectedMediaOutputs:body.selectedMediaOutputs}}) }
    answer = { id:newId('c'),role:'assistant',at,itemId:focusId,threadId,turnId,creativeRunId:run.id,
      ...(campaign && {creativeCampaign:true}),
      ...(outputOptions && {creativeAutomaticExport:true}),
      text:mixedDelivery ? '视频分镜和组图草案已就绪。确认后并行制作，完成后统一打包。'
        : accompanyingImages ? '视频分镜和组图草案已就绪。请核对两项预览，确认后并行制作。'
        : campaign ? '品牌创作方案已就绪。请核对视频分镜、海报和平台文案，确认后统一制作。'
        : intent === 'batch' ? (scopeNumbers.length ? '分镜和生成方案已就绪。确认即可生成指定镜头。' : '分镜和生成方案已就绪。确认即可开始整批生成。')
        : '分镜草案已就绪。你可以编辑、保存到项目或确认生成。' }
    if (accompanyingImages) {
      run.imageSetId = answer.id
      if (mixedDelivery) {
        run.mixedDelivery = {status:'planned'}
        delete run.output.variantPackage
      }
      answer.creativeImageSetId = answer.id
      const sets = project.creativeImageSets ||= []
      const documents = references.filter(row=>row.kind === 'text')
      run.imageSetDocuments = documents.flatMap(row=>{
        const source = state.items.find(entry=>entry.id === row.itemId)
        const found = source && itemMaterials(source).some(ref=>ref.id === row.id)
        const imported = row.itemId === project.id && itemMaterials(project).some(ref=>ref.id === row.id)
        return found || imported ? [{id:row.id,itemId:row.itemId}] : []
      })
      sets.push({...accompanyingImages,id:answer.id,threadId:run.threadId,canvasId:run.canvasId,linkedRunId:run.id,
        documentTitles:documents.map(row=>row.title)})
    }
    draft.chat.push(user,answer)
    draft.chat = trimConversation(draft.chat,answer)
  }
  try {
    const run = await desk.creativeRuns.create({ itemId:focusId,threadId,turnId,intent,message,plan,
    references:references.filter(row=>row.kind !== 'text' && !(vocal && row.kind === 'audio')),soundtrack,soundtrackRequested,voiceTrack,vocal,...route,shotRoutes,
    ...(current?.shots?.length ? {scopeNumbers} : scopeNumbers.length ? {nextNumbers:scopeNumbers} : {}),
    musicDirection,musicSelection:musicDirection ? modelInfo(ctx,turn?.models?.text) : undefined,
    canvasId:body.canvasId || item.videoProject?.toonflow?.canvasId,connectionId:body.connectionId,accountId,
    audioModel:turn?.models?.audio,campaign,outputOptions,outputFormats,
    sourceRevision:creativeSourceRevision(item),
    ...(mixed?.sharedText !== undefined && {deliveryMessage:[mixed.sharedText,mixed.videoText].filter(Boolean).join('，')}),
    deliveryDefaults:mixedDelivery?.options?.subtitleMode === 'sidecar' ? {...skill?.videoDefaults,subtitles:true} : skill?.videoDefaults,
    inheritShotReferences:Boolean(!sourceRequest && current === primary && current?.shots?.length &&
      (!replan || documentRewrite) && !canvasReferences && !newReferenceMedia) },{onSave})
    if (scoreFile && run.soundtrack?.id !== soundtrack.id) await rm(scoreFile,{force:true}).catch(()=>{})
  } catch (error) {
    if (scoreFile) {
      const saved = await store.read().catch(()=>null)
      if (saved && !saved.items.find(row=>row.id === focusId)?.creativeRuns?.some(run=>run.soundtrack?.id === soundtrack.id)) {
        await rm(scoreFile,{force:true}).catch(()=>{})
      }
    }
    throw error
  }
  return {state:await store.read(),answer}
}

const { performChatTurn } = createChatTurnRouter({
  resolveTurn,
  engineLabel,
  creativeRunTurn,
  creativeBatchTurn,
  planProjectStoryboard,
  chatGenerations,
  recheckChatGeneration,
  requestedVideoRoute,
  readCreativeTasks,
  taskProgressTurn,
  replyToCreativeTaskProgress,
  sourceDirection,
  sourceCreativeIntent,
  videoCreationIntent,
  sameStoryboardSelection,
  photoRequest,
  outageNotice,
})

async function extractStyle(ctx, store, body) {
  const urls = (Array.isArray(body.urls) ? body.urls : []).map(row => String(row).trim()).filter(Boolean).slice(0, 5)
  const parts = [String(body.text ?? '').trim()].filter(Boolean)
  const failures = []
  for (const url of urls) {
    try {
      const page = await harvestText(url)
      if (page.text.length >= 80) parts.push(`${page.title ?? ''}\n${page.text}`)
      else failures.push(tr('{url}：页面上几乎没有文字，可能需要登录', { url }))
    } catch (err) {
      failures.push(tr('{url}：{error}', { url, error: err.message }))
    }
  }
  const material = parts.join('\n\n---\n\n')
  if (material.length < 80) {
    throw Object.assign(new Error(failures.length ? tr('抓不到内容。{reason}。可以把内容直接贴进来。', { reason: failures[0] }) : tr('内容太少了，至少贴一段完整的文字')), { status: 400 })
  }
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 20) : ''
  const source = urls.length && parts.length === urls.length ? tr('链接') : urls.length ? tr('内容和链接') : tr('内容')
  return styleFromMaterial(ctx, store, { material, name, source, sourceUrls: urls, failures })
}

/** 提炼一张风格卡并设为当前风格。同一个账号再抓一次时更新原来那张。 */
async function styleFromMaterial(ctx, store, { material, name, source, sourceUrls = [], failures = [], accountKey = null }) {
  let style
  try {
    const { system, user } = stylePrompts(material, name)
    const { text } = await callModel(ctx, { system, user, maxTokens: 1500, light: true, signal: AbortSignal.timeout(120_000) })
    style = normalizeStyle(extractJson(text), name)
  } catch (err) {
    throw Object.assign(new Error(tr('提炼风格需要文字模型：{error}', { error: err.message })), { status: 502 })
  }
  return store.mutate(tr('提炼风格「{name}」', { name: style.name }), (draft) => {
    const existing = accountKey ? (draft.styles ?? []).find(row => row.accountKey === accountKey) : null
    const id = existing?.id ?? newId('st')
    const row = { id, ...style, source, sourceUrls, ...(accountKey ? { accountKey } : {}), createdAt: existing?.createdAt ?? new Date().toISOString() }
    draft.styles = existing ? draft.styles.map(entry => (entry.id === id ? row : entry)) : [row, ...(draft.styles ?? [])]
    draft.activeStyleId = id
    return { id, failures, state: draft }
  })
}

/** 导入用户自己的账号。钱花在 Monid 上，所以先把内容存好，提炼失败也不会白花。 */
async function importAccountRoute(ctx, store, desk, body) {
  if (desk.importing) throw Object.assign(new Error(tr('上一个账号还在导入，等它结束再试')), { status: 409 })
  desk.importing = true
  try {
    const account = await resolveAccount(body.text)
    const { posts, profile, cost } = await fetchAccount(account, desk.monid)
    const covers = await saveCovers(posts, account.platform, await store.read(), store.filesDir)
    const added = await store.mutate(tr('导入{platform}账号', { platform: platformName(account.platform) }), draft => importPosts(draft, { account, profile, posts, covers }).added)
    const nickname = profile.nickname || platformName(account.platform)
    let styleError = null
    const material = postsToMaterial(posts)
    if (material.length >= 80) {
      try {
        await styleFromMaterial(ctx, store, { material, name: nickname, source: tr('{platform}账号', { platform: platformName(account.platform) }), sourceUrls: [account.url], accountKey: `${account.platform}:${account.id}` })
      } catch (err) {
        styleError = err.message
      }
    } else {
      styleError = tr('这个账号的文字太少，提炼不出风格')
    }
    return { platform: account.platform, nickname, count: posts.length, added, cost, styleName: styleError ? null : nickname, styleError, state: await store.read() }
  } finally {
    desk.importing = false
  }
}

async function addFromUrl(ctx, store, body) {
  const url = String(body.url || '').trim()
  const info = await harvest(url)
  const op = {
    op: 'add_item', kind: 'web', title: body.title || info.title || url, body: body.note || info.description || '', url: info.url, source: info.siteName, tags: Array.isArray(body.tags) ? body.tags : [],
    media: info.image ? { src: info.image } : null,
  }
  return store.mutate(tr('收藏《{title}》', { title: op.title.slice(0, 12) }), (draft) => {
    const { receipts, errors } = applyOps(draft, [op])
    return { receipts, errors, id: receipts[0]?.target, state: draft }
  })
}

async function refreshAccount(store, body) {
  const url = String(body.url || '').trim()
  const now = new Date().toISOString()
  let patch
  try {
    const info = await harvest(url)
    patch = { url: info.url, title: info.title ?? undefined, description: info.description ?? undefined, avatar: info.image ?? undefined, fetchedAt: now, fetchError: '', ...(info.followers ? { followers: info.followers } : {}) }
  } catch (err) {
    patch = { url, fetchedAt: now, fetchError: err.message }
  }
  return store.mutate(tr('更新账号档案'), (draft) => {
    const op = body.id ? { op: 'update_account', id: body.id, ...patch } : { op: 'add_account', platform: body.platform ?? '', handle: body.handle ?? '', ...patch }
    const { errors } = applyOps(draft, [op])
    return { state: draft, errors, fetchError: patch.fetchError || null }
  })
}

async function handleUpload(req, store, res) {
  const type = (req.headers['content-type'] || '').split(';')[0].trim().toLowerCase()
  return json(res, 200, await saveUploadedFile(store, req, type, req.headers['content-length']))
}

async function saveUploadedFile(store, stream, type, contentLength, maxSize) {
  const ext = UPLOAD_EXT[type]
  if (!ext) throw Object.assign(new Error(tr('不支持这种文件：{type}', { type: type || tr('未知') })), { status: 415 })
  const limit = maxSize ?? uploadLimit(type)
  const tooLarge = () => Object.assign(new Error(maxSize ? '单个工作流素材最多 100 MB。' : tr(uploadSizeMessage(type))), { status: 413 })
  if (Number(contentLength) > limit) throw tooLarge()
  await store.read()
  const name = `${newId('f')}${ext}`
  const target = join(store.filesDir, name)
  const staging = target + '.part'
  let size = 0
  async function* bounded() {
    for await (const chunk of stream.iterator({ destroyOnReturn: false })) {
      size += chunk.length
      if (size > limit) throw tooLarge()
      yield chunk
    }
    if (!size) throw Object.assign(new Error('文件为空，请重新选择。'), { status: 400 })
  }
  const document = isDocumentType(type)
  let content
  try {
    await pipeline(bounded(), createWriteStream(staging, { flags: 'wx', mode: 0o600 }))
    if (document) content = await extractDocumentText(staging, ext)
    await rename(staging, target)
  } finally { await rm(staging, { force: true }) }
  return { src: `media-desk/files/${name}`, kind: document ? 'text' : type.split('/')[0], ...content }
}

async function planProjectStoryboard(ctx, store, desk, options, loadCreativeSkill, turn = null, references, signal) {
  signal?.throwIfAborted()
  const id = String(options.id || '')
  if (desk.planning.has(id)) throw Object.assign(new Error('这个项目的分镜正在生成。'), { status: 409 })
  const seconds = Number(options.seconds)
  if (!Number.isInteger(seconds) || seconds < 1 || seconds > 60 ||
      (options.ratio != null && !['9:16', '16:9'].includes(options.ratio))) {
    throw Object.assign(new Error('视频比例或每镜时长无效。'), { status: 400 })
  }
  const onProgress = label => desk.planning.set(id, label)
  onProgress('正在准备分镜…')
  try {
    const state = await store.read()
    const item = state.items.find(row => row.id === id)
    if (!item) throw Object.assign(new Error(tr('找不到这条灵感')), { status: 404 })
    if (item.videoProject?.shots?.some(shot => shot.video)) throw Object.assign(new Error('已有视频任务，可以逐镜调整或重做。'), { status: 409 })
    const source = row => JSON.stringify([row.title, row.body, row.url, row.videoIntent, row.drafts?.script, row.production?.article, row.production?.shots, row.materials, row.creativeReferences, row.styleId, row.creativeSkillName, row.videoProject?.shots, row.videoProject?.ratio, row.videoProject?.seconds, row.videoProject?.style])
    const previous = source(item)
    const creativeSkill = options.source === 'production' ? undefined : turn ? turn.creativeSkill : await loadCreativeSkill(item, { allowUnavailable: true })
    const planningItem = { ...item, ...(turn?.styleId ? { styleId: turn.styleId } : {}), ...(references ? { creativeReferences: references } : {}) }
    const matchCuts = options.source === 'reference' || (options.source == null && item.videoIntent === 'reference')
    const referenceInputs = planningItem.creativeReferences || []
    const link = options.referenceUrl || (matchCuts && !referenceInputs.some(row=>row.kind === 'video') ? item.url : undefined)
    const referenceContext = options.source === 'production' ? {} : await storyboardReferenceContext(ctx,store,planningItem,{references:referenceInputs,
      link,matchCuts,direction:options.direction,signal,onProgress})
    const {reference} = referenceContext
    signal?.throwIfAborted()
    const storyboard = await createVideoStoryboard({
      state, item: planningItem, settings: await desk.settings.read(),
      options:{...options,...(reference && {source:'reference'}),selectedDocuments:references},
      creativeSkill, ...referenceContext, onProgress,
      callText: async input => callModel(ctx, { ...input, ...(signal && { signal: input.signal ? AbortSignal.any([signal, input.signal]) : signal }) }),
    })
    return await store.mutate('生成视频分镜', draft => {
      signal?.throwIfAborted()
      const target = draft.items.find(row => row.id === item.id)
      if (!target) throw Object.assign(new Error(tr('找不到这条灵感')), { status: 404 })
      if (source(target) !== previous) throw Object.assign(new Error('创作素材或分镜已变化，请查看当前画布后再试。'), { status: 409 })
      if (options.source === 'reference' && options.referenceUrl) {
        target.url = options.referenceUrl
        target.videoIntent = 'reference'
      }
      const toonflow = target.videoProject?.toonflow
      target.videoProject = { ...storyboard, ...(['per-shot', 'together'].includes(options.grouping) ? { storyboardGrouping: options.grouping } : {}), ...(toonflow ? { toonflow } : {}), status: 'storyboard', createdAt: new Date().toISOString() }
      if (reference && !target.drafts?.script?.text?.trim()) {
        const saved = applyOps(draft, [{ op: 'save_draft', id, format: 'script', text: storyboardScript(storyboard), by: 'ai', engine: storyboard.model, keepIdea: true }])
        if (saved.errors.length) throw new Error(saved.errors[0])
      }
      return draft
    }, { undoable: false })
  } finally { desk.planning.delete(id) }
}

const vargSkillCatalogue = new Map(DIRECTOR_METHODS.map(skill => ['deepoperation-director-'+skill.id,skill]))
async function loadDeskCreativeSkill(desk, registry, name, automatic = false) {
  const id=directorSkillId(name)
  if (id && desk.skillLibrary) {
    await desk.skillLibrary.catalogue()
    const entry=desk.skillLibrary.entry(id)
    if (entry) {
      const file=await desk.skillLibrary.document(id).catch(()=>null)
      return {name,label:entry.label,description:entry.description,
        body:file?.content.trim().replace(/^---[\s\S]*?\n---\s*/,'').slice(0,4800) || entry.description}
    }
  }
  return loadProjectCreativeSkill(registry,name,automatic)
}

const isLoopbackRequest = req => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket?.remoteAddress)

async function route(ctx, store, desk, req, res) {
  const url = new URL(req.url || '/', 'http://local')
  const path = url.pathname.replace(/^\/media-desk\/?/, '')
  const method = req.method || 'GET'
  if ((method === 'GET' || method === 'HEAD') && path.startsWith('operation-assets/')) {
    const name = path.slice('operation-assets/'.length)
    if (!OPERATION_ART.has(name)) return json(res, 404, { error: tr('文件不存在') })
    return sendFile(req, res, join(ASSETS_DIR, '../../assets/operation', name))
  }
  if ((method === 'GET' || method === 'HEAD') && path.startsWith('assets/')) {
    const name = path.slice('assets/'.length)
    if (!/^[\w.-]+$/.test(name)) return json(res, 400, { error: tr('路径无效') })
    return sendFile(req, res, join(ASSETS_DIR, name), /^model-icon-[a-z]+\.svg$/.test(name) ? 'image/svg+xml' : undefined)
  }
  if ((method === 'GET' || method === 'HEAD') && path.startsWith('files/')) {
    const name = path.slice('files/'.length)
    if (!/^[\w.-]+$/.test(name)) return json(res, 400, { error: tr('路径无效') })
    if(/^studio-web-[a-f\d-]+\.html$/.test(name)) {
      res.setHeader('content-disposition','attachment')
      res.setHeader('content-security-policy',"sandbox; default-src 'none'")
      return sendFile(req,res,join(store.filesDir,name),'application/octet-stream')
    }
    if (name.endsWith('.srt')) {
      const principal = ctx.get('connection')?.admit?.({headers:req.headers})?.peer?.principal
      if (principal?.kind !== 'owner') return json(res,403,{error:'字幕仅对工作区所有者开放。'})
      const data = await exportSubtitleDownload(store,name).catch(()=>null)
      if (!data) return json(res,404,{error:'找不到这一版成片的字幕文件。'})
      res.writeHead(200,{'content-type':'application/x-subrip; charset=utf-8','content-length':data.length,
        'content-disposition':'attachment','cache-control':'private, no-store','x-content-type-options':'nosniff'})
      return res.end(method === 'HEAD' ? undefined : data)
    }
    if (/^project-source-[a-f\d]{64}\./.test(name)) {
      const principal = ctx.get('connection')?.admit?.({headers:req.headers})?.peer?.principal
      if (!isLoopbackRequest(req) || principal?.kind !== 'owner') return json(res,403,{error:'请在本机创作工作台查看引用的原件。'})
      res.setHeader('cache-control','private, no-store')
    }
    return sendFile(req, res, join(store.filesDir, name))
  }
  const { modelDefaults } = await desk.settings.readRaw()
  return withDeskModel(modelDefaults?.text, async () => {
    const handledV2 = await routeUnifiedV2(ctx, desk, req, res, url, path, method, {
      sendFile,
      readEditorialContext: async input => creativeEditorialContext(await store.read(), input),
    })
    if (handledV2) return
    return routeAction(ctx, store, desk, req, res, url, path, method)
  })
}

function creativeSkillChoice(library,row) {
  return {kind:'skill',id:'deepoperation-director-'+row.id,label:row.label,description:row.description,
    source:'varg',category:row.category,documents:row.documents.map(({path,chars})=>({path,chars})),cover:library ? library.cover(row) : row.cover}
}

function trendFailure(reply, error) {
  if (error.retryAt > Date.now()) return reply(429, { error: tr('账号验证过于频繁，请在 {seconds} 秒后重试。', { seconds: Math.ceil((error.retryAt - Date.now()) / 1000) }) })
  return reply(error.status === 401 ? 401 : 502, { error: tr(error.status === 401 ? '请先登录模型服务账户。' : '中转热点暂时不可用，请稍后重试。') })
}

async function routeAction(ctx, store, desk, req, res, url, path, method) {
  const principal = ctx.get('connection')?.admit?.({ headers:req.headers })?.peer?.principal
  const requireOwner = (message = tr('对话技能仅对本机所有者开放。')) => {
    if (principal?.kind !== 'owner') throw Object.assign(new Error(message), { status: 403 })
    return principal
  }
  const skillMedia=/^project\/creative-skill-media\/([a-f0-9]{64})$/.exec(path)
  if (skillMedia && ['GET','HEAD'].includes(method) && desk.skillLibrary) {
    requireOwner()
    return desk.skillLibrary.media(req,res,skillMedia[1],sendFile)
  }
  if (method === 'GET' && path === 'project/creative-skills' && req.headers.accept?.includes('application/x-ndjson')) {
    requireOwner()
    const library=desk.skillLibrary, controller=new AbortController()
    const disconnect=()=>controller.abort()
    res.once('close',disconnect)
    res.writeHead(200,{'Content-Type':'application/x-ndjson; charset=utf-8','Cache-Control':'no-store, no-transform','X-Accel-Buffering':'no'})
    res.flushHeaders?.()
    const write=event=>{if (!res.destroyed) res.write(JSON.stringify(event)+'\n')}
    try {
      const events=library ? library.streamCatalogue({force:url.searchParams.get('refresh')==='1',signal:controller.signal})
        : [{rows:DIRECTOR_METHODS},{done:true,ids:DIRECTOR_METHODS.map(row=>row.id)}]
      for await (const event of events) {
        controller.signal.throwIfAborted()
        if (event.rows) for (let offset=0;offset<event.rows.length;offset+=24) {
          controller.signal.throwIfAborted()
          write({choices:event.rows.slice(offset,offset+24).map(row=>creativeSkillChoice(library,row))})
          await new Promise(resolve=>setImmediate(resolve))
        }
        else write({...event,ids:event.ids.map(id=>'deepoperation-director-'+id)})
      }
    } catch {
      write({done:true,error:'技能目录暂时无法加载，请重试。'})
    } finally {
      res.off('close',disconnect)
      if (!res.destroyed) res.end()
    }
    return
  }
  if (method === 'GET' && path === 'planning/trends' && req.headers.accept?.includes('application/x-ndjson')) {
    const owner = requireOwner(tr('选题策划仅对本机所有者开放。'))
    const controller = new AbortController()
    const disconnect = () => controller.abort()
    res.once('close', disconnect)
    const begin = () => {
      if (!res.headersSent) res.writeHead(200, {'Content-Type':'application/x-ndjson; charset=utf-8','Cache-Control':'no-store, no-transform','X-Accel-Buffering':'no'})
    }
    try {
      let emitted = false
      const emit = source => {
        if (res.destroyed) return
        emitted = true
        begin()
        res.write(JSON.stringify({source}) + '\n')
      }
      const result = await desk.editorialTrends?.(owner, emit, controller.signal)
      if (!emitted) for (const board of result?.sources || []) emit(board)
      if (!res.destroyed) { begin(); res.end('{"done":true}\n') }
    } catch (error) {
      if (res.destroyed) return
      if (res.headersSent) res.end('{"error":true}\n')
      else trendFailure((status, value) => json(res, status, value), error)
    } finally { res.off('close', disconnect) }
    return
  }
  const localCanvas = isLoopbackRequest(req) || principal?.kind === 'owner'
  if(path.startsWith('media/imports') || path.startsWith('media/proxy')) {
    requireOwner()
    if(!localCanvas)return json(res,403,{error:'请在本机导入素材。'})
    if(!['GET','HEAD'].includes(method) && req.headers['sec-fetch-site'] && !['same-origin','none'].includes(req.headers['sec-fetch-site']))return json(res,403,{error:'拒绝跨站请求'})
    const imports=desk.mediaImports,id=path.split('/')[2]
    if(path==='media/imports' && method==='GET')return json(res,200,imports.list())
    if(path==='media/imports' && method==='POST')return json(res,200,await imports.start(await readJson(req)))
    if(path.startsWith('media/imports/') && method==='GET')return json(res,200,imports.status(id))
    if(path.endsWith('/chunk') && method==='PUT')return json(res,200,await imports.chunk(id,req,req.headers['content-range']))
    if(path.endsWith('/ack') && method==='POST'){imports.acknowledge(id);return json(res,200,{ok:true})}
    if(path.endsWith('/finish') && method==='POST')return json(res,200,await imports.finish(id,await readJson(req)))
    if(path.startsWith('media/imports/') && method==='DELETE')return json(res,200,await imports.cancel(id))
    if(path==='media/proxy/file' && ['GET','HEAD'].includes(method)) {
      const file=await imports.proxies.file(url.searchParams.get('id'),{original:url.searchParams.get('original')==='true'})
      return sendFile(req,res,file,MIME[extname(file).toLowerCase()] || 'video/mp4')
    }
    if(path==='media/proxy' && method==='GET') {
      const name=/^\/?media-desk\/files\/([\w.-]+)$/.exec(url.searchParams.get('src') || '')?.[1]
      if(!name)return json(res,400,{error:'请选择本地素材。'})
      return json(res,200,await imports.proxies.request(join(store.filesDir,name),{retry:url.searchParams.get('retry')==='true'}))
    }
    return json(res,405,{error:'不支持的导入操作。'})
  }
  if ((method === 'GET' || method === 'HEAD') && path === 'chat/timeline/project-handoff') {
    requireOwner('剪辑工程包仅对本机所有者开放。')
    if (!localCanvas) return json(res,403,{error:'请在本机创作工作台操作。'})
    const params = url.searchParams
    const file = await readProjectHandoff(store,{itemId:params.get('itemId'),threadId:params.get('threadId'),messageId:params.get('messageId')})
    const name = file.title.replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g,' ').trim().slice(0,100).toWellFormed() || '剪辑工程'
    const suffix = file.format === 'freecut' ? '.freecut.zip' : '.otioz'
    const filename = encodeURIComponent(name + suffix).replace(/['()]/g,char=>'%'+char.charCodeAt(0).toString(16))
    res.setHeader('content-disposition',`attachment; filename="timeline${suffix}"; filename*=UTF-8''${filename}`)
    return sendFile(req,res,file.path,'application/zip')
  }
  if ((method === 'GET' || method === 'HEAD') && ['chat/runs/delivery-package','chat/runs/campaign-package','chat/runs/mixed-package',
      'chat/runs/variant-package','chat/creative-batch/delivery-package'].includes(path)) {
    requireOwner('交付包仅对本机所有者开放。')
    if (!localCanvas || !desk.creativeRuns) return json(res,403,{error:'请在本机创作工作台操作。'})
    const {searchParams:params} = url
    const scope = {itemId:params.get('itemId'),threadId:params.get('threadId'),runId:params.get('runId')}
    const campaign = path === 'chat/runs/campaign-package'
    const batch = path === 'chat/creative-batch/delivery-package'
    const mixed = path === 'chat/runs/mixed-package'
    const variant = path === 'chat/runs/variant-package'
    const packageScope = {...scope,packageKey:params.get('packageKey')}
    const file = batch ? await readBriefDelivery(store,{...packageScope,batchId:params.get('batchId'),canvasId:params.get('canvasId')})
      : campaign ? await desk.creativeRuns.readCampaignPackage(packageScope)
      : mixed || variant ? await desk.creativeRuns.readAutomaticPackage(packageScope,mixed ? 'mixed' : 'variant')
      : await desk.creativeRuns.readExportPackage({...packageScope,exportId:params.get('exportId')})
    const filename = String(file.title || '成片').replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g,' ').trim().slice(0,100).toWellFormed()
    const label = encodeURIComponent(`${filename || '成片'} · ${batch ? '批次交付' : campaign ? '品牌交付' : mixed ? '视频与组图交付' : variant ? '多画幅交付' : 'V' + file.version}.zip`).replace(/['()]/g,char=>'%'+char.charCodeAt(0).toString(16))
    const fallback = batch ? 'batch-delivery.zip' : campaign ? 'campaign-delivery.zip' : mixed ? 'mixed-delivery.zip' : variant ? 'variant-delivery.zip' : 'delivery-V' + file.version + '.zip'
    res.setHeader('content-disposition',`attachment; filename="${fallback}"; filename*=UTF-8''${label}`)
    if (batch || mixed || variant) res.setHeader('cache-control','private, no-store')
    return sendFile(req,res,file.path,'application/zip')
  }
  if ((method === 'GET' || method === 'HEAD') && path === 'project/material-preview') {
    requireOwner()
    const revision = url.searchParams.get('revision')
    if (revision !== null && !localCanvas) return json(res,403,{error:'请在本机查看跨项目素材预览。'})
    const file = await materialPreview(store,url.searchParams.get('id'),url.searchParams.get('materialId'),revision)
    return sendFile(req, res, file, 'image/jpeg')
  }
  if ((method === 'GET' || method === 'HEAD') && path === 'project/deliveries/file') {
    requireOwner('交付文件仅对本机所有者开放。')
    if (!localCanvas) return json(res,403,{error:'请在本机创作工作台操作。'})
    const {searchParams:params} = url
    const file = await readProjectDeliveryFile(store,{id:params.get('id'),record:params.get('record'),choice:params.get('choice'),format:params.get('format')})
    res.setHeader('cache-control','private, no-store')
    if (file.preview) return sendFile(req,res,await deliveryImagePreview(store,file),'image/jpeg')
    const name = file.filename.replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g,' ').slice(0,200).toWellFormed()
    res.setHeader('content-disposition',`attachment; filename*=UTF-8''${encodeURIComponent(name).replace(/['()]/g,char=>'%'+char.charCodeAt(0).toString(16))}`)
    if (file.path) return sendFile(req,res,file.path,file.mime)
    res.setHeader('content-type',file.mime)
    res.setHeader('content-length',file.body.length)
    res.setHeader('x-content-type-options','nosniff')
    return res.end(method === 'HEAD' ? undefined : file.body)
  }
  if ((method === 'GET' || method === 'HEAD') && path === 'chat/generation/media') {
    requireOwner()
    if (!localCanvas) return json(res,403,{error:'请在本机创作工作台查看原生成结果。'})
    const params = url.searchParams
    const itemId = params.get('itemId')
    const state = await store.read()
    const item = state.items.find(row=>row.id === itemId)
    const answer = item && state.chat.find(row=>row.id === params.get('messageId') && row.role === 'assistant' &&
      inConversation(row,itemId,params.get('threadId') || 'main'))
    const generation = answer?.generation
    const file = ['image','audio'].includes(generation?.kind) && await desk.toonflow.mediaTaskOutput(item,generation).catch(()=>null)
    if (!file) return json(res,404,{error:'找不到本次生成的素材文件。'})
    return sendFile(req,res,file.path,file.mimeType)
  }
  if (method === 'POST') {
    // 所有写操作都拒绝跨站请求
    const site = req.headers['sec-fetch-site']
    if (site && site !== 'same-origin' && site !== 'none') return json(res, 403, { error: tr('拒绝跨站请求') })

    if (path === 'workflows/upload') {
      requireOwner()
      const id = url.searchParams.get('id')
      const type = (req.headers['content-type'] || '').split(';')[0].toLowerCase().replace('audio/x-wav','audio/wav')
      if (!Object.values(workflowMimes).includes(type)) return json(res,415,{error:'工作流不支持此文件格式。'})
      if (!(await store.read()).items.some(item => item.id === id)) return json(res,404,{error:'找不到这个创作项目。'})
      const material = await saveUploadedFile(store,req,type,req.headers['content-length'],workflowFileLimit)
      const title = (url.searchParams.get('name') || '工作流素材').slice(0,180)
      try {
        const row = await store.mutate('', state => {
          const item = state.items.find(item => item.id === id)
          if (!item) throw new Error('找不到这个创作项目。')
          item.materials ||= []
          item.materials.push({...material,title})
          return itemMaterials(item).find(r => r.src === material.src)
        },{undoable:false})
        return json(res,200,row)
      } catch (e) { await rm(join(store.filesDir,material.src.split('/').pop()),{force:true}); throw e }
    }
    if (path === 'upload') return handleUpload(req, store, res)
  }
  if (method === 'GET' && path === 'chat/stream') {
    const id = url.searchParams.get('id') || ''
    const threadId = url.searchParams.get('threadId') || 'main'
    if (!id) return json(res,400, { error: '缺少项目标识。' })
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    })
    let lastPayload = ''
    const push = reply => {
      if (res.writableEnded || res.destroyed) return
      if (reply) {
        if (!res.writableNeedDrain) res.write(`event: reply\ndata: ${JSON.stringify({...reply,epoch:desk.projectTurns.epoch,revision:desk.projectTurns.revision})}\n\n`)
        return
      }
      const payload = JSON.stringify(desk.projectTurns.status(id, threadId))
      if (payload === lastPayload) return
      lastPayload = payload
      res.write(`event: activity\ndata: ${payload}\n\n`)
    }
    push()
    const unsubscribe = desk.projectTurns.subscribe(id, push, threadId)
    const keepalive = setInterval(() => {
      if (!res.writableEnded && !res.destroyed) res.write(': keepalive\n\n')
    }, 15_000)
    keepalive.unref?.()
    res.on('close', () => {
      clearInterval(keepalive)
      unsubscribe()
    })
    return
  }
  const body = method === 'POST' ? await readJson(req) : {}
  const mayReadLocalSources = localCanvas && principal?.kind === 'owner'
  const harness = mayReadLocalSources ? desk.harness : null
  return performDeskAction(ctx, store, desk, { path, method, body, url, requireOwner, localCanvas, harness },
    (status,value)=>json(res,status,value,mayReadLocalSources ? undefined : hideLocalSourceDetails))
}

async function performDeskAction(ctx, store, desk, options, reply) {
  const { path, method, body, nativeCaller, approved, requireOwner } = options
  const projectId = body?.itemId || body?.id || body?.focusId
  if (!desk.studio || nativeCaller || approved || typeof projectId !== 'string' || !isCardConfirmedPaidAction(path, method, body)) {
    return performDeskActionInner(ctx, store, desk, options, reply)
  }
  requireOwner()
  const repository = desk.studio.repository
  const binding = await desk.studio.toolBinding(projectId, path, body).then(value => ({ ...value, type: 'desk-action', path, method, body }), () => null)
  // 找不到项目等情况由原处理逻辑返回它自己的错误。
  if (!binding) return performDeskActionInner(ctx, store, desk, options, reply)
  // 同一确认正在执行时不允许重复点击再次提交。
  const inFlight = repository.approvals(projectId).some(row => row.status === 'submitting' && JSON.stringify(row.binding) === JSON.stringify(binding))
  if (inFlight) return reply(409, { error: '这次确认正在执行，请等待结果。', code: 'APPROVAL_IN_PROGRESS' })
  const pending = repository.requestApproval(projectId, { binding, reason: '卡片确认的收费操作。', quote: { known: false, label: '以当前服务商实际报价为准' } })
  repository.decideApproval(projectId, pending.id, true)
  repository.claimApproval(projectId, pending.id, binding)
  let settled = false
  const settle = (receipt, status) => { if (!settled) { settled = true; repository.settleApproval(projectId, pending.id, receipt, status) } }
  try {
    return await performDeskActionInner(ctx, store, desk, options, (status, value) => {
      if (status < 400) settle({ status }, 'completed')
      else settle({ error: value?.error, status }, status < 500 ? 'rejected' : 'unknown')
      return reply(status, value)
    })
  } catch (error) {
    settle({ error: error.message }, error.status < 500 ? 'rejected' : 'unknown')
    throw error
  } finally {
    // 没有任何回执就退出时，结果未知。
    settle({ error: '操作没有返回结果。' }, 'unknown')
  }
}

async function performDeskActionInner(ctx, store, desk, { path, method, body, url, requireOwner, localCanvas, harness, nativeCaller, signal, approved }, reply) {
  if(desk.studio && method === 'POST' && /^(?:chat\/(?:runs\/action|image-sets\/action|audio-production\/action|creative-batch\/(?:action|review))|drama\/autopilot)$/.test(path) && !['stop','cancel','recheck','version','selectVersion','output'].includes(body.action))return reply(409,{error:'创作执行已合并到 Harness，请在当前项目助手中继续；原任务、素材和版本已保留。',code:'HARNESS_REQUIRED'})
  if(desk.studio && !nativeCaller && isPaidDeskAction(path,method,body)) {
    requireOwner()
    const projectId=body.id || body.itemId || body.focusId
    if(!projectId)return reply(409,{error:'请从创作项目发起这次收费操作，以便确认账号、模型和输入版本。',code:'PROJECT_REQUIRED'})
    if(['produce','produce/regen','style/sample'].includes(path))return reply(409,{error:'此批量入口已合并到统一创作工作台，请由项目助手规划作品并逐项确认生成。',code:'PER_OPERATION_REQUIRED'})
    if(projectId) {
      const binding={...await desk.studio.toolBinding(projectId,path,body),type:'desk-action',path,method,body}
      if(!approved) {
        const old=desk.studio.repository.approvals(projectId).find(row => row.status === 'pending' && JSON.stringify(row.binding) === JSON.stringify(binding))
        const approval=old || desk.studio.repository.requestApproval(projectId,{binding,reason:'该操作将新增模型或生成费用，请确认本次操作。',quote:{known:false,label:'以当前服务商实际报价为准'}})
        return reply(409,{error:'请在当前项目确认本次收费操作后继续。',code:'APPROVAL_REQUIRED',approval})
      }
      desk.studio.repository.claimApproval(projectId,approved,binding)
    }
  }
  const loadCreativeSkill = async (item, { allowUnavailable = false, automatic = false } = {}) => {
    if (item.creativeSkillName == null) return undefined
    requireOwner()
    try {
      return await loadDeskCreativeSkill(desk,ctx.get('skills'),item.creativeSkillName,automatic)
    } catch (error) {
      if ((allowUnavailable && error.status === 409) || (item.id && error.code === 'CREATIVE_SKILL_REQUIRED')) return undefined
      throw error
    }
  }
  if(path==='chat/background-tasks' || path==='chat/background-tasks/ack') {
    requireOwner('后台任务仅对本机所有者开放。')
    if(!localCanvas || nativeCaller)return reply(403,{error:'请在本机创作工作台查看后台任务。'})
    const state=await store.read()
    if(path.endsWith('/ack')) {
      if(method!=='POST')return reply(405,{error:tr('不支持的方法')})
      desk.studio.deliveries.ack(body.ids,state.items.filter(row=>!row.archived).map(row=>row.id))
      return reply(200,{ok:true})
    }
    if(method!=='GET')return reply(405,{error:tr('不支持的方法')})
    return reply(200,await desk.studio.backgroundTasks(state))
  }
  if (path === 'chat/tasks' || path === 'chat/tasks/abandon') {
    requireOwner('创作任务仅对本机所有者开放。')
    if (!localCanvas || nativeCaller) return reply(403,{error:'请在本机创作工作台操作。'})
    if (path === 'chat/tasks') {
      if (method !== 'GET') return reply(405,{error:tr('不支持的方法')})
      const tasks=await readCreativeTasks(desk,await store.read(),{itemId:url.searchParams.get('itemId') || undefined})
      return reply(200,{tasks})
    }
    if (method !== 'POST') return reply(405,{error:'请从任务队列确认放弃。'})
    const state=await store.read()
    if (!state.items.some(item=>item.id===body.itemId && !item.archived)) return reply(404,{error:'当前项目不存在。'})
    return reply(200,await abandonCanvasTask(desk.studio.canvasApi,body.itemId,body.taskId,{fromQueue:true,confirmedNotAccepted:body.confirmedNotAccepted === true}))
  }
  if (method === 'GET' && path === 'drama/workspace') {
    requireOwner()
    if (!localCanvas) return reply(403,{error:'请在本机创作工作台操作。'})
    const targetId = url.searchParams.get('id')
    let state = await store.read()
    const item = state.items.find(row => row.id === targetId)
    if (item && desk.freeCutExports?.refresh) {
      await desk.freeCutExports.refresh(item).catch(() => {})
      state = await store.read()
    }
    const workspace = readDramaWorkspace(state, targetId)
    workspace.libraryFolders = await listLibraryProjectAssetFolders(store).catch(() => [])
    return reply(200, workspace)
  }
  if (method === 'POST' && path.startsWith('drama/')) {
    requireOwner()
    if (!localCanvas) return reply(403,{error:'请在本机创作工作台操作。'})
    if (nativeCaller && !['drama/director','drama/folders','drama/memory'].includes(path) && (path !== 'drama/render' || !['render','prepare_render'].includes(body.action))) {
      return reply(403,{error:'请在画布确认内容和授权额度。'})
    }
    if (path === 'drama/approve') return reply(200,{drama:await approveDramaStage(store,body.id,body.stage,body.revision)})
    if (path === 'drama/lip-sync') return reply(200,await dramaLipSync(store,desk.workflows,body,signal))
    if (path === 'drama/package') return reply(200,await renderDramaPackaging(store,body,signal))
    if (path === 'drama/director-reference') return reply(200,await captureDirectorReference(store,desk.toonflow,body,signal))
    if (path === 'drama/director') return reply(200,await openShotDirector(store,desk.toonflow,body,signal))
    if (path === 'drama/memory') return reply(200,{memory:await updateDramaMemory(store,body)})
    if (path === 'drama/asset') return reply(200,await updateDramaAsset(store,body,signal))
    if (path === 'drama/folders') {
      if (body.action === 'list_assets') return reply(200, { folders: await listLibraryProjectAssetFolders(store) })
      const state = await store.read()
      const item = state.items.find(row => row.id === body.id)
      if (!item) return reply(404, { error: '找不到创作项目。' })
      return reply(200, { folder: await syncCanvasProjectFolders(store, state, item) })
    }
    if (path === 'drama/autopilot') {
      const turnId = body.turnId || randomUUID()
      const threadId = body.threadId || 'main'
      const result = await desk.projectTurns.submit(body.id, {
        focusId: body.id,
        threadId,
        turnId,
        message: body.idea || '一键画布全自动短剧成片',
        creative: true,
      }, async (turnSignal) => {
        const execSignal = signal ? AbortSignal.any([turnSignal, signal]) : turnSignal
        return runDramaAutopilot({
          ctx,
          store,
          desk,
          id: body.id,
          idea: body.idea,
          limits: body.limits,
          options: { ...(body.options || {}), canvasId: body.canvasId, connectionId: body.connectionId, threadId },
          onProgress: step => desk.projectTurns.recordProgress(body.id, turnId, step),
          signal: execSignal,
        })
      })
      return reply(200, result)
    }
    if (path === 'drama/budget') return reply(200,{budget:await authorizeDramaBudget(store,desk,body)})
    if (path === 'drama/render') {
      const active = nativeCaller && desk.projectTurns.findJob(body.id,nativeCaller.requestId,true)
      const bound = active?.id && active.id === nativeCaller.requestId
      const execution = bound && signal ? AbortSignal.any([active.controller.signal,signal]) : bound ? active.controller.signal : signal
      return reply(200,await runDramaRender(store,desk,body,execution))
    }
  }
  if (path.startsWith('workflows/')) {
    requireOwner('工作流仅对本机所有者开放。')
    const params = url.searchParams
    if (method === 'POST' && path === 'workflows/local/import') {
      if (!localCanvas) return reply(403,{error:'请在本机工作台导入工作流。'})
      return reply(200,{workflow:await desk.workflows.importLocalWorkflow(body)})
    }
    if (path.startsWith('workflows/templates')) {
      if (!localCanvas) return reply(403,{error:'请在本机创作工作台操作。'})
      if (method === 'GET' && path === 'workflows/templates') return reply(200,{templates:await listWorkflowTemplates(store)})
      if (method === 'POST' && path === 'workflows/templates/apply') {
        const application=await applyWorkflowTemplate(store,desk.toonflow,body)
        await store.mutate('',state=>finishWorkflowTemplateApplication(state,body.itemId,application),{undoable:false})
        return reply(200,application)
      }
      if (method === 'POST' && path === 'workflows/templates/save') {
        if (typeof body.itemId !== 'string' || !Array.isArray(body.selectedNodeIds) || body.selectedNodeIds.length > 20 ||
            body.selectedNodeIds.some(id=>typeof id !== 'string' || !id || id.length > 256)) return reply(400,{error:'工作流模板选区无效。'})
        if (!(await store.read()).items.some(row=>row.id === body.itemId)) return reply(404,{error:'找不到这个创作项目。'})
        const captured=await captureTemplateTurn(store,desk.toonflow,{...body,focusId:body.itemId},{action:'save',name:body.name})
        if (captured.error) return reply(409,{error:captured.error})
        return reply(200,{template:await saveWorkflowTemplate(store,body.name,captured.graph)})
      }
      return reply(404,{error:'工作流模板操作不存在。'})
    }
    if (method === 'GET') {
      if (path === 'workflows/selection') {
        const id = params.get('id')
        const canvasId = params.get('canvasId') || undefined
        const connectionId = params.get('connectionId') || undefined
        if (canvasId?.length > 256 || connectionId && !/^[a-z0-9-]{1,128}$/i.test(connectionId)) return reply(400, { error:'工作流画布无效。' })
        const target = await desk.toonflow.canvasTarget(id, canvasId, undefined, connectionId)
        const selection = await desk.toonflow.call('findCanvasNodes',{selectedOnly:true,limit:100},target)
        const ids = new Set((selection?.details?.nodes || []).map(node => node.id))
        const rows = await desk.workflows.materials(id)
        return reply(200,{materials:rows.filter(row => row.canvasId === target.canvasId && ids.has(row.nodeId))})
      }
      if (path === 'workflows/materials') return reply(200,{materials:await desk.workflows.materials(params.get('id'))})
      if (path === 'workflows/catalog') {
        await desk.workflows.local?.ready
        return reply(200,desk.workflows.list())
      }
      if (path === 'workflows/detail') return reply(200, await desk.workflows.describe(params.get('workflowId')))
      if (path === 'workflows/runs') return reply(200, { runs: await desk.workflows.history(params.get('id')) })
      if (path === 'workflows/status') return reply(200, { run: await desk.workflows.status(params.get('id'), params.get('requestId')) })
    }
    if (method === 'POST' && path === 'workflows/local/close-missing') {
      if (!localCanvas || body.confirmed !== true) return reply(400,{error:'请在本机确认结束原任务的追踪。'})
      const {id,requestId,canvasId,nodeId} = body
      return reply(200,{run:await desk.workflows.closeMissingLocalTask(id,requestId,canvasId,nodeId)})
    }
    if (method === 'POST' && path === 'workflows/start') {
      const scoped = body.canvasId !== undefined || body.nodeId !== undefined
      if (scoped && !localCanvas) return reply(400, { error:'工作流画布无效。' })
      if (!localCanvas && typeof body.workflowId === 'string' && body.workflowId.startsWith('local-comfyui-')) {
        return reply(403,{error:'请在本机工作台运行本机 ComfyUI。'})
      }
      const guard=approved && desk.studio?.workflowGuard(body.id,approved)
      const run = scoped ? await desk.workflows.startCanvas(body, desk.toonflow,signal,guard) : await desk.workflows.start(body,[],undefined,signal,guard)
      return reply(200, { run })
    }
    return reply(404, { error: '工作流操作不存在。' })
  }
  if (method === 'GET') {
    if (path === 'planning/publishing-accounts') {
      requireOwner(tr('选题策划仅对本机所有者开放。'))
      return reply(200, await publishingEditorialAccounts(store, desk.review))
    }
    if (path === 'planning/trends') {
      const principal = requireOwner(tr('选题策划仅对本机所有者开放。'))
      if (!desk.editorialTrends) return reply(200, { sources: [] })
      try {
        return reply(200, await desk.editorialTrends(principal))
      } catch (error) {
        return trendFailure(reply, error)
      }
    }
    if (path === 'chat/owned-sessions') {
      requireOwner()
      const state = await store.read()
      return reply(200,{ids:[...new Set([...Object.keys(state.harnessSessionOwners || {}),...Object.values(state.harnessSessions || {})])]})
    }
    if (path === 'state') {
      if (!desk.settled) { desk.settled = true; await desk.producer.settleAll().catch(() => {}) }
      let state = await store.read()
      // 示例数据跟着界面语言走；用户自己的内容不动
      if (samplesNeedLocale(state, currentLang())) state = await store.mutate('', draft => (localizeSamples(draft, currentLang()), draft), { undoable: false })
      return reply(200, { state, model: engineLabel(ctx), modelOk: modelStatus.ok, modelError: modelStatus.error, canUndo: store.undo.length > 0 })
    }
    if (path === 'production') {
      const id = url.searchParams.get('id') ?? ''
      await desk.producer.settle(id)
      const state = await store.read()
      const item = state.items.find(row => row.id === id)
      return reply(200, { production: item?.production ?? null, status: item?.status, live: desk.producer.status(id) })
    }
    if (path === 'project/materials') {
      const id = url.searchParams.get('id') ?? ''
      const state = await store.read()
      const item = state.items.find(row => row.id === id)
      if (!item) return reply(404, { error: tr('找不到这条灵感') })
      const scoped=url.searchParams.get('scope') === 'canvas-references'
      const canvasId=scoped && url.searchParams.get('canvasId')
      if(scoped && (!localCanvas || !canvasId || canvasId.length>256)) return reply(400,{error:'请打开要引用素材的画布。'})
      if(scoped && desk.studio?.canvasFiles) {
        // The picker uses the saved canvas, including outputs just created by
        // the renderer. An unavailable connection can still use that file.
        try {
          const target=await desk.toonflow.canvasTarget(id,canvasId,undefined,url.searchParams.get('connectionId') || undefined)
          await desk.toonflow.call('studio:flush',{},target,{signal:AbortSignal.timeout(3000)})
        } catch(error) {
          if(!['CANVAS_CHANGED','CANVAS_UNAVAILABLE','CANVAS_DISCONNECTED','CANVAS_TIMEOUT'].includes(error.code) && error.name !== 'TimeoutError')throw error
        }
      }
      const outputs = localCanvas ? await canvasMaterials(store,item,scoped ? {onlyCanvas:canvasId} : {}) : []
      indexCanvasPreviews(store,item,outputs)
      if(scoped)return reply(200,{materials:outputs.map(visibleMaterial)})
      if (url.searchParams.get('scope') === 'canvas') {
        const visuals = outputs.filter(row => row.kind === 'image' || row.kind === 'video')
        return reply(200, { materials: [...new Map(visuals.map(row => [row.file, row])).values()].map(visibleMaterial) })
      }
      const canvas = outputs.map(visibleMaterial)
      const selected = new Set((item.creativeReferences || []).map(row => row.id))
      return reply(200, { materials: [...withShotPreviews(listCreativeMaterials(state,id),canvas), ...canvas.filter(row => !selected.has(row.id))], references: withShotPreviews(item.creativeReferences || [],canvas) })
    }
    if (path === 'project/library-assets') {
      requireOwner('素材库仅对本机所有者开放。')
      if (!localCanvas) return reply(403,{error:'请在本机创作工作台操作。'})
      const item=(await store.read()).items.find(item=>item.id === url.searchParams.get('id'))
      if (!item) return reply(404,{error:'找不到当前项目。'})
      const rows=await listLibraryAssets(store,item.id)
      indexLibraryPreviews(store,item,rows)
      return reply(200,{materials:rows.map(publicLibraryAsset)})
    }
    if (path === 'project/deliveries') {
      requireOwner('交付记录仅对本机所有者开放。')
      if (!localCanvas || nativeCaller) return reply(403,{error:'请在本机创作工作台操作。'})
      const id = url.searchParams.get('id')
      const scope = projectDeliveryScope(await store.read(),id)
      await Promise.allSettled(scope.map(({item})=>desk.freeCutExports?.refresh(item)))
      return reply(200,{items:await projectDeliveries(store,id)})
    }
    if (path === 'style/sample') {
      return reply(200, await desk.styleSamples.status(url.searchParams.get('id')))
    }
    if (path === 'project/creative-skill-preview') {
      requireOwner()
      const name=url.searchParams.get('id')
      const id=directorSkillId(name)
      if (id) await desk.skillLibrary?.catalogue()
      const method=desk.skillLibrary?.entry(id) || vargSkillCatalogue.get(name)
      const documentPath=url.searchParams.get('path') || 'SKILL.md'
      const file=method && (desk.skillLibrary ? await desk.skillLibrary.document(id,documentPath) : directorDocument(id,documentPath))
      const body=file?.content || (await getProjectCreativeSkill(ctx.get('skills'), name, {maxLength:256 * 1024})).skill.content
      const summary = body.replace(/^---[\s\S]*?\n---(?:\n|$)/,'').replace(/```[\s\S]*?```/g,'')
      const lines = summary.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
      const shots = lines.filter(line => /^- 第\s*\d+\s*镜/.test(line))
      const sections = lines.filter(line => /^#{2,4}\s+/.test(line))
      const sample = shots.length ? shots : sections.length ? sections : lines.filter(line => !line.startsWith('#'))
      return reply(200,{ steps:sample.slice(0,4).map(line => line.replace(/^(?:#{1,4}|[-*])\s+/,'').slice(0,120)),
        ...(file && {body,provenance:file.provenance,documents:method.documents.map(({path,chars})=>({path,chars}))}) })
    }
    if (path === 'project/creative-skills') {
      requireOwner()
      const library=desk.skillLibrary
      const methods=library ? await library.catalogue({fresh:true}) : DIRECTOR_METHODS
      const entries = (await listUserInvocableSkills(ctx.get('skills'))).filter(entry=>isProjectCreativeSkill(entry) && !directorSkillId(entry.name))
      const state = await store.read()
      const skills = [...methods.map(({id,label,description})=>({name:'deepoperation-director-'+id,label,description})),
        ...entries.map(({ name, description, label }) => ({ name, description, ...(label && {label}) }))]
      const choices = [
        ...methods.map(row=>creativeSkillChoice(library,row)),
        ...entries.map(({ name, description, label, coverUrl, preview }) => {
          const cover = preview || (coverUrl ? {kind:'image',src:coverUrl} : null)
          return {kind:'skill',id:name,label:label || name,description,...(cover && {cover})}
        }),
        ...(state.styles || []).filter(style => isCreativeStyleSkill(style) && !isRetiredCreativeStyle(style)).map(style => ({
          kind: 'style', id: style.id, label: style.name, description: [style.category, style.summary].filter(Boolean).join(' · '), cover: styleCover(style),
        })),
      ]
      return reply(200, { skills, choices })
    }
    if (path === 'chat/runs/plan-version') {
      requireOwner('分镜版本仅对本机所有者开放。')
      if (!localCanvas || !desk.creativeRuns) return reply(403,{error:'请在本机创作工作台操作。'})
      const {searchParams:params} = url
      const planVersion = Number(params.get('planVersion'))
      if (!Number.isSafeInteger(planVersion) || planVersion < 1) return reply(400,{error:'分镜版本无效。'})
      const revision = await desk.creativeRuns.readPlanVersion({itemId:params.get('itemId'),threadId:params.get('threadId'),
        runId:params.get('runId'),canvasId:params.get('canvasId'),planVersion})
      return reply(200,{revision})
    }

    if (path === 'chat/replay') {
      requireOwner()
      const state=await store.read(),params=url.searchParams
      const question=originalQuestion(state,params.get('itemId'),params.get('threadId'),params.get('messageId'))
      const item=state.items.find(row=>row.id===question.itemId)
      if(!item)return reply(404,{error:'找不到当前项目。'})
      return reply(200,replayMessage(desk.studio,item,question))
    }
    if (path === 'chat/activity') {
      const id = url.searchParams.get('id')
      const threadId = url.searchParams.get('threadId') || 'main'
      const activity = desk.projectTurns.status(id, threadId)
      activity.studioRun=desk.studio?.runtime.activity(id,threadId) || null
      const state = await store.read()
      const chat = state.chat.filter(row => inConversation(row, id, threadId))
      const cursor = conversationCursor(chat)
      const pinned = url.searchParams.has('loadTaskRecord') && {
        messageId:url.searchParams.get('messageId'),runId:url.searchParams.get('runId'),batchId:url.searchParams.get('batchId'),
      }
      const changed = cursor.after !== (url.searchParams.get('after') || '') ||
        url.searchParams.has('count') && String(cursor.count) !== url.searchParams.get('count') ||
        pinned && chat.some(row=>row.taskRecord && matchesTaskDestination(row,pinned))
      const item = state.items.find(row => row.id === id)
      if (threadId === 'main' && item?.creationRequestId?.startsWith('studio-home:') && !activity.active) {
        const firstTurn = item.creationRequestId.slice('studio-home:'.length)
        if (!chat.some(row => row.turnId === firstTurn) && !activity.waiting.some(row => row.id === firstTurn)) {
          activity.opening = desk.studio.repository.openingMessage(id,firstTurn) || null
        }
      }
      const mediaDraftVersions = []
      if (item?.creativeBriefBatches?.length && localCanvas) {
        try {
          requireOwner()
          const visible = new Set(chat.map(row=>row.creativeBriefBatchId).filter(Boolean))
          const watchedBatches = item.creativeBriefBatches.filter(row=>visible.has(row.id))
          activity.creativeBriefBatches = Object.fromEntries(watchedBatches.map(row=>[row.id,creativeBriefBatchView(state,row,desk.creativeBatchCanvas?.failures)]))
          const childIds = new Set(watchedBatches.flatMap(row=>row.directions.map(direction=>direction.projectId)).filter(Boolean))
          for (const child of state.items) if (childIds.has(child.id) && child.creativeBatchSource?.itemId === item.id) {
            void desk.freeCutExports.refresh(child).catch(()=>{})
          }
        } catch (error) { if (error.status !== 403) throw error }
      }
      if (item?.creativeImageSets?.length && localCanvas && !nativeCaller) {
        try {
          requireOwner()
          const visible = new Set(chat.filter(row=>row.role === 'assistant').map(row=>row.creativeImageSetId))
          activity.creativeImageSets = Object.fromEntries(item.creativeImageSets.filter(row=>visible.has(row.id)).map(row=>[row.id,imageSetView(row)]))
          mediaDraftVersions.push(...item.creativeImageSets)
        } catch (error) { if (error.status !== 403) throw error }
      }
      if (item?.creativeAudioProductions?.length && localCanvas && !nativeCaller) {
        try {
          requireOwner()
          const visible = new Set(chat.filter(row=>row.role === 'assistant').map(row=>row.creativeAudioProductionId))
          activity.creativeAudioProductions = Object.fromEntries(item.creativeAudioProductions.filter(row=>visible.has(row.id)).map(row=>[row.id,audioProductionView(row)]))
          mediaDraftVersions.push(...item.creativeAudioProductions)
        } catch (error) { if (error.status !== 403) throw error }
      }
      if (item && chat.some(row => row.generation || row.errors?.length && row.receipts?.length)) activity.generations = await chatGenerations(state, item, chat, desk.toonflow)
      const timelineDrafts = chat.filter(row=>row.timelineDraft).map(({id,timelineDraft})=>[id,timelineDraft])
      if (timelineDrafts.length) activity.timelineDrafts = Object.fromEntries(timelineDrafts.map(([id,draft])=>[id,{
        status:draft.status,attempted:draft.attempted, ...(draft.status === 'applied' && {changes:draft.changes,changed:draft.changed}),
      }]))
      const videoEdits = chat.filter(row=>row.freeCutVideoEdit)
      if (videoEdits.length) activity.freeCutVideoEdits = Object.fromEntries(videoEdits.map(row=>[row.id,freeCutVideoEditStatus(state,row)]))
      const photoEdits = chat.filter(row=>row.canvasPhotoEdit)
      if (photoEdits.length) activity.canvasPhotoEdits = Object.fromEntries(photoEdits.map(row=>[row.id,desk.canvasPhotoEdits.publicStatus(row.canvasPhotoEdit)]))
      const visualDrafts = chat.filter(row=>row.visualDraft).map(({id,visualDraft})=>[id,visualDraft.status])
      if (visualDrafts.length) activity.visualDrafts = Object.fromEntries(visualDrafts)
      if (desk.creativeRuns) {
        const linkedRuns = new Set(chat.filter(row=>row.creativeImageSetId && row.creativeRunId || row.creativeCampaign || row.creativeCampaignPackage || row.creativeDeliveryAudit || row.creativeCutAudit || row.creativeExportId || row.creativePlanHistory || row.creativePlanRestored ||
          row.creativeAuditRepair || row.creativeVisualFocus || row.creativeTaskShots).map(row=>row.creativeRunId))
        const linkedRun = url.searchParams.get('runId')
        if (linkedRun && chat.some(row=>row.role === 'assistant' && row.creativeRunId === linkedRun)) linkedRuns.add(linkedRun)
        activity.runs = desk.creativeRuns.list(item, threadId,linkedRuns)
      }
      if (localCanvas && item) {
        try {
          requireOwner()
          const chains = desk.workflowChains.list(item,threadId,new Set(chat.map(row=>row.workflowChainId).filter(Boolean)))
          if (chains.length) activity.workflowChains = chains
          void desk.freeCutExports.refresh(item).catch(() => {})
          const batches = desk.freeCutDeliveryExports?.list(item,chat)
          if (batches && Object.keys(batches).length) activity.deliveryExports = batches
        } catch { /* Export recovery is local and owner-scoped. */ }
      }
      const pending = !activity.active && item && failedVideoRequest(chat.filter(row=>!row.taskRecord), item, item.videoProject?.toonflow?.canvasId, '继续', true)
      if (pending?.origin) activity.resumeVideo = { origin: pending.origin, canvasId: pending.canvasId, shots: pending.shots.map(s => s.number) }
      const runsVersion = [...(activity.runs || []),...mediaDraftVersions].map(run => run.id + '/' + run.version).join(',')
      const contentEntries=projectContentEntries(state.items,id)
      return reply(200, { activity, ...(changed && {chat}), ...((changed || (runsVersion && runsVersion !== url.searchParams.get('runsVersion'))) && {item}),
        ...(contentEntriesVersion(contentEntries) !== url.searchParams.get('contentVersion') && {contentEntries}) })
    }
    if (path === 'toonflow/status') {
      if (!localCanvas) return reply(403, { error:'视频画布仅支持本机访问。' })
      return reply(200, { port:desk.toonflow.ready?.port ?? null })
    }
    if (path === 'video/status') {
      const id = url.searchParams.get('id') ?? ''
      const state = await store.read()
      const item = state.items.find(row => row.id === id)
      if (!item) return reply(404, { error: tr('找不到这条灵感') })
      const shots = item.videoProject?.shots || []
      let recovered = false
      for (const [index, shot] of shots.entries()) {
        const task = getShotVideoTask(shot)
        const key = `${id}:${index}:${task?.provider || ''}:${task?.taskId || ''}`
        if (task?.status === 'processing' && task.taskId && !desk.videoRecovered.has(key)) {
          if (desk.videoRecovered.size >= 500) desk.videoRecovered.clear()
          desk.videoRecovered.add(key)
          try { await desk.video.resume(id, index, task); recovered = true }
          catch (error) { desk.videoRecovered.delete(key); throw error }
        }
      }
      const updated = recovered ? (await store.read()).items.find(row => row.id === id) : item
      return reply(200, { videoProject: updated?.videoProject || null, status: updated?.status, planning: desk.planning.get(id) || null })
    }
    if (path === 'settings') return reply(200, { ...publicSettings(await desk.settings.read()), defaultExportDir: defaultExportDir() })
    if (path === 'models') {
      const llm = ctx.get('llm')
      const configured = configuredTextProviders(ctx)
      const account = desk.activeCatalog?.()
      const providers = await Promise.all(configured.map(async ([provider, profile]) => ({
        provider, name: profile.displayName || provider,
        models: (await configuredTextModels(llm, provider, profile)).map(model => {
          const details = account && profile.apiKeyEnv === 'DEEPIMAGE_NEWAPI_' + account.id && account.modelDetails?.[model.id]
          return details ? { ...model, icon: details.icon, iconUrl: details.iconUrl, description: details.description, inputs: details.inputs || [] } : model
        }),
      })))
      const media = {
        video: await desk.video.adapter?.list?.() || [],
        image: await desk.imageAdapter?.list?.() || [],
        audio: await desk.audioAdapter?.list?.() || [],
      }
      if (desk.activeCatalog?.()?.id !== account?.id) return reply(409, { error: tr('New API 账户已切换，请重试读取模型。') })
      return reply(200, {
        providers,
        default: defaultSelection(ctx),
        current: currentTextRoute(ctx, assistantModelOverride()),
        analysis: Object.entries(account?.modelDetails || {}).filter(([,model]) => isAnalysisModel(model.category)).map(([id, model]) => ({
          id, category:model.category, description:model.description, inputs:model.inputs, iconUrl:model.iconUrl,
        })),
        media,
      })
    }
    if (path === 'insights') {
      const state = await store.read()
      return reply(200, { ...computeInsights(state), syncAccounts: desk.review?.status(state) || [] })
    }
    if (path === 'monid/status') return reply(200, await monidStatus(desk.monid))
    return reply(404, { error: tr('接口不存在') })
  }
  if (method !== 'POST') return reply(405, { error: tr('不支持的方法') })

  switch (path) {
    case 'toonflow/start': {
      if (!localCanvas) return reply(403, { error: '视频画布仅支持本机访问。' })
      return reply(200, await desk.toonflow.start())
    }
    case 'toonflow/import': {
      if (!localCanvas) return reply(403, { error: '视频画布仅支持本机访问。' })
      if (desk.creativeBatchCanvas?.holdsProject(body.id,body.connectionId)) return reply(200,{waitingForExport:true})
      if (body.expectedActiveCanvasId !== undefined &&
          (typeof body.expectedActiveCanvasId !== 'string' || !body.expectedActiveCanvasId || body.expectedActiveCanvasId.length > 256)) {
        return reply(400,{error:'原画布编号无效。'})
      }
      if (body.workflowCanvasId !== undefined) {
        requireOwner('工作流仅对本机所有者开放。')
        if (typeof body.workflowCanvasId !== 'string' || !body.workflowCanvasId || body.workflowCanvasId.length > 256) return reply(400, { error:'工作流画布无效。' })
      }
      const imported = await desk.toonflow.importStoryboard(store, String(body.id || ''), {
        connectionId: body.connectionId, reveal: body.reveal !== false,
        restoreCanvasId: typeof body.restoreCanvasId === 'string' && /^[^/\\\x00]{1,160}\.json$/.test(body.restoreCanvasId) ? body.restoreCanvasId : undefined,
        workflowCanvasId:body.workflowCanvasId,
        workflowSourcesOnly:typeof body.workflowCanvasId === 'string' && body.workflowSourcesOnly === true,
        expectedActiveCanvasId:body.expectedActiveCanvasId,
      })
      return reply(200, imported)
    }
    case 'toonflow/generate': {
      if (nativeCaller && (await store.read()).items.find(row => row.id === body.id)?.dramaPipeline?.scriptRevision) {
        return reply(409,{error:'请使用短剧工作台已授权的渲染工具。'})
      }
      if (!localCanvas) return reply(403, { error: '视频画布仅支持本机访问。' })
      await desk.toonflow.generateVideo(String(body.id || ''), body.index)
      return reply(200, { state: await store.read() })
    }
    case 'video/generate': {
      if (nativeCaller && (await store.read()).items.find(row => row.id === body.id)?.dramaPipeline?.scriptRevision) {
        return reply(409,{error:'请使用短剧工作台已授权的渲染工具。'})
      }
      const provider = typeof body.provider === 'string' ? body.provider.slice(0, 250) : undefined
      await desk.video.start(String(body.id || ''), body.index, undefined, undefined, undefined, provider)
      return reply(200, { state: await store.read() })
    }
    case 'video/regenerate': {
      if (nativeCaller && (await store.read()).items.find(row => row.id === body.id)?.dramaPipeline?.scriptRevision) {
        return reply(409,{error:'请使用短剧工作台已授权的渲染工具。'})
      }
      const provider = typeof body.provider === 'string' ? body.provider.slice(0, 250) : undefined
      await desk.video.regenerate(String(body.id || ''), body.index, { instruction: body.instruction, referenceVersionId: body.referenceVersionId, provider })
      return reply(200, { state: await store.read() })
    }
    case 'video/version': {
      const selectionRevision = await desk.video.selectVersion(String(body.id || ''), body.index, body.versionId)
      return reply(200, { state: await store.read(), selectionRevision })
    }
    case 'video/resume': {
      const state = await store.read()
      const video = getShotVideoTask(state.items.find(row => row.id === body.id)?.videoProject?.shots?.[body.index])
      if (!video?.taskId || !video?.provider || !['waiting', 'processing'].includes(video.status)) return reply(400, { error: '没有可继续查询的视频任务。' })
      await desk.video.resume(body.id, body.index, video)
      return reply(200, { state: await store.read() })
    }
    case 'video/storyboard': {
      return reply(200, { state: await planProjectStoryboard(ctx, store, desk, body, loadCreativeSkill) })
    }
    case 'video/storyboard/save': {
      if (!Array.isArray(body.shots) || !body.shots.length || body.shots.length > MAX_STORYBOARD_SHOTS) return reply(400, { error: '分镜内容无效。' })
      if (!body.expectedShot && (!['9:16', '16:9'].includes(body.ratio) || !Number.isInteger(body.seconds) || body.seconds < 1 ||
          body.seconds > 60 || typeof body.style !== 'string' || body.style.length > 300)) return reply(400, { error: '视频比例、时长或风格无效。' })
      if (body.shots.some(shot => typeof shot?.prompt === 'string' && shot.prompt.trim().length > VIDEO_PROMPT_LIMIT)) return reply(400, { error: `视频提示词最多 ${VIDEO_PROMPT_LIMIT} 字。` })
      const next = await store.mutate('编辑视频分镜', draft => {
        const item = draft.items.find(row => row.id === body.id)
        const project = item?.videoProject
        if (!project || project.shots.length !== body.shots.length) throw Object.assign(new Error('分镜已变化，请重新打开后再编辑。'), { status: 409 })
        if (!body.expectedShot && project.shots.some(shot => shot.video && shot.video.status !== 'failed') && (project.ratio !== body.ratio || project.seconds !== body.seconds || project.style !== body.style.trim())) throw Object.assign(new Error('已有视频或任务进行中，不能修改视频参数。'), { status: 409 })
        const fields = ['visual', 'voice', 'prompt']
        if (body.expectedShot) {
          const current = project.shots[body.expectedShot.index]
          if (!current || fields.some(key => (current[key] || '') !== (body.expectedShot[key] || ''))) throw Object.assign(new Error('这镜已经更新，请重新打开后编辑。'), { status: 409 })
          if (['queued', 'submitting', 'processing', 'waiting', 'unknown'].includes(getShotVideoTask(current)?.status)) throw Object.assign(new Error('这镜正在生成或等待查询，请在任务结束后编辑。'), { status: 409 })
        }
        for (const [index, input] of body.shots.entries()) for (const key of fields) {
          const shot = project.shots[index]
          if (index !== body.expectedShot?.index && typeof input?.[key] === 'string' && shot.video && shot.video.status !== 'failed' && input[key].trim().slice(0, key === 'prompt' ? VIDEO_PROMPT_LIMIT : 1200) !== (shot[key] || '')) throw Object.assign(new Error('已有视频或任务进行中的分镜请逐镜编辑。'), { status: 409 })
        }
        if (item.dramaPipeline?.storyboardRevision) {
          const parametersChanged = !body.expectedShot && (project.ratio !== body.ratio || project.seconds !== body.seconds || project.style !== body.style.trim())
          const affected = project.shots.flatMap((shot,index) => parametersChanged || body.shots[index] &&
            (!body.expectedShot || index === body.expectedShot.index) && fields.some(key => typeof body.shots[index][key] === 'string' &&
              body.shots[index][key].trim().slice(0,key === 'prompt' ? VIDEO_PROMPT_LIMIT : 1200) !== (shot[key] || '')) ? [index] : [])
          invalidateDramaShots(item,affected)
        }
        for (const [index, input] of body.shots.entries()) {
          if (body.expectedShot && index !== body.expectedShot.index) continue
          for (const key of fields) if (typeof input?.[key] === 'string') project.shots[index][key] = input[key].trim().slice(0, key === 'prompt' ? VIDEO_PROMPT_LIMIT : 1200)
        }
        if (!body.expectedShot) {
          if (project.seconds !== body.seconds) for (const shot of project.shots) if (!shot.video || shot.video.status === 'failed') shot.seconds = body.seconds
          Object.assign(project, { ratio: body.ratio, seconds: body.seconds, style: body.style.trim() })
        }
        if (item.dramaPipeline?.storyboardRevision) project.seconds = project.shots.reduce((sum,shot) => sum + shot.seconds,0)
        return draft
      }, { undoable: false })
      return reply(200, { state: next })
    }
    case 'ops': {
      const label = typeof body.label === 'string' ? body.label : tr('操作')
      const creationId = Array.isArray(body.ops) && body.ops.length === 1 && body.ops[0]?.op === 'add_item' &&
        typeof body.creationRequestId === 'string' && /^[a-f0-9]{32}$/.test(body.creationRequestId)
        ? body.creationRequestId : null
      const result = await store.mutate(label, (draft) => {
        if (creationId) {
          const existing = draft.items.find(item => item.creationRequestId === creationId)
          if (existing) return { receipts: [{ target: existing.id, kind: 'item', text: existing.title }], errors: [], state: draft }
        }
        const applied = applyOps(draft, body.ops)
        if (creationId && applied.receipts[0]) {
          const created = draft.items.find(item => item.id === applied.receipts[0].target)
          if (created) created.creationRequestId = creationId
        }
        return { ...applied, state: draft }
      }, { undoable: body.undoable !== false })
      return reply(200, result)
    }
    case 'undo': {
      const label = await store.undoLast()
      return reply(200, { label, state: await store.read(), canUndo: store.undo.length > 0 })
    }
    case 'chat/threads': {
      requireOwner()
      const id = randomUUID()
      const threads = await store.mutate('新建项目对话', draft => {
        const item = draft.items.find(row => row.id === body.itemId)
        if (!item) throw Object.assign(new Error('找不到当前项目。'), { status:404 })
        item.chatThreads ||= []
        item.chatThreads.push({ id })
        return item.chatThreads
      }, { undoable:false })
      return reply(201, { id, threads })
    }
    case 'video/freecut/exports/sync': {
      requireOwner('成片登记仅对本机所有者开放。')
      if (!localCanvas || typeof body.itemId !== 'string') return reply(400,{error:'成片项目无效。'})
      const item = (await store.read()).items.find(row=>row.id===body.itemId)
      if (!item) return reply(404,{error:'找不到原创作项目。'})
      await desk.freeCutExports.refresh(item,true)
      return reply(200,{ok:true})
    }
    case 'chat/timeline/action': {
      requireOwner('只有工作区所有者可以操作剪辑预览。')
      if (!localCanvas) return reply(403,{error:'请在本机 FreeCut 剪辑页操作。'})
      return reply(200,{draft:await actOnFreeCutDraft(store,desk.toonflow,body)})
    }
    case 'chat/timeline/delivery-export': {
      requireOwner('只有工作区所有者可以导出交付版本。')
      if (!localCanvas || !desk.freeCutDeliveryExports) return reply(403,{error:'请在本机 FreeCut 剪辑页操作。'})
      return reply(200,{batch:await desk.freeCutDeliveryExports.action(body)})
    }
    case 'chat/timeline/video-edit': {
      requireOwner('只有工作区所有者可以提交剪辑画面修改。')
      if (!localCanvas || !desk.toonflow) return reply(403,{error:'请在本机 FreeCut 剪辑稿操作。'})
      return reply(200,await actOnFreeCutVideoEdit(store,desk,body))
    }
    case 'chat/canvas/photo-edit': {
      requireOwner('只有工作区所有者可以修改画布图片。')
      if (!localCanvas) return reply(403,{error:'请在本机创作画布修改图片。'})
      if (!['confirm','apply','recheck','dismiss'].includes(body.action) || typeof body.itemId !== 'string' ||
          typeof body.messageId !== 'string' || typeof body.canvasId !== 'string' || typeof body.editId !== 'string' ||
          (body.action === 'apply' && (typeof body.connectionId !== 'string' || !/^[a-z0-9-]{1,128}$/i.test(body.connectionId)))) {
        return reply(400,{error:'图片修改操作无效。'})
      }
      return reply(200,await desk.canvasPhotoEdits.act(body))
    }
    case 'chat/cuts/open': {
      requireOwner('只有工作区所有者可以打开粗剪。')
      if (!localCanvas) return reply(403,{error:'请在本机创作工作台中剪辑。'})
      return reply(200,await openRoughCut(store,desk.toonflow,body))
    }
    case 'chat/creative-batch/open': {
      requireOwner('只有工作区所有者可以创建方案项目。')
      if (!localCanvas || !desk.creativeRuns || nativeCaller) return reply(403,{error:'请在原创作对话中打开对应方案。'})
      return reply(200,{batch:await openCreativeDirection(store,desk.creativeRuns,body)})
    }
    case 'chat/creative-batch/generate': {
      requireOwner('只有工作区所有者可以确认批次生成。')
      if (!localCanvas || !desk.creativeRuns || nativeCaller) return reply(403,{error:'请在原创作对话中确认生成。'})
      const handler = new Map([['prepare',prepareCreativeBatchGeneration],['confirm',confirmCreativeBatchGeneration],['cancelShot',closeCreativeBatchShotPreview]]).get(body.action)
      if (!handler) return reply(400,{error:'批次生成操作无效。'})
      return reply(200,{batch:await handler(store,desk.creativeRuns,body,desk.creativeBatchCanvas?.withShotCanvas.bind(desk.creativeBatchCanvas))})
    }
    case 'chat/creative-batch/deliver': {
      requireOwner('只有工作区所有者可以打包批次成片。')
      if (!localCanvas || !desk.creativeRuns || nativeCaller) return reply(403,{error:'请在原创作工作台打包成片。'})
      return reply(200,{package:await packageBriefDelivery(store,body)})
    }
    case 'chat/creative-batch/render': {
      requireOwner('只有工作区所有者可以批量导出成片。')
      if (!localCanvas || !desk.creativeBriefRenders || nativeCaller) return reply(403,{error:'请在原创作工作台导出批次。'})
      return reply(200,{batch:await desk.creativeBriefRenders.action(body)})
    }
    case 'chat/creative-batch/quality': {
      requireOwner('只有工作区所有者可以审核批次成片。')
      if (!localCanvas || !desk.creativeRuns || nativeCaller) return reply(403,{error:'请在本机创作工作台审核成片。'})
      if (body.action === 'repair') return reply(200,{batch:await prepareBriefQualityRepair(store,body)})
      if (body.action !== 'check' || !['files','frames'].includes(body.mode)) return reply(400,{error:'请选择要审核的方式。'})
      const selection = body.mode === 'frames' ? await deliveryAuditModel(ctx) : undefined
      return reply(200,{batch:await queueBriefAudit(store,desk.creativeRuns,body,{selection})})
    }
    case 'chat/creative-batch/canvas': {
      requireOwner('只有工作区所有者可以连接批次画布。')
      if (!localCanvas || !desk.creativeBatchCanvas || nativeCaller) return reply(403,{error:'批次画布仅支持本机工作台。'})
      return reply(200,await desk.creativeBatchCanvas.advance(body))
    }
    case 'chat/image-sets/action': {
      requireOwner('只有工作区所有者可以操作组图。')
      if (!localCanvas || nativeCaller || !desk.creativeImageSets) return reply(403,{error:'请在原创作对话中操作组图。'})
      return reply(200,{set:await desk.creativeImageSets.action(body)})
    }
    case 'chat/image-sets/output': {
      requireOwner('只有工作区所有者可以使用组图成果。')
      if (!localCanvas || nativeCaller || !desk.creativeImageSets) return reply(403,{error:'请在原创作对话中使用组图成果。'})
      return reply(200,await desk.creativeImageSets.output(body))
    }
    case 'chat/audio-production/action': {
      requireOwner('只有工作区所有者可以操作音频制作任务。')
      if (!localCanvas || nativeCaller || !desk.creativeAudioProductions) return reply(403,{error:'请在原创作对话中操作音频任务。'})
      return reply(200,{production:await desk.creativeAudioProductions.action(body)})
    }
    case 'chat/runs/action': {
      requireOwner('只有工作区所有者可以操作创作任务。')
      if (!localCanvas || !desk.creativeRuns) return reply(403,{error:'请在本机创作工作台操作。'})
      const { itemId, threadId, runId, version, connectionId, canvasId } = body
      if (typeof itemId !== 'string' || typeof runId !== 'string' || !Number.isSafeInteger(version) ||
          (threadId != null && typeof threadId !== 'string') ||
          (connectionId != null && (typeof connectionId !== 'string' || !/^[a-z0-9-]{1,128}$/i.test(connectionId))) ||
          (canvasId != null && (typeof canvasId !== 'string' || canvasId.length > 256))) return reply(400,{error:'创作任务参数无效。'})
      if (body.kind === 'workflowChain') {
        if (nativeCaller) return reply(403,{error:'工作流任务操作需要由用户发起。'})
        return reply(200,{run:await desk.workflowChains.action(body)})
      }
      if (nativeCaller && ['prepareNarrationRetry','confirmNarrationRetry','cancelNarrationRetry'].includes(body.action)) {
        return reply(403,{error:'请在原任务卡预览并确认配音重试。'})
      }
      if (nativeCaller && body.imageSetVersion !== undefined) return reply(403,{error:'请在原任务卡统一确认组图和视频。'})
      if (nativeCaller && body.action === 'reviewCut') return reply(403,{error:'镜头衔接复核请由用户在创作工作台发起。'})
      if (nativeCaller && ['previewShotComparison','reviewShotComparisonRoute','confirmShotComparison','stopShotComparison','recheckShotComparison','cancelShotComparison'].includes(body.action)) {
        return reply(403,{error:'请在原任务卡操作试拍。'})
      }
      if (nativeCaller && ['retryAutomaticExport','retryCampaignPackage','retryMixedDelivery','retryVariantPackage'].includes(body.action)) {
        return reply(403,{error:'请在原创作工作台重试交付。'})
      }
      const auditSelection = ['reviewVideo','reviewBatch','reviewExport','reviewCut'].includes(body.action) ||
        ['review','save'].includes(body.action) && (body.autoAudit === true || body.autoCutAudit === true)
        ? await deliveryAuditModel(ctx) : undefined
      const musicSelection = ['review','save','refreshMusicModel'].includes(body.action) ? modelInfo(ctx) : undefined
      const run = await desk.creativeRuns.action(body,{auditSelection,musicSelection})
      if (body.action === 'save' && !nativeCaller && run.shotKeys && connectionId && canvasId) {
        void desk.toonflow.importStoryboard(store,itemId,{connectionId,reveal:false,expectedActiveCanvasId:canvasId}).catch(()=>{})
      }
      return reply(200,{run})
    }
    case 'chat/queue': {
      requireOwner('只有工作区所有者可以管理待处理消息。')
      if (body.action === 'cancel') {
        const savedRun=typeof body.turnId === 'string' && desk.studio?.repository.getRun(body.turnId)
        const ownsRun=savedRun && savedRun.projectId === body.focusId && (savedRun.threadId || 'main') === (body.threadId || 'main')
        if (typeof body.turnId !== 'string' || !/^[a-f0-9-]{36}$/.test(body.turnId) && !savedRun) return reply(400, { error:'请选择要停止的对话任务。' })
        if(savedRun && !ownsRun)return reply(409,{error:'当前对话没有可取消的这项任务。'})
        let cancelled=desk.projectTurns.cancel(body.focusId, body.turnId, body.threadId)
        const run=desk.studio?.repository.getRun(body.turnId)
        if(run?.projectId === body.focusId && (run.threadId || 'main') === (body.threadId || 'main')) {
          desk.studio.runtime.cancel(body.focusId,body.turnId)
          cancelled=true
        }
        if (!cancelled) {
          return reply(409, { error: '当前没有可取消的对话任务。' })
        }
        return reply(200, {...desk.projectTurns.status(body.focusId, body.threadId),studioRun:desk.studio?.runtime.activity(body.focusId,body.threadId || 'main') || null})
      }
      const activity = await desk.projectTurns.update(body.focusId, body, async (pending, action) => {
        if (action === 'steer' && creativeTaskProgressIntent(pending.message)) {
          throw Object.assign(new Error('任务进度查询请作为独立消息发送。'),{status:400})
        }
        if (action === 'steer' && !pending.timeline &&
            (workflowTemplateIntent(pending.message) || workflowChainIntent(pending.message) ||
              workflowComposeIntent(pending.message) || workflowChainFollowupIntent(pending.message))) {
          throw Object.assign(new Error('工作流操作请保留在等待队列。'),{status:400})
        }
        if (action === 'steer' && pending.turn) await resolveTurn(ctx, store, desk, pending.turn, loadCreativeSkill)
        return pending.frozenMaterials ?? (pending.materialIds?.length ? turnMaterials(store, await store.read(), body.focusId, pending.materialIds) : [])
      }, async (pending,_message,edited) => {
        if (!localCanvas) return
        if (taskProgressTurn(edited)) return {selection:undefined}
        if (pending.timeline) return {timelineAudio:await captureFreeCutAudio(store,await store.read(),edited)}
        if (workflowTurnKind(edited)) return {selection:await freezeWorkflowTurn(store,desk,await store.read(),edited)}
        if (workflowTurnKind(pending)) return {selection:undefined}
      })
      return reply(200, activity)
    }
    case 'chat/submit':
    case 'chat': {
      if (desk.studio && !nativeCaller && startsStudioProject(body)) requireOwner()
      let workflowRunner
      if (body.briefReplyTo !== undefined) {
        requireOwner(tr('只有工作区所有者可以补充创作方向。'))
        if (typeof body.briefReplyTo !== 'string' || !/^c_[a-z\d_-]{1,128}$/i.test(body.briefReplyTo)) {
          return reply(400,{error:tr('创作方向问题无效。')})
        }
      }
      if ((body.creative || body.workbench) && typeof body.message === 'string' && briefDeliveryIntent(body.message)) {
        requireOwner('只有工作区所有者可以打包批次成片。')
      }
      if (body.timeline || (body.creative || body.workbench) && typeof body.message === 'string' && roughCutIntent(body.message)) {
        requireOwner('只有工作区所有者可以调用剪辑助手。')
      }
      if (localCanvas) {
        try { requireOwner(); workflowRunner = desk.workflows } catch { /* other project chat capabilities remain available */ }
      }
      const submit = path === 'chat/submit'
      return reply(submit ? 202 : 200, await chatTurn(ctx, store, desk, body, loadCreativeSkill, localCanvas, harness, workflowRunner, submit, nativeCaller))
    }
    case 'chat/clear': {
      const { itemId = null, through } = body
      if (desk.projectTurns.status(itemId, body.threadId).active) return reply(409, { error: '请等待项目对话处理完成。' })
      if (itemId !== null && (typeof itemId !== 'string' || !itemId)) return reply(400, { error: '项目无效。' })
      const result = await store.mutate('清空对话', draft => {
        if (desk.projectTurns.status(itemId,body.threadId).active) {
          throw Object.assign(new Error('请等待项目对话处理完成。'),{status:409})
        }
        const visibleHere = row=>!row.taskRecord && inConversation(row,itemId,body.threadId)
        const end = through === undefined ? draft.chat.length - 1 : draft.chat.findIndex(row=>row.id === through && visibleHere(row))
        const item = draft.items.find(row=>row.id === itemId)
        const removed = [], retained = []
        draft.chat = draft.chat.flatMap((row,index)=>{
          if (index > end || !visibleHere(row)) return [row]
          removed.push(row.id)
          const legacy = item && row.role === 'assistant' && !row.generation && recoverWorkflowGeneration(item,row)
          const saved = legacy && {kind:'workflow',requestId:legacy.requestId,nodeId:legacy.nodeId,canvasId:legacy.canvasId,status:legacy.status,error:legacy.error}
          const record = projectTaskRecord(row,saved)
          if (!record) return []
          retained.push(record)
          return [record]
        })
        if (removed.length && draft.harnessSessions) delete draft.harnessSessions[itemId ? 'project/' + chatKey(itemId, body.threadId) : 'home']
        return { state: draft, removed, retained }
      }, { undoable: false })
      return reply(200, result)
    }
    case 'produce': {
      const started = await desk.producer.start(String(body.id), item => loadCreativeSkill(item, { allowUnavailable: true }))
      return reply(200, { started, state: await store.read() })
    }
    case 'produce/cancel':
      await desk.producer.cancel(String(body.id))
      return reply(200, { ok: true })
    case 'produce/regen':
      await desk.producer.regenerate(String(body.id), body.target)
      return reply(200, { state: await store.read() })
    case 'produce/save': {
      const settings = await desk.settings.read()
      const state = await store.read()
      const item = state.items.find(row => row.id === body.id)
      if (!item?.production?.article) return reply(400, { error: tr('还没有可以保存的成稿') })
      await store.read()
      // 视频封面由浏览器合成（画面叠大字），这里只接受 JPEG
      const match = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(body.videoCover ?? '')
      const videoCover = match ? Buffer.from(match[1], 'base64') : null
      if (videoCover && !(videoCover[0] === 0xff && videoCover[1] === 0xd8)) return reply(400, { error: tr('封面不是有效的图片') })
      const saved = await saveProduction(item.production, { filesDir: store.filesDir, exportDir: resolveExportDir(settings.exportDir), videoCover })
      const next = await store.mutate('保存成稿', (draft) => {
        const target = draft.items.find(row => row.id === body.id)
        if (target?.production) {
          target.production.savedPath = saved.path
          target.production.savedAt = new Date().toISOString()
        }
        return draft
      }, { undoable: false })
      return reply(200, { ...saved, state: next })
    }
    case 'produce/reveal': {
      // 路径只取自保存记录，不接受请求里传来的路径
      const state = await store.read()
      const path = state.items.find(row => row.id === body.id)?.production?.savedPath
      if (!path) return reply(400, { error: tr('还没有保存过') })
      const command = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'explorer' : 'xdg-open'
      execFile(command, [path], () => {})
      return reply(200, { path })
    }
    case 'style/extract': return reply(200, await extractStyle(ctx, store, body))
    case 'style/sample': {
      requireOwner('风格样片仅由本机所有者生成。')
      return reply(200, await desk.styleSamples.generate(body ?? {}))
    }
    case 'style/sample/resume': {
      requireOwner('风格样片仅由本机所有者生成。')
      return reply(200, await desk.styleSamples.resume(body?.id))
    }
    case 'insights/sync': {
      requireOwner()
      if (!desk.review) return reply(503, { error: tr('账号服务尚未就绪。') })
      await desk.review.sync({ force: true })
      return reply(202, { accepted: true })
    }
    case 'monid/import': return reply(200, await importAccountRoute(ctx, store, desk, body))
    case 'settings': {
      const before = modelInfo(ctx)
      const updated = await desk.settings.update(body)
      setAssistantModel(null)
      const after = modelInfo(ctx, updated.modelDefaults?.text)
      // 换了模型，上一个模型的失败状态不再算数
      if (before?.provider !== after?.provider || before?.model !== after?.model) Object.assign(modelStatus, { ok: null, error: null })
      return reply(200, { ...publicSettings(updated), defaultExportDir: defaultExportDir(), assistantEffective: after?.label ?? null })
    }
    case 'settings/test': {
      const settings = await desk.settings.read()
      if (!imageReady(settings)) return reply(400, { error: tr('先填好接口地址、模型和密钥') })
      await store.read()
      const { buffer, ext } = await (desk.imageAdapter?.generate ?? generateImage)(settings.image, 'A single paper boat on calm water, black and white pencil line art sketch, plain white paper background, no text.')
      const name = `${newId('t')}${ext}`
      await writeFile(join(store.filesDir, name), buffer)
      return reply(200, { src: `media-desk/files/${name}` })
    }
    case 'project/library-assets': {
      requireOwner('素材库仅对本机所有者开放。')
      if (!localCanvas) return reply(403,{error:'请在本机创作工作台操作。'})
      return reply(200,{material:await importProjectLibraryAsset(store,body)})
    }
    case 'project/source-search/reference': {
      requireOwner('素材查找仅对本机所有者开放。')
      if (!localCanvas || nativeCaller) return reply(403,{error:'请在本机创作工作台操作。'})
      const material = await referenceSearchResult(store,body,AbortSignal.timeout(30_000))
      return reply(200,{material})
    }
    case 'project/references': {
      const state = await setCreativeReferences(store, String(body.id || ''), body.materialIds, body.expectedMaterialIds)
      return reply(200, { state })
    }
    case 'project/creative-skill': {
      requireOwner()
      const state = await setProjectCreativeSkill(store, ctx.get('skills'), body?.id, body?.name,
        async name=>{
          const id=directorSkillId(name)
          if (id && desk.skillLibrary) {
            await desk.skillLibrary.catalogue()
            if (desk.skillLibrary.entry(id)) return
          }
          await getProjectCreativeSkill(ctx.get('skills'),name)
        })
      return reply(200, { state, canUndo: store.undo.length > 0 })
    }
    case 'project/link-material': {
      const url = new URL(String(body.url || ''))
      if (url.href.length > 2048 || url.username || url.password) return reply(400, { error: '参考链接无效。' })
      if (isVideoMaterialUrl(url.href)) {
        const material = await readVideoMaterial(url.href, fetch, { indexRoot: join(store.root, 'video-index') })
        const text = [material.notice, material.transcript || material.description].filter(Boolean).join('\n')
        return reply(200, { kind: 'link', src: material.url, title: material.title, basis: material.basis, text: text.slice(0, 8000) })
      }
      const info = await harvest(url.href)
      return reply(200, { kind: 'link', src: info.url, title: info.title || info.siteName, ...(info.description ? { basis: 'web', text: info.description.slice(0, 8000) } : {}) })
    }
    case 'capture-url': return reply(200, await addFromUrl(ctx, store, body))
    case 'account/refresh': return reply(200, await refreshAccount(store, body))
    case 'planning/profile':
    case 'planning/profile/save':
    case 'planning/topics': {
      requireOwner(tr('选题策划仅对本机所有者开放。'))
      if (!body || typeof body !== 'object' || Array.isArray(body)) return reply(400, { error: tr('请求不是有效的 JSON') })
      if (path !== 'planning/topics') {
        const target = body.publishingAccount === undefined ? undefined : findPublishingEditorialTarget(desk.review, body.publishingAccount)
        if (path === 'planning/profile') return reply(200, await draftEditorialProfile(ctx, store, body, target))
        return reply(200, await saveEditorialProfile(store, body, target))
      }
      return reply(200, await generateEditorialTopics(ctx, store, body))
    }
    case 'skills/creative/draft': {
      requireOwner('创作技能仅对本机所有者开放。')
      const {itemId,threadId,runId,version} = body
      const item = (await store.read()).items.find(row => row.id === itemId)
      const run = item?.creativeRuns?.find(row => row.id === runId && row.threadId === (threadId || 'main'))
      if (!run?.plan?.shots?.length) return reply(404,{error:'找不到这份分镜任务。'})
      if (run.version !== version) return reply(409,{error:'任务已更新，请查看最新进度后再提炼技能。'})
      const draft = creativeSkillFromRun(run)
      const skill = await getUserInvocableSkill(ctx.get('skills'),'creative-' + draft.id.replaceAll('-',''))
      return reply(200,skill ? {saved:{name:skill.name,label:skill.label || skill.name,description:skill.description}} : {draft})
    }
    case 'skills/creative/save': {
      requireOwner('创作技能仅对本机所有者开放。')
      const {proposal,messageId,itemId,threadId,runId} = body
      const isProposal = row => row.id === messageId && inConversation(row,itemId,threadId) && row.creativeSkillDraft?.id === proposal?.id
      const state = await store.read()
      const run = runId && state.items.find(row => row.id === itemId)?.creativeRuns?.find(row => row.id === runId && row.threadId === (threadId || 'main'))
      const source = messageId ? state.chat.find(isProposal)?.creativeSkillDraft : run?.plan?.shots?.length && creativeSkillFromRun(run)
      if (!source || source.id !== proposal?.id) return reply(409,{error:'技能草稿已更新，请重新打开原任务或对话草稿。'})
      const skill = await saveCreativeSkill(dshHome(),{...proposal,preview:source.preview,defaults:proposal.defaults ? source.defaults : undefined})
      if (messageId) await store.mutate('记录已保存的创作技能',draft => {
        const row = draft.chat.find(isProposal)
        if (row) row.savedCreativeSkill = skill
      },{undoable:false})
      return reply(200,{skill})
    }
    case 'skills/learn': {
      const result = await store.mutate(tr('从数据中学习'), (draft) => {
        const proposals = proposeRules(draft)
        // 只用示例数据算出来的建议也算示例，清空示例时一起清掉，也不会被导出
        const fromSamples = !draft.metrics.some(metric => !metric.sample)
        const { receipts } = applyOps(draft, proposals.map(row => ({ op: 'add_skill', ...row, status: 'proposed' })))
        if (fromSamples) for (const receipt of receipts) { const skill = draft.skills.find(row => row.id === receipt?.target); if (skill) skill.sample = true }
        const pending = draft.skills.filter(skill => skill.status === 'proposed' && !skill.reviewOutdated && (!skill.sample || fromSamples)).length
        return { added: proposals.length, pending, state: draft }
      })
      return reply(200, result)
    }
    case 'skills/export': {
      const state = await store.read()
      const result = await exportSkill(state, dshHome())
      const next = await store.mutate('导出 Skill', (draft) => {
        applyOps(draft, draft.skills.filter(s => !s.sample && s.status === 'active').map(s => ({ op: 'update_skill', id: s.id, status: 'exported' })))
        return draft
      }, { undoable: false })
      return reply(200, { ...result, state: next })
    }
    default: return reply(404, { error: tr('接口不存在') })
  }
}

/**
 * Web 服务不会替插件路由鉴权，所以每个请求都要自己走一遍 Host/Origin 和登录凭证检查。
 * 拿不到鉴权服务时一律拒绝。
 * @param {object} ctx - Cordis 上下文。
 * @param {{headers: object}} req - HTTP 请求。
 * @returns {number|undefined} 拒绝时的状态码；可以继续时为 undefined。
 */
export function requestRejection(ctx, req) {
  const connection = ctx.get('connection')
  if (typeof connection?.requestRejection !== 'function') return 403
  return connection.requestRejection({ headers: req.headers })
}

export const name = 'dsh-media-desk'

export default {
  inject: ['tools'],
  apply(ctx, config = {}) {
    const store = new Store()
    const settings = new Settings(store.root, config.imageAdapter, config.activeCatalog)
    const producer = new Producer({ store, settings, callText: options => callModel(ctx, options), generate: config.imageAdapter?.generate ?? generateImage })
    const monid = createMonidRunner()
    const projectVideoAdapter=config.videoAdapter && {...config.videoAdapter,generate:(args,...rest) => config.videoAdapter.generate({...args,allowFallback:false,skipPromptAuthoring:true},...rest)}
    const video = new VideoRunner({ store, settings, adapter: projectVideoAdapter })
    const styleSamples = new StyleSamples({ store, settings, imageAdapter: config.imageAdapter, videoAdapter: config.videoAdapter })
    const toonflow = new StudioCanvasRuntime(store.root, { store, video, ctx, settings, activeCatalog: config.activeCatalog, imageAdapter: config.imageAdapter, audioAdapter: config.audioAdapter, relayRequest: config.relayRequest, workflowKey:config.workflowKey })
    const workspaceStore = new WorkspaceStore(store.root, { filesDir: store.filesDir })
    store.useWorkspace(workspaceStore)
    ctx.reflect?.provide('deepOperationContent',{store})
    const desk = { activeCatalog: config.activeCatalog, settings, producer, monid, toonflow, workspaceStore, video, styleSamples, planning: new Map(), chatTurns: new Map(), projectTurns: new ProjectTurnQueue(), videoRecovered: new Set(), imageAdapter: config.imageAdapter, audioAdapter: config.audioAdapter, vocalAdapter:config.vocalAdapter }
    desk.skillLibrary=config.skillLibrary || new SkillLibrary(store.root)
    desk.mediaImports=new MediaImports(store,workspaceStore.db)
    desk.canvasEngine = new CanvasEngine(workspaceStore, desk, store)
    desk.studio = new StudioService(ctx,store,desk)
    connectMediaImportDestinations(desk.mediaImports,desk.studio,store)
    desk.projectTurns.persistence={
      save:(id,line) => desk.studio.repository.saveQueue(id,line),
      assertOwner:(id,thread,turn) => desk.studio.repository.assertTurnOwner(id,thread,turn),
    }
    toonflow.attachStudio(desk.studio)
    registerStudioTools(ctx,desk.studio,{publish:false})
    const recoveringQueue=new Set()
    desk.resumeQueued=projectId => {
      if(recoveringQueue.has(projectId) || !desk.harness)return
      recoveringQueue.add(projectId)
      void (async () => {
        const queueRecovered = (run, body, client) => {
          const input = {...run.input,projectId,turnId:run.id,connectionId:client.id,canvasId:run.input.canvasId || client.state.canvasId}
          const recoveredBody = {...body,threadId:run.threadId,turnId:run.id,message:body.message || input.displayMessage || input.message}
          const done = desk.projectTurns.submit(projectId,recoveredBody,signal => desk.harness({...input,signal}))
          void done.catch(error => console.error('恢复创作对话失败：',error.message))
        }
        const queued=desk.studio.repository.queuedTurns(projectId)
        const conversations = Map.groupBy(queued,row => row.body.threadId || 'main')
        const resumed = await Promise.allSettled([...conversations.values()].map(async rows => {
          for(const row of rows) {
            if(desk.projectTurns.findJob(projectId,row.id))continue
            const client=toonflow.channel.client(projectId)
            const run=desk.studio.repository.getRun(row.id)
            if(run && ['completed','needs_attention','cancelled','awaiting_approval','awaiting_generation'].includes(run.status)) {
              if (run.result?.reply) await desk.harness.saveAnswer({...run.input,projectId,threadId:run.threadId},run.id,run.result)
              desk.studio.repository.settleQueuedTurn(projectId,row.id)
              continue
            }
            if(run?.status === 'queued' && run.checkpoint?.recovered) {
              queueRecovered(run,row.body,client)
              continue
            }
            const body={...row.body,connectionId:client.id,canvasId:row.body.canvasId || client.state.canvasId}
            if (body.kind === 'studio-continuation') {
              void desk.harness({...body,projectId}).catch(error=>console.error('恢复创作请求失败：',error.message))
              continue
            }
            const loadSkill=item => item.creativeSkillName ? loadDeskCreativeSkill(desk,ctx.get('skills'),item.creativeSkillName) : undefined
            try {
              await chatTurn(ctx,store,desk,body,loadSkill,true,desk.harness,desk.workflows,true)
            } catch (error) {
              const state = await store.read()
              const opening = state.items.some(item => item.id === projectId && item.creationRequestId === 'studio-home:' + row.id)
              if (desk.studio.runtime.closed) throw error
              if (!opening && error.code !== 'CREATIVE_SKILL_REQUIRED' && !(error.status >= 400 && error.status < 500)) {
                console.error('恢复待处理消息失败：',error.message)
                continue
              }
              if (opening) {
                await store.mutate('首条创作请求需要处理',draft => {
                  if (findTurnAnswer(draft.chat,projectId,row.id,'main')) return
                  const binding = {itemId:projectId,threadId:'main',turnId:row.id,at:new Date().toISOString()}
                  draft.chat.push({...binding,id:newId('c'),role:'user',text:body.message},
                    {...binding,id:newId('c'),role:'assistant',text:'这次操作没有完成。',errors:[error.message]})
                },{undoable:false})
              }
              const repo = desk.studio.repository
              const task = run || repo.createRun(projectId,body)
              repo.updateRun(task.id,{status:'needs_attention',error:{code:error.code || 'TURN_FAILED',message:error.message}})
              repo.settleQueuedTurn(projectId,row.id)
            }
          }
        }))
        for (const result of resumed) {
          if (result.status === 'rejected') console.error('恢复项目对话失败：',result.reason?.message)
        }
        for(const run of desk.studio.repository.recoverableRuns().filter(run=>run.projectId === projectId && run.status === 'queued')) {
          if(desk.studio.runtime.active.has(run.id) || queued.some(row=>row.id === run.id))continue
          if(!desk.projectTurns.findJob(projectId,run.id))queueRecovered(run,run.input,toonflow.channel.client(projectId))
        }
      })().catch(error => console.error('恢复创作队列失败：',error.message)).finally(() => recoveringQueue.delete(projectId))
    }
    desk.studio.dispatchApproved=async (projectId,approval) => {
      const {path,method,body}=approval.binding
      try {
        const result=await performDeskAction(ctx,store,desk,{path,method,body,url:new URL('http://localhost/'),requireOwner:() => {},localCanvas:true,harness:desk.harness,approved:approval.id},(status,value) => {
          if(status>=400)throw Object.assign(new Error(value.error || '操作未完成。'),{status})
          return value
        })
        desk.studio.repository.settleApproval(projectId,approval.id,{result})
        return result
      } catch(error) {
        desk.studio.repository.settleApproval(projectId,approval.id,{error:error.message},'unknown')
        throw error
      }
    }
    desk.creativeImageSets = new CreativeImageSets(store,desk)
    desk.creativeAudioProductions = new CreativeAudioProductions(store,desk)
    desk.canvasPhotoEdits = createCanvasPhotoEdits(store,desk)
    desk.relayRequest = config.relayRequest
    desk.generationConfigurationRevision=config.generationConfigurationRevision
    desk.bindMediaTool=config.bindMediaTool
    desk.editorialTrends = config.editorialTrends
    desk.workflows = new WorkflowRunner({ store, catalog: config.activeCatalog || (() => null), key: config.workflowKey,
      onUpdated:(id,run)=>desk.studio.workflowUpdated(id,run),
      onSaved: async (id, run, connectionId) => {
        const canvasId = run.nodeId ? run.canvasId : undefined
        const original = connectionId && await toonflow.canvasTarget(id, canvasId, AbortSignal.timeout(2000), connectionId).catch(() => null)
        const target = original || await toonflow.canvasTarget(id, canvasId)
        return toonflow.importStoryboard(store, id, { connectionId: target.connectionId, reveal: false, workflowCanvasId:canvasId })
      } })
    desk.workflowChains = new WorkflowChains(store,toonflow,desk.workflows)
    const creativeTools = createCreativeVideoTools(store,desk)
    toonflow.syncVideoSources = creativeTools.syncVideoSources
    toonflow.syncAuxiliaryVideoTakes = creativeTools.syncAuxiliaryVideoTakes
    toonflow.syncWorkflowDrafts = creativeTools.syncWorkflowDrafts
    const reviewModel = selection => options=>withDeskModel(selection,() => callModel(ctx,options),{trackStatus:false})
    const verifyReviewModel = (selection,beforeModel) => async dispatch=>{
      const owner = /^deepimage-newapi-([1-9]\d*)-/.exec(selection.provider)?.[1]
      if (owner && owner !== String(desk.activeCatalog?.()?.id)) throw new Error('中转账户已切换，请使用原账户复核。')
      if (modelInfo(ctx,selection)?.provider !== selection.provider) throw new Error('模型线路已变化，请重新发起复核。')
      await beforeModel(dispatch)
    }
    desk.creativeRuns = new CreativeRuns({ store, ...creativeTools,vocalAdapter:desk.vocalAdapter,imageSets:desk.creativeImageSets,campaignTools:campaignPosterTools(store,desk,creativeTools),
      inspectVideo:(step,expected) => inspectCreativeShot(store,step,expected),
      videoAsset:step => creativeShotAsset(store,step),
      reviewVideo:(step,plan,asset,selection,beforeModel) => reviewCreativeShot(store,step,plan,
        reviewModel(selection || modelInfo(ctx)),asset,
        beforeModel && selection && Object.hasOwn(step.audit || {},'asset') ? verifyReviewModel(selection,beforeModel) : beforeModel),
      reviewExport:(file,asset,selection,beforeModel) => reviewCreativeExport(store,file,
        reviewModel(selection),asset,verifyReviewModel(selection,beforeModel)),
      reviewCut:(pair,shots,assets,selection,beforeModel) => reviewCreativeCut(store,pair,shots,
        reviewModel(selection),assets,verifyReviewModel(selection,beforeModel)),
      composeMusic:(job,beforeModel)=>composeCreativeScore(job, options=>withDeskModel(job.selection,()=>callModel(ctx,options),{trackStatus:false}),async()=>{
        const managed = /^deepimage-newapi-([1-9]\d*)-/.exec(job.selection?.provider)?.[1]
        if (managed && managed !== String(desk.activeCatalog?.()?.id)) throw Object.assign(new Error('中转账户已切换，请登录确认配乐时使用的账户。'),{definiteRejection:true})
        if (modelInfo(ctx,job.selection)?.provider !== job.selection?.provider) throw Object.assign(new Error('作曲用的文字模型线路已变化。'),{definiteRejection:true})
        await beforeModel()
      }),
    })
    desk.creativeRuns.retryDrama = autoRetryDrama(store,desk)
    desk.freeCutExports = new FreeCutExports(store)
    desk.creativeBriefRenders = new CreativeBriefRenders(store,toonflow,desk.freeCutExports)
    desk.creativeBatchCanvas = new CreativeBatchCanvas(store,toonflow,desk.creativeRuns,desk.creativeBriefRenders)
    desk.freeCutDeliveryExports = new FreeCutDeliveryExports(store,toonflow)
    desk.freeCutDeliveryExports.watch()
    desk.creativeBriefRenders.watch()
    void desk.workflows.recover().catch(error => console.error('恢复工作流查询失败：', error.message))
    if (typeof ctx.inject === 'function') {
      ctx.inject(['xiaohongshuPublisher', 'profileContext'], child => {
        const review = new PublishingInsights(store, child.get('xiaohongshuPublisher'), child.get('profileContext').dir)
        desk.review = review
        child.effect(() => {
          const stop = review.start()
          return () => { stop(); if (desk.review === review) desk.review = undefined }
        }, 'deepOperation: sync publishing insights')
      })
      ctx.inject(['workspaceRegistry'], child => {
        const legacy = createHarnessSessions(child,store,{archiveLinked:true})
        legacy.ready.catch(error=>console.error('迁移旧创作会话失败：',error.message))
        child.effect(() => () => legacy.dispose(),'deepOperation: legacy canvas sessions')
      })
      ctx.inject(['llm'], child => {
        const delegate = createStudioAgent(child,store,desk.studio,desk.projectTurns)
        desk.harness = delegate
        void desk.studio.runtime.recover(delegate).then(async () => {
          if (desk.harness !== delegate) return
          await desk.studio.recoverApproved()
          for (const client of toonflow.channel.clients.values()) {
            if (client.state.ready && client.state.active !== false) desk.resumeQueued(client.projectId)
          }
        }).catch(error => console.error('恢复创作任务失败：',error.message))
        child.effect(() => () => { if (desk.harness === delegate) desk.harness = undefined }, 'deepOperation: detach studio agent')
      })
      ctx.inject(['tools'], child => {
        desk.studio.runtime.attach(child)
        desk.studio.team.attach(child)
        registerWorkbenchTools(child, store, async ({ path, method, body, params, requireOwner, nativeCaller, signal }) => {
        const url = new URL('http://localhost/')
        url.search = new URLSearchParams(params).toString()
        const defaults = (await desk.settings.readRaw()).modelDefaults
        return withDeskModel(defaults?.text, () => performDeskAction(ctx, store, desk, {
          path, method, body, url, requireOwner, nativeCaller, signal, localCanvas: true,
        }, (status, value) => {
          if (status >= 400) throw new Error(value.error || '工作台操作失败。')
          try { requireOwner() }
          catch { return JSON.parse(JSON.stringify(value,hideLocalSourceDetails)) }
          return value
        }))
      }, (stream, ref, size) => saveUploadedFile(store, stream, ref.mediaType || MIME[extname(ref.name || '').toLowerCase()], size),
      ({id,requestId,tool,action}) => desk.projectTurns.recordProgress(id,requestId,{type:'tool',tool,
        label:({save_script:'保存剧本',save_bible:'保存人物与场景',save_storyboard:'保存分镜',prepare_render:'预检渲染',render:'提交已授权镜头'})[action] || tool}))
      })
    }
    void video.recoverAll().catch(error => { console.error('恢复视频任务失败：', error.message); video.scheduleRecovery() })
    void desk.studio.recoverGenerations().catch(error => console.error('恢复项目生成任务失败：',error.message))
    desk.studio.motion.recover()
    desk.studio.editorMedia.recover()
    void desk.studio.recoverApproved().catch(error=>console.error('恢复已确认的创作操作失败：',error.message))
    void styleSamples.video.recoverAll().catch(() => styleSamples.video.scheduleRecovery())
    if (toonflow.canvasVideo) void toonflow.canvasVideo.recoverAll().catch(() => toonflow.canvasVideo.scheduleRecovery())
    // Historical batches stay readable. Only the unified Harness runtime may
    // start new work; accepted provider IDs are reconciled above.
    ctx.effect(() => async () => {
      desk.creativeImageSets.stop();desk.creativeAudioProductions.stop();desk.freeCutDeliveryExports.stop();desk.creativeBriefRenders.stop()
      desk.workflowChains.close();toonflow.stop()
      await Promise.allSettled([desk.mediaImports.stop(),desk.creativeRuns.stop(),desk.studio.stop(),desk.projectTurns.stop(),desk.workflows.stop(),video.stop(),toonflow.canvasVideo?.stop(),styleSamples.video.stop()])
      await Promise.allSettled([...desk.creativeImageSets.workers.values(),...desk.creativeAudioProductions.workers?.values?.() || []])
      await store.queue
      desk.workspaceStore?.close()
    }, 'dsh-media-desk: stop media tasks')
    // 启动时恢复用户在工作台里选过的助手模型
    setAssistantModel(null)
    const registerRoutes = web => web.effect(() => web.webServer.register({
      kind: 'prefix',
      path: '/media-desk',
      handler: async (req, res) => {
        try {
          const rejection = requestRejection(web, req)
          if (rejection) {
            json(res, rejection, { error: tr('未授权') })
            return
          }
          await withLang(req.headers['x-media-desk-lang'], () => route(web, store, desk, req, res))
        } catch (err) {
          if (res.headersSent) {
            res.end()
            return
          }
          json(res, err.status || 500, { error: err.message })
        }
      },
    }), 'dsh-media-desk: /media-desk routes')
    if (typeof ctx.inject === 'function') ctx.inject(['webServer', 'connection'], registerRoutes)
    else registerRoutes(ctx)
  },
}
