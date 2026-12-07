// Import reviewed documentation only. Never install or execute upstream tools.
import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {parse} from 'yaml'

const commit='60ca45f1f317ba795f6120fdad65fd8157b97168'
const repository='https://github.com/xixihhhh/ai-short-drama-skill'
if(!process.argv[2])throw Error('Usage: node scripts/import-dramake.mjs <reviewed checkout>')
const root=resolve(process.argv[2]),skillRoot=join(root,'skills/dramake')
if(execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim()!==commit)throw Error('Review the pinned upstream revision before importing')
if(execFileSync('git',['status','--porcelain','--untracked-files=all','--','LICENSE','skills/dramake'],{cwd:root,encoding:'utf8'}).trim())throw Error('Reviewed source documents must match the pinned checkout without local additions or edits')
const license=await readFile(join(root,'LICENSE'),'utf8')
if(!license.includes('MIT License'))throw Error('Expected upstream MIT license')
const files={}
async function collect(directory,prefix='') {
  for(const entry of (await readdir(directory,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))) {
    if(entry.isSymbolicLink())throw Error('Upstream symlinks are not accepted')
    if(entry.name==='en')continue
    const path=prefix+entry.name
    if(entry.isDirectory())await collect(join(directory,entry.name),path+'/')
    else if(/\.(?:md|csv|ya?ml|json|txt)$/i.test(path)) {
      const content=await readFile(join(directory,entry.name),'utf8')
      if(Buffer.byteLength(content)>256*1024)throw Error('Oversized reference: '+path)
      files[path]={content,sha256:createHash('sha256').update(content).digest('hex')}
    }
  }
}
const main=await readFile(join(skillRoot,'SKILL.md'),'utf8')
const meta=parse(/^---\r?\n([\s\S]*?)\r?\n---/.exec(main)?.[1] || '')
if(meta?.name!=='dramake'||meta.license!=='MIT')throw Error('Unexpected skill metadata')
files['SKILL.md']={content:main,sha256:createHash('sha256').update(main).digest('hex')}
await collect(join(skillRoot,'references'),'references/')
await collect(join(skillRoot,'assets/templates'),'assets/templates/')
const output=new URL('../media-desk/creative-reference/dramake/',import.meta.url)
await mkdir(output,{recursive:true})
await writeFile(new URL('LICENSE',output),license)
await writeFile(new URL('methods.json',output),JSON.stringify({repository,commit,license:'MIT',discovery:'https://varg.ai/how-to/skills/dramake-story-to-short-drama',skills:[{
  id:'dramake',label:'Dramake 短剧与电影叙事导演',description:meta.description,kind:'video',version:meta.metadata.version,sourcePath:'skills/dramake/SKILL.md',files
}]},null,2)+'\n')
console.log('Imported '+Object.keys(files).length+' pinned Dramake text references and templates; no upstream executables or media.')
