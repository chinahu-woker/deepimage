import React from 'react'
import { getDesk, loadDesk, openProjectChat, request } from './desk.js'
import { t } from './i18n.js'
import { MaterialThumbnail } from './mention-editor.jsx'
import { Dialog } from './ui.jsx'

const filters = [['','全部成果'],['video','视频成片'],['image','图片'],['audio','音频成品'],['archive','交付包'],['handoff','剪辑工程']]
const names = {video:'视频成片',image:'图片',audio:'音频成品',campaign:'品牌交付包',batch:'批次交付包',mixed:'视频与组图交付包',variants:'多画幅交付包',handoff:'剪辑工程'}
const downloads = {image:'下载图片',audio:'下载音频',video:'下载成片'}

function recordDetails(row) {
  const label = row.poster ? '宣传海报' : row.partial ? '部分交付包' : row.format === 'freecut' ? 'FreeCut 工程' : row.format === 'otioz' ? 'OTIOZ 剪辑工程' : names[row.kind]
  const recorded = row.at > 0 ? new Date(row.at).toLocaleString() : ''
  return [row.collection || t(label),row.project,row.sequence,row.version && `V${row.version}`,row.width && row.height && `${row.width} × ${row.height}`,
    row.exportRange === 'marked' && t('标记区间'),row.duration > 0 && t('{n} 秒',{n:Math.round(row.duration * 10) / 10}),
    row.videos && t(row.kind === 'variants' ? '{n} 个画幅版本' : '{n} 条成片',{n:row.videos}),
    row.images && t('{n} 张图片',{n:row.images}),recorded].filter(Boolean).join(' · ')
}

export function ProjectDeliveries({itemId,onClose,beforeNavigate}) {
  const [items,setItems] = React.useState(null)
  const [query,setQuery] = React.useState('')
  const [kind,setKind] = React.useState('')
  const [refresh,setRefresh] = React.useState(0)
  const [loading,setLoading] = React.useState(true)
  const [error,setError] = React.useState('')
  const [navigating,setNavigating] = React.useState(false)
  const mounted = React.useRef(false)
  const opening = React.useRef(false)
  React.useEffect(()=>{ mounted.current = true; return ()=>{ mounted.current = false } },[])
  React.useEffect(()=>{
    let active = true
    setLoading(true)
    setError('')
    request('project/deliveries?id=' + encodeURIComponent(itemId)).then(result=>{
      if (active) setItems(result.items)
    }).catch(failure=>{ if (active) setError(failure.message) })
      .finally(()=>{ if (active) setLoading(false) })
    return ()=>{ active = false }
  },[itemId,refresh])
  const search = query.trim().normalize('NFKC').toLowerCase()
  const shown = (items || []).filter(row=>(!kind || row.kind === kind || kind === 'archive' && ['batch','campaign','mixed','variants'].includes(row.kind) ||
      kind === 'archive' && row.kind === 'video' && (row.archive || row.archiveUnavailable)) &&
    (!search || `${row.title} ${recordDetails(row)}`.normalize('NFKC').toLowerCase().includes(search)))

  async function openOrigin(destination) {
    if (opening.current) return
    opening.current = true
    setNavigating(true)
    setError('')
    try {
      const original = ()=>getDesk().state?.items.find(item=>item.id === destination.itemId)
      const hasThread = item=>destination.threadId === 'main' || item?.chatThreads?.some(row=>row.id === destination.threadId)
      if (!original() || !hasThread(original())) await loadDesk()
      if (!mounted.current || getDesk().focusId !== itemId) return
      if (original() && !hasThread(original())) {setError(t('原任务所在对话暂不可用。')); return}
      await beforeNavigate?.(destination)
      if (!mounted.current || getDesk().focusId !== itemId) return
      if (openProjectChat(destination.itemId,destination.threadId,destination)) onClose(false)
      else setError(t('原任务所在项目暂不可用。'))
    } catch (failure) {
      if (mounted.current) setError(failure.message)
    } finally {
      opening.current = false
      if (mounted.current) setNavigating(false)
    }
  }

  return <Dialog title={t('交付记录')} onClose={onClose} width={700} sectioned>
    <div className="md-delivery-filters">
      <input type="search" aria-label={t('搜索交付记录')} placeholder={t('搜索交付记录')} value={query} onChange={event=>setQuery(event.target.value)} />
      <select aria-label={t('成果类型')} value={kind} onChange={event=>setKind(event.target.value)}>
        {filters.map(([value,label])=><option key={value} value={value}>{t(label)}</option>)}
      </select>
      <button className="md-btn is-small" type="button" disabled={loading} onClick={()=>setRefresh(value=>value + 1)}>{t('刷新')}</button>
    </div>
    <div className="md-delivery-results" aria-busy={loading}>
      {loading && <p className="md-muted" role="status">{t('正在读取交付记录…')}</p>}
      {error && <p className="md-msg-error" role="alert">{error}</p>}
      {!loading && !error && !shown.length && <p className="md-muted" role="status">{t(items?.length ? '没有符合条件的交付记录。' : '该项目暂无可查看的交付成果。')}</p>}
      <ul>{shown.map(row=><li key={row.id}>
        <div className="md-delivery-identity">
          {row.kind === 'image' && <MaterialThumbnail row={row} />}
          <div className="md-delivery-summary">
            <strong>{row.title}</strong>
            <small className="md-muted">{recordDetails(row)}</small>
            {row.status === 'warning' && <small className="md-muted">{t('文件检查有提示')}</small>}
            {row.status === 'unavailable' && <small className="md-msg-error">{t('交付文件暂不可读取。')}</small>}
            {row.archiveUnavailable && <small className="md-msg-error">{t('交付包暂不可读取。')}</small>}
          </div>
        </div>
        <div className="md-creative-run-actions">
          {row.media && <a className="md-btn is-small" href={row.media} download>{t(downloads[row.kind])}</a>}
          {row.subtitle && <a className="md-btn is-small" href={row.subtitle} download>{t('下载 SRT 字幕')}</a>}
          {row.archive && <a className="md-btn is-small" href={row.archive} download>{t(row.kind === 'handoff' ? '下载剪辑工程' : '下载交付包')}</a>}
          {row.origin && <button className="md-btn is-small" type="button" disabled={navigating} onClick={()=>openOrigin(row.origin)}>{t('查看原任务')}</button>}
        </div>
      </li>)}</ul>
    </div>
  </Dialog>
}
