import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import RichText from '@/components/RichText'
export const dynamic = 'force-dynamic'
export default async function Guide({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const payload = await getPayload({ config })
  const result = await payload.find({ collection: 'posts', where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] }, limit: 1, overrideAccess: false })
  const post = result.docs[0]
  if (!post) notFound()
  return <main className="inner-page article-page"><Link className="text-link" href="/guides">← 返回教程</Link><span className="eyebrow">GUIDES / 使用教程</span><h1>{post.title}</h1><div className="article-content"><RichText data={post.content} enableGutter={false} enableProse={false} /></div></main>
}
