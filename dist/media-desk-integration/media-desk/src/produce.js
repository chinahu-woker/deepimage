// 一键成稿流水线：文章 → 标题与画面规划 → 封面、配图、分镜。
// 任务在 Host 里跑，关掉页面也不会中断；每生成一张图就落盘一次。
import { VIDEO_PROMPT_LIMIT } from '../../src/h3-video-prompt.js'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { articlePrompts, extractJson, fallbackArticle, fallbackPlan, planPrompts, shortCoverText } from './ai.js'
import { tr } from './i18n.js'
import { coverPrompt, figurePrompt, shotPrompt } from './images.js'
import { newId } from './ops.js'
import { imageReady, MAX_STORYBOARD_SHOTS } from './settings.js'
import { reviewGroundedVideoPost } from './video-evidence.js'

const CONCURRENCY = 3
// 模型卡住不出字时，到点改用草稿，不让进度条一直转
const TEXT_TIMEOUT_MS = 240_000
const RETRY_WAIT_MS = [6000, 14000]

function splitTitle(markdown, fallback) {
  const match = /^\s*#\s+(.+)\n?/.exec(markdown)
  if (!match) return { title: fallback, article: markdown.trim() }
  return { title: match[1].trim(), article: markdown.slice(match[0].length).trim() }
}

/** 模型给的规划不可信：只取需要的字段，并限制单次任务的最大规模。 */
export function normalizePlan(plan, settings, title) {
  const text = (value, max = 400) => (typeof value === 'string' ? value.trim().slice(0, max) : '')
  const images = (Array.isArray(plan?.images) ? plan.images : []).slice(0, settings.imageCount).map(row => ({ caption: text(row?.caption, 60), anchor: text(row?.anchor, 60), prompt: text(row?.prompt, 1200) })).filter(row => row.prompt)
  const maxShots = settings.shotCountMode === 'fixed' ? settings.shotCount : MAX_STORYBOARD_SHOTS
  const shots = (Array.isArray(plan?.shots) ? plan.shots : []).slice(0, maxShots).map(row => ({
    shot: text(row?.shot, 12) || tr('中景'), visual: text(row?.visual, 200), voice: text(row?.voice, 200),
    seconds: Number.isFinite(row?.seconds) ? Math.max(1, Math.min(60, Math.round(row.seconds))) : 5, prompt: text(row?.prompt, VIDEO_PROMPT_LIMIT),
  })).filter(row => row.prompt || row.visual).map((row, index) => ({ ...row, no: index + 1 }))
  return {
    title: text(plan?.title, 60) || title,
    coverText: text(plan?.coverText, 24) || shortCoverText(title),
    facts: (Array.isArray(plan?.facts) ? plan.facts : []).map(row => text(row, 120)).filter(Boolean).slice(0, 8),
    outline: (Array.isArray(plan?.outline) ? plan.outline : []).map(row => text(row, 40)).filter(Boolean).slice(0, 6),
    cover: text(plan?.cover, 1200) || title,
    characters: text(plan?.characters, 400),
    images,
    shots,
  }
}

function parseTarget(target) {
  if (target === 'cover') return { kind: 'cover' }
  const match = /^(image|shot):(\d{1,2})$/.exec(String(target))
  return match ? { kind: match[1], index: Number(match[2]) } : null
}

function assetAt(production, target) {
  const parsed = parseTarget(target)
  if (!parsed) return null
  if (parsed.kind === 'cover') return production.cover
  return (parsed.kind === 'image' ? production.images : production.shots)?.[parsed.index] ?? null
}

function fullPrompt(production, target, asset) {
  const { kind } = parseTarget(target)
  if (kind === 'cover') return coverPrompt(asset.prompt)
  if (kind === 'image') return figurePrompt(asset.prompt)
  return shotPrompt(asset.prompt || asset.visual, production.characters)
}

/**
 * 把对话里的修改落到成稿上。模型输出不可信：只认这几个字段，序号越界的直接丢弃。
 * @param {object} production - 成稿，会被就地修改。
 * @param {object} revise - 模型给出的修改。
 * @param {{canDraw?: boolean}} [options] - 没接生图时，回执只说更新了画面描述。
 * @returns {{receipts: string[], errors: string[], targets: string[]}} 回执和需要重画的图。
 */
