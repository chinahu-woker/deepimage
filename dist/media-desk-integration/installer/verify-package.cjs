'use strict'
const fs = require('node:fs/promises')
const path = require('node:path')
const os = require('node:os')
const { verifyReleaseArchive } = require('../src/release-verifier.cjs')

async function main() {
  const file = process.argv[2]
  if (!file) throw new Error('缺少待验证的插件包。')
  const stat = await fs.lstat(file)
  if (!stat.isFile() || stat.isSymbolicLink() || stat.size > 40 * 1024 * 1024) throw new Error('插件包文件无效。')
  const profile = path.join(process.env.DSH_HOME || path.join(os.homedir(), '.dsh'), 'profiles/desktop/node_modules/dsh-media-generation/package.json')
  let current
  try { current = JSON.parse(await fs.readFile(profile, 'utf8')) } catch (error) { if (error.code !== 'ENOENT') throw new Error('无法读取已安装插件的版本，请检查安装状态。') }
  const result = await verifyReleaseArchive(await fs.readFile(file), current?.deepImageEdition === 'integrated' ? { currentVersion: current.version, minimumSequence: current.deepOperationRelease?.sequence || 0 } : {})
  console.log(`deepOperation ${result.version} 发布签名和全部文件校验通过。`)
}
if (require.main === module) main().catch(error => { console.error(error.message || String(error)); process.exitCode = 1 })
module.exports = { main }
