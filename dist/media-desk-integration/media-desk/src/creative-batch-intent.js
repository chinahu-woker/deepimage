const counts = {两:2,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,多:3}

export function creativeBatchIntent(message) {
  const text = message.normalize('NFKC').trim().replace(/^(?:(?:请|帮我|给我|麻烦|现在|我想(?:要)?|然后|接着|据此|先|再)\s*)+/,'')
  if (/[?？]|(?:吗|可不可以|要多久|多少钱)[。！!\s]*$|^(?:怎么|如何|为什么|能否|是否|要不要|讨论|比较|复查|剪辑|导出|上传|发布|打包|别|不要|不必|不用|先别)/.test(text)) return
  const lead = /^(?:(?:根据|基于|按照|从|参考|用|把|将|围绕|按)[^。！？\n]{1,100}?)?(?:分别)?(?:策划|规划|设计|拆成|拆为|拆分(?:成|为)?|改编成|做成|录制|制作|创作|写|做|拍摄|拍|生成|出)/.exec(text)
  if (!lead) return
  const output = text.slice(lead[0].length).trimStart()
  const episodes = /^(?:(?:一部|一套|一个)\s*)?([\d]+|[一两二三四五六七八九十多])\s*集/u.exec(output) ||
    /^(?:(?:一部|一套|一个)\s*)?(?:连续短剧|系列短剧|短剧|漫剧|系列视频)[^。！？\n]{0,30}?(?:共计|共|一共|分为|分成|分|做成)\s*([\d]+|[一两二三四五六七八九十多])\s*集/u.exec(output)
  const episodeSuffix = episodes && output.slice(episodes[0].length)
  if (episodes && /短剧|漫剧|连续|剧本|脚本|分集|系列视频/u.test(text) &&
      !/^\s*(?:(?:连续短剧|系列短剧|短剧|漫剧|系列视频)\s*)?(?:的)?(?:脚本|剧本|海报|分析|素材包|文案|合集|预告片|预告|播客|有声书)/u.test(episodeSuffix)) {
    const count = counts[episodes[1]] ?? Number(episodes[1])
    if (count >= 2) return /独立|互不(?:关联|延续)/u.test(episodeSuffix.split(/[，,。；;\n]/u,1)[0]) ? {count} : {count,series:true}
  }
  const quantity = /^(?:一组|一批)?\s*([\d]+|[两二三四五六七八九十多])\s*(?:条|支|部|个)\s*[^，。！？\n]{0,32}?(?:短视频|视频|短片|广告片|广告(?!片)|投放片|短剧|成片)/.exec(output)
    || /^(?:一组|一批)?\s*([\d]+|[两二三四五六七八九十多])\s*版\s*[^，。！？\n]{0,28}?(?:短视频|视频|短片|广告片)(?!素材)/.exec(output)
  if (!quantity) return
  if (/^\s*(?:的\s*)?(?:脚本|文案|海报|图|链接|素材|分析|转场|镜头|帧|参考|横竖屏版|横屏版|竖屏版)/.test(output.slice(quantity[0].length))) return
  if (/版/.test(quantity[0]) && !/不同(?:创意|故事|角度|脚本|方案|开场)|独立(?:策划|制作|成片)|各自(?:的)?分镜/.test(text)) return
  const count = counts[quantity[1]] ?? Number(quantity[1])
  if (count < 2) return
  return {count}
}
