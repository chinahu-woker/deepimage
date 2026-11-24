import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { Media, Skill } from '@/payload-types'
import { skillPreviewImage } from '@/home/skillPreviewArt'
import './skills.css'

export const dynamic = 'force-dynamic'

export default async function SkillsPage() {
  let skills: Skill[] = []
  let failed = false
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({ collection: 'skills', where: { published: { equals: true } }, sort: '-updatedAt', limit: 100, depth: 1, overrideAccess: false })
    skills = result.docs
  } catch { failed = true }
  return <main className="skills-page">
    <div className="skills-heading"><div><span className="eyebrow">THE SKILL LIBRARY / 技能商店</span><h1>Make more<br/><em>possible.</em></h1></div><p>为你的创作寻找新能力。<br/>浏览技能，在插件中一键同步到 DeepSeek Harness。</p></div>
    <div className="skills-list-heading"><div><span className="eyebrow">EXPLORE THE COLLECTION</span><h2>发现技能 <span>✳</span></h2></div><span>{skills.length ? `${String(skills.length).padStart(2, '0')} 个技能` : 'SKILLS'}</span></div>
    {failed ? <div className="skills-empty">暂时无法读取技能，请稍后再试。</div> : skills.length === 0 ? <div className="skills-empty"><strong>好技能，正在路上。</strong><p>管理员发布技能后，就可以在这里浏览和同步。</p></div> : <div className="skills-grid">{skills.map(skill => {
      const cover = skill.cover && typeof skill.cover === 'object' ? skill.cover as Media : null
      const image = cover?.mimeType?.startsWith('image/') ? cover.url : skillPreviewImage(skill.slug)
      return <Link className="skill-card" href={`/skills/${encodeURIComponent(skill.slug)}`} key={skill.id}><div className="skill-card-cover">{image ? <img src={image} alt={cover?.alt || ''}/> : <div className="skill-card-placeholder"><span>✳</span></div>}<span className="skill-card-arrow" aria-hidden="true">↗</span></div><div className="skill-card-content"><div><span className="skill-card-version">SKILL / {skill.version}</span><h3>{skill.title}</h3><p>{skill.summary}</p></div><span aria-hidden="true">↗</span></div></Link>
    })}</div>}
  </main>
}
