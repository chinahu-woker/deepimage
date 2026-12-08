const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')
const vm = require('node:vm')
const Module = require('node:module')
const { spawn, execFile } = require('node:child_process')
const { promisify } = require('node:util')
const { createHash, generateKeyPairSync, sign } = require('node:crypto')
const { gzipSync } = require('node:zlib')
const tar = require('tar-stream')
const { build } = require('esbuild')
const verifier = require('../src/release-verifier.cjs')
const { readUpdateState } = require('../src/update-state.cjs')
const runtimeFile = path.resolve(__dirname, '../src/update-runtime.cjs')
const pair = generateKeyPairSync('ed25519')
const trustedKeys = { test: pair.publicKey.export({ type: 'spki', format: 'pem' }) }

async function fixture(t) {
  const home = await fs.mkdtemp(path.join(os.tmpdir(), 'deepoperation-update-'))
  t.after(() => fs.rm(home, { recursive: true, force: true }))
  const plan = { home, name: 'desktop', version: '0.2.5', archive: path.join(home, 'update.tgz'), cliArgs: [], enabled: false }
  const profile = path.join(home, 'profiles/desktop')
  const root = path.join(profile, 'node_modules/dsh-media-generation')
  await fs.mkdir(root, { recursive: true })
  const old = JSON.stringify({ name: 'dsh-media-generation', version: '0.2.4', deepImageEdition: 'integrated' })
  await fs.writeFile(path.join(root, 'package.json'), old)
  await fs.writeFile(path.join(profile, 'package.json'), JSON.stringify({ dsh: { profile: { bundles: ['other-plugin'] } } }))
  await fs.writeFile(path.join(profile, 'cordis.patch.yml'), 'keep: original\n')
  const pkg = { name: 'dsh-media-generation', version: '0.2.5', deepImageEdition: 'integrated', engines: { dsh: '>=0.2.1-rc.5 <0.3.0' }, deepOperationRelease: { sequence: 9 } }
  const files = new Map([['package.json', Buffer.from(JSON.stringify(pkg))], ['src/index.js', Buffer.from('export const value = 1')]])
  const manifest = { schema: 1, product: pkg.name, edition: 'integrated', version: pkg.version, sequence: 9, archive: 'deepoperation-integrated-0.2.5.tgz', harness: pkg.engines.dsh, files: [...files].map(([name, bytes]) => ({ path: name, size: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), executable: false })) }
  const payload = Buffer.from(JSON.stringify(manifest))
  files.set('release.signature.json', Buffer.from(JSON.stringify({ schema: 1, algorithm: 'Ed25519', keyId: 'test', payload: payload.toString('base64'), signature: sign(null, payload, pair.privateKey).toString('base64') })))
  const pack = tar.pack(), chunks = []
  const collect = (async () => { for await (const chunk of pack) chunks.push(chunk) })()
  for (const [name, bytes] of files) await new Promise((resolve, reject) => pack.entry({ name: 'package/' + name, size: bytes.length, mode: 0o644 }, bytes, error => error ? reject(error) : resolve()))
  pack.finalize(); await collect
  await fs.writeFile(plan.archive, gzipSync(Buffer.concat(chunks)))
  // Only substitute the trust root; all signature, archive and installed-file checks remain real.
  const runtime = { exports: {} }
  const localRequire = Module.createRequire(runtimeFile)
  const load = name => name === './release-verifier.cjs' ? {
    verifyReleaseArchive: (bytes, options) => verifier.verifyReleaseArchive(bytes, { ...options, trustedKeys }),
    verifyEnvelope: envelope => verifier.verifyEnvelope(envelope, trustedKeys),
  } : localRequire(name)
  vm.runInThisContext(Module.wrap(await fs.readFile(runtimeFile, 'utf8')), { filename: runtimeFile })(runtime.exports, load, runtime, runtimeFile, path.dirname(runtimeFile))
  const installFiles = async () => {
    await fs.rm(root, { recursive: true, force: true })
    for (const [name, bytes] of files) { await fs.mkdir(path.dirname(path.join(root, name)), { recursive: true }); await fs.writeFile(path.join(root, name), bytes) }
    return { stdout: '' }
  }
  return { plan, profile, root, old, install: runtime.exports.install, afterExit: runtime.exports.afterExit, installFiles }
}

