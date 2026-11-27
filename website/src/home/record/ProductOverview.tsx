'use client'

import { classes } from './classNames'
import { ArrowRight, Laptop, Smartphone } from 'lucide-react'
import { links } from './navigation'

export default function ProductOverview() {
  return (
    <section className={classes('product-overview')} id="features" aria-labelledby="features-title">
      <div className={classes('product-container')}>
        <header className={classes('product-heading')}>
          <p>产品</p>
          <h2 id="features-title">从你的设备开始</h2>
        </header>
        <div className={classes('product-platforms')}>
          <article className={classes('product-platform liquid-glass')}>
            <Smartphone size={28} aria-hidden="true" />
            <h3>手机 App</h3>
            <p>
              在手机上直接对话。需要继续电脑上的任务时，切换到「连接电脑」，打开已配对主机上的会话。
            </p>
            <a className={classes('product-link')} href={links.mobile}>
              查看手机下载 <ArrowRight size={17} aria-hidden="true" />
            </a>
          </article>
          <article className={classes('product-platform liquid-glass')}>
            <Laptop size={28} aria-hidden="true" />
            <h3>桌面插件</h3>
            <p>在 DeepSeek Harness 中完成选题、图文视频制作、发布排期和内容复盘。</p>
            <a className={classes('product-link')} href={links.desktop}>
              查看桌面下载 <ArrowRight size={17} aria-hidden="true" />
            </a>
          </article>
        </div>
        <nav className={classes('product-resources')} aria-label="教程和技能">
          <a className={classes('product-resource')} href={links.guides}>
            <span>
              <strong>使用教程</strong>
              <small>安装桌面插件、配置模型和开始创作</small>
            </span>
            <ArrowRight size={20} aria-hidden="true" />
          </a>
          <a className={classes('product-resource')} href={links.skills}>
            <span>
              <strong>技能商店</strong>
              <small>浏览可同步到桌面端的创作技能</small>
            </span>
            <ArrowRight size={20} aria-hidden="true" />
          </a>
        </nav>
      </div>
    </section>
  )
}
