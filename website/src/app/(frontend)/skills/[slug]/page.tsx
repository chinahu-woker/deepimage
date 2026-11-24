import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { Media } from '@/payload-types'
import Gallery from './Gallery'
import { skillPreviewImage } from '@/home/skillPreviewArt'
import '../skills.css'

export const dynamic = 'force-dynamic'
export default async function SkillDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const payload = await getPayload({ config })
  const result = await payload.find({ collection: 'skills', where: { and: [{ slug: { equals: slug } }, { published: { equals: true } }] }, limit: 1, depth: 1, overrideAccess: false })
  const skill = result.docs[0]
  if (!skill) notFound()
  const previewMedia = (skill.gallery || []).map(row => row.media).filter((item): item is Media => typeof item === 'object' && item !== null)
  const cover = typeof skill.cover === 'object' && skill.cover ? skill.cover : null
  const sources = previewMedia.length ? previewMedia : cover ? [cover] : []
  const previews = sources.flatMap(media => media.url && (media.mimeType?.startsWith('image/') || media.mimeType?.startsWith('video/')) ? [{ url: media.url, type: media.mimeType.startsWith('video/') ? 'video' as const : 'image' as const, alt: media.alt || skill.title }] : [])
  if (!previews.length && skillPreviewImage(skill.slug)) previews.push({ url: skillPreviewImage(skill.slug)!, type: 'image', alt: skill.title })
  return <main className="skills-page skill-detail"><Link className="skill-back" href="/skills">← 返回技能商店</Link><div className="skill-detail-grid"><Gallery items={previews}/><div className="skill-detail-info"><span className="eyebrow">SKILL / {skill.version}</span><h1>{skill.title}</h1><p className="skill-detail-summary">{skill.summary}</p><div className="skill-detail-description"><h2>关于这个技能</h2><p>{skill.description}</p></div><div className="skill-install-note"><strong>在插件中同步</strong><p>打开 deepOperation 插件设置，在技能商店中找到此技能并安装。</p></div>{skill.url && <a className="skill-download" href={skill.url} download>下载技能包 <span>↓</span></a>}</div></div></main>
}