function restarting(plan) {
  return { ...plan, pids: [2147483646, 2147483645], restart: {
    platform: 'darwin', executable: '/Applications/Test Harness.app/Contents/MacOS/Harness', desktopPid: 2147483646, args: [],
  } }
}

test('authorized restart quits first, installs a verified update, then reopens the application', async t => {
  const f = await fixture(t), order = [], plan = restarting(f.plan)
  let running = true
  const result = await f.afterExit(plan, {
    delay: async () => {}, isAlive: () => running,
    requestQuit: async () => { order.push('quit'); running = false },
    run: async () => { assert.equal(running, false); order.push('install'); return f.installFiles() },
    relaunch: async () => {
      assert.equal(JSON.parse(await fs.readFile(path.join(f.root, 'package.json'))).version, plan.version)
      order.push('relaunch')
    },
  })
  assert.deepEqual(order, ['quit', 'install', 'relaunch'])
  assert.equal(result.restarted, true)
  assert.equal((await readUpdateState(plan)).stage, 'succeeded')
})

test('an install failure restores the old version and automatically reopens it', async t => {
  const f = await fixture(t), plan = restarting(f.plan)
  let reopened = 0
  await assert.rejects(f.afterExit(plan, {
    delay: async () => {}, isAlive: () => false, requestQuit: async () => {},
    run: async () => { await fs.rm(f.root, { recursive: true, force: true }); throw Error('simulated install failure') },
    relaunch: async () => { assert.equal(await fs.readFile(path.join(f.root, 'package.json'), 'utf8'), f.old); reopened++ },
  }), /已恢复/)
  assert.equal(reopened, 1)
  assert.equal((await readUpdateState(plan)).stage, 'failed')
})

test('a refused graceful exit leaves the current version running and never installs or relaunches', async t => {
  const f = await fixture(t), plan = restarting(f.plan)
  let time = 0
  await assert.rejects(f.afterExit(plan, {
    now: () => time, delay: async ms => { time += ms }, waitTimeoutMs: 1000,
    isAlive: () => true, requestQuit: async () => {},
    run: async () => assert.fail('must not install while the app is running'),
    relaunch: async () => assert.fail('must not start a second app'),
  }), /应用尚未安全退出/)
  assert.equal(await fs.readFile(path.join(f.root, 'package.json'), 'utf8'), f.old)
  assert.equal((await readUpdateState(plan)).stage, 'failed')
})

test('a native shutdown error after the desktop exits still waits for the Host and completes the update', async t => {
  const f = await fixture(t), plan = restarting(f.plan), order = []
  let requested = false, hostRunning = true
  await f.afterExit(plan, {
    delay: async () => { if (requested) { hostRunning = false; order.push('host-exited') } },
    isAlive: pid => !requested || (pid === plan.pids[1] && hostRunning),
    requestQuit: async () => { requested = true; order.push('desktop-exited'); throw Error('native API returned after exit') },
    run: async () => { assert.equal(hostRunning, false); order.push('install'); return f.installFiles() },
    relaunch: async () => { order.push('relaunch') },
  })
  assert.deepEqual(order, ['desktop-exited', 'host-exited', 'install', 'relaunch'])
})

test('a partial shutdown that leaves the Host running cannot replace locked files or launch a second app', async t => {
  const f = await fixture(t), plan = restarting(f.plan)
  let requested = false, time = 0
  await assert.rejects(f.afterExit(plan, {
    now: () => time, delay: async ms => { time += ms }, waitTimeoutMs: 1000,
    isAlive: pid => !requested || pid === plan.pids[1],
    requestQuit: async () => { requested = true; throw Error('partial native shutdown') },
    run: async () => assert.fail('the Host still holds the installation open'),
    relaunch: async () => assert.fail('a second app would race the old Host'),
  }), /现有版本未改动/)
  assert.equal(await fs.readFile(path.join(f.root, 'package.json'), 'utf8'), f.old)
})

test('an invalid downloaded archive cannot close the current application', async t => {
  const f = await fixture(t)
  await fs.writeFile(f.plan.archive, 'invalid archive')
  await assert.rejects(f.afterExit(restarting(f.plan), { requestQuit: async () => assert.fail('must validate before quitting') }))
  assert.equal(await fs.readFile(path.join(f.root, 'package.json'), 'utf8'), f.old)
})

