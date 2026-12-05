import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowDownToLine, ArrowRight, Laptop, Package as PackageIcon, Smartphone } from 'lucide-react'
import { getPayload, type Payload } from 'payload'
import config from '@payload-config'
import type { Package } from '@/payload-types'
import { getPackageDownloadSettings, packageDownloadURL, type PackageDownloadSettings } from '@/utilities/packageDownloads'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: '下载 DeepOperation | 手机 App 与桌面插件' }

const platformLabel = {
  android: 'Android',
  macos: 'macOS',
  windows: 'Windows',
  all: '通用',
} satisfies Record<Package['platform'], string>

async function loadReleases(mobile: boolean, payload: Payload, settings: PackageDownloadSettings) {
  try {
    const { docs } = await payload.find({
      collection: 'packages',
      where: {
        published: { equals: true },
        kind: mobile ? { equals: 'android' } : { in: ['installer', 'plugin'] },
      },
      sort: mobile ? ['-versionCode', '-createdAt'] : '-createdAt',
      limit: 100,
      depth: 0,
      overrideAccess: false,
    })
    return { releases: docs.filter(item => item.filename).map(item => ({ ...item, url: packageDownloadURL(item.filename!, settings) })), failed: false }
  } catch (error) {
    console.error('Failed to load public downloads:', error)
    return { releases: [], failed: true }
  }
}

async function loadDownloads() {
  try {
    const payload = await getPayload({ config })
    const settings = await getPackageDownloadSettings(payload)
    return await Promise.all([loadReleases(true, payload, settings), loadReleases(false, payload, settings)])
  } catch (error) {
    console.error('Failed to load download settings:', error)
    return [{ releases: [], failed: true }, { releases: [], failed: true }]
  }
}

function ReleaseCard({ item }: { item: Package }) {
  const Icon = item.kind === 'android' ? Smartphone : item.kind === 'plugin' ? PackageIcon : Laptop
  const platform = platformLabel[item.platform]
  const kind = item.kind === 'android' ? 'APK' : item.kind === 'plugin' ? '插件包' : '安装器'
  const abi = item.abi === 'arm64' ? 'ARM64' : item.abi === 'x64' ? 'x86-64' : null
  const meta = [
    platform,
    kind,
    item.kind === 'android' ? abi : null,
    `版本 ${item.version}`,
    item.filesize ? `${(item.filesize / 1024 / 1024).toFixed(1)} MB` : null,
  ].filter(Boolean)

  return (
    <article className="op-release-card">
      <span className="op-icon"><Icon size={22} aria-hidden="true" /></span>
      <div className="op-release-info">
        <h3>{item.title}</h3>
        <p className="op-release-meta">{meta.join(' · ')}</p>
        {item.notes && <p className="op-release-notes">{item.notes}</p>}
        {item.sha256 && (
          <details className="op-checksum">
            <summary>SHA-256</summary>
            <code>{item.sha256}</code>
          </details>
        )}
      </div>
      {item.url && (
        <a className={`op-button ${item.kind === 'android' ? 'op-button-primary' : 'op-button-secondary'}`} href={item.url} download aria-label={`下载 ${item.title}，版本 ${item.version}`}>
          <ArrowDownToLine size={17} aria-hidden="true" /> 下载 {kind}
        </a>
      )}
    </article>
  )
}

function ReleaseList({ releases, failed, empty }: { releases: Package[]; failed: boolean; empty: string }) {
  if (failed) return <p className="op-download-message">暂时无法读取下载信息，请稍后重试。</p>
  if (!releases.length) return <p className="op-download-message">{empty}</p>

  const channels = new Set<string>()
  const latest: Package[] = []
  const archived: Package[] = []
  for (const item of releases) {
    const channel = item.kind === 'android' ? `android/${item.abi}` : [item.platform, item.kind, item.edition].join('/')
    if (channels.has(channel)) archived.push(item)
    else {
      latest.push(item)
      channels.add(channel)
    }
  }

  return (
    <>
      <div className="op-release-list">{latest.map(item => <ReleaseCard item={item} key={item.id} />)}</div>
      {archived.length > 0 && (
        <details className="op-release-history">
          <summary>历史版本</summary>
          <div className="op-release-list">{archived.map(item => <ReleaseCard item={item} key={item.id} />)}</div>
        </details>
      )}
    </>
  )
}

export default async function Downloads() {
  const [mobile, desktop] = await loadDownloads()

  return (
    <main className="op-surface op-download-page">
      <div className="op-container">
        <header className="op-download-header">
          <h1>下载 DeepOperation</h1>
          <p>选择适合你的设备。手机 App 用于对话和连接电脑，桌面插件在 DeepSeek Harness 中运行。</p>
          <nav className="op-download-index" aria-label="下载分类">
            <a href="#mobile"><Smartphone size={18} aria-hidden="true" /> 手机 App</a>
            <a href="#desktop"><Laptop size={18} aria-hidden="true" /> 桌面插件</a>
          </nav>
        </header>

        <section className="op-download-section" id="mobile" aria-labelledby="mobile-title">
          <div className="op-download-heading">
            <span className="op-icon"><Smartphone size={24} aria-hidden="true" /></span>
            <div>
              <h2 id="mobile-title">手机 App</h2>
              <p>Android 安装包</p>
            </div>
          </div>
          <ReleaseList {...mobile} empty="Android 安装包尚未发布。" />
          {mobile.releases.length > 0 && (
            <details className="op-install-help">
              <summary>安卓安装与配对</summary>
              <p>在安卓手机上下载并打开 APK，按系统提示完成安装。登录后即可进行手机对话。如需连接电脑，请在桌面插件打开「手机绑定」，使用 App 扫码配对。</p>
            </details>
          )}
        </section>

        <section className="op-download-section" id="desktop" aria-labelledby="desktop-title">
          <div className="op-download-heading">
            <span className="op-icon"><Laptop size={24} aria-hidden="true" /></span>
            <div>
              <h2 id="desktop-title">桌面插件</h2>
              <p>macOS 与 Windows 安装器、整合版插件包</p>
            </div>
          </div>
          <ReleaseList {...desktop} empty="暂无已发布的桌面软件包。" />
          <details className="op-install-help">
            <summary>桌面安装前须知</summary>
            <p>请先安装官方 DeepSeek Harness，完成首次启动后退出。插件离线包不包含 Harness 安装包；完整解压后运行对应平台的安装器即可离线安装插件，请预留至少 6 GB 空间。</p>
            <p>macOS 安装器尚未经 Apple 公证，Windows 安装器尚未签名。系统可能提示或阻止运行。</p>
          </details>
          <Link href="/guides" className="op-text-link">查看桌面安装教程 <ArrowRight size={17} aria-hidden="true" /></Link>
        </section>
      </div>
    </main>
  )
}
