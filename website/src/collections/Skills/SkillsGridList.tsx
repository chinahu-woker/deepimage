import Link from 'next/link'
import type { ListViewServerProps } from 'payload'
import './skill-grids.css'
import { SkillsFilter } from './SkillsFilter'
import { SkillsBulkUpload } from './SkillsBulkUpload'

type SkillRow = { id: number | string; title?: string; slug?: string; summary?: string; version?: string; published?: boolean; cover?: number | string | { id?: number | string; url?: string | null; alt?: string | null } | null }
type PageData = { docs: SkillRow[]; page?: number; hasNextPage?: boolean; hasPrevPage?: boolean; totalDocs?: number }

export async function SkillsGridList({ data, BeforeList, hasCreatePermission, newDocumentURL, payload, user, searchParams }: ListViewServerProps) {
  const result = data as unknown as PageData
  const rows = result.docs || []
  const coverIds = [...new Set(rows.map(row => typeof row.cover === 'number' || typeof row.cover === 'string' ? row.cover : row.cover?.id).filter((id): id is string | number => id != null))]
  const covers = coverIds.length ? await payload.find({ collection: 'media', where: { id: { in: coverIds } }, limit: coverIds.length, depth: 0, overrideAccess: false, user }) : { docs: [] }
  const coverFor = (row: SkillRow) => {
    if (row.cover && typeof row.cover === 'object' && row.cover.url) return row.cover
    const id = typeof row.cover === 'object' ? row.cover?.id : row.cover
    return covers.docs.find(media => String(media.id) === String(id))
  }
  const search = typeof searchParams?.search === 'string' ? searchParams.search : ''
  const status = typeof searchParams?.['where[published][equals]'] === 'string' ? searchParams['where[published][equals]'] : ''
  const page = result.page || 1
  const pageHref = (next: number) => {
    const query = new URLSearchParams({ page: String(next), limit: '12' })
    if (search) query.set('search', search)
    if (status) query.set('where[published][equals]', status)
    return `?${query}`
  }
  return <div className="skills-admin-list"><div className="skills-admin-content">
    {BeforeList}
    <section className="skill-library" aria-labelledby="skill-library-title">
      <div className="skill-section-heading"><div><span className="skill-eyebrow">MY LIBRARY</span><h1 id="skill-library-title">官网技能</h1><p>管理技能的封面、介绍和可见状态。</p></div>{hasCreatePermission && <div className="skill-heading-actions"><SkillsBulkUpload/><Link className="skill-primary" href={newDocumentURL}>＋ 新建技能</Link></div>}</div>
      <SkillsFilter key={`${search}:${status}`} search={search} status={status}/>
      <p className="skill-library-count">共 {result.totalDocs || 0} 个技能</p>
      {rows.length === 0 ? <div className="skill-empty">{search || status ? '没有找到符合条件的技能。' : '还没有官网技能，可以从上方同步或新建。'}</div> : <div className="skill-card-grid">{rows.map(row => {
        const cover = coverFor(row)
        const title = row.title || row.slug || '未命名技能'
        return <Link key={row.id} href={`/admin/collections/skills/${encodeURIComponent(String(row.id))}`} className="skill-tile skill-library-tile">
          {cover?.url ? <div className="skill-library-cover"><img src={cover.url} alt={cover.alt || ''} loading="lazy"/></div> : <div className="skill-library-cover skill-library-placeholder" aria-hidden="true">{title.trim().slice(0, 1).toUpperCase()}</div>}
          <span className="skill-library-title"><strong>{title}</strong><span className={`skill-status ${row.published ? 'is-visible' : ''}`}>{row.published ? '可见' : '隐藏'}</span></span>
          <span className="skill-tile-summary">{row.summary || '暂无介绍'}</span><span className="skill-tile-meta">{row.version || '未设置版本'} · 查看详情 ↗</span>
        </Link>
      })}</div>}
      {(result.hasPrevPage || result.hasNextPage) && <nav className="skill-pagination" aria-label="官网技能分页">{result.hasPrevPage ? <Link href={pageHref(page - 1)}>上一页</Link> : <span>上一页</span>}<span>第 {page} 页</span>{result.hasNextPage ? <Link href={pageHref(page + 1)}>下一页</Link> : <span>下一页</span>}</nav>}
    </section>
  </div></div>
}
