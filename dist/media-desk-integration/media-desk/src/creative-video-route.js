import { referenceLimitError, videoReferenceLimits, referenceVideoBudget } from '../../src/reference-limits.js'
import { validateInputs, workflowQuote } from '../../src/comfyui.js'
import { VIDEO_PROMPT_LIMIT } from '../../src/h3-video-prompt.js'
import { isWanMixedVideo, isWanMediaVideo } from '../../src/video-pricing.js'
import { bindTurnMaterials } from './workflow-materials.js'
import { videoResolutionPixels } from './creative-quality.js'
import { namedShots } from './storyboard-editor.js'
import { continuityInstructions } from './creative-continuity.js'

const routeClause = new RegExp([
  String.raw`^(?:(?:请|帮我|把|将|让|给|然后|接着|现在|先|再|只|看看|看一下|查一下|并且|并)\s*)*`,
  String.raw`([第\d一二两三四五六七八九十个分镜头至到和与及、～~—–\-\s]+?)(?:的\s*(视频模型|生成模型|模型|工具|线路|工作流))?\s*`,
  String.raw`(取消|先别|不要|不必|不用|不|别|暂不|无需|只看|想知道|想了解|怎么|如何|能否|能不能|可不可以|可以)?\s*`,
  String.raw`(?:切换为|切换成|切到|改成|改为|换成|换为|设成|设为|改用|换用|选用|选择|使用|走|用|改回|恢复|还原|沿用|继承|跟随)\s*(.+)$`,
].join(''),'i')
const defaultRoute = /^(?:继续)?(?:自动(?:匹配|选择)|(?:本批|整批|批量|草案|方案|工作台)(?:的)?(?:默认)?(?:模型|线路|工具|工作流|设置|默认)|默认(?:的)?(?:模型|线路|工具|工作流|设置)?|跟随(?:整批|本批)|沿用(?:整批|本批))$/
const routeName = name => name.normalize('NFKC').toLowerCase().replace(/\s+/g,'')
const unquote = name => name.replace(/^[「『【“"]|[」』】”"]$/g,'').trim()
const invalidRoute = message => Object.assign(new Error(message),{status:400})
const readOnlyTurn = /^(?:请|帮我|先|暂时)?\s*(?:只|仅)\s*(?:看|查|了解|评审|检查)|^(?:请|先|暂时)*\s*(?:不要|别|暂不|不用)\s*(?:先|再)?(?:改(?:动|用|变)?|换|调整|切换|设置|选).{0,16}(?:模型|工作流|工具|线路)/
const leadingNegation = /^(?:请\s*)?(?:先|暂时)?(?:不要|别|暂不|不用)\s*(?=(?:把|将|给|让|第|分镜|镜头))/
const creativeDirection = /(?:^@|光圈|[远全中近]景|特写|作(?:首|尾)帧|镜头|运镜|机位|视角|收尾|开场|构图|口播|画面|对白|摄影|推镜|配乐|提示词)/

