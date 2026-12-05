import { useEffect, useState } from 'react'
import type { TranscriptSegment, TranscriptWord } from '@/features/media-library/transcription/types'

const scopeParams=new URLSearchParams(window.location.search)
const projectId=scopeParams.get('projectId'),groupId=scopeParams.get('groupId')
const endpoint = `/media-desk/v2/projects/${encodeURIComponent(projectId || '')}/freecut/audio/`
const fileLimit = 25 * 1024 * 1024

interface RelayModel {
  id: string
  label: string
}

interface RelayCatalog {
  scope: string | null
  speech: RelayModel[]
  defaultSpeech: string
  asr: RelayModel[]
}

async function request(path: string, init?: RequestInit) {
  if(!projectId || !groupId)throw new Error('请从创作项目打开剪辑工程。')
  const operationId=init?.method === 'POST' ? crypto.randomUUID() : undefined
  let response = await fetch(endpoint + path+'?groupId='+encodeURIComponent(groupId), { cache: 'no-store', ...init,...(operationId && {headers:{...init?.headers,'x-studio-operation-id':operationId}}) })
  if(operationId) {
    const cancel=()=>{void fetch(endpoint+'operations/'+operationId,{method:'POST'}).catch(()=>{})}
    init?.signal?.addEventListener('abort',cancel,{once:true})
    try {
      const deadline = Date.now() + 10 * 60_000
      while(response.status === 202) {
        if(Date.now() > deadline){cancel();throw new Error('音频处理超时，请稍后重试。')}
        await new Promise<void>((resolve,reject)=>{const stop=()=>{clearTimeout(timer);reject(init?.signal?.reason)};const timer=window.setTimeout(()=>{init?.signal?.removeEventListener('abort',stop);resolve()},1500);init?.signal?.addEventListener('abort',stop,{once:true})})
        init?.signal?.throwIfAborted()
        response=await fetch(endpoint+'operations/'+operationId,{cache:'no-store',signal:init?.signal})
      }
    }finally{init?.signal?.removeEventListener('abort',cancel)}
  }
  if (response.ok) return response
  const body = await response.json().catch(() => null)
  throw new Error(body?.error || '无法连接工作台中转站，请重试。')
}

async function getCatalog(signal?: AbortSignal): Promise<RelayCatalog> {
  const response = await request('models', { signal })
  const catalog = await response.json()
  if (!Array.isArray(catalog.speech) || !Array.isArray(catalog.asr)) throw new Error('工作台中转站模型列表无效。')
  return catalog
}

export function useWorkbenchAudioCatalog(active: boolean) {
  const [result, setResult] = useState<{ catalog: RelayCatalog | null; error: string; pending: boolean }>({ catalog: null, error: '', pending: true })
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    if (!active) return
    const controller = new AbortController()
    setResult({ catalog: null, error: '', pending: true })
    getCatalog(controller.signal).then(catalog => {
      if (!controller.signal.aborted) setResult({ catalog, error: '', pending: false })
    }, error => {
      if (!controller.signal.aborted) setResult({ catalog: null, error: error.message, pending: false })
    })
    return () => controller.abort()
  }, [active, revision])
  return { ...result, refresh: () => setRevision(value => value + 1) }
}

export async function generateWorkbenchSpeech(scope: string, model: string, text: string, signal: AbortSignal) {
  const response = await request('speech', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ scope, model, text }),
    signal,
  })
  const blob = await response.blob()
  const format = response.headers.get('x-audio-format')
  if (!format || !blob.type.startsWith('audio/') || !blob.size) throw new Error('中转站返回的配音文件无效。')
  return new File([blob], '配音-' + text.slice(0, 18).replace(/[\\/:*?"<>|\s]+/g, '-') + '.' + format, { type: blob.type })
}

interface RelayTranscript {
  model: string
  text: string
  segments: TranscriptSegment[]
  words: TranscriptWord[]
}

export interface WorkbenchAsrSelection {
  scope: string
  model: string
}

export async function getWorkbenchAsrSelection(signal?: AbortSignal): Promise<WorkbenchAsrSelection> {
  const { scope, asr: [model] } = await getCatalog(signal)
  if (!scope) throw new Error('请先在工作台登录中转站。')
  if (!model) throw new Error('当前中转站没有可用的语音转写模型。')
  return { scope, model: model.id }
}

export function getRelayCaptionSegments({ segments, words }: RelayTranscript): TranscriptSegment[] {
  if (!words.length) return segments
  const timed = segments.map(segment => ({ ...segment, words: [] as TranscriptWord[] }))
  for (const word of words) {
    const middle = (word.start + word.end) / 2
    const sentence = timed.find(segment => segment.start <= middle && middle < segment.end)
    if (sentence) sentence.words.push(word)
    else timed.push({ ...word, words: [word] })
  }
  return timed
}

const fileSizeMessage = '源素材的音频超过 25 MB，请导入较短的音频或截取后的独立视频。'
export type TranscriptionRange = {start:number; end:number}

export async function prepareWorkbenchAudio(file: File, duration: number, signal: AbortSignal, range?: TranscriptionRange): Promise<File> {
  if (!range && /\.(wav|mp3|m4a|ogg|webm|flac|opus|aac|amr|wma)$/i.test(file.name) && file.type.startsWith('audio/') && file.size <= fileLimit) return file
  if (duration > (fileLimit - 64) / 32000) throw new Error(fileSizeMessage)
  const { ALL_FORMATS, BlobSource, BufferTarget, Conversion, Input, Output, WavOutputFormat } = await import('mediabunny')
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS })
  const target = new BufferTarget()
  try {
    const output = new Output({ format: new WavOutputFormat(), target })
    const conversion = await Conversion.init({ input, output, tracks: 'primary', video: { discard: true }, audio: { codec: 'pcm-s16', sampleRate: 16000, numberOfChannels: 1 }, trim:range, showWarnings: false })
    signal.throwIfAborted()
    if (!conversion.isValid) throw new Error('无法读取这份素材的音轨。')
    const cancel = () => { void conversion.cancel().catch(() => {}) }
    signal.addEventListener('abort', cancel, { once: true })
    try {
      await conversion.execute()
    } finally {
      signal.removeEventListener('abort', cancel)
    }
    if (!target.buffer?.byteLength) throw new Error('无法读取这份素材的音轨。')
    return new File([target.buffer], 'source.wav', { type: 'audio/wav' })
  } finally {
    input.dispose()
  }
}

export async function transcribeWorkbenchMedia(selection: WorkbenchAsrSelection, file: File, language: string | undefined, duration: number, signal: AbortSignal, range?: TranscriptionRange): Promise<RelayTranscript> {
  const clipDuration = range ? range.end - range.start : duration
  signal.throwIfAborted()
  const audio = await prepareWorkbenchAudio(file, clipDuration, signal, range)
  if (audio.size > fileLimit) throw new Error(fileSizeMessage)
  const body = new FormData()
  body.set('scope', selection.scope)
  body.set('model', selection.model)
  body.set('file', audio)
  if (clipDuration > 0) body.set('duration', String(clipDuration))
  if (language) body.set('language', language)
  const response = await request('transcriptions', { method: 'POST', signal, body })
  const result: RelayTranscript = await response.json()
  if (!range?.start) return result
  return {...result,segments:result.segments.map(row=>({...row,start:row.start + range.start,end:row.end + range.start})),
    words:result.words.map(row=>({...row,start:row.start + range.start,end:row.end + range.start}))}
}
