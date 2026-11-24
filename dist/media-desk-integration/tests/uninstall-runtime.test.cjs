const assert = require('node:assert/strict')
const { access, mkdir, mkdtemp, readFile, rm, symlink, writeFile } = require('node:fs/promises')
const { tmpdir } = require('node:os')
const { dirname, join } = require('node:path')
const test = require('node:test')
const { bundleName, captureInstalledDependencies, cleanupUninstalled } = require('../src/uninstall-runtime.cjs')

async function fixture(t) {
  const home = await mkdtemp(join(tmpdir(), 'deepoperation-uninstall-test-'))
  t.after(() => rm(home, { force: true, recursive: true }))
  const profileDir = join(home, 'profiles', 'desktop')
  const legacyInstallerBase = join(home, 'app-data')
  const put = async (path, value = 'fixture') => {
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, value)
    return path
  }
  const manifest = (dir, dependencies = {}, bundles = []) => put(join(dir, 'package.json'), JSON.stringify({ dependencies, dsh: { profile: { bundles } } }))
  const digest = 'a'.repeat(64)
  const update = await put(join(home, 'deepimage-updates', 'deepimage-' + digest + '.tgz'))
  const install = await put(join(home, 'deepoperation-installers', digest + '.tgz'))
  const legacy = await put(join(legacyInstallerBase, 'deepOperation', 'installer-packages', digest + '.tgz'))
  const oldDeepImage = await put(join(legacyInstallerBase, 'deepImage', 'installer-packages', digest + '.tgz'))
  const notes = await put(join(home, 'deepoperation-installers', 'notes.txt'))
  const xhs = await put(join(profileDir, 'xiaohongshu-mcp', 'runtime', 'chromium'))
  const xhsTemp = await put(join(profileDir, 'xiaohongshu-mcp', 'tmp', 'working'))
  const upload = await put(join(profileDir, 'douyin-sessions', 'uploads', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa.part'))
  const video = await put(join(profileDir, 'douyin-sessions', 'uploads', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa-video.mp4'))
  const cookies = await put(join(profileDir, 'xiaohongshu-mcp', 'accounts', 'one', 'cookies.json'))
  const drafts = await put(join(home, 'media-desk', 'state.json'))
  const shared = await put(join(profileDir, 'node_modules', 'shared', 'package.json'))
  await manifest(profileDir, { shared: '1.0.0' })
  return { home, profileDir, legacyInstallerBase, put, manifest, update, install, legacy, oldDeepImage, notes, xhs, xhsTemp, upload, video, cookies, drafts, shared }
}
const present = async file => assert.equal(await readFile(file, 'utf8'), 'fixture')
const absent = file => assert.rejects(access(file), { code: 'ENOENT' })

test('removes plugin downloads and private runtimes after uninstall, preserving data and unrelated files', async t => {
  const f = await fixture(t)
  assert.deepEqual(await cleanupUninstalled(f), [])
  await Promise.all([f.update, f.install, f.legacy, f.oldDeepImage, f.xhs, f.xhsTemp, f.upload].map(absent))
  await Promise.all([f.notes, f.cookies, f.drafts, f.shared, f.video].map(present))
})

test('keeps shared files when another profile or standalone workspace uses them', async t => {
  const f = await fixture(t)
  await f.manifest(join(f.home, 'profiles', 'second'), { [bundleName]: 'file:fixture.tgz' })
  await f.manifest(f.profileDir, { 'dsh-xiaohongshu-workspace': '1.0.0' })
  assert.deepEqual(await cleanupUninstalled(f), [])
  await Promise.all([f.update, f.install, f.legacy, f.xhs, f.xhsTemp, f.upload].map(present))
})

test('requires a completed uninstall and refuses redirected runtime directories', async t => {
  const f = await fixture(t)
  await f.manifest(f.profileDir, {}, [bundleName])
  await assert.rejects(() => cleanupUninstalled(f), /插件尚未卸载/)
  await present(f.xhs)
  await f.manifest(f.profileDir)
  const outside = join(f.home, 'unrelated')
  const keep = await f.put(join(outside, 'keep'))
  await rm(dirname(f.xhs), { recursive: true })
  await symlink(outside, dirname(f.xhs), process.platform === 'win32' ? 'junction' : 'dir')
  assert.deepEqual(await cleanupUninstalled(f), ['小红书 runtime'])
  await present(keep)
  await absent(f.xhsTemp)
})

test('cleans orphaned pnpm packages reachable from the removed bundle only', async t => {
  const f = await fixture(t)
  const modules = join(f.profileDir, 'node_modules')
  const mount = async (name, dependencies = {}) => {
    const path = join(modules, '.pnpm', name + '@1.0.0', 'node_modules', name)
    await f.put(join(path, 'package.json'), JSON.stringify({ name, dependencies }))
    return path
  }
  const plugin = await mount(bundleName, { exclusive: '1.0.0', common: '1.0.0' })
  const exclusive = await mount('exclusive')
  const common = await mount('common')
  const unrelated = await mount('unrelated')
  const junction = process.platform === 'win32' ? 'junction' : 'dir'
  await symlink(plugin, join(modules, bundleName), junction)
  await symlink(common, join(modules, 'common'), junction)
  await symlink(exclusive, join(dirname(plugin), 'exclusive'), junction)
  await symlink(common, join(dirname(plugin), 'common'), junction)
  const installedDependencies = await captureInstalledDependencies(f.profileDir)
  await rm(join(modules, bundleName), { force: true })
  await f.manifest(f.profileDir, { common: '1.0.0' })
  assert.deepEqual(await cleanupUninstalled({ ...f, installedDependencies }), [])
  await Promise.all([plugin, exclusive].map(absent))
  await Promise.all([common, unrelated].map(path => access(path)))
})
