// Bundle the existing media tools for both native hosts. Protocol packages must
// come from the running engine so Cordis services retain their module identity.
import { build } from 'esbuild';
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(root, 'upstream/dsh-go/runtime/media/dsh-media');
const dest = resolve(root, 'upstream/dsh-go/app/assets/engine/media');
await mkdir(resolve(dest, 'src'), { recursive: true });
await mkdir(resolve(dest, 'data'), { recursive: true });
const output = await build({ entryPoints: [resolve(source, 'src/index.js')], bundle: true,
  format: 'esm', platform: 'node', target: 'node24', write: false,
  external: ['@deepseek-ai/*'], nodePaths: [resolve(root, 'node_modules')] });
let code = output.outputFiles[0].text;
code = code.replace(/import\s+\{([^}]+)\}\s+from\s+"(@deepseek-ai\/[^\"]+)";/g,
  (_, names, spec) => `const {${names.replace(/\bas\b/g, ':')}} = await hostImport(${JSON.stringify(spec)});`);
code = code.replace(/import\s+(\w+)\s+from\s+"(@deepseek-ai\/[^\"]+)";/g,
  (_, name, spec) => `const {default: ${name}} = await hostImport(${JSON.stringify(spec)});`);
const loader = `import { createRequire as hostRequire } from 'node:module';
import { pathToFileURL as hostFileUrl } from 'node:url';
async function hostImport(spec) {
  for (const anchor of [process.argv[1], '/opt/dsh/node_modules/@deepseek-ai/dsh/lib/bin.js', import.meta.url]) {
    if (!anchor) continue;
    try { return await import(hostFileUrl(hostRequire(anchor).resolve(spec)).href); } catch {}
  }
  throw new Error('deepOperation media: engine module unavailable: ' + spec);
}\n`;
await writeFile(resolve(dest, 'src/index.mjs'), loader + code);
await copyFile(resolve(source, 'data/models.json'), resolve(dest, 'data/models.json'));
await copyFile(resolve(source, 'LICENSE'), resolve(dest, 'LICENSE'));
await writeFile(resolve(dest, 'package.json'), JSON.stringify({ name: 'deepoperation-media-builtin', version: '0.1.6', private: true, type: 'module', dsh: { bundle: { patch: './cordis.patch.yml' } } }, null, 2) + '\n');
await writeFile(resolve(dest, 'cordis.patch.yml'), '- insert:\n    - id: deepoperation-media\n      name: ./src/index.mjs\n');
console.log('Bundled media tools:' , Buffer.byteLength(code), 'bytes');
