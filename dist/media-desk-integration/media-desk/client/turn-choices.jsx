import { isAuthoredCreativeSkill, STUDIO_SKILL_LABELS } from '../src/studio/skill-labels.js'
import { SkillPreview } from './skill-preview.jsx'
import { Loading } from './loading.jsx'
import React from 'react'
import { fetchModels, request } from './desk.js'
import { t } from './i18n.js'
import { HelpTip, Icon, inputSummary, positionPopover, Segmented } from './ui.jsx'

const modelKinds = [
  { value: 'text', label: '对话' }, { value: 'video', label: '视频' },
  { value: 'image', label: '图片' }, { value: 'audio', label: '音频' },
]

const analysisLabels = { embedding:'Embedding', rerank:'Rerank', ocr:'OCR', asr:'语音识别' }

function modelOptions(catalog, kind) {
  if (kind === 'analysis') return (catalog.analysis || []).map(model => ({
    key:model.id, id:model.id, label:model.id, kind:model.category, route:t(analysisLabels[model.category]),
    description:model.description, iconUrl:model.iconUrl, inputs:model.inputs, selection:model.id,
  }))
  if (kind === 'text') return catalog.providers.flatMap(({ provider, name, models }) => models.map(model => ({
    key: JSON.stringify([provider, model.id]), id: model.id, label: model.name, route: name || provider, description: model.description, iconUrl: model.iconUrl, inputs: model.inputs, available: model.available,
    selection: { provider, model: model.id },
  })))
  return (catalog.media?.[kind] || []).map(model => ({ key: model.id, id: model.id, label: model.label, description: model.description, iconUrl: model.iconUrl, inputs: model.inputs, route: model.route, available: !model.unavailableReason, selection: model.id }))
}

const defaultScope = '@new-conversations'
const useDefaultsKey = 'deepoperation.chat.apply-model-defaults'
const modelPreferenceKey = scope => 'deepoperation.chat.models.' + scope

// Store the route as well as the label. Two accounts can offer the same model ID.
export function rememberModels(scope, models = {}) {
  try { localStorage.setItem(modelPreferenceKey(scope), JSON.stringify(models)) } catch { /* In-memory preferences still work. */ }
}

function readModels(scope, restored) {
  if (!scope) return undefined
  try {
    const stored = JSON.parse(localStorage.getItem(modelPreferenceKey(scope)))
    if (stored && typeof stored === 'object' && !Array.isArray(stored)) return stored
    const legacy = JSON.parse(localStorage.getItem('deepoperation.chat.text-model.' + scope))
    if (legacy?.provider && legacy.model) {
      const {provider, model, label} = legacy
      return { ...restored, text: {key: JSON.stringify([provider, model]), id: model, label: label || model, selection: {provider, model}} }
    }
  } catch { /* No saved selection. */ }
}

function restoredChoices(draft, models) {
  const skill = draft?.skill
  const eligible = skill?.kind === 'style' || (skill?.kind === 'skill' &&
    (Object.hasOwn(STUDIO_SKILL_LABELS, skill.id) || isAuthoredCreativeSkill(skill.id)))
  return {models, pendingSkill:eligible ? skill : undefined}
}

export function useConversationChoices(scope, restored) {
  const [choices, setChoices] = React.useState(() => restoredChoices(restored,
    readModels(scope, restored?.models) ?? restored?.models ?? (scope && readModels(defaultScope)) ?? {}))
  const pending = choices.pendingSkill
  React.useEffect(() => {
    if (!pending) return
    const controller = new AbortController()
    const settle = skill => {
      if (!controller.signal.aborted) setChoices(current => current.pendingSkill === pending ? {models:current.models, skill} : current)
    }
    request('project/creative-skills', undefined, {signal:controller.signal}).then(catalog => {
      const row = catalog.choices.find(entry => entry.kind === pending.kind && entry.id === pending.id)
      settle(row && {kind:row.kind, id:row.id, label:row.label})
    }).catch(() => settle(null))
    return () => controller.abort()
  }, [pending])
  React.useEffect(() => {
    if (scope) rememberModels(scope, choices.models)
  }, [scope,choices.models])
  function change(next) {
    setChoices(next.skill ? {...next, pendingSkill:undefined} : next)
  }
  function clearMessageChoices() {
    setChoices(current => ({ models: current.models }))
  }
  function restoreDraft(draft) {
    setChoices(current => restoredChoices(draft, draft?.models ?? current.models))
  }
  return [choices, change, clearMessageChoices, restoreDraft]
}

