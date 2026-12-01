import { assistantModelOverride, modelInfo } from './ai.js'
import { namedShots, ordinalNumber } from './storyboard-editor.js'
import { newId } from './ops.js'
import { findTurnAnswer, inConversation, trimConversation } from './project-chat.js'
import { creativeCutPairs, numberedCreativeExports } from './creativeRuns.js'

const invalid = (message,status = 400) => Object.assign(new Error(message),{status})

export function displayedCreativeVersion(item, node, canvasId, pinnedVersion) {
  if (node.type === 'remote-comfyuiWorkflowNode') {
    const {workflow,workflowHistory,workflowHistoryActiveId,workflowOutputId} = node.data || {}
    const selected = workflowHistory?.find(version=>version.id === workflowHistoryActiveId)
    const requestId = pinnedVersion ?? selected?.id ?? workflowOutputId ?? (workflow?.status === 'completed' && workflow.requestId)
    if (!requestId) return
    return item.workflowRuns?.find(run=>run.requestId === requestId && run.status === 'completed' &&
      run.nodeId === node.id && run.canvasId === canvasId)?.requestId
  }
  const version = pinnedVersion ?? node.data?.videoHistoryActiveId
  const graph = item.videoProject?.toonflow
  const linked = node.data?.videoHistoryLink
  const owner = linked ? linked.itemId === item.id : graph?.canvasId === canvasId && Object.values(graph?.shots || {}).includes(node.id)
  return owner && typeof version === 'string' && version ? version : undefined
}

export function deliveryAuditIntent(message) {
  if (/[？?]\s*$|(?:不要|不用|先别|别|暂不|取消).{0,12}(?:检查|审片|审核|复核)|^(?:请|你|帮我)?(?:怎么|如何|为什么|是否|能否|能不能|要不要|想问)/.test(message)) return
  if (!/^(?:(?:请|帮我|现在|先|再|给我|只|仅|用\s*(?:当前)?(?:的)?\s*(?:AI|模型|视觉模型))\s*)*(?:检查|复查|核对|审核|复核|审片)/i.test(message)) return
  if (!/成片|出片|导出的?(?:视频|文件|版)|已(?:完成|生成)的?(?:镜头|视频)|视频文件|生成结果|第.{1,12}镜|本批.{0,6}(?:画面|文件)|选中.{0,6}(?:镜头|节点)|\d\s*镜/.test(message)) return
  if (/(?:然后|并|再)(?:自动|重新|直接|帮我)*(?:重做|生成|发布|上传)/.test(message)) return
  return /用\s*(?:当前)?(?:的)?\s*(?:AI|模型|视觉模型)|视觉复核|画面复核/i.test(message) ? 'reviewBatch' : 'inspectBatch'
}

export function exportAuditIntent(message,selection) {
  const selected = /(?:选中|所选)/.test(message) && selection?.nodes?.some(node=>node.data?.freeCutExport)
  if (!selected && !/导出(?:的)?(?:成片|视频|文件|版)|剪辑成片|最终成片/.test(message)) return
  const audit = deliveryAuditIntent(message)
  if (audit) return audit === 'reviewBatch' ? 'reviewExport' : 'inspectExport'
}

export function cutAuditIntent(message) {
  return /^(?:(?:请|帮我|现在|先|再|用模型|用当前模型)\s*)*(?:检查|审核|复核|核对)/.test(message) &&
    /衔接|连贯性/.test(message) && /镜|成片|选中|所选/.test(message) &&
    !/[?？]|(?:然后|并|再|顺便).{0,8}(?:重做|生成|发布|上传)/.test(message) &&
    !/导出|最终成片|转场效果|剪辑后|剧本|脚本|分镜草案|文案|台词|配音/.test(message)
}

const quotedExportTitle = /「([^」]+)」|《([^》]+)》|『([^』]+)』|“([^”]+)”|"([^"\n]+)"/g
const packageLead = /^(?:(?:请|帮我|给我|现在|先|再|重新|直接|打包|把|将|给|为)\s*)+/
const packageSubject = /(?:FreeCut\s*导出|导出的?(?:成片|视频|文件|版)|最终成片|剪辑成片|成片)/i

