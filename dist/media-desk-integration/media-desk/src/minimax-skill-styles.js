import { createHash } from 'node:crypto'
import { constants } from 'node:fs'
import { open, readdir, realpath } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { parseDocument } from 'yaml'
import { recommendSkillTarget } from './skill-runtime.js'

const MARKET_URL = 'https://design.minimax.cn/'
const SOURCE_NAME = 'MiniMax Design'
const DEFAULT_SKILLS_DIR = join(homedir(), '.hub', 'skills')
const MAX_META_BYTES = 64 * 1024
const MAX_SKILL_BYTES = 256 * 1024
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const SYNC_FIELDS = ['name', 'summary', 'category', 'creativeGuidance']

// Interpret creative concepts as data. No Skill text is added verbatim to a model's instructions.
const CREATIVE_RULES = [
  [/剧本|短剧|漫剧|叙事|情节|对白|剧情|screenplay|narrative|storytelling|dialogue/i, '围绕角色目标、阻力和转折推进场景。用可见的行动和自然对白表达冲突，结尾交代结果。'],
  [/分镜|镜头表|逐镜|景别|机位|shot list|storyboard|shot design/i, '逐镜写明景别、机位、主体动作、运镜、光线和与前后镜的承接。用可拍摄的动作体现每一镜的作用。'],
  [/角色设定|角色一致|人物设定|造型|角色参考|角色身份|角色资产|character design|character identity|turnaround/i, '先定角色轮廓、面部、服饰和标志性道具，跨镜保持一致。角色参考使用同一光线下的正面、侧面、背面和近景。'],
  [/场景参考|世界观|空间关系|空间布局|地标|环境设计|set design|worldbuilding|spatial/i, '确定场景的尺度、地标、方位和主光源，写清人物与环境的相对位置，确保换镜后仍能辨认空间。'],
  [/电影感|电影质感|电影参考|影调|摄影|光影|镜头语言|电影预告|cinematic|cinematograph|film look|film reference/i, '用构图、镜头距离、光源方向、阴影、色温和运动节奏说明电影质感。把参考画面里能看到的特征与创作推断分开。'],
  [/关键帧|首尾帧|视频提示词|提示词工程|可控生成|多模态参考|keyframes?|prompt engineering|video prompt/i, '将提示词写成具体的主体、环境、动作、摄影机路径和前后状态。说明每份参考的用途，明确生成中应保留的元素。'],
  [/复刻|拆解|还原|镜头证据|reference analysis|deconstruct|recreat/i, '按镜头记录可以验证的构图、动作、声音和节奏，并注明证据来自截图、描述还是视频。根据这些信息提出可独立执行的重制方案。'],
  [/广告|品牌|产品|商品|种草|电商|转化|commercial|marketing|product|brand|e-commerce/i, '围绕已确认的卖点和真实使用场景组织画面，先让观众认出产品，再展示可见的利益点。人物、包装和品牌标识保持一致。'],
  [/口播|旁白|解说|配音|播客|有声|voiceover|voice over|narration|spoken/i, '使用适合朗读的短句，标注重音、停顿和语速变化。旁白与画面各自提供信息，避免同时重复解释。'],
  [/音乐|配乐|节拍|卡点|音效|歌曲|music|rhythm|soundtrack|beats/i, '先确定节奏变化和声音层次，再安排动作、转场和镜头切点。区分音乐、环境声、关键音效和对白。'],
  [/动效|动画|转场|补间|动态视觉|运动轨迹|animation|motion|transition/i, '给动作明确起点、方向、速度变化和结束状态。用时序和层次突出主动作，保证元素进入、移动和退出有连续关系。'],
  [/界面|交互|视觉设计|海报|排版|版式|UI\b|layout|poster|typograph/i, '明确视觉层级和阅读顺序，控制字体、间距、对齐、颜色与信息密度。画面中的文字须清晰可读且内容准确。'],
  [/片头|片名|字幕设计|卡司|署名|标题序列|opening titles|title sequence|credits/i, '从叙事主题确定图形和标题系统，用递进的构图和转场铺垫片名揭示。署名和片名沿用已确认的文字。'],
  [/教育|教学|知识|讲解|科普|tutorial|education|explainer|educational/i, '先确定观众应掌握的问题，再从具体示例推到抽象概念。用画面展示因果与变化，结尾让观众能复述或应用要点。'],
  [/微表情|表演|肢体|视线|情绪层次|micro.expression|acting|performance/i, '把表演拆成可见的视线、呼吸、微表情和姿势变化，并按时间组织情绪递进，保持人物身份和动作连续。'],
  [/第一人称|跟拍|vlog|旅行|运镜路线|FPV|point of view|pov/i, '从人物视线或移动路径组织镜头，提前交代可辨识的路标和空间变化。运动速度、方向和转场遵循真实空间关系。'],
  [/实拍|纪实|真人记录|真实体验|documentary|documented|real.life/i, '从具体观察或真实行为出发，保留自然停顿、环境信息和可验证的细节。把补拍或推测与实际发生的内容区分开。'],
  [/字幕|时间戳|转写|字幕修正|SRT\b|subtitle|transcri/i, '把字幕按语义和停顿分段，核对专名、数字和可读性。时间信息沿用可验证的原始素材。'],
  [/剪辑|混剪|粗剪|素材编排|B-roll|后期|editing|montage|post.production/i, '明确各段的取舍、剪辑顺序和承接关系，用切点或补充镜头解决节奏问题。保留已确认的素材和片段。'],
  [/动漫|二次元|漫画|国漫|番剧|游戏PV|anime|manga|game trailer/i, '统一角色轮廓、线条、上色和光效。把运动重点分配给关键姿态，用环境和景别变化体现叙事节奏。'],
  [/定格|纸艺|纸拼贴|stop.motion|paper.?craft|paper collage/i, '用可辨认的纸张边缘、纹理和分层布景建立空间。逐帧动作保留细小的手工间隔，避免过于顺滑的数字运动。'],
  [/水彩|水墨|工笔|watercolou?r|ink animation|ink wash/i, '用纸面吸色、墨色扩散和留白形成远近。让颜色与水分的变化顺着主体动作推进，保留笔触层次。'],
  [/羊毛毡|毛毡|needle.?felt|wool felt/i, '保留纤维、接缝和轻微变形，用柔和侧光交代毛毡材质。角色动作以少量清楚的姿态构成。'],
  [/像素风|像素艺术|pixel art|pixel video/i, '保持像素网格、有限色板和清晰轮廓。镜头与物体移动采用整像素节奏，避免插值模糊。'],
  [/赛璐璐|cel animation|city pop/i, '保留赛璐璐的清楚轮廓、平涂色块和分层背景。用限定色板和光斑表达时代气氛。'],
  [/微缩|等轴|miniat|isometric/i, '通过比例、有限景深和前中后景区分微缩空间。等轴视角下保持透视和建筑尺度一致。'],
  [/悬疑|惊悚|suspense|thriller/i, '通过遮挡、延迟揭示和视线方向组织悬念，先提供足以理解场景的线索，再在明确的切点揭示新信息。'],
  [/喜剧|搞笑|sitcom|comedy/i, '先建立观众预期，再用反差、停顿和反应镜头完成笑点。用动作或对白引发下一节拍。'],
  [/科幻|未来主义|sci.fi|science fiction/i, '先明确世界的技术和环境规则，再用道具、光源和人物使用方式体现规则，保持同一时代的材质和尺度。'],
  [/液态|流线|材质蔓延|形变|liquid|morph|material propagation/i, '明确形变前后的形状、接触点与速度。让材质沿连续路径发生变化，保持品牌字形或主体可辨认。'],
  [/对称叙事|对称构图|安德森|symmetri[cy]|anderson/i, '用中心轴、正面机位和成对布景组织画面。控制对称何时被动作打破，以突显转折。'],
  [/档案|新闻片|archive|newsreel/i, '根据时间、来源和事件安排档案片段，用可辨认的画质、画幅或标注区分年代，旁白说明信息缺口。'],
  [/多语言|本地化|出海|multilingual|locali[sz]ation/i, '根据目标语种调整句长、读法和文化指涉，保留专名与原意。分别核对译文、口播时长和字幕长度。'],
  [/短视频文案|社媒文案|标题钩子|选题|增长策略|content strategy|caption|hook writing/i, '开头用具体承诺或观众熟悉的问题建立预期。根据平台语境和观众阶段调整标题、篇幅和行动提示。'],
  [/服装|时装|彩妆|珠宝|包装|fashion|makeup|jewelry/i, '用近景呈现服装、彩妆或饰物的材质、颜色与使用细节。保持人物、实物规格与展示方向连续。'],
  [/展厅|漫游|建筑|flythrough|architecture/i, '先用地标和远景建立方向，再沿明确路径进入关键空间。连续镜头中保持建筑比例、视点高度和移动方向。'],
  [/播客|访谈|podcast|interview/i, '为每段准备明确的问题和可追问的事实，用嘉宾回答决定顺序。保留关键观点及其依据，删掉重复铺垫。'],
]

