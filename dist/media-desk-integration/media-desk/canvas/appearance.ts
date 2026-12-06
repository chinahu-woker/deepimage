import { shallowRef } from 'vue'
export const parentOrigin=window.location.origin
export const workbenchEmbedded=true
export const canvasAppearance=shallowRef()
export function registerAppearance() {}

export function applyCanvasAppearance(element:HTMLElement,value:any) {
  canvasAppearance.value=value
  const palette=value.palette || {}
  const properties={
    '--el-bg-color':'background',
    '--el-bg-color-page':'background',
    '--el-bg-color-overlay':'surface',
    '--el-fill-color-blank':'surface',
    '--el-fill-color-extra-light':'hover',
    '--el-fill-color-light':'hover',
    '--el-fill-color':'active',
    '--el-fill-color-dark':'active',
    '--el-fill-color-darker':'active',
    '--el-text-color-primary':'text',
    '--el-text-color-regular':'text',
    '--el-text-color-secondary':'secondary',
    '--el-text-color-placeholder':'muted',
    '--el-text-color-disabled':'muted',
    '--el-border-color':'border',
    '--el-border-color-light':'border',
    '--el-border-color-lighter':'border',
    '--el-border-color-extra-light':'border',
    '--el-border-color-dark':'strongBorder',
    '--el-border-color-darker':'strongBorder',
    '--el-color-primary':'accent',
    '--el-color-danger':'danger',
  }
  element.dataset.theme=value.theme
  for(const target of [element,document.documentElement]) {
    const set=(property:string,color:string) => {
      if(color && target.style.getPropertyValue(property) !== color)target.style.setProperty(property,color)
    }
    for(const [property,key] of Object.entries(properties))set(property,palette[key])
    // Element Plus also uses these variants for selected rows, plain buttons
    // and focus rings. Derive them from the host surface, including in portals.
    if(palette.accent && palette.surface) {
      for(let level=1;level<=9;level++)set(`--el-color-primary-light-${level}`,`color-mix(in srgb, ${palette.accent} ${100-level*10}%, ${palette.surface})`)
      if(palette.text)set('--el-color-primary-dark-2',`color-mix(in srgb, ${palette.accent} 80%, ${palette.text})`)
    }
    set('--el-mask-color-extra-light',value.theme === 'dark' ? '#151517aa' : '#ffffffaa')
  }
  element.style.setProperty('--el-border-radius-base',`${value.radius || 8}px`)
  element.style.fontFamily=value.fontFamily || 'inherit'
  element.style.colorScheme=value.theme
}
