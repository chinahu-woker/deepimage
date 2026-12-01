const wholeVoice = '(?:(?:这条|这支|整条)(?:视频|短片)|这部(?:片|短片)|成片|整片|全片|整段视频|本片)'
const speech = '(?:旁白|配音|解说音轨)'
const beforeVoice = new RegExp(`(?:${wholeVoice}的?)?${speech}\\s*(?:(?:就|改|统一|请)\\s*){0,2}(?:用|使用|换成|换为|设为|改成)\\s*[:：]?\\s*$`)
const afterVoice = new RegExp(`^\\s*(?:(?:仅|只|用来|来)\\s*)?(?:(?:作为|用作|当(?:作|成)?|做|作|设为)\\s*(?:${wholeVoice}的?)?|给\\s*${wholeVoice}\\s*(?:做|作|加|配)\\s*)${speech}(?!\\s*(?:参考|样本|音色|示例|字幕|文案))`)
const scopedVoice = /第\s*[一二两三四五六七八九十\d]+\s*镜|这[一几]?镜|单镜|各镜|每镜/
const removeVoice = new RegExp(`^(?:(?:请|帮我)\\s*)*(?:移除|去掉|取消|删除)\\s*(?:已选的?|现有的?|原来的?)?\\s*${wholeVoice}的?${speech}[。！!\\s]*$`)
const noTrackAssignment = /不要|不想|不用|无需|暂不|(?:先)?别\s*(?:用|使用|把|将|拿)|是否|能否|能不能|可不可以|怎么|如何/

export function excludedTrackMention(message,{offset,text}) {
  if (!Number.isSafeInteger(offset) || !message.startsWith(text,offset)) return false
  const before = message.slice(0,offset).split(/[，,。；;\n]/).at(-1)
  return noTrackAssignment.test(before)
}

export function voiceTrackMentioned(message,{offset,text}) {
  if (!Number.isSafeInteger(offset) || !message.startsWith(text,offset)) return false
  // Split around the verified token so punctuation in its displayed title is preserved.
  const before = message.slice(0,offset).split(/[，,。；;\n]/).at(-1)
  const after = message.slice(offset + text.length).split(/[，,。；;\n]/)[0]
  return !scopedVoice.test(before + ' ' + after) &&
    !noTrackAssignment.test(before) &&
    (beforeVoice.test(before) || afterVoice.test(after))
}

export function recordedVoiceRequest(message,mentions) {
  if (/[？?]\s*$/.test(message) || /^(?:请问|如果|假设|怎么|如何|能否|能不能|是否)/.test(message.trim())) return
  if (removeVoice.test(message.trim())) return {remove:true}
  const matches = mentions.filter(({tag})=>voiceTrackMentioned(message,tag))
  if (!matches.length) return
  if (matches.length !== 1 || matches[0].row.kind !== 'audio') {
    throw Object.assign(new Error('请用 @ 指定一份已保存的录音作为整片旁白。'),{status:400})
  }
  return {track:matches[0].row, tag:matches[0].tag}
}

export function soundtrackMentioned(message,{offset,text}) {
  if (!Number.isSafeInteger(offset)) return false
  for (const part of message.matchAll(/[^，,。；;\n]+/g)) {
    const start = offset - part.index
    if (start >= 0 && start + text.length <= part[0].length) {
      const before = part[0].slice(0,start)
      const after = part[0].slice(start + text.length)
      if (noTrackAssignment.test(before) || /^\s*(?:(?:仅|只)?作为|用作)?\s*参考/.test(after)) return false
      return /(?:背景音乐|配乐|BGM)\s*(?:就|先|改)?\s*(?:用|换成|换为|设为|改成|是)?\s*[:：]?\s*$/i.test(before) ||
        /^\s*(?:(?:仅|只|用来|来)\s*)?(?:作为|用作|当作?|做|作|设为)\s*(?:(?:本批|整片|全片|成片|整条视频|这条视频)的?)?\s*(?:背景音乐|配乐|BGM)(?!\s*(?:参考|风格样本|示例))/i.test(after)
    }
  }
  return false
}
