import type { GlobalConfig } from 'payload'
import { authenticated } from '@/access/authenticated'
import { normalizeDownloadBase } from '@/utilities/packageDownloads'

export const DownloadSettings: GlobalConfig = {
  slug: 'download-settings',
  label: '下载加速配置',
  access: { read: authenticated, update: authenticated },
  admin: {
    description: '统一设置官网与 App 更新的下载地址。请先在云平台配置好域名、HTTPS、回源及文件，再切换下载方式；保存后新获取的下载链接使用当前方式，已开始的下载继续使用原地址。',
  },
  fields: [
    {
      name: 'source', label: '当前下载方式', type: 'select', required: true, defaultValue: 'server',
      options: [
        { label: '官网服务器直连', value: 'server' },
        { label: 'CDN 加速', value: 'cdn' },
        { label: 'OSS 直链', value: 'oss' },
      ],
    },
    ...(['cdn', 'oss'] as const).map(source => ({
      name: `${source}BaseURL`,
      label: source === 'cdn' ? 'CDN 文件目录地址' : 'OSS 文件目录地址',
      type: 'text' as const,
      admin: {
        condition: (_: unknown, siblingData: Record<string, unknown>) => siblingData?.source === source,
        description: source === 'cdn'
          ? '填写 HTTPS 文件目录，不是单个安装包链接。例如 CDN 回源本官网时填 https://下载域名/api/packages/file/；回源 OSS 时填对应的 CDN 文件目录。文件名会自动追加。'
          : '填写 HTTPS 文件目录，例如 https://存储桶域名/releases/。请先将同名、同内容的文件上传到该目录；此处不自动上传或同步文件。',
      },
      validate: (value: string | null | undefined, { siblingData }: { siblingData: Record<string, unknown> }) => {
        if (!value?.trim()) return siblingData?.source === source ? '请填写当前下载方式的文件目录地址。' : true
        try { normalizeDownloadBase(value); return true }
        catch { return '请填写有效的 HTTPS 文件目录，且不要包含账号、密码、查询参数或锚点。' }
      },
      hooks: { beforeChange: [({ value }: { value?: string | null }) => value?.trim() ? normalizeDownloadBase(value) : value] },
    })),
  ],
}
