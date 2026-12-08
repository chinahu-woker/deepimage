import { referenceLimitError, videoReferenceLimits } from '../../src/reference-limits.js'
import { VIDEO_PROMPT_LIMIT } from '../../src/h3-video-prompt.js'
import { matchesVideoQuote } from '../../src/video-pricing.js'
import { copyFile, mkdir, stat, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { randomUUID } from 'node:crypto'
import lockfile from 'proper-lockfile'
import { creativeMaterialContext, creativeVideoMedia } from './creative-materials.js'
import { assertPublicUrl } from './harvest.js'
import { MAX_STORYBOARD_SHOTS } from './settings.js'
import { getActiveVideoVersionId, getShotVideoTask, getShotVideoVersions, playableVideo, rememberShotVideoFailure, videoVersion } from './video-versions.js'
import { creativeVideoReserved } from './creativeRuns.js'

export { getShotVideoTask } from './video-versions.js'

const MAX_VIDEO = 200 * 1024 * 1024
const RESTARTABLE = new Set(['failed', 'ready'])

export function formatVideoFailureReason(message) {
  if (typeof message !== 'string' || !message.trim()) return '供应商未返回具体失败原因。'
  const prefix = ' Provider error: '
  const index = message.indexOf(prefix)
  const reason = index < 0 ? message : message.slice(index + prefix.length).trim() || message
  if (/likeness of a public figure|may be related to copyright restrictions/i.test(reason)) {
    const summary = /likeness of a public figure/i.test(reason)
      ? '供应商拒绝生成：参考素材疑似包含公众人物形象。'
      : '供应商拒绝生成：参考视频疑似涉及版权限制。'
    const input = reason.match(/\b(?:media|content)\[\d+\](?:\s*\(reference_(?:video|image|audio)\))?/i)?.[0]
    return input ? `${summary}供应商标记的输入为 ${input}。` : summary
  }
  return reason
}

function legacyCredentialRejection(task) {
  if (task?.status !== 'unknown' || task.taskId || !task.provider) return false
  const match = /^No API key is configured for provider "([^"]+)"\. Set credential reference ([A-Za-z0-9_]+)\.(?:。请先核对原任务状态，勿重复提交。)?$/.exec(task.message || '')
  return match?.[1] === task.provider
}

export function defaultVideoRoute(models, selected) {
  const configured = models.find(row => row.id === selected || row.aliases?.includes(selected))
  const usable = models.filter(row => !row.unavailableReason)
  if (!selected) return usable.length === 1 ? usable[0] : undefined
  if (!configured?.credentialMissing) return configured?.unavailableReason ? undefined : configured
  const matches = usable.filter(row => row.label && row.label === configured.label)
  return matches.length === 1 ? matches[0] : undefined
}

export class VideoRunner {
  constructor({ store, settings, adapter }) {
    this.store = store
    this.settings = settings
    this.adapter = adapter
    this.jobs = new Set()
    this.running=new Set()
    this.shutdown=new AbortController()
    this.recoveryTimer = null
    this.stopped = false
  }

  async lock(id, index) {
    if (!/^[\w-]{1,128}$/.test(id)) throw new Error('视频项目编号无效。')
    const directory = join(this.store.root || dirname(this.store.filesDir), 'video-locks')
    await mkdir(directory, { recursive: true, mode: 0o700 })
    let compromised = null
    let release
    try {
      release = await lockfile.lock(join(directory, `${id}-${index}`), { realpath: false, stale: 20_000, update: 5_000, onCompromised: error => { compromised = error } })
    } catch (error) {
      if (error.code === 'ELOCKED') return null
      throw error
    }
    return { ensure: () => { if (compromised) throw new Error('视频任务锁已失效，提交状态未知，请检查原任务。') }, release: () => release().catch(() => {}) }
  }

