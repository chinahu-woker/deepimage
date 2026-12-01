import { ordinalNumber } from './storyboard-editor.js'

const time = '(半|\\d+(?:\\.\\d+)?|[一二两三四五六七八九十]+)'
const seconds = token => token === '半' ? 0.5 : /^\d/.test(token) ? Number(token) : ordinalNumber(token)
const range = new RegExp(`(?:从|在|(?:移|调|改|设)到)\\s*(?:(?:时间线|序列)(?:的)?\\s*)?(?:第\\s*)?${time}\\s*秒?\\s*(?:开始|出现|显示)?\\s*(?:(?:[,，]\\s*)?(?:到|至|[-–—～~])|[,，])\\s*(?:第\\s*)?${time}\\s*秒\\s*(?:结束|消失|隐藏|显示|之间)?`, 'g')
const namedRange = new RegExp(`(?:开始|出现|入点)时间\\s*(?:改为|改成|设置为|设为|调到|为)\\s*${time}\\s*秒\\s*[，,、]\\s*(?:结束|消失|出点)时间\\s*(?:改为|改成|设置为|设为|调到|为)\\s*${time}\\s*秒`,'g')
const shift = new RegExp(`(提前|前移|往前(?:调|移)?|延后|推迟|延迟|后移|往后(?:调|移)?)\\s*${time}\\s*秒`, 'g')
const placement = /(?:放|挪|移动?|调整?|设置?|改|摆|置|定位)(?:到|至|成|为|在|于)\s*(?:(?:视频|屏幕|画面)\s*(?:的)?\s*)?(顶部|上方|上部|顶端|中间|中央|中心|居中|底部|下方|下部|底端)|(?:字幕(?:位置)?\s*)(置顶|居中|置底)/g
const positions = {顶部:'top',上方:'top',上部:'top',顶端:'top',置顶:'top',中间:'middle',中央:'middle',中心:'middle',居中:'middle',底部:'bottom',下方:'bottom',下部:'bottom',底端:'bottom',置底:'bottom'}
const directions = {提前:-1,前移:-1,延后:1,推迟:1,延迟:1,后移:1}
const captionNoun = /字幕|\b(?:caption|subtitle)s?\b/i
const explanation = '请给出字幕要提前或延后的秒数、某条字幕的起止时间，或指定画面顶部、中央、底部。'