export function shotRouteInstructions(message,{names,scopeMixed = false} = {}) {
  const directives = []
  const readOnly = []
  const possible = []
  const spans = []
  const inspectOnly = readOnlyTurn.test(message.trim())
  const remainder = message.replace(/(?:「[^」]*」|『[^』]*』|【[^】]*】|“[^”]*”|"[^"]*"|[^，,。！？?!；;\n])+/g,(part,index)=>{
    const clause = part.trim()
    const command = clause.replace(leadingNegation,'')
    const found = routeClause.exec(command)
    if (!found) return part
    const [,scope,category,qualifier,value] = found
    const numbers = namedShots(scope)
    if (!numbers.length) return part
    const name = value.replace(/(?:来生成(?:视频)?|跑一遍|运行一下)(?:吧)?\s*$/,'')
      .replace(/(?:吗|是否合适|怎么样)\s*$/,'').trim()
    const kind = category && category !== '工具' ? category
      : name.replace(/「[^」]*」|『[^』]*』|【[^】]*】|“[^”]*”|"[^"]*"/g,'')
    const mode = /工作流|comfyui/i.test(kind) ? 'workflow' : /模型|线路/.test(kind) ? 'video' : undefined
    const automatic = defaultRoute.test(name)
    const mention = {numbers,mode,name:unquote(name),automatic}
    const known = names?.has(routeName(mention.name))
    const soft = !category && !mode && !automatic && !/(?:生成工具|的工具)$/.test(name) &&
      !/^[「『【“"]|^[a-z]+[a-z0-9./_-]*(?:\d|[./_-])/i.test(name)
    if (soft && !known && (!scopeMixed || creativeDirection.test(name))) {
      if (!creativeDirection.test(name)) possible.push(mention)
      return part
    }
    const onlyRead = inspectOnly || command !== clause || qualifier || /[？?]/.test(message.charAt(index + part.length)) ||
      /(?:吗|是否合适|怎么样)$/.test(value)
    const destination = onlyRead ? readOnly : directives
    destination.push(mention)
    spans.push([index,index + part.length])
    return ' '.repeat(part.length)
  })
  return {directives,readOnly,possible,remainder,inspectOnly,spans}
}

async function shotRouteCatalog(desk,kind) {
  const [video,workflows] = await Promise.all([
    kind !== 'workflow' ? desk.toonflow.listVideoModels() : [],
    kind !== 'video' ? desk.workflows.list().rows : [],
  ])
  return [...video.filter(row=>!row.unavailableReason).map(row=>({kind:'video',id:row.id,names:[row.label,row.model,...(row.aliases || [])]})),
    ...workflows.filter(row=>row.available && row.kind !== 'audio_sec_cost').map(row=>({kind:'workflow',id:row.id,names:[row.name]}))]
}

export async function readShotRouteInstructions(desk,message) {
  const continuity = continuityInstructions(message)
  const parsed = shotRouteInstructions(continuity.remainder)
  const withContinuity = parsed => ({...parsed,continuity:continuity.directives,spans:[...parsed.spans,...continuity.spans]})
  if (!parsed.possible.length) return withContinuity(parsed)
  const catalog = await shotRouteCatalog(desk)
  const names = new Set(catalog.flatMap(row=>[row.id,...row.names]).filter(name=>typeof name === 'string').map(routeName))
  const scopeMixed = parsed.directives.length > 0 || parsed.possible.some(row=>names.has(routeName(row.name)))
  return {...withContinuity(shotRouteInstructions(continuity.remainder,{names,scopeMixed})),catalog}
}

export async function resolveShotRoutes(desk,directives,shotCount,catalog) {
  if (!directives.length) return
  const kinds = new Set(directives.filter(directive=>!directive.automatic).map(row=>row.mode))
  const available = catalog || (kinds.size ? await shotRouteCatalog(desk,kinds.size === 1 ? [...kinds][0] : undefined) : [])
  const routes = {}
  for (const {numbers,name,mode,automatic} of directives) {
    if (numbers.some(number=>!Number.isSafeInteger(number) || number < 1 || shotCount != null && number > shotCount)) {
      throw invalidRoute('指定的镜号不在分镜草案中。')
    }
    let route = null
    if (!automatic) {
      const options = available.filter(row=>!mode || row.kind === mode)
      const exact = routeName(name)
      const plain = routeName(unquote(name.replace(/^(?:ComfyUI\s*工作流|视频模型|生成模型|模型|工作流|线路)\s*[:：]?\s*|\s*(?:视频模型|生成模型|模型|工作流|线路)$/gi,'')))
      const matches = key=>{
        const ids = options.filter(row=>routeName(row.id) === key)
        return ids.length ? ids : options.filter(row=>row.names.some(alias=>typeof alias === 'string' && routeName(alias) === key))
      }
      let found = matches(exact)
      if (!found.length && exact !== plain) found = matches(plain)
      if (found.length !== 1) {
        throw invalidRoute(found.length ? `「${name}」匹配多个生成工具。请指定编号：${found.slice(0,6).map(row=>row.id).join('、')}。`
          : `当前目录中没有可用的「${name}」。请核对模型或工作流名称。`)
      }
      route = {kind:found[0].kind,id:found[0].id}
    }
    for (const number of numbers) {
      if (Object.hasOwn(routes,number) && JSON.stringify(routes[number]) !== JSON.stringify(route)) {
        throw invalidRoute(`第 ${number} 镜指定了不同的生成工具，请保留一项。`)
      }
      routes[number] = route
    }
  }
  return routes
}

