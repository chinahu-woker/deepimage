'use client'

import { useRouter } from 'next/navigation'
import React from 'react'

export function SkillsFilter({ search, status }: { search: string; status: string }) {
  const router = useRouter()
  return <form className="skill-search library-search" onSubmit={event => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const query = new URLSearchParams()
    const term = String(form.get('search') || '').trim()
    const visibility = String(form.get('visibility') || '')
    if (term) query.set('search', term)
    if (visibility === 'true' || visibility === 'false') query.set('where[published][equals]', visibility)
    router.push(`/admin/collections/skills${query.size ? `?${query}` : ''}`)
  }}>
    <input aria-label="搜索官网技能" name="search" placeholder="搜索技能名称" defaultValue={search}/>
    <select aria-label="筛选可见状态" name="visibility" defaultValue={status}><option value="">全部状态</option><option value="true">可见</option><option value="false">隐藏</option></select>
    <button type="submit">筛选</button>
  </form>
}
