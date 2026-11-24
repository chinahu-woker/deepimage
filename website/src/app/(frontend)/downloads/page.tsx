import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@payload-config'

export const dynamic = 'force-dynamic'
type Package = { id: number | string; title: string; version: string; kind: string; edition: string; platform: string; notes?: string | null; filename?: string | null; filesize?: number | null; sha256?: string | null; url?: string | null; updatedAt: string }
const platform: Record<string, string> = { macos: 'macOS', windows: 'Windows', all: '通用' }
const edition: Record<string, string> = { 'open-source': '开源版', newapi: '封装版', both: '通用' }
export default async function Downloads() {
  let packages: Package[] = [], failed = false
  try { const payload = await getPayload({ config }); const result = await payload.find({ collection: 'packages', where: { published: { equals: true } }, sort: '-updatedAt', limit: 100, overrideAccess: false }); packages = result.docs as Package[] } catch { failed = true }
  return <main className="inner-page"><div className="page-heading"><span className="eyebrow">DOWNLOAD CENTER / 下载中心</span><h1>Start <em>creating.</em></h1><p>下载适合你的安装器，开启创作。</p></div><div className="notice"><strong>安装前请先阅读</strong><p>解压并运行对应系统的安装器。首次安装请联网，并预留至少 3 GB 空间。安装器会准备插件、浏览器和视频工具，也可以帮你安装官方 DeepSeek Harness。按提示完成首次启动、退出 Harness，安装完成后重新打开并登录自己的账号。</p><p>当前已有的 macOS 安装器尚未经过 Apple 公证；Windows 安装器尚未签名，且尚未完成 Windows 真机验证。系统可能提示或阻止运行。</p></div><div className="list-heading"><div><span className="eyebrow">RELEASES</span><h2>软件包与安装器</h2></div><Link href="/guides">查看安装教程 ↗</Link></div>{failed ? <div className="empty-state">暂时无法读取官网下载信息，请稍后重试。</div> : packages.length === 0 ? <div className="empty-state">暂无已发布的安装包。</div> : <div className="download-list">{packages.map(item => <article className="download-item" key={item.id}><div><div className="package-tags"><span>{item.kind === 'installer' ? '安装器' : '插件包'}</span><span>{platform[item.platform] || item.platform}</span><span>{edition[item.edition] || item.edition}</span></div><h3>{item.title}</h3><p>版本 {item.version}{item.filesize ? ` · ${(item.filesize / 1024 / 1024).toFixed(1)} MB` : ''}</p>{item.notes && <p className="package-notes">{item.notes}</p>}{item.sha256 && <details><summary>查看 SHA-256 校验值</summary><code>{item.sha256}</code></details>}</div>{item.url && <a className="button button-outline" href={item.url} download>下载文件 ↓</a>}</article>)}</div>}<div className="download-help"><div><span className="eyebrow">NEED A HAND?</span><h2>第一次使用？</h2><p>跟随教程完成安装和服务商配置。</p></div><Link href="/guides" className="button button-outline">阅读使用教程 ↗</Link></div></main>
}
