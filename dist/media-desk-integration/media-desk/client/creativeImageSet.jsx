import React from 'react'
import {chatKey} from '../src/project-chat.js'
import {getDesk,request,setDesk,useDesk} from './desk.js'
import {t} from './i18n.js'
import {CreativeSourceDiscovery} from './creativeSourceDiscovery.jsx'

const statuses = {draft:'待确认',queued:'等待生成',running:'正在生成',completed:'已完成',failed:'生成失败',paused:'已停止',unknown:'提交结果待核对'}
const editable = row=>['draft','failed','paused'].includes(row.status)
const imageFile = src=>/^media-desk\/files\/visual-[a-f\d]{32}\.(?:png|jpe?g|webp|gif)$/i.test(src || '') && '/' + src

export function CreativeImageSet({message,onEditingChange,onReceipt,onUseOutput}) {
  const {itemId,threadId,creativeImageSetId:setId} = message
  const key = chatKey(itemId,threadId)
  const live = useDesk(state=>state.projectChats[key]?.creativeImageSets?.[setId])
  const [editor,setEditor] = React.useState(null)
  const [busy,setBusy] = React.useState('')
  const [error,setError] = React.useState('')
  const [outputAction,setOutputAction] = React.useState(null)
  const [outputError,setOutputError] = React.useState(null)
  const sending = React.useRef(false)
  const mounted = React.useRef(false)
  const confirmation = React.useRef(null)
  React.useEffect(()=>{
    mounted.current = true
    return ()=>{ mounted.current = false }
  },[])
  React.useEffect(()=>{onEditingChange?.(Boolean(editor || busy))},[onEditingChange,editor,busy])
  if (!live) return null
  const images = live.images
  const generating = images.some(row=>['queued','running'].includes(row.status))
  const drafts = images.filter(row=>row.status === 'draft')
  const canEdit = !generating && images.some(editable)

  function openEditor(number) {
    if (!canEdit) return
    const rows = number ? images.filter(row=>row.number === number && editable(row)) : images.filter(editable)
    setEditor({version:live.version,provider:live.provider || '',ratio:live.ratio,rows:rows.map(({number,title,prompt})=>({number,title,prompt}))})
    setError('')
  }

  async function act(action,bits = {}) {
    if (sending.current) return
    sending.current = true
    setBusy(action)
    setError('')
    const canvas = getDesk().activeProjectCanvas
    const version = action === 'review' ? editor.version : live.version
    if (action === 'confirm' && confirmation.current?.version !== version) {
      confirmation.current = {version,id:crypto.randomUUID()}
    }
    try {
      const {set} = await request('chat/image-sets/action',{
        itemId,threadId,setId,version,canvasId:canvas?.itemId === itemId ? canvas.canvasId : undefined,action,
        ...(action === 'confirm' && {approvalId:confirmation.current.id}),...bits,
      })
      setDesk(current=>{
        const chat = current.projectChats[key]
        if ((chat?.creativeImageSets?.[setId]?.version || 0) > set.version) return {}
        return {projectChats:{...current.projectChats,[key]:{...chat,creativeImageSets:{...chat?.creativeImageSets,[setId]:set}}}}
      })
      if (action === 'review') setEditor(null)
      if (action === 'confirm') confirmation.current = null
    } catch (failure) { setError(failure.message) }
    finally {
      sending.current = false
      setBusy('')
    }
  }

  async function useOutput(action,number) {
    if (sending.current) return
    sending.current = true
    setOutputAction({number,action})
    setOutputError(null)
    const activeCanvas = getDesk().activeProjectCanvas
    try {
      const {material,nodeId,canvasId} = await request('chat/image-sets/output',{itemId,threadId,setId,number,action,
        ...(activeCanvas?.itemId === itemId && {connectionId:activeCanvas.connectionId,canvasId:activeCanvas.canvasId})})
      if (!mounted.current || getDesk().focusId !== itemId) return
      if (action === 'reference') onUseOutput(material)
      else onReceipt('canvas',{nodeId,canvasId})
    } catch (failure) { if (mounted.current) setOutputError({number,message:failure.message}) }
    finally {
      sending.current = false
      if (mounted.current) setOutputAction(null)
    }
  }

  function updateRow(number,field,value) {
    setEditor(current=>({...current,rows:current.rows.map(row=>row.number === number ? {...row,[field]:value} : row)}))
  }

  return <section className="md-creative-run" aria-label={t('图片组')}>
    <div className="md-creative-run-head">
      <strong>{live.title}</strong>
      <span>{t('{ready}/{total} 张已完成',{ready:images.filter(row=>row.status === 'completed').length,total:images.length})}</span>
    </div>
    {!editor && <p className="md-muted">{[live.route?.label,live.ratio,live.route?.size,
      !live.waitingForBatch && t('暂无费用估算，按模型实际用量结算。')].filter(Boolean).join(' · ')}</p>}
    {!!live.references.length && <p className="md-muted">{t('参考图')} · {live.references.join('、')}</p>}
    {!!live.documentTitles?.length && <p className="md-muted">{t('简报文档')} · {live.documentTitles.join('、')}</p>}
    <CreativeSourceDiscovery discovery={live.sourceDiscovery} />
    {editor && <form className="md-creative-run-fields" onSubmit={event=>{
      event.preventDefault()
      void act('review',{ratio:editor.ratio,provider:editor.provider,images:editor.rows})
    }}>
      <label className="md-creative-run-model">{t('图片模型')} <select value={editor.provider} onChange={e=>setEditor({...editor,provider:e.target.value})} disabled={Boolean(busy)}>
        <option value="">{t('跟随工作台默认')}</option>
        {editor.provider && !live.choices.some(row=>row.id === editor.provider) && <option value={editor.provider}>{editor.provider}</option>}
        {live.choices.map(row=><option value={row.id} key={row.id}>{row.label}</option>)}
      </select></label>
      <label>{t('画幅')} <input required pattern="[0-9]{1,2}:[0-9]{1,2}" maxLength={5} value={editor.ratio} disabled={Boolean(busy)}
        onChange={e=>setEditor({...editor,ratio:e.target.value})} /></label>
      {editor.rows.map(row=><fieldset className="md-creative-run-fields md-image-set-fields" key={row.number} disabled={Boolean(busy)}>
        <legend>{t('第 {n} 张',{n:row.number})}</legend>
        <label>{t('名称')} <input required maxLength={80} value={row.title} onChange={e=>updateRow(row.number,'title',e.target.value)} /></label>
        <label>{t('提示词')} <textarea required rows={3} maxLength={3000} value={row.prompt} onChange={e=>updateRow(row.number,'prompt',e.target.value)} /></label>
      </fieldset>)}
      <div className="md-creative-run-actions">
        <button type="submit" className="md-btn is-primary is-small" disabled={Boolean(busy) || editor.version !== live.version}>{t('更新生成预览')}</button>
        <button type="button" className="md-btn is-small" disabled={Boolean(busy)} onClick={()=>{setError('');setEditor(null)}}>{t('取消')}</button>
      </div>
      {editor.version !== live.version && <p role="alert">{t('组图已更新，请重新打开编辑。')}</p>}
    </form>}
    <ol className="md-creative-run-shots">
      {images.filter(row=>!editor?.rows.some(edit=>edit.number === row.number)).map(row=>{
        const src = imageFile(row.src)
        return <li key={row.number}>
          <div className="md-creative-run-head"><strong>{row.title}</strong><span role="status">{t(statuses[row.status])}</span></div>
          {src && <a href={src} download data-delivery-image={row.number} aria-label={t('下载图片《{title}》',{title:row.title})}>
            <img className="md-image-set-output" src={src} alt={row.title} loading="lazy" /></a>}
          {src && (onReceipt || onUseOutput) && <div className="md-creative-run-actions">
            {onReceipt && <button className="md-btn is-small" type="button" disabled={Boolean(outputAction || busy)}
              onClick={()=>useOutput('canvas',row.number)}>{t(outputAction?.number === row.number && outputAction.action === 'canvas' ? '正在定位…' : '在画布定位')}</button>}
            {onUseOutput && <button className="md-btn is-small" type="button" disabled={Boolean(outputAction || busy)}
              onClick={()=>useOutput('reference',row.number)}>{t(outputAction?.number === row.number && outputAction.action === 'reference' ? '正在引用…' : '引用这张图')}</button>}
          </div>}
          {outputError?.number === row.number && <p role="alert" className="md-msg-error">{outputError.message}</p>}
          {!src && !row.error && <details><summary>{t('提示词')}</summary><p>{row.prompt}</p></details>}
          {row.error && <p role="alert" className="md-msg-error">{row.error}</p>}
          {row.status === 'failed' && canEdit && !editor && <button className="md-btn is-small" type="button" disabled={Boolean(busy)}
            onClick={()=>openEditor(row.number)}>{t('修正这张图')}</button>}
          {row.status === 'unknown' && <button className="md-btn is-small" type="button" disabled={Boolean(busy) || Boolean(editor)}
            onClick={()=>act('recheck',{number:row.number})}>{t('复查原任务')}</button>}
        </li>
      })}
    </ol>
    {live.route?.error && <p role="alert" className="md-msg-error">{live.route.error}</p>}
    {live.notice && <p role="status" className="md-msg-note">{live.notice}</p>}
    {error && <p role="alert" className="md-msg-error">{error}</p>}
    {!editor && <div className="md-creative-run-actions">
      {canEdit && <button type="button" className="md-btn is-small" disabled={Boolean(busy)} onClick={()=>openEditor()}>{t('编辑组图')}</button>}
      {drafts.length > 0 && !generating && !live.waitingForBatch && <button type="button" className="md-btn is-primary is-small"
        disabled={Boolean(busy) || Boolean(live.route?.error)} onClick={()=>act('confirm')}>
        {t(busy === 'confirm' ? '正在提交组图…' : '确认生成 {n} 张',{n:drafts.length})}</button>}
      {images.some(row=>row.stoppable) && <button type="button" className="md-btn is-small" disabled={Boolean(busy)}
        onClick={()=>act('stop',{approvalId:live.activeApproval})}>{t(live.linkedRunId ? '停止组图后续提交' : '停止后续提交')}</button>}
    </div>}
  </section>
}
