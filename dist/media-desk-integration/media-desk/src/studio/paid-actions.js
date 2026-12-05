// The compatibility routes are still used by mobile clients and established
// cards. They share the same server-side approval ledger as Harness tools.
const paidPaths=new Set(['produce','produce/regen','video/storyboard','video/generate','video/regenerate','toonflow/generate','workflows/start','settings/test','style/extract','style/sample','skills/learn','account/refresh','monid/import','project/link-material','capture-url','drama/lip-sync'])
const paidSubActions=new Set(['render','start','generate','regenerate','retry','confirm','test_image','review','reviewVideo','reviewBatch','reviewExport','reviewCut','retryShot','retryMusic','retryNarration','confirmNarrationRetry'])
export function isPaidDeskAction(path,method,body={}) {
  return method === 'POST' && (paidPaths.has(path) || /^(?:creative|image-set|audio-production|drama\/render|canvas\/)/.test(path) && paidSubActions.has(body.action))
}

// 这些卡片确认本身就是用户确认，只需要在审批台账里留下记录，不再二次弹窗。
export function isCardConfirmedPaidAction(path,method,body={}) {
  return method === 'POST' && body.action === 'confirm' && (path === 'chat/canvas/photo-edit' || path === 'chat/creative-batch/generate')
}
