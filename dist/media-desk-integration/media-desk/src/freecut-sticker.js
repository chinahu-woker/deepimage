const presets = {
  star:/星星|星形|五角星|\bstar\b/i,
  heart:/爱心|心形|红心|\bheart\b/i,
  sparkle:/闪光|闪星|闪亮|\bsparkle\b/i,
  arrow:/箭头|\barrow\b/i,
  check:/对勾|勾号|打勾|\bcheck(?:mark)?\b/i,
}
const positions = {
  'top-left':/左上(?:角)?|\btop[- ]left\b/i,
  'top-right':/右上(?:角)?|\btop[- ]right\b/i,
  'bottom-left':/左下(?:角)?|\bbottom[- ]left\b/i,
  'bottom-right':/右下(?:角)?|\bbottom[- ]right\b/i,
  center:/中央|居中|正中|\bcent(?:er|re)\b/i,
}
const sizes = {small:/小号|小尺寸|缩小|\bsmall\b/i,medium:/中号|中等|\bmedium\b/i,large:/大号|大尺寸|放大|\blarge\b/i}
const builtIn = '内置贴纸有星星、爱心、闪光、箭头和对勾。也可用剪辑稿素材库中的图片或 Lottie 动画，写明文件名。'
const add = /添加|加个|加上|加一|插入|放一|贴一|作为贴纸|做成贴纸|(?:^|\s)加|(?:给|在|为).{0,36}加|\b(?:add|insert|place)\b/i
const remove = /删除|删掉|移除|去掉|\b(?:remove|delete)\b/i
const update = /移到|挪到|放到|移动|调整|缩小|放大|改|\b(?:move|resize|update|set)\b/i
const seconds = String.raw`(\d+(?:\.\d+)?)\s*(?:秒|s(?:ec(?:ond)?s?)?)`
const timeRange = new RegExp(String.raw`(?:从\s*|\bfrom\s+)?(\d+(?:\.\d+)?)\s*(?:秒|s(?:ec(?:ond)?s?)?)?\s*(?:(?:开始)?(?:显示|停留)?)\s*[，,]?\s*(?:到|至|[-–—~～]|\bto\b)\s*${seconds}`, 'gi')
const fileExtension = /\.(?:png|jpe?g|avif|webp|gif|svg|bmp|lottie|json)$/i
const afterPreview = /[，,；;]\s*(?:(?:等我|等用户)确认(?:后)?|确认后)\s*再\s*(?:应用|保存)(?:到(?:剪辑稿|时间线))?[。！!]*$/
const unknownScope = /除了|除外|之外|以外|跳过|倒数|(?:首|尾|上一|下一|第一个|最后|开头|前[\d一二两三四五六七八九十]+)(?:[个一二两三的 ]{0,6})(?:镜|片段)|(?:全部|所有|部分|几个|一些|每个|多个)(?:镜头|片段|贴纸)|\b(?:except|exclude|some shots|some clips|last shot|last clip|next shot|previous shot)\b/i
const wholeTimeline = /整条(?:时间线|序列|视频)|全片|全程|\b(?:whole|entire) (?:timeline|sequence|video)\b/i

