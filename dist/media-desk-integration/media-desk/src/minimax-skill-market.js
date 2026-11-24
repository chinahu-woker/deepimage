import { createHash } from 'node:crypto'
import yauzl from 'yauzl'

const CATALOGUE_URL = 'https://design.minimax.cn/api/v1/skills/market'
const PAGE_SIZE = 100
const MAX_SKILLS = 10_000
const CATALOGUE_TIMEOUT = 30_000
const DOCUMENT_TIMEOUT = 75_000
const DOWNLOAD_TIMEOUT = 60_000
const MAX_CATALOGUE_PAGE = 2 * 1024 * 1024
const SMALL_ARCHIVE_LIMIT = 8 * 1024 * 1024
const MAX_ARCHIVE = 64 * 1024 * 1024
const MAX_DOCUMENT = 512 * 1024
const MAX_ARCHIVE_ENTRIES = 1000
const DOCUMENT_CONCURRENCY = 5
const SKILL_SLUG = /^[a-z0-9][a-z0-9_-]{0,127}$/i
let largeArchiveTail = Promise.resolve()

async function readBounded(stream, limit) {
  const chunks = []
  let length = 0
  for await (const chunk of stream) {
    length += chunk.length
    if (length > limit) throw new Error('技能数据超过大小限制')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks, length)
}

async function readResponse(response, limit) {
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  if (!response.body) throw new Error('技能服务返回空内容')
  if (Number(response.headers.get('content-length')) > limit) {
    await response.body.cancel().catch(() => {})
    throw new Error('技能数据超过大小限制')
  }
  return readBounded(response.body, limit)
}

async function readSizedArchive(stream, length) {
  const archive = Buffer.allocUnsafe(length)
  let offset = 0
  for await (const chunk of stream) {
    if (offset + chunk.length > length) throw new Error('技能包大小与响应不符')
    archive.set(chunk, offset)
    offset += chunk.length
  }
  if (offset !== length) throw new Error('技能包下载不完整')
  return archive
}

export async function fetchMiniMaxSkillCatalogue({ fetchImpl = fetch } = {}) {
  const signal = AbortSignal.timeout(CATALOGUE_TIMEOUT)
  const entries = new Map()
  let total = PAGE_SIZE

  for (let page = 1; (page - 1) * PAGE_SIZE < total; page += 1) {
    const url = new URL(CATALOGUE_URL)
    url.searchParams.set('page', String(page))
    url.searchParams.set('page_size', String(PAGE_SIZE))

    let result
    try {
      const response = await fetchImpl(url, { headers: { Accept: 'application/json' }, redirect: 'error', signal })
      result = JSON.parse((await readResponse(response, MAX_CATALOGUE_PAGE)).toString('utf8'))
    } catch (error) {
      const reason = signal.aborted ? '请求超时' : error.message
      throw new Error(`读取 MiniMax Design 技能目录失败（${reason}）`, { cause: error })
    }

    if (!Array.isArray(result?.skills) || !Number.isSafeInteger(result.total) || result.total < 1 || result.total > MAX_SKILLS) {
      throw new Error('MiniMax Design 技能目录的返回格式异常，请重试。')
    }
    if (page === 1) total = result.total
    const expected = Math.min(PAGE_SIZE, total - (page - 1) * PAGE_SIZE)
    if (result.total !== total || result.skills.length !== expected) {
      throw new Error('MiniMax Design 技能目录在同步时发生变化，请重试。')
    }
    for (const skill of result.skills) {
      if (typeof skill?.name !== 'string' || !skill.name.trim()) {
        throw new Error('MiniMax Design 技能目录缺少技能标识，请重试。')
      }
      entries.set(skill.name.trim(), skill)
    }
  }

  if (entries.size !== total) throw new Error('MiniMax Design 技能目录的分页结果有重复，请重试。')
  return [...entries.values()]
}

function openArchive(bytes) {
  return new Promise((resolve, reject) => {
    yauzl.fromBuffer(bytes, { lazyEntries: true, autoClose: false, validateEntrySizes: true, strictFileNames: true }, (error, zip) => {
      if (error) reject(error)
      else resolve(zip)
    })
  })
}

