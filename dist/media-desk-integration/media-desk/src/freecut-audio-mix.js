const quoted = /「([^」]+)」|“([^”]+)”|『([^』]+)』|"([^"]+)"/g
const target = '〈素材(\\d+)〉'
const track = new RegExp(`^(?:把|将|给|让)?\\s*${target}\\s*(音轨|轨道)?(?:的)?\\s*(.*)$`,'i')
const clip = new RegExp(`^(?:给|为|把|将)?\\s*(?:${target}\\s*(?:音轨|轨道)上(?:的)?\\s*)?(?:从\\s*(\\d+(?:\\.\\d+)?)\\s*秒开始的\\s*)?(?:音频片段|配乐片段|配乐|音频|音乐)?\\s*${target}\\s*(?:音频片段|配乐片段|片段)?\\s*(.*)$`,'i')
const beforeTrack = new RegExp(`^(静音|取消静音|解除静音)\\s*${target}\\s*(?:音轨|轨道)$`)
const relativeVerb = /(?:再)?(调低|降低|减少|调高|提高|增加)/
const relative = new RegExp(`^(?:音量|增益)?\\s*${relativeVerb.source}\\s*(\\d+(?:\\.\\d+)?)\\s*dB$`,'i')
const mute = /^(?:取消静音|解除静音|静音|设为静音|设成静音|恢复声音|恢复音频)$/
const dbLimit = '请输入使音轨音量保留在 -60 至 +12 dB 之间的调整量。'
const trackHelp = '请用引号指定音轨名称。例如「把『配乐 2』音轨音量降低 6 dB」或「取消静音『配乐 2』音轨」。'
const fadeHelp = '请用引号指定一段音频和淡入淡出的秒数。例如「给音频『夜色.wav』加 1 秒淡入和 2 秒淡出」。'
const separate = '这个请求还包含其他剪辑操作。请先单独发送声音调整，试听后再处理其余操作。'

function fadeSettings(source) {
  const text = source.replace(/^(?:分别)?(?:做|设定|加上?|添加|设置|应用)?\s*(?:音频)?\s*/,'').trim()
  if (/^(?:去掉|移除|取消)(?:音频)?淡入淡出$/.test(text)) return {fadeIn:0,fadeOut:0}
  const values = {}
  for (const part of text.split(/\s*(?:[，,、]|和|以及|并且?)\s*/)) {
    const leading = /^(?:加上?|添加)?\s*(\d+(?:\.\d+)?)\s*秒(?:的)?\s*(淡入|淡出)$/.exec(part)
    const trailing = /^(淡入|淡出)\s*(?:时长)?\s*(?:设置为|调整为|设为|改为|调为|为)?\s*(\d+(?:\.\d+)?)\s*秒$/.exec(part)
    const remove = /^(?:去掉|移除|取消)(淡入|淡出)$/.exec(part)
    const kind = leading?.[2] || trailing?.[1] || remove?.[1]
    const seconds = remove ? 0 : Number(leading?.[1] ?? trailing?.[2])
    if (!kind || !Number.isFinite(seconds) || seconds > 86400) return
    const key = kind === '淡入' ? 'fadeIn' : 'fadeOut'
    if (key in values) return
    values[key] = seconds
  }
  return values
}

