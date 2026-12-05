import { watch, type Ref } from 'vue'

type Viewport = { x:number; y:number; zoom:number }

// Tools belong to the node. Keep them in its DOM so references, keyboard focus,
// media controls and the original editor callbacks all keep their native context.
export function keepToolsInView(canvas:Ref<HTMLElement | undefined>, selected:() => string | undefined, viewport:Ref<Viewport>) {
  watch([canvas,selected], ([root,id],_,cleanup) => {
    if (!root || !id) return
    let frame=0
    const observed=new Set<HTMLElement>()
    const schedule=() => { if(!frame)frame=requestAnimationFrame(layout) }
    const size=new ResizeObserver(schedule)
    size.observe(root)
    const projectBar=root.closest('.md-workspace-canvas')?.querySelector<HTMLElement>('.md-canvas-project-bar')
    if(projectBar)size.observe(projectBar)
    const mutation=new MutationObserver(schedule)
    const node=root.querySelector<HTMLElement>('.vue-flow__node[data-id="'+CSS.escape(id)+'"]')
    if (!node) {size.disconnect();return}
    mutation.observe(node,{childList:true,subtree:true})
    const stop=watch(viewport,schedule,{deep:true,flush:'post'})
    function layout() {
      frame=0
      const bounds=root!.getBoundingClientRect(), zoom=viewport.value.zoom
      if (!bounds.width || !bounds.height || !zoom) return
      const slots=new Set(node!.querySelectorAll<HTMLElement>('.nodeSkeleton:not(.documentNode) > .floatingSlot'))
      for(const old of observed)if(!slots.has(old)){size.unobserve(old);observed.delete(old)}
      const inset=8, width=Math.max(1,bounds.width-2*inset)
      const panels=Array.from(root!.querySelectorAll('.vue-flow__panel:is(.canvasMenuPanel,.canvasControlsPanel,.canvasMiniMap)'),panel=>({
        box:panel.getBoundingClientRect(),top:panel.classList.contains('top'),bottom:panel.classList.contains('bottom')
      }))
      if(projectBar)panels.push({box:projectBar.getBoundingClientRect(),top:false,bottom:true})
      const layouts=[]
      for(const slot of slots) {
        if(!observed.has(slot)){size.observe(slot);observed.add(slot)}
        const top=slot.classList.contains('topSlot')
        slot.style.setProperty('--tools-scale',String(1/zoom))
        slot.style.setProperty('--tools-width',width+'px')
        const rect=slot.getBoundingClientRect()
        const left=rect.left-(parseFloat(slot.style.getPropertyValue('--tools-x')) || 0)*zoom
        const targetX=Math.max(bounds.left+inset,Math.min(left,bounds.right-inset-rect.width))
        let ceiling=bounds.top+inset, floor=bounds.bottom-inset
        for(const panel of panels) {
          if(!panel.box.height || panel.box.right+inset<=targetX || panel.box.left-inset>=targetX+rect.width)continue
          if(panel.top)ceiling=Math.max(ceiling,panel.box.bottom+inset)
          if(panel.bottom)floor=Math.min(floor,panel.box.top-inset)
        }
        const space=Math.max(1,floor-ceiling-inset)
        slot.style.setProperty('--tools-height',Math.max(1,space*(slots.size === 1 ? 1 : top ? 0.32 : 0.68))+'px')
        const finalRect=slot.getBoundingClientRect()
        const y=finalRect.top-(parseFloat(slot.style.getPropertyValue('--tools-y')) || 0)*zoom
        layouts.push({slot,top,y,height:finalRect.height,floor,ceiling,targetY:Math.max(ceiling,Math.min(y,floor-finalRect.height))})
        slot.style.setProperty('--tools-x',(targetX-left)/zoom+'px')
      }
      const upper=layouts.find(box=>box.top),lower=layouts.find(box=>!box.top)
      if(upper && lower) {
        upper.targetY=Math.max(upper.ceiling,Math.min(upper.targetY,lower.floor-lower.height-inset-upper.height))
        lower.targetY=Math.max(lower.targetY,upper.targetY+upper.height+inset)
      }
      for(const box of layouts)box.slot.style.setProperty('--tools-y',(box.targetY-box.y)/zoom+'px')
    }
    schedule()
    cleanup(() => {
      stop();size.disconnect();mutation.disconnect();cancelAnimationFrame(frame)
      for(const slot of observed)for(const name of ['scale','width','height','x','y'])slot.style.removeProperty('--tools-'+name)
    })
  },{flush:'post'})
}
