import { execFile } from 'node:child_process'
import { mkdir, realpath, rename, rm, stat } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { itemMaterials } from './creative-materials.js'
import { canvasMaterials } from './workflow-materials.js'
import { ffmpegPath, openFilmEnv, prepareMediaTools } from './openfilm-runtime.js'

const exec = promisify(execFile)
const pending = new Map()
const missing = () => Object.assign(new Error('素材预览不可用。'), {status:404})
const catalogByStore = new WeakMap()

export function indexCanvasPreviews(store,item,rows) {
  let projects = catalogByStore.get(store)
  if (!projects) catalogByStore.set(store, projects = new Map())
  projects.delete(item.id)
  projects.set(item.id, new Map(rows.map(row => [row.id,row])))
  if (projects.size > 8) projects.delete(projects.keys().next().value)
}

const assets = join(dirname(fileURLToPath(import.meta.url)), '..','assets')

async function render(store, item, id, dest) {
  const sources = [...itemMaterials(item), ...(item.creativeReferences || [])]
  let row = sources.find(row => row.id === id) || catalogByStore.get(store)?.get(item.id)?.get(id)
  if (!row) {
    const canvas = await canvasMaterials(store,item)
    indexCanvasPreviews(store,item,canvas)
    row = canvas.find(row => row.id === id)
  }
  if (!row || !['image','video','audio'].includes(row.kind)) throw missing()
  const local = /^\/?media-desk\/(files|assets)\/([\w.-]+\.[\w]+)$/.exec(row.src || '')
  const file = row.file || (local && join(local[1] === 'files' ? store.filesDir : assets,local[2]))
  if (!file) throw missing()
  const canonical = await realpath(file).catch(() => null)
  const directory = row.file ? dirname(row.file) : await realpath(dirname(file)).catch(() => null)
  if (!directory || canonical !== join(directory,basename(file))) throw missing()
  if (row.file) {
    const info = await stat(canonical)
    if (info.size !== row.bytes || info.mtimeMs !== row.mtimeMs) throw missing()
  }
  await prepareMediaTools()
  await mkdir(dirname(dest),{recursive:true, mode:0o700})
  const tmp = dest + '.' + randomUUID() + '.jpg'
  const options = row.kind === 'audio'
    ? ['-filter_complex','[0:a:0]showwavespic=s=144x96:colors=0x8378ed']
    : ['-map','0:v:0','-vf','scale=144:144:force_original_aspect_ratio=decrease']
  try {
    await exec(ffmpegPath, ['-nostdin','-v','error','-protocol_whitelist','file','-format_whitelist','mov,matroska,webm,mp3,wav,aac,ogg,flac,image2,png_pipe,jpeg_pipe,webp_pipe,gif','-threads','1', ...(row.kind === 'audio' ? ['-t','15'] : []), '-i',canonical,...options,'-frames:v','1','-threads','1','-q:v','4',tmp],{env:openFilmEnv(), timeout:10000,windowsHide:true})
    await rename(tmp,dest)
    return dest
  } catch { throw missing() } finally { await rm(tmp,{force:true}).catch(() => {}) }
}

export async function materialPreview(store, itemId, id) {
  if (!/^[\w-]{1,128}$/.test(itemId || '') || !/^[a-f\d]{32}$/.test(id || '')) throw missing()
  const item = (await store.read()).items.find(row => row.id === itemId)
  if (!item) throw missing()
  const dest = join(store.root,'material-previews',item.id,id + '.jpg')
  if ((await stat(dest).catch(() => null))?.isFile()) return dest
  while (!pending.has(dest) && pending.size >= 3) await Promise.race(pending.values()).catch(() => {})
  if (!pending.has(dest)) pending.set(dest, render(store,item,id,dest).finally(() => pending.delete(dest)))
  return pending.get(dest)
}
