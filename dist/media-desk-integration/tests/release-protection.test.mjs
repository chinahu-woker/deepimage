import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { runInNewContext } from 'node:vm'
import { fileURLToPath } from 'node:url'
import { pathToFileURL } from 'node:url'
import { mkdtemp, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { protectReleaseCode, protectedEntrySource } from '../scripts/release-protection.mjs'
import { CREATIVE_ROLES, CREATIVE_TEAM_GUIDE, creativeRoleAllows } from '../media-desk/src/studio/roles.js'

const load = code => import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'))

test('protected creative roles retain exact prompts and tool authorization behavior without publishing prompt text', async () => {
  const result = await build({entryPoints:[fileURLToPath(new URL('../media-desk/src/studio/roles.js',import.meta.url))],bundle:true,platform:'node',format:'esm',minify:true,write:false})
  const code=protectReleaseCode(result.outputFiles[0].text,{name:'media-desk/src/studio/roles.js',version:'0.2.35'})
  const protectedRoles=await load(code)
  assert.deepEqual(protectedRoles.CREATIVE_ROLES,CREATIVE_ROLES)
  assert.equal(protectedRoles.CREATIVE_TEAM_GUIDE,CREATIVE_TEAM_GUIDE)
  for(const role of ['explore','plan','media','critic','codegen','unknown'])
    for(const [name,args] of [['studio_project',{}],['studio_generate',{}],['studio_inspect',{action:'repair'}],['studio_web',{action:'update'}],['studio_canvas',{action:'native',name:'deleteNode'}]])
      assert.equal(protectedRoles.creativeRoleAllows(role,name,args),creativeRoleAllows(role,name,args))
  for(const text of [CREATIVE_TEAM_GUIDE,...Object.values(CREATIVE_ROLES).map(role=>role.guide)])assert.equal(code.includes(text.slice(0,28)),false)
  assert.equal(code.includes('sourceMappingURL'),false)
})

test('browser-serialized callbacks stay executable without module decoder state', async () => {
  const code=protectReleaseCode('export function measure(elements){return elements.map(element=>element.getAttribute("data-width"))}',{name:'media-desk/src/studio/layout.js',version:'0.2.35'})
  const {measure}=await load(code)
  const execute=runInNewContext('('+measure.toString()+')')
  assert.deepEqual([...execute([{getAttribute:name=>name==='data-width'?'320':null}])],['320'])
})

test('a protected ESM entry waits for its obfuscated CommonJS verifier before loading the implementation',async t=>{
  const root=await mkdtemp(join(tmpdir(),'protected-entry-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  await writeFile(join(root,'package.json'),JSON.stringify({type:'module'}))
  const protect=(code,name)=>protectReleaseCode(code,{name,version:'0.2.35',profile:'creative-core'})
  await writeFile(join(root,'release-integrity.cjs'),protect('module.exports={verifyInstalledRelease:async()=>{await Promise.resolve();globalThis.__releaseEntryVerified=true}}','release-integrity.cjs'))
  await writeFile(join(root,'protected-entry.js'),'if(!globalThis.__releaseEntryVerified)throw new Error("loaded before verification"); export const apply=()=>"ready"')
  await writeFile(join(root,'index.js'),protect(protectedEntrySource('./release-integrity.cjs','./',['apply']),'index.js'))
  try {assert.equal((await import(pathToFileURL(join(root,'index.js')))).apply(),'ready')}
  finally{delete globalThis.__releaseEntryVerified}
})
