import type { GlobalConfig } from 'payload'
import { authenticated } from '@/access/authenticated'

export const SiteAppearance: GlobalConfig = {
  slug: 'site-appearance',
  label: '首页主题模板',
  access: { read: () => true, update: authenticated },
  admin: {
    description: '选择官网首页的外观。保存后刷新首页即可查看；教程、下载和后台内容不受影响。',
  },
  fields: [
    {
      name: 'homeTheme',
      label: '首页主题',
      type: 'select',
      required: true,
      defaultValue: 'warm-studio',
      options: [
        { label: '唱片花园（新版）', value: 'warm-studio' },
        { label: '星空探索（原版）', value: 'cosmos' },
      ],
    },
  ],
}
