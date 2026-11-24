import test from 'node:test'
import assert from 'node:assert/strict'
import { mergeContent, publicationLabel } from '../../media-desk/client/content-data.js'

test('工作台与平台记录合并且保留真实发布状态', () => {
  const items = [{ id: 'one', title: '工作台文章', status: 'draft', kind: 'note' }]
  const tasks = [
    { id: 'x', deskItemId: 'one', platform: 'xiaohongshu', title: '平台版本', status: 'scheduled' },
    { id: 'd', platform: 'douyin', title: '独立草稿', status: 'unknown', updatedAt: '2026-11-07T10:00:00Z' },
  ]
  const result = mergeContent(items, tasks)
  assert.equal(result.length, 2)
  assert.equal(result[0].title, '工作台文章')
  assert.equal(result[0].publications[0].id, 'x')
  assert.equal(result[0].status, 'ready')
  assert.equal(result[1].title, '独立草稿')
  assert.equal(result[1].status, 'ready')
  assert.equal(publicationLabel(result[1].platformPost), '抖音 · 待确认')
  assert.equal(items[0].status, 'draft')
  const published = mergeContent(items, [{ ...tasks[0], status: 'published' }])
  assert.equal(published[0].status, 'published')
})
