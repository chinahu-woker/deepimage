// 排期：发布排期和灵感日历是同一张日历。每天一张灵感邮票，发布的内容从右边拖上来。
import React from 'react'
import { dispatchOps, openItem, setDesk, useDesk } from './desk.js'
import { lang, t, useLang } from './i18n.js'
import { Stamp, useDayMap } from './stamps.jsx'
import { IconButton } from './ui.jsx'
import { ScheduleDialog, unschedulePublication, usePublicationTasks } from './publish.jsx'
import { STATUS_LABEL, computeStreak, dayKey, displayItem, fmtDate, fmtTime, posterOf, relativeDay, unit } from './util.js'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
// 中文原文，显示时再翻译
const WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
const TYPE = 'text/media-desk-item'

function startDrag(event, id) {
  event.dataTransfer.setData(TYPE, id)
  event.dataTransfer.effectAllowed = 'move'
}

function Thumb({ item }) {
  const shown = displayItem(item)
  const poster = posterOf(shown)
  return <span className="md-cal-thumb">{poster ? <img src={poster} alt="" draggable={false} loading="lazy" /> : null}</span>
}

function Chip({ item, onArrange }) {
  const shown = displayItem(item)
  const needsReview = ['unknown', 'preparing', 'publishing'].includes(item.taskState)
  return (
    <button type="button" className={`md-cal-chip status-${item.status}`} draggable={item.status !== 'published' && !needsReview} title={`${fmtTime(item.scheduledAt)} ${shown.title}`} onDragStart={event => { if (item.status !== 'published' && !needsReview) startDrag(event, item.id) }} onClick={() => needsReview ? setDesk({ view: 'content', contentPost: { platform: item.taskPlatform, id: item.taskId } }) : onArrange(item, new Date(item.scheduledAt))}>
      <Thumb item={item} />
      <span className="md-cal-chip-text"><time>{fmtTime(item.scheduledAt)}{item.status === 'published' ? ' · 已发布' : needsReview ? ' · 待确认' : item.publication ? ` · 自动 ${item.platform}` : ''}</time><span>{shown.title}</span></span>
    </button>
  )
}

