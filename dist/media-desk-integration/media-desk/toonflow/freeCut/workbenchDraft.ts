type Entry = { name: string; type: 'file' | 'directory' }
type DraftRequest = { operation: 'list' | 'read' | 'mkdir' | 'write' | 'remove'; path: string; blob?: Blob; exclusive?: boolean; recursive?: boolean }
type Access = <T>(request: DraftRequest) => Promise<T>
const draftRoots = new WeakSet<FileSystemDirectoryHandle>()

export function isWorkbenchDraft(root: FileSystemDirectoryHandle) {
  return draftRoots.has(root)
}

export function openWorkbenchDraft(access: Access) {
  const knownDirectories = new Set([''])
  const missing = () => new DOMException('剪辑文件不存在。', 'NotFoundError')
  const wrongType = () => new DOMException('剪辑文件类型不匹配。', 'TypeMismatchError')
  function join(parent: string, name: string) {
    if (!name || name === '.' || name === '..' || /[\\/]/.test(name) || name.includes('\0')) throw new TypeError('剪辑文件名称无效。')
    return parent ? `${parent}/${name}` : name
  }
  function file(path: string, name: string) {
    return {
      kind: 'file', name,
      async getFile() {
        const blob = await access<Blob>({ operation: 'read', path })
        return new File([blob], name, { type: blob.type, lastModified: 0 })
      },
      async createWritable() {
        const chunks: BlobPart[] = []
        return new WritableStream<BlobPart>({
          write(chunk) { chunks.push(chunk) },
          close() { return access<void>({ operation: 'write', path, blob: new Blob(chunks) }) },
        }).getWriter()
      },
    } as unknown as FileSystemFileHandle
  }
  function directory(path: string, name: string) {
    const list = () => access<Entry[]>({ operation: 'list', path })
    return {
      kind: 'directory', name,
      async getDirectoryHandle(child: string, options?: FileSystemGetDirectoryOptions) {
        const next = join(path, child)
        if (!knownDirectories.has(next)) {
          const entry = (await list()).find(row => row.name === child)
          if (entry?.type === 'file') throw wrongType()
          if (!entry && !options?.create) throw missing()
          if (!entry) await access<void>({ operation: 'mkdir', path: next })
          knownDirectories.add(next)
        }
        return directory(next, child)
      },
      async getFileHandle(child: string, options?: FileSystemGetFileOptions) {
        const next = join(path, child)
        if (!options?.create) {
          const entry = (await list()).find(row => row.name === child)
          if (!entry) throw missing()
          if (entry.type !== 'file') throw wrongType()
        }
        return file(next, child)
      },
      async *values() {
        for (const { name: child, type } of await list()) {
          const next = join(path, child)
          if (type === 'directory') knownDirectories.add(next)
          yield type === 'directory' ? directory(next, child) : file(next, child)
        }
      },
      async removeEntry(child: string, options?: FileSystemRemoveOptions) {
        const next = join(path, child)
        await access<void>({ operation: 'remove', path: next, recursive: options?.recursive })
        for (const key of knownDirectories) if (key === next || key.startsWith(`${next}/`)) knownDirectories.delete(key)
      },
    } as unknown as FileSystemDirectoryHandle
  }
  const root = directory('', 'FreeCut')
  draftRoots.add(root)
  return root
}

export async function recoverWorkbenchDraft(id: string, access: Access) {
  const marker = 'workbenchDraft.json'
  if ((await access<Entry[]>({ operation: 'list', path: '' })).some(entry => entry.name === marker)) return
  let previous: FileSystemDirectoryHandle | undefined
  if (navigator.storage?.getDirectory) {
    try {
      const storage = await navigator.storage.getDirectory()
      const drafts = await storage.getDirectoryHandle('deepoperation-freecut')
      previous = await drafts.getDirectoryHandle(id)
    } catch (error) {
      if (!(error instanceof DOMException) || error.name !== 'NotFoundError') throw error
    }
  }
  async function copy(dir: FileSystemDirectoryHandle, parent: string) {
    const existing = new Set((await access<Entry[]>({ operation: 'list', path: parent })).map(entry => entry.name))
    for await (const entry of dir.values()) {
      const name = entry.name
      const path = parent ? `${parent}/${name}` : name
      if (entry.kind === 'directory') {
        if (!existing.has(name)) await access<void>({ operation: 'mkdir', path })
        await copy(await dir.getDirectoryHandle(name), path)
      } else if (!existing.has(name)) {
        const file = await dir.getFileHandle(name)
        await access<void>({ operation: 'write', path, blob: await file.getFile(), exclusive: true })
      }
    }
  }
  if (previous) await copy(previous, '')
  await access<void>({ operation: 'write', path: marker, blob: new Blob(['{}']) })
}
