const mediaTypes = {图片:'image',视频:'video',音频:'audio'}
const quoted = '(?:「[^」\\n]+」|『[^』\\n]+』|“[^”\\n]+”|"[^"\\n]+")'
const stagePattern = new RegExp('^\\s*(?:先用)?\\s*(' + quoted + ')' +
  '(?:\\s*[(（]\\s*(?:(?:提示词\\s*)?(' + quoted + '))?\\s*(?:[,，]\\s*)?(?:时长\\s*(\\d+)\\s*秒)?\\s*[)）])?')
const connector = /^(?:\s*(?:→|->)\s*(?:(图片|视频|音频)\s*(?:→|->)\s*)?|\s*[,，]?\s*(?:再用|然后用|接到)\s*)/
const leading = /^(?:请\s*|帮我\s*)*(?:(?:用|使用)(?:当前)?(?:选中|所选)(?:的)?(?:参考)?素材\s*(?:给第\s*(\d+)\s*步\s*)?[,，]?\s*)?(?:编排|搭建|创建)\s*(?:ComfyUI\s*)?工作流(?:分组|链)?(?=\s*[:：「『“"]|\s*先用)/i
const help = '请用工作流目录里的名称，例如「编排工作流『本机样片』（提示词『拍摄白瓷杯』） → 视频 → 『中转参考生视频』」。要带入已选素材，可在开头加「用选中的素材」。'
const automaticStart = /^(?:(?:请|帮我)\s*)*(?:自动)?(?:编排|搭建|创建|做|设计)\s*(?:(?:一[个套条]|一份|多步|连起来的)\s*)*(?:ComfyUI\s*)?工作流(?:分组|链)?(?!模[板版]|库|目录|程)/i
const automaticEnd = /(?:自动)?(?:编排|搭建|搭成|做成|组合成)\s*(?:一[个套条]\s*)?(?:ComfyUI\s*)?工作流(?:分组|链)?(?=\s*(?:[，,。！!；;：:]|$))/i
const selectedMedia = /(?:已选|选中|所选|这[张段些])(?:了|的)?\s*(?:[一二两三四五六七八九十\d]+[张段份个]\s*)?(?:产品|参考|上传的|画布上的){0,2}(?:素材|图(?:片)?|视频|音频)|当前选区/g
const deny = /(?:不要|不用|不想|无需|不用再|先别|暂不|忽略|排除|勿|别)/
const readOnly = /只(?:看|想看|要|给)(?:建议|方案)|只(?:看|要|给)(?:规划|思路|预览)|(?:不要|暂不|先别|别|勿|不)\s*(?:实际)?(?:更改|修改|写入|改动|写)(?:项目)?画布|(?:不要|暂不|先别|别|勿|不)\s*(?:在(?:画布|项目)(?:里|上)?\s*)?(?:创建|新增|搭建|添加|插入)\s*(?:画布|工作流)?节点/
const outputTerms = {短片:'video',视频:'video',图片:'image',图像:'image',首帧:'image',尾帧:'image',音频:'audio',配音:'audio',旁白:'audio',配乐:'audio'}

function automaticConstraints(message) {
  const parts = message.split(/[，,。；;！!]/)
  const selection = parts.some(part=>[...part.matchAll(selectedMedia)].some(match=>{
    const before = part.slice(0,match.index)
    return !deny.test(before) && !/^\s*(?:不用|不使用|不要用|排除在外)/.test(part.slice(match.index + match[0].length))
  }))
  const deliverable = [...message.matchAll(/(?:生成|做成|转成|变成|合成|输出|制作|得到)\s*(?:为|成)?\s*(?:一[条段张份支]\s*)?(?:(\d{1,4})\s*秒\s*(?:的)?\s*)?[^，,。；;！!？?]{0,16}?(短片|视频|图片|图像|首帧|尾帧|音频|配音|旁白|配乐)/g)].at(-1)
  return {selection,...(readOnly.test(message) && {readOnly:true}),...(deliverable && {outputKind:outputTerms[deliverable[2]],
    ...(deliverable[1] && {duration:Number(deliverable[1])})})}
}

function automaticIntent(message) {
  const command = automaticStart.exec(message) || automaticEnd.exec(message)
  if (!command || /^(?:如何|怎么|能否|能不能|为什么|不要|不用|别|请问)|[?？]/.test(message)) return
  if (/(?:不要|不用|不想|无需|先别|暂不|别)(?:帮我|实际|自动|真的|再|\s)*$/.test(message.slice(0,command.index))) return
  const direction = (message.slice(0,command.index) + message.slice(command.index + command[0].length)).replace(/^[\s:：，,。]+|[\s。！!]+$/g,'')
  if (direction.length < 6) return
  const target = /给第\s*(\d+)\s*步/.exec(message)
  const constraints = automaticConstraints(message)
  return {message,automatic:true,...constraints,...(target && constraints.selection && {selectionStep:Number(target[1])})}
}

export function workflowComposeIntent(value) {
  if (typeof value !== 'string') return
  const message = value.trim()
  const match = leading.exec(message)
  if (!match) return automaticIntent(message)
  const selection = /(?:选中|所选)/.test(match[0])
  const selectionStep = match[1] ? Number(match[1]) : undefined
  const stages = []
  let rest = message.slice(match[0].length).replace(/^\s*[:：]\s*/,'')
  let from
  while (rest) {
    const part = stagePattern.exec(rest)
    if (!part) return stages.length ? {message,error:help} : automaticIntent(message) || {message,error:help}
    const [,name,prompt,duration] = part
    stages.push({name:name.slice(1,-1).trim(),...(prompt && {prompt:prompt.slice(1,-1)}),
      ...(duration && {duration:Number(duration)}),from})
    rest = rest.slice(part[0].length).trim()
    if (/^(?:(?:[,，]\s*)?(?:请先预览|先预览|暂不运行|先不要生成))?[。！!.]*$/.test(rest)) break
    if (/^[，,。；;\s]/.test(rest) && readOnly.test(rest) && !connector.test(rest)) {
      return stages.length < 2 ? {message,error:help} : {message,stages,selection,selectionStep,readOnly:true}
    }
    const arrow = connector.exec(rest)
    if (!arrow) return {message,error:help}
    from = arrow[1] && mediaTypes[arrow[1]]
    rest = rest.slice(arrow[0].length)
    if (!rest || stages.length >= 12) return {message,error:help}
  }
  if (stages.length < 2 || stages.some(stage=>!stage.name) ||
      selectionStep != null && (selectionStep < 1 || selectionStep > stages.length)) return {message,error:help}
  return {message,stages,selection,selectionStep}
}

