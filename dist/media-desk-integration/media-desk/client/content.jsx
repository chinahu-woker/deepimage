// 内容管理：看板和表格是同一份数据的两种看法。
import React from 'react'
import { dispatchOps, openItem, setDesk, toast, useDesk, getDesk, request } from './desk.js'
import { mergeContentEntries } from '../src/content-library-state.js'
import { CoverMedia, Dialog, Empty, Icon, IconButton, Segmented } from './ui.jsx'
import { plural, t, useLang } from './i18n.js'
import { KIND_LABEL, displayItem, fmtWhen, posterOf, relativeDay } from './util.js'
import { usePublicationTasks } from './publish.jsx'
import { ContentEditor } from './content-editor.jsx'
import { ScheduleView } from './schedule.jsx'
import { mergeContent, publicationLabel, CONTENT_STATUSES as STATUSES, CONTENT_STATUS_LABEL as STATUS_LABEL } from './content-data.js'

function itemMediaKind(item) {
  if (item.videoProject?.shots?.length || item.kind === 'video' || item.materials?.some(m => m?.kind === 'video') || item.creativeRuns?.some(r => r?.exports?.length || r?.steps?.some(s => s?.src))) return 'video'
  if (item.creativeAudioProductions?.length || item.materials?.some(m => m?.kind === 'audio')) return 'audio'
  return 'image'
}

function useContentItems(items, mediaFilter = 'all') {
  const query = useDesk(s => s.query).trim().toLowerCase()
  return React.useMemo(() => items.filter((item) => {
    if (mediaFilter !== 'all' && itemMediaKind(item) !== mediaFilter) return false
    if (!query) return true
    return [item.title, item.body, item.source, item.platform, item.platform && t(item.platform), ...(item.tags ?? []), ...(item.publications || []).map(publicationLabel)].some(v => String(v ?? '').toLowerCase().includes(query))
  }), [items, query, mediaFilter])
}

function BoardCard({ item: raw, onOpen, onPost, onRemove, removing, removeUnavailable }) {
  // 有成稿时显示成稿的标题和封面
  const item = displayItem(raw)
  const removeLabel = t('删除《{title}》', { title: item.title })
  const readyVideos = raw.videoProject?.shots?.filter(shot => shot.video?.status === 'ready').length || 0
  const shotCount = raw.videoProject?.shots?.length || 0
  const audioCount = (raw.materials?.filter(m => m?.kind === 'audio').length || 0) + (raw.creativeAudioProductions?.length || 0)
  const imageCount = (raw.materials?.filter(m => m?.kind === 'image').length || 0) + (raw.creativeImageSets?.reduce((sum, s) => sum + (s?.images?.length || 0), 0) || 0)
  return (
    <div className="md-board-entry">
      <div className="md-board-card-shell">
        <button
          type="button"
          className="md-board-card"
          draggable={!raw.platformPost && !raw.publications?.some(post => !['draft', 'failed'].includes(post.status || 'draft'))}
          onDragStart={(event) => {
            event.dataTransfer.setData('text/media-desk-item', item.id)
            event.dataTransfer.effectAllowed = 'move'
          }}
          onClick={(event) => {
            if (raw.platformPost) { onPost(raw.platformPost); return }
            if (raw.contentEntry) { onOpen(raw); return }
            const rect = event.currentTarget.getBoundingClientRect()
            openItem(item.id, { x: rect.left, y: rect.top, w: rect.width, h: rect.height })
          }}
        >
          <CoverMedia item={item} />
          <strong>{item.title}</strong>
          <span className="md-board-meta">
            {raw.sample ? <span>{t('示例数据')}</span> : null}
            {raw.platformPost ? <span>{publicationLabel(raw.platformPost)}</span> : item.platform ? <span>{t(item.platform)}</span> : null}
            {item.scheduledAt && item.status !== 'published' ? <span className="is-time">{relativeDay(item.scheduledAt)}</span> : null}
            {raw.production?.status === 'done' || item.drafts?.article ? <Icon name="pen" size={12} /> : null}
            {item.drafts?.script ? <Icon name="film" size={12} /> : null}
            {readyVideos > 0 ? <span>视频片段 · {readyVideos}</span> : shotCount > 0 ? <span>分镜 · {shotCount}</span> : null}
            {audioCount > 0 ? <span>音频 · {audioCount}</span> : null}
            {!readyVideos && !shotCount && imageCount > 0 ? <span>图片 · {imageCount}</span> : null}
          </span>
        </button>
        <IconButton icon="trash" size={14} label={removeLabel} title={removeUnavailable || removeLabel}
          className="md-board-delete" disabled={Boolean(removing || removeUnavailable)}
          onClick={() => onRemove(raw, item.title)} />
      </div>
      {raw.publications?.length ? <div className="md-platform-links">{raw.publications.map(post => <button type="button" key={`${post.platform}:${post.id}`} onClick={() => onPost(post)}>{publicationLabel(post)}</button>)}</div> : null}
    </div>
  )
}

