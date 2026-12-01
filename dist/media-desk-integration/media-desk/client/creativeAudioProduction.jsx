import React from 'react'
import { chatKey } from '../src/project-chat.js'
import { request, setDesk, useDesk } from './desk.js'
import { t } from './i18n.js'
import { CreativeSourceDiscovery } from './creativeSourceDiscovery.jsx'

const labels = {book:'有声书',podcast:'播客',dialogue:'对白配音'}
const statuses = {draft:'待确认',queued:'等待配音',running:'正在配音',completed:'已完成',failed:'配音失败',paused:'已停止',unknown:'提交结果待核对'}
const editable = row=>['draft','paused','failed'].includes(row.status)
const audioFile = src=>/^media-desk\/files\/(?:speech-[a-f\d-]{36}\.(?:mp3|wav|opus|aac|flac)|audio-c_[\w-]+\.mp3)$/iu.test(src || '') && '/' + src

export function CreativeAudioProduction({message}) {
  const {itemId,threadId,creativeAudioProductionId:productionId} = message
  const key = chatKey(itemId,threadId)
  const job = useDesk(state=>state.projectChats[key]?.creativeAudioProductions?.[productionId])
  const [editor,setEditor] = React.useState(null)
  const [busy,setBusy] = React.useState('')
  const [error,setError] = React.useState('')
  const sending = React.useRef(false)
  const approval = React.useRef(null)
  if (!job) return null
  const ready = job.lines.filter(row=>row.status === 'completed').length
  const pending = job.lines.filter(row=>row.status === 'draft').length
  const working = job.lines.some(row=>['queued','running'].includes(row.status))
  const canEdit = !working && job.lines.some(editable)
  const output = audioFile(job.output?.src)

  function edit(number) {
    const lines = job.lines.filter(row=>editable(row) && (number == null || number === row.number))
    const lockedVoices = new Set(job.lines.filter(row=>['completed','unknown'].includes(row.status)).map(row=>row.speaker))
    setEditor({version:job.version,provider:job.provider || '',lines:lines.map(({number,speaker,text})=>({number,speaker,text})),
      voices:job.voices.map(row=>({...row,locked:lockedVoices.has(row.name)}))})
    setError('')
  }

  async function act(action,fields={}) {
    if (sending.current) return
    sending.current = true
    setBusy(action)
    setError('')
    const version = action === 'review' ? editor.version : job.version
    if (action === 'confirm' && approval.current?.version !== version) approval.current = {version,id:crypto.randomUUID()}
    try {
      const {production} = await request('chat/audio-production/action',{itemId,threadId,productionId,action,version,...fields,
        ...(action === 'confirm' && {approvalId:approval.current.id}),...(action === 'stop' && {approvalId:job.activeApproval})})
      setDesk(current=>{
        const chat = current.projectChats[key]
        const jobs = chat?.creativeAudioProductions || {}
        if ((jobs[productionId]?.version || 0) > production.version) return {}
        return {projectChats:{...current.projectChats,[key]:{...chat,creativeAudioProductions:{...jobs,[productionId]:production}}}}
      })
      if (action === 'review') setEditor(null)
      if (action === 'confirm') approval.current = null
    } catch (failure) { setError(failure.message) }
    finally { sending.current = false; setBusy('') }
  }

  return <section className="md-creative-run md-audio-production" aria-label={t('音频制作任务')}>
    <div className="md-creative-run-head"><strong>{job.title}</strong>
      <span role="status">{t('{ready}/{total} 段已完成',{ready,total:job.lines.length})}</span></div>
    <p className="md-muted">{[t(labels[job.kind]),job.model,job.voices.map(row=>row.name).join('、')].filter(Boolean).join(' · ')}</p>
    <CreativeSourceDiscovery discovery={job.sourceDiscovery} />
    {output && <div className="md-audio-production-output">
      <audio controls preload="metadata" src={output} aria-label={t('整集音频')} />
      <div className="md-creative-run-actions"><a className="md-btn is-small" href={output} download={job.title + '.mp3'}>{t('下载 MP3')}</a>
        <span className="md-muted">{t('已保存到项目素材')}</span></div>
    </div>}
    {job.assemblyError && <p className="md-msg-error" role="alert">{t(job.assemblyError)}</p>}
    {ready === job.lines.length && !output && !job.assemblyError && <p className="md-muted" role="status">{t('正在合成整集音频…')}</p>}
    {editor && <form className="md-creative-run-fields" onSubmit={event=>{
      event.preventDefault()
      void act('review',{provider:editor.provider,lines:editor.lines,voices:editor.voices})
    }}>
      <label className="md-creative-run-model">{t('配音模型')} <select value={editor.provider} disabled={Boolean(busy)} onChange={event=>setEditor({...editor,provider:event.target.value})}>
        <option value="">{t('跟随工作台默认')}</option>
        {editor.provider && !job.choices.some(row=>row.id === editor.provider) && <option value={editor.provider}>{editor.provider}</option>}
        {job.choices.map(row=><option value={row.id} key={row.id}>{row.label}</option>)}
      </select></label>
      {editor.voices.map((row,index)=>row.locked ? null : <label key={row.name}>{t('{name}的声音',{name:row.name})}
        <textarea rows={2} required maxLength={240} value={row.description} disabled={Boolean(busy)} onChange={event=>{
          const value = event.target.value
          setEditor(current=>({...current,voices:current.voices.map((voice,i)=>i === index ? {...voice,description:value} : voice)}))
        }} />
      </label>)}
      {editor.lines.map(row=><React.Fragment key={row.number}>
        {editor.voices.length > 1 && <label className="md-creative-run-model">{t('第 {n} 段说话人',{n:row.number})}
          <select value={row.speaker} disabled={Boolean(busy)} onChange={event=>{
            const speaker = event.target.value
            setEditor(current=>({...current,lines:current.lines.map(line=>line.number === row.number ? {...line,speaker} : line)}))
          }}>{editor.voices.map(voice=><option key={voice.name} value={voice.name}>{voice.name}</option>)}</select>
        </label>}
        <label>{t('第 {n} 段',{n:row.number})} · {row.speaker}
        <textarea rows={3} required maxLength={500} value={row.text} disabled={Boolean(busy)} onChange={event=>{
          const value = event.target.value
          setEditor(current=>({...current,lines:current.lines.map(line=>line.number === row.number ? {...line,text:value} : line)}))
        }} />
        </label></React.Fragment>)}
      {editor.version !== job.version && <p role="alert">{t('音频任务已更新，请重新打开编辑。')}</p>}
      <div className="md-creative-run-actions">
        <button type="submit" className="md-btn is-primary is-small" disabled={Boolean(busy) || editor.version !== job.version}>{t('更新配音预览')}</button>
        <button type="button" className="md-btn is-small" disabled={Boolean(busy)} onClick={()=>{setEditor(null);setError('')}}>{t('取消')}</button>
      </div>
    </form>}
    <ol className="md-creative-run-shots">
      {job.lines.filter(row=>!editor?.lines.some(line=>line.number === row.number)).map(row=>{
        const src = audioFile(row.src)
        return <li key={row.number}>
          <div className="md-creative-run-head"><strong>{t('第 {n} 段',{n:row.number})} · {row.speaker}</strong>
            <span>{t(statuses[row.status])}</span></div>
          <details open={row.status === 'failed' ? true : undefined}>
            <summary>{t('台词')}</summary><p>{row.text}</p>
            {src && <audio controls preload="none" src={src} aria-label={t('第 {n} 段配音',{n:row.number})} />}
          </details>
          {row.error && <p className="md-msg-error" role="alert">{row.error}</p>}
          <div className="md-creative-run-actions">
            {row.status === 'failed' && canEdit && !editor && <button className="md-btn is-small" type="button" disabled={Boolean(busy)}
              onClick={()=>edit(row.number)}>{t('修正这段台词')}</button>}
            {row.status === 'unknown' && <button className="md-btn is-small" type="button" disabled={Boolean(busy) || Boolean(editor)}
              onClick={()=>act('recheck',{number:row.number})}>{t('复查原任务')}</button>}
            {row.status === 'unknown' && <button className="md-btn is-small" type="button" disabled={Boolean(busy) || Boolean(editor)}
              onClick={()=>act('replaceUnknown',{number:row.number})}>{t('核对用量后准备重做')}</button>}
          </div>
        </li>
      })}
    </ol>
    {!editor && <div className="md-creative-run-actions">
      {canEdit && <button className="md-btn is-small" type="button" disabled={Boolean(busy)} onClick={()=>edit()}>{t('编辑台词与声音')}</button>}
      {!working && pending > 0 && !job.routeError && <button className="md-btn is-primary is-small" type="button" disabled={Boolean(busy)} onClick={()=>act('confirm')}>
        {t('确认生成 {n} 段配音',{n:pending})}</button>}
      {working && job.lines.some(row=>row.stoppable) && <button className="md-btn is-small" type="button" disabled={Boolean(busy)}
        onClick={()=>act('stop')}>{t('停止后续提交')}</button>}
      {job.assemblyError && <button className="md-btn is-small" type="button" disabled={Boolean(busy)} onClick={()=>act('assemble')}>{t('重试合成')}</button>}
    </div>}
    {pending > 0 && !job.routeError && !editor && <p className="md-muted">{t('暂无配音费用估算，按中转站实际用量结算。')}</p>}
    {job.lines.some(row=>row.replacesUnknown) && !editor && <p className="md-muted">{t('原请求可能已扣费。确认生成后将发送新的配音请求。')}</p>}
    {job.routeError && <p className="md-msg-error" role="alert">{t(job.routeError)}</p>}
    {job.notice && <p className="md-muted" role="status">{t(job.notice)}</p>}
    {error && <p className="md-msg-error" role="alert">{error}</p>}
  </section>
}
