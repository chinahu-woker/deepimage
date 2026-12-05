import { randomUUID } from 'node:crypto'
import { studioError } from './repository.js'

export function normalizeStudioDocument(content, kind = 'poster') {
  if (!content || !Array.isArray(content.pages) || !content.pages.length || content.pages.length > 200) throw studioError('INVALID_DOCUMENT','作品需包含 1–200 页。')
  const ids = new Set()
  const unique = id => {
    const value = String(id || randomUUID())
    if (ids.has(value) || value.length > 200) throw studioError('INVALID_DOCUMENT','页面或元素编号重复或无效。')
    ids.add(value)
    return value
  }
  const number = (value,low,high,fallback) => Number.isFinite(value) ? Math.min(high,Math.max(low,value)) : fallback
  const dimensions=kind === 'presentation' ? {width:number(content.pages[0].width,160,10000,1920),height:number(content.pages[0].height,160,10000,1080)} : null
  return { version: 1, kind, theme: content.theme || {}, pages: content.pages.map(page => {
    const width = number(page.width,160,10000,kind === 'poster' ? 1080 : 1920)
    const height = number(page.height,160,10000,kind === 'poster' ? 1440 : 1080)
    if(dimensions && (width !== dimensions.width || height !== dimensions.height))throw studioError('PAGE_SIZE_MISMATCH','同一份 PPT 的页面需使用相同尺寸。')
    if (!Array.isArray(page.elements) || page.elements.length > 1000) throw studioError('INVALID_DOCUMENT','页面元素格式无效或超过 1000 个。')
    return { id:unique(page.id),width,height,background:page.background || '#ffffff',notes:String(page.notes || '').slice(0,20000),
      elements:page.elements.map(element => {
        if (!['text','image','shape','table'].includes(element.type)) throw studioError('INVALID_ELEMENT','不支持的页面元素类型。')
        return { ...element,id:unique(element.id),x:number(element.x,-10000,10000,0),y:number(element.y,-10000,10000,0),
          width:number(element.width,1,10000,200),height:number(element.height,1,10000,100),rotation:number(element.rotation,-360,360,0),
          ...(element.type === 'text' && {text:String(element.text || '').slice(0,50000),fontSize:number(element.fontSize,4,500,48),
            fontFamily:String(element.fontFamily || 'Arial').replace(/[;<>"'\\]/g,'').slice(0,200),lineHeight:number(element.lineHeight,0.8,3,1.2),fontWeight:element.fontWeight === 'bold' || Number(element.fontWeight)>=600 ? 'bold' : 'normal'}),
          ...(element.type === 'image' && {src:/^(?:\/?media-desk\/files\/[\w.-]+|data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z\d+/=]+)$/.test(element.src || '') ? element.src : ''}),
          ...(element.type === 'table' && {rows:Array.isArray(element.rows) ? element.rows.slice(0,100).map(row => Array.isArray(row) ? row.slice(0,50).map(cell => String(cell).slice(0,4000)) : []) : []}) }
      }) }
  }) }
}

export function repairDocumentLayout(doc) {
  const content = structuredClone(doc.content)
  const changes = []
  for (const page of content.pages) for (const element of page.elements) {
    const before = JSON.stringify(element)
    element.width = Math.min(page.width,Math.max(1,element.width))
    element.height = Math.min(page.height,Math.max(1,element.height))
    let bounds=elementBounds(element)
    const scale=Math.min(1,page.width/bounds.width,page.height/bounds.height)
    element.width*=scale;element.height*=scale
    bounds=elementBounds(element)
    element.x+=Math.max(0,-bounds.x)-Math.max(0,bounds.x+bounds.width-page.width)
    element.y+=Math.max(0,-bounds.y)-Math.max(0,bounds.y+bounds.height-page.height)
    if (before !== JSON.stringify(element)) changes.push(element.id)
  }
  return { content,changes }
}

export function elementBounds(element) {
  const angle=(element.rotation || 0)*Math.PI/180
  const width=Math.abs(element.width*Math.cos(angle))+Math.abs(element.height*Math.sin(angle))
  const height=Math.abs(element.width*Math.sin(angle))+Math.abs(element.height*Math.cos(angle))
  return {x:element.x+(element.width-width)/2,y:element.y+(element.height-height)/2,width,height}
}

export function createStudioDocument(kind = 'poster', title = '未命名作品') {
  const isDeck = kind === 'presentation'
  return normalizeStudioDocument({pages:[{id:randomUUID(),width:isDeck ? 1920 : 1080,height:isDeck ? 1080 : 1440,background:'#ffffff',elements:[
    {id:randomUUID(),type:'text',x:80,y:100,width:isDeck ? 1760 : 920,height:160,text:title,fontSize:isDeck ? 80 : 72,fontFamily:'Arial',fill:'#18181b'},
  ]}]},kind)
}