function Calendar({ items, onArrange }) {
  const [cursor, setCursor] = React.useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [over, setOver] = React.useState(null)
  const days = useDayMap()
  const y = cursor.getFullYear()
  const m = cursor.getMonth()
  const first = new Date(y, m, 1).getDay()
  const cells = []
  for (let i = 0; i < 42; i += 1) cells.push(new Date(y, m, i - first + 1))
  // 2 月 1 日正好是周日时只需要 4 行，多数月份 5 行，少数 6 行
  const rows = cells[28].getMonth() !== m ? cells.slice(0, 28) : cells[35].getMonth() === m ? cells : cells.slice(0, 35)
  const byDay = React.useMemo(() => {
    const map = new Map()
    for (const item of items) {
      if (!item.scheduledAt || item.parentId) continue
      const key = dayKey(item.scheduledAt)
      if (!map.has(key)) map.set(key, [])
      map.get(key).push(item)
    }
    for (const list of map.values()) list.sort((a, b) => Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt))
    return map
  }, [items])
  const today = dayKey(new Date())
  const prefix = `${y}-${String(m + 1).padStart(2, '0')}`
  const monthIdeas = [...days.entries()].filter(([key]) => key.startsWith(prefix)).reduce((sum, [, list]) => sum + list.length, 0)
  const monthPosts = [...byDay.keys()].filter(key => key.startsWith(prefix)).reduce((sum, key) => sum + byDay.get(key).length, 0)
  const streak = computeStreak(items)
  return (
    <section className="md-tile md-cal-tile">
      <header className="md-cal-head">
        <div className="md-cal-num">{String(m + 1).padStart(2, '0')}</div>
        <div className="md-cal-month"><span>{y}</span><em>{MONTHS[m]}</em></div>
        <dl className="md-cal-stats">
          <div><dt>{t('连续记录')}</dt><dd>{streak}<small>{unit(streak, '天')}</small></dd></div>
          <div><dt>{t('本月灵感')}</dt><dd>{monthIdeas}<small>{t('条')}</small></dd></div>
          <div><dt>{t('本月发布')}</dt><dd>{monthPosts}<small>{t('条')}</small></dd></div>
        </dl>
        <span className="md-grow" />
        <IconButton icon="chevL" label={t('上个月')} onClick={() => setCursor(new Date(y, m - 1, 1))} />
        <button type="button" className="md-pill is-small" onClick={() => setCursor(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>{t('今天')}</button>
        <IconButton icon="chevR" label={t('下个月')} onClick={() => setCursor(new Date(y, m + 1, 1))} />
      </header>
      <div className="md-cal-weeks">{WEEK.map(w => <span key={w}>{t(w)}</span>)}</div>
      <div className="md-cal-grid" role="grid" style={{ '--rows': rows.length / 7 }}>
        {rows.map((date) => {
          const key = dayKey(date)
          const posts = byDay.get(key) ?? []
          const ideas = days.get(key)
          const isToday = key === today
          return (
            <div
              key={key}
              role="gridcell"
              className={`md-cal-cell ${date.getMonth() !== m ? 'is-outside' : ''} ${isToday ? 'is-today' : ''} ${over === key ? 'is-over' : ''}`}
              onDragOver={(event) => { event.preventDefault(); setOver(key) }}
              onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOver(o => (o === key ? null : o)) }}
              onDrop={(event) => {
                event.preventDefault()
                setOver(null)
                const id = event.dataTransfer.getData(TYPE)
                const item = items.find(row => row.id === id)
                if (item) onArrange(item, date)
              }}
            >
              <div className="md-cal-cell-top">
                <span className="md-cal-date">{date.getDate()}</span>
                {ideas?.length || isToday ? <div className="md-cal-stamp"><Stamp list={ideas} today={isToday} label={t('{date}的灵感', { date: fmtDate(date) })} onOpen={() => openItem(ideas[0].id)} /></div> : null}
              </div>
              <div className="md-cal-posts">
                {posts.slice(0, 2).map(item => <Chip key={item.id} item={item} onArrange={onArrange} />)}
                {posts.length > 2 ? <span className="md-cal-more">{t('还有 {n} 条', { n: posts.length - 2 })}</span> : null}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function TrayCard({ item, onArrange }) {
  const shown = displayItem(item)
  const poster = posterOf(shown)
  return (
    <button type="button" draggable className="md-tray-card" onDragStart={event => startDrag(event, item.id)} onClick={() => onArrange(item, new Date())}>
      <span className={`md-tray-cover ${poster ? '' : 'is-type'}`}>
        {poster ? <img src={poster} alt="" loading="lazy" draggable={false} /> : <b>{item.production?.coverText ?? shown.title}</b>}
      </span>
      <span className="md-tray-title">{shown.title}{item.publicationDraft ? ` · ${item.taskPlatform === 'douyin' ? '抖音' : '小红书'}草稿` : ''}</span>
    </button>
  )
}

function Rail({ items, data, onArrange, onUnschedule }) {
  const [over, setOver] = React.useState(false)
  const upcoming = items.filter(i => i.scheduledAt && i.status !== 'published' && new Date(i.scheduledAt) >= new Date()).sort((a, b) => Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt))
  const next = upcoming[0]
  const waiting = items.filter(i => !i.scheduledAt && !i.parentId && !i.publicationAttached && i.status !== 'published')
  const ready = waiting.filter(i => i.publicationDraft || i.production?.status === 'done').sort((a, b) => Date.parse(b.production?.finishedAt ?? b.createdAt ?? 0) - Date.parse(a.production?.finishedAt ?? a.createdAt ?? 0))
  const ideas = waiting.filter(i => !i.publicationDraft && i.production?.status !== 'done')
  const attention = data?.tasks?.filter(task => ['failed', 'unknown', 'preparing', 'publishing'].includes(task.status)) || []
  return (
    <aside className="md-rail-col">
      {next ? (
        <button type="button" className="md-next" onClick={() => onArrange(next, new Date(next.scheduledAt))}>
          <span className="md-next-top"><span>{t('下一条')}</span><span>{relativeDay(next.scheduledAt)}</span></span>
          <b>{fmtTime(next.scheduledAt)}</b>
          <p>{displayItem(next).title}</p>
          <span className="md-next-foot">{next.platform ? `${t(next.platform)} · ` : ''}{t(STATUS_LABEL[next.status])} · {fmtDate(next.scheduledAt)}</span>
        </button>
      ) : null}
      <section
        className={`md-tile md-tray ${over ? 'is-over' : ''}`}
        aria-label={t('待排期')}
        onDragOver={(event) => { event.preventDefault(); setOver(true) }}
        onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOver(false) }}
        onDrop={(event) => {
          event.preventDefault()
          setOver(false)
          const id = event.dataTransfer.getData(TYPE)
          const item = items.find(row => row.id === id)
          if (item?.scheduledAt && item.status !== 'published') void onUnschedule(item)
        }}
      >
        <header className="md-tile-head"><h2>{t('待排期')}</h2><span className="md-tile-meta">{t('拖到日历上')}</span></header>
        <div className="md-tray-scroll">
          {attention.length ? <button type="button" className="md-link-btn" onClick={() => setDesk({ view: 'content' })}>{t('{n} 个发布任务需处理', { n: attention.length })}</button> : null}
          {ready.length ? (
            <>
              <h3>{t('已成稿')} <span>{ready.length}</span></h3>
              <div className="md-tray-grid">{ready.map(item => <TrayCard key={item.id} item={item} onArrange={onArrange} />)}</div>
            </>
          ) : null}
          <h3>{lang() === 'en' ? t('灵感（导航）') : '灵感'} <span>{ideas.length}</span></h3>
          {!ready.length && !ideas.length ? <p className="md-tray-empty">{t('记下灵感或做好稿子后，从这里拖到日历上。')}</p> : null}
          <div className="md-tray-list">
            {ideas.map(item => (
              <button type="button" key={item.id} draggable className="md-tray-item" onDragStart={event => startDrag(event, item.id)} onClick={() => onArrange(item, new Date())}>
                <Thumb item={item} />
                <span>{item.title}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </aside>
  )
}

function ConnectedSchedule({ publishing, items }) {
  const data = usePublicationTasks(publishing)
  const tasks = data.tasks.filter(task => task.status === 'scheduled' && task.scheduledAt || ['published', 'unknown', 'preparing', 'publishing'].includes(task.status) && (task.publishedAt || task.submittedAt || task.updatedAt)).map(task => {
    const source = items.find(item => item.id === task.deskItemId)
    return { ...(source || { kind: task.kind || 'image' }), title: task.title || '无标题', production: null, id: `publication:${task.platform}:${task.id}`, taskId: task.id, taskPlatform: task.platform, taskState: task.status, accountId: task.accountId, sourceItemId: source?.id, publication: true, scheduledAt: task.status === 'scheduled' ? task.scheduledAt : task.publishedAt || task.submittedAt || task.updatedAt, platform: task.platform === 'douyin' ? '抖音' : '小红书', status: task.status === 'published' ? 'published' : 'ready', parentId: null }
  })
  const drafts = data.tasks.filter(task => ['draft', 'failed', ''].includes(task.status || 'draft') && !items.some(item => item.id === task.deskItemId)).map(task => ({
    id: `publication:${task.platform}:${task.id}`, taskId: task.id, taskPlatform: task.platform, accountId: task.accountId, publicationDraft: true, title: task.title || '无标题草稿', kind: task.kind || 'image', status: 'draft', createdAt: task.updatedAt,
  }))
  const linked = new Set(tasks.filter(task => task.status !== 'published' || items.find(item => item.id === task.sourceItemId)?.status === 'published').map(task => task.sourceItemId).filter(Boolean))
  const plans = items.map(item => linked.has(item.id) ? { ...item, scheduledAt: null, publicationAttached: true } : item.status === 'published' && !item.scheduledAt && item.publishedAt ? { ...item, scheduledAt: item.publishedAt } : item)
  return <ScheduleLayout items={[...plans, ...tasks, ...drafts]} sourceItems={items} publishing={publishing} data={data} />
}

function ScheduleLayout({ items, sourceItems, publishing, data }) {
  const [pending, setPending] = React.useState(null)
  const onArrange = (item, date) => setPending({ item, date })
  const onUnschedule = item => unschedulePublication(item, publishing, sourceItems)
  return <div className="md-board-page"><div className="md-schedule"><Calendar items={items} onArrange={onArrange} /><Rail items={items} data={data} onArrange={onArrange} onUnschedule={onUnschedule} /></div>{pending ? <ScheduleDialog key={`${pending.item.id}:${pending.date.toISOString()}`} item={pending.item} date={pending.date} publishing={publishing} data={data} onClose={() => setPending(null)} onCancelled={onUnschedule} /> : null}</div>
}

export function ScheduleView({ publishing }) {
  useLang()
  const sourceItems = useDesk(s => s.state.items)
  const items = React.useMemo(() => sourceItems.filter(item => !item.imported), [sourceItems])
  return publishing ? <ConnectedSchedule publishing={publishing} items={items} /> : <ScheduleLayout items={items} sourceItems={items} />
}

