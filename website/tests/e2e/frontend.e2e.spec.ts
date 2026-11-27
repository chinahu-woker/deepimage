import { test, expect } from '@playwright/test'

test('homepage leads to mobile and desktop downloads', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/DeepOperation/i)
  await expect(
    page.getByRole('status', { name: 'DeepOperation 正在加载', exact: true }),
  ).toHaveCount(0)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('让增长有方法')
  const navigation = page.getByRole('navigation', { name: '主导航', exact: true })
  await expect(navigation).toHaveCount(1)
  await navigation.getByRole('link', { name: '产品', exact: true }).click()
  await expect(page).toHaveURL(/\/#features$/)
  await expect(page.getByRole('heading', { name: '从你的设备开始', exact: true })).toBeInViewport()
  await expect(
    page.getByRole('status', { name: 'DeepOperation 正在加载', exact: true }),
  ).toHaveCount(0)
  await page.getByRole('link', { name: 'DeepOperation 首页', exact: true }).click()
  await expect(page.getByRole('link', { name: '下载桌面插件', exact: true })).toHaveAttribute(
    'href',
    '/downloads#desktop',
  )
  await page.getByRole('link', { name: '下载手机 App', exact: true }).click()
  await expect(page).toHaveURL(/\/downloads#mobile$/)
  await expect(page.getByRole('heading', { name: '手机 App', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: '桌面插件', exact: true })).toBeVisible()
})
