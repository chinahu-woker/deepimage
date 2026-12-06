import {shallowRef,watch,type Ref} from 'vue'

type Viewport={x:number;y:number;zoom:number}

// Keep Vue's original editor instance, but render it outside the scaled flow.
// Screen coordinates, text selection and popper anchors then use the same pixels.
export function positionNodeTools(root:HTMLElement,node:Ref<HTMLElement|undefined>,active:Ref<boolean>,viewport:Ref<Viewport>,geometry:Ref<unknown>) {
  const target=shallowRef<HTMLElement>(),element=shallowRef<HTMLElement>()
  const visible=shallowRef(false)
  const style=shallowRef<Record<string,string>>({})
  watch([node,active],([anchor,enabled],_,cleanup)=>{
    if(!anchor||!enabled){target.value=undefined;return}
    const surface=anchor.closest<HTMLElement>('.canvasRuntime') || root
    target.value=surface
    let frame=0
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(layout)}
    const observer=new ResizeObserver(schedule)
    observer.observe(surface);observer.observe(anchor)
    const slots=new Set<HTMLElement>()
    const stop=watch([viewport,geometry,element],schedule,{deep:true,flush:'post'})
    const mutation=new MutationObserver(schedule)
    function layout(){
      frame=0
      const host=element.value
      if(!surface.isConnected||!anchor.isConnected||!host)return
      const bounds=surface.getBoundingClientRect(),box=anchor.getBoundingClientRect()
      if(!bounds.width||!bounds.height)return
      const inset=8,vv=window.visualViewport
      const left=Math.max(bounds.left,vv?.offsetLeft||0)+inset,right=Math.min(bounds.right,(vv?.offsetLeft||0)+(vv?.width||window.innerWidth))-inset
      const top=Math.max(bounds.top,vv?.offsetTop||0)+inset,bottom=Math.min(bounds.bottom,(vv?.offsetTop||0)+(vv?.height||window.innerHeight))-inset
      // A selected node can stay selected while panning away. Its tools belong to
      // the node, so do not pin an orphaned editor to the screen in that case.
      visible.value=box.right>left&&box.left<right&&box.bottom>top&&box.top<bottom
      style.value={left:box.left-bounds.left+'px',top:box.top-bounds.top+'px',width:box.width+'px',height:box.height+'px',visibility:visible.value?'visible':'hidden','--studio-canvas-width':Math.max(1,right-left)+'px','--studio-canvas-height':Math.max(1,bottom-top)+'px'}
      if(!visible.value)return
      const current=new Set(host.querySelectorAll<HTMLElement>(':scope > .floatingSlot'))
      for(const old of slots)if(!current.has(old)){observer.unobserve(old);slots.delete(old)}
      for(const slot of current){
        if(!slots.has(slot)){slots.add(slot);observer.observe(slot)}
        // These are node attachments, not viewport-docked panels. Window and
        // sidebar changes must not clamp, reflow or move them away from the node.
        const upper=slot.classList.contains('topSlot'),nodeWidth=Math.max(box.width,360)
        slot.style.maxWidth=nodeWidth+'px'
        if(!upper)slot.style.width=Math.min(660,nodeWidth)+'px'
        slot.style.setProperty('--tools-height','560px')
        const width=slot.getBoundingClientRect().width
        const height=slot.getBoundingClientRect().height
        slot.style.left=(box.width-width)/2+'px'
        slot.style.top=(upper?-height-inset:box.height+inset)+'px'
      }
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
      for(const slot of slots)for(const property of ['left','top','width','max-width','--tools-height'])slot.style.removeProperty(property)
      style.value={}
      visible.value=false
      target.value=undefined
    })
  },{flush:'post'})
  return {target,element,style,visible}
}
