'use client'

import Image from 'next/image'
import { classes } from './classNames'
import { useEffect, useRef } from 'react'

const environment = '/art/record-environment.webp'
const world = { width: 1672, height: 941 }
// Project the label onto the photographed disc, keeping its light and moss still.
const label = { x: 864.3, y: 613.9, rx: 134.1, ry: 94.7, tilt: (-5.685 * Math.PI) / 180 }

type Petal = {
  x: number
  y: number
  depth: number
  speed: number
  size: number
  phase: number
  turn: number
}

function paintLabel(image: HTMLImageElement, canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d')
  if (!context) return
  const radius = canvas.width / 2
  context.clearRect(0, 0, canvas.width, canvas.height)
  context.save()
  context.translate(radius, radius)
  context.scale(radius / label.rx, radius / label.ry)
  context.rotate(-label.tilt)
  context.drawImage(image, -label.x, -label.y)
  context.restore()
}

function paintSpindle(image: HTMLImageElement, canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d')
  if (!context) return
  // Keep the spindle fixed despite the source photograph's slight perspective offset.
  paintLabel(image, canvas)
  context.globalCompositeOperation = 'destination-in'
  const edge = context.createRadialGradient(256, 256, 100, 256, 256, 126)
  edge.addColorStop(0, '#000')
  edge.addColorStop(1, 'transparent')
  context.fillStyle = edge
  context.fillRect(0, 0, 512, 512)
  context.globalCompositeOperation = 'source-over'
}

function petalSprite() {
  const sprite = document.createElement('canvas')
  sprite.width = 96
  sprite.height = 128
  const context = sprite.getContext('2d')!
  const fill = context.createLinearGradient(12, 16, 82, 106)
  fill.addColorStop(0, '#fff9ef')
  fill.addColorStop(0.35, '#ffd7e6')
  fill.addColorStop(0.72, '#ee9db9')
  fill.addColorStop(1, '#cc809c')
  context.fillStyle = fill
  context.beginPath()
  context.moveTo(49, 118)
  context.bezierCurveTo(44, 97, 6, 81, 13, 44)
  context.bezierCurveTo(17, 22, 33, 10, 46, 6)
  context.bezierCurveTo(47, 14, 51, 16, 57, 8)
  context.bezierCurveTo(91, 24, 96, 55, 76, 82)
  context.bezierCurveTo(63, 99, 54, 104, 49, 118)
  context.fill()
  context.strokeStyle = 'rgb(255 250 247 / .6)'
  context.lineWidth = 1.4
  context.beginPath()
  context.moveTo(49, 112)
  context.bezierCurveTo(40, 82, 54, 42, 48, 19)
  context.stroke()
  return sprite
}

type Props = { motionEnabled: boolean; onReady: () => void }