export function turnTags(choices) {
  const tags = []
  if (choices.skill) {
    const { kind, id, label } = choices.skill
    const text = kind === 'skill' && label === id ? '/' + id : t(label)
    tags.push({ key: 'skill', text, title: t('技能') })
  }
  return tags
}

export function turnPayload(choices) {
  const models = Object.fromEntries(Object.entries(choices.models || {}).map(([kind, entry]) => [kind, entry.selection]))
  const skill = choices.skill ? { kind: choices.skill.kind, id: choices.skill.id } : null
  return { models, skill }
}

export function TurnChips({ choices, onChange, disabled }) {
  const tags = turnTags(choices)
  if (!tags.length) return null
  return <div className="md-turn-chips" aria-label={t('本次消息使用')}>
    {tags.map(({ key, text, title }) => <button type="button" key={key} disabled={disabled}
      aria-label={t('移除 {name}', { name: text })} title={title + ' · ' + text} onClick={() => {
        onChange({ ...choices, skill: null })
      }}><span>{text}</span><Icon name="close" size={12} /></button>)}
  </div>
}

export function TurnChoices({ choices, onChange, disabled, inputRef, skillCatalog,
  showModel = true, showSkill = true, loadModels = fetchModels, showAnalysis = true, compactModel = false, defaultModel }) {
  const [active, setActive] = React.useState(null)
  const [makeDefault,setMakeDefault] = React.useState(() => {
    try {return localStorage.getItem(useDefaultsKey) === 'true'} catch {return false}
  })
  const [kind, setKind] = React.useState('text')
  const [query, setQuery] = React.useState('')
  const [data, setData] = React.useState(null)
  const [error, setError] = React.useState('')
  const [attempt, setAttempt] = React.useState(0)
  const [previewKey, setPreviewKey] = React.useState('')
  const [previewModel, setPreviewModel] = React.useState(null)
  const modelTrigger = React.useRef(null)
  const skillTrigger = React.useRef(null)
  const anchor = React.useRef(null)
  const panel = React.useRef(null)
  const search = React.useRef(null)
  const id = React.useId()

  React.useEffect(() => {
    const el = panel.current
    const onToggle = () => { if (!el.matches(':popover-open')) setActive(null) }
    el.addEventListener('toggle', onToggle)
    return () => el.removeEventListener('toggle', onToggle)
  }, [])

  React.useEffect(() => {
    if (!active) return
    let live = true
    const load = active === 'model' ? loadModels : () => skillCatalog ? Promise.resolve(skillCatalog) : request('project/creative-skills')
    load().then(value => { if (live) setData(value) }).catch(err => { if (live) setError(err.message) })
    return () => { live = false }
  }, [active, attempt, skillCatalog, loadModels])
  React.useEffect(() => {
    if (!active) return
    const update = () => {
      if (!panel.current?.matches(':popover-open')) return
      const rect = anchor.current?.getBoundingClientRect()
      if (!rect || rect.bottom < 0 || rect.top > window.innerHeight) panel.current.hidePopover()
      else positionPopover(anchor.current, panel.current, active === 'skill' ? 640 : compactModel ? 340 : 440)
    }
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [active, compactModel])

  function toggle(type, trigger) {
    const el = panel.current
    if(type === 'model') {try {setMakeDefault(localStorage.getItem(useDefaultsKey) === 'true')} catch {}}
    if (active === type && el.matches(':popover-open')) { close(); return }
    anchor.current = trigger
    if (active === type) setAttempt(value => value + 1)
    setActive(type)
    setData(null)
    setError('')
    setQuery('')
    setPreviewModel(null)
    setPreviewKey('')
    positionPopover(trigger, el, type === 'skill' ? 640 : compactModel ? 340 : 440)
    if (!el.matches(':popover-open')) el.showPopover()
    search.current?.focus()
  }

  function close() {
    panel.current.hidePopover()
    setActive(null)
  }

  const tabs = [...modelKinds, ...(showAnalysis ? [{ value:'analysis', label:'分析' }] : [])].map(row => ({ ...row, label: t(row.label) }))
  const models = data?.providers && active === 'model' ? modelOptions(data, kind) : []
  const skills = active === 'skill' ? (data?.choices || []) : []
  const saved = choices.models?.[kind]
  const owner = kind === 'text' && /^deepimage-newapi-(\d+)-/.exec(saved?.selection?.provider)?.[1]
  const selected = models.find(row => row.key === saved?.key) || (owner && models.find(row => row.id === saved.id && row.selection.provider.startsWith('deepimage-newapi-' + owner + '-'))) || saved
  const needle = query.trim().toLowerCase()
  const matches = row => [row.label, row.id, row.route, row.description, t(row.label), row.description && t(row.description)].some(value => value?.toLowerCase().includes(needle))
  const visibleModels = models.filter(matches)
  const groupedModels = new Map()
  for (const row of visibleModels) {
    const group = kind === 'text' ? row.id : row.label
    if (!groupedModels.has(group)) groupedModels.set(group, [])
    groupedModels.get(group).push(row)
  }
  const resetKinds = kind === 'analysis' ? Object.keys(analysisLabels) : [kind]
  const usesDefault = !resetKinds.some(key => choices.models?.[key])
  function updateModelDefaults(models) {
    const defaults = { ...readModels(defaultScope) }
    for (const key of resetKinds) {
      if (models?.[key]) defaults[key] = models[key]
      else delete defaults[key]
    }
    rememberModels(defaultScope,defaults)
  }
  function selectModel(next) {
    if(makeDefault)updateModelDefaults(next.models)
    onChange(next)
    if (compactModel) {
      close()
      inputRef.current?.focus()
    }
  }
  const modelButton = row => {
    const modelKind = row.kind || kind
    const chosen = row.kind ? choices.models?.[modelKind]?.key === row.key : selected?.key === row.key
    return <div className="md-model-option" key={row.key}><button type="button" className="md-model-choice" aria-pressed={chosen} disabled={row.available === false}
    onMouseEnter={() => { if (compactModel) setPreviewModel(row) }} onFocus={() => { if (compactModel) setPreviewModel(row) }}
    onClick={() => selectModel({ ...choices, models: { ...choices.models, [modelKind]: row } })}>
    <img className="md-model-logo" src={row.iconUrl || '/media-desk/assets/model-icon-generic.svg'} alt="" loading="lazy" />
    <span className="md-model-info"><strong>{row.label}</strong><small>{inputSummary(row.inputs)} · {row.route}{row.available === false ? ' · ' + t('暂不可用') : ''}</small></span>
    {chosen && <Icon name="check" />}
  </button>{!compactModel && <HelpTip label={row.label} text={row.description} portal={false} />}</div>
  }
  const visibleSkills = skills.filter(matches)
  const previewSkill = visibleSkills.find(row => row.kind + ':' + row.id === previewKey)
    || visibleSkills.find(row => row.kind === choices.skill?.kind && row.id === choices.skill.id) || visibleSkills[0]
  function chooseSkill(row) {
    const {cover, ...skill} = row
    onChange({ ...choices, skill: choices.skill?.kind === row.kind && choices.skill.id === row.id ? null : skill })
    close()
    inputRef.current?.focus()
  }
  const title = active === 'skill' ? t('选择技能') : t('选择模型')
  const modelLabel = choices.models?.text?.label || (compactModel && defaultModel) || t('模型')
  const modelDetail = visibleModels.find(row => row.key === previewModel?.key) || selected

  return <div className="md-turn-controls">
    {showModel ? <><button ref={modelTrigger} type="button" title={compactModel ? t('选择模型') + ' · ' + modelLabel : t('模型')} disabled={disabled} popovertarget={id} aria-controls={id} aria-haspopup="dialog" aria-expanded={active === 'model'}
      onClick={event => { event.preventDefault(); toggle('model', modelTrigger.current) }}><Icon name="model" /><span className="md-model-trigger-label">{modelLabel}</span>{compactModel && <Icon name="chevD" size={12}/>}</button>
    {showSkill && <span className="md-turn-divider" aria-hidden="true" />}</> : null}
    {showSkill && <button ref={skillTrigger} type="button" title={t('技能')} disabled={disabled} popovertarget={id} aria-controls={id} aria-haspopup="dialog" aria-expanded={active === 'skill'}
      onClick={event => { event.preventDefault(); toggle('skill', skillTrigger.current) }}><Icon name="skill" />{t('技能')}</button>}
    <div id={id} ref={panel} popover="auto" className={`md-turn-popover${active === 'skill' ? ' md-skill-picker' : ''}${compactModel ? ' md-agent-picker' : ''}`} role="dialog" aria-label={title}
      onKeyDown={event => {
        if (compactModel && !event.nativeEvent.isComposing) {
          const options = [...panel.current.querySelectorAll('.md-turn-options button[aria-pressed]:not(:disabled)')].filter(button => button.getClientRects().length)
          if (['ArrowDown','ArrowUp'].includes(event.key) && options.length) {
            event.preventDefault()
            const current = options.indexOf(document.activeElement)
            const next = current < 0 ? event.key === 'ArrowDown' ? 0 : options.length-1 : (current + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length
            options[next].focus()
          }
          if (event.key === 'Enter' && event.target === search.current && options.length) {
            event.preventDefault()
            options[0].click()
          }
        }
        if (event.key === 'Enter' && event.target === search.current) event.preventDefault()
        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          close()
          anchor.current?.focus()
        }
      }}>
      <header><strong>{title}</strong><span>{t(active === 'model' ? '当前对话' : '仅本次')}</span></header>
      {active === 'model' ? <Segmented options={tabs} value={kind} label={t('模型类别')} onChange={value => { setKind(value); setQuery('') }} /> : null}
      <label className="md-search"><Icon name="search" size={14} /><input ref={search} type="search" aria-label={t(active === 'skill' ? '搜索技能' : '搜索模型')} placeholder={t(active === 'skill' ? '搜索技能' : '搜索模型')} value={query} onChange={event => setQuery(event.target.value)} /></label>
      <div className="md-picker-body">
      {active === 'skill' && previewSkill && <SkillPreview key={previewSkill.kind + ':' + previewSkill.id} row={previewSkill}
        selected={choices.skill?.kind === previewSkill.kind && choices.skill?.id === previewSkill.id} onChoose={() => chooseSkill(previewSkill)} />}
      <div className="md-turn-options" aria-busy={!data && !error}>
        {error ? <div className="md-turn-state" role="alert">{error} <button type="button" onClick={() => { setError(''); setAttempt(value => value + 1) }}>{t('重试')}</button></div> : null}
        {!error && !data ? <p className="md-turn-state"><Loading label={t('正在读取…')} /></p> : null}
        {active === 'model' && data ? <>
          {!needle ? <button type="button" aria-pressed={usesDefault} onClick={() => {
            const models = { ...choices.models }
            for (const key of resetKinds) delete models[key]
            selectModel({ ...choices, models })
          }}><strong>{t('跟随默认模型')}</strong>{usesDefault ? <Icon name="check" /> : null}</button> : null}
          {compactModel ? visibleModels.map(modelButton) : [...groupedModels].map(([group, rows]) => {
            if (rows.length === 1) return modelButton(rows[0])
            const current = rows.find(row => row.key === selected?.key)
            const identity = current || rows.find(row => row.iconUrl) || rows[0]
            return <details key={group} className="md-model-routes"><summary>
              <img className="md-model-logo" src={identity.iconUrl || '/media-desk/assets/model-icon-generic.svg'} alt="" loading="lazy" />
              <span className="md-model-info"><strong>{identity.label}</strong><small>{inputSummary(identity.inputs)}</small></span>
              <small>{current?.route || t('{n} 条线路', { n: rows.length })}</small>
            </summary>{rows.map(modelButton)}</details>
          })}
          {!visibleModels.length ? <p className="md-turn-state">{t(needle ? '没有匹配的结果。' : '暂无可选模型。')}</p> : null}
        </> : null}
        {active === 'skill' ? <>
          {visibleSkills.map(row => {
            const picked = choices.skill?.id === row.id && choices.skill.kind === row.kind
            return <button type="button" key={row.kind + ':' + row.id} aria-pressed={picked} data-preview={previewSkill === row || undefined}
              onPointerEnter={event => { if (event.pointerType !== 'touch') setPreviewKey(row.kind + ':' + row.id) }}
              onFocus={() => setPreviewKey(row.kind + ':' + row.id)}
              onClick={event => { if (event.nativeEvent.pointerType === 'touch') setPreviewKey(row.kind + ':' + row.id); else chooseSkill(row) }}>
              <span><strong>{t(row.label)}</strong>{row.description ? <small>{t(row.description)}</small> : null}</span>{picked ? <Icon name="check" /> : null}
            </button>
          })}
          {data && !visibleSkills.length ? <p className="md-turn-state">{t(needle ? '没有匹配的结果。' : '没有可用的本机技能。')}</p> : null}
        </> : null}
      </div>
      </div>
      {active === 'model' && data && <label className="md-model-default">
        <input type="checkbox" checked={makeDefault} onChange={event => {
          const enabled=event.target.checked
          setMakeDefault(enabled)
          try {localStorage.setItem(useDefaultsKey,String(enabled))} catch { /* In-memory setting. */ }
          if(enabled)updateModelDefaults(choices.models)
        }}/> {t('同时设为新对话默认')}
      </label>}
      {compactModel && active === 'model' && data && <footer className="md-agent-picker-footer">
        {modelDetail?.description || (modelDetail ? [inputSummary(modelDetail.inputs),modelDetail.route].filter(Boolean).join(' · ') : t('跟随默认模型'))}
      </footer>}
    </div>
  </div>
}
