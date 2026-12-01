import { workbenchEmbedded } from './workbenchMode'
import './workbenchTheme.css'

if (workbenchEmbedded) {
  const root = document.documentElement
  window.addEventListener('message', (event) => {
    if (event.source !== window.parent || event.origin !== window.location.origin
      || event.data?.type !== 'freecut:appearance') return
    const { theme, palette, fontFamily, radius } = event.data.appearance ?? {}
    if (theme !== 'light' && theme !== 'dark') return

    root.dataset.workbenchTheme = theme
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
    for (const role of ['background', 'surface', 'text', 'secondary', 'border', 'accent', 'primary', 'primaryText', 'hover', 'active', 'danger']) {
      const value = palette?.[role]
      const key = '--workbench-' + role
      if (typeof value === 'string' && CSS.supports('color', value)) root.style.setProperty(key, value)
      else root.style.removeProperty(key)
    }
    if (typeof fontFamily === 'string' && CSS.supports('font-family', fontFamily)) {
      root.style.setProperty('--workbench-font', fontFamily)
    } else root.style.removeProperty('--workbench-font')
    if (typeof radius === 'number' && Number.isFinite(radius) && radius >= 0 && radius <= 32) {
      root.style.setProperty('--workbench-radius', radius + 'px')
    } else root.style.removeProperty('--workbench-radius')
    window.dispatchEvent(new Event('deepoperation:appearance'))
  })
  window.parent.postMessage({ type: 'freecut:appearance-ready' }, window.location.origin)
}
