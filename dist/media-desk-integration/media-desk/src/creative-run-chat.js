import { findTurnAnswer, inConversation, trimConversation } from './project-chat.js'
import { newId } from './ops.js'
import { namedShots, ordinalNumber } from './storyboard-editor.js'
import { creativeShotTake, publicShotTakes, shotComparisonScope } from './creativeRuns.js'
import { creativeShotAsset } from './creative-quality.js'
import { resolveShotRoutes } from './creative-video-route.js'
import { displayedCreativeVersion } from './creative-review-chat.js'

const invalid = (message,status = 409) => Object.assign(new Error(message),{status})
const contextWord = /本批|这批|刚才|当前(?:批次|任务)|原(?:批次|任务|方案)/
const failure = /失败|报错|没(?:有)?(?:生成|出片)|未成功/
const progress = /(?:生成|任务|提交)(?:进度|状态|结果)|正在生成|生成完了|完成了吗|结果待核对/
const original = /原(?:来|先前|上次的?)?(?:生成|视频|图片|音频|配音|工作流)?任务|任务编号|提交结果|待核对|上次提交/
const query = /[？?]|为什么|为啥|什么原因|能否|能不能|如何|怎么|是否|告诉我|只(?:查看|看|问|了解)|(?:了吗|了没)\s*$/
const decline = /(?:不要|先别|不想|不必|不用|无需|暂不|取消|禁止|不得|不能|别|不)\s*(?:再|现在|直接|自动)?\s*(?:重试|再试|重跑|重新生成|查询|复查|检查|核对)/
const retry = /重试|再试(?:一次|一遍|一下)?|重跑(?:一遍|一次)?/
const recheck = /复查|查(?:一下|询|看)|核对|检查/
const scopedNegative = /(?:其余|其他|除了|除外|之外|以外|跳过|排除|(?:前|后)\s*[0-9一二两三四五六七八九十]+\s*(?:个)?(?:镜头|分镜|镜))/
const changedConfiguration = /@|改成|改为|更换|换成|调整|更改|用.{0,20}(?:模型|工作流)/
const takeVersionPattern = /\bV\s*(\d+)\b|第\s*([\d一二两三四五六七八九十]+)\s*版/gi
const takeShotPattern = /第\s*([\d一二两三四五六七八九十]+)\s*(?:个)?(?:分镜|镜头|镜)|(?:分镜|镜头)\s*([\d一二两三四五六七八九十]+)|\bshot\s*#?(\d+)\b/gi

export function titledCreativeRun(message) {
  const quote = /(?:在|查看|打开)\s*[《「『“]([^》」』”]+)[》」』”]|(?:给|把|将|对)\s*[《「『“]([^》」』”]+)[》」』”](?:的)?(?:草案|方案|分镜|任务|批次)/.exec(message)
  const named = /(?:在|给|把|将|对)\s*([^,，。！？；;\n]{2,70}?)(?:的)?(?:草案|方案|任务|批次)(?:中|里|内)?(?=[，,。；;\s]|$)/.exec(message)
  const match = quote?.[0] || named?.[0]
  const title = quote?.[1] || quote?.[2] || named?.[1]?.trim()
  return title && !/^(?:当前|刚才|这个|这份|本次|上一份|上一个)$/.test(title) ? {title,match} : undefined
}

function takeOrdinalNumber(token) {
  if (!/^(?:\d+|[一二两三四五六七八九]|[一二两三四五六七八九]?十[一二三四五六七八九]?)$/.test(token)) return
  const number = ordinalNumber(token)
  return Number.isSafeInteger(number) && number > 0 ? number : undefined
}