  async patch(id, index, change, owner) {
    return this.store.mutate('视频生成状态', draft => {
      const item = draft.items.find(row => row.id === id)
      const shot = item?.videoProject?.shots?.[index]
      if (!shot) throw new Error('视频分镜已不存在。')
      const task = getShotVideoTask(shot)
      if (owner && task?.owner !== owner) throw new Error('视频任务已由另一进程接管。')
      const updated = { ...task, ...change, updatedAt: new Date().toISOString() }
      if (change.status !== 'ready') {
        rememberShotVideoFailure(shot,updated)
        if (shot.videoTask) shot.videoTask = updated
        else shot.video = updated
        return
      }
      const versions = getShotVideoVersions(shot)
      const version = videoVersion(randomUUID(), updated, shot.prompt || shot.visual)
      const shouldActivate = !shot.videoTask || (!task.keepActiveVersion && getActiveVideoVersionId(shot) === task.baseActiveVersionId)
      shot.videoVersions = [...versions, version]
      if (shouldActivate) {
        shot.activeVideoVersionId = version.id
        shot.video = playableVideo(version)
      }
      delete shot.videoTask
      if (item.status === 'idea') item.status = 'draft'
    }, { undoable: false })
  }

  async submitted(id, index, provider, taskId, owner, requestId) {
    const late = await this.store.mutate('记录视频任务编号', draft => {
      const video = getShotVideoTask(draft.items.find(row => row.id === id)?.videoProject?.shots?.[index])
      if (!video) throw new Error('视频任务已不存在。')
      if (video.owner === owner) {
        Object.assign(video, { status: 'processing', provider, taskId, message: '视频生成中', updatedAt: new Date().toISOString() })
        return false
      }
      if (typeof requestId === 'string' && requestId && video.requestId === requestId && video.status === 'unknown' && !video.taskId && video.provider === provider) {
        Object.assign(video, { status: 'processing', taskId, message: '已收到原任务编号，正在恢复查询。', updatedAt: new Date().toISOString() })
        return true
      }
      throw new Error('视频任务已由另一进程接管。')
    }, { undoable: false })
    if (late) { this.scheduleRecovery(); throw new Error('原任务编号已保存，由恢复流程继续查询。') }
  }

  async selectVersion(id, index, versionId) {
    if (!Number.isInteger(index) || index < 0 || index >= MAX_STORYBOARD_SHOTS) throw Object.assign(new Error('分镜编号无效。'), { status: 400 })
    return this.store.mutate('切换视频版本', draft => {
      const shot = draft.items.find(row => row.id === id)?.videoProject?.shots?.[index]
      const versions = getShotVideoVersions(shot)
      const version = versions.find(row => row.id === versionId)
      if (!version) throw Object.assign(new Error('找不到这个分镜的视频版本。'), { status: 404 })
      if (shot.videoTask) shot.videoTask.keepActiveVersion = true
      shot.videoVersions = versions
      shot.activeVideoVersionId = version.id
      shot.videoSelectionRevision = (shot.videoSelectionRevision ?? 0) + 1
      shot.video = playableVideo(version)
      return shot.videoSelectionRevision
    }, { undoable: false })
  }

  async regenerate(id, index, { instruction = '', provider, referenceVersionId, expected } = {}) {
    if (typeof instruction !== 'string' || instruction.length > 1200) throw Object.assign(new Error('重做要求应为 1200 字以内的文字。'), { status: 400 })
    if (referenceVersionId !== undefined && typeof referenceVersionId !== 'string') throw Object.assign(new Error('视频版本编号无效。'), { status: 400 })
    return this.start(id, index, randomUUID(), undefined, expected, provider, { instruction: instruction.trim(), referenceVersionId })
  }

