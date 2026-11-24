import { build } from 'esbuild'
const result = await build({ entryPoints: ['src/index.ts'], outfile: 'dist/index.js', bundle: true, platform: 'node', format: 'esm', target: 'node22', external: ['@deepseek-ai/cordis', '@deepseek-ai/schemastery', '@roamhq/wrtc'], banner: { js: "import { createRequire as deepOperationCreateRequire } from 'node:module'; const require = deepOperationCreateRequire(import.meta.url);" } })
const { copyFile, readFile } = await import('node:fs/promises')
const { join, resolve } = await import('node:path')
const source = JSON.parse(await readFile('../pc-source.json', 'utf8'))
await copyFile('dist/index.js', join(resolve('..', process.env.DEEP_OPERATION_PLUGIN_ROOT || source.root), 'src/mobile-remote.js'))
