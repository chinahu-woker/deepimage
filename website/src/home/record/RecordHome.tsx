'use client'

import Image from 'next/image'
import { classes } from './classNames'
import { useCallback, useState } from 'react'
import { ArrowDownToLine, Menu, Smartphone, X } from 'lucide-react'
import RecordAudio from './RecordAudio'
import RecordBackground from './RecordBackground'
import ProductOverview from './ProductOverview'
import PageLoader from './PageLoader'
import { links, navigation } from './navigation'

export default function RecordHome({
  audioUrl,
  audioTrack,
}: {
  audioUrl: string
  audioTrack: string
}) {
  const [menu, setMenu] = useState(false)
  const [loading, setLoading] = useState(true)
  const [backgroundReady, setBackgroundReady] = useState(false)
  const [brandReady, setBrandReady] = useState(false)
  const backgroundSettled = useCallback(() => setBackgroundReady(true), [])
  const brandSettled = useCallback(() => setBrandReady(true), [])
  const finishLoading = useCallback(() => setLoading(false), [])

  return (
    <div className={classes('record-home')} data-home-template="record-garden">
      {loading && <PageLoader ready={backgroundReady && brandReady} onComplete={finishLoading} />}
      <main aria-busy={loading} inert={loading}>
        <section className={classes('scene')} id="home" aria-label="DeepOperation">
          <RecordBackground motionEnabled={!loading} onReady={backgroundSettled} />

          <header className={classes('site-header')}>
            <a className={classes('wordmark')} href={links.home} aria-label="DeepOperation 首页">
              <Image
                src={'/art/do-mark.png'}
                alt=""
                width={38}
                height={38}
                priority
                onLoad={brandSettled}
                onError={brandSettled}
              />
              <span>DeepOperation</span>
            </a>
            <nav className={classes('desktop-nav')} aria-label="主导航">
              {navigation.map((item) => (
                <a key={item.label} href={item.url}>
                  {item.label}
                </a>
              ))}
            </nav>
            <div className={classes('header-actions')}>
              <a className={classes('nav-download pressable')} href={links.downloads}>
                <ArrowDownToLine size={16} aria-hidden="true" /> 下载
              </a>
              <button
                type="button"
                className={classes('menu-toggle liquid-glass pressable')}
                aria-label={menu ? '关闭菜单' : '打开菜单'}
                aria-expanded={menu}
                aria-controls="mobile-menu"
                onClick={() => setMenu((previous) => !previous)}
              >
                {menu ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
              </button>
            </div>
            {menu && (
              <nav
                id="mobile-menu"
                className={classes('mobile-menu liquid-glass')}
                aria-label="移动导航"
              >
                {navigation.map((item) => (
                  <a key={item.label} href={item.url} onClick={() => setMenu(false)}>
                    {item.label}
                  </a>
                ))}
              </nav>
            )}
          </header>

          <section className={classes('hero-content')} aria-labelledby="hero-title">
            <p className={classes('edition liquid-glass fade-up delay-1')}>运营营销 AI 工作台</p>
            <h1 id="hero-title" className={classes('fade-up delay-2')}>
              让内容有方向，
              <br />
              让增长有方法。
            </h1>
            <p className={classes('hero-subtext fade-up delay-3')}>
              选题策划、图文视频生成、<span>发布排期与数据复盘</span>，都在同一个 AI 工作台完成。
            </p>
            <div className={classes('hero-actions fade-up delay-4')}>
              <a className={classes('hero-button hero-primary pressable')} href={links.desktop}>
                <ArrowDownToLine size={17} aria-hidden="true" /> 下载桌面插件
              </a>
              <a className={classes('hero-button liquid-glass pressable')} href={links.mobile}>
                <Smartphone size={17} aria-hidden="true" /> 下载手机 App
              </a>
            </div>
          </section>

          {audioUrl && <RecordAudio src={audioUrl} track={audioTrack} />}
        </section>
        <ProductOverview />
      </main>
    </div>
  )
}
