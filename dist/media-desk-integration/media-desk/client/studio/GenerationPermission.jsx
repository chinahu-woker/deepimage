import React from 'react'
import { toast } from '../desk.js'
import { t } from '../i18n.js'
import { CompactPopover, Icon } from '../ui.jsx'

const options = [
  {mode:'ask', icon:'approval', label:'请求批准', description:'Agent 的收费生成始终需要确认。'},
  {mode:'assist', icon:'approvalAssist', label:'帮我批准', description:'有明确费用估算的生成自动提交。费用未知或需要重试时请你确认。'},
  {mode:'all', icon:'approvalFull', label:'完全访问', description:'图片、视频和音频可自动提交并计费。原结果未知的重试仍需确认。'},
]

export function GenerationPermission({mode,ready,onChange}) {
  const [busy,setBusy]=React.useState(false)
  const selected=options.find(option=>option.mode===mode) || options[0]
  const title=t('如何批准本对话的生成？')

  async function choose(next,close) {
    close()
    if (selected.mode===next || busy) return
    setBusy(true)
    try {await onChange(next)}
    catch(error) {toast(error.message,{error:true})}
    finally {setBusy(false)}
  }

  return <CompactPopover label={title} width={350} className="md-generation-permission-options"
    trigger={props=><button {...props} type="button" className="md-generation-permission" data-mode={selected.mode}
      disabled={!ready || busy} title={title} aria-label={`${title} ${t(selected.label)}`}><span>{t(selected.label)}</span><Icon name="chevD" size={11}/></button>}>
    {close=><>
      <header>{title}</header>
      {options.map(option=><button key={option.mode} type="button" aria-pressed={selected.mode===option.mode}
        disabled={busy || !ready} data-mode={option.mode} onClick={()=>void choose(option.mode,close)}>
        <Icon name={option.icon} size={17}/>
        <span><strong>{t(option.label)}</strong><small>{t(option.description)}</small></span>
        {selected.mode===option.mode && <Icon name="check" size={16}/>}
      </button>)}
    </>}
  </CompactPopover>
}
