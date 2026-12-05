import { analysisPurpose } from './analysis-intent.js'
import { douyinVideoUrl, isDouyinShortLink } from './douyin-video-url.js'
import { scriptSourceUrl } from './video-source-url.js'
import { creativeSourceRequest } from './creative-source-intent.js'
import { creativeBatchIntent } from './creative-batch-intent.js'
import { imageSetIntent, imageVideoIntent } from './image-set-intent.js'
import { audioProductionIntent } from './audio-production-intent.js'
import { soundtrackMentioned, voiceTrackMentioned } from './creative-voice-track.js'

export const PROJECT_WORKFLOWS = [
  { kind: 'workflow', id: 'inspiration', label: '从灵感做视频', icon: 'film', description: '用一句灵感创建可编辑的视频分镜。' },
  { kind: 'workflow', id: 'reference', label: '参考视频仿制', icon: 'link', description: '用参考视频的镜头和节奏创作新内容。' },
  { kind: 'workflow', id: 'brief', label: '新建项目', icon: 'plus', description: '用简报和素材开启一个创作项目。' },
]

const REQUEST_PREFIX = /^(?:(?:请|麻烦)?(?:帮我|给我)|请|麻烦|我想(?:要)?|我要|please\s+)\s*/i
const QUESTION = /^(?:怎么|怎样|如何|什么|为什么|能否|能不能|是否|不要|别|记|存|收藏|how\b|what\b|why\b|can (?:i|you)\b|don't\b|note\b|save\b)|^[^，,。！？?\n]{1,30}(?:需要哪些|要多少钱|怎么做|如何操作)[？?]?$/i
const REFERENCE_COMMAND = /^(?:openf(?:ilm|lim)\s*(?:做\s*)?)?(?:参考(?:这个|这条)?视频\s*)?(?:仿片|仿拍|仿制|复刻|模仿|照着|仿(?:一下|一条|这))|^(?:remake|recreate|replicate)\b/i
const REFERENCE_WITH_SOURCE = /^(?:参考|根据|按|跟着)[\s\S]*?(?:生成|创作|改编|制作|做|拍)[\s\S]*(?:视频|短片|分镜|一条|一版)/
const REMAKE_RESULT = /(?:做|拍|制作|创作|生成|改编)[^。！？\n]{0,28}(?:同款|一样|相同|类似|相似|同类型|同风格)[^。！？\n]{0,14}(?:短剧|短片|视频)|\b(?:make|create|produce)\b[^.!?\n]{0,40}\b(?:short drama|short film|video)\b[^.!?\n]{0,24}\b(?:like this|like the reference|in the same style)\b/i
const INSPIRATION = /^(?:根据|基于|从)[\s\S]*?(?:生成|设计|创作|做|拍)[\s\S]*(?:分镜|视频|短片)|^(?:把|将)[\s\S]*?(?:做成|拍成|生成)[\s\S]*(?:视频|短片|分镜)|^(?:生成|设计|创作|写|做|拍)[^。！？\n]{0,56}(?:分镜|视频|短片)|^(?:create|make|generate)\b[^\n]*\b(?:storyboard|video|short film)\b/i

export function creativeSkillDraftIntent(message) {
  const instruction = message.trim().replace(REQUEST_PREFIX,'')
  if (/(?:[？?]|可以吗|行不行|好不好)$/.test(instruction) || /^(?:怎么|如何|能否|能不能|是否|不要|先别|不用|暂不|取消)/.test(instruction)) return false
  return /^(?:(?:把|将|根据|基于)[^。！？\n]{1,55})?(?:保存(?:为|成)?|创建|生成|制作|起草|整理(?:为|成)|提炼(?:为|成)|沉淀(?:为|成))\s*(?:一项|一个|一份|这个|可复用的|专属的?|我自己的?|我的|新的?)*\s*(?:创作技能|视频技能|视频创作技能|技能|Skill\b)/i.test(instruction) &&
    !/(?:不要|先别|无需|不用)\s*(?:创建|生成|保存|整理|提炼|起草)/.test(instruction) ||
    /^(?:save\s+(?:this\s+)?as|draft|create|write)\s+(?:a\s+|my\s+)?creative skill\b/i.test(instruction)
}

export function findReferenceLink(value) {
  const match = /https?:\/\/[^\s<>"'，。！？；、（）【】]+/i.exec(value)
  if (!match) return null
  try {
    const url = new URL(match[0].replace(/[)\],.]+$/, ''))
    if (url.username || url.password || url.port || url.href.length > 2048) return null
    return { url: url.href, start: match.index, end: match.index + match[0].length }
  } catch { return null }
}

