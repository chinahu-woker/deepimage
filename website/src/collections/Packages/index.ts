import { createHash } from 'node:crypto'
import path from 'node:path'
import type { CollectionConfig } from 'payload'
import { authenticated } from '../../access/authenticated'

export const Packages: CollectionConfig = {
  slug: 'packages',
  labels: { singular: '软件包', plural: '软件包与安装器' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'version', 'kind', 'edition', 'platform', 'published', 'updatedAt'], description: '官网展示的文件。发布到这里不会自动同步到 GitHub Releases，也不会改变已安装插件的更新来源。' },
  access: {
    create: authenticated, update: authenticated, delete: authenticated,
    read: ({ req }) => req.user ? true : { published: { equals: true } },
  },
  upload: {
    staticDir: path.resolve(process.env.PACKAGE_STORAGE_DIR || path.join(process.cwd(), 'storage/packages')),
    mimeTypes: ['application/zip', 'application/x-zip-compressed', 'application/gzip', 'application/x-gzip', 'application/octet-stream'],
  },
  hooks: {
    beforeChange: [({ data, req }) => {
      if (req.file?.data) data.sha256 = createHash('sha256').update(req.file.data).digest('hex')
      return data
    }],
  },
  fields: [
    { name: 'title', label: '名称', type: 'text', required: true },
    { name: 'version', label: '版本号', type: 'text', required: true, admin: { description: '例如 0.1.9；安装器和插件包分别填写各自的版本号。' } },
    { name: 'kind', label: '文件类型', type: 'select', required: true, options: [{ label: '安装器', value: 'installer' }, { label: '插件包', value: 'plugin' }] },
    { name: 'edition', label: '版本类型', type: 'select', required: true, defaultValue: 'both', options: [{ label: '开源版', value: 'open-source' }, { label: '封装版', value: 'newapi' }, { label: '通用', value: 'both' }] },
    { name: 'platform', label: '适用平台', type: 'select', required: true, options: [{ label: 'macOS', value: 'macos' }, { label: 'Windows', value: 'windows' }, { label: '通用', value: 'all' }] },
    { name: 'notes', label: '更新说明', type: 'textarea' },
    { name: 'published', label: '公开下载', type: 'checkbox', defaultValue: false },
    { name: 'sha256', label: 'SHA-256', type: 'text', admin: { readOnly: true, description: '上传时自动计算。' }, access: { create: () => false, update: () => false } },
  ],
}