export function applyRevision(production, revise, { canDraw = true } = {}) {
  const receipts = []
  const errors = []
  const targets = []
  const redraw = what => (canDraw ? tr('重画{what}', { what }) : tr('更新了画面描述：{what}（接入生图模型后才会重画）', { what }))
  const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '')
  const title = text(revise?.title, 80)
  if (title && title !== production.title) {
    production.title = title
    receipts.push(tr('标题改成《{title}》', { title }))
  }
  const coverText = text(revise?.coverText, 24)
  if (coverText && coverText !== production.coverText) {
    production.coverText = coverText
    receipts.push(tr('封面大字改成「{text}」', { text: coverText }))
  }
  if (typeof revise?.article === 'string' && revise.article.trim()) {
    production.article = revise.article.replace(/^\s*#\s+.*\n?/, '').trim().slice(0, 200000)
    receipts.push(tr('重写了脚本'))
  } else if (Array.isArray(revise?.edits)) {
    let changed = 0
    for (const edit of revise.edits.slice(0, 20)) {
      if (typeof edit?.find !== 'string' || typeof edit?.replace !== 'string' || !edit.find) continue
      if (production.article.includes(edit.find)) {
        production.article = production.article.replace(edit.find, () => edit.replace)
        changed += 1
      } else {
        errors.push(tr('脚本里没找到「{text}」', { text: edit.find.slice(0, 16) }))
      }
    }
    if (changed) receipts.push(tr(changed === 1 ? '改了脚本的 1 处' : '改了脚本的 {n} 处', { n: changed }))
  }
  const coverPrompt = text(revise?.cover?.prompt, 1200)
  if (coverPrompt && production.cover) {
    production.cover.prompt = coverPrompt
    targets.push('cover')
    receipts.push(redraw(tr('封面')))
  }
  for (const row of Array.isArray(revise?.images) ? revise.images.slice(0, 8) : []) {
    const image = production.images?.[Number(row?.no) - 1]
    if (!image) continue
    const caption = text(row.caption, 40)
    if (caption) image.caption = caption
    const prompt = text(row.prompt, 1200)
    if (prompt) {
      image.prompt = prompt
      targets.push(`image:${Number(row.no) - 1}`)
    }
    receipts.push(prompt ? redraw(tr('配图 {no}', { no: row.no })) : tr('改了配图 {no} 的图注', { no: row.no }))
  }
  for (const row of Array.isArray(revise?.shots) ? revise.shots.slice(0, 24) : []) {
    const shot = production.shots?.[Number(row?.no) - 1]
    if (!shot) continue
    for (const [key, max] of [['shot', 12], ['visual', 200], ['voice', 200]]) {
      const value = text(row[key], max)
      if (value) shot[key] = value
    }
    if (Number.isFinite(row.seconds)) shot.seconds = Math.max(1, Math.min(60, Math.round(row.seconds)))
    const prompt = text(row.prompt, VIDEO_PROMPT_LIMIT)
    if (prompt) {
      shot.prompt = prompt
      targets.push(`shot:${Number(row.no) - 1}`)
    }
    receipts.push(prompt ? redraw(tr('第 {no} 镜', { no: row.no })) : tr('改了第 {no} 镜的文案', { no: row.no }))
  }
  return { receipts, errors, targets }
}

export class Producer {
  /**
   * @param {{store: object, settings: object, callText: Function, generate: Function}} deps - 存储、设置、文本模型和生图函数。
   */
  constructor({ store, settings, callText, generate }) {
    this.store = store
    this.settings = settings
    this.callText = callText
    this.generate = generate
    this.jobs = new Map()
    this.assets = new Set()
  }

  isRunning(id) {
    return this.jobs.has(id)
  }

