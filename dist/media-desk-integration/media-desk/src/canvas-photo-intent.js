const photo = /(?:选中|所选|当前|这张|这幅|原)(?:的)?(?:图片|照片|参考图|图)|图片(?:编辑|修改|处理)|照片(?:编辑|修改|处理)|(?:修|改)图|\b(?:this|selected|current)\s+(?:image|photo)\b/i
const change = /改|换|移除|去掉|删|删除|清除|擦掉|去除|重绘|调亮|调暗|调(?:个|一下)?色|打光|加上|替换|细化|增强|锐化|重修|修复|裁剪|裁成|扩图|转为黑白|做成.{0,18}(?:风格|黑白|插画|效果)|更(?:亮|暗|蓝|暖|冷|清晰|柔和|自然)|\b(?:edit|remove|replace|change|adjust|relight|enhance|crop)\b/i
const followUp = /^(?:请|帮我|再|能|把|将|给|略微|稍微|继续|在图里|在画面里|\s)*(?:换(?:个|成|掉)?背景|背景.{0,12}(?:换|改|调整|变)|调亮|调暗|调色|打光|移除|去掉|擦掉|删除画面|把背景|把光线|去除|替换|重绘|改成|换成)/i
const visualObject = /(?:把|将|给|在|让).{0,16}(?:图里|画面|人物|路人|主体|衣服|天空|背景|光线|阴影|色调|桌面|画幅|图片中的文字)/

export function canvasPhotoIntent(message, selectedImage = false) {
  const command = message.trim().replace(/「[^」]*」|『[^』]*』|“[^”]*”|"[^"]*"/g,'〈引用〉')
  const first = command.split(/[，,。！？；;\n]/)[0]
  const requested = photo.test(command) && change.test(command) || selectedImage && (followUp.test(first) || visualObject.test(first) && change.test(first))
  if (!requested || /(?:生成|做成|转成|创作|制作|图生).{0,10}(?:视频|成片|分镜|脚本)|(?:选中|所选|当前|原|这个)(?:的)?(?:视频|成片|镜头)|剪辑|\b(?:footage|video)\b/i.test(first)) return
  const directive = /^(?:请|帮我|把|将|给|让)/.test(first)
  const question = directive ? command.replace(/(?:可以吗|好吗|行吗)\s*[?？]?$/,'') : command
  if (/[?？]|如何|怎么|为什么|^(?:请\s*|帮我\s*|只\s*|先\s*)*(?:能不能|能否|是否|查看|检查|评价|给建议|我想知道|说明|告诉我)|\b(?:how|what if|can you explain)\b/i.test(question) ||
      /^(?:(?:请|先)\s*)*(?:不要|别|不用|无需|暂不|取消|不想|不必|请勿)|\b(?:don't|do not)\s+(?:edit|remove|replace|change)\b/i.test(command) ||
      /(?:不执行|不提交|不生成|不扣费|只预览方案|仅写方案|只分析|只写提示词|不要(?:立即|直接)?生成|先别(?:提交|生成))/.test(command)) return 'inspect'
  return 'edit'
}
