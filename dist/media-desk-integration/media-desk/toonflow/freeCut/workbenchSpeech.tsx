import { useEffect, useId, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { importMediaLibraryService, useMediaLibraryStore } from '@/features/editor/deps/media-library'
import { insertTtsResult } from '@/features/editor/services/tts-insert-result'
import { useTtsGenerateDialogStore } from '@/shared/state/tts-generate-dialog'
import { generateWorkbenchSpeech, useWorkbenchAudioCatalog } from './workbenchAudio'
import { WorkbenchGrid } from './workbenchGrid'

export function WorkbenchSpeechPanel({ active = true, initialText = '', sourceItemId }: { active?: boolean; initialText?: string; sourceItemId?: string | null }) {
  const id = useId()
  const projectId = useMediaLibraryStore(state => state.currentProjectId)
  const { catalog, error: catalogError, pending, refresh } = useWorkbenchAudioCatalog(active)
  const [selected, setSelected] = useState('')
  const model = catalog?.speech.some(row => row.id === selected) ? selected : catalog?.defaultSpeech
  const [text, setText] = useState(initialText)
  const [busy, setBusy] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<{ file: File; url: string; projectId: string; model: string } | null>(null)
  const [saved, setSaved] = useState(false)
  const generation = useRef<AbortController | null>(null)
  useEffect(() => () => generation.current?.abort(), [])
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url) }, [result])

  async function generate() {
    if (!catalog?.scope || !model || !projectId || !text.trim() || generation.current || saving) return
    const controller = new AbortController()
    generation.current = controller
    setBusy(true)
    setError('')
    try {
      const file = await generateWorkbenchSpeech(catalog.scope, model, text.trim(), controller.signal)
      if (controller.signal.aborted || useMediaLibraryStore.getState().currentProjectId !== projectId) return
      setResult({ file, url: URL.createObjectURL(file), projectId, model })
      setSaved(false)
    } catch (error) {
      if (!controller.signal.aborted) setError(error instanceof Error ? error.message : '配音生成失败。')
    } finally {
      generation.current = null
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  async function save() {
    if (!result || !projectId || result.projectId !== projectId || saving || saved) return
    setSaving(true)
    setError('')
    const load = useMediaLibraryStore.getState().loadMediaItems
    const tags = ['ai-generated', 'tts-engine:relay', 'relay-model:' + result.model]
    try {
      const { mediaLibraryService } = await importMediaLibraryService()
      if (sourceItemId) {
        // The timeline item uses this URL until its media ID is resolved from storage.
        const timelineUrl = URL.createObjectURL(result.file)
        const outcome = await insertTtsResult({ file: result.file, objectUrl: timelineUrl, tags, projectId, sourceItemId }, load, '无法导入配音。')
        if (!outcome.ok || !outcome.inserted) URL.revokeObjectURL(timelineUrl)
        if (!outcome.ok) throw new Error(outcome.message)
        if (outcome.inserted) toast.success('配音已添加到时间线。')
        else toast.success('配音已添加到素材库。')
      } else {
        await mediaLibraryService.importGeneratedAudio(result.file, projectId, { tags })
        await load()
        toast.success('配音已添加到素材库。')
      }
      setSaved(true)
    } catch (error) {
      setError(error instanceof Error ? error.message : '无法导入配音。')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id + '-model'}>工作台中转站模型</Label>
        <Button size="sm" variant="ghost" onClick={refresh} disabled={pending || busy || saving}>刷新</Button>
      </div>
      {catalogError && <p role="alert" className="text-xs text-destructive">{catalogError}</p>}
      {pending && <p role="status" className="text-xs text-muted-foreground">正在读取模型…</p>}
      {catalog && !catalog.scope && <p className="text-xs text-muted-foreground">请先在工作台登录中转站。</p>}
      {catalog?.scope && !catalog.speech.length && <p className="text-xs text-muted-foreground">当前中转站没有可用的配音模型。</p>}
      {!!catalog?.speech.length && (
        <select id={id + '-model'} className="w-full rounded-md border border-border bg-background px-2 py-1.5 text-sm" value={model} onChange={event => setSelected(event.target.value)} disabled={busy || saving}>
          {catalog.speech.map(row => <option key={row.id} value={row.id}>{row.label}</option>)}
        </select>
      )}
      <Label htmlFor={id + '-text'}>配音文案</Label>
      <Textarea id={id + '-text'} value={text} onChange={event => setText(event.target.value)} placeholder="输入要朗读的文字" rows={4} maxLength={20000} disabled={busy || saving} />
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
      {busy && <div role="status" className="relative isolate overflow-hidden rounded-md border border-border py-3 text-center text-sm"><WorkbenchGrid className="workbenchPreparingGrid" /><span className="relative">中转站正在生成配音…</span></div>}
      <Button size="sm" onClick={generate} disabled={!model || !projectId || !text.trim() || busy || saving}>生成配音</Button>
      {result?.projectId === projectId && (
        <div className="space-y-2">
          <audio controls src={result.url} aria-label="试听配音" className="w-full" />
          <Button size="sm" variant="outline" onClick={save} disabled={busy || saving || saved}>
            {saved ? '已添加' : saving ? '正在添加…' : sourceItemId ? '添加到时间线' : '添加到素材库'}
          </Button>
        </div>
      )}
    </div>
  )
}

export function WorkbenchAudioPanel({ active }: { active: boolean }) {
  return (
    <div className="h-full space-y-4 overflow-y-auto p-3">
      <h2 className="text-sm font-semibold">配音生成</h2>
      <WorkbenchSpeechPanel active={active} />
      <div className="space-y-1 border-t border-border pt-3">
        <h2 className="text-sm font-semibold">配乐生成</h2>
        <p className="text-xs text-muted-foreground">当前中转站没有可用的音乐生成渠道。可以在素材库导入配乐。</p>
      </div>
    </div>
  )
}

export function WorkbenchSpeechDialog() {
  const { isOpen, initialText, sourceItemId, close } = useTtsGenerateDialogStore()
  return (
    <Dialog open={isOpen} onOpenChange={open => { if (!open) close() }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>配音生成</DialogTitle>
          <DialogDescription>使用工作台中转站的配音模型。</DialogDescription>
        </DialogHeader>
        {isOpen && <WorkbenchSpeechPanel key={sourceItemId ?? initialText} initialText={initialText} sourceItemId={sourceItemId} />}
      </DialogContent>
    </Dialog>
  )
}
