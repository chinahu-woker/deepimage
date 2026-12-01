import { projectAssetRequest } from './project-asset-intent.js'

function imageCount(token) {
  if (/^\d+$/.test(token)) return Number(token)
  const digits = '零一二三四五六七八九'
  const [tens,ones] = token.replaceAll('两','二').split('十')
  return ones === undefined ? digits.indexOf(tens) : (tens ? digits.indexOf(tens) : 1)*10 + digits.indexOf(ones)
}

export function imageSetIntent(message,{allowSingle=false} = {}) {
  const text = message.normalize('NFKC').trim()
  if (/[？?]|(?:怎么|如何|能否|是否)(?:批量|生成|策划)|^(?:(?:请|帮我|目前|先)\s*)*(?:不要|别|暂不|取消|查看|查询|介绍|解释|只分析)/.test(text) ||
      projectAssetRequest(text)) return
  if (/(?:分镜|视频|音频|配音|工作流|人物设定|角色素材|场景设定)[^。！？\n]{0,16}(?:资产|组图|批量|各一张)/.test(text) ||
    /(?:制作|生成|剪辑|做成|转成)\s*(?:[一1]条|一个|一段)?\s*(?:视频|成片|短片|分镜|配音)/.test(text)) return
  const verbs = '^(?:(?:请|帮我|给我|麻烦|我想要|现在|先|再|然后|仅|只)\\s*)*(?:(?:按|根据|基于|参考|给|为|用|围绕|按照|结合)[^，。；！？\n]{1,75}?)?(?:批量生成|生成|设计|策划|绘制|制作|做|画|出|准备)'
  const images = '(?:电商|商品|产品|宣传|品牌|主图|详情页|详情|广告|封面|海报|社媒){0,3}(?:图片|主图|详情图|图|海报|封面|插画)'
  const quantity = '([0-9]+|[零一二两三四五六七八九十]+)'
  const clauses = text.split(/[，,。；;！!\n]/).map(clause=>clause.trim())
  const numbered = new RegExp(`${verbs}[^，。；！？\n]{0,16}?${quantity}\\s*(?:张|幅)\\s*[^，。；！？\n]{0,25}?${images}`)
  const grouped = new RegExp(`${verbs}[^，。；！？\n]{0,45}?(?:组图|商品套图|产品套图|商品图套装|图片组|(?:一|1)套(?:商品|电商|产品|品牌|宣传)?图)`)
  const direct = clauses.map(clause=>numbered.exec(clause)).find(Boolean)
    || /^(?:please\s+)?(?:plan|generate|design|make|create)\s+(\d+)\s+(?:product\s+|brand\s+)?(?:images|pictures|posters)\b/i.exec(text)
  const group = clauses.some(clause=>grouped.test(clause))
  if (!direct && !group) return
  const token = direct?.[1] || new RegExp(`(?:每套|共|一共|合计|包含)\\s*${quantity}\\s*(?:张|幅)`).exec(text)?.[1]
  if (!allowSingle && direct && !group && imageCount(token) === 1) return
  const count = token ? imageCount(token) : 4
  const ratio = text.match(/(?<!\d)(\d{1,2})\s*[:：]\s*(\d{1,2})(?!\d)/)
  return {count,ratio:ratio ? ratio[1] + ':' + ratio[2] : /竖版|竖屏/.test(text) ? '9:16' : /横版|横屏/.test(text) ? '16:9' : '1:1'}
}

export function splitMixedPackage(message) {
  const match = /(?:[，,、；;。\n]+|并且?|然后|最后|再)\s*(?:(?:并|然后|再|最后)\s*)?(?:(?:生成|制作|成片)?完成后\s*(?:再\s*)?)?(?:(?:把|将)\s*)?(?:(?:本批|这批|全部|所有)(?:的)?\s*)?(?:(?:视频|短片|成片)\s*(?:和|与|及|、)\s*(?:(?:\d+|[一二两三四五六七八九十]+)\s*张\s*)?(?:组图|图片|商品图)\s*|(?:(?:\d+|[一二两三四五六七八九十]+)\s*张\s*)?(?:组图|图片|商品图)\s*(?:和|与|及|、)\s*(?:视频|短片|成片)\s*)?(?:一起|统一|自动|合并)?\s*(?:打包(?:成|到|为)?|(?:放|装)(?:在|到|进))\s*(?:(?:同一个|同一份|一份|一个)?\s*ZIP(?:\s*压缩包)?)?\s*(?:交付)?(?:给我)?[。！!\s]*$/i.exec(message)
  if (!match?.index || !/打包|ZIP/i.test(match[0])) return
  return {message:message.slice(0,match.index).trim(),clause:match[0]}
}