  async start(id, index, requestId = randomUUID(), prompt = undefined, expected = undefined, selectedProvider = undefined, revision = undefined, beforeSubmit) {
    if (!this.adapter) throw new Error('视频模型服务不可用。')
    if (!Number.isInteger(index) || index < 0 || index >= MAX_STORYBOARD_SHOTS) throw new Error('分镜编号无效。')
    if (prompt?.length > VIDEO_PROMPT_LIMIT || revision?.prompt?.length > VIDEO_PROMPT_LIMIT) throw Object.assign(new Error('视频提示词超过长度上限。'), { status: 400 })
    const key = `${id}:${index}`
    if (this.jobs.has(key)) throw new Error('这一镜正在生成。')
    this.jobs.add(key)
    let lock
    try {
      lock = await this.lock(id, index)
      if (!lock) throw new Error('这一镜正在由另一个工作台处理。')
      let provider = selectedProvider || (await this.settings.readRaw()).modelDefaults.video
      if (!provider) throw new Error('请先在工具设置中选择工作台默认视频模型。')
      let referenceLimits
      if (this.adapter.list) {
        const models = await this.adapter.list()
        const configured = models.find(row => row.id === provider)
        const route = selectedProvider ? configured : defaultVideoRoute(models, provider)
        if (!route || route.unavailableReason) throw Object.assign(new Error(configured?.unavailableReason || '所选视频模型不可用，请重新选择。'), { status: 400 })
        provider = route.id
        referenceLimits = videoReferenceLimits(route)
      }
      const owner = randomUUID()
      const { referenceItem, ...args } = await this.store.mutate('冻结视频任务', draft => {
        beforeSubmit?.(draft)
        const item = draft.items.find(row => row.id === id)
        const project = item?.videoProject
        const shot = project?.shots?.[index]
        if (!shot || !(shot.prompt || shot.visual)) throw new Error('请先填写这一镜的画面或视频提示词。')
        if (expected?.canvasShotKey && shot.storyboardKey !== expected.canvasShotKey.key) {
          throw Object.assign(new Error('分镜顺序已变化，请重新同步画布后再生成。'),{status:409,code:'STALE_CANVAS_BINDING'})
        }
        if (creativeVideoReserved(item,{index,requestId})) {
          throw Object.assign(new Error('创作助手已占用这一镜，请先查看原任务。'),{status:409})
        }
        const previousTask = getShotVideoTask(shot)
        const replacing = shot.video?.status === 'ready' && Boolean(shot.video.src)
        if (previousTask && (!RESTARTABLE.has(previousTask.status) || (!revision && previousTask.status === 'ready'))) {
          throw Object.assign(new Error('这一镜已有视频或任务未确认，请先查看当前状态。'), { status: 409 })
        }
        const source = [item.title, item.body].filter(Boolean).join('\n\n').slice(0, 4000)
        if (expected && ((shot.prompt || shot.visual) !== expected.prompt || project.ratio !== expected.ratio || shot.seconds !== expected.duration || source !== expected.source)) throw Object.assign(new Error('工作台内容或分镜已更改，请重新同步画布后再生成。'), { status: 409, code: 'STALE_CANVAS_BINDING' })
        const references = expected?.references ?? item.creativeReferences ?? []
        const frame = !expected?.referenceMedia && shot.src && !references.some(row => row.kind === 'image' && row.src === shot.src)
          ? { kind: 'image', src: shot.src, title: `第 ${index + 1} 镜画稿` } : null
        const referenceItem = { creativeReferences: frame ? [...references, frame] : references }
        const referenceError = referenceLimitError(expected?.referenceMedia ?? referenceItem.creativeReferences ?? [],{limits:referenceLimits,allowVideoTrim:true})
        if (referenceError) throw Object.assign(new Error(referenceError), { status: 400 })
        const activeVersionId = getActiveVideoVersionId(shot)
        const referenceId = revision?.referenceVersionId || activeVersionId
        const versions = getShotVideoVersions(shot)
        const reference = versions.find(version => version.id === referenceId)
        if (revision?.referenceVersionId && !reference) throw Object.assign(new Error('找不到要重做的视频版本。'), { status: 404 })
        // The rendered node prompt includes its local edits and connected documents.
        // Store it with the task so retrying cannot invalidate the storyboard binding.
        const basePrompt = revision?.prompt || prompt?.trim() || (revision?.referenceVersionId && reference?.visualPrompt ? reference.visualPrompt : shot.prompt || shot.visual)
        const instruction = revision?.instruction
        const visualPrompt = [basePrompt, instruction && `Latest revision for this shot: ${instruction}`].filter(Boolean).join('\n')
        const duration = expected?.outputDuration ?? shot.seconds
        const task = { duration, status: 'submitting', provider, taskId: null, requestId, owner, visualPrompt, message: '正在提交视频任务', updatedAt: new Date().toISOString(),
          ...(instruction ? { instruction } : {}), ...(revision && reference ? { referenceVersionId: reference.id } : {}) }
        rememberShotVideoFailure(shot,previousTask)
        if (replacing || expected?.keepActiveVersion) {
          shot.videoVersions = versions
          shot.activeVideoVersionId = activeVersionId
          const selectionChanged = expected?.selectionRevision !== undefined && expected.selectionRevision !== (shot.videoSelectionRevision ?? 0)
          shot.videoTask = { ...task, baseActiveVersionId: activeVersionId,
            ...(expected?.keepActiveVersion && {comparisonOnly:true}),
            ...(expected?.keepActiveVersion || selectionChanged || expected?.activeVersionId && expected.activeVersionId !== activeVersionId ? { keepActiveVersion:true } : {}) }
        } else shot.video = task
        const materials = creativeMaterialContext(referenceItem, { limit: 3000 })
        return { provider, ...(selectedProvider ? { allowFallback: false } : {}),...(expected?.frozenPrompt && {frozenPrompt:true}),
          shotContext: { prompt: revision?.referenceVersionId && !revision.prompt ? reference?.submittedPrompt || basePrompt : basePrompt, revision: instruction, visual: shot.visual, voice: shot.voice, brief: source, style: project.style, materials },
          prompt: expected?.frozenPrompt ? visualPrompt : [visualPrompt, source && `Inspiration: ${source}`, project.style && `Visual style: ${project.style}`, shot.voice && `Voiceover: ${shot.voice}`,
            materials.length && `Creative references (source material): ${JSON.stringify(materials)}`].filter(Boolean).join('\n'),
          duration, ratio: expected?.outputRatio ?? project.ratio, resolution: expected?.resolution, generateAudio: expected?.generateAudio,
          referenceItem }
      }, { undoable: false })
      this.run(id, index, owner, async () => {
        let media
        try { media = expected?.referenceMedia ? { referenceMedia: expected.referenceMedia } : await creativeVideoMedia(this.store, referenceItem, referenceLimits) }
        catch (error) { error.definiteRejection = true; throw error }
        return this.adapter.generate({ ...args, ...media,signal:this.shutdown.signal },
          (actual, taskId) => this.submitted(id, index, actual, taskId, owner, requestId),
          result => this.progress(id, index, result, owner),
          async (actual, submittedPrompt) => { lock.ensure(); await this.patch(id, index, { status: 'submitting', provider: actual, taskId: null, submittedPrompt, message: '正在提交视频任务' }, owner); lock.ensure() },
          async () => {
            lock.ensure()
            if (expected?.expectedQuote) {
              const {duration,ratio,resolution,generateAudio} = args
              const referenceMedia = media.referenceMedia || []
              const referenceVideoSeconds = referenceMedia.filter(row=>row.kind === 'video').reduce((sum,row)=>sum+(row.duration || 0),0)
              const price = await this.adapter.estimate?.(args.provider,{duration,ratio,resolution,generateAudio,
                hasReferences:referenceMedia.length > 0,...(referenceMedia.length && {referenceMedia}),...(referenceVideoSeconds > 0 && {referenceVideoSeconds})}).catch(()=>null)
              if (!matchesVideoQuote(price,expected.expectedQuote)) throw Object.assign(
                new Error('模型费用已更新，视频任务未提交。请重新核对生成预览。'),{definiteRejection:true})
            }
            const latest = await this.assertOwner(id,index,owner)
            lock.ensure()
            beforeSubmit?.(latest)
          },
        )
      }).finally(async () => { await lock.release(); this.jobs.delete(key) })
    } catch (err) { if (lock) await lock.release(); this.jobs.delete(key); throw err }
  }

