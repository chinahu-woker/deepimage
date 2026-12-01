const namePattern = /「([^」]+)」|“([^”]+)”|『([^』]+)』|"([^"]+)"/g
const extensions = /\.(?:mp4|m4v|mov|webm|mkv|avi|mpeg|mpg|3gp|png|jpe?g|gif|webp|avif|bmp|svg|heic)$/i
const unquote = value=>value.replace(namePattern,(_,a,b,c,d)=>a || b || c || d)
const bareTarget = /^(?:第\s*(?:\d+|[一二两三四五六七八九十]+)\s*(?:个)?(?:镜头?|段|片段)|(?:shot|clip)\s*#?\d+)$/i
const afterPreview = /[，,；;]\s*(?:(?:等我|等用户)确认(?:后)?|确认后)\s*再\s*(?:应用|保存)(?:到(?:剪辑稿|时间线))?[。！!]*$/
const help = {reply:'请指定素材库里的文件名和时间线位置。可以说「把素材库里的『介绍.mp4』和『结尾.mp4』拼到片尾」「在第2镜之前插入『空镜.mp4』」或「把第1镜画面换成『产品.mp4』」。'}
const splitVerb = '(?:切开|切一刀|分割(?:成(?:两|三|四|多|[2-9])段)?|拆成(?:两|三|四|多|[2-9])段)'
const splitHelp = {reply:'请指定一个片段和切点。例如「把第2镜在片段第1.5秒和第3秒切开」，或「在时间线第8秒切开『产品特写』」。'}
const splitSignal = new RegExp(`(?:^(?:(?:请|帮我|先)\\s*)*${splitVerb}|(?:秒\\s*(?:处)?|第[^。！？]{0,12}(?:镜|片段)|〈文字〉)\\s*${splitVerb}\\s*(?=$|[，,；;。！？!？?])|在时间线[^。！？]{0,120}秒\\s*(?:处)?\\s*${splitVerb})`)

function splitRequest(message,command,snapshot,resolveClip) {
  if (!splitSignal.test(command)) return
  if (/^[\s请]*(?:怎么|如何|为什么|能否|能不能|是否|查看|如果|假如|别|不要|不用|无需|暂不)|[？?]|(?:不要|不需要|不必|先别|不要再).{0,24}(?:切开|切一刀|分割|拆成)/.test(command)) return splitHelp
  const text = message.trim().replace(/[。！!]+$/,'').replace(afterPreview,'')
    .replace(/^(?:(?:请|帮我|先|预览一下)\s*)+/,'')
    .replace(/[，,；;]\s*(?:保留原声(?:和字幕)?|保留字幕|(?:原声(?:和字幕)?|字幕|其他镜头)(?:保持不变|照旧))$/,'')
  const quotes = []
  const masked = text.replace(namePattern,(_,a,b,c,d)=>`\u0001${quotes.push(a || b || c || d) - 1}\u0002`)
  const named = new RegExp(`^(?:把|将)?\\s*(.+?)\\s*在\\s*(?:(时间线|片段)(?:内|上)?(?:的)?\\s*)?(.+?)\\s*${splitVerb}$`).exec(masked)
  const absolute = !named && new RegExp(`^在时间线(?:上)?(?:的)?\\s*(.+?)\\s*${splitVerb}\\s*(.+)$`).exec(masked)
  const inside = !named && !absolute && new RegExp(`^在\\s*(\\u0001\\d+\\u0002|${bareTarget.source.slice(1,-1)})(?:的)?\\s*(.+?)\\s*${splitVerb}$`,'i').exec(masked)
  if (!named && !absolute && !inside) return splitHelp
  const targetText = named ? named[1] : absolute ? absolute[2] : inside[1]
  const token = /^\u0001(\d+)\u0002$/.exec(targetText.trim())
  const target = token ? quotes[Number(token[1])] : targetText
  const timing = named ? named[3] : absolute ? absolute[1] : inside[2]
  const points = timing.split(/\s*(?:和|与|以及|、|，|,)\s*/).map(part=>{
    const match = /^\s*第?\s*(\d+(?:\.\d+)?|半)\s*秒\s*(?:处)?\s*$/.exec(part)
    return match?.[1] === '半' ? 0.5 : Number(match?.[1])
  })
  if (!target || points.length > 8 || points.some(point=>!Number.isFinite(point) || point < 0 || point > 86400) ||
      new Set(points).size !== points.length) return splitHelp
  const count = /(?:拆成|分割成)([两三四2-9])段/.exec(masked)?.[1]
  const parts = count && ({两:2,三:3,四:4}[count] || Number(count))
  if (parts && parts !== points.length + 1) return {reply:`分成 ${parts} 段需要 ${parts - 1} 个不同的切点，请核对切点。`}
  const id = clipName(target,snapshot,resolveClip).id
  return {edit:{op:'splitClip',id,clock:absolute || named?.[2] === '时间线' ? 'timeline' : 'clip',points}}
}

function filesIn(raw) {
  const source = raw.trim().replace(/^(?:(?:当前|这个|本)剪辑稿(?:的)?\s*)?(?:素材库(?:里面|里|中)?(?:的)?\s*)/,'')
    .replace(/(?:这[两三几]个(?:视频|片段|文件)|这[两三几]段(?:视频|片段)?|这段素材|作为素材)\s*$/,'').trim()
  const tokens = []
  const masked = source.replace(namePattern,(_,a,b,c,d)=>{
    tokens.push(a || b || c || d)
    return '\u0001' + (tokens.length - 1) + '\u0002'
  })
  const ordered = masked.split(/\s*(?:、|，|,|和|与|以及|然后|(?<=\s)and(?=\s))\s*/i)
    .map(part=>part.trim().replace(/^\u0001(\d+)\u0002$/,(_,i)=>tokens[Number(i)]))
  if (!ordered.length || ordered.length > 8 || ordered.some(name=>name !== name.trim() || name.length > 255 || !extensions.test(name) ||
    /[\/\\\u0000-\u001f]/.test(name))) return
  return ordered
}

function clipName(raw,snapshot,resolveClip) {
  if (snapshot.clipCount > snapshot.clips.length) throw new Error('当前序列片段较多，请在 FreeCut 中直接选择要编辑的片段。')
  const rawLabel = unquote(raw.trim())
  const text = raw.trim().replace(/(?:的)?(?:这个|这一)?(?:画面素材|视频素材|画面)\s*$/,'').trim()
  const byLabel = label=>snapshot.clips.filter(row=>(row.address === undefined ? row.name : row.address) === label)
  const exactName = byLabel(rawLabel)
  const exact = exactName.length ? exactName : byLabel(unquote(text))
  if (exact.length > 1) throw new Error('时间线有重名片段，请指定镜号或先区分片段名称。')
  const candidate = exact[0] || (bareTarget.test(text) ? resolveClip(text) : undefined)
  if (!candidate) throw new Error('请指定时间线里唯一的镜号、片段序号或完整名称。')
  if (candidate.locked || candidate.visible === false) throw new Error('该片段所在轨道已锁定或隐藏。')
  return candidate
}

export function clipEditRequest(message,command,snapshot,resolveClip) {
  const split = splitRequest(message,command,snapshot,resolveClip)
  if (split) return split
  const apparentEdit = /合并|拼接|拼到|拼起来|拼成|串联|拼在|插入|追加|加入|接在|接到|放到.*(?:片头|片尾|开头|结尾|时间线)|(?:片头|片尾|开头|结尾|末尾).*(?:添加|加上)|(?:删掉|删除|移除|移出)\s*(?:从时间线|画面|视频|片段|镜头|第|〈文字〉|时间线)|(?:第.*镜|片段|〈文字〉)\s*(?:从时间线)?(?:删掉|删除|移除|移出)|(?:替换|换成|更换|改用).*(?:素材库|〈文字〉|\.(?:mp4|mov|mkv|png|jpe?g|webm)|第.*镜)/i
  if (!apparentEdit.test(command) || /贴纸|\bsticker\b/i.test(command) ||
    !/素材库|镜头|片段|画面|视频|第.*镜|时间线|片头|片尾|\.(?:mp4|mov|png|webm)|〈文字〉/i.test(command)) return
  if (/^[\s请]*(?:怎么|如何|为什么|有没有|查看|展示|列出|说明|告诉|能否|能不能|是否|仅看|只看|如果|假如|假设)|[？?]|会怎样|不要|不需要|不必|(?:先)?别(?:再|先)?\s*(?:删|换|插|加|合并|拼|把|将)|暂不|无需|不想|不用|\b(?:how|what|do not|don.t|can you)\b/i.test(command)) {
    return help
  }
  const text = message.trim().replace(afterPreview,'').replace(/^(?:(?:请|帮我|先|直接)\s*)+/,'').replace(/[。！!.]+$/,'').trim()
  const keep = '(?:原声|声音|音频|字幕|配乐|其他片段|其他镜头|位置和时长)'
  const kept = `${keep}(?:\\s*(?:、|和|与|以及)\\s*${keep})*`
  const suffix = new RegExp(`[，,；;]\\s*(?:${kept}\\s*(?:保持原样|保持不变|照旧|保留|不动)|(?:保留|保持)\\s*${kept})\\s*$`)
  const retention = suffix.exec(text)?.[0]
  const instruction = retention ? text.slice(0,-retention.length) : text
  const editCommand = instruction.replace(namePattern,'〈文字〉')
  if (/转场|字幕|贴纸|画幅|滤镜|背景音乐|音量/.test(editCommand)) return
  if (/\b(?:https?|file):\/\//i.test(command)) return {reply:'请先把所需素材导入当前 FreeCut 素材库，再提供文件名。'}

  const replaceSource = /^(?:把|将)?\s*(.+?)\s*(?:替换为|替换成|改用|换成|更换为)\s*(.+)$/.exec(instruction)
    || /^(?:替换|更换)\s*(.+?)\s*(?:为|用)\s*(.+)$/.exec(instruction)
  if (replaceSource) {
    const source = replaceSource[2].replace(/(?:[，,]\s*)?(?:仅换画面|只换画面|保留(?:原声|字幕|配乐))\s*$/,'').trim()
    const start = /(?:[，,]\s*)?(?:从(?:素材)?\s*(\d+(?:\.\d+)?)\s*秒(?:处)?(?:开始)?(?:取用|取|开始)?|取用(?:素材)?\s*(\d+(?:\.\d+)?)\s*秒处)\s*$/.exec(source)
    const files = filesIn(start ? source.slice(0,start.index) : source)
    if (files?.length !== 1) return help
    const clip = clipName(replaceSource[1],snapshot,resolveClip)
    const sourceStart = start ? Number(start[1] ?? start[2]) : undefined
    if (sourceStart !== undefined && (!Number.isFinite(sourceStart) || sourceStart > 86400)) return {reply:'请选择有效的素材起点。'}
    return {files,edit:{op:'replaceClip',id:clip.id,...(sourceStart !== undefined && {sourceStart})}}
  }

  const removal = /^(?:(?:把|将)\s*(.+?)\s*(?:从时间线)?(?:删除|删掉|移除|移出时间线)|(?:从时间线)?(?:删除|删掉|移除)\s*(.+?))(?:(?:[，,]\s*)?(?:并|并且|然后|同时)\s*(前移补齐|补齐空隙|闭合空隙|关闭间隙|前移后续片段|让后续片段前移)|(?:[，,]\s*)?保留空隙)?$/.exec(instruction)
  if (removal) {
    if (retention && /原声|声音|音频|字幕|位置和时长/.test(retention)) {
      return {reply:'移除整段也会移除与画面关联的原声和字幕。请先在 FreeCut 解除关联，再移除画面。'}
    }
    if (removal[3] && retention && /其他/.test(retention)) return {reply:'补齐空隙需要移动后续片段。请选择补齐，或移除后保留空隙。'}
    const clip = clipName(removal[1] || removal[2],snapshot,resolveClip)
    return {edit:{op:'removeClip',id:clip.id,...(removal[3] && {closeGap:true})}}
  }

  const around = /^(?:在|往)\s*(.+?)\s*(?:的)?(之前|之后|前面|后面|前|后)\s*(?:插入|加入|追加)\s*(.+)$/.exec(instruction)
  const attach = /^(?:把|将)?\s*(.+?)\s*(?:按顺序\s*)?(?:插入到|加入到|接在|接到|拼在|拼到)\s*(.+?)\s*(之前|之后|前面|后面|前|后)$/.exec(instruction)
  const boundary = /^(?:在)?\s*(?:时间线(?:的)?)?(片头|片尾|开头|末尾|结尾)\s*(?:插入|加入|追加|添加|加上)\s*(.+)$/.exec(instruction)
  const atEnd = /^(?:把|将)?\s*(.+?)\s*(?:按顺序\s*)?(?:拼接到|拼到|合并到|追加到|接到|放到|加入到|插入到)\s*(?:时间线(?:的)?)?(片头|片尾|开头|末尾|结尾)$/.exec(instruction)
  const merge = /^(?:把|将)?\s*(.+?)\s*(?:按顺序\s*)?(?:拼起来|拼接起来|合并起来|合并成一条(?:视频)?|拼成一条(?:视频)?|按顺序(?:拼接|合并))$/.exec(instruction)
    || /^(?:拼接|合并|追加)\s*(.+)$/.exec(instruction)
  const name = around?.[3] ?? attach?.[1] ?? boundary?.[2] ?? atEnd?.[1] ?? merge?.[1]
  const files = name && filesIn(name)
  if (!files) return /素材库|插入|追加|片头|片尾|时间线/.test(command) ? help : undefined
  const relative = around?.[2] ?? attach?.[3]
  const placement = relative ? relative.includes('前') ? 'before' : 'after'
    : /片头|开头/.test(boundary?.[1] ?? atEnd?.[2] ?? '') ? 'start' : 'end'
  if (placement !== 'end' && retention) return {reply:'插到片头或镜头之间需要为新素材腾出时间。可改为拼到片尾，或确认允许后续片段顺移。'}
  const anchor = relative ? clipName(around?.[1] ?? attach?.[2],snapshot,resolveClip) : undefined
  return {files,edit:{op:'insertClips',placement,...(anchor && {anchorId:anchor.id})}}
}
