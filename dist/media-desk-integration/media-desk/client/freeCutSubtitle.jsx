import React from 'react'
import {t} from './i18n.js'

export function FreeCutSubtitle({file,title}) {
  const stem = /^media-desk\/files\/(canvas-[\w-]+)\.mp4$/.exec(file?.src || '')?.[1]
  const digest = file?.subtitle?.sha256
  if (!stem || !/^[a-f\d]{64}$/.test(digest || '')) return null
  return <a className="md-btn is-small" href={`/media-desk/files/${stem}-${digest}.srt`}
    download={`${title || file.title || t('成片')}.srt`}>{t('下载 SRT 字幕')}</a>
}
