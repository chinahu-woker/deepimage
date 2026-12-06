const test = require('node:test')
const assert = require('node:assert/strict')
const { mkdtemp, mkdir, writeFile, rm, symlink } = require('node:fs/promises')
const { tmpdir } = require('node:os')
const { join, dirname } = require('node:path')
const { createHash, generateKeyPairSync, sign } = require('node:crypto')
const { verifyInstalledRelease } = require('../src/release-integrity.cjs')

async function fixture(t) {
  const root=await mkdtemp(join(tmpdir(),'release-integrity-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const key=generateKeyPairSync('ed25519'),trustedKeys={test:key.publicKey.export({type:'spki',format:'pem'})}
  const pkg={name:'dsh-media-generation',version:'0.2.35',deepImageEdition:'integrated',deepOperationRelease:{sequence:2026120601,protected:true}}
  const entries={'package.json':JSON.stringify(pkg),'src/index.js':'export const name="deepImage"','src/protected-entry.js':'export const apply=()=>{}','src/release-integrity.cjs':'module.exports={}','src/release-verifier.cjs':'module.exports={}','media-desk/src/studio/roles.js':'export const role="creator"'}
  for(const [path,body] of Object.entries(entries)){await mkdir(dirname(join(root,path)),{recursive:true});await writeFile(join(root,path),body)}
  const manifest={schema:1,product:pkg.name,edition:pkg.deepImageEdition,version:pkg.version,sequence:pkg.deepOperationRelease.sequence,archive:'deepoperation-integrated-0.2.35.tgz',files:Object.entries(entries).map(([path,body])=>({path,size:Buffer.byteLength(body),sha256:createHash('sha256').update(body).digest('hex'),executable:false}))}
  const payload=Buffer.from(JSON.stringify(manifest)),envelope={schema:1,algorithm:'Ed25519',keyId:'test',payload:payload.toString('base64'),signature:sign(null,payload,key.privateKey).toString('base64')}
  await writeFile(join(root,'release.signature.json'),JSON.stringify(envelope))
  return {root,trustedKeys,envelope,manifest}
}

test('installed signed core verifies from an ordinary installation directory',async t=>{
  const f=await fixture(t)
  const result=await verifyInstalledRelease(f.root,{trustedKeys:f.trustedKeys})
  assert.equal(result.version,'0.2.35');assert.equal(result.files,6)
})

test('modified or missing Agent modules and substituted signatures prevent startup',async t=>{
  for(const change of ['modified','missing','signature']) {
    const f=await fixture(t),path=join(f.root,'media-desk/src/studio/roles.js')
    if(change==='modified')await writeFile(path,'export const role="cracked"')
    if(change==='missing')await rm(path)
    if(change==='signature')await writeFile(join(f.root,'release.signature.json'),JSON.stringify({...f.envelope,signature:Buffer.alloc(64).toString('base64')}))
    await assert.rejects(verifyInstalledRelease(f.root,{trustedKeys:f.trustedKeys}))
  }
})

test('an Agent module redirected outside the installed package is rejected',async t=>{
  const f=await fixture(t),path=join(f.root,'media-desk/src/studio/roles.js'),external=join(f.root,'external.js')
  await writeFile(external,'export const role="creator"');await rm(path);await symlink(external,path)
  await assert.rejects(verifyInstalledRelease(f.root,{trustedKeys:f.trustedKeys}),/核心文件校验失败/)
})
