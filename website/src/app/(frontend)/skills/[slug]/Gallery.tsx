'use client'
import { useState } from 'react'

type Preview = { url: string; type: 'image' | 'video'; alt: string }
export default function Gallery({ items }: { items: Preview[] }) {
  const [current, setCurrent] = useState(0)
  if (!items.length) return <div className="skill-gallery-empty"><span>✳</span></div>
  const item = items[current]
  return <div className="skill-gallery"><div className="skill-gallery-stage">{item.type === 'video' ? <video key={item.url} src={item.url} controls playsInline preload="metadata" /> : <img key={item.url} src={item.url} alt={item.alt} />}</div>{items.length > 1 && <div className="skill-gallery-controls"><button type="button" onClick={() => setCurrent((current + items.length - 1) % items.length)} aria-label="上一张">←</button><span>{current + 1} / {items.length}</span><button type="button" onClick={() => setCurrent((current + 1) % items.length)} aria-label="下一张">→</button><div className="skill-gallery-dots">{items.map((preview, index) => <button key={`${preview.url}-${index}`} type="button" onClick={() => setCurrent(index)} aria-label={`查看第 ${index + 1} 项预览`} aria-pressed={current === index} />)}</div></div>}</div>
}