export function stickerRequest(message, command, snapshot, resolveClips) {
  message = message.trim().replace(afterPreview,'')
  command = command.trim().replace(afterPreview,'')
  if (!/贴纸|\bstickers?\b/i.test(command)) return
  const help = {reply:'可以把贴纸添加到指定镜头或整条时间线，指定位置、大小和显示时间。' + builtIn}
  if (/^[\s请]*(?:怎么|如何|为什么|哪些|查看|展示|列出|说明|告诉|解释|能否|能不能|是否|仅看|只看|如果|假如|假设)|[？?]|会怎样|保留|保持原样|不要|(?:先)?别(?:再|先)?\s*(?:加|删|动|改|用|放|贴|移|去掉|删除|给|把|将)|暂不|无需|不想|不用|不必|不需要|等我|确认后再|\b(?:how|what|do not|don.t|can you|suppose|preserve|keep)\b/i.test(command)) {
    if (/当前|现有|时间线.*(?:几|哪些)|\bcurrent\b/i.test(command) && snapshot.stickers?.length) {
      return {reply:snapshot.stickers.slice(0,8).map(row=>`「${row.name}」从 ${row.from} 秒起，显示 ${row.duration} 秒`).join('。') + '。'}
    }
    return help
  }
  const quoted = [...message.matchAll(/[「“『"]([^」”』"]+)[」”』"]/g)].map(match=>match[1].trim())
  const clipNames = new Set(snapshot.clips.map(row=>row.name))
  const plainFiles = [...message.matchAll(/(?:素材库(?:里|中的?|里的)?\s*|(?:\bmedia (?:library|asset)\s+))([^，,、。；;「」“”『』"\s]+\.(?:png|jpe?g|avif|webp|gif|svg|bmp|lottie|json))/gi)].map(match=>match[1])
  const namedFiles = [...new Set([...quoted.filter(value=>fileExtension.test(value) && !clipNames.has(value)),...plainFiles])]
  for (const name of plainFiles) command = command.replaceAll(name,' ')
  const operation = remove.test(command) ? 'removeSticker' : add.test(command) ? 'addSticker' : update.test(command) ? 'updateSticker' : undefined
  if (!operation) return help
  const combined = command.split(/[；;,，。]|以及|并且|同时|然后|\band\b/i)
  if (unknownScope.test(command) || (command.match(/贴纸|\bstickers?\b/gi) || []).length > 1 ||
    combined.some(part=>!/(?:贴纸|\bsticker)/i.test(part) && /字幕|转场|画幅|调色|音量|剪掉|裁剪|\b(?:caption|transition|reframe|trim)\b/i.test(part))) {
    return {reply:'请每次指定一个贴纸和一个镜头，或一段整条时间线上的显示范围。'}
  }
  const unknownQuotes = quoted.filter(value=>!namedFiles.includes(value) &&
    !snapshot.clips.some(row=>row.name === value) && !snapshot.stickers?.some(row=>row.name === value) &&
    !Object.values(presets).some(pattern=>pattern.test(value)))
  if (unknownQuotes.length || namedFiles.length > 1) return {reply:'请指定实际的镜号和一项内置贴纸，或给出素材库中的贴纸文件名。'}
  let scopeMessage = message.replace(/[「“『"]([^」”』"]+)[」”』"]/g,(match,value)=>
    !namedFiles.includes(value.trim()) && snapshot.clips.some(row=>row.name === value.trim()) ? match : ' ')
  for (const name of plainFiles) scopeMessage = scopeMessage.replaceAll(name,' ')
  if (snapshot.clipCount > snapshot.clips.length) return {reply:'当前序列的片段较多，请在 FreeCut 直接编辑贴纸图层，或打开较短的序列再发送指令。'}
  const clipIds = [...resolveClips(scopeMessage)]
  const whole = wholeTimeline.test(command)
  if (clipIds.length > 1 || whole && clipIds.length || !clipIds.length &&
    /(?:第.{1,6}(?:镜|片段)|选中(?:的)?(?:镜头|片段)|\b(?:selected|some) (?:clips?|shots?)\b)/i.test(command)) {
    return {reply:'请指定一个现有镜头、片段名称或整条时间线。'}
  }
  const [clipId] = clipIds
  const clip = snapshot.clips.find(row=>row.id === clipId)
  if (clip && (clip.locked || clip.visible === false)) return {reply:'这个片段所在轨道已锁定或隐藏，请在 FreeCut 中调整后重试。'}
  const labels = command + ' ' + quoted.filter(value=>!namedFiles.includes(value) && !snapshot.clips.some(row=>row.name === value)).join(' ')
  const shape = Object.keys(presets).filter(key=>presets[key].test(labels))
  const position = Object.keys(positions).filter(key=>positions[key].test(command))
  const size = Object.keys(sizes).filter(key=>sizes[key].test(command))
  const ranges = [...command.matchAll(timeRange)]
  const duration = new RegExp(String.raw`(?:显示|持续|停留|时长(?:为|改为)?|\bfor)\s*${seconds}`, 'i').exec(command)
  const timingText = command.replace(timeRange,' ').replace(duration?.[0] || /(?!)$/,' ')
  if (shape.length > 1 || position.length > 1 || size.length > 1 || ranges.length > 1 || ranges.length && duration ||
    /\d\s*(?:秒|\bsec(?:ond)?s?\b)|\d+:\d\d|[一二两三四五六七八九十半]+秒/.test(timingText) || /(?:从|到|至|\bfrom|\bto)\s*-\d/.test(command) ||
    position.length === 0 && /左侧|右侧|上方|下方|顶部|底部|坐标|(?:移|挪)到/.test(command)) {
    return {reply:'请用一个画面角落或居中，并用数字指定起止秒数，例如从 0.5 秒到 2 秒。'}
  }
  const range = ranges[0] ? {start:Number(ranges[0][1]),end:Number(ranges[0][2])}
    : duration ? {start:0,end:Number(duration[1])} : undefined
  if (range && (!Number.isFinite(range.end) || range.end <= range.start)) return {reply:'贴纸结束时间须晚于开始时间。'}
  if (/向[上下左]|朝[上下左]|指向|\bpoint(?:ing)? (?:left|up|down)\b/i.test(command)) return {reply:'内置箭头默认朝右。其他方向可用剪辑稿素材库中的图片，或在 FreeCut 选中贴纸后旋转。'}
  if (/(?:[红橙黄绿青蓝紫粉黑白金银灰]色|#[0-9a-f]{3,8}\b|\b(?:red|orange|yellow|green|blue|purple|pink|black|white)\b)/i.test(command)) {
    return {reply:'内置贴纸使用预设颜色。可在 FreeCut 中修改形状填充，或选用素材库中已有颜色的贴纸。'}
  }
  if (operation === 'addSticker') {
    if (!clip && !whole) return {reply:'请指定要添加贴纸的镜号、片段名称或整条时间线。'}
    if (namedFiles.length && shape.length) return {reply:'请在素材库文件和内置贴纸之间选一项。'}
    if (!namedFiles.length && !shape.length) return {reply:builtIn}
    return {edit:{op:operation,...(clipId && {clipId}),...(range && {range}),
      ...(position[0] && {position:position[0]}),...(size[0] && {size:size[0]})},
    asset:namedFiles[0] ? {name:namedFiles[0]} : {preset:shape[0]}}
  }
  if (operation === 'removeSticker' && range) return {reply:'删除时请指定整张贴纸。要缩短显示时间，可以给出新的起止秒数。'}
  if ((snapshot.stickerCount ?? 0) > (snapshot.stickers?.length ?? 0)) return {reply:'当前时间线贴纸较多，请在 FreeCut 中直接选择要编辑的图层。'}
  const namedStickers = quoted.filter(value=>snapshot.stickers?.some(row=>row.name === value))
  if (!shape.length && !namedFiles.length && namedStickers.length !== 1) {
    return {reply:'请说出要调整的贴纸名称，例如「星星贴纸」，或者给出素材库中的贴纸文件名。'}
  }
  const candidates = (snapshot.stickers || []).filter(row=> (!clipId || row.clipId === clipId) &&
    (!shape[0] || row.preset === shape[0]) && (!namedFiles[0] || row.name === namedFiles[0]) &&
    (!namedStickers.length || namedStickers.length === 1 && row.name === namedStickers[0]))
  if (candidates.length !== 1) return {reply:candidates.length
    ? '找到多张匹配的贴纸，请同时说出镜号和贴纸名称。' : '当前范围没有找到可编辑的贴纸。'}
  const [target] = candidates
  if (target.locked || target.visible === false) return {reply:'贴纸所在轨道已锁定或隐藏，请先在 FreeCut 中调整。'}
  if (operation === 'removeSticker') return {edit:{op:operation,id:target.id,...(clipId && {clipId})}}
  if (!range && !position[0] && !size[0]) return {reply:'请指定贴纸的新位置、大小或显示时间。'}
  const originalClip = !whole && target.clipId ? snapshot.clips.find(row=>row.id === target.clipId) : undefined
  if (range && !whole && target.clipId && !originalClip) return {reply:'原镜头已变化，请指定整条时间线上的新起止时间。'}
  const start = duration && range ? target.from - (originalClip?.from ?? 0) : undefined
  const newRange = start === undefined ? range : {start:Number(start.toFixed(3)),end:Number((start + range.end).toFixed(3))}
  if (newRange?.start < 0) return {reply:'贴纸当前跨越镜头边界，请指定整条时间线上的新起止时间。'}
  return {edit:{op:operation,id:target.id,...(clipId && {clipId}),...(newRange && {range:newRange,...(whole && {sequenceTime:true})}),
    ...(position[0] && {position:position[0]}),...(size[0] && {size:size[0]})}}
}
