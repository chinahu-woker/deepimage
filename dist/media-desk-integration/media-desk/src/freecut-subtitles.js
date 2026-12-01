import { createHash, randomUUID } from 'node:crypto'
import { constants } from 'node:fs'
import { open, realpath, rename, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

const limit = 256 * 1024
const digest = /^[a-f\d]{64}$/
const invalid = ()=>Object.assign(new Error('SRT 字幕文件缺失或与导出记录不符。'),{status:422,code:'FREECUT_SUBTITLE_INVALID'})
export const sameExportSubtitle = (left,right)=>left === right ||
  Boolean(left && right && left.sha256 === right.sha256 && left.bytes === right.bytes)

async function verified(path,sha256,bytes) {
  if (await realpath(path).catch(()=>null) !== path) throw invalid()
  const file = await open(path,constants.O_RDONLY | constants.O_NOFOLLOW).catch(()=>{throw invalid()})
  try {
    const info = await file.stat()
    if (!info.isFile() || info.size < 1 || info.size > limit || bytes !== undefined && info.size !== bytes) throw invalid()
    const data = Buffer.alloc(info.size)
    const {bytesRead} = await file.read(data,0,data.length,0)
    if (bytesRead !== data.length || createHash('sha256').update(data).digest('hex') !== sha256) throw invalid()
    return data
  } finally { await file.close() }
}

async function subtitlePath(store,src,subtitle) {
  const name = /^media-desk\/files\/(canvas-[\w-]+)\.mp4$/.exec(src || '')?.[1]
  if (!name || typeof subtitle?.sha256 !== 'string' || !digest.test(subtitle.sha256) || !Number.isSafeInteger(subtitle.bytes)) throw invalid()
  return join(await realpath(store.filesDir),name + '-' + subtitle.sha256 + '.srt')
}

export async function importExportSubtitle(store,row,src) {
  const subtitle = row.freeCutExport.subtitle
  if (subtitle === null || subtitle === undefined) return subtitle
  const target = await subtitlePath(store,src,subtitle)
  if (await verified(target,subtitle.sha256,subtitle.bytes).catch(()=>null)) return {sha256:subtitle.sha256,bytes:subtitle.bytes}
  const data = await verified(join(dirname(row.file),'subtitles.srt'),subtitle.sha256,subtitle.bytes)
  const temp = target + '.' + randomUUID() + '.part'
  try {
    // The canvas receipt pins the same bytes on every retry.
    await writeFile(temp,data,{mode:0o600,flag:'wx'})
    await rename(temp,target)
  } finally { await rm(temp,{force:true}) }
  return {sha256:subtitle.sha256,bytes:subtitle.bytes}
}

export async function readExportSubtitle(store,file) {
  if (!file.subtitle) return
  return verified(await subtitlePath(store,file.src,file.subtitle),file.subtitle.sha256,file.subtitle.bytes)
}

export async function exportSubtitleDownload(store,name) {
  const sha256 = /^canvas-[\w-]+-([a-f\d]{64})\.srt$/.exec(name)?.[1]
  if (sha256) return verified(join(await realpath(store.filesDir),name),sha256)
}