function findDocument(zip) {
  return new Promise((resolve, reject) => {
    let document
    let count = 0
    zip.once('error', reject)
    zip.once('end', () => {
      if (document) resolve(document)
      else reject(new Error('技能包缺少 SKILL.md'))
    })
    zip.on('entry', entry => {
      if (++count > MAX_ARCHIVE_ENTRIES) {
        reject(new Error('技能包文件过多'))
        return
      }
      if (/^(?:[^/]+\/)?SKILL\.md$/.test(entry.fileName)) {
        const fileType = (entry.externalFileAttributes >>> 16) & 0o170000
        if (document || (fileType && fileType !== 0o100000) || (entry.generalPurposeBitFlag & 1) || !entry.uncompressedSize || entry.uncompressedSize > MAX_DOCUMENT) {
          reject(new Error('技能包的 SKILL.md 无效或过大'))
          return
        }
        document = entry
      }
      zip.readEntry()
    })
    zip.readEntry()
  })
}

async function readDocument(bytes) {
  const zip = await openArchive(bytes)
  try {
    const entry = await findDocument(zip)
    const stream = await new Promise((resolve, reject) => {
      zip.openReadStream(entry, (error, stream) => {
        if (error) reject(error)
        else resolve(stream)
      })
    })
    const content = await readBounded(stream, MAX_DOCUMENT)
    if (content.length !== entry.uncompressedSize) throw new Error('技能包的 SKILL.md 不完整')
    const markdown = new TextDecoder('utf-8', { fatal: true }).decode(content).trim()
    if (!markdown || markdown.includes('\0')) throw new Error('技能包的 SKILL.md 不是有效文本')
    return markdown
  } finally {
    zip.close()
  }
}

async function fetchDocument(row, fetchImpl, overallSignal) {
  if (!SKILL_SLUG.test(row.name)) throw new Error('技能标识无效')
  const url = new URL(`${CATALOGUE_URL}/download`)
  url.searchParams.set('name', row.name)
  url.searchParams.set('source', 'preview')
  const signal = AbortSignal.any([overallSignal, AbortSignal.timeout(DOWNLOAD_TIMEOUT)])
  const response = await fetchImpl(url, { headers: { Accept: 'application/zip', 'Accept-Encoding': 'identity' }, redirect: 'error', signal })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const version = response.headers.get('x-skill-version')?.trim() || row.version
  const length = Number(response.headers.get('content-length'))
  if (length > MAX_ARCHIVE || (row.version && row.version !== version)) {
    await response.body?.cancel().catch(() => {})
    throw new Error(length > MAX_ARCHIVE ? '技能数据超过大小限制' : '技能版本已变化，请重试同步')
  }
  const expectedHash = response.headers.get('x-skill-hash')?.trim().toLowerCase()
  const finish = async archive => {
    const sha256 = createHash('sha256').update(archive).digest('hex')
    if (expectedHash && expectedHash !== `sha256:${sha256}`) throw new Error('技能包校验失败')
    return { markdown: await readDocument(archive), version, sha256, url: url.href }
  }

  if (length <= SMALL_ARCHIVE_LIMIT || !Number.isSafeInteger(length) || !response.body) {
    return finish(await readResponse(response, SMALL_ARCHIVE_LIMIT))
  }

  // Hold one large archive in memory at a time, including while yauzl reads SKILL.md.
  const work = largeArchiveTail.then(async () => {
    signal.throwIfAborted()
    return finish(await readSizedArchive(response.body, length))
  })
  largeArchiveTail = work.then(() => {}, () => {})
  try {
    return await work
  } catch (error) {
    await response.body.cancel().catch(() => {})
    throw error
  }
}

export async function fetchMiniMaxSkillDocuments(rows, { fetchImpl = fetch } = {}) {
  const signal = AbortSignal.timeout(DOCUMENT_TIMEOUT)
  const documents = new Map()
  const failures = []
  const queue = new Map(rows.map(row => [row.name, row])).values()
  const concurrency = Math.min(DOCUMENT_CONCURRENCY, rows.length)
  await Promise.all(Array.from({ length: concurrency }, async () => {
    for (const row of queue) {
      try {
        signal.throwIfAborted()
        documents.set(row.name, await fetchDocument(row, fetchImpl, signal))
      } catch (error) {
        const reason = signal.aborted || error.name === 'TimeoutError' ? '下载超时' : error.message
        failures.push({ slug: row.name, reason })
      }
    }
  }))
  return { documents, failures }
}
