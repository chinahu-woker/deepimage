import { randomUUID } from 'node:crypto'
import { execFile } from 'node:child_process'
import { copyFile,mkdir,mkdtemp,realpath,rename,rm,writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { chromium } from 'playwright-core'
import { findBrowser } from '../../xiaohongshu-plugin/src/account-browser.js'
import { creativeShotAsset,inspectCreativeShot } from './creative-quality.js'
import { readExportSubtitle } from './freecut-subtitles.js'
import { ffmpegPath,openFilmEnv,prepareMediaTools } from './openfilm-runtime.js'
import { drawPackagingOverlay } from './packaging-template.js'
import { syncCanvasProjectFolders } from './canvas-project-folders.js'

const exec = promisify(execFile)
const invalid = (message,status = 400) => Object.assign(new Error(message),{status})
const fps = 30
const framesOf = seconds => Math.max(0,Math.round(seconds*fps))
const finite = (value,min,max) => Number.isFinite(value) && value >= min && value <= max
const enabled = () => process.env.DEEP_OPERATION_REMOTION_ENABLED === '1'

function exportSources(item,state) {
  const rows = new Map()
  for (const run of item.creativeRuns || []) for (const file of run.exports || []) {
    if (!file.packaging) rows.set(file.src,{file,runId:run.id})
  }
  for (const batch of Object.values(item.freeCutDeliveryExports || {})) for (const job of batch.jobs || []) {
    if (job.status === 'completed' && job.file) rows.set(job.file.src,{file:job.file})
  }
  for (const row of state.chat || []) if (row.itemId === item.id && row.freeCutExport) rows.set(row.freeCutExport.src,{file:row.freeCutExport})
  return [...rows.values()]
}

function brandTemplateDefaults(item, state) {
  const brand = String(item?.creativeMemory?.brand || state?.creativeMemory?.brand || '').trim()
  if (!brand) return undefined
  const colorMatch = /#[a-f\d]{6}\b/i.exec(brand)
  const font = brand.replace(/#[a-f\d]{6}\b/ig, '').replace(/[，,、/|]+/g, ' ').trim().slice(0, 60)
  return {
    version: 1,
    kind: 'title',
    title: item?.title || '',
    color: colorMatch ? colorMatch[0] : '#7199fb',
    font: /^[\p{L}\p{N}\s-]{0,60}$/u.test(font) ? font : '',
    titleSeconds: 3,
    captions: true,
  }
}

export function packagingOptions(item,state) {
  return {remotion:enabled(),template:item.packagingTemplate || brandTemplateDefaults(item,state),
    sources:exportSources(item,state).map(({file}) => ({src:file.src,title:file.sequenceName || file.title || item.title,subtitle:Boolean(file.subtitle)}))}
}

function normalizeTemplate(value) {
  if (value?.version !== 1 || !['title','lowerThird','ui'].includes(value.kind) ||
      typeof value.title !== 'string' || value.title.length > 200 ||
      !/^#[a-f\d]{6}$/i.test(value.color) || !finite(value.titleSeconds,1,8) ||
      typeof value.font !== 'string' || !/^[\p{L}\p{N}\s-]{0,60}$/u.test(value.font)) throw invalid('包装模板参数无效。')
  return {version:1,kind:value.kind,title:value.title.trim(),color:value.color,font:value.font.trim(),
    titleSeconds:value.titleSeconds,captions:value.captions === true}
}

function srtCues(body) {
  const time = value => {
    const [hours,minutes,seconds] = value.replace(',','.').split(':').map(Number)
    return hours*3600 + minutes*60 + seconds
  }
  return body.toString('utf8').replaceAll('\r','').split(/\n\s*\n/).flatMap(block => {
    const lines = block.trim().split('\n')
    const row = lines.findIndex(value => value.includes('-->'))
    const match = /^(\d\d:\d\d:\d\d,\d{3})\s+-->\s+(\d\d:\d\d:\d\d,\d{3})/.exec(lines[row] || '')
    return match ? [{start:time(match[1]),end:time(match[2]),text:lines.slice(row+1).join('\n').replace(/<[^>]*>/g,'').slice(0,500)}] : []
  })
}

async function localPackaging(store,source,output,scratch,input,signal) {
  const executablePath = await findBrowser(join(store.root,'..','profiles','desktop'))
  const browser = await chromium.launch({executablePath,headless:true,chromiumSandbox:true})
  const points = new Set([0,input.frames])
  if (input.template.title) {
    const end = Math.min(input.frames,framesOf(input.template.titleSeconds))
    points.add(end)
    const animation = input.template.kind === 'ui' ? end : Math.min(7,end)
    for (let i = 1; i < animation; i += 2) points.add(i)
  }
  for (const {start,end} of input.cues) {
    for (const frame of [framesOf(start),framesOf(start)+1,framesOf(start)+3,framesOf(end)]) if (frame < input.frames) points.add(frame)
  }
  const ordered = [...points].sort((left,right) => left-right)
  const list = []
  const abort = () => { void browser.close().catch(() => {}) }
  signal.addEventListener('abort',abort,{once:true})
  try {
    signal.throwIfAborted()
    const page = await browser.newPage({viewport:{width:input.width,height:input.height}})
    await page.setContent('<canvas></canvas>')
    await page.evaluate('window.drawPackagingOverlay = (' + drawPackagingOverlay.toString() + ')')
    for (const [index,frame] of ordered.slice(0,-1).entries()) {
      signal.throwIfAborted()
      const image = await page.evaluate(({input,frame,fps}) => {
        const canvas = document.querySelector('canvas')
        window.drawPackagingOverlay(canvas,input,frame/fps)
        return canvas.toDataURL('image/png').split(',')[1]
      },{input,frame,fps})
      const name = 'layer-' + index + '.png'
      await writeFile(join(scratch,name),Buffer.from(image,'base64'))
      list.push("file '" + name + "'","option framerate 1000",'duration ' + ((ordered[index+1]-frame)/fps).toFixed(6))
    }
  } finally {
    signal.removeEventListener('abort',abort)
    await browser.close().catch(() => {})
  }
  list.push("file 'layer-" + (ordered.length-2) + ".png'","option framerate 1000")
  await writeFile(join(scratch,'layers.txt'),list.join('\n')+'\n')
  await exec(ffmpegPath,['-hide_banner','-v','error','-nostdin','-y','-i',source,'-safe','0','-f','concat','-i',join(scratch,'layers.txt'),
    '-filter_complex','[0:v][1:v]overlay=eof_action=pass,scale=trunc(iw/2)*2:trunc(ih/2)*2[v]','-map','[v]','-map','0:a?','-c:v','libx264','-preset','fast',
    '-pix_fmt','yuv420p','-c:a','aac','-movflags','+faststart',output],{signal,env:openFilmEnv(),windowsHide:true})
}

async function remotionPackaging(store,source,output,scratch,input,signal) {
  if (!enabled()) throw invalid('本机尚未启用 Remotion。',503)
  const localRequire = process.env.DEEP_OPERATION_REMOTION_ROOT
    ? createRequire(join(process.env.DEEP_OPERATION_REMOTION_ROOT,'package.json')) : createRequire(import.meta.url)
  let renderer,bundle
  try {
    renderer = localRequire('@remotion/renderer')
    ;({bundle} = localRequire('@remotion/bundler'))
  } catch { throw invalid('已启用 Remotion，请在配置的本机运行时中安装 renderer 与 bundler。',503) }
  const publicDir = join(scratch,'public')
  await mkdir(publicDir)
  await copyFile(source,join(publicDir,'source.mp4'))
  const serveUrl = await bundle({entryPoint:fileURLToPath(new URL('./packaging-remotion.js',import.meta.url)),publicDir,
    outDir:join(scratch,'bundle')})
  const browserExecutable = await findBrowser(join(store.root,'..','profiles','desktop'))
  signal.throwIfAborted()
  const cancel = renderer.makeCancelSignal()
  signal.addEventListener('abort',cancel.cancel,{once:true})
  try {
    const composition = await renderer.selectComposition({serveUrl,id:'Packaging',inputProps:input,browserExecutable})
    signal.throwIfAborted()
    await renderer.renderMedia({composition,serveUrl,inputProps:input,codec:'h264',outputLocation:output,browserExecutable,
      cancelSignal:cancel.cancelSignal,licenseKey:process.env.DEEP_OPERATION_REMOTION_LICENSE_KEY})
  } finally { signal.removeEventListener('abort',cancel.cancel) }
}

export async function renderDramaPackaging(store,{id,src,backend = 'local',template},callerSignal) {
  const spec = normalizeTemplate(template)
  if (!['local','remotion'].includes(backend)) throw invalid('包装渲染器无效。')
  const state = await store.read()
  const item = state.items.find(row => row.id === id)
  if (!item) throw invalid('找不到创作项目。',404)
  const signal = callerSignal ? AbortSignal.any([callerSignal,AbortSignal.timeout(300_000)]) : AbortSignal.timeout(300_000)
  const selected = exportSources(item,state).find(row => row.file.src === src)
  if (!selected) throw invalid('请选择当前项目已从 FreeCut 导出的成片。',404)
  const before = await inspectCreativeShot(store,{src},{},signal)
  if (!before.asset || !['passed','warning'].includes(before.status)) throw invalid('原成片未通过读取校验。',422)
  if (!finite(before.duration,0.1,1800) || before.width > 4096 || before.height > 4096) throw invalid('当前包装支持 30 分钟以内且尺寸不超过 4096 像素的成片。',422)
  const subtitle = await readExportSubtitle(store,selected.file)
  const cues = spec.captions && subtitle ? srtCues(subtitle) : []
  if (!spec.title && !cues.length) throw invalid('请输入包装文字或选择带字幕的成片。')
  const input = {width:before.width,height:before.height,frames:framesOf(before.duration),template:spec,cues}
  const root = await realpath(store.filesDir)
  const source = join(root,src.split('/').at(-1))
  const scratch = await mkdtemp(join(root,'.packaging-'))
  const output = join(scratch,'output.mp4')
  const name = 'canvas-' + randomUUID().replaceAll('-','')
  const destination = join(root,name + '.mp4')
  const nextSrc = 'media-desk/files/' + name + '.mp4'
  try {
    await prepareMediaTools()
    if (backend === 'remotion') await remotionPackaging(store,source,output,scratch,input,signal)
    else await localPackaging(store,source,output,scratch,input,signal)
  } catch (error) {
    await rm(scratch,{recursive:true,force:true})
    throw error
  }
  let saved = false
  try {
    if (await creativeShotAsset(store,{src}) !== before.asset) throw invalid('包装期间原成片已变化。',409)
    await rename(output,destination)
    const check = await inspectCreativeShot(store,{src:nextSrc},{duration:before.duration,ratio:`${before.width}:${before.height}`,hasAudio:before.hasAudio},signal)
    if (!['passed','warning'].includes(check.status)) throw invalid(check.issues.join('、') || '包装产物校验失败。',422)
    if (subtitle) await writeFile(join(root,name + '-' + selected.file.subtitle.sha256 + '.srt'),subtitle,{mode:0o600,flag:'wx'})
    const file = {id:name,src:nextSrc,exportedAt:Date.now(),sequenceName:spec.title || '包装成片',width:check.width,height:check.height,duration:check.duration,
      checked:check.status,registeredAsset:check.asset,fileCheck:check,subtitle:selected.file.subtitle,packaging:{spec,backend,source:before.asset}}
    await store.mutate('保存包装成片',draft => {
      const target = draft.items.find(row => row.id === id)
      if (!target || !exportSources(target,draft).some(row => row.file.src === src)) throw invalid('原 FreeCut 成片已变化。',409)
      target.packagingTemplate = spec
      const run = target.creativeRuns?.find(row => row.id === selected.runId)
      if (run) {
        ;(run.exports ||= []).push(file)
        run.version++
      } else (target.packagedVideos ||= []).push(file)
    },{undoable:false})
    const latestState = await store.read()
    const latestItem = latestState.items.find(row => row.id === id)
    if (latestItem) await syncCanvasProjectFolders(store, latestState, latestItem).catch(() => {})
    saved = true
    return {file}
  } finally {
    await rm(scratch,{recursive:true,force:true})
    if (!saved) {
      await rm(destination,{force:true})
      if (subtitle) await rm(join(root,name + '-' + selected.file.subtitle.sha256 + '.srt'),{force:true})
    }
  }
}
