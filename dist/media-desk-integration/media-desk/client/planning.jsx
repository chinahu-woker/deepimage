import React from 'react'
import { readTrendBoards } from '../../src/trend-stream.js'
import { accountReviewItems, currentTopicRecommendation, planningProfile, PROFILE_FIELDS, PROFILE_LIMIT, TOPIC_BRIEF_LIMIT, TOPIC_DIMENSIONS } from '../src/editorial-profile.js'
import { newCreationRequestId, openItem, request, sendChat, setDesk, showTopicPlanning, toast, useDesk } from './desk.js'
import { lang, t } from './i18n.js'
import { Loading } from './loading.jsx'
import { Dialog } from './ui.jsx'
import { platformChoices } from './util.js'

const accountLabel = row => [row.handle || row.title, t(row.platform || '')].filter(Boolean).join(' · ')
const topicHeadingId = topicId => `md-topic-${topicId}`

export function useTopicRecommendationCards() {
  const accounts = useDesk(state => state.state.accounts)
  return React.useMemo(() => accounts.filter(account => !account.sample).flatMap(account =>
    (currentTopicRecommendation(account)?.topics ?? [])
      .filter(topic => typeof topic?.title === 'string' && topic.title.trim())
      .map(topic => ({ account, topic, label: accountLabel(account) }))), [accounts])
}

export function TopicRecommendations({ embedded = false } = {}) {
  const cards = useTopicRecommendationCards()
  const titleId = React.useId()
  if (!cards.length) return null

  const grid = <div className="md-home-topics-grid" role="list">
    {cards.map(({ account, topic, label }, index) => (
      <button type="button" role="listitem" key={topic.requestId} className="md-home-topic-card"
        onClick={() => showTopicPlanning(account.id, topic.requestId)}>
        <div>
          <span className="md-home-topic-micro">{`${String(index + 1).padStart(2, '0')} / ${label}`}</span>
          <strong className="md-home-topic-title">{topic.title}</strong>
          {topic.angle ? <span className="md-home-topic-hook">{topic.angle}</span> : null}
        </div>
        <span className="md-home-topic-foot">
          <span className="md-home-topic-micro">{t('查看策划')}</span>
          <span className="md-home-topic-orb" aria-hidden="true">↗</span>
        </span>
      </button>
    ))}
  </div>

  if (embedded) return grid

  return <section className="md-project-planning" aria-labelledby={titleId}>
    <h2 id={titleId}>{t('账号选题推荐')}</h2>
    {grid}
  </section>
}

function updateAccount(account, canUndo) {
  setDesk(current => {
    const accounts = current.state.accounts
    return { canUndo, state: { ...current.state, accounts: accounts.some(row => row.id === account.id)
      ? accounts.map(row => row.id === account.id ? account : row) : [...accounts, account] } }
  })
}

async function refreshAccountAfterConflict(error, accountId) {
  if (error.status !== 409 || !accountId) return
  const data = await request('state').catch(() => null)
  const account = data?.state.accounts.find(row => row.id === accountId)
  if (account) updateAccount(account, data.canUndo)
}

