// Interpret the operator's production request without mistaking a negated
// planning-only clause for an instruction to stop at a plan. Original messages
// remain verbatim in the transcript; this view is only used for routing.
export function creativeRequestText(value) {
  return String(value || '').replace(/(?:不能只|不可只|不应该只|不能仅|不要仅|不是|并非|不再是|不只是|不仅是|不止是|不要只|别只|不只|不仅|不止)(?:仅仅|仅|只是|只)?(?:做|写|输出|给|提供)?[^。！？：:\n]{0,8}?(?:方案|脚本|分镜|提示词)/g,'继续制作')
}

export function isImageToVideoRequest(text) {
  return /图生视频|图转视频|(?:照片|图片|这张图)[^。！？!,，\n]{0,16}(?:动起来|变成(?:一段)?视频|转成视频)|\bimage.to.video\b|\banimate (?:this|the|my) (?:photo|image)\b/i.test(text)
}