export function audioMixRequest(message,snapshot) {
  const names = []
  const text = message.trim().replace(quoted,(_,a,b,c,d)=>`〈素材${names.push(a || b || c || d) - 1}〉`)
    .replace(/[。！!]+$/,'').replace(/^(?:(?:请|帮我|先|预览一下|试听一下)\s*)+/,'').trim()
    .replace(/[，,；;]\s*(?:先试听(?:一下)?(?:再(?:应用|保存))?|确认后再(?:应用|保存))$/,'')
    .replace(/[，,；;]\s*(?:保留(?:原声|对白|其他音轨)|(?:原声|对白|其他音轨)保持不变)$/,'')
  const namedClip = clip.exec(text)
  const audioClips = snapshot.audioEditClips || []
  const clipName = namedClip && names[namedClip[3]]
  const action = namedClip?.[4]
  const context = action !== undefined ? text.slice(0,text.length - action.length) : text
  const typedAudio = /音频|配乐|背景音乐|音轨|BGM/i.test(context) || /^(?:做|加上?|添加|设置)?\s*音频淡[入出]/.test(action || '')
  const knownAudio = clipName && audioClips.some(row=>row.name === clipName)
  const audio = typedAudio || knownAudio || names.some(name=>/\.(?:wav|mp3|m4a|ogg|flac|aac|opus|aiff)$/i.test(name))
  const fades = audio && /淡入|淡出/.test(text) && (namedClip ?
    !/^画面(?:淡入|淡出)/.test(action) : !/画面淡入|画面淡出|转场/.test(text))
  const leading = beforeTrack.exec(text)
  const namedTrack = track.exec(text)
  const adjustTrack = (/音轨|轨道/.test(text) || namedTrack) &&
    (/静音|恢复声音|恢复音频/.test(text) || relativeVerb.test(text) && (/音量|增益/.test(text) || namedTrack?.[2]))
  if (!fades && !adjustTrack) return
  const clauses = text.split(/[，,；;。]/).filter(part=>part.trim())
  const active = clauses.filter(part=>!/不要|别|不用|不需要|无需|暂不/.test(part))
  if (active.length && active.length < clauses.length &&
      !active.some(part=>/淡入|淡出|静音|恢复声音|恢复音频/.test(part) || relativeVerb.test(part))) return
  const help = fades ? fadeHelp : trackHelp
  if (/[?？]|^(?:怎么|如何|为什么|能否|是否|查看|如果|假如|别|不要|不用|不需要|无需|暂不)|(?:不要|先别|不需要|不用|无需)[^，,。；;]*(?:淡入|淡出|静音|音量|增益)/.test(text)) return {reply:help}
  if (snapshot.canvas?.resizable === false) return {reply:'请在主时间线或独立序列中调整声音。'}
  const mixed = /(?:[，,；;]|同时|并且?)\s*(?:把|给|将|为)?\s*第.{0,12}(?:镜|画面|字幕|片段)|(?:同时|并且?)\s*(?:修改|剪短|裁掉|删除|移除|调色|添加转场)/.test(text)
  if (mixed) return {reply:separate}

  if (fades) {
    if (!namedClip) return {reply:help}
    const [,trackIndex,start,,settings] = namedClip
    const values = fadeSettings(settings)
    if (!values || !Object.keys(values).length) return {reply:help}
    if (snapshot.audioEditClipCount > audioClips.length) return {reply:'当前序列的音频片段较多，请在时间线上直接选择并调整。'}
    if (!typedAudio && trackIndex === undefined && snapshot.clips?.some(row=>row.address === clipName || row.name === clipName)) {
      return {reply:'当前有同名画面，请明确指定音频片段或加上音轨名称。'}
    }
    const matches = audioClips.filter(row=>row.name === clipName &&
      (trackIndex === undefined || row.track === names[trackIndex]) &&
      (start === undefined || row.startFrame === Math.round(Number(start) * snapshot.fps)))
    if (matches.length !== 1) return {reply:matches.length ?
      '有同名音频片段，请指定音轨和起点，例如「给『配乐 2』音轨上从 8 秒开始的『夜色.wav』加 1 秒淡入」。' :
      '当前序列找不到该音频片段，请核对时间线中的完整名称。'}
    if (matches[0].locked) return {reply:'请先解锁该音轨，再调整音频淡入淡出。'}
    return {edits:[{op:'audioFades',id:matches[0].id,trackId:matches[0].trackId,...values}]}
  }

  if (!leading && !namedTrack) return {reply:help}
  const index = leading ? leading[2] : namedTrack[1]
  const instruction = leading ? leading[1] : namedTrack[3]
  if (!leading && !namedTrack[2] && audioClips.some(row=>row.name === names[index])) {
    return {reply:'同名项中包含音频片段。请加上「音轨」来明确要调整的对象。'}
  }
  const matches = (snapshot.audioTracks || []).filter(row=>row.name === names[index])
  if (matches.length !== 1) return {reply:'请指定当前序列中唯一的音轨名称。'}
  const row = matches[0]
  if (row.locked) return {reply:'请先解锁该音轨，再调整声音。'}
  if (mute.test(instruction)) {
    return {edits:[{op:'audioMute',id:row.id,muted:!/^(?:取消|解除|恢复)/.test(instruction)}]}
  }
  const gain = relative.exec(instruction)
  if (!gain) return {reply:help}
  const delta = Number(gain[2]) * (/调低|降低|减少/.test(gain[1]) ? -1 : 1)
  const db = Number((row.db + delta).toFixed(3))
  if (!Number.isFinite(db) || db < -60 || db > 12) return {reply:dbLimit}
  return {edits:[{op:'gain',id:row.id,db}]}
}
