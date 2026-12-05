import { createHash, randomUUID } from 'node:crypto'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import lockfile from 'proper-lockfile'
import { namedShots, ordinalNumber, storyboardRevision, projectStoryboard } from './storyboard-editor.js'
import { getActiveVideoVersionId, getShotVideoByRequest, getShotVideoTask, getShotVideoVersions } from './video-versions.js'
import { MAX_STORYBOARD_SHOTS } from './settings.js'
import { visualDesign, visualPrompt, visualReferences } from './visual-design.js'
import { dialogueSlots, dialogueVoices, voiceJobKey } from './creative-dialogue.js'
import { visualAssetRouteKey } from './creative-visual-assets.js'
import { canEditCreativeShot, creativeShotAsset, expectedShotVideo } from './creative-quality.js'
import { generationMaterials, isGenerationMaterial, itemMaterials, projectMaterialFile, turnMaterials } from './creative-materials.js'
import { MAX_VIDEO_BYTES } from './upload-limits.js'
import { isProjectFootage } from './creative-footage.js'
import { appendShotDirection, VIDEO_PROMPT_LIMIT } from '../../src/h3-video-prompt.js'
import { defaultMusicDirection, musicPreview, saveCreativeScore } from './creative-music.js'
import { musicVideoIntent, musicVideoRequestText } from './creative-music-video.js'
import { finalizeVocalMusic, vocalMusicArtifact, writeVocalMusic } from './creative-vocal-music.js'
import { timedVoiceCaptions, voiceCaptionLocale } from './creative-voice-captions.js'
import { normalizeSoundEffects } from './creative-effect-cues.js'
import { inConversation } from './project-chat.js'
import { creativeQuestionEnding, storyboardCanvasSource } from './project-input.js'
import { canvasMaterials } from './workflow-materials.js'
import { maxProjectVideos, workflowChainSlots, workflowChainReserved } from './workflow-chain-state.js'
import { buildBriefDeliveryPackage, buildCampaignDeliveryPackage, buildDeliveryPackage, campaignDeliverySource, campaignPackageTimeout, creativeVisualFileHash, deliveryPackagePath, maxCampaignVideos, registeredExportReceipt } from './creative-delivery-package.js'
import { sameExportSubtitle } from './freecut-subtitles.js'
import { campaignIntent, campaignPosterActive, campaignProvider, publicCampaign, validatedCopy, validatedPoster } from './creative-campaign.js'
import { creativeApprovalCostRows, summarizeApprovalCosts } from './creative-approval-costs.js'
import { mergeProjectStoryboardStructure, projectShotBinding, projectShotKey, revisedStoryboard, usesAuxiliaryCanvas } from './storyboard-structure.js'

const activeSteps = new Set(['submitting', 'generating'])
const queuedVoice = (run,step) => step.status === 'queued' && (!run.stop || step.resumeAfterStop)
const waitingForVocal = run => run.music?.kind === 'vocal' && run.music.status !== 'completed'
const inFlight = new Set([...activeSteps,'unknown'])
const videoInFlight = step => inFlight.has(step.status) && step.preparation?.status !== 'unknown'
const readyForVideo = step => !step.preparation || step.preparation.status === 'ready'
const needsPreparation = recipe => Boolean(recipe.continuation || recipe.keyframe && !recipe.keyframe.reusableFrame || recipe.visualAssets?.some(asset=>!asset.file))

export function approvedVideoReferences(step,{replay = false} = {}) {
  const {recipe,preparation} = step
  if (recipe?.kind !== 'video') return
  if (Array.isArray(step.sourceManifest)) return step.sourceManifest.map(({videoArchive,videoArchiveUnavailable,...ref})=>{
    if (!replay && videoArchiveUnavailable) return {...ref,videoArchiveUnavailable,
      title:ref.title + (videoArchiveUnavailable === 'segment' ? ' · 实际参考片段未归档' : ' · 直链未归档')}
    if (!videoArchive || replay && !videoArchive.trimmed) return ref
    const {trimmed,...archive} = videoArchive
    const title = replay ? ref.title : ref.title + (trimmed ? ' · 实际参考片段' : ' · 直链存档')
    return {...ref,...archive,title,location:'project',url:undefined,path:undefined,origin:undefined,publicSource:undefined,
      ...(replay && {archiveReplay:true})}
  })
  const result = preparation?.result
  if (recipe.keyframe) {
    const frame = result?.frame || recipe.keyframe.reusableFrame
    if (frame) return [{...frame,agentSource:true}]
    return
  }
  if (!Array.isArray(recipe.manifest)) return
  const design = result?.design || (recipe.visualAssets || []).map(asset=>asset.file)
  if (design.some(file=>!file) || recipe.continuation && !result?.tail) return
  const manifest = recipe.manifest.map(ref=>ref.id === recipe.continuation?.inputId && result?.tail
    ? {...result.tail,agentSource:true} : ref)
  return [...manifest,...design.map(file=>({...file,agentSource:true}))]
}
const outstandingVideo = new Set(['queued','submitting','processing','waiting','unknown'])
const outstandingWorkflow = new Set(['submitting','queued','running','unknown'])
const maxProjectPreparations = 2
const submissionLockOptions = {realpath:false,stale:20_000,update:5_000}
const frozenVoice = new Set(['completed','unknown','submitting'])
const editableSteps = new Set(['draft', 'needsReview', 'failed', 'paused'])
const editableFields = ['shot', 'visual', 'voice', 'prompt', 'seconds']
const openAudit = step => ['queued','checking'].includes(step.audit?.status)
const hasDelivery = step => step.status === 'completed' && Boolean(step.versionId && step.src)
const validTakeId = value => typeof value === 'string' && /^[\w.-]{1,128}$/.test(value)
const savedExport = file => typeof file?.id === 'string' && /^media-desk\/files\/canvas-[a-f0-9]{32}\.mp4$/.test(file.src || '')
export const auditTargets = run => [...(run.steps || []).filter(hasDelivery),...(run.exports || []).filter(savedExport),
  ...Object.values(run.cutAudits || {})]
export const hasPendingCreativeAudit = run => Boolean(run && auditTargets(run).some(openAudit))
export const hasShotReview = run => Boolean(run?.shotRevision && !run.shotRevision.confirmed)
const pendingAudit = row => row.audit?.status === 'queued' || expiredAudit(row)
const conflict = (message, status = 409) => Object.assign(new Error(message), { status })
const main = threadId => threadId || 'main'
const clip = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : ''
const errorText = error => clip(error?.message, 600) || '任务处理失败。'
const snapshot = value => structuredClone(value)
const localMusicJobs = globalThis[Symbol.for('deepoperation.creativeMusicJobs')] ??= new Set()
const localVisualJobs = globalThis[Symbol.for('deepoperation.creativeVisualJobs')] ??= new Set()
const visualPending = row => ['queued','submitting'].includes(row?.status)
const visualJob = (run,key) => run?.visualJobs && Object.hasOwn(run.visualJobs,key) ? run.visualJobs[key] : undefined
const previewableImage = src => /^media-desk\/(?:files|assets)\/[\w.-]+\.(png|jpg|jpeg|webp|gif)$/i.test(src || '')
const visualDefinition = (run,key) => JSON.stringify([run.plan.ratio,run.plan.visualDesign.direction,
  run.plan.visualDesign.assets.find(asset=>asset.key === key)])
const newVisualJob = (run,key,recipe) => ({requestId:randomUUID(),recipe,definition:visualDefinition(run,key),status:'queued'})
const canDispatchVisual = slot => Boolean(slot.recipe?.provider && !slot.recipe.file && !['submitting','unknown'].includes(slot.status))
const pendingVisualDraft = (state,key,messageId) => state.chat.find(row=>row.id === messageId && row.role === 'assistant' &&
  row.creativeRunId === key.runId && row.visualDraft && inConversation(row,key.itemId,main(key.threadId)))?.visualDraft

function expiredAudit(step) {
  const audit = step.audit
  if (audit?.status !== 'checking') return false
  if (!audit.startedAt || Date.now() - audit.startedAt > 150_000) return true
  if (Number.isInteger(audit.pid) && audit.pid > 0 && audit.pid !== process.pid) {
    try { process.kill(audit.pid,0) }
    catch (error) { return error.code === 'ESRCH' }
  }
  return false
}

export function creativeDeliveryOptions(message, defaults) {
  const clauses = message.split(/[，。；,;\n]/)
  const requested = (aliases,fallback) => {
    const relevant = clauses.filter(part => aliases.test(part))
    return relevant.length ? relevant.some(part => {
      const at = part.search(aliases)
      return !/(?:不需要|不加|不做|不用|不要|无需|去掉|关闭).{0,8}$/.test(part.slice(0,at))
    }) : fallback === true
  }
  const omitSpeech = clauses.some(part => /(?:不需要|不加|不做|不用|不使用|不要|无需|去掉|关闭|别).{0,8}(?:配音|旁白|朗读|口播)|(?:全程静音|只保留画面|纯视觉无对白)|(?:只|仅)(?:使用|沿用|保留|用)(?:视频|原视频|素材|参考视频)?的?原声/.test(part))
  return { narration:!omitSpeech && requested(/配音|旁白|朗读|多角色对白|口播(?:广告|短片|视频)/,defaults?.narration), subtitles:requested(/字幕/,defaults?.subtitles) }
}

export function creativeSoundtrackRequest(message) {
  if (/[？?]\s*$|^(?:请|帮我|你)?(?:怎么|如何|为什么|能否|能不能|是否|要不要)/.test(message.trim())) return
  const clauses = [...message.matchAll(/(?:(?!(?:但是|但|不过|同时))[^，,。；;\n])+/g)].reverse()
  for (const clause of clauses) {
    const [text] = clause
    if (!/纯音乐|器乐|背景音乐|配乐|BGM/i.test(text)) continue
    if (/(?:背景音乐|配乐|BGM)\s*(?:参考|风格样本|示例)/i.test(text)) continue
    if (/(?:怎么|如何|为什么|能否|是否|要不要).{0,24}(?:纯音乐|器乐|背景音乐|配乐|BGM)/i.test(text) ||
        /(?:讨论|对比|比较|解释|评估|考虑|建议).{0,24}(?:纯音乐|器乐|背景音乐|配乐|BGM)/i.test(text) ||
        /(?:不想|先别|暂不|不要|不用|不需要|不必|请勿|无需|别|不).{0,18}(?:生成|创作|作曲|谱写|移除|删除|去掉|取消|关闭|AI|原创).{0,18}(?:纯音乐|器乐|背景音乐|配乐|BGM)/i.test(text) ||
        /(?:纯音乐|器乐|背景音乐|配乐|BGM).{0,10}(?:不要|不用|不需要|不想|先别|暂不|无需|别用|考虑|讨论|比较).{0,18}(?:AI|原创|生成|作曲|创作)/i.test(text)) return
    if (/(?:去掉|移除|删除|取消|关闭|不用|不加|别加|不要|无需|无)\s*(?:(?:加上?|添加|使用|原创|原有|当前|这段|这首|现有|本批|本次|任何|的)\s*){0,3}(?:纯音乐|器乐|背景音乐|配乐|BGM)/i.test(text)) return {intent:'remove'}
    const compose = /(?:创作|作曲|写一段|写一首|生成|谱写|来一[段首]).{0,12}(?:纯音乐|器乐|背景音乐|配乐|BGM)|(?:背景音乐|配乐|BGM).{0,10}(?:AI\s*生成|自动作曲|用原创|原创一[首段])/i
    const command = text.match(compose)
    if (command) return {intent:'compose',direction:clip(message.slice(clause.index + Math.max(0,command.index - 80)),600)}
    if (/(?:给|加上?|添加|加入|带上?|安排|使用|选用|换|替换|作为|作|做|当|生成|并|和).{0,20}(?:背景音乐|配乐|BGM)|(?:背景音乐|配乐|BGM)\s*(?:就|先)?\s*(?:用|换成|换为|设为|改成)/i.test(text.replace(/@\s+/g,'@ '))) return {intent:'select'}
  }
}

export function creativeSoundtrackIntent(message) {
  return creativeSoundtrackRequest(message)?.intent
}

export { soundtrackMentioned } from './creative-voice-track.js'

