import { analysisRequested } from './analysis-intent.js'
import { generateAgentAsset } from './agent-media.js'
import { getShotVideoTask } from './video-versions.js'
import { validateInputs } from '../../src/comfyui.js'
import { bindTurnMaterials } from './workflow-materials.js'
import { randomUUID } from 'node:crypto'
import { applyOps } from './ops.js'
import { itemMaterials } from './creative-materials.js'
import { canvasMaterials, importCanvasMaterial, visibleMaterial } from './workflow-materials.js'
import { runRelayModel, isAnalysisModel } from './relay-models.js'
import { dramaPipelineAction } from './creative-drama-pipeline.js'
import { inspectMediaFile, splitReferenceVideo } from './creative-video-splitter.js'

export const agentToolDescriptions = {
  inspectMedia: '检查本地参考视频/音频的时长、体积（是否超过 24 MB / 15 秒上限）与画幅。参数：{src, projectId?}，src 可传 media-desk/files/... 路径、素材标题或素材编号。处理长视频前先调用。',
  splitReferenceVideo: '当参考视频超过 24 MB 或 15 秒时，按分镜时间码自动切片为短片段并按场景打组。参数：{src, projectId?, maxClipSeconds?, maxClips?, groupSize?}，src 可传路径或素材标题。',
  groupStoryboardShots: '将项目分镜按场景/视觉设定自动打组（默认每组 6 镜），便于多镜短剧分批预检与渲染。参数：{projectId?, groupSize?}。',
  dramaPipeline: '执行四阶段专业短剧工作流（script 剧本 -> bible 人物与场景设定 -> storyboard 分组分镜 -> render 分组渲染）。action=status|prompt|save_script|save_bible|save_storyboard，stage?，payload?，projectId?，groupSize?。',
  generateMedia: '首页直接生成媒体。kind=image/video/audio, prompt（配音填正文）, model?（准确 ID 或型号），title?，projectId?，视频可传 shotNumber（从 1 开始）、ratio、seconds、resolution。结果保存到用户指定项目或新建项目。',
  listModels: 'category?: chat/image/video/audio/embedding/rerank/ocr/asr，query?: 型号关键字。按用途查已同步型号和输入。模型 ID 以返回为准。',
  runRelayModel: 'category=embedding/rerank/ocr/asr，model?（明确指定型号时先查目录），args:{input?,dimensions?,query?,documents?,topN?,materialId?,language?}。Embedding 的 input 是文字、{materialId} 或其数组；Rerank 的 query 与 documents 接受文字或 {materialId}；OCR 输入图片，语音识别输入音频。素材编号从本轮引用或 listWorkflowMaterials 获取，首页可传 projectId。向量返回下载文件。',
  listWorkflowMaterials: '列出本轮上传或引用、当前项目及画布的媒体。首页可传 projectId。',
  listWorkflows: '列出当前 ComfyUI 工作流，或用 runs:true 查询项目任务。首页查任务时传 projectId。',
  describeWorkflow: 'workflowId，读取精确字段和必填项。',
  startWorkflow: '运行选中的工作流节点时传 nodeId，沿用节点配置。独立项目任务才传 workflowId, inputs（媒体参数用 {materialId: 素材编号}。本轮引用按类型自动填充，首尾帧、音色等位置明确绑定）。首页可传用户指定的 projectId，未指定则创建创作项目保存产物。先检查参数，仅按本轮运行要求提交。返回 requestId。',
  workflowStatus: 'requestId，查询已提交任务。首页传 projectId。',
}