function packageTitle(command) {
  if (!packageSubject.test(command)) return
  const start = packageLead.exec(command)?.[0].length || 0
  const title = command.slice(start).split(packageSubject,1)[0].trim().replace(/的$/,'').trim()
  if (!title || /^(?:本批|这批|刚才|当前|本画布|这个项目|本项目|这(?:张|个)画布|最新|(?:我)?(?:选中|所选)|第\s*[\d一二两三四五六七八九十]+\s*版|V\s*\d)/i.test(title)) return
  return {start,title}
}

export function deliveryPackageIntent(message) {
  const command = message.replace(quotedExportTitle,'').normalize('NFKC').trim()
  if (/[?？]|^(?:请|帮我|你)?\s*(?:怎么|如何|是否|能否|先别|别|不要|不用|取消)/.test(command)) return
  if ((packageSubject.test(command) || /(?:选中|所选)的?(?:导出|版本)/.test(command)) && packageLead.test(command) && /打包/.test(command)) return 'packageExport'
}

export function campaignPackageIntent(message) {
  const command = message.replace(quotedExportTitle,'').normalize('NFKC').trim()
  if (/[?？]|^(?:(?:请|帮我|你)\s*)*(?:怎么|如何|是否|能否|先别|别|不要|不用|取消)/.test(command)) return
  if (/(?:品牌|营销)(?:交付包|交付|物料)的\s*(?:FreeCut\s*)?(?:导出|剪辑|最终)/i.test(command)) return
  return packageLead.test(command) && /打包|打成.{0,8}交付包/.test(command) &&
    /(?:品牌|营销)(?:交付包|交付|物料)(?=$|[\s，,。；;、：:！!?？的]|V\d)/i.test(command)
}

export async function replyToCampaignPackage({store,service,body,signal}) {
  const {focusId,threadId,turnId,message,canvasId} = body
  const state = await store.read()
  const previous = findTurnAnswer(state.chat,focusId,turnId,threadId)
  if (previous) return {state,answer:previous}
  const item = state.items.find(row=>row.id === focusId)
  const scope = canvasId || item?.videoProject?.toonflow?.canvasId
  const titles = [...message.matchAll(quotedExportTitle)].map(match=>match.slice(1).find(Boolean))
  const request = message.replace(quotedExportTitle,'').normalize('NFKC').trim()
  const versionToken = /\bV\s*(\d+)|第\s*([\d一二两三四五六七八九十]+)\s*版/gi
  const allVersions = /(?:全部|所有)(?:已)?(?:导出|成片)?(?:版本|成片)|每一?版/
  const picks = [...new Set([...request.matchAll(versionToken)].map(match=>ordinalNumber(match[1] || match[2])))]
  const all = allVersions.test(request)
  const rest = request.replace(versionToken,' ').replace(allVersions,' ')
    .replace(/打成(?:一个)?(?:品牌|营销)?交付包|(?:品牌|营销)(?:交付包|物料|交付)|(?:当前|本|这(?:个|张))画布|(?:当前|本|这(?:个|项))任务|本批|这批|本次|这次|当前|刚才|请|帮我|给我|现在|直接|再|重新|先|打包|把|将|为|的|包含|包括|只用|使用|用|选择|选|已导出|导出|成片|版本/g,' ')
    .replace(/[\s，,。；;、：:！!和及与]+/g,'')
  if (titles.length > 1 || rest || all && picks.length || picks.some(version=>!Number.isSafeInteger(version) || version < 1)) {
    throw invalid('请从原任务卡选择成片，或写明任务名称和各版本，例如「打包这批品牌物料，包含 V1 和 V3」。')
  }
  const available = (item?.creativeRuns || []).filter(run=>run.campaign && run.threadId === (threadId || 'main') &&
    (!scope || (run.canvasId || item.videoProject?.toonflow?.canvasId) === scope) && (!titles.length || run.plan.title === titles[0]))
  const recent = !titles.length && /本批|这批|本次|这次|当前|刚才/.test(request) && state.chat.findLast(row=>
    row.creativeCampaign && inConversation(row,focusId,threadId) && available.some(run=>run.id === row.creativeRunId))?.creativeRunId
  const matching = available.length > 1 && picks.length && available.filter(run=>{
    const versions = numberedCreativeExports(run)
    return picks.every(number=>versions.some(file=>file.versionNumber === number))
  })
  const candidates = recent ? available.filter(run=>run.id === recent) : matching?.length ? matching : available
  const run = candidates.length === 1 && candidates[0]
  if (!run) throw invalid(candidates.length ? '当前对话里有多套品牌任务，请指定名称或在原任务卡打包。' : '当前对话和画布没有匹配的品牌任务。',409)
  const files = numberedCreativeExports(run).filter(file=>!picks.length || picks.includes(file.versionNumber))
  if (picks.length && files.length !== picks.length || !picks.length && !all) {
    throw invalid('请在原任务卡选择成片版本，或逐个指定版本号。',409)
  }
  if (!files.length) throw invalid('请在原剪辑组导出至少一版成片，再回来打包品牌物料。',409)
  signal?.throwIfAborted()
  let answer
  await service.action({itemId:focusId,threadId,runId:run.id,version:run.version,canvasId:scope,
    action:'packageCampaign',exportIds:files.map(file=>file.id)},{signal,onPackage:(draft,record)=>{
    answer = findTurnAnswer(draft.chat,focusId,turnId,threadId)
    if (answer) return
    const entry = {itemId:focusId,threadId,turnId,at:new Date().toISOString()}
    const versions = record.versions.map(row=>'V' + row.version).join('、')
    answer = {...entry,id:newId('c'),role:'assistant',
      text:`「${run.plan.title}」品牌交付包已保存，包含成片 ${versions}、宣传海报和 ${record.platforms.length} 份平台文案。`,
      creativeRunId:run.id,creativePlanFollowup:true,creativeCampaignPackage:record.key}
    draft.chat.push({...entry,id:newId('c'),role:'user',text:message,...(canvasId && {resend:{canvasId}})},answer)
    draft.chat = trimConversation(draft.chat,answer)
  }})
  return {state:await store.read(),answer}
}