function ProfileEditor({ account, reviewCount, autoDraft, publishingAccount, onSaved, onCancel, onBusyChange }) {
  const [baseline] = React.useState(() => planningProfile(account?.planningProfile))
  const [profile, setProfile] = React.useState(baseline)
  const [handle, setHandle] = React.useState('')
  const [platform, setPlatform] = React.useState('')
  const [notes, setNotes] = React.useState('')
  const [busy, setBusyState] = React.useState('')
  const [error, setError] = React.useState('')
  const [drafted, setDrafted] = React.useState(null)
  const creationId = React.useRef(null)
  const autoDrafted = React.useRef(false)
  const input = { accountId: account?.id, handle, platform, profile, publishingAccount }
  const waitingForPosts = Boolean(publishingAccount) && !reviewCount
  const hasDraftMaterial = reviewCount > 0 || (!publishingAccount && [account?.description, account?.note, notes, ...Object.values(profile)].some(value => value?.trim()))
  const canDraft = hasDraftMaterial && Object.values(profile).some(value => !value.trim())

  React.useEffect(() => {
    if (!autoDraft || !canDraft || autoDrafted.current) return
    autoDrafted.current = true
    void draft()
  }, [autoDraft, canDraft])

  function setBusy(action) {
    setBusyState(action)
    onBusyChange?.(Boolean(action))
  }

  async function draft() {
    setBusy('draft')
    setError('')
    try {
      const result = await request('planning/profile', { ...input, notes })
      setProfile(result.profile)
      setDrafted(result.reviewedPosts)
    } catch (error) { setError(error.message) }
    finally { setBusy('') }
  }

  async function save(event) {
    event.preventDefault()
    setBusy('save')
    setError('')
    try {
      if (!account) creationId.current ??= newCreationRequestId()
      const result = await request('planning/profile/save', { ...input, expectedProfile: baseline, creationRequestId: creationId.current })
      updateAccount(result.account, result.canUndo)
      onSaved(result.account.id)
    } catch (error) {
      await refreshAccountAfterConflict(error, account?.id)
      setError(error.message)
    } finally { setBusy('') }
  }

  return <form className="md-form" aria-busy={Boolean(busy)} onSubmit={save}>
    {account ? <p className="md-muted">{accountLabel(account)}</p> : <div className="md-planning-fields">
      <label className="md-field"><span>{t('账号名称')}</span><input autoFocus required maxLength={120} value={handle} disabled={Boolean(busy)} onChange={event => setHandle(event.target.value)} /></label>
      <label className="md-field"><span>{t('平台')}</span><select required value={platform} disabled={Boolean(busy)} onChange={event => setPlatform(event.target.value)}>
        <option value="">{t('选择平台')}</option>{platformChoices().map(value => <option value={value} key={value}>{t(value)}</option>)}
      </select></label>
    </div>}
    {waitingForPosts ? <p className="md-muted">{t('这个账号暂无已同步的已发布作品。可先填写画像，或在复盘同步后由 AI 起草。')}</p> : <>
      <label className="md-field"><span>{t('运营想法或创作背景')}</span><textarea autoFocus={Boolean(account)} rows={2} maxLength={TOPIC_BRIEF_LIMIT} value={notes} disabled={Boolean(busy)} onChange={event => setNotes(event.target.value)} />
        <small>{t('可填入创作目标和已有素材，供 AI 补全下方空白字段。')}</small>
      </label>
      <div><button type="button" className="md-btn" disabled={!canDraft || Boolean(busy)} onClick={draft}>{t(reviewCount ? 'AI 根据作品填写空白项' : 'AI 补全画像')}</button></div>
    </>}
    {busy === 'draft' ? <p className="md-muted" role="status">{t(reviewCount ? '正在根据已发布作品起草画像…' : '正在起草画像…')}</p> : null}
    {drafted != null ? <p className="md-muted" role="status">{t(drafted ? 'AI 参考了 {n} 篇作品。请核对并修改后保存。' : 'AI 已填入建议。请核对并修改后保存。', { n: drafted })}</p> : null}
    <div className="md-planning-fields">
      {Object.entries(PROFILE_FIELDS).map(([key, label]) => <label className="md-field" key={key}><span>{t(label)}</span>
        <textarea rows={2} autoFocus={key === 'identity' && waitingForPosts} required={key === 'identity'} maxLength={PROFILE_LIMIT} value={profile[key]} disabled={Boolean(busy)}
          onChange={event => setProfile({ ...profile, [key]: event.target.value })} />
      </label>)}
    </div>
    {error ? <p role="alert" className="md-idea-hint is-error">{error}</p> : null}
    <div className="md-form-foot md-planning-actions">
      <button type="button" className="md-btn" onClick={onCancel} disabled={Boolean(busy)}>{t('取消')}</button>
      <button type="submit" className="md-btn is-primary" disabled={Boolean(busy) || !profile.identity.trim()}>{t(busy === 'save' ? '保存中…' : '保存账号画像')}</button>
    </div>
  </form>
}

export async function loadPublishingPlanningAccounts() {
  return (await request('planning/publishing-accounts')).accounts
}

