import React from 'react'
import { Icon } from '../ui.jsx'

export function BackToCanvas({onClick,disabled}) {
  const button=React.useRef(null)
  React.useEffect(()=>{
    const back=button.current
    back.focus({preventScroll:true})
    function onKey(event){
      if(event.key!=='Escape' || event.isComposing || event.defaultPrevented || back.disabled || !back.getClientRects().length)return
      const overlay=back.closest('.md-document-overlay')
      if(!overlay || (event.target!==document.body && !overlay.contains(event.target)))return
      if(document.querySelector(':popover-open,.md-dialog-mask') || event.target.tagName==='SELECT')return
      event.preventDefault();event.stopPropagation();back.click()
    }
    window.addEventListener('keydown',onKey,true)
    return ()=>window.removeEventListener('keydown',onKey,true)
  },[])
  return <button ref={button} type="button" className="md-btn is-small" onClick={onClick} disabled={disabled} title="退出编辑，返回当前项目画布">
    <Icon name="chevL" size={15}/>返回画布
  </button>
}