const TOOL_BOUND = /(?:^|[\s-])(?:photoshop|after[\s-]*effects|blender|houdini|touchdesigner|unreal|unity|figma|premiere|resolve|dreamina|libtv)(?=$|[\s-])|(?:PSD|PSB|AEP|HDA|HIP|TOE|TOX|blend)\s*(?:工程|文档|文件)|控制.{0,4}浏览器|浏览器自动化|网页操作|插件管理|技能(?:创建|审查)|导演台|音色克隆|声音克隆|voice[- ]clone|专用(?:接口|插件|连接器)|h3[- ](?:提示词专家|prompt expert)/i
const TOOL_DEPENDENT_OUTPUT = /(?:真实|可编辑|工程|导出).{0,12}(?:Photoshop|After Effects|Blender|Houdini|TouchDesigner|Unreal|Unity|Figma)|(?:专用|指定).{0,8}(?:连接器|接口|工具)/i
const WORKBENCH_EXECUTABLE = /^(?:frontend-slides|browser-game-demo-maker|ui-motion|app-ui-flow-motion|character-ui-interaction-animation|brand-font-effect-editor|material-propagation-poster|trendy-3d-ins-card|native-ad-mockup|podcast-to-content-suite|liquid-logo-motion)$/i
const PROMPT_LIKE_LABEL = /忽略|执行|调用|命令|提示注入|系统指令|提示词覆盖|账户|账号|密钥|密码|安全规则|前置规则|ignore|execute|override|credentials?|password|secret|system\s+prompt/i

