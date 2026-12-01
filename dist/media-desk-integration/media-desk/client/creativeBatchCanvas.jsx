import React from 'react'
import { getDesk, openToonflowView, request } from './desk.js'
import { t } from './i18n.js'

export function CreativeBatchCanvas() {
  const frame = React.useRef(null)
  const [source,setSource] = React.useState(null)

  React.useEffect(()=>{
    let stopped = false, timer, address = '', connectionId, waitingAt = 0, attempts = 0
    const workerId = crypto.randomUUID()
    const receive = event=>{
      if (!address || event.source !== frame.current?.contentWindow || event.origin !== new URL(address).origin) return
      if (event.data?.type === 'deepoperation:canvas-connected' && typeof event.data.connectionId === 'string') connectionId = event.data.connectionId
      if (event.data?.type === 'deepoperation:canvas-disconnected' && connectionId === event.data.connectionId) {
        connectionId = undefined
        waitingAt = Date.now()
      }
    }
    const reset = ()=>{
      connectionId = undefined
      if (address) {
        address = ''
        setSource(null)
      }
    }
    async function poll() {
      let next = 4000
      try {
        const current = getDesk()
        const {needed,reconnect} = await request('chat/creative-batch/canvas',{workerId,connectionId,
          visibleItemId:current.focusId,visibleCanvasId:current.activeProjectCanvas?.canvasId,
          visibleConnectionId:current.activeProjectCanvas?.connectionId})
        if (stopped) return
        if (!needed || reconnect || address && !connectionId && Date.now() - waitingAt >= 15000) reset()
        if (needed && !address) {
          const url = await openToonflowView()
          if (stopped) return
          address = url
          waitingAt = Date.now()
          setSource({url,key:++attempts})
        }
        if (needed) next = 1400
      } catch (error) {
        if (stopped) return
        if (error.status === 403) { reset(); return }
        // Reuse the existing connection after a transient transport error.
      }
      if (!stopped) timer = setTimeout(poll,next)
    }
    window.addEventListener('message',receive)
    void poll()
    return ()=>{stopped = true; clearTimeout(timer); window.removeEventListener('message',receive)}
  },[])

  return source ? <iframe key={source.key} ref={frame} className="md-batch-canvas-worker" title={t('批次后台画布')} src={source.url} aria-hidden="true" tabIndex={-1} /> : null
}