const SCRIPT_AND_BOARD = /脚本\s*(?:和|及|与|、|并(?:生成|设计)?)\s*(?:可编辑的?)?分镜|分镜\s*(?:和|及|与|、)\s*(?:仿拍|原创)?脚本/

export function requestsVideoScript(message) {
  const instruction = message.replace(/(?:不要|不用|不需要|无需|别)\s*(?:再|去)?\s*(?:生成|出|做|制作|渲染|设计)?\s*(?:成片|视频(?!脚本)|分镜(?!脚本))\s*[，,。；;]?/g, '').trim().replace(REQUEST_PREFIX, '')
  if (QUESTION.test(instruction) || SCRIPT_AND_BOARD.test(instruction) || /(?:不要|不用|不需要|无需|别)(?:再)?(?:写|出|做|生成)|(?:做|生成|制作|设计)(?:一条|一个|一套)?(?:视频(?!脚本)|分镜(?!脚本))/.test(instruction)) return false
  return /(?:只要|写|出|做|生成|创作|改编|整理|拆解|仿制|仿拍)[^。！？；\n]{0,36}脚本|\b(?:write|draft|create|generate)\b[^.!?\n]{0,60}\bscript\b/i.test(instruction)
}

export function videoScriptLink(message) {
  const link = findReferenceLink(message)
  return link && requestsVideoScript((message.slice(0, link.start) + ' ' + message.slice(link.end)).trim()) ? link.url : null
}

const canvasMediaType = '图片|图像|图|视频|音频|录音|音轨|歌曲|音乐|素材|媒体'
const canvasMediaCount = String.raw`(?:[\d一二两三四五六七八九十]+\s*(?:张|段|份|首)\s*)?`
const canvasMediaNode = `${canvasMediaCount}(?:参考)?(?:${canvasMediaType})(?:节点)?`
const selectedCanvasMedia = new RegExp(String.raw`(?:(?:我?在\s*)?(?:当前)?画布(?:上|里)?\s*)?(?:当前)?(?:(?:我(?:刚才)?)?选中|所选|刚选(?:中)?)的?\s*(${canvasMediaNode}(?:\s*(?:和|与|及|、)\s*${canvasMediaNode})*)`, 'g')
const canvasMediaKinds = {图片:'image',图像:'image',图:'image',视频:'video',音频:'audio',录音:'audio',音轨:'audio',歌曲:'audio',音乐:'audio'}
const mediaKind = new RegExp(String.raw`^${canvasMediaCount}(?:参考)?(${canvasMediaType})`)
export const creativeQuestionEnding = message=>/[？?]\s*$|(?:可以吗|可不可以|能行吗|行吗|行不行|好不好|能不能)[。！!\s]*$/u.test(message)

