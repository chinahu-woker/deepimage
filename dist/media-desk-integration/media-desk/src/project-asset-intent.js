const castPattern = /人物(?:素材|设定|设计|资产|图|参考)|角色(?:素材|设定|设计|资产|图|参考)|三视图|定妆/i
const scenePattern = /分镜环境|场景(?:素材|设定|设计|资产|图|参考)|环境(?:素材|设定|设计|资产|图|参考)|(?:人物|角色)[^。！？\n]{0,18}(?:环境|场景)/i
const imagePattern = /资产(?:图片|图|素材)|(?:素材|概念|设定|参考|角色|人物|场景|环境)图|生图|定妆|三视图|(?:生成|制作|绘制|画)[^。！？\n]{0,15}(?:人物素材|角色素材|环境素材|场景素材)/i
const create = /(?:生成|制作|绘制|生图|画|做|创作|补齐|补充|写|设计|整理)\s*(?:[0-9]+\s*张\s*)?/i
const negative = /(?:先?别|先?不要|先?不用|暂不|无需|不需要|不必)\s*/
const generic = /资产(?:图片|图|素材)/

export function projectAssetRequest(message) {
  const text = message.trim().replace(/^(?:请|麻烦|帮我|给我|我想要|我要)\s*/g,'')
  if (/^(?:如何|怎么|怎样|什么|有哪些|可以吗|只(?:看|查|评审)|列出)/.test(text)) return null
  const clauses = text.split(/[，,。！？；;\n]+/).map(clause=>clause.trim())
  const authorized = clauses.filter(clause => {
    if (!clause || negative.test(clause) || /^(?:参考|沿用|使用|用|引用).{0,10}(?:已有|现有|原有|当前|人物设定|角色设定)/.test(clause)) return false
    if (/^(?:把|将).{0,70}(?:已(?:经)?生成|已有|现有|生成过).{0,60}(?:加入|导入|放入|存入|添加到)/.test(clause)) return false
    const cleaned = clause.replace(/(?:已(?:经)?|此前|刚才)生成|生成过|人物设计|角色设计|场景设计|环境设计/g,'')
    return create.test(cleaned) && [castPattern,scenePattern,generic].some(pattern=>pattern.test(clause))
  }).join('，')
  if (!authorized) return null
  const cast = castPattern.test(authorized)
  const scenes = scenePattern.test(authorized)
  if (/第\s*[\d一二三四五六七八九十]+\s*镜/.test(text) && /分镜图|视频/.test(text) && !/先|资产/.test(authorized)) return null
  const onlyText = /只(?:要|写|整理|做).{0,8}(?:文字|文档)|(?:不要|不用|先别|暂不)\s*(?:生成|画|做)?\s*(?:任何)?(?:图片|图|生图)/.test(text)
  const count = Number(/([1-9]\d?)\s*张/.exec(authorized)?.[1]) || 4
  return { cast:cast || !scenes, scenes:scenes || !cast, images:imagePattern.test(authorized) && !onlyText, count }
}