const frameModes = ['startFrameOptional','endFrameOptional','startEndRequired']
const accepted = mode => Array.isArray(mode)
const incompatible = reason => ({ reason })
function aspect(value) {
  const square = /\b1\s*[:：/]\s*1\b|方形|square/i.test(value)
  const portrait = /竖|portrait|9\s*[:：/]\s*16/i.test(value)
  const landscape = /横|landscape|16\s*[:：/]\s*9/i.test(value)
  if (square && !portrait && !landscape) return '1:1'
  if (portrait !== landscape) return portrait ? '9:16' : '16:9'
}
const frameRole = key => /^(?:first|start)[_]?(?:frame|image)(?:_url)?$/i.test(key) ? 'first_frame'
  : /^(?:last|end)[_]?(?:frame|image)(?:_url)?$/i.test(key) ? 'last_frame' : undefined

export function roleForMode(refs, mode) {
  if (!frameModes.includes(mode)) return refs.map(({role, ...ref}) => ref)
  const roles = refs.length === 1 && mode === 'startFrameOptional' ? ['last_frame'] : ['first_frame','last_frame']
  const free = roles.filter(role => !refs.some(ref => ref.role === role))
  return refs.map(ref => ({...ref,role:ref.role || free.shift()})).sort((a,b) => roles.indexOf(a.role) - roles.indexOf(b.role))
}

function matchesMode(mode, counts, refs, genericImages) {
  const { image, video, audio } = counts
  const first = refs.some(ref => ref.role === 'first_frame')
  const last = refs.some(ref => ref.role === 'last_frame')
  if (refs.filter(ref => ref.role === 'first_frame').length > 1 || refs.filter(ref => ref.role === 'last_frame').length > 1) return false
  if (accepted(mode)) return !first && !last && image + video + audio > 0 && Object.entries(counts).every(([type,count]) =>
    count <= Number(mode.find(value => value.startsWith(type + 'Reference:'))?.split(':')[1] || 0))
  if (mode === 'text') return image + video + audio === 0
  if (genericImages || video || audio) return false
  if (mode === 'singleImage') return image === 1 && !last
  if (mode === 'startEndRequired') return image === 2
  if (mode === 'endFrameOptional') return image === 2 || image === 1 && !last
  return mode === 'startFrameOptional' && (image === 2 || image === 1 && !first)
}