export function storyboardCanvasSource(message) {
  const command = message.replace(/「[^」]*」|『[^』]*』|“[^”]*”|"[^"\n]*"|@[^\s，,。！？；;]+/g,' ').trim().replace(REQUEST_PREFIX,'')
  if (QUESTION.test(command) || creativeQuestionEnding(command) || /^(?:仅|只)?\s*(?:说明|解释|介绍|告诉我|请问|如果|假如|假设|教我)/.test(command)) return
  const terms = []
  const kinds = new Set(), roles = new Set(), excluded = new Set()
  let includeVisuals = false
  for (const clause of command.split(/[，,。！？；;\n]/)) {
    const alias = kinds.has('audio') && /^(?:把|将|用)?\s*(?:这段|该段|这份|该份)?(?:音频|录音|音轨|歌曲|音乐)(?=\s*(?:仅|只|作为|用作|当|做|作|设为))/u.exec(clause.trim())
    if (alias) {
      const tag = {offset:0,text:'@选区音轨'}
      const request = tag.text + clause.trim().slice(alias[0].length)
      if (voiceTrackMentioned(request,tag)) roles.add('voice')
      if (soundtrackMentioned(request,tag)) roles.add('soundtrack')
    }
    for (const match of clause.matchAll(selectedCanvasMedia)) {
      const [term,types] = match
      const before = clause.slice(0,match.index), after = clause.slice(match.index + term.length)
      const requested = types.split(/\s*(?:和|与|及|、)\s*/).map(type=>canvasMediaKinds[mediaKind.exec(type)?.[1]])
      if (/(?:不要|先别|不用|无需|暂不|请勿|别|不(?=参考|使用|采用)).{0,14}$/.test(before) ||
          /^\s*(?:不|别)(?:用|用于|作为|参考|采用)/.test(after)) {
        for (const kind of requested) excluded.add(kind)
        continue
      }
      const token = {offset:before.length,text:'@选区音轨'}
      const request = before + token.text + after
      const audioSource = requested.some(kind=>kind === 'audio' || !kind)
      const voice = audioSource && voiceTrackMentioned(request,token)
      const music = audioSource && soundtrackMentioned(request,token)
      if (!voice && !music && !/(?:参考|根据|基于|按照|用|采用|引用|使用|把|将)\s*$/.test(before) &&
          !/^\s*(?:(?:只|仅)?用于|作为|用作|当作|为)?\s*(?:(?:分镜|拍摄|视频)的?)?参考/.test(after)) continue
      if (voice) roles.add('voice')
      if (music) roles.add('soundtrack')
      if ((voice || music) && /(?:旁白|配音|解说音轨)\s*(?:和|兼作?|与|及|、|并作为)\s*(?:配乐|背景音乐|BGM)|(?:配乐|背景音乐|BGM)\s*(?:和|兼作?|与|及|、|并作为)\s*(?:旁白|配音|解说音轨)/i.test(before + ' ' + after)) {
        roles.add('voice')
        roles.add('soundtrack')
      }
      terms.push(term)
      for (const kind of requested) {
        if (kind) kinds.add(kind)
        else if (voice || music) kinds.add('audio')
        else includeVisuals = true
      }
    }
  }
  if (excluded.has(undefined)) return
  for (const kind of excluded) kinds.delete(kind)
  if (includeVisuals && (excluded.has('image') || excluded.has('video'))) {
    includeVisuals = false
    for (const kind of ['image','video']) if (!excluded.has(kind)) kinds.add(kind)
  }
  if (terms.length && (includeVisuals || kinds.size)) return {terms,kind:!includeVisuals && kinds.size === 1 ? [...kinds][0] : undefined,
    kinds:[...kinds].sort(),includeVisuals,audioRole:!kinds.has('audio') ? undefined : roles.size > 1 ? 'ambiguous' : [...roles][0]}
}

const cutQuantity = String.raw`(?:这)?(?:几|[一二两三四五六七八九十\d]+)\s*[段个条]`
const cutMedia = '(?:视频|片段|素材)'
const cutSelection = String.raw`(?:在)?(?:当前)?(?:画布上?的?)?(?:我(?:刚才)?)?(?:选中|所选|刚选中?)的?(?:${cutQuantity})?${cutMedia}(?:节点)?`
const cutMaterialSource = String.raw`(?:${cutQuantity}|这[些段个])?(?:已引用|引用|所引用|上传|附件里|附件中|现有)的?${cutMedia}|(?:${cutQuantity}|这[些段个])${cutMedia}`
const cutResult = String.raw`(?:一条|一个|一版|一段|个)?\s*(?:剪辑组|粗剪稿?|时间线|成片|短片|视频)`
const roughCutCommand = new RegExp([
  String.raw`^(?:直接\s*)?(?:把|将|用|使用|给|为)\s*(?:(?<selection>${cutSelection})|${cutMaterialSource}|@[\s\S]{1,800}?)`,
  String.raw`(?:\s*[，,]?\s*按(?:照)?(?:引用|选择|上传|原有|素材)顺序)?\s*(?:直接\s*)?`,
  String.raw`(?:(?:粗剪成|剪辑成|剪成|拼接成|合并成|合成)\s*${cutResult}|(?:做|出|生成)\s*(?:一版|一份|个)?\s*粗剪(?:稿)?`,
  String.raw`|(?:粗剪一下|剪辑一下|拼起来|拼在一起|剪在一起|拼接起来)(?:\s*[，,]?\s*(?:做成|剪成)\s*${cutResult})?)`,
  String.raw`(?:\s*[，,]?\s*(?:(?:并|然后)?\s*(?:用|在|打开|进)\s*FreeCut\s*(?:里|中)?\s*(?:打开|继续剪辑|剪辑)?|(?:不用|无需|不要)生成新视频))*$`,
].join(''),'i')