export async function replyToExportAudit({store,service,body,mode,selection,auditSelection,signal}) {
  const {focusId,threadId,turnId,message,canvasId} = body
  const state = await store.read()
  const previous = findTurnAnswer(state.chat,focusId,turnId,threadId)
  if (previous) return {state,answer:previous}
  const item = state.items.find(row=>row.id === focusId)
  const scope = canvasId || item?.videoProject?.toonflow?.canvasId
  const titles = [...message.matchAll(quotedExportTitle)].map(match=>match.slice(1).find(Boolean))
  let request = message.replace(quotedExportTitle,'').normalize('NFKC').trim()
  if (mode === 'packageExport' && !titles.length) {
    const named = packageTitle(request)
    if (named) {
      titles.push(named.title)
      request = request.slice(0,named.start) + request.slice(named.start + named.title.length)
    }
  }
  const versions = [...new Set([...request.matchAll(/V\s*(\d+)|第\s*([\d一二两三四五六七八九十]+)\s*版/gi)]
    .map(match=>ordinalNumber(match[1] || match[2])))]
  const latest = /最新/.test(request)
  if (mode === 'packageExport' && /上传|发给|发送|发布|分享给|(?:并|然后|再)\s*(?:审核|检查|复核|生成|重做)|(?:不要|别|无需|不用|除了|排除)/.test(request)) {
    throw invalid('请单独指定要打包的成片版本。')
  }
  if (titles.length > 1 || versions.length > 1 || latest && versions.length || namedShots(request).length ||
      /全部|所有|每一?版|其余|除了|除外|跳过|(?:别|不要|不用|先别|不必|无需)\s*(?:看|查|审|核对)|(?:前|后)\s*[\d一二两三四五六七八九十]+\s*版|V\s*\d+\s*[、和与及至到~—–-]\s*\d|第\s*[\d一二两三四五六七八九十]+\s*[、和与及至到~—–-]\s*第?\s*[\d一二两三四五六七八九十]+/i.test(request)) {
    throw invalid('请指定一个导出版本。')
  }
  const selected = /选中|所选/.test(request)
  const sameCanvas = selected || /当前画布|本画布|这个画布|这张画布/.test(request)
  const nodes = selection?.nodes || []
  if (selected && (selection?.error || nodes.length !== 1)) throw invalid(selection?.error || '请在原画布只选中一个导出成片节点。',409)
  const marker = selected ? nodes[0].data?.freeCutExport : undefined
  const refersToRecent = /本批|这批|刚才/.test(request) && !titles.length && !selected
  const recent = refersToRecent && state.chat.findLast(row=>row.role === 'assistant' && row.creativeRunId &&
    inConversation(row,focusId,threadId))?.creativeRunId
  if (refersToRecent && !recent) throw invalid('当前对话没有对应的创作任务，请指定任务名称和导出版本。',409)
  const candidates = []
  for (const run of item?.creativeRuns || []) {
    if (run.threadId !== (threadId || 'main') || (titles[0] && run.plan?.title !== titles[0]) || (recent && run.id !== recent)) continue
    let files = numberedCreativeExports(run).filter(file=>(!scope || file.canvasId === scope ||
        !sameCanvas && (run.canvasId || item.videoProject?.toonflow?.canvasId) === scope) &&
        (!selected || marker && file.id === nodes[0].id && marker.editorId === run.editGroupId && marker.revision === file.revision) &&
        (!versions.length || file.versionNumber === versions[0]))
    if (latest && files.length) files = [files.reduce((newest,file)=>file.versionNumber > newest.versionNumber ? file : newest)]
    for (const file of files) candidates.push({run,file})
  }
  if (candidates.length !== 1) throw invalid(candidates.length ? '找到多个导出成片。请选中成片节点，或指定任务名称和导出版本。'
    : '当前项目对话和画布中没有匹配的导出成片。',409)
  const {run,file} = candidates[0]
  signal?.throwIfAborted()
  let answer
  const record = (draft,packaged)=>{
    signal?.throwIfAborted()
    answer = findTurnAnswer(draft.chat,focusId,turnId,threadId)
    if (answer) return
    const entry = {itemId:focusId,threadId,turnId,at:new Date().toISOString()}
    const type = mode === 'reviewExport' ? '模型画面复核' : '文件检查'
    const text = mode === 'packageExport' ? `「${run.plan.title}」成片 V${file.versionNumber} 的交付包已保存。包含 MP4、${packaged.hasCover ? '封面和' : ''}交付清单。`
      : `已安排「${run.plan.title}」成片 V${file.versionNumber} 的${type}。结果会更新到该版本。`
    answer = {...entry,id:newId('c'),role:'assistant',text,
      creativeRunId:run.id,creativePlanFollowup:true,creativeExportId:file.id,...(mode === 'packageExport' && {creativeDeliveryPackage:true})}
    draft.chat.push({...entry,id:newId('c'),role:'user',text:message,...(canvasId && {resend:{canvasId}})},answer)
    draft.chat = trimConversation(draft.chat,answer)
  }
  try {
    await service.action({itemId:focusId,threadId,runId:run.id,version:run.version,canvasId:scope,action:mode,exportId:file.id},
      {auditSelection,...(mode === 'packageExport' ? {onPackage:record} : {onAudit:record})})
  } catch (error) {
    if (error.status === 409) {
      const refreshed = await store.read()
      const duplicate = findTurnAnswer(refreshed.chat,focusId,turnId,threadId)
      if (duplicate) return {state:refreshed,answer:duplicate}
    }
    throw error
  }
  return {state:await store.read(),answer}
}

