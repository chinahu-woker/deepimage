// In-process Unified CanvasEngine: zero iframe, zero WebSocket MCP disconnect.
// Manages node types, spatial layout, folder taxonomy, media probing, generation execution, and FreeCut sessions.
import { randomUUID } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { inspectMediaFile, splitReferenceVideo, VIDEO_REFERENCE_MAX_BYTES, VIDEO_REFERENCE_MAX_SECONDS } from '../creative-video-splitter.js'
import { DEFAULT_PROJECT_FOLDERS } from '../db/schema.js'

export const NODE_TYPES = {
  text: { label: '脚本文档', defaultWidth: 320, defaultHeight: 220, defaultFolder: '01-剧本与分镜', inputs: ['in'], outputs: ['out'] },
  media: { label: '本地素材', defaultWidth: 280, defaultHeight: 220, defaultFolder: '03-参考与素材', inputs: [], outputs: ['out'] },
  imageGen: { label: '图片生成', defaultWidth: 300, defaultHeight: 320, defaultFolder: '02-视觉设定与资产', inputs: ['in', 'ref'], outputs: ['out'] },
  videoGen: { label: '视频分镜', defaultWidth: 340, defaultHeight: 320, defaultFolder: '01-剧本与分镜', inputs: ['in', 'frame', 'audio'], outputs: ['out'] },
  audioGen: { label: '配音 / 音频', defaultWidth: 280, defaultHeight: 190, defaultFolder: '04-生成任务与版本', inputs: ['in'], outputs: ['out'] },
  gridSplit: { label: '宫格切图', defaultWidth: 300, defaultHeight: 260, defaultFolder: '02-视觉设定与资产', inputs: ['in'], outputs: ['out'] },
  group: { label: '场景编组', defaultWidth: 680, defaultHeight: 420, defaultFolder: '01-剧本与分镜', inputs: ['in'], outputs: ['out'] },
}

export class CanvasEngine {
  constructor(workspaceStore, desk = {}, legacyStore = null) {
    this.store = workspaceStore
    this.desk = desk
    this.legacyStore = legacyStore
    this.customNodeTypes = new Map()
  }

  registerNodeType(type, spec) {
    this.customNodeTypes.set(type, spec)
  }

  nodeTypeMeta(type) {
    return this.customNodeTypes.get(type) || NODE_TYPES[type] || NODE_TYPES.text
  }

  listProjects() {
    return this.store.listProjects()
  }

  getGraph(projectId) {
    return this.store.getGraph(projectId)
  }

  createProject(input) {
    return this.store.createProject(input)
  }

  ensureProject(id, defaults) {
    return this.store.ensureProject(id, defaults)
  }

  updateProject(projectId, patch) {
    return this.store.updateProject(projectId, patch)
  }

  /**
   * Apply a batch of declarative canvas operations atomically with undo support.
   */
  applyOps(projectId,ops = [],options = {}) {
    return this.store.transaction(() => this.applyOperations(projectId,ops,options))
  }

