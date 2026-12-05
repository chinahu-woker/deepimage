import { chromium } from 'playwright-core'
import { renderDocumentSvg } from './page-renderer.js'

export async function measureDocumentLayout(document,{executablePath,signal} = {}) {
  signal?.throwIfAborted()
  const browser=await chromium.launch({headless:true,...(executablePath && {executablePath})})
  const abort=() => {void browser.close()};signal?.addEventListener('abort',abort,{once:true})
  const issues=[]
  try {
    const page=await browser.newPage()
    for(const content of document.content.pages) {
      signal?.throwIfAborted()
      // Images are not needed for local text measurement; avoid fetching any
      // remote resource or uploading the user's page to a visual model.
      await page.setContent(renderDocumentSvg({...content,elements:content.elements.filter(element => element.type === 'text')}))
      await page.evaluate(() => document.fonts.ready)
      const measured=await page.locator('[data-studio-text]').evaluateAll(elements => elements.flatMap(element => {
        const overflow=() => element.scrollHeight>element.clientHeight+1 || element.scrollWidth>element.clientWidth+1
        if(!overflow())return []
        const original=Number.parseFloat(getComputedStyle(element).fontSize)
        let size=original
        while(size>8 && overflow()) {size=Math.max(8,size-1);element.style.fontSize=size+'px'}
        return [{target:element.dataset.studioText,fontSize:size,repairable:!overflow(),originalFontSize:original}]
      }))
      issues.push(...measured.map(metric => ({...metric,code:'TEXT_OVERFLOW',documentId:document.id,pageId:content.id,message:'文字超出文本框。',recoverable:metric.repairable})))
    }
    return issues
  } finally {signal?.removeEventListener('abort',abort);await browser.close()}
}
