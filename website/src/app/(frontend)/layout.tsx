import type { Metadata } from 'next'
import Link from 'next/link'
import { getHomeTheme } from '@/home/getHomeTheme'
import './globals.css'
import './warm.css'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'deepOperation — 把灵感变成作品', description: '为 DeepSeek Harness 带来图像与视频创作能力。' }
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const theme = await getHomeTheme()
  return <html lang="zh-CN"><body className={theme === 'warm-studio' ? 'warm-theme' : undefined}><header className="site-nav"><nav className={theme === 'warm-studio' ? 'warm-nav' : 'nav-inner liquid-glass'}>{theme === 'warm-studio' ? <><Link href="/" className="warm-nav-brand">deepOperation<span>✳</span></Link><div className="warm-nav-links"><Link href="/#about">关于</Link><Link href="/#features">功能</Link><Link href="/guides">使用教程</Link><Link href="/skills">技能商店</Link><Link href="/downloads">下载中心</Link></div><Link href="/downloads" className="warm-nav-cta">开始创作 ↗</Link></> : <><Link href="/" className="brand"><img src="/art/icon.png" alt="" /> deep<span>Operation</span></Link><div className="nav-links"><Link href="/#features">功能</Link><Link href="/guides">使用教程</Link><Link href="/skills">技能商店</Link><Link href="/downloads">下载中心</Link></div><Link className="nav-action" href="/downloads">开始使用 <span>↗</span></Link></>}</nav></header>{children}<footer className="footer"><div><Link className="brand" href="/">deep<span>Operation</span></Link><p>让每个想法，都有新的可能。</p></div><div className="footer-links"><Link href="/guides">使用教程</Link><Link href="/skills">技能商店</Link><Link href="/downloads">下载中心</Link><a href="https://github.com/chinahu-woker/deepimage">GitHub ↗</a><Link href="/admin">管理后台</Link></div><small>© {new Date().getFullYear()} deepOperation · Built for curious minds.</small></footer></body></html>
}
