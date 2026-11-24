import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { slugField } from 'payload'
import { translateSlug } from '@/fields/chineseSlug'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: '分类', plural: '内容分类' },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      label: '标题',
      type: 'text',
      required: true,
    },
    slugField({
      overrides: translateSlug,
      position: undefined,
    }),
  ],
}
