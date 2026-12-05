// Run only on the build machine. Keep each target's native dependencies separate.
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

const [target, destination, work, bun, host] = process.argv.slice(2)
if (!['darwin-arm64', 'win32-x64'].includes(target)) throw new Error('Unsupported installer platform')
const [platform, arch] = target.split('-')
const run = (command, args, cwd, environment = {}) => execFileSync(command, args, {
  cwd, stdio: 'inherit', env: { ...process.env, COPYFILE_DISABLE: '1', ...environment },
})
fs.mkdirSync(work, { recursive: true })
const plugin = JSON.parse(execFileSync('/usr/bin/tar', ['-xOf', path.join(destination, 'deepoperation-plugin.tgz'), 'package/package.json']))
fs.writeFileSync(path.join(work, 'package.json'), JSON.stringify({ private: true, dependencies: plugin.dependencies }))
const pnpm = path.join(host, 'Contents/Resources/runtime/primary-runtime/dependencies/pnpm/bin/pnpm.mjs')
const node = path.join(host, 'Contents/MacOS/DeepSeek Harness')
fs.writeFileSync(path.join(work, 'pnpm-workspace.yaml'), `autoInstallPeers: false
nodeLinker: hoisted
supportedArchitectures:
  os: [${platform}]
  cpu: [${arch}]
`)
execFileSync(node, [pnpm, 'install', '--ignore-scripts', '--store-dir', path.join(work, 'store'),
  '--config.cacheDir=' + path.join(work, 'cache'), '--registry=https://registry.npmjs.org/'], {
  cwd: work, stdio: 'inherit', env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
})
for (const name of Object.keys(plugin.dependencies)) fs.accessSync(path.join(work, 'node_modules', name, 'package.json'))
if (plugin.dependencies['pdfjs-dist']) {
  const native = platform === 'win32' ? 'win32-x64-msvc' : 'darwin-arm64'
  fs.accessSync(path.join(work, 'node_modules', '@napi-rs', 'canvas-' + native, 'package.json'))
}
// On upgrades pnpm validates the previous lock against full registry records.
// Its first install may cache only abbreviated metadata for exact versions.
const metaBase = path.join(work, 'cache/v12')
const registryDir = 'https%3A+registry.npmjs.org'
const abbreviated = path.join(metaBase, 'metadata', registryDir)
for (const relative of fs.readdirSync(abbreviated, { recursive: true })) {
  if (!relative.endsWith('.jsonl')) continue
  const name = relative.slice(0, -'.jsonl'.length)
  if (!/^(?:@[a-z0-9._-]+\/)?[a-z0-9._-]+$/i.test(name)) throw new Error('Invalid registry package: ' + name)
  const full = path.join(metaBase, 'metadata-full', registryDir, relative)
  if (fs.existsSync(full)) continue
  const raw = execFileSync('/usr/bin/curl', ['--fail', '--silent', '--show-error', '--compressed', '--retry', '2',
    '--max-time', '120', '-H', 'Accept: application/json', 'https://registry.npmjs.org/' + name], { maxBuffer: 192 * 1024 * 1024 })
  const record = JSON.parse(raw)
  if (record.name !== name || !record.versions || !record.time) throw new Error('Incomplete registry metadata: ' + name)
  fs.mkdirSync(path.dirname(full), { recursive: true })
  fs.writeFileSync(full, '{}\n' + JSON.stringify(record) + '\n')
}
// Never include pnpm's project history, local filesystem paths or user-level config.
run('/usr/bin/tar', ['-czf', path.join(destination, 'plugin-deps.tgz'), 'store/v11/files', 'store/v11/index.db', 'cache/v12'], work)
const cold = path.join(work, 'offline-profile')
fs.mkdirSync(cold)
fs.writeFileSync(path.join(cold, 'package.json'), '{"name":"desktop","private":true}')
fs.copyFileSync(path.join(work, 'pnpm-workspace.yaml'), path.join(cold, 'pnpm-workspace.yaml'))
run('/usr/bin/tar', ['-xf', path.join(destination, 'plugin-deps.tgz'), '-C', cold], work)
const denyNetwork = '(version 1)(allow default)(deny network*)'
const installOffline = () => execFileSync('/usr/bin/sandbox-exec', ['-p', denyNetwork, node, pnpm, 'add', '--offline', '--ignore-scripts',
  '--store-dir', path.join(cold, 'store'), '--config.cacheDir=' + path.join(cold, 'cache'),
  '--registry=https://registry.npmjs.org/', path.join(destination, 'deepoperation-plugin.tgz')], {
  cwd: cold, stdio: 'inherit', env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
})
installOffline()
// Reapply with no saved policy decision, as on an existing user's computer.
fs.rmSync(path.join(cold, 'cache/lockfile-verified.jsonl'), { force: true })
installOffline()
fs.rmSync(cold, { recursive: true })
const { createHash } = require('node:crypto')
const hashes = { platform: target }
for (const name of ['plugin-deps.tgz']) {
  hashes[name] = createHash('sha256').update(fs.readFileSync(path.join(destination, name))).digest('hex')
}
fs.writeFileSync(path.join(destination, 'offline-deps.json'), JSON.stringify(hashes))