export function PublishingAccountPlanning({ target, onClose }) {
  const [entry, setEntry] = React.useState(null)
  const [error, setError] = React.useState('')
  const [attempt, retry] = React.useReducer(n => n + 1, 0)
  const busy = React.useRef(false)
  const { id, platform } = target

  React.useEffect(() => {
    let active = true
    setError('')
    loadPublishingPlanningAccounts().then(accounts => {
      if (!active) return
      const result = accounts.find(row => row.id === id && row.platform === platform)
      if (!result) setError(t('找不到这个发布账号。'))
      else if (result.identityPending) setError(t('正在同步发布账号身份，请稍后重试。'))
      else setEntry(result)
    }).catch(cause => { if (active) setError(cause.message) })
    return () => { active = false }
  }, [id, platform, attempt])

  const close = () => { if (!busy.current) onClose() }
  return <Dialog title={t('账号策划设置')} width={660} onClose={close}>
    {entry ? <ProfileEditor account={entry.account} reviewCount={entry.reviewCount} publishingAccount={target}
      autoDraft={entry.reviewCount > 0 && !planningProfile(entry.account.planningProfile).identity}
      onBusyChange={value => { busy.current = value }} onSaved={() => { toast(t('账号策划已保存')); onClose() }} onCancel={close} /> : error
      ? <div className="md-form"><p role="alert" className="md-idea-hint is-error">{error}</p><div><button type="button" className="md-btn" onClick={retry}>{t('重试')}</button></div></div>
      : <Loading label={t('正在读取账号策划…')} />}
  </Dialog>
}

const topicFields = { format: '内容形式', angle: '切入点', reason: '推荐理由', firstStep: '制作第一步' }

function TrendReference({ value, onChange, disabled }) {
  const [sources, setSources] = React.useState(null)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState('')
  const entries = (sources || []).map(source => ({ ...source, entries: source.items.map((item, index) => ({
    ...item, key: `${source.id}:${index}`, source: source.label, fetchedAt: source.fetchedAt,
  })) }))

  const active = React.useRef(null)
  const selection = React.useRef(value)
  selection.current = value
  React.useEffect(() => () => active.current?.abort(), [])

  async function load() {
    if (active.current) return
    const controller = new AbortController()
    active.current = controller
    setBusy(true)
    setError('')
    try {
      const response = await fetch('media-desk/planning/trends', {
        headers: {Accept: 'application/x-ndjson', 'x-media-desk-lang': lang()}, signal: controller.signal,
      })
      if (!response.ok) throw new Error((await response.json()).error || t('请求失败（{status}）', {status: response.status}))
      const arrived = []
      const {sources: result} = await readTrendBoards(response, board => {
        if (controller.signal.aborted) return
        arrived.push(board)
        setSources([...arrived])
      })
      if (controller.signal.aborted) return
      setSources(result)
      const selected = selection.current
      if (selected) {
        const source = result.find(board => board.id === selected.key.split(':')[0])
        const index = source?.items.findIndex(item => item.title === selected.title && item.url === selected.url) ?? -1
        onChange(index < 0 ? null : { ...source.items[index], key: `${source.id}:${index}`, source: source.label, fetchedAt: source.fetchedAt })
      }
    } catch (error) { if (!controller.signal.aborted) setError(error.message) }
    finally { active.current = null; if (!controller.signal.aborted) setBusy(false) }
  }

  return <section className="md-planning-topic" aria-busy={busy}>
    <div className="md-planning-heading"><h3>{t('热点参考')}</h3>
      <button type="button" className="md-btn is-small" disabled={busy || disabled} onClick={load}>
        {t(busy ? '正在获取热点…' : sources ? '刷新热点' : '查看热点')}
      </button>
    </div>
    {error ? <p role="alert" className="md-idea-hint is-error">{error}</p> : null}
    {sources && !sources.length ? <p className="md-muted">{t('中转后台尚未启用热点源。')}</p> : null}
    {entries.some(source => source.entries.length) ? <label className="md-field"><span>{t('选择热点（选填）')}</span>
      <select disabled={disabled} value={value?.key || ''} onChange={event => onChange(entries.flatMap(source => source.entries).find(item => item.key === event.target.value) || null)}>
        <option value="">{t('不使用热点')}</option>
        {entries.filter(source => source.entries.length).map(source => <optgroup label={source.label} key={source.id}>
          {source.entries.map(item => <option key={item.key} value={item.key}>{item.title}{item.heat ? ` · ${item.heat}` : ''}</option>)}
        </optgroup>)}
      </select>
    </label> : sources?.some(source => source.status === 'ready') ? <p className="md-muted">{t('暂时没有可选热点。')}</p> : null}
    {entries.filter(source => source.status !== 'ready').map(source => <p key={source.id} className="md-muted">{t(source.status === 'stale' ? '{name} 的热点已过期。' : '暂时无法读取 {name}。', { name: source.label })}</p>)}
    {value?.url ? <a href={value.url} target="_blank" rel="noreferrer" className="md-planning-source">{t('查看热点原文')}</a> : null}
  </section>
}

