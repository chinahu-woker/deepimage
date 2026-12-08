import {createHash,randomUUID} from 'node:crypto'
import {createReadStream,createWriteStream,statSync,constants} from 'node:fs'
import {stat,lstat,realpath,mkdir,statfs,rm,link,copyFile} from 'node:fs/promises'
import {dirname} from 'node:path'
import {Transform} from 'node:stream'
import {pipeline} from 'node:stream/promises'

const digests=new Map()
const digestDatabases=new WeakSet()
function digestTable(db){if(!digestDatabases.has(db)){db.exec('CREATE TABLE IF NOT EXISTS media_file_digests(path TEXT PRIMARY KEY,identity TEXT NOT NULL,sha256 TEXT NOT NULL)');digestDatabases.add(db)}}
export function rememberedDigest(db,path) {
  digestTable(db)
  const row=db.prepare('SELECT * FROM media_file_digests WHERE path=?').get(path)
  return row && fileIdentity(statSync(path))===row.identity ? row.sha256 : undefined
}
export function rememberDigest(db,path,sha256) {
  digestTable(db);db.prepare('INSERT INTO media_file_digests VALUES(?,?,?) ON CONFLICT(path) DO UPDATE SET identity=excluded.identity,sha256=excluded.sha256').run(path,fileIdentity(statSync(path)),sha256)
}
export const storageError=(message,status=422)=>Object.assign(new Error(message),{status})
export const fileIdentity=info=>[info.dev,info.ino,info.size,info.mtimeMs,info.ctimeMs].join(':')
export async function regularMediaFile(path) {
  const info=await lstat(path)
  if(!info.isFile() || info.isSymbolicLink())throw storageError('素材文件不可用。',404)
  return info
}
export async function assertDiskSpace(directory,bytes=0) {
  const info=await statfs(directory),free=Number(info.bavail)*Number(info.bsize)
  if(!Number.isSafeInteger(bytes) || bytes<0)throw storageError('文件大小无效。',400)
  if(bytes+64*1024*1024>free)throw storageError('本地磁盘空间不足，请释放空间后重试。',507)
}
export async function fileDigest(path,signal) {
  const before=await regularMediaFile(path),key=path+':'+fileIdentity(before)
  signal?.throwIfAborted()
  if(digests.has(key))return digests.get(key)
  const pending=(async()=>{
    const hash=createHash('sha256')
    for await(const chunk of createReadStream(path,{signal}))hash.update(chunk)
    if(fileIdentity(await stat(path))!==fileIdentity(before))throw storageError('素材读取期间发生变化，请重试。',409)
    return hash.digest('hex')
  })()
  if(!signal)digests.set(key,pending)
  try{return await pending}catch(error){digests.delete(key);throw error}
  finally{if(digests.size>512)digests.delete(digests.keys().next().value)}
}
export async function writeMediaStream(path,stream,{maxBytes=Number.MAX_SAFE_INTEGER,signal,expectedBytes}={}) {
  await mkdir(dirname(path),{recursive:true})
  await assertDiskSpace(dirname(path),expectedBytes || 0)
  const hash=createHash('sha256');let bytes=0
  try {
    await pipeline(stream,new Transform({transform(chunk,_encoding,done){
      bytes+=chunk.length
      if(!Number.isSafeInteger(bytes) || bytes>maxBytes)return done(storageError('素材超过允许的文件大小。',413))
      hash.update(chunk);done(null,chunk)
    }}),createWriteStream(path,{flags:'wx',mode:0o600}),{signal})
    if(!bytes || expectedBytes!==undefined && bytes!==expectedBytes)throw storageError('文件未完整传输，请重试。',400)
    return {path,bytes,sha256:hash.digest('hex')}
  } catch(error){await rm(path,{force:true});if(error.code==='ENOSPC')throw storageError('本地磁盘空间不足，原文件已保留。',507);throw error}
}
export async function copyMediaFile(source,target,{signal,hash,expectedIdentity}={}) {
  const before=await regularMediaFile(source)
  if(expectedIdentity && fileIdentity(before)!==expectedIdentity)throw storageError('源素材已变化，请重新检查。',409)
  const expected=hash || await fileDigest(source,signal)
  const temporary=target+'.'+randomUUID()+'.part'
  await mkdir(dirname(target),{recursive:true})
  try {
    signal?.throwIfAborted()
    try{await copyFile(source,temporary,constants.COPYFILE_FICLONE_FORCE)}catch(error){
      if(!['ENOTSUP','ENOSYS','EINVAL','EXDEV'].includes(error.code))throw error
      await rm(temporary,{force:true})
      const staged=await writeMediaStream(temporary,createReadStream(source,{signal}),{signal,expectedBytes:before.size})
      if(staged.sha256!==expected)throw storageError('素材复制校验失败。',409)
    }
    signal?.throwIfAborted()
    if(fileIdentity(await stat(source))!==fileIdentity(before))throw storageError('源素材在复制期间发生变化。',409)
    try{await link(temporary,target)}catch(error){if(error.code!=='EEXIST')throw error;if(await fileDigest(target,signal)!==expected)throw storageError('已有同名素材内容不同，原文件已保留。',409)}
    return {path:target,bytes:before.size,sha256:expected}
  }finally{await rm(temporary,{force:true})}
}
