const namedProject = '(?:创作)?项目\\s*(?:「[^」\\r\\n]+」|《[^》\\r\\n]+》|“[^”\\r\\n]+”|"[^"\\r\\n]+")\\s*(?:的?(?:文档|资料|素材|画布))?'
const projectCollection = '(?:其他|其余|所有|全部|跨)(?:创作)?项目(?:的?(?:文档|资料|素材|画布))?'
const corpus = '(?:' + namedProject + '|' + projectCollection +
  '|(?:当前|这个|本)项目(?:的?(?:文档|资料|素材|画布))?|项目(?:文档|资料|素材|画布)|当前画布|(?:全局|共享)?素材库|共享(?:文档|资料)库)'
const scope = corpus + '(?:\\s*(?:和|及|与|、)\\s*' + corpus + '){0,2}'
const action = '(?:查找|查阅|检索|搜索|筛选|找(?:一下|一找)?|搜(?:一下|一搜)?|有没有)'
const lookup = new RegExp('^\\s*(?:(?:请|帮我|先|只|仅)\\s*)*(?:(?:从|在)\\s*(' + scope + ')\\s*(?:里|中|内)?\\s*' +
  action + '|'+ action + '\\s*(' + scope + ')\\s*(?:里|中|内)?\\s*(?:的)?|(' + scope + ')\\s*(?:里|中|内)?\\s*' + action + ')\\s*')
const segments = /[「“『"]([^」”』"]+)[」”』"]|[^，,。；;！!？?\n「“『"]+|[^\s]/g
export const sourceBasis = '(?:据此|(?:用|按|根据|基于|参考)(?:这些|找到的)(?:资料|素材|文档|作品))'
const nextAction = new RegExp('(?:然后|接着|随后|并(?:且)?|后再|再)\\s*(?=(?:' + sourceBasis +
  '\\s*)*(?:写|做|策划|规划|生成|制作|编写|创作|出|设计|拆成|拆分|改编))','u')
const kinds = {参考图:'image',图片:'image',照片:'image',视频:'video',音频:'audio',音效:'audio',配乐:'audio',文档:'text',规格表:'text'}

export function creativeSourceRequest(message) {
  const beginning = lookup.exec(message)
  if (!beginning) return
  const domains = (beginning[1] || beginning[2] || beginning[3]).match(new RegExp(corpus,'gu'))
  const crossProjects = domains.flatMap(domain=>{
    const named = /^(?:创作)?项目\s*(?:「([^」]+)」|《([^》]+)》|“([^”]+)”|"([^"]+)")/.exec(domain)
    const collection = /^(其他|其余|所有|全部|跨)(?:创作)?项目/.exec(domain)
    if (!named && !collection) return []
    const only = /画布$/u.test(domain) ? 'canvas' : /(?:文档|资料)$/u.test(domain) ? 'text' : undefined
    return [{...(named && {name:named.slice(1).find(Boolean).trim()}),
      ...(collection && {mode:['其他','其余'].includes(collection[1]) ? 'others' : 'all'}),...(only && {only})}]
  })
  const current = domains.filter(domain=>!new RegExp('^(?:' + namedProject + '|' + projectCollection + ')$','u').test(domain))
  const library = domains.some(domain=>/(?:素材|文档|资料)库$/u.test(domain))
  const libraryDocuments = library && !domains.some(domain=>domain.endsWith('素材库'))
  const files = current.some(domain=>domain.includes('项目') && !domain.endsWith('画布'))
  const projectDocuments = files && current.filter(domain=>domain.includes('项目') && !domain.endsWith('画布'))
    .every(domain=>domain.endsWith('文档'))
  const projectCanvases = current.some(domain=>domain.endsWith('画布') && domain !== '当前画布') || (files && !projectDocuments)
  const canvases = projectCanvases || current.includes('当前画布')
  const currentCanvas = canvases && !projectCanvases
  const project = files || canvases
  const from = beginning[0].length
  const rest = message.slice(from)
  const parts = []
  let end = from
  for (const part of rest.matchAll(segments)) {
    if (/^[，,。；;！!？?]$/.test(part[0]) || part.index > end - from && rest.slice(end - from,part.index).includes('\n')) break
    const next = !part[1] && nextAction.exec(part[0])
    if (next) {
      end = from + part.index + next.index
      break
    }
    parts.push(part)
    end = from + part.index + part[0].length
  }
  const raw = message.slice(from,end).trim()
  const quoted = parts[0]?.[1]
  const kindLabel = /(?:参考图|图片|照片|视频|音频|音效|配乐|文档|规格表)$/.exec(raw)?.[0]
  const query = (quoted || raw.slice(0,kindLabel ? -kindLabel.length : undefined)
    .replace(/(?:的)?(?:相关)?(?:参考素材|素材|资料|文件)$/u,'').replace(/(?:的|相关|参考)$/u,'')).trim()
  const documentsOnly = !canvases && (!files || projectDocuments) && (!library || libraryDocuments) && crossProjects.every(row=>row.only==='text')
  const kind = kinds[kindLabel] || (documentsOnly ? 'text' : undefined)
  const remainder = message.slice(end).replace(/^[，,。；;！!？?\s]+/u,'')
  return {query,kind,project,library,libraryDocuments,files,canvases,currentCanvas,projectDocuments,remainder,
    ...(crossProjects.length && {crossProjects})}
}

export function withoutSourceSearch(message,request) {
  return request ? ' '.repeat(message.length - request.remainder.length) + message.slice(message.length - request.remainder.length) : message
}
