import {randomUUID, createHash} from 'node:crypto'
import {execFile,spawn} from 'node:child_process'
import {promisify} from 'node:util'
import {constants} from 'node:fs'
import {mkdir,open,writeFile,readFile,rename,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {validateStudioMedia} from './media-validation.js'
import {renderStudioDocument} from './exports.js'
import {findBrowser} from '../../../xiaohongshu-plugin/src/account-browser.js'
import {studioError} from './repository.js'

const run=promisify(execFile)
const digest=value=>createHash('sha256').update(value).digest('hex')
const nativeOptions={windowsHide:true,maxBuffer:65536}

export async function chooseEditor(files) {
  if (process.platform==='darwin') {
    // LaunchServices presents installed applications. File names never enter the script.
    const script='try\nset chosenApp to choose application with prompt "选择编辑此作品的应用" as alias\nreturn POSIX path of chosenApp\non error number -128\nreturn ""\nend try'
    const {stdout}=await run('/usr/bin/osascript',['-e',script],nativeOptions)
    const app=stdout.trim()
    if(!app)return false
    await run('/usr/bin/open',['-a',app,...files],nativeOptions)
  } else if(process.platform==='win32') {
    const script="Add-Type -AssemblyName System.Windows.Forms; $dialog=New-Object System.Windows.Forms.OpenFileDialog; $dialog.Title='Choose an editor'; $dialog.Filter='Applications (*.exe)|*.exe'; $dialog.InitialDirectory=$env:ProgramFiles; if($dialog.ShowDialog() -eq 'OK'){[Console]::OutputEncoding=[Text.Encoding]::UTF8; [Console]::Write($dialog.FileName)}"
    const {stdout}=await run('powershell.exe',['-NoProfile','-STA','-Command',script],nativeOptions)
    if(!stdout.trim())return false
    await new Promise((resolve,reject)=>{
      const child=spawn(stdout.trim(),files,{detached:true,stdio:'ignore'})
      child.once('error',reject)
      child.once('spawn',()=>{child.unref();resolve()})
    })
  } else if(process.platform==='linux') {
    const script='import gi,sys\ngi.require_version("Gtk","3.0")\nfrom gi.repository import Gtk,Gio\nf=Gio.File.new_for_path(sys.argv[1])\nd=Gtk.AppChooserDialog.new(None,0,f)\nr=d.run()\na=d.get_app_info() if r==Gtk.ResponseType.OK else None\nd.destroy()\nif a: a.launch([Gio.File.new_for_path(p) for p in sys.argv[1:]],None)\nelse: print("cancel")'
    const {stdout}=await run('python3',['-c',script,...files],nativeOptions)
    if(stdout.trim()==='cancel')return false
  } else throw studioError('UNSUPPORTED_PLATFORM','此系统没有可用的应用选择器。',422)
  return true
}

async function readWorkingFile(path,limit) {
  const file=await open(path,constants.O_RDONLY | (constants.O_NOFOLLOW || 0))
  try {
    const stat=await file.stat()
    if(!stat.isFile() || stat.size>limit)throw studioError('INVALID_EDIT_FILE','编辑文件过大或格式无效。',422)
    const data=await file.readFile()
    if(data.length>limit)throw studioError('INVALID_EDIT_FILE','编辑文件过大。',422)
    return data
  } finally {await file.close()}
}

function imageType(bytes) {
  if(bytes.length>=33 && bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')))return 'png'
  if(bytes[0]===255 && bytes[1]===216 && bytes[2]===255)return 'jpeg'
  if(['GIF87a','GIF89a'].includes(bytes.toString('ascii',0,6)))return 'gif'
  if(bytes.toString('ascii',0,4)==='RIFF' && bytes.toString('ascii',8,12)==='WEBP')return 'webp'
  const head=bytes.toString('utf8',0,4096).trimStart()
  if(/^(?:<\?xml[^>]*>\s*)?(?:<!--[^]*?-->\s*)*(?:<!DOCTYPE svg[^>]*>\s*)?<svg(?:\s|>)/i.test(head))return 'svg'
  if(bytes.length>=26 && bytes.toString('ascii',0,2)==='BM')return 'bmp'
  const signature=bytes.subarray(0,4).toString('hex')
  if(['49492a00','4d4d002a'].includes(signature))return 'tiff'
  if(signature==='00000100' && bytes.length>=22)return 'ico'
  if(bytes.toString('ascii',4,8)==='ftyp') {
    const brands=bytes.toString('ascii',8,48)
    if(/avif|avis/.test(brands))return 'avif'
    if(/heic|heix|hevc|hevx/.test(brands))return 'heic'
    if(/mif1|msf1/.test(brands))return 'heif'
  }
}

async function inlineArtwork(studio,projectId,nodeId,input) {
  const {canvasId,connectionId}=input
  if(!canvasId || !connectionId)throw studioError('CANVAS_REQUIRED','请在当前画布打开作品。',409)
  const graph=await studio.artworkCanvas(projectId,input)
  const node=graph.nodes.find(row=>row.id===nodeId)
  const type=node?.type
  const extension=type==='remote-htmlArtifactNode' ? 'html' : type==='remote-svgPosterNode' ? 'svg' : null
  let data,name,binary=false
  if(extension) {
    data=Buffer.from(node.data?.outputs?.[extension]?.value || '','utf8')
    name=extension==='html' ? 'index.html' : 'poster.svg'
  } else if(type==='remote-imageNode' || type==='remote-imageGenerationNode') {
    const url=node.data?.outputs?.image?.value?.url
    if(!url)throw studioError('MISSING_IMAGE','请先在节点中添加图片。',409)
    data=(await studio.canvasFiles.read(projectId,url)).body
    const format=imageType(data)
    if(!format)throw studioError('INVALID_IMAGE','无法识别当前图片的文件格式。',422)
    name='image.'+format;binary=true
  } else throw studioError('NODE_NOT_FOUND','当前画布中找不到该作品节点。',404)
  return {data,name,binary,revision:digest(data)}
}

export async function editLocalDocument(studio,projectId,collection,docId,body,pick=chooseEditor) {
  const web=collection==='web-documents'
  const inline=collection==='canvas-artworks' && await inlineArtwork(studio,projectId,docId,body)
  const doc=inline || (web ? studio.web.read(projectId,docId) : studio.repository.document(projectId,docId))
  if(!doc)throw studioError('DOCUMENT_NOT_FOUND','找不到当前作品。',404)
  if(!['open','apply'].includes(body.action))throw studioError('INVALID_EDITOR_ACTION','请选择打开或载入修改。')
  const root=join(studio.workspace.root,'editor-work',digest(JSON.stringify([projectId,collection,inline ? body.canvasId : null,docId])))
  let session=body.session
  if(session && !/^(?:source|png)-(?:[1-9]\d*|[a-f0-9]{64})-([a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12})$/.test(session))throw studioError('INVALID_EDIT_SESSION','本机编辑记录无效。')
  const openNew=body.action==='open'
  const format=web || inline ? 'source' : openNew ? body.format || 'source' : session?.split('-')[0]
  if(!['source','png'].includes(format))throw studioError('INVALID_EDIT_FORMAT','请选择作品源文件或 PNG。')
  const names=inline ? [inline.name] : web ? ['index.html','styles.css','script.js'] : format==='png' ? ['poster.png'] : ['layers.json']
  let state
  if(session) {
    try {state=JSON.parse(await readFile(join(root,session+'.json'),'utf8'))}
    catch(error){if(error.code!=='ENOENT')throw error}
  }
  const version=String(doc.revision)
  const knownVersions=state?.versions || [session?.split('-')[1]]
  if(openNew && (!session?.startsWith(format+'-') || !knownVersions.includes(version)))session=undefined
  if(!session && !openNew)throw studioError('NO_EDIT_SESSION','请先用本机应用打开作品。',409)
  const fresh=!session
  if(!session) {
    session=format+'-'+doc.revision+'-'+randomUUID()
    const dir=join(root,session)
    await mkdir(dir,{recursive:true,mode:0o700})
    try {
      let values
      if(inline)values=[inline.data]
      else if(web)values=[doc.html,doc.css,doc.js]
      else if(format==='png') {
        const pageId=doc.content.pages[0].id
        const browser=await findBrowser(studio.legacy.root)
        const path=join(dir,names[0])
        await renderStudioDocument(studio.workspace,doc,'png',path,{pageId,executablePath:browser?.path || browser?.executablePath || browser})
        const png=await readFile(path)
        await writeFile(join(dir,'.original'),digest(png),{mode:0o600})
        values=[]
      } else values=[JSON.stringify({title:doc.title,content:doc.content},null,2)+'\n']
      await Promise.all(values.map((value,i)=>writeFile(join(dir,names[i]),value,{mode:0o600})))
    }catch(error){await rm(dir,{recursive:true,force:true});throw error}
  }
  const dir=join(root,session),files=names.map(name=>join(dir,name))
  if(openNew) {
    let opened
    try {opened=await pick(files)}
    catch {if(fresh)await rm(dir,{recursive:true,force:true});throw studioError('EDITOR_OPEN_FAILED','系统未能打开应用选择器，请检查本机桌面环境。',422)}
    if(!opened && fresh)await rm(dir,{recursive:true,force:true})
    return opened ? {session,format} : {cancelled:true}
  }
  async function remember(versions,extra={}) {
    const tmp=join(root,session+'.'+randomUUID()+'.tmp')
    await writeFile(tmp,JSON.stringify({...extra,versions}),{mode:0o600})
    await rename(tmp,join(root,session+'.json'))
  }
  const baseRevision=doc.revision
  let saved,pngDigest
  if(!knownVersions.includes(version))throw studioError('REVISION_CONFLICT','画布已产生新版本。本机文件已保留，请打开最新版本合并修改。',409)
  if(inline) {
    const edited=await readWorkingFile(files[0],inline.binary ? 32*1024*1024 : 2000000)
    if(edited.equals(inline.data))return {applied:false}
    if(inline.binary && !imageType(edited))throw studioError('INVALID_IMAGE','保存的文件不是受支持的图像。',422)
    await remember([version,digest(edited)])
    const format=inline.binary && imageType(edited)
    return {applied:true,content:inline.binary ? edited.toString('base64') : edited.toString('utf8'),
      ...(format && {fileName:'image.'+format,mimeType:({svg:'image/svg+xml',ico:'image/x-icon'})[format] || 'image/'+format})}
  }
  if(web) {
    const [html,css,js]=await Promise.all(files.map(async file=>(await readWorkingFile(file,2000000)).toString('utf8')))
    if(html===doc.html && css===doc.css && js===doc.js)return {applied:false}
    saved=studio.web.save(projectId,{id:docId,baseRevision,html,css,js})
  } else if(format==='png') {
    const png=await readWorkingFile(files[0],32*1024*1024)
    pngDigest=digest(png)
    if(pngDigest===(state?.pngDigest || await readFile(join(dir,'.original'),'utf8')))return {applied:false}
    if(imageType(png)!=='png')throw studioError('INVALID_IMAGE','请将图像保存为 PNG。',422)
    const name='poster-'+randomUUID()+'.png',path=join(studio.workspace.filesDir,name)
    await writeFile(path,png,{flag:'wx',mode:0o600})
    const content=structuredClone(doc.content),page=content.pages[0]
    page.elements=[{id:randomUUID(),type:'image',x:0,y:0,width:page.width,height:page.height,src:'media-desk/files/'+name}]
    try {
      await validateStudioMedia(studio.workspace,page.elements[0].src,'image')
      saved=await studio.saveDocument(projectId,{id:docId,baseRevision,content})
    }
    catch(error){await rm(path,{force:true});throw error}
  } else {
    let input
    try {input=JSON.parse((await readWorkingFile(files[0],24*1024*1024)).toString('utf8'))}
    catch(error){if(!(error instanceof SyntaxError))throw error;throw studioError('INVALID_DOCUMENT','图层文件的 JSON 格式有误，请修正后再次载入。',422)}
    if(!input?.content?.pages?.length || typeof input.title!=='string' || !input.title.trim())throw studioError('INVALID_DOCUMENT','图层文件需要作品标题和页面。',422)
    if(input.title===doc.title && JSON.stringify(input.content)===JSON.stringify(doc.content))return {applied:false}
    saved=await studio.saveDocument(projectId,{id:docId,baseRevision,title:input.title,content:input.content})
  }
  await remember([String(saved.revision)],{pngDigest})
  return {applied:true}
}

export function localEditorRequest(ctx,req,studio,projectId,collection,docId,body) {
  const host=req.headers.host,origin=req.headers.origin
  let local=false
  try {
    const source=new URL(origin)
    local=['localhost','127.0.0.1','[::1]'].includes(source.hostname) && source.host===host &&
      ['http:','https:'].includes(source.protocol)
  } catch {}
  if(!local || !['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket?.remoteAddress) ||
    ctx.get('connection')?.admit?.({headers:req.headers})?.peer?.principal?.kind!=='owner')
    throw studioError('LOCAL_EDITOR_REQUIRED','请在本机工作台中选择编辑应用。',403)
  return editLocalDocument(studio,projectId,collection,docId,body)
}
