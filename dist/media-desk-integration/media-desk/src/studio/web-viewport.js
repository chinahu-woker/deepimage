import { parse } from 'parse5'
import postcss from 'postcss'

import { defaultWebViewport,validWebViewport } from './viewport-size.js'

function pixelSize(value = '') {
  const fixed = /^(\d+(?:\.\d+)?)px$/i.exec(value)
  if (fixed) return Math.round(Number(fixed[1]))
  // Designers often cap a device frame with min(390px, 92vw).
  const minimum = /^min\(\s*([^(),]+)\s*,\s*([^(),]+)\s*\)$/i.exec(value)
  if (minimum) {
    const terms = minimum.slice(1).map(term => term.trim())
    if (terms.some(term => /^[\d.]+(?:vw|vh|dvw|dvh|%)$/i.test(term))) {
      const cap = terms.find(term => /^\d+(?:\.\d+)?px$/i.test(term))
      if (cap) return Math.round(parseFloat(cap))
    }
  }
}

function authoredSize(properties) {
  let width = pixelSize(properties.width), height = pixelSize(properties.height)
  const ratio = /^(\d+(?:\.\d+)?)\s*(?:\/\s*(\d+(?:\.\d+)?))?$/.exec(properties['aspect-ratio'] || '')
  if (ratio && (!width || !height)) {
    const aspect = Number(ratio[1]) / Number(ratio[2] || 1)
    width ??= height ? Math.round(height * aspect) : 1024
    height ??= Math.round(width / aspect)
  }
  if (validWebViewport({width,height})) return {width,height}
}

export function webViewport(document, fallback = defaultWebViewport) {
  if (validWebViewport(document.viewport)) return document.viewport
  // Legacy works have no viewport field. Only follow the outer layout wrappers.
  // A card or an icon inside a multi-column page is not its design viewport.
  try {
    const root = parse(document.html || '').childNodes.find(el => el.tagName === 'html')
    const body = root.childNodes.find(el => el.tagName === 'body')
    const head = root.childNodes.find(el => el.tagName === 'head')
    const embedded = [...head.childNodes,...body.childNodes].filter(el => el.tagName === 'style')
    const styles = postcss.parse([document.css,...embedded.map(el => el.childNodes.map(text => text.value).join(''))].join('\n'))
    const rules = (styles.nodes || []).filter(rule => rule.type === 'rule')
    const wrappers = [root,body]
    let children = body.childNodes
    for (let depth = 0; depth < 2; depth++) {
      const layout = children.filter(el => ['main','section','article','div','svg','canvas'].includes(el.tagName))
      if (layout.length !== 1 || children.some(el => ['header','footer','nav','aside','p','h1','img','video'].includes(el.tagName))) break
      wrappers.push(layout[0])
      children = layout[0].childNodes || []
    }
    for (const el of wrappers) {
      const attrs = Object.fromEntries(el.attrs.map(({name,value}) => [name,value]))
      const selectors = new Set([el.tagName,...(attrs.class || '').split(/\s+/).filter(Boolean).map(c => '.'+c)])
      if (attrs.id) selectors.add('#'+attrs.id)
      const properties = {}
      const apply = declarations => {
        for (const decl of declarations) if (decl.type === 'decl') properties[decl.prop] = decl.value
      }
      for (const rule of rules) if (rule.selectors.some(sel => selectors.has(sel))) apply(rule.nodes)
      if (attrs.style) apply(postcss.parse('x{'+attrs.style+'}').first.nodes)
      if (['svg','canvas'].includes(el.tagName)) {
        for (const key of ['width','height']) if (!properties[key] && /^\d+$/.test(attrs[key])) properties[key] = attrs[key]+'px'
        const viewBox = (attrs.viewBox || '').trim().split(/[\s,]+/).map(Number)
        if (!properties['aspect-ratio'] && viewBox.length === 4 && viewBox[2]>0 && viewBox[3]>0) properties['aspect-ratio'] = viewBox[2]+'/'+viewBox[3]
      }
      const size = authoredSize(properties)
      if (size) return size
    }
  } catch { /* Incomplete drafts still have a usable responsive preview. */ }
  return fallback
}