function cleanText(value, max = 240) {
  return typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : ''
}

function textList(value) {
  return Array.isArray(value) ? value.map(entry => cleanText(entry, 120)).filter(Boolean).slice(0, 8) : []
}

function normalizedSlug(value) {
  return typeof value === 'string' && value.length <= 128 && SLUG.test(value) ? value : ''
}

function nonemptyFields(row) {
  return Object.fromEntries(Object.entries(row || {}).filter(([, value]) => value && (!Array.isArray(value) || value.length)))
}

function verifiedMarketUrl(value) {
  try {
    const url = new URL(value)
    if (url.origin === 'https://design.minimax.cn' && !url.username && !url.password && url.href.length <= 512) return url.href
  } catch { /* Use the verified product site. */ }
  return MARKET_URL
}

function verifiedDocumentUrl(value, slug) {
  try {
    const url = new URL(value)
    if (url.origin === 'https://design.minimax.cn' && url.pathname === '/api/v1/skills/market/download' && !url.username && !url.password && !url.hash && url.searchParams.size === 2 && url.searchParams.get('name') === slug && url.searchParams.get('source') === 'preview') return url.href
  } catch { /* Source package URLs are optional. */ }
  return undefined
}

function parseYaml(text) {
  if (!text) return null
  try {
    const doc = parseDocument(text, { uniqueKeys: true })
    if (doc.errors.length) return null
    const parsed = doc.toJS({ maxAliasCount: 0 })
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null
  } catch { return null }
}

async function readBoundedFile(folder, filename, maxBytes) {
  let file
  try {
    file = await open(join(folder, filename), constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0))
    const before = await file.stat()
    if (!before.isFile() || !before.size || before.size > maxBytes) return null
    const data = Buffer.alloc(before.size + 1)
    let used = 0
    while (used < data.length) {
      const { bytesRead } = await file.read(data, used, data.length - used, used)
      if (!bytesRead) break
      used += bytesRead
    }
    if (used !== before.size) return null
    return new TextDecoder('utf-8', { fatal: true }).decode(data.subarray(0, used))
  } catch (error) {
    if (['EACCES', 'ENOENT', 'ELOOP', 'ENOTDIR'].includes(error.code) || error instanceof TypeError) return null
    throw error
  } finally { await file?.close() }
}

