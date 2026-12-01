export function audioProductionIntent(message) {
  const first = message.trim().split('\n',1)[0].normalize('NFKC').replace(/^(?:(?:请|帮我|给我|我想要|我想|先|现在)\s*)+/u,'')
  if (/^(?:怎么|如何|为什么|能否|能不能|是否|不要|不用|别|暂不|取消|查看|介绍|只解释)|[?？]\s*$/u.test(first)) return
  const direction = first.replace(/「[^」]*」|“[^”]*”/gu,' ')
  if (/(?:给|为).{0,24}(?:视频|分镜|短片).{0,16}配音|(?:做|生成|制作|拍|改编|创作)(?:成|一条|一部|一支)?\s*(?:视频|短片|短剧)|(?:视频|短片|短剧)版/u.test(direction)) return
  if (!/^(?:(?:把|将|用|根据|按|参考|从|为|给|针对|基于).{1,100}?)?(?:制作|创作|生成|策划|出|做(?:成)?|转成|转换成|转为|改成|改编|录制|写|合成|朗读)/u.test(direction)) return
  const output = /有声书|有声读物|播客|(?:多|双|两)(?:角(?:色)?|人)(?:对白)?配音|(?:对白|讲稿|剧本).{0,12}(?:音频|语音)/u.exec(direction)?.[0]
  if (output && !/(?:不要|不用|无需|别)\s*(?:做|制作|生成|创作|策划)?\s*(?:播客|有声书|多角色配音)/u.test(direction)) {
    return /有声/u.test(output) ? 'book' : /播客/u.test(output) ? 'podcast' : 'dialogue'
  }
}

export function audioCanvasTextIntent(message) {
  return /(?:选中(?:的)?|所选|选了的?)\s*(?:这份|这段|这个)?\s*(?:文本|文字|文档|稿件|脚本|剧本|文稿|台词)/u.test(message.split('\n',1)[0])
}
