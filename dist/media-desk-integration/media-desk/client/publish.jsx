import React from 'react'
import { Dialog } from './ui.jsx'
import { dispatchOps, toast, setDesk } from './desk.js'
import { dayKey, displayItem } from './util.js'
import { t } from './i18n.js'

export function usePublicationTasks(publishing) {
  const snapshot = React.useSyncExternalStore(
    publishing.form.subscribe.bind(publishing.form),
    publishing.form.getSnapshot.bind(publishing.form),
    publishing.form.getSnapshot.bind(publishing.form),
  )
  const value = snapshot.value || {}
  const tasks = [
    ...(value.posts || []).map(post => ({ ...post, platform: 'xiaohongshu' })),
    ...(value.douyinPosts || []).map(post => ({ ...post, platform: 'douyin' })),
  ]
  return { snapshot, value, tasks }
}

export async function unschedulePublication(item, publishing, sourceItems) {
  try {
    const result = item.publication
      ? await publishing.request({ action: item.taskPlatform === 'douyin' ? 'douyinCancel' : 'cancel', postId: item.taskId })
      : null
    const source = sourceItems.find(row => row.id === (item.sourceItemId || item.id))
    if (source?.scheduledAt) {
      const cleared = await dispatchOps([{ op: 'schedule_item', id: source.id, scheduledAt: null }], { label: t('取消排期'), undoable: false, silent: true })
      if (!cleared || cleared.errors?.length) throw new Error(item.publication ? '自动发布已取消，但原排期未能清除，请重试。' : '排期未能清除，请重试。')
    }
    toast(result?.message || t('已取消排期'))
    return true
  } catch (error) {
    toast(error.message || t('取消失败'), { error: true })
    return false
  }
}

