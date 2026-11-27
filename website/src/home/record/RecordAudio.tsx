'use client'

import { classes } from './classNames'
import { useCallback, useEffect, useRef, useState } from 'react'
import { LoaderCircle, Pause, Play } from 'lucide-react'

const previewDuration = 267.647667
const playbackStart = 3

type PlaybackState = 'paused' | 'loading' | 'playing' | 'blocked' | 'error'

function clock(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds))
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}

export default function RecordAudio({ src, track }: { src: string; track: string }) {
  const media = useRef<HTMLAudioElement>(null)
  const mounted = useRef(false)
  const starting = useRef(false)
  const request = useRef(0)
  const cursor = useRef(playbackStart)
  const needsInitialSeek = useRef(true)
  const [state, setState] = useState<PlaybackState>('paused')
  const [time, setTime] = useState(playbackStart)
  const [duration, setDuration] = useState(previewDuration)
  const playing = state === 'playing'
  const loading = state === 'loading'
  const controlLabel = loading
    ? '正在加载背景音乐'
    : playing
      ? '暂停背景音乐'
      : state === 'error'
        ? '重试播放背景音乐'
        : '播放背景音乐'

  const startPlayback = useCallback(() => {
    const audio = media.current
    if (!audio || starting.current) return
    const attempt = ++request.current
    starting.current = true
    if (audio.error) {
      needsInitialSeek.current = true
      audio.load()
    }
    // SSR can load metadata before React attaches onLoadedMetadata.
    if (needsInitialSeek.current && audio.readyState >= 1) {
      audio.currentTime = cursor.current
      needsInitialSeek.current = false
    }
    audio.volume = 0.4
    setState('loading')
    void audio
      .play()
      .catch((error: DOMException) => {
        if (!mounted.current || attempt !== request.current) return
        if (error.name === 'NotAllowedError') setState('blocked')
        else if (error.name === 'AbortError')
          setState((previous) => (previous === 'loading' ? 'paused' : previous))
        else setState('error')
      })
      .finally(() => {
        if (attempt === request.current) starting.current = false
      })
  }, [])

  useEffect(() => {
    const audio = media.current!
    mounted.current = true
    startPlayback()
    return () => {
      mounted.current = false
      starting.current = false
      audio.pause()
    }
  }, [startPlayback])

  useEffect(() => {
    if (state !== 'blocked') return
    function resume(event: Event) {
      if (event.target instanceof Element && event.target.closest('[data-audio-player]')) return
      if (event instanceof KeyboardEvent && (event.repeat || !['Enter', ' '].includes(event.key)))
        return
      if (!document.hidden) startPlayback()
    }
    document.addEventListener('click', resume)
    document.addEventListener('touchend', resume, { passive: true })
    document.addEventListener('keydown', resume)
    return () => {
      document.removeEventListener('click', resume)
      document.removeEventListener('touchend', resume)
      document.removeEventListener('keydown', resume)
    }
  }, [state, startPlayback])

  function toggle() {
    const audio = media.current
    if (!audio) return
    if (!audio.paused) {
      audio.pause()
      return
    }
    startPlayback()
  }

  function seek(value: number) {
    cursor.current = value
    setTime(value)
    const audio = media.current
    if (audio && audio.readyState >= 1) audio.currentTime = value
  }

  return (
    <aside
      className={classes('player liquid-glass fade-up delay-5')}
      aria-label="背景音乐"
      data-playback={state}
      data-audio-player
    >
      <audio
        ref={media}
        src={src}
        preload="metadata"
        onLoadedMetadata={(event) => {
          if (needsInitialSeek.current) {
            event.currentTarget.currentTime = cursor.current
            needsInitialSeek.current = false
          }
        }}
        onPlaying={() => setState('playing')}
        onPause={() => setState((previous) => (previous === 'error' ? previous : 'paused'))}
        onTimeUpdate={(event) => {
          if (!needsInitialSeek.current) {
            cursor.current = event.currentTarget.currentTime
            setTime(cursor.current)
          }
        }}
        onDurationChange={(event) => {
          const length = event.currentTarget.duration
          if (Number.isFinite(length) && length > 0) setDuration(length)
        }}
        onEnded={() => {
          const audio = media.current
          if (audio) {
            audio.currentTime = playbackStart
            cursor.current = playbackStart
            setTime(playbackStart)
            startPlayback()
          }
        }}
        onError={() => setState('error')}
      />
      <button
        type="button"
        className={classes('track-toggle pressable')}
        aria-label={controlLabel}
        onClick={toggle}
        disabled={loading}
      >
        {loading ? (
          <LoaderCircle className={classes('player-spinner')} size={18} aria-hidden="true" />
        ) : playing ? (
          <Pause size={18} aria-hidden="true" />
        ) : (
          <Play size={18} aria-hidden="true" />
        )}
      </button>
      <div className={classes('track-detail')}>
        <p title={track}>{track}</p>
        <input
          type="range"
          min={0}
          max={duration}
          step={0.1}
          value={Math.min(time, duration)}
          aria-label="音乐进度"
          aria-valuetext={`${clock(time)} / ${clock(duration)}`}
          style={{
            background: `linear-gradient(to right, var(--player-progress) ${(time / duration) * 100}%, var(--player-rail) 0)`,
          }}
          onChange={(event) => seek(event.currentTarget.valueAsNumber)}
        />
        {state === 'error' ? (
          <small className={classes('track-error')} role="status">
            播放失败，请点击重试
          </small>
        ) : (
          <div className={classes('track-times')}>
            <span>{clock(time)}</span>
            {state === 'blocked' && (
              <span className={classes('track-hint')} role="status">
                点击页面播放
              </span>
            )}
            <span>{clock(duration)}</span>
          </div>
        )}
      </div>
    </aside>
  )
}
