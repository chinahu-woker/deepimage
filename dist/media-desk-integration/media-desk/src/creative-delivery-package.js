import { createHash, randomUUID } from 'node:crypto'
import { constants, createReadStream, createWriteStream } from 'node:fs'
import { mkdir, mkdtemp, open, realpath, rename, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, extname, join } from 'node:path'
import { Readable, Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import yazl from 'yazl'
import { creativeShotAsset, mediaFingerprint, readDeliveryMedia, renderCampaignFormat } from './creative-quality.js'
import { workflowFileLimit } from './workflow-materials.js'
import { readExportSubtitle } from './freecut-subtitles.js'

const failure = (message,status=422) => Object.assign(new Error(message),{status})
const directory = store => join(store.root,'delivery-packages')
const zipPath = (store,key) => join(directory(store),key + '.zip')
const hash = input => createHash('sha256').update(input).digest('hex')
export const maxCampaignVideos = 4
export const campaignPackageTimeout = formats => 90_000 + 120_000 * (formats?.variants?.length || 0)
const archiveTime = new Date(Date.UTC(2000,0,1))
const generatedImageName = src => /^media-desk\/files\/(visual-[a-f0-9]{32}\.(?:png|jpe?g|webp|gif))$/.exec(src || '')?.[1]
const registeredVideo = file => file.registeredAsset || file.fileCheck?.asset

export const registeredExportReceipt = file => hash(JSON.stringify([
  file.id,file.revision,file.src,file.bytes,registeredVideo(file),file.subtitle?.sha256,
]))

async function deliverySubtitle(store,file,name) {
  const data = await readExportSubtitle(store,file)
  if (data) return {data,subtitles:{file:name.replace(/\.mp4$/,'.srt'),sha256:file.subtitle.sha256,bytes:data.length}}
}

export async function deliveryPackageFile(store,record) {
  if (!record || !/^[a-f\d]{64}$/.test(record.key) || !/^[a-f\d]{64}$/.test(record.sha256) ||
      !Number.isSafeInteger(record.bytes) || record.bytes <= 0) return
  const root = await realpath(store.root)
  const folder = await realpath(directory(store)).catch(()=>null)
  if (folder !== join(root,'delivery-packages')) return
  const path = join(folder,record.key + '.zip')
  if (await realpath(path).catch(()=>null) !== path) return
  const info = await stat(path).catch(()=>null)
  if (info?.isFile() && info.size === record.bytes) return path
}

export async function deliveryPackagePath(store,record,signal = AbortSignal.timeout(20_000)) {
  const path = await deliveryPackageFile(store,record)
  if (!path) return
  const hash = createHash('sha256')
  try {
    for await (const chunk of createReadStream(path,{flags:constants.O_RDONLY | constants.O_NOFOLLOW,signal})) hash.update(chunk)
    if (hash.digest('hex') === record.sha256) return path
  } catch { /* A local file changed or could not be read. It can be rebuilt from the original video. */ }
}

export async function writeDeliveryArchive(store,key,signal,addEntries,verify) {
  const root = await realpath(store.root)
  await mkdir(directory(store),{recursive:true,mode:0o700})
  if (await realpath(directory(store)) !== join(root,'delivery-packages')) throw failure('交付目录暂不可用。',500)
  const target = zipPath(store,key), temp = target + '.' + randomUUID() + '.part'
  const zip = new yazl.ZipFile()
  zip.on('error',error=>zip.outputStream.destroy(error))
  const zipHash = createHash('sha256')
  const checksum = new Transform({transform(chunk,_encoding,done){ zipHash.update(chunk); done(null,chunk) }})
  const streams = new Set()
  const addStream = (name,options,openStream)=>zip.addReadStreamLazy(name,options,callback=>{
    let stream
    try { stream = openStream() } catch (error) { callback(error); return }
    streams.add(stream)
    stream.once('close',()=>streams.delete(stream))
    stream.once('error',error=>zip.outputStream.destroy(error))
    callback(null,stream)
  })
  const zipped = pipeline(zip.outputStream,checksum,createWriteStream(temp,{flags:'wx',mode:0o600}),{signal})
  try {
    addEntries(zip,addStream)
    zip.end()
    await zipped
    await verify()
    signal.throwIfAborted()
    const bytes = (await stat(temp)).size
    await rename(temp,target)
    return {key,bytes,sha256:zipHash.digest('hex'),createdAt:Date.now()}
  } catch (error) {
    zip.outputStream.destroy(error)
    for (const stream of streams) stream.destroy(error)
    await zipped.catch(()=>{})
    throw error
  } finally { await rm(temp,{force:true}) }
}

export async function buildDeliveryPackage(store,itemId,run,file,callerSignal) {
  const timeout = AbortSignal.timeout(60_000)
  const signal = callerSignal ? AbortSignal.any([timeout,callerSignal]) : timeout
  const fingerprint = await creativeShotAsset(store,file)
  if (!fingerprint) throw failure('成片文件已移除或为空，暂时无法打包。',404)
  const key = hash(JSON.stringify([2,itemId,run.id,file.id,file.revision,file.versionNumber,run.plan.title,fingerprint,
    ...(file.subtitle ? [file.subtitle.sha256] : [])]))
  if (file.deliveryPackage?.key === key && await deliveryPackagePath(store,file.deliveryPackage,signal)) return file.deliveryPackage

  const media = await readDeliveryMedia(store,file,signal)
  if (media.fingerprint !== fingerprint) throw failure('导出文件已变化，请重试打包。',409)
  const video = await open(media.path,constants.O_RDONLY | constants.O_NOFOLLOW)
  try {
    const filename = basename(media.path)
    const info = await video.stat()
    if (!info.isFile() || !Number.isSafeInteger(info.size) || mediaFingerprint(filename,info) !== fingerprint) {
      throw failure('导出文件已变化，请重新检查。',409)
    }
    const hash = createHash('sha256')
    const source = () => video.createReadStream({start:0,end:info.size - 1,autoClose:false,signal})
    for await (const chunk of source()) hash.update(chunk)
    const {duration,width,height,fps,hasAudio,status,issues,audio} = media.report
    const caption = await deliverySubtitle(store,file,'video.mp4')
    const exportedAt = file.exportedAt > 0 && file.exportedAt <= Date.now() + 60_000 ? new Date(file.exportedAt).toISOString() : undefined
    const manifest = {schemaVersion:1,title:run.plan.title,version:file.versionNumber,exportedAt,
      video:{file:'video.mp4',bytes:info.size,sha256:hash.digest('hex'),duration,width,height,fps,hasAudio},
      ...(media.cover && {cover:{file:'cover.jpg',time:media.cover.at}}),
      ...(caption && {subtitles:caption.subtitles}),
      fileCheck:{status,issues,audio},
    }
    const record = await writeDeliveryArchive(store,key,signal,(zip,addStream)=>{
      addStream('video.mp4',{compress:false,size:info.size},source)
      if (media.cover) zip.addBuffer(media.cover.data,'cover.jpg',{compress:false})
      if (caption) zip.addBuffer(caption.data,caption.subtitles.file)
      zip.addBuffer(Buffer.from(JSON.stringify(manifest,null,2) + '\n'),'delivery.json')
    },async()=>{
      if (mediaFingerprint(filename,await video.stat()) !== fingerprint || await creativeShotAsset(store,file) !== fingerprint) {
        throw failure('打包期间导出文件已变化，请重试。',409)
      }
    })
    return {...record,hasCover:Boolean(media.cover),...(caption && {hasSubtitles:true}),asset:fingerprint}
  } finally { await video.close() }
}

// The approved copy snapshot and the recorded outputs are the only campaign sources.
export function campaignDeliverySource(run,files,formats) {
  const poster = run.campaign?.poster
  const name = generatedImageName(poster?.src)
  const copy = run.campaign?.savedCopy
  if (poster?.status !== 'completed' || !name) throw failure('宣传海报完成后即可打包。')
  if (!Array.isArray(copy) || !copy.length || copy.some(row=>[row?.platform,row?.title,row?.body].some(value=>typeof value !== 'string' || !value.trim()))) {
    throw failure('请先保存已核对的平台文案。')
  }
  const versions = files.map(file=>[file.id,file.versionNumber,file.revision,file.src,file.sequenceName,file.canvasId,file.bytes,registeredVideo(file),
    file.checked === 'blocked',...(file.subtitle ? [file.subtitle.sha256] : [])])
  const identity = hash(JSON.stringify([run.plan.title,name,poster.sha256,copy,versions,...(formats ? [formats] : [])]))
  return {name,copy,identity,posterSha256:poster.sha256}
}

const sourceChanged = label => failure(`「${label}」文件已变化，请核对后重试打包。`,409)
const sameFile = (left,right) => right?.isFile() &&
  ['dev','ino','size','mtimeMs','ctimeMs'].every(key=>left[key] === right[key])

async function archiveFile(path,label,signal,image=false) {
  if (await realpath(path).catch(()=>null) !== path) throw failure(`「${label}」文件不可读取。`,404)
  const handle = await open(path,constants.O_RDONLY | constants.O_NOFOLLOW)
  try {
    const info = await handle.stat()
    if (!info.isFile() || !info.size || (image ? info.size > workflowFileLimit : !Number.isSafeInteger(info.size))) throw failure(`「${label}」文件为空或超过 100 MB。`)
    if (image) {
      const header = Buffer.alloc(12)
      await handle.read(header,0,header.length,0)
      const ext = extname(path)
      const valid = ext === '.png' ? header.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')) :
        ext === '.webp' ? header.toString('ascii',0,4) === 'RIFF' && header.toString('ascii',8,12) === 'WEBP' :
        ext === '.gif' ? /^GIF8[79]a/.test(header.toString('ascii')) : header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff
      if (!valid) throw failure(`「${label}」的图片文件格式不可读取。`)
    }
    const read = () => handle.createReadStream({autoClose:false,start:0,end:info.size - 1,signal})
    const digest = createHash('sha256')
    for await (const chunk of read()) digest.update(chunk)
    const sha256 = digest.digest('hex')
    const verify = async () => {
      if (await realpath(path).catch(()=>null) !== path || !sameFile(info,await stat(path).catch(()=>null))) throw sourceChanged(label)
    }
    await verify()
    async function* checkedBytes() {
      const zipDigest = createHash('sha256')
      for await (const chunk of read()) { zipDigest.update(chunk); yield chunk }
      if (zipDigest.digest('hex') !== sha256) throw sourceChanged(label)
    }
    return {bytes:info.size,sha256,mtimeMs:info.mtimeMs,fingerprint:mediaFingerprint(basename(path),info),verify,
      stream:()=>Readable.from(checkedBytes()),close:()=>handle.close()}
  } catch (error) {
    await handle.close().catch(()=>{})
    throw error
  }
}

export async function creativeVisualFileHash(store,src,label) {
  const name = generatedImageName(src)
  if (!name) throw failure(`「${label}」的图片结果未登记为本地文件。`)
  const media = await archiveFile(join(await realpath(store.filesDir),name),label,AbortSignal.timeout(20_000),true)
  try { return media.sha256 }
  finally { await media.close() }
}

const variantFile = (variant,index)=>`videos/${index + 1}-${variant.name.replace(' · ','-').replace(/[^\p{L}\p{N} -]/gu,'-')}.mp4`

async function deliveryFormats(asset,checked,native,formats,directory,signal,retain) {
  if (!formats) return [{media:checked,spec:native}]
  const outputs = []
  const rendered = new Map()
  for (const [index,variant] of formats.variants.entries()) {
    let output = rendered.get(variant.ratio)
    if (!output) {
      const target = join(directory,`${index + 1}.mp4`)
      const spec = await renderCampaignFormat(asset.path,target,{...variant,mode:formats.mode,anchor:formats.anchor},workflowFileLimit + 1,signal)
        .catch(error=>{ throw failure(`「${variant.name}」· ${error.message}`,error.status) })
      output = spec ? {spec,media:await archiveFile(target,variant.name,signal)} : {spec:native,media:checked}
      if (spec) retain(output.media)
      rendered.set(variant.ratio,output)
    }
    outputs.push({...output,variant})
  }
  return outputs
}

export async function buildCampaignDeliveryPackage(store,itemId,run,files,callerSignal,formats) {
  if (formats && files.length !== 1) throw failure('请使用本批确认的单份成片适配交付画幅。')
  const timeout = AbortSignal.timeout(campaignPackageTimeout(formats))
  const signal = callerSignal ? AbortSignal.any([timeout,callerSignal]) : timeout
  const source = campaignDeliverySource(run,files,formats)
  const root = await realpath(store.filesDir)
  const media = []
  let temporary, sourceVideo
  try {
    const poster = await archiveFile(join(root,source.name),'宣传海报',signal,true)
    media.push(poster)
    if (source.posterSha256 && poster.sha256 !== source.posterSha256) throw sourceChanged('宣传海报')
    const posterPath = 'poster' + extname(source.name)
    const videos = []
    const videoMedia = []
    const captions = []
    for (const file of files) {
      signal.throwIfAborted()
      const label = `成片 V${file.versionNumber}`
      const asset = await readDeliveryMedia(store,file,signal,{includeCover:false}).catch(error=>{
        throw failure(`${label} · ${error.message}`,error.status)
      })
      const checked = await archiveFile(asset.path,label,signal)
      media.push(checked)
      const original = registeredVideo(file)
      if (checked.fingerprint !== asset.fingerprint || original && asset.fingerprint !== original ||
          file.bytes && checked.bytes !== file.bytes) throw sourceChanged(label)
      const {duration,width,height,fps,hasAudio,status,issues,audio} = asset.report
      const native = {duration,width,height,fps,hasAudio}
      const fileCheck = {status,issues,audio}
      if (formats) sourceVideo = {version:file.versionNumber,sha256:checked.sha256,...native,fileCheck}
      const caption = await deliverySubtitle(store,file,'video.mp4')
      if (formats) temporary ||= await mkdtemp(join(await realpath(tmpdir()),'deepoperation-campaign-'))
      const outputs = await deliveryFormats(asset,checked,native,formats,temporary,signal,mediaFile=>media.push(mediaFile))
      for (const [index,output] of outputs.entries()) {
        const {variant} = output
        const videoPath = variant ? variantFile(variant,index) : `videos/V${file.versionNumber}.mp4`
        const subtitles = caption && {...caption.subtitles,file:videoPath.replace(/\.mp4$/,'.srt')}
        if (subtitles) captions.push({data:caption.data,subtitles})
        videoMedia.push(output.media)
        videos.push({version:file.versionNumber,sequence:file.sequenceName,exportedAt:file.exportedAt,
          ...(variant && {variant:variant.name,ratio:variant.ratio}),file:videoPath,bytes:output.media.bytes,sha256:output.media.sha256,
          ...output.spec,...(subtitles && {subtitles}),...(!variant && {fileCheck})})
      }
    }
    const copies = source.copy.map((row,index)=>{
      const data = Buffer.from(`${row.title}\n\n${row.body}\n`)
      return {platform:row.platform,file:`copy/${index + 1}-${row.platform.replace(/[^\p{L}\p{N} -]/gu,'').trim() || '发布文案'}.txt`,
        title:row.title,sha256:hash(data),data}
    })
    const manifest = {schemaVersion:1,type:'campaign',title:run.plan.title,videos,
      ...(sourceVideo && {sourceVideo,framing:{mode:formats.mode,anchor:formats.anchor}}),
      poster:{file:posterPath,bytes:poster.bytes,sha256:poster.sha256},
      copy:copies.map(({data,...entry})=>entry)}
    const key = hash(JSON.stringify(['campaign-v1',itemId,run.id,source.identity,manifest]))
    const existing = (run.campaign.packages || []).find(row=>row.key === key)
    if (existing && await deliveryPackagePath(store,existing,signal)) return existing
    const record = await writeDeliveryArchive(store,key,signal,(zip,addStream)=>{
      videos.forEach((video,index)=>addStream(video.file,{compress:false,mtime:archiveTime,size:video.bytes},videoMedia[index].stream))
      for (const caption of captions) zip.addBuffer(caption.data,caption.subtitles.file,{mtime:archiveTime})
      addStream(posterPath,{compress:false,mtime:archiveTime,size:poster.bytes},poster.stream)
      for (const copy of copies) zip.addBuffer(copy.data,copy.file,{mtime:archiveTime})
      zip.addBuffer(Buffer.from(JSON.stringify(manifest,null,2) + '\n'),'delivery.json',{mtime:archiveTime})
    },()=>Promise.all(media.map(file=>file.verify())))
    return {...record,identity:source.identity,versions:videos.map(({version,sequence,width,height,variant})=>({version,sequence,width,height,...(variant && {variant})})),
      platforms:copies.map(row=>row.platform)}
  } finally {
    await Promise.allSettled(media.map(file=>file.close()))
    if (temporary) await rm(temporary,{recursive:true,force:true}).catch(()=>{})
  }
}

export async function buildBriefDeliveryPackage(store,source,entries,signal) {
  const checks = [], videoFiles = [], imageFiles = [], assets = []
  const formats = source.formats
  if (formats && entries.length !== 1) throw failure('请使用本批确认的单份成片适配交付画幅。')
  let directionId, temporary, sourceVideo
  try {
    const videos = []
    const captions = []
    for (const [index,{title,file,scope}] of entries.entries()) {
      signal.throwIfAborted()
      directionId = scope[0]
      const label = `「${title}」V${file.versionNumber}`
      const asset = await readDeliveryMedia(store,file,signal,{includeCover:false}).catch(error=>{
        throw failure(`${label} · ${error.message}`,error.status)
      })
      const checked = await archiveFile(asset.path,label,signal)
      checks.push({file:checked,directionId})
      assets.push(checked.fingerprint)
      const original = registeredVideo(file)
      if (checked.fingerprint !== asset.fingerprint || original && asset.fingerprint !== original ||
          file.bytes && checked.bytes !== file.bytes) throw sourceChanged(label)
      const {duration,width,height,fps,hasAudio,status,issues,audio} = asset.report
      const native = {duration,width,height,fps,hasAudio}
      const fileCheck = {status,issues,audio}
      if (formats) {
        sourceVideo = {version:file.versionNumber,sha256:checked.sha256,...native,fileCheck}
        temporary ||= await mkdtemp(join(await realpath(tmpdir()),'deepoperation-delivery-formats-'))
      }
      const outputs = await deliveryFormats(asset,checked,native,formats,temporary,signal,mediaFile=>checks.push({file:mediaFile,directionId}))
      const caption = await deliverySubtitle(store,file,'video.mp4')
      for (const [ordinal,output] of outputs.entries()) {
        const {variant} = output
        const videoPath = variant ? variantFile(variant,ordinal) : `videos/${String(index + 1).padStart(2,'0')}-V${file.versionNumber}.mp4`
        const subtitles = caption && {...caption.subtitles,file:videoPath.replace(/\.mp4$/,'.srt')}
        if (subtitles) captions.push({data:caption.data,subtitles})
        videoFiles.push(output.media)
        videos.push({title,version:file.versionNumber,sequence:file.sequenceName,exportedAt:file.exportedAt,
          ...(variant && {variant:variant.name,ratio:variant.ratio}),file:videoPath,bytes:output.media.bytes,sha256:output.media.sha256,
          ...(subtitles && {subtitles}),...output.spec,fileCheck})
      }
    }
    directionId = undefined
    const images = []
    if (source.images?.length) {
      const directory = await realpath(store.filesDir)
      for (const image of source.images) {
        signal.throwIfAborted()
        const filename = generatedImageName(image.src)
        if (!filename || !/^[a-f\d]{64}$/.test(image.sha256 || '')) throw failure(`「${image.title}」的原图版本无法核对。`)
        const checked = await archiveFile(join(directory,filename),image.title,signal,true)
        checks.push({file:checked})
        imageFiles.push(checked)
        if (checked.sha256 !== image.sha256) throw sourceChanged(image.title)
        images.push({number:image.number,title:image.title,file:'images/' + String(image.number).padStart(2,'0') + extname(filename),
          bytes:checked.bytes,sha256:checked.sha256})
      }
    }
    const type = images.length ? 'mixed-brief' : formats ? 'video-variants' : 'video-brief'
    const missingSubtitles = source.subtitleMode === 'sidecar' && !captions.length
    const manifest = {schemaVersion:1,type,title:source.title,videos,...(images.length && {images}),
      ...(sourceVideo && {sourceVideo,framing:{mode:formats.mode,anchor:formats.anchor}}),
      ...(missingSubtitles && {subtitleStatus:'no-cues'})}
    const key = hash(JSON.stringify([type + '-v1',source.identity,manifest]))
    const existing = source.packages?.find(row=>row.key === key)
    if (existing && await deliveryPackagePath(store,existing,signal)) return {...existing,assets}
    const record = await writeDeliveryArchive(store,key,signal,(zip,addStream)=>{
      videos.forEach((video,index)=>addStream(video.file,{compress:false,mtime:archiveTime,size:video.bytes},videoFiles[index].stream))
      images.forEach((image,index)=>addStream(image.file,{compress:false,mtime:archiveTime,size:image.bytes},imageFiles[index].stream))
      for (const caption of captions) zip.addBuffer(caption.data,caption.subtitles.file,{mtime:archiveTime})
      zip.addBuffer(Buffer.from(JSON.stringify(manifest,null,2) + '\n'),'delivery.json',{mtime:archiveTime})
    },()=>Promise.all(checks.map(({file,directionId:sourceId})=>file.verify().catch(error=>{
      if (sourceId) error.directionId = sourceId
      throw error
    }))))
    return {...record,assets,title:source.title,videos:videos.map(({title,sequence,version,width,height,fileCheck,subtitles,variant,ratio})=>
      ({title,sequence,version,width,height,warning:fileCheck.status === 'warning',...(subtitles && {hasSubtitles:true}),...(variant && {variant,ratio})})),
      ...(images.length && {imageCount:images.length}),...(missingSubtitles && {missingSubtitles:true})}
  } catch (error) {
    if (directionId && !signal.aborted) error.directionId = directionId
    throw error
  } finally {
    await Promise.allSettled(checks.map(({file})=>file.close()))
    if (temporary) await rm(temporary,{recursive:true,force:true}).catch(()=>{})
  }
}
