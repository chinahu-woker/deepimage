// 持久化：$DSH_HOME/media-desk/state.json。桌面端和 Web 端读同一份数据。
// 跨进程序列化读改写，避免两个 Host 覆盖彼此的任务和内容。
import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import lockfile from 'proper-lockfile'
import { buildSeed, migrateState } from './seed.js'
import { StudioStateStorage } from './studio/state-storage.js'

const MAX_UNDO = 30

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const keyed = list => list.every(row => isObject(row) && typeof row.id === 'string')

function revertList(before, after, current) {
  const was = new Map(before.map(row => [row.id, row]))
  const now = new Map(after.map(row => [row.id, row]))
  // 这一步新增的行撤掉，两边都有的行逐字段撤回，其余（之后才加的）原样保留
  const result = current
    .filter(row => !(now.has(row.id) && !was.has(row.id)))
    .map(row => (was.has(row.id) && now.has(row.id) ? revertChange(was.get(row.id), now.get(row.id), row) : row))
  // 这一步删掉的行放回原来的位置
  const present = new Set(result.map(row => row.id))
  before.forEach((row, index) => {
    if (now.has(row.id) || present.has(row.id)) return
    result.splice(Math.min(index, result.length), 0, structuredClone(row))
    present.add(row.id)
  })
  return result
}

/**
 * 三方合并式撤销：只撤回这一步改过、之后又没被别的操作改动的部分。
 * 撤销「切换风格」不会抹掉之后生成的成稿；撤销「对话改标题」不会把之后画好的图退回去。
 * @param {*} before - 这一步之前的值。
 * @param {*} after - 这一步之后的值。
 * @param {*} current - 现在的值。
 * @returns {*} 撤销后的值。
 */
export function revertChange(before, after, current) {
  if (same(before, after)) return current
  if (same(current, after)) return before === undefined ? undefined : structuredClone(before)
  if (isObject(before) && isObject(after) && isObject(current)) {
    const result = { ...current }
    for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
      const value = revertChange(before[key], after[key], current[key])
      if (value === undefined) delete result[key]
      else result[key] = value
    }
    return result
  }
  if (Array.isArray(before) && Array.isArray(after) && Array.isArray(current)) {
    if (keyed(before) && keyed(after) && keyed(current) && (before.length || after.length)) return revertList(before, after, current)
    if (before.length === after.length && after.length === current.length) return current.map((row, index) => revertChange(before[index], after[index], row))
  }
  // 之后又被改过且无法逐项合并时，保留现在的值
  return current
}

export function dshHome(env = process.env) {
  return env.DSH_HOME || join(homedir(), '.dsh')
}

export class Store {
  constructor(root = join(dshHome(), 'media-desk')) {
    this.root = root
    this.file = join(root, 'state.json')
    this.filesDir = join(root, 'files')
    this.state = null
    this.mtimeMs = 0
    this.undo = []
    this.queue = Promise.resolve()
    this.listeners = new Set()
  }

  subscribe(listener) {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  useWorkspace(workspace) {
    this.workspaceStorage = new StudioStateStorage(workspace,(before,desired,current) => revertChange(desired,before,current))
    return this
  }

  async notifySaved() {
    for (const listener of this.listeners) await listener()
  }

  async refresh(ensure = () => {}) {
    await mkdir(this.filesDir, { recursive: true })
    if (this.workspaceStorage) {
      this.state = await this.workspaceStorage.load(this.file,() => buildSeed(new Date()),migrateState)
      this.undo = this.workspaceStorage.history()
      ensure()
      return
    }
    let info = null
    try {
      info = await stat(this.file)
    } catch (err) {
      if (err.code !== 'ENOENT') throw err
    }
    if (!info) {
      this.state = buildSeed(new Date())
      await this.persist(ensure)
      return
    }
    const serialized = await readFile(this.file, 'utf8')
    const original = JSON.parse(serialized)
    if (original.items.some(item => item.dramaPipeline && !item.dramaPipeline.assetsMigrated && item.videoProject)) {
      const backup = join(this.root,'state.before-drama-assets.json')
      const exists = await stat(backup).then(() => true,error => { if (error.code === 'ENOENT') return false; throw error })
      if (!exists) {
        const temp = backup + '.' + process.pid + '.tmp'
        await writeFile(temp,serialized,{mode:0o600})
        ensure()
        await rename(temp,backup)
      }
    }
    this.state = migrateState(original)
    this.mtimeMs = info.mtimeMs
  }

  async persist(ensure = () => {}, serialized) {
    if (this.workspaceStorage) {
      ensure()
      this.workspaceStorage.save(this.state)
      return
    }
    const tmp = `${this.file}.${process.pid}.tmp`
    await writeFile(tmp, serialized ?? JSON.stringify(this.state))
    ensure()
    await rename(tmp, this.file)
    this.mtimeMs = (await stat(this.file)).mtimeMs
  }

  /** 同一进程排队，并持有跨进程锁完成整个读改写。 */
  run(task) {
    const execute = async () => {
      await mkdir(this.root, { recursive: true })
      let compromised = null
      const release = await lockfile.lock(this.file, {
        realpath: false, stale: 20_000, update: 5_000,
        retries: { retries: 60, minTimeout: 50, maxTimeout: 500, randomize: true },
        onCompromised: error => { compromised = error },
      })
      const ensure = () => { if (compromised) throw new Error('工作台数据锁已失效，请重试。') }
      try {
        const result = await task(ensure)
        ensure()
        return result
      } catch (error) {
        this.state = null
        this.mtimeMs = 0
        throw error
      } finally { await release().catch(() => {}) }
    }
    const next = this.queue.then(execute, execute)
    this.queue = next.catch(() => {})
    return next
  }

  read() {
    return this.run(async ensure => {
      await this.refresh(ensure)
      return this.state
    })
  }

  /**
   * @param {string} label - 显示在撤销入口上的说明。
   * @param {(state: object) => any} mutate - 就地修改状态。
   * @param {{undoable?: boolean}} [options]
   * @returns {Promise<any>} mutate 的返回值。
   */
  mutate(label, mutate, { undoable = true, onWorkspaceCommit } = {}) {
    return this.run(async ensure => {
      await this.refresh(ensure)
      const before = undoable ? JSON.stringify(this.state) : null
      const result = await mutate(this.state)
      let entry
      let serialized
      if (undoable) {
        serialized = JSON.stringify(this.state)
        // 什么都没改的操作不占撤销位，免得用户点撤销却没反应
        if (serialized !== before) entry = { label, before, after: serialized }
      }
      if(this.workspaceStorage) {ensure();this.workspaceStorage.save(this.state,entry,onWorkspaceCommit && (() => onWorkspaceCommit(result)));this.undo=this.workspaceStorage.history()}
      else {
        await this.persist(ensure, serialized)
        if (entry) { this.undo.push(entry); if (this.undo.length > MAX_UNDO) this.undo.shift() }
      }
      return result
    }).then(async result => { await this.notifySaved(); return result })
  }

  undoLast() {
    return this.run(async ensure => {
      await this.refresh(ensure)
      const entry = this.workspaceStorage ? this.workspaceStorage.lastUndo() : this.undo.at(-1)
      if (!entry) return null
      this.state = revertChange(JSON.parse(entry.before), JSON.parse(entry.after), this.state)
      if(this.workspaceStorage) {ensure();this.workspaceStorage.save(this.state,{removeId:entry.id})}
      else await this.persist(ensure)
      this.undo.pop()
      return entry.label
    }).then(async result => { await this.notifySaved(); return result })
  }
}