export default function RecordBackground({ motionEnabled, onReady }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const labelRef = useRef<HTMLCanvasElement>(null)
  const spindleRef = useRef<HTMLCanvasElement>(null)
  const petalsRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const root = rootRef.current!
    const stage = stageRef.current!
    const image = imageRef.current!
    const field = petalsRef.current!
    const context = field.getContext('2d', { alpha: true })
    if (!context) {
      onReady()
      return
    }

    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const sprite = petalSprite()
    const petals: Petal[] = []
    let width = 1
    let height = 1
    let pixelRatio = 1
    let frame = 0
    let lastFrame = 0
    let elapsed = 0
    let visible = true
    let ready = false
    let disposed = false

    // Repeatable initial composition without a particle library or network texture.
    let seed = 4637
    function random() {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }

    function createPetal(y = random()) {
      const depth = 0.3 + random() * 0.7
      return {
        x: random(),
        y,
        depth,
        speed: 0.025 + depth * 0.025 + random() * 0.012,
        size: 8 + depth * 16,
        phase: random() * Math.PI * 2,
        turn: (random() > 0.5 ? 1 : -1) * (0.3 + random() * 0.5),
      }
    }

    function paint(delta: number) {
      context!.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
      context!.clearRect(0, 0, width, height)
      for (const petal of petals) {
        petal.y += delta * petal.speed
        if (petal.y > 1.08) Object.assign(petal, createPetal(-0.08 - random() * 0.18))
        const sway = Math.sin(elapsed * 0.48 + petal.phase) * (16 + petal.depth * 24)
        const x = petal.x * width + sway
        const y = petal.y * height
        const size = petal.size * Math.min(1.2, width / 900 + 0.5)
        const flip = Math.sin(elapsed * 0.6 + petal.phase)
        const inCopy =
          x > width * 0.22 && x < width * 0.78 && y > height * 0.25 && y < height * 0.68
        context!.save()
        context!.translate(x, y)
        context!.rotate(petal.phase + elapsed * petal.turn)
        context!.scale(0.28 + Math.abs(flip) * 0.72, 1)
        context!.globalAlpha = (0.42 + petal.depth * 0.48) * (inCopy ? 0.45 : 1)
        context!.drawImage(sprite, -size / 2, -size * 0.66, size, size * 1.33)
        context!.restore()
      }
    }

    function tick(now: number) {
      frame = requestAnimationFrame(tick)
      if (!lastFrame) lastFrame = now
      const milliseconds = now - lastFrame
      if (milliseconds < 1000 / 30 - 0.5) return
      const delta = Math.min(milliseconds / 1000, 0.08)
      lastFrame = now
      elapsed += delta
      paint(delta)
    }

    function syncMotion() {
      cancelAnimationFrame(frame)
      frame = 0
      lastFrame = 0
      root.dataset.motion = motion.matches ? 'reduced' : 'full'
      const playing = ready && motionEnabled && visible && !document.hidden && !motion.matches
      root.dataset.playing = String(playing)
      if (playing) frame = requestAnimationFrame(tick)
      else paint(0)
    }

    function resize() {
      width = root.clientWidth
      height = root.clientHeight
      const stageWidth = Math.max(width, (height * world.width) / world.height)
      stage.style.width = `${stageWidth}px`
      stage.style.height = `${(stageWidth * world.height) / world.width}px`
      pixelRatio = Math.min(devicePixelRatio || 1, 1.5)
      field.width = Math.round(width * pixelRatio)
      field.height = Math.round(height * pixelRatio)
      const count = width < 600 ? 25 : 44
      while (petals.length < count) petals.push(createPetal())
      petals.length = count
      paint(0)
    }

    function loaded() {
      if (disposed || !image.naturalWidth) return
      paintLabel(image, labelRef.current!)
      paintSpindle(image, spindleRef.current!)
      ready = true
      root.dataset.ready = 'true'
      syncMotion()
      onReady()
    }

    const resizeObserver = new ResizeObserver(resize)
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      syncMotion()
    })
    resizeObserver.observe(root)
    intersectionObserver.observe(root)
    motion.addEventListener('change', syncMotion)
    document.addEventListener('visibilitychange', syncMotion)
    image.addEventListener('load', loaded)
    image.addEventListener('error', onReady)
    resize()
    if (image.complete) {
      if (image.naturalWidth) loaded()
      else onReady()
    } else syncMotion()

    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      motion.removeEventListener('change', syncMotion)
      document.removeEventListener('visibilitychange', syncMotion)
      image.removeEventListener('load', loaded)
      image.removeEventListener('error', onReady)
    }
  }, [motionEnabled, onReady])

  return (
    <div
      ref={rootRef}
      className={classes('hero-background record-background')}
      aria-hidden="true"
      data-playing="false"
    >
      <div className={classes('record-camera')}>
        <div ref={stageRef} className={classes('record-set')}>
          <Image
            ref={imageRef}
            className={classes('record-environment')}
            src={environment}
            alt=""
            width={world.width}
            height={world.height}
            unoptimized
            priority
            fetchPriority="high"
            decoding="async"
          />
          <div className={classes('record-label-projection')}>
            <canvas
              ref={labelRef}
              className={classes('record-label-texture')}
              width={512}
              height={512}
            />
            <canvas
              ref={spindleRef}
              className={classes('record-label-spindle')}
              width={512}
              height={512}
            />
          </div>
        </div>
      </div>
      <canvas ref={petalsRef} className={classes('petal-field')} />
    </div>
  )
}