const videoInstructions = message => message.replace(/https?:\/\/[^\s<>"'，。！？；、（）【】]+/gi,' ').trim()

export function creativeVideoIntent(message) {
  const text = videoInstructions(message).replace(/^[，,：:\s]+/,'')
  if (creativeQuestionEnding(text)) return
  if (/^(?:请|帮我|麻烦|给我|只|仅|先|\s)*(?:说明|解释|介绍|告诉我|教我|如果|假设|假如|请问)/.test(text)) return
  const campaign = campaignIntent(text)
  if (campaign) return campaign.intent
  const musicVideo = musicVideoIntent(text)
  if (musicVideo) return musicVideo
  if (/^(?:\/harness|(?:请|帮我)?(?:怎么|如何|为什么|能不能|是否|能否|查看|检查|解释|评审|分析报错|不要|先别|取消|暂停))|(?:不要|别|暂不|不必)(?:自动|直接|实际)?(?:制作|生成|运行)|(?:怎么|如何)(?:制作|生成|策划)|[？?]$/.test(text)) {
    return /(?:先|只)(?:策划|出分镜)|(?:不要|先别|暂不)(?:自动|直接|实际)?生成.{0,8}(?:视频|成片)/.test(text) && /(?:分镜|策划方案)/.test(text) ? 'draft' : undefined
  }
  const selection = storyboardCanvasSource(text)
  const request = selection?.terms.reduce((value,term)=>value.replaceAll(term,'参考素材'),text) || text
  const plan = /(?:策划|规划|构思|拟定|设计)(?:.{0,28})(?:视频|短片|短剧|分镜)|(?:生成|编写|写|出|拟|给我)(?:.{0,20})(?:视频分镜|分镜草案|分镜方案|一套分镜)|(?:帮我|给我|先)(?:.{0,8})(?:做|写|出|生成)(?:.{0,10})分镜/.test(text) ||
    selection && /(?:生成|编写|做|写|出).{0,14}分镜/.test(request) ||
    /^(?:(?:请|先|帮我|给我)\s*)*(?:按照?|根据|基于|依据|参考|用|把|将)\s*@[^。！？\n]{0,200}?(?:生成|重写|编写|拆成|改编成|改写成|做成|整理成|设计|规划|策划|写|做)[^。！？\n]{0,24}分镜/.test(text)
  const planningOnly = /(?:生成|制作|写|设计|出).{0,36}(?:视频分镜|分镜稿|分镜方案|分镜草案)/.test(text) &&
    !/(?:并|之后|然后|再)(?:批量|自动|直接)?(?:生成|制作|出)(?:.{0,8})(?:视频|成片)|出片|并成片/.test(text)
  if (planningOnly) return 'draft'
  const numbered = namedShots(request.replace(/(?:生成|渲染|制作)\s*([\d一二两三四五六七八九十]+\s*[、和与及~～-]\s*[^镜]{1,26}镜)/g,'生成第$1'))
  if (selection && /(?:生成|制作|渲染)\s*(?:所选|选中)的?(?:镜头|分镜)/.test(request)) return 'batch'
  if ((numbered.length > 1 || /(?:前|后|选中的?|剩(?:下|余)|其余|这些|这几).{0,8}(?:镜|分镜)/.test(request)) &&
      /(?:生成|制作|渲染|出片|出一版|批量运行)/.test(request) && /(?:视频|成片|分镜)/.test(request)) return 'batch'
  const batch = /(?:做|制作|生成|创作|做成|拍)(?:.{0,12})(?:一条|一部|一支|一个|整条|整部|完整|\d+\s*(?:秒|分钟))(?:.{0,36})(?:视频|短片|短剧|广告|宣传片|推广片|成片)|(?:批量|全部|所有|逐镜|整套|整条)(?:.{0,22})(?:生成|出片|转成视频)|(?:生成|跑完)(?:.{0,15})(?:全部|所有|整套|每个)(?:.{0,12})(?:分镜|镜头|视频)|分镜.{0,8}(?:并|再|然后)(?:批量|自动)?生成视频/.test(text)
  if (/(?:修改|调整|检查|评审|只查看).{0,8}(?:现有|当前|第|这些)?(?:分镜|提示词)/.test(text) && !batch) return
  if (/^(?:请|帮我|先)*只|(?:只|先)(?:策划|写分镜|出分镜|做方案)/.test(text) && plan) return 'draft'
  const projectRequest = !/(?:选中|当前节点|这个节点|片段\s*[0-9]|参考素材|视频脚本|视频节点|工作流|画布|节点)/.test(text) &&
    namedShots(text).length === 0 && /^(?:请|帮我|现在|直接|把|将|用|给|基于|按|这个|当前|我的|现有|项目|[\s])*?(?:.{0,18})?(?:生成|制作|渲染|做成)(?:成片|视频)[。！!\s]*$/.test(text)
  return batch || projectRequest ? 'batch' : plan ? 'draft' : undefined
}

export function creativeShotRevisionIntent(message, quoted = false) {
  if (creativeVideoIntent(message) === 'draft') return
  const text = message.trim().replace(/[。！!]+$/,'')
  const separator = text.search(/[，,：:]/)
  const command = separator < 0 ? text : text.slice(0,separator)
  const repairKind = /(?:按照?|根据|依据|采用)(?:第\s*[\d一二两三四五六七八九十]+\s*镜(?:的)?)?(?:画面)?(?:审核|复核)(?:建议|意见)/.test(command) ? 'visual'
    : /(?:按照?|根据|依据)(?:成片|文件)?(?:审核|检查)(?:的|目标)?规格/.test(command) ? 'technical' : undefined
  if (/[？?]|(?:吗|怎样|怎么|如何|为何|为什么|是否|要不要|能否|能不能|示例|不要|先别|别|不必|不用|无需|暂不|取消|拒绝)/.test(command) ||
      !repairKind && /建议/.test(command) ||
      !/(?:重做|重新\s*生成|重拍|重渲染|再出一版|再生成(?:一版|一次)|重新制作)/.test(command)) return
  const numbers = namedShots(command)
  const selected = /(?:所选|选中|当前|这个|刚选的).{0,8}(?:分镜|镜头|视频|节点)/.test(command)
  if (!quoted && !numbers.length && !selected && !/(?:分镜|镜头|这[一二两三四五六七八九十\d]+镜)/.test(command)) return
  const promptChange = /^(?:(?:把|将)\s*)?(?:生成)?提示词\s*(?:改成|改为|换成|用)?[：:]?\s*/
  const rawDetails = separator < 0 ? '' : text.slice(separator + 1).trim()
  const masked = rawDetails.replace(/「[^」]*」|『[^』]*』|“[^”]*”|"[^"\n]*"/g,value=>'x'.repeat(value.length))
  const durations = [...masked.matchAll(/(?:^|[，,；;。])\s*(?:(?:把|将)\s*(?:本镜|这一镜|它)\s*|(?:(?:把|将)\s*)?(?:(?:视频|本镜|这一镜)的?\s*)?时长\s*)(?:改(?:成|为|到|至)?|调(?:整)?(?:成|为|到|至)?|设(?:为|成)|缩短到|延长到|为|[：:])\s*(\d+(?:\.\d+)?|[零一二两三四五六七八九十]{1,3})\s*秒(?:钟)?\s*(?=[，,；;。]|$)/g)]
  const inline = /(?:重做|重拍|重渲染|重新\s*(?:生成|制作)).{0,28}(?:成|为|到)\s*(\d+(?:\.\d+)?|[零一二两三四五六七八九十]{1,3})\s*秒(?:钟)?$/.exec(command)
  const values = [...durations, ...(inline ? [inline] : [])].map(([,value])=>/^[\d.]+$/.test(value) ? Number(value) : ordinalNumber(value))
  const distinctDurations = [...new Set(values)]
  const details = durations.reduceRight((value,match)=>
    value.slice(0,match.index) + value.slice(match.index + match[0].length),rawDetails).replace(/^[，,；;。\s]+/,'').trim()
  const direction = details.replace(promptChange,'').trim()
  if (distinctDurations.length > 1 || numbers.length > 1 || /^(?:还有|以及|和)?\s*第\s*[\d一二两三四五六七八九十]+\s*(?:镜|分镜)/.test(details) ||
      /^(?:然后|再|并|另外)\s*(?:重新)?(?:生成|重做|渲染|制作)/.test(details)) return {ambiguous:true}
  const timing = distinctDurations.length ? {seconds:distinctDurations[0]} : {}
  if (repairKind) return {number:numbers[0], ...(selected && {selected:true}), repair:{kind:repairKind}, ...timing}
  if (/^(?:别|不要|先别|不用|无需|暂不|能否|怎么|如何)/.test(direction)) return
  return {number:numbers[0], ...(selected && {selected:true}), ...timing,
    ...(direction && {direction,replacePrompt:promptChange.test(details)})}
}

export function videoBriefOptions(message, project, defaults) {
  const instruction = videoInstructions(message)
  const ratio = /(?:横屏|横版|16\s*[:：]\s*9|\blandscape\b)/i.test(instruction) ? '16:9'
    : /(?:竖屏|竖版|9\s*[:：]\s*16|\bvertical\b)/i.test(instruction) ? '9:16' : project?.ratio || defaults?.ratio || '9:16'
  const each = Number(/每(?:一)?(?:镜|段)(?:约|为|时长)?\s*(\d+)\s*秒/.exec(instruction)?.[1])
  const countText = /(?:^|[^第\d])([0-9]+|[一二两三四五六七八九十]{1,3})\s*(?:个)?(?:镜头|镜分镜|分镜|镜)(?!头编号)/.exec(instruction)?.[1]
    || /\b(\d+)\s*shots?\b/i.exec(instruction)?.[1]
  const count = /^\d+$/.test(countText || '') ? Number(countText) : countText ? namedShots('第' + countText + '镜')[0] : 0
  const whole = instruction.replace(/每(?:一)?(?:镜|段)(?:约|为|时长)?\s*\d+\s*秒/g, '')
  const secondsTotal = /(?<![\d.])(\d+(?:\.\d+)?)\s*(?:秒钟?|seconds?\b|secs?\b|s\b)/i.exec(whole)?.[1]
  const minutesTotal = /(?<![\d.])(\d+(?:\.\d+)?)\s*(?:分钟|minutes?\b|mins?\b)/i.exec(whole)?.[1]
  const total = Math.round(Number(secondsTotal) || (Number(minutesTotal) || 0) * 60)
  const rhythm = defaults?.shotSeconds
  const usual = rhythm?.length && Math.round(rhythm.reduce((sum,value)=>sum + value,0) / rhythm.length)
  const seconds = (each >= 1 && each <= 60 ? each : project?.seconds) || defaults?.seconds || usual || 5
  const shotCount = count > 0 ? count : total ? Math.ceil(total / seconds) : defaults?.shotCount
  if (each > 60 || shotCount > MAX_STORYBOARD_SHOTS) throw conflict('分镜数量或每镜时长超出工作台支持的范围。', 400)
  const timing = total && !each ? total : undefined
  return { ratio, seconds: timing && shotCount ? Math.min(60, Math.ceil(timing / shotCount)) : seconds,
    ...(count > 0 && {requestedShotCount:count}), ...(each > 0 && {requestedShotSeconds:each}),
    ...(!each && !total && !project?.shots?.length && rhythm && rhythm.length === shotCount && {shotSeconds:rhythm}),
    ...(shotCount && { shotCount }), ...(timing && { totalSeconds:timing }), direction:message, style:project?.style || '' }
}

function scopedRun(state, itemId, threadId, runId) {
  const item = state.items.find(entry => entry.id === itemId)
  const run = item?.creativeRuns?.find(row => row.id === runId && row.threadId === main(threadId))
  if (!run) throw conflict('找不到此创作任务。', 404)
  return { item, run }
}

function auditTarget(run, entry) {
  if (entry.audit?.mode === 'cut') return run.cutAudits?.[cutKey(entry.takes)]
  return savedExport(entry)
    ? run.exports?.find(file=>file.id === entry.id && file.revision === entry.revision && file.src === entry.src)
    : run.steps.find(step=>step.number === entry.number && step.versionId === entry.versionId && step.src === entry.src && hasDelivery(step))
}

function normalizedShots(shots, design, validateEffects) {
  if (!Array.isArray(shots) || !shots.length || shots.length > MAX_STORYBOARD_SHOTS) throw conflict('请提供有效的分镜。', 400)
  return shots.map((shot, index) => {
    const visual = clip(shot.visual, 4000), prompt = clip(shot.prompt, 8000) || visual
    if (!prompt || !Number.isInteger(shot.seconds) || shot.seconds < 1 || shot.seconds > 60) throw conflict(`第 ${index + 1} 镜需要画面提示词和有效时长。`, 400)
    const soundEffects = normalizeSoundEffects(shot.soundEffects,shot.seconds,{strict:validateEffects?.[index]})
    if (shot.continueFromPrevious != null && (typeof shot.continueFromPrevious !== 'boolean' || !index && shot.continueFromPrevious)) {
      throw conflict('尾帧衔接只能用于第 2 镜以后的镜头。',400)
    }
    const continuityReason = clip(shot.continuityReason,160)
    const source = shot.sourceClip
    if (source != null && (typeof source.id !== 'string' || !source.id || source.id.length > 128 ||
        !Number.isFinite(source.from) || source.from < 0 || source.from > 86_400)) {
      throw conflict('实拍选段起点无效。',400)
    }
    return { no:index + 1, shot:clip(shot.shot, 200), visual, voice:clip(shot.voice, 2000), prompt, seconds:shot.seconds,
      ...(shot.src && { src:shot.src }), ...(shot.referenceRange && { referenceRange:shot.referenceRange }),
      ...(source && {sourceClip:{id:source.id,from:source.from}}),
      ...(!source && shot.continueFromPrevious && {continueFromPrevious:true,
        ...(continuityReason && {continuityReason})}),
      ...(soundEffects.length && {soundEffects}),
      ...(design && { visualRefs:visualReferences(shot.visualRefs, design) }) }
  })
}

function referenceSummary(refs) {
  return refs.map(({ id, kind, title }) => ({ id, kind, title }))
}

export function referencesForShot(run, number) {
  const rows = run.shotReferences?.[number] ?? run.references ?? []
  const direct = new Set(run.plan?.shots?.flatMap(shot=>shot.sourceClip ? [shot.sourceClip.id] : []))
  return rows.filter(row=>row.id !== run.soundtrack?.id && row.id !== run.voiceTrack?.id &&
    (!run.voiceTrack || row.src !== run.voiceTrack.src) && !direct.has(row.id))
}

export function creativeSourceRevision(item) {
  const storyboard = projectStoryboard(item)
  return JSON.stringify([item.title, item.body, item.drafts?.script?.text, storyboard?.shots?.length ? storyboardRevision(storyboard) : null])
}

function matchesCreativeSource(item,run) {
  if (usesAuxiliaryCanvas(item,run)) return true
  if (creativeSourceRevision(item) === run.sourceRevision) return true
  const storyboard = projectStoryboard(item)
  return !storyboard?.shots?.length && [storyboardRevision(undefined),storyboardRevision(storyboard)].some(revision=>
    JSON.stringify([item.title,item.body,item.drafts?.script?.text,revision]) === run.sourceRevision)
}

const allowPreview = src => /^media-desk\/files\/[\w.-]+\.(mp4|webm|mov|m4v)$/i.test(src || '')
const voicePreview = src => /^media-desk\/files\/voice-[\da-f-]{36}\.(mp3|wav|opus|aac|flac)$/i.test(src || '')

export function numberedCreativeExports(run) {
  const versions = (run.exports || []).filter(savedExport).sort((left,right)=>right.exportedAt - left.exportedAt)
  return versions.map((file,index)=>({...file,versionNumber:file.versionNumber ?? versions.length - index}))
}

function campaignFiles(run,exportIds) {
  if (!Array.isArray(exportIds) || !exportIds.length || exportIds.length > maxCampaignVideos ||
      new Set(exportIds).size !== exportIds.length || exportIds.some(id=>!validTakeId(id))) {
    throw conflict(`请选择 1 至 ${maxCampaignVideos} 个要打包的成片版本。`,400)
  }
  const files = numberedCreativeExports(run).filter(file=>exportIds.includes(file.id)).sort((a,b)=>a.versionNumber - b.versionNumber)
  if (files.length !== exportIds.length || new Set(files.map(file=>file.versionNumber)).size !== files.length || files.some(file=>
    !Number.isSafeInteger(file.versionNumber) || file.versionNumber < 1 || file.checked === 'blocked')) {
    throw conflict('所选成片已变化或无法交付，请核对版本。')
  }
  return files
}

const campaignPackageInputsReady = run => run.stage === 'execute' && run.campaign?.poster.status === 'completed' &&
  run.output?.job?.status === 'completed' && Boolean(run.output.job.fileId)
const canPackageCampaign = run => ['waiting','packing'].includes(run.campaign?.autoPackage?.status) && campaignPackageInputsReady(run)
const automaticPackage = run => run?.mixedDelivery || run?.output?.variantPackage
const automaticPackagePending = run => ['waiting','packing'].includes(automaticPackage(run)?.status)
const publicPackage = job => ({status:job.status,error:job.error,packageKey:job.record?.key,missingSubtitles:job.record?.missingSubtitles})

function recordPlanRevision(run) {
  const {version,plan,references,shotReferences,visualReferences,footageSources,shotRoutes,scopeNumbers,nextNumbers,nextVideoOnly,shotKeys} = run
  const history = run.planHistory ||= []
  history.push({version,plan,references,shotReferences,visualReferences,footageSources,
    layout:{shotKeys:shotKeys || plan.shots.map((_,index)=>projectShotKey(undefined,index)),shotRoutes,scopeNumbers,nextNumbers,nextVideoOnly},
    recordedAt:Date.now()})
}

function legacyPlanLayout(run,plan) {
  const existing = new Map(run.plan.shots.map((_,index)=>[run.shotKeys?.[index] || projectShotKey(undefined,index),index+1]))
  const shotKeys = plan.shots.map((_,index)=>projectShotKey(undefined,index))
  const indexes = shotKeys.map(key=>existing.get(key))
  const remap = numbers=>numbers?.length ? indexes.flatMap((old,index)=>numbers.includes(old) ? [index+1] : []) : undefined
  const scopeNumbers = remap(run.scopeNumbers)
  const nextNumbers = remap(run.nextNumbers)
  if (run.scopeNumbers?.length && !scopeNumbers?.length) throw conflict('此历史版本缺少原生成范围，请先复制它到新草案。')
  return {shotKeys,scopeNumbers,nextNumbers,nextVideoOnly:run.nextVideoOnly && Boolean(nextNumbers?.length),
    shotRoutes:run.shotRoutes && Object.fromEntries(indexes.flatMap((old,index)=>run.shotRoutes[old] ? [[index+1,run.shotRoutes[old]]] : []))}
}

function planRevisionScope(item,run,canvasId) {
  const original = run.canvasId || item.videoProject?.toonflow?.canvasId
  if (original && original !== (canvasId || item.videoProject?.toonflow?.canvasId)) throw conflict('请回到分镜所在画布。')
}

export function storedPlanRevisions(run) {
  return (run.planHistory || []).filter(row=>Number.isSafeInteger(row.version) && row.version > 0 && row.plan?.shots?.length)
    .sort((a,b)=>b.version - a.version)
}

const mayRestorePlan = run => run.stage === 'plan' && !Object.values(run.visualJobs || {}).some(job=>visualPending(job) || job.status === 'unknown')

function publicAudit(audit) {
  return audit && {id:audit.id,mode:audit.mode,status:audit.status,model:audit.selection?.label,error:audit.error,
    stoppable:audit.automatic === true && !audit.dispatchedAt,automatic:audit.automatic === true,
    ...(audit.mode === 'cut' && {retryable:audit.status !== 'interrupted' || !audit.dispatchedAt})}
}

function publicRun(run, siblings) {
  const { id, threadId, turnId, status, stage, intent, version, plan, canvasId, editGroupId, error, updatedAt, references, choices, steps, model, workflowId, shotRoutes, nextNumbers, accountId } = run
  const retry = run.narrationRetry
  const voiceRetry = retry && run.narration?.some(row=>voiceJobKey(row) === voiceJobKey(retry) &&
    row.requestId === retry.requestId && row.status === retry.status) ? retry : undefined
  const preparedImages = new Map(stage === 'execute' ? (steps || []).flatMap(step=>
    (step.preparation?.result?.design || []).map(file=>[file.id,file])) : [])
  return { id, threadId, turnId, status, stage, intent, version, canvasId, editGroupId, editGroupCount:run.editGroupCount, error, updatedAt,
    ...(run.imageSetId && {imageSetId:run.imageSetId}),
    ...(run.mixedDelivery && {mixedDelivery:publicPackage(run.mixedDelivery)}),
    ...(run.output && {output:{options:run.output.options,formats:run.output.formats,
      ...(run.output.variantPackage && {variantPackage:publicPackage(run.output.variantPackage)}),error:run.output.error,job:run.output.job && {
      status:run.output.job.status,progress:run.output.job.progress,error:run.output.job.error,fileId:run.output.job.fileId,
      hasSubtitles:run.output.job.hasSubtitles,requiresEditor:run.output.job.requiresEditor,
    }}}),
    ...(plan && ['draft','needsReview','partial','failed','stopped'].includes(status) &&
      {approvalCosts:summarizeApprovalCosts(creativeApprovalCosts(run))}),
    ...(run.campaign && {campaign:{...publicCampaign(run.campaign),maxPackageVersions:maxCampaignVideos}}),
    ...(run.planHistory?.length && {planVersions:storedPlanRevisions(run).map(row=>({version:row.version,recordedAt:row.recordedAt,
      shotCount:row.plan.shots.length,seconds:row.plan.shots.reduce((sum,shot)=>sum + (Number(shot.seconds) || 0),0)})),canRestorePlan:mayRestorePlan(run)}),
    ...(run.exports?.length && {exports:numberedCreativeExports(run).map(({audit,fileCheck,visualReview,uncertainVisualAsset,deliveryPackage,registeredAsset,...file})=>({
      ...file,...(audit && {audit:publicAudit(audit)}),...(fileCheck && {fileCheck:publicCheck(fileCheck)}),
      ...(visualReview && {visualReview:publicCheck(visualReview)}),...(uncertainVisualAsset && {visualReviewUncertain:true}),
      ...(deliveryPackage && {deliveryPackage:{createdAt:deliveryPackage.createdAt,bytes:deliveryPackage.bytes,hasCover:deliveryPackage.hasCover}}),
    }))}),
    ...(run.shotComparison && {shotComparison:publicShotComparison(run,run.shotComparison,siblings)}),
    ...(run.shotComparisons?.length && {shotComparisons:run.shotComparisons.map(row=>publicShotComparison(run,row,siblings))}),
    ...(run.shotRevision && {revisionNumber:run.shotRevision.number}),
    ...(run.shotRevision?.repair && {revisionRepair:run.shotRevision.repair}),
    ...(plan && {cutAuditOptions:plannedCutAudits(run).map(row=>row.number)}),
    ...(run.cutAuditAfterDelivery && {cutAuditAfterDelivery:{label:run.cutAuditAfterDelivery.label || run.cutAuditAfterDelivery.model}}),
    ...(steps?.some(step=>step.cutAuditApproval && (step.status === 'queued' || inFlight.has(step.status) ||
      hasDelivery(step) && steps.some(left=>left.requestId === step.cutAuditApproval.leftRequestId &&
        (left.status === 'queued' || inFlight.has(left.status))))) && {cutAuditWaiting:true}),
    ...(steps?.length > 1 && {cutReviews:creativeCutPairs(run).map(pair=>{
      const [left,right] = pair
      const record = cutAuditFor(run,pair)
      const review = record && pair.every((take,i)=>!take.quality?.asset || take.quality.asset === record.audit.assets[i]) ? record : undefined
      const version = take=>take.reusedCutSource ? take.versionNumber
        : creativeShotVersions(run,steps.find(step=>step.number === take.number)).findIndex(row=>row.versionId === take.versionId) + 1
      return {left:left.number,right:right.number,versions:pair.map(version),versionIds:pair.map(take=>take.versionId),
        ...(left.reusedCutSource && {reusedSource:true}),
        audit:publicAudit(review?.audit),report:review?.audit.report,
        canRevise:Boolean(review?.audit.report?.suggestion && right.recipe?.kind !== 'footage' && !run.shotRevision &&
          steps.some(step=>step.number === right.number && hasDelivery(step)) && ['completed','partial','failed','stopped'].includes(status))}
    })}),
    ...(run.shotRevision?.source && {revisionSource:{
      versionId:run.shotRevision.source.versionId,
      usingOriginalReferences:!run.shotRevision.updatedReferences,
      ...(canEditCreativeShot(run.shotRevision.source) && allowPreview(run.shotRevision.source.src) && {previewSrc:run.shotRevision.source.src}),
    }}),
    ...(plan && { plan, model, workflowId, shotRoutes, nextNumbers, scopeNumbers:run.scopeNumbers, ...(run.nextVideoOnly && {nextVideoOnly:true}), choices,
      ...(run.shotKeys && {shotKeys:run.shotKeys}),
      references:referenceSummary((references || []).filter(row=>row.id !== run.soundtrack?.id)) }),
    ...(run.soundtrackRequested && {soundtrackRequested:true}),
    ...(run.soundtrack && {soundtrack:{id:run.soundtrack.id,title:run.soundtrack.title,kind:'audio',
      ...(run.soundtrack.duration > 0 && {duration:run.soundtrack.duration,
        previewSrc:`${run.soundtrack.src}?v=${run.soundtrack.bytes}-${run.soundtrack.modifiedAt}`})}}),
    ...(run.soundtrackError && {soundtrackError:run.soundtrackError}),
    ...(run.voiceTrack && {voiceTrack:{id:run.voiceTrack.id,title:run.voiceTrack.title,duration:run.voiceTrack.duration,
      ...(run.voiceTrack.duration > 0 && {previewSrc:`${run.voiceTrack.src}?v=${run.voiceTrack.bytes}-${run.voiceTrack.modifiedAt}`})},
      voiceTrackError:run.voiceTrackError,voiceCaptionLanguage:run.voiceCaptionLanguage || 'zh-CN'}),
    ...(run.voiceCaptions && {voiceCaptions:{status:run.voiceCaptions.status,error:run.voiceCaptions.error,
      count:run.voiceCaptions.cues?.length}}),
    ...(run.music && {music:{status:run.music.status,...(run.music.kind && {kind:run.music.kind}),direction:run.music.direction,seconds:run.music.seconds,
      model:run.music.route?.model || run.music.selection?.label || run.music.selection?.model,error:run.music.error,
      ...(run.music.result && {previewSrc:run.music.result.src}),
      hasScore:Boolean(run.music.score),
      stoppable:run.music.status === 'queued' || run.music.status === 'submitting' && !run.music.dispatchedAt}}),
    ...(run.shotReferences && {shotReferences:Object.fromEntries(Object.keys(run.shotReferences).map(number=>[number,referenceSummary(referencesForShot(run,number))]))}),
    ...(run.effectNumbers?.length && {effectNumbers:run.effectNumbers}),
    ...(accountId != null && { hasAccount:true }),
    ...(run.groupWarnings?.length && { groupWarnings:run.groupWarnings }),
    ...(run.auditAfterDelivery && {auditAfterDelivery:{label:run.auditAfterDelivery.label}}),
    ...(plan?.visualDesign && { visualImages:run.visualImages === true,
      visualSlots:(run.visualSlots || []).map(slot=>{
        const job = visualJob(run,slot.key)
        const file = slot.recipe?.file || preparedImages.get(slot.recipe?.id)
        const active = visualPending(job)
        const sameImage = job && (!job.definition || job.definition === visualDefinition(run,slot.key))
        const src = file?.src || (sameImage && job.src)
        return {key:slot.key, model:slot.model, size:slot.recipe?.expectedImage?.size,
          materialId:slot.materialId || (sameImage ? job.materialId : undefined), title:file?.title,
          pinned:Boolean(run.visualReferences && Object.hasOwn(run.visualReferences,slot.key)),
          blocksVideo:Boolean(job && job.status !== 'completed'),
          status:active ? job.status : src ? 'ready' : sameImage && job.status !== 'completed' ? job.status : slot.status,
          canGenerate:Boolean(slot.recipe?.provider && !src && !['submitting','unknown'].includes(slot.status) && (!sameImage || job.status !== 'unknown')),
          canRecheck:sameImage && job.status === 'unknown',
          error:active || file ? undefined : (sameImage && job?.error) || slot.error,
          ...(previewableImage(src) && {previewSrc:file ? src + '?v=' + file.modifiedAt + '-' + file.bytes : src}),
        }
      }) }),
    ...(run.delivery && { delivery:run.delivery, audioModel:run.audioModel, narration:(run.narration || []).map(
      ({ number, line, speaker, status, route, price, error, src }) => ({ number,line,speaker,status,route,price,error,
        ...(status === 'completed' && voicePreview(src) && {previewSrc:src}) })) }),
    ...(voiceRetry && {narrationRetry:{number:voiceRetry.number,line:voiceRetry.line,model:voiceRetry.model,
      text:voiceRetry.text,choices:voiceRetry.choices,route:voiceRetry.step.route,price:voiceRetry.step.price,error:voiceRetry.step.error,notice:voiceRetry.notice}}),
    steps:(steps || []).map(({ number, nodeId, status, requestId, taskId, versionId, src, error, previousFailure, route, routeReason, routeChoices, output, price, prerequisites, inputs, quality, visualReview, previousDelivery, audit, preparation, recipe, continuityNote }, index) =>
      ({ number, nodeId, status, requestId, taskId, versionId, error, route, routeReason, routeChoices, output, price, prerequisites,continuityNote,
        ...(status === 'completed' && versionId && allowPreview(src) && ['video','workflow'].includes(recipe?.kind) && {canTrial:true}),
        ...(recipe?.kind === 'footage' && {localFootage:{title:recipe.title,sourceDuration:recipe.sourceDuration,hasAudio:recipe.hasAudio}}),
        ...publicShotTakes(run,steps[index]),
        inputs:referenceSummary(stage === 'execute' && approvedVideoReferences(steps[index]) ||
          (inputs || []).filter(ref=>!recipe?.continuation || ref.id !== recipe.continuation.inputId)),
        continuityVersion:publicContinuityVersion(run,steps[index]), quality:publicCheck(quality), visualReview:publicCheck(visualReview),
        ...(preparation && {preparation:publicPreparation(run,steps[index])}),
        ...(previousFailure && {previousFailure}),
        ...(audit && {audit:publicAudit(audit)}),
        ...(status === 'completed' && allowPreview(src) && {previewSrc:src}),
        ...(previousDelivery && {previousDelivery:{versionId:previousDelivery.versionId, playable:canEditCreativeShot(previousDelivery),
          ...(canEditCreativeShot(previousDelivery) && allowPreview(previousDelivery.src) && {previewSrc:previousDelivery.src})}}),
      })) }
}

function publicCheck(check) {
  if (!check) return undefined
  const {asset,...detail} = check
  return {...detail,...(asset && {hasSource:true})}
}

function activeRevisionVersion(item, step, canvasId, run) {
  return step.recipe?.kind === 'workflow' ? item.workflowRuns?.findLast(row=>row.nodeId === step.nodeId && row.canvasId === canvasId && row.status === 'completed')?.requestId
    : usesAuxiliaryCanvas(item,run) ? step.versionId || step.previousDelivery?.versionId
    : getActiveVideoVersionId(item.videoProject?.shots?.[step.number - 1])
}

function statuses(run) {
  const work = [...run.steps, ...(run.narration || []), ...(run.music ? [run.music] : []), ...(run.voiceCaptions ? [run.voiceCaptions] : [])]
  if (waitingForVocal(run) && ['failed','unknown'].includes(run.music.status)) return 'needsReview'
  if (work.every(step => ['completed','excluded'].includes(step.status))) return 'completed'
  if (work.some(step => activeSteps.has(step.status))) return 'running'
  if ((!run.stop && work.some(step => step.status === 'queued')) || run.narration?.some(step=>queuedVoice(run,step)) ||
      run.voiceCaptions && queuedVoice(run,run.voiceCaptions)) return 'running'
  if (work.some(step => step.status === 'unknown')) return 'needsReview'
  if (run.stop) return 'stopped'
  return work.some(step => step.status === 'completed') ? 'partial' : 'failed'
}

export function occupiedVideoSlots(item) {
  return (item.creativeRuns || []).reduce((total,run)=>total + (run.stage === 'execute'
    ? (run.steps || []).filter(videoInFlight).length : 0),workflowChainSlots(item))
}

function occupiedPreparations(item) {
  return (item.creativeRuns || []).reduce((total,run)=>total + (run.stage === 'execute' && !run.stop
    ? run.steps.filter(step=>step.status === 'queued' && step.preparation?.status === 'preparing').length : 0),0)
}

function isBoundStep(run,step) {
  return Boolean(run.canvasId && step.nodeId && (step.bound ?? run.bound))
}

export function creativeVideoReserved(item,{index,canvasId,nodeId,requestId,includeQueuedWorkflow = false}) {
  const graph = item?.videoProject?.toonflow
  const runs = item?.creativeRuns || []
  const batchIsSubmitting = includeQueuedWorkflow && runs.some(run=>run.stage === 'execute' && (run.canvasId || graph?.canvasId) === canvasId &&
    run.steps?.some(step=>step.requestId === requestId && step.nodeId === nodeId && step.recipe?.kind === 'workflow' && step.status === 'submitting'))
  return runs.some(run=>run.stage === 'execute' && run.steps?.some(step=>{
    const workflow = step.recipe?.kind === 'workflow'
    const targetNode = step.nodeId || (workflow && graph?.workflowShotNodes?.[JSON.stringify([run.id,step.number])])
    const queued = includeQueuedWorkflow && !batchIsSubmitting && workflow && targetNode && !run.stop && step.status === 'queued'
    return step.requestId !== requestId && (videoInFlight(step) || queued) &&
      (index != null && !usesAuxiliaryCanvas(item,run) && ['video','footage'].includes(step.recipe?.kind) && step.number === index + 1 ||
        nodeId && targetNode === nodeId && (run.canvasId || graph?.canvasId) === canvasId)
  }))
}

function nodeHasJob(item,run,step) {
  const graph = item.videoProject?.toonflow
  const canvasId = run.canvasId || graph?.canvasId
  const native = !usesAuxiliaryCanvas(item,run) && ['video','footage'].includes(step.recipe?.kind)
  const nodeId = step.nodeId || (native && graph?.shots?.[step.number - 1])
  if (workflowChainReserved(item,{canvasId,nodeId,requestId:step.requestId})) return true
  const job = native && getShotVideoTask(item.videoProject?.shots?.[step.number - 1])
  if (job && job.requestId !== step.requestId && outstandingVideo.has(job.status)) return true
  if (nodeId && item.workflowRuns?.some(job=>job.requestId !== step.requestId && job.canvasId === canvasId &&
      job.nodeId === nodeId && outstandingWorkflow.has(job.status))) return true
  return creativeVideoReserved(item,{index:native ? step.number - 1 : undefined,canvasId,nodeId,requestId:step.requestId})
}

function submissionLockPath(store,key,step) {
  const id = createHash('sha256').update(JSON.stringify([key.itemId,key.runId,step.number,step.requestId])).digest('hex')
  return join(store.root,'creative-video-locks',id)
}

async function lockSubmission(store,key,step) {
  await mkdir(join(store.root,'creative-video-locks'),{recursive:true,mode:0o700})
  let compromised = false
  try {
    const release = await lockfile.lock(submissionLockPath(store,key,step),{...submissionLockOptions,onCompromised:()=>{compromised = true}})
    return {release, ensure:()=>{
      if (compromised) throw new Error('原任务提交锁已失效，请先核对任务状态。')
    }}
  } catch (error) {
    if (error.code !== 'ELOCKED') throw error
  }
}

export function creativeShotVersions(run,step) {
  if (!step) return []
  const revision = run.shotRevision?.number === step.number ? run.shotRevision.step : undefined
  return [...new Map([...(run.shotTakeHistory?.[step.number] || []),revision?.previousDelivery,step.previousDelivery,revision,step]
    .filter(take=>take && hasDelivery(take)).map(take=>[take.versionId,take])).values()]
}

export function continuationSource(run,step) {
  const continuation = step.recipe?.continuation
  if (!continuation) return
  if (continuation.source) return continuation.source
  const source = run.steps.find(row=>row.number === continuation.number)
  return step.continuationRequestId && (creativeShotVersions(run,source).find(row=>row.requestId === step.continuationRequestId)
    || (source?.requestId === step.continuationRequestId ? source : undefined))
}

function publicContinuityVersion(run,step) {
  const continuity = step.recipe?.continuation
  if (!continuity) return
  if (continuity.source?.version) return continuity.source.version
  const sourceVersion = step.preparation?.result?.tailSource?.versionId ?? continuationSource(run,step)?.versionId
  const precedingStep = run.steps.find(row=>row.number === continuity.number)
  return creativeShotVersions(run,precedingStep).findIndex(row=>row.versionId === sourceVersion) + 1 || undefined
}

function publicPreparation(run,step) {
  const state = step.preparation.status
  if (step.status !== 'queued' || !step.recipe?.continuation) return state
  if (state === 'queued' && step.continuationRequestId && !continuationSource(run,step)?.src) return 'waitingForShot'
  if (state === 'ready' && !isBoundStep(run,step)) return 'waitingForCanvas'
  return state
}
function automaticTake(run,step) {
  return creativeShotVersions(run,step).findLast(take=>!take.comparisonOnly && canEditCreativeShot(take) && take.quality?.status !== 'unavailable')
}

function deliveryCandidate(run,step) {
  const pin = run.deliveryTakes?.[step.number]
  return pin ? creativeShotTake(run,step,pin) : automaticTake(run,step)
}

export const creativeDeliveredShots = run => run.steps.flatMap(step => {
  const take = deliveryCandidate(run,step)
  return take && canEditCreativeShot(take) && (!run.deliveryTakes?.[step.number] || take.quality?.status !== 'unavailable') ? [take] : []
})

export function publicShotTakes(run,step) {
  const versions = creativeShotVersions(run,step)
  const pinned = run.deliveryTakes?.[step.number]
  if (!versions.length && !pinned) return {}
  const desired = deliveryCandidate(run,step)?.versionId
  const applied = run.editGroupTakes?.[step.number]
  return {
    takes:versions.map((take,index)=>{
      const playable = canEditCreativeShot(take) && allowPreview(take.src)
      return {id:take.versionId,version:index + 1,playable,duration:take.quality?.duration || take.output?.duration,
        ...(playable && {src:take.src}),...(take.quality?.issues?.[0] && {issue:take.quality.issues[0]})}
    }),
    takeSelection:{pinned,desired,applied},
  }
}

function deliveryPlanForTake(run,take) {
  if (take.deliveryPlan) return take.deliveryPlan
  const numbered = run.shotRevision?.number === take.number ? run.shotRevision.shot : run.plan.shots[take.number - 1]
  if (run.steps.find(step=>step.number === take.number) === take) return numbered
  const seconds = take.output?.duration ?? take.recipe?.duration
  return numbered && Number.isSafeInteger(seconds) && seconds > 0 ? {...numbered,seconds} : numbered
}

export function creativeDeliveryShotPlan(run,number) {
  const step = run.steps.find(row=>row.number === number)
  const take = step && deliveryCandidate(run,step)
  return take ? deliveryPlanForTake(run,take) : run.plan.shots[number - 1]
}

export function creativeCutPairs(run) {
  const takes = creativeDeliveredShots(run)
  const byNumber = new Map(takes.map(take=>[take.number,take]))
  return takes.flatMap(right=>{
    const left = byNumber.get(right.number - 1) || reusedCutSource(right)
    return left ? [[left,right]] : []
  })
}

function reusedCutSource(right) {
  const prior = right.recipe?.continuation
  const source = prior?.source
  if (!source?.asset || !source.versionId || !source.src || prior.number !== right.number - 1) return
  return {number:prior.number,versionId:source.versionId,versionNumber:source.version,src:source.src,status:'completed',
    quality:{asset:source.asset},reusedCutSource:true}
}

const cutTakeKey = take => [take.number,take.versionId,take.src]
const cutKey = takes => createHash('sha256').update(JSON.stringify(takes)).digest('hex')

function cutAuditFor(run,pair) {
  return run.cutAudits?.[cutKey(pair.map(cutTakeKey))]
}

export function plannedCutAudits(run) {
  if (!run.plan?.shots || !run.steps || run.shotRevision || run.nextVideoOnly ||
    !(run.stage === 'plan' || ['draft','partial','failed','needsReview','stopped'].includes(run.status))) return []
  const selected = run.nextNumbers?.length ? run.nextNumbers : run.scopeNumbers
  const planned = new Map(run.steps.filter(step=>editableSteps.has(step.status) && step.recipe && !step.error &&
    (!selected?.length || selected.includes(step.number))).map(step=>[step.number,step]))
  const finished = new Map(creativeDeliveredShots(run).map(take=>[take.number,take]))
  return run.plan.shots.flatMap((shot,index)=>{
    const number = index + 1
    if (!index || !shot.continueFromPrevious || !planned.has(number)) return []
    const right = planned.get(number)
    const source = finished.get(index) || reusedCutSource(right)
    if (planned.has(index)) return [{number}]
    if (!source) return []
    const reused = right.recipe.continuation?.source
    const sourceAsset = source.quality?.asset || (reused?.versionId === source.versionId && reused.src === source.src ? reused.asset : undefined)
    return sourceAsset ? [{number,source:cutTakeKey(source),sourceAsset}] : []
  })
}

function approvalSelection(run) {
  const selected = run.shotRevision ? [run.shotRevision.number] : run.nextNumbers || (run.steps || []).map(step=>step.number)
  const numbers = new Set(selected)
  const eligible = step => numbers.has(step.number) && (editableSteps.has(step.status) || step.status === 'paused')
  const eligibleVoice = step => !run.shotRevision && !run.nextVideoOnly && eligible(step)
  return {selected,eligible,eligibleVoice}
}

export function creativeApprovalCosts(run) {
  const {eligible,eligibleVoice} = approvalSelection(run)
  return creativeApprovalCostRows(run,(run.steps || []).filter(eligible),(run.narration || []).filter(eligibleVoice),
    run.cutAuditAfterDelivery ? plannedCutAudits(run) : [])
}

function queueApprovedCutAudits(run) {
  if (run.stop || !run.steps.some(step=>step.cutAuditApproval)) return
  for (const pair of creativeCutPairs(run)) {
    const [left,right] = pair
    const approval = right.cutAuditApproval
    if (!approval) continue
    const leftMatches = approval.source ? left.versionId === approval.source[1] && left.src === approval.source[2] : left.requestId === approval.leftRequestId
    if (!leftMatches) continue
    const takes = pair.map(cutTakeKey)
    const assets = [left.quality?.asset || approval.sourceAsset,right.quality?.asset]
    const changed = approval.sourceAsset && approval.sourceAsset !== assets[0]
    const ready = assets.every(Boolean) && !changed
    const audit = {id:randomUUID(),mode:'cut',selection:approval.selection,assets,automatic:true,status:ready ? 'queued' : 'failed',
      ...(!ready && {error:changed ? '已确认的前镜文件已变化，请重新发起衔接复核。' : '衔接镜头文件暂不可检查。'})}
    const entries = run.cutAudits ||= {}
    entries[cutKey(takes)] ??= {number:right.number,takes,audit}
    delete right.cutAuditApproval
  }
}

export function creativeShotTake(run,step,versionId) {
  if (!versionId) return step && hasDelivery(step) ? step : undefined
  return creativeShotVersions(run,step).find(take=>take.versionId === versionId)
}
function editGroupRevision(run,delivered = creativeDeliveredShots(run)) {
  const numbers = new Set(delivered.map(step=>step.number))
  return JSON.stringify([
  delivered.map(step => [step.number,step.versionId,step.quality?.asset]),
  (run.narration || []).filter(step => numbers.has(step.number) && step.status === 'completed' && step.src).map(step => [step.number,step.requestId]),
  run.delivery?.subtitles === true,
  ...(run.soundtrack ? [[run.soundtrack.id,run.soundtrack.bytes,run.soundtrack.modifiedAt]] : []),
  ...(run.voiceTrack ? [['voice',run.voiceTrack.id,run.voiceTrack.bytes,run.voiceTrack.modifiedAt]] : []),
  ...(run.voiceCaptions?.status === 'completed' ? [['voice-captions',run.voiceCaptions.requestId]] : []),
  ...(run.deliveryTakes && Object.keys(run.deliveryTakes).length ? [run.deliveryTakes] : []),
  ...delivered.filter(step=>run.effectNumbers?.includes(step.number)).map(step=>
    [step.number,creativeDeliveryShotPlan(run,step.number)?.soundEffects]),
  ])
}
export const usesRecordedCaptions = run => Boolean(run?.voiceTrack && (run.delivery?.subtitles || run.output?.options?.subtitleMode === 'sidecar'))
const needsCaptionedExport = run => {
  const job = run.output?.job
  return run.voiceCaptions?.status === 'completed' && ['reading','queued','failed','completed'].includes(job?.status) &&
    !job.sourceRevision?.includes('["voice-captions",')
}

export function automaticVideoDeliverySource(item,run) {
  const canvasId = run.canvasId || item.videoProject?.toonflow?.canvasId
  if (!run.output || run.stage !== 'execute' || run.status !== 'completed' ||
      usesRecordedCaptions(run) && run.voiceCaptions?.status !== 'completed' ||
      run.stop && !run.voiceCaptions?.resumeAfterStop && !run.campaign?.autoPackage && !automaticPackage(run) || !canvasId ||
      !run.editGroupId || !run.editGroupRevision || run.groupWarnings?.length || run.steps.some(step=>step.status !== 'completed')) return
  const delivered = creativeDeliveredShots(run)
  if (!delivered.length || delivered.length !== run.plan.shots.length ||
      !delivered.every(step=>run.editGroupTakes?.[step.number] === step.versionId) ||
      run.editGroupRevision !== editGroupRevision(run)) return
  return {canvasId,groupId:run.editGroupId,revision:run.editGroupRevision}
}

export const needsEditGroup = (run,item = {}) => {
  if (run.comparisonParentId || waitingForVocal(run)) return false
  const delivered = creativeDeliveredShots(run)
  if (!delivered.length) return false
  if (!run.editGroupId || needsCaptionedExport(run)) return true
  if (run.editGroupRevision) return run.editGroupRevision !== editGroupRevision(run,delivered) ||
    (run.editGroupRetryAt != null && run.editGroupRetryAt <= Date.now()) ||
    Boolean(run.output?.groupPendingCompletion && !run.output.job && automaticVideoDeliverySource(item,run))
  return run.editGroupCount !== delivered.length ||
    Boolean(run.deliveryTakes && delivered.some(step=>run.editGroupTakes?.[step.number] !== step.versionId)) ||
    Boolean(run.delivery?.subtitles || run.soundtrack || run.voiceTrack || run.narration?.some(step=>step.src))
}

const comparisonPending = step => step && ['queued','submitting','generating','unknown'].includes(step.status)
const comparisonStep = (runs,id,number) => runs?.find(row=>row.id === id)?.steps.find(step=>step.number === number)
const comparisonQuote = step => [step.route,step.recipe,step.price,step.prerequisites,step.inputs,step.output,step.error]
const comparisonRevision = comparison => comparison.version ?? 1
const nextComparison = (comparison,patch) => ({...comparison,version:comparisonRevision(comparison) + 1,...patch})
const sameComparisonRoute = (left,right) => left?.kind === right?.kind && left?.id === right?.id
const validComparisonRoute = route => route && ['video','workflow'].includes(route.kind) &&
  typeof route.id === 'string' && route.id.length > 0 && route.id.length <= 200
const comparisonOptions = variants => [...new Map(variants.flatMap(({step})=>
  (step?.routeChoices || []).map(route=>[route.kind + '/' + route.id,route]))).values()]
const comparisonPreview = ({draft,route,step,recommendation}) => ({id:draft.id,route,step,recommendation})
const comparisonFamily = route => route.kind + '/' + (typeof route.family === 'string' && route.family || route.id).toLowerCase()

function compatibleComparisonPair(comparison,choice,other) {
  if (sameComparisonRoute(choice,other)) return false
  if (!comparison.automatic) return true
  const {preference} = comparison
  return comparisonFamily(choice) !== comparisonFamily(other) &&
    (!preference || (preference === 'mixed' ? choice.kind !== other.kind : choice.kind === preference && other.kind === preference))
}

function alternativesForComparison(comparison,variantId) {
  const options = comparisonOptions(comparison.variants)
  const other = comparison.variants.find(variant=>variant.id !== variantId).route
  const checked = options.find(option=>sameComparisonRoute(other,option)) || other
  return options.filter(option=>!option.reason && compatibleComparisonPair(comparison,option,checked))
}

function validateComparisonReviews(comparison,reviews) {
  const blocked = reviews.find(({step})=>!step.recipe || step.error)
  if (blocked) throw conflict(blocked.step.error || '试拍线路暂不可用。')
  const options = comparisonOptions(reviews)
  const [left,right] = reviews.map(({route})=>options.find(option=>sameComparisonRoute(route,option)) || route)
  if (!compatibleComparisonPair(comparison,left,right)) throw conflict('试拍线路配置已变化，请重新选择两条线路。')
}

function recommendedComparisonRoutes(choices,source,preference) {
  const original = source.recipe.kind === 'video' ? {kind:'video',id:source.recipe.provider}
    : {kind:'workflow',id:source.recipe.workflowId}
  const recommendation = route => sameComparisonRoute(route,original) ? 'original' : route.preferred ? 'preferred' : 'compatible'
  const rank = {original:0,preferred:1,compatible:2}
  const pool = (choices || []).filter(route=>validComparisonRoute(route) && !route.reason &&
    (!preference || preference === 'mixed' || route.kind === preference))
    .sort((a,b)=>rank[recommendation(a)] - rank[recommendation(b)])
  const [first] = pool
  if (!first) return []
  const second = pool.find(route=>compatibleComparisonPair({automatic:true,preference},route,first))
  return second ? [first,second].map(({kind,id,...candidate})=>({route:{kind,id},recommendation:recommendation({kind,id,...candidate})})) : []
}

export function shotComparisonScope(run,number,versionId) {
  const step = run.steps.find(row=>row.number === number)
  const source = creativeShotTake(run,step,versionId)
  return JSON.stringify([run.canvasId,run.stage,run.status,run.sourceRevision,run.plan,run.steps.some(comparisonPending),
    run.shotRevision?.number,run.shotComparison?.id,run.shotComparison?.version,run.shotComparison?.approved,
    step?.versionId,source?.versionId,source?.src,source?.recipe,source?.output,source?.preparation?.result])
}

function publicShotComparison(run,comparison,siblings) {
  const {id,number,variants,approved,error} = comparison
  const step = run.steps.find(row=>row.number === number)
  const takes = step ? publicShotTakes(run,step).takes || [] : []
  const previews = !approved && variants.map(variant=>variant.step)
  return {id,version:comparisonRevision(comparison),number,approved,error,...(previews && {costs:summarizeApprovalCosts(creativeApprovalCostRows(run,previews,[],[])),
    prompt:previews.find(row=>row.recipe)?.recipe.prompt, inputs:referenceSummary(previews.find(row=>row.recipe)?.inputs || [])}),
    variants:variants.map(variant=>{
    const result = approved ? comparisonStep(siblings,variant.id,number) : variant.step
    return {id:variant.id,route:result?.route || variant.route.id,choice:variant.route,recommendation:variant.recommendation,
      ...(!approved && {choices:alternativesForComparison(comparison,variant.id).map(({kind,id,label})=>({kind,id,label}))}),
      price:result?.price,status:result?.status || 'queued',
      prerequisites:result?.prerequisites,output:result?.output,error:result?.error,
      ...(result?.versionId && {take:takes.find(take=>take.id === result.versionId)})}
  })}
}

export function briefBatchNeedsCanvas(run) {
  return Boolean((run.briefBatchApprovalId || run.output) && run.stage === 'execute' &&
    (!run.stop && run.steps.some(step=>step.status === 'queued' && !isBoundStep(run,step)) || needsEditGroup(run)))
}

export class CreativeRuns {
  constructor({ store, preview, previewNarration, bind, execute, prepareInputs, reconcile, assemble, assemblyTarget, refresh, canRecover, narrate, recoverNarration, inspectVideo, reviewVideo,
    reviewExport, reviewCut, videoAsset, composeMusic, vocalAdapter, prepareVisualAsset, generateVisualAsset, recoverVisualAsset, historicalPrompt, campaignTools, imageSets, transcribeVoiceTrack }) {
    Object.assign(this, { store, preview, previewNarration, bind, execute, prepareInputs, reconcile, assemble, assemblyTarget, refresh, canRecover, narrate, recoverNarration, inspectVideo,
      reviewVideo, reviewExport, reviewCut, videoAsset, composeMusic, vocalAdapter, prepareVisualAsset, generateVisualAsset, recoverVisualAsset, historicalPrompt, campaignTools, imageSets, transcribeVoiceTrack })
    this.projectWorkers = new Map()
    this.projectScheduling = new Set()
    this.reservationPasses = new Map()
    this.statusWorkers = new Map()
    this.bindingWorkers = new Map()
    this.voiceWorkers = new Map()
    this.musicWorkers = new Map()
    this.visualWorkers = new Map()
    this.campaignWorkers = new Map()
    this.campaignDeliveryWorkers = new Map()
    this.automaticPackageWorkers = new Map()
    this.groupWorkers = new Map()
    this.videoChecks = new Map()
    this.auditWorkers = new Map()
    this.packageWorkers = new Map()
    this.closed = false
  }

  list(item, threadId, linkedAuditRuns = new Set()) {
    const tasks = item?.creativeRuns || []
    const runs = tasks.filter(run => !run.comparisonParentId && run.threadId === main(threadId))
    return runs.filter((run,index)=>index >= runs.length - 15 || linkedAuditRuns.has(run.id)).map(run=>publicRun(run,tasks))
  }

  async readPlanVersion({itemId,threadId,runId,canvasId,planVersion}) {
    const {item,run} = scopedRun(await this.store.read(),itemId,threadId,runId)
    planRevisionScope(item,run,canvasId)
    const revision = storedPlanRevisions(run).find(row=>row.version === planVersion)
    if (!revision) throw conflict('找不到此分镜版本。',404)
    const visualSources = [...itemMaterials(item),...(revision.references || [])]
    return {version:revision.version,plan:revision.plan,recordedAt:revision.recordedAt,
      references:referenceSummary(revision.references || []),
      shotReferences:Object.fromEntries(Object.entries(revision.shotReferences || {}).map(([number,rows])=>[number,referenceSummary(rows)])),
      visualReferences:Object.fromEntries(Object.entries(revision.visualReferences || {}).map(([key,id])=>[key,
        {title:visualSources.find(row=>row.id === id)?.title}]))}
  }

  async readExportPackage({itemId,threadId,runId,exportId,packageKey}) {
    const {run} = scopedRun(await this.store.read(),itemId,threadId,runId)
    const file = numberedCreativeExports(run).find(row=>row.id === exportId)
    if (packageKey != null && file?.deliveryPackage?.key !== packageKey) throw conflict('交付包版本已更新，请刷新交付记录。')
    const path = await deliveryPackagePath(this.store,file?.deliveryPackage)
    if (!path) throw conflict('交付包暂不可读取，请在原任务卡重新打包。',404)
    return {path,title:run.plan.title,version:file.versionNumber}
  }

  async packageExport(key,run,file,onPackage) {
    const job = JSON.stringify([key.itemId,run.id,file.id,file.src,file.revision,file.versionNumber,file.subtitle?.sha256])
    if (!this.packageWorkers.has(job)) {
      const work = buildDeliveryPackage(this.store,key.itemId,run,file).finally(()=>this.packageWorkers.delete(job))
      this.packageWorkers.set(job,work)
    }
    const record = await this.packageWorkers.get(job)
    if (record.asset !== await creativeShotAsset(this.store,file)) throw conflict('导出文件已变化，请重试打包。')
    return this.change(key,null,(current,_item,state)=>{
      const target = auditTarget(current,file)
      if (!target || run.plan.title !== current.plan.title || !sameExportSubtitle(file.subtitle,target.subtitle) ||
          numberedCreativeExports(current).find(row=>row.id === file.id)?.versionNumber !== file.versionNumber) {
        throw conflict('导出版本已变化，请查看最新记录。')
      }
      target.deliveryPackage = record
      onPackage?.(state,record)
    })
  }

  async readCampaignPackage({itemId,threadId,runId,packageKey}) {
    const {run} = scopedRun(await this.store.read(),itemId,threadId,runId)
    const record = run.campaign?.packages?.find(row=>row.key === packageKey)
    const path = await deliveryPackagePath(this.store,record)
    if (!path) throw conflict('品牌交付包暂不可读取，请从原任务重新打包。',404)
    return {path,title:run.plan.title}
  }

  async readAutomaticPackage({itemId,threadId,runId,packageKey},kind) {
    const {run} = scopedRun(await this.store.read(),itemId,threadId,runId)
    const record = (kind === 'mixed' ? run.mixedDelivery : run.output?.variantPackage)?.record
    const path = record?.key === packageKey && await deliveryPackagePath(this.store,record)
    if (!path) throw conflict('原交付包暂不可读取，请在原任务卡重新打包。',404)
    return {path,title:record.title}
  }

  async packageCampaign(key,run,exportIds,signal,onPackage,{useCampaignFormats=false} = {}) {
    signal?.throwIfAborted()
    const files = campaignFiles(run,exportIds)
    const formats = useCampaignFormats ? run.campaign.autoPackage?.videoFormats : undefined
    const source = campaignDeliverySource(run,files,formats)
    const job = JSON.stringify([key.itemId,run.id,'campaign',source.identity])
    let work = this.packageWorkers.get(job)
    if (!work) {
      const controller = new AbortController()
      work = {controller,waiters:0}
      work.promise = buildCampaignDeliveryPackage(this.store,key.itemId,run,files,controller.signal,formats).finally(()=>{
        work.finished = true
        if (this.packageWorkers.get(job) === work) this.packageWorkers.delete(job)
      })
      this.packageWorkers.set(job,work)
    }
    work.waiters++
    let record, abort
    try {
      const cancelled = signal && new Promise((_resolve,reject)=>{
        abort = ()=>reject(signal.reason)
        signal.addEventListener('abort',abort,{once:true})
      })
      record = await (cancelled ? Promise.race([work.promise,cancelled]) : work.promise)
    } finally {
      if (abort) signal.removeEventListener('abort',abort)
      if (!--work.waiters && !work.finished) {
        this.packageWorkers.delete(job)
        work.controller.abort(signal?.reason)
      }
    }
    signal?.throwIfAborted()
    return this.change(key,null,(current,_item,state)=>{
      signal?.throwIfAborted()
      const currentFormats = useCampaignFormats ? current.campaign.autoPackage?.videoFormats : undefined
      const currentSource = campaignDeliverySource(current,campaignFiles(current,exportIds),currentFormats)
      if (record.identity !== currentSource.identity) throw conflict('海报、文案或所选导出版本已变化，请核对后重试打包。')
      const packages = current.campaign.packages ||= []
      const previous = packages.findIndex(row=>row.key === record.key)
      if (previous >= 0) packages.splice(previous,1,record)
      else packages.push(record)
      onPackage?.(state,record,current)
    })
  }

  async restorePlanVersion(key,item,run,{canvasId,connectionId,planVersion},onReview) {
    planRevisionScope(item,run,canvasId)
    if (!mayRestorePlan(run)) throw conflict('分镜已提交，或有参考图正在生成或待核对。当前可以查看历史分镜。')
    if (!matchesCreativeSource(item,run)) throw conflict('项目脚本或分镜已更新，请核对现有内容后再恢复。')
    const revision = storedPlanRevisions(run).find(row=>row.version === planVersion)
    if (!revision) throw conflict('找不到此分镜版本。',404)
    if (revision.plan.ratio !== run.plan.ratio) {
      throw conflict('历史分镜缺少可恢复的镜头对应记录，或画幅已变化。')
    }
    const draft = {...run,plan:snapshot(revision.plan),canvasId:run.canvasId || canvasId || item.videoProject?.toonflow?.canvasId,
      connectionId:connectionId || run.connectionId,steps:[],narration:[],footageSources:revision.footageSources}
    const oldKeys = run.shotKeys || run.plan.shots.map((_,index)=>projectShotKey(undefined,index))
    const layout = revision.layout || legacyPlanLayout(run,revision.plan)
    if (JSON.stringify(layout.shotKeys) !== JSON.stringify(oldKeys)) {
      for (const name of ['shotKeys','shotRoutes','scopeNumbers','nextNumbers','nextVideoOnly']) draft[name] = layout[name]
    }
    if (Object.hasOwn(revision,'references')) {
      const isGeneratorReference = row=>row.id !== run.soundtrack?.id && row.id !== run.voiceTrack?.id &&
        (!run.voiceTrack || row.src !== run.voiceTrack.src)
      draft.references = (revision.references || []).filter(isGeneratorReference)
      draft.shotReferences = revision.shotReferences && Object.fromEntries(Object.entries(revision.shotReferences)
        .map(([number,rows])=>[number,rows.filter(isGeneratorReference)]))
      draft.visualReferences = revision.visualReferences
    }
    draft.visualJobs = Object.fromEntries(Object.entries(run.visualJobs || {}).filter(([key,job])=>
      draft.plan.visualDesign?.assets.some(asset=>asset.key === key) && job.definition === visualDefinition(draft,key) &&
      draft.visualReferences?.[key] === run.visualReferences?.[key]))
    const reviewed = await this.review(item,draft)
    return this.change(key,run.version,(current,target,state)=>{
      planRevisionScope(target,current,canvasId)
      if (!matchesCreativeSource(target,current)) throw conflict('项目脚本或分镜已更新，请核对现有内容后再恢复。')
      const revisionValues = row=>[row.plan,row.references,row.shotReferences,row.visualReferences,row.footageSources,row.shotKeys,row.shotRoutes,row.scopeNumbers,row.nextNumbers]
      if (JSON.stringify(revisionValues(current)) !== JSON.stringify(revisionValues(reviewed))) recordPlanRevision(current)
      Object.assign(current,{...reviewed,status:'draft',stop:false,error:undefined,planHistory:current.planHistory})
      onReview?.(state)
    })
  }

  checkPlanStructure(item,run,canvasId) {
    planRevisionScope(item,run,canvasId)
    if (!mayRestorePlan(run) || !['draft','needsReview'].includes(run.status)) throw conflict('请在待确认的分镜草案中调整顺序。')
    if (run.plan.musicVideo) throw conflict('这份分镜按歌曲切点编排，请先调整音乐分镜。')
    if (run.imageSetId) throw conflict('这份分镜已和一批图片绑定，请从原方案调整图像分镜。')
    if (!matchesCreativeSource(item,run)) throw conflict('项目脚本或分镜已更新，请从最新内容打开草案。')
  }

  async editPlanStructure({itemId,threadId,runId,version,order,freshShot,canvasId,connectionId},{signal,onReview} = {}) {
    const key = {itemId,threadId,runId}
    const {item,run} = scopedRun(await this.store.read(),itemId,threadId,runId)
    if (version !== run.version) throw conflict('分镜草案已更新，请按最新镜号操作。')
    this.checkPlanStructure(item,run,canvasId)
    const {shots,removedContinuity,...layout} = revisedStoryboard(run,order,freshShot)
    const reviewedShots = freshShot ? normalizedShots(shots,run.plan.visualDesign).map((row,index)=>order[index] ? shots[index] : row) : shots
    const {voiceDirections:_voices,...plan} = run.plan
    const voices = dialogueVoices(reviewedShots,run.plan.voiceDirections)
    const preview = await this.review(item,{...run,...layout,plan:{...plan,shots:reviewedShots,...(voices.length && {voiceDirections:voices})},
      steps:[],narration:[],canvasId:run.canvasId || canvasId || item.videoProject?.toonflow?.canvasId,connectionId:connectionId || run.connectionId})
    signal?.throwIfAborted()
    return this.change(key,version,(current,target,state)=>{
      signal?.throwIfAborted()
      this.checkPlanStructure(target,current,canvasId)
      recordPlanRevision(current)
      Object.assign(current,{...preview,status:'draft',stop:false,error:undefined,planHistory:current.planHistory})
      onReview?.(state,{removedContinuity,outsideSelection:Boolean(freshShot && (preview.scopeNumbers || preview.nextNumbers)?.length)})
    })
  }

  async create({itemId,threadId,turnId,...draft},{onSave} = {}) {
    const state = await this.store.read()
    const item = state.items.find(row => row.id === itemId)
    if (!item) throw conflict('找不到创作项目。', 404)
    const existing = item.creativeRuns?.find(run => run.turnId === turnId && run.threadId === main(threadId))
    if (existing && !onSave) return publicRun(existing)
    const reviewed = existing || await this.prepareDraft(item,{...draft,threadId,turnId})
    return this.store.mutate('保存视频创作草案', current => {
      const target = current.items.find(row => row.id === itemId)
      if (!target) throw conflict('项目已关闭或移除。', 404)
      const list = target.creativeRuns ||= []
      const prior = list.find(run => run.turnId === turnId && run.threadId === main(threadId))
      if (!prior) list.push(reviewed)
      const run = prior || reviewed
      onSave?.(current,run)
      return publicRun(run,item.creativeRuns)
    }, { undoable:false })
  }

  async prepareDraft(item,{threadId,turnId,intent,message,deliveryMessage = message,plan,references,model,audioModel,workflowId,shotRoutes,scopeNumbers,nextNumbers,accountId,
    canvasId,connectionId,sourceRevision,deliveryDefaults,soundtrack,soundtrackRequested = creativeSoundtrackIntent(message) === 'select',
    voiceTrack,musicDirection,musicSelection,inheritShotReferences,campaign,vocal,outputOptions,outputFormats,dramaRevision}) {
    const design = visualDesign(plan.visualDesign)
    const shots = normalizedShots(plan.shots,design)
    const voices = dialogueVoices(shots,plan.voiceDirections)
    const existingFootage = (item.videoProject?.shots || []).flatMap(shot=>shot.sourceMedia ? [shot.sourceMedia] : [])
    const footageIds = new Set(shots.flatMap(shot=>shot.sourceClip ? [shot.sourceClip.id] : []))
    const footageSources = [...new Map([...existingFootage,...references].filter(row=>footageIds.has(row.id) && isProjectFootage(row,item))
      .map(row=>[row.id,row])).values()]
    if (footageSources.length !== footageIds.size) throw conflict('请引用已导入当前项目的本地视频。',400)
    references = references.filter(row=>!footageIds.has(row.id) && row.id !== voiceTrack?.id)
    const visualMaterials = new Map(references.filter(row=>['image','video'].includes(row.kind)).map(row=>[row.id,row]))
    const audioMaterials = new Map(references.filter(row=>row.kind === 'audio' && row.id !== soundtrack?.id).map(row=>[row.id,row]))
    const visualReferences = Object.fromEntries((design?.assets || []).flatMap(({key})=>{
      const id = plan.visualBindings?.[key]
      const material = visualMaterials.get(id)
      return material?.kind === 'image' && projectMaterialFile(this.store,material.src) ? [[key,id]] : []
    }))
    const shotReferences = {}
    for (const {no} of shots) {
      const ids = plan.materialBindings?.[no]
      const audioIds = plan.audioBindings?.[no]
      const saved = inheritShotReferences && item.videoProject?.shots?.[no - 1]?.referenceMaterials
      if (!Array.isArray(ids) && !Array.isArray(audioIds)) {
        if (Array.isArray(saved)) shotReferences[no] = saved.filter(row=>row.id !== soundtrack?.id && row.id !== voiceTrack?.id)
        continue
      }
      const visual = Array.isArray(ids) ? [...new Set(ids)].map(id=>visualMaterials.get(id)).filter(Boolean)
        : Array.isArray(saved) ? saved.filter(row=>['image','video'].includes(row.kind)) : [...visualMaterials.values()]
      const audio = Array.isArray(audioIds) ? [...new Set(audioIds)].map(id=>audioMaterials.get(id)).filter(Boolean)
        : !Array.isArray(ids) && Array.isArray(saved) ? saved.filter(row=>row.kind === 'audio' && row.id !== soundtrack?.id && row.id !== voiceTrack?.id) : [...audioMaterials.values()]
      shotReferences[no] = [...visual,...audio]
    }
    const narrationReason = clip(plan.narrationReason,160)
    const hasLyricCaptions = plan.musicVideo?.captions?.length || plan.musicVideo?.lyricAlignment || plan.musicVideo?.authoredLyrics || vocal
    const requestedDelivery = creativeDeliveryOptions(plan.musicVideo ? musicVideoRequestText(message) : deliveryMessage,
      hasLyricCaptions || outputOptions?.subtitleMode === 'sidecar' ? {...deliveryDefaults,subtitles:true} : deliveryDefaults)
    const delivery = voiceTrack ? {...requestedDelivery,narration:false,subtitles:requestedDelivery.subtitles || Boolean(outputOptions?.subtitleMode === 'sidecar')}
      : plan.musicVideo ? {...requestedDelivery,narration:false} :
      narrationReason && deliveryDefaults?.narration == null ? creativeDeliveryOptions(deliveryMessage,{...deliveryDefaults,narration:true}) : requestedDelivery
    const suggestedNarration = delivery.narration && !requestedDelivery.narration
    const draft = {
      id:randomUUID(), turnId, threadId:main(threadId), intent, message, status:'draft', stage:'plan', version:1,
      ...(dramaRevision && {dramaRevision}),
      plan:{ title:clip(plan.title, 180) || item.title, ratio:plan.ratio === '16:9' ? '16:9' : '9:16', seconds:plan.seconds || 5,
        style:clip(plan.style, 300), characters:plan.characters, notice:plan.referenceNotice, shots,
        ...(plan.musicVideo && {musicVideo:plan.musicVideo}),
        ...(plan.sourceDiscovery && {sourceDiscovery:plan.sourceDiscovery}),
        ...(design && { visualDesign:design }), ...(voices.length && {voiceDirections:voices}),
        ...(suggestedNarration && {narrationReason}) },
      references:references.filter(row=>row.id !== soundtrack?.id), model, workflowId, scopeNumbers, accountId, canvasId, connectionId, sourceRevision:sourceRevision || creativeSourceRevision(item), updatedAt:Date.now(),
      ...(usesAuxiliaryCanvas(item,{canvasId}) && {auxiliaryCanvas:true}),
      ...(item.videoProject?.shots?.some(shot=>shot.storyboardKey) && {shotKeys:shots.map((_,index)=>item.videoProject.shots[index]
        ? projectShotKey(item.videoProject.shots[index],index) : randomUUID())}),
      ...(shotRoutes && {shotRoutes:Object.fromEntries(Object.entries(shotRoutes).filter(([,route])=>route))}),
      ...(nextNumbers?.length && {nextNumbers:[...new Set(nextNumbers)].sort((left,right)=>left-right)}),
      ...(Object.keys(shotReferences).length && {shotReferences}),
      ...(footageSources.length && {footageSources}),
      ...(Object.keys(visualReferences).length && {visualReferences}),
      ...(item.creativeBatchSource?.episode && Number.isSafeInteger(plan.seriesVoiceCount) && {seriesVoiceCount:plan.seriesVoiceCount}),
      audioModel, delivery,
      ...(outputOptions && {output:{options:outputOptions,...(outputFormats && {formats:outputFormats,variantPackage:{status:'planned'}})}}),
      ...(campaign && {campaign}),
      ...(soundtrackRequested && {soundtrackRequested:true,soundtrack}),
      ...(voiceTrack && {voiceTrack,voiceCaptionLanguage:voiceCaptionLocale(message)}),
      ...(vocal ? {music:vocal} : musicDirection && {music:{status:'draft',direction:clip(musicDirection,600),selection:musicSelection}}),
      visualImages:plan.visualImages ?? message.split(/[，。；,;\n]/).some(part =>
        !/(?:不|无需|去掉|取消).{0,8}(?:生成|使用|复用|参考图|设定图)/.test(part) &&
        /(?:生成|使用|复用|采用).{0,15}(?:角色|人物|场景).{0,6}(?:参考图|设定图|资产图)|(?:用|拿).{0,8}(?:参考图|设定图).{0,12}(?:保持|统一).{0,8}(?:角色|人物|场景)/.test(part)),
    }
    let reviewed = await this.review(item, draft)
    if (suggestedNarration && (!reviewed.narration.length || reviewed.narration.some(step=>step.error))) {
      draft.delivery = {...draft.delivery,narration:false}
      draft.plan.narrationNotice = reviewed.narration.find(step=>step.error)?.error || '本次生成范围没有需要配音的台词。'
      reviewed = await this.review(item,draft)
    }
    return reviewed
  }

  async review(item, run, options) {
    const [video,poster] = await Promise.all([
      this.preview(item,run,options),
      run.stage === 'plan' && run.campaign && this.campaignTools?.preview(item,run,run.campaign.poster),
    ])
    const { steps, choices, narration = [], soundtrack = run.soundtrack, soundtrackError, voiceTrack = run.voiceTrack, voiceTrackError,
      visualSlots = run.visualSlots } = video
    const previous = new Map((run.steps || []).map(step => [step.number, step]))
    const outsidePreview = step => run.stage === 'execute' && run.nextNumbers?.length && !run.nextNumbers.includes(step.number)
    const previousNarration = new Map((run.narration || []).filter(step => frozenVoice.has(step.status) ||
      outsidePreview(step)).map(step => [voiceJobKey(step), step]))
    const music = run.stage !== 'plan' || !run.music ? run.music
      : run.music.kind === 'vocal' ? {...run.music,route:this.vocalAdapter?.route()}
      : {...run.music,...musicPreview(run.plan,run.nextNumbers || run.scopeNumbers)}
    const freshNarration = narration.flatMap(step => {
      const legacy = step.line && previousNarration.get(step.number + '/0')
      if (legacy) return step.line === 1 ? [legacy] : []
      return [previousNarration.get(voiceJobKey(step)) || step]
    })
    const includedVoices = new Set(freshNarration.map(voiceJobKey))
    const reviewedNarration = [...freshNarration,...[...previousNarration.values()].filter(step=>!includedVoices.has(voiceJobKey(step)))]
      .sort((a,b)=>a.number - b.number || (a.line || 0) - (b.line || 0))
    return { ...run, ...(poster && {campaign:{...run.campaign,poster}}), choices, soundtrack, soundtrackError, voiceTrack, voiceTrackError, music, visualSlots,
      narration:run.shotRevision || run.nextVideoOnly ? run.narration || [] : reviewedNarration, steps: steps.map(step => {
      if (run.scopeNumbers?.length && !run.scopeNumbers.includes(step.number)) return { number:step.number,status:'excluded' }
      const saved = previous.get(step.number)
      const previousFailure = saved?.status === 'failed' ? saved.error || run.error || saved.previousFailure : saved?.previousFailure
      if (saved?.status === 'failed' && outsidePreview(step) && !saved.error && previousFailure) return {...saved,error:previousFailure}
      return saved && (run.shotRevision && step.number !== run.shotRevision.number || outsidePreview(step) ||
        ['completed','unknown','generating','submitting'].includes(saved.status)) ? saved
        : {...step, ...(previousFailure && {previousFailure}), ...(saved?.previousDelivery && {previousDelivery:saved.previousDelivery})}
    }) }
  }

  async prepareShotRevision({ itemId, threadId, runId, version, number, connectionId, canvasId, direction, replacePrompt, seconds, repair,
    sourceVersionId, turnId, signal, retryFailed = false }, {onReview} = {}) {
    const { item, run } = scopedRun(await this.store.read(),itemId,threadId,runId)
    if (turnId && run.lastRevisionTurnId === turnId) return publicRun(run)
    if (version !== run.version) throw conflict('任务已更新，请查看最新进度再操作。')
    const priorAttempt = retryFailed && run.shotRevision?.confirmed && run.shotRevision.number === number ? run.shotRevision : undefined
    if (hasPendingCreativeAudit(run)) throw conflict('请等此方案的成片审核结束，再准备重做镜头。')
    if (run.shotRevision && !priorAttempt || run.stage !== 'execute' || !['completed','partial','failed','stopped'].includes(run.status) ||
        [...run.steps,...(run.narration || [])].some(row => activeSteps.has(row.status) || ['queued','unknown'].includes(row.status))) {
      throw conflict('请先完成当前批次或复查在途任务，再重做镜头。')
    }
    const sourceCanvasId = run.canvasId || item.videoProject?.toonflow?.canvasId
    if (canvasId && sourceCanvasId && canvasId !== sourceCanvasId) throw conflict('请回到任务所在画布。')
    if (!matchesCreativeSource(item,run)) throw conflict('项目脚本或分镜已更新，请基于最新内容创建方案。')
    const step = run.steps.find(row => row.number === number && (retryFailed ? row.status === 'failed' : row.status === 'completed' && row.versionId && row.src))
    const shot = run.plan.shots[number - 1]
    if (!step || !shot) throw conflict('找不到要重做的成片版本。')
    const cutReport = repair?.kind === 'cut' ? await this.checkedCutReport(run,number,repair.auditId) : undefined
    const take = retryFailed ? step : creativeShotTake(run,step,cutReport?.takes[1][1] || sourceVersionId || repair?.versionId)
    if (!take) throw conflict('成片版本已更新，请从原任务重试。')
    if (take.recipe?.kind === 'footage') throw conflict('请在 FreeCut 调整实拍选段，或从新分镜方案发起视频生成。')
    const historical = take !== step
    if (historical && !take.recipe) throw conflict('所选历史版本缺少原生成设置，请选择有生成记录的版本。')
    const originalSeconds = historical ? expectedShotVideo(take,run.plan).duration : shot.seconds
    if (seconds !== undefined && (!Number.isInteger(seconds) || seconds < 1 || seconds > 60)) throw conflict('视频时长请使用 1–60 的整秒。',400)
    if (seconds !== undefined && repair?.kind === 'technical' && seconds !== originalSeconds) throw conflict('按审核规格重做时，请保留原分镜时长。',400)
    const nextSeconds = seconds ?? originalSeconds ?? shot.seconds
    if (nextSeconds !== shot.seconds && run.narration?.some(row=>row.number === number && frozenVoice.has(row.status))) {
      throw conflict('这一镜已有配音任务。请在 FreeCut 调整成片时长，或在新方案中重新安排配音。')
    }
    let repairBasis
    if (cutReport) {
      direction = cutReport.audit.report.suggestion
      replacePrompt = false
      repairBasis = {kind:'cut',auditId:cutReport.audit.id,from:cutReport.takes[0][0],observation:cutReport.audit.report.observation}
    } else if (repair != null) {
      if (!['technical','visual'].includes(repair.kind) || (repair.noteIndex != null &&
          (repair.kind !== 'visual' || !Number.isSafeInteger(repair.noteIndex) || repair.noteIndex < 0))) {
        throw conflict('审核修正参数无效。',400)
      }
      if (repair.versionId !== take.versionId) throw conflict('成片版本已更新，请从原审核结果重试。')
      if (openAudit(take)) throw conflict('本镜正在后台审核，请等审核结束。')
      const technical = repair.kind === 'technical'
      const report = technical ? take.quality : take.visualReview
      if (technical ? !['warning','blocked'].includes(report?.status) : report?.verdict !== 'review' || take.quality?.status === 'blocked') {
        throw conflict('当前成片没有这类可用于重做的审核结果。')
      }
      if (!report.asset || report.asset !== await this.videoAsset?.(take)) throw conflict('成片文件已变化，请重新审核。')
      if (technical) {
        repairBasis = {kind:'technical',expected:expectedShotVideo(take,run.plan),issues:report.issues}
        direction = undefined
      } else {
        const notes = repair.noteIndex == null ? report.notes : [report.notes[repair.noteIndex]]
        const suggestions = notes.filter(note=>note?.suggestion && report.samples.includes(note.at))
        if (!suggestions.length) throw conflict('审核没有给出可用的画面修正建议。')
        direction = suggestions.map(note=>`约 ${note.at} 秒：${note.suggestion}`).join('\n')
        replacePrompt = false
        repairBasis = {kind:'visual',notes:suggestions}
      }
    }
    const draft = snapshot(run)
    const baseTake = historical && !replacePrompt ? take.recipe.prompt || await this.historicalPrompt?.(take,signal) : undefined
    if (historical && !baseTake && !replacePrompt) throw conflict('所选历史版本缺少原提示词，请明确提供替换提示词。')
    draft.shotRevision = { number, shot, step, version:run.version, status:run.status, stop:run.stop, nextNumbers:run.nextNumbers,error:run.error,
      ...(priorAttempt && {priorAttempt}),
      activeVersionId:activeRevisionVersion(item,step,sourceCanvasId,run),
      route:run.shotRoutes?.[number] || null, references:run.shotReferences?.[number] ?? null,
      ...(seconds !== undefined && {explicitDuration:true}),
      ...(historical && {source:take}),
      ...(repairBasis && {repair:repairBasis}) }
    const previous = !canEditCreativeShot(step) && step.previousDelivery ? step.previousDelivery : step
    const { previousDelivery, ...delivery } = previous
    const oldDelivery = hasDelivery(previous) ? {...delivery,deliveryPlan:deliveryPlanForTake(run,previous)} : previousDelivery
    draft.steps = draft.steps.map(row => row.number === number ? {number,status:'draft',
      ...(oldDelivery && {previousDelivery:oldDelivery}),...(retryFailed && {previousFailure:step.error || step.previousFailure})} : row)
    draft.plan.shots[number - 1].seconds = nextSeconds
    if (direction || historical) {
      const original = baseTake || (['visual','cut'].includes(repairBasis?.kind) && (take.recipe?.prompt || take.recipe?.inputs?.prompt))
      const suffix = visualPrompt(shot.prompt,run.plan,shot).slice(shot.prompt.length)
      const base = !historical && original && suffix && original.endsWith(suffix) ? original.slice(0,-suffix.length) : original || shot.prompt
      const prompt = direction ? (replacePrompt ? direction : appendShotDirection(base,direction)) : base
      if (prompt.length > VIDEO_PROMPT_LIMIT) throw conflict('修改后的提示词过长，请缩短修正说明。',400)
      draft.plan.shots[number - 1].prompt = prompt
    }
    const oldRecipe = take.recipe || previous.recipe
    const route = oldRecipe?.kind === 'workflow' ? {kind:'workflow',id:oldRecipe.workflowId}
      : oldRecipe?.kind === 'video' ? {kind:'video',id:oldRecipe.provider} : undefined
    if (repairBasis?.kind === 'technical') {
      if (draft.shotRoutes) delete draft.shotRoutes[number]
    } else if (route?.id && (historical || !draft.shotRoutes?.[number])) draft.shotRoutes = {...draft.shotRoutes,[number]:route}
    draft.nextNumbers = [number]
    draft.canvasId = sourceCanvasId || canvasId
    draft.connectionId = connectionId || run.connectionId
    const reviewed = await this.review(item,draft)
    signal?.throwIfAborted()
    return this.change({itemId,threadId,runId},version,(current,target,state) => {
      if (!matchesCreativeSource(target,run)) throw conflict('项目脚本或分镜已更新，请刷新后重试。')
      Object.assign(current,reviewed,{status:'draft',stop:false,error:undefined,lastRevisionTurnId:turnId,lastRevisionNumber:turnId ? number : undefined})
      onReview?.(state)
    })
  }

  async comparisonPreviews(item,run,comparison,connectionId,confirming) {
    const {number,sourceVersionId} = comparison
    const original = run.steps.find(step=>step.number === number)
    const source = creativeShotTake(run,original,sourceVersionId)
    if (!source?.recipe || source.recipe.kind === 'footage') throw conflict('选用有原提示词和参考素材记录的生成成片后再试拍。')
    const prompt = source.recipe.prompt || await this.historicalPrompt?.(source)
    if (!prompt) throw conflict('找不到这版成片的原提示词。')
    return Promise.all(comparison.variants.map(async variant=>{
      const draft = {
        id:variant.id,threadId:run.threadId,intent:'batch',stage:'execute',status:'draft',comparisonParentId:run.id,
        sourceRevision:run.sourceRevision,canvasId:run.canvasId || item.videoProject?.toonflow?.canvasId,auxiliaryCanvas:run.auxiliaryCanvas,
        connectionId:connectionId || run.connectionId, accountId:run.accountId, plan:run.plan,
        scopeNumbers:[number],nextNumbers:[number],nextVideoOnly:true,voiceTrack:run.voiceTrack,delivery:run.delivery,
        references:run.references || [],shotRoutes:variant.route ? {[number]:variant.route} : {},steps:variant.step ? [variant.step] : [],narration:[],
      }
      const reviewed = await this.review(item,{...draft,shotRevision:{number,source:{...source,recipe:{...source.recipe,prompt}},explicitDuration:true}},
        {confirming})
      const step = reviewed.steps.find(row=>row.number === number)
      if (!step) throw conflict('找不到要试拍的镜头。')
      if (step.recipe?.keyframe) {
        step.recipe = undefined
        step.error = '这条线路需要另外生成首帧，无法用同一组素材试拍。'
      }
      const deliveryPlan = deliveryPlanForTake(run,source)
      return {draft,step,deliveryPlan:{...deliveryPlan,seconds:step.output?.duration ?? deliveryPlan?.seconds},
        visualSlots:reviewed.visualSlots,route:variant.route,recommendation:variant.recommendation}
    }))
  }

  async prepareShotComparison({itemId,threadId,runId,scope,number,sourceVersionId,canvasId,connectionId,routes,preference,turnId,signal}) {
    const {item,run} = scopedRun(await this.store.read(),itemId,threadId,runId)
    if (run.comparisonParentId) throw conflict('请在原创作任务中试拍。')
    if (turnId && run.shotComparison?.turnId === turnId) return publicRun(run,item.creativeRuns)
    if (scope !== shotComparisonScope(run,number,sourceVersionId)) throw conflict('原镜头或试拍任务已变化，请重新预览。')
    planRevisionScope(item,run,canvasId)
    if (run.stage !== 'execute' || run.shotRevision || !['completed','partial','failed','stopped'].includes(run.status) ||
        run.steps.some(comparisonPending) || run.shotComparison?.approved && run.shotComparison.variants.some(variant=>
          comparisonPending(comparisonStep(item.creativeRuns,variant.id,run.shotComparison.number)))) {
      throw conflict('请先处理这份方案在途的生成任务。')
    }
    if (!Number.isSafeInteger(number) || number < 1 || !validTakeId(sourceVersionId)) throw conflict('请选择要试拍的成片。',400)
    if (routes !== undefined && (!Array.isArray(routes) || routes.length !== 2 || routes.some(route=>!validComparisonRoute(route)) ||
        sameComparisonRoute(routes[0],routes[1]))) throw conflict('请选择两条不同的生成线路。',400)
    if (!matchesCreativeSource(item,run)) throw conflict('项目脚本或分镜已更新，请基于最新分镜试拍。')
    const comparison = {id:randomUUID(),number,sourceVersionId,turnId,...(routes === undefined && {automatic:true,preference})}
    let selected = routes?.map(route=>({route}))
    if (!selected) {
      const [discovered] = await this.comparisonPreviews(item,run,{...comparison,variants:[{id:randomUUID()}]},connectionId,false)
      signal?.throwIfAborted()
      const source = creativeShotTake(run,run.steps.find(step=>step.number === number),sourceVersionId)
      selected = recommendedComparisonRoutes(discovered.step.routeChoices,source,preference)
      if (selected.length !== 2) {
        if (!discovered.step.routeChoices?.length && discovered.step.error) throw conflict(discovered.step.error)
        const requested = {video:'视频模型',workflow:'ComfyUI 工作流',mixed:'视频模型和 ComfyUI 工作流'}[preference] || '生成线路'
        throw conflict(`当前没有两条符合要求的${requested}可供试拍。需要支持本镜原参考素材、时长和画幅的不同线路。`)
      }
    }
    comparison.variants = selected.map(variant=>({...variant,id:randomUUID()}))
    const previews = await this.comparisonPreviews(item,run,comparison,connectionId,false)
    signal?.throwIfAborted()
    return this.change({itemId,threadId,runId},null,(current,target)=>{
      if (scope !== shotComparisonScope(current,number,sourceVersionId) || !matchesCreativeSource(target,run)) {
        throw conflict('原镜头或试拍任务已变化，请重新预览。')
      }
      if (current.shotComparison?.approved) (current.shotComparisons ||= []).push(current.shotComparison)
      current.shotComparison = {...comparison,variants:previews.map(comparisonPreview)}
    })
  }

  async confirmShotComparison(key,item,run,comparison,connectionId,update) {
    if (comparison.approved) throw conflict('这组试拍已经确认。')
    if (run.stage !== 'execute' || run.shotRevision || run.steps.some(comparisonPending) || !matchesCreativeSource(item,run)) {
      throw conflict('原分镜或生成任务已变化，请重新预览试拍。')
    }
    const reviewed = await this.comparisonPreviews(item,run,comparison,connectionId,true)
    const changed = reviewed.some(({step},index)=>JSON.stringify(comparisonQuote(step)) !== JSON.stringify(comparisonQuote(comparison.variants[index].step)))
    if (changed) return update(current=>{
      current.shotComparison = nextComparison(comparison,{error:'生成配置、素材或费用已更新，请重新核对两条线路。',
        variants:reviewed.map(comparisonPreview)})
    })
    validateComparisonReviews(comparison,reviewed)
    const result = await update((current,target)=>{
      current.shotComparison = nextComparison(comparison,{approved:true,error:undefined,
        variants:reviewed.map(({draft,route,recommendation})=>({id:draft.id,route,recommendation}))})
      for (const {draft,step,visualSlots,deliveryPlan} of reviewed) {
        const approval = randomUUID()
        target.creativeRuns.push({...draft,version:1,status:'running',visualSlots,visualApproval:approval,stop:false,updatedAt:Date.now(),
          steps:[{...step,deliveryPlan,status:'queued',bound:false,requestId:randomUUID(),
            ...(this.prepareInputs && needsPreparation(step.recipe) && {preparation:{status:'queued',approval}})}]})
      }
    })
    this.wake(key.itemId)
    return result
  }

  async action({ itemId, threadId, runId, version, action, shots, number, numbers, line, model, workflowId, shotRoutes, referenceIds, delivery, audioModel,
    autoAudit, autoCutAudit, voiceDirections, visualImages, visualDirection, assetDescriptions, visualReferenceIds, assetKey, connectionId, canvasId,
    clearScope, repair, comparisonId, comparisonVersion, variantId, comparisonRoute, soundtrackId, voiceTrackId, voiceCaptionLanguage, musicDirection, messageId, exportId, exportIds, adaptCampaignFormats, planVersion, takeVersionId, takeSelections, campaignCopy, campaignPosterPrompt, campaignPosterProvider, posterVersion, imageSetVersion }, { onReview, previewNumbers, auditSelection, onAudit, onPackage, musicSelection, signal,
      videoOnly, onRecheck, onTake, comparisonOwner, dramaNumbers, authorizeDrama } = {}) {
    const state = await this.store.read()
    const { item, run } = scopedRun(state, itemId, threadId, runId)
    const key = { itemId, threadId, runId }
    if (run.comparisonParentId && run.comparisonParentId !== comparisonOwner) throw conflict('请在原创作任务的试拍区操作。')
    if (action === 'confirmVisualDraft') return this.confirmVisualDraft(state,key,item,run,{version,canvasId,messageId})
    if (['prepareCampaignPoster','confirmCampaignPoster','recheckCampaignPoster'].includes(action)) {
      planRevisionScope(item,run,canvasId)
      return this.campaignPosterAction(key,item,run,action,campaignPosterProvider,posterVersion,canvasId)
    }
    if (['reviewShotComparisonRoute','confirmShotComparison','stopShotComparison','recheckShotComparison','cancelShotComparison'].includes(action)) {
      planRevisionScope(item,run,canvasId)
      const comparison = run.shotComparison
      if (!comparison || comparison.id !== comparisonId) throw conflict('试拍方案已变化，请刷新后操作。')
      if (comparisonVersion === undefined ? version !== run.version : comparisonVersion !== comparisonRevision(comparison)) {
        throw conflict('试拍已更新，请核对最新方案再操作。')
      }
      const scope = shotComparisonScope(run,comparison.number,comparison.sourceVersionId)
      const update = (apply,checkSource = true) => this.change(key,comparisonVersion === undefined ? run.version : null,(current,target)=>{
        if (current.shotComparison?.id !== comparison.id || comparisonRevision(current.shotComparison) !== comparisonRevision(comparison)) {
          throw conflict('试拍已更新，请核对最新方案再操作。')
        }
        if (checkSource && (scope !== shotComparisonScope(current,comparison.number,comparison.sourceVersionId) ||
            !matchesCreativeSource(target,run))) throw conflict('原分镜已变化，请重新预览试拍。')
        apply(current,target)
      })
      if (action === 'confirmShotComparison') return this.confirmShotComparison(key,item,run,comparison,connectionId,update)
      if (action === 'reviewShotComparisonRoute') {
        if (comparison.approved) throw conflict('试拍已确认，无法更换线路。')
        const targetVariant = comparison.variants.find(variant=>variant.id === variantId)
        const choice = validComparisonRoute(comparisonRoute) &&
          targetVariant && alternativesForComparison(comparison,variantId).find(option=>sameComparisonRoute(option,comparisonRoute))
        if (!targetVariant || !choice) {
          throw conflict('请选择另一条兼容的生成线路。',400)
        }
        if (!matchesCreativeSource(item,run)) throw conflict('原分镜已变化，请重新预览试拍。')
        const {kind,id} = choice
        const variants = comparison.variants.map(variant=>variant.id === variantId ? {id:variantId,route:{kind,id}} : variant)
        const reviews = await this.comparisonPreviews(item,run,{...comparison,variants},connectionId,false)
        validateComparisonReviews(comparison,reviews)
        return update(current=>{
          current.shotComparison = nextComparison(comparison,{error:undefined,variants:reviews.map(comparisonPreview)})
        })
      }
      if (action === 'cancelShotComparison') {
        if (comparison.approved) throw conflict('请使用停止后续提交。')
        return update(current=>{ delete current.shotComparison },false)
      }
      if (!comparison.approved) throw conflict('试拍尚未确认。')
      if (action === 'stopShotComparison') return update((current,target)=>{
        for (const entry of target.creativeRuns.filter(entry=>current.shotComparison.variants.some(variant=>variant.id === entry.id))) {
          entry.stop = true
          for (const step of entry.steps) if (step.status === 'queued') step.status = 'paused'
          entry.status = statuses(entry)
          entry.version++
        }
        current.shotComparison = nextComparison(comparison)
      },false)
      const child = item.creativeRuns.find(row=>row.id === variantId && row.comparisonParentId === run.id &&
        comparison.variants.some(variant=>variant.id === row.id))
      if (!child) throw conflict('找不到要复查的试拍任务。')
      await this.action({...key,runId:child.id,version:child.version,number:comparison.number,canvasId,action:'recheck'},{comparisonOwner:run.id})
      const latest = (await this.store.read()).items.find(row=>row.id === itemId)
      return publicRun(latest.creativeRuns.find(row=>row.id === run.id),latest.creativeRuns)
    }
    if (version !== run.version) throw conflict('任务已更新，请查看最新进度再操作。')
    if (action === 'previewShotComparison') {
      return this.prepareShotComparison({...key,number,sourceVersionId:takeVersionId,canvasId,connectionId,
        scope:shotComparisonScope(run,number,takeVersionId),signal})
    }
    if (action === 'retryAutomaticExport') {
      if (canvasId) planRevisionScope(item,run,canvasId)
      return this.change(key,version,(current,target)=>{
        const job = current.output?.job
        const source = automaticVideoDeliverySource(target,current)
        const pack = automaticPackage(current)
        const reviewDelivery = job?.requiresEditor && pack && !pack.fileId
        if (job?.status !== 'failed' || job.requiresEditor && !reviewDelivery || !source ||
            source.revision !== job.sourceRevision || source.groupId !== job.groupId || source.canvasId !== job.canvasId) {
          throw conflict('请打开原剪辑组核对镜头后导出。')
        }
        Object.assign(job,{status:job.revision && !reviewDelivery ? 'queued' : 'reading',requestId:randomUUID(),
          ...(reviewDelivery && {requiresEditor:undefined,revision:undefined}),
          connectionId:undefined,sessionId:undefined,retriedEditor:undefined,error:undefined,retryAt:undefined,
          progress:undefined,receiptRejected:undefined})
        if (pack?.status === 'paused') {
          pack.status = 'waiting'
          current.stop = false
        }
      })
    }
    if (action === 'retryMixedDelivery' || action === 'retryVariantPackage') {
      const updated = await this.change(key,version,(current,target)=>{
        const mixed = action === 'retryMixedDelivery'
        const job = mixed ? current.mixedDelivery : current.output?.variantPackage
        const resumeExport = job?.status === 'paused' && current.output && !current.output.job?.fileId &&
          current.output.job?.status !== 'failed' && current.steps.every(step=>step.status === 'completed')
        if (canvasId) planRevisionScope(target,current,canvasId)
        if (!['paused','failed','completed'].includes(job?.status) || mixed && !this.completedMixedImages(this.imageSets?.linkedSet(target,current),job) ||
            !resumeExport && !this.automaticPackageInputs(target,current)) throw conflict(mixed ? '请先完成本批组图和成片导出。' : '请先完成原成片导出。')
        if (resumeExport) current.stop = false
        Object.assign(job,{status:'waiting',error:undefined})
      })
      this.wake(itemId)
      this.wakeAutomaticPackage(itemId)
      return updated
    }
    if (action === 'packageCampaign') {
      if (!run.campaign) throw conflict('此任务没有品牌交付物。',404)
      if (canvasId) planRevisionScope(item,run,canvasId)
      if (adaptCampaignFormats === true && (!run.campaign.autoPackage?.videoFormats || exportIds?.length !== 1)) {
        throw conflict('请选一份 FreeCut 成片作为交付画幅的来源。',422)
      }
      return this.packageCampaign(key,run,exportIds,signal,onPackage,{useCampaignFormats:adaptCampaignFormats === true})
    }
    if (action === 'retryCampaignPackage') {
      if (canvasId) planRevisionScope(item,run,canvasId)
      const updated = await this.change(key,version,current=>{
        const job = current.campaign?.autoPackage
        const resumeExport = job?.status === 'paused' && current.stage === 'execute' && current.status === 'completed' &&
          current.campaign.poster.status === 'completed' && current.output && current.output.job?.status !== 'failed' &&
          current.steps.every(step=>step.status === 'completed')
        if (!resumeExport && (!['failed','paused','completed'].includes(job?.status) || !campaignPackageInputsReady(current))) {
          throw conflict('请在本批成片和海报就绪后继续自动打包。')
        }
        Object.assign(job,{status:'waiting',error:undefined})
      })
      this.wakeCampaignDelivery(itemId)
      return updated
    }
    if (action === 'selectTake') {
      const requested = takeSelections === undefined ? [{number,takeVersionId}] : takeSelections
      if (!Array.isArray(requested) || !requested.length || requested.length > MAX_STORYBOARD_SHOTS ||
          requested.some(pick=>!Number.isSafeInteger(pick?.number) || pick.number < 1 ||
            pick.takeVersionId !== null && !validTakeId(pick.takeVersionId)) ||
          new Set(requested.map(pick=>pick.number)).size !== requested.length) {
        throw conflict('成片版本参数无效。',400)
      }
      const originalCanvas = run.canvasId || item.videoProject?.toonflow?.canvasId
      if (canvasId && originalCanvas && canvasId !== originalCanvas) throw conflict('请回到任务所在画布。')
      if (run.stage !== 'execute' || run.shotRevision || !['completed','partial','failed','stopped'].includes(run.status) ||
          [...run.steps,...(run.narration || [])].some(row=>activeSteps.has(row.status) || ['queued','unknown'].includes(row.status))) {
        throw conflict('等本批生成或重做结束后再选择剪辑版本。')
      }
      const candidatesByShot = requested.map(({number,takeVersionId})=>{
        const step = run.steps.find(row=>row.number === number)
        const candidates = (takeVersionId === null ? creativeShotVersions(run,step).reverse() : [creativeShotTake(run,step,takeVersionId)])
          .filter(take=>take && allowPreview(take.src))
        if (!candidates.length) throw conflict(`找不到第 ${number} 镜可交付的成片版本。`,404)
        return {number,takeVersionId,candidates}
      })
      const result = await this.withEditGroup(run.id,async ()=>{
        const selections = []
        for (const {number,takeVersionId,candidates} of candidatesByShot) {
          const checked = []
          let available
          for (const take of candidates) {
            signal?.throwIfAborted()
            const quality = this.inspectVideo ? await this.inspectResult(take,run.plan) : take.quality
            checked.push({take,quality})
            if (!['blocked','unavailable'].includes(quality?.status)) { available = take; break }
          }
          if (!available) throw conflict(`第 ${number} 镜无法使用。${checked[0]?.quality?.issues?.[0] || '视频文件无法读取。'}`)
          selections.push({number,takeVersionId,checked})
        }
        if (this.inspectVideo && this.videoAsset) {
          for (const {number,checked} of selections) {
            const {take,quality} = checked.at(-1)
            if (quality?.asset && await this.videoAsset(take) !== quality.asset) {
              throw conflict(`第 ${number} 镜的文件在检查后已变化，请重新选择。`)
            }
          }
        }
        return this.change(key,version,(current,_,draft)=>{
          signal?.throwIfAborted()
          // Retain an empty selection so a reset also queues an existing cut for synchronization.
          const picks = current.deliveryTakes ||= {}
          for (const {number,takeVersionId,checked} of selections) {
            const activeStep = current.steps.find(row=>row.number === number)
            for (const {take,quality} of checked) {
              const live = creativeShotTake(current,activeStep,take.versionId)
              if (live?.src !== take.src) throw conflict(`第 ${number} 镜的成片版本已变化，请重新选择。`)
              if (quality) live.quality = quality
            }
            if (takeVersionId === null) delete picks[number]
            else picks[number] = takeVersionId
          }
          onTake?.(current,draft)
        })
      })
      this.wake(itemId)
      return result
    }
    if (action === 'restorePlanVersion') return this.restorePlanVersion(key,item,run,{canvasId,connectionId,planVersion},onReview)
    if (action === 'prepareVisual' || action === 'recheckVisual') {
      if (canvasId && run.canvasId && canvasId !== run.canvasId) throw conflict('请回到任务所在画布。')
      return this.queueVisualAsset(key,item,run,assetKey,action === 'recheckVisual')
    }
    if (action === 'inspectBatch' || action === 'reviewBatch' || action === 'reviewVideo') {
      if (canvasId && run.canvasId && canvasId !== run.canvasId) throw conflict('请回到任务所在画布。')
      return this.queueAudit(key,run,{numbers:action === 'reviewVideo' ? [number] : numbers,
        mode:action === 'inspectBatch' ? 'files' : 'frames',selection:auditSelection,onAudit})
    }
    if (action === 'reviewCut') {
      planRevisionScope(item,run,canvasId)
      return this.queueCutAudit(key,run,numbers ?? [number],auditSelection,onAudit)
    }
    if (['inspectExport','reviewExport','packageExport'].includes(action)) {
      const file = numberedCreativeExports(run).find(row=>row.id === exportId)
      if (!file) throw conflict('找不到此导出版本。',404)
      const originalCanvas = run.canvasId || item.videoProject?.toonflow?.canvasId
      if (canvasId && originalCanvas !== canvasId) {
        const matches = file.canvasId === canvasId && (await canvasMaterials(this.store,item,{exportsOnly:true})).filter(row=>
          row.nodeId === file.id && row.freeCutExport.editorId === run.editGroupId && row.freeCutExport.revision === file.revision)
        if (matches?.length !== 1 || matches[0].canvasId !== canvasId) throw conflict('请回到成片所在画布。')
      }
      if (action === 'packageExport') return this.packageExport(key,run,file,onPackage)
      return this.queueExportAudit(key,run,file,action === 'reviewExport' ? 'frames' : 'files',auditSelection,onAudit)
    }
    if (action === 'reviseShot') return this.prepareShotRevision({ ...key,version,number,connectionId,canvasId,repair })
    if (action === 'cancelShotRevision') {
      if (!run.shotRevision || run.shotRevision.number !== number) throw conflict('找不到要取消的镜头预览。')
      if (run.steps.some(row => row.number === number && (activeSteps.has(row.status) || ['queued','unknown'].includes(row.status)))) {
        throw conflict('请等本镜任务结束后再保留上一版。')
      }
      return this.change(key,version,(current,target,state) => {
        const original = current.shotRevision
        const plan = {...current.plan,shots:current.plan.shots.map((shot,index)=>index + 1 === number ? original.shot : shot)}
        if (original.references) (current.shotReferences ||= {})[number] = original.references
        else if (current.shotReferences) delete current.shotReferences[number]
        if (original.confirmed) {
          const restored = {...current,plan}
          this.applyPlan(target,restored)
          current.sourceRevision = restored.sourceRevision
        }
        current.plan = plan
        current.steps = current.steps.map(step => step.number !== number ? step
          : original.step.versionId === step.previousDelivery?.versionId ? {...original.step,...step.previousDelivery} : original.step)
        if (original.route) (current.shotRoutes ||= {})[number] = original.route
        else if (current.shotRoutes) delete current.shotRoutes[number]
        Object.assign(current,{status:original.status,stop:original.stop,nextNumbers:original.nextNumbers,error:original.error})
        if (original.priorAttempt) current.shotRevision = original.priorAttempt
        else delete current.shotRevision
        onReview?.(state)
      })
    }
    if (action === 'inspectVideo') {
      if (hasShotReview(run)) throw conflict('请先完成或关闭本镜重做预览。')
      const step = run.steps.find(row => row.number === number && row.status === 'completed' && row.src && row.versionId)
      if (!step || !this.inspectVideo) throw conflict('找不到此镜可复核的生成版本。')
      if (openAudit(step)) throw conflict('本镜正在后台审核。')
      return this.checkVideo(key,run,step,false)
    }
    if (action === 'group') return this.editGroup(key, run, connectionId, canvasId)
    if (voiceCaptionLanguage !== undefined && !['zh-CN','en-US'].includes(voiceCaptionLanguage)) throw conflict('旁白转写语言无效。',400)
    if (action === 'retryVoiceCaptions') {
      if (!this.transcribeVoiceTrack || !['failed','paused'].includes(run.voiceCaptions?.status)) throw conflict('当前没有可继续的旁白字幕任务。')
      if (canvasId && run.canvasId && canvasId !== run.canvasId) throw conflict('请回到任务所在画布。')
      const result = await this.change(key,version,current=>{
        if (voiceCaptionLanguage) current.voiceCaptionLanguage = voiceCaptionLanguage
        current.voiceCaptions = {requestId:randomUUID(),status:'queued',resumeAfterStop:true}
        current.status = statuses(current)
      })
      this.wake(itemId)
      return result
    }
    if (['prepareNarrationRetry','confirmNarrationRetry','cancelNarrationRetry'].includes(action)) {
      if (canvasId && run.canvasId && canvasId !== run.canvasId) throw conflict('请回到任务所在画布。')
      return this.narrationRetryAction(key,run,{action,number,line,audioModel,signal})
    }
    if (action === 'refreshMusicModel') {
      if (canvasId && run.canvasId && canvasId !== run.canvasId) throw conflict('请回到任务所在画布。')
      if (!run.music || run.music.score || !['draft','unknown','failed','paused'].includes(run.music.status)) throw conflict('此配乐任务已锁定模型。')
      if (run.music.kind === 'vocal') throw conflict('请同步中转账号的演唱线路，然后在原任务更新生成预览。')
      if (!musicSelection?.provider || !musicSelection.model) throw conflict('工作台尚未选择可用的文字模型。')
      return this.change(key,version,current=>{ current.music.selection = musicSelection })
    }
    if (action === 'retryMusic' || action === 'dropMusic') {
      if (canvasId && run.canvasId && canvasId !== run.canvasId) throw conflict('请回到任务所在画布。')
      if (run.stage !== 'execute' || !['unknown','failed','paused'].includes(run.music?.status)) throw conflict('当前配乐任务无法执行此操作。')
      let recovered
      if (run.music.kind === 'vocal') {
        if (action === 'dropMusic') throw conflict('演唱音轨决定本次 MV 的切点。可用已有歌曲另建方案。')
        if (run.music.status === 'unknown') {
          recovered = await vocalMusicArtifact(this.store,run.music)
          if (!recovered) throw conflict('尚未找到这次演唱的音轨，请核对中转站记录。')
        }
        if (!recovered && !run.music.result && JSON.stringify(run.music.route) !== JSON.stringify(this.vocalAdapter?.route())) {
          throw conflict('演唱线路已变化，请使用原中转账号同步模型。')
        }
      }
      const changed = await this.change(key,version,current=>{
        if (action === 'dropMusic') delete current.music
        else {
          const {score,startedAt,pid,dispatchedAt,error,...pending} = current.music
          current.music = score || pending.result || recovered ? {...pending,...(score && {score}),...(recovered && {result:recovered}),status:'generating'} :
            {...pending,requestId:randomUUID(),status:'queued'}
          current.stop = false
        }
        current.status = statuses(current)
      })
      this.wake(itemId)
      return changed
    }
    if (action === 'recheckNarration') {
      const candidates = (run.narration || []).filter(row => row.number === number && row.status === 'unknown' &&
        (line == null || line === row.line))
      const step = candidates.length === 1 && candidates[0]
      if (!step) throw conflict('没有需要复查的配音。')
      const src = await this.recoverNarration?.(itemId, step)
      if (!src) throw conflict('尚未找到配音文件，请核对中转站记录。')
      await this.updateNarration(key, step, {status:'completed',src,error:undefined})
      this.wake(itemId)
      return publicRun(scopedRun(await this.store.read(),itemId,threadId,runId).run)
    }
    if (action === 'recheck') {
      if (canvasId && run.canvasId && canvasId !== run.canvasId) throw conflict('请回到任务所在画布。')
      const step = run.steps.find(row => row.number === number && row.status === 'unknown')
      if (!step) throw conflict('没有需要复查的镜头。')
      if (step.preparation?.status === 'unknown' && this.prepareInputs) {
        let result
        try {
          const files = await this.prepareInputs(itemId,run,step,{recoverOnly:true})
          result = files ? {status:'ready',result:files} : {status:'queued'}
        } catch (error) {
          if (!error.originalAssetFailed) throw Object.assign(conflict(errorText(error)),{originalJobPending:error.visualAssetPending === true})
          result = {status:'failed',error:errorText(error)}
        }
        const changed = await this.updatePreparation(key,step,result,onRecheck)
        this.wake(itemId)
        return publicRun(changed || run)
      }
      const result = step.requestId && step.recipe && await this.reconcile?.(itemId,run,step,{resume:true})
      if (!result || result.status === 'unknown' || result.status === 'queued') {
        throw Object.assign(conflict(result?.error || '尚未找到原任务，请在中转站任务记录中核对。'),{originalJobPending:true})
      }
      const changed = await this.updateStep(key,step,result,onRecheck)
      return publicRun(changed || run)
    }
    if (action === 'stop') {
      const result = await this.change(key, version, (current,target) => {
        if (current.imageSetId) planRevisionScope(target,current,canvasId)
        current.stop = true
        if (current.imageSetId) this.imageSets?.pauseQueued(this.imageSets.linkedSet(target,current))
        current.steps.forEach(step => {
          if (step.status === 'queued') step.status = 'paused'
          if (!hasDelivery(step)) delete step.auditAfterDelivery
          delete step.cutAuditApproval
        })
        for (const target of auditTargets(current)) if (target.audit?.automatic && openAudit(target) && !target.audit.dispatchedAt) {
          Object.assign(target.audit,{status:'interrupted',error:'已停止后续模型复核。'})
        }
        current.narration?.forEach(step => { if (step.status === 'queued') step.status = 'paused' })
        if (current.voiceCaptions?.status === 'queued') current.voiceCaptions.status = 'paused'
        for (const job of Object.values(current.visualJobs || {})) if (job.status === 'queued') job.status = 'paused'
        const poster = current.campaign?.poster
        if (current.campaign?.autoPackage?.status === 'waiting') current.campaign.autoPackage.status = 'paused'
        const pack = automaticPackage(current)
        if (pack?.status === 'waiting') pack.status = 'paused'
        if (poster?.status === 'queued') Object.assign(poster,{status:'paused',version:(poster.version || 0) + 1})
        if (poster?.status === 'submitting' && !poster.dispatchedAt) Object.assign(poster,{stopRequested:true,version:(poster.version || 0) + 1})
        if (current.music?.status === 'queued' || current.music?.status === 'submitting' && !current.music.dispatchedAt) current.music.status = 'paused'
        current.status = current.stage === 'plan' ? 'stopped' : statuses(current)
      })
      if (run.stage === 'execute' && usesAuxiliaryCanvas(item,run)) void this.refresh?.(itemId,run).catch(()=>{})
      return result
    }
    if (action === 'save' || action === 'review') {
      if (run.stage !== 'plan' && !['draft','needsReview','partial','failed','stopped'].includes(run.status)) throw conflict('请等当前生成步骤结束后再修改。')
      if (run.shotRevision && (action !== 'review' || number !== run.shotRevision.number)) throw conflict('请只更新正在重做的镜头。')
      if (number != null && [model,workflowId,delivery,audioModel,autoAudit,autoCutAudit,voiceDirections,visualImages,visualDirection,assetDescriptions,visualReferenceIds].some(value => value !== undefined)) {
        throw conflict('逐镜预览只应用本镜设置。整批设置请在更新生成预览时保存。',400)
      }
      const draft = snapshot(run)
      if (campaignCopy !== undefined || campaignPosterPrompt !== undefined || campaignPosterProvider !== undefined) {
        if (!draft.campaign || run.stage !== 'plan' || number != null) throw conflict('请在确认前更新整批品牌物料草案。',400)
        if (campaignCopy !== undefined) draft.campaign.copy = validatedCopy(draft.campaign.platforms,campaignCopy)
        if (campaignPosterPrompt !== undefined) draft.campaign.poster.prompt = validatedPoster(campaignPosterPrompt)
        if (campaignPosterProvider !== undefined) draft.campaign.poster.provider = campaignProvider(campaignPosterProvider)
      }
      const scopedVideoOnly = videoOnly || run.nextVideoOnly && number != null && run.nextNumbers?.includes(number)
      if (run.stage === 'plan' && draft.music && draft.music.kind !== 'vocal' && !draft.music.selection && musicSelection) draft.music.selection = musicSelection
      if (musicDirection !== undefined) {
        if (run.plan.musicVideo) throw conflict('音乐视频的切点已绑定原歌曲。换歌请重新策划音乐视频。',400)
        if (run.stage !== 'plan' || number != null || soundtrackId !== undefined) throw conflict('请在确认前为整批选择一种配乐方式。',400)
        if (musicDirection !== null && (typeof musicDirection !== 'string' || musicDirection.length > 600)) throw conflict('配乐方向最多 600 字。',400)
        if (musicDirection === null) delete draft.music
        else {
          draft.music = {status:'draft',direction:musicDirection.trim() || defaultMusicDirection,selection:musicSelection || run.music?.selection}
          delete draft.soundtrack
          delete draft.soundtrackRequested
        }
      }
      if (soundtrackId !== undefined) {
        if (run.plan.musicVideo) throw conflict('音乐视频的切点已绑定原歌曲。换歌请重新策划音乐视频。',400)
        if (run.stage !== 'plan' || number != null) throw conflict('请在确认生成前为整批选择配乐。')
        delete draft.music
        draft.soundtrackRequested = soundtrackId !== null
        const [track] = soundtrackId === null ? [] : await generationMaterials(this.store,state,itemId,[soundtrackId],run.soundtrack ? [run.soundtrack] : [])
        if (track && track.kind !== 'audio') throw conflict('请选择项目中已保存的音频作为配乐。',400)
        draft.soundtrack = track && {...track,location:'project'}
      }
      if (voiceTrackId !== undefined) {
        if (run.stage !== 'plan' || number != null || run.plan.musicVideo) throw conflict('请在普通视频方案确认前设置整片旁白。',400)
        const [track] = voiceTrackId === null ? [] : await generationMaterials(this.store,state,itemId,[voiceTrackId],run.voiceTrack ? [run.voiceTrack] : [])
        if (track && track.kind !== 'audio') throw conflict('请选择已保存的旁白录音。',400)
        draft.voiceTrack = track
        if (track) {
          draft.delivery = {...draft.delivery,narration:false}
          draft.voiceCaptionLanguage ||= voiceCaptionLocale(run.message)
        }
      }
      if (voiceCaptionLanguage) {
        if (run.stage !== 'plan' || number != null) throw conflict('请在确认前调整旁白转写语言。',400)
        if (draft.voiceTrack) draft.voiceCaptionLanguage = voiceCaptionLanguage
      }
      if (draft.voiceTrack?.src && draft.voiceTrack.src === draft.soundtrack?.src) throw conflict('请分别选择旁白录音和配乐。',400)
      if (autoAudit !== undefined) {
        if (run.stage !== 'plan' || typeof autoAudit !== 'boolean') throw conflict('请在生成前设置模型复核。',400)
        if (autoAudit && !(this.reviewVideo && auditSelection?.provider && auditSelection?.model)) throw conflict('请选择支持图片输入的对话模型。',400)
        draft.auditAfterDelivery = autoAudit ? auditSelection : undefined
      }
      if (autoCutAudit !== undefined) {
        if (run.shotRevision || scopedVideoOnly || typeof autoCutAudit !== 'boolean') throw conflict('请在批次预览中设置衔接复核。',400)
        if (autoCutAudit && !(this.inspectVideo && this.videoAsset && this.reviewCut && auditSelection?.provider && auditSelection?.model)) {
          throw conflict('请选择支持图片输入的对话模型。',400)
        }
        draft.cutAuditAfterDelivery = autoCutAudit ? auditSelection : undefined
      }
      if (referenceIds !== undefined) {
        if (!referenceIds || typeof referenceIds !== 'object' || Array.isArray(referenceIds)) throw conflict('素材引用参数无效。',400)
        if (canvasId && run.canvasId && run.canvasId !== canvasId) throw conflict('请回到任务所在画布。')
        for (const [target, ids] of Object.entries(referenceIds)) {
          if (number != null && String(number) !== target) throw conflict('请只修改要预览的镜头。',400)
          if (target === 'batch') {
            if (!draft.steps.some(step => editableSteps.has(step.status))) {
              throw conflict('没有可更新素材的待生成镜头。',400)
            }
            const previous = draft.references || []
            const changed = await generationMaterials(this.store,state,itemId,ids,previous.filter(isGenerationMaterial))
            const keptIds = new Set(changed.map(row => row.id))
            const removedIds = new Set(previous.filter(isGenerationMaterial).map(row => row.id).filter(id => !keptIds.has(id)))
            draft.references = [...previous.filter(row=>!isGenerationMaterial(row)),...changed]
            if (removedIds.size && draft.shotReferences) {
              for (const [number, rows] of Object.entries(draft.shotReferences)) {
                const shotStep = draft.steps.find(row => String(row.number) === number)
                if (!shotStep || !editableSteps.has(shotStep.status)) continue
                const filtered = (rows || []).filter(row => !removedIds.has(row.id))
                if (filtered.length === draft.references.length && filtered.every((row, idx) => row.id === draft.references[idx]?.id)) {
                  delete draft.shotReferences[number]
                } else {
                  draft.shotReferences[number] = filtered
                }
              }
            }
            continue
          }
          const step = draft.steps.find(row => String(row.number) === target)
          if (!step || !editableSteps.has(step.status)) throw conflict('只能替换待生成镜头的素材。',400)
          if (draft.shotRevision?.source && Number(target) === draft.shotRevision.number) draft.shotRevision.updatedReferences = true
          draft.shotReferences ||= {}
          if (ids === null) delete draft.shotReferences[target]
          else draft.shotReferences[target] = await generationMaterials(this.store,state,itemId,ids,
            [...(draft.references || []),...referencesForShot(run,step.number)].filter(isGenerationMaterial))
        }
      }
      if (visualImages !== undefined || visualDirection !== undefined || assetDescriptions !== undefined || visualReferenceIds !== undefined) {
        if (!run.plan.visualDesign || run.stage !== 'plan') throw conflict('请在生成前调整本批视觉设定。')
        if (visualImages !== undefined) {
          if (typeof visualImages !== 'boolean') throw conflict('视觉参考图选项无效。', 400)
          draft.visualImages = visualImages
        }
        if (visualDirection !== undefined) {
          if (Object.values(run.visualJobs || {}).some(visualPending)) throw conflict('等参考图生成结束后再调整全片视觉方向。')
          if (typeof visualDirection !== 'string' || visualDirection.trim().length > 500) throw conflict('视觉方向最多 500 字。', 400)
          draft.plan.visualDesign.direction = visualDirection.trim()
        }
        if (assetDescriptions !== undefined) {
          if (!assetDescriptions || typeof assetDescriptions !== 'object' || Array.isArray(assetDescriptions)) throw conflict('视觉资产设定无效。', 400)
          for (const [key, value] of Object.entries(assetDescriptions)) {
            if (visualPending(visualJob(run,key))) throw conflict('等这张参考图生成结束后再修改设定。')
            const asset = draft.plan.visualDesign.assets.find(row => row.key === key)
            if (!asset || typeof value !== 'string' || !value.trim() || value.trim().length > 500) throw conflict('人物和场景设定须填写内容，最多 500 字。', 400)
            asset.description = value.trim()
          }
        }
        if (visualReferenceIds !== undefined) {
          if (!visualReferenceIds || typeof visualReferenceIds !== 'object' || Array.isArray(visualReferenceIds)) {
            throw conflict('参考图选择无效。',400)
          }
          const available = itemMaterials(item)
          draft.visualReferences ||= {}
          for (const [key,id] of Object.entries(visualReferenceIds)) {
            if (visualPending(visualJob(run,key))) throw conflict('等这张参考图生成结束后再替换。')
            if (!draft.plan.visualDesign.assets.some(asset=>asset.key === key)) throw conflict('人物或场景已移除。',400)
            if (id === null) delete draft.visualReferences[key]
            else {
              const material = available.find(row=>row.id === id && row.kind === 'image' && projectMaterialFile(this.store,row.src))
              if (!material) throw conflict('请选择当前项目中已保存的图片。',400)
              draft.visualReferences[key] = id
            }
            if (draft.visualJobs) delete draft.visualJobs[key]
          }
        }
      }
      if (delivery !== undefined || audioModel !== undefined) {
        if (run.stage !== 'plan') throw conflict('生成已开始，请在新方案中调整配音和字幕。')
        if (delivery !== undefined) {
          if (typeof delivery?.narration !== 'boolean' || typeof delivery.subtitles !== 'boolean') throw conflict('交付选项无效。', 400)
          draft.delivery = { narration:!run.plan.musicVideo && !draft.voiceTrack && delivery.narration,
            subtitles:delivery.subtitles || Boolean(draft.voiceTrack && draft.output?.options?.subtitleMode === 'sidecar') }
          if (delivery.narration) delete draft.plan.narrationNotice
        }
        if (audioModel !== undefined) {
          if (typeof audioModel !== 'string' || audioModel.length > 300) throw conflict('配音模型无效。', 400)
          draft.audioModel = audioModel
        }
      }
      if (shots !== undefined) {
        if (!Array.isArray(shots) || shots.length !== run.plan.shots.length) throw conflict('请保留当前镜头数量。', 400)
        const cueChanges = shots.map(shot=>Object.hasOwn(shot || {},'soundEffects'))
        if (run.stage !== 'plan' && cueChanges.some(Boolean)) throw conflict('生成已开始，请在 FreeCut 调整音效。')
        const editFields = shots.map(shot=>[...editableFields,'visualRefs','soundEffects','continueFromPrevious','sourceClip'].filter(field=>Object.hasOwn(shot || {},field)))
        const normalized = normalizedShots(run.plan.shots.map((shot,index)=>({
          ...shot,...Object.fromEntries(editFields[index].map(field=>[field,shots[index][field]])),
          ...(editFields[index].includes('continueFromPrevious') && {continuityReason:undefined}),
        })),draft.plan.visualDesign,cueChanges)
        const newFootageIds = [...new Set(normalized.flatMap(shot=>shot.sourceClip &&
          !draft.footageSources?.some(row=>row.id === shot.sourceClip.id) ? [shot.sourceClip.id] : []))]
        if (newFootageIds.length) {
          const selected = await turnMaterials(this.store,state,itemId,newFootageIds,{fileLimit:MAX_VIDEO_BYTES})
          if (selected.some(row=>!isProjectFootage(row,item))) throw conflict('请选择已导入当前项目的本地视频。',400)
          draft.footageSources = [...(draft.footageSources || []),...selected]
        }
        draft.plan.shots = normalized.map((shot,index)=>{
          if (!editFields[index].length) return run.plan.shots[index]
          return run.stage === 'execute' ? {...run.plan.shots[index],
            ...Object.fromEntries(editFields[index].map(field=>[field,shot[field]])),
            ...(editFields[index].includes('continueFromPrevious') && {continuityReason:undefined})} : shot
        })
        const comparableShot = shot => run.stage === 'plan' ? {...shot,soundEffects:undefined} : shot
        const changed = run.steps.some(step => !editableSteps.has(step.status) && step.status !== 'paused' &&
          JSON.stringify(comparableShot(run.plan.shots[step.number - 1])) !== JSON.stringify(comparableShot(draft.plan.shots[step.number - 1])))
        if (changed) throw conflict('已生成或结果待核对的镜头请在节点中另存新版本。')
        if (number != null && draft.plan.shots.some((shot,index) => index + 1 !== number &&
          JSON.stringify(shot) !== JSON.stringify(run.plan.shots[index]))) {
          throw conflict('请只修改要预览的镜头。',400)
        }
        for (const step of (run.narration || []).filter(step=>frozenVoice.has(step.status))) {
          const prior = run.plan.shots[step.number - 1]
          const edited = draft.plan.shots[step.number - 1]
          if (prior.voice !== edited.voice) throw conflict('配音已提交，请在新方案中另存修改后的口播。')
          if (prior.seconds !== edited.seconds && !(scopedVideoOnly && step.status === 'completed' && edited.seconds > prior.seconds)) {
            throw conflict('这一镜已有配音任务。请在 FreeCut 调整成片时长，或在新方案中重新安排配音。')
          }
        }
        if (run.shotRevision && draft.plan.shots[number - 1].voice !== run.plan.shots[number - 1].voice) {
          throw conflict('重做视频时沿用本镜已有的口播稿。')
        }
        if (run.shotRevision?.repair?.kind === 'technical' && draft.plan.shots[number - 1].seconds !== run.plan.shots[number - 1].seconds) {
          throw conflict('按审核规格重做时，请保留原分镜时长。',400)
        }
        if (draft.shotRevision && draft.plan.shots[number - 1].seconds !== run.plan.shots[number - 1].seconds) {
          draft.shotRevision.explicitDuration = true
        }
      }
      if (voiceDirections !== undefined && (run.stage !== 'plan' || !Array.isArray(voiceDirections) ||
        voiceDirections.some(row => typeof row?.name !== 'string' || typeof row?.description !== 'string' || row.description.length > 240))) {
        throw conflict('请在生成前填写角色声音设定，每个角色最多 240 字。',400)
      }
      if (shots !== undefined || voiceDirections !== undefined) {
        const voices = dialogueVoices(draft.plan.shots, voiceDirections || draft.plan.voiceDirections)
        if (voices.length) draft.plan.voiceDirections = voices
        else delete draft.plan.voiceDirections
      }
      if (model !== undefined) {
        if (typeof model !== 'string' || model.length > 300) throw conflict('视频模型无效。', 400)
        draft.model = model
        delete draft.workflowId
      }
      if (workflowId !== undefined) {
        if (typeof workflowId !== 'string' || workflowId.length > 128) throw conflict('工作流无效。', 400)
        draft.workflowId = workflowId
        delete draft.model
      }
      if (shotRoutes !== undefined) {
        if (!shotRoutes || typeof shotRoutes !== 'object' || Array.isArray(shotRoutes)) throw conflict('镜头生成工具无效。',400)
        draft.shotRoutes ||= {}
        for (const [key,value] of Object.entries(shotRoutes)) {
          if (number != null && String(number) !== key) throw conflict('请只修改要预览的镜头。',400)
          const step = run.steps.find(row => String(row.number) === key)
          if (!step || !editableSteps.has(step.status)) throw conflict('只能调整待生成镜头的工具。',400)
          if (value === null) delete draft.shotRoutes[key]
          else {
            if (!['video','workflow'].includes(value?.kind) || typeof value.id !== 'string' || !value.id.trim() ||
                value.id.length > (value.kind === 'workflow' ? 128 : 300)) throw conflict('镜头生成工具无效。',400)
            draft.shotRoutes[key] = {kind:value.kind,id:value.id}
          }
        }
      }
      const previewable = step => editableSteps.has(step.status) || run.stage === 'plan' && step.status === 'completed' &&
        draft.plan.shots[step.number - 1]?.soundEffects?.length
      if (number != null && ![...draft.steps,...(draft.narration || [])].some(
        step => step.number === number && previewable(step),
      )) throw conflict('此镜已提交，请查询原任务。')
      if (previewNumbers?.some(number => !run.steps.some(step => step.number === number && previewable(step)))) {
        throw conflict('指定的镜头不在这份可生成的草案中。',400)
      }
      if (number != null) draft.nextNumbers = [number]
      else if (previewNumbers?.length) draft.nextNumbers = [...new Set(previewNumbers)].sort((left,right)=>left-right)
      else if (previewNumbers === null || action === 'review' && clearScope === true) delete draft.nextNumbers
      if (draft.nextNumbers?.length && scopedVideoOnly) draft.nextVideoOnly = true
      else if (number != null || previewNumbers !== undefined || clearScope === true) delete draft.nextVideoOnly
      if (canvasId && run.canvasId && run.canvasId !== canvasId) throw conflict('请回到任务所在画布。')
      if (onReview && canvasId) draft.canvasId = canvasId
      draft.connectionId = connectionId || run.connectionId
      if (draft.soundtrack || draft.voiceTrack) {
        const isGeneratorReference = row=>row.id !== draft.soundtrack?.id && row.id !== draft.voiceTrack?.id &&
          (!draft.voiceTrack || row.src !== draft.voiceTrack.src)
        draft.references = (draft.references || []).filter(isGeneratorReference)
        for (const number of Object.keys(draft.shotReferences || {})) {
          draft.shotReferences[number] = draft.shotReferences[number].filter(isGeneratorReference)
        }
      }
      const reviewed = await this.review(item, draft)
      if (soundtrackId && reviewed.soundtrackError) throw conflict(reviewed.soundtrackError,400)
      return this.change(key, version, (current, target, state) => {
        const changed = JSON.stringify([current.plan,current.references,current.shotReferences,current.visualReferences,current.footageSources,current.voiceTrack?.id]) !==
          JSON.stringify([reviewed.plan,reviewed.references,reviewed.shotReferences,reviewed.visualReferences,reviewed.footageSources,reviewed.voiceTrack?.id])
        if (changed) recordPlanRevision(current)
        Object.assign(current, { plan:reviewed.plan, steps:reviewed.steps, model:reviewed.model, workflowId:reviewed.workflowId,
          shotRoutes:reviewed.shotRoutes, references:reviewed.references, shotReferences:reviewed.shotReferences,footageSources:reviewed.footageSources,
          delivery:reviewed.delivery,audioModel:reviewed.audioModel,auditAfterDelivery:reviewed.auditAfterDelivery,cutAuditAfterDelivery:reviewed.cutAuditAfterDelivery,
          narration:reviewed.narration,visualImages:reviewed.visualImages,
          visualReferences:reviewed.visualReferences,visualSlots:reviewed.visualSlots,visualJobs:reviewed.visualJobs,
          soundtrack:reviewed.soundtrack,soundtrackRequested:reviewed.soundtrackRequested,soundtrackError:reviewed.soundtrackError,music:reviewed.music,
          voiceTrack:reviewed.voiceTrack,voiceTrackError:reviewed.voiceTrackError,voiceCaptionLanguage:reviewed.voiceCaptionLanguage,
          choices:reviewed.choices, nextNumbers:reviewed.nextNumbers, nextVideoOnly:reviewed.nextVideoOnly,
          ...(reviewed.campaign && {campaign:reviewed.campaign}),
          canvasId:reviewed.canvasId, connectionId:reviewed.connectionId, status:'draft', stop:false, error:undefined })
        if (current.shotRevision && !current.shotRevision.repair) {
          current.shotRevision.activeVersionId = activeRevisionVersion(target,current.shotRevision.step,current.canvasId,current)
        }
        if (current.shotRevision) {
          current.shotRevision.updatedReferences = reviewed.shotRevision.updatedReferences
          current.shotRevision.explicitDuration = reviewed.shotRevision.explicitDuration
        }
        if (action === 'save') {
          this.applyPlan(target,current)
          if (current.stage === 'plan' && current.campaign && number == null) current.campaign.savedCopy = snapshot(current.campaign.copy)
        }
        onReview?.(state)
      })
    }
    if (action !== 'confirm' && action !== 'continue') throw conflict('未知创作任务操作。', 400)
    if (run.dramaRevision && !authorizeDrama) throw conflict('请在短剧工作台授权后运行此批分镜。')
    const renderRun = dramaNumbers ? {...run,nextNumbers:dramaNumbers} : run
    const linked = run.stage === 'plan' && run.imageSetId
    if (linked) planRevisionScope(item,run,canvasId)
    const [confirmation,images] = await Promise.all([
      this.prepareConfirmation(item,renderRun,{connectionId,canvasId,drama:Boolean(authorizeDrama),requireAll:Boolean(linked || run.output?.variantPackage && run.stage === 'plan')}),
      linked ? this.imageSets.prepareLinkedConfirmation(item,run,imageSetVersion) : undefined,
    ])
    const approved = !confirmation.needsReview && !images?.needsReview
    const result = await this.change(key,version,(current,target,state)=>{
      if (linked) planRevisionScope(target,current,canvasId)
      if (approved && linked && current.imageSetDocuments?.some(ref=>{
        const source = state.items.find(entry=>entry.id === ref.itemId)
        return !source || !itemMaterials(source).some(row=>row.id === ref.id)
      })) throw conflict('本批使用的简报文档已更新，请用最新资料重新策划图文和视频。')
      images?.apply(target,current,approved)
      signal?.throwIfAborted()
      if (approved && authorizeDrama) authorizeDrama(target,current,confirmation.approvedCosts)
      if (approved || confirmation.needsReview) confirmation.apply(current,target)
      if (approved && current.mixedDelivery?.status === 'planned') {
        const set = this.imageSets.linkedSet(target,current)
        Object.assign(current.mixedDelivery,{status:'waiting',approvalId:set.approvals[0],imageNumbers:set.images.map(row=>row.number)})
      } else if (approved && current.mixedDelivery?.status === 'paused') current.mixedDelivery.status = 'waiting'
      const variantPackage = current.output?.variantPackage
      if (approved && ['planned','paused'].includes(variantPackage?.status)) variantPackage.status = 'waiting'
      if (images?.needsReview && !confirmation.needsReview) {
        current.status = 'needsReview'
        current.error = '组图生成配置已更新，请核对后确认。'
      }
    })
    if (approved) {
      this.wake(itemId)
      if (linked) this.imageSets.wake(itemId)
    }
    return result
  }

  async prepareConfirmation(item,run,{connectionId,canvasId,requireAll = false,drama = false} = {}) {
    const needsReview = patch => ({needsReview:true,apply:current=>Object.assign(current,patch),error:patch.error})
    if (!['draft','needsReview','failed','partial','stopped'].includes(run.status)) throw conflict('任务正在运行或已经完成。')
    if (canvasId && run.canvasId && run.canvasId !== canvasId) throw conflict('请回到任务所在画布。')
    if (Object.values(run.visualJobs || {}).some(visualPending)) throw conflict('请等参考图生成结束后再确认视频。')
    if (run.stage === 'plan' && Object.values(run.visualJobs || {}).some(job=>job.status !== 'completed')) {
      throw conflict('请先复查、替换或取消指定尚未完成的参考图。')
    }
    const reviewed = await this.review(item, { ...run, connectionId:connectionId || run.connectionId },{confirming:true})
    const includeCampaign = run.stage === 'plan' && run.campaign && !run.nextVideoOnly
    if (includeCampaign) {
      const poster = reviewed.campaign.poster
      if (!poster.recipe || poster.recipe.id !== run.campaign.poster.recipe?.id) {
        return needsReview({campaign:reviewed.campaign,status:'needsReview',error:poster.error || '海报线路、素材或尺寸有更新，请核对后确认。'})
      }
    }
    const approvingVocal = run.stage === 'plan' && run.music?.kind === 'vocal'
    if (approvingVocal) {
      if (!reviewed.music.route) throw conflict('当前中转账号未同步到 MiniMax Music 3 演唱线路。')
      if (JSON.stringify(run.music.route) !== JSON.stringify(reviewed.music.route)) {
        return needsReview({music:reviewed.music,status:'needsReview',error:'演唱线路已更新，请核对后确认。'})
      }
    } else if (run.stage === 'plan' && run.music && (!this.composeMusic || !run.music.selection?.model || !run.music.seconds)) {
      throw conflict('请选择可用的文字模型，更新配乐预览后再确认。')
    }
    if (!approvingVocal && ((run.stage === 'plan' && run.soundtrackRequested) || run.plan.musicVideo)) {
      if (reviewed.soundtrackError || !reviewed.soundtrack?.duration) throw conflict(reviewed.soundtrackError || '请选择已保存的配乐，或取消本批配乐。')
      if (JSON.stringify(run.soundtrack) !== JSON.stringify(reviewed.soundtrack)) {
        return needsReview({soundtrack:reviewed.soundtrack,soundtrackError:undefined,status:'needsReview',error:'配乐文件已更新，请核对后重新确认。'})
      }
    }
    if (run.shotRevision?.repair?.kind === 'cut') {
      await this.checkedCutReport(run,run.shotRevision.number,run.shotRevision.repair.auditId)
    } else if (run.shotRevision?.repair) {
      const {step,repair,source} = run.shotRevision
      const take = source || step
      const check = repair.kind === 'technical' ? take.quality : take.visualReview
      if (!check?.asset || check.asset !== await this.videoAsset?.(take)) throw conflict('成片文件已变化，请取消重做并重新审核。')
    }
    const {selected,eligible,eligibleVoice} = approvalSelection(reviewed)
    if (run.voiceTrack && run.stage === 'plan') {
      if (usesRecordedCaptions(run) && !this.transcribeVoiceTrack) throw conflict('当前工作台无法转写旁白字幕。')
      if (reviewed.voiceTrackError || !reviewed.voiceTrack?.duration) throw conflict(reviewed.voiceTrackError || '请重新选择旁白录音。')
      if (JSON.stringify(run.voiceTrack) !== JSON.stringify(reviewed.voiceTrack)) {
        return needsReview({voiceTrack:reviewed.voiceTrack,voiceTrackError:undefined,status:'needsReview',error:'旁白录音已更新，请试听预览后重新确认。'})
      }
      if (selected.length !== run.plan.shots.length || reviewed.steps.some(step=>step.status === 'excluded')) {
        throw conflict('整片旁白需要完整分镜。请预览整批后确认。')
      }
    }
    if (run.stage === 'plan' && automaticPackage(run) && (selected.length !== run.plan.shots.length ||
        reviewed.steps.some(step=>step.status === 'excluded'))) {
      throw conflict('自动打包需要本批完整成片，请在预览中纳入全部分镜。')
    }
    if (requireAll && reviewed.steps.some(step=>eligible(step) && step.waitForCanvas)) {
      throw Object.assign(conflict('原画布暂未连接，请等画布连接后再次确认。已保留生成预览。'),{waitForCanvas:true})
    }
    const comparable = step => [step.number,step.line,step.offset,step.limit,step.route,step.price,step.prerequisites,step.recipe,step.output,step.error]
    const comparableWork = task => [...task.steps.filter(eligible),...(task.narration || []).filter(eligibleVoice)].map(comparable)
    if (!drama && JSON.stringify(comparableWork(run)) !== JSON.stringify(comparableWork(reviewed))) {
      return needsReview({steps:reviewed.steps,narration:reviewed.narration,choices:reviewed.choices,visualSlots:reviewed.visualSlots,
        status:'needsReview',error:'生成配置、素材或费用已更新。请检查预览后确认。'})
    }
    if (requireAll || run.stage === 'plan' && run.voiceTrack) {
      const blocked = [...reviewed.steps.filter(eligible),...reviewed.narration.filter(eligibleVoice)].find(step=>!step.recipe || step.error)
      if (blocked) throw conflict(`第 ${blocked.number} 镜：${blocked.error || '当前没有可用的生成配置。'}`)
    }
    if (![...reviewed.steps,...reviewed.narration].some(step => eligible(step) && step.recipe && !step.error) &&
        !reviewed.steps.some(step => step.status === 'completed') && !reviewed.steps.every(step => step.status === 'excluded')) {
      throw conflict('请先处理镜头的模型或素材问题。')
    }
    if (run.shotRevision && !reviewed.steps.some(step => eligible(step) && step.recipe && !step.error)) {
      throw conflict('本镜暂时无法生成，请调整模型或素材。')
    }
    if (run.nextVideoOnly && !reviewed.steps.some(step=>eligible(step) && step.recipe && !step.error)) {
      throw conflict('本次选择的视频镜头暂时无法重试，请核对原任务的素材或生成工具。')
    }
    const cutApprovals = run.cutAuditAfterDelivery && !run.nextVideoOnly ? plannedCutAudits(reviewed) : []
    return {approvedCosts:drama ? summarizeApprovalCosts(creativeApprovalCosts(reviewed)) : undefined,apply:(current,target)=>{
      if (current.shotRevision && current.shotRevision.activeVersionId !== activeRevisionVersion(target,current.shotRevision.step,current.canvasId,current)) {
        throw conflict(current.shotRevision.repair ? '画布已切换到其他视频版本。请取消重做并从原审核结果重新打开。'
          : '画布已切换到其他视频版本。请更新本镜预览后重新确认。')
      }
      this.applyPlan(target,current,selected)
      if (includeCampaign) {
        current.campaign.savedCopy = snapshot(current.campaign.copy)
        current.campaign.poster = {...reviewed.campaign.poster,status:'queued',version:1,requestId:randomUUID()}
        if (current.campaign.autoPackage?.status === 'planned') current.campaign.autoPackage.status = 'waiting'
      }
      if (current.campaign?.autoPackage?.status === 'paused') current.campaign.autoPackage.status = 'waiting'
      if (current.shotRevision && !current.shotRevision.confirmed) {
        const {number,shot,version:priorVersion} = current.shotRevision
        const originalPlan = snapshot(current.plan)
        originalPlan.shots[number - 1] = shot
        if (JSON.stringify(originalPlan) !== JSON.stringify(current.plan)) (current.planHistory ||= []).push({version:priorVersion,plan:originalPlan,recordedAt:Date.now()})
      }
      current.visualApproval = randomUUID()
      current.steps = reviewed.steps.map(step => eligible(step)
        ? { ...step, ...(step.recipe && !step.error ? { status:'queued', bound:false, requestId:randomUUID(),
          preparation:this.prepareInputs && needsPreparation(step.recipe) ? {status:'queued',approval:current.visualApproval} : undefined,
          auditAfterDelivery:current.nextVideoOnly ? undefined : current.auditAfterDelivery,
          ...(!usesAuxiliaryCanvas(target,current) && {
            activeVersionId:getActiveVideoVersionId(target.videoProject?.shots?.[step.number - 1]),
            selectionRevision:target.videoProject?.shots?.[step.number - 1]?.videoSelectionRevision ?? 0,
          }) } : { status:'failed' }) }
        : step)
      for (const {number,source,sourceAsset} of cutApprovals) {
        const left = current.steps.find(step=>step.number === number - 1)
        const right = current.steps.find(step=>step.number === number)
        if (right?.status === 'queued' && (source || left?.status === 'queued')) {
          right.cutAuditApproval = {selection:current.cutAuditAfterDelivery,...(source ? {source,sourceAsset} : {leftRequestId:left.requestId})}
        }
      }
      for (const step of current.steps) {
        const continuation = step.recipe?.continuation
        if (step.status !== 'queued' || !eligible(reviewed.steps.find(row=>row.number === step.number)) || !continuation || continuation.source) continue
        const source = current.steps.find(row=>row.number === continuation.number)
        if (!source?.requestId || source.status !== 'queued') throw conflict(`请把第 ${continuation.number} 镜纳入本次生成，或先完成它再确认。`)
        step.continuationRequestId = source.requestId
      }
      current.narration = (current.shotRevision ? current.narration : reviewed.narration).map(step => eligibleVoice(step)
        ? { ...step, ...(step.recipe && !step.error ? { status:'queued', requestId:randomUUID() } : { status:'failed' }) }
        : step)
      if (current.stage === 'plan' && usesRecordedCaptions(current)) {
        current.voiceCaptions = {requestId:randomUUID(),status:'queued'}
      }
      current.visualSlots = reviewed.visualSlots
      if (!current.audioModel) current.audioModel = current.narration.find(step => step.status === 'queued')?.recipe.provider
      if (!current.shotRevision && !current.nextVideoOnly && current.music?.status === 'draft') {
        current.music = {...reviewed.music,requestId:randomUUID(),status:'queued'}
      }
      const approvedEffects = reviewed.steps.filter(step=>!current.nextVideoOnly && selected.includes(step.number) && step.status !== 'excluded' &&
        (current.stage === 'plan' || reviewed.nextNumbers?.includes(step.number) || eligible(step)) &&
        current.plan.shots[step.number - 1]?.soundEffects?.length).map(step=>step.number)
      if (approvedEffects.length) current.effectNumbers = [...new Set([...(current.effectNumbers || []),...approvedEffects])]
      current.stage = 'execute'
      current.confirmedNumbers = selected
      current.bound = false
      current.connectionId = reviewed.connectionId
      current.stop = false
      current.status = statuses(current)
      current.error = undefined
      if (current.shotRevision) {
        current.shotRevision.confirmed = true
        delete current.shotRevision.priorAttempt
      }
      else delete current.nextNumbers
      delete current.nextVideoOnly
    }}
  }

  applyPlan(item, run, confirmedNumbers) {
    run.auxiliaryCanvas = usesAuxiliaryCanvas(item,run)
    if (run.auxiliaryCanvas) return
    if (!matchesCreativeSource(item,run)) throw conflict('项目脚本或分镜已更新，请基于最新内容创建方案。')
    const previous = item.videoProject
    const structural = run.shotKeys && (run.shotKeys.length !== previous?.shots?.length ||
      previous.shots.some((row,index)=>projectShotKey(row,index) !== run.shotKeys[index]))
    const carried = structural ? mergeProjectStoryboardStructure(previous,run.shotKeys) : {shots:previous?.shots}
    const affected = run.shotRevision ? [run.shotRevision.number] : previous?.shots?.length
      ? (confirmedNumbers || run.scopeNumbers)?.filter(number=>!run.scopeNumbers?.length || run.scopeNumbers.includes(number)) : undefined
    const pinned = run.visualReferences ? new Map([...itemMaterials(item),...(run.references || [])].map(row=>[row.id,row])) : new Map()
    const pinIds = new Set(Object.values(run.visualReferences || {}))
    const references = (shot,index) => {
      if (affected?.length && !affected.includes(index + 1)) return shot?.referenceMaterials
      const explicit = Object.hasOwn(run.shotReferences || {},index + 1)
      const base = referencesForShot(run,index + 1).filter(row=>explicit || !pinIds.has(row.id))
      const assigned = (run.plan.shots[index]?.visualRefs || []).map(key=>pinned.get(run.visualReferences?.[key]))
        .filter(row=>row?.kind === 'image')
      const rows = [...base,...assigned].filter(row=>isGenerationMaterial(row) && row.src)
      if (!rows.length && !shot?.referenceMaterials && !Object.hasOwn(run.shotReferences || {},index + 1)) return
      return [...new Map(rows.map(row=>[row.src,row])).values()].map(({id,kind,title,src})=>({id,kind,title,src}))
    }
    if (previous?.shots?.length && ((!structural && previous.shots.length !== run.plan.shots.length) || previous.ratio !== run.plan.ratio)) throw conflict('已有分镜请保留原画幅。')
    if (structural && (previous?.shots?.some(shot=>['submitting','processing','waiting','unknown'].includes(getShotVideoTask(shot)?.status)) ||
        item.creativeRuns?.some(other=>other.id !== run.id && other.stage === 'execute' && !usesAuxiliaryCanvas(item,other) &&
          other.steps.some(step=>['queued','generating','submitting','unknown'].includes(step.status))))) {
      throw conflict('项目还有镜头正在生成或待核对，请在原任务结束后再保存分镜顺序。')
    }
    if (previous?.shots?.some((shot, index) => {
      if (affected?.length && !affected.includes(index + 1)) return false
      const task = getShotVideoTask(shot)
      return task && ['submitting','processing','waiting','unknown'].includes(task.status) &&
        (editableFields.some(field => String(shot[field] ?? '') !== String(run.plan.shots[index]?.[field] ?? '')) ||
          Boolean(shot.continueFromPrevious) !== Boolean(run.plan.shots[index]?.continueFromPrevious) ||
          JSON.stringify(shot.sourceClip) !== JSON.stringify(run.plan.shots[index]?.sourceClip) ||
          JSON.stringify(shot.referenceMaterials || []) !== JSON.stringify(references(shot,index) || []))
    })) throw conflict('有镜头正在生成，请等该镜头结束再修改分镜。')
    item.videoProject = {
      ...(previous || { createdAt:new Date().toISOString(), status:'storyboard' }),
      ...(structural && {storyboardArchive:carried.archive,...(carried.graph && {toonflow:carried.graph})}),
      title:run.plan.title, ratio:run.plan.ratio, seconds:run.plan.seconds, style:run.plan.style, characters:run.plan.characters,
      ...(run.plan.musicVideo && {musicVideo:run.plan.musicVideo,musicVideoTrack:run.soundtrack}),
      ...(run.plan.notice && {referenceNotice:run.plan.notice}),
      ...(run.plan.visualDesign && !item.dramaPipeline?.assetsMigrated && { visualDesign:run.plan.visualDesign }),
      ...(run.plan.voiceDirections && {voiceDirections:run.plan.voiceDirections}),
      shots:run.plan.shots.map((shot, index) => {
        const existing = carried.shots?.[index]
        if (affected?.length && !affected.includes(index + 1) && existing) {
          if (!structural) return existing
          const retained = {...existing,no:index+1,storyboardKey:run.shotKeys[index]}
          if (!shot.continueFromPrevious) {
            delete retained.continueFromPrevious
            delete retained.continuityReason
          }
          return retained
        }
        const merged = {...existing,...shot,...(run.shotKeys && {storyboardKey:run.shotKeys[index]})}
        if (!shot.soundEffects?.length) delete merged.soundEffects
        if (!shot.continueFromPrevious) delete merged.continueFromPrevious
        if (!shot.continuityReason) delete merged.continuityReason
        const source = run.footageSources?.find(row=>row.id === shot.sourceClip?.id)
        if (shot.sourceClip && source) merged.sourceMedia = {id:source.id,kind:'video',title:source.title,src:source.src}
        else {
          delete merged.sourceClip
          delete merged.sourceMedia
        }
        const savedReferences = references(existing,index)
        if (savedReferences) merged.referenceMaterials = savedReferences
        return merged
      }),
    }
    run.sourceRevision = creativeSourceRevision(item)
  }

  async change(key, version, update) {
    return this.store.mutate('更新视频创作任务', state => {
      const { item, run } = scopedRun(state, key.itemId, key.threadId, key.runId)
      if (version != null && run.version !== version) throw conflict('任务已更新，请查看最新进度。')
      update(run, item, state)
      run.version++
      run.updatedAt = Date.now()
      return publicRun(run,item.creativeRuns)
    }, { undoable:false })
  }

  async narrationRetryAction(key,run,{action,number,line,audioModel,signal}) {
    if (run.stage !== 'execute' || !this.previewNarration || !this.narrate ||
        !Number.isSafeInteger(number) || number < 1 || line != null && (!Number.isSafeInteger(line) || line < 1)) {
      throw conflict('找不到要重试的配音。',400)
    }
    const voiceKey = voiceJobKey({number,line})
    const prior = run.narrationRetry
    const matchingPreview = prior && voiceJobKey(prior) === voiceKey
    if (action === 'cancelNarrationRetry') {
      if (!matchingPreview) throw conflict('配音重试预览已更新。')
      return this.change(key,run.version,current=>{delete current.narrationRetry})
    }
    const step = run.narration?.find(row=>voiceJobKey(row) === voiceKey)
    if (!step || !['failed','paused'].includes(step.status)) throw conflict('请先复查原配音任务，或选择已失败或暂停的配音。')
    const confirming = action === 'confirmNarrationRetry'
    if (confirming && (!matchingPreview || prior.requestId !== step.requestId || prior.status !== step.status)) {
      throw conflict('配音已变化，请重新预览。')
    }
    const model = confirming ? prior.model : audioModel ?? (matchingPreview ? prior.model : step.recipe?.provider || run.audioModel || '')
    if (typeof model !== 'string' || model.length > 300) throw conflict('配音模型无效。',400)
    const {narration, audioModels} = await this.previewNarration({...run,nextNumbers:[number],audioModel:model},{preserveCast:true})
    signal?.throwIfAborted()
    const fresh = narration.find(row=>voiceJobKey(row) === voiceKey)
    if (!fresh) throw conflict('这句配音的台词已更新，请重新预览本镜。')
    const shot = run.plan.shots.find(row=>row.no === number)
    const text = fresh.recipe?.text || (shot && dialogueSlots(shot).find(row=>(row.line || 0) === (line || 0))?.text)
    const draft = {number,line,model,requestId:step.requestId,status:step.status,step:fresh,text,
      choices:(audioModels || []).map(({id,label})=>({id,label:label || id}))}
    if (!confirming || prior.text !== draft.text || JSON.stringify(prior.step) !== JSON.stringify(fresh)) {
      if (confirming) draft.notice = '配音模型或设置已变化，请核对后确认。'
      return this.change(key,run.version,current=>{current.narrationRetry=draft})
    }
    if (fresh.error || !fresh.recipe) throw conflict(fresh.error || '请选择可用的配音模型。')
    const src = step.requestId && await this.recoverNarration?.(key.itemId,step)
    signal?.throwIfAborted()
    const changed = await this.change(key,run.version,current=>{
      const index = current.narration.findIndex(row=>voiceJobKey(row) === voiceKey)
      current.narration[index] = src ? {...step,status:'completed',src,error:undefined}
        : {...fresh,status:'queued',requestId:randomUUID(),...(current.stop && {resumeAfterStop:true})}
      delete current.narrationRetry
      current.status = statuses(current)
    })
    this.wake(key.itemId)
    return changed
  }

  async queueVisualAsset(key,item,run,assetKey,recheck) {
    if (run.stage !== 'plan' || !run.plan.visualDesign?.assets.some(asset=>asset.key === assetKey) ||
        !this.prepareVisualAsset || !this.generateVisualAsset) throw conflict('请在分镜草案中选择人物或场景。')
    const prior = visualJob(run,assetKey)
    if (visualPending(prior)) throw conflict('这张参考图正在生成。')
    if (recheck && prior?.status !== 'unknown') throw conflict('没有需要核对的参考图任务。')
    const definition = visualDefinition(run,assetKey)
    if (!recheck && prior?.status === 'unknown' && (!prior.definition || prior.definition === definition)) {
      throw conflict('这张参考图的提交结果待核对，请复查原任务。')
    }
    let job
    if (recheck) {
      if (prior.definition && prior.definition !== definition) throw conflict('人物或场景设定已更新，请为当前设定选择参考图。')
      job = {...prior,status:'queued',recoverOnly:true,error:undefined}
    } else {
      const preview = run.visualSlots?.find(slot=>slot.key === assetKey)
      const current = await this.prepareVisualAsset(item,run,assetKey)
      if (!current.recipe?.provider || current.recipe.file) throw conflict('已有可用的参考图，请在当前设定中查看。')
      if (preview?.recipe?.id !== current.recipe.id || preview.model !== current.model || visualAssetRouteKey(preview.recipe) !== visualAssetRouteKey(current.recipe)) {
        return this.change(key,run.version,draft=>{
          draft.visualSlots = [...(draft.visualSlots || []).filter(slot=>slot.key !== assetKey),{key:assetKey,...current}]
          draft.error = '图片模型或参考图已更新，请核对后再生成。'
        })
      }
      if (['submitting','unknown'].includes(current.status)) throw conflict(current.error || '这张参考图的提交结果待核对。')
      job = newVisualJob(run,assetKey,current.recipe)
    }
    const checked = await this.change(key,run.version,draft=>{
      draft.visualJobs ||= {}
      draft.visualJobs[assetKey] = job
      draft.error = undefined
    })
    this.wakeVisual(key.itemId)
    return checked
  }

  async previewVisualDraft(item,run,assetKeys,canvasId,provider,record) {
    if (!this.prepareVisualAsset) throw conflict('当前环境没有可用的参考图生成工具。',503)
    const slots = await Promise.all(assetKeys.map(async key=>{
      try { return {key,...await this.prepareVisualAsset(item,run,key,provider)} }
      catch (error) { return {key,error:errorText(error)} }
    }))
    const rows = slots.map(slot=>{
      const asset = run.plan.visualDesign.assets.find(row=>row.key === slot.key)
      const job = visualJob(run,slot.key)
      const priorUnknown = job?.status === 'unknown' && (!job.definition || job.definition === visualDefinition(run,slot.key))
      const pending = visualPending(job)
      const canGenerate = canDispatchVisual(slot) && !pending && !priorUnknown
      return {key:slot.key,name:asset.name,kind:asset.kind,description:asset.description,model:slot.model,size:slot.recipe?.expectedImage?.size,
        status:canGenerate ? 'pending' : pending ? job.status : slot.recipe?.file ? 'ready' : priorUnknown || slot.status === 'unknown' ? 'unknown' : 'blocked',
        ...(canGenerate && {recipeId:slot.recipe.id,recipeRoute:visualAssetRouteKey(slot.recipe)}),
        ...(!canGenerate && !pending && (slot.error || priorUnknown && job.error) && {error:slot.error || job.error}),
      }
    })
    const draft = {canvasId,rows,status:'pending',...(provider && {provider})}
    await this.change({itemId:item.id,threadId:run.threadId,runId:run.id},run.version,(current,_item,state)=>{
      if (!provider) current.visualSlots = [...(current.visualSlots || []).filter(slot=>!assetKeys.includes(slot.key)),...slots]
      record(state,draft)
    })
  }

  async confirmVisualDraft(state,key,item,run,{ version,canvasId,messageId }) {
    const draft = pendingVisualDraft(state,key,messageId)
    if (!draft) throw conflict('找不到这张参考图预览。',404)
    if (draft.canvasId && canvasId !== draft.canvasId || run.canvasId && canvasId !== run.canvasId) {
      throw conflict('请回到参考图预览所在的画布。')
    }
    if (draft.status === 'submitted') return publicRun(run)
    if (version !== run.version || run.stage !== 'plan' || run.status === 'stopped' || !this.prepareVisualAsset || !this.generateVisualAsset) {
      throw conflict('分镜草案已更新，请重新查看参考图预览。')
    }
    const requested = draft.rows.filter(row=>row.recipeId)
    if (!requested.length) throw conflict('这张预览没有待生成的参考图。')
    const jobs = await Promise.all(requested.map(async row=>{
      const prior = visualJob(run,row.key)
      if (visualPending(prior) || prior?.status === 'unknown' && (!prior.definition || prior.definition === visualDefinition(run,row.key))) {
        throw conflict('有参考图正在生成或有待复查，请查看原结果。')
      }
      const slot = await this.prepareVisualAsset(item,run,row.key,draft.provider)
      if (!canDispatchVisual(slot) || slot.recipe.id !== row.recipeId || slot.model !== row.model || slot.recipe.expectedImage?.size !== row.size ||
          row.recipeRoute && row.recipeRoute !== visualAssetRouteKey(slot.recipe)) {
        throw conflict('图片模型、尺寸或设定已变化，请重新预览参考图。')
      }
      return [row.key,newVisualJob(run,row.key,slot.recipe)]
    }))
    try {
      const result = await this.change(key,version,(current,_item,updated)=>{
        const receipt = pendingVisualDraft(updated,key,messageId)
        if (receipt?.status !== 'pending') throw conflict('参考图预览已更新，请查看当前任务。')
        current.visualJobs = {...current.visualJobs,...Object.fromEntries(jobs)}
        receipt.status = 'submitted'
      })
      this.wakeVisual(key.itemId)
      return result
    } catch (error) {
      if (error.status === 409) {
        const latest = await this.store.read()
        if (pendingVisualDraft(latest,key,messageId)?.status === 'submitted') {
          return publicRun(scopedRun(latest,key.itemId,key.threadId,key.runId).run)
        }
      }
      throw error
    }
  }

  wakeVisual(itemId) {
    if (this.closed || !this.generateVisualAsset || this.visualWorkers.has(itemId)) return
    const work = this.tickVisual(itemId).catch(error=>console.error('推进视觉参考图任务失败',error.message))
      .finally(()=>this.visualWorkers.delete(itemId))
    this.visualWorkers.set(itemId,work)
  }

  async tickVisual(itemId) {
    const item = (await this.store.read()).items.find(row=>row.id === itemId)
    const tasks = []
    for (const run of item?.creativeRuns || []) {
      if (run.stage !== 'plan' || this.closed) continue
      for (const [assetKey,job] of Object.entries(run.visualJobs || {})) {
        if (!visualPending(job) || localVisualJobs.has(job.requestId)) continue
        if (job.pid && job.pid !== process.pid && Date.now() - job.startedAt < 5 * 60_000) {
          try { process.kill(job.pid,0); continue }
          catch (error) { if (error.code !== 'ESRCH') continue }
        }
        const key = {itemId,threadId:run.threadId,runId:run.id}
        localVisualJobs.add(job.requestId)
        tasks.push(this.advanceVisual(key,assetKey,job)
          .catch(error=>console.error('推进视觉参考图任务失败',error.message))
          .finally(()=>localVisualJobs.delete(job.requestId)))
        if (tasks.length === 2) return Promise.all(tasks)
      }
    }
    return Promise.all(tasks)
  }

  async updateVisualJob(key,assetKey,previous,values,materialId) {
    return this.store.mutate('记录视觉参考图进度',state=>{
      const item = state.items.find(row=>row.id === key.itemId)
      const run = item?.creativeRuns?.find(row=>row.id === key.runId && row.threadId === main(key.threadId))
      const job = visualJob(run,assetKey)
      if (!job || job.requestId !== previous.requestId || job.status !== previous.status || job.startedAt !== previous.startedAt) return
      Object.assign(job,values)
      if (materialId) {
        const referenceIds = run.visualReferences ||= {}
        referenceIds[assetKey] = materialId
      }
      run.version++
      run.updatedAt = Date.now()
      return snapshot(job)
    }, {undoable:false})
  }

  async advanceVisual(key,assetKey,previous) {
    const job = await this.updateVisualJob(key,assetKey,previous,{status:'submitting',pid:process.pid,startedAt:Date.now()})
    if (!job) return
    const guard = item => {
      const run = item.creativeRuns?.find(row=>row.id === key.runId && row.threadId === main(key.threadId) && row.stage === 'plan')
      const live = visualJob(run,assetKey)
      return live?.requestId === job.requestId && live.status === 'submitting' && live.startedAt === job.startedAt
    }
    try {
      const recover = job.recoverOnly || previous.status === 'submitting'
      let src = recover && await this.recoverVisualAsset?.(key.itemId,job.recipe,job.requestId,guard)
      if (!src && job.recoverOnly) throw Object.assign(new Error('原参考图暂未找到，请核对中转站生图记录。'),{visualAssetPending:true})
      src ||= await this.generateVisualAsset(key.itemId,job.recipe,job.requestId,guard)
      const {item} = scopedRun(await this.store.read(),key.itemId,key.threadId,key.runId)
      const material = itemMaterials(item).find(row=>row.kind === 'image' && row.src === src)
      if (!material) throw Object.assign(new Error('参考图已返回，等待项目素材登记。'),{visualAssetPending:true})
      await this.updateVisualJob(key,assetKey,job,{status:'completed',src,materialId:material.id,pid:undefined,error:undefined},material.id)
    } catch (error) {
      await this.updateVisualJob(key,assetKey,job,{status:error.definiteRejection ? 'failed' : 'unknown',pid:undefined,error:errorText(error)})
      return
    }
    const {item,run} = scopedRun(await this.store.read(),key.itemId,key.threadId,key.runId)
    if (run.stage !== 'plan') return
    const reviewed = await this.review(item,run).catch(()=>null)
    if (reviewed) await this.change(key,run.version,draft=>{
      draft.visualSlots = reviewed.visualSlots
      draft.steps = reviewed.steps
      draft.choices = reviewed.choices
    }).catch(error=>{ if (error.status !== 409) throw error })
  }

  async inspectResult(step, plan) {
    try { return await this.inspectVideo(step,expectedShotVideo(step,plan)) }
    catch { return {status:'unavailable',issues:['文件检查暂不可用，请稍后重新检查。']} }
  }

  async campaignPosterAction(key,item,run,action,provider,version,canvasId) {
    const poster = run.campaign?.poster
    if (!poster || run.stage !== 'execute' || !this.campaignTools) throw conflict('找不到可操作的品牌海报任务。')
    if (version !== (poster.version || 0)) throw conflict('海报任务已更新，请查看最新进度。')
    let next
    if (action === 'recheckCampaignPoster' && poster.status === 'unknown') {
      next = {...poster,status:'queued',recoverOnly:true,error:undefined}
    } else if (action === 'prepareCampaignPoster' && ['draft','failed','paused','review'].includes(poster.status)) {
      next = await this.campaignTools.preview(item,run,{...poster,status:'review',...(provider !== undefined && {provider:campaignProvider(provider)})})
    } else if (action === 'confirmCampaignPoster' && poster.status === 'review') {
      const review = await this.campaignTools.preview(item,run,poster)
      next = review.recipe && review.recipe.id === poster.recipe?.id
        ? {...review,status:'queued',requestId:randomUUID()}
        : {...review,error:review.error || '海报规格已变化，请核对后再确认。'}
    } else throw conflict('海报状态已更新，请查看当前进度。')
    const changed = await this.change(key,null,(current,target)=>{
      planRevisionScope(target,current,canvasId)
      if ((current.campaign?.poster.version || 0) !== version || current.campaign?.poster.status !== poster.status) {
        throw conflict('海报任务已更新，请查看最新进度。')
      }
      current.campaign.poster = {...next,version:version + 1}
      if (action === 'confirmCampaignPoster' && next.status === 'queued') {
        current.campaign.savedCopy = snapshot(current.campaign.copy)
        if (current.campaign.autoPackage?.status === 'paused') {
          current.campaign.autoPackage.status = 'waiting'
        }
      }
    })
    this.wakeCampaign(key.itemId)
    return changed
  }

  wakeCampaign(itemId) {
    if (this.closed || !this.campaignTools || this.campaignWorkers.has(itemId)) return
    const work = this.tickCampaign(itemId).catch(error=>console.error('推进品牌海报任务失败',error.message))
      .finally(()=>this.campaignWorkers.delete(itemId))
    this.campaignWorkers.set(itemId,work)
  }

  wakeCampaignDelivery(itemId) {
    if (this.closed || this.campaignDeliveryWorkers.has(itemId)) return
    const work = this.tickCampaignDelivery(itemId).catch(error=>console.error('推进品牌交付失败',error.message))
      .finally(()=>this.campaignDeliveryWorkers.delete(itemId))
    this.campaignDeliveryWorkers.set(itemId,work)
  }

  async tickCampaignDelivery(itemId) {
    const item = (await this.store.read()).items.find(row=>row.id === itemId)
    for (const run of item?.creativeRuns || []) {
      if (this.closed || !canPackageCampaign(run)) continue
      const key = {itemId,threadId:run.threadId,runId:run.id}
      const claimed = await this.store.mutate('确认品牌交付文件',state=>{
        const {run:current} = scopedRun(state,itemId,key.threadId,key.runId)
        if (!canPackageCampaign(current)) return
        const job = current.campaign.autoPackage
        if (job.status === 'packing' && job.pid && job.pid !== process.pid &&
            Date.now() - (job.startedAt || 0) < campaignPackageTimeout(job.videoFormats) + 5_000) {
          try { process.kill(job.pid,0); return }
          catch (error) { if (error.code !== 'ESRCH') return }
        }
        current.version++
        current.updatedAt = Date.now()
        const fileId = current.output.job.fileId
        try {
          const {identity} = campaignDeliverySource(current,campaignFiles(current,[fileId]),job.videoFormats)
          if (job.identity && (job.identity !== identity || job.fileId !== fileId)) throw conflict('原交付文件已变化，请核对后选择成片打包。')
          Object.assign(job,{status:'packing',identity,fileId,attemptId:randomUUID(),pid:process.pid,startedAt:Date.now(),error:undefined})
          return snapshot(current)
        } catch (error) {
          Object.assign(job,{status:'failed',error:errorText(error),pid:undefined})
        }
      },{undoable:false})
      if (!claimed) continue
      const {attemptId,fileId} = claimed.campaign.autoPackage
      try {
        await this.packageCampaign(key,claimed,[fileId],undefined,(_state,record,current)=>{
          const job = current.campaign.autoPackage
          if (job?.attemptId !== attemptId || !canPackageCampaign(current) || current.output.job.fileId !== fileId) {
            throw conflict('原品牌交付任务已变化。')
          }
          Object.assign(job,{status:'completed',packageKey:record.key,pid:undefined})
        },{useCampaignFormats:true})
      } catch (error) {
        await this.change(key,null,current=>{
          const job = current.campaign?.autoPackage
          if (job?.attemptId === attemptId && job.status === 'packing') {
            Object.assign(job,{status:'failed',error:errorText(error),pid:undefined})
          }
        })
      }
      return
    }
  }

  completedMixedImages(set,job) {
    if (!job?.imageNumbers?.length || !job.approvalId || set?.approvals?.[0] !== job.approvalId ||
        set.images.length !== job.imageNumbers.length) return
    const rows = job.imageNumbers.map(number=>set.images.find(row=>row.number === number))
    if (rows.every(row=>row?.status === 'completed')) return rows
  }

  automaticPackageInputs(item,run) {
    const job = automaticPackage(run)
    if (!job || run.stage !== 'execute') return
    const images = run.mixedDelivery ? this.completedMixedImages(this.imageSets?.linkedSet(item,run),job) : []
    const fileId = job.fileId || (run.output?.job?.status === 'completed' && run.output.job.fileId)
    if (images && fileId) return {images,fileId}
  }

  automaticPackageSource(item,run) {
    const input = this.automaticPackageInputs(item,run)
    if (!input) throw conflict(run.mixedDelivery ? '请先完成本批组图和成片导出。' : '请先完成原成片导出。')
    const file = numberedCreativeExports(run).find(row=>row.id === input.fileId)
    const asset = file?.registeredAsset || file?.fileCheck?.asset
    const job = automaticPackage(run)
    const fileRevision = job.fileRevision || run.output?.job?.revision
    const receipt = job.receiptAsset || run.output?.job?.receiptAsset
    const subtitleMode = run.output?.options?.subtitleMode
    if (!file || !asset || !['passed','warning'].includes(file.checked) || file.error) {
      throw conflict('本批导出的成片无法核对，请先检查原导出文件。')
    }
    if (!fileRevision || file.revision !== fileRevision || !receipt || registeredExportReceipt(file) !== receipt) {
      throw conflict('本批成片与确认的 FreeCut 导出记录不一致。')
    }
    if (subtitleMode === 'sidecar' && file.subtitle === undefined) throw conflict('本批成片的独立字幕登记不完整。')
    const title = run.plan.title
    const formats = run.output.formats
    const images = input.images.map(({number,title,src,sha256,requestId})=>({number,title,src,sha256,requestId}))
    const identity = createHash('sha256').update(JSON.stringify([item.id,run.id,run.imageSetId,job.approvalId,
      title,file.id,file.versionNumber,receipt,subtitleMode,images,...(formats ? [formats] : [])])).digest('hex')
    const record = job.record
    return {title,file,images,formats,identity,receipt,subtitleMode,packages:record ? [record] : []}
  }

  wakeAutomaticPackage(itemId) {
    if (this.closed || this.automaticPackageWorkers.has(itemId)) return
    const work = this.tickAutomaticPackage(itemId).catch(error=>console.error('推进自动交付失败',error.message))
      .finally(()=>this.automaticPackageWorkers.delete(itemId))
    this.automaticPackageWorkers.set(itemId,work)
  }

  async tickAutomaticPackage(itemId) {
    const item = (await this.store.read()).items.find(row=>row.id === itemId)
    for (const run of item?.creativeRuns || []) {
      if (this.closed || !automaticPackagePending(run) || !this.automaticPackageInputs(item,run)) continue
      const key = {itemId,threadId:run.threadId,runId:run.id}
      const claim = await this.store.mutate('登记自动交付',state=>{
        const {item:target,run:current} = scopedRun(state,itemId,key.threadId,key.runId)
        if (!automaticPackagePending(current) || !this.automaticPackageInputs(target,current)) return
        const job = automaticPackage(current)
        if (job.status === 'packing' && job.pid && job.pid !== process.pid && Date.now() - job.startedAt < campaignPackageTimeout(current.output?.formats) + 5000) {
          try { process.kill(job.pid,0); return }
          catch (error) { if (error.code !== 'ESRCH') return }
        }
        current.version++
        current.updatedAt = Date.now()
        try {
          const source = this.automaticPackageSource(target,current)
          if (job.identity && job.identity !== source.identity) throw conflict('原交付素材已变化，请核对本批成片和原图后重试。')
          const attemptId = randomUUID()
          Object.assign(job,{status:'packing',attemptId,identity:source.identity,fileId:source.file.id,fileRevision:source.file.revision,
            receiptAsset:source.receipt,pid:process.pid,startedAt:Date.now(),error:undefined})
          return {source,attemptId}
        } catch (error) {
          Object.assign(job,{status:'failed',error:errorText(error),pid:undefined})
        }
      },{undoable:false})
      if (!claim) continue
      const {source,attemptId} = claim
      try {
        const record = await buildBriefDeliveryPackage(this.store,source,[{title:source.title,file:source.file,scope:[run.id]}],
          AbortSignal.timeout(campaignPackageTimeout(source.formats)))
        await this.change(key,null,(current,target)=>{
          const job = automaticPackage(current)
          if (job?.attemptId !== attemptId || job.status !== 'packing') return
          if (this.automaticPackageSource(target,current).identity !== source.identity || job.record && job.record.key !== record.key) {
            throw conflict('原交付素材已变化，请核对本批成片和原图后重试。')
          }
          Object.assign(job,{status:'completed',record,pid:undefined})
        })
      } catch (error) {
        await this.change(key,null,current=>{
          const job = automaticPackage(current)
          if (job?.attemptId === attemptId && job.status === 'packing') Object.assign(job,{status:'failed',error:errorText(error),pid:undefined})
        })
      }
      return
    }
  }

  async tickCampaign(itemId) {
    const item = (await this.store.read()).items.find(row=>row.id === itemId)
    for (const run of item?.creativeRuns || []) {
      const poster = run.campaign?.poster
      if (this.closed || run.stage !== 'execute' || !campaignPosterActive(poster) || localVisualJobs.has(poster.requestId)) continue
      if (poster.status === 'submitting' && poster.pid !== process.pid && poster.pid && Date.now() - poster.startedAt < 5 * 60_000) {
        try { process.kill(poster.pid,0); continue }
        catch (error) { if (error.code !== 'ESRCH') continue }
      }
      const live = target => target?.creativeRuns?.find(row=>row.id === run.id && row.threadId === run.threadId)?.campaign?.poster
      const update = (expected,patch) => this.store.mutate('记录海报生成进度',state=>{
        const project = state.items.find(row=>row.id === itemId)
        const current = live(project)
        if (!current || current.requestId !== expected.requestId || current.status !== expected.status || current.startedAt !== expected.startedAt) return
        if (patch.dispatchedAt && current.stopRequested) return
        Object.assign(current,patch)
        current.version = (current.version || 0) + 1
        const task = project.creativeRuns.find(row=>row.id === run.id && row.threadId === run.threadId)
        task.version++
        task.updatedAt = Date.now()
        return snapshot(current)
      },{undoable:false})
      localVisualJobs.add(poster.requestId)
      try {
        const job = await update(poster,{status:'submitting',pid:process.pid,startedAt:Date.now()})
        if (!job) continue
        const guard = target => {
          const current = live(target)
          return current?.requestId === job.requestId && current.status === 'submitting' && current.startedAt === job.startedAt
        }
        try {
          const src = await this.campaignTools.execute(itemId,job,guard,async()=>{
            if (!await update(job,{dispatchedAt:Date.now()})) throw Object.assign(new Error('海报尚未提交。'),{paused:true})
          },job.recoverOnly || poster.status === 'submitting')
          const sha256 = await creativeVisualFileHash(this.store,src,'宣传海报')
          await update(job,{status:'completed',src,sha256,error:undefined,pid:undefined})
        } catch (error) {
          await update(job,{status:error.paused ? 'paused' : error.definiteRejection ? 'failed' : 'unknown',error:errorText(error),pid:undefined})
        }
      } finally { localVisualJobs.delete(poster.requestId) }
      break
    }
  }

  async prepareShotAudit(run,{numbers,mode,selection,shots,id=randomUUID()}) {
    if (!this.inspectVideo) throw conflict('当前设备暂不可检查视频文件。',503)
    if (hasShotReview(run)) throw conflict('请先完成或关闭本镜重做预览。')
    if (mode === 'frames' && !(this.reviewVideo && selection?.provider && selection?.model)) throw conflict('请选择支持图片输入的模型。',400)
    if (numbers !== undefined && (!Array.isArray(numbers) || !numbers.length || numbers.length > run.steps.length ||
      numbers.some(number=>!Number.isInteger(number) || !run.steps.some(step=>step.number === number && hasDelivery(step))))) {
      throw conflict('请指定本批已经完成的镜头。',400)
    }
    const input = run.steps.filter(step=>hasDelivery(step) && (!numbers || numbers.includes(step.number)))
    if (!input.length) throw conflict('本批尚无可审核的成片。',400)
    if (input.some(openAudit)) throw conflict('本次选择的镜头正在审核，请等待审核结果。')
    if (shots && (shots.length !== input.length || input.some(step=>!shots.some(row=>row.number === step.number && row.versionId === step.versionId)))) {
      throw conflict('所选镜头的成片版本已变化，请重新选择。')
    }
    const assets = shots && this.videoAsset ? await Promise.all(input.map(async step=>await this.videoAsset(step) || null)) : null
    if (mode === 'frames' && assets && input.some((step,index)=>assets[index] && step.uncertainVisualAsset === assets[index])) {
      throw conflict('所选镜头的上次模型复核结果待核对。可以先重新检查文件。')
    }
    return {numbers:input.map(step=>step.number),apply:current=>{
      if (current.version !== run.version) throw conflict('审核范围已变化，请重新选择成片。')
      const targets = input.map(row=>current.steps.find(step=>row.number === step.number && row.versionId === step.versionId && row.src === step.src))
      if (targets.some(step=>!step || openAudit(step))) throw conflict('审核范围已变化，请重新选择成片。')
      targets.forEach((step,index)=>{
        step.audit = {id,mode,selection,status:'queued',...(assets && {asset:assets[index]})}
      })
    }}
  }

  async queueAudit(key,run,{numbers,mode,selection,onAudit}) {
    const prepared = await this.prepareShotAudit(run,{numbers,mode,selection})
    const result = await this.change(key,run.version,(current,_item,state)=>{
      prepared.apply(current)
      onAudit?.(state,prepared.numbers)
    })
    this.wakeAudit(key.itemId)
    return result
  }

  async queueExportAudit(key,run,file,mode,selection,onAudit) {
    if (!this.inspectVideo) throw conflict('当前设备暂不可检查视频文件。',503)
    if (hasShotReview(run)) throw conflict('请先完成或关闭本镜重做预览。')
    if (mode === 'frames' && !(this.reviewExport && selection?.provider && selection?.model)) throw conflict('请选择支持图片输入的模型。',400)
    const asset = await this.videoAsset?.(file)
    if (mode === 'frames' && !asset) throw conflict('导出文件暂不可读取，请先检查成片文件。',422)
    const result = await this.change(key,run.version,(current,_item,state)=>{
      const target = auditTarget(current,file)
      if (!target || openAudit(target)) throw conflict('此导出版本正在审核或已变化，请查看最新进度。')
      if (mode === 'frames' && asset && target.uncertainVisualAsset === asset) {
        throw conflict('上次模型复核结果待核对。可先检查成片文件。')
      }
      target.audit = {id:randomUUID(),mode,selection,status:'queued',asset}
      onAudit?.(state,file)
    })
    this.wakeAudit(key.itemId)
    return result
  }

  async checkedCutReport(run,number,auditId) {
    const pair = creativeCutPairs(run).find(([,after])=>after.number === number)
    const entry = pair && cutAuditFor(run,pair)
    if (typeof auditId !== 'string' || entry?.audit?.id !== auditId || entry.audit.status !== 'done' || !entry.audit.report?.suggestion) {
      throw conflict('衔接复核结果已变化，请重新复核。')
    }
    const assets = await Promise.all(pair.map(take=>this.videoAsset?.(take)))
    if (assets.some((asset,i)=>!asset || asset !== entry.audit.assets[i])) throw conflict('衔接镜头的文件已变化，请重新复核。')
    return entry
  }

  async queueCutAudit(key,run,numbers,selection,onAudit) {
    if (!(this.reviewCut && this.videoAsset && selection?.provider && selection?.model)) throw conflict('请选择支持图片输入的模型。',400)
    if (run.shotRevision) throw conflict('请先完成或取消重做预览。')
    const eligible = creativeCutPairs(run)
    const pairs = Array.isArray(numbers) && eligible.filter(([,after])=>numbers.includes(after.number))
    if (!pairs?.length || pairs.length > 3 || pairs.length !== numbers.length) throw conflict('请选择一到三处已有相邻成片的衔接。',400)
    const entries = await Promise.all(pairs.map(async pair=>{
      const number = pair[1].number
      const assets = await Promise.all(pair.map(take=>this.videoAsset(take)))
      if (assets.some(asset=>!asset)) throw conflict(`第 ${number - 1} 镜或第 ${number} 镜文件暂不可读取。`,422)
      const previous = cutAuditFor(run,pair)
      if (previous && openAudit(previous)) throw conflict('此衔接正在复核，请等待结果。')
      if (previous?.audit.status === 'interrupted' && previous.audit.dispatchedAt &&
        assets.every((asset,i)=>asset === previous.audit.assets[i])) throw conflict('这两个版本的上次模型复核结果待核对。')
      return {number,takes:pair.map(cutTakeKey),audit:{id:randomUUID(),mode:'cut',selection,assets,status:'queued'}}
    }))
    const result = await this.change(key,run.version,(current,_item,state)=>{
      const reviews = current.cutAudits ||= {}
      for (const entry of entries) reviews[cutKey(entry.takes)] = entry
      onAudit?.(state,entries.map(row=>row.number),entries.map(row=>row.audit.id))
    })
    this.wakeAudit(key.itemId)
    return result
  }

  wakeAudit(itemId) {
    if (this.closed || this.auditWorkers.has(itemId)) return
    const work = this.tickAudit(itemId).catch(error=>console.error('推进成片审核失败',error.message))
      .finally(()=>this.auditWorkers.delete(itemId))
    this.auditWorkers.set(itemId,work)
  }

  async updateAudit(key,step,status,fields,dispatch = false) {
    return this.store.mutate('记录成片审核进度',state=>{
      const {run} = scopedRun(state,key.itemId,key.threadId,key.runId)
      const current = auditTarget(run,step)
      if (current?.audit?.id !== step.audit.id || current.audit.status !== status || current.audit.startedAt !== step.audit.startedAt) return false
      if (dispatch && (this.closed || current.audit.dispatchedAt || current.audit.automatic && run.stop)) return false
      if (dispatch && current.audit.mode === 'cut' && !creativeCutPairs(run).some(pair=>cutAuditFor(run,pair) === current)) return false
      Object.assign(current.audit,fields)
      if (fields.status === 'interrupted' && current.audit.dispatchedAt && (savedExport(current) || current.audit.mode === 'frames' && current.audit.asset)) {
        current.uncertainVisualAsset = current.audit.asset
      }
      run.version++
      run.updatedAt = Date.now()
      return true
    },{undoable:false})
  }

  async tickAudit(itemId) {
    while (!this.closed) {
      const item = (await this.store.read()).items.find(row=>row.id === itemId)
      const run = item?.creativeRuns?.find(row=>auditTargets(row).some(pendingAudit))
      if (!run) return
      const key = {itemId,threadId:run.threadId,runId:run.id}
      const targets = auditTargets(run)
      const stale = targets.find(expiredAudit)
      if (stale) {
        const review = ['frames','cut'].includes(stale.audit.mode) && stale.audit.dispatchedAt
        await this.updateAudit(key,stale,'checking',review
          ? {status:'interrupted',error:'上次模型复核结果待核对。'}
          : {status:'queued',error:undefined,startedAt:undefined,pid:undefined})
        continue
      }
      const queued = targets.find(row=>row.audit?.status === 'queued')
      const startedAt = Date.now()
      if (!queued || !await this.updateAudit(key,queued,'queued',{status:'checking',pid:process.pid,startedAt})) continue
      const step = {...queued,audit:{...queued.audit,startedAt}}
      const isExport = savedExport(step)
      const isCut = step.audit.mode === 'cut'
      const label = isExport ? '此导出版本' : isCut ? '此衔接' : '本镜'
      let dispatched = false
      try {
        const beforeModel = step.audit.mode === 'frames' || isCut ? async dispatch=>{
          if (dispatch) {
            if (!await this.updateAudit(key,step,'checking',{dispatchedAt:Date.now()},true)) throw conflict(`${label}审核已停止或范围已变化。`)
            dispatched = true
            return
          }
          const {run:current} = scopedRun(await this.store.read(),key.itemId,key.threadId,key.runId)
          const pinned = auditTarget(current,step)
          if (this.closed || step.audit.automatic && current.stop) throw conflict('已停止后续模型复核。')
          if (pinned?.audit?.id !== step.audit.id || pinned.audit.status !== 'checking' || pinned.audit.startedAt !== startedAt) {
            throw conflict(`${label}审核范围已变化，请查看最新版本。`)
          }
          if (isCut) {
            const pair = creativeCutPairs(current).find(rows=>cutAuditFor(current,rows) === pinned)
            if (!pair) throw conflict('衔接所用的成片版本已变化，请重新复核。')
            return {pair,current}
          }
        } : undefined
        if (isCut) {
          const {pair,current} = await beforeModel()
          const report = await this.reviewCut(pair,pair.map(take=>deliveryPlanForTake(current,take)),step.audit.assets,step.audit.selection,beforeModel)
          await this.updateAudit(key,step,'checking',{status:'done',report})
          continue
        }
        if (isExport) {
          await this.checkExport(key,step,beforeModel)
          continue
        }
        if (Object.hasOwn(step.audit,'asset') && (await this.videoAsset?.(step) || null) !== step.audit.asset) {
          throw conflict('原成片文件已变化，请重新选择要审核的镜头。')
        }
        const checked = await this.checkVideo(key,run,step,step.audit.mode === 'frames',step.audit.selection,beforeModel)
        const report = checked.steps.find(row=>row.number === step.number && row.versionId === step.versionId)?.quality
        const unavailable = report?.status === 'unavailable'
        await this.updateAudit(key,step,'checking',{status:unavailable ? 'failed' : 'done',
          error:unavailable ? report.issues?.[0] || `${label}文件暂不可检查。` : undefined})
      } catch (error) {
        if (this.closed && !dispatched) {
          await this.updateAudit(key,step,'checking',{status:'queued',error:undefined,startedAt:undefined,pid:undefined})
          continue
        }
        const uncertain = error.reviewDispatchUncertain || step.audit.mode === 'frames' && ['AbortError','TimeoutError'].includes(error.name)
        await this.updateAudit(key,step,'checking',{status:uncertain ? 'interrupted' : 'failed',error:errorText(error)})
      }
    }
  }

  async checkExport(key,file,beforeModel) {
    const asset = await this.videoAsset?.(file)
    if (file.audit.asset && asset !== file.audit.asset) throw conflict('导出文件已变化，请重新检查。')
    let report
    try { report = await this.inspectVideo(file,{}) }
    catch { report = {status:'unavailable',issues:['导出文件暂不可检查。']} }
    if (asset && (report.asset && report.asset !== asset || await this.videoAsset(file) !== asset)) {
      throw conflict('导出文件已变化，请重新检查。')
    }
    const save = (finish,visualReview) => this.change(key,null,current=>{
      const target = auditTarget(current,file)
      if (target?.audit?.id !== file.audit.id || target.audit.status !== 'checking' || target.audit.startedAt !== file.audit.startedAt) {
        throw conflict('导出审核已更新，请查看最新进度。')
      }
      const {duration,width,height,fps,hasAudio} = report
      Object.assign(target,{fileCheck:report,checked:report.status,checkedAt:Date.now(),duration,width,height,fps,hasAudio,
        error:report.status === 'blocked' ? report.issues?.[0] : undefined})
      if (!report.asset || target.visualReview?.asset !== report.asset) delete target.visualReview
      if (report.asset && target.uncertainVisualAsset !== report.asset) delete target.uncertainVisualAsset
      if (visualReview) target.visualReview = visualReview
      if (finish) Object.assign(target.audit,{status:report.status === 'unavailable' ? 'failed' : 'done',
        error:report.status === 'unavailable' ? report.issues?.[0] : undefined})
    })
    if (file.audit.mode === 'files') return save(true)
    await save(false)
    if (!report.asset || ['blocked','unavailable'].includes(report.status)) throw conflict(report.issues?.[0] || '导出文件暂不可复核。')
    const reviewed = await this.reviewExport(file,report.asset,file.audit.selection,beforeModel)
    if (reviewed.asset !== report.asset || this.videoAsset && await this.videoAsset(file) !== report.asset) {
      throw conflict('导出文件已变化，请重新检查。')
    }
    return save(true,reviewed)
  }

  async checkVideo(key, run, step, visual, selection, beforeModel) {
    const checkId = JSON.stringify([key.itemId,run.id,step.number,step.versionId,visual])
    const existing = this.videoChecks.get(checkId)
    if (existing && visual) throw conflict('本镜已有模型复核正在退出，请稍后重试。')
    if (existing) return existing
    const work = (async () => {
      const basis = current => JSON.stringify([current.plan.ratio,current.plan.style,current.plan.visualDesign?.direction,current.plan.shots[step.number - 1]])
      const expectedBasis = basis(run)
      const report = await this.inspectResult(step,run.plan)
      if (Object.hasOwn(step.audit || {},'asset') && (report.asset && report.asset !== step.audit.asset ||
        (await this.videoAsset?.(step) || null) !== step.audit.asset)) throw conflict('原成片文件已变化，请重新选择要审核的镜头。')
      const save = visualReview => this.change(key, null, current => {
        const row = current.steps.find(row => row.number === step.number)
        const target = (visual ? [row] : creativeShotVersions(current,row)).find(entry => entry?.status === 'completed' &&
          entry.versionId === step.versionId && entry.src === step.src)
        if (!target) throw conflict('本镜生成版本已经变化，请打开最新的任务记录。')
        if (basis(current) !== expectedBasis) throw conflict('本镜分镜已变化，请按最新版本重新检查。')
        target.quality = report
        if (!report.asset || target.visualReview?.asset !== report.asset) delete target.visualReview
        if (report.asset && target.uncertainVisualAsset !== report.asset) delete target.uncertainVisualAsset
        if (visualReview) target.visualReview = visualReview
      })
      if (!visual) return save()
      await save()
      if (report.status === 'blocked') {
        throw conflict('本镜文件需要修复后才能复核画面。')
      }
      if (report.status === 'unavailable' || !report.asset) throw conflict(report.issues?.[0] || '本镜文件暂不可复核。')
      if (!this.reviewVideo) throw conflict('当前没有可用的视觉复核模型。',503)
      await beforeModel?.()
      const result = await this.reviewVideo(step,run.plan,report.asset,selection,beforeModel)
      if (result.asset !== report.asset) throw conflict('本镜文件已变化，请按最新版本重新检查。')
      return save(result)
    })().finally(() => this.videoChecks.delete(checkId))
    this.videoChecks.set(checkId,work)
    return work
  }

  async editGroup(key, run, connectionId, canvasId, open = true) {
    return this.withEditGroup(run.id,async () => {
      const { run:beforeChecks } = scopedRun(await this.store.read(),key.itemId,key.threadId,key.runId)
      if (beforeChecks.plan.musicVideo && (beforeChecks.stage !== 'execute' || waitingForVocal(beforeChecks))) {
        throw conflict('请确认 MV 分镜和音轨后再打开剪辑组。')
      }
      if (!beforeChecks.editGroupId && !beforeChecks.steps.some(step => [step,step.previousDelivery].some(row => row?.status === 'completed' && row.src))) {
        throw conflict('生成可播放的视频后才能打开剪辑组。')
      }
      if (canvasId && beforeChecks.canvasId && beforeChecks.canvasId !== canvasId) throw conflict('请回到任务所在画布。')
      const located = !open && await this.assemblyTarget?.(key.itemId,beforeChecks)
      const checks = beforeChecks.steps.flatMap(row=>[row,deliveryCandidate(beforeChecks,row)]).filter(Boolean)
      for (const step of [...new Set(checks)]
        .filter(row => row.status === 'completed' && row.src && this.inspectVideo)) {
        const changed = this.videoAsset && await this.videoAsset(step) !== step.quality?.asset
        if (changed || !step.quality) await this.checkVideo(key,beforeChecks,step,false)
      }
      const { run:latest } = scopedRun(await this.store.read(),key.itemId,key.threadId,key.runId)
      if (!creativeDeliveredShots(latest).length && !latest.editGroupId) throw conflict('已生成的镜头文件暂不可用，请先处理文件检查提示。')
      let result
      try { result = await this.assemble(key.itemId, { ...latest, connectionId:connectionId || latest.connectionId }, open, located) }
      catch (error) {
        const message = errorText(error)
        if (!error.waitForCanvas && !open && latest.groupWarnings?.[0] !== message ||
            latest.output && !latest.output.job && latest.output.error !== message) {
          await this.change(key,null,current=>{
            if (!error.waitForCanvas && !open) current.groupWarnings = [message]
            if (current.output && !current.output.job) current.output.error = message
          })
        }
        throw error
      }
      const revision = editGroupRevision(latest)
      return this.change(key, null, (current,item) => {
        const previousAttempts = current.editGroupRevision === revision ? current.editGroupAttempts || 0 : 0
        current.editGroupId = (typeof result === 'string' ? result : result.groupId) || current.editGroupId
        current.groupWarnings = result?.warnings
        if (!result?.preserved && current.editGroupId) {
          current.editGroupTakes = result?.takesSynced || Object.fromEntries(creativeDeliveredShots(latest).map(row=>[row.number,row.versionId]))
          current.editGroupCount = Object.keys(current.editGroupTakes).length
          if (result?.sourceKeys) current.editGroupSourceKeys = result.sourceKeys
        }
        current.editGroupRevision = revision
        current.editGroupAttempts = result?.warnings?.length ? previousAttempts + 1 : undefined
        current.editGroupRetryAt = current.editGroupAttempts > 0 && current.editGroupAttempts < 3 ? Date.now() + 15_000 : undefined
        const source = !result?.preserved && automaticVideoDeliverySource(item,current)
        if (current.output) {
          current.output.error = undefined
          if (result?.sourceKeys?.length && !current.output.job && !source) current.output.groupPendingCompletion = true
          if (source && (!current.output.job || needsCaptionedExport(current)) && result.sourceKeys?.length) {
            delete current.output.groupPendingCompletion
            current.output.job = {status:'reading',requestId:randomUUID(),canvasId:source.canvasId,groupId:source.groupId,
              sourceRevision:source.revision,sourceKeys:result.sourceKeys,sourceFingerprint:result.sourceFingerprint}
          }
        }
      })
    })
  }

  async withEditGroup(runId, execute) {
    const previous = this.groupWorkers.get(runId)
    const work = Promise.resolve(previous).catch(() => {}).then(execute)
    this.groupWorkers.set(runId,work)
    try { return await work }
    finally { if (this.groupWorkers.get(runId) === work) this.groupWorkers.delete(runId) }
  }

  watch() {
    this.timer = setInterval(() => void this.scan().catch(error => console.error('同步创作任务失败', error.message)), 2400)
    this.timer.unref?.()
    void this.scan().catch(error => console.error('恢复创作任务失败', error.message))
  }

  async stop() {
    this.closed = true
    clearInterval(this.timer)
    const workers = [this.projectWorkers,this.statusWorkers,this.bindingWorkers,this.voiceWorkers,this.musicWorkers,this.visualWorkers,this.campaignWorkers,
      this.campaignDeliveryWorkers,this.automaticPackageWorkers,this.groupWorkers,this.videoChecks,this.auditWorkers,this.packageWorkers]
      .flatMap(map => [...map.values()]).filter(work => typeof work?.then === 'function')
    // 给在途写库和请求有限时间收尾，避免关机时数据库已关闭。
    let timer
    await Promise.race([Promise.allSettled(workers), new Promise(resolve => { timer = setTimeout(resolve, 10_000); timer.unref?.() })])
    clearTimeout(timer)
  }

  async scan() {
    if (this.closed) return
    for (const item of (await this.store.read()).items) {
      this.retryDrama?.(item)
      if (item.creativeRuns?.some(canPackageCampaign)) this.wakeCampaignDelivery(item.id)
      if (item.creativeRuns?.some(run=>automaticPackagePending(run) && this.automaticPackageInputs(item,run))) this.wakeAutomaticPackage(item.id)
      if (item.creativeRuns?.some(run=>campaignPosterActive(run.campaign?.poster))) this.wakeCampaign(item.id)
      if (item.creativeRuns?.some(run=>run.stage === 'plan' && Object.values(run.visualJobs || {}).some(visualPending))) this.wakeVisual(item.id)
      if (item.creativeRuns?.some(run=>auditTargets(run).some(pendingAudit))) this.wakeAudit(item.id)
      if (item.creativeRuns?.some(run => run.stage === 'execute' && (run.status === 'running' || run.steps.some(step => activeSteps.has(step.status) || (step.status === 'unknown' && step.taskId)) ||
        ['queued','submitting','generating'].includes(run.music?.status) ||
        this.transcribeVoiceTrack && !run.comparisonParentId && !run.stop && usesRecordedCaptions(run) && !run.voiceCaptions ||
        this.assemble && needsEditGroup(run,item)))) this.wake(item.id)
    }
  }

  wake(itemId) {
    if (this.closed) return
    this.wakeCampaign(itemId)
    if (!this.projectScheduling.has(itemId)) {
      this.projectScheduling.add(itemId)
      const work = this.tick(itemId,()=>this.projectScheduling.delete(itemId))
        .catch(error => console.error('推进视频创作任务失败',error.message))
        .finally(()=>{if (this.projectWorkers.get(itemId) === work) this.projectWorkers.delete(itemId)})
      this.projectWorkers.set(itemId, work)
    }
    if ((this.narrate || this.transcribeVoiceTrack) && !this.voiceWorkers.has(itemId)) {
      const work = this.tickNarration(itemId).catch(error => console.error('推进配音任务失败', error.message)).finally(() => this.voiceWorkers.delete(itemId))
      this.voiceWorkers.set(itemId, work)
    }
    if ((this.composeMusic || this.vocalAdapter) && !this.musicWorkers.has(itemId)) {
      const work = this.tickMusic(itemId).catch(error=>console.error('推进配乐任务失败',error.message)).finally(()=>this.musicWorkers.delete(itemId))
      this.musicWorkers.set(itemId,work)
    }
  }

  async tickMusic(itemId) {
    const item = (await this.store.read()).items.find(row=>row.id === itemId)
    for (const run of item?.creativeRuns || []) {
      const job = run.music
      if (this.closed || run.stage !== 'execute' || !['queued','submitting','generating'].includes(job?.status)) continue
      if (!job.requestId || localMusicJobs.has(job.requestId)) return
      if (job.pid && job.pid !== process.pid && Date.now() - job.startedAt < (job.kind === 'vocal' ? 15 * 60 * 1000 : 180000)) {
        try { process.kill(job.pid,0); return }
        catch (error) { if (error.code !== 'ESRCH') return }
      }
      const key = {itemId,threadId:run.threadId,runId:run.id}
      localMusicJobs.add(job.requestId)
      try { await (job.kind === 'vocal' ? this.advanceVocalMusic(key,run,job) : this.advanceMusic(key,run,job)) }
      finally { localMusicJobs.delete(job.requestId) }
      return
    }
  }

  async advanceMusic(key, run, job) {
    if (job.status === 'submitting') {
      const result = job.dispatchedAt ? {status:'unknown',error:'作曲请求已发出，尚未保存乐谱。请核对模型用量后再决定是否重试。'}
        : {status:run.stop ? 'paused' : 'queued',pid:undefined,startedAt:undefined}
      await this.updateMusic(key,job,result)
      return
    }
    if (job.status === 'queued') {
      job = await this.updateMusic(key,job,{status:'submitting',pid:process.pid,startedAt:Date.now(),error:undefined},true)
      if (!job) return
      try {
        const score = await this.composeMusic(job,async()=>{
          const active = await this.updateMusic(key,job,{dispatchedAt:Date.now()},true)
          if (!active) throw conflict('已停止本批后续配乐提交。')
          job = active
        })
        job = await this.updateMusic(key,job,{status:'generating',score})
      } catch (error) {
        const uncertain = job.dispatchedAt && !error.definiteRejection
        const details = errorText(error)
        await this.updateMusic(key,job,{status:uncertain ? 'unknown' : 'failed',error:uncertain ? `作曲请求已发出，结果待核对。重试会重新提交，请先查模型用量。${details}` : details})
        return
      }
    } else job = await this.updateMusic(key,job,{pid:process.pid,startedAt:Date.now()})
    if (!job) return
    try {
      const soundtrack = await saveCreativeScore(this.store,key.itemId,run.id,job)
      if (await this.updateMusic(key,job,{status:'completed',error:undefined,pid:undefined},false,soundtrack)) {
        await this.editGroup(key,run,undefined,undefined,false).catch(()=>{})
      }
    } catch (error) {
      await this.updateMusic(key,job,{status:'failed',error:errorText(error),pid:undefined})
    }
  }

  async updateMusic(key, previous, values, beforeDispatch = false, soundtrack, onSave) {
    return this.store.mutate('记录创作配乐进度',state=>{
      const {item,run} = scopedRun(state,key.itemId,key.threadId,key.runId)
      const job = run.music
      if (!job || job.requestId !== previous.requestId || job.status !== previous.status || job.startedAt !== previous.startedAt || job.pid !== previous.pid ||
          job.dispatchedAt !== previous.dispatchedAt || beforeDispatch && run.stop) return null
      Object.assign(job,values)
      if (soundtrack) run.soundtrack = soundtrack
      onSave?.(item,run)
      run.version++
      run.updatedAt = Date.now()
      run.status = statuses(run)
      return snapshot(job)
    },{undoable:false})
  }

  async advanceVocalMusic(key,run,job) {
    if (job.status === 'submitting') {
      const result = await vocalMusicArtifact(this.store,job)
      if (result) job = await this.updateMusic(key,job,{status:'generating',result})
      else {
        await this.updateMusic(key,job,job.dispatchedAt
          ? {status:'unknown',error:'演唱请求已发出，尚未收到音轨。请核对中转记录。'}
          : {status:run.stop ? 'paused' : 'queued',pid:undefined,startedAt:undefined})
        return
      }
    }
    if (job?.status === 'queued') {
      job = await this.updateMusic(key,job,{status:'submitting',pid:process.pid,startedAt:Date.now(),error:undefined},true)
      if (!job) return
      try {
        if (!this.vocalAdapter) throw Object.assign(conflict('中转演唱线路不可用。'),{definiteRejection:true})
        const stream = await this.vocalAdapter.generate(job,async()=>{
          const active = await this.updateMusic(key,job,{dispatchedAt:Date.now()},true)
          if (!active) throw conflict('已停止本批后续演唱提交。')
          job = active
        })
        await writeVocalMusic(this.store,job,stream)
        const result = await vocalMusicArtifact(this.store,job)
        if (!result) throw new Error('演唱结果文件未保存，请核对中转站记录。')
        job = await this.updateMusic(key,job,{status:'generating',result})
      } catch (error) {
        const uncertain = job.dispatchedAt && !error.definiteRejection
        await this.updateMusic(key,job,{status:uncertain ? 'unknown' : 'failed',pid:undefined,
          error:(uncertain ? '演唱请求已发出，结果待核对。' : '') + errorText(error)})
        return
      }
    } else if (job) job = await this.updateMusic(key,job,{pid:process.pid,startedAt:Date.now()})
    if (!job) return
    try {
      const {track,timing} = await finalizeVocalMusic(this.store,run,job,this.vocalAdapter?.transcribe)
      const saved = await this.updateMusic(key,job,{status:'completed',error:undefined,pid:undefined},false,track,(item,current)=>{
        if (!matchesCreativeSource(item,current)) throw conflict('项目分镜已修改，请使用演唱音轨重新策划。')
        current.plan.musicVideo = timing
        delete current.soundtrackError
        if (!usesAuxiliaryCanvas(item,current)) {
          const project = item.videoProject
          project.musicVideo = timing
          project.musicVideoTrack = track
          current.sourceRevision = creativeSourceRevision(item)
        }
        const materials = item.materials ||= []
        if (!materials.some(row=>row.src === track.src)) materials.push({kind:'audio',title:track.title,src:track.src})
      })
      if (saved) this.wake(key.itemId)
    } catch (error) {
      await this.updateMusic(key,job,{status:'failed',error:errorText(error),pid:undefined},false,undefined,item=>{
        if (job.result?.src && !(item.materials ||= []).some(row=>row.src === job.result.src)) {
          item.materials.push({kind:'audio',title:job.result.title,src:job.result.src})
        }
      })
    }
  }

  async tick(itemId, scheduled) {
    let initial
    const checks = []
    const attemptedBindings = new Set()
    try {
      const item = (await this.store.read()).items.find(row=>row.id === itemId)
      initial = this.reserveProjectWork(itemId,attemptedBindings)
      for (const run of item?.creativeRuns || []) {
        if (run.stage !== 'execute') continue
        const key = {itemId,threadId:run.threadId,runId:run.id}
        for (const step of run.steps.filter(videoInFlight)) {
          const id = submissionLockPath(this.store,key,step)
          if (this.statusWorkers.has(id)) continue
          const check = this.reconcileStep(key,run,step).catch(error=>
            console.error('记录镜头状态失败',error.message)).finally(()=>this.statusWorkers.delete(id))
          this.statusWorkers.set(id,check)
          checks.push(check.then(updated=>{
            if (updated && !this.closed) return this.reserveProjectWork(itemId,attemptedBindings).finished
          }))
        }
      }
      await initial.ready
    } finally {
      scheduled?.()
      await Promise.all([initial?.finished,...checks])
    }
  }

  reserveProjectWork(itemId,attemptedBindings) {
    const previous = this.reservationPasses.get(itemId)
    const submissions = []
    const {promise:passFinished,resolve:finishPass} = Promise.withResolvers()
    // Serialize reservations without waiting for the canvas or a provider to finish.
    const ready = (async()=>{
      await previous?.catch(()=>{})
      if (this.closed) return
      if (this.prepareInputs) await this.schedulePreparations(itemId,submissions,passFinished)
      await this.scheduleVideos(itemId,submissions,attemptedBindings)
    })()
    this.reservationPasses.set(itemId,ready)
    const reserved = ready.finally(()=>{
      if (this.reservationPasses.get(itemId) === ready) this.reservationPasses.delete(itemId)
      finishPass()
    })
    const finished = reserved.then(()=>Promise.all(submissions),async error=>{
      await Promise.allSettled(submissions)
      throw error
    })
    return {ready:reserved,finished}
  }

  async reconcileStep(key,run,step) {
    let result
    try {
      result = step.recipe && await this.reconcile(key.itemId,run,step)
      if (!result && step.status === 'submitting' && Date.now() - (step.startedAt || run.updatedAt) > submissionLockOptions.stale &&
          !await lockfile.check(submissionLockPath(this.store,key,step),submissionLockOptions)) {
        result = step.recipe && (step.preparation?.status === 'ready' || !needsPreparation(step.recipe) || await this.canRecover?.(key.itemId,run,step))
          ? {status:'queued'}
          : {status:'unknown',dependencyPending:!step.recipe?.keyframe && Boolean(step.recipe?.visualAssets?.length),
            error:'原任务提交结果待核对，请查看项目素材或中转站任务记录。'}
      }
    } catch {
      // Unavailable status reads retain the original request and its reservation.
      return
    }
    if (result && (result.status !== step.status || result.taskId !== step.taskId || result.error !== step.error)) {
      return this.updateStep(key,step,result)
    }
  }

  async schedulePreparations(itemId,submissions,passFinished) {
    const item = (await this.store.read()).items.find(row=>row.id === itemId)
    let available = item ? maxProjectPreparations - occupiedPreparations(item) : 0
    for (const run of item?.creativeRuns || []) {
      if (this.closed) break
      if (run.stage !== 'execute' || run.stop || waitingForVocal(run)) continue
      const key = {itemId,threadId:run.threadId,runId:run.id}
      for (const step of run.steps) {
        const prep = step.preparation
        if (step.status !== 'queued' || !prep || !['queued','preparing'].includes(prep.status)) continue
        if (prep.retryAt > Date.now()) continue
        if (prep.status === 'queued' && available <= 0) continue
        if (prep.status === 'preparing' && Date.now() - prep.startedAt < submissionLockOptions.stale) continue
        const continuation = step.recipe?.continuation
        if (continuation && !continuation.source) {
          const source = continuationSource(run,step)
          if (source && ['queued','submitting','generating'].includes(source.status)) continue
          if (!source?.src || source.status !== 'completed' || ['blocked','unavailable'].includes(source.quality?.status)) {
            await this.updatePreparation(key,step,{status:'failed',error:`第 ${continuation.number} 镜尚无可用成片。请先处理上一镜，再继续本镜。`})
            continue
          }
        }
        const lock = await lockSubmission(this.store,key,step)
        if (!lock) continue
        let claimed
        try { if (!this.closed) claimed = await this.updatePreparation(key,step,{status:'preparing',startedAt:Date.now()}) }
        finally { if (!claimed) await lock.release().catch(()=>{}) }
        if (!claimed) continue
        if (prep.status === 'queued') available--
        const preparing = claimed.steps.find(row=>row.number === step.number && row.requestId === step.requestId)
        submissions.push(this.dispatchPreparation(key,claimed,preparing,lock).then(async()=>{
          await passFinished
          this.wake(itemId)
        }).catch(error=>console.error('记录参考素材准备结果失败',error.message)))
      }
    }
  }

  async dispatchPreparation(key,run,step,lock) {
    let result
    try {
      lock.ensure()
      const files = await this.prepareInputs(key.itemId,run,step,{ensureActive:lock.ensure})
      result = {status:'ready',result:files}
    } catch (error) {
      result = error.paused ? {status:'queued'} : error.visualAssetInFlight ? {status:'queued',retryAt:Date.now() + 2000}
        : {status:error.definiteRejection ? 'failed' : 'unknown',error:errorText(error)}
    }
    try { await this.updatePreparation(key,step,result) }
    finally { await lock.release().catch(()=>{}) }
  }

  async updatePreparation(key,previous,result,onUpdate) {
    return this.store.mutate('记录生成参考素材进度',state=>{
      const {item,run} = scopedRun(state,key.itemId,key.threadId,key.runId)
      const step = run.steps.find(row=>row.number === previous.number && row.requestId === previous.requestId)
      const prep = step?.preparation
      if (!prep || prep.status !== previous.preparation.status || prep.startedAt !== previous.preparation.startedAt ||
          (step.status !== previous.status && step.status !== 'paused')) return null
      if (result.status === 'preparing' && (run.stop || step.status !== 'queued' ||
          prep.status !== 'preparing' && occupiedPreparations(item) >= maxProjectPreparations)) return null
      const paused = run.stop || step.status === 'paused' || prep.paused
      step.preparation = {...result,approval:prep.approval,...(prep.seriesApproval && {seriesApproval:prep.seriesApproval}),...(paused && {paused:true})}
      step.status = ['unknown','failed'].includes(result.status) ? result.status : paused ? 'paused' : 'queued'
      step.error = result.error
      run.status = statuses(run)
      run.version++
      run.updatedAt = Date.now()
      onUpdate?.(run,state)
      return snapshot(run)
    },{undoable:false})
  }

  async scheduleVideos(itemId,submissions,attemptedBindings = new Set()) {
    const item = (await this.store.read()).items.find(row => row.id === itemId)
    for (const previous of item?.creativeRuns || []) {
      if (this.closed) break
      const current = scopedRun(await this.store.read(),itemId,previous.threadId,previous.id)
      const {run} = current
      if (run.stage !== 'execute') continue
      const key = { itemId, threadId:run.threadId, runId:run.id }
      if (waitingForVocal(run)) continue
      if (this.assemble && !this.groupWorkers.has(run.id) && needsEditGroup(run,current.item)) {
        submissions.push(this.editGroup(key,run,undefined,undefined,false).catch(()=>{}))
      }
      if (run.stop) continue
      const available = run.steps.filter(step=>step.status === 'queued' && !nodeHasJob(current.item,run,step))
      const queued = available.filter(readyForVideo)
      const continuations = run.steps.filter(step=>step.status === 'queued' && step.recipe?.continuation)
      const continuationShots = new Set(continuations.flatMap(step=>[step.number,step.recipe.continuation.number]))
      const pendingContinuations = available.filter(step=>continuationShots.has(step.number) && !isBoundStep(run,step))
      const ready = queued.filter(step=>isBoundStep(run,step))
      const hasSlot = occupiedVideoSlots(current.item) < maxProjectVideos
      const toBind = [...new Set([...(hasSlot && !ready.length ? queued : []),...pendingContinuations])]
        .filter(step=>!isBoundStep(run,step))
      if (toBind.length && !attemptedBindings.has(run.id) && !this.bindingWorkers.has(itemId)) {
        attemptedBindings.add(run.id)
        const binding = this.bindQueuedShots(key,run,toBind)
          .catch(error=>console.error('记录镜头画布绑定失败',error.message)).finally(()=>this.bindingWorkers.delete(itemId))
        this.bindingWorkers.set(itemId,binding)
        submissions.push(binding.then(changed=>changed && !this.closed ? this.reserveProjectWork(itemId,attemptedBindings).finished : undefined))
      }
      const next = ready.slice(0,Math.max(0,maxProjectVideos - occupiedVideoSlots(current.item)))
      for (const step of next) {
        if (this.closed) break
        const lock = await lockSubmission(this.store,key,step)
        if (!lock) continue
        let claimed
        try {
          if (!this.closed) claimed = await this.updateStep(key,step,{status:'submitting',startedAt:Date.now()})
        } finally {
          if (!claimed) await lock.release().catch(()=>{})
        }
        if (!claimed) continue
        const submitted = claimed.steps.find(row=>row.requestId === step.requestId && row.number === step.number)
        submissions.push(this.dispatchShot(key,claimed,submitted,lock)
          .catch(error=>console.error('记录视频提交结果失败',error.message)))
      }
    }
  }

  async bindQueuedShots(key,run,steps) {
    const attempted = new Map(steps.map(step=>[step.number,step.requestId]))
    let binding, failure
    try { binding = await this.bind(key.itemId,run,steps.map(step=>step.number)) }
    catch (error) {
      if (error.waitForCanvas) return false
      failure = errorText(error)
    }
    if (!binding && !failure) return false
    return this.store.mutate('记录镜头画布绑定',state=>{
      const {item,run:current} = scopedRun(state,key.itemId,key.threadId,key.runId)
      if (binding && current.canvasId && current.canvasId !== binding.canvasId) return false
      let changed = false
      for (const step of current.steps) {
        if (step.status !== 'queued' || !attempted.has(step.number) || attempted.get(step.number) !== step.requestId || isBoundStep(current,step)) continue
        const error = failure || binding.errors?.[step.number]
        const nodeId = binding?.nodes[step.number]
        if (error) Object.assign(step,{status:'failed',error})
        else if (nodeId) Object.assign(step,{nodeId,bound:true})
        else continue
        changed = true
      }
      if (!changed) return false
      if (binding) {
        current.canvasId = binding.canvasId
        current.connectionId = binding.connectionId
        const set = current.imageSetId && this.imageSets?.linkedSet(item,current)
        if (set && !set.canvasId && binding.canvasId) {
          set.canvasId = binding.canvasId
          set.version++
        }
      }
      if (failure) current.error = failure
      current.status = statuses(current)
      current.version++
      current.updatedAt = Date.now()
      return true
    },{undoable:false})
  }

  async dispatchShot(key,run,step,lock) {
    try {
      lock.ensure()
      const result = await this.execute(key.itemId,run,step,lock.ensure)
      await this.updateStep(key,step,result)
    } catch (error) {
      await this.updateStep(key,step,{
        status:error.paused ? 'paused' : error.definiteRejection ? 'failed' : 'unknown',
        error:error.paused ? undefined : errorText(error),dependencyPending:error.visualAssetPending === true,
      })
    } finally { await lock.release().catch(()=>{}) }
  }

  async updateStep(key, previous, result, onUpdate) {
    if (result.status === 'completed' && result.src && this.inspectVideo) {
      const {run} = scopedRun(await this.store.read(),key.itemId,key.threadId,key.runId)
      result = {...result,quality:await this.inspectResult({...previous,...result},run.plan),visualReview:undefined}
    }
    const updated = await this.store.mutate('记录分镜生成进度', state => {
      const { item,run } = scopedRun(state,key.itemId,key.threadId,key.runId)
      const step = run.steps.find(row=>row.number === previous.number && row.requestId === previous.requestId && row.status === previous.status &&
        (row.status !== 'submitting' || row.startedAt === previous.startedAt))
      if (!step) return null
      if (result.status === 'submitting' && step.status === 'queued' &&
          (run.stop || !readyForVideo(step) || !isBoundStep(run,step) || occupiedVideoSlots(item) >= maxProjectVideos || nodeHasJob(item,run,step))) return null
      Object.assign(step, result)
      if (result.status === 'completed') delete step.previousFailure
      if (run.comparisonParentId) {
        const parent = item.creativeRuns.find(candidate=>candidate.id === run.comparisonParentId && candidate.threadId === run.threadId)
        if (parent && hasDelivery(step)) {
          const original = parent.steps.find(row=>row.number === step.number)
          const history = ((parent.shotTakeHistory ||= {})[step.number] ||= [])
          for (const take of [...creativeShotVersions(parent,original),{...step,comparisonOnly:true,
            deliveryPlan:step.deliveryPlan || run.plan.shots[step.number - 1]}]) {
            if (!history.some(row=>row.versionId === take.versionId)) history.push(snapshot(take))
          }
        }
      }
      if (hasDelivery(step) && step.auditAfterDelivery && !run.stop && !step.audit) {
        step.audit = {id:step.requestId,mode:'frames',selection:step.auditAfterDelivery,status:'queued',automatic:true}
      }
      if (result.status === 'completed' && run.shotRevision?.number === step.number) {
        const previous = run.shotRevision.step
        const displaced = [previous,previous.previousDelivery].filter(take => take?.status === 'completed' && take.versionId && take.src &&
          ![step.versionId,step.previousDelivery?.versionId].includes(take.versionId))
        if (displaced.length) {
          const history = ((run.shotTakeHistory ||= {})[step.number] ||= [])
          for (const {number,nodeId,status,requestId,versionId,src,recipe,output,quality,visualReview,preparation,deliveryPlan,sourceManifest} of displaced) {
            if (!history.some(take=>take.versionId === versionId)) history.push({number,nodeId,status,requestId,versionId,src,recipe,output,quality,visualReview,deliveryPlan,
              ...(sourceManifest && {sourceManifest}),
              ...(preparation?.result && {preparation:{result:preparation.result}})})
          }
        }
        delete run.nextNumbers
        delete run.shotRevision
      }
      if (result.status === 'completed') queueApprovedCutAudits(run)
      run.version++
      run.updatedAt = Date.now()
      run.status = statuses(run)
      onUpdate?.(run,state)
      return snapshot(run)
    }, { undoable:false })
    if (updated) void this.refresh?.(key.itemId, updated).catch(() => {})
    if (updated && auditTargets(updated).some(row=>row.audit?.status === 'queued')) this.wakeAudit(key.itemId)
    return updated
  }

  async tickNarration(itemId) {
    const item = (await this.store.read()).items.find(row => row.id === itemId)
    for (const run of item?.creativeRuns || []) {
      if (this.closed || run.comparisonParentId || run.stage !== 'execute' || waitingForVocal(run)) continue
      const key = { itemId, threadId:run.threadId, runId:run.id }
      if (this.transcribeVoiceTrack && usesRecordedCaptions(run)) {
        if (!run.voiceCaptions && !run.stop) {
          await this.store.mutate('恢复已确认的旁白字幕任务',state=>{
            const {run:current} = scopedRun(state,itemId,run.threadId,run.id)
            if (current.stage !== 'execute' || current.stop || current.voiceCaptions || !usesRecordedCaptions(current)) return
            current.voiceCaptions = {requestId:randomUUID(),status:'queued'}
            current.status = statuses(current)
            current.version++
            current.updatedAt = Date.now()
          },{undoable:false})
        } else if (run.voiceCaptions && (queuedVoice(run,run.voiceCaptions) || run.voiceCaptions.status === 'generating')) {
          await this.runVoiceCaptions(key,run)
        }
        continue
      }
      for (const step of run.narration || []) {
        if (step.status !== 'submitting') continue
        const src = await this.recoverNarration?.(itemId, step)
        if (src) await this.updateNarration(key, step, {status:'completed',src,error:undefined})
        else if (Date.now() - step.startedAt > 300_000) {
          await this.updateNarration(key, step, {status:'unknown',error:'配音提交结果待核对，请查看中转站任务记录。'})
        } else return
      }
      const next = run.narration?.find(step => queuedVoice(run,step))
      if (!next) continue
      if (!await this.updateNarration(key, next, {status:'submitting',startedAt:Date.now()})) continue
      const submitted = { ...next, status:'submitting' }
      try {
        const src = await this.narrate(itemId, run, submitted)
        await this.updateNarration(key, submitted, {status:'completed',src,error:undefined})
      } catch (error) {
        const definite = error.definiteRejection || [400,401,403,404,413,415,422,429].includes(error.httpStatus)
        await this.updateNarration(key, submitted, {status:definite ? 'failed' : 'unknown',error:errorText(error)})
      }
      return
    }
  }

  async runVoiceCaptions(key,run) {
    const previous = run.voiceCaptions
    const lock = await lockSubmission(this.store,key,previous)
    if (!lock) return
    const attemptId = randomUUID()
    const update = (expected,values) => this.store.mutate('记录旁白字幕进度',state=>{
      const {run:current} = scopedRun(state,key.itemId,key.threadId,key.runId)
      const job = current.voiceCaptions
      if (job?.requestId !== expected.requestId || job.status !== expected.status || job.attemptId !== expected.attemptId ||
          (job.status === 'queued' && !queuedVoice(current,job))) return false
      Object.assign(job,values)
      current.version++
      current.updatedAt = Date.now()
      current.status = statuses(current)
      return true
    },{undoable:false})
    try {
      if (!await update(previous,{status:'generating',attemptId,error:undefined})) return
      const expected = {...previous,status:'generating',attemptId}
      let result
      try {
        const spans = await this.transcribeVoiceTrack(key.itemId,run.voiceTrack,run.voiceCaptionLanguage || 'zh-CN',AbortSignal.timeout(240_000))
        result = {status:'completed',cues:timedVoiceCaptions(spans,run.voiceTrack.duration)}
      } catch (error) {
        result = {status:'failed',error:error.name === 'TimeoutError' ? '旁白字幕转写超时，请重试。' : errorText(error)}
      }
      lock.ensure()
      await update(expected,result)
    } finally { await lock.release().catch(()=>{}) }
  }

  updateNarration(key, previous, result) {
    return this.store.mutate('记录创作配音进度', state => {
      const { item, run } = scopedRun(state,key.itemId,key.threadId,key.runId)
      const step = run.narration?.find(row => voiceJobKey(row) === voiceJobKey(previous) && row.requestId === previous.requestId && row.status === previous.status)
      if (!step || result.status === 'submitting' && (!queuedVoice(run,step) || item.creativeRuns.some(other =>
        other.narration?.some(voice => voice.status === 'submitting')))) return false
      Object.assign(step, result)
      run.version++
      run.updatedAt = Date.now()
      run.status = statuses(run)
      return true
    }, { undoable:false })
  }
}

export function readCreativeVideoResult(item, step, shot = item.videoProject?.shots?.[step.number - 1]) {
  const video = getShotVideoByRequest(shot, step.requestId)
  if (!video) return
  if (video.status === 'failed' && video.dispatchStopped && !video.taskId) return {status:'paused',error:undefined}
  if (video.status === 'ready') {
    const version = getShotVideoVersions(shot).find(row => row.requestId === step.requestId)
    if (!version) return
    return { status:'completed', taskId:video.taskId, src:version.src, versionId:version.id, error:undefined }
  }
  if (video.status === 'failed' || video.status === 'unknown') return { status:video.status, taskId:video.taskId, error:video.message }
  return { status:'generating', taskId:video.taskId }
}

export function existingCreativeVideo(item, number, run) {
  const shot = run ? projectShotBinding(item,run,number - 1).shot : item.videoProject?.shots?.[number - 1]
  const selected = getActiveVideoVersionId(shot)
  const versions = getShotVideoVersions(shot)
  const index = versions.findIndex(row => row.id === selected)
  const version = versions[index]
  if (version?.src) return { status:'completed', src:version.src, versionId:version.id, versionNumber:index + 1, taskId:version.taskId }
}
