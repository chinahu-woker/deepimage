import { stat } from 'node:fs/promises'

export function bailianVideoUrl(raw) {
  if (typeof raw !== 'string' || !URL.canParse(raw)) return undefined
  const url = new URL(raw)
  if (url.protocol === 'https:' && !url.port && !url.username && !url.password && !url.hash &&
      /^dashscope-[a-z0-9-]+\.oss-[a-z0-9-]+\.aliyuncs\.com$/.test(url.hostname)) return url.href
}

const profiles = new WeakMap()

export function isExpiredOssUrl(raw, now = Date.now()) {
  if (!bailianVideoUrl(raw)) return false
  const params = new URL(raw).searchParams
  const expiry = params.get('Expires')
  if (expiry && /^\d+$/.test(expiry)) return Number(expiry) * 1000 <= now
  const date = params.get('x-oss-date')?.match(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z$/)
  const ttl = params.get('x-oss-expires')
  return !!(date && ttl && /^\d+$/.test(ttl) &&
    Date.UTC(+date[1], +date[2] - 1, +date[3], +date[4], +date[5], +date[6]) + Number(ttl) * 1000 <= now)
}

export async function shareVideoDownload(ctx, attachments, key, signal, download) {
  signal?.throwIfAborted()
  let state = profiles.get(ctx)
  if (!state) {
    state = { saved: new Map(), pending: new Map() }
    profiles.set(ctx, state)
  }
  const saved = state.saved.get(key)
  if (saved) {
    const path = attachments.fileHostPath?.(saved)
    if (path && (await stat(path).catch(() => null))?.isFile()) return saved
    state.saved.delete(key)
  }
  signal?.throwIfAborted()
  let job = state.pending.get(key)
  if (!job) {
    job = { controller: new AbortController(), users: 0 }
    state.pending.set(key, job)
    job.promise = Promise.resolve().then(() => download(job.controller.signal)).then(file => {
      if (!job.controller.signal.aborted && attachments.fileHostPath?.(file)) {
        state.saved.set(key, file)
        if (state.saved.size > 256) state.saved.delete(state.saved.keys().next().value)
      }
      return file
    }).finally(() => { if (state.pending.get(key) === job) state.pending.delete(key) })
  }
  job.users++
  let onAbort
  try {
    if (!signal) return await job.promise
    return await Promise.race([job.promise, new Promise((_, reject) => {
      onAbort = () => reject(signal.reason)
      signal.addEventListener('abort', onAbort, { once: true })
    })])
  } finally {
    if (onAbort) signal.removeEventListener('abort', onAbort)
    if (--job.users === 0 && state.pending.get(key) === job) {
      state.pending.delete(key)
      job.controller.abort()
    }
  }
}
