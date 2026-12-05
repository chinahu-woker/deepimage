// 工作台设置。密钥和内容数据分开存放，文件权限 600，也不会返回给浏览器。
import { chmod, readFile, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { tr } from './i18n.js'

export const MAX_STORYBOARD_SHOTS = 120

const DEFAULTS = {
  image: { baseUrl: '', model: '', apiKey: '', size: '1536x1024', quality: '', extra: '' },
  // 助手文字模型：空对象表示跟随 DeepSeek Harness 默认模型
  assistant: { provider: '', model: '' },
  modelDefaults: { text: null, image: '', video: '', audio: '' },
  voice: '',
  exportDir: '',
  imageCount: 2,
  shotCount: 6,
  shotCountMode: 'auto',
  language: 'auto',
}

function clamp(value, min, max, fallback) {
  const n = Number(value)
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback
}

// Both the generation adapter and workspace settings edit the same file.
const pendingSettings = new Map()
function withSettingsFile(file, fn) {
  const task = (pendingSettings.get(file) || Promise.resolve()).catch(() => {}).then(fn)
  pendingSettings.set(file, task)
  return task.finally(() => { if (pendingSettings.get(file) === task) pendingSettings.delete(file) })
}

function syncedPreferences(value, account) {
  const details = account.modelDetails
  const textRoute = choice => {
    const provider = details[choice?.model]?.providerId
    return provider ? { provider, model: choice.model } : null
  }
  value.modelDefaults.text = textRoute(value.modelDefaults.text)
  value.assistant = textRoute(value.assistant) || { provider: '', model: '' }
  for (const [kind, endpoint] of Object.entries({ image: 'image-generation', video: 'openai-video', audio: 'audio-speech' })) {
    const prefix = `newapi:${account.id}:${kind}:`
    const id = value.modelDefaults[kind]
    if (!id?.startsWith(prefix) || !details[id.slice(prefix.length)]?.endpoints?.includes(endpoint)) value.modelDefaults[kind] = ''
  }
  value.modelSyncId = account.modelSyncId
}

export class Settings {
  constructor(root, imageAdapter, activeCatalog) {
    this.activeCatalog = activeCatalog
    this.imageAdapter = imageAdapter
    this.file = join(root, 'settings.json')
    this.value = null
  }

  readRaw() {
    return withSettingsFile(this.file, () => this.load())
  }

  async load() {
    // 每次都读文件：桌面版和 Web 版可能同时运行
    let exists = true
    try {
      const saved = JSON.parse(await readFile(this.file, 'utf8'))
      this.value = { ...DEFAULTS, ...saved, image: { ...DEFAULTS.image, ...saved.image }, assistant: { ...DEFAULTS.assistant, ...(saved.assistant ?? {}) }, modelDefaults: { ...DEFAULTS.modelDefaults, ...(saved.modelDefaults ?? {}) } }
    } catch (err) {
      if (err.code !== 'ENOENT') throw err
      exists = false
      this.value = structuredClone(DEFAULTS)
    }
    const account = this.activeCatalog?.()
    if (account?.modelSyncId && account.modelDetails && this.value.modelSyncId !== account.modelSyncId) {
      syncedPreferences(this.value, account)
      if (exists) await this.save(this.value)
    }
    return this.value
  }

  async read() {
    const saved = await this.readRaw()
    if (!this.imageAdapter) return saved
    return { ...saved, image: await this.imageAdapter.info(saved.modelDefaults.image) }
  }

  /** 空密钥表示不修改，clearKey 才会删除。 */
  async update(patch) {
    await withSettingsFile(this.file, () => this.applyPatch(patch))
    return this.read()
  }

  async applyPatch(patch) {
    const current = await this.load()
    const next = structuredClone(current)
    const image = patch.image ?? {}
    for (const key of ['model', 'size', 'quality']) {
      if (typeof image[key] === 'string') next.image[key] = image[key].trim().slice(0, 200)
    }
    if (typeof image.baseUrl === 'string') {
      const url = image.baseUrl.trim().replace(/\/+$/, '').replace(/\/images\/generations$/, '')
      if (url && !/^https?:\/\/[^\s]+$/i.test(url)) throw Object.assign(new Error(tr('接口地址要以 http:// 或 https:// 开头')), { status: 400 })
      next.image.baseUrl = url
    }
    if (typeof image.extra === 'string') {
      const extra = image.extra.trim()
      if (extra) {
        let parsed
        try {
          parsed = JSON.parse(extra)
        } catch {
          parsed = null
        }
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw Object.assign(new Error(tr('附加参数要是一个 JSON 对象')), { status: 400 })
      }
      next.image.extra = extra
    }
    if (typeof image.apiKey === 'string' && image.apiKey.trim()) next.image.apiKey = image.apiKey.trim()
    if (image.clearKey === true) next.image.apiKey = ''
    if (patch.assistant && typeof patch.assistant === 'object') {
      const provider = typeof patch.assistant.provider === 'string' ? patch.assistant.provider.trim().slice(0, 200) : ''
      const model = typeof patch.assistant.model === 'string' ? patch.assistant.model.trim().slice(0, 200) : ''
      // provider 和 model 要么都填（指定模型），要么都空（跟随默认）
      if (Boolean(provider) !== Boolean(model)) throw Object.assign(new Error(tr('助手模型的提供方和模型要一起填')), { status: 400 })
      next.assistant = { provider, model }
    }
    if (patch.modelDefaults && typeof patch.modelDefaults === 'object' && !Array.isArray(patch.modelDefaults)) {
      const defaults = patch.modelDefaults
      const text = defaults.text
      if (text !== undefined) {
        if (text === null) next.modelDefaults.text = null
        else if (text && typeof text === 'object' && typeof text.provider === 'string' && typeof text.model === 'string' && text.provider.trim() && text.model.trim() && text.provider.length <= 200 && text.model.length <= 200) next.modelDefaults.text = { provider: text.provider.trim(), model: text.model.trim() }
        else throw Object.assign(new Error(tr('文字模型选择无效')), { status: 400 })
      }
      for (const kind of ['image', 'video', 'audio']) if (defaults[kind] !== undefined) {
        if (typeof defaults[kind] !== 'string' || defaults[kind].length > 300) throw Object.assign(new Error(tr('模型选择无效')), { status: 400 })
        next.modelDefaults[kind] = defaults[kind]
      }
    }
    if (typeof patch.voice === 'string') next.voice = patch.voice.slice(0, 8000)
    if (typeof patch.exportDir === 'string') next.exportDir = patch.exportDir.trim().slice(0, 500)
    if (patch.imageCount !== undefined) next.imageCount = clamp(patch.imageCount, 0, 4, current.imageCount)
    if (['auto', 'zh', 'en'].includes(patch.language)) next.language = patch.language
    if (patch.shotCount !== undefined) next.shotCount = clamp(patch.shotCount, 0, MAX_STORYBOARD_SHOTS, current.shotCount)
    if (['auto', 'fixed'].includes(patch.shotCountMode)) next.shotCountMode = patch.shotCountMode
    await this.save(next)
  }

  async save(next) {
    const tmp = `${this.file}.${randomUUID()}.tmp`
    await writeFile(tmp, JSON.stringify(next, null, 2), { mode: 0o600 })
    await chmod(tmp, 0o600)
    await rename(tmp, this.file)
    this.value = next
  }
}

export function imageReady(settings) {
  return settings.image.managed ? Boolean(settings.image.ready) : Boolean(settings.image.baseUrl && settings.image.model && settings.image.apiKey)
}

/** 发给浏览器的版本：只告诉它有没有密钥和末四位。 */
export function publicSettings(settings) {
  const { apiKey, ...image } = settings.image
  const { modelSyncId, ...visible } = settings
  return { ...visible, image: { ...image, hasKey: Boolean(apiKey), keyHint: apiKey ? apiKey.slice(-4) : '' }, imageReady: imageReady(settings) }
}
