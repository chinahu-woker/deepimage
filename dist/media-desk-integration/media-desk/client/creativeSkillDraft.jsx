import React from 'react'
import { getDesk, request, setDesk, useDesk } from './desk.js'
import { t } from './i18n.js'
import { Dialog } from './ui.jsx'

export function CreativeSkillDraft({itemId,threadId,runId,version,messageId,draft:provided,saved,disabled}) {
  const [loading,setLoading] = React.useState(false)
  const [error,setError] = React.useState('')
  const [installed,setInstalled] = React.useState(null)
  const pending = React.useRef(false)
  const trigger = React.useRef(null)
  const open = draft => setDesk({skillDraftDialog:{draft,source:{itemId,threadId,messageId,runId},onSaved:setInstalled,
    onClosed:()=>trigger.current?.focus()}})
  const launch = async () => {
    if (pending.current) return
    setError('')
    if (provided) { open(provided); return }
    pending.current = true
    setLoading(true)
    const focusId = getDesk().focusId
    try {
      const response = await request('skills/creative/draft',{itemId,threadId,runId,version})
      if (response.saved) setInstalled(response.saved)
      else if (getDesk().focusId === focusId && trigger.current?.isConnected) open(response.draft)
    }
    catch (failure) { setError(failure.message) }
    finally { pending.current = false; setLoading(false) }
  }
  const receipt = installed || saved
  return <>
    {receipt ? <span className="md-muted" role="status">{t('已保存技能「{name}」',{name:receipt.label})}</span>
      : <button type="button" className="md-btn is-small" ref={trigger} disabled={disabled || loading} onClick={launch}>
        {t(loading ? '正在整理…' : provided ? '查看技能草稿' : '保存为创作技能')}
      </button>}
    {error && <p role="alert" className="md-msg-error">{error}</p>}
  </>
}

export function CreativeSkillDraftDialog() {
  const opened = useDesk(state=>state.skillDraftDialog)
  return opened ? <SkillEditor key={opened.draft.id} opened={opened} /> : null
}

function SkillEditor({opened}) {
  const [draft,setDraft] = React.useState(opened.draft)
  const [keepDefaults,setKeepDefaults] = React.useState(true)
  const [saving,setSaving] = React.useState(false)
  const [error,setError] = React.useState('')
  const pending = React.useRef(false)
  const {source,onSaved,onClosed} = opened
  const {messageId} = source
  const save = async event => {
    event.preventDefault()
    if (pending.current) return
    pending.current = true
    setSaving(true)
    setError('')
    try {
      const {skill} = await request('skills/creative/save',{...source,
        proposal:{...draft,defaults:keepDefaults ? draft.defaults : undefined}})
      onSaved(skill)
      setDesk(state => ({skillCatalogRevision:(state.skillCatalogRevision || 0) + 1,
        ...(state.skillDraftDialog === opened && {skillDraftDialog:null}),
        ...(messageId && state.state && {state:{...state.state,chat:state.state.chat.map(row => row.id === messageId
          ? {...row,savedCreativeSkill:skill} : row)}}),
      }))
      onClosed()
    } catch (failure) { setError(failure.message) }
    finally { pending.current = false; setSaving(false) }
  }
  const field = (key,label,maxLength,rows) => <label className="md-field" key={key}>
    <span>{t(label)}</span>
    {rows ? <textarea rows={rows} required maxLength={maxLength} disabled={saving} value={draft[key]}
      onChange={event => setDraft({...draft,[key]:event.target.value})} />
      : <input type="text" required maxLength={maxLength} disabled={saving} value={draft[key]}
        onChange={event => setDraft({...draft,[key]:event.target.value})} />}
  </label>
  const close = () => {
    if (pending.current) return
    setDesk({skillDraftDialog:null})
    onClosed()
  }
  return <Dialog title={t('保存创作技能')} width={560} onClose={close}>
      <form className="md-form" onSubmit={save}>
        {field('title','技能名称',80)}
        {field('description','适用场景',240)}
        {field('rules','创作方法',4800,7)}
        {draft.defaults && <div>
          <label><input type="checkbox" checked={keepDefaults} disabled={saving} onChange={event=>setKeepDefaults(event.target.checked)} /> {t('复用视频默认设置')}</label>
          <p className="md-muted">{[
            draft.defaults.ratio,draft.defaults.shotCount && t('{n} 镜',{n:draft.defaults.shotCount}),
            draft.defaults.shotSeconds?.length > 0 ? t('逐镜时长 {list} 秒',{list:draft.defaults.shotSeconds.slice(0,12).join(' / ') + (draft.defaults.shotSeconds.length > 12 ? '…' : '')})
              : draft.defaults.seconds && t('每镜约 {n} 秒',{n:draft.defaults.seconds}),
            draft.defaults.narration && t('配音'),draft.defaults.subtitles && t('字幕'),
          ].filter(Boolean).join(' · ')}</p>
        </div>}
        {error && <p role="alert" className="md-msg-error">{error}</p>}
        <div className="md-form-foot">
          <span style={{flex:1}} />
          <button type="button" className="md-btn" disabled={saving} onClick={close}>{t('取消')}</button>
          <button type="submit" className="md-btn is-primary" disabled={saving}>{t(saving ? '正在保存…' : '保存到技能库')}</button>
        </div>
      </form>
    </Dialog>
}