export async function deliveryAuditModel(ctx, selection) {
  const model = modelInfo(ctx,selection || assistantModelOverride())
  if (!model) throw invalid('请选择支持图片输入的对话模型。')
  const details = await Promise.resolve(ctx.get('llm')?.resolveModelInfo?.(model.provider,model.model)).catch(() => null)
  if (details?.inputModalities && !details.inputModalities.includes('image')) {
    throw invalid('当前对话模型不支持图片输入，请更换模型后复核。')
  }
  return model
}

export async function replyToCutAudit({store,service,body,selection,auditSelection,signal}) {
  const {focusId,threadId,turnId,canvasId,message} = body
  const state = await store.read()
  const existing = findTurnAnswer(state.chat,focusId,turnId,threadId)
  if (existing) return {state,answer:existing}
  const item = state.items.find(row=>row.id === focusId)
  const scope = canvasId || item?.videoProject?.toonflow?.canvasId
  const runs = (item?.creativeRuns || []).filter(run=>!run.comparisonParentId && run.threadId === (threadId || 'main') && (!run.canvasId || run.canvasId === scope))
  const command = message.normalize('NFKC')
  const titles = [...command.matchAll(/「([^」]+)」|“([^”]+)”|"([^"\n]+)"/g)].map(match=>match.slice(1).find(Boolean))
  const subject = command.replace(/「[^」]+」|“[^”]+”|"[^"\n]+"/g,'')
  const numbers = namedShots(subject)
  const useSelection = /选中|所选/.test(message)
  if (body.shotReference || titles.length > 1 || /\bV\s*\d|版本|第\s*[\d一二两三四五六七八九十]+\s*版|其余|其他|剩余|除外|除了|跳过|(?:先别|不要|不用|无须|无需|不必|别|不)(?:检查|复核|审核|看|查)|前(?:两|三|几)镜|后(?:两|三|几)镜/i.test(subject)) {
    throw invalid('请直接指定要比较的相邻镜号。')
  }
  if (/的(?:分镜|镜头)?(?:衔接|连贯性)/.test(subject) && !titles.length && !numbers.length && !useSelection && !/本批|当前批|这批|刚才/.test(subject)) {
    throw invalid('请指定两个相邻镜号，或用引号标明要复核的批次标题。')
  }
  if (useSelection && selection?.error) throw invalid(selection.error,409)
  const selected = useSelection ? selection?.nodes || [] : []
  if (useSelection && selected.length !== 2 || numbers.length > 0 && (numbers.length !== 2 || Math.abs(numbers[0] - numbers[1]) !== 1)) {
    throw invalid('请选中两个相邻的成片节点，或直接指定两个相邻镜号。')
  }
  if (!numbers.length && !useSelection && /这两|这一幕|当前镜头|单个/.test(message)) throw invalid('请指定要复核的相邻镜号。')
  const candidates = runs.filter(run=>!titles.length || run.plan?.title?.normalize('NFKC') === titles[0]).map(run=>({run,pairs:creativeCutPairs(run).filter(pair=>
    (!numbers.length || pair.every(take=>numbers.includes(take.number))) && (!useSelection || pair.every(take=>{
      const node = selected.find(row=>row.id === take.nodeId)
      return node && item && displayedCreativeVersion(item,node,scope) === take.versionId
    })))}))
  const recent = /本批|当前批|这批|刚才/.test(message) && state.chat.findLast(row=>row.role === 'assistant' &&
    inConversation(row,focusId,threadId) && runs.some(run=>run.id === row.creativeRunId))?.creativeRunId
  const matching = candidates.filter(row=>row.pairs.length && (!recent || row.run.id === recent))
  if (matching.length !== 1) throw invalid(matching.length ? '当前对话有多个成片批次，请在对应任务卡复核衔接。'
    : '没有找到符合范围的相邻成片版本。',409)
  const [{run,pairs}] = matching
  if (pairs.length > 3) throw invalid('本批有多于三处衔接，请指定两个镜号，或在任务卡逐处复核。')
  signal?.throwIfAborted()
  let answer
  await service.action({itemId:focusId,threadId,runId:run.id,version:run.version,canvasId:scope,action:'reviewCut',numbers:pairs.map(([,after])=>after.number)},
    {auditSelection,onAudit:(draft,targets,ids)=>{
      signal?.throwIfAborted()
      const entry = {itemId:focusId,threadId,turnId,at:new Date().toISOString()}
      const labels = targets.map(number=>`第 ${number - 1} 镜到第 ${number} 镜`).join('、')
      answer = {...entry,id:newId('c'),role:'assistant',text:`已安排${labels}的衔接复核。结果会更新到原任务。`,
        creativeRunId:run.id,creativePlanFollowup:true,creativeCutAudit:ids}
      draft.chat.push({...entry,id:newId('c'),role:'user',text:message,...(canvasId && {resend:{canvasId}})},answer)
      draft.chat = trimConversation(draft.chat,answer)
    }})
  return {state:await store.read(),answer}
}

