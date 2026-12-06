// Transactional SQLite WorkspaceStore: single source of truth for projects, canvas graph,
// media assets, chat messages, generation jobs, FreeCut sessions, undo/redo, and SSE broadcasts.
import { EventEmitter } from 'node:events'
import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync } from 'node:fs'
import { basename, join, resolve, sep } from 'node:path'
import { DEFAULT_PROJECT_FOLDERS, openWorkspaceDb } from './schema.js'

const MAX_UNDO_DEPTH = 40
const REVISION_STAMP = Symbol('graph-revision')

function nowIso() {
  return new Date().toISOString()
}

function makeId(prefix) {
  return `${prefix}_${randomUUID().replace(/-/g, '').slice(0, 12)}`
}

function parseJson(raw, fallback) {
  if (!raw || typeof raw !== 'string') return fallback
  try {
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function normalizeToken(value) {
  return String(value || '')
    .trim()
    .replace(/^[「『“"'@]+|[」』”"']+$/g, '')
    .trim()
    .toLowerCase()
}

function stripExt(value) {
  return normalizeToken(value).replace(/\.[a-z0-9]{1,8}$/i, '')
}

export class WorkspaceStore extends EventEmitter {
  constructor(rootDir, { dbFileName = 'workspace.db', filesDir } = {}) {
    super()
    this.setMaxListeners(100)
    this.root = rootDir
    this.dbPath = join(rootDir, dbFileName)
    this.filesDir = filesDir || join(rootDir, 'files')
    mkdirSync(this.filesDir, { recursive: true })
    this.db = openWorkspaceDb(this.dbPath)
    this.db.exec("CREATE TABLE IF NOT EXISTS canvas_history(id INTEGER PRIMARY KEY AUTOINCREMENT,project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,stack TEXT NOT NULL,label TEXT NOT NULL,snapshot_json TEXT NOT NULL)")
    this.transactionDepth = 0
    this.pendingEvents = []
  }

  close() {
    try {
      this.db.close()
    } catch { /* already closed */ }
  }

  emitProjectEvent(projectId, type, payload = {}) {
    const event = { type, projectId, at: nowIso(), ...payload }
    if (!payload[REVISION_STAMP] && ['nodes.upserted','nodes.deleted','edges.connected','edges.disconnected','graph.changed','canvas.saved'].includes(type)) {
      this.trackGraphRevision?.(projectId)
      event[REVISION_STAMP] = true
    }
    if (this.transactionDepth) {
      this.pendingEvents.push(event)
      return event
    }
    this.emit('event', event)
    this.emit(`project:${projectId}`, event)
    return event
  }

  subscribeProject(projectId, listener) {
    const key = `project:${projectId}`
    this.on(key, listener)
    return () => this.off(key, listener)
  }

  transaction(fn) {
    const depth = this.transactionDepth
    const eventCount = this.pendingEvents.length
    const savepoint = `workspace_${depth}`
    this.db.exec(depth ? `SAVEPOINT ${savepoint}` : 'BEGIN IMMEDIATE')
    this.transactionDepth++
    let result
    try {
      result = fn()
      if (result?.then) throw new TypeError('SQLite transactions must be synchronous')
      this.db.exec(depth ? `RELEASE SAVEPOINT ${savepoint}` : 'COMMIT')
    } catch (error) {
      this.transactionDepth--
      this.pendingEvents.splice(eventCount)
      try {
        this.db.exec(depth ? `ROLLBACK TO SAVEPOINT ${savepoint}` : 'ROLLBACK')
        if (depth) this.db.exec(`RELEASE SAVEPOINT ${savepoint}`)
      } catch { /* preserve the original error */ }
      throw error
    }
    this.transactionDepth--
    if (!depth) {
      const events=this.pendingEvents.splice(0)
      for (const event of events) this.emitProjectEvent(event.projectId,event.type,event)
    }
    return result
  }

  // ---- Projects ----

  _hydrateProject(row) {
    if (!row) return null
    return {
      id: row.id,
      title: row.title,
      brief: row.brief,
      aspectRatio: row.aspect_ratio,
      styleId: row.style_id,
      memory: parseJson(row.memory_json, {}),
      viewport: parseJson(row.viewport_json, { x: 0, y: 0, zoom: 1 }),
      folders: parseJson(row.folders_json, DEFAULT_PROJECT_FOLDERS),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }
  }

  listProjects() {
    const rows = this.db.prepare('SELECT * FROM projects ORDER BY updated_at DESC').all()
    return rows.map(row => this._hydrateProject(row))
  }

  getProject(id) {
    const row = this.db.prepare('SELECT * FROM projects WHERE id = ?').get(id)
    return this._hydrateProject(row)
  }

  ensureProject(id, defaults = {}) {
    const existing = id ? this.getProject(id) : null
    if (existing) return existing
    return this.createProject({ id, ...defaults })
  }

  createProject({ id, title = '未命名创作项目', brief = '', aspectRatio = '16:9', styleId = '', memory = {}, folders = DEFAULT_PROJECT_FOLDERS } = {}) {
    const projectId = id || makeId('prj')
    const now = nowIso()
    const cleanFolders = Array.isArray(folders) && folders.length ? [...new Set(folders)] : [...DEFAULT_PROJECT_FOLDERS]
    this.db.prepare(`
      INSERT INTO projects (id, title, brief, aspect_ratio, style_id, memory_json, viewport_json, folders_json, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      projectId,
      String(title || '未命名创作项目').trim().slice(0, 180),
      String(brief || '').slice(0, 20000),
      String(aspectRatio || '16:9'),
      String(styleId || ''),
      JSON.stringify(memory || {}),
      JSON.stringify({ x: 0, y: 0, zoom: 1 }),
      JSON.stringify(cleanFolders),
      now,
      now,
    )
    const created = this.getProject(projectId)
    this.emitProjectEvent(projectId, 'project.created', { project: created })
    return created
  }

  updateProject(id, patch = {}) {
    const current = this.getProject(id)
    if (!current) throw Object.assign(new Error('找不到指定的创作项目。'), { status: 404 })
    const next = {
      title: patch.title !== undefined ? String(patch.title).trim().slice(0, 180) || current.title : current.title,
      brief: patch.brief !== undefined ? String(patch.brief).slice(0, 20000) : current.brief,
      aspectRatio: patch.aspectRatio !== undefined ? String(patch.aspectRatio) : current.aspectRatio,
      styleId: patch.styleId !== undefined ? String(patch.styleId) : current.styleId,
      memory: patch.memory !== undefined ? { ...current.memory, ...patch.memory } : current.memory,
      viewport: patch.viewport !== undefined ? { ...current.viewport, ...patch.viewport } : current.viewport,
      folders: Array.isArray(patch.folders) && patch.folders.length ? [...new Set(patch.folders)] : current.folders,
    }
    const now = nowIso()
    this.db.prepare(`
      UPDATE projects
      SET title = ?, brief = ?, aspect_ratio = ?, style_id = ?, memory_json = ?, viewport_json = ?, folders_json = ?, updated_at = ?
      WHERE id = ?
    `).run(
      next.title,
      next.brief,
      next.aspectRatio,
      next.styleId,
      JSON.stringify(next.memory),
      JSON.stringify(next.viewport),
      JSON.stringify(next.folders),
      now,
      id,
    )
    const updated = this.getProject(id)
    this.emitProjectEvent(id, 'project.updated', { project: updated })
    return updated
  }

  deleteProject(id) {
    const result = this.db.prepare('DELETE FROM projects WHERE id = ?').run(id)
    return result.changes > 0
  }

  // ---- Graph Snapshot & Undo / Redo ----

  _hydrateNode(row) {
    if (!row) return null
    return {
      id: row.id,
      projectId: row.project_id,
      type: row.type,
      label: row.label,
      folderPath: row.folder_path,
      x: row.x,
      y: row.y,
      width: row.width,
      height: row.height,
      data: parseJson(row.data_json, {}),
      zIndex: row.z_index,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }
  }

  _hydrateEdge(row) {
    if (!row) return null
    return {
      id: row.id,
      projectId: row.project_id,
      sourceNodeId: row.source_node_id,
      sourceHandle: row.source_handle,
      targetNodeId: row.target_node_id,
      targetHandle: row.target_handle,
      kind: row.kind,
      createdAt: row.created_at,
    }
  }

  getGraph(projectId) {
    const project = this.getProject(projectId)
    if (!project) throw Object.assign(new Error('找不到指定的创作项目。'), { status: 404 })
    const nodes = this.db.prepare('SELECT * FROM canvas_nodes WHERE project_id = ? ORDER BY z_index ASC, created_at ASC').all(projectId).map(r => this._hydrateNode(r))
    const edges = this.db.prepare('SELECT * FROM canvas_edges WHERE project_id = ? ORDER BY created_at ASC').all(projectId).map(r => this._hydrateEdge(r))
    const assets = this.listAssets(projectId)
    const jobs = this.listJobs(projectId)
    const freecutSessions = this.listFreeCutSessions(projectId)
    const undoDepth = this.db.prepare("SELECT COUNT(*) AS n FROM canvas_history WHERE project_id=? AND stack='undo'").get(projectId).n
    const redoDepth = this.db.prepare("SELECT COUNT(*) AS n FROM canvas_history WHERE project_id=? AND stack='redo'").get(projectId).n
    return { project, nodes, edges, assets, jobs, freecutSessions, canUndo: undoDepth > 0, canRedo: redoDepth > 0 }
  }

  _captureGraphSnapshot(projectId) {
    const nodes = this.db.prepare('SELECT * FROM canvas_nodes WHERE project_id = ?').all(projectId)
    const edges = this.db.prepare('SELECT * FROM canvas_edges WHERE project_id = ?').all(projectId)
    return { nodes, edges }
  }

  _restoreGraphSnapshot(projectId, snapshot) {
    this.transaction(() => {
      this.db.prepare('DELETE FROM canvas_edges WHERE project_id = ?').run(projectId)
      this.db.prepare('DELETE FROM canvas_nodes WHERE project_id = ?').run(projectId)
      const insertNode = this.db.prepare(`
        INSERT INTO canvas_nodes (id, project_id, type, label, folder_path, x, y, width, height, data_json, z_index, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      for (const n of snapshot.nodes) {
        insertNode.run(n.id, n.project_id, n.type, n.label, n.folder_path, n.x, n.y, n.width, n.height, n.data_json, n.z_index, n.created_at, n.updated_at)
      }
      const insertEdge = this.db.prepare(`
        INSERT INTO canvas_edges (id, project_id, source_node_id, source_handle, target_node_id, target_handle, kind, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `)
      for (const e of snapshot.edges) {
        insertEdge.run(e.id, e.project_id, e.source_node_id, e.source_handle, e.target_node_id, e.target_handle, e.kind, e.created_at)
      }
      this.db.prepare('UPDATE projects SET updated_at = ? WHERE id = ?').run(nowIso(), projectId)
    })
  }

  recordUndo(projectId, label = '画布修改') {
    this.db.prepare("DELETE FROM canvas_history WHERE project_id=? AND stack='redo'").run(projectId)
    this.db.prepare('INSERT INTO canvas_history(project_id,stack,label,snapshot_json) VALUES(?,?,?,?)').run(projectId,'undo',label,JSON.stringify(this._captureGraphSnapshot(projectId)))
    this.db.prepare("DELETE FROM canvas_history WHERE project_id=? AND stack='undo' AND id NOT IN (SELECT id FROM canvas_history WHERE project_id=? AND stack='undo' ORDER BY id DESC LIMIT ?)").run(projectId,projectId,MAX_UNDO_DEPTH)
  }

  undo(projectId) { return this.restoreHistory(projectId,'undo','redo') }
  redo(projectId) { return this.restoreHistory(projectId,'redo','undo') }

  restoreHistory(projectId,source,target) {
    return this.transaction(() => {
      const entry=this.db.prepare('SELECT * FROM canvas_history WHERE project_id=? AND stack=? ORDER BY id DESC LIMIT 1').get(projectId,source)
      if(!entry)return {ok:false,graph:this.getGraph(projectId)}
      const current=this._captureGraphSnapshot(projectId)
      this._restoreGraphSnapshot(projectId,JSON.parse(entry.snapshot_json))
      this.db.prepare('DELETE FROM canvas_history WHERE id=?').run(entry.id)
      this.db.prepare('INSERT INTO canvas_history(project_id,stack,label,snapshot_json) VALUES(?,?,?,?)').run(projectId,target,entry.label,JSON.stringify(current))
      const graph=this.getGraph(projectId)
      this.emitProjectEvent(projectId,'graph.changed',{reason:source,label:entry.label,graph})
      return {ok:true,label:entry.label,graph}
    })
  }

  // ---- Nodes & Edges ----

  getNode(nodeId) {
    const row = this.db.prepare('SELECT * FROM canvas_nodes WHERE id = ?').get(nodeId)
    return this._hydrateNode(row)
  }

  upsertNodes(projectId, nodeSpecs = [], { undoable = true, label = '更新节点' } = {}) {
    if (!Array.isArray(nodeSpecs) || !nodeSpecs.length) return []
    const now = nowIso()
    const createdOrUpdated = []
    this.transaction(() => {
      if (undoable) this.recordUndo(projectId, label)
      const insertStmt = this.db.prepare(`
        INSERT INTO canvas_nodes (id, project_id, type, label, folder_path, x, y, width, height, data_json, z_index, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      const updateStmt = this.db.prepare(`
        UPDATE canvas_nodes
        SET type = ?, label = ?, folder_path = ?, x = ?, y = ?, width = ?, height = ?, data_json = ?, z_index = ?, updated_at = ?
        WHERE id = ? AND project_id = ?
      `)
      for (const spec of nodeSpecs) {
        const existing = spec.id ? this.getNode(spec.id) : null
        if (existing && existing.projectId === projectId) {
          const mergedData = spec.replaceData ? (spec.data || {}) : { ...existing.data, ...(spec.data || {}) }
          updateStmt.run(
            spec.type || existing.type,
            spec.label !== undefined ? String(spec.label).slice(0, 180) : existing.label,
            spec.folderPath || existing.folderPath,
            Number.isFinite(Number(spec.x)) ? Number(spec.x) : existing.x,
            Number.isFinite(Number(spec.y)) ? Number(spec.y) : existing.y,
            Number.isFinite(Number(spec.width)) ? Number(spec.width) : existing.width,
            Number.isFinite(Number(spec.height)) ? Number(spec.height) : existing.height,
            JSON.stringify(mergedData),
            Number.isFinite(Number(spec.zIndex)) ? Number(spec.zIndex) : existing.zIndex,
            now,
            existing.id,
            projectId,
          )
          createdOrUpdated.push(this.getNode(existing.id))
        } else {
          const nodeId = spec.id || makeId('nd')
          insertStmt.run(
            nodeId,
            projectId,
            String(spec.type || 'text'),
            String(spec.label || '').slice(0, 180),
            String(spec.folderPath || '01-剧本与分镜'),
            Number.isFinite(Number(spec.x)) ? Number(spec.x) : 80,
            Number.isFinite(Number(spec.y)) ? Number(spec.y) : 80,
            Number.isFinite(Number(spec.width)) ? Number(spec.width) : 300,
            Number.isFinite(Number(spec.height)) ? Number(spec.height) : 200,
            JSON.stringify(spec.data || {}),
            Number.isFinite(Number(spec.zIndex)) ? Number(spec.zIndex) : 0,
            now,
            now,
          )
          createdOrUpdated.push(this.getNode(nodeId))
        }
      }
      this.db.prepare('UPDATE projects SET updated_at = ? WHERE id = ?').run(now, projectId)
    })
    this.emitProjectEvent(projectId, 'nodes.upserted', { nodes: createdOrUpdated })
    return createdOrUpdated
  }

  deleteNodes(projectId, nodeIds = [], { undoable = true } = {}) {
    const ids = [...new Set((nodeIds || []).filter(Boolean))]
    if (!ids.length) return []
    const now = nowIso()
    this.transaction(() => {
      if (undoable) this.recordUndo(projectId, '删除节点')
      const del = this.db.prepare('DELETE FROM canvas_nodes WHERE id = ? AND project_id = ?')
      for (const id of ids) del.run(id, projectId)
      this.db.prepare('UPDATE projects SET updated_at = ? WHERE id = ?').run(now, projectId)
    })
    this.emitProjectEvent(projectId, 'nodes.deleted', { nodeIds: ids })
    return ids
  }

  connectEdges(projectId, edgeSpecs = [], { undoable = true } = {}) {
    if (!Array.isArray(edgeSpecs) || !edgeSpecs.length) return []
    const now = nowIso()
    const created = []
    this.transaction(() => {
      if (undoable) this.recordUndo(projectId, '连接节点')
      const checkDup = this.db.prepare(`
        SELECT id FROM canvas_edges
        WHERE project_id = ? AND source_node_id = ? AND source_handle = ? AND target_node_id = ? AND target_handle = ?
      `)
      const insert = this.db.prepare(`
        INSERT INTO canvas_edges (id, project_id, source_node_id, source_handle, target_node_id, target_handle, kind, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `)
      for (const spec of edgeSpecs) {
        if (!spec?.sourceNodeId || !spec?.targetNodeId || spec.sourceNodeId === spec.targetNodeId) continue
        const sh = String(spec.sourceHandle || 'out')
        const th = String(spec.targetHandle || 'in')
        const existing = checkDup.get(projectId, spec.sourceNodeId, sh, spec.targetNodeId, th)
        if (existing) {
          created.push(this._hydrateEdge(this.db.prepare('SELECT * FROM canvas_edges WHERE id = ?').get(existing.id)))
          continue
        }
        const edgeId = spec.id || makeId('ed')
        insert.run(edgeId, projectId, spec.sourceNodeId, sh, spec.targetNodeId, th, String(spec.kind || 'reference'), now)
        created.push(this._hydrateEdge(this.db.prepare('SELECT * FROM canvas_edges WHERE id = ?').get(edgeId)))
      }
      this.db.prepare('UPDATE projects SET updated_at = ? WHERE id = ?').run(now, projectId)
    })
    this.emitProjectEvent(projectId, 'edges.connected', { edges: created })
    return created
  }

  disconnectEdges(projectId, edgeIds = [], { undoable = true } = {}) {
    const ids = [...new Set((edgeIds || []).filter(Boolean))]
    if (!ids.length) return []
    const now = nowIso()
    this.transaction(() => {
      if (undoable) this.recordUndo(projectId, '断开连线')
      const del = this.db.prepare('DELETE FROM canvas_edges WHERE id = ? AND project_id = ?')
      for (const id of ids) del.run(id, projectId)
      this.db.prepare('UPDATE projects SET updated_at = ? WHERE id = ?').run(now, projectId)
    })
    this.emitProjectEvent(projectId, 'edges.disconnected', { edgeIds: ids })
    return ids
  }

  // ---- Media Assets ----

  _hydrateAsset(row) {
    if (!row) return null
    return {
      id: row.id,
      projectId: row.project_id,
      kind: row.kind,
      title: row.title,
      filePath: row.file_path,
      src: row.file_path,
      mimeType: row.mime_type,
      bytes: row.bytes,
      durationSec: row.duration_sec,
      width: row.width,
      height: row.height,
      hasAudio: Boolean(row.has_audio),
      folderPath: row.folder_path,
      meta: parseJson(row.meta_json, {}),
      createdAt: row.created_at,
    }
  }

  listAssets(projectId) {
    return this.db.prepare('SELECT * FROM media_assets WHERE project_id = ? ORDER BY created_at DESC').all(projectId).map(r => this._hydrateAsset(r))
  }

  getAsset(assetId) {
    return this._hydrateAsset(this.db.prepare('SELECT * FROM media_assets WHERE id = ?').get(assetId))
  }

  addAsset(projectId, asset) {
    const id = asset.id || makeId('ast')
    const now = nowIso()
    const filePath = String(asset.filePath || asset.src || '').replace(/^\//, '')
    this.db.prepare(`
      INSERT INTO media_assets (id, project_id, kind, title, file_path, mime_type, bytes, duration_sec, width, height, has_audio, folder_path, meta_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      projectId,
      String(asset.kind || 'image'),
      String(asset.title || basename(filePath) || '未命名素材').slice(0, 180),
      filePath,
      String(asset.mimeType || ''),
      Number(asset.bytes) || 0,
      Number(asset.durationSec) || 0,
      Number(asset.width) || 0,
      Number(asset.height) || 0,
      asset.hasAudio ? 1 : 0,
      String(asset.folderPath || '03-参考与素材'),
      JSON.stringify(asset.meta || {}),
      now,
    )
    const created = this.getAsset(id)
    this.emitProjectEvent(projectId, 'asset.added', { asset: created })
    return created
  }

  localFilePath(src) {
    if (typeof src !== 'string') return null
    const prefix = src.startsWith('/media-desk/files/') ? '/media-desk/files/'
      : src.startsWith('media-desk/files/') ? 'media-desk/files/' : null
    if (!prefix) return null
    const name = src.slice(prefix.length)
    if (!name || name.includes('/') || name.includes('\\') || name.startsWith('.')) return null
    const full = resolve(this.filesDir, name)
    return full.startsWith(resolve(this.filesDir) + sep) ? full : null
  }

  resolveProjectAsset(projectId, query) {
    const assets = this.listAssets(projectId)
    const raw = typeof query === 'string'
      ? query.trim().replace(/^[「『“"']+|[」』”"']+$/g, '').trim()
      : ''
    const unmentioned = raw.replace(/^@+/, '').trim()
    const needle = normalizeToken(unmentioned)
    const needleStem = stripExt(unmentioned)

    if (needle) {
      const exact = assets.find(a =>
        normalizeToken(a.id) === needle ||
        normalizeToken(a.filePath) === needle ||
        normalizeToken(basename(a.filePath)) === needle ||
        normalizeToken(a.title) === needle ||
        (needleStem && stripExt(a.title) === needleStem)
      )
      if (exact) return exact

      if (needle.length >= 2) {
        const fuzzy = assets.filter(a => {
          const title = normalizeToken(a.title)
          return title && (title.includes(needle) || needle.includes(title))
        })
        if (fuzzy.length === 1) return fuzzy[0]
      }
    }

    // Check direct file alias like deepoperation/<file> or bare <file>
    const aliasMatch = /^(?:\/?deepoperation\/|\/?assets\/)?([^/\\]+)$/i.exec(unmentioned)
    if (aliasMatch) {
      const candidate = 'media-desk/files/' + aliasMatch[1]
      const full = this.localFilePath(candidate)
      if (full && existsSync(full)) {
        const matched = assets.find(a => a.filePath === candidate)
        return matched || { id: '', projectId, kind: 'video', title: aliasMatch[1], filePath: candidate, src: candidate }
      }
    }

    // Fallback: single primary video in project
    const videos = assets.filter(a => a.kind === 'video' && !a.meta?.splitFrom)
    if (videos.length === 1 && (!needle || !/^https?:\/\//i.test(unmentioned))) {
      return videos[0]
    }
    return null
  }

  // ---- Chat Messages ----

  _hydrateMessage(row) {
    if (!row) return null
    return {
      id: row.id,
      projectId: row.project_id,
      threadId: row.thread_id,
      turnId: row.turn_id,
      role: row.role,
      text: row.text,
      meta: parseJson(row.meta_json, {}),
      createdAt: row.created_at,
    }
  }

  listMessages(projectId, threadId = 'main', limit = 120) {
    const rows = this.db.prepare(`
      SELECT * FROM chat_messages
      WHERE project_id = ? AND thread_id = ?
      ORDER BY created_at DESC, rowid DESC
      LIMIT ?
    `).all(projectId, threadId, limit)
    return rows.reverse().map(r => this._hydrateMessage(r))
  }

  appendMessage(projectId, { id, threadId = 'main', turnId = '', role = 'user', text = '', meta = {} }) {
    const msgId = id || makeId('msg')
    const now = nowIso()
    this.db.prepare(`
      INSERT INTO chat_messages (id, project_id, thread_id, turn_id, role, text, meta_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(msgId, projectId, threadId, turnId, role, String(text || ''), JSON.stringify(meta || {}), now)
    const msg = this._hydrateMessage(this.db.prepare('SELECT * FROM chat_messages WHERE id = ?').get(msgId))
    this.emitProjectEvent(projectId, 'chat.message', { message: msg })
    return msg
  }

  updateMessageMeta(messageId, metaPatch = {}) {
    const current = this._hydrateMessage(this.db.prepare('SELECT * FROM chat_messages WHERE id = ?').get(messageId))
    if (!current) return null
    const nextMeta = { ...current.meta, ...metaPatch }
    this.db.prepare('UPDATE chat_messages SET meta_json = ? WHERE id = ?').run(JSON.stringify(nextMeta), messageId)
    const updated = this._hydrateMessage(this.db.prepare('SELECT * FROM chat_messages WHERE id = ?').get(messageId))
    this.emitProjectEvent(updated.projectId, 'chat.message.updated', { message: updated })
    return updated
  }

  clearMessages(projectId, threadId = 'main') {
    this.db.prepare('DELETE FROM chat_messages WHERE project_id = ? AND thread_id = ?').run(projectId, threadId)
    this.emitProjectEvent(projectId, 'chat.cleared', { threadId })
  }

  // ---- Generation Jobs ----

  _hydrateJob(row) {
    if (!row) return null
    return {
      id: row.id,
      projectId: row.project_id,
      nodeId: row.node_id,
      kind: row.kind,
      providerId: row.provider_id,
      modelId: row.model_id,
      status: row.status,
      request: parseJson(row.request_json, {}),
      outputAssetId: row.output_asset_id,
      cost: parseJson(row.cost_json, {}),
      error: row.error,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }
  }

  listJobs(projectId) {
    return this.db.prepare('SELECT * FROM generation_jobs WHERE project_id = ? ORDER BY created_at DESC LIMIT 100').all(projectId).map(r => this._hydrateJob(r))
  }

  generationJobsForRun(projectId,runId) {
    return this.db.prepare("SELECT * FROM generation_jobs WHERE project_id=? AND json_extract(request_json,'$.runId')=? ORDER BY rowid").all(projectId,runId).map(row=>this._hydrateJob(row))
  }

  getJob(id) {return this._hydrateJob(this.db.prepare('SELECT * FROM generation_jobs WHERE id=?').get(id))}

  createJob(projectId, { id, nodeId, kind, providerId = '', modelId = '', status = 'queued', request = {}, cost = {} }) {
    const jobId = id || makeId('job')
    const now = nowIso()
    this.db.prepare(`
      INSERT INTO generation_jobs (id, project_id, node_id, kind, provider_id, model_id, status, request_json, cost_json, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(jobId, projectId, nodeId, kind, providerId, modelId, status, JSON.stringify(request), JSON.stringify(cost), now, now)
    const job = this._hydrateJob(this.db.prepare('SELECT * FROM generation_jobs WHERE id = ?').get(jobId))
    this.emitProjectEvent(projectId, 'job.updated', { job })
    return job
  }

  generationJobsForNode(projectId,nodeId) {
    return this.db.prepare("SELECT * FROM generation_jobs WHERE project_id=? AND (node_id=? OR json_extract(request_json,'$.nativeInput.nodeId')=?) ORDER BY created_at DESC")
      .all(projectId,nodeId,nodeId).map(row=>this._hydrateJob(row))
  }

  updateJob(jobId, patch = {}) {
    const current = this._hydrateJob(this.db.prepare('SELECT * FROM generation_jobs WHERE id = ?').get(jobId))
    if (!current) return null
    const now = nowIso()
    this.db.prepare(`
      UPDATE generation_jobs
      SET status = ?, output_asset_id = ?, error = ?, cost_json = ?, request_json = ?, updated_at = ?
      WHERE id = ?
    `).run(
      patch.status ?? current.status,
      patch.outputAssetId !== undefined ? patch.outputAssetId : current.outputAssetId,
      patch.error !== undefined ? String(patch.error) : current.error,
      JSON.stringify(patch.cost !== undefined ? patch.cost : current.cost),
      JSON.stringify(patch.request !== undefined ? patch.request : current.request),
      now,
      jobId,
    )
    const updated = this._hydrateJob(this.db.prepare('SELECT * FROM generation_jobs WHERE id = ?').get(jobId))
    this.emitProjectEvent(updated.projectId, 'job.updated', { job: updated })
    return updated
  }

  // ---- FreeCut Sessions ----

  _hydrateFreeCut(row) {
    if (!row) return null
    return {
      id: row.id,
      projectId: row.project_id,
      title: row.title,
      clips: parseJson(row.clips_json, []),
      timeline: parseJson(row.timeline_json, {}),
      revision: row.revision,
      exportAssetId: row.export_asset_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }
  }

  listFreeCutSessions(projectId) {
    return this.db.prepare('SELECT * FROM freecut_sessions WHERE project_id = ? ORDER BY updated_at DESC').all(projectId).map(r => this._hydrateFreeCut(r))
  }

  getFreeCutSession(sessionId) {
    return this._hydrateFreeCut(this.db.prepare('SELECT * FROM freecut_sessions WHERE id = ?').get(sessionId))
  }

  upsertFreeCutSession(projectId, { id, title = '剪辑工程', clips = [], timeline = {}, exportAssetId = null }) {
    const existing = id ? this.getFreeCutSession(id) : null
    const now = nowIso()
    if (existing && existing.projectId === projectId) {
      this.db.prepare(`
        UPDATE freecut_sessions
        SET title = ?, clips_json = ?, timeline_json = ?, revision = revision + 1, export_asset_id = ?, updated_at = ?
        WHERE id = ?
      `).run(title || existing.title, JSON.stringify(clips), JSON.stringify(timeline), exportAssetId ?? existing.exportAssetId, now, existing.id)
      const updated = this.getFreeCutSession(existing.id)
      this.emitProjectEvent(projectId, 'freecut.updated', { session: updated })
      return updated
    }
    const sessionId = id || makeId('fc')
    this.db.prepare(`
      INSERT INTO freecut_sessions (id, project_id, title, clips_json, timeline_json, revision, export_asset_id, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?)
    `).run(sessionId, projectId, title, JSON.stringify(clips), JSON.stringify(timeline), exportAssetId, now, now)
    const created = this.getFreeCutSession(sessionId)
    this.emitProjectEvent(projectId, 'freecut.created', { session: created })
    return created
  }
}
