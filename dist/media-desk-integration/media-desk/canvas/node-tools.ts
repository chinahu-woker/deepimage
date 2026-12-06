import {shallowRef,watch,type Ref} from 'vue'

type Viewport={x:number;y:number;zoom:number}

// Keep Vue's original editor instance, but render it outside the scaled flow.
// Screen coordinates, text selection and popper anchors then use the same pixels.
export function positionNodeTools(root:HTMLElement,node:Ref<HTMLElement|undefined>,active:Ref<boolean>,viewport:Ref<Viewport>,geometry:Ref<unknown>) {
  const target=shallowRef<HTMLElement>(),element=shallowRef<HTMLElement>()
  const style=shallowRef<Record<string,string>>({})
  watch([node,active],([anchor,visible],_,cleanup)=>{
    if(!anchor||!visible){target.value=undefined;return}
    target.value=root
    let frame=0
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(layout)}
    const observer=new ResizeObserver(schedule)
    observer.observe(root);observer.observe(anchor)
    const bar=root.closest('.md-workspace-canvas')?.querySelector<HTMLElement>('.md-canvas-project-bar')
    if(bar)observer.observe(bar)
    const slots=new Set<HTMLElement>()
    const stop=watch([viewport,geometry,element],schedule,{deep:true,flush:'post'})
    const mutation=new MutationObserver(schedule)
    function layout(){
      frame=0
      const host=element.value
      if(!root.isConnected||!anchor.isConnected||!host)return
      const bounds=root.getBoundingClientRect(),box=anchor.getBoundingClientRect()
      if(!bounds.width||!bounds.height)return
      style.value={left:box.left-bounds.left+'px',top:box.top-bounds.top+'px',width:box.width+'px',height:box.height+'px'}
      const inset=8,vv=window.visualViewport
      const left=Math.max(bounds.left,vv?.offsetLeft||0)+inset,right=Math.min(bounds.right,(vv?.offsetLeft||0)+(vv?.width||window.innerWidth))-inset
      const top=Math.max(bounds.top,vv?.offsetTop||0)+inset,bottom=Math.min(bounds.bottom,(vv?.offsetTop||0)+(vv?.height||window.innerHeight))-inset
      const panels=Array.from(root.querySelectorAll<HTMLElement>('.vue-flow__panel:is(.canvasMenuPanel,.canvasControlsPanel,.canvasMiniMap)'),panel=>({box:panel.getBoundingClientRect(),top:panel.classList.contains('top'),bottom:panel.classList.contains('bottom')}))
      if(bar)panels.push({box:bar.getBoundingClientRect(),top:false,bottom:true})
      const current=new Set(host.querySelectorAll<HTMLElement>(':scope > .floatingSlot'))
      for(const old of slots)if(!current.has(old)){observer.unobserve(old);slots.delete(old)}
      const layouts=[]
      for(const slot of current){
        if(!slots.has(slot)){slots.add(slot);observer.observe(slot)}
        slot.style.maxWidth=Math.max(1,right-left)+'px'
        const width=slot.getBoundingClientRect().width
        const x=Math.max(left,Math.min(box.left+(box.width-width)/2,right-width))
        let ceiling=top,floor=bottom
        for(const panel of panels){
          if(!panel.box.height||panel.box.right+inset<=x||panel.box.left-inset>=x+width)continue
          if(panel.top)ceiling=Math.max(ceiling,panel.box.bottom+inset)
          if(panel.bottom)floor=Math.min(floor,panel.box.top-inset)
        }
        const upper=slot.classList.contains('topSlot'),space=Math.max(1,floor-ceiling-inset)
        const limit=Math.max(1,space*(current.size===1?1:upper?.32:.68))
        slot.style.maxHeight=limit+'px';slot.style.setProperty('--tools-height',limit+'px')
        const height=slot.getBoundingClientRect().height
        const natural=upper?box.top-height-inset:box.bottom+inset
        layouts.push({slot,upper,x,height,ceiling,floor,y:Math.max(ceiling,Math.min(natural,floor-height))})
      }
      const upper=layouts.find(row=>row.upper),lower=layouts.find(row=>!row.upper)
      if(upper&&lower){
        upper.y=Math.max(upper.ceiling,Math.min(upper.y,lower.floor-lower.height-inset-upper.height))
        lower.y=Math.max(lower.y,upper.y+upper.height+inset)
      }
      for(const row of layouts){row.slot.style.left=row.x-box.left+'px';row.slot.style.top=row.y-box.top+'px'}
      host.style.visibility='visible'
    }
    const watchContent=watch(element,host=>{mutation.disconnect();if(host)mutation.observe(host,{childList:true,subtree:true});schedule()},{flush:'post',immediate:true})
    const vv=window.visualViewport
    window.addEventListener('resize',schedule);window.addEventListener('scroll',schedule,true)
    vv?.addEventListener('resize',schedule);vv?.addEventListener('scroll',schedule)
    schedule()
    cleanup(()=>{
      stop();watchContent();observer.disconnect();mutation.disconnect();cancelAnimationFrame(frame)
      window.removeEventListener('resize',schedule);window.removeEventListener('scroll',schedule,true)
      vv?.removeEventListener('resize',schedule);vv?.removeEventListener('scroll',schedule)
      target.value=undefined
    })
  },{flush:'post'})
  return {target,element,style}
}
