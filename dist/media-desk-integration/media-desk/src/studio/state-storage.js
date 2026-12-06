import { constants } from 'node:fs'
import { copyFile, readFile } from 'node:fs/promises'
import { join } from 'node:path'

// Compatibility projection for existing desktop/mobile operations. SQLite owns
// the records; state.json becomes a migration backup, never a second writer.
export class StudioStateStorage {
  constructor(workspace, merge = (_before,desired) => desired) {
    this.workspace = workspace
    this.db = workspace.db
    this.loadedMessages = new Map()
    this.merge = merge
    this.db.exec(`CREATE TABLE IF NOT EXISTS studio_global_state (id INTEGER PRIMARY KEY CHECK(id=1), data_json TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS studio_item_state (id TEXT PRIMARY KEY REFERENCES projects(id), data_json TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS studio_state_history (id INTEGER PRIMARY KEY AUTOINCREMENT,label TEXT NOT NULL,before_json TEXT NOT NULL,after_json TEXT NOT NULL);`)
  }

  async load(source, seed, migrate) {
    const row = this.db.prepare('SELECT data_json FROM studio_global_state WHERE id=1').get()
    if (row) {
      const state = JSON.parse(row.data_json)
      state.items = this.db.prepare('SELECT data_json FROM studio_item_state ORDER BY rowid').all().map(row => JSON.parse(row.data_json))
      const messages = this.db.prepare('SELECT * FROM chat_messages WHERE project_id IN (SELECT id FROM studio_item_state) ORDER BY created_at,id').all()
      this.loadedMessages = new Map(messages.map(row => [row.id,row]))
      const projectMessages = messages.map(row => {
        const meta=JSON.parse(row.meta_json || '{}')
        return { ...meta, id:row.id, role:row.role,...(!meta.taskRecord && {text:row.text}),itemId:row.project_id,threadId:row.thread_id,turnId:row.turn_id || undefined }
      })
      state.chat = [...(state.chat || []), ...projectMessages].sort((a,b) => (a.studioOrder ?? 0) - (b.studioOrder ?? 0))
      for (const message of state.chat) delete message.studioOrder
      return migrate(state)
    }
    let state
    try {
      const original = await readFile(source,'utf8')
      const backup=join(this.workspace.root,'workspace.before-unified-studio.db')
      try {await readFile(backup)} catch(error) {
        if(error.code !== 'ENOENT')throw error
        this.db.exec(`VACUUM INTO '${backup.replaceAll("'","''")}'`)
      }
      await copyFile(source,join(this.workspace.root,'state.before-unified-studio.json'),constants.COPYFILE_EXCL).catch(error => { if (error.code !== 'EEXIST') throw error })
      state = JSON.parse(original)
    } catch (error) { if (error.code !== 'ENOENT') throw error; state = seed() }
    state = migrate(state)
    this.save(state)
    return state
  }

  history() {return this.db.prepare('SELECT id,label FROM studio_state_history ORDER BY id').all()}

  lastUndo() {
    return this.db.prepare('SELECT id,label,before_json AS before,after_json AS after FROM studio_state_history ORDER BY id DESC LIMIT 1').get()
  }

  save(state,history,onCommit) {
    this.workspace.transaction(() => {
      if(history?.removeId)this.db.prepare('DELETE FROM studio_state_history WHERE id=?').run(history.removeId)
      else if(history) {
        this.db.prepare('INSERT INTO studio_state_history(label,before_json,after_json) VALUES(?,?,?)').run(history.label,history.before,history.after)
        this.db.exec('DELETE FROM studio_state_history WHERE id NOT IN (SELECT id FROM studio_state_history ORDER BY id DESC LIMIT 30)')
      }
      const global = { ...state, items: undefined, chat: (state.chat || []).flatMap((row,index) => row.itemId ? [] : [{ ...row,studioOrder:index }]) }
      this.db.prepare('INSERT INTO studio_global_state VALUES(1,?) ON CONFLICT(id) DO UPDATE SET data_json=excluded.data_json').run(JSON.stringify(global))
      const ids = new Set()
      for (const item of state.items) {
        ids.add(item.id)
        this.workspace.ensureProject(item.id,{title:item.title,brief:item.body,aspectRatio:item.videoProject?.ratio})
        this.db.prepare('INSERT INTO studio_item_state VALUES(?,?) ON CONFLICT(id) DO UPDATE SET data_json=excluded.data_json').run(item.id,JSON.stringify(item))
        this.db.prepare('UPDATE projects SET title=?,brief=?,updated_at=? WHERE id=?').run(item.title || '未命名项目',item.body || '',new Date().toISOString(),item.id)
      }
      for (const row of this.db.prepare('SELECT id FROM studio_item_state').all()) if (!ids.has(row.id)) this.db.prepare('DELETE FROM studio_item_state WHERE id=?').run(row.id)
      const retained = new Set((state.chat || []).filter(row => row.itemId).map(row => row.id))
      for (const [id,row] of this.loadedMessages) if (!retained.has(id)) {
        this.db.prepare('DELETE FROM chat_messages WHERE id=? AND text=? AND meta_json=?').run(id,row.text,row.meta_json)
      }
      for (const [index,row] of (state.chat || []).entries()) {
        if (!row.itemId || !ids.has(row.itemId)) continue
        const {id,role,text,itemId,threadId,turnId,...meta} = row
        const previous=this.loadedMessages.get(id)
        const current=this.db.prepare('SELECT * FROM chat_messages WHERE id=?').get(id)
        const desired={...meta,studioOrder:index,text:text || ''}
        const merged=previous && current ? this.merge({...JSON.parse(previous.meta_json || '{}'),text:previous.text},desired,{...JSON.parse(current.meta_json || '{}'),text:current.text}) : desired
        const {text:body,...details}=merged
        this.db.prepare('INSERT OR REPLACE INTO chat_messages VALUES(?,?,?,?,?,?,?,?)').run(id,itemId,threadId || 'main',turnId || '',role,body,JSON.stringify(details),row.at || new Date().toISOString())
      }
      onCommit?.()
    })
  }
}
