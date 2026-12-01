import React from 'react'
import { request, setDesk, useDesk } from './desk.js'
import { t } from './i18n.js'
import { chatKey } from '../src/project-chat.js'

const labels = {draft:'待确认',submitting:'正在修改图片',ready:'可对照结果',applied:'已保存到原节点',failed:'图片修改失败',
  unknown:'提交结果待核对',closed:'已结束本地追踪'}

export function CanvasPhotoEdit({message}) {
  const {id,itemId,threadId,canvasPhotoEdit:edit} = message
  const key = chatKey(itemId,threadId)
  const current = useDesk(state=>state.projectChats[key]?.canvasPhotoEdits?.[id]) || edit
  const canvas = useDesk(state=>state.activeProjectCanvas)
  const onOriginal = canvas?.itemId === itemId && canvas.canvasId === edit.canvasId && canvas.connectionId && !canvas.editor
  const pending = React.useRef(false)
  const [action,setAction] = React.useState('')
  const [error,setError] = React.useState('')
  const [finishTracking,setFinishTracking] = React.useState(false)

  async function act(name) {
    if (pending.current) return
    pending.current = true
    setAction(name)
    setError('')
    try {
      const update = await request('chat/canvas/photo-edit',{itemId,threadId,messageId:id,editId:edit.id,canvasId:edit.canvasId,
        action:name,...(onOriginal && {connectionId:canvas.connectionId})})
      setDesk(state=>{
        const activity = state.projectChats[key] || {}
        return {projectChats:{...state.projectChats,[key]:{...activity,canvasPhotoEdits:{...activity.canvasPhotoEdits,[id]:update}}}}
      })
    } catch (cause) { setError(cause.message) }
    finally { pending.current = false; setAction('') }
  }

  return <section className="md-creative-run md-canvas-photo-edit" aria-label={t('图片修改')} aria-busy={Boolean(action)}>
    <div className="md-creative-run-head"><strong>{t('图片修改')} · {edit.title}</strong>
      <span role="status">{t(labels[current.status] || '待确认')}</span></div>
    <p className="md-muted">{edit.expectedImage.model} · {edit.ratio} · {edit.expectedImage.size}</p>
    <div className="md-photo-comparison">
      <figure><img src={edit.source.src} alt={t('原图')} loading="lazy"/><figcaption>{t('原图')}</figcaption></figure>
      {current.result && <figure><img src={current.result} alt={t('修改后图片')} loading="lazy"/><figcaption>{t('修改后')}</figcaption></figure>}
    </div>
    {current.status === 'draft' && <>
      <p className="md-muted">{t('确认后将原图发到选定的图片线路生成 1 张，费用由该线路结算。')}</p>
      <button type="button" className="md-btn is-primary is-small" disabled={Boolean(action)} onClick={()=>act('confirm')}>{t('确认生成修改图')}</button>
    </>}
    {current.status === 'ready' && (onOriginal
      ? <button type="button" className="md-btn is-primary is-small" disabled={Boolean(action)} onClick={()=>act('apply')}>{t('应用到原节点')}</button>
      : <p className="md-muted">{t('回到原画布即可应用修改。')}</p>)}
    {current.status === 'unknown' && <>
      <p className="md-muted">{t('请在中转站核对这次请求。复查只读取原结果。')}</p>
      <div className="md-creative-run-actions">
        <button type="button" className="md-btn is-small" disabled={Boolean(action)} onClick={()=>act('recheck')}>{t('复查本地结果')}</button>
        <button type="button" className="md-btn is-small" disabled={Boolean(action)} onClick={()=>finishTracking ? act('dismiss') : setFinishTracking(true)}>
          {t(finishTracking ? '已核对，结束本地追踪' : '结束追踪')}</button>
      </div>
    </>}
    {(error || current.error) && <p role="alert" className="md-msg-error">{error || current.error}</p>}
  </section>
}
