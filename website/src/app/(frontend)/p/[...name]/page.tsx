import Link from 'next/link'
import { notFound } from 'next/navigation'

export const metadata = { title: '插件分享 · DeepOperation', robots: { index: false } }

export default async function SharedPlugin({ params }: { params: Promise<{ name: string[] }> }) {
  let name: string
  try {
    name = decodeURIComponent((await params).name.join('/'))
  } catch {
    notFound()
  }
  if (name.length > 214 || !/^(?:@[a-z0-9][a-z0-9._~-]*\/)?[a-z0-9][a-z0-9._~-]*$/.test(name)) notFound()

  type Entry = {
    title: { zh?: string; en?: string }
    summary: { zh?: string; en?: string }
    version: string
    risk?: { flags: string[] }
  }
  let entry: Entry | undefined
  const catalog = await fetch('https://go.dshtui.com/market/dsh-go.json', {
    next: { revalidate: 600 }, signal: AbortSignal.timeout(5000),
  }).then(async (res) => res.ok ? await res.json() : null).catch(() => null)
  if (catalog?.plugins) {
    if (!Object.hasOwn(catalog.plugins, name)) notFound()
    entry = catalog.plugins[name] as Entry
  }
  return (
    <main className="op-container">
      <h1>{entry?.title.zh || entry?.title.en || name}</h1>
      {entry && <p>{name} · {entry.version}</p>}
      {entry && <p>{entry.summary.zh || entry.summary.en}</p>}
      {entry?.risk?.flags?.length ? <p>安装前请核对权限：{entry.risk.flags.join('、')}</p> : null}
      <p>在 DeepOperation 中查看插件详情和安装选项。</p>
      <a className="op-nav-download" href={'dshgo://deepoperation.aikna.cn/p/' + encodeURIComponent(name)}>打开插件</a>
      <p><Link href="/downloads">下载 DeepOperation</Link></p>
    </main>
  )
}
