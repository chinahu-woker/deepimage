import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { getPayload } from 'payload'
import config from '@payload-config'
import { PullWords, Reveal } from './Motion'
import { skillPreviewImage, skillPreviews } from './skillPreviewArt'

type PreviewCard = { title: string; summary: string; image?: string | null; href: string; label: string }

export default async function WarmSkills() {
  let cards: PreviewCard[] = []
  let failed = false
  try {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({ collection: 'skills', where: { published: { equals: true } }, sort: '-updatedAt', limit: 4, depth: 1, overrideAccess: false })
    cards = docs.map(skill => ({
      title: skill.title,
      summary: skill.summary,
      image: skill.cover && typeof skill.cover === 'object' && skill.cover.mimeType?.startsWith('image/') ? skill.cover.url : skillPreviewImage(skill.slug),
      href: `/skills/${encodeURIComponent(skill.slug)}`,
      label: `SKILL / ${skill.version}`,
    }))
    if (!cards.length) cards = skillPreviews.map(item => ({ ...item, href: '/skills', label: '预设技能 / 功能预览' }))
  } catch (error) {
    console.error('Failed to load featured skills:', error)
    failed = true
  }
  return <section className="warm-features" id="features">
    <div className="warm-features-noise"/>
    <div className="warm-features-inner">
      <div className="warm-section-meta"><span>THE SKILL COLLECTION / 技能精选</span><span>01 — 04</span></div>
      <h2><PullWords text="Make room for your next idea."/><br/><span><PullWords text="A skill for every possibility."/></span></h2>
      {failed ? <div className="warm-skill-empty"><p>技能暂时无法加载，请稍后再试。</p><Link href="/skills">前往技能商店 ↗</Link></div> : <div className="warm-grid">{cards.map((card, index) => <Reveal className="warm-skill-reveal" delay={index * .1} key={`${card.href}-${card.title}`}><Link href={card.href} className="warm-skill-card">{card.image ? <img className="warm-skill-image" src={card.image} alt=""/> : <span className="warm-skill-image warm-skill-image-empty" aria-hidden="true">✳</span>}<span className="warm-skill-shade"/><span className="warm-skill-number">{String(index + 1).padStart(2, '0')} / {String(cards.length).padStart(2, '0')}</span><span className="warm-skill-arrow" aria-hidden="true"><ArrowUpRight size={16}/></span><span className="warm-skill-content"><span className="warm-skill-label">{card.label}</span><strong>{card.title}</strong><span className="warm-skill-summary">{card.summary}</span></span></Link></Reveal>)}</div>}
      <div className="warm-skill-more"><Link href="/skills">探索全部技能 <ArrowUpRight size={15}/></Link></div>
    </div>
  </section>
}
