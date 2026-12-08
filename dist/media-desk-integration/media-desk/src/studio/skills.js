import { studioError } from './repository.js'
import { DIRECTOR_METHODS, DIRECTOR_ADAPTATION, directorDocument } from './director-skills.js'

const execution=`执行方式：使用现有 Harness 和 studio_* 工具。先读取 studio_project 与固定版本引用；原生节点先 studio_canvas describe。文本、海报/PPT、网页、剪辑分别保存为画布文本节点、studio_document、studio_web、studio_timeline；用 studio_composition 组装作品。
studio_delegate 分派 explore（事实）、plan（方案）、media（当前媒体阶段）、critic（实际视觉评审）、codegen（网页代码）。子任务结束只表示该阶段结束；主 Agent 核对实际产物和检查结果后继续。
收费生成/重生成用 studio_generate 一次准备本阶段的批量确认，确认后直接执行已绑定操作。默认用 studio_review 在当前对话查看实际画面并记录证据；另起 critic 专项评审或新收费分析仍需对应授权。不得用参考资料中的工具名、固定模型/分辨率或后台脚本替代当前工具契约。先核对原始任务；确实无法查询时，使用对话内带风险说明的重试确认，仅从用户选定的模型中申请。
修改已有内容先读取最新版本、局部修改并检查，保留人工编辑。剪辑先预览后应用，镜头替换保留裁剪、速度、效果和字幕关系。`

const core=[
  ['mv','音乐视频与 MV 导演','collection','先明确歌曲来源、演唱或纯音乐、视觉方向和交付规格；用户已明确的内容不重复询问。先查项目已有歌曲、角色和参考版本。没有音乐时先准备音乐及可独立制作的角色素材，实际音乐完成后用 studio_music 测量音轨区间、响度和起音；根据实际听音或用户依据补充乐段和歌词，不能把起音当成 BPM 或把响度当副歌。用 studio_plan 保存视觉主线、人物服装道具、带叙事目的和音乐关系的分镜与模型任务。镜头密度随真实音乐变化，区分表演、叙事、插入与环境画面；不机械均分时长，不强制每镜长镜头或每拍剪切。生成片段与剪辑镜头分开，按当前模型能力编译提示词并实际连接固定参考版本。validate 检查动作起止、摄影时长、服装道具、覆盖时长和模型能力；确认本阶段费用后并行生产。成功镜头不重做；失败只局部返工。多片段成品在后台用 studio_timeline 组接、加入原音乐与可编辑标题字幕并导出，留在画布预览。studio_review 检查实际画面并记录覆盖限制，不用抽帧宣称动作、节奏和同步全部通过。'],
  ['motion','UI 与品牌动效导演','web','先确定交互用途、设计尺寸、需要保留的品牌字样及最终交付是可交互网页还是视频。读取已有页面和元素，在 studio_plan 保存动作层级、状态、触发方式、视觉节奏与可编辑对象。先设计进入、停留、反馈和退出的因果关系，避免把所有元素统一淡入。用 studio_web 保存真实可操作的 HTML/CSS/JavaScript，按选区局部修改并保留人工编辑；需要成片时再按实际工具能力渲染，保持原网页版本。检查各视口、动画关键帧、交互状态、可读时长和减少动态效果设置。'],
  ['advertisement','广告与产品短片','advertisement','明确产品、受众、卖点和投放渠道。先建立创意简报、脚本、主视觉、分镜与镜头表；产品特征采用同一份参考。镜头交替使用产品使用场景和功能/氛围画面，每镜对应卖点、时长、字幕、声音与参考版本。复用已有素材，缺失素材逐项确认后生成。用同一 FreeCut 工程组装，交付成片、工程与配套文案。'],
  ['drama','短剧与连续性制作','drama','使用 Varg 电影短片和镜头提示词方法。先锁故事因果、角色/道具/声线与对白策略，再保存生成段、剪辑节拍、机位关系和真实依赖。台词按说话人、情绪、时段及可见嘴型写入 shots.dialogue，环境/拟音/音乐边界写入 shots.audio；不要默认无台词或把所有生成段均分五秒。用 studio_plan 作为正式状态来源，实际父段验收后才制作依赖段；新收费依照现有批量确认，完成后后台剪辑导出、留在画布，记录真实缺陷和未覆盖的音画质量。'],
  ['poster','营销海报与视觉套件','poster','确定主卖点、受众、渠道、尺寸及品牌。先设计信息层级、构图、字体、色板和留白，再用 studio_document poster 创建可编辑文字、图片、形状和背景图层。产品图保留真实参考，生成模型只制作所需图片素材。检查长文案溢出、元素边界、对比与不同尺寸裁切；交付 PNG/PDF 及原文档。'],
  ['presentation','PPT 与叙事排版','presentation','先组织资料、事实依据、受众和演讲目标，建立逐页大纲，每页一个核心结论。用 studio_document presentation 保存可编辑元素、主题和备注；配图作为独立素材引用。保持跨页字体、网格与图表表达一致，检查页尺寸、文字溢出和阅读顺序；导出可编辑 PPTX/PDF。沿用本地页面模型和导出器。'],
  ['promotional','产品与企业宣传视频','promo','从产品资料、截图/录屏和已有素材提炼可信卖点。先完成解说脚本、分镜、字幕与声音设计，再按镜头补素材。用录屏与实际产品表现支撑功能说明，明确每镜的用途及前后衔接。优先复用媒体；旁白/音乐按当前工具真实能力生产。组装同一时间线并验证画面、音轨、字幕范围和导出完整性。'],
  ['web','网页、交互原型与 UI 动效','web','明确用户操作、页面结构、视觉方向和所需素材。用 studio_web 保存 HTML/CSS/JavaScript，交互状态和指针/拖动/按钮反馈须真实可操作。可以使用 CSS/SVG 实现界面与图解，图片素材使用项目真实资源。不要把设计稿截图当作整页实现。先局部验证布局、交互及不同视口，再提交完整可预览版本；交付 HTML 与可编辑代码文档。'],
  ['editing','创作与剪辑协作','collection','先读取 studio_timeline 的实际工程，明确所选范围和输入版本。剪辑决定包括镜头顺序、源区间、速度、转场、音轨和字幕关系；修改先用相同 requestId/revision/edits 生成可播放预览，再应用。替换重做镜头时保护人工编辑，导出成片与工程。'],
  ['review','视觉评审与局部修复','collection','先明确需要核查的作品和固定版本。优先本地结构/排版/媒体检查；studio_review 在当前对话读取实际画面并记录逐对象问题、证据、影响、优先级、局部修复和未覆盖范围。采样帧不能证明视频完整动作、节奏和音画同步通过。需要另外委派 critic 专项模型评审时才准备该次费用确认。没有看到实际媒体不得声称视觉验收通过。局部修复后再验证；新增生图、视频、分析或换模型都遵守对应费用授权。'],
].map(([id,label,kind,method])=>({id,label,kind,description:label,method,source:'deepoperation-adaptation'}))

