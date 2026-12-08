import { createHash, randomUUID } from 'node:crypto'

import { chatKey } from '../project-chat.js'

const now = () => new Date().toISOString()
const json = value => JSON.stringify(value ?? null)
const parse = value => value ? JSON.parse(value) : null
export const fingerprint = value => createHash('sha256').update(json(value)).digest('hex')
export const studioError = (code, message, status = 400, details = {}) => Object.assign(new Error(message), { code, status, ...details })

export class StudioRepository {
  constructor(workspace) {
    this.workspace = workspace
    this.db = workspace.db
    this.queueSnapshots=new Map()
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS studio_runs (
        id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id), thread_id TEXT NOT NULL,
        input_json TEXT NOT NULL, input_hash TEXT NOT NULL, status TEXT NOT NULL,
        session_id TEXT, result_json TEXT, error_json TEXT, checkpoint_json TEXT,
        repair_round INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS studio_runs_project ON studio_runs(project_id, created_at);
      CREATE TABLE IF NOT EXISTS studio_steps (
        id TEXT PRIMARY KEY, run_id TEXT NOT NULL REFERENCES studio_runs(id), tool TEXT NOT NULL,
        input_json TEXT NOT NULL, status TEXT NOT NULL, result_json TEXT, error_json TEXT,
        created_at TEXT NOT NULL, updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS studio_approvals (
        id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id), run_id TEXT,
        binding_json TEXT NOT NULL, binding_hash TEXT NOT NULL, status TEXT NOT NULL,
        reason TEXT NOT NULL, quote_json TEXT, receipt_json TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS studio_commands (
        id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id), target TEXT NOT NULL,
        input_hash TEXT NOT NULL, result_json TEXT NOT NULL, created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS studio_object_revisions (
        project_id TEXT NOT NULL REFERENCES projects(id), target TEXT NOT NULL, revision INTEGER NOT NULL,
        PRIMARY KEY(project_id,target)
      );
      CREATE TABLE IF NOT EXISTS studio_documents (
        id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id), kind TEXT NOT NULL,
        title TEXT NOT NULL, content_json TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL, updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS studio_documents_project ON studio_documents(project_id);
      CREATE TABLE IF NOT EXISTS studio_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT, project_id TEXT NOT NULL, type TEXT NOT NULL,
        payload_json TEXT NOT NULL, created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS studio_events_project ON studio_events(project_id,id);
      CREATE TABLE IF NOT EXISTS studio_document_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT, document_id TEXT NOT NULL, before_json TEXT NOT NULL,
        after_json TEXT NOT NULL, undone INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS studio_turn_queue(
        id TEXT PRIMARY KEY,project_id TEXT NOT NULL,body_json TEXT NOT NULL,status TEXT NOT NULL,created_at TEXT NOT NULL,updated_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS studio_native_commands(id TEXT PRIMARY KEY,project_id TEXT NOT NULL,input_hash TEXT NOT NULL,status TEXT NOT NULL,result_json TEXT,error_json TEXT);
      CREATE TABLE IF NOT EXISTS studio_generation_permissions(
        project_id TEXT NOT NULL REFERENCES projects(id),thread_id TEXT NOT NULL,account_id TEXT NOT NULL,
        grant_id TEXT NOT NULL,mode TEXT NOT NULL DEFAULT 'all',PRIMARY KEY(project_id,thread_id,account_id)
      );
    `)
    workspace.transaction(() => {
      if (!this.db.prepare('PRAGMA table_info(studio_generation_permissions)').all().some(column=>column.name==='mode')) {
        this.db.exec("ALTER TABLE studio_generation_permissions ADD COLUMN mode TEXT NOT NULL DEFAULT 'all'")
      }
    })
    workspace.trackGraphRevision = projectId => {
      this.db.prepare('INSERT INTO studio_object_revisions VALUES(?,?,1) ON CONFLICT(project_id,target) DO UPDATE SET revision=revision+1').run(projectId,'graph')
    }
  }

  event(projectId, type, payload = {}) {
    const at = now()
    const saved = this.db.prepare('INSERT INTO studio_events(project_id,type,payload_json,created_at) VALUES(?,?,?,?)').run(projectId,type,json(payload),at)
    const event = { ...payload, eventId: Number(saved.lastInsertRowid), at }
    this.workspace.emitProjectEvent(projectId,type,event)
    return event
  }

  lastEventId(projectId) {
    return this.db.prepare('SELECT MAX(id) AS id FROM studio_events WHERE project_id=?').get(projectId).id || 0
  }

  events(projectId, after = 0) {
    return this.db.prepare('SELECT * FROM studio_events WHERE project_id=? AND id>? ORDER BY id LIMIT 500').all(projectId,after)
      .map(row => ({ ...parse(row.payload_json), projectId, type: row.type, eventId: row.id, at: row.created_at }))
  }

  revision(projectId, target) {
    return this.db.prepare('SELECT revision FROM studio_object_revisions WHERE project_id=? AND target=?').get(projectId,target)?.revision || 0
  }

  enqueueOpening(projectId, body) {
    // The project row and its first request commit in the same transaction.
    this.db.prepare('INSERT INTO studio_turn_queue VALUES(?,?,?,?,?,?)')
      .run(body.turnId,projectId,json(body),'queued',now(),now())
  }

  openingMessage(projectId, turnId) {
    const row = this.db.prepare("SELECT json_extract(body_json,'$.message') AS text FROM studio_turn_queue WHERE project_id=? AND id=? AND status IN ('queued','running')").get(projectId,turnId)
    return row && {id:turnId,text:row.text}
  }

  assertTurnOwner(projectId, threadId, turnId) {
    const prior = this.db.prepare("SELECT project_id, json_extract(body_json,'$.threadId') AS thread_id FROM studio_turn_queue WHERE id=?").get(turnId)
    if (prior && (prior.project_id !== projectId || (prior.thread_id || 'main') !== (threadId || 'main'))) {
      throw studioError('REQUEST_CONFLICT','消息编号属于另一个项目或对话。',409)
    }
  }

  saveQueue(projectId,{threadId,active,waiting}) {
    const key = chatKey(projectId,threadId)
    const current=new Set([...waiting,...(active ? [active] : [])].map(body => body.turnId))
    this.workspace.transaction(() => {
      for(const id of this.queueSnapshots.get(key) || [])if(!current.has(id) && this.getRun(id)?.status !== 'queued')this.db.prepare("UPDATE studio_turn_queue SET status='settled',updated_at=? WHERE project_id=? AND id=?").run(now(),projectId,id)
      for(const [body,status] of [...waiting.map(body => [body,'queued']),...(active ? [[active,'running']] : [])]) {
        this.assertTurnOwner(projectId,body.threadId,body.turnId)
        this.db.prepare('INSERT INTO studio_turn_queue VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET body_json=excluded.body_json,status=excluded.status,updated_at=excluded.updated_at').run(body.turnId,projectId,json(body),status,now(),now())
      }
    })
    this.queueSnapshots.set(key,current)
  }

  turnBody(projectId,id) {
    const row=this.db.prepare('SELECT body_json FROM studio_turn_queue WHERE project_id=? AND id=?').get(projectId,id)
    return row && parse(row.body_json)
  }

  queuedTurns(projectId) {
    return this.db.prepare("SELECT * FROM studio_turn_queue WHERE project_id=? AND status IN ('queued','running') ORDER BY created_at,id").all(projectId).map(row => ({id:row.id,body:parse(row.body_json),status:row.status}))
  }

  settleQueuedTurn(projectId,id) {
    this.db.prepare("UPDATE studio_turn_queue SET status='settled',updated_at=? WHERE project_id=? AND id=?").run(now(),projectId,id)
    this.queueSnapshots.get(chatKey(projectId,this.turnBody(projectId,id)?.threadId))?.delete(id)
  }

  command(projectId, { requestId = randomUUID(), target, baseRevision, input }, execute) {
    const hash = fingerprint({ target, input })
    return this.workspace.transaction(() => {
      const previous = this.db.prepare('SELECT * FROM studio_commands WHERE id=?').get(requestId)
      if (previous) {
        if (previous.project_id !== projectId || previous.input_hash !== hash) throw studioError('REQUEST_CONFLICT','请求编号已用于另一项修改。',409)
        return { ...parse(previous.result_json), replayed: true }
      }
      const revision = this.revision(projectId,target)
      if (baseRevision !== undefined && baseRevision !== revision) throw studioError('REVISION_CONFLICT','内容已被修改，请读取最新版本后重新计算改动。',409,{ target, revision, recoverable: true })
      const value = execute()
      if (value?.then) throw new TypeError('项目事务不能包含异步操作。')
      const result = { value, revision: Math.max(revision+1,this.revision(projectId,target)), requestId }
      this.db.prepare('INSERT INTO studio_object_revisions VALUES(?,?,?) ON CONFLICT(project_id,target) DO UPDATE SET revision=excluded.revision').run(projectId,target,result.revision)
      this.db.prepare('INSERT INTO studio_commands VALUES(?,?,?,?,?,?)').run(requestId,projectId,target,hash,json(result),now())
      return result
    })
  }

  createRun(projectId, input) {
    const id = input.turnId || randomUUID()
    const hash = fingerprint({message:input.message,threadId:input.threadId || 'main',canvasId:input.canvasId,selectedNodeIds:input.selectedNodeIds,
      elementSelection:input.elementSelection,selection:input.selection && {provider:input.selection.provider,model:input.selection.model},mediaSelection:input.mediaSelection,mediaCandidates:input.mediaCandidates,timeline:input.timeline,
      materials:input.materials?.map(row => ({id:row.id,versionId:row.versionId})),displayMessage:input.displayMessage})
    const old = this.getRun(id)
    if (old) {
      if (old.projectId !== projectId || old.inputHash !== hash) throw studioError('REQUEST_CONFLICT','这条任务编号属于另一条指令。',409)
      return old
    }
    this.db.prepare('INSERT INTO studio_runs(id,project_id,thread_id,input_json,input_hash,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)')
      .run(id,projectId,input.threadId || 'main',json(input),hash,'queued',now(),now())
    return this.getRun(id)
  }

  getRun(id) {
    const row = this.db.prepare('SELECT * FROM studio_runs WHERE id=?').get(id)
    return row && { id: row.id, projectId: row.project_id, threadId: row.thread_id, input: parse(row.input_json), inputHash: row.input_hash,
      status: row.status, sessionId: row.session_id, result: parse(row.result_json), error: parse(row.error_json),
      checkpoint: parse(row.checkpoint_json), repairRound: row.repair_round, createdAt: row.created_at, updatedAt: row.updated_at }
  }

  latestThreadRun(projectId,threadId,statuses) {
    const values = [...statuses]
    const row = this.db.prepare(`SELECT id FROM studio_runs WHERE project_id=? AND thread_id=? AND status IN (${values.map(() => '?').join(',')}) ORDER BY created_at DESC,id DESC LIMIT 1`).get(projectId,threadId,...values)
    return row && this.getRun(row.id)
  }

  ownsThreadRun(projectId,threadId,runId) {
    return Boolean(this.db.prepare('SELECT 1 FROM studio_runs WHERE id=? AND project_id=? AND thread_id=?').get(runId,projectId,threadId || 'main'))
  }

  listRuns(projectId) {
    return this.db.prepare('SELECT id FROM studio_runs WHERE project_id=? ORDER BY created_at DESC LIMIT 100').all(projectId).map(row => this.getRun(row.id))
  }

  updateRun(id, patch) {
    const row = this.getRun(id)
    if (!row) throw studioError('RUN_NOT_FOUND','找不到创作任务。',404)
    const next = { ...row, ...patch }
    this.db.prepare('UPDATE studio_runs SET status=?,session_id=?,result_json=?,error_json=?,checkpoint_json=?,repair_round=?,updated_at=? WHERE id=?')
      .run(next.status,next.sessionId || null,json(next.result),json(next.error),json(next.checkpoint),next.repairRound,now(),id)
    this.event(row.projectId,'agent.progress',{ runId: id, status: next.status, error: next.error, checkpoint: next.checkpoint })
    return this.getRun(id)
  }

  recoverableRuns() {
    return this.db.prepare("SELECT id FROM studio_runs WHERE status IN ('queued','running','checking','repairing') ORDER BY created_at").all().map(row => this.getRun(row.id))
  }

  step(runId, tool, input, id = randomUUID()) {
    const old = this.db.prepare('SELECT * FROM studio_steps WHERE id=?').get(id)
    if (old) {
      if(old.run_id !== runId || old.tool !== tool || fingerprint(parse(old.input_json)) !== fingerprint(input))throw studioError('REQUEST_CONFLICT','工具调用编号已经用于另一项操作。',409)
      return { ...old, existing:true, result: parse(old.result_json), error: parse(old.error_json) }
    }
    this.db.prepare('INSERT INTO studio_steps(id,run_id,tool,input_json,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?)').run(id,runId,tool,json(input),'running',now(),now())
    return { id, status: 'running' }
  }

  finishStep(id, result, error = null) {
    this.db.prepare('UPDATE studio_steps SET status=?,result_json=?,error_json=?,updated_at=? WHERE id=?').run(error ? 'failed' : 'completed',json(result),json(error),now(),id)
  }

  requestApproval(projectId, { runId, binding, reason, quote }) {
    const id = randomUUID()
    this.db.prepare('INSERT INTO studio_approvals VALUES(?,?,?,?,?,?,?,?,?,?,?)')
      .run(id,projectId,runId || null,json(binding),fingerprint(binding),'pending',reason,json(quote),null,now(),now())
    const approval = this.approval(projectId,id)
    this.event(projectId,'approval.required',{ approval })
    return approval
  }

  approval(projectId, id) {
    const row = this.db.prepare('SELECT a.*,r.thread_id FROM studio_approvals a LEFT JOIN studio_runs r ON r.id=a.run_id AND r.project_id=a.project_id WHERE a.id=? AND a.project_id=?').get(id,projectId)
    return row && { id: row.id, projectId, runId: row.run_id, binding: parse(row.binding_json), bindingHash: row.binding_hash,
      threadId:row.thread_id || undefined,
      status: row.status, reason: row.reason, quote: parse(row.quote_json), receipt: parse(row.receipt_json), createdAt: row.created_at, updatedAt: row.updated_at }
  }

  approvals(projectId,{history=false}={}) {
    const archived=history ? " OR (status='cancelled' AND receipt_json->>'$.outcome'='unknown')" : ''
    return this.db.prepare(`SELECT id FROM studio_approvals WHERE project_id=? AND (status IN ('pending','approved','submitting','unknown')${archived}) ORDER BY created_at`).all(projectId).map(row => this.approval(projectId,row.id))
  }

  generationPermissions(projectId,accountId) {
    return Object.fromEntries(this.db.prepare('SELECT thread_id,grant_id,mode FROM studio_generation_permissions WHERE project_id=? AND account_id=?')
      .all(projectId,accountId).map(row=>[row.thread_id,{id:row.grant_id,mode:row.mode}]))
  }

  setGenerationPermission(projectId,threadId,accountId,mode) {
    if (mode!=='ask') this.db.prepare(`INSERT INTO studio_generation_permissions (project_id,thread_id,account_id,grant_id,mode) VALUES (?,?,?,?,?)
      ON CONFLICT(project_id,thread_id,account_id) DO UPDATE SET mode=excluded.mode, grant_id=excluded.grant_id
      WHERE studio_generation_permissions.mode<>excluded.mode`).run(projectId,threadId,accountId,randomUUID(),mode)
    else this.db.prepare('DELETE FROM studio_generation_permissions WHERE project_id=? AND thread_id=? AND account_id=?').run(projectId,threadId,accountId)
    this.event(projectId,'generation.permission',{threadId,mode})
  }

  approvalRun(projectId,approvalId) {
    const row=this.db.prepare("SELECT id FROM studio_runs WHERE project_id=? AND json_extract(input_json,'$.approvalId')=? ORDER BY rowid DESC LIMIT 1").get(projectId,approvalId)
    return row ? this.getRun(row.id) : this.getRun(`approval-${approvalId}`)
  }

  decideApproval(projectId, id, accepted,{generationGrant}={}) {
    const row = this.approval(projectId,id)
    if (!row || row.status !== 'pending' && !(row.status === 'approved' && !accepted)) throw studioError('APPROVAL_CONFLICT','确认已变化或已被处理。',409)
    const decided = this.db.prepare('UPDATE studio_approvals SET status=?,receipt_json=?,updated_at=? WHERE id=? AND status=?')
      .run(accepted ? 'approved' : 'rejected',json(generationGrant ? {generationGrant} : row.receipt),now(),id,row.status)
    if (!decided.changes) throw studioError('APPROVAL_CONFLICT','确认已变化或已被处理。',409)
    this.event(projectId,'approval.changed',{ approval: this.approval(projectId,id) })
    return this.approval(projectId,id)
  }

  claimApproval(projectId, id, binding) {
    return this.workspace.transaction(() => {
      const row = this.approval(projectId,id)
      if (!row || row.bindingHash !== fingerprint(binding)) throw studioError('APPROVAL_STALE','账号、模型、参数或输入版本已变化，请重新确认。',409)
      if (row.status !== 'approved') throw studioError('APPROVAL_REQUIRED','请先确认本次收费操作。',409)
      this.db.prepare("UPDATE studio_approvals SET status='submitting',updated_at=? WHERE id=?").run(now(),id)
      return row
    })
  }

  settleApproval(projectId, id, receipt, status = 'completed') {
    // Canvas-button and migrated jobs have no Agent fee confirmation. They
    // still need recovery, but must not bind undefined as an approval ID.
    if (!id) return
    this.db.prepare('UPDATE studio_approvals SET status=?,receipt_json=?,updated_at=? WHERE id=? AND project_id=?').run(status,json(receipt),now(),id,projectId)
    this.event(projectId,'approval.changed',{ approval: this.approval(projectId,id) })
  }

  document(projectId, id) {
    const row = this.db.prepare('SELECT * FROM studio_documents WHERE id=? AND project_id=?').get(id,projectId)
    return row && { id: row.id, projectId, kind: row.kind, title: row.title, content: parse(row.content_json), revision: row.revision, createdAt: row.created_at, updatedAt: row.updated_at }
  }

  documents(projectId) {
    return this.db.prepare('SELECT id FROM studio_documents WHERE project_id=? ORDER BY created_at').all(projectId).map(row => this.document(projectId,row.id))
  }

  saveDocument(projectId, { id = randomUUID(), kind, title, content, baseRevision }) {
    return this.workspace.transaction(() => {
      const old = this.document(projectId,id)
      if (this.db.prepare('SELECT id FROM studio_documents WHERE id=? AND project_id<>?').get(id,projectId)) throw studioError('DOCUMENT_SCOPE','作品属于另一个项目。',403)
      if (baseRevision !== undefined && baseRevision !== (old?.revision || 0)) throw studioError('REVISION_CONFLICT','作品已被修改，请重新读取后再编辑。',409,{ target: id, revision: old?.revision || 0, recoverable: true })
      this.db.prepare('INSERT INTO studio_documents VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,content_json=excluded.content_json,revision=excluded.revision,updated_at=excluded.updated_at')
        .run(id,projectId,old?.kind || kind,title || old?.title || '未命名作品',json(content),(old?.revision || 0)+1,old?.createdAt || now(),now())
      const doc = this.document(projectId,id)
      this.db.prepare('DELETE FROM studio_document_history WHERE document_id=? AND undone=1').run(id)
      if (old) this.db.prepare('INSERT INTO studio_document_history(document_id,before_json,after_json) VALUES(?,?,?)').run(id,json(old.content),json(content))
      return doc
    })
  }

  undoDocument(projectId, id, redo = false,baseRevision) {
    return this.workspace.transaction(() => {
      const doc = this.document(projectId,id)
      if (!doc) throw studioError('DOCUMENT_NOT_FOUND','找不到作品。',404)
      if(baseRevision !== doc.revision)throw studioError('REVISION_CONFLICT','作品已被其他操作修改，请重新读取后撤销。',409)
      const row = this.db.prepare(`SELECT * FROM studio_document_history WHERE document_id=? AND undone=? ORDER BY id ${redo ? 'ASC' : 'DESC'} LIMIT 1`).get(id,redo ? 1 : 0)
      if (!row) return doc
      this.db.prepare('UPDATE studio_documents SET content_json=?,revision=revision+1,updated_at=? WHERE id=?').run(redo ? row.after_json : row.before_json,now(),id)
      this.db.prepare('UPDATE studio_document_history SET undone=? WHERE id=?').run(redo ? 0 : 1,row.id)
      return this.document(projectId,id)
    })
  }
}