const videoLabel = /^(?:视频|短视频|短片|成片|广告片|宣传片)$/
const imageLabel = /^(?:组图|商品组图|商品图片?|产品图片?|电商图|电商组图|图片)$/
const sharedLabel = /^(?:主题|产品|品牌|简报|参考素材|(?:共同|整体)(?:要求|风格))$/
const exportLabel = /^(?:导出|交付)$/
const skippedOption = /^(?:无|不用|不要|不需要|无需|关闭|不生成|不添加)$/
const stageLabel = /(?:^|[，,；;。\n])\s*(短视频|广告片|宣传片|视频|短片|成片|商品组图|电商组图|商品图片?|产品图片?|电商图|组图|图片|主题|产品|品牌|简报|参考素材|(?:共同|整体)(?:要求|风格)|配音|旁白|配乐|字幕|导出|交付)\s*(?:[:：]\s*|(?=[\d一二两三四五六七八九十]+\s*(?:秒|分钟|张|幅|条|支|部)))/g
const refusedOutput = /(?:不要|先别|无需|不需要|不做|不用|不生成)\s*(?:(?:另|另外|再|提前|直接|实际|自动|制作|做|生成|拍|策划)\s*)*(?:(?:\d+|[一二两三四五六七八九十]+)\s*(?:张|幅|条|支|部|套)\s*)?(?:视频|短片|宣传片|广告片|成片|组图|商品图|海报)(?=\s*(?:$|[。，,！!；;\n]|只要))/
const referenceOnly = /^(?:(?:不|无需|不用|不要|暂不)(?:需要)?(?:生成|制作|交付)?(?=\s*(?:$|[，,。；;]))|(?:仅|只)(?:供|作为|用作|用于)?\s*(?:参照|参考)|(?:作为|用作)\s*(?:视频)?参考)/

function labeledMixedBrief(text,delivery) {
  const headings = [...text.matchAll(stageLabel)]
  const sections = headings.map((heading,index)=>({
    label:heading[1],
    value:text.slice(heading.index + heading[0].length,headings[index + 1]?.index).trim().replace(/[。！？；;\s]+$/,''),
  }))
  const videos = sections.filter(row=>videoLabel.test(row.label))
  const images = sections.filter(row=>imageLabel.test(row.label))
  if (!videos.length || !images.length || [...videos,...images].some(row=>skippedOption.test(row.value) || referenceOnly.test(row.value))) return
  const count = /(?:^|[，,、；;。\n])\s*(?:(?:数量|共|一共|合计|每套|包含)\s*[:：]?\s*)?([\d零一二两三四五六七八九十]+)\s*(?:张|幅)/.exec(images[0].value)?.[1]
  const direction = images.map(row=>row.value).filter(Boolean).join('，')
  const imageText = direction ? '商品图：' + direction : '制作商品套图'
  const command = count ? '制作' + count + '张图片' : '制作商品套图'
  const image = imageSetIntent(command + '，' + direction,{allowSingle:true})
  if (!image) return
  const untyped = text.slice(0,headings[0].index).trim()
  const shared = sections.filter(row=>sharedLabel.test(row.label)).map(row=>row.label + '：' + row.value)
  const options = sections.filter(row=>!videoLabel.test(row.label) && !imageLabel.test(row.label) && !sharedLabel.test(row.label))
  const captions = options.find(row=>row.label === '字幕')
  const sidecar = captions && /^(?:独立\s*)?SRT(?:\s*字幕)?$/i.test(captions.value)
  const exports = options.filter(row=>exportLabel.test(row.label))
  const cues = options.filter(row=>!exportLabel.test(row.label)).map(row=>
    skippedOption.test(row.value) ? '不要' + row.label : row === captions && sidecar ? '附带独立 SRT 字幕' : row.label + '：' + row.value)
  const exportOptions = exports.map(row=>row.label + row.value +
    (sidecar && /\bMP4\b/i.test(row.value) && !/\bSRT\b/i.test(row.value) ? ' 并附带独立 SRT' : ''))
  const videoText = [...videos.map(row=>row.label + '：' + row.value),...cues,...exportOptions].join('，') + (delivery?.clause || '')
  const videoCount = /(?:^|[，,、；;。\n])\s*(?:(?:制作|生成|拍|做|数量|共|合计)\s*[:：]?\s*)?([\d一二两三四五六七八九十多]+)\s*(?:条|支|部)/.exec(videos[0].value)?.[1]
  return {image,imageText,videoText,sharedText:[untyped,...shared].filter(Boolean).join('\n'),
    ...(videos.length > 1 || videoCount && (videoCount === '多' || imageCount(videoCount) > 1) ? {multipleVideos:true} : {}),
    ...(images.length > 1 && {error:'同批图片请合并到同一个组图条目，再指定总张数和画幅。'})}
}

