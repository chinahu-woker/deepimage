export function readWorkbenchAppearance(root) {
  const style = getComputedStyle(root)
  const value = name => style.getPropertyValue(name).trim()
  return {
    type: 'deepoperation:appearance',
    theme: document.body.hasAttribute('data-ds-dark-theme') ? 'dark' : 'light',
    palette: {
      background: value('--bg'), surface: value('--card'), text: value('--ink'),
      secondary: value('--ink2'), muted: value('--ink3'), border: value('--line'),
      strongBorder: value('--line-strong'), accent: value('--accent'),
      primary: value('--primary'), primaryHover: value('--primary-hover'), primaryText: value('--on-primary'),
      hover: value('--hover'), active: value('--active'), danger: value('--dsw-alias-state-error-primary'),
    },
    fontFamily: style.fontFamily,
    radius: Number.parseFloat(value('--r-md')),
  }
}

export function observeWorkbenchAppearance(update) {
  const observer = new MutationObserver(update)
  observer.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme', 'class', 'style'] })
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] })
  return () => observer.disconnect()
}