  applyOperations(projectId, ops = [], { undoable = true, label = '画布操作' } = {}) {
    if (!Array.isArray(ops) || !ops.length) return { receipts: [], graph: this.store.getGraph(projectId) }
    if (undoable) this.store.recordUndo(projectId, label)
    const receipts = []
    const aliasToId = new Map()
    const resolveRef = id => (typeof id === 'string' && id.startsWith('$') ? aliasToId.get(id.slice(1)) || id : id)

    for (const op of ops) {
      if (!op || typeof op !== 'object') continue
      switch (op.op) {
        case 'add_node': {
          const meta = this.nodeTypeMeta(op.type)
          const existingNodes = this.store.getGraph(projectId).nodes
          const defaultPos = this._nextFreePosition(existingNodes, op.folderPath || meta.defaultFolder)
          const [node] = this.store.upsertNodes(projectId, [{
            id: op.id,
            type: op.type || 'text',
            label: op.label || meta.label,
            folderPath: op.folderPath || meta.defaultFolder,
            x: op.x ?? defaultPos.x,
            y: op.y ?? defaultPos.y,
            width: op.width ?? meta.defaultWidth,
            height: op.height ?? meta.defaultHeight,
            data: op.data || {},
            zIndex: op.zIndex ?? (op.type === 'group' ? -1 : 1),
          }], { undoable: false })
          if (op.as) aliasToId.set(String(op.as), node.id)
          receipts.push({ op: 'add_node', nodeId: node.id, label: node.label })
          break
        }
        case 'update_node': {
          const nodeId = resolveRef(op.nodeId || op.id)
          if (!nodeId) break
          const [node] = this.store.upsertNodes(projectId, [{
            id: nodeId,
            type: op.type,
            label: op.label,
            folderPath: op.folderPath,
            x: op.x,
            y: op.y,
            width: op.width,
            height: op.height,
            data: op.data,
            replaceData: op.replaceData,
            zIndex: op.zIndex,
          }], { undoable: false })
          receipts.push({ op: 'update_node', nodeId: node.id, label: node.label })
          break
        }
        case 'move_nodes': {
          const moves = (op.moves || []).map(m => ({
            id: resolveRef(m.nodeId || m.id),
            x: m.x,
            y: m.y,
            ...(m.width !== undefined && { width: m.width }),
            ...(m.height !== undefined && { height: m.height }),
          })).filter(m => m.id)
          if (moves.length) {
            this.store.upsertNodes(projectId, moves, { undoable: false })
            receipts.push({ op: 'move_nodes', count: moves.length })
          }
          break
        }
        case 'delete_nodes': {
          const ids = (op.nodeIds || []).map(resolveRef).filter(Boolean)
          if (ids.length) {
            this.store.deleteNodes(projectId, ids, { undoable: false })
            receipts.push({ op: 'delete_nodes', nodeIds: ids })
          }
          break
        }
        case 'connect': {
          const list = (op.edges || [{
            sourceNodeId: op.sourceNodeId,
            sourceHandle: op.sourceHandle,
            targetNodeId: op.targetNodeId,
            targetHandle: op.targetHandle,
            kind: op.kind,
          }]).map(e => ({
            ...e,
            sourceNodeId: resolveRef(e.sourceNodeId),
            targetNodeId: resolveRef(e.targetNodeId),
          })).filter(e => e.sourceNodeId && e.targetNodeId)
          if (list.length) {
            const edges = this.store.connectEdges(projectId, list, { undoable: false })
            receipts.push({ op: 'connect', edgeIds: edges.map(e => e.id) })
          }
          break
        }
        case 'disconnect': {
          const ids = (op.edgeIds || []).filter(Boolean)
          if (ids.length) {
            this.store.disconnectEdges(projectId, ids, { undoable: false })
            receipts.push({ op: 'disconnect', edgeIds: ids })
          }
          break
        }
        case 'auto_layout': {
          this.autoLayout(projectId, { undoable: false })
          receipts.push({ op: 'auto_layout' })
          break
        }
        case 'update_memory': {
          this.store.updateProject(projectId, { memory: op.values || op.memory || {} })
          receipts.push({ op: 'update_memory' })
          break
        }
        case 'set_viewport': {
          this.store.updateProject(projectId, { viewport: op.viewport || {} })
          receipts.push({ op: 'set_viewport' })
          break
        }
        default:
          break
      }
    }

    const graph = this.store.getGraph(projectId)
    this.store.emitProjectEvent(projectId, 'graph.changed', { reason: label, receipts, graph })
    return { receipts, aliases: Object.fromEntries(aliasToId), graph }
  }

  _nextFreePosition(nodes, folderPath) {
    const laneIndex = Math.max(0, DEFAULT_PROJECT_FOLDERS.indexOf(folderPath))
    const sameLane = nodes.filter(n => n.folderPath === folderPath && n.type !== 'group')
    const baseY = 60 + laneIndex * 420
    const x = 80 + sameLane.length * 360
    return { x, y: baseY }
  }

  /**
   * Organize all nodes by folder lane cleanly so the canvas stays readable.
   */
  autoLayout(projectId, { undoable = true } = {}) {
    const { nodes } = this.store.getGraph(projectId)
    if (!nodes.length) return []
    const byFolder = new Map()
    for (const folder of DEFAULT_PROJECT_FOLDERS) byFolder.set(folder, [])
    for (const node of nodes) {
      if (node.type === 'group') continue
      const key = byFolder.has(node.folderPath) ? node.folderPath : '01-剧本与分镜'
      byFolder.get(key).push(node)
    }
    const moves = []
    let laneY = 60
    for (const [, list] of byFolder) {
      if (!list.length) continue
      let cursorX = 80
      let maxH = 220
      for (const node of list) {
        moves.push({ id: node.id, x: cursorX, y: laneY })
        cursorX += (node.width || 300) + 64
        maxH = Math.max(maxH, node.height || 220)
      }
      laneY += maxH + 110
    }
    if (moves.length) this.store.upsertNodes(projectId, moves, { undoable, label: '自动整理画布' })
    return moves
  }

