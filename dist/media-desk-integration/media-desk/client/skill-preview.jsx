import React from 'react'
import { request } from './desk.js'
import { t } from './i18n.js'
import { Icon } from './ui.jsx'

export function SkillPreview({ row, selected, onChoose }) {
  const [failed, setFailed] = React.useState(false)
  const [steps, setSteps] = React.useState([])
  const cover = !failed && row.cover
  React.useEffect(() => {
    if (cover || row.kind !== 'skill') return
    const controller = new AbortController()
    const timer = setTimeout(() => {
      request('project/creative-skill-preview?id=' + encodeURIComponent(row.id), undefined, {signal:controller.signal})
        .then(result => setSteps(result.steps)).catch(() => {})
    }, 150)
    return () => { clearTimeout(timer); controller.abort() }
  }, [row.id, row.kind, cover])

  return <section className="md-skill-preview" aria-label={t('技能预览')}>
    {cover ? <div className="md-skill-media">{cover.kind === 'video'
      ? <video src={cover.src} poster={cover.poster} aria-label={t(row.label)} controls playsInline preload={cover.poster ? 'none' : 'metadata'} onError={() => setFailed(true)} />
      : <img src={cover.src} alt={t(row.label)} onError={() => setFailed(true)} />}</div>
      : steps.length > 0 && <ol className="md-skill-steps">{steps.map((step,i) => <li key={i}>{step}</li>)}</ol>}
    <div className="md-skill-caption"><strong>{t(row.label)}</strong>{row.description && <p>{t(row.description)}</p>}</div>
    <button type="button" className="md-btn" onClick={onChoose}><Icon name={selected ? 'check' : 'plus'} size={14} />{t(selected ? '取消选择' : '使用技能')}</button>
  </section>
}