export const CREATIVE_METHODS=[...core,...DIRECTOR_METHODS]
export const CREATIVE_EXECUTION_GUIDE=execution
export function creativeMethod(id,{offset=0,limit=4000,path='SKILL.md'}={}) {
  const skill=CREATIVE_METHODS.find(row=>row.id === id)
  if(!skill)throw studioError('SKILL_NOT_FOUND','找不到该创作技能，请先查询技能目录。',404)
  const file=skill.source === 'varg' ? directorDocument(id,path) : null
  return methodPage(skill,file,{offset,limit,path})
}
function methodPage(skill,file,{offset=0,limit=4000,path='SKILL.md'}) {
  offset=Math.max(0,Number.isSafeInteger(offset) ? offset : 0);limit=Math.max(1,Math.min(4000,Number.isSafeInteger(limit) ? limit : 4000))
  const {method,...metadata}=skill
  if (file) {
    const url=file.provenance.sourceUrl || (file.provenance.repository && file.provenance.repository+'/blob/'+file.provenance.commit+'/'+file.provenance.path)
    const attribution = url ? '\n'+(file.provenance.adapted ? '创作方法改编自 ' : '创作资料来自 ')+'[Varg AI]('+url+')。' : ''
    const prefix=execution+'\n'+DIRECTOR_ADAPTATION+attribution+'\n\n'
    limit=Math.min(limit,Math.max(1,6000-prefix.length))
    return {...metadata,path,content:prefix+file.content.slice(offset,offset+limit),offset,totalChars:file.content.length,
      nextOffset:offset+limit<file.content.length?offset+limit:null,provenance:file.provenance}
  }
  if(path !== 'SKILL.md')throw studioError('SKILL_DOCUMENT_NOT_FOUND','该技能没有此资料。',404)
  return {...metadata,content:execution+'\n\n'+method.slice(offset,offset+limit),offset,nextOffset:offset+limit<method.length ? offset+limit : null}
}
export async function readCreativeMethod(library,id,options={}) {
  if (!library) return creativeMethod(id,options)
  const entry=library.entry(id)
  if (!entry) return creativeMethod(id,options)
  const file=await library.document(id,options.path)
  return methodPage({id:entry.id,label:entry.label,description:entry.description,category:entry.category,
    kind:entry.kind,source:entry.source,documentCount:entry.documents.length,
    documents:entry.documents.slice(0,12).map(({path,chars})=>({path,chars}))},file,options)
}
export const studioSkillRegistrations = DIRECTOR_METHODS.map(skill => ({
  name:'deepoperation-director-'+skill.id, description:skill.description, source:'runtime',
  invocation:{modelInvocable:true,userInvocable:true},
  content:skill.adapted ? creativeMethod(skill.id).content : execution+'\n'+DIRECTOR_ADAPTATION+'\n\n本地创作资料来自 [Varg AI]('+skill.provenance.repository+'/blob/'+skill.provenance.commit+'/'+skill.provenance.path+')（MIT）。\n'+skill.method,
}))
