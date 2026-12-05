import PptxGenJS from 'pptxgenjs'
import { readFile, writeFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { studioError } from './repository.js'

import { color, renderDocumentSvg } from './page-renderer.js'
export { renderDocumentSvg } from './page-renderer.js'

export async function documentPagesWithAssets(workspace, selected, format = 'svg') {
  const pages = structuredClone(selected)
  for (const page of pages) for (const element of page.elements) if (element.type === 'image') {
    const local=workspace.localFilePath(element.src)
    if (local && format !== 'pptx') {
      const type=/\.svg$/i.test(local) ? 'image/svg+xml' : /\.webp$/i.test(local) ? 'image/webp' : /\.jpe?g$/i.test(local) ? 'image/jpeg' : 'image/png'
      element.src=`data:${type};base64,${(await readFile(local)).toString('base64')}`
    } else if (!local && !/^data:image\//.test(element.src || '')) throw studioError('MISSING_ASSET','图片未保存到当前项目。',422)
  }
  return pages
}

export async function renderStudioDocument(workspace,doc,format,filePath,{executablePath,signal,pageId}={}) {
  signal?.throwIfAborted()
  const selected=pageId && ['png','svg'].includes(format) ? doc.content.pages.filter(page => page.id === pageId) : doc.content.pages
  if(!selected.length)throw studioError('PAGE_NOT_FOUND','需要导出的页面已不存在。',404)
  const pages = await documentPagesWithAssets(workspace, selected, format)
  if (format === 'pptx') {
    const pptx = new PptxGenJS()
    const ratio = pages[0].height/pages[0].width
    pptx.defineLayout({name:'STUDIO',width:13.333333,height:13.333333*ratio})
    pptx.layout = 'STUDIO'; pptx.title = doc.title; pptx.author = 'deepOperation'
    for (const page of pages) {
      const slide = pptx.addSlide()
      slide.background = {color:color(page.background)}
      const scale = 13.333333/page.width
      for (const element of page.elements) {
        const geometry = {x:element.x*scale,y:element.y*scale,w:element.width*scale,h:element.height*scale,rotate:element.rotation || 0}
        if (element.type === 'text') slide.addText(element.text,{...geometry,fontFace:element.fontFamily || 'Arial',fontSize:(element.fontSize || 48)*scale*72,
          color:color(element.fill,'18181B'),bold:element.fontWeight === 'bold' || Number(element.fontWeight)>=600,align:element.align || 'left',margin:0,breakLine:false,valign:'top',lineSpacingMultiple:element.lineHeight || 1.2})
        else if (element.type === 'image') {
          const local = workspace.localFilePath(element.src)
          if (!local && !/^data:image\//.test(element.src || '')) throw studioError('MISSING_ASSET','请先将图片保存到项目素材，再导出 PPTX。',422)
          slide.addImage({...geometry,...(local ? {path:local} : {data:element.src})})
        } else if (element.type === 'table') slide.addTable(element.rows || [],{...geometry,fontSize:(element.fontSize || 24)*scale*72,border:{pt:1,color:'D4D4D8'}})
        else slide.addShape(element.shape === 'ellipse' ? pptx.ShapeType.ellipse : pptx.ShapeType.rect,{...geometry,fill:{color:color(element.fill,'E4E4E7')},line:{color:color(element.fill,'E4E4E7')}})
      }
      if (page.notes) slide.addNotes(page.notes)
    }
    await pptx.writeFile({fileName:filePath})
  } else if (format === 'svg') await writeFile(filePath,renderDocumentSvg(pages[0]))
  else if (format === 'pdf' || format === 'png') {
    const browser = await chromium.launch({...(executablePath && {executablePath}),headless:true})
    const abort = () => { void browser.close() }
    signal?.addEventListener('abort',abort,{once:true})
    try {
      const page = await browser.newPage({viewport:{width:pages[0].width,height:pages[0].height}})
      const html = pages.map(page => `<section style="width:${page.width}px;height:${page.height}px;break-after:page">${renderDocumentSvg(page)}</section>`).join('')
      await page.setContent(`<style>html,body{margin:0}section:last-child{break-after:auto}@page{size:${pages[0].width}px ${pages[0].height}px;margin:0}</style>${html}`)
      await page.evaluate(() => document.fonts.ready)
      await page.locator('svg image').evaluateAll(async elements=>{
        await Promise.all(elements.map(async element=>{const image=new Image();image.src=element.getAttribute('href');await image.decode()}))
      })
      if (format === 'pdf') await page.pdf({path:filePath,printBackground:true,preferCSSPageSize:true})
      else await page.locator('section').first().screenshot({path:filePath})
    } finally { signal?.removeEventListener('abort',abort); await browser.close() }
  } else throw studioError('INVALID_EXPORT','请选择 PPTX、PDF、PNG 或 SVG。')
  signal?.throwIfAborted()
}

export async function exportStudioDocument(workspace,doc,format,options={}) {
  const fileName = `studio-${randomUUID()}.${format}`
  await renderStudioDocument(workspace,doc,format,join(workspace.filesDir,fileName),options)
  return workspace.addAsset(doc.projectId,{kind:format === 'png' ? 'image' : 'document',title:`${doc.title}.${format}`,filePath:`media-desk/files/${fileName}`,folderPath:'05-剪辑与成片交付',meta:{documentId:doc.id,revision:doc.revision,format}})
}
