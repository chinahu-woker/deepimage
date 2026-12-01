// Easel profile-builder: platform is already part of the workbench account.
export const PROFILE_FIELDS = {
  identity: '账号定位', audience: '目标受众', style: '表达风格', preferences: '运营偏好与红线', memory: '过往经验与资源',
}
export const PROFILE_LIMIT = 1000
export const TOPIC_BRIEF_LIMIT = 1500

// Easel's topic-evaluator / content-matrix dimensions and relative weights.
export const TOPIC_DIMENSIONS = {
  traffic: ['流量潜力', 25], fit: ['账号匹配', 20], difference: ['差异化', 15],
  timing: ['长期价值', 10], revenue: ['变现潜力', 15], effort: ['制作可行性', 8], risk: ['合规风险较低', 7],
}

export function planningProfile(value) {
  return Object.fromEntries(Object.keys(PROFILE_FIELDS).map(key => [key, typeof value?.[key] === 'string' ? value[key].trim().slice(0, PROFILE_LIMIT) : '']))
}

export function accountReviewItems(items, accountId) {
  if (!accountId) return []
  return items.filter(item => item.reviewAccountId === accountId && !item.sample && item.status === 'published' &&
    [item.title, item.body].some(value => typeof value === 'string' && value.trim()))
}

export function publishingAccountProfile(accounts, sessionKey, platform, owner) {
  if (!sessionKey) return undefined
  const externalId = owner && owner !== sessionKey ? `${platform}:${owner}` : null
  return accounts.find(row => !row.sample && row.sessionKey === sessionKey) ||
    (externalId ? accounts.find(row => !row.sample && row.externalId === externalId) : undefined)
}

export function currentTopicRecommendation(account) {
  const recommendation = account.planningRecommendation
  if (!recommendation?.topics?.length || recommendation.profileRevision !== (account.planningRevision ?? null)) return null
  return recommendation
}
