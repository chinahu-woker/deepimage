// The same document is used by the isolated editor preview and HTML export.
// No same-origin capability is granted. CSP restricts subresource loading,
// fetch and forms; browser sandboxing also blocks access to the host/top page.
export const WEB_PREVIEW_CSP="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"
const escape=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
export function renderWebDocument(doc,assets={}) {
  let html=doc.html || ''
  let css=doc.css || '',js=doc.js || ''
  for(const [ref,data] of Object.entries(assets)) {
    html=html.replaceAll(ref,data);css=css.replaceAll(ref,data);js=js.replaceAll(ref,data)
  }
  return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${escape(WEB_PREVIEW_CSP)}"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(doc.title || '网页作品')}</title><style>${css.replace(/<\/style/gi,'<\\/style')}</style></head><body>${html}<script>${js.replace(/<\/script/gi,'<\\/script')}</script></body></html>`
}
