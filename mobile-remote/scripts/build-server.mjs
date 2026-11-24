import { build } from 'esbuild'
await build({ entryPoints: ['server/src/main.ts'], outfile: 'dist/server.js', bundle: true, platform: 'node', format: 'esm', target: 'node22', external: ['pg', 'ws'], banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" } })
