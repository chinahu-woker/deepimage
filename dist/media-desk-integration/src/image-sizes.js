import { RELAY_ORIGIN as relayOrigin } from './endpoints.js'

export const squareImageSize = { '1:1': '1024x1024' }
const modelFamily = model => (model || '').split('/').pop().replace(/-\d{4}-\d{2}-\d{2}$/, '').toLowerCase()

const flexibleImageSizes = {
  ...squareImageSize,
  '16:9': '1280x720', '9:16': '720x1280', '3:4': '864x1152', '4:3': '1152x864',
  '3:2': '1248x832', '2:3': '832x1248', '5:4': '1120x896', '4:5': '896x1120',
  '21:9': '1456x624', '2:1': '1408x704', '1:2': '704x1408', '3:1': '1728x576', '1:3': '576x1728',
}

export function acceptsImageSize(provider, size) {
  const template = provider.requestBody
  if (template === undefined) return true
  if (typeof template?.size === 'string') return template.size === size || template.size.includes('{{size}}')
  return JSON.stringify(template).includes('{{size}}')
}

// Choose dimensions in 16-pixel steps that preserve the requested aspect ratio exactly.
function dimensionsFor(ratio, pixels, longestEdge = Infinity) {
  const [x, y] = (ratio === '21:9' ? '7:3' : ratio).split(':').map(Number)
  const units = Math.floor(Math.min(Math.sqrt(pixels / (x * y)), longestEdge / Math.max(x, y)) / 16) * 16
  return (x * units) + 'x' + (y * units)
}

const qualityNames = { auto: '自适应', low: '低', medium: '中', high: '高', xhigh: '超高', max: '极致' }
const backgroundNames = { auto: '自适应', transparent: '透明', opaque: '不透明' }

export function canvasImageRoute(provider) {
  let endpoint
  try { endpoint = new URL(provider.endpoint) } catch { return undefined }
  if (!/^https?:$/.test(endpoint.protocol) || endpoint.username || endpoint.password || !/\/images\/generations\/?$/.test(endpoint.pathname)) return undefined
  const model = modelFamily(provider.model)
  if (provider.requestBody === undefined && endpoint.origin === relayOrigin && endpoint.pathname === '/v1/images/generations' && !endpoint.search && !endpoint.hash) {
    const qwen = /^qwen-image-(?:2\.0|3\.0)(?:-pro)?$/.test(model)
    const wan = /^wan2\.7-image(?:-pro)?$/.test(model)
    if (qwen || wan || model === 'qwen-image') {
      endpoint.pathname = '/ali/api/v1/services/aigc/multimodal-generation/generation'
      return { protocol:'bailian', endpoint:endpoint.href, imageReferenceLimit:wan ? 9 : qwen ? 3 : 0,
        referenceSizeLimit:model === 'wan2.7-image-pro' ? '2K' : undefined, referenceFileLimit:qwen ? 10 * 1024 * 1024 : undefined }
    }
  }
  if (/^gpt-image-(?:1\.5|1-mini|2(?:\.[56]-(?:flare|sunburst))?)$/.test(model)) {
    endpoint.pathname = endpoint.pathname.replace(/\/generations\/?$/, '/edits')
    return { protocol:'multipart', endpoint:endpoint.href, imageReferenceLimit:16 }
  }
}

export function canvasImageOptions(provider) {
  const model = modelFamily(provider.model)
  const qwen = model === 'qwen-image-2.1-turbo' || /^(?:qwen-image-(?:2\.[01]|3\.0)|wan2\.7-image)(?:-pro)?$/.test(model)
  const flare = /^gpt-image-2\.[56]-(?:flare|sunburst)$/.test(model)
  const customGpt = flare || model === 'gpt-image-2'
  const classic = /^gpt-image-1(?:\.5|-mini)?$/.test(model)
  const levels = { '1K': qwen || customGpt ? flexibleImageSizes : classic ? { ...squareImageSize, '3:2': '1536x1024', '2:3': '1024x1536' } : squareImageSize }
  const ratios = Object.keys(levels['1K'])
  if (qwen || customGpt) {
    levels['2K'] = Object.fromEntries(ratios.map(ratio => [ratio, dimensionsFor(ratio, 2048 ** 2)]))
    if (customGpt || model === 'wan2.7-image-pro') levels['4K'] = Object.fromEntries(ratios.map(ratio =>
      [ratio, customGpt ? dimensionsFor(ratio, 3840 * 2160, 3840) : dimensionsFor(ratio, 4096 ** 2)]))
  }
  for (const [tier, dimensions] of Object.entries(levels)) {
    levels[tier] = Object.fromEntries(Object.entries(dimensions).filter(([, size]) => acceptsImageSize(provider, size)))
    if (!Object.keys(levels[tier]).length) delete levels[tier]
  }
  const rules = []
  const template = provider.requestBody === undefined ? null : JSON.stringify(provider.requestBody)
  function addRule(field, title, labels) {
    if (template !== null && !template.includes('{{' + field + '}}')) return
    rules.push({ type: 'select', field, title, value: 'auto', options: Object.entries(labels).map(([value, label]) => ({ value, label })) })
  }
  if (customGpt || classic) {
    addRule('quality', '画质', flare ? qualityNames : { auto: '自适应', low: '低', medium: '中', high: '高' })
    addRule('background', '背景', provider.requestBody?.output_format === 'jpeg' ? { auto: '自适应', opaque: '不透明' } : backgroundNames)
  }
  const { imageReferenceLimit = 0, referenceSizeLimit } = canvasImageRoute(provider) || {}
  const imageReferenceSizes = imageReferenceLimit ? Object.keys(levels).filter(size => !referenceSizeLimit || Number.parseFloat(size) <= Number.parseFloat(referenceSizeLimit)) : []
  return { levels, rules, imageReferenceLimit, imageReferenceSizes, mode:imageReferenceLimit ? ['text', 'singleImage', 'multiReference'] : ['text'] }
}
