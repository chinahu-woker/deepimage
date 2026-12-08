import catalogue from '../../creative-reference/varg/catalogue.js'

export const STUDIO_SKILL_LABELS={
  ...Object.fromEntries([...catalogue.upstream,...catalogue.templates].map(({id,label})=>['deepoperation-director-'+id,'Varg '+label])),
  'deepoperation-director-varg-cinematic':'Varg 电影短片导演',
  'deepoperation-director-varg-video-prompting':'Varg 视频镜头提示词',
  'deepoperation-director-varg-product-lock':'Varg 产品短片与品牌一致性',
  'deepoperation-director-varg-ugc-ad':'Varg 手机实拍感 UGC 广告',
  'deepoperation-director-varg-music-video':'Varg 音乐视频与歌词剪辑',
  'deepoperation-director-varg-image-to-video':'Varg 图片生成视频',
  'deepoperation-director-varg-video-editing':'Varg 剪辑与成片交付',
}

// Resolve older project and queued-turn bindings without repopulating the picker.
export const retiredStudioSkills = {
  'deepoperation-visual':'deepoperation-director-varg-video-prompting',
  'deepoperation-create-mv':'deepoperation-director-varg-music-video',
  'deepoperation-create-motion':null,
  'deepoperation-create-advertisement':'deepoperation-director-varg-product-lock',
  'deepoperation-create-drama':'deepoperation-director-varg-cinematic',
  'deepoperation-create-poster':null,
  'deepoperation-create-presentation':null,
  'deepoperation-create-promotional':'deepoperation-director-varg-product-lock',
  'deepoperation-create-web':null,
  'deepoperation-create-editing':'deepoperation-director-varg-video-editing',
  'deepoperation-create-review':null,
}

export function isAuthoredCreativeSkill(name) {
  return typeof name === 'string' && /^creative-[a-f\d]{32}$/.test(name)
}

export function directorSkillId(name) {
  if (typeof name !== 'string' || name.length > 128) return undefined
  return /^deepoperation-director-([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(name)?.[1]
}

export function isProjectCreativeSkill(skill) {
  return Boolean(skill && (Object.hasOwn(STUDIO_SKILL_LABELS, skill.name) || (isAuthoredCreativeSkill(skill.name) && skill.label)))
}

export const WORKBENCH_EXECUTABLE = /^(?:frontend-slides|browser-game-demo-maker|ui-motion|app-ui-flow-motion|character-ui-interaction-animation|brand-font-effect-editor|material-propagation-poster|trendy-3d-ins-card|native-ad-mockup|podcast-to-content-suite|liquid-logo-motion)$/i

export function isRetiredCreativeStyle(style) {
  return !style?.userCustomized && Boolean(style?.preset || /^(?:seed_style_|preset_|minimax-skill-)/.test(style?.id || '') ||
    style?.source === 'MiniMax Design' && style.sourceSkill)
}

export function isCreativeStyleSkill(style) {
  const source = style?.sourceSkill
  // Early imports stored the creative method slug before the mode field existed.
  return source?.mode === 'creative' || (source?.mode == null && WORKBENCH_EXECUTABLE.test(source?.slug))
}
