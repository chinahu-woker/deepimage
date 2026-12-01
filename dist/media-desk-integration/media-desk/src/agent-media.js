import { rename, unlink, writeFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { createWriteStream } from 'node:fs'
import { pipeline } from 'node:stream/promises'
import { join } from 'node:path'
import { applyOps, newId } from './ops.js'
import { imageReady } from './settings.js'
import { generateImage } from './images.js'

export async function saveGeneratedMaterial(store, itemId, { title, kind, text, guard, generate, fileId, recordInMaterials = true }) {
  const item = (await store.read()).items.find(row => row.id === itemId)
  if (!item) throw new Error('找不到当前项目。')
  const { ext, write } = await generate()
  const filename = `${fileId || newId('f')}${ext}`
  const path = join(store.filesDir, filename)
  const temporary = fileId ? path + '.' + randomUUID() + '.part' : path
  const src = `media-desk/files/${filename}`
  try {
    await write(temporary)
    if (fileId) await rename(temporary, path)
    if (recordInMaterials) await recordGeneratedMaterial(store, itemId, {src, title, kind, text, guard})
    return src
  } catch (error) {
    await unlink(temporary).catch(() => {})
    throw error
  }
}

export async function recordGeneratedMaterial(store, itemId, { src, title, kind, text, guard }) {
  await store.mutate('添加生成素材', state => {
    const item = state.items.find(row => row.id === itemId)
    if (!item) throw new Error('找不到当前项目。')
    if (guard && !guard(item,state)) throw new Error('项目剧本已更新，请重新设计资产。')
    const materials = item.materials || []
    if (materials.some(row => row.src === src)) return
    const result = applyOps(state, [{ op:'update_item', id:itemId, materials:[{kind,src,title,text}],originalMaterialSources:[] }])
    if (result.errors.length) throw new Error(result.errors[0])
  }, { undoable:false })
}

export function imageApproval(image,ratio,sizeTier = '1K') {
  return {provider:image.provider,model:image.model,routeRevision:image.routeRevision,size:image.levels?.[sizeTier]?.[ratio]}
}

export async function generateAgentAsset(store, desk, { id, title, kind, provider, prompt, ratio, sizeTier = '1K', signal, guard, fileId, images, instructions, expectedImage, expectedAudioRoute, beforeGenerate, recordInMaterials }) {
  return saveGeneratedMaterial(store, id, { title, kind, guard, fileId, recordInMaterials, generate: async () => {
    signal?.throwIfAborted()
    if (kind === 'image') {
      const image = provider ? await desk.imageAdapter?.info(provider) : (await desk.settings.read()).image
      if (!image || !imageReady({ image })) throw new Error('请在模型配置中选择可用的图片模型。')
      const size = ratio && image.levels?.[sizeTier]?.[ratio]
      if (expectedImage && (!size || JSON.stringify(expectedImage) !== JSON.stringify(imageApproval(image,ratio,sizeTier)))) {
        throw Object.assign(new Error('图片模型或尺寸已变化，请更新预览后重新确认。'),{definiteRejection:true})
      }
      if (images?.length && (!desk.imageAdapter || !size || image.imageReferenceLimit < images.length)) {
        throw Object.assign(new Error('当前图片模型无法用这些视觉参考图生成分镜首帧。'), { definiteRejection:true })
      }
      if (beforeGenerate) await beforeGenerate()
      const { buffer, ext } = await (desk.imageAdapter?.generate ?? generateImage)(image, prompt.trim().slice(0, 3000), {
        signal,size,...(fileId && {retry:false}),...(images?.length && {images}),...(expectedImage?.routeRevision && {expectedImageRoute:expectedImage.routeRevision}),
      })
      if (!['.png','.jpeg','.jpg','.webp','.gif'].includes(ext)) throw new Error('图片模型返回了不支持的文件格式。')
      return { ext, write: path => writeFile(path, buffer) }
    }
    if (!desk.audioAdapter) throw new Error('当前环境没有可用的音频模型。')
    const selected = provider || (await desk.settings.readRaw()).modelDefaults.audio
    if (beforeGenerate) await beforeGenerate()
    const { format, data, signal:audioSignal } = await desk.audioAdapter.generate({ provider:selected, text:prompt.trim(),
      ...(instructions && {instructions}),...(expectedAudioRoute && {expectedAudioRoute}) }, signal)
    if (!['mp3','wav','opus','aac','flac',...(fileId ? [] : ['pcm'])].includes(format)) throw new Error('音频模型返回了不支持的文件格式。')
    return { ext:'.'+format, write:path => pipeline(data, createWriteStream(path), { signal:audioSignal }) }
  } })
}
