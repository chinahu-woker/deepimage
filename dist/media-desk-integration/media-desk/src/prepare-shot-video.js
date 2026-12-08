import { execFile } from 'node:child_process'
import { stat } from 'node:fs/promises'
import { basename, join, resolve, sep } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { promisify } from 'node:util'
import { ffprobePath, openFilmEnv, prepareMediaTools } from './openfilm-runtime.js'

const exec = promisify(execFile)
const sameModel = (a, b) => a.providerId === b.providerId && a.modelId === b.modelId
const imageNodeType = 'remote-imageGenerationNode'
const VIDEO_REF_LIMIT_BYTES = 24 * 1024 * 1024
const VIDEO_REF_LIMIT_SECONDS = 15

async function fileExceedsVideoLimit(store, target, pathOrSrc, signal) {
  if (typeof pathOrSrc !== 'string' || !pathOrSrc) return false
  const candidates = []
  if (store?.filesDir) candidates.push(join(store.filesDir, basename(pathOrSrc)))
  if (target?.directory) {
    const root = resolve(target.directory), file = resolve(root, pathOrSrc)
    // 仅检查项目目录内的文件，拒绝绝对路径和 .. 越界。
    if (file.startsWith(root + sep)) candidates.push(file)
  }
  for (const file of candidates) {
    const info = await stat(file).catch(() => null)
    if (!info?.isFile()) continue
    if (info.size > VIDEO_REF_LIMIT_BYTES) return true
    try {
      await prepareMediaTools()
      const probeSignal = signal ? AbortSignal.any([signal, AbortSignal.timeout(8_000)]) : AbortSignal.timeout(8_000)
      const { stdout } = await exec(ffprobePath, [
        '-v', 'error', '-protocol_whitelist', 'file',
        '-show_entries', 'format=duration:stream=duration',
        '-of', 'json', file,
      ], { env: openFilmEnv(), signal: probeSignal, timeout: 8_000, windowsHide: true })
      const parsed = JSON.parse(stdout || '{}')
      const duration = Number(parsed.format?.duration || parsed.streams?.[0]?.duration || 0)
      if (duration > VIDEO_REF_LIMIT_SECONDS) return true
    } catch { /* Non-fatal if ffprobe cannot inspect non-standard container. */ }
  }
  return false
}