function Board({ items, onOpen, onPost, publishing, publicationWritable }) {
  const [removing, setRemoving] = React.useState(false)
  const [confirmTarget, setConfirmTarget] = React.useState(null)
  const removeUnavailable = item => {
    if (!item.platformPost) return ''
    if (!publicationWritable) return t('发布记录暂不可编辑。')
    return publishing?.isRemovablePlatformPost(item.platformPost) ? '' : t('请先处理发布任务。')
  }
  const executeRemove = async (item, title) => {
    const post = item.platformPost
    setRemoving(true)
    try {
      if (post) {
        await publishing.removePlatformPost(publishing.form, post.platform, post.id)
        toast(post.status === 'published' ? t('本地发布记录已删除。') : t('草稿已删除。'))
      } else {
        const result=await dispatchOps([{ op: 'delete_item', id: item.id }], { label: t('删除《{title}》', { title }) })
        if(!result || result.errors?.length)return false
      }
      return true
    } catch (error) {
      toast(error.message || t('删除失败，请重试。'), { error: true })
      return false
    } finally {
      setRemoving(false)
    }
  }
  const removeCard = (item, title) => {
    if (removing || removeUnavailable(item)) return
    const post = item.platformPost
    if (post) {
      const message = post.status === 'published' ? t('删除本地发布记录「{title}」？此操作无法撤销。', { title }) : t('删除平台草稿「{title}」？此操作无法撤销。', { title })
      setConfirmTarget({ item, title, message })
      return
    }
    if (item.publications?.length) {
      const base = t('删除工作台内容「{title}」？关联的发布记录将显示为独立卡片。', { title })
      const active = item.publications.some(p => ['scheduled', 'preparing', 'publishing', 'unknown'].includes(p.status))
      setConfirmTarget({ item, title, message: active ? `${base}\n${t('关联的发布任务将继续处理。')}` : base })
      return
    }
    void executeRemove(item, title)
  }
  return (
    <>
    <div className="md-board">
      {STATUSES.map((status) => {
        const rows = items.filter(i => i.status === status)
        return (
          <section
            key={status}
            className="md-board-col"
            aria-label={t(STATUS_LABEL[status])}

          >
            <header>
              <span className={`md-dot status-${status}`} />
              <h3>{t(STATUS_LABEL[status])}</h3>
              <span className="md-muted">{rows.length}</span>
            </header>
            <div className="md-board-list">
              {rows.map(item => <BoardCard key={item.id} item={item} onOpen={onOpen} onPost={onPost}
                onRemove={removeCard} removing={removing} removeUnavailable={removeUnavailable(item)} />)}
            </div>
          </section>
        )
      })}
    </div>
    {confirmTarget ? <Dialog title={t('确认删除')} onClose={() => setConfirmTarget(null)} width={420}>
      <div className="md-form">
        <p style={{ whiteSpace: 'pre-line' }}>{confirmTarget.message}</p>
        <div className="md-form-foot">
          <button type="button" className="md-btn" disabled={removing} onClick={() => setConfirmTarget(null)}>{t('取消')}</button>
          <button type="button" className="md-btn is-danger" disabled={removing} onClick={async () => {
            const target = confirmTarget
            if(await executeRemove(target.item, target.title))setConfirmTarget(null)
          }}>{t('确认删除')}</button>
        </div>
      </div>
    </Dialog> : null}
    </>
  )
}

// label 是中文原文，显示时再翻译
const COLUMNS = [
  { key: 'title', label: '内容', get: i => i.title },
  { key: 'status', label: '状态', get: i => STATUSES.indexOf(i.status) },
  { key: 'platform', label: '平台', get: i => i.platform ?? '' },
  { key: 'scheduledAt', label: '排期', get: i => i.scheduledAt ?? '' },
  { key: 'createdAt', label: '记录于', get: i => i.createdAt },
]

