import type { RowField } from 'payload'

export const translateSlug = (row: RowField): RowField => ({
  ...row,
  fields: row.fields.map((field) =>
    'name' in field && field.name === 'slug' ? { ...field, label: '网址标识' } : field,
  ),
})
