export function workflowChainIntent(message) {
  if (typeof message !== 'string') return false
  const text=message.normalize('NFKC').trim().replace(/[.!。！]+$/,'').replace(/^(?:(?:请|帮我|直接)\s*)+/,'')
  const subject='(?:当前\\s*)?(?:选中的?|所选)\\s*(?:的)?\\s*(?:ComfyUI\\s*)?工作流'
  const suffix='(?:节点|分组|链)?'
  return new RegExp('^(?:预览\\s*' + subject + suffix + '|(?:运行|执行)\\s*' + subject + '(?:分组|链)|(?:把|将)\\s*' + subject + suffix + '\\s*按连线(?:运行|执行))$','i').test(text)
}

const batch = '(?:(?:这批|本批|当前(?:这批)?|刚才的?)\\s*(?:的)?\\s*(?:ComfyUI\\s*)?工作流(?:分组|任务|批次|链)?|[「『“"]([^」』”"\\n]{1,160})[」』”"](?:的)?(?:工作流(?:分组|批次|任务)?))'
const step = '第\\s*([0-9一二两三四五六七八九十]+)\\s*(?:步|个)\\s*(?:ComfyUI\\s*)?工作流(?:节点)?'
const selected = '(?:当前)?(?:选中的?|所选)(?:的)?\\s*(?:ComfyUI\\s*)?工作流(?:节点|分组)?'
const target = '(?:' + batch + '|' + step + '|' + selected + ')'
const patterns = [
  ['inspect',`(?:查看|查询|看一下|查一下)\\s*${target}\\s*(?:的)?\\s*(?:进度|状态|结果|失败原因)`],
  ['inspect',`(?:为什么|为啥)\\s*${target}\\s*(?:生成失败|失败|报错)(?:了)?`],
  ['inspect',`${target}\\s*(?:的)?\\s*(?:进度怎么样|做到哪了|完成了吗|为什么(?:生成)?失败(?:了)?|失败原因是什么)`],
  ['stop',`(?:暂停|停止)\\s*${batch}\\s*(?:的)?\\s*(?:后续提交|后续生成)?`],
  ['resume',`(?:继续|恢复)\\s*${batch}\\s*(?:的)?\\s*(?:后续提交|后续生成)?`],
  ['group',`(?:在\\s*FreeCut\\s*)?打开\\s*${batch}\\s*(?:的)?\\s*剪辑组`],
  ['recheck',`(?:重新获取|复查|核对)\\s*${target}\\s*(?:的)?\\s*(?:原结果|原任务(?:结果)?)`],
  ['repairCanvas',`(?:用|按|按照)\\s*(?:当前)?画布(?:上)?(?:更新后|修改后|最新)(?:的)?配置\\s*重试\\s*${target}`],
  ['repair',`(?:重试|重新运行)\\s*(?:失败的\\s*)?${target}`],
  ['confirmRepair',`确认\\s*(?:并)?\\s*重试\\s*${batch}`],
].map(([action,pattern])=>[action,new RegExp('^(?:' + pattern + ')$','i')])

export const workflowStepLabels = {preview:'待确认',waiting:'等待执行',paused:'已暂停',submitting:'正在提交',running:'生成中',
  completed:'已完成',failed:'失败',unknown:'提交结果待核对'}

export function workflowChainFollowupIntent(message) {
  if (typeof message !== 'string') return
  const text = message.normalize('NFKC').trim().replace(/^(?:(?:请|帮我|麻烦|现在|直接)\s*)+/,'')
  const asking = /[?？]|(?:吗|么)[。！!\s]*$|^(?:能不能|可以|能否|是否能|不要|先别|不用|不必)\s*/.test(text)
  const command = text.replace(/^(?:能不能|可以|能否|是否能|不要|先别|不用|不必)\s*/,'').replace(/(?:吗)?[.!。！?？]*$/,'')
  for (const [action,pattern] of patterns) {
    const match = pattern.exec(text.replace(/[.!。！?？]+$/,'')) || (asking && pattern.exec(command))
    if (!match) continue
    const fromSelection = !match[1] && new RegExp(selected,'i').test(command)
    return {action:asking ? 'inspect' : action,title:match[1],ordinal:match[2],selected:fromSelection,
      latest:!match[1] && !fromSelection && /这批|本批|当前|刚才/.test(command)}
  }
}
