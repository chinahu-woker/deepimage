import { cp } from 'node:fs/promises'
import { build } from 'esbuild'
await build({ entryPoints: ['server/src/main.ts'], outfile: 'dist/server.js', bundle: true, platform: 'node', format: 'esm', target: 'node22', external: ['pg', 'ws', 'ip2region/node'], banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" } })

await cp('server/src/admin','dist/admin',{recursive:true})
