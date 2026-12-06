import { CINEMATIC_DIRECTION_GUIDE,CINEMATIC_REVIEW_GUIDE } from '../cinematic-direction.js'
const reads=new Set(['studio_project','studio_resource','studio_skill'])
export const CREATIVE_ROLES={
  explore:{label:'事实收集',guide:'只收集当前项目、节点、素材、引用版本、依赖与实际任务状态，注明缺失信息。不要作创意决策，不修改内容，不调用生成。'},
  plan:{label:'创意与脚本',guide:'根据已核实事实、用途和约束形成创意方向、脚本/分镜或逐页大纲。只列出会改变整体交付的关键缺失事实并给推荐选项。复杂制作在报告 creativePlan 中返回 studio_plan 格式的结构化方案：brief/bible/references/shots/segments/decisions/delivery；分镜写明目的、起止状态、动作、摄影、实际参考版本和验收条件。MV 使用已测量音乐，未完成音轨时只规划前置素材。summary 保留完整正文，不用泛泛总结代替脚本；不自行改画布。'},
  media:{label:'媒体制作',guide:'只执行指定的一个制作阶段。复用已成功素材与原任务编号；先读节点精确契约，再准备局部素材或生成确认。已提交不等于完成；需要新增收费时停止等待确认，不继续其他收费步骤。'},
  critic:{label:'视觉评审',guide:'只评审本次实际提供的画面与固定版本。说明观察范围，逐项报告证据、影响、优先级与局部修复建议；看不到的画面不能判为通过。视频采样帧不代表完整视频，网页首屏不代表交互验收。存在未解决问题时 status=needs_attention。不要改作品、补素材、重生成或切换模型。'},
  codegen:{label:'网页与交互制作',guide:'依据目标、用户约束及实际素材，用 studio_web 保存可运行的 HTML/CSS/JavaScript。布局、交互状态、动画与响应式需要真实实现；引用可用素材，保留原作品身份与人工编辑。遇到缺失素材返回具体需求，不编造 URL 或自行收费生成。'},
}

for(const role of ['plan','media'])CREATIVE_ROLES[role].guide+='\n'+CINEMATIC_DIRECTION_GUIDE
CREATIVE_ROLES.critic.guide+='\n'+CINEMATIC_REVIEW_GUIDE

// Role policy is checked at dispatch as well as used to mask the child catalog.
export function creativeRoleAllows(role,name,args={}) {
  if(name === 'structured_output')return true
  if(!Object.hasOwn(CREATIVE_ROLES,role))return false
  if(reads.has(name))return true
  if(name === 'studio_plan')return ['list','read','validate','progress','compile','capabilities'].includes(args.action)
  if(name === 'studio_review')return role === 'critic' && ['list','evidence','record'].includes(args.action)
  if(['studio_document','studio_composition','studio_timeline','studio_web'].includes(name) && ['list','read','status'].includes(args.action))return true
  if(name === 'studio_canvas') {
    if(['read','describe'].includes(args.action))return true
    if(args.action === 'native' && /^(?:get|find)/.test(args.name || ''))return true
    return role === 'media'
  }
  if(name === 'studio_inspect')return args.action !== 'repair' || role === 'media' || role === 'codegen'
  if(role === 'media')return ['studio_document','studio_composition','studio_generate','studio_wait_approval','studio_timeline','studio_motion','studio_workflow','studio_reference_video'].includes(name)
  return role === 'codegen' && name === 'studio_web'
}

export function creativeRoleToolNames(role) {
  const candidates=['studio_project','studio_resource','studio_skill','studio_plan','studio_review','studio_canvas','studio_document','studio_composition','studio_timeline','studio_web','studio_inspect','studio_generate','studio_wait_approval','studio_motion','studio_workflow','studio_reference_video']
  return candidates.filter(name=>creativeRoleAllows(role,name,{action:name === 'studio_review' ? 'evidence' : 'read'}))
}

export const CREATIVE_TEAM_GUIDE=`复杂创作可用 studio_delegate 把一个清晰阶段交给项目内的专业创作角色：explore 收集事实、plan 产出完整方案/正文、media 生产当前阶段、critic 检查实际画面、codegen 制作网页/UI。简单修改直接执行，不机械调用所有角色。先 studio_skill 按任务查询并读取创作方法。
传递明确目标、所需事实与 resourceId/versionId；独立阶段可并行，有依赖的阶段等实际产物后再继续。子 Agent 的报告与真实产物分别核对，正文无损保存，不以总结代替完整脚本。默认 studio_review 在当前对话核查实际画面，不另起收费评审；另行委派 critic 专项模型评审和其他新增收费仍需对应确认，子 Agent 不能扩大授权。
critic 报告按具体对象与证据给出问题和修复建议。主 Agent 结合 studio_inspect 的结构检查局部修复，再验证。没有实际画面证据时只说明未验证，不能宣布视觉通过。`