const naturalCutModifier = '(?:产品|软件|应用|品牌|功能|操作|演示|介绍|宣传|开箱|教程|口播|实拍|桌面|这段|这条|这个|这份|当前|现有|上传|本地)'
const naturalCutTarget = String.raw`(?:这[段条个份些]?|该|本|我的)?(?:${naturalCutModifier}的?\s*){0,3}(?:视频|录屏|短片|成片|素材|片段)`
const naturalCutCommand = new RegExp([
  String.raw`^(?:直接\s*)?(?:粗剪|剪辑)(?:一下|一版|成片)?(?:\s*(?:(?<selection>${cutSelection})|${naturalCutTarget}))?$`,
  String.raw`|^(?:直接\s*)?(?:对|给|为)\s*(?:(?<targetSelection>${cutSelection})|${naturalCutTarget})\s*(?:做|进行)?(?:一下|一版|一份|个)?(?:粗剪|剪辑)$`,
].join(''), 'i')

export function roughCutIntent(message) {
  const trimmed = message.trim()
  if (trimmed.startsWith('/')) return
  const strippedLeadingMention = trimmed.replace(
    /^@[\s\S]{1,800}?(?=\s*(?:(?:请|麻烦)?(?:帮我|给我)|请|麻烦|我想(?:要)?|我要|把|将|用|使用|给|为|对|直接|粗剪|剪辑|剪成|拼接|合并))/i,
    ''
  ).trim()
  const command = strippedLeadingMention.replace(REQUEST_PREFIX,'').replace(/[。！!]+$/,'').trim()
  if (QUESTION.test(command) || /[？?]|^先别|^先不要|^取消|(?:别|暂不|不要|无需|不用|请勿)\s*(?:直接)?(?:粗剪|剪辑|剪成|拼接|合并|合成)/.test(command)) return
  const strippedTrailingMention = command.replace(/@[\s\S]{1,800}$/,'').trim()
  const request = roughCutCommand.exec(command) || roughCutCommand.exec(strippedTrailingMention)
  if (request) return request.groups.selection ? 'selection' : 'materials'
  const natural = naturalCutCommand.exec(command) || naturalCutCommand.exec(strippedTrailingMention)
  if (natural) return (natural.groups.selection || natural.groups.targetSelection) ? 'selection' : 'materials'
  const english = /^(?:cut|assemble|join|combine|stitch)\s+(?:the\s+)?(selected|these|attached|referenced)\s+(?:video(?:\s+clip)?|clip)s?\s+into\s+(?:a|one)\s+(?:rough cut|timeline|video)(?:\s+in\s+FreeCut)?\.?$/i.exec(command)
  if (english) return english[1].toLowerCase() === 'selected' ? 'selection' : 'materials'
}