export async function replyToDeliveryAudit({ store, service, body, mode, selection, auditSelection, signal }) {
  const {focusId,threadId,turnId,message,canvasId,shotReference} = body
  const state = await store.read()
  const existing = findTurnAnswer(state.chat,focusId,turnId,threadId)
  if (existing) return {state,answer:existing}
  const item = state.items.find(row=>row.id === focusId)
  const scope = canvasId || item?.videoProject?.toonflow?.canvasId
  const byId = new Map((item?.creativeRuns || []).filter(run=>run.threadId === (threadId || 'main') &&
    (!run.canvasId || run.canvasId === scope)).map(run=>[run.id,run]))
  const scoped = message.replace(/(?:检查|复查|审核|复核|审片|核对)\s*([\d一二两三四五六七八九十]+(?:\s*[、和与及至到～~—–-]\s*[\d一二两三四五六七八九十]+){0,20}\s*(?:镜头|镜|分镜))/g,'复核第$1')
  const named = namedShots(scoped)
  const quote = Number.isInteger(shotReference?.index) ? shotReference.index + 1 : undefined
  if (quote && named.length && (named.length !== 1 || named[0] !== quote)) throw invalid('请明确要审核的镜号。')
  if (/其余|其他|剩余|除外|除了|跳过|(?:不用|不要|先别|不必|无需|不)(?:看|查|审|复核|检查)|(?:前|后)\s*[0-9一二三四五六七八九十两]+\s*(?:个)?(?:镜头|镜|分镜)/.test(message)) {
    throw invalid('请直接指定要审核的镜号。')
  }
  const numbers = named.length ? named : quote ? [quote] : []
  const usesSelection = /选中|所选/.test(message)
  if (!numbers.length && !usesSelection && /只|仅|这(?:个|一|两|些|几)(?:个)?(?:镜|段)/.test(message) && !/整批|本批|全片|全部|所有/.test(message)) {
    throw invalid('请明确要审核的镜号或选中对应成片。')
  }
  if (usesSelection && selection?.error) throw invalid(selection.error,409)
  const nodes = new Set(selection?.nodes?.map(row=>row.id) || [])
  if (usesSelection && !nodes.size) throw invalid('请先选中已有成片的节点，或给出镜号。')
  const displayedVersions = new Map()
  if (usesSelection) {
    const storyboardNodes = new Set(Object.values(item?.videoProject?.toonflow?.shots || {}))
    for (const node of selection.nodes) {
      if (node.type !== 'remote-comfyuiWorkflowNode' && !node.data?.videoHistoryLink && !storyboardNodes.has(node.id)) continue
      const version = item && displayedCreativeVersion(item,node,scope)
      if (!version) {
        throw invalid('选中节点的当前视频版本尚未同步，请重新选中成片后再审核。',409)
      }
      displayedVersions.set(node.id,version)
    }
  }
  const choices = new Map()
  for (const run of byId.values()) {
    const steps = (run.steps || []).filter(step=>step.status === 'completed' && step.src && step.versionId &&
      (!numbers.length || numbers.includes(step.number)) && (!usesSelection || nodes.has(step.nodeId)) &&
      (!displayedVersions.has(step.nodeId) || displayedVersions.get(step.nodeId) === step.versionId) &&
      (!shotReference?.versionId || shotReference.versionId === step.versionId))
    if (steps.length && (!numbers.length || numbers.every(number=>steps.some(step=>step.number === number))) &&
      (!usesSelection || [...nodes].every(id=>steps.some(step=>step.nodeId === id)))) choices.set(run.id,{run,steps})
  }
  const recent = state.chat.filter(row=>row.role === 'assistant' && inConversation(row,focusId,threadId)).at(-1)?.creativeRunId
  const recentBatch = /(?:本批|当前|刚才|这批)/.test(message) && state.chat.findLast(row=>row.role === 'assistant' && byId.has(row.creativeRunId) &&
    inConversation(row,focusId,threadId))?.creativeRunId
  const selected = recentBatch && !usesSelection && !quote ? choices.get(recentBatch)
    : choices.get(recent) || (choices.size === 1 ? choices.values().next().value : undefined)
  if (!selected) throw invalid(choices.size > 1 ? '当前对话中有多个成片批次，请在对应任务卡发起审核。' : '当前画布没有找到符合范围的已完成成片。',409)
  signal?.throwIfAborted()
  let answer
  const onAudit = (draft,targets) => {
    signal?.throwIfAborted()
    const entry = {itemId:focusId,threadId,turnId,at:new Date().toISOString()}
    const type = mode === 'reviewBatch' ? '模型画面复核' : '成片文件检查'
    answer = {...entry,id:newId('c'),role:'assistant',text:`已安排第 ${targets.join('、')} 镜的${type}。进度和结果会更新到原任务。`,
      creativeRunId:selected.run.id,creativePlanFollowup:true,creativeDeliveryAudit:true}
    draft.chat.push({...entry,id:newId('c'),role:'user',text:message,...(canvasId && {resend:{canvasId}})},answer)
    draft.chat = trimConversation(draft.chat,answer)
  }
  await service.action({itemId:focusId,threadId,runId:selected.run.id,version:selected.run.version,canvasId,action:mode,
    numbers:selected.steps.map(step=>step.number)},{auditSelection,onAudit})
  return {state:await store.read(),answer}
}
