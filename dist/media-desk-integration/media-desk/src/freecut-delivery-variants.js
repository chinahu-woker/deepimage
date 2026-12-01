import { frameRatios, framingRequest } from './freecut-frame.js'

const platforms = [
  [/^youtube\s*shorts/i,'YouTube Shorts','9:16'], [/^youtube/i,'YouTube','16:9'],
  [/^(?:哔哩哔哩|b\s*站|bilibili)/i,'B 站','16:9'],
  [/^抖音/,'抖音','9:16'], [/^小红书/,'小红书','9:16'], [/^(?:微信)?视频号/,'视频号','9:16'],
  [/^快手/,'快手','9:16'], [/^tiktok/i,'TikTok','9:16'], [/^(?:instagram\s*)?reels/i,'Instagram Reels','9:16'],
]
const directions = {竖屏:'9:16',竖版:'9:16',横屏:'16:9',横版:'16:9',方版:'1:1',方形:'1:1',正方形:'1:1'}
const issue = reply => ({reply})
const explicitVersion = /交付版本|平台版本|独立序列/
const scopeHelp = '请从当前完整时间线创建交付版本并指定画幅。其他剪辑或导出操作可以分别发送。'
const frameQualifier = /^(?:(?:所有版本|所有画面|每版|各版|全片|都)\s*)*/
const frameDirections = /^(?:完整保留(?:原画面|画面|素材)|保留(?:原画面|完整画面)|(?:画面|视频)(?:完整显示|完整保留)|不裁(?:切|剪)?(?:画面|边|原图)|居中(?:裁切|填满)|靠[左右上下]裁切|(?:填满|铺满)画幅|自动(?:重新)?(?:构图|裁切|重构图|保留(?:画面)?主体)|智能(?:重新)?(?:构图|裁切|重构图|保留(?:画面)?主体))$/
const versionCount = /\s*([一二两三四1-4])\s*个?版本(?=[。！!，,；;\s]|$)/
const aspectDirection = value=>{const [width,height]=value.split(':').map(Number); return Math.sign(width - height)}

export function deliveryVariantsRequest(message) {
  const text = message.normalize('NFKC').trim()
  const command = text.replace(/^(?:(?:请|帮我|现在|先|预览一下)\s*)+/, '')
  const original = command.replace(/^(?:把|将|给|用|从|基于|根据)\s*(?:这(?:条|个|份)|当前(?:的)?|整(?:个|条|段|部)|原)(?:剪辑稿|剪辑|成片|时间线|序列|视频)(?:作为母版)?\s*/, '')
  const action = /^(?:分别|批量|各自)?\s*(另存(?:为|成)?|复制(?:为|成)?|派生(?:为|成)?|制作|做成|做|准备|创建|生成|适配)(?:为|成)?\s*/.exec(original)
  if (!action) return explicitVersion.test(command) && /另存|复制|派生|准备|创建|做成|适配|制作|生成/.test(command) ? issue(scopeHelp) : undefined
  const count = versionCount.exec(original)
  if (!/另存|复制|派生/.test(action[1]) && !explicitVersion.test(original) && !/另存|各一版|分别|批量/.test(original) && !count) return
  if (/[？?]|如果|假如|(?:不要|先别|暂不|无需|不用)\s*(?:制作|做|准备|创建|生成|复制|另存|适配)/.test(command)) {
    return issue('可以从当前 FreeCut 序列预览独立交付版本。请明确指定平台或目标画幅。')
  }
  const parts = original.slice(action[0].length).replace(/^(?:交付版本|平台版本|独立序列)\s*[:：]?\s*/, '')
    .replace(versionCount,'')
    .replace(/(?:各|分别)(?:做|存)?\s*一版(?=[。！!\s]*$)/,'')
    .replace(/[。！!]+\s*$/,'').split(/[,，、；;]|以及|和|与/).map(part=>part.trim()).filter(Boolean)
  const variants = []
  let framing
  const names = new Set()
  for (const part of parts) {
    if (/^(?:(?:保留|保存)(?:当前|原)(?:剪辑稿|稿|版|序列|时间线)|原(?:剪辑稿|稿|版|序列|时间线)(?:保持不变|不变|别动))$/.test(part)) continue
    const framingText = part.replace(frameQualifier,'')
    if (frameDirections.test(framingText)) {
      if (framing) return issue('请为这批版本指定一种构图方式。')
      const parsed = framingRequest('构图 ' + framingText)
      if (!parsed?.mode || parsed.readOnly || parsed.ratio) return issue(parsed?.reply || '请指定完整画面、固定方向裁切或自动保留主体。')
      framing = parsed
      continue
    }
    let entry = part.replace(/^(?:分别(?:为|给)?|给|为|一份|一版|另存为|做成|制作|做)\s*/, '')
      .replace(/(?:各一版|交付版本|平台版本|独立序列|版本|(?<![竖横方])版|画幅|宽高比)\s*$/,'').trim()
    const platform = platforms.find(([pattern])=>pattern.test(entry))
    if (platform) entry = entry.replace(platform[0],'').trim()
    const ratio = /\d{1,2}\s*:\s*\d{1,2}/.exec(entry)?.[0]
    const direction = Object.keys(directions).find(name=>entry.includes(name))
    const normalized = ratio?.replace(/\s+/g,'') || directions[direction] || platform?.[2]
    const rest = entry.replace(ratio || /^$/, '').replace(direction || /^$/, '').replace(/\s+/g,'')
    if (rest || !frameRatios.includes(normalized) || ratio && direction && aspectDirection(directions[direction]) !== aspectDirection(normalized)) {
      return issue(rest ? scopeHelp : '请用平台名或画幅指定交付版本，例如「把当前剪辑另存为抖音 9:16、B 站 16:9 和 1:1 方版」。')
    }
    const name = platform ? platform[1] + ' · ' + normalized
      : (normalized === '9:16' ? '竖版' : normalized === '16:9' ? '横版' : normalized === '1:1' ? '方版' : '交付版') + ' · ' + normalized
    if (names.has(name)) return issue('同一个交付版本写一次即可。')
    names.add(name)
    variants.push({name,ratio:normalized})
  }
  if (!variants.length || variants.length > 4) return issue('请为当前剪辑指定 1 到 4 个交付版本。')
  if (count && variants.length !== ({一:1,二:2,两:2,三:3,四:4}[count[1]] || Number(count[1]))) return issue('请逐个指定所需的交付版本。')
  return {variants,mode:framing?.mode || 'fit',anchor:framing?.anchor || 'center'}
}
