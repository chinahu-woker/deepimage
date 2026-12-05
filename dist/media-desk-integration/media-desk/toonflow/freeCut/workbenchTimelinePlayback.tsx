import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { resolveClientSettings, releaseTemporaryExportOutput, runRender, type ClientRenderResult } from '@/features/export/deps/renderer'
import { convertTimelineToComposition } from '@/features/export/utils/timeline-to-composition'
import { resolveMediaUrls } from '@/features/export/deps/media-library'
import { renderComposition } from '@/runtime/renderer/canvas-render-orchestrator'
import { EffectsPipeline } from '@/infrastructure/gpu-effects'
import { WorkbenchGrid } from '@/workbenchGrid'
import type { TimelinePlayback } from './workbenchTimeline'

type Variant = 'before' | 'after'
type Video = { url: string; result: ClientRenderResult }

async function renderPreview(snapshot: TimelinePlayback[Variant], sequenceId: TimelinePlayback['sequenceId'], signal: AbortSignal, onProgress: (progress:number) => void) {
  const sequence = snapshot.compositions.find(row => row.id === sequenceId)
  const width = sequence?.width ?? snapshot.projectMetadata?.width ?? 1920
  const height = sequence?.height ?? snapshot.projectMetadata?.height ?? 1080
  const scale = Math.min(1, 768 / Math.max(width,height))
  const resolution = {width:Math.max(2,Math.round(width * scale / 2) * 2),height:Math.max(2,Math.round(height * scale / 2) * 2)}
  const composition = convertTimelineToComposition(snapshot.tracks,snapshot.items,snapshot.transitions,snapshot.fps,width,height,
    null,null,snapshot.keyframes,sequence?.backgroundColor ?? snapshot.projectMetadata?.backgroundColor,snapshot.busAudioEq,snapshot.masterBusDb)
  if (!composition.durationInFrames || !snapshot.items.length) throw new Error('当前时间线没有可播放的内容。')
  composition.tracks = await resolveMediaUrls(composition.tracks,{useProxy:false,signal})
  const items = composition.tracks.flatMap(track=>track.items)
  const missing = items.find(item=>!item.compositionId && ['video','image','audio','lottie'].includes(item.type) && !('src' in item && item.src))
  if (missing) throw new Error(`无法读取素材「${missing.label}」。`)
  const {clientSettings,exportMode} = await resolveClientSettings({codec:'h264',quality:'medium',resolution},snapshot.fps)
  const hasEffects = items.some(item=>item.effects?.some(effect=>effect.enabled))
  if (hasEffects && !await EffectsPipeline.requestCachedDevice()) throw new Error('当前浏览器的 WebGPU 不可用，无法播放含画面特效的预览。')
  signal.throwIfAborted()
  // The editor renderer owns the nested composition store and the GPU effects context.
  const report = ({progress}: {progress:number})=>onProgress(progress)
  if (hasEffects || items.some(item=>item.compositionId)) return renderComposition({settings:clientSettings,composition,signal,onProgress:report})
  const {result} = await runRender({clientSettings,exportMode,composition,signal,onProgress:report})
  return result
}

