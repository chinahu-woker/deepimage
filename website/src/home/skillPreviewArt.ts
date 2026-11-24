// Illustrations for the corresponding bundled skill concepts. Published CMS
// artwork always takes precedence; other skills do not inherit unrelated art.
export const skillPreviews = [
  { slug: 'deepoperation-xiaohongshu', title: '小红书图文创作', summary: '从选题、文案到配图，让灵感成为一篇完整笔记。', image: '/art/skill-social.webp' },
  { slug: 'deepoperation-douyin', title: '抖音内容创作', summary: '整理视频或图文创意，为下一次表达做好准备。', image: '/art/skill-video.webp' },
  { slug: 'deepoperation-visual', title: '图片与视频生成', summary: '把文字里的想象，变成看得见的画面。', image: '/art/skill-visual.webp' },
  { slug: 'deepoperation-content-plan', title: '内容策划', summary: '从一个想法出发，找到值得分享的方向。', image: '/art/skill-planning.webp' },
]

export const skillPreviewImage = (slug: string) => skillPreviews.find(skill => skill.slug === slug)?.image