function explicitTakePicks(command,shots,versions) {
  const mentions = [...command.matchAll(takeShotPattern)]
  if (mentions.length !== shots.length || versions.length !== shots.length) return
  const prefix = command.slice(0,mentions[0].index).trim()
  if (!/^(?:(?:[,，]|请|麻烦|帮我|现在|先|把|将|给|本批|这批|当前任务|当前批次|原任务|原批次|刚才|的|里|中|内|剪辑(?:组)?|交付|用|使用|选用|选定|选择|采用|改用)\s*)*$/.test(prefix)) return
  const picks = []
  for (const [index,mention] of mentions.entries()) {
    const number = takeOrdinalNumber(mention[1] || mention[2] || mention[3])
    if (!shots.includes(number) || picks.some(pick=>pick.number === number)) return
    const next = mentions[index + 1]
    const tail = command.slice(mention.index + mention[0].length,next?.index)
    const [match] = [...tail.matchAll(takeVersionPattern)]
    if (!match || !/^(?:(?:的|剪辑|交付|采用|选用|选定|选择|使用|改用|选|用|切换到|切到|设为|改成)\s*)*$/.test(tail.slice(0,match.index).trim())) return
    const remainder = tail.slice(match.index + match[0].length).trim()
    if (next ? !/^(?:(?:[,，、；;]|和|与|及|以及|还有|并)\s*)?(?:(?:把|将|采用|选用|改用|用)\s*)?$/.test(remainder)
      : !/^(?:[,，]\s*)?(?:(?:都|一起)?\s*(?:用|用于|用来|用到|用在|作为|来|做|放进|放到|同步到|切到)?\s*(?:原(?:来|来的)?\s*)?(?:剪辑(?:组)?(?:里|中|内)?|交付(?:物|成片)?))?[。！!\s]*$/.test(remainder)) return
    const version = takeOrdinalNumber(match[1] || match[2])
    if (!version) return
    picks.push({number,version})
  }
  return picks
}

export function creativeTakeIntent(message) {
  const normalized = message.normalize('NFKC').trim()
  const named = titledCreativeRun(normalized)
  const command = named ? normalized.replace(named.match,' ') : normalized
  if (/^(?:(?:请|麻烦|帮我|现在|先)\s*)*(?:不要|请勿|不能|别|不必|无需|不用|暂不|如果|假如|假设)/.test(command.trim())) return
  const shots = namedShots(command)
  const versions = [...command.matchAll(takeVersionPattern)].map(match=>takeOrdinalNumber(match[1] || match[2]))
  if (!shots.length || !versions.length && !/版本|上一版|历史/.test(command)) return
  const compare = /对比|比较|并排/.test(command)
  const auto = /(?:跟随|沿用|使用|改用|用|切(?:回|换到))(?:该镜|本镜|当前)?\s*(?:最新(?:可用)?|自动选择)版本/.test(command)
  const choose = !compare && /剪辑|交付/.test(command) && (auto || /采用|选用|选定|选择|使用|改用|用|设为|切到|切换|选作|选\s*(?:V\d+|第)/i.test(command))
  if (!compare && !choose) return
  const rejected = /(?:不要|先别|请勿|无需|暂不|不用|不必|如果|假如)\s*(?:再|现在|直接)?\s*(?:把|将|给|对比|比较|采用|选用|使用|改用|改|切换|切回|设为)/.test(command)
  if (rejected || choose && (query.test(command) ||
      /不要|请勿|先别|不用|不想|不必|无需|暂不|取消|别\s*(?:用|选|改|切|采用)|建议|讨论|你觉得|好吗|合适吗|可以吗/.test(command))) return
  const scope = command.replace(/(?:[，,、；;]\s*)?(?:保留|保持)?(?:其余|其他)(?:镜头|分镜|镜|版本)?\s*(?:保持)?不变[。！!\s]*$/,'')
  const pin = choose && !auto
  const picks = pin && explicitTakePicks(scope,shots,versions)
  const ambiguousSelection = pin ? !picks
    : shots.length !== 1 || new Set(versions).size !== versions.length || (compare ? versions.length === 1 || versions.length > 2 : Boolean(versions.length))
  return { mode:compare ? 'compare' : auto ? 'automatic' : 'select', number:shots[0], versions,...(picks && {picks}),
    title:named?.title, current:contextWord.test(command), ambiguous:ambiguousSelection || versions.includes(undefined) ||
      compare && /(?:然后|再|并)\s*(?:用|采用|选用|切换|设为)[^。]{0,36}(?:剪辑|交付)/.test(command) ||
      /除此|除了|除外|其他镜|跳过|以外|之后|之前|或(?:者)?\s*(?:V\d+|第)|同时|并生成|重新生成/.test(scope) }
}

