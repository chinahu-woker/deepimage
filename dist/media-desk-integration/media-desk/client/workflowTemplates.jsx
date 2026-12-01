import React from 'react'
import { getDesk, request, useDesk } from './desk.js'
import { t } from './i18n.js'

export function WorkflowTemplates({itemId,onApplied}) {
  const active=useDesk(s=>s.activeProjectCanvas)
  const [open,setOpen]=React.useState(false)
  const [templates,setTemplates]=React.useState(null)
  const [reading,setReading]=React.useState(false)
  const [listError,setListError]=React.useState('')
  const [name,setName]=React.useState('')
  const [pending,setPending]=React.useState('')
  const [feedback,setFeedback]=React.useState(null)
  const [reload,retry]=React.useReducer(n=>n+1,0)
  const writing=React.useRef(false)
  const listRevision=React.useRef(0)

  React.useEffect(()=>{
    if (!open) return
    let current=true
    const revision=++listRevision.current
    const applicable=()=>current && revision === listRevision.current
    setReading(true)
    setListError('')
    request('workflows/templates').then(result=>{if (applicable()) setTemplates(result.templates)})
      .catch(error=>{if (applicable()) setListError(error.message)})
      .finally(()=>{if (applicable()) setReading(false)})
    return ()=>{current=false}
  },[open,reload,itemId])

  async function act(template) {
    if (writing.current) return
    const canvas=getDesk().activeProjectCanvas
    if (canvas?.itemId !== itemId || !canvas.connectionId || !canvas.canvasId) {
      setFeedback({error:'请先打开当前项目的画布。'})
      return
    }
    const {canvasId,connectionId,selectedNodeIds}=canvas
    writing.current=true
    setPending(template?.id || 'save')
    setFeedback(null)
    const key=template && 'deepoperation:workflow-template:' + JSON.stringify([itemId,canvasId,template.id])
    let requestId
    try {
      if (!template) {
        const result=await request('workflows/templates/save',{itemId,canvasId,connectionId,selectedNodeIds,name:name.trim()})
        listRevision.current++
        setTemplates(previous=>[result.template,...(previous || []).filter(row=>row.id !== result.template.id)])
        retry()
        setName('')
        setFeedback({text:t('已保存模板「{name}」。',{name:result.template.name})})
        return
      }
      try { requestId=sessionStorage.getItem(key) } catch {}
      requestId ||= crypto.randomUUID()
      try { sessionStorage.setItem(key,requestId) } catch {}
      const result=await request('workflows/templates/apply',{itemId,canvasId,connectionId,templateId:template.id,requestId})
      try { sessionStorage.removeItem(key) } catch {}
      const now=getDesk().activeProjectCanvas
      if (now?.itemId === itemId && now.canvasId === canvasId && now.connectionId === connectionId) onApplied?.(result)
      setFeedback({text:t('已载入模板「{name}」。',{name:template.name})})
    } catch (error) {
      if (key && error.status && error.status < 500 && !/未确认|待核对/.test(error.message)) {
        try { sessionStorage.removeItem(key) } catch {}
      }
      setFeedback({error:error.message})
    } finally {
      writing.current=false
      setPending('')
    }
  }

  const bound=active?.itemId === itemId && active.connectionId && active.canvasId
  return <details className="md-workflow-templates" open={open} onToggle={event=>{
    const expanded=event.currentTarget.open
    if (pending && !expanded) { event.currentTarget.open=true;return }
    setOpen(expanded)
  }}>
    <summary>{t('我的工作流模板')}</summary>
    {open && <>
      <form className="md-workflow-template-save" onSubmit={event=>{event.preventDefault();void act(null)}}>
        <input aria-label={t('模板名称')} placeholder={t('模板名称')} maxLength={80} value={name}
          disabled={pending === 'save'} onChange={event=>setName(event.target.value)} />
        <button type="submit" className="md-btn is-small" disabled={!bound || !active.selectedNodeIds?.length || !name.trim() || Boolean(pending)}>
          {t(pending === 'save' ? '正在保存模板…' : '保存所选工作流')}
        </button>
      </form>
      {!pending && bound && !active.selectedNodeIds?.length && <small>{t('选中 ComfyUI 节点或分组后可以保存。')}</small>}
      {listError && <p role="alert">{listError} <button type="button" className="md-btn is-small" onClick={retry}>{t('重试')}</button></p>}
      {reading && <p role="status">{t('正在读取模板…')}</p>}
      {!reading && !listError && templates?.length === 0 && <p>{t('还没有保存的模板。')}</p>}
      {feedback && <p role={feedback.error ? 'alert' : 'status'}>{feedback.error || feedback.text}</p>}
      {templates?.map(template=><div className="md-workflow-result" key={template.id}>
        <strong>{template.name}</strong>
        <small>{t('{n} 个工作流',{n:template.workflowCount})}
          {template.inputCount > 0 && ' · ' + t('{n} 个待填素材节点',{n:template.inputCount})}</small>
        <button type="button" className="md-btn is-small" disabled={!bound || Boolean(pending)}
          aria-label={t('载入模板 {name}',{name:template.name})} onClick={()=>void act(template)}>
          {t(pending === template.id ? '正在载入模板…' : '载入画布')}
        </button>
      </div>)}
    </>}
  </details>
}
