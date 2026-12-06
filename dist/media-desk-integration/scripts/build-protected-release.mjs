import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { transform, build } from 'esbuild'
import { protectReleaseCode, protectionProfile, protectedEntrySource } from './release-protection.mjs'
import { createHash, createPrivateKey, createPublicKey, sign } from 'node:crypto'
import { createRequire, findPackageJSON } from 'node:module'
import { readFile, writeFile, mkdir, readdir, lstat, chmod } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import tar from 'tar-stream'

const root = fileURLToPath(new URL('../', import.meta.url))
const require = createRequire(import.meta.url)
const { verifyReleaseArchive } = require('../src/release-verifier.cjs')
const out = path.resolve(process.env.DEEPOPERATION_RELEASE_DIR || path.join(root, 'dist/protected-release'))
const stage = path.join(out, 'package')
const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'))
const keyFile = process.env.DEEPOPERATION_SIGNING_KEY_FILE
const keyId = process.env.DEEPOPERATION_SIGNING_KEY_ID
const sequence = Number(process.env.DEEPOPERATION_RELEASE_SEQUENCE)
if (!keyFile || !keyId || !Number.isSafeInteger(sequence) || sequence <= 0) throw new Error('Explicit signing key, key ID and release sequence are required.')
const keyStat = await lstat(keyFile)
if (!keyStat.isFile() || keyStat.isSymbolicLink() || (keyStat.mode & 0o077)) throw new Error('Private signing key must be an owner-only regular file.')
const privateKey = createPrivateKey(await readFile(keyFile))
const keys = JSON.parse(await readFile(path.join(root, 'security/trusted-release-keys.json'), 'utf8'))
if (privateKey.asymmetricKeyType !== 'ed25519' || keys[keyId] !== createPublicKey(privateKey).export({ type: 'spki', format: 'pem' })) throw new Error('Signing key does not match the pinned public key.')
await mkdir(out, { recursive: true })
await mkdir(stage) // A release is never silently overwritten.
const inventory = []
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const obfuscatorVersion = require('javascript-obfuscator/package.json').version
async function emit(name, bytes, executable = false) {
  const target = path.join(stage, name)
  await mkdir(path.dirname(target), { recursive: true })
  await writeFile(target, bytes, { flag: 'wx', mode: executable ? 0o755 : 0o644 })
  inventory.push({ path: name, size: bytes.length, sha256: hash(bytes), executable })
}
async function copyTree(relative, filter = () => true) {
  const directory = path.join(root, relative)
  for (const item of await readdir(directory, { withFileTypes: true })) {
    const name = path.posix.join(relative, item.name)
    if (item.isSymbolicLink()) throw new Error(`Unexpected symlink in release inputs: ${name}`)
    if (item.isDirectory()) await copyTree(name, filter)
    else if (item.isFile() && filter(name)) await emit(name, await readFile(path.join(root, name)), !!((await lstat(path.join(root, name))).mode & 0o111))
  }
}
const protection = []
async function protect(name, browser = false, obfuscate = true, output = name) {
  const input = await readFile(path.join(root, name), 'utf8')
  const result = await transform(input, { loader: name.endsWith('.ts') ? 'ts' : 'js', target: browser ? 'es2022' : 'node20', minify: true, sourcemap: 'external', sourcefile: name, legalComments: 'inline' })
  // Keep maps privately outside the package, for support against this exact build.
  const mapPath = path.join(out, 'private-debug', `${name}.map`)
  await mkdir(path.dirname(mapPath), { recursive: true, mode: 0o700 })
  await writeFile(mapPath, result.map, { mode: 0o600, flag: 'wx' })
  const code = obfuscate ? protectReleaseCode(result.code, { name, version:pkg.version, browser }) : result.code
  protection.push({path:output,profile:obfuscate ? protectionProfile(name) : 'minified'})
  await emit(output, Buffer.from(code + '\n'))
}
for (const item of await readdir(path.join(root, 'src'))) if (item.endsWith('.js')) await protect(`src/${item}`,false,true,item === 'index.js' ? 'src/protected-entry.js' : `src/${item}`)
await emit('src/index.js',Buffer.from(protectReleaseCode(protectedEntrySource('./release-integrity.cjs','../',['name','inject','Config','apply','waitForVideoTask']),{name:'src/index.js',version:pkg.version,profile:'creative-core'})))
for (const item of await readdir(path.join(root, 'shared'))) if (item.endsWith('.js')) await protect(`shared/${item}`)
for (const item of await readdir(path.join(root, 'xiaohongshu-plugin/src'))) if (item.endsWith('.js')) await protect(`xiaohongshu-plugin/src/${item}`, false, item !== 'douyin-browser.js',item === 'index.js' ? 'xiaohongshu-plugin/src/protected-entry.js' : `xiaohongshu-plugin/src/${item}`)
await emit('xiaohongshu-plugin/src/index.js',Buffer.from(protectReleaseCode(protectedEntrySource('../../src/release-integrity.cjs','../../',['name','Config','apply']),{name:'xiaohongshu-plugin/src/index.js',version:pkg.version,profile:'creative-core'})))
// Playwright serializes these functions into a separate browser context.
// They must not capture a module-level obfuscator string table.
for (const item of await readdir(path.join(root, 'media-desk/src'))) if (item.endsWith('.js')) await protect(`media-desk/src/${item}`, false, !['douyin-video-material.js','drama-packaging.js','packaging-template.js'].includes(item))
for (const directory of ['db', 'engine', 'studio']) {
  const relative = `media-desk/src/${directory}`
  for (const item of await readdir(path.join(root, relative))) if (item.endsWith('.js')) await protect(`${relative}/${item}`)
}
await emit('media-desk/src/transcribe-video.swift', await readFile(path.join(root, 'media-desk/src/transcribe-video.swift')))
await protect('client.integrated.js', true)
const verifier = await build({ entryPoints: [path.join(root, 'src/release-verifier.cjs')], bundle: true, platform: 'node', target: 'node20', format: 'cjs', minify: true, write: false, metafile: true, legalComments: 'inline' })
await emit('src/release-verifier.cjs', Buffer.from(verifier.outputFiles[0].contents))
const integrity = await build({ entryPoints:[path.join(root,'src/release-integrity.cjs')],bundle:true,platform:'node',target:'node20',format:'cjs',minify:true,write:false,legalComments:'inline' })
await emit('src/release-integrity.cjs',Buffer.from(protectReleaseCode(integrity.outputFiles[0].text,{name:'src/release-integrity.cjs',version:pkg.version,profile:'creative-core'})))
await protect('src/uninstall-runtime.cjs')
const runtimeLock = await build({ entryPoints: [path.join(root, 'src/runtime-lock.cjs')], bundle: true, platform: 'node', target: 'node20', format: 'cjs', minify: true, write: false, metafile: true, legalComments: 'inline' })
await emit('src/runtime-lock.cjs', Buffer.from(runtimeLock.outputFiles[0].contents))
const updateRuntime = await build({ entryPoints: [path.join(root, 'src/update-runtime.cjs')], bundle: true, platform: 'node', target: 'node20', format: 'cjs', minify: true, write: false, metafile: true, legalComments: 'inline' })
await emit('src/update-runtime.cjs', Buffer.from(updateRuntime.outputFiles[0].contents))
await protect('src/update-state.cjs')
await emit('src/cache-account-browser.cjs', await readFile(path.join(root, 'src/cache-account-browser.cjs')))
await emit('src/desktop-runtime.cjs', await readFile(path.join(root, 'src/desktop-runtime.cjs')))
const runtimeDir = process.env.DEEPOPERATION_CANVAS_RUNTIME_DIR || path.join(out, 'runtime')
if (!existsSync(path.join(runtimeDir, 'runtime.json'))) execFileSync('python3', [path.join(root, 'scripts/build-canvas-runtime.py'), runtimeDir], { stdio: 'inherit' })
const runtimeMetadata = await readFile(path.join(runtimeDir, 'runtime.json'))
const runtime = JSON.parse(runtimeMetadata)
if (runtime.canvas !== 'canvas-' + runtime.sha256 + '.tgz' || !/^[a-f0-9]{64}$/.test(runtime.sha256) ||
    hash(await readFile(path.join(runtimeDir, runtime.canvas))) !== runtime.sha256) throw new Error('Canvas runtime digest mismatch.')
