// Keep upstream sources intact: these adaptations belong to the embedded,
// Chinese-only workbench build, including its independently built node scripts.
export function chineseCanvasSource(code,id) {
  if(id.endsWith('/packages/i18n/src/index.ts'))return code
    .replace(/^import \w+ from "\.\/locales\/[^"\n]+";\n/gm,'')
    .replace(/export const supportedLocales: [\s\S]*? = \[[\s\S]*?\n\];/,'export const supportedLocales: { code: Locale; name: string }[] = [{code:"zh-CN",name:"简体中文"}];')
    .replace(/^const catalogs:.*$/m,'const catalogs: Record<string, Record<string, string>> = {};')
    .replace('export function setLocale(locale: Locale) {','export function setLocale(locale: Locale) {\n  locale = "zh-CN";')
    .replace('return "en";','return "zh-CN";')
  if(id.endsWith('/packages/i18n/src/elementPlus.ts'))return code
    .replace(/^import (?!zhCn\b)\w+ from "\.\/elementPlus\/[^"\n]+";\n/gm,'')
    .replace(/export const elementLocales = \{[\s\S]*?\} satisfies Record<Locale, typeof en>;/,'export const elementLocales = {"zh-CN":zhCn};')
  if(id.endsWith('/apps/web/src/lib/i18n.ts'))return code.replace(/^import "dayjs\/locale\/(?!zh-cn")[^"\n]+";\n/gm,'')
}

export function initialCanvasSource(code,id) {
  if(id.endsWith('/canvas/index.vue'))return code.replace('!nodeListLoading.value && nodeLoads.size === 0','!nodeListLoading.value && !remoteNodeTypes.value.some(type => nodeLoads.has(type))')
  if(id.endsWith('/canvas/canvasHost.vue'))return code
    .replace('active?: boolean; settingsVisible?: boolean','initialCanvasId?: string; active?: boolean; settingsVisible?: boolean')
    .replace('[{ key: crypto.randomUUID() }]','[{ key: crypto.randomUUID(), fileName: props.initialCanvasId }]')
    .replace('const canvases = shallowRef<{ id: string; name: string }[]>([]);','const canvases = shallowRef<{ id: string; name: string }[]>(props.initialCanvasId ? [{id:props.initialCanvasId,name:canvasName(props.initialCanvasId)}] : []);')
}

export function studioCanvasStartupPlugin() {
  return {name:'studio-canvas-startup',enforce:'pre',transform(code,id){return chineseCanvasSource(code,id) ?? initialCanvasSource(code,id)}}
}
