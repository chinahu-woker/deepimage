export const STUDIO_SKILL_LABELS={
  'deepoperation-visual':'图片与视频生成',
  'deepoperation-create-mv':'音乐视频与 MV 导演',
  'deepoperation-create-motion':'UI 与品牌动效导演',
  'deepoperation-create-advertisement':'广告与产品短片',
  'deepoperation-create-drama':'短剧与连续性制作',
  'deepoperation-create-poster':'营销海报',
  'deepoperation-create-presentation':'PPT 创作',
  'deepoperation-create-promotional':'宣传视频',
  'deepoperation-create-web':'网页与 UI 动效',
  'deepoperation-create-editing':'创作与剪辑',
  'deepoperation-create-review':'视觉评审',
}

// Representative examples from the same bundled catalogue used in the style library.
export const studioSkillExamples = {
  'deepoperation-create-advertisement':'minimax-skill-minimalist-product-ad-generator',
  'deepoperation-create-drama':'minimax-skill-short-drama-production',
  'deepoperation-create-editing':'minimax-skill-video-segments',
  'deepoperation-create-poster':'minimax-skill-material-propagation-poster',
  'deepoperation-create-presentation':'minimax-skill-frontend-slides',
  'deepoperation-create-promotional':'minimax-skill-brand-promo-video-generator',
  'deepoperation-create-review':'minimax-skill-film-reference-prompt-writer',
  'deepoperation-create-web':'minimax-skill-app-ui-flow-motion',
}

export function isAuthoredCreativeSkill(name) {
  return typeof name === 'string' && /^creative-[a-f\d]{32}$/.test(name)
}

export function isProjectCreativeSkill(skill) {
  return Boolean(skill && (Object.hasOwn(STUDIO_SKILL_LABELS, skill.name) || (isAuthoredCreativeSkill(skill.name) && skill.label)))
}

export const WORKBENCH_EXECUTABLE = /^(?:frontend-slides|browser-game-demo-maker|ui-motion|app-ui-flow-motion|character-ui-interaction-animation|brand-font-effect-editor|material-propagation-poster|trendy-3d-ins-card|native-ad-mockup|podcast-to-content-suite|liquid-logo-motion)$/i

export function isCreativeStyleSkill(style) {
  const source = style?.sourceSkill
  // Early imports stored the creative method slug before the mode field existed.
  return source?.mode === 'creative' || (source?.mode == null && WORKBENCH_EXECUTABLE.test(source?.slug))
}
