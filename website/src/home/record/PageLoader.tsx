'use client'

import { classes } from './classNames'
import { useEffect, useRef, useState } from 'react'

type Props = { ready: boolean; onComplete: () => void }

export default function PageLoader({ ready, onComplete }: Props) {
  const started = useRef(performance.now())
  const [leaving, setLeaving] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const changed = () => setReducedMotion(media.matches)
    changed()
    media.addEventListener('change', changed)
    const previousOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      media.removeEventListener('change', changed)
      document.documentElement.style.overflow = previousOverflow
    }
  }, [])

  useEffect(() => {
    const elapsed = performance.now() - started.current
    // One short handwriting sequence, with a deadline for optional decorative assets.
    const deadline = window.setTimeout(() => setLeaving(true), Math.max(0, 5000 - elapsed))
    const finished = ready
      ? window.setTimeout(() => setLeaving(true), Math.max(0, (reducedMotion ? 0 : 1560) - elapsed))
      : undefined
    return () => {
      window.clearTimeout(deadline)
      window.clearTimeout(finished)
    }
  }, [ready, reducedMotion])

  useEffect(() => {
    if (!leaving) return
    const finished = window.setTimeout(onComplete, reducedMotion ? 0 : 300)
    return () => window.clearTimeout(finished)
  }, [leaving, onComplete, reducedMotion])

  return (
    <div
      className={classes('page-loader')}
      data-state={leaving ? 'leaving' : 'loading'}
      role="status"
      aria-label="DeepOperation 正在加载"
    >
      <svg
        className={classes('loader-wordmark')}
        viewBox="0 0 144 92"
        fill="none"
        aria-hidden="true"
      >
        <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path
            className={classes('loader-stroke loader-d-stem')}
            pathLength="1"
            strokeWidth="11"
            d="M28 65V25"
          />
          <path
            className={classes('loader-stroke loader-d-bowl')}
            pathLength="1"
            strokeWidth="11"
            d="M28 25H42C72 25 72 65 42 65H28"
          />
          <path
            className={classes('loader-stroke loader-o')}
            pathLength="1"
            strokeWidth="10"
            d="M87 40C69 39 68 66 86 66C104 67 105 40 87 40"
          />
          <path
            className={classes('loader-stroke loader-dot')}
            pathLength="1"
            strokeWidth="11"
            d="M117 64.5h.1"
          />
        </g>
      </svg>
    </div>
  )
}
