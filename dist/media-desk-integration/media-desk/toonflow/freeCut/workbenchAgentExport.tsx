import { useEffect, useRef } from 'react'
import { useClientRender } from '@/features/export/hooks/use-client-render'
import { getExportableSequence } from '@/features/export/deps/timeline-compositions'
import { useBrokenMediaIds } from '@/features/export/deps/media-library'
import { getExportRange, getTimelineDurationFrames } from '@/features/export/utils/export-range'
import { scaledResolution } from '@/features/export/utils/export-options'
import { sendWorkbenchExport, type WorkbenchExportRequest } from './workbench'
import { deliverySequencePrefix } from './workbenchTimeline'

export type AgentExportState = {
  status: 'rendering' | 'saving' | 'completed' | 'failed'
  progress?: number
  error?: string
}
export type AgentExportRequest = WorkbenchExportRequest & {
  id: string
  sequenceName?: string
  verify?: () => Promise<void>
  report: (state: AgentExportState) => void
}

export function WorkbenchAgentExport() {
  const { startExport, status, progress, result, error, resetState } = useClientRender()
  const brokenMediaIds = useBrokenMediaIds()
  const latestBroken = useRef(brokenMediaIds)
  latestBroken.current = brokenMediaIds
  const pending = useRef<AgentExportRequest | undefined>(undefined)
  const saving = useRef(false)

  useEffect(() => {
    function start(event: Event) {
      const { request, accept } = (event as CustomEvent<{
        request: AgentExportRequest
        accept: (failure?: string) => void
      }>).detail
      if (pending.current) return accept('已有成片正在导出，请等它完成。')
      const sequence = getExportableSequence(request.sequenceId)
      if (sequence.id !== request.sequenceId) return accept('发起导出时的序列已关闭，请重新选择序列。')
      const { width, height, inPoint, outPoint, items } = sequence
      const marked = request.options?.range === 'marked'
      const range = getExportRange({
        timelineDurationFrames: getTimelineDurationFrames(items), inPoint, outPoint, renderWholeProject: !marked,
      })
      if (!range.duration) return accept('当前导出范围没有内容。')
      const missing = items.find(item => item.from < range.end && item.from + item.durationInFrames > range.start &&
        item.mediaId && latestBroken.current.includes(item.mediaId))
      if (missing) return accept(`无法读取素材「${missing.label}」，请在剪辑页重新链接素材。`)
      const shortEdge = request.options?.shortEdge
      pending.current = request.revision.startsWith('delivery/') || sequence.id?.startsWith(deliverySequencePrefix)
        ? {...request,sequenceName:sequence.name}
        : request
      accept()
      // 启动失败时必须释放 pending，否则之后所有导出都会被拒绝。
      void Promise.resolve().then(() => startExport({
        codec: 'h264', mode: 'video', videoContainer: 'mp4', quality: 'medium',
        resolution: scaledResolution(width, height, shortEdge ? shortEdge / Math.min(width, height) : 1),
        outputFps: request.options?.fps, subtitleMode: request.options?.subtitleMode ?? 'burn', renderWholeProject: !marked, smartCopy: true,
      }, sequence)).catch(cause => {
        const active = pending.current
        pending.current = undefined
        active?.report({ status: 'failed', error: cause instanceof Error ? cause.message : '导出未能启动。' })
      })
    }
    window.addEventListener('deepoperation:agent-export', start)
    return () => window.removeEventListener('deepoperation:agent-export', start)
  }, [startExport])

  useEffect(() => {
    const request = pending.current
    if (!request) return
    const finish = (state: AgentExportState) => {
      pending.current = undefined
      saving.current = false
      request.report(state)
      resetState()
    }
    if (status === 'failed' || status === 'cancelled') {
      finish({ status: 'failed', error: error || '导出已取消。' })
    } else if (status === 'completed' && result && !saving.current) {
      saving.current = true
      request.report({ status: 'saving' })
      const subtitle = request.options?.subtitleMode === 'sidecar' ? result.subtitleSidecar?.content ?? null : undefined
      void Promise.resolve().then(request.verify).then(() => sendWorkbenchExport(result.blob, {
        ...request, exportRange:request.options?.range ?? 'full',
      }, subtitle)).then(
        () => finish({ status: 'completed' }),
        cause => finish({ status: 'failed', error: cause instanceof Error ? cause.message : '成片保存失败。' }),
      )
    } else if (status !== 'idle' && !saving.current) {
      request.report({ status: 'rendering', progress })
    }
  }, [error, progress, resetState, result, status])

  return null
}