export function captionLayoutRequest(command) {
  if (!captionNoun.test(command)) return
  if (/(?:添加|新增|补写|配)(?:一条|一句|上)?\s*字幕|(?:加|写|补)(?:一条|一句|上)\s*字幕|(?:加|写|补)\s*字幕\s*[：:]?\s*〈文字〉|\b(?:add|insert|write)\b.{0,20}\b(?:caption|subtitle)\b/i.test(command)) return
  const belongsToCaption = (match, length = match[0].length) => {
    const sentence = command.slice(0,match.index + length).split(/[。！？;；\n]|\.(?!\d)/).at(-1)
    const clauses = sentence.split(/[,，]/)
    const last = clauses.at(-1)
    return captionNoun.test(last) || /^\s*(?:并|再|同时)\s*(?:把|将)?\s*(?:提前|延后|移|放|挪|调|设)/.test(last) && captionNoun.test(clauses.at(-2) || '')
  }
  const targets = [...command.matchAll(placement)].filter(match=>belongsToCaption(match)).map(match=>positions[match[1] || match[2]])
  const englishPosition = /\b(?:move|place|put|set)\b[^.!?;,]{0,80}\b(?:captions?|subtitles?)\b[^.!?;,]{0,25}\b(?:to|at|in)\s+(?:the\s+)?(top|center|middle|bottom)\b/i.exec(command)
  if (englishPosition) targets.push(englishPosition[1].toLowerCase().replace('center','middle'))
  const ranges = [...command.matchAll(range),...command.matchAll(namedRange)]
    .filter(match=>belongsToCaption(match,match[0].split(/[,，]/)[0].length)).map(match=>[seconds(match[1]),seconds(match[2])])
  const englishRange = /\bfrom\s+(\d+(?:\.\d+)?)\s*s(?:ec(?:ond)?s?)?\s+to\s+(\d+(?:\.\d+)?)\s*s(?:ec(?:ond)?s?)?\b/i.exec(command)
  if (englishRange && belongsToCaption(englishRange)) ranges.push([Number(englishRange[1]),Number(englishRange[2])])
  const shifts = [...command.matchAll(shift)].filter(match=>belongsToCaption(match))
    .map(match=>(directions[match[1]] ?? (match[1].startsWith('往前') ? -1 : 1)) * seconds(match[2]))
  const prefixShift = new RegExp(`(提前|延后|推迟|延迟)\\s*[^。；;，,]{0,28}?字幕\\s*${time}\\s*秒`,'g')
  for (const match of command.matchAll(prefixShift)) shifts.push(directions[match[1]] * seconds(match[2]))
  const englishShift = /\b(\d+(?:\.\d+)?)\s*(?:s|seconds?)\s+(earlier|later)\b/i.exec(command)
  if (englishShift && belongsToCaption(englishShift)) shifts.push(Number(englishShift[1]) * (englishShift[2].toLowerCase() === 'earlier' ? -1 : 1))
  const potential = targets.length || ranges.length || shifts.length ||
    /字幕.{0,18}(?:提前|延后|推迟|延迟|前移|后移|往前|往后|上移|下移)|(?:调整|改变|修改|设置).{0,12}字幕(?:时间|位置)|字幕.{0,12}(?:移到|放到|挪到).{0,8}(?:顶|底|画面)|\b(?:retime|delay|shift)\b[^.!?;,]{0,20}\b(?:caption|subtitle)s?\b/i.test(command)
  if (!potential) return
  if (/^(?:(?:请|帮我|先|只|仅)\s*)*(?:查看|查一下|看看|检查|告诉我|说明|解释|为什么|如何|怎么|是否|评估|建议)|(?:不要|先别|暂不|不想|不用|无需|不需要|取消)[^，,。；;]{0,32}(?:字幕|提前|延后|推迟|挪到|移到|位置)|\b(?:how|what if|do not|don't|never|can you tell)\b/i.test(command)) return {readOnly:true}
  if (/[？?]/.test(command) && !/预览|\bpreview\b/i.test(command)) return {readOnly:true}
  if (/如果|假如|等我.{0,8}再|确认后再(?:调整|移动|改|提前|延后)/.test(command)) return {readOnly:true}
  if (new Set(targets).size > 1 || ranges.length + shifts.length > 1 ||
      /字幕[^。；;]{0,60}[，,。；;][^。；;]{0,35}(?:字幕|配乐|转场|片头|片尾).{0,8}(?:提前|延后|移到|改成|裁剪|剪掉|照旧|保持|不动|不变)/.test(command) ||
      /字幕[^。；;]{0,60}(?:[，,。；;]|然后|接着)[^。；;]{0,32}(?:加|改|移除|设置).{0,12}(?:转场|配乐|音量|画布|片头|片尾)/.test(command) ||
      /字幕[^。；;]{0,50}(?:并(?:且|将|把|给)?|再(?:把|将|给)?)\s*(?:第\s*[一二两三四五六七八九十\d]+\s*(?:镜头?|片段|条字幕)|〈文字〉)/.test(command)) {
    return {reply:'请分别发送不同片段或对象的调整。'}
  }
  if (/字幕(?:的)?[^。；;，,]{0,16}(?:保持不变|保持原样|照旧|不动)|\b(?:leave|keep)\b[^,!?.;]{0,25}\b(?:captions?|subtitles?)\s+unchanged|\b(?:captions?|subtitles?)\s+(?:should )?remain unchanged/i.test(command)) return
  if (!targets.length && !ranges.length && !shifts.length) return {reply:explanation}
  const vertical = targets[0]
  if (ranges.length) {
    const [[start,end]] = ranges
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start) return {reply:'字幕结束时间须晚于开始时间。'}
    return {vertical,timing:{kind:'range',start,end}}
  }
  if (shifts.length && (!Number.isFinite(shifts[0]) || !shifts[0] || Math.abs(shifts[0]) > 600)) {
    return {reply:'请输入要移动的秒数，范围为大于 0 至 600 秒。'}
  }
  return {vertical,...(shifts.length && {timing:{kind:'shift',seconds:shifts[0]}})}
}
