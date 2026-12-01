import React from 'react'
import { t } from './i18n.js'

const origin = {library:'素材库',canvas:'项目画布',project:'本项目',otherProject:'其他项目'}

export function CreativeSourceDiscovery({discovery}) {
  if (!discovery?.sources.length) return null
  return <details>
    <summary>{t('素材来源')}{discovery.query && ' · ' + discovery.query}</summary>
    <ul>{discovery.sources.map(row=><li key={row.id}>
      {[row.title,row.sourceProjectTitle || t(origin[row.origin]),row.libraryPath || row.canvas,row.unread && t('未读到画面')].filter(Boolean).join(' · ')}
    </li>)}</ul>
  </details>
}
