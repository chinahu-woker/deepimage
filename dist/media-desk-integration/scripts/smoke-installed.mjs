import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { createHash } from 'node:crypto'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'

// Run with Harness's Electron binary, ELECTRON_RUN_AS_NODE=1 and --expose-internals.
const anchor = process.argv[2]
if (!anchor) throw new Error('Pass the official Harness app.asar/dsh/package.json path.')
const req = createRequire(anchor)
const boot = await import(pathToFileURL(req.resolve('@deepseek-ai/dsh-app-boot')))
const { Context } = await import(pathToFileURL(req.resolve('@deepseek-ai/cordis')))
const home = process.env.DSH_HOME || join(homedir(), '.dsh')
const directory = join(home, 'profiles/desktop')
const root = join(directory, 'node_modules/dsh-media-generation')
const profile = boot.loadProfileDirectory('dsh', directory, anchor)
const resolution = await boot.createRuntimeResolution({ installAnchor: anchor, profile, home })
const ctx = new Context()
const plugin = ctx.plugin(boot.PluginPackages, { resolution })
try {
  const envelope = JSON.parse(await readFile(join(root, 'release.signature.json')))
  const verifier = await import(pathToFileURL(join(root, 'src/release-verifier.cjs')))
  const manifest = verifier.default.verifyEnvelope(envelope)
  for (const file of manifest.files) {
    const bytes = await readFile(join(root, file.path))
    if (bytes.length !== file.size || createHash('sha256').update(bytes).digest('hex') !== file.sha256) throw new Error(`Installed file differs: ${file.path}`)
  }
  for (const name of ['src/index.js', 'xiaohongshu-plugin/src/index.js']) {
    const module = await import(pathToFileURL(join(root, name)))
    if (typeof module.apply !== 'function') throw new Error(`Invalid plugin entry: ${name}`)
  }
  if (process.argv.includes('--environment')) {
    const run = promisify(execFile)
    const media = await import(pathToFileURL(join(root, 'media-desk/src/openfilm-runtime.js')))
    const { Toonflow } = await import(pathToFileURL(join(root, 'media-desk/src/toonflow.js')))
    const { installedBrowser } = await import(pathToFileURL(join(root, 'xiaohongshu-plugin/src/account-browser.js')))
    const runtime = createRequire(join(root, 'package.json'))('./src/desktop-runtime.cjs')
    const tools = await runtime.prepare(undefined, true)
    const scratch = await mkdtemp(join(tmpdir(), 'deepoperation-install-check-'))
    const canvas = new Toonflow(scratch, { store: {}, video: {}, settings: { readRaw: async () => ({}) } })
    try {
      await media.prepareMediaTools()
      if (media.ffmpegPath !== join(tools.bin, process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg')) throw new Error('The installed media tools were not selected')
      const input = join(scratch, 'sample.mp4')
      await run(media.ffmpegPath, ['-nostdin', '-v', 'error', '-f', 'lavfi', '-i', 'color=c=blue:s=64x64:d=0.4', '-c:v', 'libx264', input])
      const { stdout } = await run(media.ffprobePath, ['-v', 'error', '-show_entries', 'stream=codec_name', '-of', 'csv=p=0', input])
      if (stdout.trim() !== 'h264') throw new Error('The video encoder did not produce an H.264 video')
      if (process.platform === 'darwin') {
        const result = await run(tools.transcribe, ['--video', input, scratch, 'zh-CN'])
        if (!JSON.parse(result.stdout).frames?.length) throw new Error('The native video helper produced no frames')
      }
      await run(process.execPath, [tools.monid, '--version'], { env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' } })
      const executable = await installedBrowser(directory)
      if (!executable?.startsWith(join(directory, 'xiaohongshu-mcp'))) throw new Error('The bundled browser was not selected')
      const { chromium } = createRequire(join(root, 'package.json'))('playwright-core')
      const browser = await chromium.launch({ executablePath: executable, headless: true, chromiumSandbox: true })
      try { await (await browser.newPage()).goto('about:blank') } finally { await browser.close() }
      await canvas.start()
      if (!await canvas.call('getAppState')) throw new Error('The installed canvas did not answer MCP')
      console.log('PASS: installed media, browser, Monid and canvas runtimes.')
    } finally {
      canvas.stop()
      await rm(scratch, { recursive: true, force: true, maxRetries: 5, retryDelay: 250 })
    }
  }
  console.log(`PASS: installed ${manifest.version}, ${manifest.files.length} signed files intact; both entry points load through official Harness package resolution.`)
} finally { await plugin.dispose() }
