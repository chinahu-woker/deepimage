import React from 'react'
import {getDesk,request} from './desk.js'
import {t} from './i18n.js'

export function briefDeliveryHref({itemId,threadId,batchId,canvasId,packageKey}) {
  return '/media-desk/chat/creative-batch/delivery-package?' + new URLSearchParams({
    itemId,threadId:threadId || 'main',batchId,packageKey,...(canvasId && {canvasId}),
  })
}

export function briefExportLabel({version,sequence,width,height,duration,warning,hasSubtitles,exportRange}) {
  return [sequence,`V${version}`,width && height && `${width} × ${height}`,
    duration && t('{n} 秒',{n:duration}),exportRange === 'marked' && t('标记区间'),hasSubtitles && 'SRT',
    warning && t('文件检查有提示')].filter(Boolean).join(' · ')
}

export function BriefDeliveryLink({itemId,threadId,batchId,canvasId,packageKey,videos = [],partial}) {
  return <div className="md-creative-run-actions">
    <a className="md-btn is-small" download href={briefDeliveryHref({itemId,threadId,batchId,canvasId,packageKey})}>
      {t(partial ? '下载部分成片交付包 · {n} 条' : '下载成片交付包 · {n} 条',{n:videos.length})}
    </a>
    <span className="md-muted">{videos.map(video=>`${video.title} ${briefExportLabel(video)}`).join('、')}</span>
  </div>
}

export function CreativeBriefDelivery({itemId,threadId,batchId,delivery}) {
  const [picked,setPicked] = React.useState({})
  const [pending,setPending] = React.useState(false)
  const [error,setError] = React.useState('')
  const [receipt,setReceipt] = React.useState(null)
  const submitting = React.useRef(false)
  const selections = delivery.exports.flatMap(row=>{
    const file = row.files.find(file=>file.selection === picked[row.id])
    return file ? [{directionId:row.id,exportId:file.id,selection:file.selection}] : []
  })
  const stale = Object.keys(picked).length !== selections.length
  const latest = receipt || delivery.packages.at(-1)
  const history = delivery.packages.filter(row=>row.key !== latest?.key).reverse()

  async function pack(event) {
    event.preventDefault()
    if (submitting.current || !selections.length || stale) return
    submitting.current = true
    setPending(true)
    setError('')
    const canvas = getDesk().activeProjectCanvas
    const canvasId = canvas?.itemId === itemId ? canvas.canvasId : undefined
    try {
      const result = await request('chat/creative-batch/deliver',{itemId,threadId,batchId,canvasId,selections})
      setReceipt(result.package)
    } catch (failure) {
      setError(failure.message)
    } finally {
      submitting.current = false
      setPending(false)
    }
  }

  return <details className="md-creative-run-delivery">
    <summary>{t('成片交付')}{delivery.exports.length > 0 && ` · ${t('{n} 条方案可交付',{n:delivery.exports.length})}`}</summary>
    {!delivery.exports.length && !latest && <p className="md-muted">{t('导出文件通过检查后即可交付。')}</p>}
    {(delivery.exports.length > 0 || stale) && <form onSubmit={pack}>
      <ol className="md-creative-run-shots">
        {delivery.exports.map(row=><li key={row.id}>
          <label className="md-creative-run-model">
            <strong>{row.title}</strong>{' '}
            <select aria-label={t('选择《{title}》的交付版本',{title:row.title})} value={picked[row.id] || ''} disabled={pending}
              onChange={event=>{
                const next = event.target.value
                setError('')
                setPicked(current=>{
                  const updated = {...current}
                  if (next) updated[row.id] = next
                  else delete updated[row.id]
                  return updated
                })
              }}>
              <option value="">{t('不加入交付包')}</option>
            {row.files.map(file=><option key={file.selection} value={file.selection}>{briefExportLabel(file)}</option>)}
            </select>
          </label>
        </li>)}
      </ol>
      {stale && <p className="md-msg-error" role="alert">{t('导出版本已更新，请重新选择。')}</p>}
      <div className="md-creative-run-actions">
        {stale && <button type="button" className="md-btn is-small" disabled={pending}
          onClick={()=>setPicked(Object.fromEntries(selections.map(row=>[row.directionId,row.selection])))}>
          {t('移除失效版本')}
        </button>}
        <button type="submit" className="md-btn is-small" disabled={pending || !selections.length || stale}>
          {pending ? t('正在检查并打包成片…') : t('打包所选成片 · {n} 条',{n:selections.length})}
        </button>
      </div>
    </form>}
    {error && <p className="md-msg-error" role="alert">{error}</p>}
    {latest && <BriefDeliveryLink {...{itemId,threadId,batchId}} canvasId={delivery.canvasId} packageKey={latest.key} videos={latest.videos} />}
    {!!history.length && <details>
      <summary>{t('历史交付包 · {n} 份',{n:history.length})}</summary>
      <ol className="md-creative-run-shots">
        {history.map(row=><li key={row.key}>
          <BriefDeliveryLink {...{itemId,threadId,batchId}} canvasId={delivery.canvasId} packageKey={row.key} videos={row.videos} />
        </li>)}
      </ol>
    </details>}
  </details>
}