await emit('src/desktop-runtime.json', runtimeMetadata)
// Include the licenses of every dependency actually bundled into the verifier.
const licensed = new Set()
for (const input of Object.keys({ ...verifier.metafile.inputs, ...runtimeLock.metafile.inputs, ...updateRuntime.metafile.inputs }).filter(name => name.includes('node_modules/'))) {
  let directory = path.dirname(path.resolve(root, input))
  while (directory !== path.dirname(directory)) {
    let dependency
    try { dependency = JSON.parse(await readFile(path.join(directory, 'package.json'), 'utf8')) } catch {}
    if (dependency) {
      const id = `${dependency.name.replaceAll('/', '__')}@${dependency.version}`
      if (!licensed.has(id)) {
        licensed.add(id)
        const notices = (await readdir(directory)).filter(name => /^(LICENSE|NOTICE|COPYING)(\..*)?$/i.test(name))
        if (!notices.length) throw new Error(`Missing bundled dependency license: ${id}`)
        for (const name of notices) await emit(`third-party-licenses/${id}/${name}`, await readFile(path.join(directory, name)))
      }
      break
    }
    directory = path.dirname(directory)
  }
}
const { devDependencies, scripts, files, ...production } = pkg
production.deepOperationRelease = { schema: 1, sequence, keyId, protected: true }
// Match every runtime dependency to the tested install; package manifests are signed too.
for (const name of Object.keys(production.dependencies || {})) {
  if (name === 'sense-now') {
    // Desktop pnpm rejects a GitHub archive as a transitive dependency.
    // Ship only the video index import graph and preserve import.meta.url for its adapters.
    const entry = require.resolve('sense-now/video-index')
    const senseRoot = path.resolve(path.dirname(entry), '../..')
    const graph = await build({ absWorkingDir: senseRoot, entryPoints: [entry], bundle: true, platform: 'node', format: 'esm', metafile: true, write: false })
    for (const input of Object.keys(graph.metafile.inputs)) {
      if (!input.startsWith('src/') || !input.endsWith('.js')) throw new Error(`Unexpected video index input: ${input}`)
      const source = await readFile(path.join(senseRoot, input), 'utf8')
      const result = await transform(source, { target: 'node20', minify: true, legalComments: 'inline' })
      await emit(`vendor/sense-now/${input}`, Buffer.from(result.code))
    }
    for (const file of ['asr-runner.py', 'audio-visual-runner.py', 'loopback-recorder.py']) {
      await emit(`vendor/sense-now/scripts/${file}`, await readFile(path.join(senseRoot, 'scripts', file)))
    }
    production.imports['#video-index'] = './vendor/sense-now/' + path.relative(senseRoot, entry).split(path.sep).join('/')
    delete production.dependencies[name]
    for (const notice of ['LICENSE', 'NOTICE']) await emit(`third-party-licenses/sense-now/${notice}`, await readFile(path.join(senseRoot, notice)))
    continue
  }
  const resolved = JSON.parse(await readFile(findPackageJSON(name,import.meta.url),'utf8')).version
  production.dependencies[name] = resolved
}
await emit('package.json', Buffer.from(JSON.stringify(production, null, 2) + '\n'))
// The client serves the WebP cover. Keep its full-size design source out of the download.
await copyTree('assets', name => name !== 'assets/operation/mobile-binding-cover.png')
// This is a five-second gallery preview, not an exported user video. Keep its
// resolution and sound while avoiding a 6 Mbps source in every plugin update.
const preview = 'media-desk/assets/style-cover-minimax-skill-3d-animation-short-generator.mp4'
const previewFile = path.join(out, 'private-debug/style-preview.mp4')
execFileSync(process.env.DEEPOPERATION_BUILD_FFMPEG || 'ffmpeg', ['-nostdin', '-hide_banner', '-loglevel', 'error',
  '-i', path.join(root, preview), '-map', '0:v:0', '-map', '0:a?', '-c:v', 'libx264', '-preset', 'medium',
  '-crf', '24', '-threads', '2', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-map_metadata', '-1',
  '-movflags', '+faststart', previewFile], { stdio: 'inherit' })
