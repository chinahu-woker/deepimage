import { lstat, readFile, readdir, realpath, mkdir, writeFile, rename, copyFile, rm, cp } from 'node:fs/promises'
import { randomUUID,createHash } from 'node:crypto'
import { AsyncLocalStorage } from 'node:async_hooks'
import { createReadStream, createWriteStream, linkSync, renameSync, rmSync } from 'node:fs'
import { Readable, Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path'
import { fingerprint, studioError } from './repository.js'
import {fileDigest,regularMediaFile,assertDiskSpace,rememberDigest,rememberedDigest,copyMediaFile} from '../media-storage.js'

const mime = path => ({'.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.mp4':'video/mp4','.m4v':'video/x-m4v','.mkv':'video/x-matroska','.avi':'video/x-msvideo','.mts':'video/mp2t','.m2ts':'video/mp2t','.webm':'video/webm','.mov':'video/quicktime','.mp3':'audio/mpeg','.wav':'audio/wav','.m4a':'audio/mp4','.txt':'text/plain','.md':'text/plain','.srt':'application/x-subrip','.zip':'application/zip','.woff2':'font/woff2'}[extname(path).toLowerCase()] || 'application/octet-stream')

const HISTORY_BINARY_LIMIT = 64 * 1024 * 1024
const LOCAL_MEDIA_LIMIT = Number.MAX_SAFE_INTEGER

async function diskRevision(path) {
  return fileDigest(path)
}

export class StudioCanvasFiles {
  constructor(workspace, legacy) {
    this.workspace=workspace; this.legacy=legacy; this.db=workspace.db
    this.db.exec(`CREATE TABLE IF NOT EXISTS studio_canvas_files (
      project_id TEXT NOT NULL REFERENCES projects(id),path TEXT NOT NULL,kind TEXT NOT NULL,
      body BLOB,source_path TEXT,revision INTEGER NOT NULL DEFAULT 1,updated_at TEXT NOT NULL,
      PRIMARY KEY(project_id,path));
      CREATE TABLE IF NOT EXISTS studio_canvas_migrations(project_id TEXT PRIMARY KEY,source TEXT NOT NULL,created_at TEXT NOT NULL);`)
    this.db.exec(`CREATE TABLE IF NOT EXISTS studio_canvas_file_history(id INTEGER PRIMARY KEY AUTOINCREMENT,project_id TEXT NOT NULL,path TEXT NOT NULL,body BLOB,source_path TEXT,revision INTEGER,created_at TEXT NOT NULL);`)
    this.migrating=new Map()
    this.writes=new Map()
    this.pending=new Set();this.operations=new AsyncLocalStorage();this.closed=false
    // A save includes its SQLite transaction and filesystem projection. Drain
    // every public file operation before the host closes the shared database.
    for(const name of ['migrate','syncDirectory','read','descriptor','fileRevision','write','writeStream','mkdir','versions','restore','remove','copy','materializeAsset']) {
      const operation=this[name].bind(this)
      this[name]=(...args)=>{
        const inherited=this.operations.getStore(),nested=inherited?.active
        if(this.closed && !nested)return Promise.reject(studioError('RUNTIME_CLOSING','项目文件服务正在关闭，未接受新的修改。',409))
        const scope=nested ? inherited : {active:true}
        const task=this.operations.run(scope,()=>Promise.resolve(operation(...args))).finally(()=>{if(!nested)scope.active=false;this.pending.delete(task)})
        this.pending.add(task);return task
      }
    }
  }

  async stop(){this.closed=true;while(this.pending.size)await Promise.allSettled([...this.pending])}

  async materializeAsset(projectId,assetId) {
    const asset=this.workspace.getAsset(assetId)
    if(!asset || asset.projectId !== projectId)throw studioError('ASSET_NOT_FOUND','找不到当前项目的素材。',404)
    const source=this.workspace.localFilePath(asset.filePath)
    const info=source && await lstat(source).catch(()=>null)
    if(!info?.isFile() || !info.size)throw studioError('MISSING_ASSET','素材文件缺失或为空。',422)
    if(info.size>LOCAL_MEDIA_LIMIT)throw studioError('BODY_TOO_LARGE','本地素材超过 1024 MB。',413)
    const hash=await diskRevision(source)
    const path=`03-参考与素材/${hash.slice(0,16)}-${basename(asset.filePath)}`
    // Content-addressed copies preserve any manually edited project file and
    // allow old global-library receipts to resolve without crossing projects.
    try {
      const saved=await this.writeStream(projectId,path,null,{exclusive:true,sourceFile:source})
      if(saved.revision!==hash)throw studioError('ASSET_CONFLICT','源素材在导入时已变化，请重新选择素材。',409)
    }
    catch(error) {
      if(error.code !== 'EEXIST')throw error
      if(await this.fileRevision(projectId,path) !== hash)throw studioError('ASSET_CONFLICT','已导入的项目素材已被修改，请保留现有文件并重新选择素材。',409)
    }
    return {path,mimeType:asset.mimeType || mime(path),filePath:asset.filePath}
  }

  path(path = '') {
    const clean=String(path).replaceAll('\\','/').replace(/^\.\//,'').replace(/\/$/,'')
    if (clean.startsWith('/') || clean.includes('\0') || clean.split('/').some(part => part === '..' || part === '.') || /^[a-z]:/i.test(clean)) throw studioError('INVALID_PATH','项目文件路径无效。')
    return clean
  }

  directory(projectId) { return resolve(this.workspace.root,'projects',projectId) }

  revision(projectId) {
    return fingerprint(this.db.prepare('SELECT path,revision FROM studio_canvas_files WHERE project_id=? ORDER BY path').all(projectId))
  }

  async migrate(projectId) {
    if (this.db.prepare('SELECT project_id FROM studio_canvas_migrations WHERE project_id=?').get(projectId)) return
    if (this.migrating.has(projectId)) return this.migrating.get(projectId)
    const task=(async () => {
      const state=await this.legacy.read()
      const item=state.items.find(row => row.id === projectId)
      if (!item) throw studioError('PROJECT_NOT_FOUND','找不到项目。',404)
      this.workspace.ensureProject(projectId,{title:item.title,brief:item.body})
      const original=resolve(this.workspace.root,'toonflow','workspaces',projectId.replace(/[^a-zA-Z0-9_-]/g,'_'))
      const source=await realpath(original).catch(() => null)
      const entries=[]
      async function visit(folder) {
        for (const entry of await readdir(folder,{withFileTypes:true})) {
          if (entry.isSymbolicLink() || entry.name === '.DS_Store') continue
          const absolute=join(folder,entry.name),path=relative(source,absolute).split(sep).join('/')
          if (entries.length >= 50000) throw studioError('MIGRATION_LIMIT','项目文件较多，需要分批迁移。',422)
          if (entry.isDirectory()) { entries.push({path,kind:'directory'}); await visit(absolute) }
          else if (entry.isFile()) {
            // Keep original media in place. Small editable documents are moved
            // into the transactional store; binary files remain immutable refs.
            const info=await lstat(absolute)
            const body=/\.(?:json|md|txt|srt)$/i.test(path) && info.size <= 32*1024*1024 ? await readFile(absolute) : null
            entries.push({path,kind:'file',body,sourcePath:body ? null : absolute})
          }
        }
      }
      if (source && !(await lstat(original)).isSymbolicLink()) await visit(source)
      // The old tree remains a backup. Existing render helpers receive a
      // materialized project directory; SQLite remains the editable document.
      const directory=this.directory(projectId)
      await mkdir(directory,{recursive:true,mode:0o700})
      for (const entry of entries) {
        const target=resolve(directory,entry.path)
        if (entry.kind === 'directory') await mkdir(target,{recursive:true})
        else {
          await mkdir(dirname(target),{recursive:true})
          if (entry.body) await writeFile(target,entry.body,{flag:'wx'}).catch(error => {if(error.code !== 'EEXIST')throw error})
          else await copyFile(entry.sourcePath,target,1).catch(error => {if(error.code !== 'EEXIST')throw error})
          entry.sourcePath=target
        }
      }
      this.workspace.transaction(() => {
        if (this.db.prepare('SELECT project_id FROM studio_canvas_migrations WHERE project_id=?').get(projectId)) return
        const insert=this.db.prepare('INSERT OR IGNORE INTO studio_canvas_files(project_id,path,kind,body,source_path,updated_at) VALUES(?,?,?,?,?,?)')
        for (const entry of entries) insert.run(projectId,entry.path,entry.kind,entry.body || null,entry.sourcePath || null,new Date().toISOString())
        this.db.prepare('INSERT INTO studio_canvas_migrations VALUES(?,?,?)').run(projectId,source || '',new Date().toISOString())
      })
    })()
    this.migrating.set(projectId,task)
    try { return await task } finally { this.migrating.delete(projectId) }
  }

  list(projectId,path = '') {
    path=this.path(path)
    const prefix=path ? `${path}/` : ''
    return this.db.prepare('SELECT path,kind,updated_at FROM studio_canvas_files WHERE project_id=?').all(projectId)
      .filter(row => row.path.startsWith(prefix) && !row.path.slice(prefix.length).includes('/'))
      .map(row => ({name:basename(row.path),path:row.path,type:row.kind,modifiedAt:Date.parse(row.updated_at)}))
  }

  async syncDirectory(projectId,path='') {
    path=this.path(path)
    const directory=resolve(this.directory(projectId),path)
    const info=await lstat(directory).catch(() => null)
    if (!info || info.isSymbolicLink() || !info.isDirectory()) return
    for (const entry of await readdir(directory,{withFileTypes:true})) {
      if (entry.isSymbolicLink() || entry.name.startsWith('.') || entry.name.endsWith('.tmp')) continue
      const child=path ? `${path}/${entry.name}` : entry.name
      if (this.writes.has(`${projectId}:${child}`)) continue
      const old=this.db.prepare('SELECT * FROM studio_canvas_files WHERE project_id=? AND path=?').get(projectId,child)
      const physical=resolve(directory,entry.name),stat=await lstat(physical)
      if (old && Date.parse(old.updated_at) >= Math.floor(stat.mtimeMs)) {
        // 数据库已提交而磁盘写入前中断：以数据库为准补写，并保留磁盘上的旧内容。
        if (old.body && entry.isFile() && stat.isFile() && stat.size !== old.body.length) {
          await rename(physical,resolve(directory,`.${entry.name}.recovered-${Date.now()}`))
          const temporary=physical+'.'+randomUUID()+'.tmp'
          await writeFile(temporary,Buffer.from(old.body),{mode:0o600})
          await rename(temporary,physical)
        }
        continue
      }
      const body=entry.isFile() && /\.(?:json|md|txt|srt)$/i.test(child) && stat.size <= 32*1024*1024 ? await readFile(physical) : null
      if (old?.body && body?.equals(Buffer.from(old.body))) continue
      const previous=await this.historyRow(old)
      this.workspace.transaction(() => {
        const current=this.db.prepare('SELECT revision FROM studio_canvas_files WHERE project_id=? AND path=?').get(projectId,child)
        if (current?.revision !== old?.revision) return
        if (previous) this.archive(projectId,child,previous)
        this.db.prepare('INSERT INTO studio_canvas_files VALUES(?,?,?,?,?,?,?) ON CONFLICT(project_id,path) DO UPDATE SET body=excluded.body,source_path=excluded.source_path,revision=revision+1,updated_at=excluded.updated_at')
          .run(projectId,child,entry.isDirectory() ? 'directory' : 'file',body,entry.isDirectory() ? null : physical,1,new Date().toISOString())
      })
    }
  }

  archive(projectId,path,row) {
    this.db.prepare('INSERT INTO studio_canvas_file_history(project_id,path,body,source_path,revision,created_at) VALUES(?,?,?,?,?,?)').run(projectId,path,row.body,row.source_path,row.revision,new Date().toISOString())
  }

  // Binary history retains independent disk copies; documents remain bounded BLOBs.
  async historyRow(row) {
    if(row?.kind === 'file' && row.body === null && row.source_path) {
      const info=await lstat(row.source_path).catch(() => null)
      if(!info?.isFile())return undefined
      if(info.size>HISTORY_BINARY_LIMIT) {
        const hash=rememberedDigest(this.db,row.source_path) || await diskRevision(row.source_path)
        const archived=resolve(this.workspace.root,'media-history',hash+extname(row.source_path))
        await copyMediaFile(row.source_path,archived,{hash})
        return {...row,body:null,source_path:archived}
      }
      return {...row,body:await readFile(row.source_path),source_path:null}
    }
    return row
  }

  async read(projectId,path) {
    await this.syncDirectory(projectId,dirname(this.path(path)) === '.' ? '' : dirname(this.path(path)))
    const row=this.db.prepare('SELECT * FROM studio_canvas_files WHERE project_id=? AND path=?').get(projectId,this.path(path))
    if (!row || row.kind !== 'file') throw studioError('ENOENT',`找不到项目文件：${this.path(path)}`,404)
    const body=row.body !== null ? Buffer.from(row.body) : await readFile(row.source_path)
    return {body,revision:createHash('sha256').update(body).digest('hex'),mimeType:mime(path)}
  }

  async descriptor(projectId,path) {
    path=this.path(path)
    await this.syncDirectory(projectId,dirname(path)==='.' ? '' : dirname(path))
    const row=this.db.prepare('SELECT * FROM studio_canvas_files WHERE project_id=? AND path=?').get(projectId,path)
    if(!row || row.kind!=='file')throw studioError('ENOENT','找不到项目文件。',404)
    // Older generated clips also have a SQLite body, but their saved disk
    // projection is valid media for proxy previews and segmented analysis.
    if(row.source_path && (row.body===null || /^(?:video|audio)\//.test(mime(path)))) {
      const info=await regularMediaFile(row.source_path)
      const revision=rememberedDigest(this.db,row.source_path) || await diskRevision(row.source_path);rememberDigest(this.db,row.source_path,revision)
      return {path:row.source_path,size:info.size,mimeType:mime(path),revision}
    }
    const file=await this.read(projectId,path)
    return {...file,size:file.body.length}
  }

  async fileRevision(projectId,path) {
    await this.syncDirectory(projectId,dirname(this.path(path)) === '.' ? '' : dirname(this.path(path)))
    const row=this.db.prepare('SELECT * FROM studio_canvas_files WHERE project_id=? AND path=?').get(projectId,this.path(path))
    if(!row || row.kind!=='file')throw studioError('ENOENT',`找不到项目文件：${this.path(path)}`,404)
    return row.body!==null ? createHash('sha256').update(row.body).digest('hex') : diskRevision(row.source_path)
  }

  async write(projectId,path,body,options = {}) {
    if(/^(?:video|audio)\//.test(mime(path)))return this.writeStream(projectId,path,Readable.from([body]),options)
    return this.queueWrite(projectId,path,()=>this.writeFile(projectId,path,body,options))
  }

  async queueWrite(projectId,path,execute) {
    const key=`${projectId}:${this.path(path)}`
    const task=(this.writes.get(key) || Promise.resolve()).catch(() => {}).then(execute)
    this.writes.set(key,task)
    try {return await task} finally {if(this.writes.get(key) === task)this.writes.delete(key)}
  }

  // Editor media is a local disk copy, not an editable document BLOB. Stream
  // it through the same per-file queue so a large video never fills SQLite.
  async writeStream(projectId,path,stream,{exclusive=false,expectedRevision,maxBytes=LOCAL_MEDIA_LIMIT,sourceFile}={}) {
    path=this.path(path)
    if(!path)throw studioError('INVALID_PATH','请选择文件。')
    return this.queueWrite(projectId,path,async()=>{
      const old=this.db.prepare('SELECT * FROM studio_canvas_files WHERE project_id=? AND path=?').get(projectId,path)
      if(exclusive && old)throw studioError('EEXIST','项目文件已经存在。',409)
      if(expectedRevision!==undefined && (old ? await this.fileRevision(projectId,path) : undefined)!==expectedRevision)throw studioError('REVISION_CONFLICT','文件已被修改，请读取最新版本。',409)
      const physical=resolve(this.directory(projectId),path),temporary=physical+'.'+randomUUID()+'.tmp',backup=temporary+'.previous.tmp'
      await mkdir(dirname(physical),{recursive:true})
      await assertDiskSpace(dirname(physical))
      const hash=createHash('sha256');let size=0,sourceRevision
      try {
        if(sourceFile) {
          const info=await regularMediaFile(sourceFile);if(info.size>maxBytes)throw studioError('BODY_TOO_LARGE','素材超过允许大小。',413)
          const copied=await copyMediaFile(sourceFile,temporary,{hash:rememberedDigest(this.db,sourceFile)})
          sourceRevision=copied.sha256
        } else await pipeline(stream,new Transform({transform(chunk,_encoding,done){
          size+=chunk.length
          if(size>maxBytes)return done(studioError('BODY_TOO_LARGE',`本地剪辑素材超过 ${Math.floor(maxBytes/1024/1024)} MB。`,413))
          hash.update(chunk);done(null,chunk)
        }}),createWriteStream(temporary,{flags:'wx',mode:0o600}))
        const previous=await this.historyRow(old)
        let replaced=false,backedUp=false
        try {linkSync(physical,backup);backedUp=true} catch(error){if(error.code!=='ENOENT')throw error}
        if(exclusive && backedUp)throw studioError('EEXIST','项目文件已经存在。',409)
        try {this.workspace.transaction(()=>{
          const latest=this.db.prepare('SELECT revision FROM studio_canvas_files WHERE project_id=? AND path=?').get(projectId,path)
          if((latest?.revision || 0)!==(old?.revision || 0))throw studioError('REVISION_CONFLICT','文件刚被另一项操作修改，请重试。',409)
          if(previous)this.archive(projectId,path,previous)
          let parent=dirname(path)
          while(parent && parent!=='.') {
            this.db.prepare("INSERT OR IGNORE INTO studio_canvas_files(project_id,path,kind,updated_at) VALUES(?,?,'directory',?)").run(projectId,parent,new Date().toISOString())
            parent=dirname(parent)
          }
          renameSync(temporary,physical)
          replaced=true
          this.db.prepare("INSERT INTO studio_canvas_files(project_id,path,kind,body,source_path,updated_at) VALUES(?,?,'file',NULL,?,?) ON CONFLICT(project_id,path) DO UPDATE SET body=NULL,source_path=excluded.source_path,revision=revision+1,updated_at=excluded.updated_at")
            .run(projectId,path,physical,new Date().toISOString())
          this.workspace.emitProjectEvent(projectId,'canvas.saved',{path})
        })} catch(error) {
          if(replaced) {if(backedUp)renameSync(backup,physical);else rmSync(physical,{force:true})}
          throw error
        }
        const revision=sourceRevision || hash.digest('hex');rememberDigest(this.db,physical,revision)
        return {revision}
      } finally {await Promise.all([rm(temporary,{force:true}),rm(backup,{force:true})])}
    })
  }

  async writeFile(projectId,path,body,{exclusive = false,expectedRevision,updateBody} = {}) {
    path=this.path(path)
    if (!path) throw studioError('INVALID_PATH','请选择文件。')
    let old=this.db.prepare('SELECT * FROM studio_canvas_files WHERE project_id=? AND path=?').get(projectId,path),deliveryMerged=false
    if (exclusive && old) throw studioError('EEXIST','项目文件已经存在。',409)
    const normalized=await this.normalizeWrite?.(projectId,path,body)
    if(normalized){body=normalized.body;deliveryMerged=true}
    if (expectedRevision !== undefined) {
      const current=old ? await this.read(projectId,path) : null
      if (current?.revision !== expectedRevision) {
        const merged=current && await this.mergeConflict?.(projectId,path,body,expectedRevision,current)
        if(!merged)throw studioError('REVISION_CONFLICT','文件已被修改，请读取最新版本。',409)
        body=merged.body;expectedRevision=current.revision;deliveryMerged=true
        old=this.db.prepare('SELECT * FROM studio_canvas_files WHERE project_id=? AND path=?').get(projectId,path)
      }
    }
    const previous=await this.historyRow(old)
    if(expectedRevision !== undefined && previous?.body && createHash('sha256').update(previous.body).digest('hex') !== expectedRevision)throw studioError('REVISION_CONFLICT','原文件内容已变化，请重新读取。',409)
    this.workspace.transaction(() => {
      const latest=this.db.prepare('SELECT revision FROM studio_canvas_files WHERE project_id=? AND path=?').get(projectId,path)
      if ((latest?.revision || 0) !== (old?.revision || 0)) throw studioError('REVISION_CONFLICT','文件刚被另一项操作修改，请重试。',409)
      // Internal result projections read cancellation and the original document
      // in the same synchronous commit, after this file's write queue drains.
      if(updateBody)body=updateBody(previous?.body)
      if (previous) this.archive(projectId,path,previous)
      let parent=dirname(path)
      while (parent && parent !== '.') {
        this.db.prepare("INSERT OR IGNORE INTO studio_canvas_files(project_id,path,kind,updated_at) VALUES(?,?,'directory',?)").run(projectId,parent,new Date().toISOString())
        parent=dirname(parent)
      }
      this.db.prepare("INSERT INTO studio_canvas_files(project_id,path,kind,body,updated_at) VALUES(?,?,'file',?,?) ON CONFLICT(project_id,path) DO UPDATE SET body=excluded.body,source_path=NULL,revision=revision+1,updated_at=excluded.updated_at")
        .run(projectId,path,Buffer.from(body),new Date().toISOString())
      this.workspace.emitProjectEvent(projectId,'canvas.saved',{path})
    })
    const physical=resolve(this.directory(projectId),path)
    await mkdir(dirname(physical),{recursive:true})
    const temporary=physical+'.'+randomUUID()+'.tmp'
    await writeFile(temporary,body,{mode:0o600})
    await rename(temporary,physical)
    this.db.prepare('UPDATE studio_canvas_files SET source_path=?,updated_at=? WHERE project_id=? AND path=?').run(physical,new Date().toISOString(),projectId,path)
    return {revision:createHash('sha256').update(body).digest('hex'),...(deliveryMerged && {deliveryMerged:true})}
  }

  async mkdir(projectId,path) {
    path=this.path(path)
    if (path) this.db.prepare("INSERT OR IGNORE INTO studio_canvas_files(project_id,path,kind,updated_at) VALUES(?,?,'directory',?)").run(projectId,path,new Date().toISOString())
    await mkdir(resolve(this.directory(projectId),path),{recursive:true})
  }

  async versions(projectId,path) {
    path=this.path(path)
    const current=await this.descriptor(projectId,path)
    return {path,revision:current.revision,versions:this.db.prepare('SELECT id,revision,created_at AS createdAt FROM studio_canvas_file_history WHERE project_id=? AND path=? AND (body IS NOT NULL OR source_path IS NOT NULL) ORDER BY id DESC LIMIT 80').all(projectId,path)}
  }

  async restore(projectId,path,versionId,baseRevision) {
    if(typeof baseRevision !== 'string')throw studioError('REVISION_REQUIRED','请先读取当前画布版本。',409)
    path=this.path(path)
    const version=this.db.prepare('SELECT body,source_path FROM studio_canvas_file_history WHERE id=? AND project_id=? AND path=?').get(versionId,projectId,path)
    if(!version || !version.body && !version.source_path)throw studioError('VERSION_NOT_FOUND','找不到可恢复的原文件版本。',404)
    return version.body ? this.write(projectId,path,Buffer.from(version.body),{expectedRevision:baseRevision}) : this.writeStream(projectId,path,null,{sourceFile:version.source_path,expectedRevision:baseRevision})
  }

  async remove(projectId,path,recursive = false) {
    path=this.path(path)
    if (!path) throw studioError('INVALID_PATH','不能移除项目根目录。')
    const children=this.db.prepare('SELECT path FROM studio_canvas_files WHERE project_id=?').all(projectId).filter(row => row.path.startsWith(path+'/'))
    if (children.length && !recursive) throw studioError('DIRECTORY_NOT_EMPTY','文件夹不为空。',409)
    const originals=await Promise.all([...children,{path}].map(async row=>({path:row.path,old:await this.historyRow(this.db.prepare('SELECT * FROM studio_canvas_files WHERE project_id=? AND path=?').get(projectId,row.path))})))
    this.workspace.transaction(() => { for (const {path:originalPath,old} of originals) {
      if(old)this.archive(projectId,originalPath,old)
      this.db.prepare('DELETE FROM studio_canvas_files WHERE project_id=? AND path=?').run(projectId,originalPath)
    } })
    await rm(resolve(this.directory(projectId),path),{recursive,force:true})
  }

  async copy(projectId,path,target,move = false) {
    path=this.path(path); target=this.path(target)
    if (!path || !target || target.startsWith(path+'/')) throw studioError('INVALID_PATH','源与目标路径无效。')
    const rows=this.db.prepare('SELECT * FROM studio_canvas_files WHERE project_id=?').all(projectId).filter(row => row.path === path || row.path.startsWith(path+'/'))
    if (!rows.length) throw studioError('ENOENT','找不到源文件。',404)
    if(this.db.prepare('SELECT 1 FROM studio_canvas_files WHERE project_id=? AND path=?').get(projectId,target) ||
        await lstat(resolve(this.directory(projectId),target)).then(() => true,() => false))throw studioError('EEXIST','目标文件已经存在，请使用新的名称。',409)
    this.workspace.transaction(() => {
      for (const row of rows) this.db.prepare('INSERT INTO studio_canvas_files VALUES(?,?,?,?,?,?,?)').run(projectId,target+row.path.slice(path.length),row.kind,row.body,row.source_path,row.revision,new Date().toISOString())
      if (move) for (const row of rows) this.db.prepare('DELETE FROM studio_canvas_files WHERE project_id=? AND path=?').run(projectId,row.path)
    })
    await mkdir(dirname(resolve(this.directory(projectId),target)),{recursive:true})
    if (move) await rename(resolve(this.directory(projectId),path),resolve(this.directory(projectId),target))
    else await cp(resolve(this.directory(projectId),path),resolve(this.directory(projectId),target),{recursive:true,errorOnExist:true,force:false})
    for (const row of rows) this.db.prepare('UPDATE studio_canvas_files SET source_path=? WHERE project_id=? AND path=? AND source_path IS NOT NULL').run(resolve(this.directory(projectId),target+row.path.slice(path.length)),projectId,target+row.path.slice(path.length))
  }
}
