export const links = {
  home: '#home',
  product: '#features',
  guides: '/guides',
  skills: '/skills',
  downloads: '/downloads',
  desktop: '/downloads#desktop',
  mobile: '/downloads#mobile',
} as const

export const navigation = [
  { label: '产品', url: links.product },
  { label: '使用教程', url: links.guides },
  { label: '技能商店', url: links.skills },
] as const