function TopicCards({ recommendation, account }) {
  const { topics, brief, trend, reviewedPosts } = recommendation
  const items = useDesk(state => state.state.items)
  const [saving, setSaving] = React.useState(null)
  const [error, setError] = React.useState(null)

  async function save(topic, makeVideo = false) {
    setSaving(topic.requestId)
    setError(null)
    try {
      const sections = Object.entries(topicFields).map(([key, label]) => `${t(label)}：${topic[key]}`)
      if (trend) sections.push(`${t('热点参考')}：${trend.source} · ${trend.title}`)
      if (topic.evidence?.length) sections.push(`${t('参考作品')}：${topic.evidence.map(source => source.title).join(' · ')}`)
      const body = sections.join('\n\n')
      const operation = { op: 'add_item', kind: 'note', status: 'idea', title: topic.title, body, source: account.handle || account.title, platform: account.platform }
      const data = await request('ops', { ops: [operation], label: t('将选题存为灵感'), creationRequestId: topic.requestId })
      const id = data.receipts?.[0]?.target
      if (!id) throw new Error(data.errors?.[0] || t('创建项目失败，请重试。'))
      const item = data.state.items.find(row => row.id === id)
      setDesk(current => ({ state: { ...current.state, items: current.state.items.some(row => row.id === id) ? current.state.items : [item, ...current.state.items] }, canUndo: true }))
      if (makeVideo) {
        openItem(id)
        setDesk({ studioDock: true })
        const accepted = await sendChat('根据当前账号选题和复盘策划视频分镜。', { creative: true, delivery: true, projectId: id,
          editorial: { accountId: account.id, topicId: topic.requestId, useReview: true } })
        if (!accepted) throw new Error(t('视频策划请求发送失败，请在项目中重试。'))
      }
    } catch (error) { setError({ requestId: topic.requestId, message: error.message }) }
    finally { setSaving(null) }
  }

  return <div className="md-form md-planning-results">
    <div className="md-planning-results-head">
      <h3>{t('上次推荐')}</h3>
      <p className="md-muted">{[t(reviewedPosts ? '基于账号画像及 {n} 篇已发布作品。' : '基于账号画像。', { n: reviewedPosts }), brief ? t('参考主题：{theme}', { theme: brief }) : '', trend ? t('参考热点：{title}', { title: trend.title }) : ''].filter(Boolean).join(' · ')}</p>
    </div>
    <div className="md-planning-topics-grid">
      {topics.map(topic => {
        const saved = items.find(item => item.creationRequestId === topic.requestId)
        const evidence = topic.evidence || []
        return <article className="md-planning-topic md-planning-topic-card" key={topic.requestId}>
          <div className="md-planning-topic-head">
            <h4 id={topicHeadingId(topic.requestId)} tabIndex={-1}>{topic.title}</h4>
            {topic.score != null ? <span className="md-planning-score-pill">{topic.score}/100</span> : null}
          </div>
          <dl>{Object.entries(topicFields).map(([key, label]) => <div key={key}><dt>{t(label)}</dt><dd>{topic[key]}</dd></div>)}</dl>
          {evidence.length ? <ul className="md-planning-evidence" aria-label={t('参考作品')}>
            {evidence.map(source => {
              const item = items.find(row => row.id === source.id && row.reviewAccountId === account.id)
              const label = t('参考作品：{title}', { title: item?.title || source.title })
              return <li key={source.id}>{item ? <button type="button" className="md-btn is-small" onClick={() => openItem(item.id)}>{label}</button> : <span>{label}</span>}</li>
            })}
          </ul> : null}
          <details className="md-planning-scores"><summary>{topic.score == null ? t('查看评分维度') : t('查看评分维度（{score}/100）', { score: topic.score })}</summary>
          <p className="md-muted">{t('分数为模型估计，综合分按已有维度计算。流量潜力待验证。')}</p>
          <dl>{Object.entries(TOPIC_DIMENSIONS).map(([key, [label]]) => <div key={key}><dt>{t(label)}</dt><dd>{topic.scores[key] == null ? t('待验证') : `${topic.scores[key]}/10`}</dd></div>)}</dl>
          </details>
          {error?.requestId === topic.requestId ? <p role="alert" className="md-idea-hint is-error">{error.message}</p> : null}
          <div className="md-form-foot md-planning-actions">
            {saved ? <><span role="status" className="md-muted">{t('已存为灵感')}</span><button type="button" className="md-btn is-small" onClick={() => openItem(saved.id)}>{t('打开项目')}</button></>
              : <button type="button" className="md-btn is-small" disabled={saving !== null} onClick={() => save(topic)}>{t(saving === topic.requestId ? '保存中…' : '存为灵感')}</button>}
            <button type="button" className="md-btn is-small is-primary" disabled={saving !== null} onClick={() => save(topic, true)}>{t('策划视频分镜')}</button>
          </div>
        </article>
      })}
    </div>
  </div>
}

