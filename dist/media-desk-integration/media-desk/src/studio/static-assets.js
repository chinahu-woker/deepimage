import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import desktopRuntime from '../../../src/desktop-runtime.cjs'

const local = {
  canvas: fileURLToPath(new URL('../../studio-canvas/', import.meta.url)),
  freecut: fileURLToPath(new URL('../../toonflow/freeCutDist/', import.meta.url)),
}

// Source checkouts serve their build output; signed releases serve the same
// files from the versioned, hash-verified runtime prepared by the installer.
export async function studioStaticRoot(kind, { root = local[kind], runtime = desktopRuntime } = {}) {
  if (!['canvas', 'freecut'].includes(kind)) throw new Error('静态资源类型无效。')
  const entry = kind === 'canvas' ? 'canvas.js' : 'index.html'
  if (root && existsSync(resolve(root, entry))) return resolve(root)
  if (runtime.packaged) {
    const tools = await runtime.prepare()
    const bundled = kind === 'canvas' ? tools.canvasAssets : tools.freeCutAssets
    if (bundled && existsSync(resolve(bundled, entry))) return resolve(bundled)
  }
  throw new Error(kind === 'canvas' ? '画布资源尚未就绪。' : '剪辑资源尚未就绪。')
}
