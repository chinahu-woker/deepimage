import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowDownToLine } from 'lucide-react'
import { getHomeTheme } from '@/home/getHomeTheme'
import SiteHeader from '@/home/SiteHeader'
import './globals.css'
import './warm.css'
import './operation.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'DeepOperation — 运营营销 AI 工具',
  description: 'DeepOperation 将选题策划、图文视频生成、发布排期和数据复盘带入一个 AI 工作台。',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const theme = await getHomeTheme()

  return (
    <html lang="zh-CN">
      <body className={theme === 'warm-studio' ? 'warm-theme' : 'cosmos-theme'}>
        <SiteHeader homeOwnsHeader={theme === 'warm-studio'}>
          <header className="op-site-header">
            <nav className="op-container op-nav" aria-label="主导航">
              <Link href="/" className="op-wordmark">
                <Image src="/art/do-mark.png" alt="" width={44} height={44} />
                <span>DeepOperation</span>
              </Link>
              <div className="op-nav-links">
                <Link href="/#features">产品</Link>
                <Link href="/guides">使用教程</Link>
                <Link href="/skills">技能商店</Link>
              </div>
              <Link href="/downloads" className="op-nav-download">
                <ArrowDownToLine size={16} aria-hidden="true" /> 下载
              </Link>
            </nav>
          </header>
        </SiteHeader>
        {children}
        <footer className="op-site-footer">
          <div className="op-container op-footer-content">
            <Link href="/" className="op-wordmark">
              <Image src="/art/do-mark.png" alt="" width={36} height={36} />
              <span>DeepOperation</span>
            </Link>
            <div className="op-footer-links">
              <Link href="/downloads#mobile">手机 App</Link>
              <Link href="/downloads#desktop">桌面插件</Link>
              <Link href="/guides">使用教程</Link>
              <Link href="/skills">技能商店</Link>
              <Link href="/support">技术支持</Link>
              <Link href="/privacy">隐私政策</Link>
              <a href="https://github.com/chinahu-woker/deepimage">GitHub</a>
              <Link href="/admin">管理后台</Link>
            </div>
            <small>© {new Date().getFullYear()} DeepOperation</small>
          </div>
        </footer>
      </body>
    </html>
  )
}