export function ScheduleDialog({ item, date, publishing, data, onClose, onCancelled }) {
  const existingTime = item.scheduledAt ? new Date(item.scheduledAt) : null
  const [day, setDay] = React.useState(() => dayKey(date))
  const [time, setTime] = React.useState(() => existingTime && Number.isFinite(existingTime.valueOf()) ? `${String(existingTime.getHours()).padStart(2, '0')}:${String(existingTime.getMinutes()).padStart(2, '0')}` : '')
  const [mode, setMode] = React.useState(item.publication || item.publicationDraft || item.contentEntry ? 'auto' : 'plan')
  const [platform, setPlatform] = React.useState(item.taskPlatform || (item.kind === 'video' ? 'douyin' : 'xiaohongshu'))
  const [accountId, setAccountId] = React.useState(item.accountId || '')
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState('')
  const accounts = platform === 'douyin' ? data?.value?.douyinAccounts || [] : data?.value?.accounts || []
  const existing = data?.tasks?.find(task => task.platform === platform && task.deskItemId && task.deskItemId === item.id)
  const fixedPlatform = item.publication || item.publicationDraft
  const close = () => { if (!busy) onClose() }
  if (item.status === 'published') return <Dialog title={t('发布记录')} onClose={onClose} width={480}>
    <div className="md-form"><p className="md-schedule-subject"><strong>{displayItem(item).title}</strong></p><p>{t('已发布')}{item.platform ? ` · ${t(item.platform)}` : ''}</p><p className="md-muted">{t('时间')}：{day} {time}</p><div className="md-form-foot"><span className="md-grow" /><button type="button" className="md-btn" onClick={onClose}>{t('关闭')}</button></div></div>
  </Dialog>
  const submit = async event => {
    event.preventDefault()
    const scheduled = new Date(`${day}T${time}`)
    if (!day || !time || !Number.isFinite(scheduled.valueOf())) { setError(t('请选择有效的日期和时间。')); return }
    if (mode === 'auto' && scheduled.valueOf() <= Date.now()) { setError(t('请选择未来的发布时间。')); return }
    if (mode === 'auto' && !accountId) { setError(t('请选择发布账号。')); return }
    setBusy(true); setError('')
    try {
      if (mode === 'plan') {
        const result = await dispatchOps([{ op: 'schedule_item', id: item.id, scheduledAt: scheduled.toISOString() }], { label: t('修改排期') })
        if (!result || result.errors?.length) throw new Error(result?.errors?.[0] || t('保存排期失败。'))
      } else {
        const input = fixedPlatform
          ? { action: platform === 'douyin' ? 'douyinSchedule' : 'schedule', postId: item.taskId, accountId, scheduledAt: scheduled.toISOString() }
          : { action: 'scheduleDesk', itemId: item.id, platform, accountId, scheduledAt: scheduled.toISOString() }
        const result = await publishing.request(input)
        toast(result.message || t('定时发布已保存。'))
      }
      onClose()
    } catch (err) {
      const message = err.message || t('保存排期失败。')
      setError(message)
      toast(message, { error: true, title: t('保存排期失败') })
    } finally { setBusy(false) }
  }
  const cancel = async () => {
    setBusy(true); setError('')
    const ok = await onCancelled(item)
    if (ok) onClose()
    else setError(t('取消失败，请稍后重试。'))
    setBusy(false)
  }
  const publishNow = async () => {
    if (mode !== 'auto') { setMode('auto'); return }
    if (!accountId) { setError(t('请选择发布账号。')); return }
    setBusy(true); setError('')
    try {
      const input = fixedPlatform
        ? { action: 'publishNow', platform, postId: item.taskId, accountId }
        : { action: 'publishDesk', itemId: item.id, platform, accountId }
      const result = await publishing.request(input)
      toast(result.message || t('发布结果待确认。'))
      onClose()
    } catch (err) {
      const message = err.message || t('发布失败。')
      setError(message)
      toast(message, { error: true, title: t('发布失败') })
    } finally { setBusy(false) }
  }
  return <Dialog title={t('设置发布时间')} onClose={close} width={480}>
    <form className="md-form" onSubmit={submit}>
      <p className="md-schedule-subject"><strong>{displayItem(item).title}</strong></p>
      {item.contentEntry || fixedPlatform ? <button type="button" className="md-link-btn" disabled={busy} onClick={()=>{setDesk({view:'content',...(fixedPlatform ? {contentPost:{platform:item.taskPlatform,id:item.taskId}} : {contentEntry:item.id})});onClose()}}>编辑标题与文案</button> : null}
      <div className="md-field-row">
        <label className="md-field"><span>{t('日期')}</span><input type="date" required value={day} onChange={event => setDay(event.target.value)} /></label>
        <label className="md-field"><span>{t('时间')}</span><input type="time" required value={time} onChange={event => setTime(event.target.value)} /></label>
      </div>
      {publishing && !fixedPlatform && !item.sample ? <label className="md-field"><span>{t('发布方式')}</span><select value={mode} onChange={event => setMode(event.target.value)}><option value="plan">{t('仅排期')}</option><option value="auto">{t('到期自动发布')}</option></select></label> : null}
      {mode === 'auto' ? <>
        <label className="md-field"><span>{t('发布平台')}</span><select value={platform} disabled={fixedPlatform} onChange={event => { setPlatform(event.target.value); setAccountId('') }}><option value="xiaohongshu">小红书</option><option value="douyin">抖音</option></select></label>
        <label className="md-field"><span>{t('发布账号')}</span><select required value={accountId} onChange={event => setAccountId(event.target.value)}><option value="">{t('请选择账号')}</option>{accounts.map(account => <option value={account.id} key={account.id}>{account.name}</option>)}</select></label>
        {!accounts.length ? <p className="md-muted">{t('请先在账号页面添加并登录账号。')}</p> : null}
        <p className="md-muted">{existing || fixedPlatform ? t('定时发布使用已有平台草稿。') : t('发布使用当前内容生成的平台草稿；之后修改工作台内容不会改变已安排的草稿。')} {t('到期时请保持 Harness 运行。')}</p>
      </> : <p className="md-muted">{t('仅保存排期，不会自动发布。')}</p>}
      {error ? <p role="alert">{error}</p> : null}
      <div className="md-form-foot">
        {item.scheduledAt ? <button type="button" className="md-btn" disabled={busy} onClick={cancel}>{t('取消排期')}</button> : null}
        {publishing && !item.sample ? <button type="button" className="md-btn" disabled={busy || (mode === 'auto' && !accounts.length)} onClick={publishNow}>{t('立即发布')}</button> : null}
        <span className="md-grow" /><button type="button" className="md-btn" disabled={busy} onClick={close}>{t('取消')}</button><button className="md-btn is-primary" disabled={busy || (mode === 'auto' && !accounts.length)} type="submit">{busy ? t('保存中…') : mode === 'auto' ? t('确认定时发布') : t('保存排期')}</button>
      </div>
    </form>
  </Dialog>
}
