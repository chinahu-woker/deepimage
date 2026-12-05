import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { writeFile,rm,stat } from 'node:fs/promises'
import { createReadStream } from 'node:fs'
import { randomUUID,createHash } from 'node:crypto'
import { join,basename } from 'node:path'
import { ffmpegPath,prepareMediaTools,openFilmEnv } from '../openfilm-runtime.js'
import { studioError } from './repository.js'
import { validateStudioMedia } from './media-validation.js'

const digestFile=file=>new Promise((resolve,reject)=>{
  const hash=createHash('sha256')
  createReadStream(file).on('data',chunk=>hash.update(chunk)).on('error',reject).on('end',()=>resolve(hash.digest('hex')))
})

const exec=promisify(execFile)
// Controlled local repair creates a derivative. It never edits the original
// bytes, a user's timeline or application code, and invokes no model service.
export async function repairStudioMedia(studio,projectId,{action,assetId},signal) {
  const workspace=studio.workspace,assets=workspace.listAssets(projectId)
  if(action === 'reindex_assets') {
    const {item}=await studio.project(projectId),results=[]
    for(const asset of assetId ? assets.filter(row=>row.id === assetId) : assets) {
      signal?.throwIfAborted()
      const file=workspace.localFilePath(asset.filePath)
      if(file && await stat(file).then(row=>row.size>0).catch(()=>false)) {
        if(['audio','video','image'].includes(asset.kind)) {
          const inspection=await validateStudioMedia(workspace,asset.filePath,asset.kind,{signal})
          workspace.db.prepare('UPDATE media_assets SET bytes=?,width=?,height=?,duration_sec=?,has_audio=? WHERE id=? AND project_id=?').run(inspection.bytes,inspection.width || 0,inspection.height || 0,inspection.duration || 0,inspection.hasAudio?1:0,asset.id,projectId)
        }
        results.push({assetId:asset.id,status:'indexed'});continue
      }
      // Only restore an exact, project-owned original reference; do not pick a
      // vaguely similar filename from another project or from the filesystem.
      const source=[...(item.materials || []),...(item.creativeReferences || [])].find(row=>row.src === asset.filePath)?.originalPath || asset.meta?.nativePath
      if(source && file && basename(source) === basename(asset.filePath)) {
        const original=await studio.canvasFiles.read(projectId,source)
        // 目标为缺失或 0 字节文件，允许覆盖空文件。
        await writeFile(file,original.body)
        results.push({assetId:asset.id,status:'restored'});
      } else results.push({assetId:asset.id,status:'needs_attention',reason:'未找到可核对的项目原文件，保留原引用。'})
    }
    return {results}
  }
  const asset=assets.find(row=>row.id === assetId)
  if(!asset || !['audio','video'].includes(asset.kind))throw studioError('ASSET_NOT_FOUND','请选择当前项目的音频或视频素材。',404)
  const source=workspace.localFilePath(asset.filePath)
  if(!source)throw studioError('MISSING_ASSET','素材尚未保存在当前项目。',409)
  const hash=await digestFile(source)
  const name=`repair-${randomUUID()}.${asset.kind === 'video'?'mp4':'wav'}`,output=join(workspace.filesDir,name)
  await prepareMediaTools();signal?.throwIfAborted()
  try {
    await exec(ffmpegPath,['-nostdin','-v','error','-protocol_whitelist','file','-i',source,...(asset.kind === 'video' ? ['-map','0:v:0','-map','0:a?','-c:v','libx264','-pix_fmt','yuv420p','-c:a','aac','-movflags','+faststart'] : ['-vn','-c:a','pcm_s16le']),output],{signal,env:openFilmEnv(),timeout:600000,maxBuffer:1024*1024,windowsHide:true})
    const filePath='media-desk/files/'+name,inspection=await validateStudioMedia(workspace,filePath,asset.kind,{signal})
    if(hash !== await digestFile(source))throw studioError('REVISION_CONFLICT','转码期间原文件已变化，未应用副本。',409)
    const repaired=workspace.addAsset(projectId,{kind:asset.kind,title:asset.title+' · 兼容副本',filePath,bytes:inspection.bytes,width:inspection.width,height:inspection.height,durationSec:inspection.duration,hasAudio:inspection.hasAudio,meta:{sourceAssetId:asset.id,sourceHash:hash,repair:'transcode_media'}})
    studio.repository.event(projectId,'asset.created',{asset:repaired})
    return {asset:repaired,inspection,originalAssetId:asset.id}
  }catch(error){await rm(output,{force:true});throw error}
}
