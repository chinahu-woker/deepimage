import { studioSkillRegistrations } from '../media-desk/src/studio/skills.js'
// These skills use the host's native registry, so installing the bundle does
// not write into or replace the user's own skill directories.
const publishingRules = `
发布与账号规则：
- 只有用户明确要求发布或定时发布该内容时才调用发布工具；仅要求创作或保存时只保存草稿。
- 发布前查询对应平台的账号：使用用户指定的账号，只有一个账号时可使用该账号；多个账号不明确时先询问。账号标签不等于已登录。
- 定时发布使用带时区的未来时间；提醒用户定时任务需要 Harness 运行。
- 如果发布结果超时、不确定或只表示提交，不要声称发布成功，不要自动重试或创建重复草稿；请用户检查平台创作者中心。
- 工具不可用、媒体生成失败或缺少素材时，说明实际情况，不要编造结果、账号、文件路径或附件。`

export const presetSkills = [
  {
    name: 'deepoperation-xiaohongshu',
    description: '创作小红书图文笔记、生成配图并保存草稿；按用户要求发布或定时发布。',
    content: `# 小红书图文创作
根据用户的主题、受众和风格撰写标题、正文及相关话题，标题不超过 20 个中文字符（英文字符按半个计算）。主题不明确时先询问。
除非用户只需要纯文字或已提供合适图片，否则使用 generate_image 生成配图；不要用 SVG、浏览器或绘图代码代替生图。调用 save_xiaohongshu_draft 保存真实草稿，传入生成工具返回的 imageUrl 或原样 JSON 序列化的 attachment。
用户要求发布时，先用 list_xiaohongshu_accounts 确定账号，保存草稿时指定 accountId；然后用 publish_xiaohongshu_draft 发布或定时发布。
${publishingRules}`,
  },
  {
    name: 'deepoperation-douyin',
    description: '创作抖音图文或视频内容并保存草稿；按用户要求发布或定时发布。',
    content: `# 抖音内容创作
根据用户需求确定图文或视频，撰写标题、正文及相关话题；无法判断内容形式时询问。
用 list_douyin_accounts 选择对应账号；save_douyin_draft 需要实际 accountId。图文需要配图时使用用户提供的素材或 generate_image 返回的真实附件引用。视频使用用户提供的绝对本地文件路径，或生成任务返回的真实本地视频路径；仅有远程视频链接而没有本地文件时，不能伪造路径，请用户提供可用文件。
调用 save_douyin_draft 保存草稿。只有用户明确要求发布或定时发布时，使用返回的草稿 ID 调用 publish_douyin_draft。
${publishingRules}`,
  },
  {
    name: 'deepoperation-visual',
    description: '为内容创作生成图片、封面或视频，并查询视频生成进度。',
    content: `# 图片与视频生成
结合用户主题、用途及已有要求整理提示词，缺少关键内容时询问。生成图片或封面时使用 generate_image，默认服务商可省略；用户指定模型时先用 list_media_providers 查找实际 ID。不要用浏览器、SVG、canvas 或代码绘图替代，除非用户明确要求这种形式。
生成视频前，若画质或时长未明确，先用一个简短问题询问用户；用户表示无偏好或交给你决定时，根据用途选择模型支持的合理参数。先用 list_media_providers 选择真实的视频服务商 ID，再调用 generate_video；工具会持续轮询，明确拒绝或终态失败后自动切换同账号、同服务的备选模型，合计最多尝试 3 个模型；用户限定只能使用指定模型时传 allowFallback=false。查询暂时失败时继续查询原任务，不要重新生成。check_video_task 默认持续等待；只有用户仅询问当前状态时才传 wait=false。若返回 nextAction=check_video_task，继续用返回的 provider 和 taskId 等待同一任务，不要让用户反复催查或把仍在处理当作已完成。提交、处理中和完成是不同状态；只有实际成功后才说已完成。保留工具返回的真实附件、地址或文件路径，不要凭空构造。若用户希望保存为平台草稿，继续使用对应平台草稿工具。
生成失败或超时应如实说明；不要自动重复提交可能仍在处理的生成任务。`,
  },
  {
    name: 'deepoperation-content-plan',
    description: '根据目标受众、平台与主题策划选题、内容日历和图文或视频创作方案。',
    content: `# 内容策划
结合用户给出的业务、目标受众、平台、风格和时间范围制定可执行的选题与内容计划；关键条件缺失时简短询问，其他条件可注明合理假设。
针对小红书和抖音分别考虑图文或视频形式、标题方向、内容要点、配图或镜头建议及发布时间。明确哪些是建议，不要编造账号数据、平台效果或已经完成的草稿。
用户要求实际制作时调用对应生成和草稿工具；仅策划时不创建草稿或发布。发布或定时发布必须遵循以下规则。
${publishingRules}`,
  },
].map(skill => ({ ...skill, source: 'runtime', invocation: { modelInvocable: true, userInvocable: true } }))

export function registerPresetSkills(registry) {
  for (const skill of presetSkills) registry.register(skill)
  for (const skill of studioSkillRegistrations) registry.register(skill)
}