function AccountTopics({ account, reviewCount, onEdit }) {
  const [brief, setBrief] = React.useState('')
  const [trend, setTrend] = React.useState(null)
  const [generating, setGenerating] = React.useState(false)
  const [error, setError] = React.useState('')
  const profile = planningProfile(account.planningProfile)
  const recommendation = currentTopicRecommendation(account)

  async function generate(event) {
    event.preventDefault()
    setGenerating(true)
    setError('')
    try {
      const { topics, brief: goal, trend: reference, reviewedPosts, profileRevision } = await request('planning/topics', { accountId: account.id, brief, expectedProfile: profile, trend })
      const next = { topics, brief: goal, trend: reference, reviewedPosts, profileRevision }
      setDesk(current => ({ state: { ...current.state, accounts: current.state.accounts.map(row => {
        if (row.id !== account.id || (row.planningRevision ?? null) !== profileRevision) return row
        return { ...row, planningRecommendation: next }
      }) } }))
    } catch (error) {
      await refreshAccountAfterConflict(error, account.id)
      setError(error.message)
    } finally { setGenerating(false) }
  }

  return <>
    <div className={profile.identity ? 'md-planning-layout' : undefined}>
      <section className="md-planning-topic md-planning-profile">
        <div className="md-planning-heading"><h3>{t('账号画像')}</h3><button type="button" className="md-btn is-small" onClick={event => onEdit(event, !profile.identity && reviewCount > 0)} disabled={generating}>{t(profile.identity ? '编辑画像' : reviewCount ? 'AI 起草画像' : '创建画像')}</button></div>
        {profile.identity ? <dl>{Object.entries(PROFILE_FIELDS).filter(([key]) => profile[key]).map(([key, label]) => <div key={key}><dt>{t(label)}</dt><dd>{profile[key]}</dd></div>)}</dl>
          : <p className="md-muted">{t(reviewCount ? '根据已发布作品起草画像，核对后即可生成选题。' : '先填写这个账号的定位，再生成匹配的选题。')}</p>}
      </section>
      {profile.identity ? <div className="md-form">
        <TrendReference value={trend} disabled={generating} onChange={value => { setTrend(value); setError('') }} />
        <form className="md-form" aria-busy={generating} onSubmit={generate}>
          <label className="md-field"><span>{t('本次主题或目标（选填）')}</span><textarea rows={2} value={brief} maxLength={TOPIC_BRIEF_LIMIT} disabled={generating}
            onChange={event => { setBrief(event.target.value); setError('') }} /></label>
          {error ? <p role="alert" className="md-idea-hint is-error">{error}</p> : null}
          <div className="md-planning-actions">
            {generating ? <span className="md-muted" role="status">{t('正在按账号画像策划…')}</span> : null}
            <button type="submit" className="md-btn is-primary" disabled={generating}>{t(recommendation ? '更新选题推荐' : '生成选题推荐')}</button>
          </div>
        </form>
      </div> : null}
    </div>
    {recommendation ? <TopicCards key={recommendation.topics[0].requestId} recommendation={recommendation} account={account} /> : null}
  </>
}