  /**
   * Inspect a local project media asset via ffprobe, accepting asset ID, title, @mention, or src.
   */
  async inspectMedia(projectId, query, signal) {
    const asset = this.store.resolveProjectAsset(projectId, query)
    const src = asset?.filePath || query
    const fileStore = { filesDir: this.store.filesDir }
    const probed = await inspectMediaFile(fileStore, src, signal)
    if (asset?.id && probed.duration > 0 && (asset.durationSec !== probed.duration || asset.width !== probed.width)) {
      this.store.db.prepare(`
        UPDATE media_assets SET bytes = ?, duration_sec = ?, width = ?, height = ?, has_audio = ? WHERE id = ?
      `).run(probed.bytes, probed.duration, probed.width, probed.height, probed.hasAudio ? 1 : 0, asset.id)
    }
    return {
      assetId: asset?.id || '',
      title: asset?.title || query,
      ...probed,
    }
  }

  /**
   * Split an oversized local video (>24MB / >15s) and register clips as media_assets + canvas nodes.
   */
  async splitMedia(projectId, { query, maxClipSeconds = 10, maxClips = 24, createNodes = true } = {}, signal) {
    const asset = this.store.resolveProjectAsset(projectId, query)
    if (!asset) throw Object.assign(new Error('找不到要切片的本地项目视频素材。'), { status: 404 })
    const adapterStore = {
      filesDir: this.store.filesDir,
      read: async () => ({ items: [{ id: projectId, materials: [asset], videoProject: { shots: [] } }] }),
      mutate: async (_label, fn) => {
        const draft = { items: [{ id: projectId, materials: [asset], videoProject: { shots: [] } }] }
        fn(draft)
        return draft
      },
    }
    const split = await splitReferenceVideo(adapterStore, projectId, {
      src: asset.filePath,
      maxClipSeconds,
      maxClips,
      saveToProject: false,
    }, signal)
    const addedAssets = []
    const nodeOps = []
    for (const clip of split.clips) {
      const saved = this.store.addAsset(projectId, {
        kind: 'video',
        title: clip.title,
        filePath: clip.src,
        durationSec: clip.duration,
        folderPath: '03-参考与素材',
        meta: { splitFrom: asset.filePath, from: clip.from, shotNumber: clip.shotNumber },
      })
      addedAssets.push(saved)
      if (createNodes) {
        nodeOps.push({
          op: 'add_node',
          type: 'media',
          label: clip.title,
          folderPath: '03-参考与素材',
          data: { assetId: saved.id, kind: 'video', src: saved.filePath, durationSec: clip.duration },
        })
      }
    }
    if (nodeOps.length) this.applyOps(projectId, nodeOps, { undoable: true, label: '自动切片入画布' })
    return { ...split, assets: addedAssets }
  }

  /**
   * Collect upstream connected inputs (reference images, keyframes, audio, prompt text) for a generation node.
   */
  resolveNodeInputs(projectId, nodeId) {
    const { nodes, edges } = this.store.getGraph(projectId)
    const byId = new Map(nodes.map(n => [n.id, n]))
    const incoming = edges.filter(e => e.targetNodeId === nodeId)
    const inputs = { texts: [], images: [], videos: [], audios: [], warnings: [] }
    for (const edge of incoming) {
      const srcNode = byId.get(edge.sourceNodeId)
      if (!srcNode) continue
      const d = srcNode.data || {}
      if (srcNode.type === 'text' && d.text) {
        inputs.texts.push({ nodeId: srcNode.id, label: srcNode.label, text: d.text })
      } else if ((srcNode.type === 'imageGen' || (srcNode.type === 'media' && d.kind === 'image')) && d.src) {
        inputs.images.push({ nodeId: srcNode.id, label: srcNode.label, src: d.src })
      } else if ((srcNode.type === 'videoGen' || (srcNode.type === 'media' && d.kind === 'video')) && d.src) {
        if ((d.bytes && d.bytes > VIDEO_REFERENCE_MAX_BYTES) || (d.durationSec && d.durationSec > VIDEO_REFERENCE_MAX_SECONDS)) {
          inputs.warnings.push(`上游视频「${srcNode.label}」超过 24 MB / 15 秒上限，已跳过直接引用，建议先切片。`)
        } else {
          inputs.videos.push({ nodeId: srcNode.id, label: srcNode.label, src: d.src })
        }
      } else if ((srcNode.type === 'audioGen' || (srcNode.type === 'media' && d.kind === 'audio')) && d.src) {
        inputs.audios.push({ nodeId: srcNode.id, label: srcNode.label, src: d.src })
      }
    }
    return inputs
  }

