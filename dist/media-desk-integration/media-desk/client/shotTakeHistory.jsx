import React from 'react'
import { t } from './i18n.js'

function TakeVideo({take,number}) {
  const [failed,setFailed] = React.useState(false)
  return take.playable && !failed && /^media-desk\/files\/[\w.-]+\.(mp4|mov|m4v|webm)$/i.test(take.src || '') ?
    <video src={'/' + take.src} controls preload="none" playsInline aria-label={t('播放第 {n} 镜 V{version}',{n:number,version:take.version})}
      onError={()=>setFailed(true)} />
    : <p className="md-muted" role="status">{take.issue || t('该版本暂不可播放。')}</p>
}

export function ShotTakePlayers({number,takes,onSelect,disabled,pinned}) {
  return <section className="md-shot-take-players" aria-label={t('第 {n} 镜版本对比',{n:number})}>
    {takes.map((take,index)=><div key={`${index}/${take.id}`}>
      <div className="md-shot-take-title">
        <strong>V{take.version}</strong>
        {take.duration > 0 && <span>{t('{n} 秒',{n:Number(take.duration.toFixed(2))})}</span>}
      </div>
      <TakeVideo key={take.src} take={take} number={number} />
      {onSelect && take.playable && pinned !== take.id && <button className="md-btn is-small" type="button" disabled={disabled}
        onClick={()=>onSelect(take.id)}>{t('用 V{n} 剪辑',{n:take.version})}</button>}
    </div>)}
  </section>
}

export function ShotTakeHistory({step,onSelect,disabled}) {
  const {takes,number,takeSelection} = step
  const [chosen,setChosen] = React.useState([])
  const available = takes.filter(row=>row.playable)
  const fallback = available.length >= 2 ? available : takes
  const pair = [takes.find(row=>row.id === chosen[0]) || fallback.at(-2),
    takes.find(row=>row.id === chosen[1]) || fallback.at(-1)].filter(Boolean)
  const desired = takes.find(row=>row.id === takeSelection.desired)
  const applied = takes.find(row=>row.id === takeSelection.applied)
  return <details className="md-creative-shot-review" data-take-compare="">
    <summary>{t('成片版本')} · {takes.length}</summary>
    {desired && <p className="md-muted" role="status">{t('剪辑选用 V{n}',{n:desired.version})}
      {(takeSelection.pinned || applied) && takeSelection.desired !== takeSelection.applied && ' · ' + t('等待剪辑组同步')}</p>}
    {applied && applied.id !== desired?.id && <p className="md-muted">{t('剪辑组已同步 V{n}',{n:applied.version})}</p>}
    {pair.length === 2 && <div className="md-shot-take-players md-shot-take-selectors">
      {pair.map((take,index)=><label key={index}>
        <span>{t(index === 0 ? '左侧版本' : '右侧版本')}</span>
        <select value={take.id} onChange={event=>{
          const id = event.target.value
          setChosen(pair.map((row,position)=>position === index ? id : row.id))
        }}>
          {takes.map(row=><option key={row.id} value={row.id} disabled={row.id === pair[1-index].id}>V{row.version}</option>)}
        </select>
      </label>)}
    </div>}
    {pair.length > 0 && <ShotTakePlayers number={number} takes={pair} onSelect={onSelect} disabled={disabled} pinned={takeSelection.pinned} />}
    {onSelect && takeSelection.pinned && <button className="md-btn is-small" type="button" disabled={disabled}
      onClick={()=>onSelect(null)}>{t('跟随最新可用版本')}</button>}
  </details>
}