export function shotComparisonIntent(message) {
  const named = titledCreativeRun(message)
  const command = (named ? message.replace(named.match,' ') : message).trim()
  const prefix = /^(?:(?:请|帮我|现在|想|先|给|把|做一次|里|内|中|本批|这批|[，,])\s*)*/
  const input = command.replace(prefix,'')
  const shot = '第\\s*[\\d一二两三四五六七八九十]+\\s*(?:个)?(?:分镜|镜头|镜)'
  if (!/试拍|试跑/.test(input) || /[？?]|怎么|如何|能否|可以吗|不要|先别|不必|无需|暂不|不用|如果|假如/.test(input)) return
  const scoped = `(${shot}|这(?:一|个)?镜(?:头)?|(?:当前(?:选中的?)?|所选|选中的?)(?:分镜|镜头|视频节点))`
  const tools = '(?:(?:两|2)\\s*[条种个款]\\s*(?:(?:可用|兼容|不同)的?)?\\s*(?:视频模型|模型|(?:ComfyUI\\s*)?工作流|(?:生成)?线路|工具)|一个\\s*视频模型\\s*(?:加|和|与|搭配)\\s*一个\\s*(?:ComfyUI\\s*)?工作流)'
  const pick = `(?:帮我\\s*)?(?:自动\\s*)?(?:选(?:择|用)?|挑(?:选)?|推荐|匹配|用|使用)\\s*(${tools})`
  const pairCount = '(?:两版|两条|两个版本|两种版本|2\\s*(?:版|个版本))'
  const shotAuto = new RegExp(`^(?:自动\\s*)?试(?:拍|跑)(?:一下)?\\s*${scoped}(?:\\s*${pairCount}|\\s*(${tools})|\\s*[,，]\\s*${pick})?[。！!\\s]*$`,'i').exec(input)
  const autoRoute = !shotAuto && new RegExp(`^${pick}\\s*(?:来)?\\s*试(?:拍|跑)\\s*${scoped}[。！!\\s]*$`,'i').exec(input)
  const autoAfter = !shotAuto && !autoRoute &&
    new RegExp(`^${scoped}\\s*(?:${pick}\\s*(?:来)?\\s*|自动\\s*)?试(?:拍|跑)(?:\\s*${pairCount})?[。！!\\s]*$`,'i').exec(input)
  const automaticScope = shotAuto?.[1] || autoRoute?.[2] || autoAfter?.[1]
  if (automaticScope) {
    const requested = shotAuto?.[2] || shotAuto?.[3] || autoRoute?.[1] || autoAfter?.[2] || ''
    const preference = /模型.*工作流/i.test(requested) ? 'mixed' : /工作流/i.test(requested) ? 'workflow' : /模型/.test(requested) ? 'video' : undefined
    const [number] = namedShots(automaticScope)
    return {automatic:true,preference,number,title:named?.title,current:contextWord.test(command),ambiguous:false}
  }
  if (!new RegExp(`^(?:试拍|试跑|用|使用|${shot})`).test(input)) return
  const shotFirst = new RegExp(`^(?:试(?:拍|跑)\\s*(${shot})|(${shot})\\s*试(?:拍|跑))\\s*[,，]?[\\s]*(?:分别)?\\s*(?:用|使用)\\s*(.+)$`).exec(input)
  const routesFirst = !shotFirst && new RegExp(`^(?:用|使用)\\s*(.+?)\\s*(?:分别|各)?\\s*试(?:拍|跑)\\s*(${shot})[。！!\\s]*$`).exec(input)
  const separate = !shotFirst && !routesFirst &&
    new RegExp(`^(${shot})\\s*(?:分别)?\\s*(?:用|使用)\\s*(.+?)\\s*(?:分别|各)?\\s*试(?:拍|跑)(?:一次|一版|一条)?[。！!\\s]*$`).exec(input)
  const scope = shotFirst?.[1] || shotFirst?.[2] || routesFirst?.[2] || separate?.[1] || ''
  const pairText = (shotFirst?.[3] || routesFirst?.[1] || separate?.[2] || '')
    .replace(/\s*(?:各(?:试拍|试跑|生成|做)(?:一次|一版|一条)?|做对比|对比一下)?[。！!\s]*$/,'')
  const quotedPair = /^\s*[「『“"]([^」』”"]{1,160})[」』”"]\s*(?:和|与|、|及|对比)\s*[「『“"]([^」』”"]{1,160})[」』”"]\s*$/.exec(pairText)
  const rawPair = !quotedPair && /^([^「」『』“”"、，,!！]{1,160}?)\s*(?:和|与|、)\s*([^「」『』“”"、，,!！]{1,160})$/.exec(pairText)
  const numbers = namedShots(scope)
  const routes = (quotedPair || rawPair || []).slice(1).map(name=>name.trim())
  return {number:numbers[0],title:named?.title,current:contextWord.test(command),routes,
    ambiguous:routes.length !== 2 || numbers.length !== 1}
}

