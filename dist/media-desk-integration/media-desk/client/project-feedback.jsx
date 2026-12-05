import React from 'react'
import { getShotVideoTask, getShotVideoVersions } from '../src/video-versions.js'
import { Loading } from './loading.jsx'
import { t } from './i18n.js'

const active = value => ['pending', 'running', 'submitting', 'processing'].includes(value?.status)
const completed = value => Boolean(value?.src) && (!value.status || ['done', 'ready'].includes(value.status))

function assetRow(label, assets, unit = '张') {
  const done = assets.filter(completed).length
  const failed = assets.filter(asset => asset.status === 'failed').length
  const working = assets.some(active)
  return { label, text: t(unit === '镜' ? '{done}/{total} 镜' : '{done}/{total} 张', { done, total: assets.length }) +
    (working ? ' · ' + t('生成中') : failed ? ' · ' + t('{n} 项失败', { n: failed }) : done < assets.length ? ' · ' + t('未全部生成') : ''),
    state: working ? 'processing' : failed ? 'error' : done === assets.length ? 'ready' : 'empty' }
}

export function ProjectFeedback({ project, live, onReceipt, activity, pendingVideo, compact=false }) {
  const production = project?.production
  const images = [production?.cover, ...(production?.images || []), ...(production?.shots || [])].filter(Boolean)
  const videos = (project?.videoProject?.shots || []).flatMap((shot, index) => {
    const task = getShotVideoTask(shot)
    const version = getShotVideoVersions(shot).at(-1)
    return task || version ? [{ ...task, index, src: task?.src || version?.src }] : []
  })
  for (const number of pendingVideo?.shots || []) {
    if (!videos.some(video => video.index === number - 1)) videos.push({ index: number - 1, status: 'pending-resume' })
  }
  const pendingShots = (pendingVideo?.shots || []).filter(number => !completed(videos.find(video => video.index === number - 1)))
  if (!production && !videos.length && (!activity || compact)) return null
  const runningProduction = production?.status === 'running'
  const runningImages = images.some(active)
  const runningVideo = videos.some(active)
  const running = activity || runningProduction || runningImages || runningVideo
  const failedImages = images.filter(asset => asset.status === 'failed')
  const failedVideos = videos.filter(video => video.status === 'failed')
  const uncertainVideos = videos.filter(video => ['waiting', 'unknown'].includes(video.status))
  const partialImages = production?.status === 'done' && images.some(asset => !completed(asset))
  const incomplete = partialImages || videos.some(video => !completed(video)) || (production?.status === 'done' && !production.article)
  const failed = production?.status === 'failed' || failedImages.length || failedVideos.length
  const cancelled = production?.status === 'cancelled' || videos.some(video => video.status === 'cancelled')
  const words = (production?.article || live?.text || '').replace(/\s/g, '').length
  const errors = [...new Set([
    production?.error,
    ...failedImages.map(asset => asset.error),
    ...[...failedVideos, ...uncertainVideos].map(video => video.message),
  ].filter(Boolean))]
  const state = running ? 'processing' : uncertainVideos.length ? 'unknown' : failed ? 'error' : cancelled ? 'cancelled' : incomplete ? 'partial' : 'ready'
  const heading = (typeof activity === 'string' && activity) || (runningProduction && production.stage === 'brief' ? t('正在构思稿件…')
    : runningProduction && !production.article ? t('正在撰写稿件…')
    : runningImages ? t('正在生成图片 {done}/{total}…', { done: images.filter(completed).length, total: images.length })
    : runningVideo ? t('正在生成视频…')
    : runningProduction ? t('正在整理稿件…')
    : activity ? ''
    : uncertainVideos.length ? t('视频任务状态待确认')
    : failed ? t('部分任务未完成')
    : cancelled ? t('创作已取消')
    : partialImages && production.article ? t('稿件已完成，图片未全部生成')
    : incomplete ? t('任务未全部完成')
    : production && videos.length ? t('稿件与视频已完成')
    : production ? t(images.length ? '稿件与图片已完成' : '稿件已完成') : t('视频已完成'))
  const rows = []
  if (production) {
    rows.push({ label: t('稿件'), text: production.article ? t('已完成 · {n} 字', { n: words })
      : runningProduction && production.stage !== 'brief' ? t('正在撰写 · {n} 字', { n: words })
      : runningProduction ? t('等待开始') : t('未生成'), state: production.article ? 'ready' : runningProduction ? 'processing' : 'empty' })
    if (production.cover) rows.push(assetRow(t('封面'), [production.cover]))
    if (production.images?.length) rows.push(assetRow(t('配图'), production.images))
    if (production.shots?.length) rows.push(assetRow(t('分镜画稿'), production.shots))
  }
  if (videos.length) rows.push(assetRow(t('视频'), videos, '镜'))
  const firstImage = images.find(asset => asset.src)
  const firstVideo = videos.find(video => video.src)
  return <section className="md-task-feedback" data-state={state} aria-label={t('项目执行状态')}>
    <header>{running && !compact ? <Loading dots label={heading} /> : <strong role="status">{heading}</strong>}</header>
    <dl>{rows.map(row => <div key={row.label} data-state={row.state}><dt>{row.label}</dt><dd>{row.text}</dd></div>)}</dl>
    {pendingShots.length ? <p className="md-msg-note">{t('视频任务待继续：第 {shots} 镜', { shots: pendingShots.join('、') })}</p> : null}
    {production?.needsProvider && partialImages ? <p className="md-msg-note">{t('尚未配置图片模型，图片未生成。')}</p> : null}
    {errors.length ? <p className="md-msg-error">{errors[0]}</p> : null}
    {errors.length > 1 ? <details className="md-task-errors"><summary>{t('查看未完成原因')}</summary>{errors.slice(1).map(error => <p key={error}>{error}</p>)}</details> : null}
    {onReceipt && (production?.article || firstImage || firstVideo) ? <footer>
      {production?.article ? <button type="button" className="md-btn is-small" onClick={() => onReceipt('article', { card: 'article' })}>{t('查看稿件')}</button> : null}
      {firstImage ? <button type="button" className="md-btn is-small" onClick={() => onReceipt('asset:' + firstImage.src)}>{t('查看配图')}</button> : null}
      {firstVideo ? <button type="button" className="md-btn is-small" onClick={() => onReceipt('shot-video:' + firstVideo.index)}>{t('查看视频')}</button> : null}
    </footer> : null}
  </section>
}
