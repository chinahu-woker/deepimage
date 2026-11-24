'use client'

import { motion, useInView, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useRef, type ReactNode } from 'react'

const ease = [0.22, 1, 0.36, 1] as const

export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const reduced = useReducedMotion()
  return <motion.div ref={ref} className={className} initial={reduced ? false : { opacity: 0, y: 22 }} animate={inView || reduced ? { opacity: 1, y: 0 } : undefined} transition={{ duration: .75, delay, ease }}>{children}</motion.div>
}

export function PullWords({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-50px' })
  const reduced = useReducedMotion()
  return <span ref={ref} className={className} aria-label={text}>{text.split(' ').map((word, index) => <span className="warm-word-clip" aria-hidden="true" key={`${word}-${index}`}><motion.span initial={reduced ? false : { y: '110%' }} animate={inView || reduced ? { y: 0 } : undefined} transition={{ duration: .65, delay: index * .07, ease }}>{word}</motion.span>{index < text.split(' ').length - 1 && '\u00a0'}</span>)}</span>
}

function Letter({ char, index, total, progress }: { char: string; index: number; total: number; progress: MotionValue<number> }) {
  const start = Math.max(0, index / total - .1)
  const end = Math.min(1, index / total + .12)
  const opacity = useTransform(progress, [start, end], [.3, 1])
  return <motion.span style={{ opacity }} aria-hidden="true">{char}</motion.span>
}

export function ScrollText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.3'] })
  const reduced = useReducedMotion()
  return <p ref={ref} className="warm-scroll-text" aria-label={text}>{reduced ? text : Array.from(text).map((char, index, all) => <Letter key={index} char={char} index={index} total={all.length} progress={scrollYProgress} />)}</p>
}