export function matchVideoRoute(model, { duration, ratio, resolution, nativeMode, refs, visualAssets, imageProfile, imageSize, required }) {
  if (model.unavailableReason) return incompatible(model.unavailableReason)
  const tiers = model.durationResolutionMap?.filter(tier => tier.duration.includes(duration) && (!tier.ratios || tier.ratios.includes(ratio)))
  if (required?.duration && !tiers) return incompatible('无法从模型确认本镜时长。')
  if (tiers?.length === 0 || model.videoRatios?.length && !model.videoRatios.includes(ratio)) {
    return incompatible('该模型不支持此镜的时长或画幅。')
  }
  const minimum = videoResolutionPixels(required?.resolution)
  const availableResolutions = (tiers?.flatMap(tier => tier.resolution) || []).filter(value=>videoResolutionPixels(value) >= minimum)
  if (minimum && !availableResolutions.length) return incompatible(`该模型无法确认支持 ${required.resolution} 或更高的分辨率。`)
  if (required?.hasAudio && model.audio !== 'optional') return incompatible('该模型无法确认支持内嵌音频。')
  const quality = resolution && resolution !== 'default' && (!tiers || availableResolutions.includes(resolution))
    ? resolution : availableResolutions[0]
  const issue = referenceLimitError([...refs,...visualAssets.map(row=>({...row,kind:'image'}))],{limits:videoReferenceLimits(model),requireDuration:false,allowVideoTrim:true,videoBudget:referenceVideoBudget(model,duration)})
  if (issue) return incompatible(issue)
  const counts = {image:visualAssets.length,video:0,audio:0}
  for (const ref of refs) counts[ref.kind]++
  if (refs.some(ref => ref.url && ref.kind !== 'video')) return incompatible('当前视频接口需要使用本地参考图片和音频。')
  if (refs.some(ref => ref.kind === 'video' && !ref.url && ref.mimeType !== 'video/mp4' && !ref.publicSource)) {
    return incompatible('该视频接口需要 MP4 文件或公开视频直链。')
  }
  if (isWanMediaVideo(model.model || model.label || model.id)) {
    if (isWanMixedVideo(model.model || model.label || model.id) && counts.video && duration >= 30) return incompatible('万相 3.0 的参考视频和输出视频合计最多 30 秒。')
    if (refs.some(ref => ref.kind === 'audio' && !['audio/wav','audio/mpeg'].includes(ref.mimeType))) {
      return incompatible('当前模型的参考音频需要 WAV 或 MP3。')
    }
  }
  const modes = model.mode?.length ? model.mode : ['text']
  const fit = modes.filter(mode => matchesMode(mode,counts,refs,visualAssets.length > 0))
  let mode = fit.find(value => JSON.stringify(value) === JSON.stringify(nativeMode)) || fit[0]
  let keyframe
  if (!mode && !refs.length && imageProfile?.levels?.['1K']?.[ratio] && imageProfile.provider &&
      (!visualAssets.length || imageProfile.imageReferenceLimit >= visualAssets.length)) {
    mode = modes.find(value => value === 'singleImage' || value === 'endFrameOptional')
    if (mode) keyframe = {provider:imageProfile.provider,
      ...(visualAssets.length ? {conditionOnDesign:true,label:'根据视觉参考图生成分镜首帧 · 暂无费用估算'}
        : {count:1,label:'先生成参考帧 · 暂无费用估算'}),
    }
  }
  if (!mode) return incompatible('该模型不支持本镜的参考素材及其用途。')
  const ratioFromImage = model.videoRatios?.length === 0 && mode !== 'text'
  const [width,height] = ratio.split(':').map(Number)
  if (ratioFromImage && !keyframe && imageSize && Math.abs(imageSize.width / imageSize.height / (width / height) - 1) > 0.01) {
    return incompatible('首帧图片的画幅与本镜输出画幅不符。')
  }
  const outputRatio = model.videoRatios?.length !== 0 || keyframe || ratioFromImage && imageSize ? ratio : undefined
  if (required?.ratio && !outputRatio) return incompatible('无法从模型或参考帧确认本镜画幅。')
  return { mode, resolution:quality, keyframe, outputRatio }
}