const originalPreview = await readFile(path.join(root, preview)), optimizedPreview = await readFile(previewFile)
await emit(preview, optimizedPreview.length < originalPreview.length ? optimizedPreview : originalPreview)
await copyTree('media-desk/assets', name => ![preview, 'media-desk/assets/style-sample-brand-promo.png', 'media-desk/assets/style-sample-minimalist-product-ad.png'].includes(name))
// Large immutable UI assets live in the hash-pinned runtime archive. This keeps
// updates compatible with the size limits enforced by already-installed clients.
await copyTree('media-desk/creative-reference')
await protect('media-desk/openfilm/measure.mjs', false, false)
await copyTree('media-desk/openfilm', name => /\/(LICENSE|UPSTREAM\.md)$/.test(name))
for (const name of ['LICENSE', 'README.md', 'UPSTREAM.txt']) await emit(`media-desk/${name}`, await readFile(path.join(root, 'media-desk', name)))
await copyTree('locale')
await copyTree('xiaohongshu-plugin/locale')
await copyTree('xiaohongshu-plugin/native', name => /(?:darwin-arm64|windows-amd64\.exe)$/.test(name))
// Keep upstream notices and licenses, not redundant upstream source or test trees.
await copyTree('xiaohongshu-plugin/third_party', name => /(?:^|\/)(?:LICENSE(?:\.[^/]*)?|NOTICE(?:\.[^/]*)?|COPYING(?:\.[^/]*)?)$/i.test(name))
for (const name of ['README.md', 'account-browser.patch', 'creator-session.patch']) {
  const file = 'xiaohongshu-plugin/third_party/xiaohongshu-mcp/' + name
  await emit(file, await readFile(path.join(root, file)))
}
for (const name of ['LICENSE', 'cordis.patch.yml', 'README.md', 'README.zh.md']) await emit(name, await readFile(path.join(root, name)))
const workspace = JSON.parse(await readFile(path.join(root, 'xiaohongshu-plugin/package.json'), 'utf8'))
await emit('xiaohongshu-plugin/package.json', Buffer.from(JSON.stringify({ name: workspace.name, version: workspace.version, type: 'module', license: workspace.license }) + '\n'))
inventory.sort((a, b) => a.path.localeCompare(b.path, 'en'))
const manifest = { schema: 1, product: pkg.name, edition: pkg.deepImageEdition, version: pkg.version, sequence, archive: `deepoperation-integrated-${pkg.version}.tgz`, harness: pkg.engines.dsh, files: inventory }
const payload = Buffer.from(JSON.stringify(manifest))
const envelope = { schema: 1, algorithm: 'Ed25519', keyId, payload: payload.toString('base64'), signature: sign(null, payload, privateKey).toString('base64') }
await writeFile(path.join(stage, 'release.signature.json'), JSON.stringify(envelope) + '\n', { flag: 'wx', mode: 0o644 })
const pack = tar.pack(), chunks = []
const collected = (async () => { for await (const chunk of pack) chunks.push(chunk) })()
for (const file of [...inventory, { path: 'release.signature.json', executable: false }]) {
  const data = await readFile(path.join(stage, file.path))
  await new Promise((resolve, reject) => pack.entry({ name: `package/${file.path}`, size: data.length, mode: file.executable ? 0o755 : 0o644, type: 'file', mtime: new Date(0), uid: 0, gid: 0 }, data, error => error ? reject(error) : resolve()))
}
pack.finalize(); await collected
const archive = gzipSync(Buffer.concat(chunks), { level: 9 })
const verified = await verifyReleaseArchive(archive, { expectedVersion: pkg.version })
const archivePath = path.join(out, manifest.archive)
await writeFile(archivePath, archive, { flag: 'wx' })
const installerVerifier = await build({ entryPoints: [path.join(root, 'installer/verify-package.cjs')], bundle: true, platform: 'node', target: 'node20', format: 'cjs', minify: true, write: false, legalComments: 'inline' })
await writeFile(path.join(out, 'verify-package.cjs'), installerVerifier.outputFiles[0].contents, { flag: 'wx' })
await writeFile(path.join(out, 'build-report.json'), JSON.stringify({ ...verified, archive: manifest.archive, bytes: archive.length, sha256: hash(archive), obfuscatorVersion, protection, startupIntegrity:true, files: inventory.map(x => x.path), exclusions: ['original client.js', 'tests', 'build scripts', 'source maps', 'private signing key', 'upstream source duplicates'] }, null, 2) + '\n')
console.log(JSON.stringify({ ...verified, archive: archivePath, bytes: archive.length, sha256: hash(archive) }))