function Table({ items, onOpen, onPost }) {
  const [sort, setSort] = React.useState({ key: 'createdAt', dir: -1 })
  const sorted = React.useMemo(() => {
    const column = COLUMNS.find(c => c.key === sort.key)
    return [...items].sort((a, b) => {
      const x = column.get(a)
      const y = column.get(b)
      return (x > y ? 1 : x < y ? -1 : 0) * sort.dir
    })
  }, [items, sort])
  return (
    <div className="md-table-wrap">
      <table className="md-table">
        <thead>
          <tr>
            {COLUMNS.map(column => (
              <th key={column.key} aria-sort={sort.key === column.key ? (sort.dir > 0 ? 'ascending' : 'descending') : 'none'}>
                <button type="button" onClick={() => setSort(s => ({ key: column.key, dir: s.key === column.key ? -s.dir : 1 }))}>
                  {t(column.label)}
                  {sort.key === column.key ? <Icon name={sort.dir > 0 ? 'send' : 'chevD'} size={11} /> : null}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((item) => {
            const poster = posterOf(item)
            return (
              <tr key={item.id} onClick={() => item.platformPost ? onPost(item.platformPost) : item.contentEntry ? onOpen(item) : openItem(item.id)} tabIndex={0} onKeyDown={(event) => { if (event.key === 'Enter') item.platformPost ? onPost(item.platformPost) : item.contentEntry ? onOpen(item) : openItem(item.id) }}>
                <td className="md-table-title">
                  <span className="md-thumb">{poster ? <img src={poster} alt="" loading="lazy" /> : <span>{item.title.slice(0, 1)}</span>}</span>
                  <span><strong>{item.title}</strong><small>{[item.sample && t('示例数据'), item.parentId && t('分支'), t(KIND_LABEL[item.kind]), item.source].filter(Boolean).join(' · ')}</small></span>
                </td>
                <td><span className={`md-status status-${item.status}`}>{t(STATUS_LABEL[item.status])}</span></td>
                <td>{item.publications?.length ? item.publications.map(post => <button type="button" className="md-link-btn" key={`${post.platform}:${post.id}`} onClick={event => { event.stopPropagation(); onPost(post) }}>{publicationLabel(post)}</button>) : item.platform ? t(item.platform) : '—'}</td>
                <td className="md-nowrap">{item.scheduledAt ? fmtWhen(item.scheduledAt) : '—'}</td>
                <td className="md-nowrap">{relativeDay(item.createdAt)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function ContentBody({ records, PlatformPost, publishing, publicationWritable = false, publicationData }) {
  const mode=useDesk(s=>s.contentMode || 'board')
  const setMode=contentMode=>setDesk({contentMode})
  const [entryId,setEntryId]=React.useState(null)
  const entry=records.find(row=>row.id === entryId && row.contentEntry)
  const [mediaFilter, setMediaFilter] = React.useState('all')
  const [selection, setSelection] = React.useState(null)
  const [pending, setPending] = React.useState({ dirty: false, busy: false })
  const [creating, setCreating] = React.useState(false)
  const requestedPost = useDesk(s => s.contentPost)
  const requestedEntry=useDesk(s=>s.contentEntry)
  React.useEffect(()=>{if(requestedEntry){setEntryId(requestedEntry);setSelection(null);setDesk({contentEntry:null})}},[requestedEntry])
  const items = useContentItems(records, mediaFilter)
  const query = useDesk(s => s.query)
  const counts = STATUSES.map(s => items.filter(i => i.status === s && !(i.parentId && s === 'idea')).length)
  const drafts=items.filter(i=>i.status === 'draft').length
  const openPost = post => { setPending({ dirty: false, busy: false }); setSelection({ platform: post.platform, id: post.id, create: false }) }
  React.useEffect(() => {
    if (!requestedPost) return
    if (!pending.busy && !pending.dirty) openPost(requestedPost)
    else toast(t('当前草稿仍在编辑或处理中，请先完成。'), { error: true })
    setDesk({ contentPost: null })
  }, [requestedPost])
  const closePost = () => {
    if (pending.busy) return
    if (pending.dirty && !window.confirm('当前草稿有未保存的修改，确定返回内容列表吗？')) return
    setSelection(null); setPending({ dirty: false, busy: false })
  }
  return (
    <div className="md-page">
      {selection && PlatformPost ? <div className="md-content-detail">
        <button type="button" className="md-btn" disabled={pending.busy} onClick={closePost}>{t('返回内容')}</button>
        <PlatformPost key={`${selection.platform}:${selection.id}:${selection.create}`} initialPlatform={selection.platform} targetId={selection.id} initialCreate={selection.create} onPendingChange={setPending} />
      </div> : entry ? <ContentEditor key={entry.id} item={entry} publishing={publishing} data={publicationData} onClose={()=>setEntryId(null)} onPost={openPost} /> : <>
      <header className="md-page-head">
        <div><h1>{t('内容发布')}</h1><p className="md-page-sub">{[
          t(plural(items.length, '共 1 条', '共 {n} 条'), { n: items.length }),
          `${drafts} 条草稿`, `${counts[1]} 条已排期`, `${counts[3]} 条已发布`,
        ].join(' · ')}</p></div>
        <span style={{ flex: 1 }} />
        <label className="md-search"><Icon name="search" size={15} /><input value={query} onChange={e => setDesk({ query: e.target.value })} placeholder={t('搜索标题、标签、平台')} aria-label={t('搜索内容')} /></label>
        <Segmented label={t('内容形态')} value={mediaFilter} onChange={setMediaFilter} options={[{ value: 'all', label: t('全部') }, { value: 'video', label: t('视频') }, { value: 'image', label: t('图文') }, { value: 'audio', label: t('音频') }]} />
        <Segmented label={t('显示方式')} value={mode} onChange={setMode} options={[{ value: 'board', label: t('看板') }, { value: 'table', label: t('表格') }, {value:'calendar',label:'发布日历'}]} />
        {PlatformPost ? <button type="button" className="md-btn is-primary" onClick={() => setCreating(true)}>{t('新建发布草稿')}</button> : null}
      </header>
      {mode === 'calendar' ? <ScheduleView visibleContent={items} publishing={publishing} embedded /> : items.length === 0 ? <Empty title={query ? t('没有匹配的内容') : t('还没有内容')} hint={query ? t('换个关键词试试。') : t('在画布选择成品，点击“添加到内容库”，AI 会写好发布文案并保存。')} /> : mode === 'board' ? <Board items={items} onOpen={item=>setEntryId(item.id)} onPost={openPost} publishing={publishing} publicationWritable={publicationWritable} /> : <Table items={items} onOpen={item=>setEntryId(item.id)} onPost={openPost} />}
      {creating ? <Dialog title={t('选择草稿平台')} onClose={() => setCreating(false)} width={420}>
        <div className="md-form"><p>{t('选择要创建草稿的平台。')}</p><div className="md-form-foot"><button type="button" className="md-btn" onClick={() => { setCreating(false); setSelection({ platform: 'xiaohongshu', id: '', create: true }) }}>小红书</button><button type="button" className="md-btn" onClick={() => { setCreating(false); setSelection({ platform: 'douyin', id: '', create: true }) }}>抖音</button></div></div>
      </Dialog> : null}
      </>}
    </div>
  )
}

function ConnectedContent({ publishing, items, PlatformPost }) {
  const data=usePublicationTasks(publishing)
  const {tasks,snapshot}=data
  const records = React.useMemo(() => mergeContent(items, tasks), [items, tasks])
  return <ContentBody records={records} PlatformPost={PlatformPost} publishing={publishing} publicationWritable={snapshot.writable} publicationData={data} />
}

export function ContentView({ publishing, PlatformPost }) {
  useLang()
  const active=useDesk(s=>s.view === 'content' && !s.focusId)
  const [syncError,setSyncError]=React.useState('')
  React.useEffect(()=>{
    if(!active)return
    let stopped=false,timer
    const controller=new AbortController()
    const sync=async()=>{
      const before=getDesk().state?.items || []
      try {
        const {entries}=await request('v2/content',undefined,{signal:controller.signal})
        if(stopped)return
        setDesk(current=>({state:{...current.state,items:mergeContentEntries(current.state.items,before,null,entries)}}))
        setSyncError('')
      } catch(error) {if(!stopped)setSyncError(error.message)}
      if(!stopped)timer=setTimeout(sync,3000)
    }
    void sync()
    return()=>{stopped=true;controller.abort();clearTimeout(timer)}
  },[active])
  const items = useDesk(s => s.state.items)
  return <>{syncError ? <p className="md-library-sync-error" role="status">内容库同步失败：{syncError}，正在重试。</p> : null}{publishing ? <ConnectedContent publishing={publishing} items={items} PlatformPost={PlatformPost} /> : <ContentBody records={mergeContent(items, [])} PlatformPost={PlatformPost} />}</>
}