test('an already installed update only verifies and restarts without reinstalling', async t => {
  const f = await fixture(t)
  await f.install(f.plan, { run: f.installFiles })
  let reopened = 0
  await f.afterExit({ ...restarting(f.plan), installed: true }, {
    delay: async () => {}, isAlive: () => false, requestQuit: async () => {},
    run: async () => assert.fail('must not install a second time'), relaunch: async () => { reopened++ },
  })
  assert.equal(reopened, 1)
})

test('a verified installation remains successful when the desktop cannot relaunch', async t => {
  const f = await fixture(t), plan = restarting(f.plan)
  const result = await f.afterExit(plan, {
    delay: async () => {}, isAlive: () => false, requestQuit: async () => {},
    run: f.installFiles,
    relaunch: async () => { throw new Error('simulated restart failure') },
  })
  assert.equal(result.version, plan.version)
  const state = await readUpdateState(plan)
  assert.equal(state.stage, 'succeeded')
  assert.match(state.message, /请手动打开/)
})

test('a signed update installs, preserves the disabled state and persists success', async t => {
  const f = await fixture(t)
  await f.install(f.plan, { run: async (command, args) => {
    assert.ok(args.includes('--ignore-scripts'), 'signed updates must not execute dependency build scripts')
    return f.installFiles()
  } })
  assert.equal(JSON.parse(await fs.readFile(path.join(f.root, 'package.json'))).version, '0.2.5')
  assert.deepEqual(JSON.parse(await fs.readFile(path.join(f.profile, 'package.json'))).dsh.profile.bundles, ['other-plugin'])
  assert.equal((await readUpdateState(f.plan)).stage, 'succeeded')
  assert.deepEqual((await fs.readdir(path.dirname(path.join(f.plan.home, 'deepoperation-updates/desktop/state.json')))).filter(name => name.startsWith('backup-')), [])
})

test('a failed install restores the old plugin and retains the pnpm error outside the profile', async t => {
  const f = await fixture(t)
  f.plan.logPath = path.join(f.plan.home, 'update.log')
  const message = '[ERR_PNPM_IGNORED_BUILDS] Ignored build scripts: canvas@3.2.3, esbuild@0.28.2'
  const pnpmLog = path.join(f.profile, '.plugin-manager', 'logs', 'operation-test', 'pnpm.log')
  await assert.rejects(f.install(f.plan, { run: async () => {
    await fs.rm(f.root, { recursive: true, force: true })
    await fs.writeFile(path.join(f.profile, 'cordis.patch.yml'), 'broken')
    await fs.mkdir(path.dirname(pnpmLog), { recursive: true })
    await fs.writeFile(pnpmLog, 'Command failed with exit code 1')
    throw Object.assign(new Error('Command failed: executable and arguments'), {
      code: 1, stdout: message, stderr: 'dsh: plugin command failed; diagnostics: ' + pnpmLog,
    })
  } }), /已恢复.*ERR_PNPM_IGNORED_BUILDS/s)
  assert.equal(await fs.readFile(path.join(f.root, 'package.json'), 'utf8'), f.old)
  assert.equal(await fs.readFile(path.join(f.profile, 'cordis.patch.yml'), 'utf8'), 'keep: original\n')
  await assert.rejects(fs.access(pnpmLog), { code: 'ENOENT' })
  const savedLog = path.join(f.plan.home, 'pnpm-output.log')
  assert.ok((await fs.readFile(savedLog, 'utf8')).includes(message))
  const state = await readUpdateState(f.plan)
  assert.equal(state.stage, 'failed')
  assert.ok(state.message.includes(savedLog))
  assert.doesNotMatch(state.message, /executable and arguments/)
})