export function TopicPlanning({ hidden }) {
  const allAccounts = useDesk(state => state.state.accounts)
  const items = useDesk(state => state.state.items)
  const destination = useDesk(state => state.planningDestination)
  const accounts = allAccounts.filter(row => !row.sample)
  const [accountId, setAccountId] = React.useState(() => (accounts.find(row => row.id === destination?.accountId) || accounts.find(currentTopicRecommendation)
    || accounts.find(row => accountReviewItems(items, row.id).length)
    || accounts.find(row => row.planningProfile?.identity) || accounts[0])?.id)
  const [editing, setEditing] = React.useState(null)
  const editTrigger = React.useRef(null)
  const accountSelect = React.useRef(null)
  const heading = React.useRef(null)
  const account = accounts.find(row => row.id === accountId) || accounts[0]
  const destinationAccountId = accounts.find(row => row.id === destination?.accountId)?.id
  const reviewCount = React.useMemo(() => accountReviewItems(items, account?.id).length, [items, account?.id])
  const titleId = React.useId()

  React.useLayoutEffect(() => {
    if (hidden || !destination) return
    if (destinationAccountId && destinationAccountId !== account?.id) {
      setAccountId(destinationAccountId)
      editTrigger.current = null
      setEditing(null)
      return
    }
    const target = (destination.topicId && document.getElementById(topicHeadingId(destination.topicId))) || heading.current
    target?.focus({ preventScroll: true })
    target?.scrollIntoView({ block: 'start' })
    setDesk({ planningDestination: null })
  }, [hidden, destination, destinationAccountId, account?.id])

  React.useEffect(() => {
    if (editing || !editTrigger.current) return
    const trigger = editTrigger.current
    editTrigger.current = null
    if (trigger.isConnected) trigger.focus({ preventScroll: true })
    else accountSelect.current?.focus({ preventScroll: true })
  }, [editing])

  function editProfile(event, target, autoDraft = false) {
    editTrigger.current = event.currentTarget
    setEditing({ account: target, autoDraft })
  }

  return <div className="md-board-page md-review-planning" hidden={hidden}><section aria-labelledby={titleId}>
    <h2 id={titleId} ref={heading} tabIndex={-1}>{t('账号选题推荐')}</h2>
    <div className="md-planning-panel">
      {editing ? <div className="md-form">
        <h3>{t(editing.account ? '编辑账号画像' : '新建账号档案')}</h3>
        <ProfileEditor account={editing.account} reviewCount={editing.account ? reviewCount : 0} autoDraft={editing.autoDraft}
          onSaved={id => { setAccountId(id); setEditing(null) }} onCancel={() => setEditing(null)} />
      </div> : null}
      <div className="md-form md-planning-workspace" hidden={Boolean(editing)}>
        <div className="md-planning-select">
          {account ? <label className="md-field"><span>{t('策划账号')}</span><select ref={accountSelect} value={account.id} onChange={event => setAccountId(event.target.value)}>
            {accounts.map(row => <option key={row.id} value={row.id}>{[accountLabel(row), t(!row.externalId ? '手动档案'
              : row.sessionKey && row.externalId === `${row.platform}:${row.sessionKey}` ? '等待同步' : '已同步')].join(' · ')}</option>)}
          </select></label> : <p className="md-muted">{t('新建账号档案后，即可按账号定位生成选题。')}</p>}
          <button type="button" className="md-btn" onClick={event => editProfile(event, null)}>{t('新建账号档案')}</button>
        </div>
        <div className="md-planning-review">
          <p className="md-muted">{t(reviewCount ? '已关联 {n} 篇复盘作品' : '在复盘同步或导入作品后，AI 会参考这个账号的历史内容。', { n: reviewCount })}</p>
          <button type="button" className="md-btn is-small" onClick={() => setDesk({ insightsSection: 'metrics' })}>{t('查看复盘')}</button>
        </div>
        {account ? <AccountTopics key={account.id} account={account} reviewCount={reviewCount}
          onEdit={(event, autoDraft) => editProfile(event, account, autoDraft)} /> : null}
      </div>
    </div>
  </section></div>
}