export async function replyToShotComparison({store,desk,body,intent,selection,signal}) {
  if (intent.ambiguous) throw invalid('试拍请指定一镜。可以说「自动试拍第2镜」，也可以写明两条线路名称。',400)
  const {focusId,threadId,turnId,canvasId,connectionId,shotReference} = body
  const state = await store.read()
  const prior = findTurnAnswer(state.chat,focusId,turnId,threadId)
  if (prior) return {state,answer:prior}
  const item = state.items.find(row=>row.id === focusId)
  const graph = item?.videoProject?.toonflow
  const primary = graph?.canvasId
  const sourceCanvas = canvasId || selection?.canvasId || primary
  const requestedNumber = intent.number ?? (Number.isInteger(shotReference?.index) ? shotReference.index + 1 : undefined)
  if (shotReference && shotReference.index !== requestedNumber - 1) throw invalid('指定镜号与引用的成片不同。',400)
  if (!requestedNumber && selection?.error) throw invalid(selection.error)
  const selectedNode = requestedNumber == null && body.selectedNodeIds?.length === 1 && selection?.canvasId === sourceCanvas &&
    selection.nodes?.length === 1 && selection.nodes[0].id === body.selectedNodeIds[0] ? selection.nodes[0] : undefined
  if (requestedNumber == null && !selectedNode) throw invalid('请选中一个成片节点，或指定要试拍的镜号。',400)
  const displayed = item && selectedNode && displayedCreativeVersion(item,selectedNode,sourceCanvas,selection.selectedVersionId)
  if (selectedNode && !displayed) throw invalid('选中节点的成片尚未同步，请从原任务卡试拍。')
  const eligible = (item?.creativeRuns || []).filter(run=>!run.comparisonParentId && run.stage === 'execute' &&
    run.threadId === (threadId || 'main') && (run.canvasId || primary) === sourceCanvas &&
    (!intent.title || run.plan?.title === intent.title))
  const latest = intent.current && !intent.title && state.chat.findLast(row=>row.role === 'assistant' &&
    inConversation(row,focusId,threadId) && eligible.some(run=>run.id === row.creativeRunId))?.creativeRunId
  const found = eligible.filter(run=>!latest || run.id === latest).flatMap(run=>run.steps.flatMap(step=>{
    if (requestedNumber != null && step.number !== requestedNumber) return []
    const take = creativeShotTake(run,step,displayed || shotReference?.versionId)
    if (!take) return []
    const boundNode = take.nodeId || (sourceCanvas === primary && selectedNode?.type === 'remote-videoGenerationNode' && graph?.shots?.[step.number - 1])
    return !selectedNode || selectedNode.id === boundNode ? [{run,take,number:step.number}] : []
  }))
  if (found.length !== 1) throw invalid(found.length ? '当前对话有多个对应批次，请用「任务名称」指定。' : '没有找到这一镜的成片，请回到原画布和对话。')
  const {run,take,number} = found[0]
  const scope = shotComparisonScope(run,number,take.versionId)
  const routes = !intent.automatic ? Object.values(await resolveShotRoutes(desk,intent.routes.map((name,index)=>({name,numbers:[index + 1]})),2)) : undefined
  const preview = await desk.creativeRuns.prepareShotComparison({itemId:focusId,threadId,runId:run.id,scope,turnId,
    number,sourceVersionId:take.versionId,canvasId:sourceCanvas,connectionId:connectionId || selection?.connectionId,routes,preference:intent.preference,signal})
  const failed = preview.shotComparison.variants.some(variant=>variant.error)
  return store.mutate('记录多线路试拍预览',draft=>{
    signal?.throwIfAborted()
    const text = failed ? `第 ${number} 镜有试拍线路需要处理，原因见任务卡。`
      : intent.automatic ? `第 ${number} 镜已选出两条兼容线路。请核对模型和费用，也可以在试拍卡里换线。`
        : `第 ${number} 镜的两条试拍线路已就绪。请核对费用后确认，两个版本会共用同一份创作提示和参考素材。`
    const command = selectedNode ? {...body,shotReference:{index:number - 1,versionId:take.versionId}} : body
    const answer = recordRecovery(draft,command,sourceCanvas,text,{creativeRunId:run.id,creativePlanFollowup:true,
      creativeTaskShots:[number],creativeShotComparison:preview.shotComparison.id})
    return {state:draft,answer}
  },{undoable:false})
}

