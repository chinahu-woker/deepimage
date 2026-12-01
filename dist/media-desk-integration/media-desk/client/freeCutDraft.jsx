import React from 'react'
import { chatKey } from '../src/project-chat.js'
import { request, setDesk, useDesk } from './desk.js'
import { t } from './i18n.js'
import { FreeCutDeliveryExport } from './freeCutDeliveryExport.jsx'

export function FreeCutDraft({message}) {
  const {id,itemId,threadId,timelineDraft:draft} = message
  const status = useDesk(state=>state.projectChats[chatKey(itemId,threadId)]?.timelineDrafts?.[id])
  const canvas = useDesk(state=>state.activeProjectCanvas)
  const [action,setAction] = React.useState('')
  const [error,setError] = React.useState('')
  const busy = React.useRef(false)
  const phase = draft.status === 'pending' ? status?.status || draft.status : draft.status
  const sameEditor = canvas?.itemId === itemId && canvas?.canvasId === draft.canvasId && Boolean(canvas?.connectionId) &&
    canvas.editor?.editorId === draft.groupId && canvas.editor?.sessionId === draft.sessionId &&
    canvas.editor?.revision?.split('/')[0] === draft.revision.split('/')[0]
  const hasChanged = sameEditor && canvas.editor.revision !== draft.revision
  const attempted = draft.attempted || status?.attempted
  const delivery = draft.edits?.[0]?.op === 'deliveryVariants'
  const heading = t(delivery ? '交付版本预览' : '剪辑改动预览')

  async function act(kind) {
    if (busy.current) return
    busy.current = true
    setAction(kind)
    setError('')
    try {
      const {draft:next} = await request('chat/timeline/action',{itemId,threadId,messageId:id,action:kind,
        ...(sameEditor && {connectionId:canvas.connectionId})})
      if (kind !== 'preview') {
        setDesk(state=>({ state:{ ...state.state,chat:state.state.chat.map(row=>row.id === id ? {...row,timelineDraft:next} : row) } }))
      }
    } catch (failure) { setError(failure.message) }
    finally { busy.current = false; setAction('') }
  }

  return <section className="md-creative-run md-timeline-draft" aria-label={heading} aria-busy={Boolean(action)}>
    <strong>{heading}</strong>
    <ol>{(status?.changes || draft.changes).map((change,index)=><li key={index}>{change}</li>)}</ol>
    {draft.captionPreview?.length > 0 && <details className="md-caption-translation-preview">
      <summary>{t('查看字幕译文示例')}</summary>
      {draft.captionPreview.map(({before,after},index)=><div key={index}>
        <p><span className="md-muted">{t('原字幕')}</span>{' '}{before}</p>
        <p><span className="md-muted">{t('应用后')}</span>{' '}{after}</p>
      </div>)}
    </details>}
    {phase === 'pending' && <>
      {!sameEditor && <p className="md-muted">{t(attempted ? '保存结果待确认，请在 FreeCut 查阅原剪辑稿。' : '预览绑定发起时的剪辑页。切换或重开后，请重新发送指令。')}</p>}
      {hasChanged && !attempted && <p className="md-muted">{t('时间线已变化，请重新发送指令获取预览。')}</p>}
      {hasChanged && attempted && <p className="md-muted">{t('可核对原提交的保存结果。')}</p>}
      <div className="md-creative-run-actions">
        {sameEditor && !hasChanged && !attempted && <button type="button" className="md-btn is-small" disabled={Boolean(action)}
          onClick={()=>act('preview')}>{t(action === 'preview' ? '正在打开播放预览…' : delivery ? '逐版播放预览' : '播放改动预览')}</button>}
        {sameEditor && (!hasChanged || attempted) && <button type="button" className="md-btn is-primary is-small" disabled={Boolean(action)}
          onClick={()=>act('apply')}>{t(action === 'apply' ? '正在保存剪辑…' : hasChanged ? '核对保存结果' : delivery ? '保存为独立序列' : '应用并保存')}</button>}
        {!attempted && <button type="button" className="md-btn is-small" disabled={Boolean(action)} onClick={()=>act('discard')}>{t('取消剪辑预览')}</button>}
      </div>
    </>}
    {phase !== 'pending' && <p role="status" className="md-muted">{t(phase === 'applied'
      ? delivery ? '交付版本已保存，可在 FreeCut 时间线标签中打开和导出。' :
        (status?.changed ?? draft.changed) === false ? '当前剪辑稿无需修改。' : '剪辑改动已保存，可在 FreeCut 撤销。'
      : phase === 'stale' ? '时间线已变化，请重新发送指令获取预览。' : '已取消剪辑预览。')}</p>}
    {phase === 'applied' && delivery && <FreeCutDeliveryExport message={message} />}
    {error && <p role="alert" className="md-msg-error">{error}</p>}
  </section>
}