// Split independent deliverables before reading their dimensions and counts.
export function imageVideoIntent(message) {
  const request = message.normalize('NFKC').trim()
  const delivery = splitMixedPackage(request)
  const text = delivery?.message || request
  if (/[?？]|(?:吗|多少钱|多久)[。!！\s]*$|^\/harness\b|^(?:(?:请|帮我|给我|先|只|仅)\s*)*(?:说明|解释|查看|分析|怎么|如何|能否|不要|别|对比)/.test(request) ||
      /(?:拿|用|把|将)(?:这[几些三两二四张]|这些|它们|上述|刚生成的|组图)|作为(?:首帧|参考图|视频素材)/.test(text) ||
      refusedOutput.test(text)) return
  const labeled = labeledMixedBrief(text,delivery)
  if (labeled) return labeled
  const parts = text.split(/[，,；;。！!\n]+|(?:并且|并|再|然后|同时|以及|和|与)(?=\s*(?:分别|另|用|做|制作|生成|创作|策划|设计|\d+\s*(?:张|幅|条|支|秒)|[一二两三四五六七八九十]+\s*(?:张|幅|条|支|套)))/)
    .map(part=>part.trim().replace(/^(?:(?:并且?|另外|同时|再|然后|顺便|也|另)\s*)+/,'')).filter(Boolean)
  const images = parts.flatMap((part,index)=>{
    const command = /^(?:\d+|[零一二两三四五六七八九十]+)\s*(?:张|幅|套)/.test(part) ? '制作' + part : part
    const intent = imageSetIntent(command,{allowSingle:true})
    return intent ? [{index,command}] : []
  })
  if (images.length !== 1) return
  const [{index,command}] = images
  const videoCommand = part => /^(?:[一二两三四五六七八九十]|\d+)\s*(?:条|支|部)|^\d+\s*秒(?:的)?[^，；。]{0,32}(?:视频|短片|宣传片|广告片)$/.test(part) ? '制作' + part : part
  const makesVideo = part => /(?:制作|创作|生成|做|策划|设计|规划|拍)[^，；。]{0,46}(?:短片|短视频|视频|广告片|宣传片|成片|视频分镜)/.test(videoCommand(part))
  if (!parts.some((part,i)=>i !== index && makesVideo(part))) return
  const imageParts = [],videoParts = []
  let current
  parts.forEach((part,i)=>{
    if (i === index) {current = 'image'; imageParts.push(command); return}
    if (makesVideo(part)) current = 'video'
    const imageOption = /^(?:图片|组图|商品图|产品图)(?:的)?\s*(?:画幅|比例|尺寸|背景|构图|配色|风格|用\s*\d|为\s*\d)/.test(part)
    const bareCount = /^[\d零一二两三四五六七八九十]+\s*[张幅]\s*$/.test(part)
    const adjacentOption = current === 'image' && (bareCount ||
      /^(?:(?:共|一共|合计|每套|包含)\s*[\d零一二两三四五六七八九十]+\s*[张幅]|(?:每张|统一|画幅|比例|尺寸)\s*(?:为|用|做成|采用|是|[:：])?\s*(?:\d{1,2}\s*:\s*\d{1,2}|横版|竖版|方形))/.test(part))
    if (imageOption || adjacentOption) imageParts.push(bareCount ? '共' + part : part)
    else videoParts.push(videoCommand(part))
  })
  const imageText = imageParts.join('，')
  const videoText = videoParts.join('，') + (delivery?.clause || '')
  const videoCount = /(?:制作|生成|创作|策划|规划|拍|做)\s*(?:分别\s*)?([\d一二两三四五六七八九十多]+)\s*(?:条|支|部|个)[^，]{0,24}(?:短片|短视频|视频|宣传片|广告片|成片)/.exec(videoText)?.[1]
  return {image:imageSetIntent(imageText,{allowSingle:true}),imageText,videoText,
    ...(videoCount && (videoCount === '多' || imageCount(videoCount) > 1) && {multipleVideos:true})}
}
