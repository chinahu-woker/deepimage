import React from 'react'
import { request, setDesk } from './desk.js'
import { Dialog, Icon, Segmented } from './ui.jsx'
import { t } from './i18n.js'
import { getShotVideoTask } from '../src/video-versions.js'
import { styleSamplePrompt } from '../src/style-sample-prompt.js'
export { styleCover as sampleCover } from '../src/style-cover-catalog.js'

export function sampleTask(style) {
  return getShotVideoTask(style.sampleVideo?.videoProject.shots[0])
}

export function samplePending(style) {
  return ['submitting', 'processing'].includes(sampleTask(style)?.status)
}

export function updateStyleSample(id, sample) {
  setDesk(current => ({
    state: { ...current.state, styles: current.state.styles.map(style => style.id === id ? {
      ...style, sampleImage: sample.sampleImage, sampleVideo: sample.sampleVideo,
    } : style) },
  }))
}

export function StyleSamplePreview({ style, cover, onClose }) {
  return <Dialog title={t('样片 · {name}', { name: style.name })} width={720} onClose={onClose}>
    <div className="md-sample-player">
      {cover.kind === 'video' ? <video src={cover.src} controls playsInline preload="metadata" /> :
        <img src={cover.src} alt={t('{name} 的图片样片', { name: style.name })} />}
    </div>
  </Dialog>
}

export function StyleSampleDialog({ style, onClose }) {
  const [kind, setKind] = React.useState('image')
  const [prompt, setPrompt] = React.useState(() => styleSamplePrompt(style))
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState('')
  const task = sampleTask(style)
  const pending = samplePending(style)
  const waiting = task?.status === 'waiting'
  const blocked = pending || waiting || task?.status === 'unknown'

  async function send(path, payload) {
    setError('')
    setBusy(true)
    try {
      updateStyleSample(style.id, await request(path, { id: style.id, ...payload }))
    } catch (error) {
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }

  function submit(event) {
    event.preventDefault()
    if (!busy && !blocked && prompt.trim()) void send('style/sample', { kind, prompt })
  }

  return <Dialog title={t('样片 · {name}', { name: style.name })} width={620} onClose={() => { if (!busy) onClose() }}>
    <form className="md-form" onSubmit={submit}>
      <div className="md-sample-types">
        <Segmented label={t('样片类型')} value={kind} onChange={setKind} options={[
          { value: 'image', label: t('图片'), icon: 'image' },
          { value: 'video', label: t('视频 · 5 秒'), icon: 'film' },
        ]} />
      </div>
      <label className="md-field"><span>{t('样片提示词')}</span>
        <textarea rows={4} value={prompt} onChange={event => setPrompt(event.target.value)} maxLength={4800} required />
      </label>
      {error ? <p className="md-msg-error" role="alert">{error}</p> : null}
      {pending || waiting || task?.status === 'unknown' || task?.status === 'failed' ?
        <p className={pending ? 'md-muted' : 'md-msg-error'} role="status">{task.message}</p> : null}
      <div className="md-form-foot">
        {waiting && task.taskId ? <button type="button" className="md-btn" disabled={busy} onClick={() => send('style/sample/resume')}>{t('继续查询原任务')}</button> : null}
        <span className="md-grow" />
        <button type="submit" className="md-btn is-primary" disabled={busy || blocked || !prompt.trim()}>
          <Icon name={kind === 'video' ? 'film' : 'image'} size={14} />
          {busy || pending ? t('正在生成样片…') : t('生成并设为封面')}
        </button>
      </div>
    </form>
  </Dialog>
}