export function matchWorkflowRoute(spec, { prompt, duration, ratio, refs, automatic, required, originalInputs }) {
  const fields = spec.fields
  const promptField = Object.keys(fields).find(key => fields[key].type === 'prompt')
  if (!promptField) throw new Error('此工作流没有分镜提示词字段。')
  const durationField = ['duration','video_duration'].find(key => ['integer','number','enum'].includes(fields[key]?.type))
  const values = { ...originalInputs,[promptField]:prompt }
  if (durationField) {
    const rule = fields[durationField]
    if (rule.options) {
      const value = rule.options.find(option => /^(\d+)\s*(?:秒|s)?$/i.test(String(option)) && Number.parseInt(option,10) === duration)
      if (value === undefined) throw new Error('此工作流不支持本镜时长。')
      values[durationField] = value
    } else values[durationField] = duration
  } else if (automatic || required?.duration) throw new Error('无法从工作流确认输出时长。')
  const ratioField = ['aspect_ratio','ratio','video_ratio'].find(key => ['enum','string'].includes(fields[key]?.type))
  const outputRatio = required?.ratio || aspect(originalInputs?.[ratioField]) || aspect(originalInputs?.resolution) || ratio
  const orientations = fields.resolution?.options?.filter(value => aspect(value)) || []
  if (ratioField) {
    const rule = fields[ratioField]
    const value = rule.options ? rule.options.find(option => aspect(option) === outputRatio) : outputRatio
    if (value === undefined) throw new Error('此工作流不支持本镜画幅。')
    values[ratioField] = value
  }
  if (orientations.length) {
    const variants = orientations.filter(value => aspect(value) === outputRatio)
    if (!variants.length) throw new Error('此工作流不支持本镜画幅。')
    values.resolution = [values.resolution,fields.resolution.default,...variants].find(value=>variants.includes(value))
  } else if ((automatic || required?.ratio) && !ratioField) throw new Error('无法从工作流确认输出画幅。')
  const minimum = videoResolutionPixels(required?.resolution)
  if (minimum) {
    const defaults = values.resolution ?? fields.resolution?.default
    const value = [defaults,...(fields.resolution?.options || [])].find(option=>
      videoResolutionPixels(option) >= minimum && (!aspect(option) || aspect(option) === outputRatio))
    if (value === undefined) throw new Error(`此工作流无法确认支持 ${required.resolution} 或更高的分辨率。`)
    values.resolution = value
  }
  if (required?.hasAudio) {
    if (fields.generate_audio?.type !== 'boolean') throw new Error('此工作流无法确认支持内嵌音频。')
    values.generate_audio = true
  }
  if (prompt.length > VIDEO_PROMPT_LIMIT) throw new Error('生成提示词超过长度限制。')
  for (const ref of refs.filter(row => row.role)) {
    if (Object.entries(values).some(([key,value])=>value?.materialId === ref.id && frameRole(key) === ref.role)) continue
    const key = Object.keys(fields).find(name => fields[name].type === 'image' && frameRole(name) === ref.role && !values[name])
    if (!key) throw new Error('此工作流没有与本镜首帧或尾帧对应的素材位。')
    values[key] = {materialId:ref.id}
  }
  for (const [name,rule] of Object.entries(fields)) {
    if (values[name] === undefined && !['image','video','audio'].includes(rule.type) &&
        ['string','number','boolean'].includes(typeof rule.default)) values[name] = rule.default
  }
  const inputs = validateInputs(fields,bindTurnMaterials(fields,values,refs))
  for (const [name,value] of Object.entries(inputs)) {
    const media = refs.find(ref => ref.id === value?.materialId)
    if (originalInputs && value?.materialId && !media) throw new Error(`所选版本缺少工作流参数「${name}」的参考素材。`)
    if (automatic && media && frameRole(name) && frameRole(name) !== media.role) {
      throw new Error('该工作流需要明确指定的首帧或尾帧。')
    }
    const mime = media?.mimeType || media?.file?.mimeType
    if (mime && fields[name].accept_types?.length && !fields[name].accept_types.includes(mime)) {
      throw new Error(`参数「${name}」不支持「${media.title}」的文件格式。`)
    }
  }
  return { inputs, quote:workflowQuote(spec,inputs),output:{
    duration:durationField ? duration : undefined, ratio:ratioField || orientations.length ? outputRatio : undefined,
    resolution:inputs.resolution ?? fields.resolution?.default,
  } }
}
