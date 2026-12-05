export const CREATIVE_SKILLS={
  advertisement:{label:'广告',guide:'读取产品、受众、卖点、品牌与投放渠道；产出创意方向、脚本、主视觉、分镜、字幕及剪辑草稿。每个卖点关联具体镜头。最终输出多尺寸广告与配套文案；先出可编辑方案，再逐项确认收费素材。'},
  drama:{label:'短剧',guide:'先读取 read_workbench_skill(drama)，依次保存剧本/分场、角色/场景/道具、分镜与分集时间线。记录连续性锚点和镜头版本；局部重做只新增版本，保留人工裁剪、字幕和音频关系。'},
  poster:{label:'营销海报',guide:'用 studio_document 创建 poster，文字、图片、形状和背景分别作为可编辑元素。按产品与品牌建立信息层级，禁止把整张海报合成一张不可编辑图片。检查文字溢出、边界与图片清晰度；导出 PNG/PDF，并保留文档。'},
  presentation:{label:'PPT',guide:'用 studio_document 创建 presentation。先规划大纲，再逐页生成结构化元素、主题与备注。每页有明确主旨，文字与图表保持可编辑；检查文字、元素边界和页面尺寸一致性。导出可编辑 PPTX 与 PDF。'},
  promotional:{label:'宣传视频',guide:'整理项目资料、产品截图/录屏，创作解说、分镜、字幕、音乐与剪辑草稿。优先复用已有素材；使用 studio_timeline 修改同一工程，先检查可播放预览再应用。成片及可编辑工程共同交付。'},
}

export const CREATIVE_SKILL_GUIDE=Object.entries(CREATIVE_SKILLS).map(([kind,skill]) => `${kind}（${skill.label}）：${skill.guide}`).join('\n')
