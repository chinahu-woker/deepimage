import { createHash } from 'node:crypto'
import path from 'node:path'
import { ValidationError, type CollectionConfig } from 'payload'
import { androidRelease } from './androidRelease'
import { authenticated } from '../../access/authenticated'

export const Packages: CollectionConfig = {
  slug: 'packages',
  labels: { singular: '软件包', plural: '软件包与安装器' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'version', 'kind', 'edition', 'platform', 'published', 'updatedAt'], description: 'Android App 勾选公开下载后，同架构的旧版 App 会收到更新提示。发布到这里不会自动同步到 GitHub Releases，也不会改变已安装插件的更新来源。' },
  endpoints: [{ path: '/android/:abi', method: 'get', handler: androidRelease }],
  access: {
    create: authenticated, update: authenticated, delete: authenticated,
    read: ({ req }) => req.user ? true : { published: { equals: true } },
  },
  upload: {
    staticDir: path.resolve(process.env.PACKAGE_STORAGE_DIR || path.join(process.cwd(), 'storage/packages')),
    mimeTypes: ['application/vnd.android.package-archive', 'application/zip', 'application/x-zip-compressed', 'application/gzip', 'application/x-gzip', 'application/octet-stream'],
  },
  hooks: {
    beforeChange: [({ data, req, originalDoc }) => {
      const merged = { ...originalDoc, ...data }
      const name = req.file?.name || merged.filename || ''
      if (merged.kind === 'android') {
        const errors = []
        if (!/\.apk$/i.test(name)) errors.push({ path: 'filename', message: '请上传 APK 文件。' })
        if (!Number.isInteger(merged.versionCode) || merged.versionCode < 1 || merged.versionCode > 2100000000) {
          errors.push({ path: 'versionCode', message: '请填写 APK 的 Android versionCode。' })
        }
        if (!['arm64', 'x64'].includes(merged.abi)) errors.push({ path: 'abi', message: '请选择 APK 架构。' })
        if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z]+(?:[.-][0-9A-Za-z]+)*)?$/.test(merged.version)) {
          errors.push({ path: 'version', message: '请填写 APK 的 versionName，例如 0.1.5。' })
        }
        if (errors.length) throw new ValidationError({ errors })
        data.platform = 'android'
      } else if (merged.platform === 'android' || /\.apk$/i.test(name)) {
        throw new ValidationError({ errors: [{ path: 'kind', message: 'Android 安装包的文件类型请选择 Android App。' }] })
      }
      if (req.file?.data) data.sha256 = createHash('sha256').update(req.file.data).digest('hex')
      return data
    }],
  },
  fields: [
    { name: 'title', label: '名称', type: 'text', required: true },
    { name: 'version', label: '版本号', type: 'text', required: true, admin: { description: '例如 0.1.9；安装器和插件包分别填写各自的版本号。' } },
    { name: 'kind', label: '文件类型', type: 'select', required: true, options: [{ label: '安装器', value: 'installer' }, { label: '插件包', value: 'plugin' }, { label: 'Android App', value: 'android' }] },
    { name: 'edition', label: '版本类型', type: 'select', required: true, defaultValue: 'both', options: [{ label: '开源版', value: 'open-source' }, { label: '封装版', value: 'newapi' }, { label: '通用', value: 'both' }] },
    { name: 'platform', label: '适用平台', type: 'select', required: true, options: [{ label: 'macOS', value: 'macos' }, { label: 'Windows', value: 'windows' }, { label: 'Android', value: 'android' }, { label: '通用', value: 'all' }] },
    { name: 'versionCode', label: 'Android 构建号', type: 'number', index: true, admin: { condition: (_, sibling) => sibling.kind === 'android', description: '与 APK 中的 versionCode 一致，每次发布递增。' } },
    { name: 'abi', label: 'APK 架构', type: 'select', options: [{ label: 'ARM 64 位', value: 'arm64' }, { label: 'x86 64 位', value: 'x64' }], admin: { condition: (_, sibling) => sibling.kind === 'android' } },
    { name: 'notes', label: '更新说明', type: 'textarea' },
    { name: 'published', label: '公开下载', type: 'checkbox', defaultValue: false },
    { name: 'sha256', label: 'SHA-256', type: 'text', admin: { readOnly: true, description: '上传时自动计算。' }, access: { create: () => false, update: () => false } },
  ],
}
