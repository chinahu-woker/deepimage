import { createHash } from 'node:crypto'
import { constants } from 'node:fs'
import { open, realpath } from 'node:fs/promises'
import { join } from 'node:path'
import { projectMaterialFile, turnMaterials } from './creative-materials.js'
import { mediaFingerprint } from './creative-quality.js'
import { materialTag } from './material-mention.js'

const musicLabel = '(?:新的?\\s*)?(?:背景音乐|配乐|BGM|旁白|配音)'
const addVerb = '(?:加上?|添加|加入|放入|放上|铺上?|插入)\\s*(?:一(?:段|首|条))?\\s*'
const asMusic = '〈音频〉\\s*(?:(?:加到|加入|放到)(?:当前)?(?:时间线|(?:剪辑)?序列)\\s*)?(?:加为|作为|当(?:作|成)?|用作|做)\\s*'
const addMusic = new RegExp(`(?:${addVerb}|${asMusic})${musicLabel}(?!\\s*的?(?:卡点|节拍|节奏|转场|淡入|淡出))`,'i')
const library = '(?:素材库(?:里|中)?的)?\\s*'
const namedMusic = new RegExp(`^(?:给(?:当前)?(?:时间线|(?:剪辑)?序列|成片|视频)\\s*)?${addVerb}${musicLabel}\\s*${library}〈音频〉$`,'i')
const musicFromLibrary = new RegExp(`^(?:把|将|用)\\s*${library}${asMusic}${musicLabel}$`,'i')
const scoreSequence = new RegExp(`^用\\s*${library}〈音频〉\\s*给(?:当前)?(?:时间线|(?:剪辑)?序列|成片|视频)\\s*配乐$`)
const filename = /「([^」]+)」|“([^”]+)”|『([^』]+)』|"([^"]+)"/g
const help = '请指定当前素材库中的一份音频，例如「把素材库里的『夜色.wav』加为配乐，从 2 秒到 8 秒，音量 -18 dB」。'
const projectHelp = '请用 @ 引用一份本地项目音频，例如「把 @片头旁白 作为旁白，从 2 秒开始」。'
const retainedContent = /^(?:(?:保留|保持|不要(?:改动?|调整))\s*(?:视频原声|原声|对白|其他音轨|其余片段)|(?:视频原声|原声|对白|其他音轨|其余片段)\s*(?:保持不变|保持原样|照旧|不动))$/

export function soundtrackRequest(message,projectAudio = false) {
  const files = []
  const command = message.trim().replace(filename,(_,a,b,c,d)=>{
    files.push(a || b || c || d)
    return '〈音频〉'
  }).replace(/[。！!]+$/,'')
    .replace(/[，,；;]\s*(?:(?:等我确认后?|确认后|先试听)\s*再(?:应用|保存)|先(?:试听|预览)(?:一下)?)$/,'')
  const [action,...settings] = command.split(/\s*(?:[，,；;。]|(?:并且?|同时)(?=\s*(?:把?\s*(?:配乐)?(?:音量|增益)|从\s*\d))|(?<=dB)(?=\s*从\s*\d))\s*/i)
  if (!projectAudio && !files.length && /旁白|配音/.test(action) && !/配乐|背景音乐|BGM/i.test(action)) return
  const libraryMusic = /素材库[^，,；;。]*〈音频〉[^，,；;。]*(?:配乐|背景音乐|BGM)/i.test(action) &&
    !/卡点|节拍|节奏点/.test(action)
  if (!addMusic.test(command) && !libraryMusic && !scoreSequence.test(action)) return
  const clarify = {reply:projectAudio ? projectHelp : help}
  if (/^[\s请]*(?:怎么|如何|为什么|能否|能不能|是否|如果|查看)|[？?]|(?:不要|别|不用|暂不|取消)\s*(?:帮我|给|把|将|再)?\s*(?:加|插|放|铺|用)/.test(command)) return clarify
  if (projectAudio ? files.length !== 0 : files.length !== 1 || !files[0].trim() || files[0].length > 255 || /[\\/\x00-\x1f]/.test(files[0])) return clarify

  const instruction = action.replace(/^(?:(?:请|帮我|先)\s*)+/,'').trim()
  if (!namedMusic.test(instruction) && !musicFromLibrary.test(instruction) && !scoreSequence.test(instruction)) return clarify
  const narration = /(?:旁白|配音)$/.test(instruction.replace(new RegExp(`${library}〈音频〉$`),'').trim())
  let from, to, length, db
  for (const setting of settings) {
    if (retainedContent.test(setting)) continue
    const range = /^从\s*(\d+(?:\.\d+)?)\s*(?:(?:秒\s*)?(?:到|至)\s*(\d+(?:\.\d+)?)\s*秒|秒\s*(?:开始)?)$/.exec(setting)
    const duration = /^持续\s*(\d+(?:\.\d+)?)\s*秒$/.exec(setting)
    const volume = /^(?:把\s*)?(?:配乐|旁白|配音)?(?:音量|增益)\s*(?:设为|调到|调为|为)?\s*([+−-]?\d+(?:\.\d+)?)\s*dB$/i.exec(setting)
    if (/^(?:从)?(?:片头|开头)(?:开始)?$/.test(setting) && from === undefined) from = 0
    else if (range && from === undefined) {
      from = Number(range[1])
      if (range[2]) to = Number(range[2])
    } else if (duration && length === undefined) length = Number(duration[1])
    else if (volume && db === undefined) db = Number(volume[1].replace('−','-'))
    else return clarify
  }
  from ??= 0
  if (to !== undefined && length !== undefined) return {reply:'请给出音频结束时间或持续秒数。'}
  if (length !== undefined) to = from + length
  if (from >= 86400 || to !== undefined && (to <= from || to > 86400)) return {reply:'请给出有效的音频开始和结束时间。'}
  if (db !== undefined && (db < -60 || db > 12)) return {reply:'请把音量设在 -60 至 +12 dB 之间。'}
  return {...(!projectAudio && {name:files[0]}),from,...(to !== undefined && {to}),db:db ?? (narration ? 0 : -18),...(narration && {role:'narration'})}
}

