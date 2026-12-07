import {randomUUID} from 'node:crypto'
import {open,mkdir,stat,truncate,rm,link} from 'node:fs/promises'
import {join,extname} from 'node:path'
import {createWriteStream} from 'node:fs'
import {Transform} from 'node:stream'
import {pipeline} from 'node:stream/promises'
import {fileDigest,assertDiskSpace,storageError,rememberDigest,copyMediaFile} from './media-storage.js'
import {MediaSegments} from './media-segments.js'
import {MediaProxies} from './media-proxies.js'

export const IMPORT_CHUNK_BYTES=8*1024*1024
const extensions={'.mp4':'video/mp4','.mov':'video/quicktime','.m4v':'video/x-m4v','.webm':'video/webm','.mkv':'video/x-matroska','.avi':'video/x-msvideo','.mts':'video/mp2t','.m2ts':'video/mp2t','.mp3':'audio/mpeg','.wav':'audio/wav','.m4a':'audio/mp4'}
export class MediaImports {
  constructor(store,db) {
    this.store=store;this.db=db;this.locks=new Map();this.closed=false;this.controller=new AbortController();this.proxies=new MediaProxies(store,db);this.analysis=new MediaSegments(store,db)
    db.exec("CREATE TABLE IF NOT EXISTS media_imports(id TEXT PRIMARY KEY,name TEXT NOT NULL,size INTEGER NOT NULL,type TEXT NOT NULL,offset INTEGER NOT NULL DEFAULT 0,state TEXT NOT NULL DEFAULT 'uploading',result TEXT,updated_at TEXT NOT NULL)")
    for(const [name,type] of [['destination','TEXT'],['acknowledged','INTEGER NOT NULL DEFAULT 0']])if(!db.prepare('PRAGMA table_info(media_imports)').all().some(row=>row.name===name))db.exec('ALTER TABLE media_imports ADD COLUMN '+name+' '+type)
    if(!db.prepare('PRAGMA table_info(media_imports)').all().some(row=>row.name==='fingerprint'))db.exec('ALTER TABLE media_imports ADD COLUMN fingerprint TEXT')
  }
  list(){return this.db.prepare("SELECT id FROM media_imports WHERE state='uploading' OR (state='ready' AND acknowledged=0) ORDER BY updated_at DESC").all().map(row=>this.status(row.id))}
  async start({name,size,type,fingerprint,destination}) {
    return this.locked('start',async()=>{
    const ext=extname(name || '').toLowerCase()
    if(!extensions[ext] || !Number.isSafeInteger(size) || size<=0 || typeof name!=='string' || name.length>255)throw storageError('请选择有效的本地视频或音频。',400)
    await mkdir(this.store.filesDir,{recursive:true})
    if(fingerprint!==undefined && !/^[a-f0-9]{64}$/.test(fingerprint))throw storageError('导入文件标识无效。',400)
    if(fingerprint){const previous=this.db.prepare("SELECT id FROM media_imports WHERE fingerprint=? AND name=? AND size=? AND coalesce(destination,'null')=? AND state='uploading' ORDER BY updated_at DESC LIMIT 1").get(fingerprint,name,size,JSON.stringify(destination || null));if(previous)return this.status(previous.id)}
    if(destination){if(!['canvas','material'].includes(destination.kind) || !/^[\w-]{1,128}$/.test(destination.projectId || '') || JSON.stringify(destination).length>8192)throw storageError('素材目标无效。',400);await this.validateDestination?.(destination)}
    const reserved=this.db.prepare("SELECT coalesce(sum(size-offset),0) AS bytes FROM media_imports WHERE state='uploading'").get().bytes
    await assertDiskSpace(this.store.filesDir,size+reserved)
    const id=randomUUID(),h=await open(this.path(id),'wx',0o600);await h.close()
    try{this.db.prepare('INSERT INTO media_imports(id,name,size,type,updated_at,fingerprint,destination) VALUES(?,?,?,?,?,?,?)').run(id,name,size,extensions[ext],new Date().toISOString(),fingerprint || null,JSON.stringify(destination || null))}catch(error){await rm(this.path(id),{force:true});throw error}
    return this.status(id)
    })
  }
  path(id){if(!/^[a-f0-9-]{36}$/.test(id))throw storageError('导入编号无效。',400);return join(this.store.filesDir,'.import-'+id+'.part')}
  status(id){const row=this.db.prepare('SELECT * FROM media_imports WHERE id=?').get(id);if(!row)throw storageError('找不到导入任务，请重新选择文件。',404);return {id:row.id,fingerprint:row.fingerprint,destination:JSON.parse(row.destination || 'null'),name:row.name,size:row.size,type:row.type,offset:row.offset,state:row.state,chunkBytes:IMPORT_CHUNK_BYTES,...(row.result && {result:JSON.parse(row.result)})}}
  async locked(id,fn) {
    const task=(this.locks.get(id)||Promise.resolve()).catch(()=>{}).then(()=>{if(this.closed)throw storageError('素材服务正在关闭。',409);return fn()});this.locks.set(id,task)
    try{return await task}finally{if(this.locks.get(id)===task)this.locks.delete(id)}
  }
  async chunk(id,stream,range) {
    return this.locked(id,async()=>{
      const row=this.status(id),m=/^bytes (\d+)-(\d+)\/(\d+)$/.exec(range || '')
      if(!m || !m.slice(1).every(n=>Number.isSafeInteger(Number(n))) || Number(m[3])!==row.size)throw storageError('分块范围无效。',400)
      const start=Number(m[1]),end=Number(m[2]),length=end-start+1
      if(row.state!=='uploading' || start!==row.offset)throw storageError('导入位置已变化，请读取最新进度后续传。',409)
      if(length<=0 || length>IMPORT_CHUNK_BYTES || end>=row.size)throw storageError('分块大小无效。',400)
      const file=this.path(id);await truncate(file,row.offset);await assertDiskSpace(this.store.filesDir,length)
      let received=0
      try {
        await pipeline(stream,new Transform({transform(data,_encoding,done){received+=data.length;if(received>length)return done(storageError('分块超过声明长度。',413));done(null,data)}}),createWriteStream(file,{flags:'r+',start:row.offset}))
        if(received!==length)throw storageError('分块未传输完整，可以重试。',400)
        const h=await open(file,'r+');try{await h.sync()}finally{await h.close()}
        this.db.prepare('UPDATE media_imports SET offset=?,updated_at=? WHERE id=? AND offset=?').run(end+1,new Date().toISOString(),id,row.offset)
      }catch(error){await truncate(file,row.offset);throw error}
      return this.status(id)
    })
  }
  async finish(id,{recover=false}={}) {
    return this.locked(id,async()=>{
      const row=this.status(id);if(row.result){await this.onComplete?.(row.result,row.destination,{recover});if(recover)this.acknowledge(id);return row.result}
      if(row.offset!==row.size)throw storageError('文件尚未传输完成。',409)
      const source=this.path(id),hash=await fileDigest(source,this.controller.signal),name='media-'+hash+extname(row.name).toLowerCase(),target=join(this.store.filesDir,name)
      return this.locked('content:'+hash,async()=>{
      try{await link(source,target)}catch(error){if(error.code!=='EEXIST')throw error;if(await fileDigest(target)!==hash)throw storageError('已有素材校验失败，原文件已保留。',409)}
      const result={importId:id,src:'media-desk/files/'+name,kind:row.type.split('/')[0],mimeType:row.type,bytes:row.size,sha256:hash}
      const safeName=row.name.replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').slice(0,160),library=join(this.store.root,'toonflow','assets','导入素材',hash.slice(0,12)+'-'+safeName)
      await copyMediaFile(target,library,{hash,signal:this.controller.signal})
      result.libraryPath='导入素材/'+hash.slice(0,12)+'-'+safeName
      this.db.prepare("UPDATE media_imports SET state='ready',result=?,updated_at=? WHERE id=?").run(JSON.stringify(result),new Date().toISOString(),id)
      await rm(source,{force:true});rememberDigest(this.db,target,hash);if(result.kind==='video')void this.proxies.request(target).catch(()=>{})
      await this.onComplete?.(result,row.destination,{recover});if(recover)this.acknowledge(id)
      return result
      })
    })
  }
  acknowledge(id){this.db.prepare('UPDATE media_imports SET acknowledged=1 WHERE id=?').run(id)}
  async cancel(id){return this.locked(id,async()=>{const row=this.status(id);if(row.state==='ready')return row;await rm(this.path(id),{force:true});this.db.prepare("UPDATE media_imports SET state='cancelled',updated_at=? WHERE id=?").run(new Date().toISOString(),id);return this.status(id)})}
  async stop(){this.closed=true;this.controller.abort();await Promise.allSettled([...this.locks.values()]);await Promise.all([this.proxies.stop(),this.analysis.stop()])}
}