export async function replyToCreativeTakes({store,service,body,intent,signal}) {
  const {focusId,threadId,turnId,canvasId,connectionId} = body
  const state = await store.read()
  const prior = findTurnAnswer(state.chat,focusId,turnId,threadId)
  if (prior) return {state,answer:prior}
  if (intent.ambiguous) throw invalid(intent.mode === 'compare' ? '请指定一镜的两个版本进行对比。'
    : '请为每个需要改动的镜头指定一个剪辑版本，例如「剪辑用第1镜 V2、第2镜 V3」。',400)
  const picks = intent.picks || [{number:intent.number,version:intent.versions[0]}]
  const numbers = picks.map(pick=>pick.number)
  const item = state.items.find(row=>row.id === focusId)
  const primary = item?.videoProject?.toonflow?.canvasId
  const sourceCanvas = canvasId || primary
  const local = (item?.creativeRuns || []).filter(run=>!run.comparisonParentId && run.threadId === (threadId || 'main') &&
    (!intent.title || run.plan?.title === intent.title) && (!(run.canvasId || primary) || (run.canvasId || primary) === sourceCanvas))
  const focus = intent.current && !intent.title && state.chat.findLast(row=>row.role === 'assistant' &&
    inConversation(row,focusId,threadId) && local.some(run=>run.id === row.creativeRunId))?.creativeRunId
  const candidates = local.filter(run=>run.stage === 'execute' && (!focus || run.id === focus)).flatMap(run=>{
    const entries = picks.map(pick=>{
      const step = run.steps.find(row=>row.number === pick.number)
      return {step,choices:step && publicShotTakes(run,step).takes}
    })
    return entries.every(entry=>entry.choices?.length) ? [{run,entries}] : []
  })
  const candidate = candidates.length === 1 ? candidates[0] : undefined
  if (!candidate) throw invalid(candidates.length > 1 ? '有多份任务包含所选镜头，请在消息中用「任务名称」指定。'
    : '当前对话和画布的同一任务内没有找到所选镜头的版本，请回到原任务。')
  const {run,entries} = candidate
  const [{step,choices}] = entries
  const compared = intent.mode === 'compare' && (intent.versions.length
    ? intent.versions.map(version=>choices.find(take=>take.version === version)) : choices.filter(row=>row.playable).slice(-2))
  if (compared && (compared.length < 2 || compared.some(take=>!take?.playable))) {
    throw invalid('没有找到所需的可播放版本，请核对原任务的版本记录。',404)
  }
  const selections = intent.mode === 'select' ? picks.map(({number,version},index)=>{
    const take = entries[index].choices.find(row=>row.version === version && row.playable)
    if (!take) throw invalid(`第 ${number} 镜的 V${version} 暂不可播放，请核对原任务的版本记录。`,404)
    return {number,takeVersionId:take.id}
  }) : [{number:intent.number,takeVersionId:null}]
  const label = `第 ${intent.number} 镜`
  const link = {creativeRunId:run.id,creativePlanFollowup:true,creativeTaskShots:numbers}
  let answer
  const record = draft=>{
    signal?.throwIfAborted()
    const text = compared ? `${label}的 V${compared[0].version} 和 V${compared[1].version} 可以并排播放。`
      : intent.mode === 'automatic' ? `已设定${label}的剪辑素材跟随最新可用版本。\n剪辑组同步后可在 FreeCut 打开。`
      : `已选定${picks.map(pick=>`第 ${pick.number} 镜 V${pick.version}`).join('、')} 用于剪辑。剪辑组同步后可在 FreeCut 打开。`
    const compare = compared ? {shotTakeCompare:{number:intent.number,takes:compared}} : undefined
    answer = recordRecovery(draft,body,sourceCanvas,text,{...link,...compare})
  }
  if (compared) {
    const assets = await Promise.all(compared.map(choice=>{
      const take = creativeShotTake(run,step,choice.id)
      return service.videoAsset ? service.videoAsset(take) : creativeShotAsset(store,take)
    }))
    const missing = assets.findIndex(asset=>!asset)
    if (missing >= 0) throw invalid(`${label} V${compared[missing].version} 的原文件找不到或无法读取。`,404)
    await store.mutate('查看分镜成片版本',draft=>{
      const current = draft.items.find(row=>row.id === focusId)?.creativeRuns?.find(row=>row.id === run.id && row.threadId === (threadId || 'main'))
      const step = current?.steps.find(row=>row.number === intent.number)
      const currentTakes = step ? publicShotTakes(current,step).takes : []
      if (!compared.every(take=>currentTakes?.some(row=>row.id === take.id && row.src === take.src && row.playable))) {
        throw invalid('成片版本已变化，请重新选择。')
      }
      record(draft)
    },{undoable:false})
  } else {
    await service.action({itemId:focusId,threadId,runId:run.id,version:run.version,action:'selectTake',takeSelections:selections,
      canvasId:sourceCanvas,connectionId},{signal,onTake:(_,draft)=>record(draft)})
  }
  return {state:await store.read(),answer}
}

