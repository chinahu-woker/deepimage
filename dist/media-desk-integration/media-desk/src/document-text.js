// Parse user documents off the host event loop. Load each parser only for its format.
import { open, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { Worker, parentPort, workerData } from 'node:worker_threads'
import { MAX_DOCUMENT_TEXT } from './upload-limits.js'
import { tr } from './i18n.js'

const unreadable = '无法读取文档，请检查文件格式和完整性。'
const tooComplex = '文档过于复杂，请拆分后重新上传。'
const encrypted = '文档已加密，请解锁后重新上传。'

export async function extractDocumentText(path, ext, signal) {
  signal?.throwIfAborted()
  const worker = new Worker(new URL(import.meta.url), {
    workerData: { path, ext, extractDocument: true }, execArgv: [],
    resourceLimits: { maxOldGenerationSizeMb: 128 },
  })
  let timeout
  let cancel
  try {
    return await new Promise((resolve, reject) => {
      const fail = key => reject(Object.assign(new Error(tr(key)), { status: 422 }))
      timeout = setTimeout(() => fail(tooComplex), 30000)
      cancel = () => reject(signal.reason)
      signal?.addEventListener('abort', cancel, { once: true })
      worker.once('message', result => result.error ? fail(result.error) : resolve(result))
      worker.once('error', error => fail(error.code === 'ERR_WORKER_OUT_OF_MEMORY' ? tooComplex : unreadable))
      worker.once('exit', () => fail(unreadable))
    })
  } finally {
    clearTimeout(timeout)
    signal?.removeEventListener('abort', cancel)
    await worker.terminate()
  }
}

async function readPdf(path) {
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs')
  const root = import.meta.resolve('pdfjs-dist/package.json')
  const task = getDocument({
    data: new Uint8Array(await readFile(path)), isEvalSupported: false, useSystemFonts: false,
    cMapUrl: fileURLToPath(new URL('cmaps/', root)), cMapPacked: true,
    standardFontDataUrl: fileURLToPath(new URL('standard_fonts/', root)), verbosity: 0,
  })
  try {
    const pdf = await task.promise
    let text = ''
    for (let number = 1; number <= pdf.numPages && text.length <= MAX_DOCUMENT_TEXT; number++) {
      const page = await pdf.getPage(number)
      const content = await page.getTextContent()
      const line = content.items.map(item => item.str ? item.str + (item.hasEOL ? '\n' : ' ') : '').join('').trim()
      if (line) text += (text ? '\n\n' : '') + line
      page.cleanup()
    }
    return text
  } finally {
    await task.destroy()
  }
}

async function readWord(path, ext) {
  const file = await open(path, 'r')
  let signature
  try {
    const header = Buffer.alloc(8)
    await file.read(header, 0, header.length, 0)
    signature = header.toString('hex')
  } finally {
    await file.close()
  }
  const ole = signature === 'd0cf11e0a1b11ae1'
  if (ext === '.doc' && !ole) throw new Error(unreadable)
  if (ext === '.docx') {
    if (ole) throw new Error(encrypted)
    const { openPromise } = await import('yauzl')
    const archive = await openPromise(path)
    let hasDocument = false
    let xmlSize = 0
    try {
      for await (const entry of archive.eachEntry()) {
        if (entry.isEncrypted()) throw new Error(encrypted)
        if (entry.fileName === 'word/document.xml') hasDocument = true
        if (/\.(?:xml|rels)$/i.test(entry.fileName)) xmlSize += entry.uncompressedSize
        if (xmlSize > 32_000_000) throw new Error(tooComplex)
      }
    } finally {
      archive.close()
    }
    if (!hasDocument) throw new Error(unreadable)
  }
  const { default: WordExtractor } = await import('word-extractor')
  return (await new WordExtractor().extract(path)).getBody()
}

async function readPlainText(path) {
  const data = await readFile(path)
  const marker = data.subarray(0, 2).toString('hex')
  const encoding = marker === 'fffe' ? 'utf-16le' : marker === 'feff' ? 'utf-16be' : 'utf-8'
  const value = new TextDecoder(encoding, { fatal: true }).decode(data)
  if (/[\u0000-\u0008\u000e-\u001f]/.test(value)) throw new Error(unreadable)
  return value
}

if (parentPort && workerData?.extractDocument) {
  try {
    const { path, ext } = workerData
    const raw = ext === '.pdf' ? await readPdf(path)
      : ['.txt', '.lrc', '.md', '.markdown'].includes(ext) ? await readPlainText(path) : await readWord(path, ext)
    const text = raw.replace(/\r\n?/g, '\n').trim()
    parentPort.postMessage({ text: text.slice(0, MAX_DOCUMENT_TEXT), ...(text.length > MAX_DOCUMENT_TEXT ? { truncated: true } : {}) })
  } catch (error) {
    const message = error.name === 'PasswordException' || /encrypted|password/i.test(error.message) ? encrypted
      : [encrypted, tooComplex].includes(error.message) ? error.message : unreadable
    parentPort.postMessage({ error: message })
  }
}
