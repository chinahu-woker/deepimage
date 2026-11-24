'use client'

import React, { useEffect, useState } from 'react'
import './skill-grids.css'

type Item = { slug: string; title: string; summary: string; version: string; owner: string; iconUrl?: string }

function SkillIcon({ item }: { item: Item }) {
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [item.iconUrl])
  return <span className="skill-tile-icon" aria-hidden="true">{item.iconUrl && !failed ? <img src={item.iconUrl} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} /> : item.title.trim().slice(0, 1).toUpperCase()}</span>
}

export function SkillHubImport() {
  const [query, setQuery] = useState('')
  const [searched, setSearched] = useState('')
  const [items, setItems] = useState<Item[] | null>(null)
  const [selected, setSelected] = useState<Item | null>(null)
  const [page, setPage] = useState(1)
  const [hasNextPage, setHasNextPage] = useState(false)
  const [busy, setBusy] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const search = async (term: string, nextPage = 1) => {
    setBusy('search'); setError(''); setMessage('')
    try {
      const response = await fetch('/api/skills/skillhub/search?query=' + encodeURIComponent(term) + '&page=' + nextPage, { credentials: 'same-origin' })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || '搜索失败。')
      setItems(data.items); setPage(nextPage); setHasNextPage(data.hasNextPage); setSearched(term); setSelected(null)
    } catch (err) { setError(err instanceof Error ? err.message : '搜索失败。') }
    finally { setBusy('') }
  }
  useEffect(() => { void search('', 1) }, [])
  const sync = async (item: Item) => {
    setBusy(item.slug); setError(''); setMessage('')
    try {
      const response = await fetch('/api/skills/skillhub/import', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug: item.slug, owner: item.owner, version: item.version }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || '同步失败。')
      setMessage(data.message)
    } catch (err) { setError(err instanceof Error ? err.message : '同步失败。') }
    finally { setBusy('') }
  }
  return <section className="skill-browser" aria-labelledby="skillhub-title">
    <div className="skill-section-heading"><div><span className="skill-eyebrow">SKILLHUB</span><h2 id="skillhub-title">发现技能</h2><p>浏览并同步技能，导入后可设置是否公开。</p></div></div>
    {selected ? <div className="skill-detail-panel">
      <button className="skill-back" type="button" disabled={!!busy} onClick={() => { setSelected(null); setError(''); setMessage('') }}>← 返回浏览</button>
      <div className="skill-detail-heading"><SkillIcon item={selected}/><div><h3>{selected.title}</h3><p>{selected.owner} · {selected.version}</p></div></div>
      <div className="skill-detail-copy"><h4>技能介绍</h4><p>{selected.summary || '暂无介绍。'}</p></div>
      <p className="skill-detail-id">技能标识：{selected.slug}</p>
      {error && <p role="alert" className="skill-notice is-error">{error}</p>}
      {message && <p role="status" className="skill-notice">{message} <button type="button" onClick={() => window.location.reload()}>刷新官网技能</button></p>}
      <button className="skill-primary" type="button" disabled={!!busy} onClick={() => void sync(selected)}>{busy ? '同步中…' : '同步 / 更新技能'}</button>
    </div> : <>
      <form className="skill-search" onSubmit={event => { event.preventDefault(); void search(query.trim(), 1) }}>
        <input aria-label="搜索 SkillHub 技能" placeholder="搜索名称或关键词" value={query} onChange={event => setQuery(event.target.value)} maxLength={100}/>
        <button type="submit" disabled={!!busy}>搜索</button>
      </form>
      {error && <p role="alert" className="skill-notice is-error">{error}</p>}
      {busy === 'search' && <p role="status" className="skill-notice">正在加载技能…</p>}
      {items && items.length === 0 && !busy && <p className="skill-notice">没有找到技能。</p>}
      {items && items.length > 0 && <><div className="skill-card-grid">{items.map(item => <button key={`${item.owner}/${item.slug}`} type="button" className="skill-tile" disabled={!!busy} onClick={() => { setSelected(item); setError(''); setMessage('') }}>
        <span className="skill-tile-top"><SkillIcon item={item}/><span className="skill-tile-arrow" aria-hidden="true">↗</span></span>
        <strong>{item.title}</strong><span className="skill-tile-summary">{item.summary || '暂无介绍'}</span><span className="skill-tile-meta">{item.owner} · {item.version}</span>
      </button>)}</div><div className="skill-pagination"><button type="button" disabled={!!busy || page <= 1} onClick={() => void search(searched, page - 1)}>上一页</button><span>第 {page} 页</span><button type="button" disabled={!!busy || !hasNextPage} onClick={() => void search(searched, page + 1)}>下一页</button></div></>}
    </>}
  </section>
}
