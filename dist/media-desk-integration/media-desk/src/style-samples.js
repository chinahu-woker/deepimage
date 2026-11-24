import { createHash, randomUUID } from 'node:crypto'
import { unlink, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { generateImage } from './images.js'
import { imageReady } from './settings.js'
import { VideoRunner } from './video-runner.js'
import { getShotVideoTask } from './video-versions.js'
import { styleCover } from './style-cover-catalog.js'

const pending = new Set(['submitting', 'processing', 'waiting', 'unknown'])
const requestError = (message, status = 400) => Object.assign(new Error(message), { status })

function findStyle(state, id) {
  const style = state.styles.find(row => row.id === id)
  if (!style) throw requestError('找不到该创作风格。', 404)
  return style
}

function checkAvailable(style) {
  if (styleCover(style)) throw requestError('该风格已有封面。', 409)
  if (pending.has(getShotVideoTask(style.sampleVideo?.videoProject.shots[0])?.status)) {
    throw requestError('请先查看当前视频样片的任务状态。', 409)
  }
}

export class StyleSamples {
  constructor({ store, settings, imageAdapter, videoAdapter }) {
    this.store = store
    this.settings = settings
    this.imageAdapter = imageAdapter
    this.generateImage = imageAdapter?.generate ?? generateImage
    // 样片复用分镜任务的提交、查询与恢复流程，样片分镜随风格存储。
    const samples = state => ({ items: state.styles.flatMap(style => style.sampleVideo ? [style.sampleVideo] : []) })
    this.video = new VideoRunner({
      settings, adapter: videoAdapter,
      store: {
        root: join(store.root, 'style-samples'),
        filesDir: store.filesDir,
        read: async () => samples(await store.read()),
        mutate: (label, apply, options) => store.mutate(label, state => apply(samples(state)), options),
      },
    })
  }

  async status(id) {
    const { sampleImage, sampleVideo } = findStyle(await this.store.read(), id)
    return { sampleImage, sampleVideo }
  }

  async resume(id) {
    const { sampleVideo } = await this.status(id)
    const task = getShotVideoTask(sampleVideo?.videoProject.shots[0])
    if (task?.status !== 'waiting' || !task.taskId || !task.provider) {
      throw requestError('当前样片没有可继续查询的任务。')
    }
    if (!this.video.adapter) throw requestError('视频模型服务不可用。')
    await this.video.resume(sampleVideo.id, 0, task)
    return this.status(id)
  }

  async generate({ id, kind, prompt, imageProvider } = {}) {
    if (typeof id !== 'string' || !['image', 'video'].includes(kind) || typeof prompt !== 'string' || !prompt.trim() || prompt.length > 4800) {
      throw requestError('样片类型或提示词无效。')
    }
    const sampleId = 'style-' + createHash('sha256').update(id).digest('hex').slice(0, 24)
    checkAvailable(findStyle(await this.store.read(), id))
    if (kind === 'image') {
      const image = typeof imageProvider === 'string' && imageProvider
        ? await this.imageAdapter?.info(imageProvider) : (await this.settings.read()).image
      if (!image || !imageReady({ image })) throw requestError('所选图片模型不可用，请检查工作台工具设置。')
      const lock = await this.video.lock(sampleId, 0)
      if (!lock) throw requestError('此风格已有样片任务，请稍后再试。', 409)
      try {
        checkAvailable(findStyle(await this.store.read(), id))
        const { buffer, ext } = await this.generateImage(image, prompt.trim())
        if (!['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext)) throw new Error('图片模型返回了不支持的文件格式。')
        const name = `style-${randomUUID()}${ext}`
        const file = join(this.store.filesDir, name)
        lock.ensure()
        await writeFile(file, buffer)
        try {
          await this.store.mutate('保存风格样片', state => {
            const style = findStyle(state, id)
            checkAvailable(style)
            style.sampleImage = { src: `media-desk/files/${name}`, updatedAt: new Date().toISOString() }
          }, { undoable: false })
        } catch (error) {
          await unlink(file).catch(() => {})
          throw error
        }
      } finally {
        await lock.release()
      }
    } else {
      const { modelDefaults } = await this.settings.readRaw()
      if (!this.video.adapter || !modelDefaults.video) throw requestError('请在工具设置中配置工作台默认视频模型。')
      const visual = prompt.trim()
      await this.store.mutate('准备视频样片', state => {
        const style = findStyle(state, id)
        checkAvailable(style)
        style.sampleVideo = { id: sampleId, status: 'draft', videoProject: { ratio: '16:9', shots: [{ visual, prompt: visual, seconds: 5 }] } }
      }, { undoable: false })
      await this.video.start(sampleId, 0, undefined, undefined, { prompt: visual, ratio: '16:9', duration: 5, source: '' })
    }
    return this.status(id)
  }
}