  /**
   * Execute single-node media generation (image / audio / video) using the desk's configured NewAPI adapters.
   */
  async runNodeGeneration(projectId, nodeId, { modelId, signal } = {}) {
    const node = this.store.getNode(nodeId)
    if (!node || node.projectId !== projectId) throw Object.assign(new Error('找不到目标画布节点。'), { status: 404 })
    const kind = node.type === 'imageGen' ? 'image' : node.type === 'videoGen' ? 'video' : node.type === 'audioGen' ? 'audio' : null
    if (!kind) throw Object.assign(new Error('该节点类型不支持媒体生成。'), { status: 400 })

    const upstream = this.resolveNodeInputs(projectId, nodeId)
    const prompt = String(node.data?.prompt || upstream.texts.map(t => t.text).join('\n') || '').trim()
    if (!prompt) throw Object.assign(new Error('请先填写节点提示词或连接上游脚本文档。'), { status: 400 })

    const adapter = ({ image: this.desk.imageAdapter, video: this.desk.video?.adapter, audio: this.desk.audioAdapter })[kind]
    if (!adapter) throw Object.assign(new Error(`当前工作台尚未配置 ${kind} 模型服务。`), { status: 503 })

    const available = (await adapter.list()).filter(row => !row.unavailableReason)
    const settings = await this.desk.settings?.readRaw?.().catch(() => ({})) || {}
    const wanted = modelId || node.data?.modelId || settings.modelDefaults?.[kind]
    const chosen = (wanted && available.find(r => r.id === wanted || r.label === wanted || r.aliases?.includes(wanted))) || available[0]
    if (!chosen) throw Object.assign(new Error(`没有可用的 ${kind} 生成模型，请先在模型配置中登录并选择渠道。`), { status: 400 })

    const job = this.store.createJob(projectId, {
      nodeId,
      kind,
      providerId: chosen.id,
      modelId: chosen.label || chosen.id,
      status: 'running',
      request: { prompt, ratio: node.data?.ratio || '16:9', seconds: node.data?.seconds || 5, upstream },
    })
    this.store.upsertNodes(projectId, [{
      id: nodeId,
      data: { status: 'running', activeJobId: job.id, error: '' },
    }], { undoable: false })

    try {
      if (kind === 'image' || kind === 'audio') {
        const result = await adapter.generate({
          provider: chosen.id,
          prompt,
          ratio: node.data?.ratio || '16:9',
          references: upstream.images,
          signal,
        })
        const ext = result?.ext || (kind === 'audio' ? '.mp3' : '.png')
        const fileName = `f_${randomUUID().replace(/-/g, '').slice(0, 12)}${ext}`
        const buf = Buffer.isBuffer(result?.buffer) ? result.buffer : Buffer.from(result?.data || '', 'base64')
        await writeFile(join(this.store.filesDir, fileName), buf)
        const src = `media-desk/files/${fileName}`
        const asset = this.store.addAsset(projectId, {
          kind,
          title: `${node.label || kind} · 生成产物`,
          filePath: src,
          bytes: buf.length,
          folderPath: node.folderPath || '04-生成任务与版本',
          meta: { nodeId, jobId: job.id, modelId: chosen.id },
        })
        const versions = [...(Array.isArray(node.data?.versions) ? node.data.versions : []), {
          id: job.id,
          assetId: asset.id,
          src,
          modelId: chosen.label || chosen.id,
          createdAt: asset.createdAt,
        }]
        this.store.upsertNodes(projectId, [{
          id: nodeId,
          data: { status: 'completed', src, assetId: asset.id, activeVersionId: job.id, versions, error: '' },
        }], { undoable: false })
        const doneJob = this.store.updateJob(job.id, { status: 'completed', outputAssetId: asset.id })
        return { job: doneJob, asset, node: this.store.getNode(nodeId) }
      }

      // Video generation: delegate to adapter.submit / generate if available
      if (typeof adapter.generate === 'function') {
        const result = await adapter.generate({
          provider: chosen.id,
          prompt,
          ratio: node.data?.ratio || '16:9',
          seconds: Number(node.data?.seconds) || 5,
          references: [...upstream.images, ...upstream.videos],
          signal,
        })
        if (result?.buffer) {
          const fileName = `f_${randomUUID().replace(/-/g, '').slice(0, 12)}${result.ext || '.mp4'}`
          await writeFile(join(this.store.filesDir, fileName), result.buffer)
          const src = `media-desk/files/${fileName}`
          const asset = this.store.addAsset(projectId, {
            kind: 'video',
            title: `${node.label || '视频分镜'} · 成片`,
            filePath: src,
            bytes: result.buffer.length,
            durationSec: Number(node.data?.seconds) || 5,
            folderPath: '04-生成任务与版本',
            meta: { nodeId, jobId: job.id, modelId: chosen.id },
          })
          const versions = [...(Array.isArray(node.data?.versions) ? node.data.versions : []), {
            id: job.id, assetId: asset.id, src, modelId: chosen.label || chosen.id, createdAt: asset.createdAt,
          }]
          this.store.upsertNodes(projectId, [{
            id: nodeId,
            data: { status: 'completed', src, assetId: asset.id, activeVersionId: job.id, versions, error: '' },
          }], { undoable: false })
          return { job: this.store.updateJob(job.id, { status: 'completed', outputAssetId: asset.id }), asset, node: this.store.getNode(nodeId) }
        }
      }
      throw new Error('视频异步生成请确认模型与渠道配置后再提交。')
    } catch (error) {
      this.store.updateJob(job.id, { status: 'failed', error: error.message })
      this.store.upsertNodes(projectId, [{
        id: nodeId,
        data: { status: 'failed', error: error.message },
      }], { undoable: false })
      throw error
    }
  }

