import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import WarmSkills from './WarmSkills'
import { PullWords, Reveal, ScrollText } from './Motion'


export default function WarmHome() {
  return <main className="warm-home">
    <section className="warm-hero"><div className="warm-hero-frame"><video className="warm-hero-video" autoPlay loop muted playsInline preload="metadata" poster="/art/warm-valley.png"><source src="/art/warm-sky.mp4" type="video/mp4"/></video><div className="warm-noise"/><div className="warm-hero-gradient"/><div className="warm-hero-topline"><span>A CREATIVE SPACE FOR EVERY IDEA</span><span>DEEPSEEK HARNESS / PLUGIN</span></div><div className="warm-hero-content"><div><div className="warm-hero-label"><span/> YOUR IDEAS, IN MOTION</div><h1><PullWords text="deepOperation"/><sup>✳</sup></h1></div><Reveal className="warm-hero-intro" delay={.3}><p>把每一次想象，变成看得见的作品。<br/>用自然语言连接图像与视频创作，让灵感在对话中自由生长。</p><Link href="/downloads" className="warm-cta">开始创作 <span><ArrowRight size={19}/></span></Link></Reveal></div><div className="warm-hero-bottom"><span>CREATIVE TOOLS FOR CURIOUS MINDS</span><a href="#about">向下探索 ↓</a><span>EST. FOR IMAGINATION</span></div></div></section>
    <section className="warm-about" id="about"><div className="warm-about-card"><Reveal><span className="warm-kicker">A LITTLE ABOUT US / 关于我们</span></Reveal><h2><PullWords text="Made for ideas."/><br/><em><PullWords text="Made for you."/></em><br/><span>让创作，回到想象本身。</span></h2><ScrollText text="从一句简单的描述开始。deepOperation 将图像与视频生成带入 DeepSeek Harness，让你的创意、工具和工作流，在同一个对话里自然相遇。"/><Reveal><Link href="/guides" className="warm-about-link">了解如何开始 <ArrowUpRight size={15}/></Link></Reveal></div></section>
    <WarmSkills />
    <section className="warm-closing"><span className="warm-kicker">LET’S MAKE SOMETHING</span><h2>有想法，<em>就开始。</em></h2><p>从第一次尝试，到下一个灵感。</p><Link href="/downloads" className="warm-cta">下载 deepOperation <span><ArrowRight size={19}/></span></Link></section>
  </main>
}