export function creativeRecoveryIntent(message,shotReference) {
  const named = titledCreativeRun(message)
  const command = (named ? message.replace(named.match,' ') : message).trim()
  if (/怎么(?:改|调整)|作为参考|给.{0,12}建议|假如|如果/.test(command)) return
  const clauses = command.split(/[，,。！？?!；;\n]/).map(part=>part.trim()).filter(Boolean)
  const videoClauses = clauses.filter(part=>!/成片文件|音效|配乐|配音|参考图|字幕/.test(part) ||
    /(?:选中|所选|当前|这个).{0,12}(?:音频|配音|图片|参考图)(?:生成)?节点|视频(?:任务|生成|失败)/.test(part))
  const negative = videoClauses.filter(part=>decline.test(part))
  const positive = videoClauses.filter(part=>!negative.includes(part))
  const rechecks = positive.filter(part=>original.test(part) && recheck.test(part))
  const retries = positive.filter(part=>retry.test(part))
  const inspect = videoClauses.filter(part=>failure.test(part) || progress.test(part) || original.test(part) ||
    /状态|进度/.test(part) && (recheck.test(part) || query.test(part)))
  const asking = query.test(command)
  const mentioned = namedShots(videoClauses.join(' '))
  const targeted = mentioned.length || shotReference || /选中|所选|节点/.test(command) || contextWord.test(command) || named
  let mode
  if (!asking && rechecks.length) mode = 'recheck'
  else if (!asking && retries.length && (targeted || failure.test(command))) mode = 'retry'
  else if (inspect.some(part=>asking || recheck.test(part) || decline.test(part) ||
    !changedConfiguration.test(part) && /报错|失败原因|进度|状态/.test(part)) ||
    (asking || negative.length) && targeted && videoClauses.some(part=>retry.test(part))) mode = 'inspect'
  if (!mode) return
  const actions = mode === 'retry' ? retries : mode === 'recheck' ? rechecks : inspect.length ? inspect : videoClauses
  const scope = actions.flatMap(part=>{
    const before = videoClauses[videoClauses.indexOf(part) - 1]
    return before && /^(?:只|仅)?\s*第/.test(before) && !/状态|保持|不变|任务/.test(before) && !decline.test(before) &&
      !retry.test(before) && !namedShots(part).length ? [before,part] : [part]
  }).join(' ')
  const numbers = namedShots(scope)
  const selected = /选中|所选|(?:当前|这(?:个)?)(?:(?:视频|图片|音频|配音|工作流)?(?:生成)?节点|工作流)/.test(scope)
  const current = !selected && contextWord.test(scope)
  const target = numbers.length || shotReference || selected || current || named
  const excluded = namedShots(negative.join(' '))
  return {mode,numbers,selected,current,title:named?.title,
    ambiguous: mode !== 'inspect' && (scopedNegative.test(command) || changedConfiguration.test(command) ||
      numbers.some(number=>excluded.includes(number)) || mode === 'retry' && negative.some(part=>retry.test(part) && !namedShots(part).length) ||
      mode === 'recheck' && negative.some(part=>recheck.test(part) && !namedShots(part).length) ||
      clauses.some(part=>!actions.includes(part) && !negative.includes(part) && /重新生成|重新制作|再生成/.test(part))),
    failuresOnly: !target && failure.test(command) || !numbers.length && /(?:失败|报错)(?:了|的)?(?:所有|全部)?(?:镜头|分镜|镜)/.test(command),
  }
}

const labels = {failed:'生成失败',unknown:'提交结果待核对',completed:'生成已完成',queued:'等待生成',submitting:'正在提交',
  generating:'正在生成',running:'正在生成',waiting:'等待结果',paused:'后续提交已停止',draft:'待确认',needsReview:'需要处理',
  excluded:'未纳入本次提交',cancelled:'任务已取消'}

function describeSteps(run,numbers) {
  return numbers.map(number=>{
    const step = run.steps.find(row=>row.number === number)
    const reason = step.error || (step.status === 'failed' ? run.error : undefined)
    const preparation = step.status === 'queued' && {queued:'等待准备素材',preparing:'正在准备参考素材'}[step.preparation?.status] ||
      step.preparation?.status === 'unknown' && '参考素材结果待核对'
    return `第 ${number} 镜 · ${preparation || labels[step.status] || '待查看'}${reason ? '。' + reason : step.previousFailure ? '。上次失败：' + step.previousFailure : ''}`
  }).join('\n')
}