export async function captureFreeCutAudio(store,state,body) {
  const {message,materialIds,mentionOffsets,focusId} = body
  if (!message.includes('@') || !Array.isArray(materialIds) || !materialIds.length || !/配乐|背景音乐|BGM|旁白|配音/i.test(message)) return
  const assets = await turnMaterials(store,state,focusId,materialIds)
  const mentions = assets.map(row=>({row,tag:materialTag(row,message,mentionOffsets)})).filter(({tag})=>tag.offset !== undefined)
  const audio = mentions.filter(({row})=>row.kind === 'audio')
  if (!audio.length) return
  const rewritten = [...audio].sort((a,b)=>b.tag.offset - a.tag.offset).reduce((text,{tag})=>
    text.slice(0,tag.offset) + '〈音频〉' + text.slice(tag.offset + tag.text.length),message)
  const placement = soundtrackRequest(rewritten,true)
  if (!placement) return
  const tags = mentions.map(({tag})=>tag)
  if (audio.length !== 1 || assets.length !== 1 || message.includes('〈音频〉') || placement.reply) {
    return {reply:placement.reply || projectHelp,tags}
  }
  const {row} = audio[0]
  const local = projectMaterialFile(store,row.src)
  if (!local || !/^\/?media-desk\/files\/[\w.-]+\.(?:mp3|wav|opus|ogg|m4a|aac|flac)$/i.test(row.src || '')) {
    return {reply:'请先将这份音频保存到项目素材，再引用到剪辑。',tags}
  }
  const file = await realpath(local.root).then(root=>open(join(root,local.name),
    constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK)).catch(()=>null)
  if (!file) return {reply:'无法读取引用的音频，请在项目素材中检查原文件。',tags}
  try {
    const info = await file.stat()
    if (!info.isFile() || !info.size || info.size > 100 * 1024 * 1024) return {reply:'音频文件为空或超过 100 MB。',tags}
    const fingerprint = mediaFingerprint(local.name,info)
    const digest = createHash('sha256')
    for await (const chunk of file.createReadStream({autoClose:false,start:0,end:info.size-1})) digest.update(chunk)
    if (mediaFingerprint(local.name,await file.stat()) !== fingerprint) return {reply:'引用的音频已变化，请重新选择。',tags}
    return {tags,placement,source:{id:row.id,src:row.src,title:row.title,fingerprint,sha256:digest.digest('hex')}}
  } catch {
    return {reply:'无法读取引用的音频，请在项目素材中检查原文件。',tags}
  } finally { await file.close() }
}
