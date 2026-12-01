import { namedShots } from './storyboard-editor.js'

const separate = /[，,。；;！？!?\n]/
const use = /(?:直接|原样)(?:使用|采用|用|保留|剪入)\s*$/
const useRange = /(?:使用|采用|用|剪入)\s*$/
const range = /^\s*(?:的\s*)?(?:从\s*)?(?:第\s*)?(-?\d+(?:\.\d+)?)\s*(?:秒\s*)?(?:到|至|[-–—~～])\s*(?:第\s*)?(-?\d+(?:\.\d+)?)\s*秒/
const start = /^\s*(?:的\s*)?从\s*(?:第\s*)?(-?\d+(?:\.\d+)?)\s*秒/
const problem = message => Object.assign(new Error(message),{status:400})

export const footageTimeSuffix = value => range.test(value) || start.test(value)
const denied = /不要|不用|不必|无需|别|可否|能否|是否|为什么|如何|怎么|参考|仿拍|仿制|模仿/

export function hasFootageCommand(message) {
  if (/[？?]\s*$/.test(message)) return false
  return [...message.matchAll(/@/g)].some(at=>{
    const before = message.slice(0,at.index).split(separate).at(-1)
    const action = use.exec(before)
    return action && !denied.test(before) && namedShots(before.slice(0,action.index)).length === 1
  })
}

export function isProjectFootage(row,item) {
  return row?.kind === 'video' && /^media-desk\/files\/[\w.-]+\.(?:mp4|webm|mov|m4v)$/i.test(row.src || '') &&
    (row.itemId === item.id || item.materials?.some(material=>material.kind === 'video' && material.src === row.src) ||
      item.videoProject?.shots?.some(shot=>shot.sourceMedia?.id === row.id && shot.sourceMedia.src === row.src))
}

export function selectedFootage(message, mentions) {
  const sources = {}
  for (const at of message.matchAll(/@/g)) {
    const offset = at.index
    const before = message.slice(0,offset).split(separate).at(-1)
    const candidates = mentions.filter(({tag})=>Number.isSafeInteger(tag.offset) && message.startsWith(tag.text,offset))
      .sort((left,right)=>right.tag.text.length - left.tag.text.length)
    const exact = candidates.find(({tag})=>tag.offset === offset)
    const longer = candidates.filter(({tag})=>tag.text.length === candidates[0]?.tag.text.length)
    const mention = exact || (longer.length === 1 ? longer[0] : undefined)
    const suffix = mention ? message.slice(offset + mention.tag.text.length) : ''
    const action = use.exec(before) || footageTimeSuffix(suffix) && useRange.exec(before)
    if (!action || denied.test(before)) continue
    if (/^[^，,。；;！!\n]*[？?]/.test(suffix) || !mention && /[？?]\s*$/.test(message)) continue
    const numbers = namedShots(before.slice(0,action.index))
    if (numbers.length !== 1) continue
    if (!mention) throw problem('请用 @ 选择要直用的项目视频。')
    const {row} = mention
    const after = suffix
    const [number] = numbers
    if (row.kind !== 'video') throw problem('第 ' + number + ' 镜的直用素材需要选择本地视频。')
    if (sources[number]) throw problem('第 ' + number + ' 镜请选择一份要直接使用的视频。')
    const window = range.exec(after)
    if (!footageTimeSuffix(after) && /^\s*(?:的\s*)?(?:从|第\s*\d)/.test(after)) {
      throw problem('请用秒数说明要截取的原片范围，例如 2 到 7 秒。')
    }
    const from = Number(window?.[1] || start.exec(after)?.[1] || 0)
    const duration = window ? Number((Number(window[2]) - from).toFixed(3)) : undefined
    if (!Number.isFinite(from) || from < 0 || from > 86_400 ||
        window && (!Number.isInteger(duration) || duration < 1 || duration > 60)) {
      throw problem('视频选段需要 1–60 秒的整秒时长，且结束时间晚于开始时间。')
    }
    sources[number] = {id:row.id,from,duration}
  }
  return sources
}

export function plannedFootage(shots, sources) {
  for (const number of Object.keys(sources)) {
    if (!shots[Number(number) - 1]) throw problem('直用素材指定的镜号不在本次分镜中。')
  }
  return shots.map((shot,index)=>{
    const source = sources[index + 1]
    if (!source) return shot
    return {...shot,sourceClip:{id:source.id,from:source.from},seconds:source.duration ?? shot.seconds,
      continueFromPrevious:undefined,continuityReason:undefined}
  })
}
