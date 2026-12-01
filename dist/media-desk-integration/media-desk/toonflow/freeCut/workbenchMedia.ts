import { mediaLibraryService } from '@/features/media-library/services/media-library-service'
import { getMediaType } from '@/features/media-library/utils/validation'

export type WorkbenchMediaReference = {mediaId:string;sourceRevision:number;sha256?:string}

export async function workbenchMediaHash(file:Blob) {
  const digest = await crypto.subtle.digest('SHA-256',await file.arrayBuffer())
  return Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('')
}

export async function findWorkbenchMediaAssets(projectId:string,names:string[],purpose:'clip' | 'sticker' | 'audio') {
  const types = purpose === 'audio' ? ['audio'] : purpose === 'sticker' ? ['image','lottie'] : ['image','video']
  const assets = await mediaLibraryService.getMediaForProject(projectId)
  return names.map(name=>{
    const matches = assets.filter(row=>row.fileName === name)
    if (matches.length !== 1) {
      throw new Error(matches.length ? `素材库里有多个「${name}」，请先在 FreeCut 中区分。` : `当前剪辑稿的素材库里没有「${name}」。`)
    }
    const asset = matches[0]!
    const type = getMediaType(asset.mimeType)
    if (!types.includes(type)) {
      if (purpose === 'audio') throw new Error(`「${name}」需要是音频素材。`)
      throw new Error(purpose === 'sticker' ? '贴纸素材需要是图片或 Lottie 动画。' : `「${name}」需要是视频或图片素材。`)
    }
    return {id:asset.id,name:asset.fileName,type,sourceRevision:asset.updatedAt}
  })
}

export async function loadWorkbenchMediaAssets(projectId:string,references:WorkbenchMediaReference[]) {
  const all = await mediaLibraryService.getMediaForProject(projectId)
  const assets = new Map(all.map(asset=>[asset.id,asset]))
  if (references.some(row=>assets.get(row.mediaId)?.updatedAt !== row.sourceRevision)) {
    throw new Error('所选素材已更换或移除，请重新预览。')
  }
  const hashes = new Map(references.filter(row=>row.sha256).map(row=>[row.mediaId,row.sha256]))
  await Promise.all([...new Set(references.map(row=>row.mediaId))].map(async id=>{
    const asset = assets.get(id)!
    const file = await mediaLibraryService.getMediaFile(asset)
    if (!file) throw new Error(`无法读取「${asset.fileName}」，请在 FreeCut 中重新链接素材。`)
    if (hashes.has(id) && hashes.get(id) !== await workbenchMediaHash(file)) throw new Error('所选音频已更换，请重新预览。')
  }))
  return assets
}