  status(id) {
    const job = this.jobs.get(id)
    if (!job) return { running: false }
    // 策划案是流式写出来的：标题和分镜一出现就先显示
    const plan = job.videoPostSources?.length ? '' : job.planText
    return {
      running: true,
      stage: job.stage,
      text: job.text,
      title: /"title"\s*:\s*"((?:[^"\\]|\\.)*)"/.exec(plan)?.[1],
      visuals: [...plan.matchAll(/"visual"\s*:\s*"((?:[^"\\]|\\.)*)"/g)].map(m => m[1]),
    }
  }

  patch(id, mutate) {
    return this.store.mutate('成稿', (state) => {
      const item = state.items.find(row => row.id === id)
      if (item?.production) mutate(item.production, item)
      return state
    }, { undoable: false })
  }

  async start(id, loadCreativeSkill, options = {}) {
    if (this.jobs.has(id)) return false
    const state = await this.store.read()
    const item = state.items.find(row => row.id === id)
    if (!item) throw Object.assign(new Error(tr('找不到这条灵感')), { status: 404 })
    const creativeSkill = options.creativeSkill ?? await loadCreativeSkill?.(item)
    if (this.jobs.has(id)) return false
    const job = { ...options, stage: 'brief', text: '', planText: '', controller: new AbortController(), creativeSkill }
    this.jobs.set(id, job)
    try {
      await this.store.mutate('开始成稿', (draft) => {
        const target = draft.items.find(row => row.id === id)
        if (!target) throw Object.assign(new Error(tr('找不到这条灵感')), { status: 404 })
        if ((target.creativeSkillName ?? null) !== (item.creativeSkillName ?? null)) throw Object.assign(new Error(tr('项目对话技能已切换，请重试。')), { status: 409 })
        if (options.mode === 'post' && JSON.stringify(target.production) !== JSON.stringify(options.expectedProduction)) throw new Error('稿件已变化，请查看最新内容后重试。')
        target.production = { status: 'running', stage: 'brief', startedAt: new Date().toISOString(), title: target.title, article: '', cover: null, images: [], shots: [], ...(job.mode === 'post' ? { format: 'post' } : {}) }
        return draft
      }, { undoable: false })
    } catch (error) {
      this.jobs.delete(id)
      throw error
    }
    // 不等待：浏览器靠轮询拿进度
    this.run(id, job).catch(() => {}).finally(() => this.jobs.delete(id))
    return true
  }

  async cancel(id) {
    this.jobs.get(id)?.controller.abort()
  }

  async run(id, job) {
    const { signal } = job.controller
    try {
      const defaults = await this.settings.read()
      const settings = job.image ? { ...defaults, image: job.image } : defaults
      const isPost = job.mode === 'post'
      job.videoPostSources = isPost ? (job.sources || []).filter(source => source.basis === 'local-video') : []
      const state = await this.store.read()
      const stored = state.items.find(row => row.id === id)
      const item = { ...stored, ...(job.styleId ? { styleId: job.styleId } : {}), ...(job.references ? { creativeReferences: job.references } : {}) }
      const snapshot = JSON.parse(JSON.stringify(state))

      signal.throwIfAborted()
      const backup = normalizePlan(fallbackPlan(item, '', settings), settings, item.title)

      let plan
      try {
        const prompts = planPrompts(snapshot, item, settings, job.creativeSkill, job)
        const planRequest = system => this.callText({
          ...prompts, system, maxTokens: 8000, light: true,
          signal: AbortSignal.any([signal, AbortSignal.timeout(TEXT_TIMEOUT_MS)]),
          onText: delta => { job.planText += delta },
        })
        const parsePlan = text => {
          const parsed = extractJson(text)
          const normalized = normalizePlan(parsed, settings, item.title)
          if (isPost && (typeof parsed?.cover !== 'string' || !parsed.cover.trim())) throw new Error('缺少图文封面方案。')
          if (isPost && settings.imageCount > 0 && !normalized.images.length) throw new Error('缺少配图方案。')
          return normalized
        }
        const first = await planRequest(prompts.system)
        try {
          plan = parsePlan(first.text)
        } catch (error) {
          if (!isPost || signal.aborted) throw error
          job.planText = ''
          const second = await planRequest(prompts.system + '\n上一份策划无法读取。请根据原始素材重新输出一个完整的 JSON 对象。字段名用双引号，字符串内部用中文引号，数组元素之间加逗号。不要输出代码围栏或其他文字。')
          try { plan = parsePlan(second.text) }
          catch { throw new Error('文字模型两次都未返回可用的图文策划，请重新生成或选择其他文字模型。') }
        }
      } catch (err) {
        if (signal.aborted || isPost) throw err
        plan = backup
      }
      // 模型漏掉配图或分镜时用模板补上，流水线不能因此少一块
      if (!isPost && plan.images.length < settings.imageCount) plan.images = [...plan.images, ...backup.images.slice(plan.images.length)]
      if (isPost) plan.shots = []
      else if (settings.shotCountMode === 'fixed' && plan.shots.length < settings.shotCount) plan.shots = [...plan.shots, ...backup.shots.slice(plan.shots.length).map((row, i) => ({ ...row, no: plan.shots.length + i + 1 }))]
      else if (settings.shotCountMode !== 'fixed' && !plan.shots.length) plan.shots = backup.shots

      const ready = imageReady(settings)
      const initial = ready ? 'pending' : 'skipped'
      job.stage = 'making'
      await this.patch(id, (production) => {
        production.stage = 'making'
        if (!job.videoPostSources.length) {
          production.title = plan.title
          production.coverText = plan.coverText
          production.facts = plan.facts
          production.outline = plan.outline
        }
        production.characters = plan.characters
        production.cover = { prompt: plan.cover, status: initial }
        production.images = plan.images.map(row => ({ ...row, status: initial }))
        production.shots = plan.shots.map(row => ({ ...row, status: initial }))
        if (!ready) production.needsProvider = true
      })

      // 策划案定了之后，文章和所有画面同时开工
      const writeArticle = async () => {
        let engine = 'local'
        let notice = null
        let markdown = ''
        try {
          const prompts = articlePrompts(snapshot, item, settings.voice, plan, job.creativeSkill, job)
          const result = await this.callText({
            ...prompts, maxTokens: 6000, signal: AbortSignal.any([signal, AbortSignal.timeout(TEXT_TIMEOUT_MS)]),
            onText: job.videoPostSources.length ? undefined : delta => { job.text += delta },
          })
          markdown = result.text
          engine = result.model
          if (!markdown.trim()) throw new Error(tr('模型返回了空内容'))
        } catch (err) {
          if (signal.aborted || isPost) throw err
          markdown = fallbackArticle(snapshot, item)
          job.text = markdown
          notice = tr('没有连上文字模型，先给你一份结构草稿。可以到 DeepSeek Harness 设置里检查模型。')
        }
        let { article } = splitTitle(markdown, plan.title)
        let reviewed
        if (job.videoPostSources.length) {
          reviewed = await reviewGroundedVideoPost(job.videoPostSources, { title: plan.title, coverText: plan.coverText, article }, request => this.callText(request), signal)
          article = reviewed.article
          job.text = article
        }
        signal.throwIfAborted()
        await this.patch(id, (production) => {
          if (reviewed) {
            production.title = reviewed.title
            production.coverText = reviewed.coverText
            production.outline = [...article.matchAll(/^##\s+(.+)$/gm)].map(match => match[1].trim())
          }
          production.article = article
          production.aiArticle = article
          production.engine = engine
          production.notice = notice || job.sourceNotice
        })
      }

      const tasks = []
      if (isPost) await writeArticle()
      else tasks.push(writeArticle())
      if (ready) {
        const targets = ['cover', ...plan.images.map((_, i) => `image:${i}`), ...plan.shots.map((_, i) => `shot:${i}`)]
        let next = 0
        const worker = async () => {
          while (next < targets.length && !signal.aborted) {
            const target = targets[next]
            next += 1
            await this.renderAsset(id, target, settings, signal)
          }
        }
        for (let i = 0; i < CONCURRENCY; i += 1) tasks.push(worker())
      }
      const results = await Promise.allSettled(tasks)
      const failure = results.find(result => result.status === 'rejected')
      if (failure) throw failure.reason
      if (signal.aborted) throw new Error('cancelled')

      await this.store.mutate('完成成稿', (draft) => {
        const target = draft.items.find(row => row.id === id)
        if (!target?.production) return draft
        target.production.status = 'done'
        target.production.stage = 'done'
        target.production.finishedAt = new Date().toISOString()
        if (['idea', 'outline'].includes(target.status)) target.status = target.scheduledAt ? 'ready' : 'draft'
        return draft
      }, { undoable: false })
    } catch (err) {
      const cancelled = signal.aborted
      await this.patch(id, (production) => {
        production.status = cancelled ? 'cancelled' : 'failed'
        production.stage = 'done'
        production.error = cancelled ? null : err.message
        for (const asset of [production.cover, ...production.images ?? [], ...production.shots ?? []]) {
          if (asset && ['pending', 'running'].includes(asset.status)) asset.status = 'idle'
        }
      })
    }
  }

  /** 生图服务限流（429）时等一会儿再试，最多再试两次；其他错误直接报。 */
  async generateWithRetry(image, prompt, signal) {
    for (let attempt = 0; ; attempt += 1) {
      try {
        return await this.generate(image, prompt, { signal })
      } catch (err) {
        const limited = err?.status === 429 || /429/.test(String(err?.message))
        if (!limited || attempt >= RETRY_WAIT_MS.length || signal?.aborted) throw err
        await new Promise((resolve, reject) => {
          const timer = setTimeout(resolve, RETRY_WAIT_MS[attempt] * (this.retryScale ?? 1))
          signal?.addEventListener('abort', () => { clearTimeout(timer); reject(new Error('cancelled')) }, { once: true })
        })
      }
    }
  }

  async renderAsset(id, target, settings, signal) {
    let prompt = null
    await this.patch(id, (production) => {
      const asset = assetAt(production, target)
      if (!asset) return
      asset.status = 'running'
      asset.error = null
      prompt = fullPrompt(production, target, asset)
    })
    if (!prompt) return
    try {
      const { buffer, ext } = await this.generateWithRetry(settings.image, prompt, signal)
      const name = `${newId('g')}${ext}`
      await writeFile(join(this.store.filesDir, name), buffer)
      await this.patch(id, (production) => {
        const asset = assetAt(production, target)
        if (!asset) return
        asset.status = 'done'
        asset.src = `media-desk/files/${name}`
      })
    } catch (err) {
      if (signal?.aborted) return
      await this.patch(id, (production) => {
        const asset = assetAt(production, target)
        if (!asset) return
        asset.status = 'failed'
        asset.error = err.message
      })
    }
  }

  /** 单独重画一张。 */
  async regenerate(id, target) {
    const settings = await this.settings.read()
    if (!imageReady(settings)) throw Object.assign(new Error(tr('还没有接入生图模型')), { status: 400 })
    if (!parseTarget(target)) throw Object.assign(new Error(tr('目标无效')), { status: 400 })
    const key = `${id}:${target}`
    if (this.assets.has(key)) return
    const state = await this.store.read()
    const production = state.items.find(row => row.id === id)?.production
    if (!production || !assetAt(production, target)) throw Object.assign(new Error(tr('找不到这张图')), { status: 404 })
    this.assets.add(key)
    await this.patch(id, (next) => { assetAt(next, target).status = 'running' })
    this.renderAsset(id, target, settings).catch(() => {}).finally(() => this.assets.delete(key))
  }

  /** Host 重启后，没人在跑的「进行中」不能一直转圈。 */
  /** Host 重启后，把上次没做完的成稿都标成中断，卡片不会一直显示「正在成稿」。 */
  async settleAll() {
    const state = await this.store.read()
    for (const item of state.items) if (item.production?.status === 'running') await this.settle(item.id)
  }

  async settle(id) {
    const state = await this.store.read()
    const production = state.items.find(row => row.id === id)?.production
    if (!production || this.jobs.has(id)) return
    const stuck = !this.anyAssetActive(id) && [production.cover, ...production.images ?? [], ...production.shots ?? []].some(asset => asset?.status === 'running')
    if (production.status !== 'running' && !stuck) return
    await this.patch(id, (next) => {
      if (next.status === 'running') {
        next.status = 'failed'
        next.stage = 'done'
        next.error = tr('上次成稿被中断了，可以重新开始')
      }
      for (const asset of [next.cover, ...next.images ?? [], ...next.shots ?? []]) {
        if (asset && ['pending', 'running'].includes(asset.status)) asset.status = 'idle'
      }
    })
  }

  anyAssetActive(id) {
    return [...this.assets].some(key => key.startsWith(`${id}:`))
  }
}
