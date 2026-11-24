import { createHash } from 'node:crypto'
import path from 'node:path'
import type { CollectionConfig } from 'payload'
import { authenticated } from '@/access/authenticated'
import { searchSkillHub, importSkillHub } from './skillhub'

export const Skills: CollectionConfig = {
  slug: 'skills',
  labels: { singular: '技能', plural: '技能商店' },
  admin: {
    useAsTitle: 'title',
    components: { beforeList: ['@/collections/Skills/SkillHubImport#SkillHubImport'], views: { list: { Component: '@/collections/Skills/SkillsGridList#SkillsGridList' } } },
    defaultColumns: ['title', 'slug', 'version', 'published', 'updatedAt'],
    description: '管理已同步或上传的技能；打开条目可编辑名称、封面、介绍及可见状态，也可以删除。只有可见技能会出现在官网和插件中。',
  },
  endpoints: [{ path: '/skillhub/search', method: 'get', handler: searchSkillHub }, { path: '/skillhub/import', method: 'post', handler: importSkillHub }],
  access: {
    create: authenticated, update: authenticated, delete: authenticated,
    read: ({ req }) => req.user ? true : { published: { equals: true } },
  },
  upload: {
    staticDir: path.resolve(process.env.SKILL_STORAGE_DIR || path.join(process.cwd(), 'storage/skills')),
    mimeTypes: ['application/zip', 'application/x-zip-compressed', 'application/octet-stream'],
  },
  hooks: {
    beforeChange: [({ data, req }) => {
      if (req.file?.data) {
        if (req.file.data.length < 22 || req.file.data.readUInt32LE(0) !== 0x04034b50) throw new Error('请上传有效的 ZIP 技能包。')
        if (req.file.data.length > 20 * 1024 * 1024) throw new Error('技能包不能超过 20 MB。')
        data.sha256 = createHash('sha256').update(req.file.data).digest('hex')
      }
      return data
    }],
  },
  fields: [
    { name: 'title', label: '技能名称', type: 'text', required: true, maxLength: 100 },
    { name: 'slug', label: '技能标识', type: 'text', required: true, unique: true, maxLength: 64, validate: (value: unknown) => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) || '请使用小写字母、数字和连字符，且与 SKILL.md 的 name 一致。', admin: { description: '例如 image-prompt，必须与技能 SKILL.md 中的 name 完全一致。' } },
    { name: 'version', label: '版本', type: 'text', required: true, maxLength: 32, admin: { description: '例如 1.0.0；更新技能包时请同时修改版本号。' } },
    { name: 'summary', label: '简介', type: 'textarea', required: true, maxLength: 240 },
    { name: 'description', label: '详细介绍', type: 'textarea', required: true, admin: { description: '支持换行，用于技能详情页。' } },
    { name: 'cover', label: '卡片封面', type: 'upload', relationTo: 'media', admin: { description: '建议上传图片或动图。' } },
    { name: 'gallery', label: '预览素材', type: 'array', maxRows: 20, admin: { description: '依次添加图片、GIF 动图或视频；详情页可切换预览。' }, fields: [{ name: 'media', label: '图片或视频', type: 'upload', relationTo: 'media', required: true }] },
    { name: 'skillhubSlug', type: 'text', admin: { readOnly: true, hidden: true } },
    { name: 'skillhubOwner', type: 'text', admin: { readOnly: true, hidden: true } },
    { name: 'published', label: '对官网和插件用户可见', type: 'checkbox', defaultValue: false },
    { name: 'sha256', label: 'SHA-256', type: 'text', admin: { readOnly: true, description: '上传时自动计算，插件安装时校验。' }, access: { create: () => false, update: () => false } },
  ],
}
