import { randomUUID } from 'node:crypto'
import { mkdir,writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { studioError } from './repository.js'
import { renderWebDocument } from './web-preview.js'
import { validWebViewport } from './viewport-size.js'
import { webViewport } from './web-viewport.js'
import { Script } from 'node:vm'

export class StudioWebDocuments {
  constructor(studio) {
    this.viewportCache=new Map()
    this.studio=studio;this.db=studio.workspace.db
    this.db.exec(`CREATE TABLE IF NOT EXISTS studio_web_documents(id TEXT PRIMARY KEY,project_id TEXT NOT NULL REFERENCES projects(id),body_json TEXT NOT NULL,revision INTEGER NOT NULL,created_at TEXT NOT NULL,updated_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS studio_web_nodes(document_id TEXT PRIMARY KEY,project_id TEXT NOT NULL,canvas_id TEXT NOT NULL,node_id TEXT NOT NULL)`)
  }
  read(projectId,id) {
    const row=this.db.prepare('SELECT * FROM studio_web_documents WHERE project_id=? AND id=?').get(projectId,id)
    if(!row)throw studioError('WEB_NOT_FOUND','当前项目中找不到网页作品。',404)
    return {...JSON.parse(row.body_json),id:row.id,projectId,revision:row.revision,createdAt:row.created_at,updatedAt:row.updated_at}
  }
  list(projectId) {return this.db.prepare('SELECT id FROM studio_web_documents WHERE project_id=? ORDER BY created_at,id').all(projectId).map(row=>this.read(projectId,row.id))}
  async createAtNode(projectId,input) {
    const {canvasId,nodeId}=input
    const graph=await this.studio.artworkCanvas(projectId,input),node=graph.nodes.find(node=>node.id === nodeId && node.type === 'studio-web')
    if(!node)throw studioError('NODE_NOT_FOUND','网页节点已变化，请重新选择。',409)
    return this.studio.workspace.transaction(()=>{
      const old=this.db.prepare('SELECT document_id FROM studio_web_nodes WHERE project_id=? AND canvas_id=? AND node_id=?').get(projectId,canvasId,nodeId)
      if(old)return this.read(projectId,old.document_id)
      const sourceId=node.data?.studioWebId
      const source=sourceId && this.read(projectId,sourceId)
      if(source && !this.db.prepare('SELECT 1 FROM studio_web_nodes WHERE document_id=?').get(source.id)) {
        this.bind(projectId,[{documentId:source.id,canvasId,nodeId}])
        return source
      }
      const doc=this.save(projectId,source ? {title:source.title,html:source.html,css:source.css,js:source.js,assets:source.assets,viewport:source.viewport} : {title:node.data?.label || '网页作品',html:'<main><h1>从这里开始创作</h1><p>编辑 HTML、CSS 和 JavaScript，预览会同步更新。</p></main>',css:'body{margin:0;padding:40px;font-family:system-ui;color:#202124;background:#fff}',js:''})
      this.bind(projectId,[{documentId:doc.id,canvasId,nodeId}]);return doc
    })
  }
  save(projectId,input) {
    return this.studio.workspace.transaction(()=>{
      const old=input.id ? this.read(projectId,input.id) : null
      if(old && input.baseRevision !== old.revision)throw studioError('REVISION_CONFLICT','网页作品已被修改，请保留草稿并读取最新版本后合并。',409)
      const fields={title:input.title ?? old?.title ?? '网页作品',html:input.html ?? old?.html ?? '',css:input.css ?? old?.css ?? '',js:input.js ?? old?.js ?? '',assets:input.assets ?? old?.assets ?? []}
      const viewport=input.viewport === undefined ? old?.viewport : input.viewport
      if(viewport != null) {
        if(!validWebViewport(viewport))throw studioError('INVALID_VIEWPORT','网页视口宽高须为 64 到 8192 之间的整数。')
        fields.viewport={width:viewport.width,height:viewport.height}
      }
      for(const key of ['title','html','css','js'])if(typeof fields[key] !== 'string' || fields[key].length>(key === 'title' ? 200 : 500000))throw studioError('INVALID_WEB_DOCUMENT','网页标题最多 200 字，单份代码最多 50 万字。')
      if(!fields.title.trim() || !fields.html.trim())throw studioError('INVALID_WEB_DOCUMENT','请填写标题和 HTML 内容。')
      if(!Array.isArray(fields.assets) || fields.assets.length>12)throw studioError('INVALID_WEB_ASSETS','最多引用 12 份图片素材。')
      fields.assets=fields.assets.map(ref=>{
        if(!ref.versionId)throw studioError('VERSION_REQUIRED','网页素材必须指定固定版本。',409)
        const valid=this.studio.objects.reference(projectId,ref.resourceId,ref.versionId)
        if(valid.kind !== 'image')throw studioError('INVALID_WEB_ASSETS','网页素材引用目前支持图片。')
        return {resourceId:valid.resourceId,versionId:valid.versionId}
      })
      const id=old?.id || randomUUID(),at=new Date().toISOString(),revision=(old?.revision || 0)+1
      this.db.prepare(`INSERT INTO studio_web_documents VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET body_json=excluded.body_json,revision=excluded.revision,updated_at=excluded.updated_at`).run(id,projectId,JSON.stringify(fields),revision,old?.createdAt || at,at)
      const doc=this.read(projectId,id),artifact=this.capture(projectId,doc)
      this.studio.repository.event(projectId,'web.changed',{documentId:id,revision,resourceId:artifact.resourceId})
      return doc
    })
  }
  capture(projectId,doc) {
    const binding=this.db.prepare('SELECT canvas_id,node_id FROM studio_web_nodes WHERE document_id=? AND project_id=?').get(doc.id,projectId)
    return this.studio.objects.capture(projectId,{type:'web',sourceId:doc.id,kind:'web',title:doc.title,locator:{webDocumentId:doc.id,...(binding && {canvasId:binding.canvas_id,nodeId:binding.node_id})},snapshot:{webDocument:doc}})
  }
  previewSize(doc) {
    if(validWebViewport(doc.viewport))return doc.viewport
    const key=doc.id+':'+doc.revision
    if(this.viewportCache.has(key))return this.viewportCache.get(key)
    const size=webViewport(doc)
    if(this.viewportCache.size>=256)this.viewportCache.delete(this.viewportCache.keys().next().value)
    this.viewportCache.set(key,size)
    return size
  }
  nodes(projectId) {
    return this.list(projectId).map(doc=>{
      const binding=this.db.prepare('SELECT canvas_id,node_id FROM studio_web_nodes WHERE document_id=? AND project_id=?').get(doc.id,projectId)
      return {id:doc.id,title:doc.title,revision:doc.revision,viewport:this.previewSize(doc),...(binding && {nodeId:binding.node_id,canvasId:binding.canvas_id})}
    })
  }
  bind(projectId,bindings=[]) {
    this.studio.workspace.transaction(()=>{
      for(const row of bindings) {
        this.read(projectId,row.documentId)
        if(typeof row.canvasId !== 'string' || typeof row.nodeId !== 'string')throw studioError('WEB_SCOPE','网页节点绑定无效。',409)
        this.db.prepare('INSERT INTO studio_web_nodes VALUES(?,?,?,?) ON CONFLICT(document_id) DO UPDATE SET canvas_id=excluded.canvas_id,node_id=excluded.node_id').run(row.documentId,projectId,row.canvasId,row.nodeId)
      }
    })
  }
  async resolveAssets(projectId,doc) {
    const assets={};let size=0
    for(const ref of doc.assets || []) {
      const file=await this.studio.objects.media(projectId,ref.resourceId,ref.versionId)
      if(!file.mimeType?.startsWith('image/'))throw studioError('INVALID_WEB_ASSETS','引用的网页素材不是图片。')
      if(!file.body)throw studioError('WEB_ASSETS_TOO_LARGE','网页引用图片合计超过 20 MB，请使用较小的素材。',413)
      size+=file.body.length
      if(size>20*1024*1024)throw studioError('WEB_ASSETS_TOO_LARGE','网页引用图片合计超过 20 MB，请使用较小的素材。',413)
      assets[`studio-resource://${ref.resourceId}/${ref.versionId}`]=`data:${file.mimeType};base64,${file.body.toString('base64')}`
    }
    return assets
  }
  async preview(projectId,doc) {return renderWebDocument(doc,await this.resolveAssets(projectId,doc))}
  async inspect(projectId,documentId) {
    const checked=[],issues=[]
    for(const doc of this.list(projectId).filter(doc=>!documentId || doc.id === documentId)) {
      try {new Script(doc.js,{filename:'web-'+doc.id+'.js'});await this.resolveAssets(projectId,doc)}
      catch(error){issues.push({code:error.code || 'WEB_SCRIPT_SYNTAX',message:error.message,webDocumentId:doc.id,recoverable:true})}
      checked.push({kind:'web-code',id:doc.id,revision:doc.revision,scope:'syntax-and-assets'})
    }
    return {checked,issues}
  }
  async export(projectId,id) {
    const doc=this.read(projectId,id),html=await this.preview(projectId,doc)
    const dir=this.studio.workspace.filesDir;await mkdir(dir,{recursive:true})
    const name=`studio-web-${randomUUID()}.html`;await writeFile(join(dir,name),html)
    const asset=this.studio.workspace.addAsset(projectId,{kind:'document',title:doc.title+'.html',filePath:'media-desk/files/'+name,mimeType:'text/html',meta:{webDocumentId:id,revision:doc.revision}})
    return {asset,documentId:id,revision:doc.revision}
  }
}
