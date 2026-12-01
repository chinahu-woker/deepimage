import { useEffect, useRef } from 'react'
import { mountGridReveal } from './gridReveal'

export function WorkbenchGrid({ className }: { className: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (!canvas.current) return
    const grid = mountGridReveal(canvas.current, { themed: true })
    return grid.dispose
  }, [])

  return <div className={className} aria-hidden="true"><canvas ref={canvas} /></div>
}