test('an interrupted transaction is recovered before the next update', async t => {
  const f = await fixture(t)
  const backup = path.join(f.plan.home, 'deepoperation-updates/desktop/backup-interrupted')
  await fs.mkdir(backup, { recursive: true })
  for (const name of ['package.json', 'node_modules', 'cordis.patch.yml']) await fs.cp(path.join(f.profile, name), path.join(backup, name), { recursive: true })
  await fs.writeFile(path.join(backup, 'journal.json'), JSON.stringify({ state: 'installing', files: ['package.json', 'node_modules', 'cordis.patch.yml'] }))
  await fs.rm(f.root, { recursive: true, force: true })
  await f.install(f.plan, { run: async () => {
    assert.equal(await fs.readFile(path.join(f.root, 'package.json'), 'utf8'), f.old)
    return f.installFiles()
  } })
  assert.equal((await readUpdateState(f.plan)).stage, 'succeeded')
})

test('the shipped helper runs outside node_modules and reports preflight failure without changing the old plugin', async t => {
  const f = await fixture(t)
  const bundled = await build({ entryPoints: [runtimeFile], bundle: true, platform: 'node', target: 'node20', format: 'cjs', write: false })
  const helper = path.join(f.plan.home, 'standalone.cjs')
  await fs.writeFile(helper, bundled.outputFiles[0].contents)
  await fs.writeFile(f.plan.archive, 'invalid archive')
  const plan = { ...f.plan, pids: [2147483646] }
  const planFile = path.join(f.plan.home, 'plan.json')
  await fs.writeFile(planFile, JSON.stringify(plan))
  const child = spawn(process.execPath, [helper, '--plan', planFile], { cwd: f.plan.home, env: { ...process.env, SystemRoot: f.plan.home }, stdio: ['ignore', 'pipe', 'pipe'] })
  let output = ''
  child.stdout.on('data', chunk => { output += chunk })
  child.stderr.on('data', chunk => { output += chunk })
  const code = await new Promise((resolve, reject) => { child.once('error', reject); child.once('exit', resolve) })
  assert.equal(code, 1)
  assert.doesNotMatch(output, /MODULE_NOT_FOUND/)
  assert.equal((await readUpdateState(plan)).stage, 'failed')
  assert.equal(await fs.readFile(path.join(f.root, 'package.json'), 'utf8'), f.old)
})