function Playback({models}: {models: TimelinePlayback}) {
  const [variant,setVariant] = useState<Variant>('after')
  const [video,setVideo] = useState<Video>()
  const [progress,setProgress] = useState(0)
  const [error,setError] = useState('')
  const [attempt,setAttempt] = useState(0)
  const videos = useRef<Partial<Record<Variant, Video>>>({})
  const position = useRef(0)

  useEffect(() => {
    const cache = videos.current
    return () => {
      for (const value of Object.values(cache)) {
        URL.revokeObjectURL(value.url)
        void releaseTemporaryExportOutput(value.result)
      }
      delete cache.before
      delete cache.after
    }
  },[])

  useEffect(() => {
    const existing = videos.current[variant]
    setVideo(existing)
    setError('')
    setProgress(0)
    if (existing) return
    const controller = new AbortController()
    void renderPreview(models[variant],models.sequenceId,controller.signal,value=>{
      if (!controller.signal.aborted) setProgress(value)
    }).then(result=>{
      if (controller.signal.aborted) {
        void releaseTemporaryExportOutput(result)
        return
      }
      const value = {url:URL.createObjectURL(result.blob),result}
      videos.current[variant] = value
      setVideo(value)
    }).catch(failure=>{
      if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : '无法生成播放预览。')
    })
    return () => controller.abort()
  },[models,variant,attempt])

  const caption = variant === 'before' ? '改动前' : '改动后'
  return <>
    <div className="flex gap-2" role="group" aria-label="比较剪辑版本">
      {(['before','after'] as const).map(value=><Button key={value} type="button" size="sm" variant={variant === value ? 'default' : 'outline'}
        aria-pressed={variant === value} onClick={()=>{
          if (variant === value) return
          setVideo(undefined)
          setError('')
          setProgress(0)
          setVariant(value)
        }}>{value === 'before' ? '改动前' : '改动后'}</Button>)}
    </div>
    {video ? <video key={video.url} className="mx-auto h-full max-h-[62vh] max-w-full rounded-md bg-black"
      src={video.url} controls playsInline aria-label={caption} onLoadedMetadata={event=>{
        event.currentTarget.currentTime = Math.min(position.current, Math.max(0,event.currentTarget.duration - 0.04))
        if(variant === 'after')window.dispatchEvent(new CustomEvent('deepoperation:timeline-preview-ready',{detail:{requestId:models.requestId}}))
      }} onTimeUpdate={event=>{ position.current = event.currentTarget.currentTime }} onError={()=>{
        setVideo(undefined)
        setError('无法播放这份预览。')
      }} />
      : <div className="relative flex min-h-44 items-center justify-center overflow-hidden rounded-md bg-muted px-6 py-8">
        {error ? <div className="space-y-3 text-center">
          <p role="alert" className="text-sm">{error}</p>
          <Button type="button" variant="outline" size="sm" onClick={()=>{
            const current = videos.current[variant]
            if (current) {
              URL.revokeObjectURL(current.url)
              void releaseTemporaryExportOutput(current.result)
              delete videos.current[variant]
            }
            setAttempt(value=>value + 1)
          }}>重试预览</Button>
        </div> : <>
          <WorkbenchGrid className="workbenchPreviewGrid" />
          <p className="relative rounded-full bg-background px-3 py-1 text-sm" role="status">
            正在渲染{caption}预览{progress > 0 ? ` · ${Math.round(progress)}%` : ''}
          </p>
        </>}
      </div>}
  </>
}

export function WorkbenchTimelinePlaybackDialog() {
  const [preview,setPreview] = useState<TimelinePlayback>()
  const [version,setVersion] = useState(0)
  useEffect(()=>{
    const show = (event: Event) => {
      const {models,onOpen} = (event as CustomEvent<{models:TimelinePlayback;onOpen:()=>void}>).detail
      setVersion(0)
      setPreview(current=>current?.requestId === models.requestId ? current : models)
      onOpen()
    }
    const close = (event: Event) => {
      const requestId = (event as CustomEvent<string | null>).detail
      setPreview(current=>!requestId || current?.requestId === requestId ? undefined : current)
    }
    window.addEventListener('deepoperation:timeline-preview',show)
    window.addEventListener('deepoperation:timeline-preview-close',close)
    return ()=>{
      window.removeEventListener('deepoperation:timeline-preview',show)
      window.removeEventListener('deepoperation:timeline-preview-close',close)
    }
  },[])
  const choice = preview?.deliveryVariants?.[version]
  return <Dialog open={Boolean(preview)} onOpenChange={open=>{
    if (open) return
    if (preview) window.dispatchEvent(new CustomEvent('deepoperation:timeline-preview-dismissed',{detail:preview.requestId}))
    setPreview(undefined)
  }}>
    {preview && <DialogContent className="max-w-[min(90vw,840px)] max-h-[92vh] overflow-auto">
      <DialogHeader>
        <DialogTitle>{choice ? '预览交付版本' : '播放剪辑预览'}</DialogTitle>
        <DialogDescription>{choice ? '逐版查看构图、字幕和声音。确认后会在 FreeCut 创建独立序列。'
          : '比较改动前后的画面和声音。确认后可在助手消息中应用并保存。'}</DialogDescription>
      </DialogHeader>
      {!!preview.deliveryVariants?.length && <div className="flex flex-wrap gap-2" role="group" aria-label="选择交付版本">
        {preview.deliveryVariants.map(({name},index)=><Button key={name} type="button" size="sm" aria-pressed={version === index}
          variant={version === index ? 'default' : 'outline'} onClick={()=>setVersion(index)}>{name}</Button>)}
      </div>}
      <Playback key={`${preview.requestId}/${version}`} models={choice ? {...preview,after:choice.after} : preview} />
    </DialogContent>}
  </Dialog>
}