  async resume(id, index, video) {
    if (!Number.isInteger(index) || index < 0 || index >= MAX_STORYBOARD_SHOTS) throw new Error('分镜编号无效。')
    const key = `${id}:${index}`
    if (this.jobs.has(key)) return true
    if (!video?.taskId || !video?.provider) return false
    this.jobs.add(key)
    let lock
    try {
      lock = await this.lock(id, index)
      if (!lock) { this.jobs.delete(key); this.scheduleRecovery(); return false }
      const owner = randomUUID()
      const claim = await this.store.mutate('接管视频任务', draft => {
        const current = getShotVideoTask(draft.items.find(row => row.id === id)?.videoProject?.shots?.[index])
        if (current?.status === 'submitting' && !current.taskId) return { claimed: false, rescan: true }
        if (!current || !['processing', 'waiting'].includes(current.status)) return { claimed: false, rescan: false }
        if (current.taskId !== video.taskId || current.provider !== video.provider) return { claimed: false, rescan: true }
        current.owner = owner
        return { claimed: true }
      }, { undoable: false })
      if (!claim.claimed) { await lock.release(); this.jobs.delete(key); if (claim.rescan) this.scheduleRecovery(); return !claim.rescan }
      this.run(id, index, owner, () => this.adapter.resume(video.provider, video.taskId, result => this.progress(id, index, result, owner),this.shutdown.signal)).finally(async () => { await lock.release(); this.jobs.delete(key) })
      return true
    } catch (error) { if (lock) await lock.release(); this.jobs.delete(key); throw error }
  }

