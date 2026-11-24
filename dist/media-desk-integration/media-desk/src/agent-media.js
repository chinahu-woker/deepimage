import { unlink, writeFile } from 'node:fs/promises'
import { createWriteStream } from 'node:fs'
import { pipeline } from 'node:stream/promises'
import { join } from 'node:path'
import { applyOps, newId } from './ops.js'
import { imageReady } from './settings.js'
import { generateImage } from './images.js'

export async function saveGeneratedMaterial(store, itemId, { title, kind, text, guard, generate }) {
  const item = (await store.read()).items.find(row => row.id === itemId)
  if (!item) throw new Error('找不到当前项目。')
  const { ext, write } = await generate()
  const filename = `${newId('f')}${ext}`
  const path = join(store.filesDir, filename)
  try {
    await write(path)
    await store.mutate('添加生成素材', state => {
      const item = state.items.find(row => row.id === itemId)
      if (!item) throw new Error('找不到当前项目。')
      if (guard && !guard(item)) throw new Error('项目剧本已更新，请重新设计资产。')
      const materials = item.materials || []
      const result = applyOps(state, [{ op: 'update_item', id: itemId, materials: [...materials, { kind, src: `media-desk/files/${filename}`, title, text }] }])
      if (result.errors.length) throw new Error(result.errors[0])
    }, { undoable: false })
    return `media-desk/files/${filename}`
  } catch (error) {
    await unlink(path).catch(() => {})
    throw error
  }
}

export async function generateAgentAsset(store, desk, { id, title, kind, provider, prompt, ratio, signal, guard }) {
  return saveGeneratedMaterial(store, id, { title, kind, guard, generate: async () => {
    signal?.throwIfAborted()
    if (kind === 'image') {
      const image = provider ? await desk.imageAdapter?.info(provider) : (await desk.settings.read()).image
      if (!imageReady({ image })) throw new Error('请在模型配置中选择可用的图片模型。')
      const size = ratio && image.levels?.['1K']?.[ratio]
      const { buffer, ext } = await (desk.imageAdapter?.generate ?? generateImage)(image, prompt.trim().slice(0, 3000), { signal, size })
      if (!['.png','.jpeg','.jpg','.webp','.gif'].includes(ext)) throw new Error('图片模型返回了不支持的文件格式。')
      return { ext, write: path => writeFile(path, buffer) }
    }
    if (!desk.audioAdapter) throw new Error('当前环境没有可用的音频模型。')
    const selected = provider || (await desk.settings.readRaw()).modelDefaults.audio
    const { format, data, signal:audioSignal } = await desk.audioAdapter.generate({ provider:selected, text:prompt.trim() }, signal)
    if (!['mp3','wav','opus','aac','flac','pcm'].includes(format)) throw new Error('音频模型返回了不支持的文件格式。')
    return { ext:'.'+format, write:path => pipeline(data, createWriteStream(path), { signal:audioSignal }) }
  } })
}