export async function prepareShotVideo({ bridge, target, store, item, index, nodeId, signal, instruction, lockedModel, imageModel, checkPrerequisite, requireProjectOutput, receipts }) {
  const node = async (id, name, args = {}) => (await bridge.call('nodeTools', { nodeId:id, name:'node:' + name, args }, target, { signal }))?.details
  const call = async (name, args) => (await bridge.call(name, args, target, { signal }))?.details
  let details = await node(nodeId, 'getConfig')
  const shot = item.videoProject.shots[index]
  let config = details?.config
  if (requireProjectOutput && config?.providerId !== 'deepoperation') throw new Error('请在分镜视频节点选择已同步的工作台视频模型。')
  if (!config) {
    if (details?.modeError) throw new Error(details.modeError)
    return
  }
  const other = config.other
  if (config.providerId === 'deepoperation') {
    const briefTitle = (item.title || '').trim()
    const briefBody = (item.body || '').trim()
    const sourceText = !briefTitle ? briefBody : !briefBody || briefBody === briefTitle || briefBody.startsWith(briefTitle + '\n') ? (briefBody || briefTitle) : `${briefTitle}\n\n${briefBody}`
    const binding = { itemId:item.id, index, expectedPrompt:shot.prompt || shot.visual, expectedRatio:item.videoProject.ratio,
      expectedDuration:shot.seconds, sourceText,
      ...(shot.storyboardKey && {expectedShotKey:shot.storyboardKey}) }
    if (other?.itemId && (other.itemId !== item.id || Number(other.index) !== index)) throw new Error('视频节点已绑定其他分镜。')
    if (Object.keys(binding).some(key => other?.[key] !== binding[key])) {
      if (binding.expectedPrompt && binding.expectedPrompt !== other?.expectedPrompt) {
        const data = await call('getCanvasNodes', { nodeIds:[nodeId], fields:['data'], dataKeys:['prompt'], textLimit:4000 })
        const prompt = data?.nodes?.[0]?.data?.prompt
        if (!prompt || prompt === other?.expectedPrompt) await node(nodeId, 'setPrompt', { prompt:binding.expectedPrompt })
      }
      details = await node(nodeId, 'setConfig', { other:binding,
        ...(other?.expectedRatio === config.ratio && binding.expectedRatio !== config.ratio && { ratio:binding.expectedRatio }),
        ...(other?.expectedDuration === config.duration && binding.expectedDuration !== config.duration && { duration:binding.expectedDuration }) })
      config = details.config
    }
  }
  // Self-heal: if this shot's video node has an incoming video edge exceeding the 24 MB local reference limit,
  // disconnect the oversized whole-video edge before submitting so single-shot generation does not fail with HTTP 413.
  if (config.providerId !== 'deepoperation' && (details?.mediaCounts?.video || 0) > 0 && (store?.filesDir || target?.directory)) {
    const incoming = await call('getCanvasEdges', { nodeIds: [nodeId], direction: 'incoming', limit: 200 }).catch(() => null)
    const edges = incoming?.edges || []
    if (edges.length) {
      const oversizedSources = new Set()
      for (const [src, srcNodeId] of Object.entries(item.videoProject?.toonflow?.materialVideoNodes || {})) {
        if (edges.some(edge => edge.source === srcNodeId) && await fileExceedsVideoLimit(store, target, src, signal)) {
          oversizedSources.add(srcNodeId)
        }
      }
      const live = await node(nodeId, 'readVideoInput').catch(() => null)
      const videoOrigins = (live?.mediaOrigins || []).filter(origin => origin?.kind === 'video')
      for (let i = 0; i < (live?.input?.videos || []).length; i++) {
        const video = live.input.videos[i]
        const origin = videoOrigins[i]
        if (origin?.source && await fileExceedsVideoLimit(store, target, video?.path, signal)) {
          oversizedSources.add(origin.source)
        }
      }
      const toRemove = edges.filter(edge => oversizedSources.has(edge.source) && edge.id).map(edge => edge.id)
      if (toRemove.length) {
        await call('deleteEdges', { edgeIds: toRemove })
        details = await node(nodeId, 'getConfig')
        config = details?.config || config
        receipts?.push({ kind: 'workspace', target: 'canvas', canvasId: target.canvasId, nodeId, text: '已自动断开第 ' + (index + 1) + ' 镜超过 24 MB 或 15 秒的原片连线' })
      }
    }
  }
  const requiresFrame = /(?:用|根据|使用|参考|基于|沿用).{0,12}(?:分镜图|首帧图)|图生视频/.test(instruction)
  const changeRoute = details?.modeError || (requiresFrame && details?.mediaCounts?.image === 0)
  if (!changeRoute && !details?.emptyInputs?.length) return
  const allowed = details.referenceRoutes || []
  const named = (details.models || []).filter(model => [model.label,model.modelId].some(value => value && value !== 'default' && instruction.toLowerCase().includes(value.toLowerCase())))
  const candidates = lockedModel ? allowed.filter(route => sameModel(route, config))
    : named.length ? allowed.filter(route => named.some(model => sameModel(model, route))) : allowed
  const usable = route => route && (!requiresFrame || route.mode !== 'text')
  const current = candidates.find(route => sameModel(route, config) && usable(route))
  const route = (usable(current) && (!current.addImages || !details.mediaCounts.image) && current)
    || candidates.find(r => usable(r) && !r.addImages) || candidates.find(usable)
  if (changeRoute && !route) throw new Error(details.modeError || '当前模型和输出规格没有可用的参考图模式。')

  const kinds = { image:'图片', audio:'音频' }
  async function completeInput(id, kind, label, end = false) {
    if (kind === 'video') throw new Error('当前视频渠道需要可访问的原视频，请连接项目中通过公开视频链接添加的素材。')
    const data = await call('getCanvasNodes', { nodeIds:[id], fields:['type','data'], dataKeys:['prompt'] })
    const source = data?.nodes?.[0]
    if (!Object.hasOwn(kinds, kind) || source?.type !== 'remote-' + kind + 'GenerationNode') {
      throw new Error('参考节点「' + label + '」需要原始素材，请在节点中补充。')
    }
    const read = () => node(id, 'getGenerationStatus')
    let status = await read()
    if (!status?.status) throw new Error('无法核对参考素材的生成状态。')
    const ready = () => Boolean(status?.outputs?.[kind]?.value?.url)
    if (!ready() && status.status !== 'running' && (!status.task || ['failed','cancelled'].includes(status.task.state))) {
      const action = kind === 'image' ? 'generateImage' : 'generateAudio'
      checkPrerequisite?.('node:' + action)
      if (!source.data?.prompt) {
        const prompt = kind === 'audio' ? shot.voice : [shot.visual || shot.prompt, item.videoProject.style, end && '呈现本镜最后一刻的动作和构图。'].filter(Boolean).join('\n')
        if (!prompt) throw new Error('参考节点「' + label + '」缺少可用于生成的' + (kind === 'audio' ? '台词。' : '画面描述。'))
        await node(id, 'setPrompt', { prompt })
      }
      if (kind === 'image' && imageModel) await node(id, 'setConfig', { providerId:'deepoperation', modelId:imageModel })
      await node(id, action)
    }
    receipts?.push({ kind:'workspace', target:'canvas', canvasId:target.canvasId, nodeId:id, text:'查看' + label })
    const deadline = Date.now() + 15 * 60_000
    while (!ready()) {
      status = await read()
      if (ready()) break
      if (status?.status === 'failed' || status?.task?.state === 'failed') throw new Error('分镜参考素材生成失败：' + (status.error || label))
      if (Date.now() > deadline || status?.task?.state === 'interrupted') throw new Error('分镜参考素材仍待完成，可在节点「' + label + '」查看进度后继续视频任务。')
      await delay(2500, undefined, { signal })
    }
  }
  for (const input of details.emptyInputs || []) {
    const kind = String(input.dataType).toLowerCase()
    const label = '第 ' + (index + 1) + ' 镜参考' + (kinds[kind] || '素材')
    await completeInput(input.source, kind, label)
  }
  if (!changeRoute) return

  // Complete the prerequisites on the canvas so a later turn can reuse an image or an in-flight task.
  for (let i = 0; i < (route?.addImages || 0); i++) {
    const end = details.mediaCounts.image + i > 0
    const frame = end ? '尾帧' : '分镜图'
    const label = '第 ' + (index + 1) + ' 镜 · ' + frame
    const listed = await call('findCanvasNodes', { query:label, types:[imageNodeType], limit:100 })
    let imageId = listed?.nodes?.find(n => n.label === label)?.id
    if (!end) {
      const id = 'desk-' + item.id + '-shot-image-' + index
      const candidates = await call('findCanvasNodes', { query:id, types:[imageNodeType], limit:100 })
      imageId = candidates?.nodes?.find(n => n.id === id)?.id || imageId
    }
    if (!imageId) {
      const info = await call('getCanvasNodes', { nodeIds:[nodeId], fields:['position'] })
      const pos = info?.nodes?.[0]?.position || { x:0, y:0 }
      const created = await call('addNode', { type:imageNodeType, label, position:{ x:pos.x - 340, y:pos.y + (end ? 300 : 0) } })
      imageId = created?.node?.id
      if (!imageId) throw new Error('未能建立分镜参考图节点。')
    }
    await completeInput(imageId, 'image', label, end)
    const links = await call('getCanvasEdges', { nodeIds:[nodeId], direction:'incoming', limit:200 })
    if (!links.edges.some(edge => edge.source === imageId && edge.target === nodeId && edge.sourceHandle === 'image' && edge.targetHandle === 'in')) {
      await call('connectNodes', { connections:[{ source:imageId, sourceHandle:'image', target:nodeId, targetHandle:'in' }] })
    }
  }
  const applied = await node(nodeId, 'setConfig', { providerId:route.providerId, modelId:route.modelId, resolution:route.resolution,
    ratio:config.ratio, duration:config.duration, mode:route.mode })
  if (applied?.modeError) throw new Error(applied.modeError)
  if (!sameModel(route, config)) receipts?.push({ kind:'workspace', target:'canvas', canvasId:target.canvasId, nodeId, text:'第 ' + (index + 1) + ' 镜使用 ' + (route.label || route.modelId) })
}
