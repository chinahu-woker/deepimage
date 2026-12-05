import React from 'react'
import { Canvas,Rect } from 'fabric'
import { renderDocumentSvg } from '../../src/studio/page-renderer.js'

// Measure the browser's wrapped text in page coordinates. The document box still
// controls wrapping and the rotation pivot, including its unused space.
function selectionBounds(element,svgElement) {
  const box={x:0,y:0,width:element.width,height:element.height}
  const text=svgElement.querySelector('[data-studio-text]')
  if(!text || !element.text.trim())return box
  const transform=svgElement.getAttribute('transform')
  svgElement.removeAttribute('transform')
  try {
    const range=document.createRange()
    range.selectNodeContents(text)
    const ink=range.getBoundingClientRect(),layout=text.getBoundingClientRect()
    if(!layout.width || !ink.width || !ink.height)return box
    const scale=layout.width/box.width
    const x=Math.max(0,(ink.left-layout.left)/scale),y=Math.max(0,(ink.top-layout.top)/scale)
    const right=Math.min(box.width,(ink.right-layout.left)/scale),bottom=Math.min(box.height,(ink.bottom-layout.top)/scale)
    return right>x && bottom>y ? {x,y,width:right-x,height:bottom-y} : box
  } finally {
    if(transform!==null)svgElement.setAttribute('transform',transform)
  }
}

function rotate(x,y,degrees) {
  const a=degrees*Math.PI/180
  return {x:x*Math.cos(a)-y*Math.sin(a),y:x*Math.sin(a)+y*Math.cos(a)}
}

export function PageSurface({page,selected,onSelect,onChange}) {
  const root=React.useRef(null),surface=React.useRef(null),node=React.useRef(null),fabric=React.useRef(null)
  const latest=React.useRef(null),rebuilding=React.useRef(false)
  latest.current={page,selected,onChange,onSelect}
  const [width,setWidth]=React.useState(0),[fontVersion,setFontVersion]=React.useState(0)
  const scale=Math.min(1,width/page.width)
  const markup=React.useMemo(()=>({__html:renderDocumentSvg(page)}),[page])
  React.useLayoutEffect(()=>{
    const observer=new ResizeObserver(([entry])=>setWidth(entry.contentRect.width))
    observer.observe(root.current)
    const fontsReady=()=>setFontVersion(n=>n+1)
    document.fonts.addEventListener('loadingdone',fontsReady)
    return ()=>{observer.disconnect();document.fonts.removeEventListener('loadingdone',fontsReady)}
  },[])
  React.useLayoutEffect(()=>{
    const canvas=new Canvas(node.current,{selection:false,selectionKey:null,uniScaleKey:null,preserveObjectStacking:true})
    fabric.current=canvas
    const select=()=>{if(!rebuilding.current)latest.current.onSelect(canvas.getActiveObject()?.elementId || null)}
    canvas.on('selection:created',select)
    canvas.on('selection:updated',select)
    canvas.on('selection:cleared',select)
    const preview=({target})=>{
      const source=target?.source
      if(!source)return
      const delta=new DOMMatrix(target.calcTransformMatrix()).multiply(source.inverse)
      source.svg.setAttribute('transform',delta.toString()+' '+source.transform)
    }
    for(const event of ['object:moving','object:scaling','object:rotating'])canvas.on(event,preview)
    canvas.on('object:modified',({target})=>{
      const {page,onChange}=latest.current
      const source=target?.source
      if(!source)return
      const {element,bounds}=source
      const width=element.width*target.scaleX,height=element.height*target.scaleY
      const offset=rotate((bounds.x+bounds.width/2-element.width/2)*target.scaleX,(bounds.y+bounds.height/2-element.height/2)*target.scaleY,target.angle)
      const patch={x:target.left-offset.x-width/2,y:target.top-offset.y-height/2,width,height,rotation:target.angle}
      if(element.type==='text' && target.scaleY!==1)patch.fontSize=element.fontSize*target.scaleY
      onChange({...page,elements:page.elements.map(row=>row.id===element.id ? {...row,...patch} : row)})
    })
    return ()=>{fabric.current=null;void canvas.dispose()}
  },[])
  React.useLayoutEffect(()=>{
    const canvas=fabric.current
    if(!canvas || !scale)return
    rebuilding.current=true
    try {
      const elements=new Map([...surface.current.querySelectorAll('[data-studio-element]')].map(svg=>[svg.getAttribute('data-studio-element'),svg]))
      canvas.setDimensions({width:Math.round(page.width*scale),height:Math.round(page.height*scale)})
      canvas.setViewportTransform([scale,0,0,scale,0,0])
      canvas.clear()
      for(const element of page.elements) {
        const svg=elements.get(element.id)
        if(!svg)continue
        const bounds=selectionBounds(element,svg),angle=element.rotation || 0
        const offset=rotate(bounds.x+bounds.width/2-element.width/2,bounds.y+bounds.height/2-element.height/2,angle)
        const rect=new Rect({originX:'center',originY:'center',left:element.x+element.width/2+offset.x,top:element.y+element.height/2+offset.y,
          width:bounds.width,height:bounds.height,angle,fill:'transparent',strokeWidth:0,lockScalingFlip:true,
          cornerColor:'#4f6ef7',transparentCorners:false,borderColor:'#4f6ef7',objectCaching:false})
        if(element.type==='text')rect.setControlsVisibility({ml:false,mr:false,mt:false,mb:false})
        rect.elementId=element.id
        rect.source={element,bounds,svg,transform:svg.getAttribute('transform') || '',inverse:new DOMMatrix(rect.calcTransformMatrix()).inverse()}
        canvas.add(rect)
        if(element.id===latest.current.selected)canvas.setActiveObject(rect)
      }
      canvas.renderAll()
    } finally {rebuilding.current=false}
  },[page,scale,fontVersion])
  React.useLayoutEffect(()=>{
    const canvas=fabric.current
    if(!canvas)return
    const rect=canvas.getObjects().find(row=>row.elementId===selected)
    if(rect)canvas.setActiveObject(rect);else canvas.discardActiveObject()
    canvas.requestRenderAll()
  },[selected])
  return <div className="md-page-viewport" ref={root}><div className="md-page-surface" style={{width:page.width*scale,height:page.height*scale}}>
    <div ref={surface} className="md-page-render" style={{width:page.width,height:page.height,transform:`scale(${scale})`}} dangerouslySetInnerHTML={markup}/>
    <canvas ref={node}/>
  </div></div>
}