  /**
   * Prepare a direct FreeCut editing session from selected video nodes or project video assets.
   */
  async prepareFreeCutSession(projectId, { title, assetIds = [], nodeIds = [] } = {}, signal) {
    const graph = this.store.getGraph(projectId)
    const clipCandidates = []
    if (nodeIds.length) {
      const nodeMap = new Map(graph.nodes.map(n => [n.id, n]))
      for (const nid of nodeIds) {
        const n = nodeMap.get(nid)
        if (n?.data?.src && (n.type === 'videoGen' || n.data?.kind === 'video')) {
          clipCandidates.push({ nodeId: n.id, assetId: n.data.assetId || '', title: n.label || '视频片段', src: n.data.src })
        }
      }
    }
    if (!clipCandidates.length && assetIds.length) {
      const assetMap = new Map(graph.assets.map(a => [a.id, a]))
      for (const aid of assetIds) {
        const a = assetMap.get(aid)
        if (a && a.kind === 'video') clipCandidates.push({ assetId: a.id, title: a.title, src: a.filePath })
      }
    }
    if (!clipCandidates.length) {
      for (const a of graph.assets.filter(a => a.kind === 'video' && !a.meta?.splitFrom)) {
        clipCandidates.push({ assetId: a.id, title: a.title, src: a.filePath })
      }
    }
    if (!clipCandidates.length) {
      throw Object.assign(new Error('当前项目暂无可剪辑的视频素材，请先拖入视频/录屏或生成分镜视频。'), { status: 400 })
    }

    const clips = []
    for (const c of clipCandidates) {
      const probed = await this.inspectMedia(projectId, c.assetId || c.src, signal).catch(() => null)
      clips.push({
        id: randomUUID().slice(0, 8),
        nodeId: c.nodeId || '',
        assetId: c.assetId || '',
        title: c.title,
        src: c.src,
        durationSec: probed?.duration || 0,
        width: probed?.width || 0,
        height: probed?.height || 0,
        hasAudio: Boolean(probed?.hasAudio),
      })
    }

    const session = this.store.upsertFreeCutSession(projectId, {
      title: title || `${graph.project.title} · 剪辑工程`,
      clips,
    })
    return session
  }
}
