import React from 'react'
import { chatKey } from '../src/project-chat.js'
import { request, setDesk, useDesk } from './desk.js'
import { t } from './i18n.js'

const labels = {ready:'已有参考图',queued:'等待生成参考图',submitting:'正在生成参考图',unknown:'结果待核对',blocked:'需要处理'}

export function VisualDraft({message}) {
  const {id,itemId,threadId,creativeRunId,visualDraft:draft} = message
  const key = chatKey(itemId,threadId)
  const activity = useDesk(state=>state.projectChats[key])
  const canvas = useDesk(state=>state.activeProjectCanvas)
  const [busy,setBusy] = React.useState(false)
  const [error,setError] = React.useState('')
  const submitting = React.useRef(false)
  const run = activity?.runs?.find(row=>row.id === creativeRunId)
  const status = draft.status === 'submitted' ? draft.status : activity?.visualDrafts?.[id] || draft.status
  const count = draft.rows.filter(row=>row.recipeId).length
  const sameCanvas = canvas?.itemId === itemId && (!draft.canvasId || draft.canvasId === canvas.canvasId)

  async function confirm() {
    if (submitting.current || !run || !sameCanvas) return
    submitting.current = true
    setBusy(true)
    setError('')
    try {
      const {run:updated} = await request('chat/runs/action',{itemId,threadId,runId:creativeRunId,messageId:id,version:run.version,
        action:'confirmVisualDraft',canvasId:canvas.canvasId})
      setDesk(state=>{
        const current = state.projectChats[key]
        if (!current) return {}
        return {projectChats:{...state.projectChats,[key]:{...current,
          runs:current.runs?.map(row=>row.id === updated.id && row.version <= updated.version ? updated : row),
          visualDrafts:{...current.visualDrafts,[id]:'submitted'},
        }}}
      })
    } catch (failure) { setError(failure.message) }
    finally { submitting.current = false; setBusy(false) }
  }

  return <section className="md-creative-run md-timeline-draft" aria-label={t('参考图预览')} aria-busy={busy}>
    <ol>{draft.rows.map(row=><li key={row.key}>
      <strong>{row.name}</strong>
      <p>{row.description}</p>
      <p className="md-muted">{row.recipeId ? [row.model,row.size,t('暂无费用估算')].filter(Boolean).join(' · ')
        : t(labels[row.status])}{row.error ? ' · ' + row.error : ''}</p>
    </li>)}</ol>
    {status === 'submitted' ? <p role="status" className="md-muted">{t('参考图任务已提交，可在原分镜草案查看进度。')}</p>
      : count > 0 && (!sameCanvas ? <p className="md-muted">{t('请回到参考图预览所在的画布。')}</p>
        : run && (run.stage !== 'plan' || run.status === 'stopped') ? <p className="md-muted">{t('分镜草案已更新，请重新查看参考图预览。')}</p>
          : <div className="md-creative-run-actions">
            <button type="button" className="md-btn is-primary is-small" disabled={busy || !run}
              onClick={confirm}>{t('确认生成 {n} 张参考图',{n:count})}</button>
          </div>)}
    {error && status !== 'submitted' && <p role="alert" className="md-msg-error">{error}</p>}
  </section>
}
