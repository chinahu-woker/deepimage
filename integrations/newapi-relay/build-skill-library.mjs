import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DIRECTOR_METHODS, directorDocument } from '../../dist/media-desk-integration/media-desk/src/studio/director-skills.js'
import catalogue from '../../dist/media-desk-integration/media-desk/creative-reference/varg/catalogue.js'

const [checkout,output]=process.argv.slice(2)
if (!checkout || !output) throw new Error('Usage: node build-skill-library.mjs <official-skills-checkout> <new-output-dir>')
const git=(...args)=>execFileSync('git',['-C',checkout,...args],{maxBuffer:8*1024*1024})
const revision=catalogue.commit
const official=JSON.parse(git('show',revision+':catalog.json'))
const cardMetadata=JSON.parse(git('show',revision+':.github/readme/skills.json'))
const catalogueSource=new Map(official.skills.map(row=>[row.name,row]))
assert.deepEqual([...catalogueSource.keys()].sort(),catalogue.upstream.map(row=>row.id).sort())
const videoAssets=fileURLToPath(new URL('../../dist/media-desk-integration/',import.meta.url))
const objectDir=join(output,'objects')
mkdirSync(output)
mkdirSync(objectDir)
const hash=body=>createHash('sha256').update(body).digest('hex')
const written=new Set()
const linked=new Map()
function object(body,ext,type) {
  const sha256=hash(body)
  const name=sha256+'.'+ext
  if (!written.has(name)) {
    writeFileSync(join(objectDir,name),body,{flag:'wx'})
    written.add(name)
  }
  return {sha256,type,bytes:body.length}
}
function reference(href) {
  assert.match(href,/^https:\/\/s3\.varg\.ai\/(?:files|how-to\/previews)\/[a-z\d_/-]+\.(?:jpg|webp|mp4)$/i)
  linked.set(hash(href),href)
  return {href}
}

const sources=new Map(catalogue.templates.map(row=>[row.id,row.basis]))
const localizedKeywords={
  'varg-unboxing-video':['开箱','拆箱','开箱带货','开箱ASMR'],
  'ai-ugc-ad-video':['真人口播','口播带货','带货口播','达人种草'],
  'varg-product-lock':['产品不变形','商品一致性','品牌一致性'],
  'product-photo-to-video':['商品图做视频','产品图转广告','商品宣传视频'],
  'varg-tryon-video':['虚拟试穿','服装试穿','穿搭展示'],
  'caption-styles':['自动字幕','逐字字幕','口播字幕'],
  'varg-ad-localize':['广告多语言','外语配音','广告本地化'],
  'varg-ad-variants':['广告变体','不同版本广告','换开头'],
  'ecommerce-video-edit':['商品广告剪辑','电商短片剪辑'],
  'code-game-trailer':['游戏宣传片','游戏预告'],
  'character-passport':['角色档案','人物一致性','角色定妆'],
  'varg-music-video':['歌词剪辑','音乐短片','音乐录影'],
  'video-script':['写分镜脚本','写短剧剧本','创作短剧剧本'],
  'video-sound':['对白拟音','声音设计','拟音配乐','音效混音'],
  'video-animate':['分镜转动画','分镜生成视频','关键帧变视频'],
}
const sourceFiles=new Map()
for (const path of git('ls-tree','-r','--name-only',revision).toString().split('\n')) {
  const [id,...parts]=path.split('/')
  if (!catalogueSource.has(id)) continue
  const relative=parts.join('/')
  if (!/^(?:references\/[\w./-]+\.(?:md|json)|assets\/[\w./-]+\.json)$/.test(relative) || relative.includes('..')) continue
  if (!sourceFiles.has(id)) sourceFiles.set(id,[])
  sourceFiles.get(id).push(relative)
}
const skills=DIRECTOR_METHODS.map(row=>{
  const {id,label,category,kind,description,adapted,cover}=row
  const baseId=sources.get(id) || id
  const entry=catalogueSource.get(baseId)
  const sourceUrl=entry ? catalogue.repository+'/tree/'+revision+'/'+baseId : cover?.sourceUrl
  const documents=new Map(row.documents.map(({path})=>{
    const {content,provenance}=directorDocument(id,path)
    const link=provenance.repository+'/blob/'+provenance.commit+'/'+provenance.path
    return [path,{body:Buffer.from(content),sourceUrl:link,adapted:provenance.adapted}]
  }))
  for (const path of sourceFiles.get(baseId) || []) {
    const data=git('show',revision+':'+baseId+'/'+path)
    if (data.length <= 1024*1024) documents.set(path,{body:data,sourceUrl:catalogue.repository+'/blob/'+revision+'/'+baseId+'/'+path,adapted:false})
  }
  const files=[...documents].map(([path,{body,sourceUrl,adapted}])=>{
    const ext=path.endsWith('.json') ? 'json' : 'md'
    return {path,chars:body.toString('utf8').length,sourceUrl,adapted,...object(body,ext,ext==='json' ? 'application/json' : 'text/markdown')}
  })
  let preview
  if (cover) {
    preview={title:cover.title,credit:cover.credit,sourceUrl:cover.sourceUrl,
      poster:object(readFileSync(join(videoAssets,cover.poster)),'jpg','image/jpeg'),
      media:object(readFileSync(join(videoAssets,cover.src)),'mp4','video/mp4')}
  } else if (entry?.preview) {
    preview={title:entry.title,credit:cardMetadata[baseId]?.preview?.credit || 'Varg AI',sourceUrl:entry.how_to || sourceUrl,
      poster:reference(entry.preview.jpg),media:reference(entry.preview.webp),animated:true}
  }
  return {id,label,description,category,kind,sourceUrl,adapted,keywords:[...(localizedKeywords[id] || []),...(entry?.keywords || [])],documents:files,...(preview && {preview})}
})
writeFileSync(join(output,'catalogue.json'),JSON.stringify({schema:1,revision,skills})+'\n',{flag:'wx'})
writeFileSync(join(output,'linked.conf'),[...linked].map(([digest,url])=>
  'if ($uri = "/api/deepoperation/skills/v1/linked/'+digest+'") { set $varg_skill_preview "'+url+'"; }',
).join('\n')+'\n',{flag:'wx'})
writeFileSync(join(output,'LICENSE'),git('show',revision+':LICENSE'),{flag:'wx'})
writeFileSync(join(output,'PREVIEWS.md'),readFileSync(join(videoAssets,'media-desk/creative-reference/varg/PREVIEWS.md')),{flag:'wx'})
console.log(JSON.stringify({revision,skills:skills.length,previewEntries:skills.filter(skill=>skill.preview).length,linkedVariants:linked.size,objects:written.size}))
