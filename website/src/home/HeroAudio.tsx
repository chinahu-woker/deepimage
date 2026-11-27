'use client'

import { useRef, useState } from 'react'
import { LoaderCircle, Pause, Play } from 'lucide-react'

type Playback = 'paused' | 'loading' | 'playing' | 'error'

export default function HeroAudio({ src, track }: { src: string; track?: string }) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playback, setPlayback] = useState<Playback>('paused')

  function togglePlayback() {
    const audio = audioRef.current
    if (!audio) return
    if (!audio.paused) {
      audio.pause()
      return
    }
    if (!audio.getAttribute('src') || playback === 'error') audio.src = src
    audio.volume = 0.4
    setPlayback('loading')
    void audio.play().catch(() => setPlayback('error'))
  }

  const playing = playback === 'playing'
  const loading = playback === 'loading'
  const Icon = loading ? LoaderCircle : playing ? Pause : Play
  const label = loading ? '正在加载背景音乐' : playing ? '暂停背景音乐' : '播放背景音乐'

  return (
    <div className="do-hero-audio do-hero-glass" data-playing={playing}>
      <audio
        ref={audioRef}
        preload="none"
        loop
        onPlaying={() => setPlayback('playing')}
        onPause={() => setPlayback(previous => previous === 'error' ? previous : 'paused')}
        onError={() => setPlayback('error')}
      />
      <button
        type="button"
        onClick={togglePlayback}
        disabled={loading}
        aria-label={label}
        title={label}
      >
        <Icon size={17} aria-hidden="true" className={loading ? 'do-audio-loading' : undefined} />
      </button>
      <div className="do-audio-label">
        <span>背景音乐</span>
        {track && <strong title={track}>{track}</strong>}
        {playback === 'error' && <small role="status">播放失败，点击重试</small>}
      </div>
      <div className="do-audio-bars" aria-hidden="true">
        <i /><i /><i /><i />
      </div>
    </div>
  )
}