// These cases execute the real Windows PowerShell/C# Restart Manager bridge.
// Run on Windows: node --test tests/update-runtime.test.cjs tests/update-ui.test.cjs
async function windowsFixture(t, policy = 'accept') {
  const cleanup = [], children = []
  const f = await fixture({ after: fn => cleanup.push(fn) })
  const trackedSpawn = (...args) => { const child = spawn(...args); children.push(child); return child }
  t.after(async () => {
    for (const child of children) {
      if (child.exitCode !== null || child.signalCode !== null) continue
      const ended = new Promise(resolve => child.once('close', resolve))
      child.kill() // Only disposable fixture processes; never the installed Harness.
      await ended
    }
    for (const dispose of cleanup) await dispose()
  })
  const executable = path.join(f.plan.home, 'Harness test & 中文.exe')
  const desktopLog = path.join(f.plan.home, 'desktop-events.txt')
  const hostLog = path.join(f.plan.home, 'host-events.txt')
  const source = `using System;
using System.IO;
using System.Diagnostics;
using System.Windows.Forms;
public class RestartTestForm : Form {
  FileStream held; string log; bool refuse; int parent;
  System.Windows.Forms.Timer timer;
  public RestartTestForm(string[] args) {
    held = new FileStream(args[0], FileMode.Open, FileAccess.Read, FileShare.Read);
    log = args[1]; refuse = args[2] == "refuse";
    Text = "deepOperation isolated restart test";
    if (args.Length > 3) {
      parent = Int32.Parse(args[3]); ShowInTaskbar = false; Opacity = 0;
      timer = new System.Windows.Forms.Timer(); timer.Interval = 100;
      timer.Tick += delegate { try { using (var p = Process.GetProcessById(parent)) { if (p.HasExited) Close(); } } catch (ArgumentException) { Close(); } };
      timer.Start();
    }
  }
  protected override void OnShown(EventArgs e) { base.OnShown(e); File.AppendAllText(log, "started " + Process.GetCurrentProcess().Id + "\\n"); }
  protected override void WndProc(ref Message m) {
    if (m.Msg == 0x0011) { m.Result = refuse ? IntPtr.Zero : new IntPtr(1); return; }
    if (m.Msg == 0x0016 && m.WParam != IntPtr.Zero) BeginInvoke((Action)delegate { Close(); });
    base.WndProc(ref m);
  }
  protected override void OnFormClosed(FormClosedEventArgs e) {
    if (timer != null) timer.Stop(); held.Dispose();
    File.AppendAllText(log, "exited " + Process.GetCurrentProcess().Id + "\\n"); base.OnFormClosed(e);
  }
  [STAThread] public static void Main(string[] args) { Application.EnableVisualStyles(); Application.Run(new RestartTestForm(args)); }
}`
  const target = Buffer.from(JSON.stringify({ executable })).toString('base64')
  const script = `$ErrorActionPreference = 'Stop'
$target = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${target}')) | ConvertFrom-Json
Add-Type -TypeDefinition @'
${source}
'@ -OutputAssembly $target.executable -OutputType WindowsApplication -ReferencedAssemblies 'System.dll','System.Core.dll','System.Windows.Forms.dll','System.Drawing.dll'`
  const powershell = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')
  await promisify(execFile)(powershell, ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')], { windowsHide: true, timeout: 30000 })
  const readEvents = file => fs.readFile(file, 'utf8').catch(error => { if (error.code === 'ENOENT') return ''; throw error })
  const waitFor = async (check, label) => {
    const end = Date.now() + 10000
    while (Date.now() < end) { if (await check()) return; await new Promise(resolve => setTimeout(resolve, 50)) }
    throw Error(label + ' timed out')
  }
  const file = path.join(f.root, 'package.json')
  const desktopArgs = [file, desktopLog, policy]
  const desktop = trackedSpawn(executable, desktopArgs, { windowsHide: false, stdio: 'ignore' })
  await waitFor(async () => (await readEvents(desktopLog)).includes('started ' + desktop.pid), 'desktop startup')
  // The Host holds a Windows file lock and exits only after its parent closes.
  const host = trackedSpawn(executable, [file, hostLog, 'accept', String(desktop.pid)], { windowsHide: true, stdio: 'ignore' })
  await waitFor(async () => (await readEvents(hostLog)).includes('started ' + host.pid), 'Host startup')
  const plan = { ...f.plan, pids: [desktop.pid, host.pid], restart: { platform: 'win32', desktopPid: desktop.pid, executable, args: desktopArgs } }
  return { ...f, plan, desktop, host, trackedSpawn, readEvents, waitFor, desktopLog, hostLog }
}

test('Windows native authorization exits the desktop and Host, updates locked files and automatically reopens', { skip: process.platform !== 'win32' }, async t => {
  const f = await windowsFixture(t)
  const result = await f.afterExit(f.plan, {
    // Only the package-manager CLI is substituted; native shutdown, file locking,
    // signature checks, installation transaction and relaunch execute for real.
    run: async (_command, args) => {
      if (args.includes('-EncodedCommand')) return promisify(execFile)(_command, args, { windowsHide: true, timeout: 60000 })
      assert.ok(args.includes('--ignore-scripts'))
      assert.ok((await f.readEvents(f.desktopLog)).includes('exited ' + f.desktop.pid))
      assert.ok((await f.readEvents(f.hostLog)).includes('exited ' + f.host.pid))
      return f.installFiles()
    }, spawn: f.trackedSpawn,
  })
  assert.equal(result.restarted, true)
  await f.waitFor(async () => (await f.readEvents(f.desktopLog)).split('\n').filter(line => line.startsWith('started ')).length === 2, 'automatic relaunch')
  assert.equal(JSON.parse(await fs.readFile(path.join(f.root, 'package.json'))).version, f.plan.version)
  assert.equal((await readUpdateState(f.plan)).stage, 'succeeded')
})

test('Windows native shutdown refusal keeps the old version and both original processes alive', { skip: process.platform !== 'win32' }, async t => {
  const f = await windowsFixture(t, 'refuse')
  await assert.rejects(f.afterExit(f.plan), /安全退出/)
  assert.equal(await fs.readFile(path.join(f.root, 'package.json'), 'utf8'), f.old)
  assert.equal(f.desktop.exitCode, null)
  assert.equal(f.host.exitCode, null)
  assert.equal((await readUpdateState(f.plan)).stage, 'failed')
})
