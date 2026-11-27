import { readFileSync } from 'node:fs'

// The SVG is generated from shared/do-handwriting.js by build:client.
const drawing = readFileSync(new URL('../assets/operation/do-loading.svg', import.meta.url), 'utf8')
const style = `
  [data-dsh-boot] > :has(> [data-dsh-boot-spinner]) > :not([data-dsh-boot-spinner]){display:none}
  [data-dsh-boot-spinner]{display:block!important;width:96px!important;height:51px!important;border:0!important;border-radius:0!important;background:none!important;mask:none!important;-webkit-mask:none!important;animation:none!important;transform:none!important}
  [data-dsh-boot-spinner]::before,[data-dsh-boot-spinner]::after{display:none!important}
`
const script = `(() => {
  const install = () => {
    const spinner = document.querySelector('[data-dsh-boot-spinner]');
    if (!spinner) return false;
    const template = document.createElement('template');
    template.innerHTML = ${JSON.stringify(drawing)};
    spinner.replaceChildren(template.content.cloneNode(true));
    spinner.setAttribute('role', 'status');
    spinner.setAttribute('aria-label', '正在加载…');
    return true;
  };
  if (!install()) {
    const observer = new MutationObserver(() => { if (install()) observer.disconnect(); });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }
})();`

export function installLoadingBrand(ctx) {
  ctx.on('webserver/index-inject', table => {
    table.push({ kind: 'style', text: style }, { kind: 'script', placement: 'head', text: script })
  })
}