  scheduleRecovery() {
    if (this.stopped || this.recoveryTimer) return
    this.recoveryTimer = setTimeout(() => { this.recoveryTimer = null; void this.recoverAll().catch(() => this.scheduleRecovery()) }, 20_000)
    this.recoveryTimer.unref?.()
  }

  stop() {
    this.stopped = true
    this.shutdown.abort(new DOMException('工作台关闭，保留原任务编号。','AbortError'))
    clearTimeout(this.recoveryTimer)
    this.recoveryTimer = null
    return Promise.allSettled([...this.running])
  }

  async recoverAll() {
    if (!this.adapter) return
    const state = await this.store.read()
    let locked = false
    for (const item of state.items || []) for (const [index, shot] of (item.videoProject?.shots || []).entries()) {
      const video = getShotVideoTask(shot)
      if (legacyCredentialRejection(video) || (video?.status === 'submitting' && !video.taskId)) {
        const lock = await this.lock(item.id, index)
        if (!lock) { locked = true; continue }
        let changed
        try {
          changed = await this.store.mutate('检查未确认的视频任务', draft => {
            const current = getShotVideoTask(draft.items.find(row => row.id === item.id)?.videoProject?.shots?.[index])
            if (legacyCredentialRejection(current)) Object.assign(current, { status: 'failed', credentialRejected:true, message: `当时选择的渠道 ${current.provider} 缺少密钥，此任务未提交。请选择已配置的渠道重新生成。`, updatedAt: new Date().toISOString() })
            else if (current?.status === 'submitting' && !current.taskId) Object.assign(current, { owner: randomUUID(), status: 'unknown', message: '提交时程序已中断，任务状态未知。请先检查服务商任务记录，勿重复提交。', updatedAt: new Date().toISOString() })
            else if (['processing', 'waiting'].includes(current?.status) && current.taskId && current.provider) return { ...current }
          }, { undoable: false })
        } finally { await lock.release() }
        if (changed && !await this.resume(item.id, index, changed)) locked = true
      } else if (['processing', 'waiting'].includes(video?.status) && video.taskId && video.provider) {
        if (!await this.resume(item.id, index, video)) locked = true
      }
    }
    if (locked) this.scheduleRecovery()
  }

  async assertOwner(id, index, owner) {
    const state = await this.store.read()
    const video = getShotVideoTask(state.items.find(row => row.id === id)?.videoProject?.shots?.[index])
    if (video?.owner !== owner) throw new Error('视频任务已由另一进程接管。')
    return state
  }

