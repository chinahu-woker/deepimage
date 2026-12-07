import {locateWebSelection} from './web-selection.js'
import { randomUUID,createHash } from 'node:crypto'
import { readFileSync,statSync,openSync,readSync,closeSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { fingerprint, studioError } from './repository.js'
import {fileDigest,rememberedDigest,rememberDigest} from '../media-storage.js'

const parse = value => JSON.parse(value)
const now = () => new Date().toISOString()
const idFor = (projectId, type, source) => 'res-' + fingerprint([projectId,type,source]).slice(0,32)
const kinds = new Set(['advertisement','drama','poster','presentation','promo','web','collection'])
const hash = body => createHash('sha256').update(body).digest('hex')

// The editors remain the authority for editable content. This index gives that
// content stable identities and immutable, addressable snapshots for Agent turns.
export class StudioObjects {
  constructor(studio) {
    this.studio=studio;this.db=studio.workspace.db
    this.fileHashes=new Map()
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS studio_resources (
        id TEXT PRIMARY KEY,project_id TEXT NOT NULL REFERENCES projects(id),source_type TEXT NOT NULL,source_id TEXT NOT NULL,
        kind TEXT NOT NULL,title TEXT NOT NULL,current_version_id TEXT,locator_json TEXT NOT NULL,updated_at TEXT NOT NULL,
        UNIQUE(project_id,source_type,source_id));
      CREATE INDEX IF NOT EXISTS studio_resources_project ON studio_resources(project_id);
      CREATE TABLE IF NOT EXISTS studio_resource_versions (
        id TEXT PRIMARY KEY,resource_id TEXT NOT NULL REFERENCES studio_resources(id),signature TEXT NOT NULL,
        snapshot_json TEXT NOT NULL,created_at TEXT NOT NULL,UNIQUE(resource_id,signature));
      CREATE TABLE IF NOT EXISTS studio_compositions (
        id TEXT PRIMARY KEY,project_id TEXT NOT NULL REFERENCES projects(id),kind TEXT NOT NULL,title TEXT NOT NULL,
        attributes_json TEXT NOT NULL,members_json TEXT NOT NULL,revision INTEGER NOT NULL,created_at TEXT NOT NULL,updated_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS studio_composition_nodes (
        composition_id TEXT PRIMARY KEY,project_id TEXT NOT NULL,canvas_id TEXT NOT NULL,node_id TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS studio_canvas_object_index (
        project_id TEXT NOT NULL,canvas_id TEXT NOT NULL,signature TEXT NOT NULL,PRIMARY KEY(project_id,canvas_id));
    `)
  }

  fileHash(path) {
    if(!path)return
    try {
      const info=statSync(path),signature=[info.ino,info.size,info.mtimeMs,info.ctimeMs].join(':')
      const cached=this.fileHashes.get(path)
      if(cached?.signature === signature)return cached.sha256
      const recorded=rememberedDigest(this.db,path)
      if(recorded){this.fileHashes.set(path,{signature,sha256:recorded});return recorded}
      // Legacy synchronous indexes must never allocate the entire media file.
      const digest=createHash('sha256'),fd=openSync(path,'r'),chunk=Buffer.allocUnsafe(256*1024)
      try{let bytes;while((bytes=readSync(fd,chunk,0,chunk.length,null)))digest.update(chunk.subarray(0,bytes))}finally{closeSync(fd)}
      const sha256=digest.digest('hex')
      rememberDigest(this.db,path,sha256)
      this.fileHashes.set(path,{signature,sha256})
      return sha256
    }catch{return undefined}
  }

  capture(projectId,{type,sourceId,kind,title,locator={},snapshot}) {
    const id=idFor(projectId,type,sourceId),signature=fingerprint(snapshot),versionId='ver-'+fingerprint([id,signature]).slice(0,32)
    return this.studio.workspace.transaction(() => {
      const old=this.db.prepare('SELECT current_version_id FROM studio_resources WHERE id=?').get(id)
      this.db.prepare(`INSERT INTO studio_resources VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET
        title=excluded.title,kind=excluded.kind,current_version_id=excluded.current_version_id,locator_json=excluded.locator_json,
        updated_at=CASE WHEN current_version_id<>excluded.current_version_id OR title<>excluded.title OR locator_json<>excluded.locator_json THEN excluded.updated_at ELSE updated_at END`)
        .run(id,projectId,type,sourceId,kind,title || '未命名作品',versionId,JSON.stringify(locator),now())
      this.db.prepare('INSERT OR IGNORE INTO studio_resource_versions VALUES(?,?,?,?,?)').run(versionId,id,signature,JSON.stringify(snapshot),now())
      if(old?.current_version_id !== versionId)this.studio.repository.event(projectId,'resource.changed',{resourceId:id,versionId})
      return this.reference(projectId,id)
    })
  }

  reference(projectId,id,versionId) {
    const row=this.db.prepare('SELECT * FROM studio_resources WHERE project_id=? AND id=?').get(projectId,id)
    if(!row)throw studioError('RESOURCE_NOT_FOUND','当前项目中找不到这份作品或素材。',404)
    const version=this.db.prepare('SELECT id,created_at FROM studio_resource_versions WHERE resource_id=? AND id=?').get(id,versionId || row.current_version_id)
    if(!version)throw studioError('VERSION_NOT_FOUND','该版本不属于这份作品或素材。',404)
    return {resourceId:id,versionId:version.id,title:row.title,kind:row.kind,sourceType:row.source_type,
      ...parse(row.locator_json),currentVersionId:row.current_version_id,createdAt:version.created_at}
  }

  read(projectId,id,versionId) {
    const resource=this.reference(projectId,id,versionId)
    const snapshot=parse(this.db.prepare('SELECT snapshot_json FROM studio_resource_versions WHERE id=? AND resource_id=?').get(resource.versionId,id).snapshot_json)
    const versions=this.db.prepare('SELECT id AS versionId,created_at AS createdAt FROM studio_resource_versions WHERE resource_id=? ORDER BY rowid DESC').all(id)
    return {...resource,snapshot,versions}
  }

  list(projectId) {
    return this.db.prepare('SELECT id FROM studio_resources WHERE project_id=? ORDER BY updated_at DESC,id').all(projectId).map(row=>this.reference(projectId,row.id))
  }

  document(projectId,doc) {
    const binding=this.db.prepare('SELECT canvas_id,node_id FROM studio_document_nodes WHERE document_id=? AND project_id=?').get(doc.id,projectId)
    return this.capture(projectId,{type:'document',sourceId:doc.id,kind:doc.kind,title:doc.title,
      locator:{documentId:doc.id,...(binding && {canvasId:binding.canvas_id,nodeId:binding.node_id})},snapshot:{content:doc.content,revision:doc.revision}})
  }

  fileReference(projectId,path) {
    const file=path && this.studio.canvasFiles?.db.prepare("SELECT revision,body,source_path FROM studio_canvas_files WHERE project_id=? AND path=? AND kind='file'").get(projectId,path)
    return {path,storageRevision:file?.revision,sha256:file?.body ? hash(file.body) : this.fileHash(file?.source_path)}
  }

  graph(projectId,graph) {
    if(!graph?.canvasId || !Array.isArray(graph.nodes))return []
    for(const node of graph.nodes.filter(node=>node.type === 'studio-composition')) {
      const row=this.db.prepare('SELECT id FROM studio_compositions WHERE project_id=? AND id=?').get(projectId,node.data?.studioCompositionId || '')
      if(!row)continue
      const work=this.composition(projectId,row.id),title=node.data?.label?.trim()
      if(title && node.data.studioRevision === work.revision && title !== work.title)this.saveComposition(projectId,{id:work.id,baseRevision:work.revision,title})
    }
    return graph.nodes.filter(node=>node.type !== 'studio-composition').map(node=>{
      if(node.data?.studioWebId) {
        try {
          let doc=this.studio.web.read(projectId,node.data.studioWebId)
          const title=node.data?.label?.trim()
          if(title && node.data.studioRevision === doc.revision && title !== doc.title &&
            !this.db.prepare('SELECT 1 FROM studio_web_nodes WHERE project_id=? AND document_id=? AND (canvas_id<>? OR node_id<>?)').get(projectId,doc.id,graph.canvasId,node.id))doc=this.studio.web.save(projectId,{id:doc.id,title,baseRevision:doc.revision})
          return this.studio.web.capture(projectId,doc)
        }catch(error){if(error.code !== 'WEB_NOT_FOUND')throw error}
      }
      if(node.data?.studioDocumentId) {
        let doc=this.studio.repository.document(projectId,node.data.studioDocumentId)
        if(doc) {
          const title=node.data?.label?.trim()
          if(title && node.data.studioRevision === doc.revision && title !== doc.title &&
            !this.db.prepare('SELECT 1 FROM studio_document_nodes WHERE project_id=? AND document_id=? AND (canvas_id<>? OR node_id<>?)').get(projectId,doc.id,graph.canvasId,node.id)) {
            doc=this.studio.repository.saveDocument(projectId,{id:doc.id,title,content:doc.content,baseRevision:doc.revision})
            this.studio.repository.event(projectId,'document.changed',{document:doc})
          }
          return this.document(projectId,doc)
        }
      }
      const data=Object.fromEntries(Object.entries(node.data || {}).filter(([key])=>!['label','loading','progress','selected','studioPreview'].includes(key)))
      const outputs=Object.values(data.outputs || {})
      const media=outputs.filter(output=>['IMAGE','VIDEO','AUDIO'].includes(output?.dataType) && typeof output.value?.url === 'string').map(output=>{
        const path=output.value.url
        return {...this.fileReference(projectId,path),kind:output.dataType.toLowerCase()}
      })
      const textFile=data.textPath ? this.fileReference(projectId,data.textPath) : undefined
      let text
      if(textFile?.sha256) {
        const stored=this.db.prepare('SELECT body,source_path FROM studio_canvas_files WHERE project_id=? AND path=?').get(projectId,data.textPath)
        const body=stored.body !== null ? Buffer.from(stored.body) : readFileSync(stored.source_path)
        text=body.toString('utf8')
      }
      const kind=node.type === 'canvasGroup' ? 'timeline' : media[0]?.kind || (/video/i.test(node.type) ? 'video' : /image/i.test(node.type) ? 'image' : /audio/i.test(node.type) ? 'audio' : 'text')
      return this.capture(projectId,{type:'node',sourceId:JSON.stringify([graph.canvasId,node.id]),kind,title:node.data?.label || node.label || '画布作品',
        locator:{canvasId:graph.canvasId,nodeId:node.id},snapshot:{type:node.type,data,media,...(textFile && {textFile,text:text?.slice(0,32000),textLength:text?.length})}})
    })
  }

  captureAsset(projectId,asset,jobs=this.studio.workspace.listJobs(projectId)) {
    return this.capture(projectId,{type:'asset',sourceId:asset.id,kind:asset.kind,title:asset.title,
      locator:{assetId:asset.id,...(()=>{
        const job=jobs.find(row=>row.outputAssetId === asset.id),input=job?.request?.nativeInput
        const canvasId=input?.canvasPath || job?.request?.canvasId
        return canvasId && job.nodeId ? {canvasId,nodeId:job.nodeId} : {}
      })()},snapshot:{asset,sha256:this.fileHash(this.studio.workspace.localFilePath(asset.filePath))}})
  }

  sync(projectId,{timelines=[]}={}) {
    for(const doc of this.studio.repository.documents(projectId))this.document(projectId,doc)
    for(const doc of this.studio.web?.list(projectId) || [])this.studio.web.capture(projectId,doc)
    const jobs=this.studio.workspace.listJobs(projectId)
    for(const asset of this.studio.workspace.listAssets(projectId)) this.captureAsset(projectId,asset,jobs)
    for(const timeline of timelines)this.capture(projectId,{type:'timeline',sourceId:timeline.id,kind:'timeline',title:timeline.title,
      locator:{timelineId:timeline.id},snapshot:{document:timeline.document,revision:timeline.revision}})
    // Read the saved native graph, including user edits made without the Agent.
    if(this.studio.canvasFiles)for(const row of this.db.prepare("SELECT path,body FROM studio_canvas_files WHERE project_id=? AND kind='file' AND path LIKE '%.json' AND body IS NOT NULL").all(projectId)) {
      if(row.body.byteLength>32*1024*1024)continue
      let graph
      try {graph=JSON.parse(Buffer.from(row.body).toString())}catch{continue}
      if(graph.toonflowCanvas && Array.isArray(graph.nodes)) {
        const dependencies=graph.nodes.flatMap(node=>[node.data?.textPath,...Object.values(node.data?.outputs || {}).map(output=>output?.value?.url)].filter(path=>typeof path === 'string').map(path=>this.fileReference(projectId,path)))
        const signature=fingerprint(['objects-v2',hash(row.body),dependencies]),indexed=this.db.prepare('SELECT signature FROM studio_canvas_object_index WHERE project_id=? AND canvas_id=?').get(projectId,row.path)
        if(indexed?.signature === signature)continue
        this.studio.workspace.transaction(()=>{
          this.graph(projectId,{...graph,canvasId:row.path})
          this.db.prepare('INSERT INTO studio_canvas_object_index VALUES(?,?,?) ON CONFLICT(project_id,canvas_id) DO UPDATE SET signature=excluded.signature').run(projectId,row.path,signature)
        })
      }
    }
    return this.list(projectId)
  }

  async selection(projectId,input,signal) {
    const refs=[],choice=input.elementSelection
    if(choice) {
      if(choice.documentId) {
        const doc=this.studio.repository.document(projectId,choice.documentId)
        const page=doc?.content.pages.find(row=>row.id===choice.pageId)
        const ids=(choice.elementIds || []).filter(id=>typeof id==='string'&&page?.elements.some(row=>row.id===id)).slice(0,100)
        if(doc && page && ids.length)refs.push({...this.document(projectId,doc),pageId:page.id,elementIds:ids})
        else this.studio.repository.event(projectId,'selection.warning',{message:'原选中元素已移除，已清除无效选区。'})
      } else if(choice.webDocumentId) {
        const doc=this.studio.web.read(projectId,choice.webDocumentId)
        const element=locateWebSelection(await this.studio.web.preview(projectId,doc),choice.domPath)
        if(element && (!choice.domSignature || choice.domSignature===element.signature))refs.push({...this.studio.web.capture(projectId,doc),domPath:choice.domPath,domSignature:element.signature})
        else this.studio.repository.event(projectId,'selection.warning',{message:'网页元素已删除或内容发生变化，已清除原元素选区。'})
      }
    }
    if(!input.selectedNodeIds?.length)return refs.map(({currentVersionId,createdAt,...ref})=>ref)
    const canvas=this.studio.desk.toonflow
    let graph
    try {
      if(canvas){const target=await canvas.canvasTarget(projectId,input.canvasId,signal,input.connectionId);await canvas.call('studio:flush',{},target,{signal})}
      graph=await this.studio.readCanvas(projectId,input.canvasId,signal,input.connectionId)
    }catch(error){
      signal?.throwIfAborted()
      if(!['CANVAS_UNAVAILABLE','CANVAS_NOT_CONNECTED','CANVAS_DISCONNECTED','CANVAS_TIMEOUT','CANVAS_CHANGED','TIMEOUT','TRANSPORT'].includes(error.code) && !/未连接|尚未就绪|未就绪/.test(error.message))throw error
      const file=await this.studio.canvasFiles?.read(projectId,input.canvasId).catch(()=>null)
      if(file){graph={...JSON.parse(file.body),canvasId:input.canvasId};this.studio.repository.event(projectId,'selection.warning',{message:'画布未连接，使用最近保存的选区快照。'})}
      else return refs.map(({currentVersionId,createdAt,...ref})=>ref)
    }
    this.sync(projectId)
    const selected=new Set(input.selectedNodeIds),nodesById=new Map((graph.nodes || []).map(node=>[node.id,node])),existing=[...selected].map(id=>nodesById.get(id)).filter(Boolean)
    if(existing.length<selected.size)this.studio.repository.event(projectId,'selection.warning',{message:'已剔除被删除的节点，消息将继续发送。'})
    refs.push(...this.graph(projectId,{...graph,nodes:existing}))
    for(const node of existing.filter(node=>node.type==='studio-composition'))refs.push(...this.composition(projectId,node.data?.studioCompositionId).members.map(member=>({...this.reference(projectId,member.resourceId,member.versionId),role:member.role})))
    const unique=new Map()
    for(const {currentVersionId,createdAt,...ref} of refs){const key=ref.resourceId;if(!unique.has(key))unique.set(key,ref)}
    return [...unique.values()]
  }

  composition(projectId,id) {
    const row=this.db.prepare('SELECT * FROM studio_compositions WHERE id=? AND project_id=?').get(id,projectId)
    if(!row)throw studioError('COMPOSITION_NOT_FOUND','当前项目中找不到该作品。',404)
    return {id:row.id,projectId,kind:row.kind,title:row.title,attributes:parse(row.attributes_json),members:parse(row.members_json),revision:row.revision,createdAt:row.created_at,updatedAt:row.updated_at}
  }

  compositions(projectId) {return this.db.prepare('SELECT id FROM studio_compositions WHERE project_id=? ORDER BY created_at,id').all(projectId).map(row=>this.composition(projectId,row.id))}

  compositionNodes(projectId) {
    // A local render can be indexed as both an asset and a node output. Match its
    // immutable bytes rather than its title, filename or editable metadata.
    const works=this.compositions(projectId)
    if(!works.length)return []
    const mediaSources=new Map()
    for(const row of this.db.prepare(`SELECT r.locator_json,m.value->>'$.sha256' AS hash,m.value->>'$.path' AS path
      FROM studio_resources r JOIN studio_resource_versions v ON v.id=r.current_version_id
      JOIN json_each(v.snapshot_json,'$.media') m
      JOIN studio_canvas_files f ON f.project_id=r.project_id AND f.path=m.value->>'$.path' AND f.revision=m.value->>'$.storageRevision'
      WHERE r.project_id=? AND r.source_type='node' AND m.value->>'$.sha256' IS NOT NULL`).iterate(projectId)){
      const sources=mediaSources.get(row.hash) || []
      sources.push({...parse(row.locator_json),path:row.path});mediaSources.set(row.hash,sources)
    }
    const metadata=this.db.prepare(`SELECT COALESCE(snapshot_json->>'$.sha256',snapshot_json->>'$.media[0].sha256') AS hash,
      COALESCE(snapshot_json->>'$.revision',snapshot_json->>'$.webDocument.revision') AS revision,
      snapshot_json->'$.webDocument' AS web FROM studio_resource_versions WHERE resource_id=? AND id=?`)
    return works.map(composition=>{
      const binding=this.db.prepare('SELECT * FROM studio_composition_nodes WHERE project_id=? AND composition_id=?').get(projectId,composition.id)
      return {...composition,canvasId:binding?.canvas_id,nodeId:binding?.node_id,members:composition.members.map(member=>{
        const ref=this.reference(projectId,member.resourceId,member.versionId)
        const version=metadata.get(ref.resourceId,ref.versionId)
        let sources=[]
        if(['image','video','audio'].includes(ref.kind))sources=mediaSources.get(version.hash) || []
        else if((ref.documentId || ref.webDocumentId) && ref.versionId===ref.currentVersionId && ref.canvasId && ref.nodeId) {
          sources=[{canvasId:ref.canvasId,nodeId:ref.nodeId,documentId:ref.documentId,webDocumentId:ref.webDocumentId,revision:version.revision}]
        }
        return {...member,title:ref.title,kind:ref.kind,currentVersionId:ref.currentVersionId,sources,...(version.web && {viewport:this.studio.web.previewSize(parse(version.web))})}
      })}
    })
  }

  bindCompositions(projectId,bindings=[]) {
    this.studio.workspace.transaction(()=>{
      for(const row of bindings) {
        this.composition(projectId,row.compositionId)
        if(typeof row.canvasId !== 'string' || typeof row.nodeId !== 'string')throw studioError('COMPOSITION_SCOPE','作品节点引用无效。',409)
        this.db.prepare('INSERT INTO studio_composition_nodes VALUES(?,?,?,?) ON CONFLICT(composition_id) DO UPDATE SET canvas_id=excluded.canvas_id,node_id=excluded.node_id')
          .run(row.compositionId,projectId,row.canvasId,row.nodeId)
      }
    })
  }

  saveComposition(projectId,input) {
    return this.studio.workspace.transaction(()=>{
      const old=input.id ? this.composition(projectId,input.id) : null
      if(old && input.baseRevision !== old.revision)throw studioError('REVISION_CONFLICT','作品已被修改，请重新读取后合并修改。',409,{revision:old.revision,recoverable:true})
      const kind=old?.kind || input.kind || 'collection'
      if(!kinds.has(kind))throw studioError('INVALID_COMPOSITION','不支持的作品类型。')
      const members=input.members ?? old?.members ?? []
      if(!Array.isArray(members) || members.length>500)throw studioError('INVALID_MEMBERS','作品成员需为不超过 500 项的列表。')
      const valid=members.map(member=>{
        if(!member?.versionId)throw studioError('VERSION_REQUIRED','作品成员必须明确引用素材版本。',409)
        const ref=this.reference(projectId,member.resourceId,member.versionId)
        return {role:String(member.role || '素材').slice(0,100),resourceId:ref.resourceId,versionId:ref.versionId}
      })
      const attributes=input.attributes ?? old?.attributes ?? {}
      if(!attributes || Array.isArray(attributes) || typeof attributes !== 'object')throw studioError('INVALID_ATTRIBUTES','作品设定需为对象。')
      const id=old?.id || randomUUID(),at=now()
      this.db.prepare('INSERT INTO studio_compositions VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,attributes_json=excluded.attributes_json,members_json=excluded.members_json,revision=excluded.revision,updated_at=excluded.updated_at')
        .run(id,projectId,kind,String(input.title || old?.title || '未命名作品').slice(0,180),JSON.stringify(attributes),JSON.stringify(valid),(old?.revision || 0)+1,old?.createdAt || at,at)
      const composition=this.composition(projectId,id)
      this.studio.repository.event(projectId,'composition.changed',{composition})
      return composition
    })
  }

  async media(projectId,id,versionId,index=0) {
    const resource=this.read(projectId,id,versionId),snapshot=resource.snapshot
    if(snapshot.asset) {
      const asset=this.studio.workspace.getAsset(resource.assetId)
      if(asset?.projectId !== projectId || asset.filePath !== snapshot.asset.filePath)throw studioError('MISSING_ASSET','原素材已不可用。',404)
      const path=this.studio.workspace.localFilePath(asset.filePath)
      if(!path)throw studioError('MISSING_ASSET','找不到本地素材。',404)
      if(!snapshot.sha256)throw studioError('VERSION_NOT_VERIFIABLE','原素材版本缺少可核对的内容记录，请重新读取当前素材。',409)
      if(await fileDigest(path) !== snapshot.sha256)throw studioError('VERSION_NOT_FOUND','原素材文件已变化，未使用新内容替代历史版本。',404)
      const body=statSync(path).size>32*1024*1024 ? null : await readFile(path)
      return {...(body ? {body}:{path}),mimeType:asset.mimeType || ({mp4:'video/mp4',webm:'video/webm',mov:'video/quicktime',m4v:'video/x-m4v',mkv:'video/x-matroska',avi:'video/x-msvideo',mp3:'audio/mpeg',wav:'audio/wav',m4a:'audio/mp4',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif'})[asset.filePath.split('.').pop().toLowerCase()] || 'application/octet-stream'}
    }
    if(snapshot.document)return {body:Buffer.from(JSON.stringify(snapshot.document,null,2)),mimeType:'application/json; charset=utf-8'}
    if(snapshot.plan)return {body:Buffer.from(JSON.stringify(snapshot.plan,null,2)),mimeType:'application/json; charset=utf-8'}
    if(snapshot.textFile)return this.versionFile(projectId,snapshot.textFile)
    return this.versionFile(projectId,snapshot.media?.[index])
  }

  async text(projectId,id,versionId,offset=0,limit=8000) {
    const resource=this.read(projectId,id,versionId)
    if(!resource.snapshot.textFile)return resource
    const file=await this.versionFile(projectId,resource.snapshot.textFile),text=file.body.toString('utf8')
    offset=Math.max(0,Number.isSafeInteger(offset) ? offset : 0);limit=Math.max(1,Math.min(8000,Number.isSafeInteger(limit) ? limit : 8000))
    return {...resource,snapshot:{...resource.snapshot,text:text.slice(offset,offset+limit),textLength:text.length,textOffset:offset,nextOffset:offset+limit<text.length ? offset+limit : null}}
  }

  async versionFile(projectId,file) {
    if(!file?.storageRevision)throw studioError('MISSING_ASSET','该版本尚无可预览的本地素材。',404)
    if(!file.sha256)throw studioError('VERSION_NOT_VERIFIABLE','原素材版本缺少可核对的内容记录，请重新读取当前素材。',409)
    const current=this.db.prepare('SELECT * FROM studio_canvas_files WHERE project_id=? AND path=? AND revision=?').get(projectId,file.path,file.storageRevision)
    if(current) {
      let result=await this.studio.canvasFiles.descriptor(projectId,file.path)
      if(result.size<=32*1024*1024)result=await this.studio.canvasFiles.read(projectId,file.path)
      const latest=this.db.prepare('SELECT revision FROM studio_canvas_files WHERE project_id=? AND path=?').get(projectId,file.path)
      if(latest?.revision === file.storageRevision && result.revision === file.sha256)return result
    }
    const candidates=this.db.prepare('SELECT body,source_path FROM studio_canvas_file_history WHERE project_id=? AND path=? AND revision=? ORDER BY id').all(projectId,file.path,file.storageRevision)
    for(const candidate of candidates)if(candidate.source_path && candidate.body===null && await fileDigest(candidate.source_path).catch(()=>null)===file.sha256)return {path:candidate.source_path,mimeType:({mp4:'video/mp4',mov:'video/quicktime',webm:'video/webm',mkv:'video/x-matroska',avi:'video/x-msvideo'})[file.path.split('.').pop().toLowerCase()] || 'application/octet-stream'}
    const archived=candidates.find(row=>row.body && hash(row.body) === file.sha256)
    if(!archived)throw studioError('VERSION_NOT_FOUND','找不到该素材的原始版本，未使用新版本替代。',404)
    const ext=file.path.split('.').pop().toLowerCase()
    return {body:Buffer.from(archived.body),mimeType:({png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',mp4:'video/mp4',webm:'video/webm',mp3:'audio/mpeg',wav:'audio/wav'}[ext] || 'application/octet-stream')}
  }
}