function recordRecovery(draft,{focusId,threadId,turnId,message,shotReference,selectedNodeIds},canvasId,text,link) {
  const prior = findTurnAnswer(draft.chat,focusId,turnId,threadId)
  if (prior) return prior
  const entry = {itemId:focusId,threadId,turnId,at:new Date().toISOString()}
  const answer = {...entry,id:newId('c'),role:'assistant',text,...link}
  const resend = {canvasId,shotReference,selectedNodeIds}
  draft.chat.push({...entry,id:newId('c'),role:'user',text:message,...(canvasId && {resend})},answer)
  draft.chat = trimConversation(draft.chat,answer)
  return answer
}

export async function replyToCreativeRecovery({store,service,body,intent,selection,signal,readGenerations,recheckGeneration}) {
  const {focusId,threadId,turnId,connectionId,shotReference} = body
  const state = await store.read()
  const prior = findTurnAnswer(state.chat,focusId,turnId,threadId)
  if (prior) return {state,answer:prior}
  const item = state.items.find(row=>row.id === focusId)
  const runs = (item?.creativeRuns || []).filter(run=>!run.comparisonParentId && run.stage === 'execute' && run.steps?.length)
  if (!runs.length && !intent.title && !intent.current && intent.mode === 'retry') return
  const quoted = Number.isInteger(shotReference?.index) ? shotReference.index + 1 : undefined
  if (quoted && intent.numbers.length && (intent.numbers.length !== 1 || intent.numbers[0] !== quoted)) {
    throw invalid('消息中的镜号和引用的镜头不同，请明确要操作的镜头。',400)
  }
  if (intent.selected && selection?.error) throw invalid(selection.error)
  const inferNode = intent.mode === 'inspect' && !intent.title && !intent.current && !quoted && !intent.numbers.length &&
    !selection?.error && selection?.nodes?.length
  const nodes = new Set(intent.selected || inferNode ? selection?.nodes?.map(row=>row.id) || [] : [])
  if (intent.selected && !nodes.size) throw invalid('请先选中原生成节点，或直接指定镜号。',400)
  const canvasId = body.canvasId || selection?.canvasId || item?.videoProject?.toonflow?.canvasId
  const explicitNumbers = intent.numbers.length ? intent.numbers : quoted ? [quoted] : []
  const matching = runs.filter(run=>(!intent.title || run.plan?.title === intent.title) &&
    run.threadId === (threadId || 'main') && (!run.canvasId || run.canvasId === canvasId))
  const candidates = matching.flatMap(run=>{
    const steps = run.steps.filter(step=>(!explicitNumbers.length || explicitNumbers.includes(step.number)) &&
      (!nodes.size || nodes.has(step.nodeId)) && (!shotReference?.versionId ||
        [step.versionId,step.previousDelivery?.versionId].includes(shotReference.versionId)))
    if (!steps.length || !explicitNumbers.every(number=>steps.some(step=>step.number === number)) ||
        ![...nodes].every(id=>steps.some(step=>step.nodeId === id))) return []
    return [{run,steps}]
  })
  const latest = intent.current && !intent.title && !nodes.size && state.chat.findLast(row=>row.role === 'assistant' &&
    inConversation(row,focusId,threadId) && matching.some(run=>run.id === row.creativeRunId))?.creativeRunId
  const chosen = latest ? candidates.find(row=>row.run.id === latest) : candidates.length === 1 ? candidates[0] : undefined
  if (!chosen) {
    if (intent.mode !== 'retry' && !intent.ambiguous && !intent.title && !intent.current && !explicitNumbers.length && readGenerations &&
        !candidates.length && !selection?.error && selection?.nodes?.length === 1) {
      const [node] = selection.nodes
      const originalTurn = state.chat.findLast(row=>row.role === 'assistant' && inConversation(row,focusId,threadId) &&
        row.generation?.nodeId === node.id && row.generation.canvasId === canvasId)
      if (originalTurn) {
        const checked = intent.mode === 'recheck' && await recheckGeneration?.(state,item,originalTurn.generation)
        const latest = intent.mode === 'recheck' ? await store.read() : state
        const freshItem = latest.items.find(row=>row.id === focusId)
        if (!freshItem) throw invalid('找不到原项目。',404)
        const jobs = checked ? {} : await readGenerations(latest,freshItem,[originalTurn])
        const {status,error} = checked || jobs[originalTurn.id] || originalTurn.generation
        const title = node.title || node.label || ({workflow:'工作流节点',image:'图片节点',audio:'音频节点',video:'视频节点'})[originalTurn.generation.kind] || '生成节点'
        signal?.throwIfAborted()
        return store.mutate('记录节点生成状态',draft=>{
          if (!draft.items.some(row=>row.id === focusId)) throw invalid('找不到原项目。',404)
          const answer = recordRecovery(draft,{...body,selectedNodeIds:[node.id]},canvasId,
            `「${title}」· ${labels[status] || '待核对'}${error ? '。' + error : ''}`)
          return {state:draft,answer}
        },{undoable:false})
      }
    }
    if (inferNode && selection.nodes.length > 1) throw invalid('请选中一个原生成节点，或直接指定镜号。',400)
    if (!runs.length && !intent.title && !intent.current || inferNode && !intent.selected && !candidates.length) return
    if (candidates.length > 1) throw invalid('有多个匹配的生成批次，请指定原批次名称或在原任务卡操作。')
    if (intent.title && !runs.some(run=>run.plan?.title === intent.title)) throw invalid(`找不到「${intent.title}」的已提交批次。`,404)
    throw invalid('当前对话和画布没有找到所指定的镜头任务，请打开原任务。')
  }
  const {run,steps} = chosen
  const selected = steps.filter(step=>!(intent.failuresOnly || intent.mode === 'retry' && !explicitNumbers.length && !nodes.size) ||
    (intent.mode === 'inspect' ? ['failed','unknown'].includes(step.status) : step.status === 'failed'))
  const numbers = (selected.length ? selected : steps).map(step=>step.number)
  const link = {creativeRunId:run.id,creativePlanFollowup:true,creativeTaskShots:numbers}
  if (intent.ambiguous) throw Object.assign(invalid('请直接指定要复查或重试的镜号。模型、工作流或素材请先在原任务调整。',400),link)
  let answer
  function record(draft,text) {
    answer = recordRecovery(draft,{...body,...(nodes.size && {selectedNodeIds:[...nodes]})},canvasId,text,link)
  }
  async function report(suffix) {
    await store.mutate('记录生成任务状态',draft=>{
      const live = draft.items.find(row=>row.id === focusId)?.creativeRuns?.find(row=>row.id === run.id && row.threadId === (threadId || 'main'))
      if (!live || live.canvasId !== run.canvasId) throw invalid('原生成任务已变化，请重新打开任务。')
      record(draft,[describeSteps(live,numbers),suffix].filter(Boolean).join('\n'))
    },{undoable:false})
  }
  const request = {itemId:focusId,threadId,runId:run.id,version:run.version,canvasId,connectionId}
  signal?.throwIfAborted()
  if (intent.mode === 'recheck' && selected.length === 1 && selected[0].status === 'unknown') {
    try {
      await service.action({...request,action:'recheck',number:numbers[0]},{
        onRecheck:(live,draft)=>record(draft,describeSteps(live,numbers))})
    } catch (error) {
      if (!error.originalJobPending) throw Object.assign(error,link)
      await report(error.message)
    }
    if (!answer) await report()
  } else if (intent.mode === 'retry' && selected.length && selected.every(step=>step.status === 'failed')) {
    const revised = run.shotRevision?.number
    if (revised && (numbers.length !== 1 || numbers[0] !== revised)) throw invalid('当前批次正在处理另一镜的重做，请在原任务卡确认或取消它。')
    await service.action({...request,action:'review',...(revised && {number:revised})},{previewNumbers:numbers,videoOnly:true,
      onReview:draft=>{
        const current = draft.items.find(row=>row.id === focusId)?.creativeRuns?.find(row=>row.id === run.id)
        const blocked = current.steps.filter(step=>numbers.includes(step.number) && (!step.recipe || step.error))
        const summary = `第 ${numbers.join('、')} 镜的重试预览已更新。`
        record(draft,summary + (blocked.length ? `\n${describeSteps(current,blocked.map(step=>step.number))}\n请在原任务处理无法生成的镜头。`
          : '请核对素材、生成工具和费用后确认。'))
      }}).catch(error=>{throw Object.assign(error,link)})
  } else {
    const extra = intent.mode === 'recheck' && selected.length > 1 ? '请指定一镜复查原任务。'
      : selected.some(step=>step.status === 'unknown') ? '可说「复查第几镜的原任务」。结果明确后再决定是否重试。'
        : intent.mode === 'retry' ? '可以重试已确认失败的镜头。待确认的预览请在原任务卡确认。'
          : selected.some(step=>step.status === 'failed') ? '调整素材或生成工具后，可说「只重试第几镜」。' : undefined
    await report(extra)
  }
  return {state:await store.read(),answer}
}