export function agentTools({ store, desk, workflowRunner, item, materials = [], history = [], instruction, turnId, signal, receipts = [], models = {} }) {
  const account = desk.activeCatalog?.()
  const accountId = workflowRunner?.list().accountId
  const turnMaterials = item?.creativeReferences || itemMaterials({ id:'home', materials })
  if (!item) materials = turnMaterials.map(({ kind, src, title, text }) => ({kind,src,title,text}))
  let createdId
  const paidCalls = new Map()

  async function project(projectId, createWith, optional = false) {
    if (item) {
      if (projectId && projectId !== item.id) throw new Error('请在对应项目的对话中操作。')
      return store ? (await store.read()).items.find(row => row.id === item.id) || item : item
    }
    const { items } = await store.read()
    const requested = items.filter(row => instruction.includes(row.id) || row.title && row.title.length >= 2 && instruction.includes(row.title))
    if (requested.length > 1 && !projectId) throw new Error('请指定本次任务使用的项目。')
    const recent = history.at(-1)?.receipts?.filter(row => row.kind === 'item').map(row => row.target) || []
    const id = projectId || requested[0]?.id || createdId
    if (id) {
      const target = items.find(row => row.id === id)
      if (!target || !(id === createdId || requested.includes(target) || !createWith && recent.includes(id))) throw new Error('请在本轮明确指定该项目名称。')
      return target
    }
    if (!createWith) {
      if (optional) return null
      throw new Error('请在本轮指定项目名称。')
    }
    const request = 'assistant-media:' + turnId
    const target = await store.mutate('创建工作流项目', draft => {
      const prior = draft.items.find(row => row.creationRequestId === request)
      if (prior) return prior
      const result = applyOps(draft,[{ op:'add_item', title:createWith, body:instruction, materials }])
      if (result.errors.length) throw new Error(result.errors[0])
      const saved = draft.items.find(row => row.id === result.receipts[0]?.target)
      saved.creationRequestId = request
      return saved
    }, { undoable:false })
    createdId = target.id
    receipts.push({ kind:'item', target:target.id, text:'打开项目：' + target.title })
    return target
  }

  async function sourceRows(projectId, allowCanvas) {
    const current = await project(projectId, undefined, !allowCanvas)
    if (!current) return turnMaterials
    const saved = [...turnMaterials, ...itemMaterials(current)]
    const canvas = await canvasMaterials(store, current)
    return [...new Map([...canvas, ...saved].map(row => [row.id, row])).values()]
  }

  async function listModels({ category, query }) {
    const rows = Object.entries(account?.modelDetails || {}).map(([id, meta]) => ({ id, category:meta.category, inputs:meta.inputs }))
    const term = typeof query === 'string' ? query.trim().toLowerCase() : ''
    const matched = rows.filter(row => (!category || row.category === category) && (!term || row.id.toLowerCase().includes(term)))
    return { rows:matched, total:matched.length }
  }

  const execute = async (tool, args) => {
    signal?.throwIfAborted()
    if (tool === 'inspectMedia') {
      const current = await project(args.projectId, undefined, true)
      const merged = current
        ? { ...current, materials: [...turnMaterials, ...(current.materials || [])] }
        : { materials: turnMaterials }
      return inspectMediaFile(store, args.src, signal, { item: merged })
    }
    if (tool === 'splitReferenceVideo') {
      const target = await project(args.projectId)
      return splitReferenceVideo(store, target.id, { src: args.src, maxClipSeconds: args.maxClipSeconds, maxClips: args.maxClips, groupSize: args.groupSize }, signal)
    }
    if (tool === 'groupStoryboardShots' || tool === 'dramaPipeline') {
      const autoTitle = tool === 'dramaPipeline' && args.action === 'save_script'
        ? (args.payload?.title || '短剧创作')
        : undefined
      const target = await project(args.projectId, autoTitle)
      if (tool === 'dramaPipeline' && args.action === 'save_memory') {
        const { updateDramaMemory } = await import('./drama-workspace.js')
        return updateDramaMemory(store, { id: target.id, scope: args.payload?.scope || 'project', values: args.payload?.values || args.payload || {} })
      }
      if (tool === 'dramaPipeline' && args.action === 'list_asset_folders') {
        const { listLibraryProjectAssetFolders } = await import('./canvas-project-folders.js')
        return { folders: await listLibraryProjectAssetFolders(store) }
      }
      if (tool === 'dramaPipeline' && args.action === 'import_asset_folder') {
        const { importLibraryAssetFolder } = await import('./canvas-project-folders.js')
        return importLibraryAssetFolder(store, { targetItemId: target.id, folderPath: args.payload?.folderPath }, signal)
      }
      if (tool === 'dramaPipeline' && args.action === 'sync_folders') {
        const { syncCanvasProjectFolders } = await import('./canvas-project-folders.js')
        const state = await store.read()
        const latest = state.items.find(row => row.id === target.id)
        return syncCanvasProjectFolders(store, state, latest)
      }
      return dramaPipelineAction(store,target.id,
        tool === 'groupStoryboardShots' ? {...args, action:'group_shots'} : args,signal)
    }
    if (tool === 'listModels') return listModels(args)
    if (tool === 'generateMedia') {
      const { kind, projectId, shotNumber, ratio, seconds, resolution } = args
      const adapter = ({ image:desk.imageAdapter, video:desk.video?.adapter, audio:desk.audioAdapter })[kind]
      const prompt = typeof args.prompt === 'string' && args.prompt.trim()
      if (!adapter || (!prompt && kind !== 'video')) throw new Error('所选媒体服务或提示词不可用。')
      const title = typeof args.title === 'string' && args.title.trim().slice(0, 100) || { image:'生成图片', audio:'生成配音', video:'生成视频' }[kind]
      const available = (await adapter.list()).filter(row => !row.unavailableReason)
      const named = available.find(row => row.label && instruction.toLowerCase().includes(row.label.toLowerCase()))
      const wanted = models[kind] || args.model || named?.id
      const matching = wanted ? available.filter(row => [row.id, row.label, ...(row.aliases || [])].some(value => value?.toLowerCase() === String(wanted).toLowerCase())) : []
      const selected = matching.find(row => row.id === wanted) || (matching.length === 1 ? matching[0] : undefined)
      if (wanted && !selected) throw new Error('没有找到可用的指定媒体模型，请选择具体渠道。')
      const settings = await desk.settings.readRaw()
      const byDefault = available.find(row => row.id === settings.modelDefaults?.[kind] || row.aliases?.includes(settings.modelDefaults?.[kind]))
      const fallback = kind === 'video' ? byDefault || (available.length === 1 && available[0]) : byDefault
      const provider = selected?.id || fallback?.id
      if (kind === 'video' && !provider) throw new Error('请选择本次使用的视频模型。')
      const target = await project(projectId, title)
      if (!receipts.some(row => row.target === target.id)) receipts.push({ kind:'item', target:target.id, text:'打开项目：' + target.title })
      const key = JSON.stringify([kind, target.id, prompt, provider, shotNumber, ratio, seconds, resolution])
      if (!paidCalls.has(key)) {
        const generate = async () => {
          if (kind !== 'video') {
            const src = await generateAgentAsset(store, desk, { id:target.id, title, kind, prompt, provider, signal })
            return { status:'completed', projectId:target.id, src, model:selected?.label || fallback?.label }
          }
          const shots = target.videoProject?.shots || []
          if (!shots.length) {
            if (!prompt || (shotNumber !== undefined && shotNumber !== 1)) throw new Error('请先提供视频提示词或选择已有分镜。')
            await store.mutate('创建视频分镜', draft => {
              const row = draft.items.find(row => row.id === target.id)
              row.videoProject ||= { shots:[], ratio:ratio || '16:9', seconds:seconds || 5, style:'', status:'storyboard', createdAt:new Date().toISOString() }
              if (!row.videoProject.shots.length) row.videoProject.shots.push({ shot:'', visual:prompt, prompt, voice:'', seconds:seconds || 5 })
            }, { undoable:false })
          }
          const index = shotNumber === undefined && shots.length <= 1 ? 0 : shotNumber - 1
          const current = (await store.read()).items.find(row => row.id === target.id)
          const shot = current?.videoProject?.shots?.[index]
          if (!shot || !Number.isInteger(index)) throw new Error('请选择要生成的镜号。')
          const existing = getShotVideoTask(shot)
          if (existing && !['failed','cancelled'].includes(existing.status)) return { status:existing.status, projectId:target.id, shotNumber:index+1, taskId:existing.taskId }
          await desk.video.start(target.id, index, randomUUID(), prompt || undefined, {
            prompt:shot.prompt || shot.visual, duration:shot.seconds, ratio:current.videoProject.ratio,
            source:[current.title,current.body].filter(Boolean).join('\n\n').slice(0,4000), references:turnMaterials.length ? turnMaterials : current.creativeReferences,
            outputDuration:seconds, outputRatio:ratio, resolution,
          }, provider)
          return { status:'submitting', projectId:target.id, shotNumber:index+1, model:selected?.label || fallback?.label }
        }
        const pending = generate()
        paidCalls.set(key, pending)
        // 图片/音频没有任务态兜底：只有明确被拒绝的失败才允许同轮重试，超时/断连保留缓存以免重复扣费。
        pending.catch(error => {
          const rejected = kind === 'video' || error?.definiteRejection === true || (error?.status >= 400 && error.status < 500)
          if (rejected && paidCalls.get(key) === pending) paidCalls.delete(key)
        })
      }
      return paidCalls.get(key)
    }
    if (tool === 'runRelayModel') {
      const { category, args: input, projectId } = args
      const model = args.model || models[category]
      if (!isAnalysisModel(category) || !input || typeof input !== 'object' || Array.isArray(input)) throw new Error('模型用途或参数不正确。')
      if (!analysisRequested(instruction, category)) throw new Error('本轮需要明确相应的模型任务。')
      const rows = await sourceRows(projectId, Boolean(item || projectId))
      const ids = new Set([input.materialId, ...[input.input,input.query,input.documents].flat().filter(Boolean).map(value => value.materialId)].filter(Boolean))
      const uniqueMaterial = (category === 'asr' || category === 'ocr') && !input.materialId
      let selected = uniqueMaterial ? turnMaterials.filter(row => row.kind === (category === 'asr' ? 'audio' : 'image')) : rows
      if (uniqueMaterial && !selected.length) selected = rows
      if (models[category] && model !== models[category]) throw new Error('请使用本轮所选分析模型。')
      const media = await Promise.all(selected.map(row => row.file && (ids.has(row.id) || uniqueMaterial && selected.length === 1) ? importCanvasMaterial(store,row) : row))
      const value = await runRelayModel({ store, account, request:desk.relayRequest, category, model, args:input, rows:media, signal, cache:paidCalls })
      if (value.download && !receipts.some(row => row.href === value.download)) {
        receipts.push({ kind:'download', href:value.download, text:{ embedding:'下载 Embedding 向量', ocr:'下载识别文字', asr:'下载语音转写' }[category] })
      }
      return value
    }
    if (!workflowRunner) throw new Error('当前会话未连接工作流服务。')
    if (tool === 'listWorkflowMaterials') return (await sourceRows(args.projectId, Boolean(item || args.projectId)))
      .map(visibleMaterial).filter(row => ['image','video','audio'].includes(row.kind)).map(({id,kind,title,canvas}) => ({id,kind,title,canvas}))
    if (tool === 'listWorkflows') return args.runs ? workflowRunner.history((await project(args.projectId)).id) : workflowRunner.list()
    if (tool === 'describeWorkflow') return workflowRunner.describe(args.workflowId)
    if (tool === 'workflowStatus') return workflowRunner.status((await project(args.projectId)).id,args.requestId)
    if (tool !== 'startWorkflow') throw new Error('未知的工具操作。')
    let title
    if (!item) {
      const spec = await workflowRunner.describe(args.workflowId)
      const refs = turnMaterials.filter(row => ['image','video','audio'].includes(row.kind))
      validateInputs(spec.fields, refs.length ? bindTurnMaterials(spec.fields,args.inputs,refs) : args.inputs)
      title = spec.name
    }
    const target = await project(args.projectId, title)
    const route = workflowRunner.list().rows.find(row=>row.id === args.workflowId)
    const value = await workflowRunner.start({ id:target.id, expectedAccountId:route?.accountId || accountId, workflowId:args.workflowId, inputs:args.inputs },
      turnMaterials, turnId, signal)
    if (['queued','running','completed'].includes(value.status)) {
      if (item) receipts.push({ kind:'workspace', target:'workflows', text:'查看工作流：' + value.name })
      else if (createdId !== target.id) receipts.push({ kind:'item', target:target.id, text:'查看工作流项目：' + target.title })
    }
    return item ? value : { ...value, projectId:target.id }
  }
  execute.references = turnMaterials.map(({ id, kind, title }) => ({id,kind,title}))
  return execute
}