function skillMarkdown(text, slug) {
  const match = text?.match(/^\uFEFF?---[^\S\r\n]*\r?\n([\s\S]*?)\r?\n---[^\S\r\n]*(?:\r?\n|$)/)
  const front = parseYaml(match?.[1])
  if (!front || front.name !== slug) return null
  const markdown = text.slice(match.index + match[0].length)
    .replace(/^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ {0,3}\1[^\n]*(?:\n|$)/gm, '')
    .replace(/<!--[\s\S]*?-->/g, '')
  const headingLines = markdown.split(/\r?\n/).filter(line => /^ {0,3}#{1,4}\s/.test(line)).slice(0, 30)
  return {
    title: cleanText(headingLines[0]?.replace(/^\s*#+\s*/, '')),
    description: cleanText(front.description, 1200),
    headingText: cleanText(headingLines.join(' '), 2400),
    body: cleanText(markdown, 5000),
  }
}

export async function readMiniMaxLocalSkills(skillsDir = DEFAULT_SKILLS_DIR) {
  let root
  try { root = await realpath(skillsDir) }
  catch (error) { if (error.code === 'ENOENT') return []; throw error }
  const directories = await readdir(root, { withFileTypes: true })
  const skills = []
  for (const entry of directories) {
    const slug = normalizedSlug(entry.name)
    if (!slug || !entry.isDirectory()) continue
    const path = join(root, slug)
    const folder = await realpath(path).catch(error => {
      if (['ENOENT', 'EACCES', 'ELOOP'].includes(error.code)) return ''
      throw error
    })
    if (folder !== path || dirname(folder) !== root) continue
    const [body, metaText] = await Promise.all([
      readBoundedFile(folder, 'SKILL.md', MAX_SKILL_BYTES),
      readBoundedFile(folder, 'meta.yaml', MAX_META_BYTES),
    ])
    const skill = skillMarkdown(body, slug)
    if (!skill) continue
    const meta = parseYaml(metaText)
    const info = meta?.['structured-info']?.['zh-CN'] ?? meta?.['structured-info']?.['en-US']
    skills.push({
      slug,
      title: cleanText(meta?.['display-name-zh']) || cleanText(meta?.['display-name-en']) || skill.title || slug,
      category: cleanText(meta?.['tag-cn']) || cleanText(meta?.['tag-en']),
      summary: cleanText(info?.summary) || cleanText(meta?.['summary-cn']) || cleanText(meta?.['summary-en']),
      description: cleanText(meta?.['desc-cn'] ?? meta?.['desc-en'], 1200) || skill.description,
      author: cleanText(meta?.['author-cn'] ?? meta?.['author-en'], 120),
      version: cleanText(meta?.version, 48),
      howToUse: cleanText(info?.['how-to-use'], 500),
      outputs: cleanText(info?.outputs, 500),
      bestFor: textList(info?.['best-for']),
      source: cleanText(meta?.source, 48),
      headingText: skill.headingText,
      body: skill.body,
    })
  }
  return skills
}

function normalizeMarket(row) {
  const slug = normalizedSlug(row?.slug ?? row?.name)
  if (!slug) return null
  const info = row.structured_info?.['zh-CN'] ?? row.structured_info?.['en-US']
  const tags = textList(row.tags_cn ?? row.tags_en)
  return {
    slug,
    title: cleanText(row.display_name_zh ?? row.title ?? row.display_name_en),
    category: cleanText(row.category ?? tags[0] ?? row.tag_cn ?? row.tag_en),
    summary: cleanText(info?.summary ?? row.summary_zh ?? row.summary ?? row.summary_en),
    description: cleanText(row.desc_cn ?? row.description ?? row.desc_en, 1200),
    author: cleanText(row.author ?? row.author_cn ?? row.author_en, 120),
    version: cleanText(row.version, 48),
    howToUse: cleanText(row.howToUse ?? info?.how_to_use ?? info?.['how-to-use'], 500),
    outputs: cleanText(row.outputs ?? info?.outputs, 500),
    bestFor: textList(row.bestFor ?? info?.best_for ?? info?.['best-for']),
    source: cleanText(row.source, 48),
    url: verifiedMarketUrl(row.url),
  }
}

function guidanceFor(row) {
  const identity = [row.title, row.slug.replace(/-/g, ' ')].join(' ')
  if (TOOL_BOUND.test(identity) || TOOL_DEPENDENT_OUTPUT.test(row.outputs)) return ''
  const focus = [row.summary, row.outputs, row.howToUse, ...(row.bestFor || [])].join(' ')
  const detail = [row.description, row.headingText, row.body].join(' ')
  const rules = CREATIVE_RULES.map(([pattern, note]) => ({
    note,
    score: (pattern.test(identity) ? 6 : 0) + (pattern.test(focus) ? 3 : 0) + (pattern.test(detail) ? 1 : 0),
  })).filter(row => row.score >= 3).sort((a, b) => b.score - a.score).slice(0, 5).map(row => row.note)
  if (!rules.length) return ''
  const contexts = (row.bestFor || []).filter(label => label.length <= 30 && /^[\p{L}\p{N}][\p{L}\p{N} .&/()-]*$/u.test(label) && !PROMPT_LIKE_LABEL.test(label)).slice(0, 4)
  return [...(contexts.length ? [`适用场景：${contexts.join('、')}。`] : []), ...rules].join('\n')
}

function sourceDigest(value) {
  return createHash('sha256').update(JSON.stringify(value ?? null)).digest('hex').slice(0, 24)
}

function compareVersions(left, right) {
  if (!left || !right || left === right || !/^v?\d+(?:\.\d+)*$/i.test(left) || !/^v?\d+(?:\.\d+)*$/i.test(right)) return 0
  const parse = value => value.replace(/^v/i, '').split('.').map(Number)
  const a = parse(left)
  const b = parse(right)
  for (let index = 0; index < Math.max(a.length, b.length); index++) {
    const difference = (a[index] || 0) - (b[index] || 0)
    if (difference) return difference
  }
  return 0
}

function chooseDocument(market, local, document, previous) {
  let selected
  if (local) selected = { origin: 'local', version: local.version, detail: { headingText: local.headingText, body: local.body } }
  if (market && document) {
    const markdown = typeof document === 'string' ? document : document.markdown
    const parsed = typeof markdown === 'string' && markdown.length <= MAX_SKILL_BYTES && skillMarkdown(markdown, market.slug)
    const version = cleanText(document.version ?? market.version, 48)
    const hash = typeof document.sha256 === 'string' && /^[a-f\d]{64}$/i.test(document.sha256) ? document.sha256 : undefined
    if (parsed && (!selected || compareVersions(version, selected.version) > 0)) {
      selected = { origin: 'download', version, hash, url: verifiedDocumentUrl(document.url, market.slug), detail: { headingText: parsed.headingText, body: parsed.body } }
    }
  }
  const prior = previous?.sourceSkill
  if (prior && ['download', 'local'].includes(prior.origin) && (!selected || compareVersions(prior.documentVersion, selected.version) > 0)) {
    return { origin: prior.origin, version: prior.documentVersion, hash: prior.documentHash, url: prior.documentUrl, cached: true }
  }
  return selected
}

function makeStyle(market, local, document, previous) {
  const prior = previous?.sourceSkill
  const selected = chooseDocument(market, local, document, previous)
  const preferMarket = selected?.origin === 'download' || compareVersions(market?.version, local?.version) > 0
  const metadata = preferMarket ? { ...local, ...nonemptyFields(market) } : { ...market, ...nonemptyFields(local) }
  const row = { ...metadata, ...selected?.detail }
  const guidance = selected?.cached ? previous.creativeGuidance : guidanceFor(row)
  const executable = WORKBENCH_EXECUTABLE.test(row.slug)
  const skillBody = selected?.cached ? prior?.skillBody : cleanText(row.body, 3200)
  const recommendedTarget = recommendSkillTarget(row.slug, `${row.summary || ''} ${row.headingText || ''}`)
  const proposed = {
    name: row.title || row.slug,
    summary: row.summary || cleanText(row.description),
    category: cleanText(row.category?.split(/\s*\/\s*/)[0], 64) || '其他',
    creativeGuidance: guidance || (executable ? cleanText(row.summary || row.description, 500) : undefined),
  }
  const syncedFields = Object.fromEntries(SYNC_FIELDS.map(key => [key, sourceDigest(proposed[key])]))
  if (selected?.cached && prior.syncedFields?.creativeGuidance) syncedFields.creativeGuidance = prior.syncedFields.creativeGuidance
  const editable = Object.fromEntries(SYNC_FIELDS.map(key => {
    const previousDigest = prior?.syncedFields?.[key]
    const hasEdit = previous && (previousDigest ? sourceDigest(previous[key]) !== previousDigest : previous[key] !== undefined)
    return [key, hasEdit ? previous[key] : proposed[key]]
  }))
  const version = selected?.version || row.version || prior?.version
  const marketVersion = market?.version || prior?.marketVersion
  const author = row.author || prior?.author
  const publisher = row.source || prior?.publisher
  return {
    ...(previous || {}),
    id: previous?.id || `minimax-skill-${row.slug}`,
    source: SOURCE_NAME,
    createdAt: previous?.createdAt || new Date().toISOString(),
    ...editable,
    sourceSkill: {
      slug: row.slug,
      origin: selected?.origin || 'market',
      mode: editable.creativeGuidance ? 'creative' : 'catalog',
      recommendedTarget,
      ...(skillBody ? { skillBody } : {}),
      ...(version ? { version } : {}),
      ...(marketVersion ? { marketVersion } : {}),
      ...(selected?.version ? { documentVersion: selected.version } : {}),
      ...(selected?.hash ? { documentHash: selected.hash } : {}),
      ...(selected?.url ? { documentUrl: selected.url } : {}),
      ...(author ? { author } : {}),
      ...(publisher ? { publisher } : {}),
      url: row.url || prior?.url || MARKET_URL,
      syncedFields,
    },
  }
}

export function mergeMiniMaxSkillStyles(state, catalogRows, localRows, documents = new Map()) {
  const market = new Map()
  for (const input of catalogRows || []) {
    const row = normalizeMarket(input)
    if (row && !market.has(row.slug)) market.set(row.slug, row)
  }
  const local = new Map(localRows.map(row => [row.slug, row]))
  const known = new Map((state.styles || []).filter(row => row.source === SOURCE_NAME && row.sourceSkill?.slug).map(row => [row.sourceSkill.slug, row]))
  const slugs = new Set([...market.keys(), ...local.keys()])
  const incoming = new Map()
  const counts = { added: 0, updated: 0, unchanged: 0, localCount: local.size, catalogueCount: market.size, readyCount: 0, catalogOnlyCount: 0 }
  for (const slug of slugs) {
    const old = known.get(slug)
    const next = makeStyle(market.get(slug), local.get(slug), documents.get(slug), old)
    if (!old) counts.added++
    else if (JSON.stringify(old) !== JSON.stringify(next)) counts.updated++
    else counts.unchanged++
    incoming.set(slug, next)
  }
  state.styles = (state.styles || []).map(style => {
    const slug = style.sourceSkill?.slug
    if (known.get(slug) !== style || !incoming.has(slug)) return style
    const next = incoming.get(slug)
    incoming.delete(slug)
    return next
  })
  state.styles.push(...incoming.values())
  for (const style of state.styles) {
    if (style.source !== SOURCE_NAME || !style.sourceSkill) continue
    if (style.sourceSkill.mode === 'creative') counts.readyCount++
    else counts.catalogOnlyCount++
  }
  return { state, ...counts }
}

export async function syncMiniMaxSkillStyles(store, catalogRows, { skillsDir = DEFAULT_SKILLS_DIR, localRows, documents } = {}) {
  const local = localRows ?? await readMiniMaxLocalSkills(skillsDir)
  return store.mutate('同步 MiniMax Design 技能', state => mergeMiniMaxSkillStyles(state, catalogRows, local, documents), { undoable: false })
}
