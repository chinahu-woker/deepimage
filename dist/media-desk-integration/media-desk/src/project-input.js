import { analysisPurpose } from './analysis-intent.js'
import { douyinVideoUrl, isDouyinShortLink } from './douyin-video-url.js'
import { scriptSourceUrl } from './video-source-url.js'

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

export function requestsProjectVideo(message) {
  const instruction = message.trim().replace(REQUEST_PREFIX, '')
  if (requestsVideoScript(message) || /https?:\/\//i.test(message) ||
      /(?:了解|咨询|讨论|解释|说明|介绍|查询|比较|教我|学习)[^。！？\n]{0,48}(?:生成|制作|渲染|视频)|等我|确认后|之后再|如果|\b(?:explain|tell me|show me how|learn|understand)\b/i.test(instruction) ||
      /[？?]\s*$|怎么|如何|怎样|为什么|是否|能否|不行了|行不行|支持什么|要多少钱|需要哪些|需要多久|要多久|多长时间|具体步骤|什么流程/i.test(instruction)) return false
  return message.split(/[，,。！？；;!\n]/).some(clause =>
    !/(?:不要|不用|不必|不需要|无需|不想|不可以|不允许|禁止|先别|暂不|别|do not|don't|never)/i.test(clause) &&
    /(?:生成|制作|渲染|合成|做成|做一[段条个]|拍成|拍一[段条个]|generate|create|render|make|produce)[^。！？\n]{0,48}(?:视频(?!脚本)|成片|\bvideo\b|\bclip\b)/i.test(clause))
}

export function resolveProjectInput(value, { skill, catalog = [], materials = [], models } = {}) {
  let body = value.trim()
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
  const analysisRequest = workflowRequest || analysisPurpose(requestText)
  const directMedia = !/分镜|脚本|初稿|图文/i.test(named) && /(?:生成|渲染|制作|合成|绘制|来一张|画|配音|朗读).{0,24}(?:图片|参考图|海报|视频|音频|配音|语音|封面)|(?:generate|render|create).{0,24}(?:image|video|audio)/i.test(named)
  if ((!sameStyleVideo || workflowRequest) && !command && skill?.kind !== 'workflow' && body && (analysisRequest || directMedia && (models?.image || models?.video || models?.audio || /直接|用.{1,60}(?:生成|渲染|制作|合成|绘制)|(?:生成|制作).{0,20}(?:图片|参考图|音频|配音)/.test(named)))) {
    return { mode:'assistant', body, skill }
  }
  let mode = skill?.kind === 'workflow' ? skill.id : 'assistant'
  if (sameStyleVideo && !workflowRequest) mode = 'reference'
  else if ((linkOnly || shared || (douyin && attached && !QUESTION.test(instruction))) && (!skill || skill.id === 'deepoperation-douyin')) mode = 'reference'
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

