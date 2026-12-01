import React from 'react'
import { chatKey } from '../src/project-chat.js'
import { getDesk, request, setDesk } from './desk.js'
import { t } from './i18n.js'
import { CreativeAudioCheck } from './creativeAudioCheck.jsx'

const score = {passed:'文件检查通过',warning:'文件检查有提示',blocked:'需修复文件',unavailable:'文件暂不可检查'}
const verdict = {match:'画面符合分镜',review:'画面有修正建议',insufficient:'画面证据不足'}
const statuses = {queued:'等待审核',checking:'审核中',done:'审核完成',failed:'审核未完成',interrupted:'审核结果待核对'}
const shotKey = (directionId,shot) => JSON.stringify([directionId,shot.number,shot.versionId])

export function CreativeBriefQuality({itemId,threadId,batchId,projects,repairPending}) {
  const [picked,setPicked] = React.useState([])
  const [busy,setBusy] = React.useState('')
  const [error,setError] = React.useState('')
  const lock = React.useRef(false)
  const requests = React.useRef(new Map())
  const key = chatKey(itemId,threadId)
  const all = projects.flatMap(project=>project.shots.map(shot=>({...shot,directionId:project.id,auditLocked:project.auditLocked,key:shotKey(project.id,shot)})))
  const selected = all.filter(shot=>picked.includes(shot.key))
  const stale = picked.length !== selected.length
  const inProgress = all.filter(shot=>shot.pending).length
  const canCheck = !busy && !stale && selected.length > 0 && selected.every(shot=>!shot.pending && !shot.auditLocked)
  const canReview = canCheck && selected.every(shot=>!shot.uncertain && shot.file?.status !== 'blocked')

  async function submit(action,params) {
    if (lock.current) return
    lock.current = true
    setBusy(action === 'repair' ? params.token : params.mode)
    setError('')
    const canvas = getDesk().activeProjectCanvas
    const canvasId = canvas?.itemId === itemId ? canvas.canvasId : undefined
    const scope = {itemId,threadId,batchId,canvasId,action,...params}
    const storageKey = 'media-desk/quality/' + JSON.stringify(scope)
    if (action === 'check') {
      let id = requests.current.get(storageKey)
      try { id ||= sessionStorage.getItem(storageKey) } catch {}
      scope.requestId = id || crypto.randomUUID()
      requests.current.set(storageKey,scope.requestId)
      try { sessionStorage.setItem(storageKey,scope.requestId) } catch {}
    }
    try {
      const {batch} = await request('chat/creative-batch/quality',scope)
      setDesk(current=>({projectChats:{...current.projectChats,[key]:{...current.projectChats[key],
        creativeBriefBatches:{...current.projectChats[key]?.creativeBriefBatches,[batchId]:batch}}}}))
      if (action === 'check') {
        requests.current.delete(storageKey)
        try { sessionStorage.removeItem(storageKey) } catch {}
        setPicked([])
      } else {
        requestAnimationFrame(()=>document.getElementById('creative-batch-followup-' + batchId)?.scrollIntoView({block:'nearest'}))
      }
    } catch (failure) {
      setError(failure.message)
    } finally {
      lock.current = false
      setBusy('')
    }
  }

  function check(mode) {
    if (mode === 'frames' ? !canReview : !canCheck) return
    const shots = selected.map(({directionId,number,versionId})=>({directionId,number,versionId}))
    void submit('check',{mode,shots})
  }

  return <details className="md-creative-run-delivery">
    <summary>{t('镜头审核')} · {t('文件检查 {count}/{total}',{count:all.filter(shot=>score[shot.file?.status] && shot.file.status !== 'unavailable').length,total:all.length})}
      {inProgress > 0 && ' · ' + t('{n} 镜审核中',{n:inProgress})}</summary>
    <ul className="md-creative-run-shots">
      {projects.map(project=><li key={project.id}>
        <strong>{project.title}</strong>
        {project.auditLocked && <p className="md-muted">{t('关闭或确认重做预览后可审核此方案。')}</p>}
        <ul className="md-creative-run-shots">
          {project.shots.map(shot=>{
            const shotId = shotKey(project.id,shot)
            const technical = shot.repairs.find(option=>option.kind === 'technical')
            const status = shot.audit?.status === 'done' ? score[shot.file?.status] || statuses.done
              : statuses[shot.audit?.status] || score[shot.file?.status] || '待检查'
            const revise = option=>submit('repair',{directionId:project.id,number:shot.number,versionId:shot.versionId,token:option.token})
            return <li key={shotId}>
              <div className="md-creative-run-head">
                <label><input type="checkbox" disabled={Boolean(busy) || (shot.pending || project.auditLocked) && !picked.includes(shotId)} checked={picked.includes(shotId)}
                  aria-label={t('选择《{name}》第 {n} 镜 V{version}',{name:project.title,n:shot.number,version:shot.version})}
                  onChange={event=>setPicked(current=>event.target.checked ? [...current,shotId] : current.filter(id=>id !== shotId))} />
                  {' '}{t('第 {n} 镜',{n:shot.number})} · V{shot.version}</label>
                <span role="status">{t(status)}</span>
              </div>
              {shot.pending && shot.audit?.model && <p className="md-muted">{shot.audit.model}</p>}
              {shot.audit?.error && <p className="md-msg-error">{shot.audit.error}</p>}
              {shot.uncertain && shot.audit?.status !== 'interrupted' && <p className="md-muted">{t('审核结果待核对')}</p>}
              <CreativeAudioCheck audio={shot.file?.audio} />
              {shot.file?.issues?.map((issue,index)=><p key={index}>{issue}</p>)}
              {technical && <button type="button" className="md-btn is-small" disabled={Boolean(busy) || repairPending}
                onClick={()=>revise(technical)}>{t('按审核规格重做')}</button>}
              {verdict[shot.visual?.verdict] && <p className="md-muted">
                {[t(verdict[shot.visual.verdict]),shot.visual.model].filter(Boolean).join(' · ')}</p>}
              {shot.visual?.notes?.map((note,index)=>{
                const option = shot.repairs.find(row=>row.kind === 'visual' && row.noteIndex === index)
                return <div key={index}>
                  <p>{[t('{n} 秒',{n:note.at}),note.observation].filter(Boolean).join(' · ')}</p>
                  {note.suggestion && <p className="md-muted">{note.suggestion}</p>}
                  {option && <button type="button" className="md-btn is-small" disabled={Boolean(busy) || repairPending}
                    onClick={()=>revise(option)}>{t('按这条建议重做')}</button>}
                </div>
              })}
            </li>
          })}
        </ul>
      </li>)}
    </ul>
    {stale && <p className="md-msg-error" role="alert">{t('所选成片版本已变化，请重新选择。')}</p>}
    <div className="md-creative-run-actions">
      {stale && <button type="button" className="md-btn is-small" disabled={Boolean(busy)}
        onClick={()=>setPicked(selected.map(row=>row.key))}>{t('移除失效版本')}</button>}
      <button type="button" className="md-btn is-small" disabled={!canCheck} onClick={()=>check('files')}>
        {t(busy === 'files' ? '正在提交文件检查…' : '检查所选镜头文件')}</button>
      <button type="button" className="md-btn is-small" disabled={!canReview} onClick={()=>check('frames')}>
        {t(busy === 'frames' ? '正在提交模型复核…' : '用模型复核所选画面')}</button>
    </div>
    <p className="md-muted">{t('模型复核会发送每镜最多三张截图，费用按模型实际用量结算。')}</p>
    {error && <p className="md-msg-error" role="alert">{error}</p>}
  </details>
}
