import React from 'react'
import {t} from './i18n.js'

export function CreativeAudioCheck({audio}) {
  if (!audio) return null
  const label = audio.trackCount > 1 ? t('默认音轨 {track}/{total}',{track:audio.track,total:audio.trackCount}) : t('音轨测量')
  const measures = audio.status === 'measured' ? [
    Number.isFinite(audio.integratedLufs) && t('响度 {n} LUFS',{n:audio.integratedLufs}),
    Number.isFinite(audio.truePeakDbtp) && t('真峰值 {n} dBTP',{n:audio.truePeakDbtp}),
    Number.isFinite(audio.quietPercent) && t('近静音 {n}%',{n:Math.round(audio.quietPercent)}),
  ] : [t('暂不可测量')]
  return <p className="md-muted">{[label,...measures].filter(Boolean).join(' · ')}</p>
}
