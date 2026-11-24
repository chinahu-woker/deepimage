const purposes = {
  embedding: /embedding|向量|语义.{0,8}(?:相似|检索|匹配)/i,
  rerank: /rerank|重排|相关性.{0,8}(?:排序|比较)|按.{0,6}相关性|重新排序/i,
  ocr: /ocr|识别.{0,8}(?:图|文字|字)|提取.{0,10}(?:图|文字)|(?:截图|图片|图上|图中).{0,8}(?:写|文字|什么字)|读.{0,8}(?:图|文字)|read.{0,15}(?:image|screenshot)/i,
  asr: /asr|transcrib|转写|转录|听写|语音识别|(?:音频|录音|语音).{0,14}(?:文字|文本|说|讲)/i,
}

export function analysisPurpose(message, category) {
  return (category ? [purposes[category]] : Object.values(purposes)).some(pattern => pattern?.test(message))
}

export function analysisRequested(message, category) {
  if (!analysisPurpose(message, category)) return false
  const clauses = message.split(/[。！？；，,;!\n]+/).filter(Boolean)
  if (clauses.some(clause => /(?:不要|不用|不必|禁止|先别|暂不|勿|do not|don't|never)\s*(?:.{0,6})/i.test(clause) && analysisPurpose(clause, category))) return false
  if (/(?:支持什么|支持哪些|有哪些|可以用.{0,20}吗|能用.{0,20}吗|怎么收费|价格|区别|的用法|用法对比|what (?:formats|models)|can (?:i|we) use)/i.test(message) &&
      !/(?:帮我|请用|请把|识别一下|转写成|转成向量|rerank (?:these|the)|transcribe (?:this|the))/i.test(message)) return false
  return !/^(?:(?:请|帮我|先|仅|只)\s*)*(?:列出|有哪些|查看.{0,12}(?:型号|模型)|介绍|解释|什么是|如何|怎么|list|explain|what is|how (?:do|can|does))/i.test(message.trim())
}