export function requestsProjectVideo(message) {
  const instruction = message.trim().replace(REQUEST_PREFIX, '')
  if (requestsVideoScript(message) || /https?:\/\//i.test(message) ||
      /(?:了解|咨询|讨论|解释|说明|介绍|查询|比较|教我|学习)[^。！？\n]{0,48}(?:生成|制作|渲染|视频)|等我|确认后|之后再|如果|\b(?:explain|tell me|show me how|learn|understand)\b/i.test(instruction) ||
      creativeQuestionEnding(instruction) || /怎么|如何|怎样|为什么|是否|能否|不行了|行不行|支持什么|要多少钱|需要哪些|需要多久|要多久|多长时间|具体步骤|什么流程/i.test(instruction)) return false
  return message.split(/[，,。！？；;!\n]/).some(clause =>
    !/(?:不要|不用|不必|不需要|无需|不想|不可以|不允许|禁止|先别|暂不|别|do not|don't|never)/i.test(clause) &&
    /(?:生成|制作|渲染|合成|做成|做一[段条个]|拍成|拍一[段条个]|generate|create|render|make|produce)[^。！？\n]{0,48}(?:视频(?!脚本)|成片|\bvideo\b|\bclip\b)/i.test(clause))
}

export function storyboardBriefDocument(materials, skill) {
  if (skill && (skill.kind !== 'workflow' || skill.id !== 'inspiration')) return
  return materials.find(row => row.kind === 'text' && row.text?.trim())
}

export function creativeTaskProgressIntent(message) {
  if (typeof message !== 'string') return
  let command = message.trim().replace(/[。！!？?\s]+$/u,'')
    .replace(/^(?:(?:请|帮我|麻烦|给我|告诉我|查看一下|查看|看一下|看下)\s*)+/u,'')
  const named = /^(?:任务|项目中的?)?[《「“]([^》」”\n]{1,160})[》」”]的?/u.exec(command)
  const scope = /^(当前|本|这[个张条]?)?(工作台|项目|对话|画布)的?/u.exec(command)
  if (named) command = command.slice(named[0].length).trim()
  else if (scope) command = command.slice(scope[0].length).trim()
  const area = {项目:'project',对话:'conversation',画布:'canvas',工作台:'workbench'}[scope?.[2]]
  command = command.replace(/^(?:当前|这(?:条|批)|本批)(?=视频|短片|分镜视频|有哪|哪些|还有)/u,'')
  const kind = /^(?:视频|短片|分镜视频)/u.test(command) ? 'video' : undefined
  const suffix = command.replace(/^(?:创作任务|视频创作|视频任务|短片任务|分镜视频|视频|短片|创作|任务)的?/u,'')
  if (/^(?:(?:生成)?(?:进度|状态)(?:怎么样|如何)?|做到哪[里儿]?了|进展(?:怎么样|如何)?|完成到哪[步里]了|还有哪些步骤)$/u.test(suffix)) {
    return {area,title:named?.[1],kind}
  }
  if (/^(?:还有|现在有|有)?哪些(?:创作)?(?:任务|步骤)(?:还|正)?在(?:后台)?(?:运行|进行)$/u.test(suffix)) {
    return {area,filter:'active',title:named?.[1],kind}
  }
  if (/^(?:还有|现在有|有)?哪些(?:创作)?(?:任务|步骤)还?(?:没完成|未完成|没做完)$/u.test(suffix)) {
    return {area,filter:'unfinished',title:named?.[1],kind}
  }
  if (/^(?:还有|现在有|有)?哪些(?:创作)?(?:任务|步骤)(?:失败(?:了)?|报错(?:了)?|需要处理)(?:[，,、]\s*(?:是什么原因|为什么|什么原因))?$/u.test(suffix)) {
    return {area,filter:'attention',title:named?.[1],kind}
  }
}

export function resolveProjectInput(value, { skill, catalog = [], materials = [], models, beatDesign = false } = {}) {
  let body = value.trim()
  if (creativeQuestionEnding(body) || creativeTaskProgressIntent(body) || creativeSkillDraftIntent(body)) return {mode:'assistant',body,skill:null}
  if (roughCutIntent(body)) return {mode:beatDesign ? 'brief' : 'assistant',body,skill:null}
  if (creativeBatchIntent(beatDesign ? body.replace(/^(?:(?:请|帮我|给我)\s*)*批量\s*/, '') : body)) return {mode:beatDesign ? 'brief' : 'assistant',body,skill}
  const instruction = body.replace(REQUEST_PREFIX, '')
  const slash = /^\/([^\s:：，,]+)(?:[\s:：，,]+|$)/.exec(instruction)
  const invocationPrefix = /^(?:使用|调用|用)\s*/
  const named = instruction.replace(invocationPrefix, '')
  const choices = [...PROJECT_WORKFLOWS, ...catalog.filter(row => row.kind === 'skill')]
  let command
  if (slash?.[1].toLowerCase() === 'harness') return { mode: 'assistant', body, skill: null }
  if (slash) {
    command = choices.find(row => row.id === slash[1] || row.label === slash[1])
    if (!command) return { error: '找不到这个技能，请从技能列表中选择。' }
    body = instruction.slice(slash[0].length).trim()
  } else if (!QUESTION.test(instruction)) {
    const invocation = choices.flatMap(row => [row.label, row.id].map(name => ({ row, name })))
      .sort((a, b) => b.name.length - a.name.length)
      .find(({ name }) => {
        if (!named.startsWith(name)) return false
        const tail = named.slice(name.length)
        return /^(?:技能)?(?:[\s:：，,]|$)/.test(tail) ||
          (invocationPrefix.test(instruction) && /^(?:技能)?(?:帮我|给我|写|生成|做|制作|创作|设计)/.test(tail))
      })
    if (invocation) {
      command = invocation.row
      body = named.slice(invocation.name.length).replace(/^(?:技能)?[\s:：，,]*/, '').trim()
    } else {
      const project = /^(?:(?:新建|创建|建立)(?:一个|个|一项)?\s*(?:创作)?项目|(?:create|start)\s+(?:a\s+)?(?:new\s+)?(?:creative\s+)?project)\s*/i.exec(instruction)
      if (project) {
        command = choices.find(row => row.id === 'brief')
        body = instruction.slice(project[0].length).replace(/^[\s:：，,]+/, '').trim()
      }
    }
  }
  skill = command || skill
  if (!command && creativeSourceRequest(body)) return {mode:'assistant',body,skill}
  const document = !body && storyboardBriefDocument(materials, skill)
  if (document) {
    return { mode:'inspiration', body:'根据附件中的剧本或创作简报，生成一份可编辑的视频分镜草案。只策划。',
      skill:null, title:document.title?.replace(/\.[^.]+$/, '').trim() || '文档分镜' }
  }
  const link = findReferenceLink(body)
  const attached = !link && materials.length === 1 && materials[0].kind === 'link' ? materials[0].src : null
  const videoUrl = link?.url || attached
  const douyin = videoUrl && (douyinVideoUrl(videoUrl) || isDouyinShortLink(videoUrl))
  const prefix = link ? body.slice(0, link.start).trim() : ''
  const suffix = link ? body.slice(link.end).trim() : ''
  const shared = douyin && /复制打开抖音|复制此链接.*打开抖音/.test(prefix)
  // Douyin appends a date, account token and/or share code to copied messages.
  const direction = shared ? suffix.replace(/^(?:(?:\d{1,2}\/\d{1,2}|[\w.\-]+@[\w.\-]+|[\w.\-]+:\/)(?=\s|$)\s*)+/i, '').trim() : suffix
  const linkOnly = scriptSourceUrl(videoUrl) && (attached ? !body : shared ? !direction :
    /^(?:(?:抖音|视频|参考(?:视频)?)?链接\s*[：:]\s*)?$/.test(prefix) && /^[\s。！？；、，;!?]*$/.test(suffix))
  const hasReference = link || materials.some(row => row.kind === 'video' || row.kind === 'link')
  const referenceVideo = scriptSourceUrl(videoUrl) || materials.some(row => row.kind === 'video' || row.kind === 'link' && scriptSourceUrl(row.src))
  const requestText = (link ? prefix + ' ' + suffix : named).trim().replace(REQUEST_PREFIX, '')
  const sameStyleVideo = !command && skill?.kind !== 'workflow' && referenceVideo && !QUESTION.test(requestText) &&
    !requestsVideoScript(requestText) && requestText.split(/[，,。！？；;\n]/).some(part => !/(?:不要|不用|暂不|先别|不必|don't|do not)/i.test(part) && REMAKE_RESULT.test(part))
  const workflowRequest = /comfyui|工作流/i.test(requestText)
  if (skill?.kind !== 'workflow' && !workflowRequest && (audioProductionIntent(body) || !command && (imageVideoIntent(requestText) || imageSetIntent(requestText)))) return {mode:beatDesign ? 'brief' : 'assistant',body,skill}
  const analysisRequest = workflowRequest || analysisPurpose(requestText)
  const directMedia = !/分镜|脚本|初稿|图文/i.test(named) && /(?:生成|渲染|制作|合成|绘制|来一张|画|配音|朗读).{0,24}(?:图片|参考图|海报|视频|音频|配音|语音|封面)|(?:generate|render|create).{0,24}(?:image|video|audio)/i.test(named)
  if ((!sameStyleVideo || workflowRequest) && !command && skill?.kind !== 'workflow' && body && (analysisRequest || directMedia && (models?.image || models?.video || models?.audio || /直接|用.{1,60}(?:生成|渲染|制作|合成|绘制)|(?:生成|制作).{0,20}(?:图片|参考图|音频|配音)/.test(named)))) {
    return { mode:beatDesign && !workflowRequest && (directMedia || materials.length) ? 'brief' : 'assistant', body, skill }
  }
  let mode = skill?.kind === 'workflow' ? skill.id : 'assistant'
  if (sameStyleVideo && !workflowRequest) mode = 'reference'
  else if ((linkOnly || shared || (douyin && attached && !QUESTION.test(instruction))) && !skill) mode = 'reference'
  if (!sameStyleVideo && !skill && (videoScriptLink(body) || (hasReference && requestsVideoScript(body)))) mode = 'assistant'
  else if (!skill && !QUESTION.test(instruction)) {
    const request = link && !link.start ? body.slice(link.end).replace(/^[\s:：，,]+/, '').replace(REQUEST_PREFIX, '') : (shared ? direction : named)
    const requestsRemake = REFERENCE_COMMAND.test(request) ||
      (hasReference && request.split(/[，,。；;\n]/).some(clause => REFERENCE_COMMAND.test(clause.trim().replace(REQUEST_PREFIX, ''))))
    const remakeFromLink = douyin && link && !link.start && /^(?:做成|改成|改编成|拍成|生成分镜)/.test(request)
    if (!QUESTION.test(request)) {
      if (requestsRemake || remakeFromLink || (hasReference && (REFERENCE_WITH_SOURCE.test(request) || SCRIPT_AND_BOARD.test(request)))) mode = 'reference'
      else if (mode !== 'reference' && INSPIRATION.test(request)) mode = 'inspiration'
    }
  }
  if (mode === 'assistant' && (skill || materials.length || models?.image || models?.video || models?.audio)) mode = 'brief'
  let title
  if (sameStyleVideo && mode === 'reference') {
    title = /短剧|short drama/i.test(requestText) ? '短剧仿拍' : '参考视频仿制'
  }
  if (mode === 'reference') {
    if (!hasReference) {
      return { error: '请粘贴完整的视频链接，或上传本地视频。' }
    }
    if (link) {
      const before = body.slice(0, link.start).replace(/(?:^|\n)[ \t]*(?:参考视频|参考|视频|抖音)?链接[ \t]*[：:][ \t]*$/, '\n')
      body = shared ? direction : (before + body.slice(link.end).replace(/^[，。！？；、]+/, '')).trim()
    }
    if (linkOnly || !body) {
      title = douyin ? '抖音仿拍' : '参考视频仿制'
      body = '分析原片的画面、口播和剪辑节奏，围绕原片主题设计一条原创视频的可编辑仿拍分镜。'
    }
  }
  if (mode !== 'assistant' && !body && (mode !== 'brief' || !materials.length)) {
    return { error: '请写下创作主题或简报。' }
  }
  return { mode, body, skill: skill?.kind === 'workflow' ? null : skill, ...(title ? { title } : {}), ...(mode === 'reference' && videoUrl ? { url: videoUrl } : {}) }
}

