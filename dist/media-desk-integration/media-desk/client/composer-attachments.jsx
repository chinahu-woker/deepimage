import React from 'react'
import { Icon,IconButton } from './ui.jsx'
import { t } from './i18n.js'
import { projectMaterialKey,previewUrl } from '../src/material-mention.js'
import { request } from './desk.js'

function AttachmentVisual({row}) {
  const [failed,setFailed]=React.useState(false)
  const [captured,setCaptured]=React.useState(null)
  const thumbnail=row.preview || row.poster || (row.kind === 'video' && row.id && row.itemId ? previewUrl(row) : '')
  const src=thumbnail || row.src
  React.useEffect(()=>{setFailed(false);setCaptured(null)},[src])
  if(!failed && (captured || src && (row.kind === 'image' || thumbnail)))return <img src={captured || src} alt="" loading="lazy" decoding="async" onError={()=>setFailed(true)}/>
  if(!failed && src && row.kind === 'video')return <video src={src.split('#')[0]+'#t=0.1'} muted playsInline preload="metadata" onError={()=>setFailed(true)} onLoadedData={event=>{
    const video=event.currentTarget
    try {
      const canvas=document.createElement('canvas');canvas.width=144;canvas.height=Math.max(1,Math.round(144*video.videoHeight/video.videoWidth))
      canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height)
      setCaptured(canvas.toDataURL('image/jpeg',.8))
      video.pause();video.removeAttribute('src');video.load()
    }catch{setFailed(true)}
  }}/>
  return <span className="md-attachment-file"><Icon name={row.kind === 'video' ? 'film' : row.kind === 'audio' ? 'play' : 'document'} size={23}/>{row.kind === 'text' && row.text && <small>{row.text.slice(0,90)}</small>}</span>
}

export function ComposerAttachments({materials,pending=[],onRemove,disabled,onRetry,onDismissPending}) {
  const [preview,setPreview]=React.useState(null)
  const dialog=React.useRef(null)
  const opener=React.useRef(null)
  React.useLayoutEffect(()=>{if(preview)dialog.current?.showModal()},[preview])
  if(!materials.length && !pending.length)return null
  const close=()=>dialog.current?.close()
  async function open(row,button) {
    opener.current=button
    const reading=row.kind === 'text' && !row.text && row.itemId && row.id
    setPreview({...row,reading})
    if(!reading)return
    try {
      const catalog=await request('project/materials?id='+encodeURIComponent(row.itemId))
      const original=[...(catalog.materials || []),...(catalog.references || [])].find(item=>item.id === row.id)
      if(!original)throw new Error(t('这份素材已更新，请重新选择。'))
      setPreview(current=>current?.id === row.id ? {...current,text:original.text,reading:false} : current)
    }catch(error){setPreview(current=>current?.id === row.id ? {...current,reading:false,error:error.message} : current)}
  }
  return <div className="md-composer-attachments" aria-label={t('已添加的素材')}>
    <div className="md-composer-attachment-list" role="list">
      {materials.map((row,index)=><div className="md-composer-attachment" role="listitem" key={row.id || projectMaterialKey(row)}>
        <button type="button" className="md-attachment-preview" aria-label={t('预览 {name}',{name:row.title})} title={row.title}
          onClick={event=>open(row,event.currentTarget)}>
          <AttachmentVisual row={row}/>
          {row.kind === 'video' && <span className="md-attachment-play"><Icon name="play" size={14}/></span>}
          <span className="md-attachment-name">{row.title || t('参考素材')}</span>
        </button>
        <IconButton icon="close" size={12} className="md-attachment-remove" label={t('移除 {name}',{name:row.title || t('素材')})} disabled={disabled} onClick={()=>onRemove(index)}/>
      </div>)}
      {pending.map(row=><div className="md-composer-attachment" role="listitem" key={row.id} data-state={row.error ? 'error' : 'uploading'}>
        <div className="md-attachment-preview"><AttachmentVisual row={row}/><span className="md-attachment-name">{row.error ? t('上传失败') : t('正在上传…')}</span></div>
        {row.error && <><button type="button" className="md-attachment-retry" disabled={disabled} aria-label={t('重试上传 {name}',{name:row.title})} title={row.error} onClick={()=>onRetry(row)}><Icon name="refresh" size={16}/></button>
          <IconButton icon="close" size={12} className="md-attachment-remove" label={t('移除 {name}',{name:row.title})} disabled={disabled} onClick={()=>onDismissPending(row.id)}/></>}
      </div>)}
    </div>
    <span className="md-composer-attachment-count">{t('{n} 个附件',{n:materials.length+pending.length})}</span>
    {preview && <dialog ref={dialog} className="md-attachment-dialog" aria-label={t('素材预览')} onKeyDown={event=>{if(event.key === 'Escape')event.stopPropagation()}}
      onClose={()=>{setPreview(null);opener.current?.focus({preventScroll:true})}}>
      <header><strong>{preview.title || t('参考素材')}</strong><IconButton icon="close" label={t('关闭预览')} onClick={close}/></header>
      {preview.kind === 'image' ? <img src={preview.src || preview.preview} alt={preview.title}/> : preview.kind === 'video' ? <video src={preview.src} poster={preview.preview || (preview.id && preview.itemId ? previewUrl(preview) : undefined)} controls preload="metadata" playsInline/> : preview.kind === 'audio' ? <audio src={preview.src} controls preload="metadata"/> : <pre tabIndex={0}>{preview.reading ? t('正在读取文档…') : preview.error || preview.text || t('没有可提取的正文，请打开原文件查看。')}</pre>}
      {preview.src && <a href={preview.src} target="_blank" rel="noreferrer">{t('打开原文件')}</a>}
    </dialog>}
  </div>
}