  progress(id, index, result, owner) {
    if(this.stopped)return Promise.resolve()
    const label = result.reviewRequired ? '视频等待审核' : `视频生成中（${result.status}）${Number.isFinite(result.progress) ? ` ${result.progress}%` : ''}`
    return this.patch(id, index, { status: 'processing', provider: result.provider, taskId: result.taskId, message: label }, owner)
  }

  run(...args) {
    const task=this.execute(...args)
    this.running.add(task)
    void task.finally(() => this.running.delete(task))
    return task
  }

  async execute(id, index, owner, task) {
    try {
      let result = await task()
      if(this.stopped)return
      // 一轮等待超时不是任务失败；无需模型参与，继续查询同一个任务。
      while (!result.terminal && result.taskId && result.provider && !result.needsAttention) {
        await this.patch(id, index, { status: 'processing', provider: result.provider, taskId: result.taskId, message: '视频仍在处理中，正在继续查询原任务。' }, owner)
        result = await this.adapter.resume(result.provider, result.taskId, progress => this.progress(id, index, progress, owner),this.shutdown.signal)
        if(this.stopped)return
      }
      if (result.terminal === 'success') {
        await this.assertOwner(id, index, owner)
        const src = await this.saveResult(result)
        await this.patch(id, index, { status: 'ready', provider: result.provider, taskId: result.taskId, src, message: '视频已生成' }, owner)
      } else if (result.terminal === 'failure') {
        await this.patch(id, index, { status: 'failed', provider: result.provider, taskId: result.taskId, message: result.message }, owner)
      } else {
        await this.patch(id, index, { status: 'waiting', provider: result.provider, taskId: result.taskId, message: result.message }, owner)
      }
    } catch (error) {
      if(this.stopped)return
      const state = await this.store.read().catch(() => null)
      const video = getShotVideoTask(state?.items.find(row => row.id === id)?.videoProject?.shots?.[index])
      const rejected = error.paused || error.definiteRejection || (error.httpStatus >= 400 && error.httpStatus < 500 && error.httpStatus !== 408)
      const status = video?.taskId ? 'waiting' : rejected ? 'failed' : 'unknown'
      const suffix = status === 'unknown' || status === 'waiting' ? '。请先核对原任务状态，勿重复提交。' : ''
      await this.patch(id, index, { status, ...(status === 'failed' && error.paused && {dispatchStopped:true}),
        ...(status === 'failed' && error.code === 'MISSING_PROVIDER_CREDENTIAL' && {credentialRejected:true}), message: `${error.message}${suffix}` }, owner).catch(() => {})
    }
  }

  async saveResult(result) {
    let ext = '.mp4'
    const name = `video-${randomUUID()}`
    if (result.videoAttachment) {
      const source = this.adapter.filePath(result.videoAttachment)
      if (!source) throw new Error('视频已生成，但无法读取附件文件')
      const info = await stat(source)
      if (!info.isFile() || !info.size || info.size > MAX_VIDEO) throw new Error('视频文件为空或超过 200 MB')
      await copyFile(source, join(this.store.filesDir, `${name}${ext}`))
    } else if (result.videoUrl) {
      const url = await assertPublicUrl(result.videoUrl)
      if (url.username || url.password) throw new Error('视频地址无效')
      const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(120_000) })
      if (!response.ok || !response.body) throw new Error(`视频下载失败（HTTP ${response.status}）`)
      const type = (response.headers.get('content-type') || '').split(';')[0].toLowerCase()
      if (type === 'video/webm') ext = '.webm'
      else if (type === 'video/quicktime') ext = '.mov'
      else if (!['video/mp4', 'application/octet-stream'].includes(type)) throw new Error('视频服务返回了不支持的文件类型')
      const chunks = []; let size = 0
      for await (const chunk of response.body) { size += chunk.length; if (size > MAX_VIDEO) throw new Error('视频超过 200 MB'); chunks.push(chunk) }
      if (!size) throw new Error('视频文件为空')
      await writeFile(join(this.store.filesDir, `${name}${ext}`), Buffer.concat(chunks))
    } else throw new Error('视频任务完成但没有返回文件')
    return `media-desk/files/${name}${ext}`
  }
}
