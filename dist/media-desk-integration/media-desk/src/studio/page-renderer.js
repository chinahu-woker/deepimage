export const color = (value,fallback = 'FFFFFF') => /^#[\da-f]{6}$/i.test(value || '') ? value.slice(1) : fallback
const xml = text => String(text ?? '').replace(/[&<>"']/g,ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[ch]))

export function renderDocumentSvg(page) {
  const elements = page.elements.map(element => {
    const common = `data-studio-element="${xml(element.id)}" transform="rotate(${element.rotation || 0} ${element.x+element.width/2} ${element.y+element.height/2})"`
    if (element.type === 'text') {
      const size = element.fontSize || 48
      return `<foreignObject x="${element.x}" y="${element.y}" width="${element.width}" height="${element.height}" ${common}><div data-studio-text="${xml(element.id)}" xmlns="http://www.w3.org/1999/xhtml" style="white-space:pre-wrap;overflow-wrap:anywhere;width:100%;height:100%;font-family:${xml(element.fontFamily || 'Arial')};font-size:${size}px;line-height:${Number(element.lineHeight) || 1.2};font-weight:${element.fontWeight === 'bold' || Number(element.fontWeight)>=600 ? 'bold' : 'normal'};color:#${color(element.fill,'18181B')};text-align:${['left','center','right'].includes(element.align) ? element.align : 'left'}">${xml(element.text)}</div></foreignObject>`
    }
    if (element.type === 'image') return `<image x="${element.x}" y="${element.y}" width="${element.width}" height="${element.height}" href="${xml(element.src)}" preserveAspectRatio="xMidYMid meet" ${common}/>`
    if (element.type === 'table') {
      const rows = element.rows || [], count = Math.max(1,...rows.map(row => row.length))
      return `<g ${common}>`+rows.map((row,y) => row.map((cell,x) => `<rect x="${element.x+x*element.width/count}" y="${element.y+y*element.height/rows.length}" width="${element.width/count}" height="${element.height/rows.length}" fill="white" stroke="#d4d4d8"/><text x="${element.x+x*element.width/count+8}" y="${element.y+(y+0.6)*element.height/rows.length}" font-size="${element.fontSize || 24}">${xml(cell)}</text>`).join('')).join('')+'</g>'
    }
    return element.shape === 'ellipse' ? `<ellipse cx="${element.x+element.width/2}" cy="${element.y+element.height/2}" rx="${element.width/2}" ry="${element.height/2}" fill="#${color(element.fill,'E4E4E7')}" ${common}/>` :
      `<rect x="${element.x}" y="${element.y}" width="${element.width}" height="${element.height}" rx="${element.radius || 0}" fill="#${color(element.fill,'E4E4E7')}" ${common}/>`
  }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${page.width}" height="${page.height}" viewBox="0 0 ${page.width} ${page.height}"><rect width="100%" height="100%" fill="#${color(page.background)}"/>${elements}</svg>`
}

