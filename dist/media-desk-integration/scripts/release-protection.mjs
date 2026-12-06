import JavaScriptObfuscator from 'javascript-obfuscator'
import { createHash } from 'node:crypto'

// Serialized browser callbacks cannot reference a module's decoder table.
const browserCallbacks = new Set(['layout.js', 'exports.js', 'media-validation.js'])
const agentGuides = new Set(['cinematic-direction.js', 'video-evidence.js', 'harness-delegate.js'])

export function protectionProfile(name) {
  if (name.startsWith('media-desk/src/studio/')) return browserCallbacks.has(name.split('/').at(-1)) ? 'serialized-browser' : 'creative-core'
  return name.startsWith('media-desk/src/') && agentGuides.has(name.split('/').at(-1)) ? 'creative-core' : 'standard'
}

export function protectReleaseCode(code, { name, version, browser = false, profile = protectionProfile(name) }) {
  if (profile === 'serialized-browser') return code
  const core = profile === 'creative-core'
  const seed = parseInt(createHash('sha256').update(`${version}:${name}`).digest('hex').slice(0, 8), 16)
  return JavaScriptObfuscator.obfuscate(code, {
    compact: true, identifierNamesGenerator: 'hexadecimal', renameGlobals: false,
    renameProperties: false, ignoreImports: true,
    stringArray: true, stringArrayThreshold: core ? 1 : 0.55,
    stringArrayEncoding: [core ? 'rc4' : 'base64'], stringArrayCallsTransform: core,
    stringArrayWrappersCount: core ? 2 : 1, stringArrayWrappersChainedCalls: true,
    splitStrings: core, splitStringsChunkLength: 12,
    controlFlowFlattening: core, controlFlowFlatteningThreshold: 0.15,
    deadCodeInjection: false, debugProtection: false, selfDefending: false,
    disableConsoleOutput: false, sourceMap: false,
    reservedNames: ['^__ModuleLoader__$'],
    reservedStrings: ['^@deepseek-ai/', '^react$', '^\\.{1,2}/', '^node:'],
    target: browser ? 'browser' : 'node', seed,
  }).getObfuscatedCode()
}

export function protectedEntrySource(relativeIntegrity, root, exports) {
  return `import integrity from ${JSON.stringify(relativeIntegrity)};\n` +
    `await integrity.verifyInstalledRelease(new URL(${JSON.stringify(root)}, import.meta.url));\n` +
    `const implementation = await import('./protected-entry.js');\n` +
    exports.map(name => `export const ${name} = implementation.${name};`).join('\n') + '\n'
}
