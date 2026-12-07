import React from 'react'
import {importSnapshot,subscribeImports,controlImport,restoreImports,uploadLargeMedia} from './media-import-queue.js'

const size=bytes=>bytes>=1024**3 ? (bytes/1024**3).toFixed(1)+' GB' : Math.round(bytes/1024**2)+' MB'
export function MediaImportProgress() {
  React.useEffect(()=>{void restoreImports()},[])
  const rows=React.useSyncExternalStore(subscribeImports,importSnapshot)
  if(!rows.length)return null
  const ready=rows.filter(r=>r.state==='ready').length
  return <details className="md-media-imports" open={rows.some(r=>r.state==='error')}>
    <summary>导入素材 · {ready}/{rows.length} 已保存</summary>
    <div className="md-media-import-list">{rows.map(row=><article key={row.key}>
      <strong title={row.name}>{row.name}</strong>
      <span role="status">{({queued:'等待导入',checking:`正在核对原片 · ${size(row.checkedBytes || 0)} / ${size(row.size)}`, uploading:`${size(row.offset)} / ${size(row.size)}`,verifying:'正在校验并保存',paused:row.needsFile?'已保留进度，请重新选择原文件继续':'已暂停，可继续',cancelled:'已取消',error:row.error,ready:row.proxy && row.proxy.state!=='ready' ? row.proxy.state==='error' ? '已保存原片 · 代理预览失败' : '已保存原片 · 正在生成低清预览' : '已保存'})[row.state]}</span>
      {['checking','uploading','verifying','queued'].includes(row.state) && <progress max={row.size} value={row.state==='checking'?row.checkedBytes || 0:row.offset}/>}
      {row.state==='ready' && ['queued','processing'].includes(row.proxy?.state) && <progress max={1} value={row.proxy.progress || 0}/>}
      <div>{['queued','checking','uploading'].includes(row.state) && <button type="button" onClick={()=>controlImport(row.key,'pause')}>暂停</button>}
        {row.needsFile && ['paused','error'].includes(row.state) && <label className="md-import-reselect">选择原文件<input type="file" accept="video/*,.mkv,.avi,.mts,.m2ts" onChange={e=>{for(const file of e.target.files || [])void uploadLargeMedia(file,{id:row.id,recovered:true,destination:row.destination}).catch(()=>{});e.target.value=''}}/></label>}
        {!row.needsFile && ['paused','error'].includes(row.state) && <button type="button" onClick={()=>controlImport(row.key,'resume')}>{row.state==='error'?'重试':'继续'}</button>}
        {!['ready','cancelled','verifying'].includes(row.state) && <button type="button" onClick={()=>controlImport(row.key,'cancel')}>取消</button>}
        {row.proxy?.state==='error' && <button type="button" title={row.proxy.error} onClick={()=>controlImport(row.key,'retryProxy')}>重试预览</button>}
        {['ready','cancelled'].includes(row.state) && <button type="button" onClick={()=>controlImport(row.key,'dismiss')}>移出列表</button>}</div>
    </article>)}</div>
  </details>
}
