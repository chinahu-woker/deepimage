window.__ModuleLoader__.load({
  id: 'dsh-media-generation',
  factory(require) {
    function createSocialClient(require, shared = {}) {
    const React = require('react')
    const h = React.createElement
    const embedded = typeof shared !== 'undefined' && shared.embedded === true
    const platformImages = typeof shared !== 'undefined' ? shared.platformImages || {} : {}
    const notifyError = typeof shared !== 'undefined' ? shared.notifyError : undefined
    const creatorUrl = 'https://creator.xiaohongshu.com/publish/publish'
    const newId = () => crypto.randomUUID()
    let publisherRemote
    const codec = { mode: 'strict', typeSymbol: 'xiaohongshu#request', create: () => ({ parse: value => value }) }
    const descriptor = { id: 'xiaohongshu/request', service: 'xiaohongshuPublisher', namespace: 'xiaohongshuPublisher', method: 'request', invocation: { kind: 'direct' }, parameters: [{ name: 'request', wire: 'request', source: 'json', codec }], result: { mode: 'strict', typeSymbol: 'xiaohongshu#response', create: () => ({ parse: value => value }) } }
    async function request(input) {
      if (!publisherRemote?.xiaohongshuPublisher) throw new Error('发布服务尚未就绪，请稍后重试。')
      const response = await publisherRemote.xiaohongshuPublisher.request(input)
      if (!response.ok) throw new Error(response.error?.message || '操作失败，请重试。')
      return response.value
    }

    function isRemovablePlatformPost(post) {
      return Boolean(post && ['draft', 'failed', 'published'].includes(post.status || 'draft'))
    }

    async function removePlatformPost(form, platform, id, { allowPublished = true } = {}) {
      if (!['xiaohongshu', 'douyin'].includes(platform) || typeof id !== 'string' || !id) throw new Error('平台或内容记录无效。')
      const key = platform === 'douyin' ? 'douyinPosts' : 'posts'
      const latest = form.getSnapshot()
      if (!latest.writable) throw new Error('当前配置为只读。')
      const posts = latest.value?.[key] || []
      const current = posts.find(post => post.id === id)
      if (!current) throw new Error('该记录已不存在，请刷新列表。')
      if (!isRemovablePlatformPost(current) || (!allowPublished && current.status === 'published')) throw new Error('发布记录状态已变化，请先在管理页面处理后再删除。')
      const ok = await form.mutate([{ op: 'set', path: [key], value: posts.filter(post => post.id !== id) }], latest.revision)
      if (!ok) throw new Error('删除失败，数据可能已在其他页面更改，请重试。')
    }

    function confirmAccountDeletion(item) {
      return window.confirm(`删除账号「${item.name || '未命名账号'}」并清除本机登录会话？草稿和发布记录会保留。`)
    }

    async function removePublishingAccount(form, platform, id) {
      const douyin = platform === 'douyin'
      const accountField = douyin ? 'douyinAccounts' : 'accounts'
      const postField = douyin ? 'douyinPosts' : 'posts'
      const read = () => {
        const snapshot = form.getSnapshot()
        if (!snapshot.writable) throw new Error('当前配置为只读，无法删除账号。')
        const accounts = snapshot.value?.[accountField] || []
        const posts = snapshot.value?.[postField] || []
        const exists = accounts.some(account => account.id === id)
        if (exists && posts.some(post => post.accountId === id && ['scheduled', 'preparing', 'publishing'].includes(post.status))) {
          throw new Error('该账号还有排期或正在提交的发布任务。请先取消排期，或等待提交完成后再删除。')
        }
        return { snapshot, accounts, posts, exists }
      }

      if (!read().exists) return
      await request({ action: douyin ? 'douyinForget' : 'forget', accountId: id })
      for (let attempt = 0; attempt < 3; attempt++) {
        const { snapshot, accounts, posts, exists } = read()
        if (!exists) return
        const changes = [{ op: 'set', path: [accountField], value: accounts.filter(account => account.id !== id) }]
        // Keep submitted records linked to the original account ID so they can still be reconciled.
        const drafts = posts.map(post => post.accountId === id && ['draft', 'failed'].includes(post.status || 'draft')
          ? { ...post, accountId: '' }
          : post)
        if (drafts.some((post, index) => post !== posts[index])) changes.push({ op: 'set', path: [postField], value: drafts })
        const revision = snapshot.revision
        if (await form.mutate(changes, revision)) return
        if (form.getSnapshot().revision === revision) break
      }
      throw new Error('本机登录会话已清除。账号列表发生变化，请重试删除。')
    }

    function ProfileLoading({ platform }) {
      const bar = (className, key) => h('span', { className: `xhs-skeleton-bar ${className}`, key })
      return h('div', { className: 'xhs-profile-loading', role: 'status', 'aria-live': 'polite' },
        h('style', null, `.xhs-profile-loading{margin-top:20px}.xhs-profile-loading-text{color:var(--dsw-alias-label-secondary,#6b7280);font-size:13px}.xhs-skeleton-bar{display:block;background:var(--dsw-alias-label-secondary,#90949c);opacity:.18;border-radius:6px;animation:xhs-skeleton-pulse 1.8s ease-in-out infinite}.xhs-skeleton-header{display:flex;gap:16px;align-items:center;margin:24px 0 18px}.xhs-skeleton-avatar{width:64px;height:64px;border-radius:50%;flex:none}.xhs-skeleton-lines{display:grid;gap:10px;max-width:220px;width:60%}.xhs-skeleton-title{height:16px;width:70%}.xhs-skeleton-subtitle{height:12px;width:100%}.xhs-skeleton-stats{display:flex;gap:28px;padding:16px 0;border-block:1px solid var(--dsw-alias-border-l3,#e4e4e7)}.xhs-skeleton-stat{width:58px;height:29px}.xhs-skeleton-heading{width:100px;height:16px;margin:22px 0 12px}.xhs-skeleton-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}.xhs-skeleton-card{aspect-ratio:4/3;border-radius:10px}.xhs-skeleton-list{display:grid;gap:9px}.xhs-skeleton-row{height:75px;border-radius:12px}@keyframes xhs-skeleton-pulse{0%,100%{opacity:.12}50%{opacity:.28}}@media(prefers-reduced-motion:reduce){.xhs-skeleton-bar{animation:none}}`),
        h('p', { className: 'xhs-profile-loading-text' }, platform === 'douyin' ? '正在读取账号作品和数据…' : '正在读取账号主页和笔记，首次启动浏览器可能需要一些时间…'),
        h('div', { 'aria-hidden': true },
          platform !== 'douyin' && h(React.Fragment, null,
            h('div', { className: 'xhs-skeleton-header' }, bar('xhs-skeleton-avatar'), h('div', { className: 'xhs-skeleton-lines' }, bar('xhs-skeleton-title'), bar('xhs-skeleton-subtitle'))),
            h('div', { className: 'xhs-skeleton-stats' }, ...[0, 1, 2].map(i => bar('xhs-skeleton-stat', i)))),
          bar('xhs-skeleton-heading'),
          platform === 'douyin' ? h('div', { className: 'xhs-skeleton-list' }, ...[0, 1, 2].map(i => bar('xhs-skeleton-row', i))) : h('div', { className: 'xhs-skeleton-grid' }, ...[0, 1, 2].map(i => bar('xhs-skeleton-card', i)))))
    }

    function DouyinWorkspace({ form, onUploadBusy, initialTab = 'posts', initialCreate = false, initialProfile = false, targetId = '', managed = false, onPendingChange }) {
      const snapshot = React.useSyncExternalStore(form.subscribe.bind(form), form.getSnapshot.bind(form), form.getSnapshot.bind(form))
      const [tab, setTab] = React.useState(initialTab)
      const [editor, setEditor] = React.useState(() => initialCreate ? { kind: initialTab === 'accounts' ? 'account' : 'post', revision: snapshot.revision, data: initialTab === 'accounts' ? { id: newId(), name: '' } : { id: newId(), accountId: '', kind: 'image', title: '', body: '', mediaPaths: '', imageAttachment: '', status: 'draft' } } : null)
      const [qr, setQr] = React.useState(null)
      const [schedule, setSchedule] = React.useState(null)
      const [busy, setBusy] = React.useState('')
      const [message, setMessage] = React.useState('')
      const [error, setError] = React.useState('')
      const [selectedAccount, setSelectedAccount] = React.useState(() => initialProfile && initialTab === 'accounts' && (snapshot.value?.douyinAccounts || []).some(item => item.id === targetId) ? targetId : null)
      const [profile, setProfile] = React.useState(null)
      const [profileRefresh, setProfileRefresh] = React.useState(0)
      const value = snapshot.value || {}; const accounts = value.douyinAccounts || []; const posts = value.douyinPosts || []
      const visibleItems = (tab === 'accounts' ? accounts : posts).filter(item => !targetId || item.id === targetId)
      React.useEffect(() => { onPendingChange?.({ dirty: !!editor || !!schedule, busy: !!busy }) }, [editor, schedule, busy])
      React.useEffect(() => {
        if (!selectedAccount) return
        let disposed = false
        setProfile(old => old?.accountId === selectedAccount && old.data ? { ...old, status: 'refreshing', error: '' } : { accountId: selectedAccount, status: 'loading' })
        request({ action: 'douyinProfile', accountId: selectedAccount }).then(result => { if (!disposed) setProfile({ accountId: selectedAccount, status: 'ready', data: result.profile }) }, err => { if (!disposed) setProfile(old => ({ accountId: selectedAccount, status: 'error', data: old?.accountId === selectedAccount ? old.data : null, error: err.message || '读取失败，请重试。' })) })
        return () => { disposed = true }
      }, [selectedAccount, profileRefresh])
      React.useEffect(() => {
        if (!qr?.accountId) return
        let cancelled = false; let pending = false
        const timer = setInterval(async () => {
          if (pending) return; pending = true
          try { const status = await request({ action: 'douyinStatus', accountId: qr.accountId }); if (!cancelled && (status.loggedIn || status.loginClosed || status.loginComplete)) { setQr(null); setMessage(status.message) } else if (!cancelled && status.message) setMessage(status.message) }
          catch (err) { if (!cancelled) setError(err.message) } finally { pending = false }
        }, 10000)
        return () => { cancelled = true; clearInterval(timer) }
      }, [qr?.accountId])
      const button = (label, fn, primary = false, disabled = false) => h('button', { type: 'button', className: `xhs-button${primary ? ' primary' : ''}`, disabled: !!busy || disabled || !snapshot.writable, onClick: fn }, label)
      const act = async input => {
        if (busy) return; setBusy(input.action); setError(''); setMessage(input.action === 'douyinLogin' ? '正在启动浏览器并获取二维码…' : '')
        try { const result = await request(input); setMessage(result.message || '操作完成。'); if (input.action === 'douyinSchedule' || input.action === 'douyinPublish') setSchedule(null); if (input.action === 'douyinLogin') setQr(!result.loggedIn && !result.loginComplete ? { accountId: input.accountId, image: result.qrImage || '' } : null); if ((input.action === 'douyinStatus' && (result.loggedIn || result.loginClosed || result.loginComplete)) || input.action === 'douyinForget' || input.action === 'douyinCancelLogin') setQr(null) }
        catch (err) { setError(err.message || '操作失败。') } finally { setBusy('') }
      }
      const edit = (kind, item) => { setError(''); setMessage(''); setEditor({ kind, revision: snapshot.revision, data: item ? { ...item } : kind === 'account' ? { id: newId(), name: '' } : { id: newId(), accountId: '', kind: 'image', title: '', body: '', mediaPaths: '', imageAttachment: '', status: 'draft' } }) }
      const change = (key, next) => setEditor(old => ({ ...old, data: { ...old.data, [key]: next } }))
      const addFiles = async event => {
        const files = Array.from(event.target.files || []); event.target.value = ''
        if (!files.length || busy) return
        const uploaded = []; let uploadId = ''; const mediaKind = editor.data.kind; setBusy('upload'); onUploadBusy(true); setError('')
        try {
          for (const file of files) {
            setMessage(`正在保存素材：${file.name}`)
            const start = await request({ action: 'douyinUploadStart', fileName: file.name, fileSize: file.size }); uploadId = start.uploadId
            for (let offset = 0; offset < file.size; offset += 1024 * 1024) {
              const blob = file.slice(offset, offset + 1024 * 1024)
              const data = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result).split(',')[1]); reader.onerror = () => reject(new Error('无法读取所选文件。')); reader.readAsDataURL(blob) })
              await request({ action: 'douyinUploadChunk', uploadId, chunk: data })
            }
            const result = await request({ action: 'douyinUploadFinish', uploadId }); uploadId = ''; uploaded.push(result.path)
          }
          setEditor(old => old ? { ...old, data: { ...old.data, mediaPaths: (mediaKind === 'image' ? [old.data.mediaPaths, ...uploaded] : uploaded).filter(Boolean).join('\n') } } : old)
          setMessage('素材已保存，可以继续编辑草稿。')
        } catch (err) {
          if (uploadId) await request({ action: 'douyinUploadCancel', uploadId }).catch(() => {})
          if (uploaded.length) setEditor(old => old ? { ...old, data: { ...old.data, mediaPaths: (mediaKind === 'image' ? [old.data.mediaPaths, ...uploaded] : uploaded).filter(Boolean).join('\n') } } : old)
          setError(err.message || '素材上传失败。')
        } finally { setBusy(''); onUploadBusy(false) }
      }
      const save = async event => {
        event.preventDefault(); if (busy) return
        const data = { ...editor.data }; const key = editor.kind === 'account' ? 'douyinAccounts' : 'douyinPosts'
        if (editor.kind === 'account') { data.name = data.name.trim(); if (!data.name) { setError('请填写账号名称。'); return } }
        else { if (!accounts.some(a => a.id === data.accountId)) { setError('请选择抖音账号。'); return }; if (!data.title.trim() || !data.body.trim() || (!data.mediaPaths.trim() && !data.imageAttachment)) { setError('请填写标题、正文和素材。'); return }; data.updatedAt = new Date().toISOString() }
        const entries = [...(value[key] || [])]; const index = entries.findIndex(x => x.id === data.id); if (index < 0) entries.push(data); else entries[index] = data
        setBusy('save'); setError('')
        try { if (!await form.mutate([{ op: 'set', path: [key], value: entries }], editor.revision)) throw new Error('保存冲突，请复制内容后重新打开。'); setEditor(null); setMessage('已保存。') } catch (err) { setError(err.message) } finally { setBusy('') }
      }
      const remove = async (kind, item) => {
        if (kind === 'account' ? !confirmAccountDeletion(item) : !window.confirm(`确定删除「${item.title}」吗？`)) return
        setBusy('remove'); setError('')
        try {
          if (kind === 'account') { await removePublishingAccount(form, 'douyin', item.id); setQr(null) }
          else if (!await form.mutate([{ op: 'set', path: ['douyinPosts'], value: posts.filter(post => post.id !== item.id) }], snapshot.revision)) throw new Error('删除冲突，请重试。')
          setMessage('已删除。')
        } catch (err) { setError(err.message) } finally { setBusy('') }
      }
      const field = (label, key, multiline = false) => h('label', { className: 'xhs-field' }, label, h(multiline ? 'textarea' : 'input', { value: editor.data[key] || '', disabled: !!busy, onChange: e => change(key, e.target.value) }))
      return h('section', null,
        !managed && h('div', { className: 'xhs-tabs' }, ...[['posts', '抖音草稿'], ['accounts', '抖音账号']].map(([key, label]) => h('button', { key, type: 'button', className: `xhs-tab ${tab === key ? 'active' : ''}`, disabled: !!busy, onClick: () => { setTab(key); setSelectedAccount(null); setProfile(null); setEditor(null); setError(''); setMessage('') } }, label))),
        !editor && h(React.Fragment, null,
          selectedAccount && h('section', { className: 'xhs-profile', 'aria-label': '抖音账号详情' },
            h('div', { className: 'xhs-profile-nav', ...(managed ? { style: { justifyContent: 'flex-end' } } : {}) }, !managed && h('button', { type: 'button', className: 'xhs-back', onClick: () => { setSelectedAccount(null); setProfile(null) } }, '← 返回账号管理'), h('button', { type: 'button', className: 'xhs-button', disabled: profile?.status === 'loading' || profile?.status === 'refreshing', onClick: () => setProfileRefresh(n => n + 1) }, profile?.status === 'refreshing' ? '刷新中…' : '刷新数据')),
            h('div', { className: 'xhs-profile-header' }, h('div', { className: 'xhs-avatar xhs-avatar-fallback', 'aria-hidden': true }, (accounts.find(a => a.id === selectedAccount)?.name || '抖').slice(0, 1)), h('div', null, h('h3', null, accounts.find(a => a.id === selectedAccount)?.name || '抖音账号'), h('p', { className: 'xhs-meta' }, '作品数据来自该账号的抖音创作者中心'))),
            (!profile || profile.accountId !== selectedAccount || profile.status === 'loading') && h(ProfileLoading, { platform: 'douyin' }),
            profile?.accountId === selectedAccount && profile.status === 'error' && h('div', { className: 'xhs-profile-error', role: 'alert' }, h('strong', null, '无法读取账号数据'), h('p', null, profile.error), h('p', { className: 'xhs-meta' }, '请检查账号登录状态后刷新。')),
            profile?.accountId === selectedAccount && profile.data && h(React.Fragment, null,
              h('div', { className: 'xhs-profile-notes-head' }, h('h3', null, profile.data.total !== null ? `作品（${profile.data.total}）` : '作品'), h('p', { className: 'xhs-meta' }, profile.data.complete ? '当前作品及数据' : `已读取 ${profile.data.works.length} 个作品，列表可能未加载完全。`)),
              profile.data.works.length ? h('div', { className: 'xhs-list' }, ...profile.data.works.map((work, index) => h('article', { className: 'xhs-row', key: `${work.id}-${index}` }, h('div', { className: 'xhs-row-main' }, h('strong', null, work.title), h('p', { className: 'xhs-meta' }, [work.date, work.duration, work.status].filter(Boolean).join(' · ')), h('div', { className: 'xhs-note-stats' }, ...work.metrics.map(metric => h('span', { key: metric.name }, `${metric.name} ${metric.value}`))))))) : h('div', { className: 'xhs-empty' }, profile.data.complete ? '该账号暂无作品。' : '暂未读取到作品，请刷新重试。'))),
          !selectedAccount && !(managed && targetId && tab === 'posts') && h('div', { className: 'xhs-head' }, h('div', null, h('h3', null, tab === 'accounts' ? '抖音账号' : '抖音草稿'), h('p', { className: 'xhs-meta' }, tab === 'accounts' ? '不同账号使用独立登录会话。' : '发布后请在抖音创作中心确认状态。')), button(tab === 'accounts' ? '添加抖音账号' : '新建抖音草稿', () => edit(tab === 'accounts' ? 'account' : 'post'), true)),
          !selectedAccount && h('div', { className: 'xhs-list' }, ...visibleItems.map(item => h('article', { className: `xhs-row${managed && targetId && tab === 'posts' ? ' xhs-draft-detail' : ''}`, key: item.id }, h('div', { className: 'xhs-row-main' }, tab === 'accounts' ? h('button', { type: 'button', className: 'xhs-account-open', onClick: () => setSelectedAccount(item.id) }, item.name) : h('strong', null, item.title), h('p', { className: 'xhs-meta' }, tab === 'accounts' ? '抖音账号' : `${item.kind === 'video' ? '视频' : '图文'} · ${accounts.find(a => a.id === item.accountId)?.name || '未选择账号'} · ${{ draft: '草稿', scheduled: '已定时', failed: '失败', preparing: '准备中', publishing: '提交中', unknown: '结果待确认', published: '已发布' }[item.status || 'draft'] || item.status}${item.scheduledAt ? ` · ${new Date(item.scheduledAt).toLocaleString()}` : ''}`), managed && targetId && tab === 'posts' && h('p', { className: 'xhs-draft-body' }, item.body || '暂无正文'), item.publishError && h('p', { className: 'xhs-meta' }, item.publishError)),
            h('div', { className: 'xhs-actions' }, ...(tab === 'accounts' ? [button('登录', () => act({ action: 'douyinLogin', accountId: item.id })), button('检查登录', () => act({ action: 'douyinStatus', accountId: item.id })), button('退出登录', () => { if (window.confirm('退出后需要重新扫码，确定退出？')) act({ action: 'douyinForget', accountId: item.id }) }), button('编辑', () => edit('account', item)), button('删除', () => remove('account', item))] : item.status === 'scheduled' ? [button('取消定时', () => act({ action: 'douyinCancel', postId: item.id }))] : ['unknown', 'publishing', 'preparing'].includes(item.status) ? [item.status !== 'preparing' && button('已确认发布', () => { if (window.confirm('请先在抖音创作中心确认作品已发布。确定标记为已发布？')) act({ action: 'douyinConfirm', postId: item.id }) }), button('确认未发布并恢复草稿', () => { if (window.confirm('请先在抖音创作中心确认没有重复作品。确定恢复草稿？')) act({ action: 'douyinReset', postId: item.id }) })] : item.status === 'published' ? [button('删除记录', () => remove('post', item))] : [button('编辑', () => edit('post', item)), button('定时发布', () => setSchedule({ id: item.id, mode: 'schedule', at: '', accountId: accounts.some(a => a.id === item.accountId) ? item.accountId : accounts.length === 1 ? accounts[0].id : '' })), button('立即发布', () => setSchedule({ id: item.id, mode: 'publish', at: '', accountId: accounts.some(a => a.id === item.accountId) ? item.accountId : accounts.length === 1 ? accounts[0].id : '' })), button('删除', () => remove('post', item))]))))),
          !selectedAccount && !visibleItems.length && h('div', { className: 'xhs-empty' }, targetId ? '该记录已不存在。' : tab === 'accounts' ? '还没有抖音账号。' : '还没有抖音草稿。'),
          qr && tab === 'accounts' && h('div', { className: 'xhs-qr' }, qr.image && h('img', { src: qr.image, alt: '抖音登录二维码' }), h('div', { className: 'xhs-qr-info' }, h('strong', null, `登录 ${accounts.find(a => a.id === qr.accountId)?.name || '抖音账号'}`), h('p', { className: 'xhs-meta' }, '请在打开的浏览器窗口扫码并完成验证。'), button('刷新二维码', () => act({ action: 'douyinLogin', accountId: qr.accountId })), button('取消登录', () => act({ action: 'douyinCancelLogin', accountId: qr.accountId }))))),
        schedule && !editor && h('form', { className: 'xhs-form', onSubmit: event => { event.preventDefault(); if (!schedule.accountId || (schedule.mode === 'schedule' && (!schedule.at || !Number.isFinite(Date.parse(schedule.at)) || Date.parse(schedule.at) <= Date.now()))) { setError('请选择账号和未来的发布时间。'); return }; act({ action: schedule.mode === 'schedule' ? 'douyinSchedule' : 'douyinPublish', postId: schedule.id, accountId: schedule.accountId, ...(schedule.mode === 'schedule' ? { scheduledAt: new Date(schedule.at).toISOString() } : {}) }) } }, h('h3', null, schedule.mode === 'schedule' ? '设置定时发布' : '确认发布'), h('label', { className: 'xhs-field' }, '发布账号', h('select', { value: schedule.accountId, required: true, disabled: !!busy, onChange: e => setSchedule({ ...schedule, accountId: e.target.value }) }, h('option', { value: '' }, '请选择抖音账号'), ...accounts.map(a => h('option', { key: a.id, value: a.id }, a.name)))), !accounts.length && h('p', { className: 'xhs-meta' }, '请先在账号管理中添加抖音账号。'), schedule.mode === 'schedule' && h('label', { className: 'xhs-field' }, '发布时间', h('input', { type: 'datetime-local', required: true, disabled: !!busy, value: schedule.at, onChange: e => setSchedule({ ...schedule, at: e.target.value }) })), schedule.mode === 'schedule' && h('p', { className: 'xhs-meta' }, '定时任务由本机执行，请保持 Harness 运行。'), h('div', { className: 'xhs-actions' }, button('取消', () => setSchedule(null)), h('button', { className: 'xhs-button primary', type: 'submit', disabled: !!busy || !snapshot.writable || !schedule.accountId || (schedule.mode === 'schedule' && !schedule.at) }, busy ? '处理中…' : schedule.mode === 'schedule' ? '保存定时任务' : '确认发布'))),
        editor && h('form', { className: 'xhs-form', onSubmit: save }, h('h3', null, editor.kind === 'account' ? (accounts.some(item => item.id === editor.data.id) ? '编辑抖音账号' : '添加抖音账号') : (posts.some(item => item.id === editor.data.id) ? '编辑抖音草稿' : '新建抖音草稿')), editor.kind === 'account' ? field('账号名称', 'name') : h(React.Fragment, null,
          h('label', { className: 'xhs-field' }, '抖音账号', h('select', { value: editor.data.accountId, disabled: !!busy, onChange: e => change('accountId', e.target.value) }, h('option', { value: '' }, '请选择账号'), ...accounts.map(a => h('option', { key: a.id, value: a.id }, a.name)))),
          h('label', { className: 'xhs-field' }, '内容类型', h('select', { value: editor.data.kind, disabled: !!busy, onChange: e => change('kind', e.target.value) }, h('option', { value: 'image' }, '图文'), h('option', { value: 'video' }, '视频'))), field('标题', 'title'), field('正文和话题', 'body', true), h('label', { className: 'xhs-field' }, '选择图片或视频', h('input', { type: 'file', multiple: editor.data.kind === 'image', accept: editor.data.kind === 'image' ? 'image/png,image/jpeg,image/webp' : 'video/mp4,video/quicktime', disabled: !!busy, onChange: addFiles })), h('div', { className: 'xhs-list' }, ...(editor.data.mediaPaths || '').split('\n').filter(Boolean).map((file, index, all) => h('div', { className: 'xhs-row', key: `${file}-${index}` }, h('span', null, file.split(/[\\/]/).pop().replace(/^[0-9a-f-]{36}-/i, '')), button('移除', () => change('mediaPaths', all.filter((_, i) => i !== index).join('\n')))))), editor.data.imageAttachment && h('p', { className: 'xhs-meta' }, '已关联对话生成的图片附件。'), h('p', { className: 'xhs-meta' }, '图文支持多张图片；视频请选择一个 MP4 或 MOV 文件。')),
          h('div', { className: 'xhs-actions' }, button('取消', () => setEditor(null)), h('button', { className: 'xhs-button primary', type: 'submit', disabled: !!busy }, '保存'))),
        error && h('p', { className: 'xhs-error', role: 'alert' }, error), message && h('p', { className: 'xhs-notice', role: 'status' }, message))
    }

    function PlatformWorkspace({ form, initialPlatform = 'xiaohongshu', initialTab = 'posts', initialCreate = false, initialProfile = false, targetId = '', managed = false, onPendingChange }) {
      const snapshot = React.useSyncExternalStore(form.subscribe.bind(form), form.getSnapshot.bind(form), form.getSnapshot.bind(form))
      const [tab, setTab] = React.useState(initialTab)
      const [platform, setPlatform] = React.useState(initialPlatform)
      const [visitedDouyin, setVisitedDouyin] = React.useState(initialPlatform === 'douyin')
      const [platformBusy, setPlatformBusy] = React.useState(false)
      const [editor, setEditor] = React.useState(() => initialCreate && initialPlatform === 'xiaohongshu' ? { kind: initialTab === 'accounts' ? 'account' : 'post', revision: snapshot.revision, data: initialTab === 'accounts' ? { id: newId(), name: '', handle: '' } : { id: newId(), accountId: '', title: '', body: '', media: '', imageUrl: '', imageAttachment: '', updatedAt: '' } } : null)
      const [error, setError] = React.useState('')
      const [notice, setNotice] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const [configuring, setConfiguring] = React.useState(false)
      const [schedule, setSchedule] = React.useState(null)
      const [loginQr, setLoginQr] = React.useState(null)
      const [imagePreview, setImagePreview] = React.useState('')
      const [selectedAccount, setSelectedAccount] = React.useState(() => initialProfile && initialPlatform === 'xiaohongshu' && initialTab === 'accounts' && (snapshot.value?.accounts || []).some(item => item.id === targetId) ? targetId : null)
      const [profile, setProfile] = React.useState(null)
      const [profileRefresh, setProfileRefresh] = React.useState(0)
      const value = snapshot.value || {}
      const accounts = value.accounts || []
      const posts = value.posts || []
      const visibleAccounts = accounts.filter(item => !targetId || item.id === targetId)
      const visiblePosts = posts.filter(item => !targetId || item.id === targetId)
      React.useEffect(() => { if (initialPlatform !== 'douyin') onPendingChange?.({ dirty: !!editor || !!schedule, busy }) }, [editor, schedule, busy])
      React.useEffect(() => {
        if (!loginQr?.accountId) return
        let disposed = false; let pending = false
        const timer = setInterval(async () => {
          if (pending) return
          pending = true
          try {
            const result = await request({ action: 'status', accountId: loginQr.accountId })
            if (!disposed && result.loggedIn) { setLoginQr(null); setNotice('扫码登录成功。'); setError('') }
          } catch (err) { if (!disposed) { setError(err.message || '登录状态检查失败。'); clearInterval(timer) } }
          finally { pending = false }
        }, 10000)
        return () => { disposed = true; clearInterval(timer) }
      }, [loginQr?.accountId])
      React.useEffect(() => {
        let disposed = false
        setImagePreview('')
        if (editor?.kind === 'post' && editor.data.imageAttachment) request({ action: 'preview', postId: editor.data.id }).then(result => { if (!disposed) setImagePreview(result.image) }, () => {})
        return () => { disposed = true }
      }, [editor?.data?.id, editor?.data?.imageAttachment])
      React.useEffect(() => {
        if (!selectedAccount) return
        let disposed = false
        setProfile(old => old?.accountId === selectedAccount && old.data ? { ...old, status: 'refreshing', error: '' } : { accountId: selectedAccount, status: 'loading' })
        request({ action: 'profile', accountId: selectedAccount }).then(
          result => { if (!disposed) setProfile({ accountId: selectedAccount, status: 'ready', data: result.profile }) },
          err => { if (!disposed) setProfile(old => ({ accountId: selectedAccount, status: 'error', data: old?.accountId === selectedAccount ? old.data : null, error: err.message || '读取主页失败。' })) },
        )
        return () => { disposed = true }
      }, [selectedAccount, profileRefresh])
      const accountName = id => accounts.find(account => account.id === id)?.name || '未选择账号'
      const safeImage = value => {
        try {
          const url = new URL(value)
          return url.protocol === 'https:' && !url.username && !url.password && /(^|\.)(xiaohongshu\.com|xhscdn\.com|xhscdn\.net)$/.test(url.hostname) ? url.href : ''
        } catch { return '' }
      }
      const profileData = profile?.accountId === selectedAccount ? profile.data : null
      const basicInfo = profileData?.userBasicInfo || {}
      const profileFeeds = Array.isArray(profileData?.feeds) ? profileData.feeds : []
      const open = (kind, item) => {
        setError(''); setNotice('')
        setEditor({ kind, revision: snapshot.revision, data: item ? { ...item } : kind === 'account' ? { id: newId(), name: '', handle: '' } : { id: newId(), accountId: '', title: '', body: '', media: '', imageUrl: '', imageAttachment: '', updatedAt: '' } })
      }
      const change = (key, next) => setEditor(current => ({ ...current, data: { ...current.data, ...(key === 'imageUrl' && next !== current.data.imageUrl ? { imageAttachment: '' } : {}), [key]: next } }))
      const save = async event => {
        event.preventDefault()
        if (busy || !editor) return
        setError('')
        const key = editor.kind === 'account' ? 'accounts' : 'posts'
        const data = { ...editor.data }
        if (editor.kind === 'account') {
          data.name = data.name.trim(); data.handle = data.handle.trim()
          if (!data.name) { setError('请填写账号名称。'); return }
        } else {
          data.title = data.title.trim()
          if (!data.title && !data.body.trim()) { setError('请填写标题或正文。'); return }
          if (data.accountId && !accounts.some(account => account.id === data.accountId)) { setError('所选账号已不存在，请重新选择。'); return }
          const previous = posts.find(post => post.id === data.id)
          if (previous && previous.imageUrl !== data.imageUrl) data.imageAttachment = ''
          data.updatedAt = new Date().toISOString()
        }
        const list = value[key] || []
        const index = list.findIndex(item => item.id === data.id)
        const updated = [...list]
        if (index < 0) updated.push(data); else updated[index] = data
        setBusy(true)
        try {
          const ok = await form.mutate([{ op: 'set', path: [key], value: updated }], editor.revision)
          if (!ok) throw new Error('保存失败，数据可能已在其他页面更改。请复制当前内容后重新打开编辑。')
          setEditor(null); setNotice(editor.kind === 'account' ? '账号标签已保存。' : '草稿已保存。')
        } catch (err) { setError(err.message || '保存失败，请重试。') } finally { setBusy(false) }
      }
      const remove = async (kind, item) => {
        if (busy) return
        if (kind === 'account' ? !confirmAccountDeletion(item) : !window.confirm(`确定删除草稿「${item.title || '无标题'}」吗？此操作无法撤销。`)) return
        setBusy(true); setError(''); setNotice('')
        try {
          if (kind === 'account') { await removePublishingAccount(form, 'xiaohongshu', item.id); setQr(null) }
          else if (!await form.mutate([{ op: 'set', path: ['posts'], value: posts.filter(post => post.id !== item.id) }], snapshot.revision)) throw new Error('删除失败，数据可能已在其他页面更改，请重试。')
          setNotice(kind === 'account' ? '账号标签已删除。' : '草稿已删除。')
        } catch (err) { setError(err.message || '删除失败，请重试。') } finally { setBusy(false) }
      }
      const copy = async (key, label) => {
        const text = editor.data[key]
        if (!text.trim()) { setError(`请先填写${label}。`); return }
        try { await navigator.clipboard.writeText(text); setError(''); setNotice(`${label}已复制，请粘贴到创作中心。`) }
        catch { setError(`复制失败，请手动选择并复制${label}。`) }
      }
      const action = async input => {
        if (busy) return
        setBusy(true); setError(''); setNotice(''); setConfiguring(input.action === 'login')
        try { const result = await request(input); setNotice(result.message || '操作完成。'); if (input.action === 'schedule' || input.action === 'publish') setSchedule(null); if (input.action === 'login') setLoginQr(result.qrImage ? { accountId: input.accountId, image: result.qrImage } : null); if ((input.action === 'status' && result.loggedIn) || input.action === 'forget') setLoginQr(null) }
        catch (err) { setError(err.message || '操作失败，请重试。') } finally { setConfiguring(false); setBusy(false) }
      }
      const button = (label, onClick, primary = false) => h('button', { type: 'button', className: primary ? 'xhs-button primary' : 'xhs-button', disabled: busy || !snapshot.writable, onClick }, label)
      const field = (label, key, options = {}) => h('label', { className: 'xhs-field' }, label, h(options.multiline ? 'textarea' : 'input', { value: editor.data[key] || '', ...(options.required ? { required: true } : {}), ...(options.placeholder ? { placeholder: options.placeholder } : {}), onChange: event => change(key, event.target.value) }))
      return h('div', { className: 'xhs-workspace' },
        h('style', null, `.xhs-workspace{max-width:760px;padding:24px;color:var(--dsw-alias-label-primary,inherit);font:var(--dsw-font-s-14,14px/1.6 sans-serif)}.xhs-workspace *{box-sizing:border-box}.xhs-workspace h2,.xhs-workspace h3,.xhs-workspace p{margin:0}.xhs-workspace h2{font-size:24px;line-height:32px}.xhs-sub,.xhs-meta{color:var(--dsw-alias-label-secondary,#6b7280)}.xhs-sub{margin-top:6px!important}.xhs-tabs{display:flex;gap:6px;margin:22px 0 18px;border-bottom:1px solid var(--dsw-alias-border-l3,#e4e4e7)}.xhs-tab{border:0;border-bottom:2px solid transparent;background:none;color:inherit;padding:9px 14px;cursor:pointer;font:inherit}.xhs-tab.active{border-color:#df3b46;color:#c62d39;font-weight:600}.xhs-head,.xhs-row,.xhs-actions{display:flex;align-items:center;justify-content:space-between;gap:12px}.xhs-head{margin:16px 0}.xhs-head h3{font-size:17px}.xhs-list{display:grid;gap:9px}.xhs-row{padding:15px 16px;border:1px solid var(--dsw-alias-settings-card-stroke,#e4e4e7);border-radius:12px}.xhs-row-main{min-width:0}.xhs-row strong{display:block;overflow-wrap:anywhere}.xhs-meta{font-size:12px;margin-top:4px!important}.xhs-actions{justify-content:flex-end;flex-wrap:wrap;flex-shrink:0}.xhs-button,.xhs-link{font:inherit;color:inherit;text-decoration:none;background:transparent;border:1px solid var(--dsw-alias-border-l3,#ddd);border-radius:8px;padding:7px 12px;cursor:pointer}.xhs-button.primary,.xhs-link.primary{color:#fff;background:#dc3545;border-color:#dc3545}.xhs-button:disabled{opacity:.5;cursor:not-allowed}.xhs-empty,.xhs-hint{padding:18px;border:1px dashed var(--dsw-alias-border-l3,#ddd);border-radius:12px;color:var(--dsw-alias-label-secondary,#6b7280)}.xhs-form{display:grid;gap:15px;margin-top:20px}.xhs-field{display:grid;gap:5px;font-weight:600}.xhs-field input,.xhs-field textarea,.xhs-field select{width:100%;font:inherit;font-weight:400;color:inherit;background:var(--dsw-alias-bg-layer-1,transparent);border:1px solid var(--dsw-alias-border-l3,#d4d4d8);border-radius:8px;padding:9px}.xhs-field textarea{min-height:150px;resize:vertical}.xhs-form .xhs-field:last-of-type textarea{min-height:80px}.xhs-hint{border-style:solid;font-size:13px}.xhs-error{color:var(--dsw-alias-label-danger,#c33);margin:12px 0!important;white-space:pre-wrap}.xhs-notice{margin:12px 0!important;color:var(--dsw-alias-label-secondary,#6b7280)}@media(max-width:560px){.xhs-workspace{padding:16px}.xhs-row{align-items:flex-start;flex-direction:column}.xhs-actions{justify-content:flex-start}.xhs-head{align-items:flex-start}}`),
        h('style', null, `.xhs-account-open{display:block;padding:0;border:0;background:none;color:inherit;font:inherit;font-weight:600;text-align:left;cursor:pointer}.xhs-account-open:hover,.xhs-note-title:hover{text-decoration:underline}.xhs-profile-nav{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:20px 0}.xhs-back{border:0;padding:6px 0;background:none;color:inherit;font:inherit;cursor:pointer}.xhs-profile-header{display:flex;align-items:center;gap:16px;margin:24px 0 18px}.xhs-avatar{width:64px;height:64px;border-radius:50%;object-fit:cover;background:var(--dsw-alias-bg-layer-2,#eee)}.xhs-avatar-fallback{display:grid;place-items:center;font-size:24px;font-weight:600}.xhs-bio{margin-top:6px!important;color:var(--dsw-alias-label-secondary,#6b7280);white-space:pre-wrap;overflow-wrap:anywhere}.xhs-stats{display:flex;flex-wrap:wrap;gap:28px;padding:16px 0;border-block:1px solid var(--dsw-alias-border-l3,#e4e4e7)}.xhs-stats strong,.xhs-stats span{display:block}.xhs-stats span{font-size:12px;color:var(--dsw-alias-label-secondary,#6b7280)}.xhs-profile-notes-head{margin:22px 0 12px}.xhs-note-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}.xhs-note{border:1px solid var(--dsw-alias-border-l3,#e4e4e7);border-radius:10px;overflow:hidden;min-width:0}.xhs-note-cover{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;background:var(--dsw-alias-bg-layer-2,#eee)}.xhs-note-content{padding:10px 12px}.xhs-note-title{font-weight:600;color:inherit;text-decoration:none;overflow-wrap:anywhere}.xhs-note-stats{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;color:var(--dsw-alias-label-secondary,#6b7280);font-size:12px}.xhs-profile-error{padding:16px;border:1px solid var(--dsw-alias-border-l3,#ddd);border-radius:10px}.xhs-profile-error p{margin-top:6px!important;overflow-wrap:anywhere}`),
        h('style', null, `.xhs-qr{margin:16px 0;padding:18px;border:1px solid var(--dsw-alias-border-l3,#ddd);border-radius:12px;display:flex;align-items:center;gap:18px;flex-wrap:wrap}.xhs-qr img{width:160px;height:160px;object-fit:contain;background:#fff;border-radius:8px}.xhs-qr-info{display:grid;gap:8px}.xhs-qr-info .xhs-actions{justify-content:flex-start}.xhs-environment{display:grid;gap:8px;margin:16px 0;color:var(--dsw-alias-label-secondary,#6b7280);font-size:13px}.xhs-environment progress{width:min(100%,360px);height:8px;accent-color:#dc3545}`),
        h('style', null, `.xhs-draft-detail{align-items:flex-start;flex-direction:column;margin-top:20px}.xhs-draft-detail .xhs-row-main{width:100%}.xhs-draft-detail .xhs-actions{align-self:flex-end}.xhs-draft-body{margin:16px 0 4px!important;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.7}`),
        h('h2', null, managed && targetId && initialTab === 'posts' ? '草稿详情' : '创作工作台'),
        h('p', { className: 'xhs-sub' }, managed && targetId && initialTab === 'posts' ? `${initialPlatform === 'douyin' ? '抖音' : '小红书'} · 定时发布需要保持 Harness 运行。` : '生成图文，管理账号、草稿和发布计划。'),
        h('style', null, `.xhs-platform{display:flex;align-items:center;gap:12px;margin-top:24px}.xhs-platform label{color:var(--dsw-alias-label-secondary,#6b7280);font-size:13px}.xhs-platform select{min-width:150px;padding:8px 30px 8px 12px;border:1px solid var(--dsw-alias-border-l3,#d4d4d8);border-radius:8px;background:var(--dsw-alias-bg-layer-1,transparent);color:inherit;font:inherit;cursor:pointer}.xhs-platform select:disabled{opacity:.5;cursor:not-allowed}.xhs-platform select:focus-visible{outline:2px solid var(--dsw-alias-brand-text,#4263d9);outline-offset:2px}`),
        !managed && h('div', { className: 'xhs-platform' }, h('label', { htmlFor: 'creator-platform' }, '媒体平台'), h('select', { id: 'creator-platform', value: platform, disabled: platformBusy, onChange: event => { const next = event.target.value; if (next === 'douyin') setVisitedDouyin(true); setPlatform(next) } }, h('option', { value: 'xiaohongshu' }, '小红书'), h('option', { value: 'douyin' }, '抖音'))),
        visitedDouyin && h('div', { hidden: platform !== 'douyin' }, h(DouyinWorkspace, { form, onUploadBusy: setPlatformBusy, initialTab, initialCreate: initialCreate && initialPlatform === 'douyin', initialProfile, targetId, managed, onPendingChange })),
        snapshot.status !== 'ready' ? h('p', { className: 'xhs-notice' }, snapshot.status === 'loading' ? '正在加载…' : '配置暂不可用。') : null,
        snapshot.status === 'ready' && !snapshot.writable ? h('p', { className: 'xhs-notice' }, '当前配置为只读。') : null,
        platform === 'xiaohongshu' && snapshot.status === 'ready' && !editor && h(React.Fragment, null,
          !managed && h('div', { className: 'xhs-tabs' }, ...[['posts', '帖子草稿'], ['accounts', '账号管理']].map(([key, label]) => h('button', { key, type: 'button', className: `xhs-tab ${tab === key ? 'active' : ''}`, 'aria-current': tab === key ? 'page' : undefined, onClick: () => { setTab(key); setSelectedAccount(null); setError(''); setNotice('') } }, label))),
          !selectedAccount && !(managed && targetId && tab === 'posts') && h('div', { className: 'xhs-head' }, h('div', null, h('h3', null, tab === 'posts' ? '帖子草稿' : '账号管理'), h('p', { className: 'xhs-meta' }, tab === 'posts' ? '定时发布需要保持 Harness 运行。' : '每个账号使用独立的本地浏览器会话。')), button(tab === 'posts' ? '新建草稿' : '添加账号', () => open(tab === 'posts' ? 'post' : 'account'), true)),
          !selectedAccount && ((tab === 'posts' ? visiblePosts : visibleAccounts).length ? h('div', { className: 'xhs-list' }, ...(tab === 'posts' ? [...visiblePosts].sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || '')) : visibleAccounts).map(item => h('article', { className: `xhs-row${managed && targetId && tab === 'posts' ? ' xhs-draft-detail' : ''}`, key: item.id },
            h('div', { className: 'xhs-row-main' }, tab === 'posts' ? h('strong', null, item.title || '无标题草稿') : h('button', { type: 'button', className: 'xhs-account-open', onClick: () => { setError(''); setNotice(''); setSelectedAccount(item.id) }, 'aria-label': `查看 ${item.name} 的账号详情` }, item.name), h('p', { className: 'xhs-meta' }, tab === 'posts' ? `${accountName(item.accountId)} · ${{ draft: '草稿', scheduled: '已定时', publishing: '发布中或结果待确认', published: '已发布', failed: '发布失败', unknown: '结果待确认' }[item.status || 'draft'] || '草稿'}${item.scheduledAt ? ` · ${new Date(item.scheduledAt).toLocaleString()}` : ''}` : item.handle ? `账号标识：${item.handle}` : '登录后可用于发布'), managed && targetId && tab === 'posts' && h('p', { className: 'xhs-draft-body' }, item.body || '暂无正文'), item.publishError ? h('p', { className: 'xhs-meta' }, item.publishError) : null),
            h('div', { className: 'xhs-actions' }, ...(tab === 'accounts' ? [button('登录', () => action({ action: 'login', accountId: item.id })), button('检查登录', () => action({ action: 'status', accountId: item.id })), button('退出登录', () => { if (window.confirm('退出后需要重新扫码登录，确定退出？')) action({ action: 'forget', accountId: item.id }) }), button('编辑', () => open('account', item)), button('删除', () => remove('account', item))] : item.status === 'scheduled' ? [button('取消定时', () => action({ action: 'cancel', postId: item.id }))] : ['publishing', 'unknown'].includes(item.status) ? [button('已确认发布', () => { if (window.confirm('请先在创作中心确认笔记已经发布，确定标记为已发布？')) action({ action: 'confirm', postId: item.id }) }), button('确认未发布并恢复草稿', () => { if (window.confirm('请先到创作中心检查该笔记确实未发布，确认后恢复草稿？')) action({ action: 'reset', postId: item.id }) })] : item.status === 'published' ? [button('删除记录', () => remove('post', item))] : [button('编辑', () => open('post', item)), button('定时发布', () => setSchedule({ id: item.id, mode: 'schedule', at: '', accountId: accounts.some(a => a.id === item.accountId) ? item.accountId : accounts.length === 1 ? accounts[0].id : '' })), button('立即发布', () => setSchedule({ id: item.id, mode: 'publish', at: '', accountId: accounts.some(a => a.id === item.accountId) ? item.accountId : accounts.length === 1 ? accounts[0].id : '' })), button('删除', () => remove('post', item))]))))) : h('div', { className: 'xhs-empty' }, targetId ? '该记录已不存在。' : tab === 'posts' ? '还没有草稿。新建一篇，开始整理内容。' : '还没有账号。添加后可登录创作中心。'))),
        platform === 'xiaohongshu' && snapshot.status === 'ready' && !editor && tab === 'accounts' && selectedAccount && h('section', { className: 'xhs-profile', 'aria-label': '账号详情' },
          h('div', { className: 'xhs-profile-nav', ...(managed ? { style: { justifyContent: 'flex-end' } } : {}) },
            !managed && h('button', { type: 'button', className: 'xhs-back', onClick: () => { setSelectedAccount(null); setProfile(null) } }, '← 返回账号管理'),
            h('button', { type: 'button', className: 'xhs-button', disabled: !profile || profile.accountId !== selectedAccount || profile.status === 'loading' || profile.status === 'refreshing', onClick: () => setProfileRefresh(n => n + 1) }, profile?.status === 'refreshing' ? '刷新中…' : '刷新数据')),
          (!profile || profile.accountId !== selectedAccount || profile.status === 'loading') && h(ProfileLoading, { platform: 'xiaohongshu' }),
          profile?.accountId === selectedAccount && profile.status === 'error' && h('div', { className: 'xhs-profile-error', role: 'alert' },
            h('strong', null, '无法读取账号主页'), h('p', null, profile.error), h('p', { className: 'xhs-meta' }, '请检查该账号是否已登录，然后重试。')),
          profileData && h(React.Fragment, null,
            h('div', { className: 'xhs-profile-header' },
              safeImage(basicInfo.images || basicInfo.imageb) ? h('img', { className: 'xhs-avatar', src: safeImage(basicInfo.images || basicInfo.imageb), alt: '', referrerPolicy: 'no-referrer' }) : h('div', { className: 'xhs-avatar xhs-avatar-fallback', 'aria-hidden': true }, (basicInfo.nickname || accountName(selectedAccount)).slice(0, 1)),
              h('div', null, h('h3', null, basicInfo.nickname || accountName(selectedAccount)), h('p', { className: 'xhs-meta' }, basicInfo.redId ? `小红书号：${basicInfo.redId}` : `账号标签：${accountName(selectedAccount)}`), basicInfo.desc && h('p', { className: 'xhs-bio' }, basicInfo.desc))),
            Array.isArray(profileData.interactions) && profileData.interactions.length > 0 && h('div', { className: 'xhs-stats' }, ...profileData.interactions.map((stat, index) => h('div', { key: `${stat.type || stat.name || 'stat'}-${index}` }, h('strong', null, stat.count || '—'), h('span', null, stat.name || ({ follows: '关注', fans: '粉丝', interaction: '获赞与收藏' }[stat.type] || '互动'))))),
            h('div', { className: 'xhs-profile-notes-head' }, h('h3', null, '已发布笔记'), h('p', { className: 'xhs-meta' }, '显示主页当前返回的笔记')),
            profileFeeds.length ? h('div', { className: 'xhs-note-grid' }, ...profileFeeds.map((feed, index) => {
              const card = feed.noteCard || {}; const cover = card.cover || {}; const image = [cover.urlDefault, cover.urlPre, cover.url, ...(Array.isArray(cover.infoList) ? cover.infoList.map(item => item.url) : [])].map(safeImage).find(Boolean)
              const interaction = card.interactInfo || {}
              const noteUrl = feed.id && feed.xsecToken ? `https://www.xiaohongshu.com/explore/${encodeURIComponent(feed.id)}?xsec_token=${encodeURIComponent(feed.xsecToken)}&xsec_source=pc_user` : ''
              return h('article', { className: 'xhs-note', key: `${feed.id || 'note'}-${index}` },
                image ? h('img', { className: 'xhs-note-cover', src: image, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' }) : null,
                h('div', { className: 'xhs-note-content' }, noteUrl ? h('a', { href: noteUrl, target: '_blank', rel: 'noopener noreferrer', className: 'xhs-note-title' }, card.displayTitle || '无标题笔记') : h('strong', null, card.displayTitle || '无标题笔记'),
                  h('div', { className: 'xhs-note-stats' }, h('span', null, `赞 ${interaction.likedCount || '—'}`), interaction.commentCount ? h('span', null, `评论 ${interaction.commentCount}`) : null, interaction.collectedCount ? h('span', null, `收藏 ${interaction.collectedCount}`) : null)))
            })) : h('div', { className: 'xhs-empty' }, '主页当前没有返回已发布笔记。'))),
        platform === 'xiaohongshu' && snapshot.status === 'ready' && !editor && tab === 'accounts' && !selectedAccount && loginQr && h('section', { className: 'xhs-qr', 'aria-label': '扫码登录' },
          h('img', { src: loginQr.image, alt: '小红书登录二维码' }), h('div', { className: 'xhs-qr-info' }, h('strong', null, `登录 ${accountName(loginQr.accountId)}`), h('p', { className: 'xhs-meta' }, '请使用小红书 App 扫码并确认。登录成功后会自动更新。'), h('div', { className: 'xhs-actions' }, button('刷新二维码', () => action({ action: 'login', accountId: loginQr.accountId })), button('关闭', () => setLoginQr(null))))),
        platform === 'xiaohongshu' && snapshot.status === 'ready' && !editor && schedule && h('form', { className: 'xhs-form', onSubmit: event => { event.preventDefault(); if (!schedule.accountId || (schedule.mode === 'schedule' && (!schedule.at || !Number.isFinite(Date.parse(schedule.at)) || Date.parse(schedule.at) <= Date.now()))) { setError('请选择账号和未来的发布时间。'); return }; action({ action: schedule.mode === 'schedule' ? 'schedule' : 'publish', postId: schedule.id, accountId: schedule.accountId, ...(schedule.mode === 'schedule' ? { scheduledAt: new Date(schedule.at).toISOString() } : {}) }) } },
          h('h3', null, schedule.mode === 'schedule' ? '设置定时发布' : '确认发布'), h('label', { className: 'xhs-field' }, '发布账号', h('select', { value: schedule.accountId, required: true, disabled: busy, onChange: event => setSchedule({ ...schedule, accountId: event.target.value }) }, h('option', { value: '' }, '请选择小红书账号'), ...accounts.map(account => h('option', { key: account.id, value: account.id }, account.name)))), !accounts.length && h('p', { className: 'xhs-meta' }, '请先在账号管理中添加小红书账号。'),
          schedule.mode === 'schedule' && h('label', { className: 'xhs-field' }, '发布时间', h('input', { type: 'datetime-local', required: true, disabled: busy, value: schedule.at, onChange: event => setSchedule({ ...schedule, at: event.target.value }) })),
          h('div', { className: 'xhs-actions' }, button('取消', () => setSchedule(null)), h('button', { className: 'xhs-button primary', type: 'submit', disabled: busy || !snapshot.writable || !schedule.accountId || (schedule.mode === 'schedule' && !schedule.at) }, busy ? '处理中…' : schedule.mode === 'schedule' ? '保存定时任务' : '确认发布'))),
        platform === 'xiaohongshu' && error && h('p', { className: 'xhs-error', role: 'alert' }, error),
        platform === 'xiaohongshu' && configuring && h('div', { className: 'xhs-environment', role: 'status' }, h('span', null, '正在配置环境'), h('progress', { 'aria-label': '正在配置环境' })),
        platform === 'xiaohongshu' && notice && h('p', { className: 'xhs-notice', role: 'status' }, notice),
        platform === 'xiaohongshu' && snapshot.status === 'ready' && editor && h('form', { className: 'xhs-form', onSubmit: save },
          h('h3', null, editor.kind === 'account' ? (accounts.some(item => item.id === editor.data.id) ? '编辑小红书账号' : '添加小红书账号') : (posts.some(item => item.id === editor.data.id) ? '编辑小红书草稿' : '新建小红书草稿')),
          editor.kind === 'account' ? h(React.Fragment, null, field('账号名称', 'name', { required: true, placeholder: '例如：品牌主账号' }), field('账号标识（可选）', 'handle', { placeholder: '用于识别，例如小红书号' }), h('p', { className: 'xhs-hint' }, '保存后点击“登录”，使用小红书 App 扫码。')) : h(React.Fragment, null,
            h('label', { className: 'xhs-field' }, '账号标签', h('select', { value: editor.data.accountId, onChange: event => change('accountId', event.target.value) }, h('option', { value: '' }, '暂不选择'), ...accounts.map(account => h('option', { key: account.id, value: account.id }, account.name)))),
            field('标题', 'title', { placeholder: '写下标题' }), field('正文', 'body', { multiline: true, placeholder: '写下你的笔记内容' }), field('图片地址（可选）', 'imageUrl', { placeholder: '生成图片后自动填入，或粘贴图片地址' }),
            imagePreview || (editor.data.imageUrl && /^https?:\/\//i.test(editor.data.imageUrl)) ? h('img', { src: imagePreview || editor.data.imageUrl, alt: '草稿图片', style: { maxWidth: '100%', maxHeight: 300, objectFit: 'contain', borderRadius: 8 } }) : null,
            editor.data.imageAttachment ? h('p', { className: 'xhs-meta' }, '已关联 Harness 图片附件。') : null,
            field('素材备注（可选）', 'media', { multiline: true, placeholder: '记录需要上传的图片或视频' }),
            h('div', { className: 'xhs-hint' }, '保存后可选择立即发布或定时发布。请确认所选账号和内容。', h('div', { className: 'xhs-actions', style: { justifyContent: 'flex-start', marginTop: 12 } }, button('复制标题', () => copy('title', '标题')), button('复制正文', () => copy('body', '正文')), h('a', { className: 'xhs-link', href: creatorUrl, target: '_blank', rel: 'noopener noreferrer' }, '打开创作中心 ↗')))),
          h('div', { className: 'xhs-actions' }, button('取消', () => { setEditor(null); setError(''); setNotice('') }), h('button', { className: 'xhs-button primary', type: 'submit', disabled: busy || !snapshot.writable }, busy ? '保存中…' : '保存'))))
    }
    function Workspace({ form, onHome, mode }) {
      const snapshot = React.useSyncExternalStore(form.subscribe.bind(form), form.getSnapshot.bind(form), form.getSnapshot.bind(form))
      const [tab, setTab] = React.useState(mode === 'accounts' ? 'accounts' : 'posts')
      const [filter, setFilter] = React.useState('all')
      const [choosing, setChoosing] = React.useState(false)
      const chooserRef = React.useRef(null)
      const [selection, setSelection] = React.useState(null)
      const [detailOpen, setDetailOpen] = React.useState(false)
      const [pending, setPending] = React.useState({ dirty: false, busy: false })
      const [message, setMessage] = React.useState('')
      const [deleting, setDeleting] = React.useState('')
      const [accountStates, setAccountStates] = React.useState({})
      const [statusRefresh, setStatusRefresh] = React.useState(0)
      const [accountEditor, setAccountEditor] = React.useState(null)
      const accountEditorRef = React.useRef(null)
      const [managedAccount, setManagedAccount] = React.useState('')
      const [accountBusy, setAccountBusy] = React.useState({})
      const accountLocks = React.useRef(new Set())
      const [loginSessions, setLoginSessions] = React.useState({})
      const loginRef = React.useRef({})
      const polling = React.useRef(new Set())
      const updateLogin = (key, next) => {
        const updated = { ...loginRef.current }
        if (next) updated[key] = next; else delete updated[key]
        loginRef.current = updated; setLoginSessions(updated)
      }
      React.useEffect(() => { if (choosing && chooserRef.current && !chooserRef.current.open) chooserRef.current.showModal() }, [choosing])
      React.useEffect(() => { if (accountEditor && accountEditorRef.current && !accountEditorRef.current.open) accountEditorRef.current.showModal() }, [!!accountEditor])
      const value = snapshot.value || {}
      const accountKey = JSON.stringify([...(value.accounts || []).map(item => ['xiaohongshu', item.id]), ...(value.douyinAccounts || []).map(item => ['douyin', item.id])])
      React.useEffect(() => {
        if (tab !== 'accounts' || detailOpen || snapshot.status !== 'ready') return
        let disposed = false; let running = false
        const accounts = JSON.parse(accountKey)
        const check = async () => {
          if (running) return
          running = true
          try {
            let next = 0
            const worker = async () => { while (!disposed && next < accounts.length) {
              const [platform, id] = accounts[next++]
              const key = `${platform}:${id}`
              if (loginRef.current[key] || accountLocks.current.has(key)) continue
              setAccountStates(old => ({ ...old, [key]: { state: 'checking' } }))
              try {
                const result = await request({ action: platform === 'douyin' ? 'accountStatusDouyin' : 'accountStatusXiaohongshu', accountId: id })
                if (!disposed && !loginRef.current[key] && !accountLocks.current.has(key)) setAccountStates(old => ({ ...old, [key]: { state: ['online', 'offline'].includes(result.authState) ? result.authState : 'unknown', message: result.message } }))
              } catch { if (!disposed && !loginRef.current[key] && !accountLocks.current.has(key)) setAccountStates(old => ({ ...old, [key]: { state: 'unknown', message: '状态检查失败，请稍后重试。' } })) }
            } }
            await Promise.all(Array.from({ length: Math.min(2, accounts.length) }, worker))
          } finally { running = false }
        }
        check()
        const timer = setInterval(check, 5 * 60 * 1000)
        return () => { disposed = true; clearInterval(timer) }
      }, [tab, detailOpen, snapshot.status, accountKey, statusRefresh])
      React.useEffect(() => {
        let disposed = false
        const check = async () => {
          await Promise.all(Object.entries(loginRef.current).map(async ([key, session]) => {
            if (session.phase !== 'waiting' || polling.current.has(key) || accountLocks.current.has(key)) return
            polling.current.add(key)
            try {
              const result = await request({ action: session.platform === 'douyin' ? 'douyinStatus' : 'status', accountId: session.id })
              if (disposed || loginRef.current[key] !== session) return
              if (result.loggedIn || result.loginClosed || result.loginComplete) {
                updateLogin(key, { ...session, phase: result.loggedIn ? 'done' : 'error', image: '', message: result.message || (result.loggedIn ? '登录成功。' : '登录尚未完成，请重试。') })
                setAccountStates(old => ({ ...old, [key]: { state: result.loggedIn ? 'online' : 'unknown', message: result.message } }))
              }
            } catch (error) {
              if (!disposed && loginRef.current[key] === session) updateLogin(key, { ...session, phase: 'error', message: error.message || '登录状态检查失败，请重试。' })
            } finally { polling.current.delete(key) }
          }))
        }
        const timer = setInterval(check, 10000)
        return () => { disposed = true; clearInterval(timer) }
      }, [])
      const all = tab === 'posts'
        ? [...(value.posts || []).map(item => ({ platform: 'xiaohongshu', item })), ...(value.douyinPosts || []).map(item => ({ platform: 'douyin', item }))].sort((a, b) => (b.item.updatedAt || '').localeCompare(a.item.updatedAt || ''))
        : [...(value.accounts || []).map(item => ({ platform: 'xiaohongshu', item })), ...(value.douyinAccounts || []).map(item => ({ platform: 'douyin', item }))]
      const entries = filter === 'all' ? all : all.filter(entry => entry.platform === filter)
      const platformName = platform => platform === 'douyin' ? '抖音' : '小红书'
      const statusName = status => ({ draft: '草稿', scheduled: '已定时', failed: '失败', preparing: '准备中', publishing: '提交中', unknown: '结果待确认', published: '已发布' }[status || 'draft'] || status)
      const removeDraft = async (platform, item) => {
        if (deleting || !snapshot.writable) return
        if (selection?.tab === 'posts' && selection.platform === platform && selection.id === item.id && (pending.dirty || pending.busy)) {
          setMessage('此草稿有未保存的编辑或正在处理，请先完成或取消操作。'); return
        }
        if (!window.confirm(`确定删除草稿「${item.title || '无标题草稿'}」吗？此操作无法撤销。`)) return
        setDeleting(`${platform}:${item.id}`); setMessage('')
        try {
          await removePlatformPost(form, platform, item.id, { allowPublished: false })
          if (selection?.tab === 'posts' && selection.platform === platform && selection.id === item.id) setSelection(null)
          setMessage('草稿已删除。')
        } catch (error) { setMessage(error.message || '删除失败，请重试。') } finally { setDeleting('') }
      }
      const open = (platform, id = '', create = false, profile = false) => {
        const same = selection && !create && !selection.create && selection.platform === platform && selection.tab === tab && selection.id === id && selection.profile === profile
        if (same) { setDetailOpen(true); setChoosing(false); return }
        if (pending.busy) { setMessage('当前操作尚未完成，请稍后再切换。'); return }
        if (pending.dirty && !window.confirm('之前的编辑尚未保存，切换后将丢失这些输入。确定继续？')) return
        setPending({ dirty: false, busy: false }); setMessage(''); setChoosing(false)
        if (create && filter !== 'all' && filter !== platform) setFilter(platform)
        setSelection({ platform, tab, id, create, profile, key: newId() }); setDetailOpen(true)
      }
      const runAccount = async (platform, id, operation) => {
        const key = `${platform}:${id}`
        if (accountLocks.current.has(key) || polling.current.has(key)) { setMessage('该账号正在处理登录状态，请稍后重试。'); return }
        accountLocks.current.add(key); setAccountBusy(old => ({ ...old, [key]: true })); setMessage('')
        try {
          if (operation === 'login') {
            updateLogin(key, { platform, id, phase: 'starting', message: '正在准备登录浏览器。首次使用可能需要安装浏览器组件。' })
            const result = await request({ action: platform === 'douyin' ? 'douyinLogin' : 'login', accountId: id })
            const phase = result.loggedIn ? 'done' : result.loginComplete ? 'error' : 'waiting'
            updateLogin(key, { platform, id, phase, image: result.qrImage || '', message: result.message || (result.loggedIn ? '登录成功。' : '请完成登录。') })
            if (result.loggedIn) setAccountStates(old => ({ ...old, [key]: { state: 'online', message: result.message } }))
          } else if (operation === 'status') {
            const result = await request({ action: platform === 'douyin' ? 'douyinStatus' : 'status', accountId: id })
            setAccountStates(old => ({ ...old, [key]: { state: result.loggedIn ? 'online' : result.authState === 'offline' ? 'offline' : 'unknown', message: result.message } }))
            if (result.loggedIn) updateLogin(key, { platform, id, phase: 'done', message: result.message || '登录成功。' })
            else setMessage(result.message || '账号尚未登录。')
          } else if (operation === 'close') {
            if (platform === 'douyin' && ['waiting', 'error'].includes(loginRef.current[key]?.phase)) await request({ action: 'douyinCancelLogin', accountId: id })
            updateLogin(key, null)
            setStatusRefresh(n => n + 1)
          } else if (operation === 'logout') {
            await request({ action: platform === 'douyin' ? 'douyinForget' : 'forget', accountId: id })
            updateLogin(key, null); setAccountStates(old => ({ ...old, [key]: { state: 'offline' } })); setMessage('账号已退出。')
          } else if (operation === 'delete') {
            await removePublishingAccount(form, platform, id)
            updateLogin(key, null)
            setManagedAccount(current => current === key ? '' : current)
            setMessage('账号已删除。')
          }
        } catch (error) {
          const message = error.message || '请稍后重试。'
          if (operation === 'login') {
            updateLogin(key, { platform, id, phase: 'error', message })
            notifyError?.(platform === 'douyin' ? '抖音登录失败' : '小红书登录失败', message)
          } else {
            setMessage(message)
            notifyError?.('发布账号操作失败', message)
          }
        } finally { accountLocks.current.delete(key); setAccountBusy(old => { const next = { ...old }; delete next[key]; return next }) }
      }
      const editAccount = (platform, item) => {
        if (accountEditor?.saving) return
        if (accountEditor && !window.confirm('账号编辑尚未保存，切换后将丢失输入。确定继续？')) return
        setChoosing(false); setMessage('')
        if (filter !== 'all' && filter !== platform) setFilter(platform)
        setAccountEditor({ platform, revision: snapshot.revision, data: item ? { ...item } : { id: newId(), name: '', ...(platform === 'xiaohongshu' ? { handle: '' } : {}) }, isNew: !item, error: '' })
      }
      const saveAccount = async event => {
        event.preventDefault()
        if (!accountEditor || accountEditor.saving) return
        const name = accountEditor.data.name.trim()
        if (!name) { setAccountEditor(old => ({ ...old, error: '请填写账号名称。' })); return }
        const field = accountEditor.platform === 'douyin' ? 'douyinAccounts' : 'accounts'
        const current = form.getSnapshot(); const list = [...(current.value?.[field] || [])]
        const index = list.findIndex(item => item.id === accountEditor.data.id)
        if (!accountEditor.isNew && index < 0) { setAccountEditor(old => ({ ...old, error: '账号已不存在，请关闭后重试。' })); return }
        const data = { ...accountEditor.data, name, ...(accountEditor.platform === 'xiaohongshu' ? { handle: (accountEditor.data.handle || '').trim() } : {}) }
        if (index < 0) list.push(data); else list[index] = data
        setAccountEditor(old => ({ ...old, saving: true, error: '' }))
        try {
          if (!await form.mutate([{ op: 'set', path: [field], value: list }], accountEditor.revision)) throw new Error('保存失败，配置已发生变化，请复制内容后重试。')
          setAccountEditor(null); setMessage('账号已保存。')
        } catch (error) { setAccountEditor(old => old && ({ ...old, saving: false, error: error.message || '保存失败，请重试。' })) }
      }
      const openAccount = (platform, id, state) => {
        if (state === 'checking') { setMessage('账号状态检测中，请稍后再试。'); return }
        if (state !== 'online' && !snapshot.writable) { setMessage('当前配置为只读，无法登录账号。'); return }
        if (state === 'online') open(platform, id, false, true)
        else if (!['starting', 'waiting'].includes(loginRef.current[`${platform}:${id}`]?.phase)) runAccount(platform, id, 'login')
      }
      const accountDetails = (platform, item) => {
        const key = `${platform}:${item.id}`; const session = loginSessions[key]; const busy = !!accountBusy[key]
        const title = item.name || '未命名账号'
        return h(React.Fragment, null,
          managedAccount === key && h('section', { className: 'unified-account-panel', 'aria-label': `管理${platformName(platform)}账号 ${title}`, onClick: event => event.stopPropagation() },
            h('div', { className: 'unified-account-actions' },
              h('button', { type: 'button', className: 'unified-button', disabled: busy || !snapshot.writable, onClick: () => runAccount(platform, item.id, 'login') }, '重新登录'),
              h('button', { type: 'button', className: 'unified-button', disabled: busy, onClick: () => runAccount(platform, item.id, 'status') }, '检查登录'),
              h('button', { type: 'button', className: 'unified-button', disabled: busy || !snapshot.writable, onClick: () => { if (window.confirm(`确定退出「${title}」吗？退出后需要重新登录。`)) runAccount(platform, item.id, 'logout') } }, '退出登录'),
              h('button', { type: 'button', className: 'unified-button', disabled: busy || !snapshot.writable, onClick: () => editAccount(platform, item) }, '编辑'),
              h('button', { type: 'button', className: 'unified-button danger', disabled: busy || !snapshot.writable, onClick: () => { if (confirmAccountDeletion(item)) return runAccount(platform, item.id, 'delete') } }, '删除账号'))),
          session && h('section', { className: 'unified-account-panel unified-account-login', 'aria-label': `登录${platformName(platform)}账号 ${title}`, onClick: event => event.stopPropagation() },
            session.image && h('img', { src: session.image, alt: `${platformName(platform)}登录二维码` }),
            h('div', null, h('p', { role: session.phase === 'error' ? 'alert' : 'status' }, session.message),
              session.phase === 'starting' && h('progress', { 'aria-label': `正在配置${platformName(platform)}环境` }),
              h('div', { className: 'unified-account-actions' },
                !['done', 'starting'].includes(session.phase) && h('button', { type: 'button', className: 'unified-button', disabled: busy, onClick: () => runAccount(platform, item.id, 'login') }, session.phase === 'waiting' ? '刷新二维码' : '重试'),
                h('button', { type: 'button', className: 'unified-button', disabled: busy, onClick: () => runAccount(platform, item.id, 'close') }, '关闭')))))
      }
      return h('div', { className: 'xhs-workspace' },
        h('style', null, `
          .xhs-workspace{max-width:760px;padding:24px;color:var(--dsw-alias-label-primary,inherit);font:var(--dsw-font-s-14,14px/1.6 sans-serif)}.xhs-workspace *{box-sizing:border-box}.xhs-workspace h2,.xhs-workspace h3,.xhs-workspace p{margin:0}.xhs-workspace h2{font-size:24px;line-height:32px}.xhs-sub,.xhs-meta{color:var(--dsw-alias-label-secondary,#6b7280)}.xhs-sub{margin-top:6px!important}.xhs-meta{font-size:12px;margin-top:4px!important}.xhs-tabs{display:flex;gap:6px;margin:22px 0 18px;border-bottom:1px solid var(--dsw-alias-border-l3,#e4e4e7)}.xhs-tab{border:0;border-bottom:2px solid transparent;background:none;color:inherit;padding:9px 14px;cursor:pointer;font:inherit}.xhs-tab.active{border-color:#df3b46;color:#c62d39;font-weight:600}
          .unified-toolbar{display:flex;align-items:end;justify-content:space-between;gap:12px;margin:20px 0 16px}.unified-filter{display:grid;gap:5px;color:var(--dsw-alias-label-secondary,#6b7280);font-size:12px}.unified-filter select{min-width:150px;padding:8px 30px 8px 12px;border:1px solid var(--dsw-alias-border-l3,#d4d4d8);border-radius:8px;background:var(--dsw-alias-bg-layer-1,transparent);color:var(--dsw-alias-label-primary,inherit);font:inherit;font-size:14px;cursor:pointer}.unified-button{border:1px solid var(--dsw-alias-border-l3,#ddd);border-radius:8px;padding:7px 12px;background:transparent;color:inherit;font:inherit;cursor:pointer}.unified-button.primary{background:#dc3545;border-color:#dc3545;color:white}.unified-button:disabled{opacity:.5;cursor:not-allowed}.unified-button:hover:not(:disabled){filter:brightness(.92)}.unified-list{display:grid;gap:9px}.unified-row{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:15px 16px;border:1px solid var(--dsw-alias-settings-card-stroke,#e4e4e7);border-radius:12px}.unified-row.is-account{cursor:pointer}.unified-row.is-account:hover{border-color:var(--dsw-alias-label-secondary,#888)}.unified-row.is-account:active{background:var(--dsw-alias-interactive-bg-hover,#8881)}.unified-main{min-width:0}.unified-main strong{overflow-wrap:anywhere}.unified-account-link{border:0;padding:0;background:none;color:inherit;font:inherit;font-weight:600;text-align:left;cursor:pointer;overflow-wrap:anywhere}.unified-account-link:focus-visible{outline:2px solid var(--dsw-alias-brand-text,#4263d9);outline-offset:3px;border-radius:2px}.unified-platform{display:inline-block;margin-left:8px;padding:1px 7px;border-radius:6px;background:var(--dsw-alias-bg-layer-2,#eee);color:var(--dsw-alias-label-secondary,#6b7280);font-size:12px}.unified-empty{padding:18px;border:1px dashed var(--dsw-alias-border-l3,#ddd);border-radius:12px;color:var(--dsw-alias-label-secondary,#6b7280)}.unified-message{margin:12px 0!important;color:var(--dsw-alias-label-secondary,#6b7280)}.unified-back{margin:0 0 8px;padding:6px 0;border:0;background:none;color:var(--dsw-alias-label-secondary,#6b7280);font:inherit;cursor:pointer}.unified-detail>.xhs-workspace{padding:0}
          .unified-account-status{display:inline-flex;align-items:center;gap:6px;margin-left:10px;font-size:12px;color:var(--dsw-alias-label-secondary,#8a8f99)}.unified-account-status:before{content:'';width:7px;height:7px;border-radius:50%;background:currentColor}.unified-account-status.online{color:#15965c}.unified-account-status.offline{color:#e04452}.unified-toolbar-actions{display:flex;gap:8px;align-items:center}
          .unified-dialog{width:min(480px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box;border:1px solid var(--dsw-alias-settings-card-stroke,#d4d4d8);border-radius:18px;padding:24px;background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#16181d);box-shadow:0 24px 70px #0005;font:var(--dsw-font-s-14,14px/1.6 sans-serif)}.unified-dialog::backdrop{background:#0009}.unified-dialog-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}.unified-dialog h3{margin:0;font-size:19px;line-height:28px}.unified-dialog p{margin:4px 0 0;color:var(--dsw-alias-label-secondary,#6b7280);font-size:13px}.unified-close{border:0;background:none;color:var(--dsw-alias-label-secondary,#6b7280);font-size:21px;cursor:pointer;padding:0 4px}.unified-platform-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:22px}.unified-platform-card{display:flex;flex-direction:column;min-width:0;padding:0;overflow:hidden;border:1px solid var(--dsw-alias-border-l3,#d4d4d8);border-radius:12px;background:transparent;color:inherit;text-align:left;font:inherit;cursor:pointer;transition:border-color .18s,transform .18s}.unified-platform-card:hover{border-color:var(--dsw-alias-label-secondary,#888);transform:translateY(-2px)}.unified-platform-card:active{transform:translateY(0)}.unified-platform-card:focus-visible,.unified-close:focus-visible{outline:2px solid var(--dsw-alias-brand-text,#4263d9);outline-offset:2px}.unified-platform-card strong{display:block;padding:12px 14px;font-size:15px}.unified-platform-image,.unified-platform-mark{display:block;width:100%;aspect-ratio:1.45;object-fit:cover;background:#222}.unified-platform-mark{display:grid;place-items:center;font-size:26px;font-weight:700}.unified-platform-mark.red{color:#d5354a;background:#fce7ea}.unified-platform-mark.dark{color:#fff;background:#262830}@media(prefers-reduced-motion:reduce){.unified-platform-card{transition:none}}
          .unified-list.accounts{grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px}.unified-row.is-account{min-width:0;min-height:120px;align-items:flex-start}.unified-row.is-account .unified-main{flex:1}.unified-row.is-account .unified-account-status{display:flex;margin:10px 0 0}.unified-row.is-account .xhs-meta{margin-top:8px!important}.unified-row-actions{display:flex;align-items:center;gap:8px;flex-shrink:0}.unified-button.danger{color:var(--dsw-alias-label-danger,#c33)}
          .unified-list.accounts{align-items:start}.unified-row.is-account{flex-wrap:wrap}.unified-account-panel{width:100%;padding-top:12px;border-top:1px solid var(--dsw-alias-border-l3,#ddd);cursor:default}.unified-account-panel p{color:var(--dsw-alias-label-secondary,#6b7280)}.unified-account-actions{display:flex;gap:8px;flex-wrap:wrap}.unified-account-login{display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap}.unified-account-login img{width:160px;max-width:100%;height:auto;aspect-ratio:1;object-fit:contain;border-radius:8px;background:white}.unified-account-login .unified-account-actions{margin-top:10px}.unified-account-login progress{display:block;width:min(100%,240px);height:8px;margin-top:10px;accent-color:#dc3545}.unified-account-editor{margin-top:12px;padding:16px;border:1px solid var(--dsw-alias-settings-card-stroke,#ddd);border-radius:12px}.unified-account-editor h3{font-size:15px}.unified-account-editor .unified-account-actions{margin-top:12px}.unified-account-editor label{display:grid;gap:5px;margin-top:12px}.unified-account-editor input{width:100%;padding:8px;border:1px solid var(--dsw-alias-border-l3,#ddd);border-radius:8px;background:var(--dsw-alias-bg-layer-1,transparent);color:inherit;font:inherit}.unified-account-error{color:var(--dsw-alias-label-danger,#c33)!important}
          .unified-dialog .unified-account-editor{margin:0;padding:0;border:0}.unified-dialog .unified-account-editor h3{font-size:19px;line-height:28px}.unified-dialog .unified-account-editor label{margin-top:18px}.unified-dialog .unified-account-editor .unified-account-actions{justify-content:flex-end;margin-top:24px}
          @media(max-width:560px){.xhs-workspace{padding:16px}.unified-row:not(.is-account){align-items:flex-start;flex-direction:column}.unified-detail>.xhs-workspace{padding:0}}
        `),
        h('div', { hidden: detailOpen },
          onHome && h('button', { type: 'button', className: 'unified-back', onClick: onHome }, '← 返回 deepOperation'),
          h('h2', null, mode === 'accounts' ? '账号管理' : mode === 'posts' ? '平台草稿' : '创作工作台'), h('p', { className: 'xhs-sub' }, mode === 'accounts' ? '管理各平台发布账号。' : mode === 'posts' ? '管理平台草稿和发布任务。' : '管理各平台的账号、草稿和发布计划。'),
          !mode && h('div', { className: 'xhs-tabs' }, ...[['posts', '草稿管理'], ['accounts', '账号管理']].map(([key, label]) => h('button', { key, type: 'button', className: `xhs-tab ${tab === key ? 'active' : ''}`, 'aria-current': tab === key ? 'page' : undefined, onClick: () => { setTab(key); setChoosing(false); setMessage('') } }, label))),
          h('div', { className: 'unified-toolbar' }, h('label', { className: 'unified-filter' }, '平台筛选', h('select', { value: filter, onChange: event => { setFilter(event.target.value); setMessage('') } }, h('option', { value: 'all' }, '全部平台'), h('option', { value: 'xiaohongshu' }, '小红书'), h('option', { value: 'douyin' }, '抖音'))),
            h('div', { className: 'unified-toolbar-actions' }, tab === 'accounts' && h('button', { type: 'button', className: 'unified-button', onClick: () => setStatusRefresh(n => n + 1) }, '刷新状态'), h('button', { type: 'button', className: 'unified-button primary', disabled: !snapshot.writable, onClick: () => setChoosing(old => !old) }, tab === 'posts' ? '新建草稿' : '添加账号'))),
          choosing && h('dialog', { className: 'unified-dialog', ref: chooserRef, 'aria-labelledby': 'creator-choose-title', onKeyDown: event => { if (event.key === 'Escape') event.stopPropagation() }, onCancel: event => { event.preventDefault(); setChoosing(false) }, onClick: event => { if (event.target === event.currentTarget) setChoosing(false) } },
            h('div', { className: 'unified-dialog-head' }, h('div', null, h('h3', { id: 'creator-choose-title' }, tab === 'posts' ? '选择草稿平台' : '选择账号平台'), h('p', null, tab === 'posts' ? '选择要创建草稿的平台。' : '选择要添加账号的平台。')), h('button', { type: 'button', className: 'unified-close', 'aria-label': '关闭', onClick: () => setChoosing(false) }, '×')),
            h('div', { className: 'unified-platform-grid' }, ...[['xiaohongshu', '小红书', '红', 'red'], ['douyin', '抖音', '抖', 'dark']].map(([key, name, mark, color]) => h('button', { type: 'button', className: 'unified-platform-card', key, 'aria-label': name, onClick: () => tab === 'accounts' ? editAccount(key) : open(key, '', true) }, platformImages[key] ? h('img', { className: 'unified-platform-image', src: platformImages[key], alt: '', draggable: false }) : h('span', { className: `unified-platform-mark ${color}`, 'aria-hidden': true }, mark), h('strong', null, name))))),
          tab === 'accounts' && accountEditor && h('dialog', { className: 'unified-dialog', ref: accountEditorRef, 'aria-labelledby': 'account-editor-title', onKeyDown: event => { if (event.key === 'Escape') event.stopPropagation() }, onCancel: event => { event.preventDefault(); if (!accountEditor.saving) setAccountEditor(null) } },
            h('form', { className: 'unified-account-editor', onSubmit: saveAccount },
              h('h3', { id: 'account-editor-title' }, `${accountEditor.isNew ? '添加' : '编辑'}${platformName(accountEditor.platform)}账号`),
              h('label', null, '账号名称', h('input', { required: true, autoFocus: true, disabled: !!accountEditor.saving, value: accountEditor.data.name, onChange: event => setAccountEditor(old => ({ ...old, data: { ...old.data, name: event.target.value } })) })),
              accountEditor.platform === 'xiaohongshu' && h('label', null, '账号标识（可选）', h('input', { disabled: !!accountEditor.saving, value: accountEditor.data.handle || '', onChange: event => setAccountEditor(old => ({ ...old, data: { ...old.data, handle: event.target.value } })) })),
              accountEditor.error && h('p', { className: 'unified-account-error', role: 'alert' }, accountEditor.error),
              h('div', { className: 'unified-account-actions' }, h('button', { type: 'button', className: 'unified-button', disabled: !!accountEditor.saving, onClick: () => setAccountEditor(null) }, '取消'), h('button', { type: 'submit', className: 'unified-button primary', disabled: !!accountEditor.saving }, accountEditor.saving ? '保存中…' : '保存')))),
          message && h('p', { className: 'unified-message', role: 'status' }, message),
          selection && (pending.dirty || pending.busy) && h('div', { className: 'unified-row', role: 'status', style: { marginBottom: 12 } }, h('span', null, pending.busy ? '操作仍在进行中。' : '有未保存的编辑。'), h('button', { type: 'button', className: 'unified-button', onClick: () => setDetailOpen(true) }, '继续编辑')),
          snapshot.status !== 'ready' ? h('p', { className: 'unified-message', role: 'status' }, snapshot.status === 'loading' ? '正在加载…' : '配置暂不可用。') : !snapshot.writable ? h('p', { className: 'unified-message' }, '当前配置为只读。') : null,
          snapshot.status === 'ready' && (entries.length ? h('div', { className: `unified-list${tab === 'accounts' ? ' accounts' : ''}` }, ...entries.map(({ platform, item }) => {
            const title = tab === 'posts' ? item.title || '无标题草稿' : item.name || '未命名账号'
            const accountList = platform === 'douyin' ? value.douyinAccounts || [] : value.accounts || []
            const account = accountList.find(entry => entry.id === item.accountId)?.name || '未选择账号'
            const state = accountStates[`${platform}:${item.id}`] || { state: 'unknown' }
            const stateText = { online: '在线', offline: '未登录或需验证', checking: '检测中', unknown: '状态未知' }[state.state]
            return h('article', { className: `unified-row${tab === 'accounts' ? ' is-account' : ''}`, key: `${platform}:${item.id}`, onClick: tab === 'accounts' ? () => openAccount(platform, item.id, state.state) : undefined }, h('div', { className: 'unified-main' }, tab === 'accounts' ? h('button', { type: 'button', className: 'unified-account-link', 'aria-label': `${state.state === 'online' ? '查看' : state.state === 'checking' ? '检测中' : '登录'}${platformName(platform)}账号 ${title}`, onClick: event => { event.stopPropagation(); openAccount(platform, item.id, state.state) } }, title) : h('strong', null, title), h('span', { className: 'unified-platform' }, platformName(platform)), tab === 'accounts' && h('span', { className: `unified-account-status ${state.state}`, title: state.message || stateText }, stateText), h('p', { className: 'xhs-meta' }, tab === 'posts' ? `${account} · ${statusName(item.status)}` : state.state === 'online' ? '点击查看主页' : state.state === 'checking' ? '正在检测账号状态' : '点击重新登录')), h('div', { className: 'unified-row-actions' }, h('button', { type: 'button', className: 'unified-button', 'aria-label': `管理${platformName(platform)}${tab === 'posts' ? '草稿' : '账号'} ${title}`, 'aria-expanded': tab === 'accounts' ? managedAccount === `${platform}:${item.id}` : undefined, onClick: event => { event.stopPropagation(); if (tab === 'posts') open(platform, item.id); else setManagedAccount(old => old === `${platform}:${item.id}` ? '' : `${platform}:${item.id}`) } }, '管理'), tab === 'posts' && ['draft', 'failed'].includes(item.status || 'draft') && h('button', { type: 'button', className: 'unified-button danger', disabled: !snapshot.writable || !!deleting, 'aria-label': `删除${platformName(platform)}草稿 ${title}`, onClick: () => removeDraft(platform, item) }, deleting === `${platform}:${item.id}` ? '删除中…' : '删除')), tab === 'accounts' && accountDetails(platform, item))
          })) : h('div', { className: 'unified-empty' }, filter === 'all' ? tab === 'posts' ? '还没有草稿。' : '还没有账号。' : `当前平台没有${tab === 'posts' ? '草稿' : '账号'}。`))),
        selection && h('div', { className: 'unified-detail', hidden: !detailOpen }, h('button', { type: 'button', className: 'unified-back', disabled: pending.busy, onClick: () => setDetailOpen(false) }, selection.tab === 'accounts' ? '← 返回账号管理' : '← 返回草稿管理'), h(PlatformWorkspace, { key: selection.key, form, initialPlatform: selection.platform, initialTab: selection.tab, initialCreate: selection.create, initialProfile: selection.profile, targetId: selection.id, managed: true, onPendingChange: setPending })))
    }

    return {
      Workspace,
      PlatformWorkspace,
      isRemovablePlatformPost,
      removePlatformPost,
      request,
      inject: ['slots', 'configForms', 'remote'],
      apply(ctx) {
        const form = ctx.configForms.get('xiaohongshu-workspace')
        ctx.remote.$mount({ package: 'dsh-xiaohongshu-publisher', descriptors: [descriptor] }).then(() => {
          ctx.inject(['remote.xiaohongshuPublisher'], child => { publisherRemote = child.remote; return () => { publisherRemote = undefined } })
        }, () => { publisherRemote = undefined })
        if (!embedded) ctx.slots.inject('settings.section', () => ctx.slots.register({ name: 'settings.section', id: 'xiaohongshu-workspace', order: 16, label: () => '创作工作台', inject: () => ({ form }) }, Workspace))
      },
    }
}
    function createMediaDeskClient(require) { const module = { exports: {} }; const exports = module.exports;
var vr=Object.create;var Jt=Object.defineProperty;var yr=Object.getOwnPropertyDescriptor;var kr=Object.getOwnPropertyNames;var wr=Object.getPrototypeOf,Sr=Object.prototype.hasOwnProperty;var Nr=(e,t)=>{for(var i in t)Jt(e,i,{get:t[i],enumerable:!0})},si=(e,t,i,o)=>{if(t&&typeof t=="object"||typeof t=="function")for(let a of kr(t))!Sr.call(e,a)&&a!==i&&Jt(e,a,{get:()=>t[a],enumerable:!(o=yr(t,a))||o.enumerable});return e};var Ce=(e,t,i)=>(i=e!=null?vr(wr(e)):{},si(t||!e||!e.__esModule?Jt(i,"default",{value:e,enumerable:!0}):i,e)),Cr=e=>si(Jt({},"__esModule",{value:!0}),e);var Ws={};Nr(Ws,{apply:()=>Hs,connectErrorNotices:()=>Mi,inject:()=>Fs,openGateway:()=>Os,relayVideoInputs:()=>gr});module.exports=Cr(Ws);var X=Ce(require("react"),1);var M=Ce(require("react"),1);var li="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAEACAMAAABrrFhUAAADAFBMVEVMaXEAAAADV/sDePwAAAAAAAD89QYAAABIL3INEg0A3foCTvwDRPwAnfsApvwCX/wAlfwCaPwBb/wA0/sChvz86wMC5/kRKwUArfsAuvqaBfuLB/sAyPu7AfyBB/wKOfsCf/wAtPtOCvs6G/tFE/sAwPwD8/gBAQCkAvpYB/oBjfzJAPzZAPv83gOnAM0DAwDmAPqTDvzq9QoAAACFHPxoCfvxAPl1B/t3HPwAAADZ+j3n+S3K+k4AAABvLvwZKfupAN30+BorHfyvAfz80gIYSfwbOPsV9esBysdZO/wAAAD8AMb8eyP8owz8yAL4AOr8ALv8ANGt+nCd+YM+NvwsP/w/+M9MK/wAAAAp9t5S+L9kGvwB1bH8vgLa9g37APu8+mFCSvwtLPwD6ucpWPv7AN39hiEAAAAAAAAAAAAAAAAE3ZgAAAB5+aEAAABo+bH8rQhaJfsBAAAAz4sB0Hv8tQaJ+ZEcaPsv4imiAOv9kRoz5kJxU7CxAOwf4lMJ8c0AzJ38mxT8WCyV6wcAAAD8biQAxuQAp9XD9QgDv29i9lA59ZPHAMUT4W577RBk6BYDxbEOzynVAcF99ja1AMZR6i2W9iIg9a8FyUGs9hECxlkAneDb5ATKAKmu6gVM9m/F5QTRAcPAALf7QzH9GEJE3A2UANn9AK26APECSFANBwHp3QP3MDjmALYCTvlOQgUABQvNALcBCBY80DkTXOYBrMZ0AeauA+oEVfMFEjpQGRAKQdABdOYhQ/UgDAV9bwM1KQPsALwby0UFIVcDECJ93ALGdw7IAN8DWfixFi7eAK0WHgV1C/nfANcPHHYAUHkfJrmqAO0BwIOsAuqEFyDnKIQFL5XkiBcBa9qjfwbMnAUXN/cdMfoAl+KI+GoBIyt/QBPDUiIHhZURNBkBVbAjGZvzAMDAA+A84SDxZx5OHPoAxJ8AxG8dzyURySoegFSe2wQJRvb6ALPpcyijwAFwvh00iR9as2OsANIxH9cKHm7/OycuLV0tNABsLBAAAAAxaK9/AAAA/3RSTlMA+P39+/39/gEE/v39/f3+/v3+/v39/RT9/f39/f79/f39/f39/v0n/f3+/v39/Tn9/f3R/f39/f3u/f394P39/f39/v39/f39/oH9/f3+/v39/f39/f39j/39/f39/f39/f39/f38c2LCVP2k/UX9/f2y/f39/f38/P39Dv79/f39/v2a/v39/f39/f79/fz9+yX9/f39/fz9/f3+9/79/Ez8/f75/fn4/v77/oit/v79/jkh+/11gv7+/lo8/v39tVz9/vj++uD+/v2w/f7+/p2Sxf5t/kD+/f7Xt8D9/v3+/v3+/e02pLN2wdPGmf6B8sz+vv39/er9r8j9UOM86P1gAAAACXBIWXMAAAsSAAALEgHS3X78AAAgAElEQVR4nO19eVyV1db/PnA2z34YPBwEERBEUEYRBRGoi0OgKQH1dvVKKXQdLlNESnKd0BTFoSzNyupmptngDKm9zvPQdE3NBptsrltvw61bt/e+vz+e32etvZ/nPOdwDhzOQaA6648yA87z/T7ftfbaa629IcRjHvOYxzzmMY95zGMec8KY+Jf49++YAeIxj3nMYx7zmMc85rHfvLGufoCuN9bVD+Axj3nMYx7zmMc85jGPecxjHvOYx37FxlQjv3djv0sSGNn//vu7du0/fGQvoP/9ccDIkff69u3b19//h/d2Hd77O+SAkfr3kQB/fz+/H3btByH8vihgRN6FBPj5+fl5eXnt2r/3d6YCxtguLgAvLy8vk8n00m+MAsZNlmVtxbNe+cALBAMmk9lsNpu8kALyqzfW1vrOmAz/n5G9PwgCzGZzkLd3kJmroI2fTbqzMcsLrl/75aZN+/ZdvHjx4t+Fff3110eO7K1Xv1Imh3kQAAaCgryjvYOCXjpslwG9eEBW3ZIHJp5KXrtp584TJ1588cXk5MjI3NyE8PCIqKjMzIyMxJiY/v1j33t//9dHgAUmk10QA/28vExBQd7e3tHB0UFBu+ptG1C6164D3t04YKjqtZt2nvjihr/85cYbb7xx8MDkLVsWzJ0bHh4RwfEDAbGx11133YgR772//4jMyBGxCHiZvb2jo6ODk4K9g146omeAyZgq7d17+PXX/4fb66+/fnIP11G3MYboAfx/gSEDgwcPHjgwOTI3QRNAIgggFvCPGNG3b9/39u8FCQB+L68gwB+clJQU7O19mMjaz2WE1B/e/8ELY8eOnTx5zSKwu+66665Z37x+co/6VV1ujBGyduePz91000033XCDhYCBAwcmoxuER2RmZiRyAq7TCPD3/2H/Lo7fZDIFcfxJgUnAANcAY0Q+/MELy5ePHbtmzZo1GvpZs1bOmjXrmz3dplsrbzrx3E3PPWeDf7DAj3EgIjND5wGQB4s0SOA3mbwBf2BgYEBgdPR+gMYYqT/8weOPL4fXz/HfJfDPmvXN693HC+RNPz6HBvhvAPx/ufHGYUjAQI2A8IiozIxJyIAmADUNRPxmczDHH9AjIDgYFgNGEL4O/yIN/skWobLLjJE3LegtAhhm8QAkYEhEVFbWpJkzJ44fP2HC6NG4DdALAFIBwA8EAANHCKtH+MvHIv7JixYtul3g/2YP6qO7MEDq6+vXrv1y05s7T/wIKwDHryMgNzeBEzBp0syJggD0fBv85miADwT0Dgj+oH7vBwFAAOAfO3nyZA3/NyeZWBu6n7H6tZt2Pr/q3Llzg8F0HjAkwpYAkf5q+M1BQUFJAn/vfgFJH3D8SADA5/hXrnxd7nb5MhNpP2OQCLz5xFNPPfTQoEEjR27ZkqwqwNYDADamv95BJsFAUFBQkDfARwL6BQQ+/rgqgMmTJ0++/fbbAT5E/u759hljZO2bJ554/nnA/9CgQc+izU3IjYRUYEhEVGaWjQAAcXR0dJDZFOQdhMmwdxLH37tfWD+On6//kxcB/pX89Xcr97eCv/OJV55/4imBHwn4b7QIEQI4AYB/NN//8PQ3ONjb7B0Y7A3/GY3we/frFwYMcAdQ3/9KIODkSZ7/dC8KmID/xBP28CcmJmZEDBkydGjW8OHjxk2ZMmG6KgDAD+lPYBIgDwz29vYO5Pj7hYUtswgA3v+slStX/g3s0Ue//e5kKO4kuosxRuQ3Ef7zz69aterFF198ccGCBXPnzp3LKYA9QGLW0Kzh3AOmT58ufF7gT0oKDAgO7tGjd4/A4GgMAGFhYWHLli1HAizvX+BH+25Pt1EBY4RtOvHKK1+cw/wH1j81BdQSIMiB+/efGDt16tQxY0aPxg2w6gCIP6BHQAB6fkAAvv6wZWDLX3jBAf4HHnjg2z3dIhYwxsiXJ9T0zwY/bIMs2+DY2NjxUyeMGY0EoA9gAOAEBGDo6zdgwIAwfP/IwHLEP9mCX0OP9l1ol4uAgfMDfDX9E/gHCvi6bTDugqZOAAIQP68CRfP8Xyz+/cIGDOjTp88AIYCxY1UBzEL8CxcunD9/Dpqg4GTXMsAw9t3wXzz/hxLAMGQA0h81+7PaBl83YgQKALMfEQWCRf7fA10fCOjZs2efPpyAsWtUBwD0C+eDcQYEC991pRcwRup38u0Px3+bEABP/xJUBVgEALugMZoAMPMBDdgIoGdPX1/fnnoCZs267z6OH4F/+w+0b5+Z88AD34Z21aaIQej/Qr/94QSIHSCPf1wBGZMmIX5RCLASACwDwYECvyoAX99evaZNW6auALffp+KfP+cfJ/eEivWP1e/Zc/Lb7zA16gL4jGz68YYbdPv/G2+7TcWvIyAqKiqTb4K1OkhffxEBtDwgKQmXAAt+IOD6W+4eq+G/j79/Efj0dWeVjs7GT9aeuAngc/wWB7AIICE8PDx8SEQmLoFIADDAKyF+sApy/GoY7G2NHwi45U9/ekQTwPz58yHszZnznawWzLqsvc4YYW9+ccNNevy33XhusM0OOBcqYSIAqAoQhSB/fz/cCYk6IIbBfiIAoAP0mnY9EnDrrfdaHOBhCHxz5li7Peuq13+TFf4bz704UFcCyM3NjcwNhwxIJUDvAdz8TBw/EoBhUIuAvTQF3HrnHXfcKwTwMNgzDzwz55k9WtG0y2K/Df5zDz2EC4BWBYxMiMpAwyVQI0CHH8pBUAgVdUDYBvezCKDX9UIBd955x1//+qSKf/Xq1c+AnewyBhgGP8Sv1f/+cm7VoIeG3aYVAZOTI8OjEhMzYQGYJHKAWHv4MR/EREAtg1gEoCfgjzdfsRBw/+quZIDx1/+cDv+5VaseGvTibXoBhGdmJGbwBTDRlgBRCeW1UL4SRFsICFPxx1kR8Meb/3wPELAaCLj/fs5A1yx+ZNOPHD5f/84BfMDPCQAB5A4B5JmQAaAC1Bg4dcSIMdaVYLESRkdHcw/AvYDwgDiO30LAHx7k7x8NRNAVPQGGwU99/Tece37VU4gf9C/wR4ZjEygTe0E6Aq6bOnXEmDG6ToB1KhQo8IeFDbAWgEbAn/+w7mGOf8mSJUtWP7N6dWin4ydkJy9/3/TFK688D6WvVSD/QYMAPxIQialPZmZmhC0BuA8GAtQ6sFYS4gthgCUV9HVAwDXr+PtfsuSxJUvOPLP6H12QA+x85ZVXoO7BKz+rBP7BwgGSE4ZEIPIoKAFjDJg0CULARJUAgd9kMpv8dKkgboixDDRgwIA+PXkIVAm4Awm4+c9/+MM168T7X7Fiw5Izq1f/swucYC2ve2HlE/U/aBAEAFDAwMhwNfeFXaBKwKSZMzUC1I2wyWT28gvSp8KBgYE98P1jKhAXhyGgBQHXrkP8SzaUlq7YcGb1mc53AoYUPI/yf0rgH4Twhw2EzBcFEAUJsEUBM2dOnBg7nuOHjTAPfn5+aioMmRBPBFT8PX2tPEBHwLUIf8OGFaWlpRvO3N8FEmDQrN608wR3f8SPDjAsOQFyf8Q9JHyISgAKYGL/iePH80qIaAeYg4L8/XT41UwwTOTCPXvZJ+Caa0stBJRuOHOmS1YCJhpAm3YCfHSA2wZHIn7EHZHACcjMUAngvQAshovY723mBGhbAb4M9tM2A9McEDBqBeDfsBEISFty/0+Wx+rEZgmDD2Pky/8F/COHIX7c/HIPACIgGGYkZrUkQOCPNvn7qbUAjl9URPD9+wIBPAvAEKAj4NpRiH9jaVpaWlqpRQKwPetMMTCZbML3/+xAwJ/LN7+IP5wTEBWVGJOVJQgYLwiw5H5eGgFW+PuFCQFMm6YTgFgGOQGlGzaCAQFpG8+IKMBIaGqnRkRG9iH+QSPV96/ij0D8QyKGZsUgATM1AqaPnq7hj/bz9wtSWwIcv1oS5JuBadOutyXgz5yAURstBKRt4AsBIzU5Sm0n4pcF/mdBAMNg74sFUFgBOP6hQ4dmxPSflKX3gOnTvWbP5viDvf38VALUnaDIg/r0EfWwaVoaxD1AVcCotI0b169fvx7w+6xfAhJgJDRHMSqpdiPi1XAMRvaNhLc/6FkQABbAExIiUABDIAIiAYn9+8dkaQKYAu0gDX8SEGDW+7+uJAiZ4LRp06bdjRuBlgSMWq8S4JPms+EnGDomxYrBoOR31gaRqf4/EgQwkFd/onj2p77/oVnQCRo+fObMcRMnjp8yZQrinz0b8QMBXn4mO+9fpAGcgLt1HqAjwCcN8K/f7uPjk+az/kwokUmqgVKjUtkSP7uK+EeOHPns3GG3DeYF8KgMxA8pACdgElRBZg6fOW7cuPEWAqAbDnmPNyTElpaIhl+tCXICcCvYUgE+GgEhISEboDhUrRgppVILH7gqCwMja/93JMf/bDJ3gNzciMQozH5V+CiA2Nj+wwH/uPGaAEQvMAAJiOYDQbgA8J6AJQ0A/HffrYYAGwLS1q/fvn17mk9IiI9P2j8JiTdIFCRQa+MDV+n9118aCfBHjpw7dzA4QGRu7pDEDMQfocLPmhmLrcCJ46AdPmWCIEDgDwyIBgKCrPGrDgBBkCtAI4DjV13Ax2f79u3bQ45tBAX4/MRIsWKkkkSpUuVcFJDdSZoYucjxPzv32QW3DUMBhCfGROEmaKiKfzighyLAOHj9U8bo8cO+J9jLdMjLrA0EWfDrPeDuRx6x8gBNAZyAd17dDgxsDA3NViiVJMmo5MQTJ7C5dTaF4QLA3//cgVwACRkxGbgECvzDhw+fGRt74XOog44HAUwZM0ZzAN4KD/Yyv/WZOdgyEKRtBFEAY1UC7rUOASoBIdtTUlK2bzsOBKzfUyWBADgDNeposUP9M0ZqyuNddQ8GAUDAnzt3GAggMjcjJjEzAt67Ch/wx762GzohU3kA7DtaJ4CAgB6BXubPTpmDAL46D2HB79tr7FgMAY888ghuBFoQ4JOSkpKX0kSPQRh4u1glgBolY74MaarjfgmTSb6iZKe6zMAlhI8ELEABREbFJCYi/iwBf/hwePcH6GtTrxsxYioSMLqvFf7eASbzZ7svm9VCmFUAAALWAH5QwL2qAKwJCMnLy0s5Rret9wnx+We6SoBEjVTJqZCJ49MEiN9oUGpdI4CRfQs0/BHJsARERiQmxmQg/iwBf/jE66ZOvSBR6fOpI0aMwAA4va+fDn+P3j3M5sv0raDgFgFQJQAYeERPgAgBegLepfSYT4rPT9kSVQmg1Cgp6amOwhxMFeXDkqnkuNRTZsIB5uL8T/hg8IAEqHtnIX4Bf/i4EVOnTj0gUan5whgwCIB+/iZe+BBhz9scdHr3Ze8AgV/tCnL8QMBkQcCTf7xys84D+Crg45OXl5dX8ip9dXuIzzHMASwMGBVDvtxygAqPmZD4WkwZFINLUYCRi4BfzD8lDIMuKHR+Eofq4Y+D+vfnFB5m94UxY/qi/8/29/PW7/uSzN6n6HnvpH4WB7DgBwIWcfz3PnnFIgCLB/ik5BUVFTVR+q6PzzFqIQA5MBqVWsgPdS8eFcFIaHk24qeUuhIEGNkk8C9YkJAQHjksOTk5Clp/k2DhU+Ej/hGn8W3Q5gvYCpk9O9rk72VJ+3qHBZi9z0vNl6M5fkshBPHHAQG3CwLuudmOB4SE5BUV5R0DH7AlAD7YoFRqElcrJXJoTXGOQgV+lwgg5NICjj8B6j/Jg5OTwwF/zCQd/HETQPWnhB6p9Bq2wkzRwV5+Jl3a2zvI+zNJOhUdiO+/d5gmAGwKTFuzaNFdHP+T91zRCUB4gCDgHUqb7BJADUq1KBSAEEJryotr07MlBRMm+ArJ6AIBjGwS+BfMBQJgEAp7vzEcPMLn+F9TH4RK0oEL2AkyR3v5mdWsp1+/AUnel3dL0mfBvcPCwvosXw7wVQH0ipsGBwNuFwTcc7Mev4WAkqJ3t9GmEJ8mG/x8OeBZIWMktKI2W0GjBi1YuhQDGLu0YOSCLQsWLIDdb0L4wOTkTI0ABM/x9+37lvYm8ANPHfLzgsFALy9vLHvgS+8R5H1Akk57B0INYPl5K/xAwF13zUL8T95zzxUbAkLAUkpKSuqO0+MhIcftECAZlXRMCOTyHEVSqNFg5NpXCXBhFWAQARZs2bIFd/8J4QkDB4Zz/DM1+OMm9AX84pPE51FKD7x1iB8KCRZBL2xAWHTweYnSU8E9IABuXe6rOUCvuLi4yUDAfYKAB20EwAkoKikpaaLHQ7aLRNiuBOIrFckosOvwG5VK5gIBFwH+lshLl4CB8NyBuALExPSHLS/YlCkTIOS9pUHXfFKizQdee+uzQ4cOXQ5T094e0ZebKZXOB4b1GdDz/NZeOgHExU3GgxEC/4PrgIDSa0uvTQvR8IcUldSVHKNNPj/laGmA/jMNylJCUnMUgwW9noBqF/CvhfcfGbnvS4gAQEBmDOCP6a/CnzIG2v+vtXgc/GT89OZmen6AmvYHB5+iVGq+3KPPgJ6f0OV6/HF3AwH33acRcE0pCCBtVEqIwJ+SkldXV3KWNoW8nS4ZW+BHHyCpYtFTGdIUaVQq2l09YmRf5JYtyVu+JBe5C0TmxnABXEDwHL//oQP2PFLzB0rp+QED+LLfO/gzeLrTl/v16bOsGSSgOkBc3DSVgHuAgAcfu6a0tPTatLRRKSlIQAowUFJX967x2Pb6dMUeAVTJrskB/PaexJUYyMilyC3Jl9aSei6A8Fwcf4qJufAah4/yv7Dbnh6t2Kdbl/Xhy35A0ofw3wcC+/TpuVV6oZeFgOuvX4SjkToCri1NSxs1KiUPBQD4U0pmzJhx9J1/Esjt7H2iIVuyhx8yJaWynegJeMCWLZH7GCP7sAUSHg57AOh8H/gc8U9H97cP3ubzP3yhJx+HDUQJ0FM9evp+Qj9cZhEAJ2DhwoUc/7p10Ae6FggoShHwU1KKZsyoa/qpHgqi9j5W7/QtCCh3xQOSI/fBunqJ4x8ixr8+pxew4NW3r39fTH/aJoA2f8KX/bBAlAA9P8B32W66VSeA69d8f9/fVALWrVu3ohRaQaN8UoryUP4QA/JmFM54J5WQCvsKcIQfKkfZrnjAxWTE/yWHHy7m//6zu/kQ7va4+zvJgATLnq+vbxiXAD3fx3crpZ/EaQK4/patf7tv4cJH53MBPPYYx+8TUlSUhwTAZqiusPArWOoMklOfq32+UVnqAv76LYCfkX0JUPgcgg7Qv3//U3T3D9Nhv+9/6LRz+Pmi0Hx+WZyvr2+PU/BfRmmr7wvU2PxCnErALdd//ykOR3IBcAJgCSwqKuISgN1gYeHiesJYpd0o6OCzXRbA2ouIn11C+EMy0P/7f07p6enTZ4/29z+0Ww10zjAgSdKHn/jG+fZ8fDeX6tZeWyk9vUwTwC2T6fdAwMNcAI+tQAEgAUVCAHlFhYsXv02wwuE8AbBPKHahg8JYPc7lfgl934iIoRx//9OUHpg928TxIwFOkgCq/fCTZXFxnyABRrr1E0qlD6epCrjlT1vpowvnzJnDBbBiBeJHAkqKOAFFRYXzkIB2+ADmAK4VQwi/9GMfr3tO6o/4X6NGIMDP/4cD4s06CDwObPfWF3qdF0na6WZwBQ3/n1bSTx+dP2fOai6AFaVYBwmBBLikCAgoKiqaMW/xV/BcS+2vA/YpENsk14yRvw8dGpU1NItPv/4HctkDZrO//6kW6aZTDwOesFX3rZwBMRvxKf10/pw5D3MBWBFQwgVQVDJvXpksWqPOCs/oTguRkb1Q+srKwr5XbCyG/QNmk/9brsAXFFil6hQYQAJuvfV7Sv/98MMP348CWFEKMdDHBwmoq+P4SxaXlb0Nez5YCZ1JQQB/rRsT9owc4QRg1yf2cy7dIK9DPJLpsm6XjUpbxZT4rfe+Cgw8s5rjtyagDvGXFJaVvYktAJtkyGE2qi8VuUTA11lZwydh2T92fOxpToDZ6zXL63eXAIlKH47lsxG3fk+N9N+rVy9ZgQRwH8jj+AvrgIC6urKCr3i9s9aZMEANUCx0qy3290lgE2Nh7o/XPWnz5UPNrunf/kNS6fQa8IA777zjU0qN/77/fgiBkAlaCJgxo3BGERAxr6DgbT4h4WhHoDOjUal263wRI/LfYeJh5lSw/+DCTyk9pAmgIwgADTR/wgn4hRrptp/vX4IewAlI4fhnFC6egUooKAAfAA0UK1p/xC6v1KgY891rmDOyF+DPHI8E4L4fUL8ldsAdRQBExu/5eNin1Ehf/XkJF0AalsPr6gQB8wrhD2WNX2FthzFSlWOvNKTiN1JsmLjVMWfkCE78cAE0qz96NyyGVgS4rQYqffoLNMZ/gR/06s+PaQLwCbEQMG9x3YzCxY2N4ANY/g3Nz1YcbH+MVMnOl93ET2Ty9USYeIK67wSo5mhgsSFjMGrmtjtQavz+jr9eufJvZOAMEgAKCAkpmYH4gYCyeYWFhQUNXwm3lmVSbpsU44MZqaRkF8e7f9yeka9x4A0IuNBsacdRo4Eq1gZ/5Q4HiPuXK1eufIp/WiIcAAlA/EhAQcHixYsbGrgE4AXZ7IwBvKQoiqES+uHuj5Iy8v748eNRAGNOqYU43o+kObXF5RVVVVUV5fnQg+BleKeyE8cM0E9/ufnnbaDfVzf64F4wJCSkqJALYDHgb2yct7jMIgFSbr0YKoqkGHJqy1MZcVf9OgJAAKPf07wNdxf51mOacmhqeXW6ETlwlQEuraYHf0YqjkMfHItheYWFgoACIODjssWNm4UEZKtNASR9FVU18XJHDhK/P2HCBCj9jv4/fYl5KSQX0IBUjbOQml9pAGdwVQU8tDS9yhlIQwZSgIBClYDGxsaDbzSCBPj7kdO5C/BFSS39wt2DHYKeEfk9mPj19/ffBXNp/DFhc4GNZ/1XAhvw0fH56VKry3Nb+NX1hEpNXAEpKRAAOAGNjY2NH9GDDY0NmAvIpEZRF2SNgI4CD8ZI/XujRwN+/8Pa9osq6Q4+g7Mi11QbXKPAaAQQahyhUhPEgJSUlDqBf14ZEPDxNnr05QZ0Aj4uyJ+KE1DTsaOjTBDg57cLxpL4cxlaK7DiXD2Jz88BCtoZEKmi8BAOiyq+1WM+vBpeuJgTMK+xsaGh4Sil9ODH/w/OU9fYNKQcDA+7Q8BLcOjHz+8IjplwnbZBMwNfCC3Hxny78EvVNfHxqVXF6RJQAIqAeRiohheePTsDCShoaGxoOAgdf8MbX8mkxioNcnkKpHUCsNO9i1RqBEi0zU8BGcBoBm3HimBUitW1raqSfyel9B1siRW+24T45xU0NDQ0fMRj5dHaaoNVJux66astAry8DuNkoog2RidoRgogT3W6dAc/VuZ3EhMZ5lqQgG3vhgABhcffAQLKyoCAj9VakngkHQHQICcdaIzIL8GZx5dYqsUDnFCASkF8tWK3jWmXAAMQAPDxO1FxkBJux35I03GIgWVljQ0NmzdDEMCM15pdHB3u2GFhRshLJi8v035IubV2q7ORBhLxmnQnRUBVF4DvgjEHPg5OaVMK9EM+omcXl5WVlRU0bN68+aCD/Y9r1e9WjZFdcPvfXq0ABY/k/FoDQIol50RAKa2src6v4SKWofDLGTiWUlRS+A49OM9CgN2auGstcGcIMO0iWj+2vZ12Gc/2OFe/xO0VTa/iQmBMaGDbu3klM85SehYZAALesN8UcHkQrBVjZL/Jy3SYQEdeJaB9B1Vg017t3IpIDZJiNEhKucoAn3CkTXlFM85uExJo3Lxj88v2v73jFwECd7yaTC/VE3U8nXva0nYJTWakwuBMK4tK6ZXZioGKeTZGQoF2WAvz6s4aUQIFBY2bd+zYsc0BAZUdfmCCkSMQAkm8JeNo/+cwGSZ32mSAKuUMR3zUaR44GIRB53hRERDQBAQUAAFH7Quo42MggUTAdITgk+iU1t7VVnaihAtbDCKTKsWgKRnrPVwCZ7dRuu0sENCwY8eOgx3fAXNkjOx6qZ6QVEv136WEU2YyBPXWCIAxLlkmqUajkq26shoGjhcBAdJHrRPgSg+8TWNk/y6x61Txu8Q0YyQfErdWqtjgWfBJFgUQRlINuIS8+y5849F/QRDYseNpu8vA1QgBBOriR1oS4IKvMZmUw+kGxxKgSgUhoZWKQTfPBOcjgYBjZ/GjUQI7nn76DXtEutUDbc2YFQHqxFX7x25lUtHqBpkqhuridMVqpBHbwJRKTe9gU/V4AURBIMDu93d4FqBdoacVXvhAhIvOxhlorZWjQBXBKpjjMAiVjjbxr/i4DAl42d4oXIfvhCymI8CtcNumBrCgb0UAs1qB0Qca7BPgkmM6abJ+FcDPal8qpPtBDgbcrFiwmuqFuq8lhTj6r4KCRiCAdpoHgDF+UrUD1MZX9rYISNf9bMgMdDnUxwWNKgE2RyauogcQrkN97UVJdVFuwqdbI8D6bIe1D0gHCxoLdgABtrNJV20NAGN8L0A7wN8YtjJalYD1T2dEzrHxASBAO5qhsWa4eh5ALP0HTQEu77sYkduacqSKwSIwxuCzLf/z44LGzXYIcGUYul0GFaqOSbsZic+x39LWMZAejwchoURI4g2WL6fSR7AOvtHiO65CLURv1i04N6tvMqlpa8zRqOSAoGFMlaSmW9F1ENZBGwKgStXhpQAra9GExRKm6wy0aOq3ZMBQnApHoFKX6t4/2NF/FTQ8bVMUhOT06t4mIsNaZFOBdiPtYNDRaoMBqhjTKyvTDba9BfpxWcPTNrtB14ah2/fE8TbTD259JNZ62syHeInQppwIyWDD00c7MQvULwPWUcAN0fFaTxsMUHuTN1AUaHjZpiTW8S2xFsawLGwtAXfCjpMD75Dv2f7dwbKGl23+1pUjcS48sMH6XbgZBdrMBhzZ8bIGm3pIJwiAwH7Q1hvdyr2sMtx22dGyzQc7OQIQS2Gi4zpxTqyFDggosKmKX/UlQBcErD7XzSosAydovwbotn/ZhABXTsR1yD6WGpV0N+Ig32O3Ez0FArAp+YwAAAZpSURBVKxbg1d1H2wxRlJbFnPcy7/adfRJJYDSox/besBV6AY4sSHkz6Pbtrn2I9stAXr8I6u/6IQlkJvapelAJ5BJjbGdTgDNYr0AoE3VCRFQVxaDMz5Wn+9iddBS9W8vAfrSnLuB2KV1QFcdxmkJt06kweGvdjGgL4Qh/upO+6UDstgRWr8BCnd0ubEnwEG/ds0T6glwzwVd3BDZPK17Uwl4NairU/aUSu6w78LD4rCk7cMalFrXp3PFEIRL+K96HazN4rj2GMVtjebDPLl9kmAlcE0ANi2kzjAZB7daPEjbpQHR67bLEjqBK/jhRGQn/8YtZlWgtTxJm/dTyFX55RVwjMEOBdwJXMB/FUainKvl2WMAWvuOB8jJUoXiKZ5QeyqAIYj27gkw+GbHd/qv3WH2NvFibLXCURxgJFUxGuAgjZKdDxR0yMaYSoYOPhrgcuqmHvJwxIA46I2jveLyS3spVjvxU6lTFwDHqZs6N2FEL2AOEyh1uhnOctquB7za0j78wDfpApNt5armBTD9U26XAXUTQdXLL4tbiMCJXpHlA7FpAB7XeaidKmbi7JS9iwoYgTtf1FPHQEHLA73oJqq226TAKBk6bQfUwhhJdZC44J2O2u9FtFdRFiQYFUOFbSxU50Dazorh+7O7Iv7ZDq7ZZ6DSztKkZZDqdxmpUm11AyqGAfWERBvwqQEap135qweJ4+xdvBzW1lQI7OJsrgTHprnRKfz2SO5Mk23PqunNnrzVO1+s97G2TEEgdEYALcTT+Sa3VsykFI7VtohxYiXUvkgySsZy6/XQmYthKMVDq6RrjeEIs8NnFPe9W3+Lev7F6uuWWodMJybI8BcqdHL+394hF7y4o9hGBOrZBxumKq3V3Pb8FDajuloApM1NPCz1NdZbP3H2wZoqHs8tX8WPCbVGAKVKMcyNdLkI5NYnPmGooxZSXsuT2psPhFBY1YKBVi8HolRJr+Ln6rrW5NYL2pjyLo3n17szR7UEOPwJoVBuDwNwl35FaOf+prV2B0KxOzJU1/C7HPCGBTvFFEyMrbJHxviBSQevH/6J96MsTb3aMmBuTzgABTRdvWmDwVlYO5AgFOpzIsZ/gYyDZFv8YKOkGOGSlM79bXM2xpPXtuecpJzK6uKl1ZV2imlCBEo25E7M6myN/R+s3d6Ed9hk19Z0KQOyE8U83W07jlcNI8+dtNlYWX/MkNpnAJxHkiAr7GoGDJbszv4GCa5bgvuWWj0noeRUWVxaHDO0uqpPl0Nabhox4u8a61oGKtXMxfHNes7cuWaUlMpULbJrp221b7S6uE39E+6MOmM4pO3zkJouXb5FyWhUjLVw+RGum0BEBQ7o2yNA0wN1szndAcbwmL+4yMeduxXx7jNaWRFv+ckgAnVO1IZajYCuVgCBKFwOj6kuUq4TgBQo2ZX5VanxoaGhcJmKgRr55Vz25iUhQGBvoIvTYiaTKrzvw33DqAbrRXZOTrYBbtNRDOlwMRXU0+x0I8BtKroaPwEG4l1v8NpgghWeD0lL1GCAnUJ8cQ7cLKTNDWsLAFX475fqavwEQ+FSvDmqA0jQ4h1ke7Wob7mmON2gSCKZAH/giUUOJNpd/v7RZLzbEt+Qa5jtCIFCagBXkPALyqryqytzsjGrkgzZ2enV5TW4ISLdwxiIgIrloAMUgO0TtaaiXtvGIDKCxceH8tsFugt8MJmR1EoIV+6BV4MbBfVb7RFtNr8t/qLLjcEvOIK7s1qG6/a8fawkSJU29ST+CWA4aeLGRdlX02RGQotbUOBUXNAyfQjuSmUN617ydtbwBqzibEUkhU5lx/wArNhIQOQ31EJs/zXCt9ygliMuV7W6H9LBO9dv7aik5BRDlePXCl+joIJfLGrJXFom8zYEoPQNlbzWR37dxqBYhxeL6oSg3xPr/4jpL67ueA9wN1vaXDXc1cMFs/yqYaiH6P1Bl8/CL8SD1Ca7thxmyLpBvb+jjEMJrSrmJEBqbzSA4S3c+AdRKjPmVOZDUvdbQm+VqYSmVsC10waRwFtMMmSnV+dXxWPRmHXkVbjdx5iarrHQ+Bq8gXvp0urqpUuL88vh/udQuZsmdR1qLbNYnTmcIP6tGcMc1sa6aULrMY95zGMe85jHPOYxj3nMYx7zmMc85jGPecxjHvOYxzzmMY95zGMe85jHPOYxj3nMY+Q3ZP8fz2ztJrNsv10AAAAASUVORK5CYII=";function Sn(e,t,i,o){return e?.find(a=>a.role==="assistant"&&a.turnId===i&&(t?Ye(a,t,o):!a.itemId||a.fromWorkbench))}function et(e,t){return t&&t!=="main"?e+"/"+t:e}function Ye(e,t,i="main"){return(e.itemId??null)===(t??null)&&(e.threadId||"main")===i}var Ge=Object.freeze({image:9,video:3,audio:3,media:12,seconds:15}),Ir=8;function Mr(e,{requireDuration:t=!0,requireVisual:i=!0}={}){let o=e.filter(s=>s.kind==="image"),a=e.filter(s=>s.kind==="video"),r=e.filter(s=>s.kind==="audio");if(o.length>Ge.image)return"\u53C2\u8003\u56FE\u50CF\u6700\u591A 9 \u5F20\u3002";if(a.length>Ge.video)return"\u53C2\u8003\u89C6\u9891\u6700\u591A 3 \u6BB5\u3002";if(r.length>Ge.audio)return"\u53C2\u8003\u97F3\u9891\u6700\u591A 3 \u6BB5\u3002";if(o.length+a.length+r.length>Ge.media)return"\u56FE\u50CF\u3001\u89C6\u9891\u548C\u97F3\u9891\u5408\u8BA1\u6700\u591A 12 \u4E2A\u3002";if(i&&r.length&&!o.length&&!a.length)return"\u53C2\u8003\u97F3\u9891\u9700\u8981\u642D\u914D\u81F3\u5C11\u4E00\u5F20\u56FE\u50CF\u6216\u4E00\u6BB5\u89C6\u9891\u3002";for(let[s,l]of[["\u89C6\u9891",a],["\u97F3\u9891",r]]){let d=0;for(let m of l){if(!Number.isFinite(m.duration)||m.duration<=0){if(t)return"\u65E0\u6CD5\u8BFB\u53D6\u53C2\u8003"+s+"\u7684\u65F6\u957F\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u53EF\u64AD\u653E\u7684\u7D20\u6750\u3002";continue}if(m.duration>Ge.seconds)return"\u6BCF\u6BB5\u53C2\u8003"+s+"\u6700\u957F 15 \u79D2\u3002";d+=m.duration}if(d-Ge.seconds>Number.EPSILON*Ge.seconds)return"\u53C2\u8003"+s+"\u7D2F\u8BA1\u65F6\u957F\u4E0D\u80FD\u8D85\u8FC7 15 \u79D2\u3002"}return""}function Ct(e){return e.filter(t=>t.kind==="link"||t.kind==="text").length>Ir?"\u6587\u6863\u548C\u7F51\u9875\u94FE\u63A5\u5408\u8BA1\u6700\u591A 8 \u4EFD\u3002":""}function di(e,t){return Mr(e,t)||Ct(e)}function mi(e,t,i){let o={requireDuration:!1},a=di(t,o);if(!a||!i||!di(e,o))return a;let r=s=>s.kind==="image"||s.kind==="video";return e.some(r)&&!t.some(r)&&t.some(s=>s.kind==="audio")?a:""}var Te=Ce(require("react"),1);var Fe=e=>"\uFFF9"+e+"\uFFFB",tt=()=>/\uFFF9([a-f\d]{32})\uFFFB/g;function jt(e,t){let i={},o=0;return{text:e.replace(tt(),(r,s,l)=>{let d=t.find(c=>c.id===s),m=d?"@"+d.title:"";return d&&(i[s]=l+o),o+=m.length-r.length,m}),offsets:i}}function It(e,t,i){let o="@"+e.title,a=i?.[e.id],r=e.preview||e.kind==="image"&&e.src||["video","audio"].includes(e.kind)&&/^\/?media-desk\/(files|assets)\//.test(e.src||"")&&zr(e);return{key:e.id,text:o,kind:e.kind,...r&&{preview:r},...Number.isSafeInteger(a)&&a>=0&&t.startsWith(o,a)&&{offset:a}}}function zr(e){return"media-desk/project/material-preview?id="+encodeURIComponent(e.itemId)+"&materialId="+encodeURIComponent(e.id)}var de=Ce(require("react"),1),Vi=require("@deepseek-ai/dsh-client-ui-primitives");var ci=/人物(?:素材|设定|设计|资产|图|参考)|角色(?:素材|设定|设计|资产|图|参考)|三视图|定妆/i,pi=/分镜环境|场景(?:素材|设定|设计|资产|图|参考)|环境(?:素材|设定|设计|资产|图|参考)|(?:人物|角色)[^。！？\n]{0,18}(?:环境|场景)/i,Er=/资产(?:图片|图|素材)|(?:素材|概念|设定|参考|角色|人物|场景|环境)图|生图|定妆|三视图|(?:生成|制作|绘制|画)[^。！？\n]{0,15}(?:人物素材|角色素材|环境素材|场景素材)/i,Dr=/(?:生成|制作|绘制|生图|画|做|创作|补齐|补充|写|设计|整理)\s*(?:[0-9]+\s*张\s*)?/i,Tr=/(?:先?别|先?不要|先?不用|暂不|无需|不需要|不必)\s*/,Ar=/资产(?:图片|图|素材)/;function ui(e){let t=e.trim().replace(/^(?:请|麻烦|帮我|给我|我想要|我要)\s*/g,"");if(/^(?:如何|怎么|怎样|什么|有哪些|可以吗|只(?:看|查|评审)|列出)/.test(t))return null;let o=t.split(/[，,。！？；;\n]+/).map(d=>d.trim()).filter(d=>{if(!d||Tr.test(d)||/^(?:参考|沿用|使用|用|引用).{0,10}(?:已有|现有|原有|当前|人物设定|角色设定)/.test(d)||/^(?:把|将).{0,70}(?:已(?:经)?生成|已有|现有|生成过).{0,60}(?:加入|导入|放入|存入|添加到)/.test(d))return!1;let m=d.replace(/(?:已(?:经)?|此前|刚才)生成|生成过|人物设计|角色设计|场景设计|环境设计/g,"");return Dr.test(m)&&[ci,pi,Ar].some(c=>c.test(d))}).join("\uFF0C");if(!o)return null;let a=ci.test(o),r=pi.test(o);if(/第\s*[\d一二三四五六七八九十]+\s*镜/.test(t)&&/分镜图|视频/.test(t)&&!/先|资产/.test(o))return null;let s=/只(?:要|写|整理|做).{0,8}(?:文字|文档)|(?:不要|不用|先别|暂不)\s*(?:生成|画|做)?\s*(?:任何)?(?:图片|图|生图)/.test(t),l=Number(/([1-9]\d?)\s*张/.exec(o)?.[1])||4;return{cast:a||!r,scenes:r||!a,images:Er.test(o)&&!s,count:l}}var ji=Ce(require("react"),1);var bi=Ce(require("react"),1);var fi={"{name}\u8BF4\u660E":"About {name}",\u8F93\u5165\u672A\u58F0\u660E:"Input not specified",\u5355\u6A21\u6001:"Single modality",\u591A\u6A21\u6001:"Multimodal",\u5DE5\u4F5C\u53F0\u9ED8\u8BA4\u6A21\u578B:"Media Desk defaults",\u5DE5\u4F5C\u53F0\u8BBE\u7F6E:"Workspace settings",\u8D26\u53F7:"Accounts",\u5185\u5BB9\u7BA1\u7406:"Content management",\u5DE5\u4F5C\u53F0\u5185\u5BB9:"Workspace content",\u5E73\u53F0\u8349\u7A3F:"Platform drafts",\u81EA\u52A8\u53D1\u5E03:"Auto-publish","\u5230\u671F\u65F6\u81EA\u52A8\u53D1\u5E03\uFF0C\u8BF7\u4FDD\u6301 Harness \u8FD0\u884C\u3002":"Publishes at the scheduled time while Harness is running.",\u6682\u65E0\u81EA\u52A8\u53D1\u5E03\u4EFB\u52A1:"No scheduled publications",\u8BBE\u7F6E\u81EA\u52A8\u53D1\u5E03:"Schedule publication",\u9009\u62E9\u5185\u5BB9:"Choose content",\u8BF7\u9009\u62E9\u5185\u5BB9:"Choose content",\u53D1\u5E03\u5E73\u53F0:"Platform",\u53D1\u5E03\u8D26\u53F7:"Account",\u8BF7\u9009\u62E9\u8D26\u53F7:"Choose an account","\u8BF7\u5148\u5728\u8D26\u53F7\u9875\u9762\u6DFB\u52A0\u5E76\u767B\u5F55\u8D26\u53F7\u3002":"Add and sign in to an account first.",\u53D1\u5E03\u65F6\u95F4:"Publish time","\u53D1\u5E03\u4F7F\u7528\u5F53\u524D\u5185\u5BB9\u751F\u6210\u7684\u5E73\u53F0\u8349\u7A3F\uFF1B\u4E4B\u540E\u4FEE\u6539\u5DE5\u4F5C\u53F0\u5185\u5BB9\u4E0D\u4F1A\u6539\u53D8\u5DF2\u5B89\u6392\u7684\u8349\u7A3F\u3002":"A platform draft is created from the current content. Later edits to the workspace content do not change that draft.","\u6B64\u5185\u5BB9\u5DF2\u6709\u5E73\u53F0\u8349\u7A3F\uFF0C\u5B9A\u65F6\u53D1\u5E03\u4F7F\u7528\u5DF2\u6709\u8349\u7A3F\uFF1B\u53EF\u5148\u5230\u5185\u5BB9\u7BA1\u7406\u4E2D\u67E5\u770B\u548C\u4FEE\u6539\u3002":"This content already has a platform draft. The existing draft will be scheduled; review or edit it in content management first.",\u786E\u8BA4\u5B9A\u65F6\u53D1\u5E03:"Schedule publication",\u7BA1\u7406\u5E73\u53F0\u8349\u7A3F:"Manage platform drafts",\u8BBE\u7F6E\u53D1\u5E03\u65F6\u95F4:"Set publication time",\u65E5\u671F:"Date",\u65F6\u95F4:"Time",\u53D1\u5E03\u65B9\u5F0F:"Publication",\u4EC5\u6392\u671F:"Plan only",\u5230\u671F\u81EA\u52A8\u53D1\u5E03:"Publish automatically","\u4EC5\u4FDD\u5B58\u6392\u671F\uFF0C\u4E0D\u4F1A\u81EA\u52A8\u53D1\u5E03\u3002":"Saves a plan without publishing automatically.","\u5B9A\u65F6\u53D1\u5E03\u4F7F\u7528\u5DF2\u6709\u5E73\u53F0\u8349\u7A3F\u3002":"The existing platform draft will be published.","\u5230\u671F\u65F6\u8BF7\u4FDD\u6301 Harness \u8FD0\u884C\u3002":"Keep Harness running at the scheduled time.","\u8BF7\u9009\u62E9\u6709\u6548\u7684\u65E5\u671F\u548C\u65F6\u95F4\u3002":"Choose a valid date and time.","\u8BF7\u9009\u62E9\u672A\u6765\u7684\u53D1\u5E03\u65F6\u95F4\u3002":"Choose a future publication time.","\u8BF7\u9009\u62E9\u53D1\u5E03\u8D26\u53F7\u3002":"Choose a publishing account.","\u4FDD\u5B58\u6392\u671F\u5931\u8D25\u3002":"Could not save the schedule.","\u5B9A\u65F6\u53D1\u5E03\u5DF2\u4FDD\u5B58\u3002":"Publication scheduled.",\u5DF2\u53D6\u6D88\u5B9A\u65F6\u53D1\u5E03:"Scheduled publication cancelled",\u53D6\u6D88\u5931\u8D25:"Cancellation failed","\u53D6\u6D88\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002":"Could not cancel. Try again.",\u9000\u56DE\u5F85\u6392\u671F:"Return to unscheduled",\u4FDD\u5B58\u6392\u671F:"Save schedule","{n} \u4E2A\u53D1\u5E03\u4EFB\u52A1\u9700\u5904\u7406":"{n} publication tasks need attention",\u53D1\u5E03\u8BB0\u5F55:"Publication record","\u53D1\u5E03\u7ED3\u679C\u5F85\u786E\u8BA4\u3002":"Please verify the publication result.","\u53D1\u5E03\u5931\u8D25\u3002":"Publication failed.",\u8FD4\u56DE\u5185\u5BB9:"Back to content",\u65B0\u5EFA\u53D1\u5E03\u8349\u7A3F:"New platform draft",\u9009\u62E9\u8349\u7A3F\u5E73\u53F0:"Choose a platform","\u9009\u62E9\u8981\u521B\u5EFA\u8349\u7A3F\u7684\u5E73\u53F0\u3002":"Choose a platform for the draft.","\u5F53\u524D\u8349\u7A3F\u4ECD\u5728\u7F16\u8F91\u6216\u5904\u7406\u4E2D\uFF0C\u8BF7\u5148\u5B8C\u6210\u3002":"Finish the current draft or operation first.",\u6587\u5B57:"Text",\u97F3\u9891:"Audio","\u6B63\u5728\u8BFB\u53D6\u6A21\u578B\u2026":"Loading models\u2026",\u8DDF\u968F\u5BF9\u8BDD\u9ED8\u8BA4\u6A21\u578B:"Follow the conversation default","\u8DDF\u968F deepOperation \u9ED8\u8BA4":"Follow the deepOperation default",\u672A\u8BBE\u7F6E:"Not set","\u5DF2\u4E0D\u53EF\u7528\uFF1A{model}":"Unavailable: {model}","\u6587\u5B57\u548C\u56FE\u7247\u751F\u6210\u4F7F\u7528\u8FD9\u91CC\u7684\u9ED8\u8BA4\u9009\u62E9\u3002\u89C6\u9891\u3001\u97F3\u9891\u9009\u62E9\u4F1A\u4FDD\u5B58\uFF0C\u5DE5\u4F5C\u53F0\u6682\u4E0D\u652F\u6301\u89C6\u9891\u6216\u97F3\u9891\u751F\u6210\u3002":"Text and image generation use these defaults. Video and audio choices are saved, but Media Desk does not yet generate video or audio.",\u6A21\u578B\u4E0E\u5DE5\u5177:"Models and tools",\u914D\u7F6E\u6A21\u578B\u4E0E\u5DE5\u5177:"Configure models and tools",\u8FD4\u56DE\u8BBE\u7F6E:"Back to settings","\u8BF7\u914D\u7F6E\u5E76\u9009\u62E9\u9ED8\u8BA4\u751F\u56FE\u6A21\u578B\u3002":"Configure and select a default image model.","\u6B63\u5728\u4F7F\u7528 deepOperation \u7684\u9ED8\u8BA4\u751F\u56FE\u6A21\u578B\uFF1A{model}":"Using the default image model in deepOperation: {model}","\u8BF7\u5728 deepOperation \u4E2D\u914D\u7F6E\u5E76\u9009\u62E9\u9ED8\u8BA4\u751F\u56FE\u6A21\u578B\u3002":"Configure and select a default image model in deepOperation.",\u81EA\u5A92\u4F53\u5DE5\u4F5C\u53F0:"Media Desk",\u5DE5\u4F5C\u53F0\u5BFC\u822A:"Desk navigation",\u53D1\u5E03:"Publish",\u5DE5\u5177:"Tools","\u7075\u611F\uFF08\u5BFC\u822A\uFF09":"Ideas",\u7075\u611F:"Idea",\u5185\u5BB9:"Content",\u5236\u4F5C:"Create",\u6392\u671F:"Schedule",\u590D\u76D8:"Insights",\u6280\u80FD\u4E0E\u98CE\u683C:"Skills & styles",\u98CE\u683C:"Style",\u64A4\u9500\u4E0A\u4E00\u6B65:"Undo",\u8BBE\u7F6E:"Settings",\u52A9\u624B:"Assistant","\u5DE5\u4F5C\u53F0\u52A0\u8F7D\u5931\u8D25\uFF1A{error}":"Couldn\u2019t load Media Desk: {error}",\u91CD\u8BD5:"Retry","\u6B63\u5728\u94FA\u5F00\u7075\u611F\u2026":"Loading your ideas\u2026","\u73B0\u5728\u770B\u5230\u7684\u5185\u5BB9\u90FD\u662F\u793A\u4F8B\uFF0C\u53EF\u4EE5\u4E00\u952E\u6E05\u7A7A":"You\u2019re looking at sample data. Clear it whenever you\u2019re ready.",\u6E05\u7A7A\u793A\u4F8B\u6570\u636E:"Clear sample data",\u6E05\u7A7A:"Clear","\u793A\u4F8B\u6570\u636E \xB7 \u6E05\u7A7A":"Clear sample data",\u8BB0\u4E0B\u4E00\u4E2A\u7075\u611F:"New idea",\u8BB0\u4E0B\u7075\u611F:"Add idea","\u627E\u5230 {n} \u6761\u76F8\u5173\u7684\u7075\u611F\uFF0C\u653E\u5728\u4E86\u65C1\u8FB9":"Pulled {n} related idea{s} in close",\u653E\u56DE\u53BB:"Put back",\u7B14\u8BB0:"Note",\u91D1\u53E5:"Quote",\u94FE\u63A5:"Link","\u56FE\u7247/\u89C6\u9891":"Image/video","\u4F1A\u81EA\u52A8\u8BFB\u53D6\u9875\u9762\u7684\u6807\u9898\u3001\u7B80\u4ECB\u548C\u5C01\u9762\u3002":"We\u2019ll pull in the page title, summary and cover.",\u9009\u62E9\u56FE\u7247\u6216\u89C6\u9891:"Choose images or videos",\u8FD9\u53E5\u8BDD:"Quote",\u60F3\u6CD5:"Idea","\u597D\u7684\u9009\u9898\u4E0D\u662F\u60F3\u51FA\u6765\u7684\u2026\u2026":"The best topics aren\u2019t invented. They\u2019re noticed\u2026","\u60F3\u5230\u4EC0\u4E48\u5C31\u5199\u4EC0\u4E48\uFF0C\u4E4B\u540E\u518D\u8BA9\u52A9\u624B\u8865\u5168\u3002":"Write whatever comes to mind. The assistant can fill in the rest.",\u4FDD\u5B58\u7075\u611F:"Save idea",\u53D6\u6D88:"Cancel",\u4FDD\u5B58:"Save","\u4FDD\u5B58\u4E2D\u2026":"Saving\u2026",\u5220\u9664:"Delete",\u5173\u95ED:"Close",\u64A4\u9500:"Undo",\u52A9\u624B\u6A21\u578B:"Assistant model",\u8DDF\u968F\u9ED8\u8BA4:"Follow default","\u4E0D\u6307\u5B9A\u65F6\uFF0C\u52A9\u624B\u8DDF\u968F DeepSeek Harness \u7684\u9ED8\u8BA4\u6A21\u578B\u3002":"When unset, the assistant follows the DeepSeek Harness default model.","\u6B63\u5728\u8BFB\u53D6\u53EF\u7528\u6A21\u578B\u2026":"Loading available models\u2026","\u8FD8\u6CA1\u6709\u5DF2\u63A5\u5165\u7684\u6A21\u578B\u63D0\u4F9B\u65B9\u3002":"No model providers are connected yet.",\u52A9\u624B\u6A21\u578B\u5DF2\u5207\u6362:"Assistant model switched"};var gi={\u590D\u76D8\u89C6\u56FE:"Review view",\u63A2\u7D22\u4F5C\u54C1:"Explore projects",\u63A2\u7D22:"Explore",\u6570\u636E\u590D\u76D8:"Analytics","\u6B63\u5728\u52A0\u8F7D\u4F5C\u54C1\u2026":"Loading projects\u2026",\u7075\u611F:"Idea",\u5927\u7EB2:"Outline",\u8349\u7A3F:"Draft",\u5F85\u53D1\u5E03:"Ready",\u5DF2\u53D1\u5E03:"Published",\u56FE\u7247:"Image",\u89C6\u9891:"Video",\u7F51\u9875:"Web",\u91D1\u53E5:"Quote",\u7B14\u8BB0:"Note",\u516C\u4F17\u53F7:"WeChat",\u5C0F\u7EA2\u4E66:"RedNote",\u6296\u97F3:"Douyin",B\u7AD9:"Bilibili",\u89C6\u9891\u53F7:"WeChat Channels",X:"X",TikTok:"TikTok",Instagram:"Instagram",YouTube:"YouTube",\u79D1\u6280\u6570\u7801:"Tech",\u65C5\u884C\u63A2\u5E97:"Travel & food","Vlog \u751F\u6D3B":"Lifestyle",\u89C2\u70B9\u8BA4\u77E5:"Opinion",\u5E72\u8D27\u6559\u7A0B:"Tutorials",\u79CD\u8349\u6D4B\u8BC4:"Reviews",\u60C5\u611F\u6545\u4E8B:"Stories",\u70ED\u70B9\u8D44\u8BAF:"News",\u672A\u6392\u671F:"Not scheduled",\u4ECA\u5929:"Today",\u660E\u5929:"Tomorrow",\u540E\u5929:"In 2 days",\u6628\u5929:"Yesterday","{n}\u5929\u524D":"{n} days ago",\u5929:"days","\u5929|1":"day",\u6761:"",\u4E2A:"","\u3001":", ","\uFF0C":",","\u3002":".","\u8BF7\u6C42\u5931\u8D25\uFF08{status}\uFF09":"Request failed ({status})",\u64CD\u4F5C:"Action","\u5DF2\u64A4\u9500\uFF1A{label}":"Undone: {label}",\u8BBE\u7F6E\u5DF2\u4FDD\u5B58:"Settings saved","\u5173\u4E8E{label}\u300C{quote}\u300D\uFF1A{text}":"About {label} \u201C{quote}\u201D: {text}","\u5173\u4E8E{label}\uFF1A{text}":"About {label}: {text}","\u5DF2\u4FDD\u5B58\u5230 {path}":"Saved to {path}",\u5DF2\u6536\u85CF\u4E3A\u7075\u611F:"Saved as an idea",\u4E0A\u4F20\u5931\u8D25:"Upload failed","\u6536\u85CF {title}":"Save {title}",\u5DF2\u4FDD\u5B58\u7075\u611F:"Idea saved","\u8BFB\u53D6\u4E3B\u9875\u5931\u8D25\uFF1A{error}":"Couldn\u2019t read the profile: {error}",\u5DF2\u66F4\u65B0\u8D26\u53F7\u6863\u6848:"Account profile updated","\u98CE\u683C\u63D0\u70BC\u597D\u4E86\uFF0C\u6709 1 \u4E2A\u94FE\u63A5\u6CA1\u6293\u5230":"Style learned. 1 link couldn\u2019t be read","\u98CE\u683C\u63D0\u70BC\u597D\u4E86\uFF0C\u6709 {n} \u4E2A\u94FE\u63A5\u6CA1\u6293\u5230":"Style learned. {n} links couldn\u2019t be read","\u98CE\u683C\u63D0\u70BC\u597D\u4E86\uFF0C\u4E4B\u540E\u5C31\u6309\u5B83\u5199":"Style learned. New drafts will use it","\uFF0C\u82B1\u8D39 ${cost}":" \xB7 ${cost}","\u8BFB\u5230 {name} \u7684 1 \u6761\u5185\u5BB9\uFF0C\u65B0\u589E {added} \u6761":"Imported 1 post from {name} ({added} new)","\u8BFB\u5230 {name} \u7684 {count} \u6761\u5185\u5BB9\uFF0C\u65B0\u589E {added} \u6761":"Imported {count} posts from {name} ({added} new)","{what}{spent}\u3002\u98CE\u683C\u6CA1\u63D0\u70BC\u6210\uFF1A{error}":"{what}{spent}. Couldn\u2019t learn the style: {error}","{what}\uFF0C\u5DF2\u63D0\u70BC\u6210\u98CE\u683C{spent}":"{what}. Style learned{spent}","\u4ECE\u6570\u636E\u91CC\u63D0\u70BC\u51FA 1 \u6761\u65B0\u89C4\u5219\uFF0C\u7B49\u4F60\u786E\u8BA4":"Found 1 new rule for you to review","\u4ECE\u6570\u636E\u91CC\u63D0\u70BC\u51FA {n} \u6761\u65B0\u89C4\u5219\uFF0C\u7B49\u4F60\u786E\u8BA4":"Found {n} new rules for you to review",\u76EE\u524D\u7684\u6570\u636E\u8FD8\u63D0\u70BC\u4E0D\u51FA\u65B0\u89C4\u5219:"Not enough data for new rules yet","\u5DF2\u5BFC\u51FA Skill\uFF1A{name}\uFF081 \u6761\u89C4\u5219\uFF09":"Exported skill \u201C{name}\u201D (1 rule)","\u5DF2\u5BFC\u51FA Skill\uFF1A{name}\uFF08{n} \u6761\u89C4\u5219\uFF09":"Exported skill \u201C{name}\u201D ({n} rules)","\u6BCF\u65E5\u64AD\u653E\u8D8B\u52BF\uFF0C\u5171 {n} \u5929\uFF0C\u5CF0\u503C {peak}":"Daily views over {n} days, peak {peak}","\u6BCF\u65E5\u4E92\u52A8\u8D8B\u52BF\uFF0C\u5171 {n} \u5929\uFF0C\u5CF0\u503C {peak}":"Daily engagement over {n} days, peak {peak}","1 \u64AD\u653E":"1 view","{n} \u64AD\u653E":"{n} views","1 \u4E92\u52A8":"1 engagement","{n} \u4E92\u52A8":"{n} engagements",\u5F55\u5165\u4E00\u6761\u6570\u636E:"Add stats",\u5BF9\u5E94\u5185\u5BB9:"Piece",\u4E0D\u5173\u8054\u5185\u5BB9:"None",\u5E73\u53F0:"Platform",\u65E5\u671F:"Date","\u64AD\u653E / \u9605\u8BFB":"Views / reads",\u70B9\u8D5E:"Likes",\u8BC4\u8BBA:"Comments",\u6536\u85CF:"Saves",\u5F55\u5165\u6570\u636E:"Add stats","\u7C98\u8D34 CSV \u6570\u636E":"Paste CSV",\u5BFC\u5165:"Import","\u6BCF\u884C\u4E00\u6761\uFF1A\u65E5\u671F,\u5E73\u53F0,\u9605\u8BFB,\u70B9\u8D5E,\u8BC4\u8BBA,\u8F6C\u53D1,\u6536\u85CF":"One row per post: date, platform, views, likes, comments, shares, saves","2026-10-30,\u516C\u4F17\u53F7,3200,120,18,40,66":"2026-10-30,WeChat,3200,120,18,40,66","\u5BFC\u5165 1 \u6761\u6570\u636E":"Imported 1 row","\u5BFC\u5165 {n} \u6761\u6570\u636E":"Imported {n} rows","\u5BFC\u5165 {n} \u6761\uFF0C\u7B2C {rows} \u884C\u683C\u5F0F\u4E0D\u5BF9":"Imported {n}. Skipped rows with the wrong format: {rows}",\u8D26\u53F7\u540C\u6B65\u72B6\u6001:"Account sync status",\u7B49\u5F85\u540C\u6B65:"Waiting to sync","\u6B63\u5728\u540C\u6B65\u2026":"Syncing\u2026",\u5F85\u767B\u5F55:"Sign in to sync",\u7A0D\u540E\u91CD\u8BD5:"Try again later","\u5DF2\u8BFB\u53D6 {n} \u7BC7\u4F5C\u54C1":"Read {n} posts","{n} \u7BC7\u4F5C\u54C1\u6682\u65E0\u6307\u6807":"Metrics unavailable for {n} posts",\u4E3B\u9875\u5DF2\u52A0\u8F7D\u7B14\u8BB0:"Notes loaded on the profile",\u6309\u5DF2\u8BB0\u5F55\u4E92\u52A8:"By recorded engagement",\u6309\u64AD\u653E\u91CF:"By views","{n} \u8D5E":"{n} likes","{n} \u6536\u85CF":"{n} saves",\u4EC5\u90E8\u5206\u4F5C\u54C1:"Partial list","\u4E0A\u6B21\u540C\u6B65 {time}":"Last synced {time}","{n} \u7C89\u4E1D":"{n} followers","{n} \u83B7\u8D5E\u4E0E\u6536\u85CF":"{n} likes and saves","\u6B63\u5728\u8BFB\u53D6\u8FD0\u8425\u6570\u636E\u2026":"Loading account insights\u2026",\u7ACB\u5373\u540C\u6B65:"Sync now",\u7BA1\u7406\u53D1\u5E03\u8D26\u53F7:"Manage publishing accounts",\u8D26\u53F7\u8FD0\u8425\u6570\u636E:"Account insights","\u767B\u5F55\u53D1\u5E03\u8D26\u53F7\uFF0C\u67E5\u770B\u8FD0\u8425\u6570\u636E":"Sign in to see account insights","\u767B\u5F55\u540E\u81EA\u52A8\u540C\u6B65\uFF0C\u5DE5\u4F5C\u53F0\u8FD0\u884C\u65F6\u6BCF\u5C0F\u65F6\u66F4\u65B0\u3002":"Syncs after sign-in and hourly while the workspace is running.",\u6BCF\u65E5\u64AD\u653E\u53D8\u5316:"Daily change in views",\u6BCF\u65E5\u4E92\u52A8\u53D8\u5316:"Daily change in engagement","\u9996\u6B21\u540C\u6B65\u5EFA\u7ACB\u57FA\u7EBF\u3002\u540E\u7EED\u51C0\u53D8\u5316\u8BA1\u5165\u540C\u6B65\u5F53\u5929\uFF0C\u624B\u52A8\u8BB0\u5F55\u6309\u586B\u5199\u65E5\u671F\u7EDF\u8BA1\u3002":"The first sync sets the baseline. Net changes appear on the day they are observed. Manual entries use their recorded date.",\u5BFC\u5165\u8D26\u53F7\u6570\u636E:"Import account","\u7C98\u8D34 CSV":"Paste CSV","\u53D1\u5E03\u4E4B\u540E\uFF0C\u628A\u6570\u636E\u5F55\u8FDB\u6765\uFF0C":"Publish something and add its stats,","\u8FD9\u91CC\u5C31\u5F00\u59CB\u66FF\u4F60\u590D\u76D8\u3002":"and this page turns them into insights.","1 \u6761\u5185\u5BB9":"1 piece",\u5E26\u6765\u4E86:"drew","1 \u6B21\u64AD\u653E":"1 view","{n} \u6B21\u64AD\u653E":"{n} views","1 \u6B21\u4E92\u52A8":"1 engagement","{n} \u6B21\u4E92\u52A8":"{n} engagements",\u8868\u73B0\u6700\u597D\u7684\u662F:"led by",\u4E92\u52A8\u7387:"Engagement rate",\u603B\u4E92\u52A8:"Total engagement",\u7C89\u4E1D:"Followers","\u5E73\u53F0\uFF08\u6570\u91CF\uFF09":"Platforms",\u793A\u4F8B\u6570\u636E:"Sample data",\u6BCF\u65E5\u64AD\u653E:"Daily views",\u6BCF\u65E5\u4E92\u52A8:"Daily engagement",\u663E\u793A\u65B9\u5F0F:"View",\u56FE:"Chart",\u8868:"Table",\u64AD\u653E:"Views",\u4E92\u52A8:"Engagement",\u5E73\u53F0\u5206\u5E03:"By platform",\u5404\u5E73\u53F0\u64AD\u653E:"Views by platform",\u5404\u5E73\u53F0\u4E92\u52A8:"Engagement by platform","{platform}\uFF1A{views} \u64AD\u653E\uFF0C{likes} \u8D5E\uFF0C{saves} \u6536\u85CF":"{platform}: {views} views, {likes} likes, {saves} saves","{platform}\uFF1A{likes} \u8D5E\uFF0C{saves} \u6536\u85CF":"{platform}: {likes} likes, {saves} saves",\u8868\u73B0\u6700\u597D\u7684\u5185\u5BB9:"Top pieces","{likes} \u8D5E \xB7 {saves} \u6536\u85CF":"{likes} likes \xB7 {saves} saves",\u7ED9\u4F60\u7684\u5EFA\u8BAE:"Suggestions",\u91CD\u65B0\u5206\u6790:"Analyze again","\u542F\u7528\u89C4\u5219\u300C{name}\u300D":"Turn on rule \u201C{name}\u201D",\u5199\u8FDB\u89C4\u5219:"Add to rules","\u70B9\u300C\u91CD\u65B0\u5206\u6790\u300D\uFF0C\u4ECE\u73B0\u6709\u6570\u636E\u91CC\u627E\u51FA\u503C\u5F97\u575A\u6301\u7684\u505A\u6CD5\u3002":"Click Analyze again to find what\u2019s working in your data.",\u6DFB\u52A0\u6211\u7684\u98CE\u683C:"Add my style",\u8D34\u5185\u5BB9:"Paste posts",\u8D34\u94FE\u63A5:"Paste links",\u5185\u5BB9:"Content","\u8D34\u51E0\u7BC7\u4F60\u5199\u8FC7\u7684\u7A3F\u5B50\uFF0C\u8D8A\u591A\u8D8A\u51C6\u3002":"Paste a few posts you\u2019ve written. The more you add, the better the match.","\u4F60\u81EA\u5DF1\u53D1\u8FC7\u7684\u5185\u5BB9\u94FE\u63A5\n\u4E00\u884C\u4E00\u4E2A\uFF0C\u6700\u591A 5 \u4E2A":`Links to posts you published
One per line, up to 5`,"\u53EA\u8BFB\u516C\u5F00\u9875\u9762\u3002\u5C0F\u7EA2\u4E66\u3001\u6296\u97F3\u3001B \u7AD9\u548C TikTok\u3001Instagram\u3001X \u8981\u767B\u5F55\u624D\u80FD\u770B\uFF0C":"Only public pages can be read. Social platforms like TikTok, Instagram and X require sign-in, so ",\u6539\u7528\u5BFC\u5165\u8D26\u53F7:"import your account instead","\u540D\u5B57\uFF08\u53EF\u9009\uFF09":"Name (optional)",\u6BD4\u5982\u6211\u7684\u53E3\u64AD\u98CE\u683C:"e.g. My voiceover style",\u53D6\u6D88:"Cancel","\u6B63\u5728\u63D0\u70BC\u2026":"Learning\u2026",\u63D0\u70BC\u98CE\u683C:"Learn style",\u7F16\u8F91\u98CE\u683C:"Edit style",\u540D\u5B57:"Name",\u56FE\u6807:"Icon","\u4E00\u4E2A emoji":"One emoji",\u4E00\u53E5\u8BDD\u6982\u62EC:"Summary",\u8BED\u6C14:"Tone",\u53E5\u5F0F:"Sentences",\u5F00\u5934:"Openings",\u7ED3\u6784:"Structure",\u5E38\u7528\u8BCD:"Go-to phrases",\u7528\u987F\u53F7\u5206\u9694:"Separate with commas",\u7EDD\u4E0D\u8981:"Avoid",\u4FEE\u6539\u98CE\u683C:"Edit style","\u5220\u9664\u98CE\u683C\u300C{name}\u300D":"Delete style \u201C{name}\u201D",\u6B63\u5728\u4F7F\u7528:"In use",\u624B\u52A8:"Manual","\u7F16\u8F91\u300C{name}\u300D":"Edit \u201C{name}\u201D",\u5207\u6362\u98CE\u683C:"Switch style",\u4E0D\u7528\u4E86:"Stop using",\u7528\u8FD9\u4E2A\u5199:"Use this",\u542F\u7528:"Turn on","\u505C\u7528\u89C4\u5219\u300C{name}\u300D":"Turn off rule \u201C{name}\u201D",\u505C\u7528:"Turn off","\u5220\u9664\u89C4\u5219\u300C{name}\u300D":"Delete rule \u201C{name}\u201D",\u73B0\u5728\u6309:"Writing in the","\u7684\u98CE\u683C\u5199\u3002":"style.","\u9009\u4E00\u79CD\u9884\u8BBE\u76F4\u63A5\u5F00\u5199\uFF0C":"Pick a preset and start writing,","\u6216\u8005\u6293\u81EA\u5DF1\u7684\u8D26\u53F7\uFF0C\u63D0\u70BC\u4F60\u7684\u98CE\u683C\u3002":"or import your account to learn your own style.",\u6293\u6211\u7684\u8D26\u53F7:"Import account",\u6211\u7684\u98CE\u683C:"My styles",\u98CE\u683C\u5206\u7C7B:"Style categories",\u521B\u4F5C\u9879\u76EE:"Projects","\u4ECA\u5929\u8981\u505A\u70B9\u4EC0\u4E48\uFF1F":"What would you like to create today?",\u641C\u7D22\u9879\u76EE:"Search projects","\u6CA1\u6709\u5339\u914D\u7684\u9879\u76EE\u3002":"No matching projects.",\u65B0\u5EFA\u521B\u4F5C\u9879\u76EE:"New project",\u65B0\u5EFA\u9879\u76EE:"New project","\u7528\u7B80\u62A5\u548C\u7D20\u6750\u5F00\u542F\u4E00\u4E2A\u521B\u4F5C\u9879\u76EE\u3002":"Start a creative project with a brief and materials.",\u521B\u4F5C\u4E0E\u5DE5\u4F5C\u53F0\u5BF9\u8BDD:"Create or ask the workspace",\u521B\u4F5C\u4E0E\u5DE5\u4F5C\u53F0\u6D88\u606F:"Creative request or workspace message",\u672C\u6B21\u56DE\u590D:"Current reply","\u8F93\u5165\u521B\u4F5C\u8BF7\u6C42\u3001\u67E5\u8BE2\u6392\u671F\uFF0C\u6216\u8BB0\u4E0B\u4E00\u4E2A\u7075\u611F\u2026":"Start a project, check the schedule, or save an idea\u2026",\u6296\u97F3\u4EFF\u62CD:"Douyin remake","\u7C98\u8D34\u6296\u97F3\u94FE\u63A5\uFF0C\u6216\u586B\u5199\u5176\u4ED6\u53C2\u8003\u89C6\u9891\u548C\u521B\u4F5C\u8981\u6C42\u2026":"Paste a Douyin link, or enter another video reference and your brief\u2026","\u627E\u4E0D\u5230\u8FD9\u4E2A\u6280\u80FD\uFF0C\u8BF7\u4ECE\u6280\u80FD\u5217\u8868\u4E2D\u9009\u62E9\u3002":"Skill not found. Select one from the skills list.","\u8BF7\u5199\u4E0B\u521B\u4F5C\u4E3B\u9898\u6216\u7B80\u62A5\u3002":"Enter a topic or creative brief.","\u521B\u5EFA\u9879\u76EE\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002":"Could not create the project. Try again.","\u53D1\u9001\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002":"Could not send the message. Try again.",\u521B\u4F5C\u7B80\u62A5:"Creative brief",\u63A8\u8350\u6280\u80FD:"Recommended skills",\u4ECE\u7075\u611F\u505A\u89C6\u9891:"Create a video from an idea",\u53C2\u8003\u89C6\u9891\u4EFF\u5236:"Remake a reference video",\u5185\u5BB9\u7B56\u5212:"Content planning",\u6296\u97F3\u5185\u5BB9\u521B\u4F5C:"Douyin content creation",\u56FE\u7247\u4E0E\u89C6\u9891\u751F\u6210:"Image and video generation",\u5C0F\u7EA2\u4E66\u56FE\u6587\u521B\u4F5C:"RedNote post creation","\u7528\u4E00\u53E5\u7075\u611F\u521B\u5EFA\u53EF\u7F16\u8F91\u7684\u89C6\u9891\u5206\u955C\u3002":"Make an editable storyboard from a video idea.","\u7528\u53C2\u8003\u89C6\u9891\u7684\u955C\u5934\u548C\u8282\u594F\u521B\u4F5C\u65B0\u5185\u5BB9\u3002":"Use a reference video\u2019s shots and pacing to create new content.",\u53C2\u8003\u89C6\u9891\u94FE\u63A5:"Reference video link","\u7C98\u8D34\u53C2\u8003\u89C6\u9891\u94FE\u63A5\uFF0C\u5199\u4E0B\u65B0\u4E3B\u9898\u548C\u521B\u4F5C\u8981\u6C42\u2026":"Paste a reference video link and describe what to create\u2026","\u8BF7\u8865\u5145\u65B0\u89C6\u9891\u7684\u4E3B\u9898\u6216\u521B\u4F5C\u8981\u6C42\u3002":"Describe the subject or requirements for the new video.","\u5199\u4E0B\u4E00\u4E2A\u89C6\u9891\u7075\u611F\uFF0C\u53EF\u52A0\u4E0A\u76EE\u6807\u65F6\u957F\u548C\u98CE\u683C\u2026":"Enter a video idea, with an optional duration and style\u2026","\u8BF7\u7C98\u8D34\u5B8C\u6574\u7684\u89C6\u9891\u94FE\u63A5\uFF0C\u6216\u4E0A\u4F20\u672C\u5730\u89C6\u9891\u3002":"Paste a full video link or upload a local video.","\u8F93\u5165\u521B\u4F5C\u7B80\u62A5\u2026":"Enter a creative brief\u2026",\u5F00\u59CB\u521B\u4F5C:"Start project","\u6B63\u5728\u521B\u5EFA\u2026":"Creating project\u2026",\u6DFB\u52A0\u7D20\u6750:"Add material","\u4E0A\u4F20\u56FE\u7247\u3001\u89C6\u9891\u3001\u97F3\u9891\u6216\u6587\u6863":"Upload images, video, audio or documents","\u5DF2\u63D0\u53D6\u524D 8,000 \u5B57":"First 8,000 characters extracted","\u4EC5\u539F\u4EF6\uFF0C\u65E0\u53EF\u63D0\u53D6\u6587\u5B57":"Original file only \xB7 no extractable text",\u6DFB\u52A0\u94FE\u63A5:"Add link",\u5173\u95ED\u94FE\u63A5\u8F93\u5165:"Close link input",\u53D9\u4E8B\u98CE\u683C:"Narrative style",\u6280\u80FD:"Skill",\u9009\u62E9\u9879\u76EE\u6280\u80FD:"Choose project skill",\u9009\u62E9\u9879\u76EE\u98CE\u683C:"Choose project style",\u641C\u7D22\u6280\u80FD:"Search skills",\u641C\u7D22\u98CE\u683C:"Search styles",\u98CE\u683C\u9884\u89C8:"Style preview",\u6682\u65E0\u98CE\u683C\u6837\u7247:"No sample yet",\u4E0D\u4F7F\u7528\u6280\u80FD:"No skill","\u6280\u80FD\u7528\u4E8E\u6307\u5BFC\u5F53\u524D\u9879\u76EE\u7684\u521B\u4F5C\u3002":"Skills guide creation in this project.","\u5DF2\u9009\u6280\u80FD\u300C{name}\u300D\u4E0D\u53EF\u7528\uFF0C\u8BF7\u66F4\u6362\u6216\u6E05\u9664\u3002":"The selected skill \u201C{name}\u201D is unavailable. Choose another or clear it.","\u6B63\u5728\u8BFB\u53D6\u6280\u80FD\u2026":"Loading skills\u2026","\u6CA1\u6709\u53EF\u7528\u7684\u672C\u673A\u6280\u80FD\u3002":"No installed skills are available.","\u6CA1\u6709\u5339\u914D\u7684\u7ED3\u679C\u3002":"No matches.","\u9879\u76EE\u8BBE\u7F6E\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002":"Couldn\u2019t save project settings. Try again.",\u8DDF\u968F\u5DE5\u4F5C\u53F0:"Use workspace style","\u8DDF\u968F\u5DE5\u4F5C\u53F0\uFF08{name}\uFF09":"Use workspace style ({name})",\u65E0\u53D9\u4E8B\u98CE\u683C:"No narrative preset",\u4FDD\u5B58\u521B\u4F5C\u98CE\u683C:"Save project style",\u9009\u62E9\u6A21\u578B:"Choose models",\u6682\u4E0D\u53EF\u7528:"Unavailable",\u9009\u62E9\u6280\u80FD:"Choose a skill","MiniMax \u6280\u80FD\u76EE\u5F55":"MiniMax skill catalogue","\u6B63\u5728\u8BFB\u53D6\u6280\u80FD\u76EE\u5F55\u2026":"Loading skills\u2026","\u6280\u80FD\u76EE\u5F55\u6682\u4E0D\u53EF\u7528\uFF0C\u7A0D\u540E\u81EA\u52A8\u91CD\u8BD5\u3002":"The skill catalogue is unavailable. It will retry shortly.",\u4EC5\u672C\u6B21:"This message only",\u5F53\u524D\u5BF9\u8BDD:"This conversation",\u6A21\u578B\u7C7B\u522B:"Model category",\u641C\u7D22\u6A21\u578B:"Search models",\u8DDF\u968F\u9ED8\u8BA4\u6A21\u578B:"Use default model","\u6682\u65E0\u53EF\u9009\u6A21\u578B\u3002":"No models are configured.","\u6B63\u5728\u8BFB\u53D6\u2026":"Loading\u2026",\u672C\u6B21\u6D88\u606F\u4F7F\u7528:"Used for this message","\u79FB\u9664 {name}":"Remove {name}","\u5BF9\u8BDD\u6A21\u578B\u4F1A\u5728\u5F53\u524D\u5BF9\u8BDD\u4E2D\u6CBF\u7528\u3002\u9009\u62E9\u201C\u8DDF\u968F\u9ED8\u8BA4\u6A21\u578B\u201D\u65F6\u4F7F\u7528\u8FD9\u91CC\u7684\u8BBE\u7F6E\u3002":"The chat model stays selected for this conversation. Choosing the default uses these settings.",\u6CBF\u7528\u7A3F\u4EF6\u7684\u539F\u5206\u955C:"Reuse original draft shots",\u5168\u90E8:"All",\u5199\u4F5C\u89C4\u5219:"Writing rules",\u521B\u4F5C\u98CE\u683C:"Creative styles",\u5BF9\u8BDD\u6280\u80FD:"Chat skills","{name} \xB7 {action}":"{name} \xB7 {action}","\u6837\u7247 \xB7 {name}":"Sample \xB7 {name}","{name} \u7684\u56FE\u7247\u6837\u7247":"Image sample for {name}",\u6837\u7247\u7C7B\u578B:"Sample type",\u6837\u7247\u63D0\u793A\u8BCD:"Sample prompt","\u89C6\u9891 \xB7 5 \u79D2":"Video \xB7 5 seconds","\u6B63\u5728\u751F\u6210\u6837\u7247\u2026":"Generating sample\u2026","\u6837\u7247\u751F\u6210\u4E2D\u2026":"Generating sample\u2026",\u751F\u6210\u6837\u7247:"Generate sample",\u67E5\u770B\u6837\u7247:"View sample",\u751F\u6210\u5E76\u8BBE\u4E3A\u5C01\u9762:"Generate and set as cover",\u7EE7\u7EED\u67E5\u8BE2\u539F\u4EFB\u52A1:"Check the existing job",\u6BCF\u79CD\u98CE\u683C\u90FD\u4F1A\u9075\u5B88:"Applied to every style",\u4ECE\u6570\u636E\u4E2D\u5B66\u4E60:"Learn from data","\u5BFC\u51FA\u4E3A Skill":"Export as skill","\u5728\u5BF9\u8BDD\u91CC\u8BF4\u300C\u4EE5\u540E\u6807\u9898\u90FD\u4E0D\u8981\u8D85\u8FC7 20 \u4E2A\u5B57\u300D\uFF0C\u8FD9\u91CC\u5C31\u4F1A\u591A\u4E00\u6761\u3002":"Tell the assistant \u201CFrom now on, keep titles under 10 words\u201D and a rule shows up here.","monid keys add -k \u4F60\u7684\u5BC6\u94A5 -l main":"monid keys add -k YOUR_KEY -l main",\u5DF2\u590D\u5236:"Copied","\u590D\u5236\u5931\u8D25\uFF1A{error}":"Couldn\u2019t copy: {error}",\u590D\u5236:"Copy","\u5C0F\u7EA2\u4E66\u3001\u6296\u97F3\u3001B \u7AD9\u3001TikTok\u3001Instagram \u548C X \u7684\u6570\u636E\u8981\u901A\u8FC7 Monid \u8BFB\u53D6\u3002\u5B83\u662F\u7B2C\u4E09\u65B9\u6570\u636E\u670D\u52A1\uFF0C\u6309\u6B21\u6536\u8D39\uFF0C\u4E00\u4E2A\u8D26\u53F7\u5927\u7EA6\u51E0\u5206\u94B1\u3002":"TikTok, Instagram, X, RedNote, Douyin and Bilibili data comes through Monid, a third-party data service that charges per request. Importing an account usually costs a few cents.","\u628A\u8FD9\u53E5\u8BDD\u53D1\u7ED9 DeepSeek Harness \u7684\u65B0\u4F1A\u8BDD":"Send this to a new DeepSeek Harness session","\u5B83\u4F1A\u5E2E\u4F60\u88C5\u597D Monid\u3002":"It will install Monid for you.",\u590D\u5236\u5B89\u88C5\u6307\u4EE4:"Copy install command","\u6CE8\u518C Monid\uFF0C\u521B\u5EFA\u4E00\u4E2A\u5BC6\u94A5":"Sign up for Monid and create an API key","\u4F59\u989D\u4E0D\u591F\u7684\u8BDD\u8981\u5148\u5145\u503C\u3002":"Add credit first if your balance is low.",\u5728\u7EC8\u7AEF\u91CC\u4FDD\u5B58\u5BC6\u94A5:"Save the key in your terminal","\u5BC6\u94A5\u4E0D\u8981\u53D1\u5728\u804A\u5929\u91CC\u3002":"Don\u2019t paste the key into chat.",\u590D\u5236\u4FDD\u5B58\u5BC6\u94A5\u7684\u547D\u4EE4:"Copy command","Monid \u5DF2\u7ECF\u88C5\u597D\uFF0C\u8FD8\u5DEE\u7B2C 3 \u6B65\u7684\u5BC6\u94A5\u3002":"Monid is installed. Finish step 3 to add your key.","\u6B63\u5728\u68C0\u67E5\u2026":"Checking\u2026","\u6211\u88C5\u597D\u4E86\uFF0C\u68C0\u67E5\u4E00\u4E0B":"Done, check again",\u4F60\u7684\u8D26\u53F7\u4E3B\u9875\u94FE\u63A5:"Your profile link","\u5C0F\u7EA2\u4E66\u3001\u6296\u97F3\u3001B \u7AD9\u3001TikTok\u3001Instagram \u6216 X \u7684\u4E3B\u9875\u94FE\u63A5\uFF0CApp \u5206\u4EAB\u51FA\u6765\u7684\u6587\u5B57\u4E5F\u53EF\u4EE5":"A TikTok, Instagram, X, RedNote, Douyin or Bilibili profile link. Text copied from the app\u2019s Share button works too.","\u8BF7\u53EA\u6293\u81EA\u5DF1\u7684\u8D26\u53F7\u3002\u4F1A\u8BFB\u53D6\u6700\u8FD1 20 \u6761\u516C\u5F00\u5185\u5BB9\u548C\u4E92\u52A8\u6570\u636E\uFF0C\u653E\u8FDB\u5185\u5BB9\u548C\u590D\u76D8\uFF0C\u5E76\u63D0\u70BC\u6210\u4F60\u7684\u98CE\u683C\u3002":"Only import accounts you own. We\u2019ll read your latest 20 public posts and their engagement, add them to Content and Insights, and learn your style from them.","\u94FE\u63A5\u4F1A\u53D1\u7ED9 Monid \u548C\u5B83\u7684\u6570\u636E\u670D\u52A1\u5546\u3002\u53EA\u80FD\u8BFB\u5230\u516C\u5F00\u5185\u5BB9\uFF0C\u540E\u53F0\u624D\u6709\u7684\u6570\u636E\uFF08\u5982\u5C0F\u7EA2\u4E66\u548C\u6296\u97F3\u7684\u64AD\u653E\u91CF\uFF09\u8BFB\u4E0D\u5230\u3002":"Your link is sent to Monid and its data providers. Only public data is available, so dashboard-only stats like RedNote and Douyin views can\u2019t be read.","Monid \u4F59\u989D ${value}":"Monid balance ${value}","Monid \u5DF2\u8FDE\u63A5":"Monid connected","\u6B63\u5728\u5BFC\u5165\u548C\u63D0\u70BC\u2026":"Importing\u2026","\u5BFC\u5165{platform}\uFF08\u7EA6 {estimate}\uFF09":"Import {platform} (~{estimate})","\u8FD8\u6CA1\u627E\u5230 Monid\uFF0C\u5148\u5B8C\u6210\u7B2C 1 \u6B65":"Monid isn\u2019t installed yet. Start with step 1.",\u5BFC\u5165\u6211\u7684\u8D26\u53F7:"Import account","\u8FDE\u63A5 Monid":"Connect Monid","\u6B63\u5728\u68C0\u67E5 Monid\u2026":"Checking Monid\u2026",\u706B\u5C71\u65B9\u821F:"Volcengine Ark",\u667A\u8C31:"Zhipu",\u7845\u57FA\u6D41\u52A8:"SiliconFlow",\u5176\u4ED6\u81EA\u5B9A\u4E49:"Custom","\u8DDF\u968F DeepSeek Harness":"Match DeepSeek Harness",\u8BBE\u7F6E:"Settings",\u8BED\u8A00:"Language",\u6210\u7A3F\u4FDD\u5B58\u5230:"Save drafts to",\u751F\u56FE\u6A21\u578B:"Image model","\u652F\u6301\u4EFB\u4F55\u517C\u5BB9 OpenAI \u56FE\u7247\u63A5\u53E3\uFF08/images/generations\uFF09\u7684\u670D\u52A1\u3002":"Works with any service compatible with the OpenAI images API (/images/generations).",\u63A5\u53E3\u5730\u5740:"Endpoint",\u6A21\u578B:"Model",\u6A21\u578B\u540D\u79F0:"Model name",\u5BC6\u94A5:"API key","\uFF08\u5DF2\u4FDD\u5B58\uFF0C\u672B\u56DB\u4F4D {hint}\uFF09":" (saved, ends in {hint})",\u7559\u7A7A\u8868\u793A\u4E0D\u4FEE\u6539:"Leave blank to keep the current key","\u53EA\u4FDD\u5B58\u5728\u8FD9\u53F0\u7535\u8111\u4E0A\uFF0C\u4E0D\u4F1A\u5199\u8FDB\u5185\u5BB9\u6570\u636E\uFF0C\u4E5F\u4E0D\u4F1A\u88AB\u6253\u5305\u6216\u53D1\u7ED9\u6A21\u578B\u3002":"Stored only on this computer. Never saved with your content, bundled, or sent to the model.",\u914D\u56FE\u6570\u91CF:"Images",\u5206\u955C\u683C\u6570:"Storyboard frames",\u5206\u955C\u6570\u91CF:"Number of shots",\u6839\u636E\u5185\u5BB9\u81EA\u52A8\u51B3\u5B9A:"Choose automatically based on content",\u6307\u5B9A\u6570\u91CF:"Set a fixed number",\u9AD8\u7EA7:"Advanced",\u5C3A\u5BF8:"Size",\u8D28\u91CF:"Quality","\u9644\u52A0\u53C2\u6570\uFF08JSON\uFF09":"Extra parameters (JSON)",\u6D4B\u8BD5\u56FE:"Test image","\u6B63\u5728\u8BD5\u753B\u2026":"Generating\u2026",\u8BD5\u753B\u4E00\u5F20:"Generate test image",\u4FDD\u5B58:"Save",\u5468\u65E5:"Sun",\u5468\u4E00:"Mon",\u5468\u4E8C:"Tue",\u5468\u4E09:"Wed",\u5468\u56DB:"Thu",\u5468\u4E94:"Fri",\u5468\u516D:"Sat",\u4FEE\u6539\u6392\u671F:"Reschedule",\u8FDE\u7EED\u8BB0\u5F55:"Streak",\u672C\u6708\u7075\u611F:"Ideas this month",\u672C\u6708\u53D1\u5E03:"Posts this month",\u4E0A\u4E2A\u6708:"Previous month",\u4E0B\u4E2A\u6708:"Next month","{date}\u7684\u7075\u611F":"Ideas on {date}","\u8FD8\u6709 {n} \u6761":"{n} more",\u4E0B\u4E00\u6761:"Up next",\u5F85\u6392\u671F:"Unscheduled",\u53D6\u6D88\u6392\u671F:"Unschedule",\u62D6\u5230\u65E5\u5386\u4E0A:"Drag to the calendar",\u5DF2\u6210\u7A3F:"Drafted","\u8BB0\u4E0B\u7075\u611F\u6216\u505A\u597D\u7A3F\u5B50\u540E\uFF0C\u4ECE\u8FD9\u91CC\u62D6\u5230\u65E5\u5386\u4E0A\u3002":"Add an idea or finish a draft, then drag it onto the calendar.",\u4FEE\u6539\u72B6\u6001:"Change status",\u72B6\u6001:"Status",\u6392\u671F:"Schedule",\u8BB0\u5F55\u4E8E:"Added",\u5206\u652F:"Variant","\u5171 1 \u6761":"1 item","\u5171 {n} \u6761":"{n} items","1 \u4E2A\u7075\u611F\u5F85\u63A8\u8FDB":"1 idea to develop","{n} \u4E2A\u7075\u611F\u5F85\u63A8\u8FDB":"{n} ideas to develop","{n} \u7BC7\u5DF2\u6210\u7A3F":"{n} drafted","{n} \u7BC7\u5DF2\u53D1\u5E03":"{n} published","\u641C\u7D22\u6807\u9898\u3001\u6807\u7B7E\u3001\u5E73\u53F0":"Search titles, tags, platforms",\u641C\u7D22\u5185\u5BB9:"Search content",\u770B\u677F:"Board","\u53D1\u5E03\u8BB0\u5F55\u6682\u4E0D\u53EF\u7F16\u8F91\u3002":"Publishing records are read-only right now.","\u8BF7\u5148\u5904\u7406\u53D1\u5E03\u4EFB\u52A1\u3002":"Resolve the publication task first.","\u5220\u9664\u672C\u5730\u53D1\u5E03\u8BB0\u5F55\u300C{title}\u300D\uFF1F\u6B64\u64CD\u4F5C\u65E0\u6CD5\u64A4\u9500\u3002":"Delete the local publication record \u201C{title}\u201D? This cannot be undone.","\u5220\u9664\u5E73\u53F0\u8349\u7A3F\u300C{title}\u300D\uFF1F\u6B64\u64CD\u4F5C\u65E0\u6CD5\u64A4\u9500\u3002":"Delete the platform draft \u201C{title}\u201D? This cannot be undone.","\u5220\u9664\u5DE5\u4F5C\u53F0\u5185\u5BB9\u300C{title}\u300D\uFF1F\u5173\u8054\u7684\u53D1\u5E03\u8BB0\u5F55\u5C06\u663E\u793A\u4E3A\u72EC\u7ACB\u5361\u7247\u3002":"Delete \u201C{title}\u201D from the workspace? Linked publication records will appear as separate cards.","\u5173\u8054\u7684\u53D1\u5E03\u4EFB\u52A1\u5C06\u7EE7\u7EED\u5904\u7406\u3002":"Linked publication tasks will continue.","\u672C\u5730\u53D1\u5E03\u8BB0\u5F55\u5DF2\u5220\u9664\u3002":"Local publication record deleted.","\u8349\u7A3F\u5DF2\u5220\u9664\u3002":"Draft deleted.","\u5220\u9664\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002":"Couldn\u2019t delete. Try again.",\u8868\u683C:"Table",\u6CA1\u6709\u5339\u914D\u7684\u5185\u5BB9:"No matches",\u8FD8\u6CA1\u6709\u5185\u5BB9:"No content yet","\u6362\u4E2A\u5173\u952E\u8BCD\u8BD5\u8BD5\u3002":"Try another keyword.","\u5230\u7075\u611F\u9875\u8BB0\u4E0B\u7B2C\u4E00\u6761\u3002":"Add your first idea on the Ideas page."};var hi={\u7F16\u8F91\u5E76\u91CD\u65B0\u53D1\u9001:"Edit and resend","\u52A9\u624B\u4F20\u5165\u7684\u753B\u5E03\u64CD\u4F5C\u65B9\u5411\u65E0\u6548\uFF0C\u8FD9\u4E00\u6B65\u672A\u6267\u884C\u3002":"The assistant supplied an invalid direction. This canvas operation did not run.",\u7F16\u8F91\u5DF2\u53D1\u9001\u7684\u6D88\u606F:"Edit sent message",\u91CD\u65B0\u53D1\u9001:"Resend","\u7EE7\u7EED\u7B2C {shots} \u955C\u89C6\u9891\u4EFB\u52A1":"Resume video for shots {shots}","\u6B63\u5728\u5207\u6362\u5230\u65B0\u7684\u5F15\u5BFC\u2026\u2026":"Switching to your new direction\u2026",\u5F85\u5904\u7406\u6D88\u606F:"Pending messages",\u5F15\u5BFC:"Steer",\u6B63\u5728\u5F15\u5BFC:"Steering\u2026",\u7F16\u8F91\u5F85\u5904\u7406\u6D88\u606F:"Edit queued message",\u5220\u9664\u5F85\u5904\u7406\u6D88\u606F:"Delete queued message","\u961F\u5217\u5DF2\u53D8\u5316\uFF0C\u4F60\u53EF\u4EE5\u590D\u5236\u8FD9\u4EFD\u8349\u7A3F\u3002":"The queue has changed. You can still copy this draft.",\u67E5\u770B\u4FEE\u6539\u524D\u540E:"Compare changes",\u4FEE\u6539\u524D:"Before",\u4FEE\u6539\u540E:"After",\u65F6\u957F:"Duration",\u666F\u522B:"Shot size",\u672A\u586B\u5199:"Empty","\u53EA\u68C0\u67E5\u5206\u955C\u8854\u63A5\uFF0C\u6309\u955C\u53F7\u7ED9\u51FA\u5EFA\u8BAE":"Review only. Check continuity and give suggestions by shot number.",\u63D2\u5165\u63D0\u793A\u8BCD\u6A21\u677F:"Insert a prompt template",\u6A21\u677F:"Templates","H3 \u89C6\u9891\u63D0\u793A\u8BCD":"H3 video prompts",\u7EAF\u6587\u5B57\u5206\u955C:"Text-only storyboard",\u53C2\u8003\u56FE\u5B9A\u4E3B\u4F53:"Subject from an image",\u53C2\u8003\u89C6\u9891\u501F\u8FD0\u955C:"Camera motion from a video",\u53CC\u4EBA\u5BF9\u767D:"Two-person dialogue",\u501F\u97F3\u8272\u8BF4\u65B0\u53F0\u8BCD:"New lines in a reference voice",\u6CBF\u7528\u6574\u6BB5\u539F\u58F0:"Reuse the original audio","\u8349\u7A3F\u548C\u6A21\u677F\u5408\u8BA1\u8D85\u8FC7\u5B57\u6570\u4E0A\u9650\uFF0C\u8BF7\u7F29\u77ED\u8349\u7A3F\u540E\u91CD\u8BD5\u3002":"The draft and template exceed the character limit. Shorten the draft and try again.",\u5F15\u7528\u5DF2\u6709\u7D20\u6750:"Reference material",\u7D20\u6750:"Materials",\u5DF2\u5F15\u7528:"Referenced",\u641C\u7D22\u7D20\u6750:"Search materials",\u7D20\u6750\u7C7B\u578B:"Material type",\u7C7B\u578B:"Type",\u9879\u76EE\u6587\u6863:"Project documents",\u5206\u955C\u955C\u5934:"Storyboard shots",\u53C2\u8003\u7D20\u6750:"Source materials",\u5237\u65B0\u7D20\u6750:"Refresh materials","\u6B63\u5728\u8BFB\u53D6\u7D20\u6750\u2026":"Loading materials\u2026","\u6CA1\u6709\u5339\u914D\u7684\u7D20\u6750\u3002":"No matching materials.","\u8FD8\u6CA1\u6709\u5F15\u7528\u7D20\u6750\u3002":"No materials referenced yet.","\u5DE5\u4F5C\u53F0\u8FD8\u6CA1\u6709\u53EF\u5F15\u7528\u7684\u7D20\u6750\u3002":"No materials available yet.",\u751F\u6210\u53C2\u8003:"Generation references",\u9009\u62E9\u751F\u6210\u53C2\u8003:"Select generation references",\u9879\u76EE\u751F\u6210\u53C2\u8003:"Project generation references","\u53C2\u8003\u89C6\u9891\u548C\u97F3\u9891\u5404\u6700\u591A 3 \u6BB5\uFF0C\u5404\u7D2F\u8BA1\u6700\u591A 15 \u79D2\u3002\u97F3\u9891\u9700\u8981\u642D\u914D\u56FE\u50CF\u6216\u89C6\u9891\u3002":"Up to 3 videos and 3 audio clips, with 15 seconds total per type. Audio requires an image or a video.","\u53C2\u8003\u56FE\u50CF\u6700\u591A 9 \u5F20\u3002":"Select up to 9 images.","\u53C2\u8003\u89C6\u9891\u6700\u591A 3 \u6BB5\u3002":"Select up to 3 videos.","\u53C2\u8003\u97F3\u9891\u6700\u591A 3 \u6BB5\u3002":"Select up to 3 audio clips.","\u56FE\u50CF\u3001\u89C6\u9891\u548C\u97F3\u9891\u5408\u8BA1\u6700\u591A 12 \u4E2A\u3002":"Select up to 12 images, videos and audio clips combined.","\u53C2\u8003\u97F3\u9891\u9700\u8981\u642D\u914D\u81F3\u5C11\u4E00\u5F20\u56FE\u50CF\u6216\u4E00\u6BB5\u89C6\u9891\u3002":"Include at least one image or video to use reference audio.","\u6BCF\u6BB5\u53C2\u8003\u89C6\u9891\u6700\u957F 15 \u79D2\u3002":"Each video can be up to 15 seconds long.","\u6BCF\u6BB5\u53C2\u8003\u97F3\u9891\u6700\u957F 15 \u79D2\u3002":"Each audio clip can be up to 15 seconds long.","\u53C2\u8003\u89C6\u9891\u7D2F\u8BA1\u65F6\u957F\u4E0D\u80FD\u8D85\u8FC7 15 \u79D2\u3002":"Reference videos can total up to 15 seconds.","\u53C2\u8003\u97F3\u9891\u7D2F\u8BA1\u65F6\u957F\u4E0D\u80FD\u8D85\u8FC7 15 \u79D2\u3002":"Reference audio can total up to 15 seconds.","\u6587\u6863\u548C\u7F51\u9875\u94FE\u63A5\u5408\u8BA1\u6700\u591A 8 \u4EFD\u3002":"Select up to 8 documents and web links combined.",\u5927\u7EB2:"Outline",\u8349\u7A3F:"Draft",\u5F85\u53D1\u5E03:"Ready",\u5DF2\u53D1\u5E03:"Published",\u56FE\u7247:"Image",\u89C6\u9891:"Video",\u7F51\u9875:"Web",\u5168\u90E8:"All",\u5C0F\u7EA2\u4E66:"RedNote",\u6296\u97F3:"Douyin",B\u7AD9:"Bilibili",\u516C\u4F17\u53F7:"WeChat",\u89C6\u9891\u53F7:"WeChat Channels",\u77ED\u5267:"Short dramas",\u79D1\u6280\u6570\u7801:"Tech",\u65C5\u884C\u63A2\u5E97:"Travel & food","Vlog \u751F\u6D3B":"Lifestyle",\u89C2\u70B9\u8BA4\u77E5:"Opinion",\u5E72\u8D27\u6559\u7A0B:"Tutorials",\u79CD\u8349\u6D4B\u8BC4:"Reviews",\u60C5\u611F\u6545\u4E8B:"Stories",\u70ED\u70B9\u8D44\u8BAF:"News",\u5927\u7279\u5199:"Extreme close-up",\u7279\u5199:"Close-up",\u8FD1\u666F:"Medium close-up",\u4E2D\u666F:"Medium shot",\u4E2D\u8FD1\u666F:"Medium close-up",\u5168\u666F:"Wide shot",\u8FDC\u666F:"Long shot",\u5927\u8FDC\u666F:"Extreme long shot",\u4FEF\u62CD:"Overhead",\u4FEF\u89C6:"Overhead",\u4EF0\u62CD:"Low angle",\u5E73\u62CD:"Eye level",\u7A7A\u955C:"Cutaway",\u822A\u62CD:"Aerial",\u8DDF\u62CD:"Tracking",\u4E3B\u89C2\u955C\u5934:"POV","{m} \u6708 {d} \u65E5":"{mon} {d}",\u5468\u65E5:"Sun",\u5468\u4E00:"Mon",\u5468\u4E8C:"Tue",\u5468\u4E09:"Wed",\u5468\u56DB:"Thu",\u5468\u4E94:"Fri",\u5468\u516D:"Sat",\u8FD8\u6709:"","{n} \u4E2A\u7075\u611F":"{n} idea{s}","\u7B49\u4F60\u6210\u7A3F\uFF0C":"waiting to be drafted,","{n} \u6761\u5185\u5BB9":"{n} piece{s}","\u6392\u5728\u672C\u5468\uFF0C":"scheduled this week,",\u4F60\u5DF2\u7ECF\u8FDE\u7EED\u8BB0\u5F55:"and your idea streak is","{n} \u5929":"{n} day{s}","\u3002":".","\u8BB0\u4E0B\u4E00\u4E2A\u7075\u611F\uFF0C\u6216\u8D34\u4E00\u4E2A\u94FE\u63A5":"Capture an idea or paste a link",\u8BB0\u4E0B:"Add","\u5199\u4E00\u53E5\u8BDD\u3001\u8D34\u4E00\u4E2A\u94FE\u63A5\uFF0C\u6216\u8005\u628A\u56FE\u7247\u548C\u89C6\u9891\u62D6\u8FDB\u6765\u3002\u53F3\u4E0A\u89D2\u7684\u52A9\u624B\u4E5F\u80FD\u66FF\u4F60\u8BB0\u3002":"Type a thought, paste a link, or drop in images and videos. You can also ask the assistant in the top right.",\u7F29\u5C0F:"Zoom out",\u56DE\u5230\u4E2D\u5FC3:"Recenter",\u653E\u5927:"Zoom in",\u7075\u611F\u89C6\u56FE:"Idea layout",\u5C55\u793A\u65B9\u5F0F:"Layout",\u6563\u843D:"Freeform",\u4FE1\u606F\u6D41:"Feed","{kind}\uFF1A{title}":"{kind}: {title}",\u6B63\u5728\u6210\u7A3F:"Drafting",\u5DF2\u6210\u7A3F:"Drafted","\u4ECA\u5929\u8FD8\u6CA1\u6709\u8BB0\u5F55\uFF0C\u8BB0\u4E00\u6761":"Nothing yet today. Add one","{label} \u6CA1\u6709\u8BB0\u5F55":"{label}: no ideas","{label}\uFF1A{title}\uFF0C\u5171 {n} \u6761":"{label}: {title} ({n} total)","{m}\u6708{d}\u65E5":"{mon} {d}",\u6253\u5F00\u7075\u611F\u65E5\u5386:"Open idea calendar","\u6253\u5F00\u7075\u611F\u65E5\u5386\uFF0C\u5DF2\u8FDE\u7EED\u8BB0\u5F55 {n} \u5929":"Open idea calendar ({n}-day streak)",\u672C\u5730\u89C4\u5219:"Local rules","\u6B63\u5728\u5904\u7406\u2026\u2026":"Working\u2026","\u8BF7\u9009\u62E9 20 MB \u4EE5\u5185\u7684\u6587\u6863\u3002":"Choose a document no larger than 20 MB.","\u8BF7\u9009\u62E9 250 MB \u4EE5\u5185\u7684\u6587\u4EF6\u3002":"Choose a file under 250 MB.","\u8BF7\u9009\u62E9 1 GB \u4EE5\u5185\u7684\u89C6\u9891\u3002":"Choose a video no larger than 1 GB.","\u5206\u6790\u4E0A\u4F20\u89C6\u9891\u7684\u753B\u9762\u548C\u8BED\u97F3\u3002":"Analyze the uploaded video\u2019s visuals and speech.",\u6839\u636E\u89C6\u9891\u751F\u6210\u56FE\u6587\u5E16\u5B50:"Create an illustrated post from the video","{label}\uFF1A{text}":"{label}: {text}",\u53D6\u6D88\u5F15\u7528:"Remove quote",\u7ED9\u52A9\u624B\u53D1\u6D88\u606F:"Message the assistant",\u53D1\u9001:"Send",\u5BF9\u8BDD\u52A9\u624B:"Assistant","\u5F53\u524D\u6CA1\u6709\u53EF\u7528\u6A21\u578B\uFF0C\u53EA\u80FD\u5904\u7406\u5E38\u89C1\u8BF4\u6CD5":"No model available. Only basic commands work.","\u6A21\u578B {model} \u6682\u65F6\u7528\u4E0D\u4E86\uFF0C\u73B0\u5728\u53EA\u80FD\u5904\u7406\u5E38\u89C1\u8BF4\u6CD5\u3002":"{model} is unavailable right now. Only basic commands work.","\u6A21\u578B {model} \u8C03\u7528\u5931\u8D25\uFF0C\u73B0\u5728\u53EA\u80FD\u5904\u7406\u5E38\u89C1\u8BF4\u6CD5\u3002":"Calls to {model} are failing. Only basic commands work for now.","\u6A21\u578B {model} \u8C03\u7528\u5931\u8D25":"Calls to {model} are failing",\u6A21\u578B\u8C03\u7528\u5931\u8D25:"Model call failed","\u4F7F\u7528 DeepSeek Harness \u5F53\u524D\u6A21\u578B {model}":"Using the current DeepSeek Harness model, {model}",\u6A21\u578B\u672A\u8FDE\u63A5:"Model offline",\u6E05\u7A7A\u9879\u76EE\u5BF9\u8BDD:"Clear project chat","\u6E05\u7A7A\u5F53\u524D\u9879\u76EE\u7684\u5BF9\u8BDD\u8BB0\u5F55\uFF1F\u7B80\u62A5\u3001\u7D20\u6750\u548C\u5206\u955C\u90FD\u4F1A\u4FDD\u7559\u3002":"Clear the chat history for this project? Your brief, materials and storyboard will be kept.",\u6E05\u7A7A\u5BF9\u8BDD:"Clear chat",\u6536\u8D77\u5BF9\u8BDD:"Hide chat","\u60F3\u6539\u4EC0\u4E48\uFF0C\u76F4\u63A5\u8BF4":"Tell me what to change","\u8BB0\u4E00\u4E0B\uFF1A\u5730\u94C1\u5E7F\u544A\u724C\u90A3\u53E5\u300C\u6162\u4E00\u70B9\u4E5F\u7B97\u5230\u8FBE\u300D\u53EF\u4EE5\u5F53\u5F00\u5934":"Note: the subway ad line \u201CSlow still gets you there\u201D would make a great opener","\u63A5\u4E0B\u6765\u6709\u4EC0\u4E48\u6392\u671F\uFF1F":"What\u2019s coming up?","\u4EE5\u540E\u6807\u9898\u90FD\u4E0D\u8981\u8D85\u8FC7 20 \u4E2A\u5B57":"From now on, keep titles under 10 words",\u628A\u4ECA\u5929\u6700\u597D\u7684\u7075\u611F\u4E00\u952E\u6210\u7A3F:"Write up today\u2019s best idea","\u67E5\u770B {name}":"View {name}","\u6CA1\u753B\u6210\uFF0C\u91CD\u753B":"Failed. Try again",\u753B\u8FD9\u5F20:"Generate image",\u6CA1\u753B\u6210:"Failed",\u6807\u9898\u548C\u5C01\u9762\u5B57:"Title and cover text","\u811A\u672C {n} \u5B57":"Script \xB7 {n} word{s}","\u6B63\u5728\u5199 {n} \u5B57":"Writing \xB7 {n} word{s}",\u811A\u672C:"Script","\u5C01\u9762\u548C\u914D\u56FE {done}/{total}":"Cover and images {done}/{total}","\u5206\u955C {done}/{total}":"Storyboard {done}/{total}",\u6B63\u5728\u8BBE\u8BA1\u5206\u955C:"Designing storyboard",\u4FEE\u6539\u7075\u611F:"Edit idea",\u5207\u6362\u98CE\u683C:"Switch style",\u9ED8\u8BA4:"Default",\u6211\u7684\u98CE\u683C:"My styles",\u4E00\u952E\u6210\u7A3F:"Draft it","\u63A5\u5165\u751F\u56FE\u6A21\u578B\u540E\uFF0C\u5C01\u9762\u548C\u5206\u955C\u4E5F\u4F1A\u753B\u597D\u3002":"Connect an image model to generate the cover and storyboard too.",\u53BB\u63A5\u5165:"Set up",\u89C6\u9891\u5C01\u9762:"Video cover",\u56FE\u6587\u5C01\u9762:"Post cover","\u5C01\u9762\u6CA1\u753B\u6210\uFF0C\u91CD\u753B":"Cover failed. Try again",\u753B\u5C01\u9762:"Generate cover",\u811A\u672C\u5DF2\u590D\u5236:"Script copied",\u6B63\u6587\u5DF2\u590D\u5236:"Article copied",\u91CD\u65B0\u6210\u7A3F:"Redraft",\u91CD\u65B0\u751F\u6210:"Regenerate","\u73B0\u5728\u7684\u6587\u7AE0\u3001\u5C01\u9762\u548C\u5206\u955C\u4F1A\u88AB\u66FF\u6362\uFF0C\u4E5F\u4F1A\u518D\u6D88\u8017\u4E00\u6B21\u6A21\u578B\u989D\u5EA6\u3002":"This replaces the current script, cover and storyboard, and uses model credits again.",\u6807\u9898:"Title",\u4FEE\u6539\u6807\u9898:"Edit title",\u5B57:" word{s}",\u955C:" shot{s}",\u79D2:"s",\u5F20\u56FE:" image{s}",\u590D\u5236\u811A\u672C:"Copy script",\u590D\u5236\u6B63\u6587:"Copy article",\u6B63\u6587:"Article",\u56FE\u6587\u7A3F:"Illustrated post",\u811A\u672C\u4E0E\u7A3F\u4EF6:"Script and draft",\u4E0B\u8F7D\u5C01\u9762:"Download cover",\u4FEE\u6539\u6392\u671F:"Reschedule","\u914D\u56FE {n}":"Image {n}",\u6253\u5F00\u4FDD\u5B58\u7684\u6587\u4EF6\u5939:"Show in folder",\u5220\u9664\u8FD9\u6761\u7075\u611F:"Delete this idea","\u5220\u9664\u300A{title}\u300B":"Delete \u201C{title}\u201D",\u4FEE\u6539\u6587\u7AE0:"Edit script",\u5B8C\u6210:"Done",\u76F4\u63A5\u4FEE\u6539:"Edit",\u6536\u8D77:"Collapse",\u653E\u5927\u9605\u8BFB:"Expand",\u8FD9\u6BB5:"Selection",\u8BA9\u52A9\u624B\u6539\u8FD9\u6BB5:"Ask the assistant to edit","{n} \u5B57":"{n} word{s}","{no}. {shot}\uFF5C{sec} \u79D2\n\u753B\u9762\uFF1A{visual}\n\u53E3\u64AD\uFF1A{voice}":`{no}. {shot} | {sec}s
Visual: {visual}
Voice: {voice}`,\u5206\u955C\u811A\u672C\u5DF2\u590D\u5236:"Storyboard copied",\u5206\u955C\u5934\u811A\u672C:"Storyboard","\u7EA6 {n} \u79D2":"About {n}s",\u590D\u5236\u5206\u955C\u811A\u672C:"Copy storyboard","{n} \u79D2":"{n}s","\u7B2C {n} \u955C":"Shot {n}","\u6B63\u5728\u91CD\u753B\u2026":"Redrawing\u2026",\u4E0A\u4E00\u5F20:"Previous",\u4E0B\u4E00\u5F20:"Next",\u8BA9\u52A9\u624B\u6539:"Ask assistant",\u91CD\u753B:"Redraw",\u4E0B\u8F7D:"Download",\u8FD4\u56DE\u7075\u611F:"Back to ideas",\u6210\u7A3F:"Studio","\u6B63\u5728\u6210\u7A3F\uFF0C\u9A6C\u4E0A\u5C31\u597D":"Drafting\u2026 almost there","\u60F3\u600E\u4E48\u6539\uFF0C\u76F4\u63A5\u8BF4":"Tell me what to change","\u8865\u5145\u70B9\u60F3\u6CD5\uFF0C\u6216\u8005\u76F4\u63A5\u8BF4\u8981\u4EC0\u4E48":"Add a thought or say what you want",\u6253\u5F00\u5BF9\u8BDD:"Open chat",\u6807\u9898\u518D\u77ED\u4E00\u70B9:"Shorter title",\u8BED\u6C14\u8F7B\u677E\u4E00\u70B9:"Lighter tone",\u5F00\u573A\u518D\u6293\u4EBA\u4E00\u70B9:"Stronger opening",\u5C01\u9762\u5927\u5B57\u66F4\u6709\u51B2\u51FB\u529B:"Bolder cover text",\u5206\u955C\u4E0E\u89C6\u9891:"Storyboard and video",\u89C6\u9891\u5206\u955C:"Video storyboard","{n} \u955C":"{n} shots","\u9ED8\u8BA4\u6BCF\u955C {n} \u79D2":"Default {n}s per shot","\u6BCF\u955C {n} \u79D2":"{n}s per shot",\u753B\u9762\u6BD4\u4F8B:"Aspect ratio","\u7AD6\u5C4F 9:16":"Portrait 9:16","\u6A2A\u5C4F 16:9":"Landscape 16:9","\u6BCF\u955C\u65F6\u957F\uFF08\u79D2\uFF09":"Seconds per shot",\u753B\u9762\u98CE\u683C:"Visual style",\u8DDF\u968F\u9879\u76EE\u7B80\u62A5:"Follow the project brief",\u89C6\u9891\u8BBE\u7F6E:"Video settings",\u4FDD\u5B58\u8BBE\u7F6E:"Save settings",\u751F\u6210\u5206\u955C:"Generate storyboard",\u5206\u6790\u53C2\u8003\u7247\u5E76\u751F\u6210\u5206\u955C:"Analyze reference and generate storyboard","\u6B63\u5728\u5206\u6790\u53C2\u8003\u7247\u5E76\u751F\u6210\u5206\u955C\u2026":"Analyzing the reference and generating the storyboard\u2026",\u6309\u53C2\u8003\u89C6\u9891\u6BD4\u4F8B:"Match the reference aspect ratio",\u53C2\u8003\u89C6\u9891:"Reference video",\u539F\u7247:"Reference",\u4E0B\u8F7D\u6210\u7247:"Download video",\u89C6\u9891\u6A21\u578B:"Video model",\u9009\u62E9\u89C6\u9891\u6A21\u578B:"Choose video model",\u5DE5\u4F5C\u53F0\u9ED8\u8BA4\u89C6\u9891\u6A21\u578B:"Workspace default video model",\u914D\u7F6E\u89C6\u9891\u6A21\u578B:"Configure video models","\u6B63\u5728\u8BFB\u53D6\u6A21\u578B\u2026":"Loading models\u2026","\u6B63\u5728\u751F\u6210\u5206\u955C\u2026":"Generating storyboard\u2026",\u91CD\u65B0\u751F\u6210\u5206\u955C:"Regenerate storyboard","\u91CD\u65B0\u751F\u6210\u4F1A\u66FF\u6362\u5F53\u524D\u5206\u955C\u3002\u7EE7\u7EED\u5417\uFF1F":"Regenerating will replace the current storyboard. Continue?",\u6CBF\u7528\u7A3F\u4EF6\u5206\u955C:"Use draft storyboard","\u6B63\u5728\u6839\u636E\u9879\u76EE\u7D20\u6750\u8BBE\u8BA1\u5206\u955C\u2026":"Planning shots from project materials\u2026","\u751F\u6210\u5206\u955C\u540E\uFF0C\u53EF\u9010\u955C\u7F16\u8F91\u3001\u9884\u89C8\u548C\u751F\u6210\u89C6\u9891\u3002":"Generate a storyboard to edit and create individual shots.",\u753B\u9762:"Visual",\u53E3\u64AD:"Voiceover",\u89C6\u9891\u63D0\u793A\u8BCD:"Video prompt",\u53E3\u64AD\u4E0E\u63D0\u793A\u8BCD:"Voiceover and prompt",\u5C1A\u672A\u586B\u5199\u753B\u9762\u63CF\u8FF0:"No visual description yet",\u7F16\u8F91\u5206\u955C:"Edit shot",\u4FDD\u5B58\u5206\u955C:"Save shot","\u5206\u955C\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u3002":"The shot has changed. Reopen it to edit.",\u751F\u6210\u89C6\u9891:"Generate video",\u91CD\u8BD5\u89C6\u9891:"Retry video",\u63D0\u4EA4\u4E2D:"Submitting",\u751F\u6210\u4E2D:"Generating",\u751F\u6210\u5931\u8D25:"Generation failed",\u7B49\u5F85\u67E5\u8BE2:"Status check paused",\u72B6\u6001\u5F85\u786E\u8BA4:"Status unconfirmed",\u7EE7\u7EED\u67E5\u8BE2:"Check original task",\u5C40\u90E8\u91CD\u505A:"Redo shot",\u5C40\u90E8\u4FEE\u6539\u8981\u6C42:"Shot revision instructions","\u4F8B\u5982\uFF1A\u53EA\u628A\u955C\u5934\u6539\u6210\u7F13\u6162\u63A8\u8FDB":"For example, change only the camera move to a slow push-in",\u751F\u6210\u65B0\u7248\u672C:"Generate new version",\u89C6\u9891\u7248\u672C:"Video versions","\u7248\u672C {n}":"Version {n}","\u7248\u672C\uFF08{n}\uFF09":"Versions ({n})",\u6536\u8D77\u7248\u672C:"Hide versions",\u5F53\u524D\u91C7\u7528:"Active",\u6B63\u5728\u9884\u89C8:"Previewing",\u91C7\u7528\u6B64\u7248\u672C:"Use this version",\u5F15\u7528:"Reference",\u5F15\u7528\u6B64\u7248\u672C:"Reference this version",\u57FA\u4E8E\u6B64\u7248\u672C\u91CD\u505A:"Redo from this version",\u65E0\u9650\u753B\u5E03:"Infinite canvas",\u9879\u76EE\u8BE6\u60C5:"Project details",\u8FD4\u56DE\u753B\u5E03:"Back to canvas",\u4FDD\u5B58\u753B\u5E03\u5931\u8D25:"Could not save the canvas","\u4FDD\u5B58\u753B\u5E03\u8D85\u65F6\uFF0C\u8BF7\u91CD\u8BD5\u3002":"Saving the canvas timed out. Try again.","\u6B63\u5728\u8FDE\u63A5\u8282\u70B9\u753B\u5E03\u2026":"Connecting node canvas\u2026",\u540C\u6B65\u9879\u76EE:"Sync project","\u540C\u6B65\u4F1A\u7528\u672C\u9879\u76EE\u66F4\u65B0\u8282\u70B9\u753B\u5E03\u4E2D\u7684\u7B80\u62A5\u548C\u5206\u955C\u3002\u7EE7\u7EED\u5417\uFF1F":"Syncing updates the brief and storyboard in the node canvas. Continue?",\u5C01\u9762\u56FE\u8BFB\u53D6\u5931\u8D25:"Couldn\u2019t load the cover image"};var mt={...fi,...gi,...hi};var Mt="auto",Nn=xi(),Cn=new Set;function xi(){return typeof document>"u"||(document.documentElement.lang||navigator.language||"zh").toLowerCase().startsWith("zh")?"zh":"en"}function vi(){Cn.forEach(e=>e())}typeof document<"u"&&typeof MutationObserver<"u"&&new MutationObserver(()=>{let e=xi();e!==Nn&&(Nn=e,Mt==="auto"&&vi())}).observe(document.documentElement,{attributes:!0,attributeFilter:["lang"]});function Ie(){return Mt==="auto"?Nn:Mt}function jn(e){let t=e==="zh"||e==="en"?e:"auto";if(t===Mt)return;let i=Ie();Mt=t,Ie()!==i&&vi()}function In(e){return Cn.add(e),()=>Cn.delete(e)}function _e(){return bi.default.useSyncExternalStore(In,Ie)}function n(e,t){let i=Ie()==="en"?mt[e]??e:e;return t?i.replace(/\{(\w+)\}/g,(o,a)=>t[a]===void 0?o:String(t[a])):i}function De(e,t,i){return e===1?t:i}var Je=1920,Ke=1080;function Pr(e){return new Promise((t,i)=>{let o=new Image;o.onload=()=>t(o),o.onerror=()=>i(new Error(n("\u5C01\u9762\u56FE\u8BFB\u53D6\u5931\u8D25"))),o.src=e})}function _r(e,t,i,o){let a=[],r="",s=t.match(/[\u0021-\u024f]+\s*|\s+|[^\s]/gu)??[];for(let d of s){if(e.measureText((r+d).trimEnd()).width<=i||!r.trim()){r+=d;continue}a.push(r.trimEnd()),r=d.trimStart()}r.trim()&&a.push(r.trimEnd());let l=[];for(let d of a){if(e.measureText(d).width<=i){l.push(d);continue}let m="";for(let c of d)e.measureText(m+c).width>i&&m?(l.push(m),m=c):m+=c;m&&l.push(m)}return l.slice(0,o)}function Or(e){let t=e.createLinearGradient(0,0,Je,Ke);t.addColorStop(0,"#1a1b3a"),t.addColorStop(.55,"#4a2f6b"),t.addColorStop(1,"#d9745a"),e.fillStyle=t,e.fillRect(0,0,Je,Ke);let i=e.createRadialGradient(Je*.8,Ke*.15,0,Je*.8,Ke*.15,Je*.6);i.addColorStop(0,"rgba(255, 196, 150, .55)"),i.addColorStop(1,"rgba(255, 196, 150, 0)"),e.fillStyle=i,e.fillRect(0,0,Je,Ke)}async function Lr({src:e,text:t}){let i=document.createElement("canvas");i.width=Je,i.height=Ke;let o=i.getContext("2d");if(Or(o),e){let d=await Pr(e),m=Math.max(Je/d.width,Ke/d.height);o.drawImage(d,(Je-d.width*m)/2,(Ke-d.height*m)/2,d.width*m,d.height*m);let c=o.createLinearGradient(0,Ke*.35,0,Ke);c.addColorStop(0,"rgba(0, 0, 0, 0)"),c.addColorStop(1,"rgba(0, 0, 0, .72)"),o.fillStyle=c,o.fillRect(0,0,Je,Ke)}let r=[...t].reduce((d,m)=>d+(/[\u0000-\u024f]/.test(m)?.55:1),0)>12?112:148;o.font=`700 ${r}px "Songti SC", "STSong", "Noto Serif SC", serif`,o.fillStyle="#fff",o.textBaseline="alphabetic",o.shadowColor="rgba(0, 0, 0, .35)",o.shadowBlur=24;let s=_r(o,t,Je-200,3),l=r*1.24;return s.forEach((d,m)=>{o.fillText(d,100,Ke-100-(s.length-1-m)*l)}),i}async function Mn(e){return(await Lr(e)).toDataURL("image/jpeg",.9)}async function yi(e,t){let i=await Mn(e),o=document.createElement("a");o.href=i,o.download=`${String(t).replace(/[\\/:*?"<>|\s]+/g," ").trim().slice(0,40)||n("\u89C6\u9891\u5C01\u9762")}.jpg`,o.click()}var zt=Object.freeze({".doc":"application/msword",".docx":"application/vnd.openxmlformats-officedocument.wordprocessingml.document",".pdf":"application/pdf",".md":"text/markdown",".markdown":"text/markdown"}),$r=new Set(Object.values(zt));function ki(e){return $r.has(e)}function wi(e){return ki(e)?2e7:e.startsWith("video/")?1e9:25e7}function Si(e){return ki(e)?"\u8BF7\u9009\u62E9 20 MB \u4EE5\u5185\u7684\u6587\u6863\u3002":e.startsWith("video/")?"\u8BF7\u9009\u62E9 1 GB \u4EE5\u5185\u7684\u89C6\u9891\u3002":"\u8BF7\u9009\u62E9 250 MB \u4EE5\u5185\u7684\u6587\u4EF6\u3002"}var Ii="media-desk/",be={state:null,model:null,modelOk:null,modelError:null,canUndo:!1,error:null,view:"home",contentPost:null,mode:"scatter",focusId:null,sheetOrigin:null,dockOpen:!0,studioDock:!1,chatQuote:null,query:"",kindFilter:"all",related:null,live:{},projectChats:{},videoDrafts:{},creativeDrafts:{},settings:null,settingsOpen:!1,gatewayRequest:null,thinking:!1,thinkingItemId:null,toast:null,capture:null,dialog:null},zn=new Set;function fe(){return be}function B(e){be={...be,...typeof e=="function"?e(be):e},zn.forEach(t=>t())}function qr(e){return zn.add(e),()=>zn.delete(e)}function Q(e){return ji.default.useSyncExternalStore(qr,()=>e(be))}async function te(e,t){let i=await fetch(Ii+e,t===void 0?{headers:{"x-media-desk-lang":Ie()}}:{method:"POST",headers:{"content-type":"application/json","x-media-desk-lang":Ie()},body:JSON.stringify(t)}),o=await i.json().catch(()=>({}));if(!i.ok)throw Object.assign(new Error(o.error||n("\u8BF7\u6C42\u5931\u8D25\uFF08{status}\uFF09",{status:i.status})),{status:i.status});return o}var Ni=null,En;function Mi(e){En=e}function pe(e,{undo:t=!1,error:i=!1,title:o}={}){if(i&&En){En(o||n("\u5DE5\u4F5C\u53F0\u64CD\u4F5C\u5931\u8D25"),e);return}clearTimeout(Ni),B({toast:{text:e,undo:t,error:i,key:Date.now()}}),Ni=setTimeout(()=>B({toast:null}),t||e.length>24?6e3:3200)}function Pe(e){pe(e.message||String(e),{error:!0})}async function Xt(){try{let e=await te("settings");jn(e.language);let t=await te("state");B({settings:e,state:t.state,model:t.model,modelOk:t.modelOk,modelError:t.modelError,canUndo:t.canUndo,error:null})}catch(e){B({error:e.message})}}async function he(e,{label:t=n("\u64CD\u4F5C"),undoable:i=!0,silent:o=!1,creationRequestId:a}={}){try{let r=await te("ops",{ops:e,label:t,undoable:i,creationRequestId:a});return B({state:r.state,canUndo:i||be.canUndo}),r.errors?.length?pe(r.errors[0],{error:!0}):!o&&r.receipts?.[0]&&pe(r.receipts[0].text,{undo:i}),r}catch(r){return Pe(r),null}}async function ct(){try{let e=await te("undo",{});B({state:e.state,canUndo:e.canUndo,toast:null}),e.label&&pe(n("\u5DF2\u64A4\u9500\uFF1A{label}",{label:e.label}))}catch(e){Pe(e)}}function Le(e,t=null){B(i=>({focusId:e,sheetOrigin:t,...i.focusId!==e?{chatQuote:null,studioDock:!1}:{}}))}function Et(){B({focusId:null,sheetOrigin:null,studioDock:!1,chatQuote:null})}async function Yt(e){try{let t=await te("produce",{id:e});B({state:t.state})}catch(t){Pe(t)}}async function zi(e){try{await te("produce/cancel",{id:e})}catch(t){Pe(t)}}async function ht(e,t){try{let i=await te("produce/regen",{id:e,target:t});B({state:i.state})}catch(i){Pe(i)}}function Ur(e,t,i){B(o=>({state:{...o.state,items:o.state.items.map(a=>a.id===e?{...a,production:t,...i?{status:i}:{}}:a)}}))}function Ei(e){let t=!1;return(async()=>{for(;!t;){try{let o=await te(`production?id=${encodeURIComponent(e)}`);if(t)return;B(a=>({live:{...a.live,[e]:o.live}})),o.production&&Ur(e,o.production,o.status)}catch{}await new Promise(o=>setTimeout(o,700))}})(),()=>{t=!0}}async function Di(e){try{let t=await te("settings",e);return jn(t.language),B(i=>({settings:t,model:t.assistantEffective??i.model,...t.assistantEffective!==i.model?{modelOk:null,modelError:null}:{}})),pe(n("\u8BBE\u7F6E\u5DF2\u4FDD\u5B58")),!0}catch(t){return Pe(t),!1}}async function Qt(e){let{url:t}=await te("toonflow/start",{}),i=new URL(t,window.location.href);return i.searchParams.set("parentOrigin",window.location.origin),i.searchParams.set("theme",document.body.hasAttribute("data-ds-dark-theme")?"dark":"light"),i.hash=e==="explore"?"/explore":"/open-project",i.href}async function Zt(){return te("models")}function Ci(e){for(let t of e)t.type==="produce"&&t.id&&(Le(t.id),Yt(t.id)),t.type==="open"&&t.id&&Le(t.id),t.type==="nav"&&t.view&&(Et(),B({view:t.view==="create"?"home":t.view}))}var gt=new Map;function Ti(e,t){let i=et(e,t),o=!1,a;async function r(){let s=be,l=c=>c.state?.chat.findLast(h=>Ye(h,e,t)&&!h.id.startsWith("tmp_"))?.id||"",d=l(s),m=s.projectChats[i];try{let c=await te(`chat/activity?id=${encodeURIComponent(e)}&threadId=${encodeURIComponent(t||"main")}&after=${encodeURIComponent(d)}`);if(o)return;let h=be;if(m===h.projectChats[i]&&l(h)===d){let p={};JSON.stringify(c.activity)!==JSON.stringify(m)&&(p.projectChats={...h.projectChats,[i]:c.activity});let g=x=>x?.items.find(S=>S.id===e);c.chat&&h.state&&g(h.state)===g(s.state)&&(p.state={...h.state,chat:[...h.state.chat.filter(x=>!Ye(x,e,t)),...c.chat],items:c.item?h.state.items.map(x=>x.id===e?c.item:x):h.state.items}),Object.keys(p).length&&B(p)}}catch{}o||(a=setTimeout(r,be.projectChats[i]?.active||be.thinkingItemId===e?600:2e3))}return r(),()=>{o=!0,clearTimeout(a)}}async function Ai(e,t){let i=et(e,t.threadId),o=be.projectChats[i],a=await te("chat/queue",{focusId:e,...t});o===be.projectChats[i]&&B(r=>({projectChats:{...r.projectChats,[i]:a}}))}async function nt(e,{creative:t=!1,turn:i,tags:o,workflow:a,references:r,mentionOffsets:s,materials:l,projectId:d,threadId:m,delivery:c,steerOf:h,source:p,resumeFrom:g,workbench:x=!1}={}){if(be.thinking&&!c)return!1;let{view:S}=be,N=x?void 0:d??be.focusId,w=et(N,m),u=p||g||x||d&&!c?null:be.chatQuote,b=t?p?.shotReference||u?.shot:void 0,I=u&&!b?u.text?n("\u5173\u4E8E{label}\u300C{quote}\u300D\uFF1A{text}",{label:u.label,quote:u.text,text:e}):n("\u5173\u4E8E{label}\uFF1A{text}",{label:u.label,text:e}):e,z=u&&b&&!(u?.material&&s?.[u.material.id]!==void 0)?`@${u.label} ${I}`:I,D=I.endsWith(e)?z.length-e.length:0,$=Object.fromEntries(Object.entries(s||{}).map(([y,k])=>[y,k+D])),J=[...o||[],...(r||[]).map(y=>It(y,z,$))],v={message:I,focusId:N??void 0,threadId:m,creative:t,shotReference:b,turn:i,workflow:a,workbench:x};t&&r&&(v.materialIds=r.map(y=>y.id),s&&(v.mentionOffsets=Object.fromEntries(Object.entries($).map(([y,k])=>[y,k-(z.length-I.length)]))));let U=t&&!a&&!g&&ui(e);t&&!U&&be.activeProjectCanvas?.itemId===N&&(v.canvasId=be.activeProjectCanvas.canvasId),p?.canvasId&&!U&&(v.canvasId=p.canvasId),g&&(v.resumeFrom=g),x&&l?.length&&(v.materials=l);let E,T=t||x;if(T){E=JSON.stringify(v);let y=gt.get(w),k=y?.signature===E;v.turnId=k?y.id:crypto.randomUUID();let _=k?y.steerOf:h;_&&(v.steerOf=_)}if(c){let y=be.projectChats[w],k=_=>(gt.delete(w),B(G=>({...y===G.projectChats[w]&&{projectChats:{...G.projectChats,[w]:_}},...u&&G.chatQuote===u&&{chatQuote:null}})),!0);try{return k(await te("chat/submit",v))}catch(_){if(!_.status||_.status>=500){gt.set(w,{signature:E,id:v.turnId,steerOf:v.steerOf});let G=await te("chat/activity?id="+encodeURIComponent(N)+"&threadId="+encodeURIComponent(m||"main")).catch(()=>null);if(G&&(G.activity.active?.id===v.turnId||G.activity.waiting.some(ee=>ee.id===v.turnId)||Sn(G.chat,N,v.turnId,m)))return k(G.activity)}return Pe(_),!1}}B(y=>({thinking:!0,thinkingTurnId:v.turnId,thinkingItemId:N??null,...u?{chatQuote:null}:{},state:{...y.state,chat:[...y.state.chat,{id:`tmp_${Date.now()}`,role:"user",turnId:v.turnId,text:z,itemId:N??void 0,turnTags:J}]}}));try{let y=await te("chat",v);return T&&gt.delete(w),B(k=>({state:y.state,canUndo:t?k.canUndo:!0,model:y.model??k.model,modelOk:y.modelOk,modelError:y.modelError})),(!x||be.view===S&&!be.focusId)&&Ci(y.actions||[]),y}catch(y){if(await Xt(),T){let k=Sn(be.state?.chat,N,v.turnId,m);if(k)return gt.delete(w),x&&be.view===S&&!be.focusId&&Ci(k.actions||[]),{state:be.state,answer:k};gt.set(w,{signature:E,id:v.turnId,steerOf:v.steerOf})}return Pe(y),be.focusId===N&&!be.chatQuote&&B({chatQuote:u}),!1}finally{B({thinking:!1,thinkingItemId:null,thinkingTurnId:null})}}async function Pi(e){try{let t=be.state.items.find(a=>a.id===e)?.production,i=await Mn({src:t.cover?.src,text:t.coverText||t.title}).catch(()=>{}),o=await te("produce/save",{id:e,videoCover:i});B({state:o.state}),pe(n("\u5DF2\u4FDD\u5B58\u5230 {path}",{path:o.path}))}catch(t){Pe(t)}}async function _i(e){try{await te("produce/reveal",{id:e})}catch(t){Pe(t)}}async function Dn(e=null,t){let i=be.state.chat.findLast(o=>Ye(o,e,t));if(!(!i||be.thinking&&be.thinkingItemId===e))try{let{removed:o}=await te("chat/clear",{itemId:e,threadId:t,through:i.id}),a=new Set(o);B(r=>({state:{...r.state,chat:r.state.chat.filter(s=>!a.has(s.id))}}))}catch(o){Pe(o)}}async function Oi(e,t={}){try{let i=await te("capture-url",{url:e,...t});return B({state:i.state,canUndo:!0}),pe(n("\u5DF2\u6536\u85CF\u4E3A\u7075\u611F"),{undo:!0}),i.id}catch(i){return Pe(i),null}}function Tn(e){let t=e.name?.split(".").at(-1)?.toLowerCase(),i={mp4:"video/mp4",mov:"video/quicktime",m4v:"video/x-m4v",webm:"video/webm"}[t];return zt["."+t]||i||e.type||"application/octet-stream"}async function An(e){let t=Tn(e);if(e.size>wi(t))throw new Error(n(Si(t)));let i=await fetch(`${Ii}upload`,{method:"POST",headers:{"content-type":t,"x-media-desk-lang":Ie()},body:e}),o=await i.json().catch(()=>({}));if(!i.ok)throw new Error(o.error||n("\u4E0A\u4F20\u5931\u8D25"));return o}async function Li(e){for(let t of e)try{let i=await An(t),{src:o,kind:a}=i,r=t.name.replace(/\.[^.]+$/,"");await he([{op:"add_item",title:r,...a==="text"?{materials:[{...i,title:t.name}]}:{kind:a,media:{src:o}}}],{label:n("\u6536\u85CF {title}",{title:r}),silent:!0}),pe(n("\u5DF2\u4FDD\u5B58\u7075\u611F"),{undo:!0})}catch(i){Pe(i)}}async function $i(e){try{let t=await te("style/extract",e);B({state:t.state,canUndo:!0});let i=t.failures?.length??0;return pe(i?n(De(i,"\u98CE\u683C\u63D0\u70BC\u597D\u4E86\uFF0C\u6709 1 \u4E2A\u94FE\u63A5\u6CA1\u6293\u5230","\u98CE\u683C\u63D0\u70BC\u597D\u4E86\uFF0C\u6709 {n} \u4E2A\u94FE\u63A5\u6CA1\u6293\u5230"),{n:i}):n("\u98CE\u683C\u63D0\u70BC\u597D\u4E86\uFF0C\u4E4B\u540E\u5C31\u6309\u5B83\u5199"),{undo:!0}),!0}catch(t){return Pe(t),!1}}async function Pn(){try{return await te("monid/status")}catch(e){return{state:"error",message:e.message}}}async function qi(e){try{let t=await te("monid/import",e);B({state:t.state,canUndo:!0});let i=t.cost?n("\uFF0C\u82B1\u8D39 ${cost}",{cost:t.cost.toFixed(3)}):"",o=n(De(t.count,"\u8BFB\u5230 {name} \u7684 1 \u6761\u5185\u5BB9\uFF0C\u65B0\u589E {added} \u6761","\u8BFB\u5230 {name} \u7684 {count} \u6761\u5185\u5BB9\uFF0C\u65B0\u589E {added} \u6761"),{name:t.nickname,count:t.count,added:t.added});return pe(t.styleError?n("{what}{spent}\u3002\u98CE\u683C\u6CA1\u63D0\u70BC\u6210\uFF1A{error}",{what:o,spent:i,error:t.styleError}):n("{what}\uFF0C\u5DF2\u63D0\u70BC\u6210\u98CE\u683C{spent}",{what:o,spent:i}),{error:!!t.styleError,undo:!t.styleError}),!0}catch(t){return Pe(t),!1}}async function Rt(){try{let e=await te("skills/learn",{});B({state:e.state,canUndo:!0}),pe(e.added?n(De(e.added,"\u4ECE\u6570\u636E\u91CC\u63D0\u70BC\u51FA 1 \u6761\u65B0\u89C4\u5219\uFF0C\u7B49\u4F60\u786E\u8BA4","\u4ECE\u6570\u636E\u91CC\u63D0\u70BC\u51FA {n} \u6761\u65B0\u89C4\u5219\uFF0C\u7B49\u4F60\u786E\u8BA4"),{n:e.added}):n("\u76EE\u524D\u7684\u6570\u636E\u8FD8\u63D0\u70BC\u4E0D\u51FA\u65B0\u89C4\u5219"))}catch(e){Pe(e)}}async function Ui(){try{let e=await te("skills/export",{});return B({state:e.state}),pe(n(De(e.rules,"\u5DF2\u5BFC\u51FA Skill\uFF1A{name}\uFF081 \u6761\u89C4\u5219\uFF09","\u5DF2\u5BFC\u51FA Skill\uFF1A{name}\uFF08{n} \u6761\u89C4\u5219\uFF09"),{name:e.name,n:e.rules})),e.name}catch(e){Pe(e)}}function Bi(){return te("insights")}function Fi({label:e,text:t,portal:i=!0}){return t?de.default.createElement(Vi.Tooltip,{label:t,side:"top",delayMs:120,focusDelayMs:0,openOnClick:!0,portal:i},de.default.createElement("button",{type:"button",className:"model-help-trigger","aria-label":n("{name}\u8BF4\u660E",{name:e})},"?")):null}function _n(e){let t={text:"\u6587\u672C",image:"\u56FE\u7247",audio:"\u97F3\u9891",video:"\u89C6\u9891",file:"\u6587\u4EF6"};return e?.length?[n(e.length>1?"\u591A\u6A21\u6001":"\u5355\u6A21\u6001"),e.map(i=>n(t[i]||i)).join(" / ")].join(" \xB7 "):n("\u8F93\u5165\u672A\u58F0\u660E")}var Br={home:"M3 10.5 12 3l9 7.5M5.5 9v11h5v-6h3v6h5V9",chart:"M4 4v16h17M8 16v-4m5 4V7m5 9v-7",plus:"M12 5v14M5 12h14",close:"M6 6l12 12M18 6L6 18",steer:"M3 6v3a5 5 0 0 0 5 5h12m-5-5 5 5-5 5",send:"M12 19V5M6 11l6-6 6 6",check:"M5 12.5l4.5 4.5L19 7",chevL:"M14.5 5.5L8 12l6.5 6.5",chevR:"M9.5 5.5L16 12l-6.5 6.5",chevD:"M6 9.5l6 6 6-6",search:"M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4",chat:"M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4 4v-4h0A2.5 2.5 0 0 1 5 13.5z",scatter:"M4 5h6v7H4zM13 4h7v5h-7zM6 15h5v5H6zM14 12h6v8h-6z",wall:"M4 4h7v10H4zM13 4h7v6h-7zM4 16h7v4H4zM13 12h7v8h-7z",list:"M4 6h16M4 12h16M4 18h16",user:"M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 20c.8-3.4 3.6-5.5 7-5.5s6.2 2.1 7 5.5",spark:"M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z",model:"M12 3 4 7.5v9L12 21l8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",skill:"M11 4H6v5h1a2 2 0 0 1 0 4H6v5h5v-1a2 2 0 0 1 4 0v1h5v-5h-1a2 2 0 0 1 0-4h1V4h-5v1a2 2 0 0 1-4 0z",pen:"M4 20l1-4L16 5l3 3L8 19zM14 7l3 3",film:"M4 5h16v14H4zM8 5v14M16 5v14M4 9.5h4M4 14.5h4M16 9.5h4M16 14.5h4",branch:"M6 4v8a4 4 0 0 0 4 4h6M6 4a2 2 0 1 0 0 .01M18 16a2 2 0 1 0 0 .01M6 12a4 4 0 0 1 4-4h6M18 8a2 2 0 1 0 0 .01",trash:"M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13",pin:"M9 4h6l-1 6 3 3v2H7v-2l3-3zM12 15v5",link:"M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",copy:"M9 9h10v11H9zM5 15V4h10",upload:"M12 16V5M7 10l5-5 5 5M5 19h14",calendar:"M5 6h14v14H5zM5 10h14M9 3.5v4M15 3.5v4",zoomIn:"M12 6v12M6 12h12",zoomOut:"M6 12h12",target:"M12 4v3M12 17v3M4 12h3M17 12h3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",play:"M8 5.5v13l11-6.5z",undo:"M8 6L4 10l4 4M4 10h10a5 5 0 0 1 0 10h-3",bolt:"M13 3L5 14h6l-1 7 8-11h-6z",refresh:"M19 8a8 8 0 0 0-14-1L4 9M5 16a8 8 0 0 0 14 1l1-2M4 4v5h5M20 20v-5h-5",edit:"M4 20l1-4L16 5l3 3L8 19z",eye:"M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",upRight:"M7 17L17 7M8 7h9v9",image:"M4 5h16v14H4zM4 16l5-4.5 4 3.5 3-2.5 4 3.5M15.5 9.5a1 1 0 1 0 0 .01",clock:"M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2",expand:"M14 5h5v5M10 19H5v-5M19 5l-6 6M5 19l6-6",save:"M12 4v11M7 11l5 5 5-5M5 20h14",folder:"M4 7h6l2 2h10v10H4z",more:"M5 12h.01M12 12h.01M19 12h.01",gear:"M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"};function V({name:e,size:t=16,fill:i=!1,stroke:o=1.6}){return de.default.createElement("svg",{width:t,height:t,viewBox:"0 0 24 24",fill:i?"currentColor":"none",stroke:i?"none":"currentColor",strokeWidth:o,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true"},de.default.createElement("path",{d:Br[e]}))}function le({icon:e,label:t,onClick:i,active:o,tone:a,size:r=16,className:s="",...l}){return de.default.createElement("button",{type:"button",className:`md-icon-btn ${o?"is-active":""} ${a?`is-${a}`:""} ${s}`,"aria-label":t,title:t,onClick:i,...l},de.default.createElement(V,{name:e,size:r}))}function Xe({value:e,options:t,onChange:i,label:o}){return de.default.createElement("div",{className:"md-seg",role:"radiogroup","aria-label":o},t.map(a=>de.default.createElement("button",{key:a.value,type:"button",role:"radio","aria-checked":e===a.value,className:e===a.value?"is-on":"",onClick:()=>i(a.value),title:a.title??a.label},a.icon?de.default.createElement(V,{name:a.icon,size:15}):null,a.label?de.default.createElement("span",null,a.label):null)))}function Dt(e,t,i=440){let o=e.getBoundingClientRect(),a=Math.min(i,document.documentElement.clientWidth-24),r=document.documentElement.clientHeight,s=r-o.bottom-20,l=o.top-20,d=s<380&&l>s;t.style.width=a+"px",t.style.left=Math.max(12,Math.min(o.left,document.documentElement.clientWidth-a-12))+"px",t.style.maxHeight=Math.min(460,d?l:s)+"px",t.style.top=d?"auto":o.bottom+8+"px",t.style.bottom=d?r-o.top+8+"px":"auto"}function Ae({title:e,onClose:t,children:i,width:o=440,sectioned:a=!1}){let r=de.default.useRef(null),s=de.default.useRef(t);return s.current=t,de.default.useEffect(()=>{let l=m=>{m.key==="Escape"&&(m.stopPropagation(),s.current())};window.addEventListener("keydown",l,!0);let d=r.current;return(d?.querySelector(".md-dialog-head ~ * input, .md-dialog-head ~ * textarea, .md-dialog-head ~ * select")??d?.querySelector(".md-dialog-head ~ * button"))?.focus(),()=>window.removeEventListener("keydown",l,!0)},[]),de.default.createElement("div",{className:"md-dialog-mask",onPointerDown:l=>{l.target===l.currentTarget&&t()}},de.default.createElement("div",{className:`md-dialog${a?" is-sectioned":""}`,role:"dialog","aria-modal":"true","aria-label":e,style:{width:o},ref:r},de.default.createElement("div",{className:"md-dialog-head"},de.default.createElement("h2",null,e),de.default.createElement(le,{icon:"close",label:n("\u5173\u95ED"),onClick:t})),i))}function Hi(){let e=Q(r=>r.dialog),[t,i]=de.default.useState({});if(de.default.useEffect(()=>{e&&i(e.initial??{})},[e]),!e)return null;let o=()=>B({dialog:null}),a=r=>{r.preventDefault(),e.onSubmit(t),o()};return de.default.createElement(Ae,{title:e.title,onClose:o},de.default.createElement("form",{onSubmit:a,className:"md-form"},e.fields.map(r=>r.type==="hidden"?de.default.createElement("p",{key:r.name,className:"md-muted"},r.label):de.default.createElement("label",{key:r.name,className:"md-field"},de.default.createElement("span",null,r.label),r.type==="textarea"?de.default.createElement("textarea",{rows:r.rows??3,value:t[r.name]??"",placeholder:r.placeholder,required:r.required,onChange:s=>i(l=>({...l,[r.name]:s.target.value}))}):r.type==="select"?de.default.createElement("select",{value:t[r.name]??"",required:r.required,onChange:s=>i(l=>({...l,[r.name]:s.target.value}))},r.options.map(s=>de.default.createElement("option",{key:s.value,value:s.value},s.label))):de.default.createElement("input",{type:r.type??"text",value:t[r.name]??"",placeholder:r.placeholder,required:r.required,onChange:s=>i(l=>({...l,[r.name]:s.target.value}))}),r.hint?de.default.createElement("small",null,r.hint):null)),de.default.createElement("div",{className:"md-form-foot"},e.onDelete?de.default.createElement("button",{type:"button",className:"md-btn is-danger",onClick:()=>{e.onDelete(),o()}},n("\u5220\u9664")):null,de.default.createElement("span",{style:{flex:1}}),de.default.createElement("button",{type:"button",className:"md-btn",onClick:o},n("\u53D6\u6D88")),de.default.createElement("button",{type:"submit",className:"md-btn is-primary"},e.submitLabel??n("\u4FDD\u5B58")))))}function Wi(){let e=Q(t=>t.toast);return e?de.default.createElement("div",{key:e.key,className:`md-toast ${e.error?"is-error":""}`,role:e.error?"alert":"status"},e.undo?de.default.createElement(V,{name:"check",size:14}):null,de.default.createElement("span",null,e.text),e.undo?de.default.createElement("button",{type:"button",onClick:ct},n("\u64A4\u9500")):null):null}function Gi({title:e,hint:t,action:i}){return de.default.createElement("div",{className:"md-empty"},de.default.createElement("p",{className:"md-empty-title"},e),t?de.default.createElement("p",null,t):null,i)}var Vr={text:"list",image:"image",video:"film",audio:"play",link:"link"};function en({row:e}){let t=e.preview||It(e,"").preview,[i,o]=Te.default.useState(null);return Te.default.createElement("span",{className:"md-reference-thumbnail","data-kind":e.kind},t&&i!==t?Te.default.createElement("img",{src:t,alt:"",loading:"lazy",decoding:"async",onError:()=>o(t)}):Te.default.createElement(V,{name:Vr[e.kind]||"list",size:15}))}function Ji({message:e}){let t=e.turnTags||[],i=t.filter(s=>Number.isInteger(s.offset)&&s.offset>=0&&e.text.startsWith(s.text,s.offset)).sort((s,l)=>s.offset-l.offset),o=0,a=[];for(let s of i)s.offset<o||(a.push(e.text.slice(o,s.offset),Te.default.createElement("span",{className:"md-inline-material",key:s.key},Te.default.createElement(en,{row:s}),s.text)),o=s.offset+s.text.length);let r=t.filter(s=>!i.includes(s));return Te.default.createElement(Te.default.Fragment,null,r.length>0&&Te.default.createElement("div",{className:"md-turn-chips"},r.map(s=>Te.default.createElement("span",{key:s.key},s.kind&&Te.default.createElement(en,{row:s})," ",s.text))),a,e.text.slice(o))}function rt(e){return e.nodeType===Node.TEXT_NODE?e.nodeValue:e.dataset?.mention?Fe(e.dataset.mention):e.nodeName==="BR"?`
`:Array.from(e.childNodes,(t,i)=>(i&&["DIV","P"].includes(t.nodeName)?`
`:"")+rt(t)).join("")}function Fr(e){let t=window.getSelection();if(!t?.rangeCount||!e.contains(t.anchorNode)||!e.contains(t.focusNode))return null;let i=t.getRangeAt(0);function o(a,r){let s=document.createRange();return s.selectNodeContents(e),s.setEnd(a,r),rt(s.cloneContents()).length}return[o(i.startContainer,i.startOffset),o(i.endContainer,i.endOffset)]}function Ki(e,t,i=t){let o=document.createRange();function a(s){for(let[l,d]of[...e.childNodes].entries()){let m=rt(d).length;if(s<=m)return d.nodeType===Node.TEXT_NODE?[d,s]:[e,l+ +(s>0)];s-=m}return[e,e.childNodes.length]}o.setStart(...a(Math.max(0,t))),o.setEnd(...a(Math.max(0,i)));let r=window.getSelection();r.removeAllRanges(),r.addRange(o)}function Hr(e){let t=document.createElement("span");t.contentEditable="false",t.className="md-inline-material",t.dataset.mention=e.id,t.title=[e.project,e.title].filter(Boolean).join(" \xB7 ");let i=It(e,""),o=document.createElement("span");if(o.className="md-material-type",o.setAttribute("aria-hidden","true"),o.textContent=n({image:"\u56FE",video:"\u5F71",audio:"\u97F3",text:"\u6587",link:"\u94FE"}[e.kind]||"\u6587"),i.preview){let r=document.createElement("img");r.alt="",r.src=i.preview,r.draggable=!1,r.onerror=()=>r.replaceWith(o),t.append(r)}else t.append(o);t.append(document.createTextNode(i.text));let a=document.createElement("button");return a.type="button",a.setAttribute("aria-label",n("\u79FB\u9664\u5F15\u7528")+" "+e.title),a.textContent="\xD7",t.append(a),t}var tn=Te.default.forwardRef(function({value:t,rows:i,disabled:o,placeholder:a,onEdit:r,onSend:s,onMention:l,label:d},m){let c=Te.default.useRef(null),h=Te.default.useRef([0,0]),p=Te.default.useRef(null),g=Te.default.useRef(!1);function x(){let w=Fr(c.current);return w&&(h.current=w),h.current}Te.default.useImperativeHandle(m,()=>({get form(){return c.current.closest("form")},focus(w){c.current?.focus(w)},selection:x,setSelectionRange(w,u=w){Ki(c.current,w,u),h.current=[w,u]},moveAfterRender(w){p.current=w}}));function S(w,u,b){let I=rt(c.current),z=I.slice(0,w)+b+I.slice(u);p.current=w+b.length,r(z)}Te.default.useLayoutEffect(()=>{let w=c.current;if(!g.current&&rt(w)!==t){let u=[],b=0;for(let I of t.matchAll(tt())){u.push(document.createTextNode(t.slice(b,I.index)));let z=i.find(D=>D.id===I[1]);z&&u.push(Hr(z)),b=I.index+I[0].length}u.push(document.createTextNode(t.slice(b))),w.replaceChildren(...u)}p.current!==null&&(Ki(w,p.current),h.current=[p.current,p.current],p.current=null)},[t,i]);function N(w,u){let b=c.current;b.childNodes.length===1&&b.firstChild.nodeName==="BR"&&b.replaceChildren();let I=rt(b);r(I);let[z]=x();!g.current&&/^[@＠]$/.test(u||"")&&/^[@＠]$/.test(I[z-1])&&!/[a-z0-9._%+-]/i.test(I[z-2]||"")&&l?.(z-1,I)}return Te.default.createElement("div",{className:"md-mention-editor",ref:c,role:"textbox","aria-multiline":"true","aria-label":d||n("\u7ED9\u52A9\u624B\u53D1\u6D88\u606F"),"aria-disabled":o,contentEditable:!o,suppressContentEditableWarning:!0,"data-placeholder":a,"data-empty":!t,onBlur:x,onKeyUp:x,onPointerUp:x,onCompositionStart:()=>{g.current=!0},onCompositionEnd:w=>{g.current=!1,N(w,w.data)},onInput:w=>{g.current||N(w,w.nativeEvent.data)},onPaste:w=>{w.preventDefault();let[u,b]=x();S(u,b,w.clipboardData.getData("text/plain").replace(/[\uFFF9\uFFFB]/g,""))},onDrop:w=>w.preventDefault(),onClick:w=>{let u=w.target.closest("button");if(u&&!o){let b=Fe(u.parentElement.dataset.mention),I=rt(c.current).indexOf(b);I>=0&&S(I,I+b.length,""),c.current.focus()}},onKeyDown:w=>{if(!(w.nativeEvent.isComposing||g.current)){if(w.key==="Backspace"||w.key==="Delete"){let[u,b]=x(),z=[...rt(c.current).matchAll(tt())].find(D=>u===b?w.key==="Backspace"?D.index+D[0].length===u:D.index===u:D.index<b&&D.index+D[0].length>u);z&&(w.preventDefault(),S(u===b?z.index:u,u===b?z.index+z[0].length:b,""));return}if(w.key==="Enter")if(w.preventDefault(),w.shiftKey){let[u,b]=x();S(u,b,`
`)}else s()}}})});var q=Ce(require("react"),1);var qe=Ce(require("react"),1);function Wr(e){let t=e.resend?.prefixLength||0,i=e.text.slice(t),o=(e.turnTags||[]).filter(r=>r.kind).map(r=>({id:r.key,title:r.text.replace(/^@/,""),kind:r.kind,preview:r.preview,at:Number.isInteger(r.offset)?r.offset-t:-1})),a=[];for(let r of[...o].sort((s,l)=>l.at-s.at)){let s="@"+r.title;r.at>=0&&i.startsWith(s,r.at)?i=i.slice(0,r.at)+Fe(r.id)+i.slice(r.at+s.length):a.unshift(Fe(r.id))}return{rows:o,text:[...a,i].join(" ")}}function Xi({message:e,fallbackTurn:t,onClose:i}){let o=qe.default.useMemo(()=>Wr(e),[e.id]),[a,r]=qe.default.useState(o.text),[s,l]=qe.default.useState(!1),d=qe.default.useRef(!1),m=qe.default.useRef(null),[c,h]=qe.default.useState("");qe.default.useEffect(()=>{m.current?.focus(),m.current?.setSelectionRange(o.text.length)},[]);async function p(){if(!a.trim()||d.current)return;let g=new Set([...a.matchAll(tt())].map(w=>w[1])),x=o.rows.filter(w=>g.has(w.id)),{text:S,offsets:N}=jt(a.trim(),x);if(S.length>12e3){h(n("\u6D88\u606F\u8D85\u8FC7 12000 \u5B57\uFF0C\u8BF7\u7F29\u77ED\u540E\u53D1\u9001\u3002"));return}d.current=!0,l(!0);try{let w={...e.resend};w.shotMaterialId&&!g.has(w.shotMaterialId)&&delete w.shotReference,await nt(S,{creative:!0,delivery:!0,projectId:e.itemId,threadId:e.threadId,source:w,turn:w.turn||t,workflow:w.workflow,references:x,mentionOffsets:N})&&i()}finally{d.current=!1,l(!1)}}return qe.default.createElement("form",{className:"md-resend-form",onSubmit:g=>{g.preventDefault(),p()},onKeyDown:g=>{g.key==="Escape"&&!g.nativeEvent.isComposing&&!s&&(g.preventDefault(),i())}},qe.default.createElement(tn,{ref:m,label:n("\u7F16\u8F91\u5DF2\u53D1\u9001\u7684\u6D88\u606F"),value:a,rows:o.rows,disabled:s,onEdit:g=>{r(g),h("")},onSend:p}),c&&qe.default.createElement("small",{role:"alert"},c),qe.default.createElement("div",null,qe.default.createElement("button",{type:"button",disabled:s,onClick:i},n("\u53D6\u6D88")),qe.default.createElement("button",{type:"submit",disabled:s||!a.trim()},n("\u91CD\u65B0\u53D1\u9001"))))}var Ne=Ce(require("react"),1);function Yi({itemId:e,threadId:t,activity:i}){let o=i?.waiting||[],[a,r]=Ne.default.useState(null),[s,l]=Ne.default.useState(!1),[d,m]=Ne.default.useState(""),c=Ne.default.useRef(!1);async function h(x,S){if(!c.current){c.current=!0,l(!0),m("");try{await Ai(e,{turnId:x.id,threadId:t,action:S,expectedText:S==="edit"?a.original:x.text,...S==="edit"&&{message:a.text},...S==="steer"&&{activeId:i.active?.id}}),x.id===a?.id&&r(null)}catch(N){m(N.message)}finally{c.current=!1,l(!1)}}}function p(){r(null),m("")}let g=a&&!o.some(x=>x.id===a.id)?[...o,{id:a.id}]:o;return!g.length&&!d?null:Ne.default.createElement("div",{className:"md-chat-pending"},Ne.default.createElement("ol",{className:"md-chat-queue","aria-label":n("\u5F85\u5904\u7406\u6D88\u606F")},g.map(x=>{if(x.id===a?.id){let S=!s&&x.mode==="queue"&&x.text===a.original&&!!a.text.trim();return Ne.default.createElement("li",{key:x.id,className:"is-editing"},Ne.default.createElement("textarea",{autoFocus:!0,rows:2,maxLength:12e3,value:a.text,"aria-label":n("\u7F16\u8F91\u5F85\u5904\u7406\u6D88\u606F"),readOnly:s,onChange:N=>r({...a,text:N.target.value}),onKeyDown:N=>{N.nativeEvent.isComposing||N.keyCode===229||(N.key==="Escape"&&!s&&(N.preventDefault(),p()),N.key==="Enter"&&!N.shiftKey&&(N.preventDefault(),S&&h(x,"edit")))}}),Ne.default.createElement(le,{icon:"check",label:n("\u4FDD\u5B58"),disabled:!S,onClick:()=>h(x,"edit")}),Ne.default.createElement(le,{icon:"close",label:n("\u53D6\u6D88"),disabled:s,onClick:p}),(x.mode!=="queue"||x.text!==a.original)&&Ne.default.createElement("small",{role:"status"},n("\u961F\u5217\u5DF2\u53D8\u5316\uFF0C\u4F60\u53EF\u4EE5\u590D\u5236\u8FD9\u4EFD\u8349\u7A3F\u3002")))}return Ne.default.createElement("li",{key:x.id},Ne.default.createElement(V,{name:"clock",size:14}),Ne.default.createElement("span",{className:"md-queued-text",title:x.text},x.text),x.mode==="steer"?Ne.default.createElement("small",null,n("\u6B63\u5728\u5F15\u5BFC")):Ne.default.createElement(Ne.default.Fragment,null,Ne.default.createElement("button",{type:"button",className:"md-queued-steer",disabled:!i.active||s||i.steering||!!a,onClick:()=>h(x,"steer")},Ne.default.createElement(V,{name:"steer",size:15}),n("\u5F15\u5BFC")),Ne.default.createElement(le,{icon:"pen",size:14,label:n("\u7F16\u8F91\u5F85\u5904\u7406\u6D88\u606F"),disabled:s||!!a,onClick:()=>{m(""),r({id:x.id,original:x.text,text:x.text})}}),Ne.default.createElement(le,{icon:"trash",size:14,label:n("\u5220\u9664\u5F85\u5904\u7406\u6D88\u606F"),disabled:s||!!a,onClick:()=>h(x,"remove")})))})),d&&Ne.default.createElement("div",{role:"alert",className:"md-queue-error"},Ne.default.createElement("span",null,d),Ne.default.createElement(le,{icon:"close",label:n("\u5173\u95ED"),onClick:()=>m("")})))}var R=Ce(require("react"),1);var Qi=[{value:"text",label:"\u5BF9\u8BDD"},{value:"video",label:"\u89C6\u9891"},{value:"image",label:"\u56FE\u7247"},{value:"audio",label:"\u97F3\u9891"}],Ln={embedding:"Embedding",rerank:"Rerank",ocr:"OCR",asr:"\u8BED\u97F3\u8BC6\u522B"};function Gr(e,t){return t==="analysis"?(e.analysis||[]).map(i=>({key:i.id,id:i.id,label:i.id,kind:i.category,route:n(Ln[i.category]),description:i.description,iconUrl:i.iconUrl,inputs:i.inputs,selection:i.id})):t==="text"?e.providers.flatMap(({provider:i,name:o,models:a})=>a.map(r=>({key:JSON.stringify([i,r.id]),id:r.id,label:r.name,route:o||i,description:r.description,iconUrl:r.iconUrl,inputs:r.inputs,available:r.available,selection:{provider:i,model:r.id}}))):(e.media?.[t]||[]).map(i=>({key:i.id,id:i.id,label:i.label,description:i.description,iconUrl:i.iconUrl,inputs:i.inputs,route:i.route,available:!i.unavailableReason,selection:i.id}))}function On(e){return"deepoperation.chat.text-model."+e}function $n(e,t){try{if(!t)localStorage.removeItem(On(e));else{let{provider:i,model:o}=t.selection;localStorage.setItem(On(e),JSON.stringify({provider:i,model:o,label:t.label||o}))}}catch{}}function Kr(e){try{let{provider:t,model:i,label:o}=JSON.parse(localStorage.getItem(On(e)));if(typeof t=="string"&&t&&typeof i=="string"&&i)return{key:JSON.stringify([t,i]),id:i,label:typeof o=="string"?o:i,selection:{provider:t,model:i}}}catch{}}function Tt(e,t){let[i,o]=R.default.useState(()=>{if(t)return t;let s=e&&Kr(e);return s?{models:{text:s}}:{}});function a(s){e&&s.models?.text?.key!==i.models?.text?.key&&$n(e,s.models?.text),o(s)}function r(){o(s=>s.models?.text?{models:{text:s.models.text}}:{})}return[i,a,r]}function bt(e){let t=[...Qi,...Object.entries(Ln).map(([i,o])=>({value:i,label:o}))].flatMap(({value:i,label:o})=>e.models?.[i]?[{key:i,text:e.models[i].label,title:n(o)}]:[]);if(e.skill){let{kind:i,id:o,label:a}=e.skill,r=i==="skill"&&a===o?"/"+o:n(a);t.push({key:"skill",text:r,title:n("\u6280\u80FD")})}return t}function At(e){let t=Object.fromEntries(Object.entries(e.models||{}).map(([o,a])=>[o,a.selection])),i=e.skill?{kind:e.skill.kind,id:e.skill.id}:null;return{models:t,skill:i}}function nn({choices:e,onChange:t,disabled:i}){let o=bt(e);return o.length?R.default.createElement("div",{className:"md-turn-chips","aria-label":n("\u672C\u6B21\u6D88\u606F\u4F7F\u7528")},o.map(({key:a,text:r,title:s})=>R.default.createElement("button",{type:"button",key:a,disabled:i,"aria-label":n("\u79FB\u9664 {name}",{name:r}),title:s+" \xB7 "+r,onClick:()=>{if(a==="skill"){t({...e,skill:null});return}let l={...e.models};delete l[a],t({...e,models:l})}},R.default.createElement("span",null,r),R.default.createElement(V,{name:"close",size:12})))):null}function on({choices:e,onChange:t,disabled:i,inputRef:o,workflowSkills:a=[],skillCatalog:r,showModel:s=!0}){let[l,d]=R.default.useState(null),[m,c]=R.default.useState("text"),[h,p]=R.default.useState(""),[g,x]=R.default.useState(null),[S,N]=R.default.useState(""),[w,u]=R.default.useState(0),b=R.default.useRef(null),I=R.default.useRef(null),z=R.default.useRef(null),D=R.default.useRef(null),$=R.default.useRef(null),J=R.default.useId();R.default.useEffect(()=>{let P=D.current,oe=()=>{P.matches(":popover-open")||d(null)};return P.addEventListener("toggle",oe),()=>P.removeEventListener("toggle",oe)},[]),R.default.useEffect(()=>{if(!l)return;let P=!0;return(l==="model"?Zt:()=>r?Promise.resolve(r):te("project/creative-skills"))().then(ke=>{P&&x(ke)}).catch(ke=>{P&&N(ke.message)}),()=>{P=!1}},[l,w,r]),R.default.useEffect(()=>{if(!l)return;let P=()=>{if(!D.current?.matches(":popover-open"))return;let oe=z.current?.getBoundingClientRect();!oe||oe.bottom<0||oe.top>window.innerHeight?D.current.hidePopover():Dt(z.current,D.current)};return window.addEventListener("resize",P),window.addEventListener("scroll",P,!0),()=>{window.removeEventListener("resize",P),window.removeEventListener("scroll",P,!0)}},[l]);function v(P,oe){let ke=D.current;if(l===P&&ke.matches(":popover-open")){U();return}z.current=oe,l===P&&u(ve=>ve+1),d(P),x(null),N(""),p(""),Dt(oe,ke),ke.matches(":popover-open")||ke.showPopover(),$.current?.focus()}function U(){D.current.hidePopover(),d(null)}let E=[...Qi,{value:"analysis",label:"\u5206\u6790"}].map(P=>({...P,label:n(P.label)})),T=g?.providers&&l==="model"?Gr(g,m):[],y=l==="skill"?[...a,...g?.choices||[]]:[],k=e.models?.[m],_=m==="text"&&/^deepimage-newapi-(\d+)-/.exec(k?.selection?.provider)?.[1],G=T.find(P=>P.key===k?.key)||_&&T.find(P=>P.id===k.id&&P.selection.provider.startsWith("deepimage-newapi-"+_+"-"))||k,ee=h.trim().toLowerCase(),me=P=>[P.label,P.id,P.route,P.description,n(P.label),P.description&&n(P.description)].some(oe=>oe?.toLowerCase().includes(ee)),L=T.filter(me),Z=new Map;for(let P of L){let oe=m==="text"?P.id:P.label;Z.has(oe)||Z.set(oe,[]),Z.get(oe).push(P)}let ne=m==="analysis"?Object.keys(Ln):[m],A=!ne.some(P=>e.models?.[P]),Y=P=>{let oe=P.kind||m,ke=P.kind?e.models?.[oe]?.key===P.key:G?.key===P.key;return R.default.createElement("div",{className:"md-model-option",key:P.key},R.default.createElement("button",{type:"button",className:"md-model-choice","aria-pressed":ke,disabled:P.available===!1,onClick:()=>t({...e,models:{...e.models,[oe]:P}})},R.default.createElement("img",{className:"md-model-logo",src:P.iconUrl||"/media-desk/assets/model-icon-generic.svg",alt:"",loading:"lazy"}),R.default.createElement("span",{className:"md-model-info"},R.default.createElement("strong",null,P.label),R.default.createElement("small",null,_n(P.inputs)," \xB7 ",P.route,P.available===!1?" \xB7 "+n("\u6682\u4E0D\u53EF\u7528"):"")),ke&&R.default.createElement(V,{name:"check"})),R.default.createElement(Fi,{label:P.label,text:P.description,portal:!1}))},ue=y.filter(me),xe=l==="skill"?n("\u9009\u62E9\u6280\u80FD"):n("\u9009\u62E9\u6A21\u578B");return R.default.createElement("div",{className:"md-turn-controls"},s?R.default.createElement(R.default.Fragment,null,R.default.createElement("button",{ref:b,type:"button",title:n("\u6A21\u578B"),disabled:i,popovertarget:J,"aria-controls":J,"aria-haspopup":"dialog","aria-expanded":l==="model",onClick:P=>{P.preventDefault(),v("model",b.current)}},R.default.createElement(V,{name:"model"}),n("\u6A21\u578B")),R.default.createElement("span",{className:"md-turn-divider","aria-hidden":"true"})):null,R.default.createElement("button",{ref:I,type:"button",title:n("\u6280\u80FD"),disabled:i,popovertarget:J,"aria-controls":J,"aria-haspopup":"dialog","aria-expanded":l==="skill",onClick:P=>{P.preventDefault(),v("skill",I.current)}},R.default.createElement(V,{name:"skill"}),n("\u6280\u80FD")),R.default.createElement("div",{id:J,ref:D,popover:"auto",className:"md-turn-popover",role:"dialog","aria-label":xe,onKeyDown:P=>{P.key==="Enter"&&P.target===$.current&&P.preventDefault(),P.key==="Escape"&&(P.preventDefault(),P.stopPropagation(),U(),z.current?.focus())}},R.default.createElement("header",null,R.default.createElement("strong",null,xe),R.default.createElement("span",null,n(l==="model"&&m==="text"?"\u5F53\u524D\u5BF9\u8BDD":"\u4EC5\u672C\u6B21"))),l==="model"?R.default.createElement(Xe,{options:E,value:m,label:n("\u6A21\u578B\u7C7B\u522B"),onChange:P=>{c(P),p("")}}):null,R.default.createElement("label",{className:"md-search"},R.default.createElement(V,{name:"search",size:14}),R.default.createElement("input",{ref:$,type:"search","aria-label":n(l==="skill"?"\u641C\u7D22\u6280\u80FD":"\u641C\u7D22\u6A21\u578B"),placeholder:n(l==="skill"?"\u641C\u7D22\u6280\u80FD":"\u641C\u7D22\u6A21\u578B"),value:h,onChange:P=>p(P.target.value)})),R.default.createElement("div",{className:"md-turn-options","aria-busy":!g&&!S},S?R.default.createElement("div",{className:"md-turn-state",role:"alert"},S," ",R.default.createElement("button",{type:"button",onClick:()=>{N(""),u(P=>P+1)}},n("\u91CD\u8BD5"))):null,!S&&!g?R.default.createElement("p",{className:"md-turn-state",role:"status"},n("\u6B63\u5728\u8BFB\u53D6\u2026")):null,l==="model"&&g?R.default.createElement(R.default.Fragment,null,ee?null:R.default.createElement("button",{type:"button","aria-pressed":A,onClick:()=>{let P={...e.models};for(let oe of ne)delete P[oe];t({...e,models:P})}},R.default.createElement("strong",null,n("\u8DDF\u968F\u9ED8\u8BA4\u6A21\u578B")),A?R.default.createElement(V,{name:"check"}):null),[...Z].map(([P,oe])=>{if(oe.length===1)return Y(oe[0]);let ke=oe.find(We=>We.key===G?.key),ve=ke||oe.find(We=>We.iconUrl)||oe[0];return R.default.createElement("details",{key:P,className:"md-model-routes"},R.default.createElement("summary",null,R.default.createElement("img",{className:"md-model-logo",src:ve.iconUrl||"/media-desk/assets/model-icon-generic.svg",alt:"",loading:"lazy"}),R.default.createElement("span",{className:"md-model-info"},R.default.createElement("strong",null,ve.label),R.default.createElement("small",null,_n(ve.inputs))),R.default.createElement("small",null,ke?.route||n("{n} \u6761\u7EBF\u8DEF",{n:oe.length}))),oe.map(Y))}),L.length?null:R.default.createElement("p",{className:"md-turn-state"},n(ee?"\u6CA1\u6709\u5339\u914D\u7684\u7ED3\u679C\u3002":"\u6682\u65E0\u53EF\u9009\u6A21\u578B\u3002"))):null,l==="skill"?R.default.createElement(R.default.Fragment,null,ue.map(P=>{let oe=e.skill?.id===P.id&&e.skill.kind===P.kind;return R.default.createElement("button",{type:"button",key:P.kind+":"+P.id,"aria-pressed":oe,onClick:()=>{t({...e,skill:oe?null:P}),U(),o.current?.focus()}},R.default.createElement("span",null,R.default.createElement("strong",null,n(P.label)),P.description?R.default.createElement("small",null,n(P.description)):null),oe?R.default.createElement(V,{name:"check"}):null)}),g&&!ue.length?R.default.createElement("p",{className:"md-turn-state"},n(ee?"\u6CA1\u6709\u5339\u914D\u7684\u7ED3\u679C\u3002":"\u6CA1\u6709\u53EF\u7528\u7684\u672C\u673A\u6280\u80FD\u3002")):null):null)))}function xt(e,t,i,o,a,r="N/A"){return[["subject_definitions",e],["summary",t],["retention_analysis",i],["detailed_description",o],["overall_soundscape",a],["non_diegetic_music",r]].map(([s,l])=>s+`:
`+l).join(`

`)}var Jr=[{id:"text",label:"\u7EAF\u6587\u5B57\u5206\u955C",prompt:xt("<Subject 1> \u662F\u3010\u4E3B\u4F53\u3011\uFF0C\u5916\u89C2\u7279\u5F81\u4E3A\u3010\u7279\u5F81\u3011\u3002","[text to video] \u5728\u3010\u573A\u666F\u3011\u4E2D\u5C55\u73B0\u3010\u4ECE\u8D77\u70B9\u5230\u7ED3\u5C40\u7684\u53D8\u5316\u3011\u3002","<Subject 1>: fully_preserved \u2014 \u524D\u540E\u955C\u4FDD\u6301\u540C\u4E00\u5916\u89C2\u3002",`\u3010\u5149\u7EBF\u4E0E\u89C6\u89C9\u98CE\u683C\u3011\u3002
[Shot 1] \u3010\u666F\u522B\u3011\u3002<Subject 1> \u5148\u3010\u8D77\u59CB\u52A8\u4F5C\u3011\uFF0C\u955C\u5934\u3010\u8FD0\u52A8\u65B9\u5F0F\u3011\u3002
[Shot 2] At 00:04.000 \u5207\u5230\u3010\u7B2C\u4E8C\u4E2A\u6784\u56FE\u3011\uFF0C\u4E3B\u4F53\u3010\u540E\u7EED\u52A8\u4F5C\u3011\uFF0C\u6700\u540E\u505C\u5728\u3010\u7ED3\u675F\u753B\u9762\u3011\u3002`,"\u3010\u73B0\u573A\u73AF\u5883\u58F0\u4E0E\u52A8\u4F5C\u58F0\u3011\u3002")},{id:"picture",label:"\u53C2\u8003\u56FE\u5B9A\u4E3B\u4F53",prompt:xt(`<Picture 1> \u63D0\u4F9B\u3010\u8EAB\u4EFD\u6216\u7269\u4F53\u5916\u89C2\u3011\u3002
<Subject 1> \u662F <Picture 1> \u4E2D\u7684\u3010\u4E3B\u4F53\u3011\uFF0C\u4EE5\u3010\u53EF\u8FA8\u8BA4\u7684\u7279\u5F81\u3011\u8BC6\u522B\u3002`,"[reference generation] \u8BA9 <Subject 1> \u5728\u3010\u65B0\u573A\u666F\u3011\u5B8C\u6210\u3010\u52A8\u4F5C\u3011\u3002",`<Picture 1>: partially_preserved \u2014 \u6CBF\u7528\u3010\u5916\u89C2\u7EC6\u8282\u3011\uFF0C\u5C06\u80CC\u666F\u6539\u4E3A\u3010\u65B0\u80CC\u666F\u3011\u3002
<Subject 1>: fully_preserved \u2014 \u5404\u955C\u5934\u4FDD\u6301\u540C\u4E00\u4E3B\u4F53\u3002`,`\u3010\u753B\u9762\u98CE\u683C\u3011\u3002
[Shot 1] \u955C\u5934\u4ECE\u3010\u8D77\u59CB\u6784\u56FE\u3011\u5F00\u59CB\uFF0C\u968F <Subject 1> \u7684\u3010\u52A8\u4F5C\u3011\u79FB\u5411\u3010\u6700\u7EC8\u6784\u56FE\u3011\u5E76\u505C\u7A33\u3002`,"\u3010\u4E0E\u573A\u666F\u5BF9\u5E94\u7684\u73B0\u573A\u58F0\u3011\u3002")},{id:"motion",label:"\u53C2\u8003\u89C6\u9891\u501F\u8FD0\u955C",prompt:xt(`<Video 1> \u63D0\u4F9B\u3010\u8FD0\u955C\u6216\u526A\u8F91\u8282\u594F\u3011\u3002
<Subject 1> \u662F\u672C\u7247\u7684\u3010\u65B0\u4E3B\u4F53\u3011\u3002`,"[reference generation] \u7528\u53C2\u8003\u7247\u7684\u955C\u5934\u8FD0\u52A8\u5448\u73B0\u3010\u65B0\u5185\u5BB9\u3011\u3002",`<Video 1>: attribute_transfer \u2014 \u53EA\u501F\u3010\u8FD0\u52A8\u65B9\u5411\u4E0E\u901F\u5EA6\u53D8\u5316\u3011\u3002
<Subject 1>: fully_preserved \u2014 \u4FDD\u6301\u3010\u65B0\u4E3B\u4F53\u7684\u5916\u89C2\u7279\u5F81\u3011\u3002`,`\u3010\u573A\u666F\u4E0E\u5149\u7EBF\u3011\u3002
[Shot 1] \u7531\u3010\u666F\u522B\u3011\u8D77\uFF0C\u8DDF\u968F <Subject 1> \u505A\u3010\u53EF\u89C1\u52A8\u4F5C\u3011\u3002\u6309 <Video 1> \u7684\u8282\u594F\u4ECE\u3010\u8D77\u70B9\u3011\u79FB\u81F3\u3010\u843D\u70B9\u3011\uFF0C\u505C\u5728\u3010\u6700\u7EC8\u72B6\u6001\u3011\u3002`,"\u3010\u65B0\u573A\u666F\u7684\u73B0\u573A\u58F0\u3011\u3002")},{id:"dialogue",label:"\u53CC\u4EBA\u5BF9\u767D",prompt:xt(`<Picture 1> \u63D0\u4F9B\u3010\u7532\u7684\u5916\u89C2\u3011\u3002
<Subject 1> \u662F <Picture 1> \u4E2D\u7684\u7532\u3002
<Picture 2> \u63D0\u4F9B\u3010\u4E59\u7684\u5916\u89C2\u3011\u3002
<Subject 2> \u662F <Picture 2> \u4E2D\u7684\u4E59\u3002`,"[reference generation] \u4E24\u4EBA\u5728\u3010\u573A\u666F\u3011\u56F4\u7ED5\u3010\u8BDD\u9898\u3011\u4EA4\u8C08\u3002",`<Picture 1>: partially_preserved \u2014 \u6CBF\u7528\u7532\u7684\u957F\u76F8\u3002
<Picture 2>: partially_preserved \u2014 \u6CBF\u7528\u4E59\u7684\u957F\u76F8\u3002
<Subject 1>: fully_preserved \u2014 \u4FDD\u6301\u7532\u7684\u8EAB\u4EFD\u3002
<Subject 2>: fully_preserved \u2014 \u4FDD\u6301\u4E59\u7684\u8EAB\u4EFD\u3002`,`\u3010\u5149\u7EBF\u4E0E\u6784\u56FE\u3011\u3002
[Shot 1] \u7532\u3010\u52A8\u4F5C\u3011\uFF0C\u4E59\u503E\u542C\u3002<Subject 1> (S1) says, <d>[Chinese] \u3010\u7532\u7684\u53F0\u8BCD\u3011</d>
[Shot 2] At 00:04.000 \u5207\u5230\u4E59\u3002<Subject 2> (S2) says, <d>[Chinese] \u3010\u4E59\u7684\u53F0\u8BCD\u3011</d> \u6700\u540E\u505C\u5728\u3010\u53CD\u5E94\u6216\u52A8\u4F5C\u3011\u3002`,"\u3010\u5730\u70B9\u5E95\u566A\u4E0E\u52A8\u4F5C\u58F0\u3011\u3002")},{id:"voice",label:"\u501F\u97F3\u8272\u8BF4\u65B0\u53F0\u8BCD",prompt:xt(`<Picture 1> \u63D0\u4F9B\u3010\u89D2\u8272\u5916\u89C2\u3011\u3002
<Subject 1> \u662F\u56FE\u4E2D\u7684\u3010\u89D2\u8272\u3011\u3002
<Audio 1> \u63D0\u4F9B <Subject 1> \u7684\u3010\u97F3\u8272\u4E0E\u8BED\u6C14\u3011\u3002`,"[audio reference] \u8BA9\u89D2\u8272\u7528\u53C2\u8003\u97F3\u8272\u8BF4\u51FA\u65B0\u7684\u5BF9\u767D\u3002",`<Picture 1>: partially_preserved \u2014 \u6CBF\u7528\u4EBA\u7269\u5916\u89C2\u3002
<Subject 1>: fully_preserved \u2014 \u4FDD\u6301\u540C\u4E00\u4EBA\u3002
<Audio 1>: reference \u2014 \u501F\u7528\u97F3\u8272\u548C\u8BED\u6C14\u3002`,`\u3010\u573A\u666F\u4E0E\u5149\u7EBF\u3011\u3002
[Shot 1] <Subject 1> \u3010\u5F00\u53E3\u524D\u7684\u52A8\u4F5C\u3011\u3002<Subject 1> (S1) says, <d>[Chinese] \u3010\u65B0\u53F0\u8BCD\u3011</d> \u8BF4\u5B8C\u540E\u3010\u8868\u60C5\u6216\u52A8\u4F5C\u3011\u3002`,"\u3010\u73B0\u573A\u5E95\u566A\u3011\u3002")},{id:"originalAudio",label:"\u6CBF\u7528\u6574\u6BB5\u539F\u58F0",prompt:xt(`<Picture 1> \u63D0\u4F9B\u3010\u4E3B\u4F53\u5916\u89C2\u3011\u3002
<Subject 1> \u662F\u56FE\u4E2D\u7684\u3010\u4E3B\u4F53\u3011\u3002
<Audio 1> \u662F\u5168\u7247\u4F7F\u7528\u7684\u3010\u539F\u58F0\u5185\u5BB9\u3011\u3002`,"[audio reuse] \u4EE5\u6574\u6BB5 <Audio 1> \u4E3A\u58F0\u6E90\uFF0C\u6309\u58F0\u97F3\u53D8\u5316\u5B89\u6392\u753B\u9762\u3002",`<Picture 1>: partially_preserved \u2014 \u4FDD\u7559\u3010\u5916\u89C2\u7279\u5F81\u3011\u3002
<Subject 1>: fully_preserved \u2014 \u4E3B\u4F53\u5916\u89C2\u4E00\u81F4\u3002
<Audio 1>: fully_copy \u2014 \u4F7F\u7528\u6574\u6BB5\u539F\u5F55\u97F3\u3002`,`\u3010\u6574\u4F53\u753B\u9762\u98CE\u683C\u3011\u3002
[Shot 1] <Audio 1> \u5F00\u59CB\u65F6\uFF0C<Subject 1> \u3010\u8D77\u59CB\u52A8\u4F5C\u3011\u3002\u5728\u3010\u58F0\u97F3\u63D0\u793A\u3011\u5904\uFF0C\u955C\u5934\u79FB\u5230\u3010\u6784\u56FE\u3011\uFF0C\u539F\u58F0\u7ED3\u675F\u65F6\u5B9A\u683C\u5728\u3010\u7ED3\u675F\u753B\u9762\u3011\u3002`,"\u3010\u73B0\u573A\u58F0\uFF0C\u6216 N/A\u3011\u3002")}],qn=Jr.map(e=>({...e,prompt:`\u8BF7\u7ED3\u5408\u672C\u6B21\u9700\u6C42\u548C\u5DF2\u5F15\u7528\u7684\u7D20\u6750\uFF0C\u8865\u5168\u4E0B\u9762\u7684 H3 \u89C6\u9891\u63D0\u793A\u8BCD\uFF0C\u4FDD\u7559\u516D\u6BB5\u7ED3\u6784\u3002

`+e.prompt}));var Xr=["\u8BB0\u4E00\u4E0B\uFF1A\u5730\u94C1\u5E7F\u544A\u724C\u90A3\u53E5\u300C\u6162\u4E00\u70B9\u4E5F\u7B97\u5230\u8FBE\u300D\u53EF\u4EE5\u5F53\u5F00\u5934","\u63A5\u4E0B\u6765\u6709\u4EC0\u4E48\u6392\u671F\uFF1F","\u4EE5\u540E\u6807\u9898\u90FD\u4E0D\u8981\u8D85\u8FC7 20 \u4E2A\u5B57","\u628A\u4ECA\u5929\u6700\u597D\u7684\u7075\u611F\u4E00\u952E\u6210\u7A3F"],Zi={shot:"\u666F\u522B",visual:"\u753B\u9762",voice:"\u53E3\u64AD",prompt:"\u89C6\u9891\u63D0\u793A\u8BCD",seconds:"\u65F6\u957F"};function Ri(e,t){return t===null||t===""?n("\u672A\u586B\u5199"):e==="seconds"?n("{n} \u79D2",{n:t}):t}function Yr({receipt:e,onReceipt:t}){let i=Q(s=>e.kind==="item"&&s.state.items.some(l=>l.id===e.target));if(e.kind==="download"&&/^\/media-desk\/files\/(?:embedding-[a-f0-9-]+\.json|(?:ocr|asr)-[a-f0-9-]+\.md)$/.test(e.href||""))return q.default.createElement("a",{className:"md-receipt",href:e.href,download:!0},q.default.createElement(V,{name:"download",size:15}),q.default.createElement("span",null,e.text));let o=i||e.kind==="workspace"&&t,r=q.default.createElement(o?"button":"div",{type:o?"button":void 0,className:"md-receipt",onClick:o?()=>i?Le(e.target):t(e.target,e):void 0},q.default.createElement("span",{className:"md-receipt-check"},q.default.createElement(V,{name:"check",size:11,stroke:2.2})),q.default.createElement("span",null,e.text));return e.changes?.length?q.default.createElement("div",{className:"md-shot-receipt"},r,q.default.createElement("details",null,q.default.createElement("summary",null,n("\u67E5\u770B\u4FEE\u6539\u524D\u540E")),e.changes.map(({field:s,before:l,after:d})=>q.default.createElement("section",{key:s,"aria-label":n(Zi[s])},q.default.createElement("strong",null,n(Zi[s])),q.default.createElement("dl",null,q.default.createElement("dt",null,n("\u4FEE\u6539\u524D")),q.default.createElement("dd",null,Ri(s,l)),q.default.createElement("dt",null,n("\u4FEE\u6539\u540E")),q.default.createElement("dd",null,Ri(s,d))))))):r}function Un({message:e,canUndoThis:t,onReceipt:i,onEdit:o,editor:a,resume:r}){return e.role==="user"?q.default.createElement("div",{className:"md-msg is-user"},a||q.default.createElement(Ji,{message:e}),o&&!a&&q.default.createElement(le,{icon:"pen",size:14,className:"md-resend-trigger",label:n("\u7F16\u8F91\u5E76\u91CD\u65B0\u53D1\u9001"),onClick:o})):q.default.createElement("div",{className:"md-msg is-bot"},q.default.createElement("p",null,e.text),e.receipts?.map((s,l)=>q.default.createElement(Yr,{key:l,receipt:s,onReceipt:i})),e.errors?.map((s,l)=>q.default.createElement("p",{key:l,className:"md-msg-error"},s==="data/args/direction must be equal to one of the allowed values"?n("\u52A9\u624B\u4F20\u5165\u7684\u753B\u5E03\u64CD\u4F5C\u65B9\u5411\u65E0\u6548\uFF0C\u8FD9\u4E00\u6B65\u672A\u6267\u884C\u3002"):s)),e.notice?q.default.createElement("p",{className:"md-msg-note"},e.notice):null,r&&q.default.createElement("button",{type:"button",className:"md-resume-task",onClick:r.run,disabled:r.busy},q.default.createElement(V,{name:"play",size:13}),n("\u7EE7\u7EED\u7B2C {shots} \u955C\u89C6\u9891\u4EFB\u52A1",{shots:r.shots.join("\u3001")})),q.default.createElement("footer",null,q.default.createElement("span",null,e.engine==="local"?n("\u672C\u5730\u89C4\u5219"):""),t?q.default.createElement("button",{type:"button",onClick:ct},q.default.createElement(V,{name:"undo",size:12}),n("\u64A4\u9500")):null))}function Qr({itemId:e,threadId:t,thinking:i,active:o,top:a,onReceipt:r,creative:s,fallbackTurn:l,resume:d}){let m=Q(S=>S.state.chat),c=q.default.useMemo(()=>m.filter(S=>Ye(S,e,t)),[m,e,t]),[h,p]=q.default.useState(null),g=q.default.useRef(null);q.default.useEffect(()=>{g.current&&g.current.scrollTo({top:g.current.scrollHeight,behavior:"smooth"})},[c,i,o?.id]);let x=[...c].reverse().find(S=>S.role==="assistant");return q.default.createElement("div",{className:"md-dock-scroll",ref:g,role:"log"},a,c.map(S=>q.default.createElement(Un,{key:S.id,message:S,canUndoThis:S===x&&S.undoable,onReceipt:r,onEdit:s&&S.role==="user"&&!h?()=>p(S.id):void 0,editor:h===S.id&&q.default.createElement(Xi,{message:S,fallbackTurn:l,onClose:()=>p(null)}),resume:S===c.at(-1)&&d})),o&&!c.some(S=>S.turnId===o.id)&&q.default.createElement(Un,{message:{role:"user",text:o.text}}),i?q.default.createElement("div",{className:"md-msg is-bot"},q.default.createElement("span",{className:"md-shimmer"},typeof i=="string"?i:n("\u6B63\u5728\u5904\u7406\u2026\u2026"))):null)}function eo({replyId:e,pending:t}){let i=Q(a=>e&&a.state.chat.find(r=>r.id===e&&r.role==="assistant")),o=Q(a=>a.canUndo);return!t&&!i?null:q.default.createElement("div",{className:"md-home-reply",role:"status","aria-label":n("\u672C\u6B21\u56DE\u590D")},t?q.default.createElement("p",{className:"md-msg md-shimmer"},n("\u6B63\u5728\u5904\u7406\u2026\u2026")):q.default.createElement(Un,{message:i,canUndoThis:o&&i.undoable}))}var rn=new Map;function Bn({itemId:e,threadId:t,head:i,defaultModel:o,workbenchModel:a,top:r=null,suggestions:s,placeholder:l,disabled:d=!1,creative:m=!1,planning:c,workflowSuggestion:h,onReference:p,referenceOpen:g,onReceipt:x}){let S=et(e,t),N=Q(H=>H.state.chat.some(ye=>Ye(ye,e,t))),w=Q(H=>H.thinking),u=Q(H=>H.thinking&&(!t||t==="main")&&H.thinkingItemId===(e??null)),b=Q(H=>m?H.projectChats[S]:null);q.default.useEffect(()=>m?Ti(e,t):void 0,[m,e,t]);let I=Q(H=>u?H.thinkingTurnId:null),D=!!(b?.active?.id||I||u),$=b?.steering?n("\u6B63\u5728\u5207\u6362\u5230\u65B0\u7684\u5F15\u5BFC\u2026\u2026"):c||n("\u6B63\u5728\u5904\u7406\u2026\u2026"),J=Q(H=>H.chatQuote),v=Q(H=>m?H.creativeDrafts[S]:void 0),U=m&&rn.get(S),[E,T]=q.default.useState(U?.text||""),[y,k]=q.default.useState(U?.references||[]),_=q.default.useRef(new Map);q.default.useEffect(()=>{for(let H of y)_.current.set(H.id,H)},[y]);let[G,ee,me]=Tt(m?S:null,U?.choices),[L,Z]=q.default.useState(""),[ne,A]=q.default.useState(U?.pendingWorkflow||null);q.default.useLayoutEffect(()=>{m&&(E||y.length||ne||G.skill||Object.keys(G.models||{}).some(H=>H!=="text")?rn.set(S,{text:E,references:y,choices:G,pendingWorkflow:ne}):rn.delete(S))},[m,S,E,y,G,ne]);let Y=q.default.useRef(null),[ue,xe]=q.default.useState(!1),P=q.default.useRef(!1),[oe,ke]=q.default.useState(!1),ve=!d&&!ue&&!oe&&(m||!w&&!c);function We(H){let ye=qn.find(Oe=>Oe.id===H.currentTarget.value);H.currentTarget.value="";let Ee=Y.current;if(!ye||!Ee)return;let je=E&&E+`

`,ze=je+ye.prompt;if(jt(ze,y).text.length>12e3){Z(n("\u8349\u7A3F\u548C\u6A21\u677F\u5408\u8BA1\u8D85\u8FC7\u5B57\u6570\u4E0A\u9650\uFF0C\u8BF7\u7F29\u77ED\u8349\u7A3F\u540E\u91CD\u8BD5\u3002"));return}Ze(),T(ze),requestAnimationFrame(()=>{let Oe=Y.current;if(!Oe)return;Oe.focus();let Ve=/【[^】]+】/.exec(ye.prompt);Ve&&Oe.setSelectionRange(je.length+Ve.index,je.length+Ve.index+Ve[0].length)})}function ft(H){k(H),fe().creativeDrafts[S]&&B(ye=>({creativeDrafts:{...ye.creativeDrafts,[S]:{...ye.creativeDrafts[S],references:H}}}))}function lt(H=null,ye=E){let Ee=Y.current,[je,ze]=Ee.selection();p({anchor:Ee.form,focus:Ee,selection:y,onSelectionChange:Oe=>{let Ve=Oe.find(ot=>!y.some(Nt=>Nt.id===ot.id)),dt=y.find(ot=>!Oe.some(Nt=>Nt.id===ot.id));dt&&J?.material?.id===dt.id&&B({chatQuote:null});let ni=ye,br=H??je,xr=H===null?ze:H+1,ii=Ve?Fe(Ve.id):"",oi=ni.slice(0,br),ri=ot=>dt?ot.replace(Fe(dt.id),""):ot,ai=ri(oi+ii+ni.slice(xr));Ze(),Ee.moveAfterRender(ri(oi).length+ii.length),Z(""),k([...ai.matchAll(tt())].map(ot=>Oe.find(Nt=>Nt.id===ot[1])).filter(Boolean)),T(ai)}})}function wn(H){J?.material&&!H.includes(Fe(J.material.id))&&B({chatQuote:null}),Ze(),Z(""),T(H);let ye=[...H.matchAll(tt())].map(Ee=>Ee[1]);k(Ee=>Ee.length===ye.length&&Ee.every((je,ze)=>ye[ze]===je.id)?Ee:ye.map(je=>_.current.get(je)||Ee.find(ze=>ze.id===je)).filter(Boolean))}q.default.useEffect(()=>{v&&(k(v.references||[]),T([...(v.references||[]).filter(H=>!v.text.includes(Fe(H.id))).map(H=>Fe(H.id)),v.text].join(" ")),ee(v.choices),A(v.workflow?{text:v.text.trim(),name:v.workflow}:null))},[v,e]),q.default.useLayoutEffect(()=>{let H=Y.current;!H||m||(H.style.height="auto",H.style.height=`${Math.min(H.scrollHeight,140)}px`)},[E]),q.default.useEffect(()=>{let H=Y.current;if(!(!J||!H)){if(J.material&&m&&!y.some(ye=>ye.id===J.material.id)){let ye=[...y,J.material],Ee=Ct(ye);if(Ee){Z(Ee),B({chatQuote:null});return}let je=Fe(J.material.id),[ze,Oe]=H.selection();H.moveAfterRender(ze+je.length),k(ye),T(E.slice(0,ze)+je+E.slice(Oe))}H.focus()}},[J]);function Ze(){v&&B(H=>{let ye={...H.creativeDrafts};return delete ye[S],{creativeDrafts:ye}})}let se=async(H,ye)=>{let Ee=(H??E).trim(),{text:je,offsets:ze}=jt(Ee,y);if(m&&je.length>12e3){Z("\u6D88\u606F\u8D85\u8FC7 12000 \u5B57\uFF0C\u8BF7\u7F29\u77ED\u540E\u53D1\u9001\u3002");return}if(!je||!ve||P.current||!m&&fe().thinking)return;let Oe=ye||(ne?.text===je?ne.name:void 0),Ve=m?G:a?{models:{text:a}}:null,dt={creative:m,workflow:Oe,references:y,mentionOffsets:ze,...Ve&&{turn:At(Ve),tags:bt(Ve)}};if(m){P.current=!0,ke(!0);try{if(!await nt(je,{...dt,projectId:e,threadId:t,delivery:!0}))return;H===void 0&&(rn.delete(S),ft([]),T(""),me(),A(null),Ze(),_.current.clear())}finally{P.current=!1,ke(!1)}}else H===void 0&&T(""),!await nt(je,dt)&&H===void 0&&T(je)},we=b?.resumeVideo,Se=Q(H=>H.activeProjectCanvas?.itemId===e?H.activeProjectCanvas.canvasId:void 0),re=G.models?.text?{models:{text:G.models.text.selection}}:void 0;async function it(){if(!(!ve||P.current||!we)){P.current=!0,ke(!0);try{await nt("\u7EE7\u7EED\u4EFB\u52A1",{creative:!0,delivery:!0,projectId:e,threadId:t,references:[],source:{canvasId:we.canvasId},resumeFrom:we.origin,turn:re})}finally{P.current=!1,ke(!1)}}}let Re=async()=>{if(!(!ve||D||c||!window.confirm(n("\u6E05\u7A7A\u5F53\u524D\u5BF9\u8BDD\u7684\u8BB0\u5F55\uFF1F\u7B80\u62A5\u3001\u7D20\u6750\u548C\u5206\u955C\u90FD\u4F1A\u4FDD\u7559\u3002")))){xe(!0);try{await Dn(e,t)}finally{xe(!1)}}};return q.default.createElement("div",{className:"md-chat"},q.default.createElement("header",{className:"md-dock-head","data-window-drag":""},i,m&&(G.models?.text?.label||o)?q.default.createElement("span",{className:"md-engine"},G.models?.text?.label||o):null,m&&N?q.default.createElement(le,{icon:"trash",label:n("\u6E05\u7A7A\u9879\u76EE\u5BF9\u8BDD"),disabled:!ve||D||!!c,onClick:Re}):null),q.default.createElement(Qr,{threadId:t,itemId:e,active:b?.active,thinking:D&&$,creative:m,fallbackTurn:re,resume:!D&&we&&(!Se||Se===we.canvasId)&&{shots:we.shots,run:it,busy:!ve},top:r,onReceipt:x}),(s?.length||h)&&!c&&!D?q.default.createElement("div",{className:"md-suggest"},h?q.default.createElement("button",{type:"button",disabled:!ve,onClick:()=>se(h.message,h.name)},n("\u5206\u6790\u53C2\u8003\u7247\u5E76\u751F\u6210\u5206\u955C")):null,s.slice(0,N?2:4).map(H=>q.default.createElement("button",{type:"button",key:H,onClick:()=>se(H),disabled:!ve},H))):null,m&&q.default.createElement(Yi,{threadId:t,key:S,itemId:e,activity:b}),q.default.createElement("form",{className:`md-composer${m?" has-actions":""}`,onSubmit:H=>{H.preventDefault(),se()}},J&&!J.material?q.default.createElement("div",{className:"md-composer-ctx"},q.default.createElement(V,{name:"target",size:12}),q.default.createElement("span",null,J.text?n("{label}\uFF1A{text}",{label:J.label,text:J.text}):J.label),q.default.createElement("button",{type:"button","aria-label":n("\u53D6\u6D88\u5F15\u7528"),onClick:()=>B({chatQuote:null})},q.default.createElement(V,{name:"close",size:11}))):null,m?q.default.createElement(nn,{choices:G,onChange:ee,disabled:!ve}):null,L&&q.default.createElement("span",{className:"md-msg-error",role:"alert"},L),m?q.default.createElement(tn,{ref:Y,value:E,rows:y,placeholder:l,disabled:!ve,onEdit:wn,onSend:()=>se(),onMention:(H,ye)=>{ve&&p&&lt(H,ye)}}):q.default.createElement("textarea",{ref:Y,rows:1,"aria-label":n("\u7ED9\u52A9\u624B\u53D1\u6D88\u606F"),value:E,maxLength:m?12e3:void 0,disabled:d||w,placeholder:l,onChange:H=>T(H.target.value),onKeyDown:H=>{H.key==="Enter"&&!H.shiftKey&&!H.nativeEvent.isComposing&&(H.preventDefault(),se())}}),m?q.default.createElement(on,{choices:G,onChange:ee,disabled:!ve,inputRef:Y}):null,m?q.default.createElement("label",{className:"md-template-select"},n("\u6A21\u677F"),q.default.createElement(V,{name:"chevD",size:12}),q.default.createElement("select",{defaultValue:"",title:n("\u63D2\u5165\u63D0\u793A\u8BCD\u6A21\u677F"),"aria-label":n("\u63D2\u5165\u63D0\u793A\u8BCD\u6A21\u677F"),disabled:!ve,onChange:We},q.default.createElement("option",{value:"",disabled:!0},n("\u6A21\u677F")),q.default.createElement("optgroup",{label:n("H3 \u89C6\u9891\u63D0\u793A\u8BCD")},qn.map(H=>q.default.createElement("option",{key:H.id,value:H.id},n(H.label)))))):null,p?q.default.createElement("button",{type:"button",className:"md-reference-button",disabled:!ve,"aria-haspopup":"dialog","aria-expanded":g,"aria-label":n("\u5F15\u7528\u5DF2\u6709\u7D20\u6750"),title:n("\u5F15\u7528\u5DF2\u6709\u7D20\u6750"),onClick:()=>lt()},"@"):null,q.default.createElement("button",{type:"submit",className:"md-send","aria-label":n("\u53D1\u9001"),disabled:!E.trim()||!ve},q.default.createElement(V,{name:"send",size:15}))))}function Zr({model:e,error:t}){return q.default.createElement("div",{className:"md-model-alert",role:"status"},q.default.createElement("strong",null,n("\u6A21\u578B {model} \u8C03\u7528\u5931\u8D25",{model:e})),q.default.createElement("p",null,t.length>280?`${t.slice(0,280)}\u2026`:t))}function to(){let[e]=Tt("workbench"),t=e.models?.text,i=Q(l=>t?.label||l.model),o=Q(l=>t?void 0:l.modelOk),a=Q(l=>l.modelError),r=Q(l=>l.state.chat.some(d=>!d.itemId)),s=Q(l=>l.thinking&&l.thinkingItemId===null);return q.default.createElement("aside",{className:"md-dock","aria-label":n("\u5BF9\u8BDD\u52A9\u624B")},q.default.createElement(Bn,{workbenchModel:t,head:q.default.createElement(q.default.Fragment,null,q.default.createElement("h2",null,n("\u52A9\u624B")),q.default.createElement("span",{className:`md-engine ${i?o===!1?"is-down":"is-live":""}`,title:i?o===!1?`${n("\u6A21\u578B {model} \u8C03\u7528\u5931\u8D25\uFF0C\u73B0\u5728\u53EA\u80FD\u5904\u7406\u5E38\u89C1\u8BF4\u6CD5\u3002",{model:i})}${a?`
${a}`:""}`:n("\u4F7F\u7528 DeepSeek Harness \u5F53\u524D\u6A21\u578B {model}",{model:i}):n("\u5F53\u524D\u6CA1\u6709\u53EF\u7528\u6A21\u578B\uFF0C\u53EA\u80FD\u5904\u7406\u5E38\u89C1\u8BF4\u6CD5")},q.default.createElement("i",null),i?o===!1?n("\u6A21\u578B\u8C03\u7528\u5931\u8D25"):i:n("\u672C\u5730\u89C4\u5219")),q.default.createElement("span",{style:{flex:1}}),r?q.default.createElement(le,{icon:"refresh",label:n("\u6E05\u7A7A\u5BF9\u8BDD"),disabled:s,onClick:()=>Dn()}):null,q.default.createElement(le,{icon:"close",label:n("\u6536\u8D77\u5BF9\u8BDD"),onClick:()=>B({dockOpen:!1})})),top:i&&o===!1&&a?q.default.createElement(Zr,{model:i,error:a}):null,suggestions:Xr.map(l=>n(l)),placeholder:n("\u60F3\u6539\u4EC0\u4E48\uFF0C\u76F4\u63A5\u8BF4")}))}var no={embedding:/embedding|向量|语义.{0,8}(?:相似|检索|匹配)/i,rerank:/rerank|重排|相关性.{0,8}(?:排序|比较)|按.{0,6}相关性|重新排序/i,ocr:/ocr|识别.{0,8}(?:图|文字|字)|提取.{0,10}(?:图|文字)|(?:截图|图片|图上|图中).{0,8}(?:写|文字|什么字)|读.{0,8}(?:图|文字)|read.{0,15}(?:image|screenshot)/i,asr:/asr|transcrib|转写|转录|听写|语音识别|(?:音频|录音|语音).{0,14}(?:文字|文本|说|讲)/i};function io(e,t){return(t?[no[t]]:Object.values(no)).some(i=>i?.test(e))}var Rr=new Set(["www.douyin.com","douyin.com","m.douyin.com","jingxuan.douyin.com","www.iesdouyin.com","iesdouyin.com"]);function an(e){try{let t=new URL(e);if(t.protocol!=="https:"||!Rr.has(t.hostname)||t.username||t.password||t.port)return null;let i=/^\/(?:jingxuan\/?|discover\/?)?$/.test(t.pathname)?t.searchParams.get("modal_id"):null,o=/^\/(?:m\/|share\/)?video\/(\d+)\/?$/.exec(t.pathname)?.[1],a=i||o;if(!/^\d{15,20}$/.test(a||""))return null;let r=`https://www.douyin.com/video/${a}`;return{id:a,url:r,page:i?`https://www.douyin.com/jingxuan?modal_id=${a}`:r}}catch{return null}}function sn(e){try{let t=new URL(e);return t.origin==="https://v.douyin.com"&&!t.username&&!t.password&&/^\/[A-Za-z0-9_-]{2,64}\/?$/.test(t.pathname)}catch{return!1}}function ea(e){let t;try{t=new URL(e)}catch{throw new Error("\u8BF7\u8F93\u5165\u6709\u6548\u7684\u89C6\u9891\u94FE\u63A5\u3002")}if(t.protocol!=="https:"||!["bilibili.com","www.bilibili.com","m.bilibili.com"].includes(t.hostname)||t.username||t.password||t.port)throw new Error("\u76EE\u524D\u652F\u6301\u516C\u5F00\u7684 B \u7AD9\u89C6\u9891\u94FE\u63A5\uFF0C\u8BF7\u63D0\u4F9B bilibili.com/video/ \u94FE\u63A5\u3002");let i=/^\/video\/(BV[0-9A-Za-z]{10})(?:\/|$)/.exec(t.pathname)?.[1];if(!i)throw new Error("B \u7AD9\u89C6\u9891\u94FE\u63A5\u4E0D\u5B8C\u6574\uFF0C\u8BF7\u63D0\u4F9B BV \u89C6\u9891\u5730\u5740\u3002");let o=Number(t.searchParams.get("p")||1);if(!Number.isSafeInteger(o)||o<1||o>1e3)throw new Error("\u89C6\u9891\u5206 P \u53C2\u6570\u65E0\u6548\u3002");return{id:i,page:o,url:`https://www.bilibili.com/video/${i}/${o>1?`?p=${o}`:""}`}}function ta(e){if(!e)return null;let t=an(e);if(t)return t.url;try{return ea(e).url}catch{return null}}function ln(e){let t=ta(e);if(t)return t;try{let i=new URL(e);if(i.protocol==="https:"&&!i.username&&!i.password&&!i.port&&(sn(e)||/\.(?:mp4|webm|mov|m4v)$/i.test(i.pathname)))return i.hash="",i.href}catch{}return null}var _t=[{kind:"workflow",id:"inspiration",label:"\u4ECE\u7075\u611F\u505A\u89C6\u9891",icon:"film",description:"\u7528\u4E00\u53E5\u7075\u611F\u521B\u5EFA\u53EF\u7F16\u8F91\u7684\u89C6\u9891\u5206\u955C\u3002"},{kind:"workflow",id:"reference",label:"\u53C2\u8003\u89C6\u9891\u4EFF\u5236",icon:"link",description:"\u7528\u53C2\u8003\u89C6\u9891\u7684\u955C\u5934\u548C\u8282\u594F\u521B\u4F5C\u65B0\u5185\u5BB9\u3002"},{kind:"workflow",id:"brief",label:"\u65B0\u5EFA\u9879\u76EE",icon:"plus",description:"\u7528\u7B80\u62A5\u548C\u7D20\u6750\u5F00\u542F\u4E00\u4E2A\u521B\u4F5C\u9879\u76EE\u3002"}],Pt=/^(?:(?:请|麻烦)?(?:帮我|给我)|请|麻烦|我想(?:要)?|我要|please\s+)\s*/i,vt=/^(?:怎么|怎样|如何|什么|为什么|能否|能不能|是否|不要|别|记|存|收藏|how\b|what\b|why\b|can (?:i|you)\b|don't\b|note\b|save\b)|^[^，,。！？?\n]{1,30}(?:需要哪些|要多少钱|怎么做|如何操作)[？?]?$/i,oo=/^(?:openf(?:ilm|lim)\s*(?:做\s*)?)?(?:参考(?:这个|这条)?视频\s*)?(?:仿片|仿拍|仿制|复刻|模仿|照着|仿(?:一下|一条|这))|^(?:remake|recreate|replicate)\b/i,na=/^(?:参考|根据|按|跟着)[\s\S]*?(?:生成|创作|改编|制作|做|拍)[\s\S]*(?:视频|短片|分镜|一条|一版)/,ia=/(?:做|拍|制作|创作|生成|改编)[^。！？\n]{0,28}(?:同款|一样|相同|类似|相似|同类型|同风格)[^。！？\n]{0,14}(?:短剧|短片|视频)|\b(?:make|create|produce)\b[^.!?\n]{0,40}\b(?:short drama|short film|video)\b[^.!?\n]{0,24}\b(?:like this|like the reference|in the same style)\b/i,oa=/^(?:根据|基于|从)[\s\S]*?(?:生成|设计|创作|做|拍)[\s\S]*(?:分镜|视频|短片)|^(?:把|将)[\s\S]*?(?:做成|拍成|生成)[\s\S]*(?:视频|短片|分镜)|^(?:生成|设计|创作|写|做|拍)[^。！？\n]{0,56}(?:分镜|视频|短片)|^(?:create|make|generate)\b[^\n]*\b(?:storyboard|video|short film)\b/i;function dn(e){let t=/https?:\/\/[^\s<>"'，。！？；、（）【】]+/i.exec(e);if(!t)return null;try{let i=new URL(t[0].replace(/[)\],.]+$/,""));return i.username||i.password||i.port||i.href.length>2048?null:{url:i.href,start:t.index,end:t.index+t[0].length}}catch{return null}}var ro=/脚本\s*(?:和|及|与|、|并(?:生成|设计)?)\s*(?:可编辑的?)?分镜|分镜\s*(?:和|及|与|、)\s*(?:仿拍|原创)?脚本/;function Vn(e){let t=e.replace(/(?:不要|不用|不需要|无需|别)\s*(?:再|去)?\s*(?:生成|出|做|制作|渲染|设计)?\s*(?:成片|视频(?!脚本)|分镜(?!脚本))\s*[，,。；;]?/g,"").trim().replace(Pt,"");return vt.test(t)||ro.test(t)||/(?:不要|不用|不需要|无需|别)(?:再)?(?:写|出|做|生成)|(?:做|生成|制作|设计)(?:一条|一个|一套)?(?:视频(?!脚本)|分镜(?!脚本))/.test(t)?!1:/(?:只要|写|出|做|生成|创作|改编|整理|拆解|仿制|仿拍)[^。！？；\n]{0,36}脚本|\b(?:write|draft|create|generate)\b[^.!?\n]{0,60}\bscript\b/i.test(t)}function ra(e){let t=dn(e);return t&&Vn((e.slice(0,t.start)+" "+e.slice(t.end)).trim())?t.url:null}function ao(e,{skill:t,catalog:i=[],materials:o=[],models:a}={}){let r=e.trim(),s=r.replace(Pt,""),l=/^\/([^\s:：，,]+)(?:[\s:：，,]+|$)/.exec(s),d=/^(?:使用|调用|用)\s*/,m=s.replace(d,""),c=[..._t,...i.filter(k=>k.kind==="skill")],h;if(l?.[1].toLowerCase()==="harness")return{mode:"assistant",body:r,skill:null};if(l){if(h=c.find(k=>k.id===l[1]||k.label===l[1]),!h)return{error:"\u627E\u4E0D\u5230\u8FD9\u4E2A\u6280\u80FD\uFF0C\u8BF7\u4ECE\u6280\u80FD\u5217\u8868\u4E2D\u9009\u62E9\u3002"};r=s.slice(l[0].length).trim()}else if(!vt.test(s)){let k=c.flatMap(_=>[_.label,_.id].map(G=>({row:_,name:G}))).sort((_,G)=>G.name.length-_.name.length).find(({name:_})=>{if(!m.startsWith(_))return!1;let G=m.slice(_.length);return/^(?:技能)?(?:[\s:：，,]|$)/.test(G)||d.test(s)&&/^(?:技能)?(?:帮我|给我|写|生成|做|制作|创作|设计)/.test(G)});if(k)h=k.row,r=m.slice(k.name.length).replace(/^(?:技能)?[\s:：，,]*/,"").trim();else{let _=/^(?:(?:新建|创建|建立)(?:一个|个|一项)?\s*(?:创作)?项目|(?:create|start)\s+(?:a\s+)?(?:new\s+)?(?:creative\s+)?project)\s*/i.exec(s);_&&(h=c.find(G=>G.id==="brief"),r=s.slice(_[0].length).replace(/^[\s:：，,]+/,"").trim())}}t=h||t;let p=dn(r),g=!p&&o.length===1&&o[0].kind==="link"?o[0].src:null,x=p?.url||g,S=x&&(an(x)||sn(x)),N=p?r.slice(0,p.start).trim():"",w=p?r.slice(p.end).trim():"",u=S&&/复制打开抖音|复制此链接.*打开抖音/.test(N),b=u?w.replace(/^(?:(?:\d{1,2}\/\d{1,2}|[\w.\-]+@[\w.\-]+|[\w.\-]+:\/)(?=\s|$)\s*)+/i,"").trim():w,I=ln(x)&&(g?!r:u?!b:/^(?:(?:抖音|视频|参考(?:视频)?)?链接\s*[：:]\s*)?$/.test(N)&&/^[\s。！？；、，;!?]*$/.test(w)),z=p||o.some(k=>k.kind==="video"||k.kind==="link"),D=ln(x)||o.some(k=>k.kind==="video"||k.kind==="link"&&ln(k.src)),$=(p?N+" "+w:m).trim().replace(Pt,""),J=!h&&t?.kind!=="workflow"&&D&&!vt.test($)&&!Vn($)&&$.split(/[，,。！？；;\n]/).some(k=>!/(?:不要|不用|暂不|先别|不必|don't|do not)/i.test(k)&&ia.test(k)),v=/comfyui|工作流/i.test($),U=v||io($),E=!/分镜|脚本|初稿|图文/i.test(m)&&/(?:生成|渲染|制作|合成|绘制|来一张|画|配音|朗读).{0,24}(?:图片|参考图|海报|视频|音频|配音|语音|封面)|(?:generate|render|create).{0,24}(?:image|video|audio)/i.test(m);if((!J||v)&&!h&&t?.kind!=="workflow"&&r&&(U||E&&(a?.image||a?.video||a?.audio||/直接|用.{1,60}(?:生成|渲染|制作|合成|绘制)|(?:生成|制作).{0,20}(?:图片|参考图|音频|配音)/.test(m))))return{mode:"assistant",body:r,skill:t};let T=t?.kind==="workflow"?t.id:"assistant";if((J&&!v||(I||u||S&&g&&!vt.test(s))&&(!t||t.id==="deepoperation-douyin"))&&(T="reference"),!J&&!t&&(ra(r)||z&&Vn(r)))T="assistant";else if(!t&&!vt.test(s)){let k=p&&!p.start?r.slice(p.end).replace(/^[\s:：，,]+/,"").replace(Pt,""):u?b:m,_=oo.test(k)||z&&k.split(/[，,。；;\n]/).some(ee=>oo.test(ee.trim().replace(Pt,""))),G=S&&p&&!p.start&&/^(?:做成|改成|改编成|拍成|生成分镜)/.test(k);vt.test(k)||(_||G||z&&(na.test(k)||ro.test(k))?T="reference":T!=="reference"&&oa.test(k)&&(T="inspiration"))}T==="assistant"&&(t||o.length||a?.image||a?.video||a?.audio)&&(T="brief");let y;if(J&&T==="reference"&&(y=/短剧|short drama/i.test($)?"\u77ED\u5267\u4EFF\u62CD":"\u53C2\u8003\u89C6\u9891\u4EFF\u5236"),T==="reference"){if(!z)return{error:"\u8BF7\u7C98\u8D34\u5B8C\u6574\u7684\u89C6\u9891\u94FE\u63A5\uFF0C\u6216\u4E0A\u4F20\u672C\u5730\u89C6\u9891\u3002"};if(p){let k=r.slice(0,p.start).replace(/(?:^|\n)[ \t]*(?:参考视频|参考|视频|抖音)?链接[ \t]*[：:][ \t]*$/,`
`);r=u?b:(k+r.slice(p.end).replace(/^[，。！？；、]+/,"")).trim()}(I||!r)&&(y=S?"\u6296\u97F3\u4EFF\u62CD":"\u53C2\u8003\u89C6\u9891\u4EFF\u5236",r="\u5206\u6790\u539F\u7247\u7684\u753B\u9762\u3001\u53E3\u64AD\u548C\u526A\u8F91\u8282\u594F\uFF0C\u56F4\u7ED5\u539F\u7247\u4E3B\u9898\u8BBE\u8BA1\u4E00\u6761\u539F\u521B\u89C6\u9891\u7684\u53EF\u7F16\u8F91\u4EFF\u62CD\u5206\u955C\u3002")}return T!=="assistant"&&!r&&(T!=="brief"||!o.length)?{error:"\u8BF7\u5199\u4E0B\u521B\u4F5C\u4E3B\u9898\u6216\u7B80\u62A5\u3002"}:{mode:T,body:r,skill:t?.kind==="workflow"?null:t,...y?{title:y}:{},...T==="reference"&&x?{url:x}:{}}}var mn=["idea","outline","draft","ready","published"],wt={idea:"\u7075\u611F",outline:"\u5927\u7EB2",draft:"\u8349\u7A3F",ready:"\u5F85\u53D1\u5E03",published:"\u5DF2\u53D1\u5E03"},lo={image:"\u56FE\u7247",video:"\u89C6\u9891",web:"\u7F51\u9875",quote:"\u91D1\u53E5",note:"\u7B14\u8BB0"},Ot=["\u516C\u4F17\u53F7","\u5C0F\u7EA2\u4E66","\u6296\u97F3","B\u7AD9","\u89C6\u9891\u53F7","TikTok","Instagram","YouTube","X"],so=new Set(["TikTok","Instagram","YouTube","X"]);function mo(){return Ie()==="en"?[...Ot.filter(e=>so.has(e)),...Ot.filter(e=>!so.has(e))]:Ot}var co=["\u77ED\u5267","\u79D1\u6280\u6570\u7801","\u65C5\u884C\u63A2\u5E97","Vlog \u751F\u6D3B","\u89C2\u70B9\u8BA4\u77E5","\u5E72\u8D27\u6559\u7A0B","\u79CD\u8349\u6D4B\u8BC4","\u60C5\u611F\u6545\u4E8B","\u70ED\u70B9\u8D44\u8BAF"];function Fn(e){return e?.icon||"\u270D\uFE0F"}function po(e){let t=2166136261;for(let i=0;i<e.length;i+=1)t^=e.charCodeAt(i),t=Math.imul(t,16777619);return t>>>0}var Lt=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;function uo(e=170,t=20,i=1){let o=Math.sqrt(e/i),a=t/(2*Math.sqrt(e*i)),r=o*Math.sqrt(Math.max(1-a*a,1e-4)),s=c=>1-Math.exp(-a*o*c)*(Math.cos(r*c)+a*o/r*Math.sin(r*c)),l=.1;for(;l<4&&(Math.abs(s(l)-1)>.002||Math.abs(s(l+.05)-1)>.002);)l+=.05;let d=[],m=36;for(let c=0;c<=m;c+=1)d.push(Number(s(c/m*l).toFixed(4)));return d[m]=1,{easing:`linear(${d.join(",")})`,duration:Math.round(l*1e3)}}var $t=uo(120,16),qt=uo(260,24);function $e(e){let t=new Date(e);return`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`}function kt(e){return String(e).padStart(2,"0")}function Ut(e){let t=new Date(e);return`${kt(t.getHours())}:${kt(t.getMinutes())}`}var aa=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];function at(e){let t=new Date(e);return Ie()==="en"?`${aa[t.getMonth()]} ${t.getDate()}`:`${t.getMonth()+1}\u6708${t.getDate()}\u65E5`}function cn(e){return e?`${at(e)} ${Ut(e)}`:n("\u672A\u6392\u671F")}function Bt(e){let t=Math.round((new Date($e(e))-new Date($e(new Date)))/864e5);return t===0?n("\u4ECA\u5929"):t===1?n("\u660E\u5929"):t===2?n("\u540E\u5929"):t===-1?n("\u6628\u5929"):t<0&&t>-8?n("{n}\u5929\u524D",{n:-t}):at(e)}function fo(e){if(!e)return"";let t=new Date(e);return`${t.getFullYear()}-${kt(t.getMonth()+1)}-${kt(t.getDate())}T${kt(t.getHours())}:${kt(t.getMinutes())}`}function He(e){if(e==null)return"\u2014";if(Ie()==="en"){let t=(i,o)=>`${i.toFixed(i>=100?0:1).replace(/\.0$/,"")}${o}`;return e>=999500?t(e/1e6,"M"):e>=1e4?t(e/1e3,"K"):e.toLocaleString("en-US")}return e>=1e4?`${(e/1e4).toFixed(e>=1e5?0:1)}\u4E07`:e.toLocaleString()}function go(e,t){return Ie()==="en"&&e===1&&mt[`${t}|1`]!==void 0?mt[`${t}|1`]:n(t)}function Vt(e){return!e.parentId&&!e.imported}function ho(e,t=new Date){let i=new Set(e.filter(Vt).map(r=>$e(r.createdAt))),o=new Date(t);i.has($e(o))||o.setDate(o.getDate()-1);let a=0;for(;i.has($e(o));)a+=1,o.setDate(o.getDate()-1);return a}function Ue(e){let t=e.production;if(!t?.title||t.status==="running")return e;let i=t.cover?.src;return{...e,title:t.title,...i?{kind:"image",media:{src:i,w:3,h:2}}:{}}}function Be(e){return e.media?e.media.poster||(e.kind==="video"?null:e.media.src):null}function sa(e){return e.replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t])}function yt(e){return sa(e).replace(/`([^`]+)`/g,"<code>$1</code>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/\*([^*]+)\*/g,"<em>$1</em>")}function Hn(e){let t=e.split(`
`),i=[],o=0;for(;o<t.length;){let a=t[o];if(/^\s*$/.test(a)){o+=1;continue}let r=/^(#{1,4})\s+(.*)$/.exec(a);if(r){i.push(`<h${r[1].length}>${yt(r[2])}</h${r[1].length}>`),o+=1;continue}if(/^>\s?/.test(a)){let l=[];for(;o<t.length&&/^>\s?/.test(t[o]);)l.push(yt(t[o].replace(/^>\s?/,""))),o+=1;i.push(`<blockquote>${l.join("<br>")}</blockquote>`);continue}if(/^\|.*\|\s*$/.test(a)&&/^\|[\s:|-]+\|\s*$/.test(t[o+1]||"")){let l=c=>c.trim().replace(/^\||\|$/g,"").split("|").map(h=>yt(h.trim())),d=l(a);o+=2;let m=[];for(;o<t.length&&/^\|.*\|\s*$/.test(t[o]);)m.push(l(t[o])),o+=1;i.push(`<table><thead><tr>${d.map(c=>`<th>${c}</th>`).join("")}</tr></thead><tbody>${m.map(c=>`<tr>${c.map(h=>`<td>${h}</td>`).join("")}</tr>`).join("")}</tbody></table>`);continue}if(/^\s*([-*·]|\d+\.)\s+/.test(a)){let l=/^\s*\d+\./.test(a),d=[];for(;o<t.length&&/^\s*([-*·]|\d+\.)\s+/.test(t[o]);)d.push(`<li>${yt(t[o].replace(/^\s*([-*·]|\d+\.)\s+/,""))}</li>`),o+=1;i.push(l?`<ol>${d.join("")}</ol>`:`<ul>${d.join("")}</ul>`);continue}let s=[];for(;o<t.length&&!/^\s*$/.test(t[o])&&!/^(#{1,4}\s|>|\|)/.test(t[o])&&!/^\s*([-*·]|\d+\.)\s+/.test(t[o]);)s.push(yt(t[o])),o+=1;s.length?i.push(`<p>${s.join("<br>")}</p>`):(i.push(`<p>${yt(a)}</p>`),o+=1)}return i.join("")}function pn(e){return Ie()!=="en"?e.replace(/\s/g,"").length:(e.match(/[\u4e00-\u9fff]|[A-Za-z0-9][A-Za-z0-9'’-]*/g)||[]).length}var la=[...Object.keys(zt),"image/jpeg,image/png,image/webp,image/gif,.mp4,.mov,.m4v,.webm,audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/x-m4a,audio/ogg"].join(","),da={link:"link",image:"image",video:"film",audio:"play",text:"pen"},ma={subtitle:"\u5B57\u5E55",transcript:"\u97F3\u9891\u8F6C\u5199",description:"\u89C6\u9891\u7B80\u4ECB",web:"\u7F51\u9875\u6B63\u6587"},bo={"deepoperation-content-plan":"\u5185\u5BB9\u7B56\u5212","deepoperation-douyin":"\u6296\u97F3\u5185\u5BB9\u521B\u4F5C","deepoperation-visual":"\u56FE\u7247\u4E0E\u89C6\u9891\u751F\u6210","deepoperation-xiaohongshu":"\u5C0F\u7EA2\u4E66\u56FE\u6587\u521B\u4F5C"},ca=/创作|视频|分镜|脚本|写作|图文|文案|剪辑|video|storyboard|writing|creative|content|filmmaking/i;function Wn({materials:e,onRemove:t,busy:i}){return e.length?M.default.createElement("ul",{className:"md-material-list","aria-label":"\u9879\u76EE\u7D20\u6750"},e.map((o,a)=>M.default.createElement("li",{key:o.id||o.src},o.src?M.default.createElement("a",{href:o.src,download:o.kind==="text"?o.title:void 0,title:[o.title||o.src,o.project].filter(Boolean).join(" \xB7 "),target:"_blank",rel:"noreferrer"},o.kind==="image"?M.default.createElement("img",{src:o.src,alt:"",loading:"lazy"}):M.default.createElement(V,{name:da[o.kind]}),M.default.createElement("span",null,o.title||(o.kind==="link"?o.src:"\u53C2\u8003\u7D20\u6750"),o.basis?M.default.createElement("small",null,ma[o.basis]):null,o.kind==="text"&&(o.truncated||!o.text)?M.default.createElement("small",null,n(o.truncated?"\u5DF2\u63D0\u53D6\u524D 8,000 \u5B57":"\u4EC5\u539F\u4EF6\uFF0C\u65E0\u53EF\u63D0\u53D6\u6587\u5B57")):null)):M.default.createElement("span",{className:"md-material-text",title:[o.project,o.text].filter(Boolean).join(`
`)},M.default.createElement(V,{name:"pen"}),M.default.createElement("span",null,o.title)),t?M.default.createElement(le,{icon:"close",label:`\u79FB\u9664 ${o.title||"\u7D20\u6750"}`,disabled:i,onClick:()=>t(a)}):null))):null}function pa({disabled:e,onUpload:t,onLink:i}){let[o,a]=M.default.useState(!1),r=M.default.useRef(null),s=M.default.useId();return M.default.useEffect(()=>{if(!o)return;let l=d=>{r.current?.contains(d.target)||a(!1)};return document.addEventListener("pointerdown",l),()=>document.removeEventListener("pointerdown",l)},[o]),M.default.createElement("div",{className:"md-project-add",ref:r,onBlur:l=>{l.currentTarget.contains(l.relatedTarget)||a(!1)},onKeyDown:l=>{!o||l.key!=="Escape"||(l.preventDefault(),l.stopPropagation(),r.current?.querySelector("button")?.focus(),a(!1))}},M.default.createElement(le,{icon:"plus",label:n("\u6DFB\u52A0\u7D20\u6750"),className:"md-project-add-trigger",disabled:e,"aria-controls":s,"aria-expanded":o,onClick:()=>a(l=>!l)}),M.default.createElement("div",{id:s,className:"md-project-add-options",hidden:!o},M.default.createElement("button",{type:"button",onClick:()=>{a(!1),t()}},M.default.createElement(V,{name:"upload",size:15}),n("\u4E0A\u4F20\u56FE\u7247\u3001\u89C6\u9891\u3001\u97F3\u9891\u6216\u6587\u6863")),M.default.createElement("button",{type:"button",onClick:()=>{a(!1),i()}},M.default.createElement(V,{name:"link",size:15}),n("\u6DFB\u52A0\u94FE\u63A5"))))}function xo({materials:e,onChange:t,busy:i,setBusy:o,disabled:a,focusBriefForLink:r,children:s}){let l=M.default.useRef(null),d=M.default.useRef(null),[m,c]=M.default.useState(!1),[h,p]=M.default.useState(""),[g,x]=M.default.useState(""),S=i||a,N=()=>l.current?.click();async function w(b){o(!0),x("");let I=[],z=[];for(let D of b)try{let $=await An(D);I.push({...$,title:D.name})}catch($){z.push(`${D.name}\uFF1A${$.message}`)}t([...e,...I]),z.length&&x(z.join(" \xB7 ")),o(!1)}async function u(){if(S)return;x("");let b;try{b=new URL(h.trim())}catch{x("\u8BF7\u8F93\u5165\u5B8C\u6574\u7684\u7F51\u5740\u3002");return}if(!["http:","https:"].includes(b.protocol)||b.username||b.password||b.href.length>2048){x("\u8BF7\u8F93\u5165\u6709\u6548\u7684 HTTP \u6216 HTTPS \u94FE\u63A5\u3002");return}if(e.some(z=>z.src===b.href)){x("\u8FD9\u4E2A\u94FE\u63A5\u5DF2\u6DFB\u52A0\u3002");return}let I={kind:"link",src:b.href,title:b.hostname};o(!0);try{I=await te("project/link-material",{url:b.href})}catch{x("\u5DF2\u4FDD\u7559\u53C2\u8003\u94FE\u63A5\u3002\u4F60\u53EF\u4EE5\u5728\u7B80\u62A5\u91CC\u8865\u5145\u6458\u8981\u3002")}finally{o(!1)}e.some(z=>z.src===I.src)||t([...e,I]),p(""),c(!1)}return M.default.createElement("div",{className:"md-material-input"},M.default.createElement(Wn,{materials:e,busy:S,onRemove:b=>t(e.filter((I,z)=>z!==b))}),M.default.createElement("div",{className:s?"md-project-composer-tools":"md-project-actions"},s?M.default.createElement(pa,{disabled:S,onUpload:N,onLink:r||(()=>{m?d.current?.focus():c(!0)})}):M.default.createElement(M.default.Fragment,null,M.default.createElement("button",{type:"button",className:"md-btn is-small",disabled:S,onClick:N},M.default.createElement(V,{name:"upload",size:14}),n("\u4E0A\u4F20\u56FE\u7247\u3001\u89C6\u9891\u3001\u97F3\u9891\u6216\u6587\u6863")),M.default.createElement("button",{type:"button",className:"md-btn is-small",disabled:S,"aria-expanded":m,onClick:()=>c(b=>!b)},M.default.createElement(V,{name:"link",size:14}),n("\u6DFB\u52A0\u94FE\u63A5"))),s),M.default.createElement("input",{hidden:!0,ref:l,type:"file",accept:la,multiple:!0,onChange:b=>{let I=Array.from(b.target.files);b.target.value="",I.length&&!S&&w(I)}}),m&&!r?M.default.createElement("div",{className:"md-project-link-entry"},M.default.createElement("label",{className:"md-field"},M.default.createElement("span",{className:"md-sr"},"\u53C2\u8003\u94FE\u63A5"),M.default.createElement("input",{ref:d,autoFocus:!0,value:h,disabled:S,placeholder:"https://\u2026",onChange:b=>p(b.target.value),onKeyDown:b=>{b.key==="Enter"&&!b.nativeEvent.isComposing&&(b.preventDefault(),u())}})),M.default.createElement("button",{type:"button",className:"md-btn",disabled:S||!h.trim(),onClick:u},"\u6DFB\u52A0"),s?M.default.createElement(le,{icon:"close",label:n("\u5173\u95ED\u94FE\u63A5\u8F93\u5165"),disabled:S,onClick:()=>c(!1)}):null):null,i?M.default.createElement("p",{className:"md-idea-hint",role:"status"},"\u6B63\u5728\u6DFB\u52A0\u7D20\u6750\u2026"):null,g?M.default.createElement("p",{className:"md-idea-hint",role:"status"},g):null)}function vo({active:e}){let t=Q(y=>y.thinking),[i,o]=M.default.useState(""),[a,r]=M.default.useState(""),[s,l]=M.default.useState(null),[d,m]=M.default.useState([]),[c,h,p]=Tt("workbench"),[g,x]=M.default.useState(null),S=M.default.useRef(null),N=M.default.useRef(!1),w=M.default.useRef(null),[u,b]=M.default.useState(!1),[I,z]=M.default.useState(!1),D=c.skill?.kind==="workflow"?c.skill.id:"assistant",$=I||t,J=!u&&!$&&!!(i.trim()||D!=="inspiration"&&d.length),v=[..._t,...(g?.choices||[]).filter(y=>y.kind==="skill"&&ca.test([y.label,y.description].join(" "))).slice(0,8)];M.default.useEffect(()=>{let y=!0;return te("project/creative-skills").then(k=>{y&&x({...k,choices:(k.choices||[]).map(_=>_.kind==="skill"&&Object.hasOwn(bo,_.id)?{..._,label:bo[_.id]}:_)})}).catch(()=>{}),()=>{y=!1}},[]),M.default.useEffect(()=>{e||l(null)},[e]);function U(y){h(y),r("")}async function E(y){if(y.preventDefault(),!J||N.current||fe().thinking)return;let k=ao(i,{...c,materials:d,catalog:g?.choices});if(k.error){r(n(k.error));return}N.current=!0,r(""),l(null);let{body:_,skill:G,url:ee}=k,me={...c,skill:G};try{if(k.mode==="assistant"){l({pending:!0}),o("");let P=await nt(_,{workbench:!0,materials:d,turn:At(me),tags:bt(me)});l(oe=>oe&&P?.answer?{replyId:P.answer.id}:null),P?(o(""),P.answer?.errors?.length||(m([]),p()),fe().view==="home"&&!fe().focusId&&S.current?.focus({preventScroll:!0})):(o(i),r(n("\u53D1\u9001\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002")));return}z(!0);let L=k.mode==="brief"?void 0:k.mode,ne={op:"add_item",title:k.title&&n(k.title)||(_.split(/[。！？\n]/)[0]||"").slice(0,60)||d[0]?.title||n("\u65B0\u5EFA\u9879\u76EE"),body:_,materials:d,...L?{videoIntent:L}:{},...ee?{url:ee}:{}},A=JSON.stringify(ne);if(w.current?.signature!==A){let P=Array.from(crypto.getRandomValues(new Uint8Array(16)),oe=>oe.toString(16).padStart(2,"0")).join("");w.current={signature:A,id:P}}let Y=await he([ne],{label:n("\u65B0\u5EFA\u521B\u4F5C\u9879\u76EE"),silent:!0,creationRequestId:w.current.id}),ue=Y?.receipts[0]?.target;if(!ue||Y.errors?.length){r(Y?.errors?.[0]||n("\u521B\u5EFA\u9879\u76EE\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002"));return}w.current=null,c.models?.text&&$n(ue,c.models.text),o(""),m([]),p(),z(!1),fe().view==="home"&&!fe().focusId&&(Le(ue),B({studioDock:!0}));let xe=_||(d.some(P=>P.kind==="video")?n("\u5206\u6790\u4E0A\u4F20\u89C6\u9891\u7684\u753B\u9762\u548C\u8BED\u97F3\u3002"):"");xe&&!await nt(xe,{creative:!0,delivery:!0,projectId:ue,workflow:L,turn:At(me),tags:bt(me)})&&B(P=>({creativeDrafts:{...P.creativeDrafts,[ue]:{text:xe,choices:me,workflow:L}}}))}finally{N.current=!1,z(!1)}}function T(){U({...c,skill:_t.find(y=>y.id==="brief")}),S.current?.focus()}return M.default.createElement("div",{className:"md-project-home"},M.default.createElement("div",{className:"md-project-inner"},M.default.createElement("section",{className:"md-project-intro","aria-labelledby":"md-create-title"},M.default.createElement("h1",{id:"md-create-title"},M.default.createElement("img",{src:li,alt:""}),n("\u4ECA\u5929\u8981\u505A\u70B9\u4EC0\u4E48\uFF1F")),M.default.createElement("form",{className:"md-project-composer","aria-label":n("\u521B\u4F5C\u4E0E\u5DE5\u4F5C\u53F0\u5BF9\u8BDD"),"aria-busy":$,onSubmit:E},M.default.createElement(nn,{choices:c,onChange:U,disabled:$||u}),M.default.createElement("textarea",{ref:S,className:"md-project-composer-brief",rows:4,"aria-label":n("\u521B\u4F5C\u4E0E\u5DE5\u4F5C\u53F0\u6D88\u606F"),value:i,maxLength:12e3,disabled:$,onChange:y=>{o(y.target.value),r("")},onKeyDown:y=>{y.key==="Enter"&&!y.shiftKey&&!y.nativeEvent.isComposing&&y.keyCode!==229&&(y.preventDefault(),J&&y.currentTarget.form?.requestSubmit())},placeholder:n(D==="reference"?"\u7C98\u8D34\u6296\u97F3\u94FE\u63A5\uFF0C\u6216\u586B\u5199\u5176\u4ED6\u53C2\u8003\u89C6\u9891\u548C\u521B\u4F5C\u8981\u6C42\u2026":D==="inspiration"?"\u5199\u4E0B\u4E00\u4E2A\u89C6\u9891\u7075\u611F\uFF0C\u53EF\u52A0\u4E0A\u76EE\u6807\u65F6\u957F\u548C\u98CE\u683C\u2026":D==="brief"?"\u8F93\u5165\u521B\u4F5C\u7B80\u62A5\u2026":"\u8F93\u5165\u521B\u4F5C\u8BF7\u6C42\u3001\u67E5\u8BE2\u6392\u671F\uFF0C\u6216\u8BB0\u4E0B\u4E00\u4E2A\u7075\u611F\u2026")}),M.default.createElement(xo,{materials:d,onChange:y=>{m(y),r("")},busy:u,setBusy:b,disabled:$,focusBriefForLink:D==="reference"?()=>S.current?.focus():null},M.default.createElement(on,{choices:c,onChange:U,disabled:$||u,inputRef:S,workflowSkills:_t,skillCatalog:g}),M.default.createElement("button",{type:"submit",className:"md-send md-project-send",disabled:!J,"aria-label":n("\u53D1\u9001"),title:n("\u53D1\u9001")},M.default.createElement(V,{name:"send",size:18}))),a?M.default.createElement("p",{className:"md-idea-hint is-error",role:"alert"},a):null),M.default.createElement("div",{className:"md-project-quick-skills",role:"group","aria-label":n("\u63A8\u8350\u6280\u80FD")},v.filter(y=>y.kind!=="workflow"||y.id!=="brief").map(y=>{let k=c.skill?.kind===y.kind&&c.skill.id===y.id;return M.default.createElement("button",{type:"button",key:y.kind+":"+y.id,className:"md-btn md-project-skill","aria-pressed":k,disabled:$||u,title:n(y.description||y.label),onClick:()=>{U({...c,skill:k?null:y}),S.current?.focus({preventScroll:!0})}},M.default.createElement(V,{name:y.icon||"skill",size:14}),M.default.createElement("span",null,n(y.label)))})),e&&s&&M.default.createElement(eo,{...s})),M.default.createElement(ua,{onNewProject:T,disabled:$||u})))}function ua({onNewProject:e,disabled:t}){let i=Q(d=>d.state.items),[o,a]=M.default.useState(""),r=M.default.useMemo(()=>i.filter(d=>Vt(d)&&!d.sample),[i]),s=o.trim().toLowerCase(),l=s?r.filter(d=>d.title?.toLowerCase().includes(s)):r;return M.default.createElement("section",{className:"md-project-library","aria-labelledby":"md-project-library-title"},M.default.createElement("div",{className:"md-project-library-head"},M.default.createElement("h2",{id:"md-project-library-title"},n("\u521B\u4F5C\u9879\u76EE")),r.length>0?M.default.createElement("label",{className:"md-search"},M.default.createElement(V,{name:"search",size:15}),M.default.createElement("input",{"aria-label":n("\u641C\u7D22\u9879\u76EE"),placeholder:n("\u641C\u7D22\u9879\u76EE"),value:o,onChange:d=>a(d.target.value)})):null),M.default.createElement("div",{className:"md-project-grid"},!s&&M.default.createElement("button",{type:"button",className:"md-project-launch",disabled:t,onClick:e},M.default.createElement("span",null,M.default.createElement(V,{name:"plus",size:23})),M.default.createElement("strong",null,n("\u65B0\u5EFA\u9879\u76EE"))),l.map(d=>{let m=d.production?.cover?.src||Be(d)||d.materials?.find(p=>p.kind==="image")?.src,c=d.videoProject?.shots?.length,h=d.production?.status==="running"?"\u7A3F\u4EF6\u751F\u6210\u4E2D":c?`${c} \u4E2A\u89C6\u9891\u5206\u955C`:d.production?.status==="done"||d.drafts?.script?.text?"\u5DF2\u6709\u7A3F\u4EF6":"\u5F85\u521B\u4F5C";return M.default.createElement("button",{type:"button",key:d.id,className:"md-project-card",onClick:()=>Le(d.id)},m?M.default.createElement("img",{src:m,alt:"",loading:"lazy"}):M.default.createElement("span",{className:"md-project-card-symbol"},M.default.createElement(V,{name:d.kind==="video"?"film":"pen",size:20})),M.default.createElement("strong",null,d.title||"\u672A\u547D\u540D\u9879\u76EE"),M.default.createElement("small",null,d.status==="published"?n("\u5DF2\u53D1\u5E03"):h))})),s&&!l.length?M.default.createElement("p",{className:"md-muted"},n("\u6CA1\u6709\u5339\u914D\u7684\u9879\u76EE\u3002")):null)}function fa({item:e,onClose:t}){let[i,o]=M.default.useState(e.title||""),[a,r]=M.default.useState(e.body||""),[s,l]=M.default.useState(e.materials||[]),[d,m]=M.default.useState(e.url||""),c=M.default.useRef(s.map(b=>b.src)),[h,p]=M.default.useState(""),[g,x]=M.default.useState(!1),[S,N]=M.default.useState(!1),w=()=>{!S&&!g&&t()};async function u(b){if(b.preventDefault(),S||g||!i.trim())return;let I=e.videoIntent==="reference",z=I&&dn(d)?.url;if(I&&!z&&!s.some($=>$.kind==="video"||$.kind==="link")){p(n("\u8BF7\u7C98\u8D34\u5B8C\u6574\u7684\u89C6\u9891\u94FE\u63A5\uFF0C\u6216\u4E0A\u4F20\u672C\u5730\u89C6\u9891\u3002"));return}N(!0);let D=await he([{op:"update_item",id:e.id,title:i.trim(),body:a.trim(),materials:s,originalMaterialSources:c.current,...I?{url:z||null}:{}}],{label:"\u4FEE\u6539\u521B\u4F5C\u7D20\u6750",silent:!0});N(!1),D&&!D.errors?.length&&t()}return M.default.createElement(Ae,{title:"\u7F16\u8F91\u7B80\u62A5\u4E0E\u7D20\u6750",onClose:w,width:560},M.default.createElement("form",{className:"md-form",onSubmit:u},M.default.createElement("label",{className:"md-field"},M.default.createElement("span",null,"\u9879\u76EE\u540D\u79F0"),M.default.createElement("input",{required:!0,value:i,maxLength:180,disabled:S,onChange:b=>o(b.target.value)})),M.default.createElement("label",{className:"md-field"},M.default.createElement("span",null,"\u521B\u4F5C\u7B80\u62A5"),M.default.createElement("textarea",{rows:4,value:a,maxLength:4e4,disabled:S,onChange:b=>r(b.target.value)})),e.videoIntent==="reference"?M.default.createElement("label",{className:"md-field"},M.default.createElement("span",null,n("\u53C2\u8003\u89C6\u9891\u94FE\u63A5")),M.default.createElement("input",{value:d,disabled:S,maxLength:2600,onChange:b=>{m(b.target.value),p("")}})):null,M.default.createElement(xo,{materials:s,onChange:l,busy:g,setBusy:x,disabled:S}),h?M.default.createElement("p",{className:"md-idea-hint is-error",role:"alert"},h):null,M.default.createElement("div",{className:"md-form-foot"},M.default.createElement("button",{type:"button",className:"md-btn",disabled:S||g,onClick:w},"\u53D6\u6D88"),M.default.createElement("button",{type:"submit",className:"md-btn is-primary",disabled:S||g||!i.trim()},S?"\u4FDD\u5B58\u4E2D\u2026":"\u4FDD\u5B58\u7D20\u6750"))))}function yo({item:e,locked:t,onReference:i}){let[o,a]=M.default.useState(!1),r=[...e.materials||[]];e.url&&!r.some(l=>l.src===e.url)&&r.unshift({kind:"link",src:e.url,title:"\u539F\u59CB\u94FE\u63A5"}),e.media?.src&&["image","video"].includes(e.kind)&&!r.some(l=>l.src===e.media.src)&&r.unshift({kind:e.kind,src:e.media.src,title:"\u539F\u59CB\u7D20\u6750"});let s=e.creativeReferences||[];return M.default.createElement(M.default.Fragment,null,M.default.createElement("div",{className:"md-project-material-head"},M.default.createElement("h2",null,"\u7B80\u62A5\u4E0E\u7D20\u6750"),M.default.createElement("div",{className:"md-project-actions"},M.default.createElement("button",{type:"button",className:"md-btn is-small",disabled:t,onClick:()=>a(!0)},M.default.createElement(V,{name:"edit",size:14}),"\u7F16\u8F91\u7B80\u62A5"),M.default.createElement("button",{type:"button",className:"md-btn is-small",onClick:l=>i({anchor:l.currentTarget,focus:l.currentTarget})},n("\u9009\u62E9\u751F\u6210\u53C2\u8003")))),e.body?M.default.createElement("p",{className:"md-project-brief"},e.body):M.default.createElement("p",{className:"md-muted"},"\u6DFB\u52A0\u521B\u4F5C\u65B9\u5411\u6216\u53C2\u8003\u7D20\u6750\u3002"),M.default.createElement(Wn,{materials:r}),s.length?M.default.createElement("div",{className:"md-workspace-references"},M.default.createElement("small",null,n("\u9879\u76EE\u751F\u6210\u53C2\u8003")),M.default.createElement(Wn,{materials:s})):null,o?M.default.createElement(fa,{item:e,onClose:()=>a(!1)}):null)}var W=Ce(require("react"),1);var ie=Ce(require("react"),1);function un(e){let t=ie.default.useSyncExternalStore(e.form.subscribe.bind(e.form),e.form.getSnapshot.bind(e.form),e.form.getSnapshot.bind(e.form)),i=t.value||{},o=[...(i.posts||[]).map(a=>({...a,platform:"xiaohongshu"})),...(i.douyinPosts||[]).map(a=>({...a,platform:"douyin"}))];return{snapshot:t,value:i,tasks:o}}async function ko(e,t,i){try{let o=await t.request({action:e.taskPlatform==="douyin"?"douyinCancel":"cancel",postId:e.taskId}),a=i.find(r=>r.id===e.sourceItemId);if(a?.scheduledAt){let r=await he([{op:"schedule_item",id:a.id,scheduledAt:null}],{label:n("\u53D6\u6D88\u6392\u671F"),undoable:!1,silent:!0});if(!r||r.errors?.length)throw new Error("\u81EA\u52A8\u53D1\u5E03\u5DF2\u53D6\u6D88\uFF0C\u4F46\u539F\u6392\u671F\u672A\u80FD\u6E05\u9664\uFF0C\u8BF7\u91CD\u8BD5\u3002")}return pe(o.message||n("\u5DF2\u53D6\u6D88\u5B9A\u65F6\u53D1\u5E03")),!0}catch(o){return pe(o.message||n("\u53D6\u6D88\u5931\u8D25"),{error:!0}),!1}}function wo({item:e,date:t,publishing:i,data:o,onClose:a,onCancelled:r}){let s=e.scheduledAt?new Date(e.scheduledAt):null,[l,d]=ie.default.useState(()=>$e(t)),[m,c]=ie.default.useState(()=>s&&Number.isFinite(s.valueOf())?`${String(s.getHours()).padStart(2,"0")}:${String(s.getMinutes()).padStart(2,"0")}`:""),[h,p]=ie.default.useState(e.publication||e.publicationDraft?"auto":"plan"),[g,x]=ie.default.useState(e.taskPlatform||"xiaohongshu"),[S,N]=ie.default.useState(e.accountId||""),[w,u]=ie.default.useState(!1),[b,I]=ie.default.useState(""),z=g==="douyin"?o?.value?.douyinAccounts||[]:o?.value?.accounts||[],D=o?.tasks?.find(T=>T.platform===g&&T.deskItemId&&T.deskItemId===e.id),$=e.publication||e.publicationDraft,J=()=>{w||a()};if(e.status==="published")return ie.default.createElement(Ae,{title:n("\u53D1\u5E03\u8BB0\u5F55"),onClose:a,width:480},ie.default.createElement("div",{className:"md-form"},ie.default.createElement("p",{className:"md-schedule-subject"},ie.default.createElement("strong",null,Ue(e).title)),ie.default.createElement("p",null,n("\u5DF2\u53D1\u5E03"),e.platform?` \xB7 ${n(e.platform)}`:""),ie.default.createElement("p",{className:"md-muted"},n("\u65F6\u95F4"),"\uFF1A",l," ",m),ie.default.createElement("div",{className:"md-form-foot"},ie.default.createElement("span",{className:"md-grow"}),ie.default.createElement("button",{type:"button",className:"md-btn",onClick:a},n("\u5173\u95ED")))));let v=async T=>{T.preventDefault();let y=new Date(`${l}T${m}`);if(!l||!m||!Number.isFinite(y.valueOf())){I(n("\u8BF7\u9009\u62E9\u6709\u6548\u7684\u65E5\u671F\u548C\u65F6\u95F4\u3002"));return}if(h==="auto"&&y.valueOf()<=Date.now()){I(n("\u8BF7\u9009\u62E9\u672A\u6765\u7684\u53D1\u5E03\u65F6\u95F4\u3002"));return}if(h==="auto"&&!S){I(n("\u8BF7\u9009\u62E9\u53D1\u5E03\u8D26\u53F7\u3002"));return}u(!0),I("");try{if(h==="plan"){let k=await he([{op:"schedule_item",id:e.id,scheduledAt:y.toISOString()}],{label:n("\u4FEE\u6539\u6392\u671F")});if(!k||k.errors?.length)throw new Error(k?.errors?.[0]||n("\u4FDD\u5B58\u6392\u671F\u5931\u8D25\u3002"))}else{let k=$?{action:g==="douyin"?"douyinSchedule":"schedule",postId:e.taskId,accountId:S,scheduledAt:y.toISOString()}:{action:"scheduleDesk",itemId:e.id,platform:g,accountId:S,scheduledAt:y.toISOString()},_=await i.request(k);pe(_.message||n("\u5B9A\u65F6\u53D1\u5E03\u5DF2\u4FDD\u5B58\u3002"))}a()}catch(k){let _=k.message||n("\u4FDD\u5B58\u6392\u671F\u5931\u8D25\u3002");I(_),pe(_,{error:!0,title:n("\u4FDD\u5B58\u6392\u671F\u5931\u8D25")})}finally{u(!1)}},U=async()=>{u(!0),I(""),await r(e)?a():I(n("\u53D6\u6D88\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002")),u(!1)},E=async()=>{if(h!=="auto"){p("auto");return}if(!S){I(n("\u8BF7\u9009\u62E9\u53D1\u5E03\u8D26\u53F7\u3002"));return}u(!0),I("");try{let T=$?{action:"publishNow",platform:g,postId:e.taskId,accountId:S}:{action:"publishDesk",itemId:e.id,platform:g,accountId:S},y=await i.request(T);pe(y.message||n("\u53D1\u5E03\u7ED3\u679C\u5F85\u786E\u8BA4\u3002")),a()}catch(T){let y=T.message||n("\u53D1\u5E03\u5931\u8D25\u3002");I(y),pe(y,{error:!0,title:n("\u53D1\u5E03\u5931\u8D25")})}finally{u(!1)}};return ie.default.createElement(Ae,{title:n("\u8BBE\u7F6E\u53D1\u5E03\u65F6\u95F4"),onClose:J,width:480},ie.default.createElement("form",{className:"md-form",onSubmit:v},ie.default.createElement("p",{className:"md-schedule-subject"},ie.default.createElement("strong",null,Ue(e).title)),ie.default.createElement("div",{className:"md-field-row"},ie.default.createElement("label",{className:"md-field"},ie.default.createElement("span",null,n("\u65E5\u671F")),ie.default.createElement("input",{type:"date",required:!0,value:l,onChange:T=>d(T.target.value)})),ie.default.createElement("label",{className:"md-field"},ie.default.createElement("span",null,n("\u65F6\u95F4")),ie.default.createElement("input",{type:"time",required:!0,value:m,onChange:T=>c(T.target.value)}))),i&&!$&&!e.sample?ie.default.createElement("label",{className:"md-field"},ie.default.createElement("span",null,n("\u53D1\u5E03\u65B9\u5F0F")),ie.default.createElement("select",{value:h,onChange:T=>p(T.target.value)},ie.default.createElement("option",{value:"plan"},n("\u4EC5\u6392\u671F")),ie.default.createElement("option",{value:"auto"},n("\u5230\u671F\u81EA\u52A8\u53D1\u5E03")))):null,h==="auto"?ie.default.createElement(ie.default.Fragment,null,ie.default.createElement("label",{className:"md-field"},ie.default.createElement("span",null,n("\u53D1\u5E03\u5E73\u53F0")),ie.default.createElement("select",{value:g,disabled:$,onChange:T=>{x(T.target.value),N("")}},ie.default.createElement("option",{value:"xiaohongshu"},"\u5C0F\u7EA2\u4E66"),ie.default.createElement("option",{value:"douyin"},"\u6296\u97F3"))),ie.default.createElement("label",{className:"md-field"},ie.default.createElement("span",null,n("\u53D1\u5E03\u8D26\u53F7")),ie.default.createElement("select",{required:!0,value:S,onChange:T=>N(T.target.value)},ie.default.createElement("option",{value:""},n("\u8BF7\u9009\u62E9\u8D26\u53F7")),z.map(T=>ie.default.createElement("option",{value:T.id,key:T.id},T.name)))),z.length?null:ie.default.createElement("p",{className:"md-muted"},n("\u8BF7\u5148\u5728\u8D26\u53F7\u9875\u9762\u6DFB\u52A0\u5E76\u767B\u5F55\u8D26\u53F7\u3002")),ie.default.createElement("p",{className:"md-muted"},D||$?n("\u5B9A\u65F6\u53D1\u5E03\u4F7F\u7528\u5DF2\u6709\u5E73\u53F0\u8349\u7A3F\u3002"):n("\u53D1\u5E03\u4F7F\u7528\u5F53\u524D\u5185\u5BB9\u751F\u6210\u7684\u5E73\u53F0\u8349\u7A3F\uFF1B\u4E4B\u540E\u4FEE\u6539\u5DE5\u4F5C\u53F0\u5185\u5BB9\u4E0D\u4F1A\u6539\u53D8\u5DF2\u5B89\u6392\u7684\u8349\u7A3F\u3002")," ",n("\u5230\u671F\u65F6\u8BF7\u4FDD\u6301 Harness \u8FD0\u884C\u3002"))):ie.default.createElement("p",{className:"md-muted"},n("\u4EC5\u4FDD\u5B58\u6392\u671F\uFF0C\u4E0D\u4F1A\u81EA\u52A8\u53D1\u5E03\u3002")),b?ie.default.createElement("p",{role:"alert"},b):null,ie.default.createElement("div",{className:"md-form-foot"},e.publication?ie.default.createElement("button",{type:"button",className:"md-btn",disabled:w,onClick:U},n("\u9000\u56DE\u5F85\u6392\u671F")):null,i&&!e.sample?ie.default.createElement("button",{type:"button",className:"md-btn",disabled:w||h==="auto"&&!z.length,onClick:E},n("\u7ACB\u5373\u53D1\u5E03")):null,ie.default.createElement("span",{className:"md-grow"}),ie.default.createElement("button",{type:"button",className:"md-btn",disabled:w,onClick:J},n("\u53D6\u6D88")),ie.default.createElement("button",{className:"md-btn is-primary",disabled:w||h==="auto"&&!z.length,type:"submit"},w?n("\u4FDD\u5B58\u4E2D\u2026"):h==="auto"?n("\u786E\u8BA4\u5B9A\u65F6\u53D1\u5E03"):n("\u4FDD\u5B58\u6392\u671F")))))}var ga={scheduled:"ready",preparing:"ready",publishing:"ready",unknown:"ready",published:"published",draft:"draft",failed:"draft"};function So(e,t){let i=new Map(e.map(r=>[r.id,[]])),o=[];for(let r of t){let s=r.deskItemId&&i.get(r.deskItemId);s?s.push(r):o.push({id:`publication:${r.platform}:${r.id}`,title:r.title||"\u65E0\u6807\u9898\u8349\u7A3F",body:r.body||"",kind:r.kind||"image",status:ga[r.status]||"draft",platform:r.platform==="douyin"?"\u6296\u97F3":"\u5C0F\u7EA2\u4E66",scheduledAt:r.scheduledAt||null,publishedAt:r.publishedAt||null,createdAt:r.updatedAt||new Date(0).toISOString(),platformPost:r})}return[...e.map(r=>{let s=i.get(r.id);if(!s.length)return r;let l=s.some(m=>["scheduled","preparing","publishing","unknown"].includes(m.status)),d=s.every(m=>m.status==="published");return{...r,publications:s,status:l?"ready":d?"published":r.status}}),...o]}function Ft(e){let t=e.platform==="douyin"?"\u6296\u97F3":"\u5C0F\u7EA2\u4E66",i={draft:"\u8349\u7A3F",scheduled:"\u5DF2\u5B9A\u65F6",preparing:"\u51C6\u5907\u4E2D",publishing:"\u63D0\u4EA4\u4E2D",unknown:"\u5F85\u786E\u8BA4",failed:"\u5931\u8D25",published:"\u5DF2\u53D1\u5E03"}[e.status||"draft"]||e.status;return`${t} \xB7 ${i}`}function ha(e){let t=Q(i=>i.query).trim().toLowerCase();return W.default.useMemo(()=>e.filter(i=>t?[i.title,i.body,i.source,i.platform,i.platform&&n(i.platform),...i.tags??[],...(i.publications||[]).map(Ft)].some(o=>String(o??"").toLowerCase().includes(t)):!0),[e,t])}function ba({item:e,onPost:t,onRemove:i,removing:o,removeUnavailable:a}){let r=Ue(e),s=Be(r),l=n("\u5220\u9664\u300A{title}\u300B",{title:r.title});return W.default.createElement("div",{className:"md-board-entry"},W.default.createElement("div",{className:"md-board-card-shell"},W.default.createElement("button",{type:"button",className:"md-board-card",draggable:!e.platformPost&&!e.publications?.some(d=>!["draft","failed"].includes(d.status||"draft")),onDragStart:d=>{d.dataTransfer.setData("text/media-desk-item",r.id),d.dataTransfer.effectAllowed="move"},onClick:d=>{if(e.platformPost){t(e.platformPost);return}let m=d.currentTarget.getBoundingClientRect();Le(r.id,{x:m.left,y:m.top,w:m.width,h:m.height})}},s?W.default.createElement("img",{src:s,alt:"",loading:"lazy",draggable:!1}):null,W.default.createElement("strong",null,r.title),W.default.createElement("span",{className:"md-board-meta"},e.sample?W.default.createElement("span",null,n("\u793A\u4F8B\u6570\u636E")):null,e.platformPost?W.default.createElement("span",null,Ft(e.platformPost)):r.platform?W.default.createElement("span",null,n(r.platform)):null,r.scheduledAt&&r.status!=="published"?W.default.createElement("span",{className:"is-time"},Bt(r.scheduledAt)):null,e.production?.status==="done"||r.drafts?.article?W.default.createElement(V,{name:"pen",size:12}):null,r.drafts?.script?W.default.createElement(V,{name:"film",size:12}):null,e.videoProject?.shots?.some(d=>d.video?.status==="ready")?W.default.createElement("span",null,"\u89C6\u9891\u7247\u6BB5 \xB7 ",e.videoProject.shots.filter(d=>d.video?.status==="ready").length):null)),W.default.createElement(le,{icon:"trash",size:14,label:l,title:a||l,className:"md-board-delete",disabled:!!(o||a),onClick:()=>i(e,r.title)})),e.publications?.length?W.default.createElement("div",{className:"md-platform-links"},e.publications.map(d=>W.default.createElement("button",{type:"button",key:`${d.platform}:${d.id}`,onClick:()=>t(d)},Ft(d)))):null)}function xa({items:e,onPost:t,publishing:i,publicationWritable:o}){let[a,r]=W.default.useState(null),[s,l]=W.default.useState(!1),d=c=>c.platformPost?o?i?.isRemovablePlatformPost(c.platformPost)?"":n("\u8BF7\u5148\u5904\u7406\u53D1\u5E03\u4EFB\u52A1\u3002"):n("\u53D1\u5E03\u8BB0\u5F55\u6682\u4E0D\u53EF\u7F16\u8F91\u3002"):"",m=async(c,h)=>{if(s||d(c))return;let p=c.platformPost;if(p){let g=p.status==="published"?n("\u5220\u9664\u672C\u5730\u53D1\u5E03\u8BB0\u5F55\u300C{title}\u300D\uFF1F\u6B64\u64CD\u4F5C\u65E0\u6CD5\u64A4\u9500\u3002",{title:h}):n("\u5220\u9664\u5E73\u53F0\u8349\u7A3F\u300C{title}\u300D\uFF1F\u6B64\u64CD\u4F5C\u65E0\u6CD5\u64A4\u9500\u3002",{title:h});if(!window.confirm(g))return}else if(c.publications?.length){let g=n("\u5220\u9664\u5DE5\u4F5C\u53F0\u5185\u5BB9\u300C{title}\u300D\uFF1F\u5173\u8054\u7684\u53D1\u5E03\u8BB0\u5F55\u5C06\u663E\u793A\u4E3A\u72EC\u7ACB\u5361\u7247\u3002",{title:h}),x=c.publications.some(S=>["scheduled","preparing","publishing","unknown"].includes(S.status));if(!window.confirm(x?`${g}
${n("\u5173\u8054\u7684\u53D1\u5E03\u4EFB\u52A1\u5C06\u7EE7\u7EED\u5904\u7406\u3002")}`:g))return}l(!0);try{p?(await i.removePlatformPost(i.form,p.platform,p.id),pe(p.status==="published"?n("\u672C\u5730\u53D1\u5E03\u8BB0\u5F55\u5DF2\u5220\u9664\u3002"):n("\u8349\u7A3F\u5DF2\u5220\u9664\u3002"))):await he([{op:"delete_item",id:c.id}],{label:n("\u5220\u9664\u300A{title}\u300B",{title:h})})}catch(g){pe(g.message||n("\u5220\u9664\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002"),{error:!0})}finally{l(!1)}};return W.default.createElement("div",{className:"md-board"},mn.map(c=>{let h=e.filter(p=>p.status===c&&!(p.parentId&&p.status==="idea"));return W.default.createElement("section",{key:c,className:`md-board-col ${a===c?"is-over":""}`,"aria-label":n(wt[c]),onDragOver:p=>{p.preventDefault(),r(c)},onDragLeave:p=>{p.currentTarget.contains(p.relatedTarget)||r(null)},onDrop:p=>{p.preventDefault(),r(null);let g=p.dataTransfer.getData("text/media-desk-item");g&&he([{op:"set_status",id:g,status:c}],{label:n("\u4FEE\u6539\u72B6\u6001")})}},W.default.createElement("header",null,W.default.createElement("span",{className:`md-dot status-${c}`}),W.default.createElement("h3",null,n(wt[c])),W.default.createElement("span",{className:"md-muted"},h.length)),W.default.createElement("div",{className:"md-board-list"},h.map(p=>W.default.createElement(ba,{key:p.id,item:p,onPost:t,onRemove:m,removing:s,removeUnavailable:d(p)}))))}))}var No=[{key:"title",label:"\u5185\u5BB9",get:e=>e.title},{key:"status",label:"\u72B6\u6001",get:e=>mn.indexOf(e.status)},{key:"platform",label:"\u5E73\u53F0",get:e=>e.platform??""},{key:"scheduledAt",label:"\u6392\u671F",get:e=>e.scheduledAt??""},{key:"createdAt",label:"\u8BB0\u5F55\u4E8E",get:e=>e.createdAt}];function va({items:e,onPost:t}){let[i,o]=W.default.useState({key:"createdAt",dir:-1}),a=W.default.useMemo(()=>{let r=No.find(s=>s.key===i.key);return[...e].sort((s,l)=>{let d=r.get(s),m=r.get(l);return(d>m?1:d<m?-1:0)*i.dir})},[e,i]);return W.default.createElement("div",{className:"md-table-wrap"},W.default.createElement("table",{className:"md-table"},W.default.createElement("thead",null,W.default.createElement("tr",null,No.map(r=>W.default.createElement("th",{key:r.key,"aria-sort":i.key===r.key?i.dir>0?"ascending":"descending":"none"},W.default.createElement("button",{type:"button",onClick:()=>o(s=>({key:r.key,dir:s.key===r.key?-s.dir:1}))},n(r.label),i.key===r.key?W.default.createElement(V,{name:i.dir>0?"send":"chevD",size:11}):null))))),W.default.createElement("tbody",null,a.map(r=>{let s=Be(r);return W.default.createElement("tr",{key:r.id,onClick:()=>r.platformPost?t(r.platformPost):Le(r.id),tabIndex:0,onKeyDown:l=>{l.key==="Enter"&&(r.platformPost?t(r.platformPost):Le(r.id))}},W.default.createElement("td",{className:"md-table-title"},W.default.createElement("span",{className:"md-thumb"},s?W.default.createElement("img",{src:s,alt:"",loading:"lazy"}):W.default.createElement("span",null,r.title.slice(0,1))),W.default.createElement("span",null,W.default.createElement("strong",null,r.title),W.default.createElement("small",null,[r.sample&&n("\u793A\u4F8B\u6570\u636E"),r.parentId&&n("\u5206\u652F"),n(lo[r.kind]),r.source].filter(Boolean).join(" \xB7 ")))),W.default.createElement("td",null,W.default.createElement("span",{className:`md-status status-${r.status}`},n(wt[r.status]))),W.default.createElement("td",null,r.publications?.length?r.publications.map(l=>W.default.createElement("button",{type:"button",className:"md-link-btn",key:`${l.platform}:${l.id}`,onClick:d=>{d.stopPropagation(),t(l)}},Ft(l))):r.platform?n(r.platform):"\u2014"),W.default.createElement("td",{className:"md-nowrap"},r.scheduledAt?cn(r.scheduledAt):"\u2014"),W.default.createElement("td",{className:"md-nowrap"},Bt(r.createdAt)))}))))}function Co({records:e,PlatformPost:t,publishing:i,publicationWritable:o=!1}){let[a,r]=W.default.useState("board"),[s,l]=W.default.useState(null),[d,m]=W.default.useState({dirty:!1,busy:!1}),[c,h]=W.default.useState(!1),p=Q(b=>b.contentPost),g=ha(e),x=Q(b=>b.query),S=mn.map(b=>g.filter(I=>I.status===b&&!(I.parentId&&b==="idea")).length),N=g.filter(b=>b.platformPost||b.production?.status==="done"||b.drafts?.article||b.drafts?.script).length,w=b=>{m({dirty:!1,busy:!1}),l({platform:b.platform,id:b.id,create:!1})};W.default.useEffect(()=>{p&&(!d.busy&&!d.dirty?w(p):pe(n("\u5F53\u524D\u8349\u7A3F\u4ECD\u5728\u7F16\u8F91\u6216\u5904\u7406\u4E2D\uFF0C\u8BF7\u5148\u5B8C\u6210\u3002"),{error:!0}),B({contentPost:null}))},[p]);let u=()=>{d.busy||d.dirty&&!window.confirm("\u5F53\u524D\u8349\u7A3F\u6709\u672A\u4FDD\u5B58\u7684\u4FEE\u6539\uFF0C\u786E\u5B9A\u8FD4\u56DE\u5185\u5BB9\u5217\u8868\u5417\uFF1F")||(l(null),m({dirty:!1,busy:!1}))};return W.default.createElement("div",{className:"md-page"},s&&t?W.default.createElement("div",{className:"md-content-detail"},W.default.createElement("button",{type:"button",className:"md-btn",disabled:d.busy,onClick:u},n("\u8FD4\u56DE\u5185\u5BB9")),W.default.createElement(t,{key:`${s.platform}:${s.id}:${s.create}`,initialPlatform:s.platform,targetId:s.id,initialCreate:s.create,onPendingChange:m})):W.default.createElement(W.default.Fragment,null,W.default.createElement("header",{className:"md-page-head"},W.default.createElement("div",null,W.default.createElement("h1",null,n("\u5185\u5BB9")),W.default.createElement("p",{className:"md-page-sub"},[n(De(g.length,"\u5171 1 \u6761","\u5171 {n} \u6761"),{n:g.length}),n(De(S[0],"1 \u4E2A\u7075\u611F\u5F85\u63A8\u8FDB","{n} \u4E2A\u7075\u611F\u5F85\u63A8\u8FDB"),{n:S[0]}),n("{n} \u7BC7\u5DF2\u6210\u7A3F",{n:N}),n("{n} \u7BC7\u5DF2\u53D1\u5E03",{n:S[4]})].join(" \xB7 "))),W.default.createElement("span",{style:{flex:1}}),W.default.createElement("label",{className:"md-search"},W.default.createElement(V,{name:"search",size:15}),W.default.createElement("input",{value:x,onChange:b=>B({query:b.target.value}),placeholder:n("\u641C\u7D22\u6807\u9898\u3001\u6807\u7B7E\u3001\u5E73\u53F0"),"aria-label":n("\u641C\u7D22\u5185\u5BB9")})),W.default.createElement(Xe,{label:n("\u663E\u793A\u65B9\u5F0F"),value:a,onChange:r,options:[{value:"board",label:n("\u770B\u677F")},{value:"table",label:n("\u8868\u683C")}]}),t?W.default.createElement("button",{type:"button",className:"md-btn is-primary",onClick:()=>h(!0)},n("\u65B0\u5EFA\u53D1\u5E03\u8349\u7A3F")):null),g.length===0?W.default.createElement(Gi,{title:x?n("\u6CA1\u6709\u5339\u914D\u7684\u5185\u5BB9"):n("\u8FD8\u6CA1\u6709\u5185\u5BB9"),hint:x?n("\u6362\u4E2A\u5173\u952E\u8BCD\u8BD5\u8BD5\u3002"):n("\u5230\u7075\u611F\u9875\u8BB0\u4E0B\u7B2C\u4E00\u6761\u3002")}):a==="board"?W.default.createElement(xa,{items:g,onPost:w,publishing:i,publicationWritable:o}):W.default.createElement(va,{items:g,onPost:w}),c?W.default.createElement(Ae,{title:n("\u9009\u62E9\u8349\u7A3F\u5E73\u53F0"),onClose:()=>h(!1),width:420},W.default.createElement("div",{className:"md-form"},W.default.createElement("p",null,n("\u9009\u62E9\u8981\u521B\u5EFA\u8349\u7A3F\u7684\u5E73\u53F0\u3002")),W.default.createElement("div",{className:"md-form-foot"},W.default.createElement("button",{type:"button",className:"md-btn",onClick:()=>{h(!1),l({platform:"xiaohongshu",id:"",create:!0})}},"\u5C0F\u7EA2\u4E66"),W.default.createElement("button",{type:"button",className:"md-btn",onClick:()=>{h(!1),l({platform:"douyin",id:"",create:!0})}},"\u6296\u97F3")))):null))}function ya({publishing:e,items:t,PlatformPost:i}){let{tasks:o,snapshot:a}=un(e),r=W.default.useMemo(()=>So(t,o),[t,o]);return W.default.createElement(Co,{records:r,PlatformPost:i,publishing:e,publicationWritable:a.writable})}function jo({publishing:e,PlatformPost:t}){_e();let i=Q(o=>o.state.items);return e?W.default.createElement(ya,{publishing:e,items:i,PlatformPost:t}):W.default.createElement(Co,{records:i,PlatformPost:t})}var C=Ce(require("react"),1);var ae=Ce(require("react"),1);var ka="set up https://monid.ai/SKILL.md",wa="monid keys add -k \u4F60\u7684\u5BC6\u94A5 -l main",Sa="https://app.monid.ai/access/api-keys";function Na(e){let t=String(e??"");return/xiaohongshu\.com|xhslink\.com/i.test(t)?{platform:"\u5C0F\u7EA2\u4E66",estimate:"$0.02"}:/douyin\.com/i.test(t)?{platform:"\u6296\u97F3",estimate:"$0.002"}:/bilibili\.com|b23\.tv/i.test(t)?{platform:"B\u7AD9",estimate:"$0.003"}:/tiktok\.com/i.test(t)?{platform:"TikTok",estimate:"$0.002"}:/instagram\.com/i.test(t)?{platform:"Instagram",estimate:"$0.002"}:/(?:^|[/.])(?:x|twitter)\.com/i.test(t)?{platform:"X",estimate:"$0.001"}:null}function Io({value:e,label:t}){return ae.default.createElement("div",{className:"md-copy-line"},ae.default.createElement("code",null,e),ae.default.createElement("button",{type:"button",className:"md-pill is-small","aria-label":t,onClick:async()=>{try{await navigator.clipboard.writeText(e),pe(n("\u5DF2\u590D\u5236"))}catch(o){pe(n("\u590D\u5236\u5931\u8D25\uFF1A{error}",{error:o.message}),{error:!0})}}},ae.default.createElement(V,{name:"copy",size:13}),n("\u590D\u5236")))}function Ca({status:e,checking:t,onCheck:i}){return ae.default.createElement("div",{className:"md-setup"},ae.default.createElement("p",{className:"md-setup-lead"},n("\u5C0F\u7EA2\u4E66\u3001\u6296\u97F3\u3001B \u7AD9\u3001TikTok\u3001Instagram \u548C X \u7684\u6570\u636E\u8981\u901A\u8FC7 Monid \u8BFB\u53D6\u3002\u5B83\u662F\u7B2C\u4E09\u65B9\u6570\u636E\u670D\u52A1\uFF0C\u6309\u6B21\u6536\u8D39\uFF0C\u4E00\u4E2A\u8D26\u53F7\u5927\u7EA6\u51E0\u5206\u94B1\u3002")),ae.default.createElement("ol",null,ae.default.createElement("li",null,ae.default.createElement("strong",null,n("\u628A\u8FD9\u53E5\u8BDD\u53D1\u7ED9 DeepSeek Harness \u7684\u65B0\u4F1A\u8BDD")),ae.default.createElement("span",null,n("\u5B83\u4F1A\u5E2E\u4F60\u88C5\u597D Monid\u3002")),ae.default.createElement(Io,{value:ka,label:n("\u590D\u5236\u5B89\u88C5\u6307\u4EE4")})),ae.default.createElement("li",null,ae.default.createElement("strong",null,n("\u6CE8\u518C Monid\uFF0C\u521B\u5EFA\u4E00\u4E2A\u5BC6\u94A5")),ae.default.createElement("span",null,n("\u4F59\u989D\u4E0D\u591F\u7684\u8BDD\u8981\u5148\u5145\u503C\u3002")),ae.default.createElement("a",{href:Sa,target:"_blank",rel:"noreferrer"},"app.monid.ai/access/api-keys")),ae.default.createElement("li",null,ae.default.createElement("strong",null,n("\u5728\u7EC8\u7AEF\u91CC\u4FDD\u5B58\u5BC6\u94A5")),ae.default.createElement("span",null,n("\u5BC6\u94A5\u4E0D\u8981\u53D1\u5728\u804A\u5929\u91CC\u3002")),ae.default.createElement(Io,{value:n(wa),label:n("\u590D\u5236\u4FDD\u5B58\u5BC6\u94A5\u7684\u547D\u4EE4")}))),e?.state==="nokey"?ae.default.createElement("p",{className:"md-setup-note"},n("Monid \u5DF2\u7ECF\u88C5\u597D\uFF0C\u8FD8\u5DEE\u7B2C 3 \u6B65\u7684\u5BC6\u94A5\u3002")):null,e?.state==="error"?ae.default.createElement("p",{className:"md-setup-note is-error"},e.message):null,ae.default.createElement("button",{type:"button",className:"md-btn is-primary md-setup-check",onClick:i,disabled:t},t?ae.default.createElement("span",{className:"md-shimmer"},n("\u6B63\u5728\u68C0\u67E5\u2026")):n("\u6211\u88C5\u597D\u4E86\uFF0C\u68C0\u67E5\u4E00\u4E0B")))}function ja({status:e,onClose:t}){let i=Q(c=>c.state.accounts),[o,a]=ae.default.useState(""),[r,s]=ae.default.useState(!1),l=Na(o),d=i.filter(c=>c.externalId&&c.url);return ae.default.createElement("form",{className:"md-form",onSubmit:async c=>{c.preventDefault(),s(!0);let h=await qi({text:o});s(!1),h&&t()}},ae.default.createElement("label",{className:"md-field"},ae.default.createElement("span",null,n("\u4F60\u7684\u8D26\u53F7\u4E3B\u9875\u94FE\u63A5")),ae.default.createElement("textarea",{rows:3,required:!0,value:o,onChange:c=>a(c.target.value),placeholder:n("\u5C0F\u7EA2\u4E66\u3001\u6296\u97F3\u3001B \u7AD9\u3001TikTok\u3001Instagram \u6216 X \u7684\u4E3B\u9875\u94FE\u63A5\uFF0CApp \u5206\u4EAB\u51FA\u6765\u7684\u6587\u5B57\u4E5F\u53EF\u4EE5")}),ae.default.createElement("small",null,n("\u8BF7\u53EA\u6293\u81EA\u5DF1\u7684\u8D26\u53F7\u3002\u4F1A\u8BFB\u53D6\u6700\u8FD1 20 \u6761\u516C\u5F00\u5185\u5BB9\u548C\u4E92\u52A8\u6570\u636E\uFF0C\u653E\u8FDB\u5185\u5BB9\u548C\u590D\u76D8\uFF0C\u5E76\u63D0\u70BC\u6210\u4F60\u7684\u98CE\u683C\u3002"))),d.length?ae.default.createElement("div",{className:"md-saved-accounts"},d.map(c=>ae.default.createElement("button",{type:"button",key:c.id,className:"md-pill is-small",onClick:()=>a(c.url)},ae.default.createElement(V,{name:"refresh",size:12}),n(c.platform)," \xB7 ",c.handle))):null,ae.default.createElement("p",{className:"md-setup-foot"},n("\u94FE\u63A5\u4F1A\u53D1\u7ED9 Monid \u548C\u5B83\u7684\u6570\u636E\u670D\u52A1\u5546\u3002\u53EA\u80FD\u8BFB\u5230\u516C\u5F00\u5185\u5BB9\uFF0C\u540E\u53F0\u624D\u6709\u7684\u6570\u636E\uFF08\u5982\u5C0F\u7EA2\u4E66\u548C\u6296\u97F3\u7684\u64AD\u653E\u91CF\uFF09\u8BFB\u4E0D\u5230\u3002")),ae.default.createElement("div",{className:"md-form-foot"},ae.default.createElement("span",{className:"md-monid-balance"},e.balance?n("Monid \u4F59\u989D ${value}",{value:e.balance.value.toFixed(2)}):n("Monid \u5DF2\u8FDE\u63A5")),ae.default.createElement("span",{style:{flex:1}}),ae.default.createElement("button",{type:"button",className:"md-btn",onClick:t},n("\u53D6\u6D88")),ae.default.createElement("button",{type:"submit",className:"md-btn is-primary",disabled:r},r?ae.default.createElement("span",{className:"md-shimmer"},n("\u6B63\u5728\u5BFC\u5165\u548C\u63D0\u70BC\u2026")):l?n("\u5BFC\u5165{platform}\uFF08\u7EA6 {estimate}\uFF09",{platform:n(l.platform),estimate:l.estimate}):n("\u5BFC\u5165"))))}function fn({onClose:e}){_e();let[t,i]=ae.default.useState(null),[o,a]=ae.default.useState(!0),r=ae.default.useCallback(async()=>{a(!0);let l=await Pn();i(l),a(!1),l.state==="missing"&&pe(n("\u8FD8\u6CA1\u627E\u5230 Monid\uFF0C\u5148\u5B8C\u6210\u7B2C 1 \u6B65"),{error:!1})},[]);ae.default.useEffect(()=>{let l=!0;return Pn().then(d=>{l&&(i(d),a(!1))}),()=>{l=!1}},[]);let s=t?.state==="ready";return ae.default.createElement(Ae,{title:s?n("\u5BFC\u5165\u6211\u7684\u8D26\u53F7"):n("\u8FDE\u63A5 Monid"),onClose:e,width:500},t?null:ae.default.createElement("p",{className:"md-setup-lead md-shimmer"},n("\u6B63\u5728\u68C0\u67E5 Monid\u2026")),t&&!s?ae.default.createElement(Ca,{status:t,checking:o,onCheck:r}):null,s?ae.default.createElement(ja,{status:t,onClose:e}):null)}var Ia=(e,t)=>e.length>t?`${e.slice(0,t).trimEnd()}\u2026`:e;function Ht(e,t,i,o={}){return n(De(e,t,i),{n:Number(e).toLocaleString(),s:e===1?"":"s",...o})}function Ma(e){if(e<=0)return 1;let t=10**Math.floor(Math.log10(e));return([1,2,2.5,5,10].find(o=>o*t>=e)??10)*t}function za({daily:e,field:t}){let i=e.map(z=>({...z,value:z[t]})),[o,a]=C.default.useState(null),r=C.default.useRef(null),[s,l]=C.default.useState({width:640,height:220});C.default.useLayoutEffect(()=>{let z=r.current;if(!z)return;let D=new ResizeObserver(([$])=>l({width:$.contentRect.width,height:Math.max($.contentRect.height,140)}));return D.observe(z),()=>D.disconnect()},[]);let{width:d,height:m}=s,c={l:44,r:12,t:12,b:26},h=Ma(Math.max(...i.map(z=>z.value))),p=Math.min(0,...i.map(z=>z.value)),g=z=>c.l+z/Math.max(i.length-1,1)*(d-c.l-c.r),x=z=>c.t+(1-(z-p)/(h-p))*(m-c.t-c.b),S=i.map((z,D)=>`${D?"L":"M"} ${g(D).toFixed(1)} ${x(z.value).toFixed(1)}`).join(" "),N=`${S} L ${g(i.length-1).toFixed(1)} ${x(0)} L ${g(0).toFixed(1)} ${x(0)} Z`,w=p<0?[p,0,h]:[0,h/2,h],u=Math.ceil(i.length/Math.max(Math.floor(d/72),2)),b=z=>{let D=z.currentTarget.getBoundingClientRect(),$=(z.clientX-D.left-c.l)/(d-c.l-c.r);a(Math.max(0,Math.min(i.length-1,Math.round($*(i.length-1)))))},I=o===null?null:i[o];return C.default.createElement("div",{className:"md-chart",ref:r},C.default.createElement("svg",{width:d,height:m,role:"img","aria-label":n(t==="views"?"\u6BCF\u65E5\u64AD\u653E\u8D8B\u52BF\uFF0C\u5171 {n} \u5929\uFF0C\u5CF0\u503C {peak}":"\u6BCF\u65E5\u4E92\u52A8\u8D8B\u52BF\uFF0C\u5171 {n} \u5929\uFF0C\u5CF0\u503C {peak}",{n:i.length,peak:He(Math.max(...i.map(z=>z.value)))}),onPointerMove:b,onPointerLeave:()=>a(null)},w.map(z=>C.default.createElement("g",{key:z},C.default.createElement("line",{x1:c.l,x2:d-c.r,y1:x(z),y2:x(z),className:"md-chart-grid"}),C.default.createElement("text",{x:c.l-8,y:x(z)+4,textAnchor:"end",className:"md-chart-axis"},He(z)))),i.map((z,D)=>D%u===0?C.default.createElement("text",{key:z.date,x:g(D),y:m-6,textAnchor:"middle",className:"md-chart-axis"},Number(z.date.slice(5,7)),"/",Number(z.date.slice(8,10))):null),C.default.createElement("path",{d:N,className:"md-chart-area"}),C.default.createElement("path",{d:S,className:"md-chart-line",pathLength:"1"}),i.length===1&&C.default.createElement("circle",{cx:g(0),cy:x(i[0].value),r:"4",className:"md-chart-dot"}),I?C.default.createElement("g",null,C.default.createElement("line",{x1:g(o),x2:g(o),y1:c.t,y2:m-c.b,className:"md-chart-cross"}),C.default.createElement("circle",{cx:g(o),cy:x(I.value),r:"4.5",className:"md-chart-dot"})):null),I?C.default.createElement("div",{className:"md-chart-tip",style:{left:Math.min(g(o)+12,d-150),top:Math.max(x(I.value)-56,0)}},C.default.createElement("small",null,at(`${I.date}T12:00:00`)),C.default.createElement("b",null,t==="views"?Ht(I.value,"1 \u64AD\u653E","{n} \u64AD\u653E"):Ht(I.value,"1 \u4E92\u52A8","{n} \u4E92\u52A8")),t==="views"?C.default.createElement("small",null,Ht(I.engaged,"1 \u4E92\u52A8","{n} \u4E92\u52A8")):null):null)}function Ea(e){B({dialog:{title:n("\u5F55\u5165\u4E00\u6761\u6570\u636E"),initial:{platform:"\u516C\u4F17\u53F7",date:$e(new Date)},fields:[{name:"itemId",label:n("\u5BF9\u5E94\u5185\u5BB9"),type:"select",options:[{value:"",label:n("\u4E0D\u5173\u8054\u5185\u5BB9")},...e.filter(t=>!t.parentId).map(t=>({value:t.id,label:Ue(t).title.slice(0,26)}))]},{name:"platform",label:n("\u5E73\u53F0"),type:"select",options:mo().map(t=>({value:t,label:n(t)}))},{name:"date",label:n("\u65E5\u671F"),type:"date",required:!0},{name:"views",label:n("\u64AD\u653E / \u9605\u8BFB"),type:"number",required:!0},{name:"likes",label:n("\u70B9\u8D5E"),type:"number"},{name:"comments",label:n("\u8BC4\u8BBA"),type:"number"},{name:"saves",label:n("\u6536\u85CF"),type:"number"}],onSubmit:t=>{let i=o=>Number(t[o])||0;he([{op:"add_metric",itemId:t.itemId||null,platform:t.platform,date:new Date(`${t.date}T12:00:00`).toISOString(),views:i("views"),likes:i("likes"),comments:i("comments"),saves:i("saves")}],{label:n("\u5F55\u5165\u6570\u636E")})}}})}function Da(e){let t=String(e??"").toLowerCase();return Ot.find(i=>i.toLowerCase()===t||String(mt[i]??"").toLowerCase()===t)}function Ta(e){let t=[],i=[];return e.trim().split(/\r?\n/).forEach((o,a)=>{let r=o.split(/[,，\t]/).map(g=>g.trim());if(a===0&&!/\d/.test(r[0]))return;let s=new Date(r[0]),l=Da(r[1]);if(Number.isNaN(s.getTime())||!l){i.push(a+1);return}let[d,m,c,h,p]=r.slice(2).map(g=>Number(g)||0);t.push({op:"add_metric",platform:l,date:s.toISOString(),views:d??0,likes:m??0,comments:c??0,shares:h??0,saves:p??0})}),{ops:t,errors:i}}function Aa(){B({dialog:{title:n("\u7C98\u8D34 CSV \u6570\u636E"),submitLabel:n("\u5BFC\u5165"),fields:[{name:"csv",label:n("\u6BCF\u884C\u4E00\u6761\uFF1A\u65E5\u671F,\u5E73\u53F0,\u9605\u8BFB,\u70B9\u8D5E,\u8BC4\u8BBA,\u8F6C\u53D1,\u6536\u85CF"),type:"textarea",rows:7,required:!0,placeholder:n("2026-10-30,\u516C\u4F17\u53F7,3200,120,18,40,66")}],onSubmit:e=>{let{ops:t,errors:i}=Ta(e.csv??""),o=Ht(t.length,"\u5BFC\u5165 1 \u6761\u6570\u636E","\u5BFC\u5165 {n} \u6761\u6570\u636E");t.length&&he(t,{label:o,silent:!0}),pe(i.length?n("\u5BFC\u5165 {n} \u6761\uFF0C\u7B2C {rows} \u884C\u683C\u5F0F\u4E0D\u5BF9",{n:t.length,rows:i.slice(0,5).join(n("\u3001"))}):o,{error:i.length>0,undo:!i.length&&t.length>0})}}})}function gn({label:e,value:t,unit:i,wide:o}){return C.default.createElement("div",{className:`md-metric ${o?"is-wide":""}`},C.default.createElement("dt",null,e),C.default.createElement("dd",null,t,i?C.default.createElement("small",null,i):null))}function Pa(){let[e,t]=C.default.useState(""),[i,o]=C.default.useState(""),[a,r]=C.default.useReducer(s=>s+1,0);return C.default.useEffect(()=>{let s=!0;return o(""),Qt("explore").then(l=>{s&&t(l)}).catch(l=>{s&&o(l.message)}),()=>{s=!1}},[a]),i?C.default.createElement("div",{role:"alert"},i," ",C.default.createElement("button",{type:"button",className:"md-btn",onClick:r},n("\u91CD\u8BD5"))):e?C.default.createElement("iframe",{className:"md-explore-frame",title:n("\u63A2\u7D22\u4F5C\u54C1"),src:e,allow:"clipboard-write; fullscreen",referrerPolicy:"no-referrer"}):C.default.createElement("p",{role:"status"},n("\u6B63\u5728\u52A0\u8F7D\u4F5C\u54C1\u2026"))}function zo(){_e();let[e,t]=C.default.useState("metrics");return C.default.createElement("div",{className:"md-board-page md-review-page"},C.default.createElement(Xe,{label:n("\u590D\u76D8\u89C6\u56FE"),value:e,onChange:t,options:[{value:"metrics",label:n("\u6570\u636E\u590D\u76D8")},{value:"explore",label:n("\u63A2\u7D22")}]}),C.default.createElement("div",{className:"md-review-panel"},e==="explore"?C.default.createElement(Pa,null):C.default.createElement(Oa,null)))}function Mo(e){return[["likes","{n} \u8D5E"],["saves","{n} \u6536\u85CF"]].filter(([t])=>Number.isFinite(e[t])).map(([t,i])=>n(i,{n:He(e[t])})).join(" \xB7 ")}function _a({accounts:e}){return e.length?C.default.createElement("ul",{className:"md-review-sync","aria-label":n("\u8D26\u53F7\u540C\u6B65\u72B6\u6001"),"aria-live":"polite"},e.map(t=>{let i=t.fetchedAt&&new Date(t.fetchedAt).toLocaleString(Ie()==="en"?"en":"zh-CN",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"}),o=n("\u7B49\u5F85\u540C\u6B65");return t.status==="syncing"&&(o=n("\u6B63\u5728\u540C\u6B65\u2026")),t.status==="offline"&&(o=n("\u5F85\u767B\u5F55")),(t.status==="waiting"||t.status==="error")&&(o=t.error||n("\u7A0D\u540E\u91CD\u8BD5")),t.status==="ready"&&(o=n("\u5DF2\u8BFB\u53D6 {n} \u7BC7\u4F5C\u54C1",{n:t.count})),C.default.createElement("li",{key:t.key},C.default.createElement("strong",null,t.name)," \xB7 ",n(t.platform)," \xB7 ",o,t.status==="ready"&&t.partial?" \xB7 "+n(t.platform==="\u5C0F\u7EA2\u4E66"?"\u4E3B\u9875\u5DF2\u52A0\u8F7D\u7B14\u8BB0":"\u4EC5\u90E8\u5206\u4F5C\u54C1"):"",t.unmeasured>0&&C.default.createElement("small",null,n("{n} \u7BC7\u4F5C\u54C1\u6682\u65E0\u6307\u6807",{n:t.unmeasured})),i?C.default.createElement("small",null,n("\u4E0A\u6B21\u540C\u6B65 {time}",{time:i}),Number.isFinite(t.followers)?" \xB7 "+n("{n} \u7C89\u4E1D",{n:He(t.followers)}):"",Number.isFinite(t.interactions)?" \xB7 "+n("{n} \u83B7\u8D5E\u4E0E\u6536\u85CF",{n:He(t.interactions)}):""):null)})):null}function Oa(){_e();let e=Q(y=>y.state.items),t=Q(y=>y.state.metrics),i=Q(y=>y.state.skills),[o,a]=C.default.useState(null),[r,s]=C.default.useState("chart"),[l,d]=C.default.useState(!1),[m,c]=C.default.useState(""),[h,p]=C.default.useState(""),[g,x]=C.default.useState(!1),[S,N]=C.default.useReducer(y=>y+1,0);C.default.useEffect(()=>{let y=!0,k;async function _(){let G=3e4;try{let ee=await Bi();if(!y)return;a(ee),c("");let me=fe().state;if(ee.syncAccounts.some(Z=>Z.fetchedAt&&me.reviewSync?.[Z.key]?.fetchedAt!==Z.fetchedAt)){let Z=await te("state");if(!y)return;me===fe().state&&B({state:Z.state})}ee.syncAccounts.some(Z=>["syncing","pending"].includes(Z.status))&&(G=2e3)}catch(ee){y&&c(ee.message)}y&&(k=setTimeout(_,G))}return _(),()=>{y=!1,clearTimeout(k)}},[t,e,S]);async function w(){if(!g){x(!0),p("");try{await te("insights/sync",{}),N()}catch(y){p(y.message)}finally{x(!1)}}}if(!o)return C.default.createElement("div",{className:"md-board-page"},C.default.createElement("div",{className:"md-tile md-i-hero",role:"status"},m?C.default.createElement("p",null,m," ",C.default.createElement("button",{type:"button",className:"md-btn",onClick:N},n("\u91CD\u8BD5"))):n("\u6B63\u5728\u8BFB\u53D6\u8FD0\u8425\u6570\u636E\u2026")));let u=i.filter(y=>y.status==="proposed"&&!y.reviewOutdated&&(o.hasSample||!y.sample)),b=o.platforms.some(y=>Number.isFinite(y.views)),I=o.rankBy,z=Math.max(1,...o.platforms.map(y=>y[I])),D=g||o.syncAccounts.some(y=>y.status==="syncing"),$=C.default.createElement(C.default.Fragment,null,h?C.default.createElement("p",{role:"alert"},h," ",C.default.createElement("button",{className:"md-pill",onClick:w},n("\u91CD\u8BD5"))):null,C.default.createElement(_a,{accounts:o.syncAccounts}),m?C.default.createElement("p",{role:"alert"},m," ",C.default.createElement("button",{className:"md-pill",onClick:N},n("\u91CD\u8BD5"))):null),J=l?C.default.createElement(fn,{onClose:()=>d(!1)}):null,v=o.top[0],U=v&&e.find(y=>y.id===v.id),E=U&&Be(Ue(U)),T=C.default.createElement("div",{className:"md-hero-actions"},o.syncAccounts.length?C.default.createElement("button",{type:"button",className:"md-pill is-primary",disabled:D,onClick:w},n(D?"\u6B63\u5728\u540C\u6B65\u2026":"\u7ACB\u5373\u540C\u6B65")):null,C.default.createElement("button",{type:"button",className:o.syncAccounts.length?"md-pill":"md-pill is-primary",onClick:()=>B({view:"publish",focusId:null})},n("\u7BA1\u7406\u53D1\u5E03\u8D26\u53F7")),C.default.createElement("button",{type:"button",className:"md-pill",onClick:()=>d(!0)},C.default.createElement(V,{name:"user",size:14}),n("\u5BFC\u5165\u8D26\u53F7\u6570\u636E")),C.default.createElement("button",{type:"button",className:"md-pill",onClick:()=>Ea(e)},C.default.createElement(V,{name:"plus",size:14}),n("\u5F55\u5165\u6570\u636E")),C.default.createElement("button",{type:"button",className:"md-pill",onClick:Aa},C.default.createElement(V,{name:"upload",size:14}),n("\u7C98\u8D34 CSV")));return o.metricCount?C.default.createElement("div",{className:"md-board-page"},C.default.createElement("div",{className:"md-insights"},C.default.createElement("section",{className:"md-tile md-i-hero"},C.default.createElement("div",{className:"md-hero-copy"},C.default.createElement("h1",{className:"md-i-line"},C.default.createElement("b",null,Ht(o.published,"1 \u6761\u5185\u5BB9","{n} \u6761\u5185\u5BB9"))," ",n("\u5E26\u6765\u4E86")," ",C.default.createElement("b",null,I==="views"?n(De(o.views,"1 \u6B21\u64AD\u653E","{n} \u6B21\u64AD\u653E"),{n:He(o.views)}):n(De(o.engaged,"1 \u6B21\u4E92\u52A8","{n} \u6B21\u4E92\u52A8"),{n:He(o.engaged)})),v?n("\uFF0C"):n("\u3002"),v?C.default.createElement(C.default.Fragment,null,C.default.createElement("br",null),n("\u8868\u73B0\u6700\u597D\u7684\u662F")," ",E?C.default.createElement("img",{className:"md-inline-pic",src:E,alt:"",draggable:!1}):null," ",C.default.createElement("b",null,Ia(v.title,Ie()==="en"?30:14)),n("\u3002")):null),T,$),C.default.createElement("dl",{className:"md-metrics"},b?C.default.createElement(gn,{label:n("\u4E92\u52A8\u7387"),value:(o.engagementRate*100).toFixed(1),unit:"%"}):null,C.default.createElement(gn,{label:n("\u603B\u4E92\u52A8"),value:He(o.engaged)}),o.hasFollowers?C.default.createElement(gn,{label:n("\u7C89\u4E1D"),value:He(o.followers)}):C.default.createElement(gn,{label:Ie()==="en"?n("\u5E73\u53F0\uFF08\u6570\u91CF\uFF09"):"\u5E73\u53F0",value:o.platforms.length,unit:n("\u4E2A")})),o.hasSample?C.default.createElement("span",{className:"md-i-sample"},n("\u793A\u4F8B\u6570\u636E")):null),C.default.createElement("section",{className:"md-tile md-i-trend"},C.default.createElement("header",{className:"md-tile-head"},C.default.createElement("h2",null,o.observed?n(b?"\u6BCF\u65E5\u64AD\u653E\u53D8\u5316":"\u6BCF\u65E5\u4E92\u52A8\u53D8\u5316"):n(b?"\u6BCF\u65E5\u64AD\u653E":"\u6BCF\u65E5\u4E92\u52A8")),C.default.createElement("span",{className:"md-grow"}),o.daily.length>0&&C.default.createElement(Xe,{label:n("\u663E\u793A\u65B9\u5F0F"),value:r,onChange:s,options:[{value:"chart",label:n("\u56FE")},{value:"table",label:n("\u8868")}]})),o.observed&&C.default.createElement("p",{className:"md-trend-note md-muted"},n("\u9996\u6B21\u540C\u6B65\u5EFA\u7ACB\u57FA\u7EBF\u3002\u540E\u7EED\u51C0\u53D8\u5316\u8BA1\u5165\u540C\u6B65\u5F53\u5929\uFF0C\u624B\u52A8\u8BB0\u5F55\u6309\u586B\u5199\u65E5\u671F\u7EDF\u8BA1\u3002")),o.daily.length?r==="chart"?C.default.createElement("div",{className:"md-i-chart"},C.default.createElement(za,{daily:o.daily,field:b?"views":"engaged"})):C.default.createElement("div",{className:"md-i-table"},C.default.createElement("table",{className:"md-table is-plain"},C.default.createElement("thead",null,C.default.createElement("tr",null,C.default.createElement("th",null,n("\u65E5\u671F")),b?C.default.createElement("th",{className:"is-num"},n("\u64AD\u653E")):null,C.default.createElement("th",{className:"is-num"},n("\u4E92\u52A8")))),C.default.createElement("tbody",null,[...o.daily].reverse().map(y=>C.default.createElement("tr",{key:y.date},C.default.createElement("td",null,Ie()==="en"?at(`${y.date}T12:00:00`):y.date),b?C.default.createElement("td",{className:"is-num"},y.views.toLocaleString()):null,C.default.createElement("td",{className:"is-num"},y.engaged.toLocaleString())))))):null),C.default.createElement("section",{className:"md-tile md-i-platforms"},C.default.createElement("header",{className:"md-tile-head"},C.default.createElement("h2",null,n("\u5E73\u53F0\u5206\u5E03")),C.default.createElement("span",{className:"md-tile-meta"},I==="views"?n("\u64AD\u653E"):n("\u4E92\u52A8"))),C.default.createElement("ul",{className:"md-bars","aria-label":I==="views"?n("\u5404\u5E73\u53F0\u64AD\u653E"):n("\u5404\u5E73\u53F0\u4E92\u52A8")},o.platforms.map(y=>C.default.createElement("li",{key:y.platform,title:Mo(y)},C.default.createElement("span",null,n(y.platform)),C.default.createElement("b",null,He(y[I])),C.default.createElement("span",{className:"md-bar-track"},C.default.createElement("i",{style:{width:`${y[I]/z*100}%`}})))))),C.default.createElement("section",{className:"md-tile md-i-top"},C.default.createElement("header",{className:"md-tile-head"},C.default.createElement("h2",null,n("\u8868\u73B0\u6700\u597D\u7684\u5185\u5BB9")),C.default.createElement("span",{className:"md-tile-meta"},n(I==="views"?"\u6309\u64AD\u653E\u91CF":"\u6309\u5DF2\u8BB0\u5F55\u4E92\u52A8"))),C.default.createElement("ol",{className:"md-top"},o.top.slice(0,5).map((y,k)=>{let _=e.find(ee=>ee.id===y.id),G=_&&Be(Ue(_));return C.default.createElement("li",{key:y.id},C.default.createElement("button",{type:"button",disabled:!_,onClick:()=>Le(y.id)},C.default.createElement("span",{className:"md-top-rank"},k+1),C.default.createElement("span",{className:"md-thumb"},G?C.default.createElement("img",{src:G,alt:"",loading:"lazy"}):null),C.default.createElement("span",{className:"md-top-title"},C.default.createElement("strong",null,y.title),C.default.createElement("small",null,[n(y.platform),Mo(y)].filter(Boolean).join(" \xB7 "))),C.default.createElement("b",null,I==="views"?He(y.views):n(De(y.engaged,"1 \u4E92\u52A8","{n} \u4E92\u52A8"),{n:He(y.engaged)}))))}))),C.default.createElement("section",{className:"md-tile md-i-advice"},C.default.createElement("header",{className:"md-tile-head"},C.default.createElement("h2",null,n("\u7ED9\u4F60\u7684\u5EFA\u8BAE")),C.default.createElement("span",{className:"md-grow"}),C.default.createElement("button",{type:"button",className:"md-pill is-small",onClick:Rt},C.default.createElement(V,{name:"spark",size:13}),n("\u91CD\u65B0\u5206\u6790"))),C.default.createElement("div",{className:"md-i-advice-list"},u.length?u.slice(0,4).map(y=>C.default.createElement("div",{key:y.id,className:"md-i-tip"},C.default.createElement("strong",null,y.name),C.default.createElement("p",null,y.evidence??y.rule),C.default.createElement("button",{type:"button",className:"md-pill is-small",onClick:()=>he([{op:"update_skill",id:y.id,status:"active"}],{label:n("\u542F\u7528\u89C4\u5219\u300C{name}\u300D",{name:y.name})})},n("\u5199\u8FDB\u89C4\u5219")))):C.default.createElement("p",{className:"md-muted"},n("\u70B9\u300C\u91CD\u65B0\u5206\u6790\u300D\uFF0C\u4ECE\u73B0\u6709\u6570\u636E\u91CC\u627E\u51FA\u503C\u5F97\u575A\u6301\u7684\u505A\u6CD5\u3002"))))),J):C.default.createElement("div",{className:"md-board-page"},C.default.createElement("section",{className:"md-tile md-i-hero is-empty"},C.default.createElement("div",{className:"md-hero-copy"},C.default.createElement("h1",{className:"md-i-line"},n(o.syncAccounts.length?"\u8D26\u53F7\u8FD0\u8425\u6570\u636E":"\u767B\u5F55\u53D1\u5E03\u8D26\u53F7\uFF0C\u67E5\u770B\u8FD0\u8425\u6570\u636E")),C.default.createElement("p",{className:"md-muted"},n("\u767B\u5F55\u540E\u81EA\u52A8\u540C\u6B65\uFF0C\u5DE5\u4F5C\u53F0\u8FD0\u884C\u65F6\u6BCF\u5C0F\u65F6\u66F4\u65B0\u3002")),T,$)),J)}var j=Ce(require("react"),1);var Me=Ce(require("react"),1);function St(e){return e?.videoTask||e?.video}function La(e,t,i){let{src:o,provider:a,taskId:r,requestId:s,updatedAt:l,visualPrompt:d,instruction:m,referenceVersionId:c}=t;return{id:e,src:o,provider:a,taskId:r,requestId:s,updatedAt:l,...t.poster&&{poster:t.poster},...t.duration?{duration:t.duration}:{},visualPrompt:d||i,...t.submittedPrompt?{submittedPrompt:t.submittedPrompt}:{},...m?{instruction:m}:{},...c?{referenceVersionId:c}:{}}}function Gn(e){return e?.videoVersions?.length?e.videoVersions:e?.video?.status!=="ready"||!e.video.src?[]:[La("original",e.video,e.prompt||e.visual)]}function Eo(e){return e?.activeVideoVersionId||Gn(e).at(-1)?.id}function Do(e){return["\u5236\u4F5C\u4E00\u4E2A\u539F\u521B\u7684 16:9 \u6A2A\u5C4F\u89C6\u89C9\u6837\u7247\uFF0C\u9009\u53D6\u4E00\u4E2A\u5177\u4F53\u573A\u666F\uFF0C\u76F4\u89C2\u5C55\u793A\u4E0B\u5217\u98CE\u683C\u7684\u89C6\u89C9\u8BED\u8A00\u3001\u5149\u7EBF\u3001\u8272\u5F69\u4E0E\u955C\u5934\u8BBE\u8BA1\u3002\u753B\u9762\u5177\u6709\u660E\u786E\u4E3B\u4F53\u3001\u5B8C\u6574\u6784\u56FE\uFF0C\u65E0\u5B57\u5E55\u3001\u754C\u9762\u3001\u54C1\u724C\u6807\u8BC6\u6216\u6C34\u5370\u3002\u628A\u4E0B\u5217\u5185\u5BB9\u4EC5\u4F5C\u4E3A\u521B\u4F5C\u53C2\u8003\uFF0C\u9009\u62E9\u5176\u4E2D\u53EF\u89C6\u5316\u7684\u7279\u5F81\u3002",...[["\u98CE\u683C",e.name],["\u7528\u9014",e.summary],["\u521B\u4F5C\u65B9\u6CD5",e.creativeGuidance],["\u8BED\u6C14",e.tone],["\u8282\u594F",e.sentences],["\u5F00\u573A",e.opening],["\u7ED3\u6784",e.structure]].filter(([,i])=>i).map(([i,o])=>`${i}\uFF1A${o}`)].join(`
`).slice(0,4400)}var To={preset_ai_tech:{kind:"image",file:"style-cover-preset_ai_tech.jpg"},preset_gadget:{kind:"image",file:"style-cover-preset_gadget.jpg"},preset_travel:{kind:"image",file:"style-cover-preset_travel.jpg"},preset_food:{kind:"image",file:"style-cover-preset_food.jpg"},preset_vlog:{kind:"image",file:"style-cover-preset_vlog.jpg"},preset_home:{kind:"image",file:"style-cover-preset_home.jpg"},preset_reading:{kind:"image",file:"style-cover-preset_reading.jpg"},preset_career:{kind:"image",file:"style-cover-preset_career.jpg"},preset_tutorial:{kind:"image",file:"style-cover-preset_tutorial.jpg"},preset_business:{kind:"image",file:"style-cover-preset_business.jpg"},preset_beauty:{kind:"image",file:"style-cover-preset_beauty.jpg"},preset_outfit:{kind:"image",file:"style-cover-preset_outfit.jpg"},preset_story:{kind:"image",file:"style-cover-preset_story.jpg"},preset_parent:{kind:"image",file:"style-cover-preset_parent.jpg"},preset_news:{kind:"image",file:"style-cover-preset_news.jpg"},preset_drama_twist:{kind:"image",file:"style-cover-preset_drama_twist.jpg"},preset_drama_mystery:{kind:"image",file:"style-cover-preset_drama_mystery.jpg"},preset_drama_office:{kind:"image",file:"style-cover-preset_drama_office.jpg"},preset_drama_romance:{kind:"image",file:"style-cover-preset_drama_romance.jpg"},preset_drama_family:{kind:"image",file:"style-cover-preset_drama_family.jpg"},preset_drama_palace:{kind:"image",file:"style-cover-preset_drama_palace.jpg"},preset_drama_explainer:{kind:"image",file:"style-cover-preset_drama_explainer.jpg"},preset_drama_motion_comic:{kind:"image",file:"style-cover-preset_drama_motion_comic.jpg"},"minimax-skill-3d-animation-short-generator":{kind:"video",file:"style-cover-minimax-skill-3d-animation-short-generator.mp4"},"minimax-skill-minimalist-product-ad-generator":{kind:"image",file:"style-sample-minimalist-product-ad.webp"},"minimax-skill-h3-prompt-expert":{kind:"image",file:"style-cover-minimax-skill-h3-prompt-expert.jpg"},"minimax-skill-brand-promo-video-generator":{kind:"image",file:"style-sample-brand-promo.webp"},"minimax-skill-micro-expression-video-generator":{kind:"image",file:"style-cover-minimax-skill-micro-expression-video-generator.jpg"},"minimax-skill-paper-collage-explainer-generator":{kind:"image",file:"style-cover-minimax-skill-paper-collage-explainer-generator.jpg"},"minimax-skill-pov-short-film-generator":{kind:"image",file:"style-cover-minimax-skill-pov-short-film-generator.jpg"},"minimax-skill-fpv-tour-video-generator":{kind:"image",file:"style-cover-minimax-skill-fpv-tour-video-generator.jpg"},"minimax-skill-papercraft-stop-motion-explainer":{kind:"image",file:"style-cover-minimax-skill-papercraft-stop-motion-explainer.jpg"},"minimax-skill-handdrawn-live-video-generator":{kind:"image",file:"style-cover-minimax-skill-handdrawn-live-video-generator.jpg"},"minimax-skill-vox-style-video-generator":{kind:"image",file:"style-cover-minimax-skill-vox-style-video-generator.jpg"},"minimax-skill-transcript-broll-planner":{kind:"image",file:"style-cover-minimax-skill-transcript-broll-planner.jpg"},"minimax-skill-short-drama-multilingual-dubbing":{kind:"image",file:"style-cover-minimax-skill-short-drama-multilingual-dubbing.jpg"},"minimax-skill-suspense-title-sequence-generator":{kind:"image",file:"style-cover-minimax-skill-suspense-title-sequence-generator.jpg"},"minimax-skill-line-doodle-explainer-generator":{kind:"image",file:"style-cover-minimax-skill-line-doodle-explainer-generator.jpg"},"minimax-skill-reference-video-recreation-workflow":{kind:"image",file:"style-cover-minimax-skill-reference-video-recreation-workflow.jpg"},"minimax-skill-co-op-game-intro-generator":{kind:"image",file:"style-cover-minimax-skill-co-op-game-intro-generator.jpg"},"minimax-skill-digital-product-promo-generator":{kind:"image",file:"style-cover-minimax-skill-digital-product-promo-generator.jpg"},"minimax-skill-lip-product-ad-generator":{kind:"image",file:"style-cover-minimax-skill-lip-product-ad-generator.jpg"},"minimax-skill-half-narrated-3d-short-drama":{kind:"image",file:"style-cover-minimax-skill-half-narrated-3d-short-drama.jpg"},"minimax-skill-half-narrated-live-action-short-drama":{kind:"image",file:"style-cover-minimax-skill-half-narrated-live-action-short-drama.jpg"},"minimax-skill-silkscreen-decorative-illustration-short":{kind:"image",file:"style-cover-minimax-skill-silkscreen-decorative-illustration-short.jpg"},"minimax-skill-half-narrated-2d-short-drama":{kind:"image",file:"style-cover-minimax-skill-half-narrated-2d-short-drama.jpg"},"minimax-skill-character-identity-asset-studio":{kind:"image",file:"style-cover-minimax-skill-character-identity-asset-studio.jpg"},"minimax-skill-brand-stream-mg":{kind:"image",file:"style-cover-minimax-skill-brand-stream-mg.jpg"},"minimax-skill-astra-prompt-optimizer":{kind:"image",file:"style-cover-minimax-skill-astra-prompt-optimizer.jpg"},"minimax-skill-chinese-traditional-animation-shortfilm":{kind:"image",file:"style-cover-minimax-skill-chinese-traditional-animation-shortfilm.jpg"},"minimax-skill-fashion-scene-video-planner":{kind:"image",file:"style-cover-minimax-skill-fashion-scene-video-planner.jpg"},"minimax-skill-dot-matrix-brand-wordmark-motion":{kind:"image",file:"style-cover-minimax-skill-dot-matrix-brand-wordmark-motion.jpg"},"minimax-skill-future-sci-fi-cinematic-generator":{kind:"image",file:"style-cover-minimax-skill-future-sci-fi-cinematic-generator.jpg"},"minimax-skill-poster-motion-generator":{kind:"image",file:"style-cover-minimax-skill-poster-motion-generator.jpg"},"minimax-skill-video-multicam-reshoot":{kind:"image",file:"style-cover-minimax-skill-video-multicam-reshoot.jpg"},"minimax-skill-video-element-replacement":{kind:"image",file:"style-cover-minimax-skill-video-element-replacement.jpg"},"minimax-skill-chinese-celestial-palace-video":{kind:"image",file:"style-cover-minimax-skill-chinese-celestial-palace-video.jpg"},"minimax-skill-wool-felt-story-short":{kind:"image",file:"style-cover-minimax-skill-wool-felt-story-short.jpg"},"minimax-skill-typography-product-tvc":{kind:"image",file:"style-cover-minimax-skill-typography-product-tvc.jpg"},"minimax-skill-wes-anderson-style-short-film-generator":{kind:"image",file:"style-cover-minimax-skill-wes-anderson-style-short-film-generator.jpg"},"minimax-skill-live-sketch-motion":{kind:"image",file:"style-cover-minimax-skill-live-sketch-motion.jpg"},"minimax-skill-talking-head-to-animation":{kind:"image",file:"style-cover-minimax-skill-talking-head-to-animation.jpg"},"minimax-skill-deepwhite-blender-previs":{kind:"image",file:"style-cover-minimax-skill-deepwhite-blender-previs.jpg"},"minimax-skill-interior-modeling-render":{kind:"image",file:"style-cover-minimax-skill-interior-modeling-render.jpg"},"minimax-skill-sitcom-story-video":{kind:"image",file:"style-cover-minimax-skill-sitcom-story-video.jpg"},"minimax-skill-vibe-knowledge-film":{kind:"image",file:"style-cover-minimax-skill-vibe-knowledge-film.jpg"},"minimax-skill-3d-product-commercial":{kind:"image",file:"style-cover-minimax-skill-3d-product-commercial.jpg"},"minimax-skill-ip-toy-grid-motion":{kind:"image",file:"style-cover-minimax-skill-ip-toy-grid-motion.jpg"},"minimax-skill-video-highlight-edit":{kind:"image",file:"style-cover-minimax-skill-video-highlight-edit.jpg"},"minimax-skill-miyazaki-inspired-animation":{kind:"image",file:"style-cover-minimax-skill-miyazaki-inspired-animation.jpg"},"minimax-skill-handdrawn-explainer-video":{kind:"image",file:"style-cover-minimax-skill-handdrawn-explainer-video.jpg"},"minimax-skill-stylized-director-shots":{kind:"image",file:"style-cover-minimax-skill-stylized-director-shots.jpg"},"minimax-skill-architecture-flythrough-video":{kind:"image",file:"style-cover-minimax-skill-architecture-flythrough-video.jpg"},"minimax-skill-shape-morph-motion-film":{kind:"image",file:"style-cover-minimax-skill-shape-morph-motion-film.jpg"},"minimax-skill-miniature-person-scene-compositor":{kind:"image",file:"style-cover-minimax-skill-miniature-person-scene-compositor.jpg"},"minimax-skill-collage-performance-mv":{kind:"image",file:"style-cover-minimax-skill-collage-performance-mv.jpg"},"minimax-skill-multilingual-hand-drawn-story-video":{kind:"image",file:"style-cover-minimax-skill-multilingual-hand-drawn-story-video.jpg"},"minimax-skill-news-explainer-video":{kind:"image",file:"style-cover-minimax-skill-news-explainer-video.jpg"},"minimax-skill-watercolor-ink-animation":{kind:"image",file:"style-cover-minimax-skill-watercolor-ink-animation.jpg"},"minimax-skill-90s-cel-animation-city-pop-short":{kind:"image",file:"style-cover-minimax-skill-90s-cel-animation-city-pop-short.jpg"},"minimax-skill-wedding-couple-video-maker":{kind:"image",file:"style-cover-minimax-skill-wedding-couple-video-maker.jpg"},"minimax-skill-architecture-flythrough":{kind:"image",file:"style-cover-minimax-skill-architecture-flythrough.jpg"},"minimax-skill-iwai-shunji-cinematic-aesthetics":{kind:"image",file:"style-cover-minimax-skill-iwai-shunji-cinematic-aesthetics.jpg"},"minimax-skill-ecommerce-visual-creator":{kind:"image",file:"style-cover-minimax-skill-ecommerce-visual-creator.jpg"},"minimax-skill-shot-by-shot-study":{kind:"image",file:"style-cover-minimax-skill-shot-by-shot-study.jpg"},"minimax-skill-app-ui-flow-motion":{kind:"image",file:"style-cover-minimax-skill-app-ui-flow-motion.jpg"},"minimax-skill-famous-painting-revival":{kind:"image",file:"style-cover-minimax-skill-famous-painting-revival.jpg"},"minimax-skill-blender-product-film":{kind:"image",file:"style-cover-minimax-skill-blender-product-film.jpg"},"minimax-skill-interactive-explainer-animations":{kind:"image",file:"style-cover-minimax-skill-interactive-explainer-animations.jpg"},"minimax-skill-bullet-time-slow-motion-video":{kind:"image",file:"style-cover-minimax-skill-bullet-time-slow-motion-video.jpg"},"minimax-skill-crayon-picture-book-animation":{kind:"image",file:"style-cover-minimax-skill-crayon-picture-book-animation.jpg"},"minimax-skill-retro-collage-motion-film":{kind:"image",file:"style-cover-minimax-skill-retro-collage-motion-film.jpg"},"minimax-skill-rpg-game-cinematic":{kind:"image",file:"style-cover-minimax-skill-rpg-game-cinematic.jpg"},"minimax-skill-prehistoric-animation-generator":{kind:"image",file:"style-cover-minimax-skill-prehistoric-animation-generator.jpg"},"minimax-skill-script-development-editor":{kind:"image",file:"style-cover-minimax-skill-script-development-editor.jpg"},"minimax-skill-variety-show-kinetic-caption-video":{kind:"image",file:"style-cover-minimax-skill-variety-show-kinetic-caption-video.jpg"},"minimax-skill-plot-twist-ad-generator":{kind:"image",file:"style-cover-minimax-skill-plot-twist-ad-generator.jpg"},"minimax-skill-ascii-ocean-studio":{kind:"image",file:"style-cover-minimax-skill-ascii-ocean-studio.jpg"},"minimax-skill-character-ui-interaction-animation":{kind:"image",file:"style-cover-minimax-skill-character-ui-interaction-animation.jpg"},"minimax-skill-pet-keynote-video":{kind:"image",file:"style-cover-minimax-skill-pet-keynote-video.jpg"},"minimax-skill-liquid-logo-motion":{kind:"image",file:"style-cover-minimax-skill-liquid-logo-motion.jpg"},"minimax-skill-isometric-miniature-world-animation":{kind:"image",file:"style-cover-minimax-skill-isometric-miniature-world-animation.jpg"},"minimax-skill-editable-product-motion-films":{kind:"image",file:"style-cover-minimax-skill-editable-product-motion-films.jpg"},"minimax-skill-sticker-science-explainer-mg":{kind:"image",file:"style-cover-minimax-skill-sticker-science-explainer-mg.jpg"},"minimax-skill-grotesque-handdrawn-animation":{kind:"image",file:"style-cover-minimax-skill-grotesque-handdrawn-animation.jpg"},"minimax-skill-brand-kinetic-typography-promo":{kind:"image",file:"style-cover-minimax-skill-brand-kinetic-typography-promo.jpg"},"minimax-skill-vintage-archive-newsreel":{kind:"image",file:"style-cover-minimax-skill-vintage-archive-newsreel.jpg"},"minimax-skill-depth-guided-animation-generator":{kind:"image",file:"style-cover-minimax-skill-depth-guided-animation-generator.jpg"},"minimax-skill-retro-pixel-video":{kind:"image",file:"style-cover-minimax-skill-retro-pixel-video.jpg"},"minimax-skill-stickman-animation-shorts":{kind:"image",file:"style-cover-minimax-skill-stickman-animation-shorts.jpg"},"minimax-skill-mg-voiceover-animation-generator":{kind:"image",file:"style-cover-minimax-skill-mg-voiceover-animation-generator.jpg"},"minimax-skill-koc-video":{kind:"image",file:"style-cover-minimax-skill-koc-video.jpg"},"minimax-skill-education-studio":{kind:"image",file:"style-cover-minimax-skill-education-studio.jpg"},"minimax-skill-windows-xp-dialog-story":{kind:"image",file:"style-cover-minimax-skill-windows-xp-dialog-story.jpg"},"minimax-skill-anime-game-pv":{kind:"image",file:"style-cover-minimax-skill-anime-game-pv.jpg"},"minimax-skill-video-deconstruct":{kind:"image",file:"style-cover-minimax-skill-video-deconstruct.jpg"},"minimax-skill-h3-visual-design":{kind:"image",file:"style-cover-minimax-skill-h3-visual-design.jpg"},"minimax-skill-ui-motion":{kind:"image",file:"style-cover-minimax-skill-ui-motion.jpg"},"minimax-skill-film-reference-prompt-writer":{kind:"image",file:"style-cover-minimax-skill-film-reference-prompt-writer.jpg"},"minimax-skill-short-drama-screenwriter":{kind:"image",file:"style-cover-minimax-skill-short-drama-screenwriter.jpg"},"minimax-skill-video-deconstruct-analyzer":{kind:"image",file:"style-cover-minimax-skill-video-deconstruct-analyzer.jpg"},"minimax-skill-ad-creative":{kind:"image",file:"style-cover-minimax-skill-ad-creative.jpg"},"minimax-skill-anime-pv-maker":{kind:"image",file:"style-cover-minimax-skill-anime-pv-maker.jpg"},"minimax-skill-backrooms-dreamcore":{kind:"image",file:"style-cover-minimax-skill-backrooms-dreamcore.jpg"},"minimax-skill-video-recreation":{kind:"image",file:"style-cover-minimax-skill-video-recreation.jpg"},"minimax-skill-niulai-movie-style":{kind:"image",file:"style-cover-minimax-skill-niulai-movie-style.jpg"},"minimax-skill-brand-ad":{kind:"image",file:"style-cover-minimax-skill-brand-ad.jpg"},"minimax-skill-blender-workflow":{kind:"image",file:"style-cover-minimax-skill-blender-workflow.jpg"},"minimax-skill-digital-drawing-timelapse":{kind:"image",file:"style-cover-minimax-skill-digital-drawing-timelapse.jpg"},"minimax-skill-short-drama-series-writer":{kind:"image",file:"style-cover-minimax-skill-short-drama-series-writer.jpg"},"minimax-skill-chinese-style-short-drama-generator":{kind:"image",file:"style-cover-minimax-skill-chinese-style-short-drama-generator.jpg"},"minimax-skill-coordinate-camera-control-designer":{kind:"image",file:"style-cover-minimax-skill-coordinate-camera-control-designer.jpg"},"minimax-skill-brand-font-effect-editor":{kind:"image",file:"style-cover-minimax-skill-brand-font-effect-editor.jpg"},"minimax-skill-design-photoshop":{kind:"image",file:"style-cover-minimax-skill-design-photoshop.jpg"},"minimax-skill-cinematic-title-sequence":{kind:"image",file:"style-cover-minimax-skill-cinematic-title-sequence.jpg"},"minimax-skill-audiobook":{kind:"image",file:"style-cover-minimax-skill-audiobook.jpg"},"minimax-skill-skill-reviewer":{kind:"image",file:"style-cover-minimax-skill-skill-reviewer.jpg"},"minimax-skill-skill-creator":{kind:"image",file:"style-cover-minimax-skill-skill-creator.jpg"},"minimax-skill-voiceover-direction":{kind:"image",file:"style-cover-minimax-skill-voiceover-direction.jpg"},"minimax-skill-voice-design":{kind:"image",file:"style-cover-minimax-skill-voice-design.jpg"},"minimax-skill-dreamina-cli":{kind:"image",file:"style-cover-minimax-skill-dreamina-cli.jpg"},"minimax-skill-content-strategy":{kind:"image",file:"style-cover-minimax-skill-content-strategy.jpg"},"minimax-skill-podcast-to-content-suite":{kind:"image",file:"style-cover-minimax-skill-podcast-to-content-suite.jpg"},"minimax-skill-subtitle-correction":{kind:"image",file:"style-cover-minimax-skill-subtitle-correction.jpg"},"minimax-skill-director-stage":{kind:"image",file:"style-cover-minimax-skill-director-stage.jpg"},"minimax-skill-native-ad-mockup":{kind:"image",file:"style-cover-minimax-skill-native-ad-mockup.jpg"},"minimax-skill-voice-clone":{kind:"image",file:"style-cover-minimax-skill-voice-clone.jpg"},"minimax-skill-video-transcript":{kind:"image",file:"style-cover-minimax-skill-video-transcript.jpg"},"minimax-skill-writing-fragments":{kind:"image",file:"style-cover-minimax-skill-writing-fragments.jpg"},"minimax-skill-social-caption":{kind:"image",file:"style-cover-minimax-skill-social-caption.jpg"},"minimax-skill-frontend-slides":{kind:"image",file:"style-cover-minimax-skill-frontend-slides.jpg"},"minimax-skill-design-libtv":{kind:"image",file:"style-cover-minimax-skill-design-libtv.jpg"},"minimax-skill-podcast-marketing":{kind:"image",file:"style-cover-minimax-skill-podcast-marketing.jpg"},"minimax-skill-sports-podcast-outline":{kind:"image",file:"style-cover-minimax-skill-sports-podcast-outline.jpg"},"minimax-skill-podcast-studio":{kind:"image",file:"style-cover-minimax-skill-podcast-studio.jpg"},"minimax-skill-brand-ip-asset-package-design":{kind:"image",file:"style-cover-minimax-skill-brand-ip-asset-package-design.jpg"},"minimax-skill-control-in-app-browser":{kind:"image",file:"style-cover-minimax-skill-control-in-app-browser.jpg"},"minimax-skill-logo-creative-material-motion-lab":{kind:"image",file:"style-cover-minimax-skill-logo-creative-material-motion-lab.jpg"},"minimax-skill-mime-object-video":{kind:"image",file:"style-cover-minimax-skill-mime-object-video.jpg"},"minimax-skill-handdrawn-product-poster-motion":{kind:"image",file:"style-cover-minimax-skill-handdrawn-product-poster-motion.jpg"},"minimax-skill-product-dynamic-poster-video":{kind:"image",file:"style-cover-minimax-skill-product-dynamic-poster-video.jpg"},"minimax-skill-browser-game-demo-maker":{kind:"image",file:"style-cover-minimax-skill-browser-game-demo-maker.jpg"},"minimax-skill-trendy-3d-ins-card":{kind:"image",file:"style-cover-minimax-skill-trendy-3d-ins-card.jpg"},"minimax-skill-material-propagation-poster":{kind:"image",file:"style-cover-minimax-skill-material-propagation-poster.jpg"},"minimax-skill-cultural-pattern-visual-system-generator":{kind:"image",file:"style-cover-minimax-skill-cultural-pattern-visual-system-generator.jpg"},"minimax-skill-oriental-diffusion-aesthetic":{kind:"image",file:"style-cover-minimax-skill-oriental-diffusion-aesthetic.jpg"},"minimax-skill-stamp-photo-motion":{kind:"image",file:"style-cover-minimax-skill-stamp-photo-motion.jpg"},"minimax-skill-design-after-effects":{kind:"image",file:"style-cover-minimax-skill-design-after-effects.jpg"},"minimax-skill-touchdesigner-workflow":{kind:"image",file:"style-cover-minimax-skill-touchdesigner-workflow.jpg"},"minimax-skill-houdini-workflow":{kind:"image",file:"style-cover-minimax-skill-houdini-workflow.jpg"},"minimax-skill-character-reference":{kind:"image",file:"style-cover-minimax-skill-character-reference.jpg"},"minimax-skill-music-video-production":{kind:"image",file:"style-cover-minimax-skill-music-video-production.jpg"},"minimax-skill-creator-pov":{kind:"image",file:"style-cover-minimax-skill-creator-pov.jpg"},"minimax-skill-storyboard-keyframes":{kind:"image",file:"style-cover-minimax-skill-storyboard-keyframes.jpg"},"minimax-skill-short-drama-production":{kind:"image",file:"style-cover-minimax-skill-short-drama-production.jpg"},"minimax-skill-narrative-script":{kind:"image",file:"style-cover-minimax-skill-narrative-script.jpg"},"minimax-skill-scene-reference":{kind:"image",file:"style-cover-minimax-skill-scene-reference.jpg"},"minimax-skill-video-segments":{kind:"image",file:"style-cover-minimax-skill-video-segments.jpg"},"minimax-skill-cool-music-video":{kind:"image",file:"style-cover-minimax-skill-cool-music-video.jpg"}};function $a(e){let t=e.sourceSkill?.slug?`minimax-skill-${e.sourceSkill.slug}`:e.id;return Object.hasOwn(To,t)?To[t]:null}function qa(e){let t=e.sampleImage,i=e.sampleVideo?.videoProject.shots[0]?.video;return i?.src&&i.status==="ready"&&(!t||i.updatedAt>=t.updatedAt)?{kind:"video",src:i.src}:t?.src?{kind:"image",src:t.src}:null}function hn(e){let t=qa(e);if(t)return t;let i=$a(e);return i?{kind:i.kind,src:`media-desk/assets/${i.file}`}:null}function Ao(e){return St(e.sampleVideo?.videoProject.shots[0])}function bn(e){return["submitting","processing"].includes(Ao(e)?.status)}function Kn(e,t){B(i=>({state:{...i.state,styles:i.state.styles.map(o=>o.id===e?{...o,sampleImage:t.sampleImage,sampleVideo:t.sampleVideo}:o)}}))}function Po({style:e,cover:t,onClose:i}){return Me.default.createElement(Ae,{title:n("\u6837\u7247 \xB7 {name}",{name:e.name}),width:720,onClose:i},Me.default.createElement("div",{className:"md-sample-player"},t.kind==="video"?Me.default.createElement("video",{src:t.src,controls:!0,playsInline:!0,preload:"metadata"}):Me.default.createElement("img",{src:t.src,alt:n("{name} \u7684\u56FE\u7247\u6837\u7247",{name:e.name})})))}function _o({style:e,onClose:t}){let[i,o]=Me.default.useState("image"),[a,r]=Me.default.useState(()=>Do(e)),[s,l]=Me.default.useState(!1),[d,m]=Me.default.useState(""),c=Ao(e),h=bn(e),p=c?.status==="waiting",g=h||p||c?.status==="unknown";async function x(N,w){m(""),l(!0);try{Kn(e.id,await te(N,{id:e.id,...w}))}catch(u){m(u.message)}finally{l(!1)}}function S(N){N.preventDefault(),!s&&!g&&a.trim()&&x("style/sample",{kind:i,prompt:a})}return Me.default.createElement(Ae,{title:n("\u6837\u7247 \xB7 {name}",{name:e.name}),width:620,onClose:()=>{s||t()}},Me.default.createElement("form",{className:"md-form",onSubmit:S},Me.default.createElement("div",{className:"md-sample-types"},Me.default.createElement(Xe,{label:n("\u6837\u7247\u7C7B\u578B"),value:i,onChange:o,options:[{value:"image",label:n("\u56FE\u7247"),icon:"image"},{value:"video",label:n("\u89C6\u9891 \xB7 5 \u79D2"),icon:"film"}]})),Me.default.createElement("label",{className:"md-field"},Me.default.createElement("span",null,n("\u6837\u7247\u63D0\u793A\u8BCD")),Me.default.createElement("textarea",{rows:4,value:a,onChange:N=>r(N.target.value),maxLength:4800,required:!0})),d?Me.default.createElement("p",{className:"md-msg-error",role:"alert"},d):null,h||p||c?.status==="unknown"||c?.status==="failed"?Me.default.createElement("p",{className:h?"md-muted":"md-msg-error",role:"status"},c.message):null,Me.default.createElement("div",{className:"md-form-foot"},p&&c.taskId?Me.default.createElement("button",{type:"button",className:"md-btn",disabled:s,onClick:()=>x("style/sample/resume")},n("\u7EE7\u7EED\u67E5\u8BE2\u539F\u4EFB\u52A1")):null,Me.default.createElement("span",{className:"md-grow"}),Me.default.createElement("button",{type:"submit",className:"md-btn is-primary",disabled:s||g||!a.trim()},Me.default.createElement(V,{name:i==="video"?"film":"image",size:14}),s||h?n("\u6B63\u5728\u751F\u6210\u6837\u7247\u2026"):n("\u751F\u6210\u5E76\u8BBE\u4E3A\u5C01\u9762")))))}function Ua({initialTab:e,onClose:t,onConnect:i}){let[o,a]=j.default.useState(e),[r,s]=j.default.useState(""),[l,d]=j.default.useState(""),[m,c]=j.default.useState(""),[h,p]=j.default.useState(!1),g=async x=>{x.preventDefault(),p(!0);let S=await $i(o==="text"?{text:r,name:m}:{urls:l.split(/\s+/).filter(Boolean),name:m});p(!1),S&&t()};return j.default.createElement(Ae,{title:n("\u6DFB\u52A0\u6211\u7684\u98CE\u683C"),onClose:t,width:520},j.default.createElement("div",{className:"md-capture-tabs",role:"tablist"},j.default.createElement("button",{type:"button",role:"tab","aria-selected":o==="text",className:o==="text"?"is-on":"",onClick:()=>a("text")},n("\u8D34\u5185\u5BB9")),j.default.createElement("button",{type:"button",role:"tab","aria-selected":o==="url",className:o==="url"?"is-on":"",onClick:()=>a("url")},n("\u8D34\u94FE\u63A5"))),j.default.createElement("form",{className:"md-form",onSubmit:g},o==="text"?j.default.createElement("label",{className:"md-field"},j.default.createElement("span",null,n("\u5185\u5BB9")),j.default.createElement("textarea",{rows:8,required:!0,value:r,onChange:x=>s(x.target.value),placeholder:n("\u8D34\u51E0\u7BC7\u4F60\u5199\u8FC7\u7684\u7A3F\u5B50\uFF0C\u8D8A\u591A\u8D8A\u51C6\u3002")})):j.default.createElement("label",{className:"md-field"},j.default.createElement("span",null,n("\u94FE\u63A5")),j.default.createElement("textarea",{rows:4,required:!0,value:l,onChange:x=>d(x.target.value),placeholder:n(`\u4F60\u81EA\u5DF1\u53D1\u8FC7\u7684\u5185\u5BB9\u94FE\u63A5
\u4E00\u884C\u4E00\u4E2A\uFF0C\u6700\u591A 5 \u4E2A`)}),j.default.createElement("small",null,n("\u53EA\u8BFB\u516C\u5F00\u9875\u9762\u3002\u5C0F\u7EA2\u4E66\u3001\u6296\u97F3\u3001B \u7AD9\u548C TikTok\u3001Instagram\u3001X \u8981\u767B\u5F55\u624D\u80FD\u770B\uFF0C"),j.default.createElement("button",{type:"button",className:"md-inline-link",onClick:i},n("\u6539\u7528\u5BFC\u5165\u8D26\u53F7")),n("\u3002"))),j.default.createElement("label",{className:"md-field"},j.default.createElement("span",null,n("\u540D\u5B57\uFF08\u53EF\u9009\uFF09")),j.default.createElement("input",{value:m,onChange:x=>c(x.target.value),placeholder:n("\u6BD4\u5982\u6211\u7684\u53E3\u64AD\u98CE\u683C")})),j.default.createElement("div",{className:"md-form-foot"},j.default.createElement("span",{style:{flex:1}}),j.default.createElement("button",{type:"button",className:"md-btn",onClick:t},n("\u53D6\u6D88")),j.default.createElement("button",{type:"submit",className:"md-btn is-primary",disabled:h},h?j.default.createElement("span",{className:"md-shimmer"},n("\u6B63\u5728\u63D0\u70BC\u2026")):n("\u63D0\u70BC\u98CE\u683C")))))}function Oo(e){let t=Ie()==="en"?", ":"\u3001";B({dialog:{title:n("\u7F16\u8F91\u98CE\u683C"),initial:{...e,icon:Fn(e),words:(e.words??[]).join(t),avoid:(e.avoid??[]).join(t)},fields:[{name:"name",label:n("\u540D\u5B57"),required:!0},{name:"icon",label:n("\u56FE\u6807"),hint:n("\u4E00\u4E2A emoji")},{name:"summary",label:n("\u4E00\u53E5\u8BDD\u6982\u62EC"),type:"textarea",rows:2},{name:"tone",label:n("\u8BED\u6C14"),type:"textarea",rows:2},{name:"sentences",label:n("\u53E5\u5F0F"),type:"textarea",rows:2},{name:"opening",label:n("\u5F00\u5934"),type:"textarea",rows:2},{name:"structure",label:n("\u7ED3\u6784"),type:"textarea",rows:2},...e.sourceSkill?[{name:"creativeGuidance",label:"\u521B\u4F5C\u65B9\u6CD5",type:"textarea",rows:5}]:[],{name:"words",label:n("\u5E38\u7528\u8BCD"),hint:n("\u7528\u987F\u53F7\u5206\u9694")},{name:"avoid",label:n("\u7EDD\u4E0D\u8981"),hint:n("\u7528\u987F\u53F7\u5206\u9694")}],onSubmit:i=>{let o=a=>String(a??"").split(/[、,，]/).map(r=>r.trim()).filter(Boolean);he([{op:"update_style",id:e.id,name:i.name,icon:i.icon??"",summary:i.summary??"",tone:i.tone??"",sentences:i.sentences??"",opening:i.opening??"",structure:i.structure??"",creativeGuidance:i.creativeGuidance,words:o(i.words),avoid:o(i.avoid)}],{label:n("\u4FEE\u6539\u98CE\u683C")})},onDelete:e.preset?void 0:()=>he([{op:"delete_style",id:e.id}],{label:n("\u5220\u9664\u98CE\u683C\u300C{name}\u300D",{name:e.name})})}})}function Jn({style:e,active:t,onDetails:i,onSample:o}){let a=e.sourceSkill,r=a?.mode==="catalog",s=hn(e),l=bn(e),d=l?n("\u6837\u7247\u751F\u6210\u4E2D\u2026"):n("\u751F\u6210\u6837\u7247");return j.default.createElement("article",{className:`md-style ${t?"is-active":""}`},s?j.default.createElement("button",{type:"button",className:"md-style-cover has-sample","aria-label":n("{name} \xB7 {action}",{name:e.name,action:n("\u67E5\u770B\u6837\u7247")}),onClick:()=>o(e.id),onPointerEnter:m=>{m.pointerType==="mouse"&&m.currentTarget.querySelector("video")?.play().catch(()=>{})},onPointerLeave:m=>m.currentTarget.querySelector("video")?.pause()},s.kind==="video"?j.default.createElement(j.default.Fragment,null,j.default.createElement("video",{src:s.src,poster:e.sampleImage?.src,preload:"metadata",muted:!0,playsInline:!0,loop:!0,"aria-hidden":"true"}),j.default.createElement("span",{className:"md-style-cover-play"},j.default.createElement(V,{name:"play",size:14}))):j.default.createElement("img",{src:s.src,alt:"",loading:"lazy"})):j.default.createElement("button",{type:"button",className:"md-style-cover","aria-label":n("{name} \xB7 {action}",{name:e.name,action:d}),onClick:()=>o(e.id)},j.default.createElement("span",{className:`md-style-cover-action${l?" md-shimmer":""}`},j.default.createElement(V,{name:"image",size:15}),d)),j.default.createElement("header",null,j.default.createElement("div",null,j.default.createElement("strong",null,e.name),j.default.createElement("small",null,t?n("\u6B63\u5728\u4F7F\u7528"):[e.category&&n(e.category),r?"\u76EE\u5F55\u53C2\u8003":a?.author].filter(Boolean).join(" \xB7 ")||e.source||n("\u624B\u52A8"))),j.default.createElement("span",{className:"md-grow"}),a&&i?j.default.createElement(le,{icon:"eye",label:`\u67E5\u770B\u300C${e.name}\u300D\u8BE6\u60C5`,onClick:()=>i(e)}):j.default.createElement(le,{icon:"edit",label:n("\u7F16\u8F91\u300C{name}\u300D",{name:e.name}),onClick:()=>Oo(e)})),e.summary?j.default.createElement("p",{className:"md-style-summary"},e.summary):null,j.default.createElement("footer",null,r?j.default.createElement("small",null,"\u4F9D\u8D56\u539F\u5E94\u7528\u6216\u5916\u90E8\u5DE5\u5177"):j.default.createElement("button",{type:"button",className:`md-pill is-small ${t?"":"is-primary"}`,onClick:()=>he([{op:"set_style",id:t?null:e.id}],{label:n("\u5207\u6362\u98CE\u683C"),silent:!0})},t?n("\u4E0D\u7528\u4E86"):a?"\u4F7F\u7528\u6B64\u98CE\u683C":n("\u7528\u8FD9\u4E2A\u5199"))))}var xn=12;function Ba(e,t){let i=new Map(e.map(o=>[o.id,o]));B(({state:o})=>{let a=o.styles.map(r=>{let s=i.get(r.id);if(i.delete(r.id),!s)return r;let l=t.get(r.id);return l&&JSON.stringify(l)===JSON.stringify(r)?s:r});for(let[r,s]of i)t.has(r)||a.push(s);return{state:{...o,styles:a}}})}function Va({styles:e,active:t,activeId:i,onSample:o}){let[a,r]=j.default.useState(!1),[s,l]=j.default.useState(""),[d,m]=j.default.useState(""),[c,h]=j.default.useState(xn),[p,g]=j.default.useState(null),x=[...new Set(e.map(w=>w.category).filter(Boolean))].sort((w,u)=>w.localeCompare(u,"zh-CN")),S=s.trim().toLowerCase(),N=e.filter(w=>(!d||w.category===d)&&(!S||[w.name,w.sourceSkill.slug,w.sourceSkill.author,w.category].some(u=>u?.toLowerCase().includes(S))));return j.default.useEffect(()=>{if(!t)return;let w=!1,u;async function b(){let I=3e5,z=new Map(fe().state.styles.map(D=>[D.id,D]));try{let D=await te("style/sync-minimax",{});if(w)return;Ba(D.styles,z),r(!D.ok),I=D.retryIn}catch{w||r(!0)}finally{w||(u=setTimeout(b,I))}}return b(),()=>{w=!0,clearTimeout(u)}},[t]),j.default.createElement("section",{className:"md-style-section md-minimax-styles","aria-label":n("MiniMax \u6280\u80FD\u76EE\u5F55")},e.length?null:j.default.createElement("p",{className:"md-muted",role:"status"},n(a?"\u6280\u80FD\u76EE\u5F55\u6682\u4E0D\u53EF\u7528\uFF0C\u7A0D\u540E\u81EA\u52A8\u91CD\u8BD5\u3002":"\u6B63\u5728\u8BFB\u53D6\u6280\u80FD\u76EE\u5F55\u2026")),e.length?j.default.createElement(j.default.Fragment,null,j.default.createElement("div",{className:"md-minimax-style-filters"},j.default.createElement("label",{className:"md-search"},j.default.createElement(V,{name:"search",size:15}),j.default.createElement("input",{type:"search","aria-label":"\u641C\u7D22 MiniMax \u6280\u80FD",placeholder:"\u641C\u7D22\u540D\u79F0\u6216\u4F5C\u8005",value:s,onChange:w=>{l(w.target.value),h(xn)}}))),j.default.createElement("div",{className:"md-style-filter md-minimax-categories","aria-label":"MiniMax \u6280\u80FD\u5206\u7C7B"},["",...x].map(w=>j.default.createElement("button",{type:"button",key:w,"aria-pressed":d===w,className:d===w?"is-on":"",onClick:()=>{m(w),h(xn)}},w||n("\u5168\u90E8")))),N.length?j.default.createElement("div",{className:"md-style-grid"},N.slice(0,c).map(w=>j.default.createElement(Jn,{key:w.id,style:w,active:w.id===i&&w.sourceSkill.mode!=="catalog",onDetails:g,onSample:o}))):j.default.createElement("p",{className:"md-muted"},"\u6CA1\u6709\u5339\u914D\u7684\u6280\u80FD\u3002"),N.length>c?j.default.createElement("button",{type:"button",className:"md-btn is-small",onClick:()=>h(w=>w+xn)},"\u67E5\u770B\u66F4\u591A\uFF08",N.length-c,"\uFF09"):null):null,p?j.default.createElement(Ae,{title:p.name,width:560,onClose:()=>g(null)},j.default.createElement("div",{className:"md-form md-minimax-skill-detail"},j.default.createElement("p",{className:"md-muted"},[p.sourceSkill.author,p.sourceSkill.version?`v${p.sourceSkill.version}`:"",p.category].filter(Boolean).join(" \xB7 ")),p.summary?j.default.createElement("p",null,p.summary):null,p.creativeGuidance?j.default.createElement("p",{className:"md-minimax-guidance"},p.creativeGuidance):j.default.createElement("p",{className:"md-muted"},"\u8FD9\u9879\u6280\u80FD\u9700\u8981\u539F\u5E94\u7528\u6216\u5916\u90E8\u5DE5\u5177\uFF0C\u53EF\u5728 MiniMax Design \u67E5\u770B\u539F\u5DE5\u4F5C\u6D41\u3002"),j.default.createElement("div",{className:"md-form-foot"},j.default.createElement("a",{className:"md-inline-link",href:p.sourceSkill.url||"https://design.minimax.cn/",target:"_blank",rel:"noreferrer"},"MiniMax Design"),j.default.createElement("span",{className:"md-grow"}),p.sourceSkill.mode!=="catalog"?j.default.createElement("button",{type:"button",className:"md-btn",onClick:()=>{g(null),Oo(p)}},"\u7F16\u8F91\u98CE\u683C"):null))):null)}function Lo({SkillManager:e}){_e();let[t,i]=j.default.useState("styles"),[o,a]=j.default.useState(!1),[r,s]=j.default.useState(null),[l,d]=j.default.useState(null),m=Q(x=>x.state.styles?.find(S=>S.id===l)),c=m&&hn(m),h=j.default.useRef(null),p=x=>{x!==t&&(x==="skills"&&a(!0),i(x),h.current&&(h.current.scrollTop=0))},g=x=>{e&&(s({name:x}),p("skills"))};return j.default.createElement(j.default.Fragment,null,j.default.createElement("div",{className:"md-board-page md-style-hub",ref:h},e?j.default.createElement("div",{className:"md-style-hub-nav"},j.default.createElement(Xe,{label:n("\u6280\u80FD\u4E0E\u98CE\u683C"),value:t,onChange:p,options:[{value:"styles",label:n("\u521B\u4F5C\u98CE\u683C")},{value:"skills",label:n("\u5BF9\u8BDD\u6280\u80FD")}]})):null,j.default.createElement("div",{hidden:t!=="styles"},j.default.createElement(Fa,{active:t==="styles",onExported:g,onSample:d})),e&&o?j.default.createElement("div",{hidden:t!=="skills"},j.default.createElement(e,{active:t==="skills",reveal:r})):null),m?c?j.default.createElement(Po,{key:l,style:m,cover:c,onClose:()=>d(null)}):j.default.createElement(_o,{key:l,style:m,onClose:()=>d(null)}):null)}function Fa({active:e,onExported:t,onSample:i}){_e();let o=Q(v=>v.state.styles??[]),a=Q(v=>v.state.activeStyleId),r=Q(v=>v.state.skills),[s,l]=j.default.useState(null),[d,m]=j.default.useState(!1),[c,h]=j.default.useState("\u5168\u90E8"),[p,g]=j.default.useState(!1),x=JSON.stringify(o.filter(bn).map(v=>v.id));j.default.useEffect(()=>{let v=JSON.parse(x);if(!v.length)return;let U=!1,E;async function T(){await Promise.all(v.map(async y=>{try{let k=await te(`style/sample?id=${encodeURIComponent(y)}`);U||Kn(y,k)}catch{}})),U||(E=setTimeout(T,3e3))}return E=setTimeout(T,1500),()=>{U=!0,clearTimeout(E)}},[x]);let S=async()=>{g(!0);try{let v=await Ui();v&&t(v)}finally{g(!1)}},N=o.find(v=>v.id===a&&v.sourceSkill?.mode!=="catalog"),w=o.filter(v=>!v.preset&&!v.sourceSkill),u=o.filter(v=>v.source==="MiniMax Design"&&v.sourceSkill),b=o.filter(v=>v.preset),I=co.filter(v=>b.some(U=>U.category===v)),z=c==="\u5168\u90E8"?I:I.filter(v=>v===c),D=r.filter(v=>v.status==="proposed"),$=r.filter(v=>v.status!=="proposed"),J=v=>j.default.createElement("li",{key:v.id,className:"md-rule"},j.default.createElement("div",null,j.default.createElement("strong",null,v.name),j.default.createElement("p",null,v.rule)),v.status==="proposed"?j.default.createElement("button",{type:"button",className:"md-pill is-small is-primary",onClick:()=>he([{op:"update_skill",id:v.id,status:"active"}],{label:n("\u542F\u7528\u89C4\u5219\u300C{name}\u300D",{name:v.name}),silent:!0})},n("\u542F\u7528")):j.default.createElement("button",{type:"button",className:"md-pill is-small",onClick:()=>he([{op:"update_skill",id:v.id,status:"proposed"}],{label:n("\u505C\u7528\u89C4\u5219\u300C{name}\u300D",{name:v.name}),silent:!0})},n("\u505C\u7528")),j.default.createElement(le,{icon:"trash",label:n("\u5220\u9664\u89C4\u5219\u300C{name}\u300D",{name:v.name}),onClick:()=>he([{op:"delete_skill",id:v.id}],{label:n("\u5220\u9664\u89C4\u5219\u300C{name}\u300D",{name:v.name})})}));return j.default.createElement(j.default.Fragment,null,j.default.createElement("div",{className:"md-style-page"},j.default.createElement("section",{className:"md-tile md-i-hero md-style-hero"},j.default.createElement("div",{className:"md-hero-copy"},j.default.createElement("h1",{className:"md-i-line"},N?j.default.createElement(j.default.Fragment,null,n("\u73B0\u5728\u6309")," ",j.default.createElement("span",{className:"md-inline-emoji","aria-hidden":"true"},Fn(N))," ",j.default.createElement("b",null,N.name)," ",n("\u7684\u98CE\u683C\u5199\u3002")):j.default.createElement(j.default.Fragment,null,n("\u9009\u4E00\u79CD\u9884\u8BBE\u76F4\u63A5\u5F00\u5199\uFF0C"),j.default.createElement("br",null),n("\u6216\u8005\u6293\u81EA\u5DF1\u7684\u8D26\u53F7\uFF0C\u63D0\u70BC\u4F60\u7684\u98CE\u683C\u3002"))),j.default.createElement("div",{className:"md-hero-actions"},j.default.createElement("button",{type:"button",className:"md-pill is-primary",onClick:()=>m(!0)},j.default.createElement(V,{name:"user",size:14}),n("\u6293\u6211\u7684\u8D26\u53F7")),j.default.createElement("button",{type:"button",className:"md-pill",onClick:()=>l("text")},j.default.createElement(V,{name:"pen",size:14}),n("\u8D34\u5185\u5BB9")),j.default.createElement("button",{type:"button",className:"md-pill",onClick:()=>l("url")},j.default.createElement(V,{name:"link",size:14}),n("\u8D34\u94FE\u63A5"))))),w.length?j.default.createElement("section",{className:"md-style-section","aria-label":n("\u6211\u7684\u98CE\u683C")},j.default.createElement("h2",null,j.default.createElement("span",{"aria-hidden":"true"},"\u270D\uFE0F"),n("\u6211\u7684\u98CE\u683C")),j.default.createElement("div",{className:"md-style-grid"},w.map(v=>j.default.createElement(Jn,{key:v.id,style:v,active:v.id===a,onSample:i})))):null,j.default.createElement("section",{className:"md-tile md-rules"},j.default.createElement("header",{className:"md-tile-head"},j.default.createElement("h2",null,n("\u5199\u4F5C\u89C4\u5219")),j.default.createElement("span",{className:"md-tile-meta"},n("\u6BCF\u79CD\u98CE\u683C\u90FD\u4F1A\u9075\u5B88")),j.default.createElement("span",{className:"md-grow"}),j.default.createElement("button",{type:"button",className:"md-pill is-small",onClick:Rt},j.default.createElement(V,{name:"spark",size:13}),n("\u4ECE\u6570\u636E\u4E2D\u5B66\u4E60")),j.default.createElement("button",{type:"button",className:"md-pill is-small",onClick:S,disabled:p},j.default.createElement(V,{name:"bolt",size:13}),n("\u5BFC\u51FA\u4E3A Skill"))),j.default.createElement("ul",null,D.map(J),$.map(J),!D.length&&!$.length?j.default.createElement("li",{className:"md-muted md-rule-empty"},n("\u5728\u5BF9\u8BDD\u91CC\u8BF4\u300C\u4EE5\u540E\u6807\u9898\u90FD\u4E0D\u8981\u8D85\u8FC7 20 \u4E2A\u5B57\u300D\uFF0C\u8FD9\u91CC\u5C31\u4F1A\u591A\u4E00\u6761\u3002")):null)),j.default.createElement(Va,{styles:u,active:e,activeId:a,onSample:i}),j.default.createElement("div",{className:"md-style-filter",role:"tablist","aria-label":n("\u98CE\u683C\u5206\u7C7B")},["\u5168\u90E8",...I].map(v=>j.default.createElement("button",{type:"button",key:v,role:"tab","aria-selected":c===v,className:c===v?"is-on":"",onClick:()=>h(v)},n(v)))),z.map(v=>j.default.createElement("section",{key:v,className:"md-style-section","aria-label":n(v)},j.default.createElement("h2",null,n(v)),j.default.createElement("div",{className:"md-style-grid"},b.filter(U=>U.category===v).map(U=>j.default.createElement(Jn,{key:U.id,style:U,active:U.id===a,onSample:i})))))),s?j.default.createElement(Ua,{initialTab:s,onClose:()=>l(null),onConnect:()=>{l(null),m(!0)}}):null,d?j.default.createElement(fn,{onClose:()=>m(!1)}):null)}var F=Ce(require("react"),1);var st=Ce(require("react"),1);function $o(){let e=Q(t=>t.state.items);return st.default.useMemo(()=>{let t=new Map;for(let i of e){if(!Vt(i))continue;let o=$e(i.createdAt);t.has(o)||t.set(o,[]),t.get(o).push(i)}return t},[e])}function Ha(e){return e.find(t=>Be(t))??e[0]}function qo({list:e,today:t,onOpen:i,label:o}){if(!e?.length)return st.default.createElement("button",{type:"button",className:`md-stamp is-blank ${t?"is-today":""}`,"aria-label":t?n("\u4ECA\u5929\u8FD8\u6CA1\u6709\u8BB0\u5F55\uFF0C\u8BB0\u4E00\u6761"):n("{label} \u6CA1\u6709\u8BB0\u5F55",{label:o}),onClick:t?()=>B({capture:{tab:"text"}}):void 0,disabled:!t},t?st.default.createElement(V,{name:"plus",size:16}):null);let a=Ha(e),r=Be(a);return st.default.createElement("button",{type:"button",className:`md-stamp ${r?"":`is-type tone-${po(a.id)%6}`}`,"aria-label":n("{label}\uFF1A{title}\uFF0C\u5171 {n} \u6761",{label:o,title:a.title,n:e.length}),title:a.title,onClick:i},r?st.default.createElement("img",{src:r,alt:"",loading:"lazy",draggable:!1}):st.default.createElement("span",null,a.title.slice(0,1)),e.length>1?st.default.createElement("i",null,e.length):null)}var Wa=["January","February","March","April","May","June","July","August","September","October","November","December"],Ga=["\u5468\u65E5","\u5468\u4E00","\u5468\u4E8C","\u5468\u4E09","\u5468\u56DB","\u5468\u4E94","\u5468\u516D"],Xn="text/media-desk-item";function Yn(e,t){e.dataTransfer.setData(Xn,t),e.dataTransfer.effectAllowed="move"}function Uo({item:e}){let t=Ue(e),i=Be(t);return F.default.createElement("span",{className:"md-cal-thumb"},i?F.default.createElement("img",{src:i,alt:"",draggable:!1,loading:"lazy"}):null)}function Ka({item:e,onArrange:t}){let i=Ue(e),o=["unknown","preparing","publishing"].includes(e.taskState);return F.default.createElement("button",{type:"button",className:`md-cal-chip status-${e.status}`,draggable:e.status!=="published"&&!o,title:`${Ut(e.scheduledAt)} ${i.title}`,onDragStart:a=>{e.status!=="published"&&!o&&Yn(a,e.id)},onClick:()=>o?B({view:"content",contentPost:{platform:e.taskPlatform,id:e.taskId}}):t(e,new Date(e.scheduledAt))},F.default.createElement(Uo,{item:e}),F.default.createElement("span",{className:"md-cal-chip-text"},F.default.createElement("time",null,Ut(e.scheduledAt),e.status==="published"?" \xB7 \u5DF2\u53D1\u5E03":o?" \xB7 \u5F85\u786E\u8BA4":e.publication?` \xB7 \u81EA\u52A8 ${e.platform}`:""),F.default.createElement("span",null,i.title)))}function Ja({items:e,onArrange:t}){let[i,o]=F.default.useState(()=>new Date(new Date().getFullYear(),new Date().getMonth(),1)),[a,r]=F.default.useState(null),s=$o(),l=i.getFullYear(),d=i.getMonth(),m=new Date(l,d,1).getDay(),c=[];for(let u=0;u<42;u+=1)c.push(new Date(l,d,u-m+1));let h=c[28].getMonth()!==d?c.slice(0,28):c[35].getMonth()===d?c:c.slice(0,35),p=F.default.useMemo(()=>{let u=new Map;for(let b of e){if(!b.scheduledAt||b.parentId)continue;let I=$e(b.scheduledAt);u.has(I)||u.set(I,[]),u.get(I).push(b)}for(let b of u.values())b.sort((I,z)=>Date.parse(I.scheduledAt)-Date.parse(z.scheduledAt));return u},[e]),g=$e(new Date),x=`${l}-${String(d+1).padStart(2,"0")}`,S=[...s.entries()].filter(([u])=>u.startsWith(x)).reduce((u,[,b])=>u+b.length,0),N=[...p.keys()].filter(u=>u.startsWith(x)).reduce((u,b)=>u+p.get(b).length,0),w=ho(e);return F.default.createElement("section",{className:"md-tile md-cal-tile"},F.default.createElement("header",{className:"md-cal-head"},F.default.createElement("div",{className:"md-cal-num"},String(d+1).padStart(2,"0")),F.default.createElement("div",{className:"md-cal-month"},F.default.createElement("span",null,l),F.default.createElement("em",null,Wa[d])),F.default.createElement("dl",{className:"md-cal-stats"},F.default.createElement("div",null,F.default.createElement("dt",null,n("\u8FDE\u7EED\u8BB0\u5F55")),F.default.createElement("dd",null,w,F.default.createElement("small",null,go(w,"\u5929")))),F.default.createElement("div",null,F.default.createElement("dt",null,n("\u672C\u6708\u7075\u611F")),F.default.createElement("dd",null,S,F.default.createElement("small",null,n("\u6761")))),F.default.createElement("div",null,F.default.createElement("dt",null,n("\u672C\u6708\u53D1\u5E03")),F.default.createElement("dd",null,N,F.default.createElement("small",null,n("\u6761"))))),F.default.createElement("span",{className:"md-grow"}),F.default.createElement(le,{icon:"chevL",label:n("\u4E0A\u4E2A\u6708"),onClick:()=>o(new Date(l,d-1,1))}),F.default.createElement("button",{type:"button",className:"md-pill is-small",onClick:()=>o(new Date(new Date().getFullYear(),new Date().getMonth(),1))},n("\u4ECA\u5929")),F.default.createElement(le,{icon:"chevR",label:n("\u4E0B\u4E2A\u6708"),onClick:()=>o(new Date(l,d+1,1))})),F.default.createElement("div",{className:"md-cal-weeks"},Ga.map(u=>F.default.createElement("span",{key:u},n(u)))),F.default.createElement("div",{className:"md-cal-grid",role:"grid",style:{"--rows":h.length/7}},h.map(u=>{let b=$e(u),I=p.get(b)??[],z=s.get(b),D=b===g;return F.default.createElement("div",{key:b,role:"gridcell",className:`md-cal-cell ${u.getMonth()!==d?"is-outside":""} ${D?"is-today":""} ${a===b?"is-over":""}`,onDragOver:$=>{$.preventDefault(),r(b)},onDragLeave:$=>{$.currentTarget.contains($.relatedTarget)||r(J=>J===b?null:J)},onDrop:$=>{$.preventDefault(),r(null);let J=$.dataTransfer.getData(Xn),v=e.find(U=>U.id===J);v&&t(v,u)}},F.default.createElement("div",{className:"md-cal-cell-top"},F.default.createElement("span",{className:"md-cal-date"},u.getDate()),z?.length||D?F.default.createElement("div",{className:"md-cal-stamp"},F.default.createElement(qo,{list:z,today:D,label:n("{date}\u7684\u7075\u611F",{date:at(u)}),onOpen:()=>Le(z[0].id)})):null),F.default.createElement("div",{className:"md-cal-posts"},I.slice(0,2).map($=>F.default.createElement(Ka,{key:$.id,item:$,onArrange:t})),I.length>2?F.default.createElement("span",{className:"md-cal-more"},n("\u8FD8\u6709 {n} \u6761",{n:I.length-2})):null))})))}function Xa({item:e,onArrange:t}){let i=Ue(e),o=Be(i);return F.default.createElement("button",{type:"button",draggable:!0,className:"md-tray-card",onDragStart:a=>Yn(a,e.id),onClick:()=>t(e,new Date)},F.default.createElement("span",{className:`md-tray-cover ${o?"":"is-type"}`},o?F.default.createElement("img",{src:o,alt:"",loading:"lazy",draggable:!1}):F.default.createElement("b",null,e.production?.coverText??i.title)),F.default.createElement("span",{className:"md-tray-title"},i.title,e.publicationDraft?` \xB7 ${e.taskPlatform==="douyin"?"\u6296\u97F3":"\u5C0F\u7EA2\u4E66"}\u8349\u7A3F`:""))}function Ya({items:e,data:t,onArrange:i,onUnschedule:o}){let[a,r]=F.default.useState(!1),l=e.filter(p=>p.scheduledAt&&p.status!=="published"&&new Date(p.scheduledAt)>=new Date).sort((p,g)=>Date.parse(p.scheduledAt)-Date.parse(g.scheduledAt))[0],d=e.filter(p=>!p.scheduledAt&&!p.parentId&&!p.publicationAttached&&p.status!=="published"),m=d.filter(p=>p.publicationDraft||p.production?.status==="done").sort((p,g)=>Date.parse(g.production?.finishedAt??g.createdAt??0)-Date.parse(p.production?.finishedAt??p.createdAt??0)),c=d.filter(p=>!p.publicationDraft&&p.production?.status!=="done"),h=t?.tasks?.filter(p=>["failed","unknown","preparing","publishing"].includes(p.status))||[];return F.default.createElement("aside",{className:"md-rail-col"},l?F.default.createElement("button",{type:"button",className:"md-next",onClick:()=>i(l,new Date(l.scheduledAt))},F.default.createElement("span",{className:"md-next-top"},F.default.createElement("span",null,n("\u4E0B\u4E00\u6761")),F.default.createElement("span",null,Bt(l.scheduledAt))),F.default.createElement("b",null,Ut(l.scheduledAt)),F.default.createElement("p",null,Ue(l).title),F.default.createElement("span",{className:"md-next-foot"},l.platform?`${n(l.platform)} \xB7 `:"",n(wt[l.status])," \xB7 ",at(l.scheduledAt))):null,F.default.createElement("section",{className:`md-tile md-tray ${a?"is-over":""}`,"aria-label":n("\u5F85\u6392\u671F"),onDragOver:p=>{p.preventDefault(),r(!0)},onDragLeave:p=>{p.currentTarget.contains(p.relatedTarget)||r(!1)},onDrop:p=>{p.preventDefault(),r(!1);let g=p.dataTransfer.getData(Xn),x=e.find(S=>S.id===g);x?.publication?o(x):x?.scheduledAt&&he([{op:"schedule_item",id:g,scheduledAt:null}],{label:n("\u53D6\u6D88\u6392\u671F")})}},F.default.createElement("header",{className:"md-tile-head"},F.default.createElement("h2",null,n("\u5F85\u6392\u671F")),F.default.createElement("span",{className:"md-tile-meta"},n("\u62D6\u5230\u65E5\u5386\u4E0A"))),F.default.createElement("div",{className:"md-tray-scroll"},h.length?F.default.createElement("button",{type:"button",className:"md-link-btn",onClick:()=>B({view:"content"})},n("{n} \u4E2A\u53D1\u5E03\u4EFB\u52A1\u9700\u5904\u7406",{n:h.length})):null,m.length?F.default.createElement(F.default.Fragment,null,F.default.createElement("h3",null,n("\u5DF2\u6210\u7A3F")," ",F.default.createElement("span",null,m.length)),F.default.createElement("div",{className:"md-tray-grid"},m.map(p=>F.default.createElement(Xa,{key:p.id,item:p,onArrange:i})))):null,F.default.createElement("h3",null,Ie()==="en"?n("\u7075\u611F\uFF08\u5BFC\u822A\uFF09"):"\u7075\u611F"," ",F.default.createElement("span",null,c.length)),!m.length&&!c.length?F.default.createElement("p",{className:"md-tray-empty"},n("\u8BB0\u4E0B\u7075\u611F\u6216\u505A\u597D\u7A3F\u5B50\u540E\uFF0C\u4ECE\u8FD9\u91CC\u62D6\u5230\u65E5\u5386\u4E0A\u3002")):null,F.default.createElement("div",{className:"md-tray-list"},c.map(p=>F.default.createElement("button",{type:"button",key:p.id,draggable:!0,className:"md-tray-item",onDragStart:g=>Yn(g,p.id),onClick:()=>i(p,new Date)},F.default.createElement(Uo,{item:p}),F.default.createElement("span",null,p.title)))))))}function Qa({publishing:e,items:t}){let i=un(e),o=i.tasks.filter(l=>l.status==="scheduled"&&l.scheduledAt||["published","unknown","preparing","publishing"].includes(l.status)&&(l.publishedAt||l.submittedAt||l.updatedAt)).map(l=>{let d=t.find(m=>m.id===l.deskItemId);return{...d||{kind:l.kind||"image"},title:l.title||"\u65E0\u6807\u9898",production:null,id:`publication:${l.platform}:${l.id}`,taskId:l.id,taskPlatform:l.platform,taskState:l.status,accountId:l.accountId,sourceItemId:d?.id,publication:!0,scheduledAt:l.status==="scheduled"?l.scheduledAt:l.publishedAt||l.submittedAt||l.updatedAt,platform:l.platform==="douyin"?"\u6296\u97F3":"\u5C0F\u7EA2\u4E66",status:l.status==="published"?"published":"ready",parentId:null}}),a=i.tasks.filter(l=>["draft","failed",""].includes(l.status||"draft")&&!t.some(d=>d.id===l.deskItemId)).map(l=>({id:`publication:${l.platform}:${l.id}`,taskId:l.id,taskPlatform:l.platform,accountId:l.accountId,publicationDraft:!0,title:l.title||"\u65E0\u6807\u9898\u8349\u7A3F",kind:l.kind||"image",status:"draft",createdAt:l.updatedAt})),r=new Set(o.filter(l=>l.status!=="published"||t.find(d=>d.id===l.sourceItemId)?.status==="published").map(l=>l.sourceItemId).filter(Boolean)),s=t.map(l=>r.has(l.id)?{...l,scheduledAt:null,publicationAttached:!0}:l.status==="published"&&!l.scheduledAt&&l.publishedAt?{...l,scheduledAt:l.publishedAt}:l);return F.default.createElement(Bo,{items:[...s,...o,...a],sourceItems:t,publishing:e,data:i})}function Bo({items:e,sourceItems:t,publishing:i,data:o}){let[a,r]=F.default.useState(null),s=(d,m)=>r({item:d,date:m}),l=d=>ko(d,i,t);return F.default.createElement("div",{className:"md-board-page"},F.default.createElement("div",{className:"md-schedule"},F.default.createElement(Ja,{items:e,onArrange:s}),F.default.createElement(Ya,{items:e,data:o,onArrange:s,onUnschedule:l})),a?F.default.createElement(wo,{key:`${a.item.id}:${a.date.toISOString()}`,item:a.item,date:a.date,publishing:i,data:o,onClose:()=>r(null),onCancelled:l}):null)}function Vo({publishing:e}){_e();let t=Q(i=>i.state.items);return e?F.default.createElement(Qa,{publishing:e,items:t}):F.default.createElement(Bo,{items:t,sourceItems:t})}var ge=Ce(require("react"),1);var Za=[{value:"auto",label:()=>n("\u8DDF\u968F DeepSeek Harness")},{value:"zh",label:()=>"\u4E2D\u6587"},{value:"en",label:()=>"English"}];function Ho({DefaultModels:e,active:t}){_e();let i=Q(c=>c.settings),[o,a]=ge.default.useState(null),[r,s]=ge.default.useState(null),[l,d]=ge.default.useState(!1);if(ge.default.useEffect(()=>{i&&a(c=>c??Fo(i))},[i]),ge.default.useEffect(()=>{if(!t||!e)return;let c=!0;return d(!0),Zt().then(h=>{c&&s(h)}).catch(()=>{c&&s(null)}).finally(()=>{c&&d(!1)}),()=>{c=!1}},[t,e]),!o)return null;let m=(c,h)=>a(p=>({...p,[c]:h}));return ge.default.createElement("section",{className:"md-workbench-settings"},ge.default.createElement("h2",null,n("\u5DE5\u4F5C\u53F0\u8BBE\u7F6E")),ge.default.createElement("form",{className:"md-form",onSubmit:async c=>{c.preventDefault(),await Di({...o,imageCount:Number(o.imageCount),shotCount:Number(o.shotCount)})}},ge.default.createElement("div",{className:"md-field"},ge.default.createElement("span",null,n("\u8BED\u8A00")),ge.default.createElement("div",{className:"md-presets",role:"radiogroup","aria-label":n("\u8BED\u8A00")},Za.map(c=>ge.default.createElement("button",{type:"button",key:c.value,role:"radio","aria-checked":o.language===c.value,className:o.language===c.value?"is-on":"",onClick:()=>m("language",c.value)},c.label())))),ge.default.createElement("label",{className:"md-field"},ge.default.createElement("span",null,n("\u6210\u7A3F\u4FDD\u5B58\u5230")),ge.default.createElement("input",{value:o.exportDir,onChange:c=>m("exportDir",c.target.value),placeholder:i.defaultExportDir})),e?ge.default.createElement(e,{translate:n,value:o.modelDefaults,onChange:(c,h)=>a(p=>({...p,modelDefaults:{...p.modelDefaults,[c]:h}})),catalog:r,loading:l}):null,ge.default.createElement("div",{className:"md-field-row"},ge.default.createElement("label",{className:"md-field"},ge.default.createElement("span",null,n("\u914D\u56FE\u6570\u91CF")),ge.default.createElement("input",{type:"number",min:"0",max:"4",value:o.imageCount,onChange:c=>m("imageCount",c.target.value)})),ge.default.createElement("label",{className:"md-field"},ge.default.createElement("span",null,n("\u5206\u955C\u6570\u91CF")),ge.default.createElement("select",{value:o.shotCountMode,onChange:c=>m("shotCountMode",c.target.value)},ge.default.createElement("option",{value:"auto"},n("\u6839\u636E\u5185\u5BB9\u81EA\u52A8\u51B3\u5B9A")),ge.default.createElement("option",{value:"fixed"},n("\u6307\u5B9A\u6570\u91CF"))))),o.shotCountMode==="fixed"?ge.default.createElement("label",{className:"md-field"},ge.default.createElement("span",null,n("\u5206\u955C\u683C\u6570")),ge.default.createElement("input",{type:"number",min:"0",max:"60",required:!0,value:o.shotCount,onChange:c=>m("shotCount",c.target.value)})):null,ge.default.createElement("div",{className:"md-form-foot"},ge.default.createElement("span",{style:{flex:1}}),ge.default.createElement("button",{type:"button",className:"md-btn",onClick:()=>a(Fo(i))},n("\u53D6\u6D88")),ge.default.createElement("button",{type:"submit",className:"md-btn is-primary"},n("\u4FDD\u5B58")))))}function Fo(e){return{language:e.language??"auto",exportDir:e.exportDir??"",imageCount:e.imageCount,shotCount:e.shotCount,shotCountMode:e.shotCountMode??"auto",modelDefaults:{text:null,image:"",video:"",audio:"",...e.modelDefaults}}}var Wt=Ce(require("react"),1),Wo="deepoperation.studio.chatWidth",Gt=250,Qn=e=>Math.max(Gt,e.clientWidth-250);function Go(){let e=Wt.default.useRef(null),t=Wt.default.useRef(null);Wt.default.useLayoutEffect(()=>{let a=e.current,r=a.closest(".md-workspace-split"),s;try{s=Number(localStorage.getItem(Wo))}catch{}s>=Gt&&r.style.setProperty("--md-chat-width",s+"px");let l=()=>{a.setAttribute("aria-valuemax",String(Qn(r))),a.setAttribute("aria-valuenow",String(Math.round(a.parentElement.getBoundingClientRect().width)))},d=new ResizeObserver(l);return d.observe(r),d.observe(a.parentElement),()=>{d.disconnect(),r.classList.remove("is-resizing-chat")}},[]);function i(a,r,s){let l=Math.round(Math.min(Qn(a),Math.max(Gt,r)));if(a.style.setProperty("--md-chat-width",l+"px"),s)try{localStorage.setItem(Wo,String(l))}catch{}}function o(a,r){let s=t.current;s?.id===a.pointerId&&(t.current=null,r?s.split.style.setProperty("--md-chat-width",s.previous):i(s.split,s.width+s.start-a.clientX,!0),s.split.classList.remove("is-resizing-chat"),a.currentTarget.hasPointerCapture(a.pointerId)&&a.currentTarget.releasePointerCapture(a.pointerId))}return Wt.default.createElement("div",{ref:e,role:"separator",tabIndex:0,"aria-label":"\u8C03\u6574\u521B\u4F5C\u5BF9\u8BDD\u5BBD\u5EA6","aria-orientation":"vertical","aria-valuemin":Gt,className:"md-chat-divider",onPointerDown:a=>{if(!a.isPrimary||a.button!==0)return;let r=a.currentTarget,s=r.closest(".md-workspace-split");r.setPointerCapture(a.pointerId),t.current={id:a.pointerId,start:a.clientX,width:r.parentElement.getBoundingClientRect().width,split:s,previous:s.style.getPropertyValue("--md-chat-width")},s.classList.add("is-resizing-chat"),a.preventDefault()},onPointerMove:a=>{let r=t.current;r?.id===a.pointerId&&i(r.split,r.width+r.start-a.clientX,!1)},onPointerUp:a=>o(a,!1),onPointerCancel:a=>o(a,!0),onLostPointerCapture:a=>o(a,!0),onKeyDown:a=>{let r=a.currentTarget,s=r.closest(".md-workspace-split"),l=r.parentElement.getBoundingClientRect().width,d={ArrowLeft:l+24,ArrowRight:l-24,Home:Gt,End:Qn(s)};Object.hasOwn(d,a.key)&&(a.preventDefault(),i(s,d[a.key],!0))}})}var f=Ce(require("react"),1);function Ko(e){let t=e.production;return[...t?.cover?[{...t.cover,target:"cover",title:"\u5C01\u9762"}]:[],...(t?.images||[]).map((i,o)=>({...i,target:"image:"+o,title:i.caption||`\u914D\u56FE ${o+1}`})),...(t?.shots||[]).map((i,o)=>({...i,target:"shot:"+o,title:`\u7B2C ${o+1} \u955C\u753B\u7A3F`}))]}function vn(e){let t;try{t=new URL(e).pathname}catch{return"link"}return/\.(?:jpe?g|png|webp|gif)$/i.test(t)?"image":/\.(?:mp4|webm|mov|m4v)$/i.test(t)?"video":/\.(?:mp3|wav|m4a|aac|ogg|flac|opus|pcm)$/i.test(t)?"audio":"link"}function Zn(e){let t=[],i=new Set;function o(a,r){!a||!["image","video","audio"].includes(a.kind)||!a.src||i.has(a.src)||(i.add(a.src),t.push({...a,section:r}))}o({...e.media,kind:["video","audio"].includes(e.kind)?e.kind:"image",title:e.title},"references"),o({kind:vn(e.url),src:e.url,title:"\u539F\u59CB\u7D20\u6750"},"references");for(let a of[...e.materials||[],...e.creativeReferences||[]])o(a?.kind==="link"?{...a,kind:vn(a.src)}:a,"references");for(let a of e.workflowRuns||[])for(let r of a.outputs||[])o(r,"artwork");for(let a of Ko(e))o({...a,kind:"image"},"artwork");return t}function Jo(e,t){let i=e.videoProject||{},o="desk-"+e.id+"-",a=[],r={},s=(u,b,I)=>{let z=u.native||o+u.key;return a.push({...u,id:z,x:b,y:I}),z},l=[],d=[...e.materials||[],...e.creativeReferences||[]];e.url&&vn(e.url)==="link"&&!d.some(u=>u.src===e.url)&&d.unshift({kind:"link",src:e.url,title:i.referenceSummary?.title||"\u539F\u59CB\u94FE\u63A5"});let m=[],c=0;for(let u of Zn(e)){let b=(t.imageNodes||{})[u.src]||t.materialVideoNodes?.[u.src]||t.audioNodes?.[u.src],I={legacy:{x:0,y:380+c++*300},key:"asset-"+(u.id||u.src),native:b,title:u.title||"\u7D20\u6750",kind:u.kind,body:u.visual||u.caption||u.prompt||(b?"":u.src),action:u.target?"art:"+u.target:"materials"};u.section==="references"?l.push(I):m.push(I),r["asset:"+u.src]=b||o+I.key}for(let u of d.filter(b=>!["video","image","audio"].includes(b.kind)&&(b.kind!=="link"||vn(b.src)==="link"))){let b="reference-"+(u.kind==="text"&&u.src||u.id||u.src||u.title);l.some(I=>I.key===b)||l.push({key:b,title:u.title||"\u53C2\u8003\u8D44\u6599",kind:"document",body:u.text||(u.kind==="text"&&u.src?"\u4EC5\u539F\u4EF6\uFF0C\u65E0\u53EF\u63D0\u53D6\u6587\u5B57":u.src)||"",href:u.kind==="link"?u.src:"",action:"materials",materialTarget:u.kind==="text"&&u.src?"material:"+u.src:void 0})}for(let u of Ko(e).filter(b=>!b.src))m.push({key:"art-"+u.target,title:u.title,kind:"image",prompt:u.prompt||u.visual||u.caption,voice:u.voice,meta:{running:"\u6B63\u5728\u751F\u56FE",pending:"\u7B49\u5F85\u751F\u56FE",failed:"\u751F\u56FE\u5931\u8D25"}[u.status]||"\u5F85\u751F\u56FE",action:"art:"+u.target});let h=[{key:"brief",legacy:{x:0,y:0},native:t.textNode,title:"\u521B\u4F5C\u7B80\u62A5",kind:"document",body:e.body,action:"materials"}],p=e.drafts?.script?.text,g=e.production?.article;p&&h.push({key:"script",title:"\u89C6\u9891\u811A\u672C",kind:"document",body:p,action:"script"}),e.drafts?.article?.text&&h.push({key:"articleDraft",title:"\u6587\u7AE0\u8349\u7A3F",kind:"document",body:e.drafts.article.text,action:"articleDraft"}),(g||e.production?.status==="running")&&h.push({key:"article",title:e.production.format==="post"?"\u56FE\u6587\u7A3F":"\u521B\u4F5C\u7A3F\u4EF6",kind:"document",body:g||"\u6B63\u5728\u64B0\u5199\u2026",action:"article"}),i.characters&&h.push({key:"characters",title:"\u89D2\u8272\u8BBE\u5B9A",kind:"document",body:i.characters,action:"characters"});let x=0;for(let u of[l,h,m])u.forEach((b,I)=>{let z=s(b,-1e3+I%2*450,x+Math.floor(I/2)*360);u===l&&(r.materials||=z),b.materialTarget&&(r[b.materialTarget]=z),u===h&&(r.documents||=z),b.action!=="materials"&&(r[b.action]=z)}),x+=Math.ceil(u.length/2)*360+(u.length?60:0);let S=[],N={};return(i.shots||[]).forEach((u,b)=>{let I=a.length,z=`\u7B2C ${b+1} \u955C`,D="shot:"+b,$=Math.floor(b/6)%2*1520,J=(Math.floor(b/12)*6+b%6)*400,v=[[u.shot,u.seconds&&u.seconds+" \u79D2"].filter(Boolean).join(" \xB7 "),u.visual||u.prompt,u.voice&&"\u53E3\u64AD\uFF1A"+u.voice,u.referenceRange&&`\u539F\u7247 ${u.referenceRange.from}\u2013${u.referenceRange.to} \u79D2`].filter(Boolean).join(`

`);r[D]=s({key:"shot-doc-"+b,title:z+" \xB7 \u5206\u955C\u6587\u6863",kind:"document",body:v,action:D},$,J);let U=t.shots?.[b];U&&(r["shot-video:"+b]=U,s({key:"shot-image-"+b,source:U,title:z+" \xB7 \u5206\u955C\u56FE",kind:"image",prompt:u.visual||u.prompt},$+350,J),s({native:U,legacy:{x:440,y:b*380},title:z+" \xB7 \u89C6\u9891",kind:"video",ratio:i.ratio,seconds:u.seconds},$+810,J));let E=t.videoNodes?.[b];if(E&&U&&E!==U&&(N[E]=U,r[E]=U),i.storyboardGrouping&&U){let T=a.slice(I).map(y=>y.id);i.storyboardGrouping==="together"&&S.length?S[0].members.push(...T):S.push({label:i.storyboardGrouping==="together"?"\u5206\u955C":z,members:T})}}),r.materials||=r.documents,r.draft=r.script||r.article||r.documents,r.article||=r.documents,r.script||=r.documents,r.video=r["shot:0"]||r.documents,{directory:t.directory,canvasId:t.canvasId,itemId:e.id,cards:a,targets:r,groups:S,legacyVideoOutputs:N}}function pt(e,t){let i=e.production,o=e.videoProject,a=(m,c,h)=>({key:m,label:c,limit:h});if(t==="characters"&&o)return{owner:o,fields:[a("characters","\u89D2\u8272\u8BBE\u5B9A",1200)]};if(t==="article"&&i)return{owner:i,fields:[a("article",i.format==="post"?"\u56FE\u6587\u7A3F":"\u521B\u4F5C\u7A3F\u4EF6",2e5)],locked:i.status==="running"};let r=t==="script"?e.drafts?.script:t==="articleDraft"?e.drafts?.article:null;if(r)return{owner:r,fields:[a("text",t==="script"?"\u89C6\u9891\u811A\u672C":"\u6587\u7AE0\u8349\u7A3F",2e5)]};let s=/^art:(cover|image:(\d+)|shot:(\d+))$/.exec(t);if(!s||!i)return null;let l=s[2]!=null?i.images?.[Number(s[2])]:s[3]!=null?i.shots?.[Number(s[3])]:i.cover;if(!l)return null;let d=[];return s[2]!=null&&d.push(a("caption","\u56FE\u6CE8",100)),s[3]!=null&&d.push(a("visual","\u753B\u9762",1200),a("voice","\u53E3\u64AD",1200)),d.push(a("prompt","\u751F\u56FE\u63D0\u793A\u8BCD",1200)),{owner:l,fields:d,assetTarget:s[1],locked:i.status==="running"||["running","pending"].includes(l.status)}}var K=Ce(require("react"),1);function Xo(e,t){let i=e.rates,o=null;if(e.kind==="minimax_h3"){let a=/^(\d+p)/i.exec(t.resolution||e.fields.resolution?.default);i=i?.find(s=>a&&s.resolution===a[1].toLowerCase());let r=Object.hasOwn(e.fields,"audio_duration")?"audio_duration":"duration";if(o=t[r]??e.fields[r]?.default,!Number.isSafeInteger(o)||o<=0)throw new Error("\u6B64\u5DE5\u4F5C\u6D41\u7F3A\u5C11\u6709\u6548\u7684\u8BA1\u8D39\u65F6\u957F\u3002")}if(!i||!Number.isSafeInteger(i.price))throw new Error("\u6B64\u5DE5\u4F5C\u6D41\u6CA1\u6709\u516C\u5E03\u6240\u9009\u89C4\u683C\u7684\u5355\u4EF7\u3002");return{kind:e.kind,peak:i.price,offPeak:i.off_peak_price??i.price,minimum:i.minimum_price??0,seconds:o}}var Ra={prompt:"\u63D0\u793A\u8BCD",prompt_text:"\u53F0\u8BCD",duration:"\u65F6\u957F\uFF08\u79D2\uFF09",audio_duration:"\u97F3\u9891\u65F6\u957F\uFF08\u79D2\uFF09",resolution:"\u5206\u8FA8\u7387",seed:"\u968F\u673A\u79CD\u5B50",prompt_simple:"\u97F3\u8272\u53C2\u8003\u97F3\u9891",emo_ref_audio:"\u60C5\u7EEA\u53C2\u8003\u97F3\u9891",first_frame:"\u9996\u5E27",last_frame:"\u5C3E\u5E27",ref_image:"\u53C2\u8003\u56FE\u7247",ref_video:"\u53C2\u8003\u89C6\u9891"},es={submitting:"\u6B63\u5728\u63D0\u4EA4",queued:"\u5DF2\u6392\u961F",running:"\u751F\u6210\u4E2D",completed:"\u5DF2\u4FDD\u5B58\u5230\u9879\u76EE",unknown:"\u63D0\u4EA4\u7ED3\u679C\u5F85\u6838\u5BF9",failed:"\u5931\u8D25"},Zo=["image","video","audio"],Yo={image:"\u56FE\u7247",video:"\u89C6\u9891",audio:"\u97F3\u9891"},Qo={png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp",mp4:"video/mp4",webm:"video/webm",wav:"audio/wav",flac:"audio/flac",mp3:"audio/mpeg"};function ts({id:e,title:t,rule:i,value:o,change:a,lock:r,busy:s}){let[l,d]=K.default.useState(""),[m,c]=K.default.useState(null),[h,p]=K.default.useState(""),[g,x]=K.default.useState(""),[S,N]=K.default.useState(!1),[w,u]=K.default.useReducer(v=>v+1,0),b=K.default.useRef(null),I=i.accept_types?.length?i.accept_types:Object.values(Qo).filter(v=>v.startsWith(i.type+"/"));K.default.useEffect(()=>{if(l!=="canvas")return;let v=!0;return c(null),x(""),te("workflows/materials?id="+encodeURIComponent(e)).then(U=>{v&&c(U.materials)}).catch(U=>{v&&x(U.message)}),()=>{v=!1}},[l,e,w]);function z(v){a({materialId:v.id,title:v.title}),d(""),x("")}async function D(){if(r(!0)){x("");try{let{materials:v}=await te("workflows/selection?id="+encodeURIComponent(e)),U=v.filter(E=>E.kind===i.type&&I.includes(E.mime));if(U.length!==1)throw new Error("\u8BF7\u5728\u753B\u5E03\u4E0A\u9009\u4E2D\u4E00\u4E2A\u5DF2\u6709\u8F93\u51FA\u7684"+Yo[i.type]+"\u8282\u70B9\u3002");z(U[0])}catch(v){x(v.message)}finally{r(!1)}}}async function $(v){if(!(!v||!r(!0))){N(!0),x("");try{let U=Qo[v.name.split(".").pop().toLowerCase()]||Tn(v);if(!I.includes(U))throw new Error("\u8BF7\u9009\u62E9 "+I.map(k=>k.split("/")[1]).join("\u3001")+" \u6587\u4EF6\u3002");if(!v.size||v.size>100*1024*1024)throw new Error("\u8BF7\u9009\u62E9 100 MB \u4EE5\u5185\u7684\u975E\u7A7A\u6587\u4EF6\u3002");let E=new URLSearchParams({id:e,name:v.name}),T=await fetch("media-desk/workflows/upload?"+E,{method:"POST",headers:{"content-type":U},body:v}),y=await T.json();if(!T.ok)throw new Error(y.error||"\u4E0A\u4F20\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002");z(y)}catch(U){x(U.message)}finally{N(!1),r(!1)}}}let J=m?.filter(v=>v.kind===i.type&&(!v.mime||I.includes(v.mime))&&(v.title+(v.canvas||"")).toLowerCase().includes(h.toLowerCase()));return K.default.createElement("fieldset",{className:"md-workflow-media",disabled:s&&!S},K.default.createElement("legend",null,t,i.required&&" *"),o&&K.default.createElement("div",{className:"md-workflow-picked"},K.default.createElement("span",null,o.title||o),K.default.createElement("button",{type:"button",disabled:s,"aria-label":"\u79FB\u9664"+t,onClick:()=>{a(""),d("")}},"\xD7")),K.default.createElement("div",{className:"md-workflow-actions"},K.default.createElement("button",{type:"button",disabled:s,onClick:()=>b.current.click()},S?"\u6B63\u5728\u4E0A\u4F20\u2026":"\u4E0A\u4F20\u6587\u4EF6"),K.default.createElement("button",{type:"button",disabled:s,"aria-expanded":l==="canvas",onClick:()=>{p(""),d(l==="canvas"?"":"canvas")}},"\u4ECE\u753B\u5E03\u9009"),K.default.createElement("button",{type:"button",disabled:s,"aria-expanded":l==="link",onClick:()=>d(l==="link"?"":"link")},"\u94FE\u63A5"),K.default.createElement("input",{hidden:!0,ref:b,type:"file","aria-label":"\u4E0A\u4F20"+t,accept:I.join(","),onChange:v=>{let U=v.target.files[0];v.target.value="",$(U)}})),l==="link"&&K.default.createElement("input",{"aria-label":t+"\u94FE\u63A5",type:"url",placeholder:"https://",pattern:"https://.*",value:typeof o=="string"?o:"",onChange:v=>a(v.target.value)}),l==="canvas"&&K.default.createElement("div",{className:"md-workflow-choices"},K.default.createElement("button",{type:"button",disabled:s,onClick:D},"\u4F7F\u7528\u5F53\u524D\u9009\u4E2D\u8282\u70B9"),K.default.createElement("input",{type:"search","aria-label":"\u641C\u7D22"+t,placeholder:"\u641C\u7D22"+Yo[i.type],value:h,onChange:v=>p(v.target.value)}),J?.map(v=>K.default.createElement("button",{type:"button",key:v.id,onClick:()=>z(v)},v.title,K.default.createElement("small",null,v.canvas||"\u9879\u76EE\u7D20\u6750"))),!g&&!J?.length&&K.default.createElement("small",{role:"status"},m?"\u6CA1\u6709\u5339\u914D\u7684\u7D20\u6750":"\u6B63\u5728\u8BFB\u53D6\u753B\u5E03\u2026")),g&&K.default.createElement("small",{role:"alert"},g," ",l==="canvas"&&K.default.createElement("button",{type:"button",onClick:u},"\u91CD\u8BD5")))}function ns({name:e,rule:t,value:i,change:o,...a}){let r={value:i??"",required:t.required&&t.default===void 0,onChange:m=>o(m.target.value),maxLength:t.max_length},s;t.type==="enum"?s=K.default.createElement("select",{...r},K.default.createElement("option",{value:""},"\u8BF7\u9009\u62E9"),t.options.map(m=>K.default.createElement("option",{key:m,value:m},m))):t.type==="boolean"?s=K.default.createElement("input",{type:"checkbox",checked:i===!0,onChange:m=>o(m.target.checked)}):t.type==="prompt"||t.type==="string"?s=K.default.createElement("textarea",{...r,rows:3}):s=K.default.createElement("input",{...r,type:"number",step:t.type==="integer"?1:"any",min:t.min,max:t.max});let l=/^(?:ref_)?(image|audio|video)_(\d+)$/.exec(e),d=l?{image:"\u53C2\u8003\u56FE",audio:"\u53C2\u8003\u97F3\u9891",video:"\u53C2\u8003\u89C6\u9891"}[l[1]]+" "+(Number(l[2])+1):Ra[e]||e;return Zo.includes(t.type)?K.default.createElement(ts,{...a,title:d,rule:t,value:i,change:o}):K.default.createElement("label",null,d,r.required&&" *",s)}function is({spec:e,values:t}){try{let i=Object.fromEntries(Object.entries(t).filter(([,r])=>r!=="").map(([r,s])=>[r,["integer","number"].includes(e.fields[r]?.type)?Number(s):s])),o=Xo(e,i),a=[...new Set([o.offPeak,o.peak])].sort((r,s)=>r-s).map(r=>"\xA5"+(Math.max(o.minimum,r*(o.seconds||1))/1e3).toFixed(3));return o.seconds?K.default.createElement("small",null,"\u672C\u6B21\u9884\u8BA1 ",a.join(" \u2013 "),a.length>1&&"\uFF08\u968F\u5CF0\u8C37\u65F6\u6BB5\u53D8\u5316\uFF09"):K.default.createElement("small",null,"\u6309\u6210\u54C1\u65F6\u957F\u8BA1\u8D39\uFF0C\u6BCF\u79D2 \xA5",(o.offPeak/1e3).toFixed(3),o.peak!==o.offPeak&&" \u2013 \xA5"+(o.peak/1e3).toFixed(3),o.minimum>0&&"\uFF0C\u6700\u4F4E \xA5"+(o.minimum/1e3).toFixed(3))}catch{return K.default.createElement("small",null,"\u8BF7\u68C0\u67E5\u8BA1\u8D39\u89C4\u683C\u548C\u65F6\u957F\u3002")}}function Ro({id:e,onResult:t}){let[i,o]=K.default.useState(null),[a,r]=K.default.useState(""),[s,l]=K.default.useState(""),[d,m]=K.default.useState(null),[c,h]=K.default.useState({}),[p,g]=K.default.useState([]),[x,S]=K.default.useState(""),[N,w]=K.default.useReducer(k=>k+1,0),[u,b]=K.default.useState(!1),[I,z]=K.default.useState(!1),D=K.default.useRef(!1);function $(k){return k&&(J.current||D.current)?!1:(D.current=k,z(k),!0)}let J=K.default.useRef(!1),v=K.default.useRef(null),U=K.default.useRef(null);K.default.useEffect(()=>{let k=!0;return S(""),te("workflows/catalog").then(_=>{k&&o(_)}).catch(_=>{k&&S(_.message)}),()=>{k=!1}},[e,N]),K.default.useEffect(()=>{let k=!0;return m(null),s&&te("workflows/detail?workflowId="+encodeURIComponent(s)).then(_=>{k&&(m(_),h(G=>Object.keys(G).length?G:Object.fromEntries(Object.entries(_.fields).filter(([,ee])=>ee.default!=null).map(([ee,me])=>[ee,me.default]))))}).catch(_=>{k&&S(_.message)}),()=>{k=!1}},[s,N]),K.default.useEffect(()=>{let k=!0,_;async function G(){try{let{runs:ee}=await te("workflows/runs?id="+encodeURIComponent(e));if(!k)return;g(ee.slice().reverse());let me=ee.filter(L=>L.status==="completed").length;if(U.current!==null&&me>U.current){let{state:L}=await te("state");k&&B({state:L})}U.current=me}catch(ee){k&&S(ee.message)}k&&(_=setTimeout(G,5e3))}return G(),()=>{k=!1,clearTimeout(_)}},[e,N]);function E(k){v.current=null,h({}),S(""),l(k)}async function T(k){if(k.preventDefault(),J.current||D.current||!d)return;J.current=!0,b(!0),S("");let _="deepOperation-workflow:"+d.accountId+":"+e;try{let G={};for(let[ne,A]of Object.entries(c)){if(A==="")continue;let Y=d.fields[ne].type;G[ne]=["integer","number"].includes(Y)?Number(A):Y==="enum"?d.fields[ne].options.find(ue=>String(ue)===String(A)):A}for(let[ne,A]of Object.entries(d.fields))if(Zo.includes(A.type)){if(A.required&&!G[ne])throw new Error("\u8BF7\u9009\u62E9\u5FC5\u586B\u7D20\u6750 "+ne);G[ne]?.materialId&&(G[ne]={materialId:G[ne].materialId})}let ee=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(JSON.stringify([s,Object.entries(G).sort(([ne],[A])=>ne.localeCompare(A))]))),me=Array.from(new Uint8Array(ee),ne=>ne.toString(16).padStart(2,"0")).join(""),L;try{L=JSON.parse(sessionStorage.getItem(_))}catch{}v.current=L?.signature===me?L.requestId:v.current||crypto.randomUUID();try{sessionStorage.setItem(_,JSON.stringify({signature:me,requestId:v.current}))}catch{}let{run:Z}=await te("workflows/start",{id:e,expectedAccountId:d.accountId,requestId:v.current,workflowId:s,inputs:G});try{sessionStorage.removeItem(_)}catch{}g(ne=>[Z,...ne.filter(A=>A.requestId!==Z.requestId)]),Z.status==="failed"?(S(Z.error),v.current=null):E("")}catch(G){S(G.message)}finally{J.current=!1,b(!1)}}let y=(i?.rows||[]).filter(k=>(k.name+k.id).toLowerCase().includes(a.toLowerCase()));return K.default.createElement("div",{className:"md-workflow"},x&&K.default.createElement("p",{role:"alert"},x," ",K.default.createElement("button",{type:"button",className:"md-btn is-small",onClick:w},"\u5237\u65B0")),i?.reason&&K.default.createElement("p",{role:"status"},i.reason),s?K.default.createElement("form",{onSubmit:T},K.default.createElement("button",{type:"button",className:"md-btn is-small",disabled:u||I,onClick:()=>E("")},"\u8FD4\u56DE\u5DE5\u4F5C\u6D41\u5217\u8868"),d?K.default.createElement(K.default.Fragment,null,K.default.createElement("strong",null,d.name),Object.entries(d.fields).map(([k,_])=>K.default.createElement(ns,{key:k,id:e,lock:$,busy:u||I,name:k,rule:_,value:c[k],change:G=>{h(ee=>({...ee,[k]:G})),v.current=null}})),K.default.createElement(is,{spec:d,values:c}),K.default.createElement("button",{type:"submit",className:"md-btn is-primary",disabled:u||I},u?"\u6B63\u5728\u63D0\u4EA4\u2026":"\u8FD0\u884C\u5DE5\u4F5C\u6D41")):!x&&K.default.createElement("p",{role:"status"},"\u6B63\u5728\u8BFB\u53D6\u53C2\u6570\u2026")):K.default.createElement(K.default.Fragment,null,K.default.createElement("input",{type:"search","aria-label":"\u641C\u7D22\u5DE5\u4F5C\u6D41",placeholder:"\u641C\u7D22\u5DE5\u4F5C\u6D41",value:a,onChange:k=>r(k.target.value)}),K.default.createElement("div",{className:"md-workflow-list"},y.map(k=>K.default.createElement("button",{type:"button",key:k.id,disabled:!k.available||!!i.reason,title:k.description,onClick:()=>E(k.id)},k.name,i.rows.some(_=>_.id!==k.id&&_.name===k.name)&&K.default.createElement("small",null," \xB7 ",k.id))),!y.length&&!i?.reason&&K.default.createElement("p",{role:"status"},i?"\u6CA1\u6709\u5339\u914D\u7684\u5DE5\u4F5C\u6D41":"\u6B63\u5728\u8BFB\u53D6\u5DE5\u4F5C\u6D41\u2026"))),p.length>0&&K.default.createElement("section",null,K.default.createElement("h3",null,"\u9879\u76EE\u4EFB\u52A1"),p.map(k=>K.default.createElement("div",{key:k.requestId,className:"md-workflow-result"},K.default.createElement("strong",null,k.name),K.default.createElement("span",null,es[k.status]||k.status),k.error&&K.default.createElement("small",null,k.error),k.outputs?.map(_=>K.default.createElement("button",{className:"md-btn is-small",type:"button",key:_.id,onClick:()=>t(_.src)},"\u5B9A\u4F4D",{image:"\u56FE\u7247",video:"\u89C6\u9891",audio:"\u97F3\u9891"}[_.kind]))))))}var ce=Ce(require("react"),1);var er={text:"\u6587\u6863",image:"\u56FE\u7247",video:"\u89C6\u9891",audio:"\u97F3\u9891",link:"\u94FE\u63A5"},os={shots:"\u5206\u955C\u955C\u5934",documents:"\u9879\u76EE\u6587\u6863",assets:"\u53C2\u8003\u7D20\u6750"};function tr({itemId:e,opener:t,onBusy:i,onClose:o}){let a=ce.default.useRef(null),r=ce.default.useRef(null),s=ce.default.useRef(!1),[l,d]=ce.default.useState(null),[m,c]=ce.default.useState(""),[h,p]=ce.default.useState(""),[g,x]=ce.default.useState("materials"),[S,N]=ce.default.useState(null),[w,u]=ce.default.useState(""),[b,I]=ce.default.useState(!1),[z,D]=ce.default.useState(0),[$,J]=ce.default.useState(!1),v=ce.default.useId();ce.default.useEffect(()=>{if(g!=="canvas")return;let L=!0;return N(null),te("workflows/selection?id="+encodeURIComponent(e)).then(Z=>{L&&N(Z.materials)}).catch(Z=>{L&&(u(Z.message),N([]))}),()=>{L=!1}},[g,e,z]),ce.default.useLayoutEffect(()=>{let L=a.current,Z=t.anchor;function ne(){let ue=Z.getBoundingClientRect();if(!Z.isConnected||!ue.width||ue.bottom<0||ue.top>window.innerHeight){o(null);return}Dt(Z,L,Math.min(408,Math.max(320,ue.width)))}function A(){L.matches(":popover-open")||o(null)}L.addEventListener("toggle",A),L.showPopover(),ne(),r.current.focus({preventScroll:!0});let Y=new ResizeObserver(ne);return Y.observe(Z),window.addEventListener("resize",ne),window.addEventListener("scroll",ne,!0),()=>{Y.disconnect(),window.removeEventListener("resize",ne),window.removeEventListener("scroll",ne,!0),L.removeEventListener("toggle",A)}},[t,o]),ce.default.useEffect(()=>{let L=!0;return te("project/materials?id="+encodeURIComponent(e)).then(Z=>{L&&d(Z)}).catch(Z=>{L&&(I(!0),u(Z.message))}),()=>{L=!1}},[e,z]);let U=t.selection??l?.references??[],E=new Set(U.map(L=>L.id)),T=U.filter(L=>["image","video","audio"].includes(L.kind)),y=[...l?.references||[],...l?.materials||[]],k=m.trim().toLowerCase(),_=new Map;for(let L of g==="selected"?U:g==="canvas"?S||[]:y){if(h&&h!==L.kind)continue;let Z=Number.isInteger(L.shotIndex)?"shots":L.section||(L.kind==="text"?"documents":"assets"),ne=L.itemId===e?n(os[Z]):L.project;if(k&&![L.title,ne,n(er[L.kind])].some(Y=>Y?.toLowerCase().includes(k)))continue;let A=L.itemId===e?Z:L.itemId;_.has(A)||_.set(A,{label:ne,rows:[]}),_.get(A).rows.push(L)}function G(){o(null),requestAnimationFrame(()=>t.focus?.focus({preventScroll:!0}))}async function ee(L){if(s.current||!l)return;let Z=U.map(xe=>xe.id),ne=E.has(L.id)?Z.filter(xe=>xe!==L.id):[...Z,L.id];I(!1);let A=E.has(L.id),Y=A?U.filter(xe=>xe.id!==L.id):[...U,L],ue=t.onSelectionChange?Ct(Y):mi(U,Y,A);if(ue){u(ue);return}if(t.onSelectionChange){t.onSelectionChange(Y),t.onPick?.(),G();return}s.current=!0,J(!0),i(!0),u("");try{let{state:xe}=await te("project/references",{id:e,materialIds:ne,expectedMaterialIds:Z}),P=xe.items.find(oe=>oe.id===e);B(oe=>({state:{...oe.state,items:oe.state.items.map(ke=>ke.id===e?{...ke,creativeReferences:P.creativeReferences}:ke)}})),a.current?.matches(":popover-open")&&(t.onPick?.(),G())}catch(xe){a.current&&(u(xe.message),I(xe.status===409))}finally{s.current=!1,J(!1),i(!1)}}function me(L){if(L.nativeEvent.isComposing||(L.key==="Escape"&&(L.preventDefault(),L.stopPropagation(),G()),L.target!==r.current&&!L.target.closest(".md-reference-results")))return;let Z=[...a.current.querySelectorAll(".md-reference-results button:not(:disabled)")],ne=Z.indexOf(L.target);if(L.key==="ArrowDown"||L.key==="ArrowUp"){if(L.preventDefault(),!Z.length)return;let A=L.key==="ArrowDown"?1:-1,Y=ne<0?A>0?0:Z.length-1:(ne+A+Z.length)%Z.length;Z[Y].focus()}else L.key==="Enter"&&L.target===r.current&&(L.preventDefault(),Z[0]?.click())}return ce.default.createElement("section",{className:"md-reference-popover",ref:a,role:"dialog","aria-label":n("\u5F15\u7528\u5DF2\u6709\u7D20\u6750"),popover:"auto",onKeyDown:me},ce.default.createElement("header",{className:"md-reference-tabs"},[["materials","\u7D20\u6750",y.length],["selected","\u5DF2\u5F15\u7528",U.length],...t.onSelectionChange?[["canvas","\u753B\u5E03\u9009\u4E2D",S?.length]]:[]].map(([L,Z,ne])=>ce.default.createElement("button",{key:Z,type:"button","aria-controls":v,"aria-pressed":g===L,onClick:()=>{u(""),x(L)}},n(Z),l&&ne!=null&&ce.default.createElement("small",null,ne)))),ce.default.createElement("div",{className:"md-reference-filters"},ce.default.createElement("label",{className:"md-search"},ce.default.createElement(V,{name:"search",size:15}),ce.default.createElement("input",{ref:r,type:"search","aria-label":n("\u641C\u7D22\u7D20\u6750"),placeholder:n("\u641C\u7D22\u7D20\u6750"),value:m,onChange:L=>c(L.target.value)})),ce.default.createElement("label",{className:"md-reference-type"},ce.default.createElement("select",{"aria-label":n("\u7D20\u6750\u7C7B\u578B"),value:h,onChange:L=>p(L.target.value)},ce.default.createElement("option",{value:""},n("\u7C7B\u578B")),Object.entries(er).map(([L,Z])=>ce.default.createElement("option",{key:L,value:L},n(Z)))),ce.default.createElement(V,{name:"chevD",size:12}))),l&&!t.onSelectionChange&&ce.default.createElement("p",{className:"md-turn-state",title:n("\u53C2\u8003\u89C6\u9891\u548C\u97F3\u9891\u5404\u6700\u591A 3 \u6BB5\uFF0C\u5404\u7D2F\u8BA1\u6700\u591A 15 \u79D2\u3002\u97F3\u9891\u9700\u8981\u642D\u914D\u56FE\u50CF\u6216\u89C6\u9891\u3002")},n("\u751F\u6210\u53C2\u8003")," ",T.length,"/",Ge.media," \xB7 ",n("\u56FE\u7247")," ",T.filter(L=>L.kind==="image").length,"/",Ge.image," \xB7 ",n("\u89C6\u9891")," ",T.filter(L=>L.kind==="video").length,"/",Ge.video," \xB7 ",n("\u97F3\u9891")," ",T.filter(L=>L.kind==="audio").length,"/",Ge.audio),w&&ce.default.createElement("div",{className:"md-turn-state",role:"alert"},n(w)," ",b&&ce.default.createElement("button",{type:"button",onClick:()=>{u(""),I(!1),d(null),D(L=>L+1)}},n("\u5237\u65B0\u7D20\u6750"))),!w&&!l&&ce.default.createElement("p",{className:"md-turn-state",role:"status"},n("\u6B63\u5728\u8BFB\u53D6\u7D20\u6750\u2026")),ce.default.createElement("div",{className:"md-reference-results",id:v,"aria-busy":$||!l&&!w},l&&!_.size&&ce.default.createElement("p",{className:"md-turn-state"},n(k||h?"\u6CA1\u6709\u5339\u914D\u7684\u7D20\u6750\u3002":g==="selected"?"\u8FD8\u6CA1\u6709\u5F15\u7528\u7D20\u6750\u3002":g==="canvas"?S?"\u8BF7\u5728\u753B\u5E03\u9009\u4E2D\u5DF2\u6709\u8F93\u51FA\u7684\u56FE\u7247\u3001\u89C6\u9891\u6216\u97F3\u9891\u8282\u70B9\u3002":"\u6B63\u5728\u8BFB\u53D6\u7D20\u6750\u2026":"\u5DE5\u4F5C\u53F0\u8FD8\u6CA1\u6709\u53EF\u5F15\u7528\u7684\u7D20\u6750\u3002")),[..._].map(([L,{label:Z,rows:ne}])=>ce.default.createElement("section",{key:L,"aria-label":Z},ce.default.createElement("h3",null,Z),ne.slice().sort((A,Y)=>L==="shots"?(A.shotIndex??1/0)-(Y.shotIndex??1/0)||+(A.kind==="text")-+(Y.kind==="text"):0).map(A=>ce.default.createElement("button",{key:A.id,type:"button","aria-pressed":E.has(A.id),disabled:$||b,onClick:()=>ee(A),title:A.title+" \xB7 "+A.project},ce.default.createElement(en,{row:A}),ce.default.createElement("span",{className:"md-reference-name"},A.title),E.has(A.id)&&ce.default.createElement(V,{name:"check",size:14})))))))}var O=Ce(require("react"),1);var rs=["subject_definitions","summary","retention_analysis","detailed_description","overall_soundscape","non_diegetic_music"];var as="\u4E3A\u89C6\u9891\u5199\u6BCF\u955C\u63D0\u793A\u8BCD\u65F6\uFF0C\u6309\u64AD\u653E\u987A\u5E8F\u4EA4\u4EE3\u573A\u666F\u3001\u4E3B\u4F53\u3001\u53EF\u89C1\u52A8\u4F5C\u3001\u955C\u5934\u8FD0\u52A8\u548C\u6700\u540E\u505C\u4F4F\u7684\u753B\u9762\u3002\u6309\u6210\u7247\u65F6\u957F\u5B89\u6392\u52A8\u4F5C\u4E0E\u526A\u5207\u3002\u5206\u6E05\u89D2\u8272\u5BF9\u767D\u3001\u73B0\u573A\u58F0\u548C\u914D\u4E50\u3002",Dm=`${as}
\u4E3A MiniMax H3 \u7F16\u5199\u6210\u7247\u63D0\u793A\u8BCD\u65F6\uFF0C\u6309\u4EE5\u4E0B\u987A\u5E8F\u8F93\u51FA\u516D\u6BB5\uFF0C\u6BCF\u4E2A\u82F1\u6587\u6BB5\u540D\u5355\u72EC\u4E00\u884C\u5E76\u8DDF\u534A\u89D2\u5192\u53F7\uFF1A
${rs.join(" \u2192 ")}\u3002
subject_definitions \u7ED9\u9700\u8981\u4FDD\u6301\u4E00\u81F4\u7684\u4EBA\u7269\u3001\u7269\u4F53\u6216\u573A\u666F\u5206\u914D <Subject N>\uFF0C\u5199\u51FA\u80FD\u8BA4\u51FA\u6765\u7684\u7279\u5F81\u3002\u6BCF\u4EFD\u5B9E\u9645\u53C2\u4E0E\u7684\u53C2\u8003\u6309\u540C\u7C7B\u578B\u4E0A\u4F20\u987A\u5E8F\u7F16\u53F7\u4E3A <Picture N>\u3001<Video N>\u3001<Audio N>\uFF0C\u8BF4\u660E\u5B83\u53EA\u63A7\u5236\u54EA\u4E00\u9879\u3002
summary \u4EE5 [text to video] \u6216 [reference generation] \u5F00\u5934\u3002\u53EA\u501F\u97F3\u8272\u65F6\u7528 [audio reference]\uFF0C\u660E\u786E\u6CBF\u7528\u539F\u97F3\u8F68\u65F6\u7528 [audio reuse]\u3002
retention_analysis \u9010\u9879\u8BF4\u660E\u4FDD\u7559\u6216\u8FC1\u79FB\u54EA\u4E9B\u7279\u5F81\u3002\u89C6\u89C9\u5173\u7CFB\u9009 fully_preserved\u3001partially_preserved\u3001attribute_transfer \u6216 weak_reference\u3002\u58F0\u97F3\u5173\u7CFB\u9009 reference\u3001weak_reference\u3001fully_copy \u6216 partially_copy\u3002
detailed_description \u5199\u5177\u4F53\u5149\u7EBF\u548C\u6784\u56FE\uFF0C\u518D\u6309\u64AD\u653E\u987A\u5E8F\u4ECE [Shot 1] \u5199\u8D77\u3002\u9996\u955C\u4E0D\u6807\u65F6\u95F4\uFF1B\u4EC5\u5728\u526A\u5207\u5904\u65B0\u589E\u955C\u53F7\u5E76\u5199 At mm:ss.mmm\uFF0C\u5207\u70B9\u5FC5\u987B\u843D\u5728\u6210\u7247\u65F6\u957F\u5185\u300210 \u79D2\u901A\u5E38\u5BB9\u7EB3 2 \u81F3 3 \u955C\uFF0C\u8FDE\u7EED\u8FD0\u955C\u53EF\u4EE5\u53EA\u6709\u4E00\u955C\u3002\u5199\u6E05\u8D77\u59CB\u52A8\u4F5C\u3001\u955C\u5934\u600E\u4E48\u8DDF\u3001\u6700\u7EC8\u753B\u9762\u505C\u5728\u54EA\u91CC\u3002
\u89D2\u8272\u5BF9\u767D\u6309\u9996\u6B21\u5F00\u53E3\u7684\u987A\u5E8F\u56FA\u5B9A\u8BF4\u8BDD\u4EBA\u7F16\u53F7\uFF0C\u793A\u610F\u683C\u5F0F\u4E3A <Subject N> (S1) says, <d>[Chinese] \u5B9E\u9645\u53F0\u8BCD</d>\uFF0C\u7528 English\u3001Japanese \u6216 Korean \u6807\u6CE8\u76F8\u5E94\u8BED\u8A00\u3002\u4FDD\u7559\u539F\u8BDD\u548C\u65C1\u767D\u8EAB\u4EFD\u3002\u53F0\u8BCD\u53EA\u51FA\u73B0\u4E00\u6B21\u3002overall_soundscape \u5199\u73AF\u5883\u548C\u52A8\u4F5C\u58F0\uFF0Cnon_diegetic_music \u5199\u914D\u4E50\uFF0C\u65E0\u914D\u4E50\u586B N/A\u3002`;var nr=`.md-storyboard {
  display: grid;
  gap: 12px;
  min-width: 0;
  padding: 16px;
  border: 1px solid var(--line);
  border-radius: var(--r-xl);
  background: var(--card);
  container: storyboard / inline-size;
}

.md-storyboard-head, .md-shot-card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 12px;
}

.md-storyboard-head h2 { font-size: 16px; font-weight: 650; }
.md-storyboard-head h3 { font-size: 14px; font-weight: 650; }
.md-storyboard-summary { color: var(--ink2); font-size: 12px; overflow-wrap: anywhere; }
.md-storyboard-actions { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.md-storyboard-settings {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 136px), 1fr));
  align-items: end;
  gap: 8px;
  padding: 12px;
  border: 1px solid var(--line);
  border-radius: var(--r-md);
}

.md-storyboard-settings > * { min-width: 0; }
.md-storyboard-settings .md-storyboard-actions { justify-content: flex-end; grid-column: 1 / -1; }

.md-storyboard-empty, .md-shot-grid {
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  background-color: var(--bg);
  background-image: radial-gradient(var(--line-strong) .6px, transparent .6px);
  background-size: 15px 15px;
}

.md-storyboard-empty {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px;
  color: var(--ink2);
}

.md-shot-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 236px), 1fr));
  gap: 12px;
  align-items: start;
  padding: 12px;
}

.md-shot-card {
  display: grid;
  gap: 10px;
  min-width: 0;
  padding: 12px;
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  background: var(--card);
}

.md-shot-card-head h3 { font-size: 14px; font-weight: 650; overflow-wrap: anywhere; }
.md-shot-card-head h3 span { margin-left: 7px; font-size: 12px; color: var(--ink2); font-weight: 400; }
.md-shot-card-head small { font-size: 12px; color: var(--ink3); }
.md-shot-preview { margin: 0; }
.md-shot-preview video { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: contain; background: #131416; border-radius: var(--r-sm); }
.md-shot-preview figcaption { margin-top: 4px; color: var(--ink2); font-size: 12px; }
.md-shot-visual, .md-shot-details dd, .md-shot-version-note { white-space: pre-wrap; overflow-wrap: anywhere; }
.md-shot-details { font-size: 12px; color: var(--ink2); }
.md-shot-details summary { cursor: pointer; }
.md-shot-details dl { display: grid; gap: 6px; padding-top: 6px; }
.md-shot-details dt { color: var(--ink3); }
.md-shot-panel { display: grid; gap: 8px; padding-top: 8px; border-top: 1px solid var(--line); }
.md-shot-task { display: grid; gap: 2px; font-size: 12px; color: var(--ink2); overflow-wrap: anywhere; }
.md-shot-task strong { font-weight: 650; }
.md-shot-task[data-status="failed"] strong, .md-shot-task[data-status="unknown"] strong { color: var(--dsw-alias-label-danger, #bd333e); }
.md-shot-versions { display: grid; gap: 5px; }
.md-root .md-shot-version {
  display: flex;
  width: 100%;
  flex-wrap: wrap;
  gap: 2px 8px;
  align-items: center;
  padding: 4px 8px;
  border: 1px solid var(--line);
  border-radius: var(--r-sm);
  color: var(--ink2);
  font-size: 12px;
}
.md-root .md-shot-version[aria-pressed="true"] { background: var(--hover); color: var(--ink); border-color: var(--accent); }
.md-shot-version time { margin-left: auto; }
.md-shot-version-note { color: var(--ink2); font-size: 12px; }
@container storyboard (max-width: 430px) {
  .md-storyboard-head { align-items: flex-start; flex-direction: column; }
  .md-shot-grid { padding: 8px; }
}
.md-shot-model-picker { display: flex; align-items: flex-end; gap: 8px; margin: 8px 0; }
`;var Rn=[["visual","\u753B\u9762"],["voice","\u53E3\u64AD"],["prompt","\u89C6\u9891\u63D0\u793A\u8BCD"]],ir=new Set(["submitting","processing","waiting","unknown"]),ds={ratio:"9:16",seconds:5,style:""};function ei(e,t,i){let{state:o}=fe(),a=o?.items.find(c=>c.id===e),{videoProject:r,status:s}=t;if(!a||!r)return!0;if(i&&a.videoProject!==i.videoProject)return!1;let l=s&&(!i||a.status===i.status)?s:a.status;if(l===a.status&&JSON.stringify(r)===JSON.stringify(a.videoProject))return!0;let d={...a,videoProject:r,status:l};B({state:{...o,items:o.items.map(c=>c.id===e?d:c)}});let m=r.shots.flatMap((c,h)=>{let p=St(c),g=St(a.videoProject?.shots?.[h]);return p?.status!=="failed"||!ir.has(g?.status)?[]:[n("\u7B2C {n} \u955C",{n:h+1})+" \xB7 "+(p.message||n("\u8BF7\u68C0\u67E5\u89C6\u9891\u6A21\u578B\u540E\u91CD\u8BD5\u3002"))]});return m.length&&pe(m.join(`
`),{error:!0,title:n("\u89C6\u9891\u751F\u6210\u5931\u8D25")}),!0}async function or(e,t,i){if(!t||ei(e,t,i))return;let o=fe().state?.items.find(a=>a.id===e);o&&ei(e,await te(`video/status?id=${encodeURIComponent(e)}`),o)}function ms({settings:e,busy:t,locked:i,submit:o,onChange:a,onSave:r,onCancel:s,reference:l}){let d=t||i;return O.default.createElement("form",{className:"md-storyboard-settings",onSubmit:m=>{m.preventDefault(),r()}},O.default.createElement("label",{className:"md-field"},O.default.createElement("span",null,n("\u753B\u9762\u6BD4\u4F8B")),O.default.createElement("select",{autoFocus:!0,disabled:d,value:e.ratio,onChange:m=>a("ratio",m.target.value)},l?O.default.createElement("option",{value:""},n("\u6309\u53C2\u8003\u89C6\u9891\u6BD4\u4F8B")):null,O.default.createElement("option",{value:"9:16"},n("\u7AD6\u5C4F 9:16")),O.default.createElement("option",{value:"16:9"},n("\u6A2A\u5C4F 16:9")))),O.default.createElement("label",{className:"md-field"},O.default.createElement("span",null,n("\u6BCF\u955C\u65F6\u957F\uFF08\u79D2\uFF09")),O.default.createElement("input",{disabled:d,type:"range",min:"1",max:"60",step:"1",value:e.seconds,onChange:m=>a("seconds",m.target.value)}),O.default.createElement("output",null,n("{n} \u79D2",{n:e.seconds}))),O.default.createElement("label",{className:"md-field"},O.default.createElement("span",null,n("\u753B\u9762\u98CE\u683C")),O.default.createElement("input",{disabled:d,maxLength:300,value:e.style,placeholder:n("\u8DDF\u968F\u9879\u76EE\u7B80\u62A5"),onChange:m=>a("style",m.target.value)})),O.default.createElement("div",{className:"md-storyboard-actions"},O.default.createElement("button",{type:"button",className:"md-btn is-small",disabled:t,onClick:s},n("\u53D6\u6D88")),O.default.createElement("button",{type:"submit",className:"md-btn is-small is-primary",disabled:d},o)))}function cs({shot:e,panel:t,busy:i,error:o,onEdit:a,onCancel:r,onChange:s,onSave:l,onVideo:d,onReference:m}){let c=ir.has(St(e)?.status);return O.default.createElement("div",{className:"md-shot-panel"},t?.mode==="edit"?O.default.createElement("form",{onSubmit:h=>{h.preventDefault(),l()}},Rn.map(([h,p])=>O.default.createElement("label",{key:h,className:"md-field"},O.default.createElement("span",null,n(p)),O.default.createElement("textarea",{autoFocus:h==="visual",rows:h==="prompt"?4:2,maxLength:h==="prompt"?8e3:1200,disabled:i||c,value:t.values[h],onChange:g=>s({...t.values,[h]:g.target.value})}))),O.default.createElement("div",{className:"md-storyboard-actions"},O.default.createElement("button",{type:"button",className:"md-btn is-small",disabled:i,onClick:r},n("\u53D6\u6D88")),O.default.createElement("button",{type:"submit",className:"md-btn is-small is-primary",disabled:i||c},n("\u4FDD\u5B58\u5206\u955C")))):O.default.createElement(O.default.Fragment,null,O.default.createElement("p",{className:"md-shot-visual"},e.visual||e.prompt),e.voice?O.default.createElement("p",null,e.voice):null,O.default.createElement("div",{className:"md-storyboard-actions"},O.default.createElement("button",{type:"button",className:"md-btn is-small",disabled:i||c,onClick:a},n("\u7F16\u8F91\u5206\u955C")),O.default.createElement("button",{type:"button",className:"md-btn is-small",onClick:d},n("\u6253\u5F00\u89C6\u9891\u8282\u70B9")),m&&O.default.createElement("button",{type:"button",className:"md-btn is-small",onClick:m},n("\u5F15\u7528")))),o&&O.default.createElement("p",{className:"md-idea-hint is-error",role:"alert"},o))}var Kt,rr=O.default.forwardRef(function({item:t,onCard:i,focus:o,onFocusDone:a},r){let s=t.id,[l,d]=O.default.useState(""),[m,c]=O.default.useState(!1),[h,p]=O.default.useState(""),g=O.default.useRef(""),x=O.default.useRef(""),[S,N]=O.default.useState(!1),[w,u]=O.default.useState(""),[b,I]=O.default.useState(""),[z,D]=O.default.useState(""),[$,J]=O.default.useState(null),[v,U]=O.default.useState(!1),[E,T]=O.default.useState(""),[y,k]=O.default.useState([]),[_,G]=O.default.useState(0),ee=O.default.useRef(null),me=O.default.useRef(!0),L=O.default.useRef(!1),Z=O.default.useRef(null),[ne,A]=O.default.useState(null),Y=!!(w&&w===(ne||t.videoProject?.toonflow)?.directory),[ue,xe]=O.default.useState(!1),P=O.default.useRef(a);P.current=a;let oe=O.default.useRef(null),ke=O.default.useRef(i);ke.current=i;let ve=O.default.useMemo(()=>ne&&Jo(t,ne),[t,ne]),We=O.default.useMemo(()=>JSON.stringify([t.title,t.body,Zn(t).map(se=>se.src),t.videoProject?.ratio,t.videoProject?.shots?.map(se=>[se.prompt||se.visual,se.seconds,Eo(se),Gn(se).map(we=>[we.id,we.src])])||[]]),[t]);O.default.useEffect(()=>{Y&&b?B({activeProjectCanvas:{itemId:s,canvasId:b}}):fe().activeProjectCanvas?.itemId===s&&B({activeProjectCanvas:null})},[s,b,Y]),O.default.useEffect(()=>{!l||!ve||b!==ve.canvasId||$!==We||ee.current?.contentWindow?.postMessage({type:"deepoperation:project-board",board:ve},new URL(l).origin)},[ve,l,b,$,We]),O.default.useEffect(()=>{if(!o||!ue||!ve||!l||v||oe.current===o.requestId)return;let se=ve.targets[o.target]||(o.canvasId?o.target:null);se&&(oe.current=o.requestId,ee.current?.contentWindow?.postMessage({type:"deepoperation:focus-card",directory:ve.directory,canvasId:o.canvasId||ve.canvasId,nodeId:se,requestId:o.requestId,itemId:s},new URL(l).origin))},[o,ue,ve,l,v,s]);let ft=O.default.useCallback(()=>{let se=ee.current?.closest(".md-root");if(!l||!ee.current?.contentWindow||!se)return;let we=getComputedStyle(se),Se=re=>we.getPropertyValue(re).trim();ee.current.contentWindow.postMessage({type:"deepoperation:appearance",theme:document.body.hasAttribute("data-ds-dark-theme")?"dark":"light",palette:{background:Se("--dsw-alias-bg-base"),surface:Se("--dsw-alias-bg-layer-2"),text:Se("--dsw-alias-label-primary"),secondary:Se("--dsw-alias-label-secondary"),border:Se("--dsw-alias-border-l2"),accent:Se("--dsw-alias-link")}},new URL(l).origin)},[l]);O.default.useEffect(()=>(me.current=!0,()=>{me.current=!1,fe().activeProjectCanvas?.itemId===s&&B({activeProjectCanvas:null})}),[]),O.default.useEffect(()=>{let se=!1;async function we(){if(Kt&&await Kt.catch(()=>{}),se)return;let Se=await Qt();se||d(Se)}return we().catch(Se=>{se||T(Se.message)}),()=>{se=!0}},[_]),O.default.useEffect(()=>{if(!l||!m)return;let se=!1,we=!1,Se=Number(new URL(l).port);async function re(){if(!(document.hidden||se||we)){we=!0;try{let{port:Re}=await te("toonflow/status");if(se||Re===Se)return;se=!0,Y&&b&&(x.current=b),T(""),d(""),c(!1),g.current="",p(""),N(!1),u(""),I(""),xe(!1),J(null),D(""),G(H=>H+1)}catch{}finally{we=!1}}}let it=setInterval(re,4e3);return document.addEventListener("visibilitychange",re),()=>{se=!0,clearInterval(it),document.removeEventListener("visibilitychange",re)}},[l,m,Y,b]),O.default.useEffect(()=>{if(!l)return;let se=new URL(l).origin,we=re=>{if(!(re.source!==ee.current?.contentWindow||re.origin!==se)&&(re.data?.type==="deepoperation:canvas-connected"&&typeof re.data.connectionId=="string"&&re.data.connectionId&&re.data.connectionId!==g.current&&(g.current=re.data.connectionId,p(re.data.connectionId),T("")),re.data?.type==="deepoperation:canvas-disconnected"&&re.data.connectionId===g.current&&(g.current="",p("")),re.data?.type==="deepoperation:appearance-ready"&&ft(),re.data?.type==="deepoperation:card-focused"&&re.data.itemId===s&&re.data.requestId===oe.current&&(P.current?.(re.data.requestId),re.data.error&&pe(re.data.error,{error:!0,title:"\u65E0\u6CD5\u5B9A\u4F4D\u753B\u5E03\u5185\u5BB9"})),re.data?.type==="deepoperation:board-ready"&&re.data.itemId===s&&xe(!0),re.data?.type==="deepoperation:open-card"&&re.data.itemId===s&&ke.current?.(re.data.action),re.data?.type==="deepoperation:canvas-workspace"&&N(!0),re.data?.type==="deepoperation:active-canvas"&&typeof re.data.directory=="string"&&typeof re.data.canvasId=="string"&&(u(re.data.directory),N(!0),I(re.data.canvasId)),re.data?.type==="deepoperation:canvas-flushed"&&re.data.id===Z.current?.id&&Z.current.finish(re.data.error),re.data?.type==="deepoperation:select-video-version")){let{itemId:it,index:Re,versionId:H,id:ye}=re.data;if(it!==s||!Number.isSafeInteger(Re)||Re<0||typeof H!="string"||!H||H.length>128||typeof ye!="string"||ye.length>128)return;let Ee=fe().state?.items.find(ze=>ze.id===s),je=ze=>re.source.postMessage({type:"deepoperation:video-version-selected",id:ye,error:ze},se);te("video/version",{id:s,index:Re,versionId:H}).then(async ze=>{let Oe=ze.state?.items.find(Ve=>Ve.id===s);await or(s,Oe,Ee),je("")}).catch(ze=>je(ze?.message||"\u5207\u6362\u89C6\u9891\u7248\u672C\u5931\u8D25\u3002"))}},Se=new MutationObserver(ft);return Se.observe(document.body,{attributes:!0,attributeFilter:["data-ds-dark-theme","class","style"]}),Se.observe(document.documentElement,{attributes:!0,attributeFilter:["class","style"]}),window.addEventListener("message",we),()=>{Se.disconnect(),window.removeEventListener("message",we),Z.current?.finish()}},[l,s,ft]),O.default.useEffect(()=>{if(!m||h)return;let se=setTimeout(()=>T(n("\u89C6\u9891\u753B\u5E03\u5C1A\u672A\u8FDE\u63A5\uFF0C\u8BF7\u7B49\u5F85\u9875\u9762\u52A0\u8F7D\u540E\u91CD\u8BD5\u3002")),15e3);return()=>clearTimeout(se)},[m,h]),O.default.useImperativeHandle(r,()=>({async flush(){let se=ee.current?.contentWindow;if(!S||!se||!l)return;let we=crypto.randomUUID();return new Promise((Se,re)=>{let it=H=>{clearTimeout(Re),Z.current=null,H?re(new Error(H)):Se()},Re=setTimeout(()=>it(n("\u4FDD\u5B58\u753B\u5E03\u8D85\u65F6\uFF0C\u8BF7\u91CD\u8BD5\u3002")),8e3);Z.current={id:we,finish:it},se.postMessage({type:"deepoperation:flush-canvas",id:we},new URL(l).origin)})}}),[l,S]);let lt=O.default.useCallback(async(se=!1,we=!1)=>{if(!h||L.current||!me.current)return;L.current=!0,U(!0),T("");let Se=te("toonflow/import",{id:s,connectionId:h,sync:se,syncMaterials:se,reveal:we||se||$===null,restoreCanvasId:x.current||void 0});Kt=Se;try{let re=await Se;if(me.current&&h===g.current){if(re.deferred){D(re.canvasId);return}x.current="",D(""),A(re.graph),J(We),k(re.warnings||[])}}catch(re){me.current&&h===g.current&&T(re.message)}finally{Kt===Se&&(Kt=void 0),L.current=!1,me.current&&U(!1)}},[s,h,$,We]);O.default.useEffect(()=>{m&&!v&&!E&&$!==We&&(!z||z===b)&&lt()},[m,v,E,$,We,lt,z,b]);async function wn(){if(h&&Y){lt();return}if(Y&&b){try{await r?.current?.flush()}catch(se){T(se.message);return}x.current=b}g.current="",p(""),d(""),c(!1),N(!1),u(""),I(""),D(""),xe(!1),J(null),T(""),G(se=>se+1)}let Ze=!Y||$===null&&!E;return O.default.createElement("section",{className:`md-project-graph${Ze?" is-connecting":""}`,"aria-label":n("\u65E0\u9650\u753B\u5E03")},l?O.default.createElement("iframe",{key:_,ref:ee,title:n("\u65E0\u9650\u753B\u5E03"),src:l,allow:"clipboard-write",referrerPolicy:"no-referrer",onLoad:()=>{g.current="",p(""),N(!1),u(""),I(""),xe(!1),J(null),D(""),c(!0),ft(),ee.current?.contentWindow?.postMessage({type:"deepoperation:request-connection"},new URL(l).origin)}}):null,Ze||E||y.length?O.default.createElement("div",{className:"md-project-graph-status"},E?O.default.createElement(O.default.Fragment,null,O.default.createElement("p",{role:"alert"},E),O.default.createElement("button",{type:"button",className:"md-btn is-small",onClick:wn},n("\u91CD\u8BD5"))):Ze?O.default.createElement("p",{role:"status"},n("\u6B63\u5728\u8FDE\u63A5\u8282\u70B9\u753B\u5E03\u2026")):null,y.length?O.default.createElement("p",{role:"status"},y.join(" ")):null):null,!Ze&&$!==null?O.default.createElement("button",{type:"button",className:"md-btn is-small md-project-graph-sync",disabled:v,onClick:()=>{window.confirm(n("\u540C\u6B65\u4F1A\u7528\u672C\u9879\u76EE\u66F4\u65B0\u8282\u70B9\u753B\u5E03\u4E2D\u7684\u7B80\u62A5\u548C\u5206\u955C\u3002\u7EE7\u7EED\u5417\uFF1F"))&&lt(!0)}},n("\u540C\u6B65\u9879\u76EE")):null)});function ar(e,t){let[i,o]=O.default.useState(null),a=O.default.useRef(null);return O.default.useEffect(()=>{let r=!1,s=!1,l;async function d(){if(r||document.hidden||s)return;s=!0;let c=fe().state?.items.find(h=>h.id===e);try{let h=await te(`video/status?id=${encodeURIComponent(e)}`);if(!r){ei(e,h,c),o(h.planning);let p=a.current&&!h.planning;if(a.current=h.planning,p&&!fe().thinking){let g=fe().state.chat,{state:x}=await te("state");!r&&!fe().thinking&&fe().state.chat===g&&B(S=>({state:{...S.state,chat:x.chat}}))}}}catch{}s=!1,!r&&!document.hidden&&(l=setTimeout(d,t||a.current?3e3:15e3))}function m(){clearTimeout(l),document.hidden||d()}return document.addEventListener("visibilitychange",m),d(),()=>{r=!0,clearTimeout(l),document.removeEventListener("visibilitychange",m)}},[e,t]),i}function sr({item:e,onReference:t,onVideo:i,shotIndex:o}){let a=e.id,r=e.videoProject,s=fe().videoDrafts[a],[l,d]=O.default.useState(s?.settings||null),[m,c]=O.default.useState(()=>{if(s?.panel?.index===o&&s.panel.mode==="edit")return s.panel;let k=r?.shots?.[o];if(!k)return null;let _=Object.fromEntries(Rn.map(([G])=>[G,k[G]||""]));return{index:o,mode:"edit",values:_,expected:{..._}}}),[h,p]=O.default.useState(null),[g,x]=O.default.useState(null),S=O.default.useRef(!1),N=r?.shots||[],w=e.videoIntent==="reference",u=l||r||ds,b=N.some(k=>k.video||k.videoTask),I=N.some(k=>k.video&&k.video.status!=="failed"||k.videoTask),z=!w&&!N.length&&e.production?.shots?.length>0,D=h==="plan";function $(k,_){d(k),c(_);let G=k?.dirty?k:null,ee=_?.dirty?_:null;B(me=>{if(!G&&!ee&&!me.videoDrafts[a])return{};let L={...me.videoDrafts};return G||ee?L[a]={settings:G,panel:ee}:delete L[a],{videoDrafts:L}})}async function J(k,_,G){if(S.current)return!1;S.current=!0,p(k),x(null);let ee=fe().state?.items.find(L=>L.id===a),me=fe().videoDrafts[a];try{let Z=(await te(_,{id:a,...G})).state?.items.find(ne=>ne.id===a);return await or(a,Z,ee),fe().videoDrafts[a]===me}catch(L){return x({key:k,message:L.message}),pe(L.message||n("\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"),{error:!0,title:n(k==="plan"?"\u5206\u955C\u751F\u6210\u5931\u8D25":"\u89C6\u9891\u64CD\u4F5C\u5931\u8D25")}),!1}finally{S.current=!1,p(null)}}function v(k){return{ratio:k.ratio,seconds:Number(k.seconds),style:(k.style||"").trim()}}async function U(k){if(N.length&&!window.confirm(n("\u91CD\u65B0\u751F\u6210\u4F1A\u66FF\u6362\u5F53\u524D\u5206\u955C\u3002\u7EE7\u7EED\u5417\uFF1F")))return;let _=v(u);w&&(!l&&!N.length||!_.ratio)&&delete _.ratio,await J("plan","video/storyboard",{..._,source:w?"reference":k})&&$(null,null)}async function E(){if(!N.length)return U();await J("settings","video/storyboard/save",{...v(u),shots:N.map(()=>({}))})&&$(null,m)}function T(k){let _=Object.fromEntries(Rn.map(([G])=>[G,N[k][G]||""]));x(null),$(l,{index:k,mode:"edit",values:_,expected:{..._}})}async function y(k){let _=fe().state?.items.find(ee=>ee.id===a)?.videoProject;if(!_?.shots[k]){x({key:k,message:n("\u5206\u955C\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u3002")});return}await J(k,"video/storyboard/save",{...v(_),shots:_.shots.map((ee,me)=>me===k?m.values:{}),expectedShot:{index:k,...m.expected}})&&$(l,null)}return O.default.createElement("section",{className:"md-storyboard","aria-label":n("\u5206\u955C\u4E0E\u89C6\u9891")},O.default.createElement("style",null,nr),o==null?O.default.createElement("header",{className:"md-storyboard-head"},O.default.createElement("div",null,O.default.createElement("h2",null,n("\u5206\u955C\u4E0E\u89C6\u9891")),l?null:O.default.createElement("p",{className:"md-storyboard-summary"},[N.length?n("{n} \u955C",{n:N.length}):"",w&&!N.length?n("\u6309\u53C2\u8003\u89C6\u9891\u6BD4\u4F8B"):u.ratio,n("\u9ED8\u8BA4\u6BCF\u955C {n} \u79D2",{n:u.seconds}),u.style].filter(Boolean).join(" \xB7 "))),O.default.createElement("div",{className:"md-storyboard-actions"},!I&&!l?O.default.createElement("button",{type:"button",className:"md-btn is-small",disabled:h!==null||m?.dirty,onClick:()=>{x(null),d(v(w&&!N.length?{...u,ratio:""}:u))}},n("\u89C6\u9891\u8BBE\u7F6E")):null,z?O.default.createElement("button",{type:"button",className:"md-btn is-small",disabled:h!==null||!!l,onClick:()=>U("production")},n("\u6CBF\u7528\u7A3F\u4EF6\u5206\u955C")):null,!b&&!l?O.default.createElement("button",{type:"button",className:"md-btn is-small is-primary",disabled:h!==null||m?.dirty,onClick:()=>U()},O.default.createElement(V,{name:"spark",size:13}),n(D?w?"\u6B63\u5728\u5206\u6790\u53C2\u8003\u7247\u5E76\u751F\u6210\u5206\u955C\u2026":"\u6B63\u5728\u751F\u6210\u5206\u955C\u2026":N.length?"\u91CD\u65B0\u751F\u6210\u5206\u955C":w?"\u5206\u6790\u53C2\u8003\u7247\u5E76\u751F\u6210\u5206\u955C":"\u751F\u6210\u5206\u955C")):null)):null,o==null&&r?.referenceNotice?O.default.createElement("p",{className:"md-storyboard-summary"},n(r.referenceNotice)):null,o==null&&r?.referenceSummary?O.default.createElement("p",{className:"md-storyboard-summary"},n("\u53C2\u8003\u89C6\u9891")," \xB7 ",r.referenceSummary.duration," ",n("\u79D2"),r.referenceSummary.tempo?` \xB7 ${r.referenceSummary.tempo} BPM`:""):null,l?O.default.createElement(ms,{settings:l,busy:h!==null,locked:I,reference:w&&!N.length,submit:n(N.length?"\u4FDD\u5B58\u8BBE\u7F6E":D?"\u6B63\u5728\u751F\u6210\u5206\u955C\u2026":"\u751F\u6210\u5206\u955C"),onChange:(k,_)=>$({...l,[k]:_,dirty:!0},m),onSave:E,onCancel:()=>{$(null,m),x(null)}}):null,g&&typeof g.key=="string"?O.default.createElement("p",{className:"md-idea-hint is-error",role:"alert"},g.message):null,o!=null&&N[o]?O.default.createElement(cs,{shot:N[o],panel:m,busy:h!==null,error:g?.key===o?g.message:null,onEdit:()=>T(o),onSave:()=>y(o),onCancel:()=>{$(l,null),x(null)},onChange:k=>$(l,{...m,values:k,dirty:!0}),onVideo:()=>i(o),onReference:t&&(()=>t(N[o],o))}):N.length?null:O.default.createElement("div",{className:"md-storyboard-empty"},O.default.createElement(V,{name:"film",size:22}),O.default.createElement("p",{role:D?"status":void 0},n(D?"\u6B63\u5728\u6839\u636E\u9879\u76EE\u7D20\u6750\u8BBE\u8BA1\u5206\u955C\u2026":"\u751F\u6210\u5206\u955C\u540E\uFF0C\u53EF\u9010\u955C\u7F16\u8F91\u3001\u9884\u89C8\u548C\u751F\u6210\u89C6\u9891\u3002"))))}var ut=e=>["pending","running"].includes(e?.status);function lr(e){try{return JSON.parse(`"${e}"`)}catch{return e}}function ps({value:e,onCommit:t,className:i,label:o,disabled:a}){let[r,s]=f.default.useState(e??""),l=f.default.useRef(null);return f.default.useEffect(()=>s(e??""),[e]),f.default.useLayoutEffect(()=>{let d=l.current;d&&(d.style.height="auto",d.style.height=`${d.scrollHeight}px`)},[r]),f.default.createElement("textarea",{ref:l,rows:1,"aria-label":o,className:i,value:r,disabled:a,onChange:d=>s(d.target.value),onBlur:()=>{r.trim()&&r!==(e??"")&&t(r)}})}function dr(e,t=""){B({chatQuote:{label:e,text:t},studioDock:!0})}function ti({asset:e,paper:t=!1,mark:i=null,alt:o="",onOpen:a,onRetry:r}){let s=e?.status??"idle",l=!!(e?.src&&a),d=r&&["failed","skipped","idle"].includes(s)&&!e?.src;return f.default.createElement("div",{className:`md-plate ${t?"is-paper":"is-wash"} ${l?"is-clickable":""}`,"data-status":s,onClick:l?a:void 0,role:l?"button":void 0,tabIndex:l?0:void 0,onKeyDown:l?m=>{m.key==="Enter"&&a(m)}:void 0,"aria-label":l?n("\u67E5\u770B {name}",{name:o}).trim():void 0},e?.src?f.default.createElement("img",{key:e.src,src:e.src,alt:o,draggable:!1}):i?f.default.createElement("span",{className:"md-plate-mark","aria-hidden":"true"},i):null,d?f.default.createElement("button",{type:"button",className:"md-plate-failed",title:e?.error,onClick:m=>{m.stopPropagation(),r()}},f.default.createElement(V,{name:"refresh",size:12}),s==="failed"?n("\u6CA1\u753B\u6210\uFF0C\u91CD\u753B"):n("\u753B\u8FD9\u5F20")):s==="failed"?f.default.createElement("span",{className:"md-plate-failed",title:e.error},f.default.createElement(V,{name:"refresh",size:12}),n("\u6CA1\u753B\u6210")):null)}function us({production:e,live:t,settings:i}){let o=e.status==="running",a=i?.imageReady||e.cover&&!e.needsProvider,r=e.format==="post",s=pn(e.article||t?.text||""),l=[e.cover,...e.images??[]].filter(Boolean),d=e.shots??[],m=p=>p.filter(g=>g.src).length,c=e.stage!=="brief",h=[{label:n("\u6807\u9898\u548C\u5C01\u9762\u5B57"),done:c,active:!c},{label:r?"\u6B63\u6587":e.article?n("\u811A\u672C {n} \u5B57",{n:s,s:De(s,"","s")}):s?n("\u6B63\u5728\u5199 {n} \u5B57",{n:s,s:De(s,"","s")}):n("\u811A\u672C"),done:!!e.article,active:c&&!e.article},...a?[{label:n("\u5C01\u9762\u548C\u914D\u56FE {done}/{total}",{done:m(l),total:l.length||1+(i?.imageCount??2)}),done:c&&l.length>0&&!l.some(ut),active:l.some(ut)},...r?[]:[{label:d.length||i?.shotCountMode==="fixed"?n("\u5206\u955C {done}/{total}",{done:m(d),total:d.length||i?.shotCount||0}):n("\u6B63\u5728\u8BBE\u8BA1\u5206\u955C"),done:c&&d.length>0&&!d.some(ut),active:d.some(ut)||!c}]]:[]];return f.default.createElement("div",{className:"md-progress-card"},h.map((p,g)=>f.default.createElement("div",{key:g,className:`md-progress-step ${p.done?"is-done":p.active&&o?"is-active":""}`},f.default.createElement("i",null,p.done?f.default.createElement(V,{name:"check",size:10,stroke:2.6}):null),f.default.createElement("span",null,p.active&&o?f.default.createElement("span",{className:"md-shimmer"},p.label):p.label))),o?f.default.createElement("button",{type:"button",className:"md-link-btn",onClick:()=>zi(e.id)},n("\u53D6\u6D88")):null)}function fs({item:e,live:t,settings:i,onReference:o}){let a=e.production,r=a?.status==="running";return f.default.createElement("div",{className:"md-workspace-card"},f.default.createElement(yo,{item:e,locked:r,onReference:o}),r?f.default.createElement(us,{production:{...a,id:e.id},live:t,settings:i}):null,a?.status==="failed"?f.default.createElement("p",{className:"md-idea-hint is-error"},a.error):null,a?.notice?f.default.createElement("p",{className:"md-idea-hint"},a.notice):null)}function gs({production:e,item:t,onOpen:i,onRetry:o}){let a=e?.cover?.src??(e?null:t.media?.poster??(t.media?.src&&t.kind!=="video"?t.media.src:null)),r=e?.stage==="brief"?"":e?.coverText||e?.title||"",s=e?.cover?.status??"idle";return f.default.createElement("div",{className:`md-poster ${a?"":"is-type"}`,"data-status":s,onClick:e?.cover?.src?i:void 0,role:e?.cover?.src?"button":void 0},a?f.default.createElement("img",{key:a,src:a,alt:n(e?.format==="post"?"\u56FE\u6587\u5C01\u9762":"\u89C6\u9891\u5C01\u9762"),draggable:!1}):null,r?f.default.createElement("b",null,r):null,o&&["failed","skipped"].includes(s)?f.default.createElement("button",{type:"button",className:"md-plate-failed",title:e?.cover?.error,onClick:l=>{l.stopPropagation(),o()}},f.default.createElement(V,{name:"refresh",size:12}),s==="failed"?n("\u5C01\u9762\u6CA1\u753B\u6210\uFF0C\u91CD\u753B"):n("\u753B\u5C01\u9762")):null)}function yn({icon:e,value:t,unit:i}){return f.default.createElement("span",{className:"md-hero-stat"},f.default.createElement(V,{name:e,size:13}),f.default.createElement("b",null,t),i)}function hs({item:e,live:t,onView:i}){let o=Q(D=>D.settings),a=e.production,r=a?.status==="running",s=a?.format==="post",d=(a?.stage==="brief"&&t?.title?lr(t.title):null)??a?.title??e.title,m=pn(a?.article||t?.text||""),c=a?.shots??[],h=c.reduce((D,$)=>D+($.seconds??0),0),p=a?.images??[],g=a?.status==="done",x=[a?.cover,...p].filter(D=>D?.src).length,S=o?.imageReady||p.some(D=>D?.src),[N,w]=f.default.useState(!1),u=async()=>{await navigator.clipboard.writeText(`# ${a.title}

${a.article}`),pe(n(s?"\u6B63\u6587\u5DF2\u590D\u5236":"\u811A\u672C\u5DF2\u590D\u5236"))},b=async()=>{w(!0),await Pi(e.id),w(!1)},I=()=>B({dialog:{title:n("\u91CD\u65B0\u6210\u7A3F"),submitLabel:n("\u91CD\u65B0\u751F\u6210"),fields:[{name:"note",label:n("\u73B0\u5728\u7684\u6587\u7AE0\u3001\u5C01\u9762\u548C\u5206\u955C\u4F1A\u88AB\u66FF\u6362\uFF0C\u4E5F\u4F1A\u518D\u6D88\u8017\u4E00\u6B21\u6A21\u578B\u989D\u5EA6\u3002"),type:"hidden"}],onSubmit:()=>Yt(e.id)}}),z=p.length?p:[null,null].slice(0,o?.imageCount??2);return f.default.createElement("section",{className:`md-tile md-tile-hero ${r?"is-running":""}`},f.default.createElement("div",{className:"md-hero-copy"},f.default.createElement(ps,{className:`md-hero-title ${a?"":"is-idle"}`,label:n("\u6807\u9898"),value:d,disabled:!g,onCommit:D=>he([{op:"update_production",id:e.id,title:D}],{label:n("\u4FEE\u6539\u6807\u9898"),silent:!0})}),f.default.createElement("div",{className:"md-hero-stats"},m?f.default.createElement(yn,{icon:"pen",value:m,unit:n("\u5B57",{s:De(m,"","s")})}):null,c.length?f.default.createElement(yn,{icon:"film",value:c.length,unit:n("\u955C",{s:De(c.length,"","s")})}):null,h?f.default.createElement(yn,{icon:"clock",value:h,unit:n("\u79D2")}):null,x?f.default.createElement(yn,{icon:"image",value:x,unit:n("\u5F20\u56FE",{s:De(x,"","s")})}):null),g?f.default.createElement("div",{className:"md-hero-actions"},f.default.createElement("button",{type:"button",className:"md-pill is-primary",onClick:u},f.default.createElement(V,{name:"copy",size:14}),n(s?"\u590D\u5236\u6B63\u6587":"\u590D\u5236\u811A\u672C")),f.default.createElement("button",{type:"button",className:"md-pill",onClick:b,disabled:N},f.default.createElement(V,{name:"save",size:14}),N?n("\u4FDD\u5B58\u4E2D\u2026"):n("\u4FDD\u5B58")),f.default.createElement("button",{type:"button",className:"md-pill",onClick:()=>yi({src:a.cover?.src,text:a.coverText||a.title},a.title).catch(D=>pe(D.message,{error:!0}))},f.default.createElement(V,{name:"image",size:14}),n("\u4E0B\u8F7D\u5C01\u9762")),f.default.createElement("label",{className:"md-pill md-date-pill"},f.default.createElement(V,{name:"calendar",size:14}),e.scheduledAt?cn(e.scheduledAt):n("\u6392\u671F"),f.default.createElement("input",{type:"datetime-local","aria-label":n("\u6392\u671F"),value:fo(e.scheduledAt),onClick:D=>{try{D.currentTarget.showPicker()}catch{}},onChange:D=>{let $=D.target.value?new Date(D.target.value).toISOString():null;he([{op:"schedule_item",id:e.id,scheduledAt:$}],{label:n("\u4FEE\u6539\u6392\u671F"),silent:!0})}}))):null),f.default.createElement("div",{className:"md-collage"},f.default.createElement("div",{className:"md-collage-main"},f.default.createElement(gs,{production:a,item:e,onOpen:()=>i("cover"),onRetry:o?.imageReady&&a?.status==="done"&&a.cover?()=>ht(e.id,"cover"):void 0})),S?z.map((D,$)=>f.default.createElement("div",{key:$,className:`md-collage-side is-${$}`},f.default.createElement(ti,{asset:D,alt:D?.caption??n("\u914D\u56FE {n}",{n:$+1}),onOpen:D?.src?()=>i(`image:${$}`):void 0,onRetry:D&&o?.imageReady&&a?.status==="done"?()=>ht(e.id,`image:${$}`):void 0}))):null),f.default.createElement("div",{className:"md-hero-corner"},a?.savedAt?f.default.createElement(le,{icon:"folder",label:n("\u6253\u5F00\u4FDD\u5B58\u7684\u6587\u4EF6\u5939"),onClick:()=>_i(e.id)}):null,g&&!s?f.default.createElement(le,{icon:"refresh",label:n("\u91CD\u65B0\u6210\u7A3F"),onClick:I}):null,f.default.createElement(le,{icon:"gear",label:n("\u8BBE\u7F6E"),onClick:()=>B({settingsOpen:!0})}),f.default.createElement(le,{icon:"trash",label:n("\u5220\u9664\u8FD9\u6761\u7075\u611F"),onClick:()=>{he([{op:"delete_item",id:e.id}],{label:n("\u5220\u9664\u300A{title}\u300B",{title:e.title.slice(0,10)})}),Et()}})))}function bs({production:e,text:t,onView:i}){let o=f.default.useMemo(()=>t.split(/\n(?=##\s)/).map(s=>({text:s,heading:/^##\s+(.+)/.exec(s)?.[1]?.trim()??""})),[t]),a=e?.images??[],r=f.default.useMemo(()=>{let s=new Map;return a.forEach((l,d)=>{if(!l.src)return;let m=o.findIndex(c=>l.anchor&&c.heading===l.anchor);m<0&&(m=Math.min(o.length-1,Math.round((d+1)*o.length/(a.length+1)))),s.has(m)||s.set(m,[]),s.get(m).push({image:l,i:d})}),s},[a,o]);return f.default.createElement("div",{className:"md-article"},o.map((s,l)=>f.default.createElement(f.default.Fragment,{key:l},f.default.createElement("div",{className:"md-prose",dangerouslySetInnerHTML:{__html:Hn(s.text)}}),(r.get(l)??[]).map(({image:d,i:m})=>f.default.createElement("figure",{key:m,className:"md-article-figure"},f.default.createElement(ti,{asset:d,alt:d.caption,onOpen:()=>i(`image:${m}`)}),d.caption?f.default.createElement("figcaption",null,d.caption):null)))))}function xs({item:e,live:t,open:i,onToggle:o,onView:a,tileRef:r}){let s=e.production,l=s?.status==="running",d=s?.format==="post",m=n(d?"\u6B63\u6587":"\u811A\u672C"),c=f.default.useRef(null),[h,p]=f.default.useState(!1),[g,x]=f.default.useState(null),S=d?void 0:e.drafts?.script?.text,N=S||s?.article||"",[w,u]=f.default.useState(N);f.default.useEffect(()=>u(N),[N]);let b=N||(t?.text??"").replace(/^\s*#\s+.*\n?/,""),I=l&&!N;f.default.useEffect(()=>{I&&c.current&&(c.current.scrollTop=c.current.scrollHeight)},[b,I]),f.default.useEffect(()=>{N&&c.current&&(c.current.scrollTop=0)},[!!N]);let z=f.default.useRef(!1),D=async()=>{if(!z.current){if(w!==N){z.current=!0;let U=await he([!S&&s?.article?{op:"update_production",id:e.id,article:w}:{op:"save_draft",id:e.id,format:"script",text:w,keepIdea:e.status==="idea"}],{label:n("\u4FEE\u6539\u6587\u7AE0"),silent:!0});if(z.current=!1,!U||U.errors?.length)return}p(!1)}},$=async()=>{await navigator.clipboard.writeText(N),pe(n(d?"\u6B63\u6587\u5DF2\u590D\u5236":"\u811A\u672C\u5DF2\u590D\u5236"))},J=()=>{let U=window.getSelection(),E=U?.toString().trim();if(!E||E.length<4||!N||!c.current?.contains(U.anchorNode)){x(null);return}let T=U.getRangeAt(0).getBoundingClientRect(),y=r.current.getBoundingClientRect();x({text:E,x:Math.max(70,Math.min(T.left-y.left+T.width/2,y.width-70)),y:T.top-y.top})},v=pn(b);return f.default.createElement(f.default.Fragment,null,f.default.createElement("header",{className:"md-tile-head"},f.default.createElement("h2",null,m),f.default.createElement("span",{className:"md-grow"}),N?f.default.createElement(f.default.Fragment,null,h?f.default.createElement("button",{type:"button",className:"md-btn is-small",onClick:D},f.default.createElement(V,{name:"check",size:13}),n("\u5B8C\u6210")):f.default.createElement(le,{icon:"edit",label:n("\u76F4\u63A5\u4FEE\u6539"),onClick:()=>p(!0)}),f.default.createElement(le,{icon:"copy",label:n(d?"\u590D\u5236\u6B63\u6587":"\u590D\u5236\u811A\u672C"),onClick:$}),f.default.createElement(le,{icon:i?"close":"expand",label:i?n("\u6536\u8D77"):n("\u653E\u5927\u9605\u8BFB"),onClick:o})):null),h?f.default.createElement("textarea",{className:"md-article-edit","aria-label":m,value:w,onChange:U=>u(U.target.value),onBlur:D}):b?f.default.createElement("div",{className:"md-article-scroll",ref:c,onMouseUp:J,onScroll:()=>x(null)},i||d?f.default.createElement(bs,{production:s,text:b,onView:a}):f.default.createElement("div",{className:"md-prose",dangerouslySetInnerHTML:{__html:Hn(b)}})):f.default.createElement("div",{className:`md-skeleton ${l?"":"is-still"}`,"aria-hidden":"true"},Array.from({length:12},(U,E)=>f.default.createElement("i",{key:E}))),g?f.default.createElement("button",{type:"button",className:"md-pick",style:{left:g.x,top:g.y},onMouseDown:U=>U.preventDefault(),onClick:()=>{dr(n("\u8FD9\u6BB5"),g.text),x(null),window.getSelection()?.removeAllRanges()}},f.default.createElement(V,{name:"chat",size:12}),n("\u8BA9\u52A9\u624B\u6539\u8FD9\u6BB5")):null,v&&I?f.default.createElement("span",{className:"md-tile-foot"},n("{n} \u5B57",{n:v,s:De(v,"","s")})):null)}function vs({item:e,live:t,count:i,open:o,onToggle:a,onView:r}){let s=Q(p=>p.settings?.imageReady),l=e.production?.shots??[],d=t?.visuals??[],m=l.length?l:Array.from({length:Math.max(i,d.length)},(p,g)=>({no:g+1,visual:d[g]?lr(d[g]):"",status:e.production?.status==="running"?"pending":"idle"})),c=async()=>{let p=l.map((g,x)=>n(`{no}. {shot}\uFF5C{sec} \u79D2
\u753B\u9762\uFF1A{visual}
\u53E3\u64AD\uFF1A{voice}`,{no:x+1,shot:n(g.shot),sec:g.seconds,visual:g.visual,voice:g.voice})).join(`

`);await navigator.clipboard.writeText(p),pe(n("\u5206\u955C\u811A\u672C\u5DF2\u590D\u5236"))},h=l.reduce((p,g)=>p+(g.seconds??0),0);return f.default.createElement(f.default.Fragment,null,f.default.createElement("header",{className:"md-tile-head"},f.default.createElement("h2",null,n("\u5206\u955C\u5934\u811A\u672C")),h?f.default.createElement("span",{className:"md-tile-meta"},n("\u7EA6 {n} \u79D2",{n:h})):null,f.default.createElement("span",{className:"md-grow"}),l.length?f.default.createElement(f.default.Fragment,null,f.default.createElement(le,{icon:"copy",label:n("\u590D\u5236\u5206\u955C\u811A\u672C"),onClick:c}),f.default.createElement(le,{icon:o?"close":"expand",label:o?n("\u6536\u8D77"):n("\u653E\u5927"),onClick:a})):null),f.default.createElement("div",{className:"md-shots",style:{"--rows2":Math.ceil(m.length/2),"--rows3":Math.ceil(m.length/3)}},m.map((p,g)=>f.default.createElement("figure",{key:g,className:"md-shot"},f.default.createElement(ti,{asset:p,paper:!0,alt:p.visual,mark:String(p.no??g+1).padStart(2,"0"),onOpen:p.src?()=>r(`shot:${g}`):void 0,onRetry:s&&e.production?.status==="done"&&p.prompt!==void 0?()=>ht(e.id,`shot:${g}`):void 0}),f.default.createElement("figcaption",null,f.default.createElement("span",{className:"md-shot-meta"},f.default.createElement("b",null,String(p.no??g+1).padStart(2,"0")),p.shot?` ${n(p.shot)} \xB7 ${n("{n} \u79D2",{n:p.seconds})}`:""),f.default.createElement("p",null,p.voice||p.visual))))))}function ys(e){return[...e?.cover?.src||e?.cover?[{target:"cover",asset:e.cover,label:n("\u89C6\u9891\u5C01\u9762")}]:[],...(e?.images??[]).map((t,i)=>({target:`image:${i}`,asset:t,label:n("\u914D\u56FE {n}",{n:i+1}),note:t.caption})),...(e?.shots??[]).map((t,i)=>({target:`shot:${i}`,asset:t,label:n("\u7B2C {n} \u955C",{n:i+1}),note:[t.visual,t.voice].filter(Boolean).join(" \xB7 "),paper:!0}))]}function ks({item:e,target:t,onChange:i,onClose:o}){let a=Q(m=>m.settings?.imageReady),r=ys(e.production).filter(m=>m.asset?.src||ut(m.asset)),s=Math.max(0,r.findIndex(m=>m.target===t)),l=r[s],d=f.default.useRef(null);return f.default.useEffect(()=>{let m=c=>{c.key==="Escape"&&(c.preventDefault(),o()),c.key==="ArrowRight"&&r[s+1]&&i(r[s+1].target),c.key==="ArrowLeft"&&r[s-1]&&i(r[s-1].target)};return window.addEventListener("keydown",m,!0),()=>window.removeEventListener("keydown",m,!0)},[s,r,i,o]),f.default.useLayoutEffect(()=>{Lt()||d.current?.animate([{opacity:0,transform:"scale(.94)"},{opacity:1,transform:"none"}],{duration:qt.duration,easing:qt.easing})},[]),l?f.default.createElement("div",{className:"md-viewer",role:"dialog","aria-label":l.label,onClick:m=>{m.target===m.currentTarget&&o()}},f.default.createElement("div",{className:"md-viewer-card",ref:d},f.default.createElement("div",{className:`md-viewer-image ${l.paper?"is-paper":""}`},l.asset.src?f.default.createElement("img",{key:l.asset.src,src:l.asset.src,alt:l.label}):null,ut(l.asset)?f.default.createElement("span",{className:"md-viewer-busy"},f.default.createElement("span",{className:"md-shimmer"},n("\u6B63\u5728\u91CD\u753B\u2026"))):null),f.default.createElement("footer",null,f.default.createElement("div",{className:"md-viewer-text"},f.default.createElement("b",null,l.label),l.note?f.default.createElement("span",null,l.note):null),f.default.createElement(le,{icon:"chevL",label:n("\u4E0A\u4E00\u5F20"),disabled:!r[s-1],onClick:()=>r[s-1]&&i(r[s-1].target)}),f.default.createElement(le,{icon:"chevR",label:n("\u4E0B\u4E00\u5F20"),disabled:!r[s+1],onClick:()=>r[s+1]&&i(r[s+1].target)}),f.default.createElement("button",{type:"button",className:"md-pill",onClick:()=>{dr(l.label),o()}},f.default.createElement(V,{name:"chat",size:13}),n("\u8BA9\u52A9\u624B\u6539")),a?f.default.createElement("button",{type:"button",className:"md-pill",disabled:ut(l.asset),onClick:()=>ht(e.id,l.target)},f.default.createElement(V,{name:"refresh",size:13}),n("\u91CD\u753B")):null,l.asset.src?f.default.createElement("a",{className:"md-pill",href:l.asset.src,download:!0},f.default.createElement(V,{name:"save",size:13}),n("\u4E0B\u8F7D")):null,f.default.createElement(le,{icon:"close",label:n("\u5173\u95ED"),onClick:o})))):null}function ws({item:e,live:t}){let i=Q(N=>N.settings),[o,a]=f.default.useState(null),[r,s]=f.default.useState(null),l=f.default.useRef(null),d=f.default.useRef({}),m=f.default.useRef(null),c=f.default.useRef(null),h=f.default.useRef(!1),p=N=>{let w=l.current.getBoundingClientRect(),u=d.current[N].getBoundingClientRect();c.current={left:`${u.left-w.left}px`,top:`${u.top-w.top}px`,width:`${u.width}px`,height:`${u.height}px`},a(N)},g=f.default.useCallback(()=>{a(N=>{if(!N||h.current)return N;let w=d.current[N];if(Lt()||!w||!c.current)return null;h.current=!0;let u=l.current.getBoundingClientRect(),b=w.animate([{left:"0px",top:"0px",width:`${u.width}px`,height:`${u.height}px`},c.current],{duration:qt.duration,easing:qt.easing,fill:"forwards"});return b.onfinish=()=>{h.current=!1,b.cancel(),a(null)},N})},[]),x=N=>o===N?g():p(N);f.default.useLayoutEffect(()=>{if(!o||!c.current||Lt())return;let N=l.current.getBoundingClientRect();d.current[o]?.animate([c.current,{left:"0px",top:"0px",width:`${N.width}px`,height:`${N.height}px`}],{duration:$t.duration,easing:$t.easing})},[o]),f.default.useEffect(()=>{if(!o)return;let N=w=>{w.key==="Escape"&&!r&&(w.preventDefault(),g())};return window.addEventListener("keydown",N,!0),()=>window.removeEventListener("keydown",N,!0)},[o,r,g]);let S=N=>({ref:w=>{d.current[N]=w,N==="article"&&(m.current=w)},className:`md-tile md-tile-${N} ${o===N?"is-open":""}`});return f.default.createElement("div",{className:"md-sheet"},f.default.createElement("div",{className:`md-bento ${o?"has-open":""}`,ref:l},f.default.createElement(hs,{item:e,live:t,onView:s}),f.default.createElement("section",{...S("article")},f.default.createElement(xs,{item:e,live:t,open:o==="article",onToggle:()=>x("article"),onView:s,tileRef:m})),f.default.createElement("section",{...S("shots")},f.default.createElement(vs,{item:e,live:t,count:i?.shotCountMode==="fixed"?i.shotCount:0,open:o==="shots",onToggle:()=>x("shots"),onView:s}))),r?f.default.createElement(ks,{item:e,target:r,onChange:s,onClose:()=>s(null)}):null)}function Ss({item:e,action:t,close:i}){let o=pt(e,t),[a,r]=f.default.useState(null),[s,l]=f.default.useState(!1);if(!o)return f.default.createElement("p",{role:"status"},"\u8FD9\u5F20\u5361\u7247\u7684\u5185\u5BB9\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u3002");let d=Object.fromEntries(o.fields.map(({key:p})=>[p,o.owner[p]||""])),m=o.locked||!a?d:a.values,c=!!(a&&Object.keys(m).some(p=>a.values[p]!==a.expected[p]));async function h(p){if(p.preventDefault(),s||o.locked||!c)return;l(!0);let g=await he([{op:"edit_canvas_document",id:e.id,target:t,expected:a.expected,values:m}],{label:"\u7F16\u8F91\u753B\u5E03\u5185\u5BB9",silent:!0});l(!1),g&&!g.errors?.length&&i()}return f.default.createElement("form",{className:"md-form",onSubmit:h},o.owner.src&&o.assetTarget?f.default.createElement("img",{className:"md-board-art",src:o.owner.src,alt:"\u5F53\u524D\u753B\u7A3F"}):null,o.fields.map(({key:p,label:g,limit:x})=>f.default.createElement("label",{className:"md-field",key:p},f.default.createElement("span",null,g),f.default.createElement("textarea",{rows:o.fields.length>1?3:10,maxLength:x,value:m[p],readOnly:o.locked,onChange:S=>r({expected:a?.expected||d,values:{...m,[p]:S.target.value}})}))),f.default.createElement("div",{className:"md-form-foot"},o.assetTarget&&f.default.createElement("button",{type:"button",className:"md-btn",disabled:s||c||o.locked,onClick:()=>ht(e.id,o.assetTarget)},o.locked?"\u751F\u6210\u4E2D":o.owner.src?"\u91CD\u65B0\u751F\u56FE":"\u751F\u6210\u56FE\u7247"),f.default.createElement("button",{type:"submit",className:"md-btn is-primary",disabled:!c||s||o.locked},s?"\u4FDD\u5B58\u4E2D\u2026":"\u4FDD\u5B58\u4FEE\u6539")))}function Ns({item:e,live:t,settings:i}){let o=Q(A=>A.studioDock),a=Q(A=>A.model),[r,s]=f.default.useState(""),[l,d]=f.default.useState(null),[m,c]=f.default.useState(null),[h,p]=f.default.useState(!1),g=f.default.useRef(null),x=f.default.useRef(!1),S=e.videoProject?.shots||[],N=e.production,w=N?.status==="running",u=!!(e.drafts?.script?.text||N?.article||w),b=n(N?.format==="post"?"\u56FE\u6587\u7A3F":"\u811A\u672C\u4E0E\u7A3F\u4EF6"),I=e.kind==="video"||[...e.materials||[],...e.creativeReferences||[]].some(A=>A.kind==="video"),z="deepoperation.chat."+e.id,[D,$]=f.default.useState(()=>localStorage.getItem(z)||"main"),J=[{id:"main"},...e.chatThreads||[]],v=J.some(A=>A.id===D)?D:"main",U=Q(A=>A.state.chat),E=f.default.useRef(!1);function T(A){c(null),B({chatQuote:null}),$(A),localStorage.setItem(z,A)}async function y(){if(!E.current){E.current=!0;try{let A=await te("chat/threads",{itemId:e.id});B(Y=>({state:{...Y.state,items:Y.state.items.map(ue=>ue.id===e.id?{...ue,chatThreads:A.threads}:ue)}})),T(A.id)}catch(A){pe(A.message,{error:!0})}finally{E.current=!1}}}let k=Q(A=>!!(A.projectChats[et(e.id,v)]?.active||A.thinking&&A.thinkingItemId===e.id)),_=ar(e.id,k||S.some(A=>["submitting","processing"].includes((A.videoTask||A.video)?.status))),G=f.default.useCallback(async()=>{if(!x.current){x.current=!0;try{await g.current?.flush(),fe().focusId===e.id&&Et()}catch(A){pe(A.message,{error:!0,title:n("\u4FDD\u5B58\u753B\u5E03\u5931\u8D25")})}finally{x.current=!1}}},[e.id]);f.default.useEffect(()=>{let A=Y=>{if(Y.key==="Escape"&&r&&!document.querySelector(".md-dialog-mask")){s("");return}Y.key==="Escape"&&!Y.defaultPrevented&&!document.querySelector(".md-tile.is-open,.md-viewer,.md-dialog-mask")&&!/^(INPUT|TEXTAREA|SELECT)$/.test(Y.target.tagName)&&G()};return window.addEventListener("keydown",A),()=>window.removeEventListener("keydown",A)},[G,r]);let ee=(A,Y)=>{if(A==="workflows"){s("workflows");return}if(s(""),B({studioDock:!1}),A==="draft"&&Y?.text==="\u67E5\u770B\u56FE\u6587\u7A3F"&&(A="article"),A==="draft"&&Y?.text==="\u67E5\u770B\u811A\u672C"&&(A="script"),Y&&!Y.nodeId&&["article","script"].includes(A)&&pt(e,A)){s(A);return}(A!=="canvas"||Y?.nodeId)&&d({target:Y?.nodeId||Y?.card||A,canvasId:Y?.canvasId,requestId:crypto.randomUUID()})},me=/^shot:(\d+)$/.test(r)?Number(r.slice(5)):null,L=A=>{(pt(e,A)||["materials","plan","draft"].includes(A)||/^shot:\d+$/.test(A)&&S[Number(A.slice(5))])&&s(A)},Z=async(A,Y,ue)=>{try{let xe=await te("project/materials?id="+encodeURIComponent(e.id));if(fe().focusId!==e.id)return;let P=[...xe.references,...xe.materials].find(oe=>oe.itemId===e.id&&oe.shotIndex===Y&&(ue?oe.versionId===ue:oe.kind==="text"));if(!P)throw new Error("\u8FD9\u4EFD\u5206\u955C\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u3002");B({chatQuote:{label:P.title,material:P,shot:{index:Y,versionId:ue}},studioDock:!0})}catch(xe){pe(xe.message,{error:!0})}},ne=e.videoProject?.openfilmExport;return f.default.createElement(f.default.Fragment,null,f.default.createElement("header",{className:"md-project-toolbar"},f.default.createElement(le,{icon:"chevL",label:"\u8FD4\u56DE\u521B\u4F5C\u9879\u76EE",onClick:G}),f.default.createElement("h1",{title:e.title},e.title||"\u672A\u547D\u540D\u9879\u76EE"),f.default.createElement("nav",{className:"md-board-links","aria-label":"\u753B\u5E03\u5206\u533A"},f.default.createElement("button",{type:"button",onClick:()=>ee("materials")},"\u53C2\u8003\u8D44\u6599"),f.default.createElement("button",{type:"button",onClick:()=>ee("documents")},"\u6587\u6863"),f.default.createElement("button",{type:"button",onClick:()=>s("workflows")},"\u5DE5\u4F5C\u6D41"),S.length?f.default.createElement("button",{type:"button",onClick:()=>ee("video")},"\u5206\u955C ",S.length):null),f.default.createElement("select",{className:"md-board-jump",value:"","aria-label":"\u753B\u5E03\u5BFC\u822A",onChange:A=>{let Y=A.target.value;Y==="workflows"?s("workflows"):Y.startsWith("open-")?L(Y.slice(5)):ee(Y)}},f.default.createElement("option",{value:"",disabled:!0},"\u753B\u5E03\u5BFC\u822A"),f.default.createElement("optgroup",{label:"\u5B9A\u4F4D\u5230\u753B\u5E03"},f.default.createElement("option",{value:"materials"},"\u53C2\u8003\u8D44\u6599"),f.default.createElement("option",{value:"documents"},"\u521B\u4F5C\u6587\u6863"),S.length>0&&f.default.createElement("option",{value:"video"},"\u5206\u955C\u955C\u5934 \xB7 ",S.length),S.map((A,Y)=>f.default.createElement("option",{key:Y,value:"shot:"+Y},n("\u7B2C {n} \u955C",{n:Y+1})))),f.default.createElement("optgroup",{label:"\u521B\u4F5C"},f.default.createElement("option",{value:"workflows"},"\u8FD0\u884C ComfyUI \u5DE5\u4F5C\u6D41"),f.default.createElement("option",{value:"open-materials"},"\u7F16\u8F91\u7B80\u62A5\u4E0E\u7D20\u6750"),f.default.createElement("option",{value:"open-draft"},"\u521B\u4F5C\u7A3F\u4EF6"),f.default.createElement("option",{value:"open-plan"},"\u5206\u955C\u8BBE\u8BA1\u4E0E\u8BBE\u7F6E"))),ne?.src?f.default.createElement("a",{className:"md-btn is-small",href:ne.src,download:`${ne.title}.mp4`},n("\u4E0B\u8F7D\u6210\u7247")):null,f.default.createElement("button",{type:"button",className:"md-btn is-small md-chat-toggle","aria-expanded":o,onClick:()=>B({studioDock:!o})},f.default.createElement(V,{name:o?"scatter":"chat",size:15}),o?n("\u753B\u5E03"):n("\u5BF9\u8BDD")),f.default.createElement(le,{icon:"gear",label:n("\u8BBE\u7F6E"),onClick:()=>B({settingsOpen:!0})})),f.default.createElement("div",{className:`md-workspace-split ${o?"chat-open":""}`},f.default.createElement("main",{className:"md-workspace-canvas","aria-label":"\u9879\u76EE\u753B\u5E03"},f.default.createElement(rr,{ref:g,item:e,focus:l,onCard:L,onFocusDone:A=>d(Y=>Y?.requestId===A?null:Y)}),r?f.default.createElement("aside",{className:"md-board-panel","aria-label":"\u753B\u5E03\u5361\u7247\u7F16\u8F91\u5668"},f.default.createElement("header",null,f.default.createElement("h2",null,r==="workflows"?"ComfyUI \u5DE5\u4F5C\u6D41":me!=null?`\u7F16\u8F91\u7B2C ${me+1} \u955C`:r==="plan"?"\u5206\u955C\u8BBE\u8BA1":r==="materials"?"\u9879\u76EE\u7D20\u6750":pt(e,r)?.assetTarget?"\u753B\u7A3F":pt(e,r)?.fields[0]?.label||b),f.default.createElement(le,{icon:"close",label:"\u5173\u95ED\u5361\u7247\u7F16\u8F91\u5668",onClick:()=>s("")})),f.default.createElement("div",{className:"md-board-inspector"},r==="workflows"?f.default.createElement(Ro,{key:e.id,id:e.id,onResult:A=>ee("asset:"+A)}):r==="materials"?f.default.createElement(fs,{item:e,live:t,settings:i,onReference:c}):pt(e,r)?f.default.createElement(Ss,{key:r,item:e,action:r,close:()=>s("")}):r==="plan"||me!=null?f.default.createElement(sr,{key:r,item:e,shotIndex:me,onVideo:A=>ee("shot-video:"+A),onReference:(...A)=>{Z(...A),s("")}}):u?f.default.createElement("div",{className:"md-workspace-sheet"},f.default.createElement(ws,{item:e,live:t})):f.default.createElement("button",{type:"button",className:"md-btn is-primary",onClick:()=>Yt(e.id)},"\u4E00\u952E\u6210\u7A3F"))):null),f.default.createElement("aside",{className:"md-studio-chat","aria-label":"\u521B\u4F5C\u5BF9\u8BDD"},f.default.createElement(Go,null),f.default.createElement(Bn,{key:et(e.id,v),threadId:v,itemId:e.id,creative:!0,planning:_,defaultModel:a,workflowSuggestion:e.videoIntent==="reference"&&!S.length?{name:"reference",message:e.body||n("\u5206\u6790\u53C2\u8003\u7247\u5E76\u751F\u6210\u5206\u955C")}:null,head:f.default.createElement("div",{className:"md-chat-threads"},f.default.createElement("select",{"aria-label":"\u5207\u6362\u9879\u76EE\u5BF9\u8BDD",value:v,onChange:A=>T(A.target.value)},J.map(({id:A},Y)=>f.default.createElement("option",{key:A,value:A},U.find(ue=>ue.role==="user"&&Ye(ue,e.id,A))?.text.slice(0,24)||(Y?"\u65B0\u5BF9\u8BDD "+(Y+1):"\u521B\u4F5C\u52A9\u624B")))),f.default.createElement(le,{icon:"plus",label:"\u65B0\u5EFA\u9879\u76EE\u5BF9\u8BDD",onClick:y})),suggestions:w?[]:S.length?[n("\u53EA\u68C0\u67E5\u5206\u955C\u8854\u63A5\uFF0C\u6309\u955C\u53F7\u7ED9\u51FA\u5EFA\u8BAE")]:u?[]:[I?n("\u6839\u636E\u89C6\u9891\u751F\u6210\u56FE\u6587\u5E16\u5B50"):"\u6839\u636E\u7B80\u62A5\u751F\u6210\u56FE\u6587\u5E16\u5B50","\u6839\u636E\u7B80\u62A5\u5199\u4E00\u4EFD\u89C6\u9891\u811A\u672C","\u6839\u636E\u7B80\u62A5\u751F\u6210\u5206\u955C"],placeholder:"\u544A\u8BC9\u6211\u8981\u521B\u5EFA\u4EC0\u4E48\uFF0C\u6216\u9009\u4E2D\u753B\u5E03\u8282\u70B9\u540E\u63CF\u8FF0\u4FEE\u6539\u8981\u6C42",onReference:c,referenceOpen:!!m,disabled:h,onReceipt:ee}))),m?f.default.createElement(tr,{itemId:e.id,opener:m,onBusy:p,onClose:c}):null)}function mr(){let e=Q(s=>s.focusId),t=Q(s=>s.state?.items.find(l=>l.id===s.focusId)),i=Q(s=>s.sheetOrigin),o=Q(s=>s.live[s.focusId]),a=Q(s=>s.settings),r=f.default.useRef(null);return f.default.useLayoutEffect(()=>{let s=r.current;if(!(!e||!s||Lt()))if(i){let l=s.getBoundingClientRect(),d=`inset(${i.y-l.top}px ${l.right-i.x-i.w}px ${l.bottom-i.y-i.h}px ${i.x-l.left}px round 20px)`;s.animate([{clipPath:d},{clipPath:"inset(0px 0px 0px 0px round 0px)"}],{duration:$t.duration,easing:$t.easing})}else s.animate([{opacity:0,transform:"translateY(10px)"},{opacity:1,transform:"none"}],{duration:320,easing:"ease-out"})},[e]),f.default.useEffect(()=>{e&&!t&&Et()},[e,t]),t?f.default.createElement("div",{className:"md-studio",ref:r,"aria-label":"\u521B\u4F5C\u9879\u76EE"},f.default.createElement(Ns,{key:t.id,item:t,live:o,settings:a})):null}var cr=`/* \u6240\u6709\u989C\u8272\u8D70 DSH \u8BED\u4E49 token\uFF0C\u660E\u6697\u4E3B\u9898\u7531\u5BBF\u4E3B\u8D1F\u8D23\u3002\u5706\u89D2\u9075\u5FAA DSH \u7EDF\u4E00\u5706\u89D2\u89C4\u8303\u3002 */
.md-root {
  --ink: var(--dsw-alias-label-primary);
  --ink2: var(--dsw-alias-label-secondary);
  --ink3: var(--dsw-alias-label-tertiary);
  --ink4: var(--dsw-alias-label-caption);
  --on-primary: var(--dsw-alias-label-primary-inverted);
  --primary: var(--dsw-alias-button-primary-fill);
  --primary-hover: var(--dsw-alias-button-primary-hover);
  --line: var(--dsw-alias-border-l2);
  --line-strong: var(--dsw-alias-border-l4);
  --hover: var(--dsw-alias-interactive-bg-hover);
  --active: var(--dsw-alias-interactive-bg-active);
  --bg: var(--dsw-alias-bg-base);
  --card: var(--dsw-alias-bg-layer-2);
  --accent: var(--dsw-alias-link);
  --glass: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 72%, transparent);
  --serif: "Songti SC", "STSong", "Noto Serif SC", "Source Han Serif SC", Georgia, serif;
  --latin-serif: "Iowan Old Style", "Palatino", Georgia, "Songti SC", serif;
  --ease: cubic-bezier(.2, .8, .2, 1);
  --r-xs: var(--dsw-radius-xs, 4px);
  --r-sm: var(--dsw-radius-sm, 8px);
  --r-md: var(--dsw-radius-md, 12px);
  --r-lg: var(--dsw-radius-lg, 16px);
  --r-xl: var(--dsw-radius-xl, 20px);
  --r-panel: var(--dsw-radius-panel, 28px);
  --dock-w: 336px;
  position: relative;
  display: flex;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: clip;
  background: var(--bg);
  color: var(--ink);
  font-family: var(--dsw-font-family);
  font-size: 14px;
  line-height: 22px;
  -webkit-font-smoothing: antialiased;
}
.md-root *, .md-root *::before, .md-root *::after { box-sizing: border-box; }
:where(.md-root) button { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; text-align: inherit; }
:where(.md-root) button:disabled { cursor: default; }
:where(.md-root) :is(h1, h2, h3, p, dl, dd, ul, ol, blockquote) { margin: 0; padding: 0; }
:where(.md-root) :is(ul, ol) { list-style: none; }
.md-root :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
:where(.md-root) :is(input, textarea, select) { font: inherit; color: inherit; }
/* \u4E0B\u62C9\u6846\u5F39\u51FA\u7684\u9009\u9879\u5217\u8868\u7531\u7CFB\u7EDF\u7ED8\u5236\uFF0C\u4E0D\u8BA4\u9875\u9762\u989C\u8272\uFF1A\u8DDF\u7740 DSH \u7684\u6DF1\u8272\u4E3B\u9898\u5207\u6362\u914D\u8272\u65B9\u6848\uFF0C\u518D\u7ED9\u9009\u9879\u672C\u8EAB\u4E0A\u8272\u515C\u5E95 */
body[data-ds-dark-theme] .md-root { color-scheme: dark; }
.md-root :is(option, optgroup) { background-color: var(--card); color: var(--ink); }
.md-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.md-muted { color: var(--ink3); }
.md-nowrap { white-space: nowrap; }

/* \u80CC\u666F\u4F7F\u7528\u9759\u6001\u6E10\u53D8 */
.md-ambient {
  position: absolute; inset: 0; pointer-events: none; opacity: .5;
  background:
    radial-gradient(circle at 10% 4%, color-mix(in srgb, #d9e4ff 42%, var(--bg)), transparent 32vmax),
    radial-gradient(circle at 96% 15%, color-mix(in srgb, #f6e2ef 42%, var(--bg)), transparent 32vmax),
    radial-gradient(circle at 50% 106%, color-mix(in srgb, #e2f3e0 42%, var(--bg)), transparent 32vmax);
}

.md-main { position: relative; flex: 1; min-width: 0; display: flex; flex-direction: column; }
.md-topbar {
  position: absolute; z-index: 30; left: 0; right: 0; top: 0;
  display: flex; align-items: center; gap: 8px;
  padding: 14px 18px 14px max(18px, var(--dsh-frame-leading-clearance, 0px));
  pointer-events: none;
}
.md-topbar > * { pointer-events: auto; }
.md-nav { display: flex; flex: 0 1 auto; min-width: 0; overflow-x: auto; scrollbar-width: none; gap: 2px; padding: 4px; border-radius: var(--r-lg); background: var(--glass); backdrop-filter: blur(24px) saturate(160%); box-shadow: var(--dsw-elevation-soft); }
.md-nav::-webkit-scrollbar { display: none; }
.md-nav button { height: 32px; padding: 0 13px; border-radius: var(--r-md); color: var(--ink2); font-size: 13px; line-height: 32px; transition: background .18s var(--ease), color .18s var(--ease); white-space: nowrap; }
.md-nav button:hover { background: var(--hover); color: var(--ink); }
.md-nav button.is-on { background: var(--primary); color: var(--on-primary); }
.md-sample { height: 28px; padding: 0 11px; border-radius: var(--r-sm); color: var(--ink3); font-size: 12px; line-height: 28px; background: var(--glass); backdrop-filter: blur(24px); box-shadow: var(--dsw-elevation-soft); white-space: nowrap; }
.md-sample:hover { color: var(--ink); }
.md-open-dock { display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 13px; border-radius: var(--r-md); background: var(--glass); backdrop-filter: blur(24px); box-shadow: var(--dsw-elevation-soft); white-space: nowrap; font-size: 13px; }
.md-open-dock:hover { background: var(--card); }

.md-content { flex: 1; min-height: 0; position: relative; animation: md-rise .45s var(--ease) both; }
.md-integrated-panel { height: 100%; overflow: auto; padding-top: 68px; }
.md-workbench-settings { max-width: 720px; padding: 24px; }
.md-root .md-workbench-settings h2 { margin: 0 0 24px; font-size: 24px; line-height: 32px; }
@keyframes md-rise { from { opacity: 0; transform: translateY(8px); } }
.md-loading { height: 100%; display: flex; align-items: center; justify-content: center; color: var(--ink3); }
.md-shimmer { background: linear-gradient(100deg, var(--ink3) 30%, var(--ink) 50%, var(--ink3) 70%); background-size: 220% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: md-shimmer 1.6s linear infinite; }
@keyframes md-shimmer { to { background-position: -220% 0; } }

/* \u6309\u94AE\u4E0E\u57FA\u7840\u63A7\u4EF6 */
.md-icon-btn { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 32px; height: 32px; border-radius: var(--r-md); color: var(--ink2); transition: background .15s, color .15s; }
.md-icon-btn:hover { background: var(--hover); color: var(--ink); }
.md-icon-btn.is-active { background: var(--active); color: var(--ink); }
.md-topbar .md-icon-btn { background: var(--glass); backdrop-filter: blur(24px); box-shadow: var(--dsw-elevation-soft); width: 36px; height: 36px; }
.md-root .md-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 36px; padding: 0 14px; border-radius: var(--r-md); border: .5px solid var(--line-strong); background: var(--card); font-size: 13px; line-height: 20px; white-space: nowrap; transition: background .15s, transform .25s var(--ease), border-color .15s; }
.md-root .md-btn:hover { background: var(--hover); }
.md-root .md-btn:active { transform: scale(.97); }
.md-root .md-btn:disabled { opacity: .5; }
.md-root .md-btn.is-primary { background: var(--primary); color: var(--on-primary); border-color: transparent; }
.md-root .md-btn.is-primary:hover { background: var(--primary-hover); }
.md-root .md-btn.is-small { height: 28px; padding: 0 10px; border-radius: var(--r-sm); font-size: 12px; }
.md-root .md-btn.is-wide { width: 100%; }
.md-root .md-btn.is-danger { color: #d13c35; border-color: color-mix(in srgb, #d13c35 40%, transparent); }
.md-root .md-btn.is-open { box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 50%, transparent); }
.md-root .md-btn.is-busy { opacity: .7; }
.md-round { display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 50%; corner-shape: round; flex: none; }
.md-root .md-round.is-primary { background: var(--primary); color: var(--on-primary); transition: transform .3s var(--ease), background .15s; }
.md-root .md-round.is-primary:hover { background: var(--primary-hover); transform: rotate(90deg); }
.md-send { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 50%; corner-shape: round; flex: none; }
.md-root .md-send { background: var(--primary); color: var(--on-primary); transition: opacity .15s, transform .2s var(--ease); }
.md-root .md-send:disabled { opacity: .28; }
.md-root .md-send:not(:disabled):hover { transform: translateY(-1px); }
.md-seg { display: inline-flex; gap: 0; padding: 4px; border-radius: var(--r-md); background: var(--hover); flex: none; }
.md-seg button { display: inline-flex; align-items: center; justify-content: center; gap: 5px; height: 28px; min-width: 32px; padding: 0 10px; border-radius: var(--r-sm); color: var(--ink3); font-size: 12px; transition: background .2s var(--ease), color .2s; white-space: nowrap; }
.md-seg button:hover { color: var(--ink); }
.md-topbar .md-seg { background: var(--glass); backdrop-filter: blur(24px) saturate(160%); box-shadow: var(--dsw-elevation-soft); }
.md-seg button.is-on { background: var(--card); color: var(--ink); box-shadow: var(--dsw-elevation-soft); }

@keyframes md-draw { to { stroke-dashoffset: 0; } }
@keyframes md-fade { from { opacity: 0; } }
.md-dot { flex: none; width: 7px; height: 7px; border-radius: 50%; corner-shape: round; background: var(--ink4); }
.md-dot.status-outline { background: #d39a2c; }
.md-dot.status-draft { background: #4176e6; }
.md-dot.status-ready { background: #8a5fe0; }
.md-dot.status-published { background: #2fa36c; }
.md-status { display: inline-block; padding: 0 8px; border-radius: 999px; corner-shape: round; background: var(--hover); color: var(--ink2); font-size: 11.5px; line-height: 20px; white-space: nowrap; }
.md-status.status-outline { background: color-mix(in srgb, #d39a2c 16%, transparent); }
.md-status.status-draft { background: color-mix(in srgb, #4176e6 14%, transparent); }
.md-status.status-ready { background: color-mix(in srgb, #8a5fe0 14%, transparent); }
.md-status.status-published { background: color-mix(in srgb, #2fa36c 16%, transparent); }

.md-inline-pic { display: inline-block; width: 36px; height: 36px; vertical-align: -7px; border-radius: 50%; corner-shape: round; object-fit: cover; box-shadow: var(--dsw-elevation-soft); margin: 0 2px; }
.md-inline-pic.is-empty { background: var(--hover); }

/* \u90AE\u7968\uFF1A\u7528\u906E\u7F69\u6253\u51FA\u9F7F\u5B54 */
.md-stamp {
  --s: 9px; --hole: 2.4px;
  position: relative; display: block; width: 100%; aspect-ratio: 4 / 5; overflow: hidden; background: var(--card);
  -webkit-mask: radial-gradient(circle var(--hole), transparent 97%, #000) calc(var(--s) / -2) calc(var(--s) / -2) / var(--s) var(--s), linear-gradient(#000 0 0) center / calc(100% - var(--s)) calc(100% - var(--s)) no-repeat;
  mask: radial-gradient(circle var(--hole), transparent 97%, #000) calc(var(--s) / -2) calc(var(--s) / -2) / var(--s) var(--s), linear-gradient(#000 0 0) center / calc(100% - var(--s)) calc(100% - var(--s)) no-repeat;
  transition: transform .35s cubic-bezier(.2, 1.4, .4, 1);
  filter: drop-shadow(0 1px 1px rgb(0 0 0 / .1));
}
button.md-stamp:not(:disabled):hover { transform: scale(1.08) rotate(-2deg); }
.md-stamp img { display: block; width: 100%; height: 100%; object-fit: cover; }
.md-stamp i { position: absolute; right: 7px; top: 7px; min-width: 15px; padding: 0 4px; border-radius: 999px; corner-shape: round; background: rgb(0 0 0 / .62); color: #fff; font-style: normal; font-size: 10px; line-height: 15px; text-align: center; }
.md-stamp.is-type { display: flex; align-items: center; justify-content: center; font-family: var(--serif); font-size: 22px; line-height: 1; color: rgb(0 0 0 / .7); }
.md-stamp.is-blank { background: var(--hover); color: var(--ink2); display: flex; align-items: center; justify-content: center; filter: none; }
.md-stamp.is-today { background: var(--primary); color: var(--on-primary); animation: md-breathe 2.6s ease-in-out infinite; }
@keyframes md-breathe { 50% { opacity: .68; } }
.tone-0 { background-color: #f6e2d5; } .tone-1 { background-color: #dfe7fb; } .tone-2 { background-color: #dcf0df; } .tone-3 { background-color: #f6dfe9; } .tone-4 { background-color: #efe9cf; } .tone-5 { background-color: #e6dff7; }

.md-thumb { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: var(--r-sm); overflow: hidden; background: var(--hover); font-family: var(--serif); color: var(--ink2); font-size: 14px; }
.md-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }

/* \u8BE6\u60C5\u62BD\u5C49 */
.md-people-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.md-people-chips button { display: inline-flex; align-items: center; gap: 5px; height: 28px; padding: 0 9px 0 4px; border-radius: 999px; corner-shape: round; font-size: 12px; color: var(--ink3); box-shadow: inset 0 0 0 .5px var(--line-strong); transition: background .15s, color .15s; }
.md-people-chips button.is-on { background: var(--active); color: var(--ink); box-shadow: inset 0 0 0 .5px var(--ink3); }
.md-avatar { display: inline-flex; align-items: center; justify-content: center; flex: none; border-radius: 50%; corner-shape: round; color: rgb(0 0 0 / .72); font-weight: 500; line-height: 1; }
.md-avatars { display: inline-flex; }
.md-avatars .md-avatar + .md-avatar { margin-left: -6px; box-shadow: 0 0 0 1.5px var(--card); }

.md-prose { font-size: 14.5px; line-height: 26px; }
.md-root .md-prose h1 { font-family: var(--serif); font-size: 24px; line-height: 34px; font-weight: 600; margin: 0 0 14px; }
.md-root .md-prose h2 { font-size: 16.5px; line-height: 26px; font-weight: 600; margin: 22px 0 8px; }
.md-root .md-prose h3, .md-root .md-prose h4 { font-size: 14.5px; line-height: 24px; font-weight: 600; margin: 16px 0 6px; }
.md-root .md-prose p { margin: 0 0 12px; }
.md-root .md-prose ul, .md-root .md-prose ol { margin: 0 0 12px; padding-left: 20px; }
.md-root .md-prose ul { list-style: disc; }
.md-root .md-prose ol { list-style: decimal; }
.md-root .md-prose blockquote { margin: 0 0 14px; padding: 8px 14px; border-left: 2px solid var(--line-strong); color: var(--ink2); font-size: 13px; line-height: 22px; }
.md-prose table { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 13px; line-height: 20px; }
.md-prose th, .md-prose td { padding: 6px 8px; border-bottom: .5px solid var(--line); text-align: left; vertical-align: top; }
.md-prose th { color: var(--ink3); font-weight: 500; }
.md-prose code { padding: 1px 4px; border-radius: var(--r-xs); background: var(--hover); font-size: 12.5px; }


.md-feed-hero { max-width: 560px; margin: 8px auto 34px; }

/* \u9879\u76EE\u753B\u5E03\u4E0E\u5BF9\u8BDD */
.md-studio { --canvas: color-mix(in srgb, var(--ink) 3.5%, var(--bg)); position: absolute; inset: 0; z-index: 31; display: flex; flex-direction: column; background: var(--canvas); will-change: clip-path; }
.md-studio-chat { min-width: 0; min-height: 0; display: flex; background: var(--bg); border-left: 1px solid var(--line); }
.md-chat { flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column; }
.md-studio .md-dock-head { min-height: 52px; padding: 10px 12px 4px max(10px, var(--dsh-frame-leading-clearance, 0px)); gap: 2px; }
.md-studio .md-dock-scroll { padding: 6px 14px 12px; }
.md-studio .md-composer { background: var(--card); }
.md-chat-toggle { display: none; }

/* \u7075\u611F\u5361 */
.md-idea-card { flex: none; padding: 14px; border-radius: var(--r-xl); background: var(--card); box-shadow: var(--dsw-elevation-soft); }
.md-idea-label { display: block; color: var(--ink3); font-size: 11.5px; line-height: 16px; margin-bottom: 4px; }
.md-root .md-idea-text { display: block; width: 100%; padding: 0; border: 0; outline: 0; background: none; resize: none; overflow: hidden; font-size: 14px; line-height: 22px; font-weight: 500; color: var(--ink); }
.md-root .md-go { display: flex; align-items: center; justify-content: center; width: 100%; height: 40px; margin-top: 12px; border-radius: 999px; corner-shape: round; background: var(--primary); color: var(--on-primary); font-size: 14px; transition: transform .35s cubic-bezier(.2, 1.4, .4, 1), background .15s; }
.md-root .md-go:hover { background: var(--primary-hover); transform: translateY(-1px); }
.md-root .md-go:active { transform: scale(.98); }
.md-idea-hint { margin-top: 10px; color: var(--ink3); font-size: 12px; line-height: 18px; }
.md-idea-hint button { margin-left: 4px; color: var(--accent); }
.md-root .md-idea-hint.is-error { color: #d13c35; }
.md-progress-card { display: flex; flex-direction: column; gap: 6px; margin-top: 12px; padding-top: 12px; border-top: .5px solid var(--line); }
.md-progress-step { display: flex; align-items: center; gap: 8px; color: var(--ink4); font-size: 12.5px; line-height: 18px; font-variant-numeric: tabular-nums; transition: color .3s; }
.md-progress-step i { flex: none; display: flex; align-items: center; justify-content: center; width: 14px; height: 14px; border-radius: 50%; corner-shape: round; box-shadow: inset 0 0 0 1px var(--line-strong); transition: background .3s; }
.md-progress-step.is-active { color: var(--ink2); }
.md-progress-step.is-active i { box-shadow: inset 0 0 0 1.5px var(--ink2); animation: md-breathe 1.4s ease-in-out infinite; }
.md-progress-step.is-done { color: var(--ink2); }
.md-progress-step.is-done i { background: var(--primary); color: var(--on-primary); box-shadow: none; }
.md-link-btn { align-self: flex-start; margin-top: 2px; color: var(--ink3); font-size: 12px; }
.md-link-btn:hover { color: var(--ink); }
.md-composer-ctx button { flex: none; margin-left: auto; color: var(--ink3); display: flex; }

/* \u7A3F\u9762 */
.md-sheet { position: relative; flex: 1; min-width: 0; min-height: 0; padding: 10px 10px 10px 0; container-type: size; overflow: hidden auto; }
.md-bento { position: relative; height: 100%; display: grid; gap: 10px; grid-template-columns: minmax(0, 1.04fr) minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); grid-template-areas: "hero hero" "article shots"; }
.md-tile { position: relative; min-width: 0; min-height: 0; display: flex; flex-direction: column; overflow: hidden; border-radius: var(--r-xl); background: var(--card); box-shadow: var(--dsw-elevation-soft); transition: opacity .35s var(--ease), transform .45s cubic-bezier(.2, 1.2, .4, 1), filter .35s var(--ease); animation: md-rise .6s var(--ease) both; }
.md-tile-article { grid-area: article; animation-delay: 70ms; }
.md-tile-shots { grid-area: shots; animation-delay: 140ms; }
.md-bento.has-open .md-tile:not(.is-open) { opacity: .25; transform: scale(.985); filter: saturate(.6); pointer-events: none; }
.md-bento .md-tile.is-open { grid-area: auto; position: absolute; inset: 0; z-index: 6; box-shadow: var(--dsw-elevation-prominent); animation: none; }
.md-tile-head { flex: none; display: flex; align-items: center; gap: 2px; height: 44px; padding: 0 8px 0 18px; }
.md-root .md-tile-head h2 { font-size: 13px; line-height: 20px; font-weight: 600; }
.md-tile-meta { margin-left: 8px; color: var(--ink3); font-size: 12px; line-height: 18px; font-variant-numeric: tabular-nums; }
.md-grow { flex: 1; }
.md-tile-head .md-icon-btn { width: 28px; height: 28px; border-radius: var(--r-sm); }
.md-tile-foot { position: absolute; right: 14px; bottom: 10px; color: var(--ink3); font-size: 11.5px; font-variant-numeric: tabular-nums; }

/* \u4E3B\u89C6\u89C9\uFF1A\u6574\u5757\u6E10\u53D8\u5E95 */
.md-tile-hero { grid-area: hero; flex-direction: row; align-items: stretch; gap: 20px; min-height: 216px; padding: 22px 24px; overflow: hidden; background:
  radial-gradient(55% 120% at 82% 8%, color-mix(in srgb, #c9b6f2 40%, transparent), transparent 70%),
  radial-gradient(45% 110% at 100% 92%, color-mix(in srgb, #f7b899 42%, transparent), transparent 72%),
  radial-gradient(50% 130% at 48% 118%, color-mix(in srgb, #a9cdf5 34%, transparent), transparent 70%),
  var(--card); }
.md-tile-hero.is-running { background-size: 130% 130%; animation: md-rise .6s var(--ease) both, md-wash 7s ease-in-out infinite alternate; }
@keyframes md-wash { from { background-position: 0% 0%; } to { background-position: 100% 60%; } }
.md-hero-copy { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: flex-end; padding-top: 18px; }
.md-root .md-hero-title { display: block; width: 100%; padding: 0; border: 0; outline: 0; background: none; resize: none; overflow: hidden; color: var(--ink); font-size: clamp(25px, 4.4cqw, 42px); line-height: 1.26; font-weight: 300; letter-spacing: -.015em; }
.md-root .md-hero-title.is-idle { color: var(--ink2); }
.md-hero-stats { display: flex; flex-wrap: wrap; gap: 4px 14px; min-height: 20px; margin-top: 12px; color: var(--ink2); font-size: 12.5px; line-height: 20px; }
.md-hero-stat { display: inline-flex; align-items: center; gap: 4px; animation: md-fade .5s both; }
.md-hero-stat svg { color: var(--ink3); }
.md-hero-stat b { font-weight: 500; color: var(--ink); font-variant-numeric: tabular-nums; }
.md-hero-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 14px; animation: md-rise .5s var(--ease) both; }
.md-pill { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 34px; padding: 0 14px; border-radius: 999px; corner-shape: round; background: color-mix(in srgb, var(--card) 70%, transparent); box-shadow: inset 0 0 0 .5px var(--line-strong); color: var(--ink); font-size: 13px; white-space: nowrap; text-decoration: none; backdrop-filter: blur(12px); transition: background .15s, transform .25s var(--ease); }
.md-root .md-pill:hover { background: var(--card); }
.md-root .md-pill:active { transform: scale(.97); }
.md-root .md-pill:disabled { opacity: .5; }
.md-root .md-pill.is-primary { background: var(--primary); color: var(--on-primary); box-shadow: none; }
.md-root .md-pill.is-primary:hover { background: var(--primary-hover); }
.md-hero-corner { position: absolute; right: 10px; top: 8px; z-index: 3; display: flex; opacity: .55; transition: opacity .2s; }
.md-tile-hero:hover .md-hero-corner, .md-hero-corner:focus-within { opacity: 1; }
.md-hero-corner .md-icon-btn { width: 28px; height: 28px; border-radius: var(--r-sm); }

/* \u5C01\u9762\u548C\u914D\u56FE\u7684\u62FC\u8D34 */
.md-collage { flex: none; position: relative; align-self: center; width: min(44%, 400px); aspect-ratio: 16 / 9.4; margin: 6px 4px 0 0; }
.md-collage > div { position: absolute; padding: 4px; border-radius: 14px; background: var(--card); box-shadow: 0 0 0 .5px var(--line), 0 10px 26px -10px rgb(0 0 0 / .28); transition: transform .5s cubic-bezier(.2, 1.3, .4, 1); }
.md-collage > div:hover { z-index: 3; transform: rotate(0deg) scale(1.03); }
.md-collage .md-plate { border-radius: 10px; }
.md-collage-main { left: 10%; top: 0; width: 72%; aspect-ratio: 3 / 2; transform: rotate(-1.6deg); z-index: 2; }
.md-collage-side { width: 38%; aspect-ratio: 3 / 2; }
.md-collage-side.is-0 { left: 0; bottom: 0; transform: rotate(-5deg); z-index: 3; }
.md-collage-side.is-1 { right: 0; bottom: 6%; transform: rotate(4deg); z-index: 1; }
.md-collage-side.is-2, .md-collage-side.is-3 { display: none; }

/* \u56FE */
.md-plate { position: relative; width: 100%; height: 100%; min-height: 0; overflow: hidden; line-height: 0; }
.md-plate.is-wash { background: radial-gradient(90% 90% at 80% 10%, color-mix(in srgb, #c9b6f2 26%, transparent), transparent), radial-gradient(80% 90% at 10% 90%, color-mix(in srgb, #a9cdf5 26%, transparent), transparent), var(--hover); }
.md-plate.is-clickable { cursor: zoom-in; }
.md-plate::after { content: ''; position: absolute; inset: 0; pointer-events: none; }
.md-plate[data-status="running"]::after, .md-plate[data-status="pending"]::after { background: linear-gradient(100deg, transparent 30%, color-mix(in srgb, var(--ink) 8%, transparent) 50%, transparent 70%); background-size: 220% 100%; animation: md-shimmer-bg 1.6s linear infinite; }
@keyframes md-shimmer-bg { to { background-position: -220% 0; } }
.md-plate img { display: block; width: 100%; height: 100%; object-fit: cover; animation: md-develop .9s var(--ease) both; }
@keyframes md-develop { from { opacity: 0; filter: blur(10px); transform: scale(1.03); } }
.md-plate.is-paper { border-radius: var(--r-sm); background: #fff; box-shadow: 0 0 0 .5px #17171a40; }
.md-plate.is-paper img { object-fit: cover; }
.md-plate-mark { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-family: var(--latin-serif); font-size: 26px; line-height: 1; color: color-mix(in srgb, var(--ink) 12%, transparent); }
/* \u8FD8\u6CA1\u751F\u6210\u7684\u5206\u955C\u683C\u4E0D\u7528\u767D\u7EB8\uFF0C\u514D\u5F97\u6697\u8272\u754C\u9762\u91CC\u4E00\u7247\u767D */
.md-plate.is-paper:not(:has(img)) { background: var(--hover); box-shadow: none; }
.md-plate-failed { position: absolute; left: 6px; bottom: 6px; display: inline-flex; align-items: center; gap: 3px; padding: 0 6px; border-radius: var(--r-xs); background: var(--card); color: var(--ink3); font-size: 11px; line-height: 18px; box-shadow: var(--dsw-elevation-soft); }

/* \u6B63\u6587 */
.md-article-scroll { flex: 1; min-height: 0; overflow-y: auto; padding: 0 20px 22px 18px; scroll-behavior: smooth; }
.md-article-scroll .md-prose { font-size: 14px; line-height: 25px; }
.md-root .md-article-scroll .md-prose h2 { font-size: 15px; line-height: 24px; margin: 16px 0 6px; }
.md-root .md-article-scroll .md-prose p { margin-bottom: 11px; }
.md-tile-article.is-open .md-article-scroll { padding: 4px 24px 60px; }
.md-article { width: min(700px, 100%); margin: 0 auto; }
.md-tile-article.is-open .md-prose { font-size: 16px; line-height: 30px; }
.md-root .md-tile-article.is-open .md-prose h2 { font-size: 19px; line-height: 30px; margin: 26px 0 8px; }
.md-root .md-tile-article.is-open .md-prose p { margin-bottom: 14px; }
.md-article-figure { margin: 10px 0 24px; }
.md-article-figure .md-plate { aspect-ratio: 3 / 2; height: auto; border-radius: var(--r-lg); }
.md-article-figure figcaption { margin-top: 8px; text-align: center; color: var(--ink3); font-size: 12.5px; line-height: 18px; }
.md-root .md-article-edit { flex: 1; display: block; width: 100%; min-height: 0; padding: 0 20px 22px 18px; border: 0; background: none; outline: 0; resize: none; font-size: 14px; line-height: 25px; }
.md-root .md-tile-article.is-open .md-article-edit { width: min(740px, 100%); margin: 0 auto; font-size: 16px; line-height: 30px; }
.md-skeleton { display: flex; flex-direction: column; gap: 12px; padding: 6px 20px 16px 18px; }
.md-skeleton i { display: block; height: 10px; border-radius: 999px; corner-shape: round; background: linear-gradient(100deg, var(--hover) 30%, var(--active) 50%, var(--hover) 70%); background-size: 220% 100%; animation: md-shimmer-bg 1.6s linear infinite; }
.md-skeleton.is-still i { animation: none; background: color-mix(in srgb, var(--ink) 4%, transparent); }
.md-skeleton i:nth-child(3n) { width: 72%; }
.md-skeleton i:nth-child(5n) { width: 88%; }
.md-pick { position: absolute; z-index: 4; transform: translate(-50%, calc(-100% - 6px)); display: inline-flex; align-items: center; gap: 5px; height: 28px; padding: 0 11px; border-radius: 999px; corner-shape: round; white-space: nowrap; font-size: 12px; animation: md-pop .3s cubic-bezier(.2, 1.3, .4, 1) both; }
.md-root .md-pick { background: var(--primary); color: var(--on-primary); box-shadow: var(--dsw-elevation-prominent); }

/* \u5206\u955C */
.md-shots { flex: 1 1 0; min-height: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: repeat(var(--rows2), minmax(0, 1fr)); gap: 12px; padding: 2px 16px 16px; }
.md-shot { margin: 0; min-width: 0; min-height: 0; display: flex; flex-direction: column; }
.md-shot .md-plate { flex: 1; min-height: 0; }
.md-shot figcaption { flex: none; margin-top: 6px; }
.md-shot-meta { display: block; color: var(--ink3); font-size: 11px; line-height: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.md-shot-meta b { font-family: var(--latin-serif); font-size: 13px; font-weight: 400; color: var(--ink); }
.md-shot figcaption p { margin-top: 1px; font-size: 12px; line-height: 17px; height: 34px; color: var(--ink2); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.md-tile-shots.is-open .md-shots { grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-rows: repeat(var(--rows3), minmax(0, 1fr)); gap: 16px 18px; padding: 2px 24px 24px; }
.md-tile-shots.is-open .md-shot-meta { font-size: 12.5px; line-height: 18px; }
.md-tile-shots.is-open .md-shot-meta b { font-size: 16px; }
.md-tile-shots.is-open .md-shot figcaption p { font-size: 13.5px; line-height: 20px; height: 40px; }

/* \u81EA\u9002\u5E94\uFF1A\u5BBD\u7684\u65F6\u5019\u5206\u955C\u6392\u6210 3\xD72\uFF0C\u7A84\u6216\u77EE\u7684\u65F6\u5019\u6574\u9875\u6EDA\u52A8 */
@container (min-width: 1040px) {
  .md-bento { grid-template-columns: minmax(0, .92fr) minmax(0, 1.08fr); }
  .md-shots { grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-rows: repeat(var(--rows3), minmax(0, 1fr)); }
}
@container (max-width: 620px) {
  .md-tile-hero { flex-direction: column; gap: 14px; }
  .md-collage { width: 100%; max-width: 420px; align-self: center; }
}
@container (max-width: 620px) or (max-height: 620px) {
  .md-bento { height: auto; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto auto auto; grid-template-areas: "hero" "article" "shots"; }
  .md-tile-article { height: 480px; }
  .md-shots { flex: none; grid-template-rows: none; grid-auto-rows: auto; }
  .md-tile-shots { overflow: visible; }
  .md-shot .md-plate { flex: none; height: auto; aspect-ratio: 3 / 2; }
}

.md-root.is-compact .md-sheet { padding-left: 10px; }

/* \u67E5\u770B\u5927\u56FE */
.md-viewer { position: absolute; inset: 0; z-index: 8; display: flex; align-items: center; justify-content: center; padding: 18px; background: color-mix(in srgb, var(--bg) 62%, transparent); backdrop-filter: blur(18px) saturate(140%); animation: md-fade .25s both; }
.md-viewer-card { display: flex; flex-direction: column; width: 100%; max-width: 960px; max-height: 100%; overflow: hidden; border-radius: var(--r-panel); background: var(--card); box-shadow: var(--dsw-elevation-prominent); }
.md-viewer-image { position: relative; flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; background: var(--hover); line-height: 0; overflow: hidden; }
.md-viewer-image.is-paper { background: #fff; }
.md-viewer-image img { display: block; max-width: 100%; max-height: calc(100cqh - 120px); object-fit: contain; animation: md-develop .5s var(--ease) both; }
.md-viewer-busy { position: absolute; left: 12px; bottom: 12px; padding: 2px 10px; border-radius: var(--r-sm); background: var(--glass); backdrop-filter: blur(12px); font-size: 12px; line-height: 20px; }
.md-viewer-card > footer { flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; padding: 10px 12px 10px 18px; }
.md-viewer-text { flex: 1 1 200px; min-width: 0; font-size: 13px; line-height: 19px; }
.md-viewer-text b { display: block; font-weight: 500; }
.md-viewer-text span { display: block; color: var(--ink3); font-size: 12px; line-height: 18px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }

/* \u8BBE\u7F6E */
.md-presets { display: flex; flex-wrap: wrap; gap: 4px; }
.md-presets button { height: 30px; padding: 0 11px; border-radius: var(--r-md); box-shadow: inset 0 0 0 .5px var(--line-strong); font-size: 12.5px; color: var(--ink2); }
.md-presets button.is-on { background: var(--primary); color: var(--on-primary); box-shadow: none; }
.md-field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.md-advanced { display: inline-flex; align-items: center; gap: 4px; align-self: flex-start; color: var(--ink3); font-size: 12.5px; }
.md-test-sample { display: block; width: 100%; border-radius: var(--r-lg); }

/* \u62BD\u5C49\u5E95\u90E8\u7684\u5BF9\u8BDD\u6761\uFF1A\u5BF9\u8BDD\u680F\u8BA9\u4F4D\u7ED9\u753B\u5E03\u65F6\u4F7F\u7528 */
.md-sheet-ask { flex: none; padding: 8px 12px 12px; border-top: .5px solid var(--line); }
.md-sheet-ask-reply { margin: 0 4px 8px; color: var(--ink2); font-size: 12.5px; line-height: 19px; max-height: 96px; overflow-y: auto; white-space: pre-wrap; }
.md-sheet-ask form { display: flex; align-items: center; gap: 6px; padding: 5px 5px 5px 12px; border-radius: var(--r-xl); background: var(--hover); }
.md-root .md-sheet-ask input { flex: 1; min-width: 0; border: 0; outline: 0; background: none; font-size: 13px; }
.md-sheet-ask .md-send { width: 28px; height: 28px; }
.md-sheet-ask-open { display: inline-flex; align-items: center; color: var(--ink3); flex: none; }
.md-sheet-ask-open:hover { color: var(--ink); }

/* \u4FA7\u8FB9\u5BF9\u8BDD */
.md-dock { position: relative; z-index: 26; flex: none; width: var(--dock-w); display: flex; flex-direction: column; min-height: 0; border-left: .5px solid var(--line); background: color-mix(in srgb, var(--card) 62%, transparent); backdrop-filter: blur(30px) saturate(160%); animation: md-dock-in .5s var(--ease) both; }
@keyframes md-dock-in { from { opacity: 0; transform: translateX(20px); } }
.md-root.is-narrow .md-dock { z-index: 34; position: absolute; right: 8px; top: 8px; bottom: 8px; width: min(340px, calc(100% - 16px)); border: 0; border-radius: var(--r-panel); box-shadow: var(--dsw-elevation-prominent); background: color-mix(in srgb, var(--card) 92%, transparent); overflow: hidden; }
.md-dock-head { flex: none; display: flex; align-items: center; gap: 8px; padding: 14px 10px 8px 18px; }
.md-dock > .md-chat { height: 100%; }
.md-root .md-dock-head h2 { font-size: 15px; line-height: 22px; font-weight: 600; }
.md-engine { display: inline-flex; align-items: center; gap: 5px; max-width: 130px; min-width: 0; color: var(--ink3); font-size: 11.5px; line-height: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.md-engine i { flex: none; width: 6px; height: 6px; border-radius: 50%; corner-shape: round; background: var(--ink4); }
.md-engine.is-live i { background: #2fa36c; }
.md-engine.is-down i { background: #d39a2c; }
.md-dock-scroll { flex: 1; min-height: 0; overflow-y: auto; padding: 8px 18px 12px; display: flex; flex-direction: column; gap: 14px; }
.md-msg { font-size: 13.5px; line-height: 22px; animation: md-rise .35s var(--ease) both; white-space: pre-wrap; overflow-wrap: anywhere; }
.md-msg.is-user { align-self: flex-end; max-width: 88%; padding: 8px 13px; border-radius: var(--r-lg); background: var(--active); }
.md-msg.is-bot p + p { margin-top: 6px; }
.md-msg-error { color: #d13c35; font-size: 12.5px; }
.md-msg-note { color: var(--ink3); font-size: 12px; line-height: 18px; }
.md-model-alert { margin-bottom: 12px; padding: 10px 12px; border-radius: var(--r-md); background: color-mix(in srgb, #d39a2c 12%, transparent); font-size: 12.5px; line-height: 18px; }
.md-model-alert strong { display: block; font-weight: 600; }
.md-model-alert p { margin-top: 4px; color: var(--ink2); overflow-wrap: anywhere; }
.md-receipt { display: flex; align-items: flex-start; gap: 7px; width: 100%; margin-top: 6px; padding: 7px 10px; border-radius: var(--r-md); background: var(--card); box-shadow: var(--dsw-elevation-soft); font-size: 12.5px; line-height: 19px; transition: transform .25s var(--ease); }
.md-shot-receipt details { margin: 4px 0 10px 10px; font-size: 12px; }
.md-shot-receipt summary { cursor: pointer; color: var(--ink3); }
.md-shot-receipt section { margin: 8px 0; }
.md-shot-receipt dl { margin: 3px 0 0; display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 4px 8px; }
.md-shot-receipt dt { color: var(--ink3); }
.md-shot-receipt dd { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
button.md-receipt:hover { transform: translateX(2px); }
.md-receipt-check { flex: none; display: flex; align-items: center; justify-content: center; width: 16px; height: 16px; margin-top: 1.5px; border-radius: 50%; corner-shape: round; background: var(--primary); color: var(--on-primary); }
.md-msg footer { display: flex; align-items: center; gap: 10px; margin-top: 6px; color: var(--ink4); font-size: 11px; line-height: 16px; }
.md-msg footer button { display: inline-flex; align-items: center; gap: 3px; color: var(--ink3); }
.md-msg footer button:hover { color: var(--ink); }
.md-suggest { display: flex; flex-direction: column; gap: 4px; padding: 0 12px 8px; }
.md-suggest button { padding: 5px 10px; border-radius: var(--r-md); color: var(--ink2); font-size: 12.5px; line-height: 19px; transition: background .12s, color .12s; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; flex: none; }
.md-suggest button:hover:not(:disabled) { background: var(--hover); color: var(--ink); }
.md-composer { position: relative; margin: 0 12px 12px; padding: 10px 8px 8px 14px; border-radius: var(--r-panel); background: var(--card); box-shadow: var(--dsw-elevation-soft); display: flex; flex-wrap: wrap; align-items: flex-end; gap: 6px; transition: box-shadow .2s var(--ease); }
.md-composer:not(.has-actions):focus-within { box-shadow: 0 0 0 1px var(--ink), var(--dsw-elevation-soft); }
.md-composer-ctx { display: flex; align-items: center; gap: 5px; width: 100%; min-width: 0; color: var(--ink3); font-size: 11.5px; line-height: 16px; }
.md-composer-ctx span { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.md-root .md-composer textarea { flex: 1; min-width: 0; min-height: 32px; padding: 5px 0; border: 0; outline: 0; background: none; resize: none; font-size: 14px; line-height: 22px; }

/* \u666E\u901A\u9875\u9762 */
.md-page { position: absolute; inset: 0; overflow-y: auto; padding: 78px 28px 40px; }
.md-retained-content { position: absolute; inset: 0; }
.md-content-detail > .xhs-workspace { padding: 20px 0; }
.md-platform-links { display: flex; flex-wrap: wrap; gap: 4px; padding: 4px 6px 0; }
.md-platform-links button { color: var(--ink2); font-size: 11px; line-height: 18px; }
.md-platform-links button:hover { color: var(--ink); text-decoration: underline; }
.md-account-page > .xhs-workspace { max-width: none; padding: 16px 28px 40px; font-family: var(--dsw-font-family); }
.md-account-page .unified-toolbar { margin: 24px 0 16px; }
.md-account-page .unified-button.primary { background: var(--primary); border-color: transparent; color: var(--on-primary); }
.md-account-page .unified-button, .md-account-page .unified-filter select { border-radius: var(--r-md); }
.md-account-page .unified-list.accounts { grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: 12px; }
.md-account-page .unified-row.is-account { background: var(--card); border-color: var(--line); border-radius: var(--r-lg); align-items: flex-start; }
.md-account-page .unified-empty { background: var(--card); border-color: var(--line); border-radius: var(--r-lg); }
.md-page-head, .md-section-head { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px; margin-bottom: 22px; }
.md-section-head { margin-top: 36px; margin-bottom: 14px; }
.md-root .md-page-head h1 { font-size: 34px; line-height: 44px; font-weight: 300; letter-spacing: -.015em; }
.md-root .md-section-head h2 { font-size: 20px; line-height: 28px; font-weight: 400; }
.md-page-sub { color: var(--ink3); font-size: 13px; line-height: 20px; margin-top: 2px; }
.md-search { display: flex; align-items: center; gap: 8px; height: 36px; padding: 0 12px; border-radius: var(--r-md); background: var(--card); box-shadow: inset 0 0 0 .5px var(--line-strong); color: var(--ink3); width: 220px; }
.md-root .md-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: none; color: var(--ink); font-size: 13px; }
.md-empty { padding: 56px 20px; text-align: center; color: var(--ink3); font-size: 13px; }
.md-empty-title { font-size: 17px; color: var(--ink2); margin-bottom: 4px; }
.md-panel { padding: 18px 20px; border-radius: var(--r-xl); background: var(--card); box-shadow: var(--dsw-elevation-soft); min-width: 0; }
.md-panel > header { display: flex; align-items: center; margin-bottom: 12px; min-height: 28px; }
.md-root .md-panel h2 { font-size: 14px; line-height: 20px; font-weight: 500; }

/* \u770B\u677F */
.md-board { display: grid; grid-template-columns: repeat(5, minmax(190px, 1fr)); gap: 10px; align-items: start; overflow-x: auto; padding-bottom: 8px; }
.md-board-col { padding: 10px; min-height: 320px; border-radius: var(--r-xl); background: var(--hover); transition: background .2s, box-shadow .2s; }
.md-board-col.is-over { background: var(--active); box-shadow: inset 0 0 0 1px var(--ink3); }
.md-board-col > header { display: flex; align-items: center; gap: 7px; padding: 2px 4px 10px; }
.md-root .md-board-col h3 { font-size: 13px; line-height: 20px; font-weight: 500; }
.md-board-list { display: flex; flex-direction: column; gap: 8px; }
.md-board-card-shell { position: relative; border-radius: var(--r-lg); background: var(--card); box-shadow: var(--dsw-elevation-soft); transition: transform .3s cubic-bezier(.2, 1.3, .4, 1); }
.md-board-card-shell:hover { transform: translateY(-2px); }
.md-board-card { display: block; width: 100%; padding: 6px; border-radius: inherit; }
.md-root .md-board-card[draggable=true] { cursor: grab; }
.md-board-card img { display: block; width: 100%; height: 92px; object-fit: cover; border-radius: 10px; margin-bottom: 6px; }
.md-board-card strong { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; padding: 2px 6px 0; font-size: 13px; line-height: 19px; font-weight: 500; }
.md-board-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px; min-height: 26px; padding: 4px 30px 4px 6px; color: var(--ink3); font-size: 11.5px; line-height: 16px; }
.md-board-meta .is-time { color: var(--accent); }
.md-root .md-board-delete { position: absolute; inset-inline-end: 6px; bottom: 5px; width: 26px; height: 26px; color: var(--ink3); }
.md-root .md-board-delete:hover:not(:disabled), .md-root .md-board-delete:focus-visible { color: var(--dsw-alias-danger, #c0392b); background: var(--hover); }
.md-root .md-board-delete:active:not(:disabled) { background: var(--active); }
.md-root .md-board-delete:disabled { opacity: .45; cursor: not-allowed; }

/* \u8868\u683C */
.md-table-wrap { border-radius: var(--r-xl); background: var(--card); box-shadow: var(--dsw-elevation-soft); overflow: auto; }
.md-table { width: 100%; border-collapse: collapse; font-size: 13px; line-height: 20px; }
.md-table th { position: sticky; top: 0; z-index: 1; background: var(--card); padding: 10px 12px; text-align: left; font-weight: 400; color: var(--ink3); font-size: 12px; white-space: nowrap; border-bottom: .5px solid var(--line); }
.md-table th button { display: inline-flex; align-items: center; gap: 3px; }
.md-table td { padding: 8px 12px; border-bottom: .5px solid var(--line); vertical-align: middle; }
.md-table tbody tr { cursor: pointer; transition: background .1s; }
.md-table tbody tr:hover { background: var(--hover); }
.md-table tbody tr:last-child td { border-bottom: 0; }
.md-table.is-plain tbody tr { cursor: default; }
.md-table .is-num { text-align: right; font-variant-numeric: tabular-nums; }
.md-table-title { display: flex; align-items: center; gap: 12px; min-width: 300px; }
.md-table-title strong { display: block; font-weight: 500; }
.md-table-title small { display: block; color: var(--ink3); font-size: 11.5px; line-height: 16px; }

/* \u5BF9\u8BDD\u6846\u4E0E\u63D0\u793A */
.md-dialog-mask { position: absolute; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; padding: 20px; background: var(--dsw-alias-bg-mask-1); animation: md-fade .18s both; }
.md-dialog { max-width: 100%; max-height: 100%; overflow: auto; padding: 18px 20px 20px; border-radius: var(--r-panel); background: var(--card); box-shadow: var(--dsw-elevation-prominent); animation: md-pop .4s cubic-bezier(.2, 1.3, .4, 1) both; }
.md-dialog.is-sectioned { display: flex; flex-direction: column; overflow: hidden; }
.md-dialog.is-sectioned .md-dialog-head { flex: none; }
@keyframes md-pop { from { opacity: 0; transform: scale(.94) translateY(10px); } }
.md-dialog-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.md-root .md-dialog-head h2 { font-size: 17px; line-height: 24px; font-weight: 500; }
.md-form { display: flex; flex-direction: column; gap: 12px; }
.md-field { display: flex; flex-direction: column; gap: 5px; }
.md-field > span { color: var(--ink2); font-size: 12.5px; line-height: 18px; }
.md-field small { color: var(--ink3); font-size: 11.5px; line-height: 16px; }
.md-root .md-field input, .md-root .md-field select, .md-root .md-field textarea { width: 100%; border-radius: var(--r-md); border: .5px solid var(--line-strong); background: var(--card); padding: 7px 11px; font-size: 13.5px; line-height: 22px; outline: 0; resize: vertical; }
.md-root .md-field input, .md-root .md-field select { height: 36px; padding: 0 11px; }
.md-root .md-field input:focus, .md-root .md-field select:focus, .md-root .md-field textarea:focus { border-color: var(--ink); }
.md-form-foot { display: flex; gap: 6px; margin-top: 4px; }
.md-capture-tabs { display: flex; gap: 2px; padding: 4px; margin-bottom: 14px; border-radius: var(--r-md); background: var(--hover); }
.md-capture-tabs button { flex: 1; height: 28px; border-radius: var(--r-sm); text-align: center; color: var(--ink3); font-size: 12.5px; }
.md-capture-tabs button.is-on { background: var(--card); color: var(--ink); box-shadow: var(--dsw-elevation-soft); }
.md-root .md-dropzone { display: flex; flex-direction: column; align-items: center; gap: 4px; width: 100%; padding: 34px 16px; border-radius: var(--r-lg); border: 1px dashed var(--line-strong); color: var(--ink2); text-align: center; transition: background .15s; }
.md-root .md-dropzone:hover { background: var(--hover); }
.md-dropzone small { color: var(--ink3); font-size: 12px; }
.md-toast { position: absolute; z-index: 70; left: 50%; bottom: 76px; transform: translateX(-50%); display: flex; align-items: center; gap: 8px; max-width: min(520px, calc(100% - 32px)); padding: 8px 14px; border-radius: var(--r-lg); background: var(--primary); color: var(--on-primary); box-shadow: var(--dsw-elevation-prominent); font-size: 13px; line-height: 20px; animation: md-toast .5s cubic-bezier(.2, 1.3, .4, 1) both; }
@keyframes md-toast { from { opacity: 0; transform: translate(-50%, 14px) scale(.96); } }
.md-toast.is-error { background: #c33a33; color: #fff; }
.md-root .md-toast button { flex: none; margin-left: 6px; font-weight: 500; color: inherit; text-decoration: underline dotted; text-underline-offset: 3px; }

@media (prefers-reduced-motion: reduce) {
  .md-root *, .md-root *::before, .md-root *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
  .md-links path { stroke-dashoffset: 0; }
}


/* \u89C6\u9891\u5C01\u9762 */
.md-poster { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: 10px; line-height: 0; background: var(--hover); container-type: inline-size; }
.md-poster[role="button"] { cursor: zoom-in; }
.md-poster img { display: block; width: 100%; height: 100%; object-fit: cover; animation: md-develop .9s var(--ease) both; }
.md-poster::after { content: ''; position: absolute; inset: 0; background: linear-gradient(transparent 40%, rgb(0 0 0 / .62)); pointer-events: none; }
.md-poster.is-type { background: radial-gradient(90% 90% at 85% 10%, #ffc49688, transparent 70%), linear-gradient(120deg, #1a1b3a, #4a2f6b 58%, #d9745a); }
.md-poster.is-type::after { display: none; }
.md-poster b { position: absolute; z-index: 1; left: 5.5cqw; right: 22cqw; bottom: 5.5cqw; color: #fff; font-family: var(--serif); font-weight: 700; font-size: 8.4cqw; line-height: 1.24; text-shadow: 0 1px 10px rgb(0 0 0 / .3); animation: md-rise .6s var(--ease) both; }
.md-poster[data-status="running"]::before, .md-poster[data-status="pending"]::before { content: ''; position: absolute; inset: 0; z-index: 2; background: linear-gradient(100deg, transparent 30%, rgb(255 255 255 / .16) 50%, transparent 70%); background-size: 220% 100%; animation: md-shimmer-bg 1.6s linear infinite; }
.md-collage-main { aspect-ratio: 16 / 9; width: 78%; left: 0; }
.md-collage-side { width: 32%; }
.md-collage-side.is-0 { left: auto; right: 0; top: 3%; bottom: auto; transform: rotate(4deg); z-index: 3; }
.md-collage-side.is-1 { right: 5%; bottom: 0; transform: rotate(-3deg); z-index: 3; }
.md-collage-main:last-child { left: 11%; }
.md-date-pill { position: relative; cursor: pointer; }
.md-date-pill input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; border: 0; padding: 0; }
.md-root .md-pill.is-small { height: 28px; padding: 0 11px; font-size: 12px; }

/* \u7CBE\u81F4\u9875\u9762\u7684\u5171\u540C\u5E95\uFF1A\u548C\u5DE5\u4F5C\u533A\u4E00\u6837\u7684\u5E95\u8272 + \u683C\u5B50 */
.md-board-page { position: absolute; inset: 0; overflow: hidden auto; padding: 64px 10px 10px; background: color-mix(in srgb, var(--ink) 3.5%, var(--bg)); container-type: size; }
.md-i-hero { flex-direction: row; align-items: stretch; gap: 20px; min-height: 176px; padding: 20px 24px; background:
  radial-gradient(55% 120% at 82% 8%, color-mix(in srgb, #c9b6f2 40%, transparent), transparent 70%),
  radial-gradient(45% 110% at 100% 92%, color-mix(in srgb, #f7b899 42%, transparent), transparent 72%),
  radial-gradient(50% 130% at 48% 118%, color-mix(in srgb, #a9cdf5 34%, transparent), transparent 70%),
  var(--card); }
.md-root .md-i-line { font-size: clamp(22px, 2.9cqw, 34px); line-height: 1.4; font-weight: 300; letter-spacing: -.012em; color: var(--ink3); }
.md-i-line b { font-weight: 400; color: var(--ink); }
.md-i-line .md-inline-pic { width: 1.1em; height: 1.1em; vertical-align: -.2em; }
.md-i-sample { position: absolute; right: 16px; bottom: 10px; color: var(--ink4); font-size: 11px; }
.md-i-hero.is-empty { min-height: 280px; }

/* \u6392\u671F */
.md-schedule { height: 100%; min-height: 620px; display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr) 248px; }
@container (max-width: 760px) { .md-schedule { height: auto; grid-template-columns: minmax(0, 1fr); } .md-cal-tile { height: 720px; } .md-tray { height: 420px; flex: none; } }
.md-cal-tile { padding: 14px 16px 16px; }
.md-cal-head { flex: none; display: flex; align-items: flex-end; gap: 12px; margin-bottom: 12px; }
.md-cal-num { font-family: var(--latin-serif); font-size: 64px; line-height: 54px; letter-spacing: -.03em; }
.md-cal-month { display: flex; flex-direction: column; }
.md-cal-month span { color: var(--ink3); font-size: 12px; line-height: 15px; }
.md-cal-month em { font-family: var(--latin-serif); font-size: 24px; line-height: 30px; color: var(--ink2); }
.md-cal-stats { display: flex; gap: 18px; margin-left: 14px; }
.md-cal-stats dt { color: var(--ink3); font-size: 11.5px; line-height: 15px; }
.md-cal-stats dd { font-family: var(--latin-serif); font-size: 22px; line-height: 28px; }
.md-cal-stats small { margin-left: 2px; font-family: var(--dsw-font-family); font-size: 11.5px; color: var(--ink3); }
@container (max-width: 840px) { .md-cal-stats { display: none; } }
.md-cal-weeks { flex: none; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); padding-bottom: 6px; color: var(--ink3); font-size: 11.5px; line-height: 16px; }
.md-cal-weeks span { padding-left: 8px; }
.md-cal-grid { flex: 1 1 0; min-height: 0; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); grid-template-rows: repeat(var(--rows), minmax(0, 1fr)); gap: 4px; }
.md-cal-cell { position: relative; min-width: 0; min-height: 0; display: flex; flex-direction: column; padding: 5px 6px 6px; overflow: hidden; border-radius: var(--r-md); background: color-mix(in srgb, var(--ink) 2.5%, transparent); transition: background .15s, box-shadow .15s, transform .3s cubic-bezier(.2, 1.3, .4, 1); }
.md-cal-cell.is-outside { background: none; opacity: .4; }
.md-cal-cell.is-today { background: color-mix(in srgb, var(--ink) 5%, transparent); }
.md-cal-cell.is-over { background: var(--active); box-shadow: inset 0 0 0 1.5px var(--ink); transform: scale(1.02); }
.md-cal-cell-top { flex: none; display: flex; align-items: flex-start; justify-content: space-between; min-height: 22px; }
.md-cal-date { width: 22px; height: 22px; text-align: center; font-size: 12px; line-height: 22px; color: var(--ink2); border-radius: 50%; corner-shape: round; }
.md-cal-cell.is-today .md-cal-date { background: var(--primary); color: var(--on-primary); }
.md-cal-stamp { flex: none; width: 22px; }
.md-cal-stamp .md-stamp { --s: 4px; --hole: 1px; width: 22px; height: 28px; aspect-ratio: auto; }
.md-cal-stamp .md-stamp.is-type { font-size: 10px; }
.md-cal-stamp .md-stamp i { display: none; }
.md-cal-posts { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-end; gap: 3px; margin-top: 2px; }
.md-root .md-cal-chip { flex: none; display: flex; align-items: center; gap: 5px; width: 100%; min-width: 0; padding: 2px 5px 2px 2px; border-radius: var(--r-sm); background: var(--card); box-shadow: var(--dsw-elevation-soft); cursor: grab; animation: md-pop .4s cubic-bezier(.2, 1.3, .4, 1) both; transition: transform .25s var(--ease); }
.md-root .md-cal-chip:hover { transform: translateY(-1px); }
.md-root .md-cal-chip.status-published { filter: grayscale(1); opacity: .8; cursor: pointer; }
.md-cal-thumb { flex: none; width: 22px; height: 22px; border-radius: 5px; overflow: hidden; background: radial-gradient(90% 90% at 85% 10%, #ffc49688, transparent 70%), linear-gradient(120deg, #1a1b3a, #4a2f6b 58%, #d9745a); }
.md-cal-thumb img { display: block; width: 100%; height: 100%; object-fit: cover; }
.md-cal-chip-text { min-width: 0; flex: 1; display: flex; flex-direction: column; }
.md-cal-chip-text time { color: var(--ink3); font-size: 10px; line-height: 12px; font-variant-numeric: tabular-nums; }
.md-cal-chip-text span { font-size: 11px; line-height: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.md-cal-more { color: var(--ink3); font-size: 10.5px; line-height: 14px; padding-left: 4px; }
.md-rail-col { min-width: 0; min-height: 0; display: flex; flex-direction: column; gap: 10px; }
.md-root .md-next { flex: none; display: block; width: 100%; padding: 12px 14px; border-radius: var(--r-xl); background: var(--primary); color: var(--on-primary); box-shadow: var(--dsw-elevation-soft); transition: transform .35s cubic-bezier(.2, 1.3, .4, 1); }
.md-root .md-next:hover { transform: translateY(-2px); }
.md-next-top { display: flex; justify-content: space-between; font-size: 11.5px; line-height: 16px; opacity: .7; }
.md-next b { display: block; margin-top: 2px; font-family: var(--latin-serif); font-size: 28px; line-height: 36px; font-weight: 400; font-variant-numeric: tabular-nums; }
.md-next p { font-size: 13px; line-height: 19px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.md-next-foot { display: block; margin-top: 6px; font-size: 11.5px; line-height: 16px; opacity: .7; }
.md-tray { flex: 1; transition: box-shadow .2s; }
.md-tray.is-over { box-shadow: inset 0 0 0 1.5px var(--ink), var(--dsw-elevation-soft); }
@container (max-width: 760px) { .md-rail-col .md-tray { flex: none; height: 420px; } }
.md-tray-scroll { flex: 1; min-height: 0; overflow-y: auto; padding: 0 12px 12px; }
.md-root .md-tray-scroll h3 { margin: 6px 2px 8px; color: var(--ink3); font-size: 12px; line-height: 16px; font-weight: 400; }
.md-tray-scroll h3 span { margin-left: 2px; }
.md-tray-grid { display: grid; grid-template-columns: 1fr; gap: 8px; margin-bottom: 10px; }
.md-root .md-tray-card { display: block; width: 100%; cursor: grab; transition: transform .3s cubic-bezier(.2, 1.3, .4, 1); }
.md-root .md-tray-card:hover { transform: translateY(-2px) rotate(-.6deg); }
.md-tray-cover { position: relative; display: block; aspect-ratio: 16 / 9; overflow: hidden; border-radius: var(--r-md); box-shadow: var(--dsw-elevation-soft); container-type: inline-size; }
.md-tray-cover img { display: block; width: 100%; height: 100%; object-fit: cover; }
.md-tray-cover.is-type { background: radial-gradient(90% 90% at 85% 10%, #ffc49688, transparent 70%), linear-gradient(120deg, #1a1b3a, #4a2f6b 58%, #d9745a); }
.md-tray-cover b { position: absolute; left: 6cqw; right: 6cqw; bottom: 5cqw; color: #fff; font-family: var(--serif); font-size: 8.6cqw; line-height: 1.25; font-weight: 700; }
.md-tray-title { display: block; margin-top: 5px; font-size: 12px; line-height: 17px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--ink2); }
.md-tray-list { display: flex; flex-direction: column; gap: 2px; margin: 0 -4px; }
.md-root .md-tray-item { display: flex; align-items: center; gap: 8px; width: 100%; padding: 4px; border-radius: var(--r-sm); font-size: 12px; line-height: 17px; cursor: grab; transition: background .12s; }
.md-root .md-tray-item:hover { background: var(--hover); }
.md-tray-item > span:last-child { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

/* \u590D\u76D8 */
.md-review-page { display: flex; flex-direction: column; gap: 10px; overflow: hidden; }
.md-review-page > .md-seg { align-self: flex-start; flex: none; }
.md-review-panel { position: relative; flex: 1; min-height: 0; }
.md-review-panel > .md-board-page { padding: 0; }
.md-explore-frame { display: block; width: 100%; height: 100%; border: 0; border-radius: var(--r-md); background: var(--bg); }
.md-insights { min-height: 100%; display: grid; gap: 10px; grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); grid-template-rows: auto minmax(240px, 1fr) minmax(250px, 1fr); grid-template-areas: "hero hero" "trend platforms" "top advice"; }
@container (max-width: 760px) { .md-insights { grid-template-columns: minmax(0, 1fr); grid-template-rows: none; grid-template-areas: "hero" "trend" "platforms" "top" "advice"; } .md-i-trend { height: 300px; } }
.md-insights .md-i-hero { grid-area: hero; }
.md-i-trend { grid-area: trend; }
.md-i-platforms { grid-area: platforms; }
.md-i-top { grid-area: top; }
.md-i-advice { grid-area: advice; }
.md-metrics { flex: none; align-self: center; display: flex; gap: 22px; margin-right: 8px; }
.md-metric dt { color: var(--ink3); font-size: 12px; line-height: 16px; }
.md-metric dd { font-family: var(--latin-serif); font-size: 32px; line-height: 42px; letter-spacing: -.01em; }
.md-metric small { margin-left: 2px; font-family: var(--dsw-font-family); font-size: 12px; color: var(--ink3); }
@container (max-width: 760px) { .md-metrics { display: none; } }
.md-i-chart { flex: 1; min-height: 0; padding: 0 16px 10px 8px; display: flex; }
.md-chart { position: relative; flex: 1; min-width: 0; min-height: 0; }
.md-chart svg { display: block; overflow: visible; position: absolute; inset: 0; }
.md-chart-grid { stroke: var(--line); stroke-width: .5; }
.md-chart-axis { fill: var(--ink3); font-size: 11px; }
.md-chart-line { fill: none; stroke: var(--accent); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; stroke-dasharray: 1; animation: md-draw 1.2s var(--ease) both; stroke-dashoffset: 1; }
.md-chart-area { fill: color-mix(in srgb, var(--accent) 9%, transparent); animation: md-fade 1s .3s both; }
.md-chart-cross { stroke: var(--line-strong); stroke-width: 1; }
.md-chart-dot { fill: var(--accent); stroke: var(--card); stroke-width: 2; }
.md-chart-tip { position: absolute; display: flex; flex-direction: column; min-width: 120px; padding: 7px 10px; border-radius: var(--r-md); background: var(--card); box-shadow: var(--dsw-elevation-panel); pointer-events: none; font-size: 12px; line-height: 17px; }
.md-chart-tip small { color: var(--ink3); font-size: 11px; }
.md-chart-tip b { font-weight: 500; }
.md-i-table { flex: 1; min-height: 0; overflow-y: auto; }
.md-bars { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: center; gap: 16px; padding: 0 18px 16px; overflow-y: auto; }
.md-bars li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 5px 8px; align-items: baseline; font-size: 12.5px; line-height: 17px; color: var(--ink2); }
.md-bars b { font-family: var(--latin-serif); font-size: 18px; line-height: 22px; font-weight: 400; color: var(--ink); text-align: right; }
.md-bar-track { grid-column: 1 / -1; height: 6px; border-radius: 999px; corner-shape: round; background: var(--hover); overflow: hidden; }
.md-bar-track i { display: block; height: 100%; border-radius: 999px; corner-shape: round; background: var(--accent); transform-origin: left; animation: md-grow 1s var(--ease) both; }
@keyframes md-grow { from { transform: scaleX(0); } }
.md-top { flex: 1; min-height: 0; overflow-y: auto; padding: 0 8px 8px; }
.md-root .md-top button { display: flex; align-items: center; gap: 10px; width: 100%; padding: 6px 10px 6px 8px; border-radius: var(--r-md); transition: background .12s; }
.md-root .md-top button:hover { background: var(--hover); }
.md-top-rank { flex: none; width: 16px; text-align: center; font-family: var(--latin-serif); font-size: 16px; color: var(--ink3); }
.md-top-title { flex: 1; min-width: 0; }
.md-top-title strong { display: block; font-weight: 500; font-size: 13px; line-height: 19px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.md-top-title small { display: block; color: var(--ink3); font-size: 11.5px; line-height: 16px; }
.md-top b { font-family: var(--latin-serif); font-size: 18px; font-weight: 400; white-space: nowrap; }
.md-i-advice-list { flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; padding: 0 18px 16px; }
.md-i-advice-list > p { font-size: 13px; line-height: 20px; }
.md-i-tip strong { display: block; font-weight: 500; font-size: 13.5px; line-height: 20px; }
.md-i-tip p { margin: 1px 0 6px; color: var(--ink3); font-size: 12px; line-height: 18px; }

/* \u98CE\u683C */
.md-style-hub-nav { display: flex; padding: 2px 2px 10px; }
.md-style-page { display: flex; flex-direction: column; gap: 10px; min-height: 100%; }
.md-style-hero { flex: none; min-height: 164px; }
.md-inline-avatar { display: inline-flex; width: 1.2em; height: 1.2em; vertical-align: -.22em; font-size: .9em; }
.md-avatar { display: inline-flex; align-items: center; justify-content: center; flex: none; border-radius: 50%; corner-shape: round; color: rgb(0 0 0 / .72); font-weight: 500; line-height: 1; }
.md-style-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 10px; }
.md-style { display: flex; flex-direction: column; min-width: 0; padding: 0 14px 14px; overflow: hidden; border-radius: var(--r-lg); background: var(--card); box-shadow: var(--dsw-elevation-soft); transition: transform .2s var(--ease), box-shadow .2s; }
.md-style:hover { transform: translateY(-2px); box-shadow: var(--dsw-elevation-prominent); }
.md-style.is-active { box-shadow: 0 0 0 1.5px var(--ink), var(--dsw-elevation-soft); }
.md-style > header { display: flex; align-items: center; gap: 8px; padding-top: 12px; }
.md-style > header > div { min-width: 0; }
.md-style > header strong { display: block; font-size: 15px; line-height: 21px; font-weight: 600; }
.md-style > header small { display: block; color: var(--ink3); font-size: 11.5px; line-height: 15px; }
.md-style-summary { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; margin-top: 8px; font-size: 13px; line-height: 20px; color: var(--ink2); }
.md-style blockquote { margin-top: 10px; padding-left: 10px; border-left: 1.5px solid var(--line-strong); font-family: var(--serif); font-size: 13.5px; line-height: 22px; color: var(--ink); }
.md-style-words { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 10px; }
.md-style-words span { padding: 0 8px; border-radius: 999px; corner-shape: round; background: var(--hover); color: var(--ink2); font-size: 11.5px; line-height: 20px; }
.md-style > footer { margin-top: auto; padding-top: 12px; }
.md-root .md-style-add { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-height: 180px; border-radius: var(--r-xl); border: 1px dashed var(--line-strong); color: var(--ink3); font-size: 13px; transition: background .15s, color .15s; }
.md-root .md-style-add:hover { background: var(--card); color: var(--ink); }
.md-rules { flex: none; }
.md-rules ul { padding: 0 8px 8px; }
.md-rule { display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: var(--r-md); }
.md-rule > div { flex: 1; min-width: 0; }
.md-rule strong { display: block; font-size: 13.5px; line-height: 20px; font-weight: 500; }
.md-rule p { color: var(--ink2); font-size: 12.5px; line-height: 19px; }
.md-rule .md-icon-btn { width: 28px; height: 28px; opacity: 0; transition: opacity .15s; }
.md-rule:hover .md-icon-btn, .md-rule .md-icon-btn:focus-visible { opacity: 1; }
.md-rule-empty { padding: 8px 10px 12px; font-size: 13px; }
.md-rules .md-tile-head .md-pill { margin-left: 4px; }

/* \u6293\u8D26\u53F7 */
.md-setup-lead { color: var(--ink2); font-size: 13px; line-height: 20px; }
.md-setup ol { display: flex; flex-direction: column; gap: 14px; margin: 14px 0 16px; counter-reset: step; }
.md-setup li { position: relative; padding-left: 30px; counter-increment: step; }
.md-setup li::before { content: counter(step); position: absolute; left: 0; top: 0; width: 20px; height: 20px; border-radius: 50%; corner-shape: round; background: var(--hover); color: var(--ink2); text-align: center; font-size: 11.5px; line-height: 20px; }
.md-setup li strong { display: block; font-size: 13.5px; line-height: 20px; font-weight: 500; }
.md-setup li span { display: block; color: var(--ink3); font-size: 12px; line-height: 18px; }
.md-setup li a { display: inline-block; margin-top: 4px; color: var(--dsw-alias-link); font-size: 12.5px; line-height: 18px; }
.md-copy-line { display: flex; align-items: center; gap: 8px; margin-top: 6px; padding: 5px 5px 5px 10px; border-radius: var(--r-md); background: var(--hover); }
.md-copy-line code { flex: 1; min-width: 0; overflow-wrap: anywhere; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; line-height: 18px; user-select: all; }
.md-setup-note { margin-bottom: 10px; color: var(--ink2); font-size: 12.5px; line-height: 18px; }
.md-setup-note.is-error { color: var(--dsw-alias-danger, #c0392b); }
.md-root .md-setup-check { width: 100%; }
.md-saved-accounts { display: flex; flex-wrap: wrap; gap: 4px; }
.md-setup-foot { color: var(--ink3); font-size: 11.5px; line-height: 17px; }
.md-monid-balance { align-self: center; color: var(--ink3); font-size: 12px; white-space: nowrap; }
.md-root .md-inline-link { color: var(--dsw-alias-link); font-size: inherit; line-height: inherit; }

/* \u98CE\u683C\u677F\u5757 */
.md-style-icon { flex: none; display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 12px; background: var(--hover); font-size: 21px; line-height: 1; }
.md-inline-emoji { font-size: .92em; }
.md-style-section > h2 { display: flex; align-items: center; gap: 6px; margin: 6px 2px 8px; color: var(--ink2); font-size: 13px; line-height: 20px; font-weight: 500; }
.md-style-filter { flex: none; display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; }
.md-root .md-style-filter button { height: 30px; padding: 0 12px; border-radius: 999px; corner-shape: round; color: var(--ink2); font-size: 12.5px; transition: background .15s, color .15s; }
.md-root .md-style-filter button:hover { background: var(--hover); }
.md-root .md-style-filter button.is-on { background: var(--primary); color: var(--on-primary); }
.md-style-page .md-style-grid { grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr)); gap: 14px; }
.md-minimax-styles { display: grid; gap: 10px; min-width: 0; }
.md-minimax-style-filters { display: flex; align-items: center; }
.md-minimax-style-filters .md-search { flex: 1 1 180px; max-width: 320px; min-width: 0; }
.md-minimax-styles > button { justify-self: center; }
.md-minimax-categories { flex-wrap: nowrap; overflow-x: auto; padding: 2px 0 5px; }
.md-minimax-categories button { flex: none; }
.md-style > footer small { color: var(--ink3); }
.md-root .md-style-cover { position: relative; display: grid; place-items: center; margin-inline: -14px; aspect-ratio: 16 / 9; overflow: hidden; background: var(--hover); text-align: center; }
.md-root button.md-style-cover:hover { background: var(--active); }
.md-style-cover > :is(img, video) { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.md-style-cover-action { display: inline-flex; align-items: center; gap: 6px; color: var(--ink2); font-size: 12px; }
.md-style-cover:focus-visible { outline: 2px solid var(--accent); outline-offset: -3px; }
.md-style-cover-play { position: absolute; inset-inline-start: 9px; bottom: 9px; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; color: #fff; background: #171820c7; }
.md-sample-player { overflow: hidden; border-radius: var(--r-md); background: var(--hover); }
.md-sample-player > :is(img, video) { display: block; width: 100%; max-height: min(65dvh, 460px); object-fit: contain; }
.md-sample-types { display: flex; }
.md-minimax-skill-detail { overflow-wrap: anywhere; }
.md-minimax-guidance { white-space: pre-wrap; }
.md-style-page .md-style blockquote { font-size: 13px; line-height: 21px; }

/* \u7A7A\u72B6\u6001 */
.md-hero-hint { margin-top: 10px; color: var(--ink3); font-size: 12.5px; line-height: 18px; animation: md-rise .5s var(--ease) both; }
.md-tray-empty { padding: 4px 2px 10px; color: var(--ink3); font-size: 12px; line-height: 18px; }

.md-poster .md-plate-failed { z-index: 3; }
.md-root button.md-plate-failed { cursor: pointer; }
.md-root button.md-plate-failed:hover { color: var(--ink); }

/* \u624B\u673A\u5BBD\u5EA6\uFF1ADSH 0.2.2 \u8D77\u7F51\u9875\u7248\u53EF\u4EE5\u5728\u624B\u673A\u4E0A\u6253\u5F00\u3002\u9876\u680F\u5BFC\u822A\u53EF\u6A2A\u5411\u6ED1\u52A8\uFF0C\u6B21\u8981\u6309\u94AE\u6536\u8D77 */
.md-root { container: md-root / inline-size; }
@container md-root (max-width: 560px) {
  .md-topbar { gap: 6px; padding: 10px 10px 10px max(10px, var(--dsh-frame-leading-clearance, 0px)); }
  .md-nav { flex: 0 1 auto; min-width: 0; overflow-x: auto; scrollbar-width: none; }
  .md-nav::-webkit-scrollbar { display: none; }
  .md-nav button { padding: 0 10px; }
  .md-sample { display: none; }
  .md-open-dock { width: 36px; padding: 0; justify-content: center; font-size: 0; gap: 0; }
  .md-open-dock svg { flex: none; }
  .md-board-page { padding-top: 58px; }
}

.md-project-route { height: 100%; }
.md-main.is-creation-home > .md-topbar { position: relative; flex: none; }
.md-project-home { height: 100%; overflow: auto; padding: clamp(44px, 7vh, 84px) clamp(18px, 4cqw, 56px) 48px; background-color: color-mix(in srgb, var(--bg) 97%, var(--accent)); background-image: radial-gradient(color-mix(in srgb, var(--ink3) 14%, transparent) .8px, transparent .9px); background-size: 7px 7px; }
.md-project-inner { max-width: 1180px; margin: 0 auto; }
.md-project-intro { max-width: 800px; margin: 0 auto; }
.md-project-intro h1 { display: flex; align-items: center; gap: 12px; margin: 0 0 24px; font-size: clamp(22px, 3cqw, 34px); font-weight: 600; line-height: 1.35; }
.md-project-intro h1 img { width: clamp(28px, 3.4cqw, 42px); aspect-ratio: 1; }
.md-project-composer { display: grid; gap: 8px; padding: 15px; border: 1px solid var(--line-strong); border-radius: var(--r-panel); background: var(--card); box-shadow: var(--dsw-elevation-soft); }
.md-project-composer:focus-within { border-color: var(--ink3); }
.md-root .md-project-composer-brief {
  display: block; width: 100%; min-height: 130px; max-height: 320px; padding: 7px 8px;
  border: 0; outline: 0; resize: vertical; background: transparent; font-size: 15px; line-height: 24px;
}
.md-project-composer-brief::placeholder { color: var(--ink3); }
.md-project-quick-skills { display: flex; align-items: center; gap: 8px; min-width: 0; margin-top: 8px; padding: 3px 2px 5px; overflow-x: auto; scrollbar-width: thin; }
.md-root .md-project-skill { flex: 0 0 auto; max-width: min(100%, 225px); height: 32px; padding: 0 11px; border-radius: 999px; color: var(--ink2); font-size: 12px; }
.md-root .md-project-skill[aria-pressed="true"] { border-color: var(--line-strong); background: var(--active); color: var(--ink); }
.md-project-skill > svg { flex: none; }
.md-project-skill > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.md-home-reply {
  margin-top: 8px; min-width: 0;
  max-height: min(34dvh, 280px); overflow-y: auto; padding: 12px 16px;
  border: 1px solid var(--line); border-radius: var(--r-lg); background: var(--card);
}
.md-project-composer-tools { display: flex; align-items: center; gap: 8px; }
.md-project-add { position: relative; flex: none; }
.md-root .md-project-add-trigger { width: 40px; height: 40px; border-radius: 50%; background: var(--hover); color: var(--ink); }
.md-root .md-project-add-trigger:not(:disabled):hover, .md-root .md-project-add-trigger[aria-expanded="true"] { background: var(--active); }
.md-project-add-trigger:disabled { opacity: .45; }
.md-project-add-options {
  position: absolute; inset: calc(100% + 6px) auto auto 0; z-index: 5; min-width: max-content; padding: 4px;
  border: 1px solid var(--line); border-radius: var(--r-md); background: var(--card); box-shadow: var(--dsw-elevation-soft);
}
.md-project-add-options:not([hidden]) { display: grid; }
.md-root .md-project-add-options button { display: flex; align-items: center; gap: 8px; padding: 6px 8px; border-radius: var(--r-sm); }
.md-root .md-project-add-options button:hover, .md-root .md-project-add-options button:focus-visible { background: var(--hover); }
.md-root .md-project-send { width: 40px; height: 40px; }
.md-root .md-project-send:not(:disabled), .md-project-launch > span { background: #426de0; color: white; }
.md-project-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.md-project-actions > span { color: var(--ink3); font-size: 12px; }
.md-project-link-entry { display: flex; gap: 8px; align-items: center; margin-top: 8px; }
.md-project-link-entry .md-field { flex: 1; min-width: 0; }
.md-root .md-material-list { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0; }
.md-material-list li { display: flex; align-items: center; max-width: 100%; min-width: 0; border: 1px solid var(--line); border-radius: var(--r-sm); background: var(--hover); }
.md-material-list :is(a, .md-material-text) { display: flex; align-items: center; gap: 6px; padding: 4px 8px; min-width: 0; color: var(--ink); text-decoration: none; }
.md-material-list a:hover { color: var(--accent); }
.md-material-list :is(a, .md-material-text) > svg, .md-material-list img { flex: none; }
.md-material-list img { width: 28px; height: 28px; object-fit: cover; border-radius: var(--r-xs); }
.md-material-list :is(a, .md-material-text) > span { font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.md-material-list small { margin-left: 6px; color: var(--ink3); }
.md-material-list .md-icon-btn { width: 26px; height: 26px; }
.md-project-library { margin-top: clamp(32px, 6vh, 64px); }
.md-project-library-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
.md-project-library-head h2 { font-size: 22px; line-height: 1.4; }
.md-project-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 230px), 1fr)); gap: 14px; }
.md-root .md-project-launch { display: grid; place-content: center; justify-items: center; gap: 12px; min-height: 164px; background: var(--card); border: 1px solid var(--line); border-radius: var(--r-lg); }
.md-root .md-project-launch:not(:disabled):hover { border-color: var(--accent); }
.md-project-launch > span { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; }
@container md-root (max-width: 560px) {
  .md-project-home { padding-top: 28px; }
}
.md-root .md-project-card { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; padding: 12px; min-width: 0; background: var(--card); border: 1px solid var(--line); border-radius: var(--r-lg); }
.md-root .md-project-card:hover { border-color: var(--accent); }
.md-project-card > img, .md-project-card-symbol { display: grid; place-items: center; width: 100%; aspect-ratio: 2.4; object-fit: cover; border-radius: var(--r-sm); background: var(--hover); color: var(--ink2); }
.md-project-card strong { overflow-wrap: anywhere; }
.md-project-card small { color: var(--ink3); }
.md-project-material-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
.md-project-material-head h2 { font-size: 15px; font-weight: 600; }
.md-project-brief { margin-top: 6px; color: var(--ink2); white-space: pre-wrap; overflow-wrap: anywhere; max-height: 8em; overflow: auto; }
.md-project-toolbar { flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 8px 12px; border-bottom: 1px solid var(--line); background: var(--bg); }
.md-project-toolbar h1 { flex: 1; min-width: 0; font-size: 16px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.md-root .md-project-toolbar .md-chat-toggle { display: none; }
.md-main.is-project-open > :is(.md-topbar, .md-content) { visibility: hidden; }
.md-workspace-split { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) clamp(250px, var(--md-chat-width, clamp(270px, 32%, 390px)), calc(100% - 250px)); }
.md-workspace-canvas { min-width: 0; min-height: 0; overflow: hidden; }
.md-workspace-canvas.is-details { overflow: auto; }
.md-workspace-canvas > [hidden] { display: none; }
.md-workspace-graph, .md-project-graph { position: relative; width: 100%; height: 100%; }
.md-project-graph > iframe { display: block; width: 100%; height: 100%; border: 0; background: var(--bg); }
.md-project-graph.is-connecting > iframe { visibility: hidden; }
.md-project-graph-status { position: absolute; z-index: 1; top: 52px; left: 12px; max-width: min(360px, calc(100% - 24px)); padding: 10px 12px; border: 1px solid var(--line); border-radius: var(--r-md); background: var(--card); overflow-wrap: anywhere; }
.md-project-graph.is-connecting .md-project-graph-status { top: 50%; left: 50%; width: max-content; transform: translate(-50%, -50%); }
.md-project-graph-status:empty { display: none; }
.md-project-graph-status .md-btn { margin-top: 6px; }
.md-root .md-project-graph-sync { position: absolute; z-index: 1; left: 12px; bottom: 12px; background: var(--card); }
.md-workspace-flow { width: min(100%, 1300px); margin-inline: auto; padding: clamp(12px, 2cqw, 26px); display: grid; gap: 14px; }
.md-workspace-flow > * { min-width: 0; scroll-margin: 14px; }
.md-workspace-card { padding: 14px; min-width: 0; border: 1px solid var(--line); border-radius: var(--r-lg); background: var(--card); }
.md-workspace-card > .md-field { margin-top: 12px; }
.md-workspace-references { display: flex; flex-wrap: wrap; align-items: center; gap: 0 8px; }
.md-workspace-references > small { color: var(--ink3); }
.md-workspace-references .md-material-list { margin-block: 4px; }
.md-workspace-sheet { display: flex; min-height: 540px; height: min(74dvh, 780px); margin-top: 10px; }
.md-workspace-sheet .md-sheet { padding: 0; }
.md-studio-chat .md-dock-head { gap: 10px; padding-inline: 14px; border-bottom: 1px solid var(--line); }
.md-studio-chat .md-engine { margin-left: auto; display: block; text-overflow: ellipsis; }
.md-composer-refs { flex: 1 0 100%; display: flex; flex-wrap: wrap; gap: 4px; max-height: 74px; overflow-y: auto; }
.md-composer-refs span { max-width: 100%; padding: 3px 6px; border-radius: var(--r-xs); background: var(--hover); color: var(--ink2); font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.md-composer-refs button { margin-inline-start: 4px; padding: 2px; border: 0; background: transparent; color: inherit; vertical-align: middle; cursor: pointer; }
.md-composer-refs button:hover { color: var(--ink); }

.md-root .md-composer.has-actions textarea { flex: 1 0 100%; }
.md-composer.has-actions .md-reference-button { flex: none; }
.md-chat-pending {
  flex: none; margin: 4px 20px -14px; padding: 2px 7px 15px;
  background: var(--card); border: 1px solid var(--line); border-radius: 15px 15px 0 0;
}
.md-chat-queue { margin: 0; padding: 0; max-height: min(24dvh, 180px); overflow-y: auto; list-style: none; }
.md-chat-queue li { display: flex; gap: 3px; align-items: center; min-height: 35px; padding: 2px 3px; color: var(--ink2); font-size: 13px; }
.md-chat-queue li + li { border-top: 1px solid var(--line); }
.md-chat-queue li > svg { flex: none; color: var(--ink3); }
.md-chat-queue .md-queued-text { flex: 1; min-width: 0; margin-inline: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--ink); }
.md-chat-queue .md-queued-steer { display: inline-flex; align-items: center; gap: 3px; min-height: 28px; padding: 2px 5px; color: var(--ink2); border-radius: var(--r-sm); white-space: nowrap; }
.md-chat-pending .md-icon-btn { flex: none; width: 26px; height: 28px; color: var(--ink2); }
.md-chat-queue .md-queued-steer:hover { background: var(--hover); color: var(--ink); }
.md-chat-queue button:disabled { opacity: .45; }
.md-chat-queue .is-editing { flex-wrap: wrap; }
.md-chat-queue .is-editing textarea { flex: 1; min-width: 0; margin-block: 3px; padding: 4px 6px; resize: vertical; color: var(--ink); border: 1px solid var(--line); border-radius: var(--r-sm); background: var(--card); font: inherit; }
.md-chat-queue .is-editing small { flex-basis: 100%; color: var(--ink2); }
.md-queue-error { display: flex; align-items: center; justify-content: space-between; gap: 4px; font-size: 12px; color: var(--ink2); }
.md-composer.has-actions { container: md-composer / inline-size; }
.md-composer .md-template-select { position: relative; align-self: center; display: inline-flex; align-items: center; gap: 3px; min-height: 32px; padding: 0 4px; border-radius: var(--r-sm); color: var(--ink2); font-size: 13px; }
.md-template-select select { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
.md-template-select:hover, .md-template-select:focus-within { background: var(--hover); color: var(--ink); }
.md-template-select:has(select:focus-visible) { outline: 1px solid currentColor; }
.md-template-select:has(select:disabled) { opacity: .55; }
.md-turn-controls { display: flex; flex: 1 1 auto; align-self: center; align-items: center; gap: 6px; min-width: 0; }
.md-root .md-turn-controls > button {
  display: inline-flex; flex: none; align-items: center; gap: 6px; min-height: 34px; padding: 0 7px;
  border-radius: var(--r-sm); color: var(--ink2); font-size: 13.5px; white-space: nowrap;
}
.md-root .md-turn-controls > button:not(:disabled):hover, .md-root .md-turn-controls > button[aria-expanded="true"] { background: var(--hover); color: var(--ink); }
.md-turn-controls > button:disabled { opacity: .55; }
@container md-composer (max-width: 280px) {
  .md-composer .md-turn-controls { gap: 3px; }
  .md-root .md-composer .md-turn-controls > button { justify-content: center; width: 28px; padding: 0; gap: 0; font-size: 0; }
}
.md-turn-divider { width: 1px; height: 14px; background: var(--line); }
.md-turn-chips { display: flex; flex: 1 0 100%; flex-wrap: wrap; gap: 5px; min-width: 0; }
.md-msg .md-turn-chips { margin-bottom: 4px; }
.md-root .md-turn-chips > :is(button, span) {
  display: inline-flex; align-items: center; gap: 5px; max-width: 100%; padding: 3px 7px;
  border-radius: var(--r-sm); background: var(--active); color: var(--ink); font-size: 12px; line-height: 18px;
}
.md-root .md-turn-chips > button:hover:not(:disabled) { background: var(--hover); }
.md-turn-chips > button > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.md-turn-chips > button > svg { flex: none; color: var(--ink2); }
.md-turn-popover {
  position: fixed; inset: auto; margin: 0; padding: 10px; overflow: hidden; min-width: 0;
  border: 1px solid var(--line); border-radius: var(--r-lg); background: var(--card);
  color: var(--ink); box-shadow: var(--dsw-elevation-prominent);
}
.md-turn-popover:popover-open { display: flex; flex-direction: column; gap: 8px; }
.md-turn-popover > header { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 3px 4px; }
.md-turn-popover > header > span { color: var(--ink3); font-size: 12px; }
.md-turn-popover > .md-seg { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); width: 100%; }
.md-turn-popover > .md-seg button { justify-content: center; padding-inline: 2px; }
.md-turn-popover > .md-search { width: 100%; flex: none; }
.md-turn-options { min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
.md-root .md-turn-options > button, .md-root .md-model-option > .md-model-choice, .md-root .md-model-routes > :is(summary,button) {
  display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%;
  min-height: 40px; padding: 5px 8px; text-align: left; border-radius: var(--r-sm);
}
.md-root .md-turn-options :is(.md-model-choice,button):not(:disabled):hover, .md-root .md-turn-options button[aria-pressed="true"] { background: var(--hover); }
.md-root .md-turn-options > button:disabled { opacity: 0.6; cursor: default; }
.md-turn-options > button > span { min-width: 0; }
.md-turn-options > button > svg { flex: none; }
.md-turn-options button :is(strong, small) { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.md-turn-options button small, .md-turn-state { color: var(--ink2); font-size: 12px; }
.md-turn-state { padding: 8px; }
.md-turn-state button { text-decoration: underline; margin-left: 4px; }
.md-root .md-reference-button { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; color: var(--ink2); }
.md-root .md-reference-button:hover { background: var(--hover); color: var(--ink); }
.md-reference-popover {
  position: fixed; inset: auto; margin: 0; padding: 0; box-sizing: border-box; overflow: hidden;
  min-width: 0; border: 1px solid var(--line); border-radius: var(--r-lg);
  background: var(--card); color: var(--ink); box-shadow: var(--dsw-elevation-prominent);
}
.md-reference-popover:popover-open { display: flex; flex-direction: column; }
.md-reference-tabs { flex: none; display: flex; gap: 18px; align-items: stretch; padding-inline: 14px; border-bottom: 1px solid var(--line); }
.md-root .md-reference-tabs button { display: inline-flex; align-items: center; gap: 5px; padding: 12px 0 9px; border-bottom: 2px solid transparent; color: var(--ink3); font-size: 13px; }
.md-root .md-reference-tabs button[aria-pressed="true"] { border-bottom-color: var(--ink); color: var(--ink); font-weight: 600; }
.md-reference-tabs small { border-radius: 12px; min-width: 18px; padding: 0 5px; color: var(--ink2); background: var(--hover); font-size: 11px; line-height: 16px; font-variant-numeric: tabular-nums; text-align: center; }
.md-reference-filters { flex: none; display: flex; gap: 8px; align-items: center; padding: 10px 14px; border-bottom: 1px solid var(--line); }
.md-reference-filters .md-search { flex: 1; min-width: 0; height: 32px; padding-inline: 9px; background: var(--hover); box-shadow: none; }
.md-reference-filters .md-search input { min-width: 0; }
.md-reference-type { position: relative; flex: none; }
.md-root .md-reference-type select { appearance: none; height: 32px; border: 1px solid var(--line-strong); border-radius: var(--r-md); padding: 0 26px 0 11px; background: var(--card); color: var(--ink2); font: inherit; font-size: 12px; cursor: pointer; }
.md-reference-type svg { position: absolute; right: 9px; top: 10px; pointer-events: none; color: var(--ink3); }
.md-reference-results { min-height: 0; overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain; padding: 4px 7px 9px; }
.md-reference-results h3 { margin: 0; padding: 10px 7px 4px; color: var(--ink3); font-size: 12px; font-weight: 500; }
.md-root .md-reference-results button { display: flex; align-items: center; gap: 10px; width: 100%; min-width: 0; min-height: 38px; padding: 5px 7px; border-radius: var(--r-sm); color: var(--ink); font-size: 13px; text-align: left; }
.md-root .md-reference-results button:is(:hover,:focus-visible):not(:disabled) { background: var(--hover); }
.md-root .md-reference-results button[aria-pressed="true"] { background: var(--active); }
.md-root .md-reference-results button:disabled { opacity: .55; }
.md-reference-thumbnail { display: grid; place-items: center; flex: none; width: 25px; height: 25px; overflow: hidden; border-radius: 6px; color: var(--ink2); background: var(--hover); }
.md-reference-thumbnail img { display: block; width: 100%; height: 100%; object-fit: cover; }
.md-reference-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.md-reference-popover .md-turn-state { margin: 0; padding: 10px 14px; }

.md-reference-footer { flex: none; display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; padding-top: 8px; border-top: 1px solid var(--line); }
.md-reference-footer small { margin-right: auto; }
@container md-root (max-width: 760px) {
  .md-workspace-split { grid-template-columns: minmax(0, 1fr); }
  .md-workspace-split:not(.chat-open) .md-studio-chat,
  .md-workspace-split.chat-open .md-workspace-canvas { display: none; }
  .md-workspace-split .md-studio-chat { border-left: 0; }
  .md-root .md-project-toolbar .md-chat-toggle { display: inline-flex; }
}
@container md-root (max-width: 430px) {
  .md-project-toolbar h1 { flex-basis: calc(100% - 68px); }
  .md-root .md-project-graph-sync { bottom: 58px; }
}

.md-board-jump { max-width:145px; border:1px solid var(--line); border-radius:var(--r-md); background:var(--card); color:var(--ink); padding:5px 8px; }
.md-board-inspector { max-height:76dvh; overflow:auto; padding:0 12px 12px; }
.md-board-inspector .md-shot-grid { display:block; padding:0; }
.md-board-inspector .md-workspace-sheet { min-height:min(450px, 56dvh); height:min(600px, 60dvh); }
.md-board-inspector .md-project-brief { max-height:none; }

.md-workspace-canvas { position:relative; }
.md-board-panel { position:absolute; bottom:56px; left:12px; z-index:4; box-sizing:border-box; width:min(470px,calc(100% - 24px)); max-height:calc(100% - 90px); display:flex; flex-direction:column; overflow:hidden; border:1px solid var(--line); border-radius:var(--r-lg); background:var(--card); box-shadow:0 6px 24px #0002; }
.md-board-panel > header { display:flex; align-items:center; justify-content:space-between; padding:8px 12px; border-bottom:1px solid var(--line); }
.md-board-panel > header h2 { font-size:14px; }
.md-board-panel .md-board-inspector { min-height:0; }
.md-board-art { max-height:180px; max-width:100%; object-fit:contain; }
.md-board-links { display:flex; align-items:center; gap:2px; }
.md-board-links button { font:inherit; padding:5px 6px; border-radius:6px; color:var(--ink2); }
.md-board-links button:hover { background:var(--hover); }
@container md-root (max-width:530px) { .md-board-links { display:none; } }

@container md-root (min-width:640px) and (max-width:760px) {
  .md-workspace-split.chat-open { grid-template-columns:minmax(0,1fr) clamp(250px, var(--md-chat-width, 250px), calc(100% - 250px)); }
  .md-workspace-split.chat-open .md-workspace-canvas { display:block; }
  .md-workspace-split.chat-open .md-studio-chat { border-left:1px solid var(--line); }
}

.md-model-logo, .media-settings .media-model-logo { width: 22px; height: 22px; flex: 0 0 22px; object-fit: contain; border-radius: 5px; background: #fafafa; padding: 2px; box-sizing: border-box; }
.md-turn-options .md-model-info { flex: 1; min-width: 0; }
.md-model-option { display: flex; align-items: center; gap: 4px; min-width: 0; }
.md-model-option > .md-model-choice { flex: 1; min-width: 0; }
.md-root .model-help-trigger { display: inline-grid; place-items: center; flex: none; margin-inline: 5px; padding: 0; width: 20px; height: 20px; border-radius: 50%; border: 1px solid var(--line); color: var(--ink2); font: 12px/1 system-ui; cursor: help; }
.media-settings .media-model-list { padding: 0; list-style: none; max-height: 22rem; overflow-y: auto; }
.media-settings .media-model-list li { display: flex; gap: 8px; align-items: flex-start; padding: 6px 0; }
.media-settings .media-model-list small, .media-settings .media-model-description { display: block; font-size: 12px; color: var(--muted-foreground, inherit); }

.md-model-routes summary { cursor: pointer; list-style: none; }
.md-model-routes summary::after { content: "\u2304"; }
.md-model-routes[open] summary::after { content: "\u2303"; }
.md-model-routes .md-model-info :is(strong,small) { display: block; text-align: start; }
.md-model-routes small { font-size: 12px; color: var(--ink2); }
.md-root .md-model-routes > button { width: 100%; padding-inline-start: 24px; }
.md-root .md-model-routes > :is(summary,button):hover { background: var(--hover); }

.md-workflow { display:grid; gap:12px; padding-top:12px; }
.md-workflow form,.md-workflow label,.md-workflow-result { display:grid; gap:6px; }
.md-workflow form { gap:12px; }
.md-workflow input:not([type=checkbox]),.md-workflow textarea,.md-workflow select { box-sizing:border-box; width:100%; padding:8px; border:1px solid var(--md-line,#8885); border-radius:8px; background:transparent; color:inherit; font:inherit; }
.md-workflow-list { max-height:32vh; overflow:auto; }
.md-workflow-list button { display:block; width:100%; text-align:start; border:0; border-bottom:1px solid #8883; background:transparent; padding:8px; color:inherit; }
.md-workflow-list button:hover,.md-workflow-list button:focus-visible { background:#8882; }
.md-workflow-list button:disabled { opacity:.55; }
.md-workflow-result { padding:8px 0; border-top:1px solid #8883; }

.md-workflow-media { min-width:0; margin:0; padding:8px; border:1px solid var(--md-line,#8885); border-radius:8px; }
.md-workflow-media legend { padding:0 4px; }
.md-workflow-actions,.md-workflow-picked { display:flex; flex-wrap:wrap; gap:6px; align-items:center; }
.md-workflow-media button { color:inherit; background:transparent; border:1px solid var(--md-line,#8885); border-radius:6px; padding:4px 8px; cursor:pointer; }
.md-workflow-picked { justify-content:space-between; margin-bottom:6px; overflow-wrap:anywhere; }
.md-workflow-media input[hidden] { display:none; }
.md-workflow-choices { display:grid; gap:4px; max-height:200px; overflow:auto; margin-top:6px; }
.md-workflow-choices button { display:flex; justify-content:space-between; text-align:start; gap:4px; }
.md-workflow-choices small { opacity:.75; }

.md-studio-chat { position: relative; }
.md-chat-divider { position: absolute; z-index: 6; inset: 0 auto 0 -6px; width: 12px; cursor: col-resize; touch-action: none; }
.md-chat-divider::after { content: ""; position: absolute; inset: 0 auto 0 5px; width: 2px; }
.md-chat-divider:is(:hover,:focus-visible)::after, .is-resizing-chat .md-chat-divider::after { background: var(--accent, #4978db); }
.is-resizing-chat { user-select: none; cursor: col-resize; }
.is-resizing-chat iframe { pointer-events: none; }
@container md-root (width < 640px) { .md-chat-divider { display: none; } }
.md-root .md-mention-editor { flex: 1 0 100%; box-sizing: border-box; min-width: 0; min-height: 42px; max-height: 140px; overflow-y: auto; outline: 0; white-space: pre-wrap; overflow-wrap: anywhere; padding: 5px 0; font: inherit; font-size: 14px; line-height: 22px; cursor: text; }
.md-mention-editor[data-empty=true]::before { content: attr(data-placeholder); float: left; height: 0; color: var(--ink3); pointer-events: none; }
.md-inline-material { display: inline-flex; vertical-align: middle; align-items: center; gap: 4px; max-width: 100%; overflow-wrap: anywhere; border-radius: 6px; padding: 0 5px 0 2px; background: var(--hover); color: var(--ink); line-height: 23px; }
.md-inline-material > img, .md-inline-material .md-reference-thumbnail, .md-turn-chips .md-reference-thumbnail { width: 21px; height: 21px; object-fit: cover; border-radius: 4px; }
.md-inline-material button { cursor: pointer; color: var(--ink2); padding: 0 3px; }
.md-msg.is-user:has(.md-resend-trigger) { position: relative; padding-inline-end: 35px; }
.md-msg.is-user .md-resend-trigger { position: absolute; top: 5px; inset-inline-end: 3px; width: 25px; height: 25px; color: var(--ink3); }
@media (hover: hover) {
  .md-msg.is-user:not(:hover):not(:focus-within) .md-resend-trigger { opacity: 0; }
}
.md-msg.is-user:has(.md-resend-form) { width: 88%; }
.md-resend-form .md-mention-editor { min-height: 44px; max-height: 180px; overflow-y: auto; }
.md-resend-form > div:last-child { display: flex; justify-content: flex-end; gap: 8px; margin-top: 6px; }
.md-resend-form button[type=submit], .md-resend-form button[type=button] { padding: 3px 7px; border-radius: var(--r-sm); }
.md-resend-form button[type=submit] { background: var(--primary); color: var(--on-primary); }
.md-msg .md-resume-task { display: inline-flex; align-items: center; gap: 6px; padding: 5px 9px; margin-top: 6px; border: 1px solid var(--line); border-radius: var(--r-sm); }
.md-msg.is-user { white-space: pre-wrap; overflow-wrap: anywhere; }

.md-material-type { flex: none; width: 21px; text-align: center; font-size: 11px; color: var(--ink2); }

.md-review-sync { list-style: none; display: grid; gap: 8px; margin: 14px 0 0; padding: 0; font-size: 13px; line-height: 1.5; overflow-wrap: anywhere; }
.md-trend-note { margin: 0 16px 8px; font-size: 12px; }
.md-review-sync small { display: block; color: var(--ink3); }

.md-chat-threads { display: flex; align-items: center; flex: 1; min-width: 0; }
.md-chat-threads select { min-width: 0; max-width: 100%; flex: 1; text-overflow: ellipsis; font: inherit; font-weight: 600; color: inherit; background: transparent; border: 0; }
.md-chat-threads ~ .md-engine { max-width: 28%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;var ur=new Map([["doubao-seedance-2-0-260128",{"480p":46,"720p":46,"1080p":51,"4k":26}],["doubao-seedance-2-0-fast-260128",{"480p":37,"720p":37}],["doubao-seedance-2-0-mini-260615",{"480p":23,"720p":23}],["doubao-seedance-2-5-260628",{"480p":70,"720p":70,"1080p":77,"4k":31}]]),ic={"480p":[864*496,752*560,640*640,992*432],"720p":[1280*720,1112*834,960*960,1470*630],"1080p":[1920*1080,1664*1248,1440*1440,2206*946],"4k":[3840*2160,3326*2494,2880*2880,4398*1886]},oc={"480p":854*480,"720p":1280*720,"1080p":1920*1080,"4k":3840*2160};var rc=new Intl.NumberFormat("zh-CN"),ac=new Intl.NumberFormat("zh-CN",{minimumFractionDigits:2,maximumFractionDigits:4}),js=/^(?:480p|720p|1080p|4k)$/i,Qe=Array.from({length:60},(e,t)=>t+1),Is="doubao-seedance-2-5-260628",Ms="minimax-h3-full-1080p",zs=new Map([["wan3.0-video",[["480p","720p","1080p"],Qe.slice(1,30)]],["wan3.0-video-prime",[["480p","720p","1080p"],Qe.slice(1,30)]],["wan2.7-t2v",[["720p","1080p"],Qe.slice(1,15)]],["wan2.6-t2v",[["720p","1080p"],Qe.slice(1,15)]],["wan2.6-t2v-us",[["720p","1080p"],[5,10,15]]],["wan2.5-t2v-preview",[["480p","720p","1080p"],[5,10]]],["wan2.2-t2v-plus",[["480p","1080p"],[5]]],["wanx2.1-t2v-plus",[["720p"],[5]]],["wanx2.1-t2v-turbo",[["480p","720p"],[5]]]]),Es=new Map([["wan2.7-i2v",[["720p","1080p"],Qe.slice(1,15),"endFrameOptional"]],["wan2.6-i2v",[["720p","1080p"],Qe.slice(1,15),"singleImage"]],["wan2.6-i2v-flash",[["720p","1080p"],Qe.slice(1,15),"singleImage"]],["wan2.6-i2v-us",[["720p","1080p"],[5,10,15],"singleImage"]],["wan2.5-i2v-preview",[["480p","720p","1080p"],[5,10],"singleImage"]],["wan2.2-i2v-flash",[["480p","720p","1080p"],[5],"singleImage"]],["wan2.2-i2v-plus",[["480p","1080p"],[5],"singleImage"]],["wan2.2-kf2v-flash",[["480p","720p","1080p"],[5],"endFrameOptional"]],["wanx2.1-i2v-plus",[["720p"],[5],"singleImage"]],["wanx2.1-i2v-turbo",[["480p","720p"],[3,4,5],"singleImage"]]]);var kn=e=>/^https:\/\/ark\.[a-z0-9-]+\.volces\.com\/api\/v3\/contents\/generations\/tasks$/.test(e.endpoint),Ds=e=>ur.has(e.model)&&kn(e)&&e.requestBody?.generate_audio===void 0,Ts=e=>/^doubao-seedance-2-0(?:-fast)?-260128$/.test(e.model)&&kn(e)&&(!e.requestBody||Array.isArray(e.requestBody.content)&&e.requestBody.content.every(t=>t.type==="text")),fr=String.raw`(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?`,sc=new RegExp(`^u\\("([a-z_]+)"\\)\\s*\\*\\s*(${fr})(?:\\s*\\/\\s*(1000000))?$`,"i"),lc=new RegExp(`^${fr}$`,"i");function As(e){let t=/^newapi:(\d+):video:(.+)$/.exec(e.id||"");return t&&e.protocol==="newapi-video"&&t[2]===e.model&&e.apiKeyEnv===`DEEPIMAGE_NEWAPI_${t[1]}`&&e.endpoint==="https://token.aikna.cn/v1/videos"?e.billing:null}var pr=e=>e.model.replace(/-\d{4}-\d{2}-\d{2}$/,""),Ps=e=>/^(?:wanx?\d[\d.]*-(?:i2v|kf2v|s2v|r2v)(?:-|$)|doubao-seedance-.*-i2v(?:-|$))/i.test(e.model);function _s(e){let t=ur.get(e.model),i=As(e),a=(Array.isArray(i?.rules)?i.rules:[]).flatMap(m=>Array.isArray(m.resolutions)?m.resolutions:[]),r=[...new Set(a.filter(m=>typeof m=="string"&&js.test(m)).map(m=>m.toLowerCase()))];if(t&&(i||kn(e)||e.protocol==="newapi-video")){let m=e.model===Is,c=Object.keys(t).filter(h=>!(m&&e.protocol==="newapi-video"&&h==="4k"));return{durationResolutionMap:[{duration:Qe.slice(3,m?30:15),resolution:c}],...kn(e)?{videoRatios:["adaptive","16:9","4:3","1:1","3:4","9:16","21:9"]}:{},...Ds(e)?{audio:"optional"}:{},...Ts(e)?{mode:["text",["imageReference:9","videoReference:3","audioReference:3"],"startEndRequired"]}:e.protocol==="newapi-video"?{mode:["text",["imageReference:9","videoReference:3","audioReference:3"]]}:{}}}if(e.model===Ms&&e.protocol==="newapi-video")return{videoRatios:["16:9","4:3","1:1","3:4","9:16","21:9"],durationResolutionMap:[{duration:Qe.slice(4,15),resolution:["1080p"]}]};let s=e.protocol==="newapi-video"&&Es.get(pr(e));if(s){let[m,c,h]=s;return{mode:[h],videoRatios:[],durationResolutionMap:[{duration:c,resolution:m}],...e.model==="wan2.6-i2v-flash"?{audio:"optional"}:{}}}if(Ps(e))return{unavailableReason:e.model==="wan2.2-s2v"?"\u9700\u516C\u7F51\u56FE\u7247\u4E0E\u97F3\u9891\u94FE\u63A5\uFF0C\u5F53\u524D\u753B\u5E03\u4F7F\u7528\u672C\u5730\u7D20\u6750":"\u5F53\u524D\u753B\u5E03\u5C1A\u672A\u9002\u914D\u8BE5\u578B\u53F7\u7684\u53C2\u8003\u7D20\u6750"};let l=e.protocol==="newapi-video"&&zs.get(pr(e));if(l){let m=l[0].includes("480p")&&/^(?:wan2\.[25]-t2v|wanx2\.1-t2v)/i.test(e.model);return{.../^wan3\.0-video(?:-prime)?$/.test(e.model)?{mode:["text",["imageReference:9"],"startEndRequired"]}:{},durationResolutionMap:m?[{duration:l[1],resolution:["480p"],ratios:["16:9","1:1","9:16"]},{duration:l[1],resolution:l[0].filter(h=>h!=="480p")}]:[{duration:l[1],resolution:l[0]}]}}let d=e.protocol==="newapi-video"&&!/^wanx?\d|^doubao-seedance-/i.test(e.model);return r.length?{...d?{videoRatios:[]}:{},durationResolutionMap:[{duration:Qe,resolution:r}]}:d?{videoRatios:[]}:null}function gr(e){let i=_s({model:e,protocol:"newapi-video"});if(!i?.durationResolutionMap)return[];let o=(i.mode||[]).flat(),a=["text"];return o.some(r=>/image|frame|startEnd/i.test(r))&&a.push("image"),o.some(r=>/audioReference/.test(r))&&a.push("audio"),o.some(r=>/videoReference/.test(r))&&a.push("video"),a}var hr="deepoperation";function Os(){B({view:"tools",focusId:null,settingsOpen:!1,gatewayRequest:{}})}var Ls=[{id:"home",label:"\u521B\u4F5C"},{id:"content",label:"\u5185\u5BB9"},{id:"schedule",label:"\u6392\u671F"},{id:"insights",label:"\u590D\u76D8"},{id:"style",label:"\u6280\u80FD\u4E0E\u98CE\u683C"},{id:"publish",label:"\u8D26\u53F7"},{id:"tools",label:"\u5DE5\u5177"}],$s={schedule:Vo,insights:zo,style:Lo};function qs(){let e=Q(g=>g.capture),[t,i]=X.default.useState("text"),[o,a]=X.default.useState(""),[r,s]=X.default.useState(""),[l,d]=X.default.useState(!1),m=X.default.useRef(null);if(X.default.useEffect(()=>{e&&(i(e.tab??"text"),a(""),s(""))},[e]),!e)return null;let c=()=>B({capture:null}),h=async g=>{if(g.preventDefault(),d(!0),t==="link"&&r.trim())await Oi(r.trim())&&c();else if(t==="quote"||t==="text"){let x=o.trim();x&&(await he([{op:"add_item",kind:t==="quote"?"quote":"note",title:t==="quote"?x:x.split(/[。！？\n]|[.!?](?=\s|$)/)[0].slice(0,40),body:t==="quote"?"":x}],{label:n("\u8BB0\u4E0B\u7075\u611F")}),c())}d(!1)},p=[["text",n("\u7B14\u8BB0")],["quote",n("\u91D1\u53E5")],["link",n("\u94FE\u63A5")],["file",n("\u56FE\u7247/\u89C6\u9891")]];return X.default.createElement(Ae,{title:n("\u8BB0\u4E0B\u4E00\u4E2A\u7075\u611F"),onClose:c,width:480},X.default.createElement("div",{className:"md-capture-tabs",role:"tablist"},p.map(([g,x])=>X.default.createElement("button",{type:"button",role:"tab",key:g,"aria-selected":t===g,className:t===g?"is-on":"",onClick:()=>i(g)},x))),X.default.createElement("form",{className:"md-form",onSubmit:h},t==="link"?X.default.createElement("label",{className:"md-field"},X.default.createElement("span",null,n("\u94FE\u63A5")),X.default.createElement("input",{type:"url",required:!0,value:r,onChange:g=>s(g.target.value),placeholder:"https://"}),X.default.createElement("small",null,n("\u4F1A\u81EA\u52A8\u8BFB\u53D6\u9875\u9762\u7684\u6807\u9898\u3001\u7B80\u4ECB\u548C\u5C01\u9762\u3002"))):t==="file"?X.default.createElement("button",{type:"button",className:"md-dropzone",onClick:()=>m.current?.click()},X.default.createElement(V,{name:"upload",size:22}),X.default.createElement("span",null,n("\u9009\u62E9\u56FE\u7247\u6216\u89C6\u9891")),X.default.createElement("input",{ref:m,type:"file",hidden:!0,multiple:!0,accept:"image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime",onChange:async g=>{let x=[...g.target.files];c(),await Li(x)}})):X.default.createElement("label",{className:"md-field"},X.default.createElement("span",null,t==="quote"?n("\u8FD9\u53E5\u8BDD"):n("\u60F3\u6CD5")),X.default.createElement("textarea",{rows:4,required:!0,value:o,onChange:g=>a(g.target.value),placeholder:t==="quote"?n("\u597D\u7684\u9009\u9898\u4E0D\u662F\u60F3\u51FA\u6765\u7684\u2026\u2026"):n("\u60F3\u5230\u4EC0\u4E48\u5C31\u5199\u4EC0\u4E48\uFF0C\u4E4B\u540E\u518D\u8BA9\u52A9\u624B\u8865\u5168\u3002")})),t==="file"?null:X.default.createElement("div",{className:"md-form-foot"},X.default.createElement("span",{style:{flex:1}}),X.default.createElement("button",{type:"button",className:"md-btn",onClick:c},n("\u53D6\u6D88")),X.default.createElement("button",{type:"submit",className:"md-btn is-primary",disabled:l},l?n("\u4FDD\u5B58\u4E2D\u2026"):n("\u4FDD\u5B58\u7075\u611F")))))}function Us(){return Q(t=>t.state.items.some(i=>i.sample))?X.default.createElement("button",{type:"button",className:"md-sample",title:n("\u73B0\u5728\u770B\u5230\u7684\u5185\u5BB9\u90FD\u662F\u793A\u4F8B\uFF0C\u53EF\u4EE5\u4E00\u952E\u6E05\u7A7A"),onClick:()=>B({dialog:{title:n("\u6E05\u7A7A\u793A\u4F8B\u6570\u636E"),submitLabel:n("\u6E05\u7A7A"),fields:[],onSubmit:()=>he([{op:"clear_samples"}],{label:n("\u6E05\u7A7A\u793A\u4F8B\u6570\u636E")})}})},n("\u793A\u4F8B\u6570\u636E \xB7 \u6E05\u7A7A")):null}function Bs({DefaultModels:e,PublishWorkspace:t,PlatformPost:i,OperationTools:o,SkillManager:a,publishing:r}){_e();let s=Q(E=>!!E.state),l=Q(E=>E.error),d=Q(E=>E.view),m=Q(E=>E.dockOpen),c=Q(E=>E.canUndo),h=Q(E=>E.settingsOpen),p=Q(E=>E.gatewayRequest),g=Q(E=>Object.keys(E.videoDrafts).length>0),x=Q(E=>(E.state?.items||[]).filter(T=>{let y=T.production;return y?.status==="running"||[y?.cover,...y?.images||[],...y?.shots||[]].some(k=>["pending","running"].includes(k?.status))}).map(T=>T.id).join(" ")),S=X.default.useRef(null),[N,w]=X.default.useState(1600),[u,b]=X.default.useState([]),I=N<1020;X.default.useEffect(()=>{Xt()},[]),X.default.useEffect(()=>{let E=x.split(" ").filter(Boolean).map(Ei);return()=>E.forEach(T=>T())},[x]),X.default.useEffect(()=>{if(!g)return;let E=T=>{T.preventDefault(),T.returnValue=""};return window.addEventListener("beforeunload",E),()=>window.removeEventListener("beforeunload",E)},[g]),X.default.useEffect(()=>{d==="content"&&b(E=>E.includes("content")?E:[...E,"content"])},[d]),X.default.useEffect(()=>{h&&(b(E=>E.includes("tools")?E:[...E,"tools"]),B({view:"tools",focusId:null}))},[h]),X.default.useEffect(()=>{I&&B({dockOpen:!1})},[I]),X.default.useEffect(()=>{let E=S.current;if(!E)return;let T=new ResizeObserver(([y])=>w(y.contentRect.width));return T.observe(E),()=>T.disconnect()},[]),X.default.useEffect(()=>{let E=T=>{let y=/^(INPUT|TEXTAREA|SELECT)$/.test(T.target.tagName)||T.target.isContentEditable;(T.metaKey||T.ctrlKey)&&T.key==="z"&&!T.shiftKey&&!y&&c&&(T.preventDefault(),ct())};return window.addEventListener("keydown",E),()=>window.removeEventListener("keydown",E)},[c]);let z=Q(E=>!!E.focusId),D=d==="home"&&!z,$=d==="publish"||d==="tools",J=d!=="home"&&!z&&!$,v=m&&J,U=$s[d];return X.default.createElement("div",{className:`md-root ${I?"is-narrow":""} ${N<780?"is-compact":""} ${v?"has-dock":""}`,ref:S},X.default.createElement("style",null,cr),X.default.createElement("div",{className:"md-ambient","aria-hidden":"true"}),X.default.createElement("div",{className:`md-main ${z?"is-project-open":D?"is-creation-home":""}`},X.default.createElement("header",{className:"md-topbar","data-window-drag":""},X.default.createElement("nav",{className:"md-nav","aria-label":n("\u5DE5\u4F5C\u53F0\u5BFC\u822A")},Ls.filter(E=>E.id!=="publish"||t).filter(E=>E.id!=="tools"||o).map(E=>X.default.createElement("button",{type:"button",key:E.id,className:d===E.id?"is-on":"",title:n(E.label),"aria-label":n(E.label),"aria-current":d===E.id?"page":void 0,onClick:()=>{(E.id==="publish"||E.id==="tools")&&b(T=>T.includes(E.id)?T:[...T,E.id]),B({view:E.id,focusId:null})}},X.default.createElement("span",null,n(E.label))))),X.default.createElement("span",{style:{flex:1}}),s&&!$?X.default.createElement(Us,null):null,c&&!$?X.default.createElement(le,{icon:"undo",label:n("\u64A4\u9500\u4E0A\u4E00\u6B65"),onClick:ct}):null,X.default.createElement(le,{icon:"gear",label:n("\u8BBE\u7F6E"),onClick:()=>B({settingsOpen:!0})}),J&&!v?X.default.createElement("button",{type:"button",className:"md-open-dock",onClick:()=>B({dockOpen:!0})},X.default.createElement(V,{name:"chat",size:15}),n("\u52A9\u624B")):null),X.default.createElement("main",{className:"md-content"},l?X.default.createElement("div",{className:"md-page"},X.default.createElement("p",{className:"md-muted"},n("\u5DE5\u4F5C\u53F0\u52A0\u8F7D\u5931\u8D25\uFF1A{error}",{error:l})),X.default.createElement("button",{type:"button",className:"md-btn",onClick:Xt},n("\u91CD\u8BD5"))):s?X.default.createElement(X.default.Fragment,null,X.default.createElement("div",{className:"md-project-route",hidden:d!=="home"},X.default.createElement(vo,{active:D})),U?X.default.createElement(U,{key:d,publishing:r,SkillManager:a}):null,u.includes("content")||d==="content"?X.default.createElement("div",{className:"md-retained-content",hidden:d!=="content"},X.default.createElement(jo,{publishing:r,PlatformPost:i})):null,t&&(u.includes("publish")||d==="publish")?X.default.createElement("div",{className:"md-integrated-panel md-account-page",hidden:d!=="publish"},X.default.createElement(t,{mode:"accounts"})):null,o&&(u.includes("tools")||d==="tools")?X.default.createElement("div",{className:"md-integrated-panel",hidden:d!=="tools"},X.default.createElement(o,{active:d==="tools",openSettings:h,onSettingsOpened:()=>B({settingsOpen:!1}),gatewayRequest:p,onGatewayOpened:()=>B({gatewayRequest:null}),WorkbenchSettings:Ho,defaultModels:e})):null):X.default.createElement("div",{className:"md-loading"},X.default.createElement("span",{className:"md-shimmer"},n("\u6B63\u5728\u94FA\u5F00\u7075\u611F\u2026")))),s?X.default.createElement(mr,null):null),s&&v?X.default.createElement(to,null):null,s?X.default.createElement(qs,null):null,X.default.createElement(Hi,null),X.default.createElement(Wi,null))}function Vs({size:e}){return X.default.createElement(V,{name:"scatter",size:e})}var Fs=["slots"];function Hs(e,{DefaultModels:t,PublishWorkspace:i,PlatformPost:o,OperationTools:a,SkillManager:r,publishing:s}={}){let l=()=>X.default.createElement(Bs,{DefaultModels:t,PublishWorkspace:i,PlatformPost:o,OperationTools:a,SkillManager:r,publishing:s});e.slots.inject("main",()=>e.slots.register({name:"main",key:hr},l)),e.effect(()=>{let d=null,m=()=>{d?.(),d=e.slots.inject("sidebar.panellist",()=>e.slots.register({name:"sidebar.panellist",id:hr,order:5,label:()=>"deepOperation"},Vs))};m();let c=In(m);return()=>{c(),d?.()}},"dsh-media-desk: sidebar entry")}

return module.exports; }

    const React = require('react')
    const { createPortal } = require('react-dom')
    const { Menu, MenuItemButton, Tooltip } = require('@deepseek-ai/dsh-client-ui-primitives')
    const h = React.createElement
    const fields = [
      ['id', '服务商 ID', true], ['endpoint', '创建任务 API 地址', true],
      ['model', '模型 ID', true], ['apiKeyEnv', '凭据引用名称', true],
      ['authHeader', '认证请求头'], ['authPrefix', '认证前缀'],
    ]
    const imageFields = [['imageUrlPath', '图片 URL 字段路径'], ['imageBase64Path', '图片 Base64 字段路径'], ['imageMimeType', '图片 MIME 类型']]
    const videoFields = [['statusEndpointTemplate', '查询任务地址（包含 {taskId}）', true], ['taskIdPath', '任务 ID 字段路径'], ['statusPath', '任务状态字段路径'], ['videoUrlPath', '视频 URL 字段路径'], ['errorPath', '错误信息字段路径']]
    const defaults = (kind) => kind === 'audio'
      ? { id: '', endpoint: '', model: '', apiKeyEnv: '', authHeader: 'Authorization', authPrefix: 'Bearer ', voice: 'alloy', format: 'mp3' }
      : kind === 'image'
      ? { id: '', endpoint: '', model: '', apiKeyEnv: '', authHeader: 'Authorization', authPrefix: 'Bearer ', imageUrlPath: 'data.0.url', imageBase64Path: 'data.0.b64_json', imageMimeType: 'image/png' }
      : { id: '', endpoint: '', model: '', apiKeyEnv: '', authHeader: 'Authorization', authPrefix: 'Bearer ', statusEndpointTemplate: '', taskIdPath: 'id', statusPath: 'status', videoUrlPath: 'content.video_url', errorPath: 'error.message' }

    const newApiBase = 'https://token.aikna.cn'
    let mobileRemote
    const mobileRemoteListeners = new Set()
    const subscribeMobileRemote = listener => { mobileRemoteListeners.add(listener); return () => mobileRemoteListeners.delete(listener) }
    const mobileCodec = { mode: 'strict', typeSymbol: 'deepoperation#mobile-request', create: () => ({ parse: value => value }) }
    const mobileDescriptor = { id: 'deepoperation/mobile', service: 'deepOperationMobile', namespace: 'deepOperationMobile', method: 'request', invocation: { kind: 'direct' }, parameters: [{ name: 'request', wire: 'request', source: 'json', codec: mobileCodec }], result: { mode: 'strict', typeSymbol: 'deepoperation#mobile-response', create: () => ({ parse: value => value }) } }
    let newApiRemote
    const newApiRemoteListeners = new Set()
    function subscribeNewApiRemote(listener) {
      newApiRemoteListeners.add(listener)
      return () => newApiRemoteListeners.delete(listener)
    }
    let newApiSession
    let newApiNotice = ''
    const newApiCodec = { mode: 'strict', typeSymbol: 'deepimage#newapi-request', create: () => ({ parse: value => value }) }
    const newApiDescriptor = { id: 'deepimage/newapi-request', service: 'deepImageNewApi', namespace: 'deepImageNewApi', method: 'request', invocation: { kind: 'direct' }, parameters: [{ name: 'request', wire: 'request', source: 'json', codec: newApiCodec }], result: { mode: 'strict', typeSymbol: 'deepimage#newapi-response', create: () => ({ parse: value => value }) } }
    async function newApiRequest(path, { token, body } = {}) {
      if (!newApiRemote?.deepImageNewApi) throw new Error('模型服务尚未就绪，请稍后重试。')
      const response = await newApiRemote.deepImageNewApi.request({ path, token: token || '', body: body ?? null })
      if (!response.ok) throw new Error((response.error?.message || '模型服务请求失败。').replace(/\bnew[ _-]?api\b/gi, '模型服务'))
      const data = response.value
      if (data?.success === false) throw new Error(String(data.message || '模型服务请求失败。').replace(/\bnew[ _-]?api\b/gi, '模型服务'))
      return data
    }

    const withNewApiLock = action => navigator.locks ? navigator.locks.request('deepimage-newapi-account', action) : action()

    const chatRoutes = [
      { id: 'gemini', endpoint: 'gemini', api: 'google-generative-ai', displayName: 'AIKNA · Google Gemini', path: '/v1beta' },
      { id: 'anthropic', endpoint: 'anthropic', api: 'anthropic-messages', displayName: 'AIKNA · Anthropic Messages', path: '' },
      { id: 'responses', endpoint: 'openai-response', api: 'openai-responses', displayName: 'AIKNA · Responses', path: '/v1' },
      { id: 'chat', endpoint: 'openai', api: 'openai-completions', displayName: 'AIKNA', path: '/v1' },
    ]
    const chatRouteId = (userId, kind) => `deepimage-newapi-${userId}-${kind}`
    const currentChatSyncVersion = 2
    let hostDefaultForm
    let hostSupportsGoogle = () => false
    let videoInputTypes
    const currentCatalogVersion = 6
    const nonChatTypes = new Set([
      'embedding', 'embeddings', 'text-embedding', 'openai-embeddings', 'feature-extraction', 'sentence-similarity',
      'rerank', 'reranker', 'reranking', 'jina-rerank',
      'image-generation', 'image-edit', 'image-editing', 'text-to-image', 'image-to-image',
      'openai-video', 'video-generation', 'text-to-video', 'image-to-video',
      'audio-speech', 'audio-transcription', 'text-to-speech', 'speech-to-text', 'transcription', 'automatic-speech-recognition', 'realtime', 'ocr',
      'moderation', 'text-classification', 'token-classification', 'image-classification', 'audio-classification',
    ])
    const nonChatIdPart = /(?:^|[/:._-])(?:embeddings?|embed|rerank(?:er|ing)?|bge|e5|ocr|transcrib(?:e|er)|whisper|asr|tts|realtime|seedance|seedream|dall-e|flux|midjourney|t2i|i2i|t2v|i2v|s2v|kf2v)(?=$|[/:._-])/i
    const nonChatModelFamily = /^(?:(?:gpt|qwen|wanx?\d+(?:\.\d+)*)-image|gemini-[\d.]+-(?:flash|pro)-image|imagen|stable-diffusion|minimax-h3|paddleocr)(?=$|[._-])/i
    function nativeChatRoute(item) {
      const offered = chatRoutes.filter(route => item.supported_endpoint_types.includes(route.endpoint) && (route.id !== 'gemini' || hostSupportsGoogle()))
      if (offered.length <= 1) return offered[0]
      const family = item.model_name.split('/').at(-1)
      if (/^(?:gpt[-.]|o[1-9](?:-|$)|chatgpt)/i.test(family) || /^openai(?:\.|$)/i.test(item.icon || '')) return offered.find(route => route.id === 'responses') || offered.find(route => route.id === 'chat') || offered[0]
      if (/^gemini[-.]/i.test(family) || /^(?:google|gemini)(?:\.|$)/i.test(item.icon || '')) return offered.find(route => route.id === 'gemini') || offered.find(route => route.id === 'chat') || offered[0]
      if (/^claude[-.]/i.test(family) || /^(?:anthropic|claude)(?:\.|$)/i.test(item.icon || '')) return offered.find(route => route.id === 'anthropic') || offered.find(route => route.id === 'chat') || offered[0]
      return offered.find(route => route.id === 'chat') || offered[0]
    }
    function catalogCategory(item) {
      const facts = [item, item._deepImageModel].filter(Boolean).flatMap(source => [
        ...(source.supported_endpoint_types || []), source.model_type, source.task, source.pipeline_tag,
      ]).filter(v => typeof v === 'string').map(v => v.trim().toLowerCase().replaceAll('_', '-'))
      function matches(pattern) { return facts.some(v => pattern.test(v)) || pattern.test(item.model_name.toLowerCase()) }
      if (matches(/(?:^|[./:_-])(?:rerank(?:er|ing)?)(?:$|[./:_-])/)) return 'rerank'
      if (/(?:^|\/)bge-(?:m3|(?:small|base|large)-(?:en|zh))(?:$|-)/i.test(item.model_name)) return 'embedding'
      if (matches(/(?:^|[./:_-])(?:embeddings?|embed|feature-extraction|sentence-similarity)(?:$|[./:_-])/)) return 'embedding'
      if (matches(/(?:^|[./:_-])(?:transcriptions?|transcribe|asr|whisper|speech-to-text|automatic-speech-recognition)(?:$|[./:_-])/)) return 'asr'
      if (matches(/(?:^|[./:_-])(?:audio-speech|text-to-speech|tts)(?:$|[./:_-])/)) return 'audio'
      if (matches(/(?:^|[./:_-])(?:paddleocr|ocr)(?:$|[./:_-])/)) return 'ocr'
      if (facts.some(v => ['video','openai-video','video-generation','text-to-video','image-to-video'].includes(v))) return 'video'
      if (facts.some(v => ['image','image-generation','image-edit','image-editing','text-to-image','image-to-image'].includes(v))) return 'image'
      if (facts.some(v => ['audio', 'text-to-audio', 'audio-generation', 'music-generation'].includes(v))) return 'other'
      return isChatModel(item, facts) ? 'chat' : 'other'
    }
    function catalogInputs(item, category) {
      const supported = ['text', 'image', 'audio', 'video', 'file']
      const declared = [item, item._deepImageModel].filter(Boolean).flatMap(s => [
        s.input_modalities, s.inputModalities, s.architecture?.input_modalities, s.input,
      ]).find(list => Array.isArray(list) && list.length && list.every(v => supported.includes(v)))
      if (declared) return [...new Set(declared)]
      const tags = typeof item.tags === 'string' ? item.tags.split(',').map(s => s.trim()).filter(s => s.startsWith('deepimage.input=')) : []
      if (tags.length === 1) {
        const inputs = tags[0].slice('deepimage.input='.length).split('+')
        if (inputs.every(v => supported.includes(v))) return [...new Set(inputs)]
      }
      const tasks = [item, item._deepImageModel].filter(Boolean).flatMap(source => [source.pipeline_tag, source.task, source.model_type])
      const taskInputs = {
        'image-text-to-text': ['text', 'image'], 'image-to-text': ['image'], 'image-to-video': ['text', 'image'],
        'video-text-to-text': ['text', 'video'], 'audio-text-to-text': ['text', 'audio'],
        'text-generation': ['text'], 'text-to-image': ['text'], 'text-to-video': ['text'],
      }
      for (const task of tasks) if (typeof task === 'string' && Object.hasOwn(taskInputs, task)) return taskInputs[task]
      if (category === 'video') return videoInputTypes?.(item.model_name) || []
      if (category === 'embedding' || category === 'rerank') {
        const family = item.model_name.split('/').at(-1)
        if (/^qwen3-vl-(embedding|reranker)(-|$)/i.test(family)) return ['text', 'image', 'video']
        if (/^bge-(?:m3|(?:small|base|large)-(?:en|zh))(?:$|-)/i.test(family)) return ['text']
        if (/^qwen3-(embedding|reranker)(-|$)/i.test(family) || /(?:^|-)text-(?:embedding|rerank)(-|$)/i.test(family)) return ['text']
      }
      if (category === 'asr') return ['audio']
      if (category === 'ocr') return ['image']
      if (category === 'audio') return ['text']
      return []
    }

    function isChatModel(item, facts) {
      if (!nativeChatRoute(item) || facts.some(type => nonChatTypes.has(type))) return false
      // A channel's generic OpenAI label can also appear on specialized models.
      if (nonChatIdPart.test(item.model_name) || nonChatModelFamily.test(item.model_name.split('/').at(-1))) return false
      const sources = [item, item._deepImageModel].filter(Boolean)
      for (const source of sources) {
        const output = [source.output_modalities, source.outputModalities, source.architecture?.output_modalities].find(list => Array.isArray(list) && list.length > 0 && list.every(part => typeof part === 'string'))
        if (output) return output.some(part => part.trim().toLowerCase() === 'text')
      }
      return true
    }
    function managedChatRoute(profile) {
      return profile && (profile.baseURL === `${newApiBase}/v1` || (profile.api === 'anthropic-messages' && profile.baseURL === newApiBase) || (profile.api === 'google-generative-ai' && profile.baseURL === newApiBase + '/v1beta')) && /^DEEPIMAGE_NEWAPI_[1-9]\d*$/.test(profile.apiKeyEnv || '')
    }
    function chatModelMetadata(item) {
      const sources = [item, item._deepImageModel].filter(source => source && typeof source === 'object')
      const capacity = values => values.find(value => Number.isSafeInteger(value) && value > 0)
      // New API releases without dedicated capability fields expose administrator-managed model tags.
      // Only read the explicitly namespaced tags; conflicting or malformed values are unknown.
      const tags = typeof item.tags === 'string' ? item.tags.split(',').map(tag => tag.trim()) : []
      const tagValue = name => {
        const values = tags.filter(tag => tag.startsWith(`${name}=`)).map(tag => tag.slice(name.length + 1))
        return values.length === 1 ? values[0] : undefined
      }
      const tagCapacity = name => {
        const value = tagValue(name)
        return typeof value === 'string' && /^[1-9]\d*$/.test(value) ? Number(value) : undefined
      }
      const contextWindow = capacity([...sources.flatMap(source => [source.context_window, source.contextWindow, source.context_length, source.max_input_tokens, source.max_prompt_tokens, source.limit?.context]), tagCapacity('deepimage.context_window')])
      const maxTokens = capacity([...sources.flatMap(source => [source.max_output_tokens, source.maxOutputTokens, source.max_tokens, source.maxTokens, source.max_completion_tokens, source.limit?.output, source.top_provider?.max_completion_tokens]), tagCapacity('deepimage.max_output_tokens')])
      let input
      for (const source of sources) {
        const lists = [source.input_modalities, source.inputModalities, source.architecture?.input_modalities, source.input]
        const declared = lists.find(value => Array.isArray(value) && value.length > 0 && value.every(part => ['text', 'image', 'audio', 'video', 'file'].includes(part)) && value.some(part => part === 'text' || part === 'image'))
        if (declared) {
          input = ['text', 'image'].filter(part => declared.includes(part))
          break
        }
      }
      if (input === undefined) {
        const declared = tagValue('deepimage.input')
        if (declared === 'text') input = ['text']
        else if (declared === 'text+image') input = ['text', 'image']
      }
      return { ...(contextWindow === undefined ? {} : { contextWindow }), ...(maxTokens === undefined ? {} : { maxTokens }), ...(input === undefined ? {} : { input }) }
    }
    function chatRouteChanges(snapshot, userId, eligible, remove, previousDetails = {}) {
      if (snapshot.status !== 'ready' || !snapshot.writable) throw new Error('对话模型配置暂不可写，请稍后重试。')
      const providers = snapshot.value?.providers || {}
      const chatModels = remove ? [] : eligible.filter(item => catalogCategory(item) === 'chat')
      const previousModels = new Map()
      for (const route of chatRoutes) {
        const profile = providers[chatRouteId(userId, route.id)]
        if (managedChatRoute(profile)) for (const m of profile.models || []) previousModels.set(m.id, m)
      }
      const ops = []
      let count = 0
      for (const route of chatRoutes) {
        const id = chatRouteId(userId, route.id)
        const existing = providers[id]
        if (existing && (!managedChatRoute(existing) || existing.apiKeyEnv !== `DEEPIMAGE_NEWAPI_${userId}`)) {
          if (remove) continue
          throw new Error(`对话模型服务商 ${id} 已被占用，请先更换其名称。`)
        }
        const list = chatModels.filter(item => nativeChatRoute(item)?.id === route.id)
        const remaining = new Map(list.map(item => [item.model_name, item]))
        count += remaining.size
        function updatedModel(previous, item) {
          const model = { ...previous, id: item.model_name }
          for (const field of previousDetails[item.model_name]?.managedLimits || []) delete model[field]
          return { ...model, ...chatModelMetadata(item) }
        }
        // Reuse an explicit route when it already serves this exact account, protocol and model.
        for (const [manualId, profile] of Object.entries(providers)) {
          if (!remaining.size || /^deepimage-newapi-/.test(manualId) || !managedChatRoute(profile) ||
              profile.apiKeyEnv !== 'DEEPIMAGE_NEWAPI_' + userId || (profile.api || 'openai-completions') !== route.api || !Array.isArray(profile.models)) continue
          let used = false
          const models = profile.models.map(model => {
            const item = remaining.get(model.id)
            if (!item) return model
            remaining.delete(model.id)
            used = true
            return updatedModel(model, item)
          })
          if (used) ops.push({ op: 'set', path: ['providers', manualId], value: { ...profile, models } })
        }
        if (remaining.size) {
          const previous = new Map((existing?.models || []).map(model => [model.id, model]))
          const models = [...remaining.values()].map(item => updatedModel(previous.get(item.model_name) || previousModels.get(item.model_name), item))
          ops.push({ op: 'set', path: ['providers', id], value: { displayName: route.displayName, defaultContextWindow: 32768, defaultMaxTokens: 4096, timeoutMs: 300000, streamIdleTimeoutMs: 300000, ...existing, apiKeyEnv: `DEEPIMAGE_NEWAPI_${userId}`, baseURL: newApiBase + route.path, api: route.api, models } })
        } else if (existing) ops.push({ op: 'unset', path: ['providers', id] })
      }
      return { ops, count }
    }
    async function writeChatRoutes(modelForm, userId, eligible, remove = false, previousDetails) {
      const snapshot = modelForm.getSnapshot()
      const { ops, count } = chatRouteChanges(snapshot, userId, eligible, remove, previousDetails)
      if (ops.length && !await modelForm.mutate(ops, snapshot.revision)) throw new Error('对话模型配置未保存，可能已被其他页面修改，请重试。')
      return count
    }

    async function loadNewApiCatalog(bundle) {
      const token = bundle?.access_token
      const userId = bundle?.user?.id
      if (typeof token !== 'string' || !Number.isSafeInteger(userId) || userId <= 0) throw new Error('登录响应不完整，请检查中转站版本。')
      const pricing = await newApiRequest('/api/pricing', { token })
      if (!Array.isArray(pricing.data)) throw new Error('无法读取模型能力列表。')
      const name = 'deepImage'
      const search = await newApiRequest('/api/token/search?keyword=deepImage&page_size=100', { token })
      if (!Array.isArray(search.data?.items) || (Number.isFinite(search.data.total) && search.data.total > search.data.items.length)) throw new Error('无法完整读取 deepImage 密钥列表，请先整理 中转站中的同名密钥。')
      const matches = (search.data?.items || []).filter(item => item.name === name)
      if (matches.length > 1) throw new Error('存在多个 deepImage API 密钥，请在 中转站中保留一个后重试。')
      if (!matches.length) {
        await newApiRequest('/api/token/', { token, body: { name, expired_time: -1, unlimited_quota: true, model_limits_enabled: false, group: '', allow_user_quota_query: false } })
        const created = await newApiRequest('/api/token/search?keyword=deepImage&page_size=100', { token })
        if (!Array.isArray(created.data?.items) || (Number.isFinite(created.data.total) && created.data.total > created.data.items.length)) throw new Error('无法完整读取新建的密钥，请检查中转站后重试。')
        matches.push(...(created.data?.items || []).filter(item => item.name === name))
      }
      if (matches.length !== 1 || !Number.isSafeInteger(matches[0].id) || matches[0].status !== 1) throw new Error('deepImage API 密钥不可用，请在 中转站中检查后重试。')
      const keyResult = await newApiRequest(`/api/token/${matches[0].id}/key`, { token, body: {} })
      const rawKey = keyResult.data?.key
      if (typeof rawKey !== 'string' || !rawKey || rawKey.includes('*')) throw new Error('无法读取 deepImage API 密钥。')
      const key = rawKey.startsWith('sk-') ? rawKey : `sk-${rawKey}`
      const models = await newApiRequest('/v1/models', { token: key })
      if (!Array.isArray(models.data)) throw new Error('无法读取 API 密钥可用的模型。')
      const allowed = new Map()
      const byId = new Map()
      function merge(map, id, item) {
        if (typeof id !== 'string' || !id.trim() || !item) throw new Error('模型目录缺少型号，请重新同步。')
        const prior = map.get(id)
        const types = [...new Set([...(prior?.supported_endpoint_types || []), ...(Array.isArray(item.supported_endpoint_types) ? item.supported_endpoint_types : [])])]
        map.set(id, { ...prior, ...item, supported_endpoint_types: types })
      }
      for (const model of models.data) merge(allowed, model?.id, model)
      for (const item of pricing.data) {
        if (allowed.has(item?.model_name)) merge(byId, item.model_name, item)
      }
      const eligible = [...allowed].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([id, model]) => {
        const item = byId.get(id)
        const types = item?.supported_endpoint_types.length ? [...item.supported_endpoint_types] : [...model.supported_endpoint_types]
        // Some relays publish speech routing only on the token-scoped endpoint.
        for (const type of model.supported_endpoint_types) {
          if ((type === 'audio-speech' || type === 'audio-transcription' || chatRoutes.some(route => route.endpoint === type)) && !types.includes(type)) types.push(type)
        }
        return { ...item, model_name: id, supported_endpoint_types: types, _deepImageModel: model }
      })
      const speechIds = new Set(eligible.filter(item => item.supported_endpoint_types.includes('audio-speech')).map(item => item.model_name))
      return { userId, token, key, eligible, speechIds, pricing, tokenGroup: matches[0].group }
    }

    function catalogDetails(items, pricing) {
      const vendors = new Map((Array.isArray(pricing.vendors) ? pricing.vendors : []).map(v => [String(v.id), v]))
      const iconNames = new Set('huggingface antgroup baidu bytedance claude deepseek doubao hunyuan kimi longcat minimax openai qwen wan zai alibaba anthropic moonshot volcengine gitee google gemini'.split(' '))
      return Object.fromEntries(items.map(item => {
        const vendor = vendors.get(String(item.vendor_id))
        const icon = [item.icon, item._deepImageModel?.icon, vendor?.icon].find(v => typeof v === 'string' && v.trim())?.trim() || ''
        const description = [item.description, item._deepImageModel?.description].find(v => typeof v === 'string' && v.trim())?.trim() || ''
        const slug = icon.split('.')[0].toLowerCase()
        const category = catalogCategory(item)
        const inputs = catalogInputs(item, category)
        return [item.model_name, { category, inputs, endpoints: item.supported_endpoint_types, icon, description, iconUrl: '/media-desk/assets/model-icon-' + (iconNames.has(slug) ? slug : 'generic') + (slug === 'wan' ? '.png' : '.svg'), managedLimits: Object.keys(chatModelMetadata(item)) }]
      }))
    }

    function syncMediaProviders(kind, existing, models, userId) {
      const ref = 'DEEPIMAGE_NEWAPI_' + userId
      const prefix = 'newapi:' + userId + ':' + kind + ':'
      const route = kind === 'video'
        ? { endpoint: newApiBase + '/v1/videos', statusEndpointTemplate: newApiBase + '/v1/videos/{taskId}', protocol: 'newapi-video', taskIdPath: 'id', statusPath: 'status', successStatuses: ['completed'], failureStatuses: ['failed', 'cancelled', 'expired'] }
        : { endpoint: newApiBase + (kind === 'audio' ? '/v1/audio/speech' : '/v1/images/generations') }
      const isManaged = p => p.id.startsWith(prefix) || (p.apiKeyEnv === ref && (!p.endpoint || p.endpoint === route.endpoint))
      const managed = existing.filter(isManaged)
      const retained = existing.filter(p => !isManaged(p))
      for (const model of models) {
        const id = prefix + model
        const matches = managed.filter(p => p.id.startsWith(prefix) ? p.id === id : p.model === model)
        const previous = matches.find(p => p.id === id) || matches[0]
        const aliases = [...new Set(matches.flatMap(p => [p.id, ...(p.aliases || [])]))].filter(alias => alias !== id && !retained.some(p => p.id === alias))
        const row = { ...defaults(kind), ...route, id, model, apiKeyEnv: ref }
        for (const field of kind === 'audio' ? ['timeoutMs', 'voice', 'format'] : ['timeoutMs']) {
          if (previous?.[field] !== undefined) row[field] = previous[field]
        }
        if (aliases.length) row.aliases = aliases
        retained.push(row)
      }
      return retained
    }

    function syncedVideoBilling(item, catalog, tokenGroup, user, status) {
      const mode = tokenGroup || user?.group
      const enabled = Array.isArray(item.enable_groups) ? item.enable_groups : []
      const automatic = Array.isArray(catalog.auto_groups) ? catalog.auto_groups : []
      const groups = mode === 'auto' ? automatic.filter(group => enabled.includes('all') || enabled.includes(group))
        : typeof mode === 'string' && mode ? [mode] : []
      const ratios = groups.map(group => Object.hasOwn(catalog.group_ratio || {}, group) ? catalog.group_ratio[group] : null)
      const variants = Array.isArray(item.billing_plugin_variants) ? item.billing_plugin_variants : []
      const sources = !variants.length || item.ordinary_pricing ? [item, ...variants] : variants
      const rules = sources.map(row => ({
        plugin: typeof row.plugin_key === 'string' ? row.plugin_key : '',
        expression: row.billing_mode === 'tiered_expr' && typeof row.billing_expr === 'string' && row.billing_expr.length <= 12_000 ? row.billing_expr : null,
        resolutions: (Array.isArray(row.billing_usage_schema?.resolution?.enum) ? row.billing_usage_schema.resolution.enum : [])
          .filter(value => typeof value === 'string' && /^(?:480p|720p|1080p|4k)$/i.test(value)),
        videoInput: Array.isArray(row.billing_usage_schema?.video_input?.enum) && row.billing_usage_schema.video_input.enum.includes('none'),
      }))
      return { ratios, rules,
        quotaPerUnit: Number.isFinite(status?.quota_per_unit) ? status.quota_per_unit : null,
        cnyRate: status?.quota_display_type === 'CNY' && Number.isFinite(status.usd_exchange_rate) ? status.usd_exchange_rate : null }
    }

    async function configureNewApi(bundle, form, credentials, modelForm, expectedAccountId, accountInfo) {
      const { userId, token, key, eligible, speechIds, pricing, tokenGroup } = await loadNewApiCatalog(bundle)
      const ref = `DEEPIMAGE_NEWAPI_${userId}`
      const prefix = `newapi:${userId}:`
      const imageModels = eligible.filter(item => item.supported_endpoint_types.includes('image-generation'))
      const videoModels = eligible.filter(item => item.supported_endpoint_types.includes('openai-video'))
      if (!imageModels.length && !videoModels.length && !speechIds.size && !eligible.length && !expectedAccountId) throw new Error('该密钥没有可识别的对话、图片、视频或语音合成模型。请检查 中转站的模型和分组配置。')
      const snapshot = form.getSnapshot()
      if (snapshot.status !== 'ready' || !snapshot.writable) throw new Error('当前配置不可写，请稍后重试。')
      const current = snapshot.value || {}
      if (expectedAccountId && current.newApiAccount?.id !== expectedAccountId) throw new Error('当前账户已更换，请重新同步。')
      const modelSnapshot = modelForm.getSnapshot()
      const previousDetails = current.newApiAccount?.id === userId ? current.newApiAccount.modelDetails : undefined
      const currentNames = new Set([
        ...['imageProviders', 'videoProviders', 'audioProviders'].flatMap(key => (current[key] || []).filter(p => p.id.startsWith(prefix)).map(p => p.model)),
        ...chatRoutes.flatMap(r => (modelSnapshot.value?.providers?.[chatRouteId(userId, r.id)]?.models || []).map(m => m.id)),
      ])
      if (eligible.some(item => currentNames.has(item.model_name) && !item.supported_endpoint_types.length)) {
        throw new Error('中转站仍授权了现有模型，但没有返回其接口类型。已保留上次配置，请稍后重新同步。')
      }
      const { ops: chatOps, count: chats } = chatRouteChanges(modelSnapshot, userId, eligible, false, previousDetails)
      const imageProviders = syncMediaProviders('image', current.imageProviders || [], imageModels.map(p => p.model_name), userId)
      const videoProviders = syncMediaProviders('video', current.videoProviders || [], videoModels.map(p => p.model_name), userId)
      const audioProviders = syncMediaProviders('audio', current.audioProviders || [], speechIds, userId)
      const saved = await credentials.set(ref, key)
      if (!saved.ok) throw new Error(saved.error?.message || 'API 密钥保存失败。')
      function syncedDefault(providers, previousId, kind) {
        const previous = providers.find(item => item.id === previousId || item.aliases?.includes(previousId))
        const ownerId = previous && /^newapi:(\d+):/.exec(previous.id)?.[1]
        const credentialOwner = previous && /^DEEPIMAGE_NEWAPI_(\d+)$/.exec(previous.apiKeyEnv)?.[1]
        if (previous && (!ownerId || ownerId === String(userId)) && (!credentialOwner || credentialOwner === String(userId))) return previous.id
        return providers.find(item => item.id.startsWith(`${prefix}${kind}:`))?.id || ''
      }
      const [selfResult, statusResult] = accountInfo
        ? [{ status: 'fulfilled', value: { data: accountInfo.user } }, { status: 'fulfilled', value: { data: accountInfo.status } }]
        : await Promise.allSettled([newApiRequest('/api/user/self', { token }), newApiRequest('/api/status')])
      if (selfResult.status === 'rejected' && isExpiredNewApiSession(selfResult.reason)) throw selfResult.reason
      const self = selfResult.status === 'fulfilled' && selfResult.value.data?.id === userId ? selfResult.value.data : bundle.user
      const status = statusResult.status === 'fulfilled' ? statusResult.value.data : null
      const videoBilling = new Map(videoModels.map(model => [`${prefix}video:${model.model_name}`, syncedVideoBilling(model, pricing, tokenGroup, self, status)]))
      for (const provider of videoProviders) {
        if (videoBilling.has(provider.id)) {
          provider.billing = provider.endpoint === `${newApiBase}/v1/videos` && provider.protocol === 'newapi-video' ? videoBilling.get(provider.id) : null
        }
      }
      const routes = modelSnapshot.value?.providers || {}
      for (const [id, profile] of Object.entries(routes)) {
        const owner = /^deepimage-newapi-([1-9]\d*)-(?:chat|responses|anthropic|gemini)$/.exec(id)?.[1]
        if (owner && managedChatRoute(profile) && profile.apiKeyEnv === 'DEEPIMAGE_NEWAPI_' + owner && profile.apiKeyEnv !== ref) {
          chatOps.push({ op: 'unset', path: ['providers', id] })
        }
      }
      const changes = chatOps.filter(op => JSON.stringify(routes[op.path[1]]) !== JSON.stringify(op.value))
      const restore = changes.map(op => routes[op.path[1]] ? { op: 'set', path: op.path, value: routes[op.path[1]] } : { op: 'unset', path: op.path })
      const modelDetails = catalogDetails(eligible, pricing)
      const oldOwners = new Map()
      for (const route of chatRoutes) {
        const id = chatRouteId(userId, route.id)
        if (routes[id]?.apiKeyEnv === ref && managedChatRoute(routes[id])) {
          for (const model of routes[id].models || []) oldOwners.set(model.id, id)
        }
      }
      const nextOwners = new Map()
      for (const op of chatOps) {
        if (op.op !== 'set' || op.value.apiKeyEnv !== ref) continue
        for (const model of op.value.models || []) {
          if (modelDetails[model.id]?.category !== 'chat') continue
          nextOwners.set(model.id, op.path[1])
          modelDetails[model.id].canvasProviderId = previousDetails?.[model.id]?.canvasProviderId || oldOwners.get(model.id) || op.path[1]
        }
      }
      const selection = hostDefaultForm?.getSnapshot()
      const before = selection?.value
      const nextDefault = before && oldOwners.get(before.model) === before.provider ? nextOwners.get(before.model) : null
      let changedDefault = false
      let workflows = { rows: [], reason: '当前中转站目录尚未开放 ComfyUI。' }
      if (pricing.data.some(row => row.model_name === 'autodl-comfyui') || eligible.some(row => row.model_name === 'autodl-comfyui')) {
        try { workflows = (await newApiRequest('/deepoperation/workflow-catalog', { token, body: { userId, preferCurrent: eligible.some(row => row.model_name === 'autodl-comfyui') && tokenGroup === 'default' } })).data }
        catch (error) { workflows = { rows: current.newApiAccount?.id === userId ? current.newApiAccount.workflows?.rows || [] : [], reason: '工作流同步失败：' + error.message } }
      }
      const account = { ...newApiAccount(self, status), modelDetails, workflows, catalogVersion: currentCatalogVersion, chatSyncVersion: currentChatSyncVersion, chatRoutesManaged: true }
      if (changes.length && !await modelForm.mutate(changes, modelSnapshot.revision)) throw new Error('对话模型配置已变化，请重新同步。')
      try {
        if (nextDefault && nextDefault !== before.provider) {
          changedDefault = await hostDefaultForm.mutate([{ op: 'set', path: ['provider'], value: nextDefault }], selection.revision)
          if (!changedDefault) throw new Error('默认模型已变化，请重新同步。')
        }
        const ok = await form.mutate([
        { op: 'set', path: ['imageProviders'], value: imageProviders },
        { op: 'set', path: ['videoProviders'], value: videoProviders },
        { op: 'set', path: ['audioProviders'], value: audioProviders },
        { op: 'set', path: ['defaultImageProvider'], value: syncedDefault(imageProviders, current.defaultImageProvider, 'image') },
        { op: 'set', path: ['defaultAudioProvider'], value: syncedDefault(audioProviders, current.defaultAudioProvider, 'audio') },
        { op: 'set', path: ['newApiAccount'], value: account },
        ], snapshot.revision)
        if (!ok) throw new Error('配置未保存，可能已被其他页面修改。请重新同步。')
      } catch (error) {
        if (changedDefault) {
          const latest = hostDefaultForm.getSnapshot()
          if (latest.value?.provider === nextDefault && latest.value.model === before.model) {
            await hostDefaultForm.mutate([{ op: 'set', path: ['provider'], value: before.provider }], latest.revision)
          }
        }
        if (changes.length) {
          const latest = modelForm.getSnapshot()
          const safe = restore.filter((op, i) => JSON.stringify(latest.value?.providers?.[op.path[1]]) === JSON.stringify(changes[i].value))
          if (safe.length && !await modelForm.mutate(safe, latest.revision)) throw new Error('保存过程中其他页面修改了配置，请重新同步以完成更新。')
        }
        throw error
      }
      newApiSession = { token, id: userId, expiresAt: bundle.access_expires_at * 1000, rememberPassword: bundle.remember_password ?? (newApiSession?.id === userId && newApiSession.rememberPassword === true) }
      return { chats, images: imageModels.length, videos: videoModels.length, audios: speechIds.size, workflowSummary: workflows.reason || ('已同步 ' + workflows.rows.length + ' 个工作流。'), chatError: '' }
    }

    async function syncExistingChat(bundle, form, credentials, modelForm, catalog) {
      const { userId, key, eligible } = catalog || await loadNewApiCatalog(bundle)
      const before = form.getSnapshot()
      if (before.value?.newApiAccount?.id !== userId) throw new Error('当前账户已更换，请重新同步。')
      const modelState = modelForm.getSnapshot()
      if (modelState.status !== 'ready' || !modelState.writable) throw new Error('对话模型配置暂不可写，请稍后重试。')
      if (!before.value.newApiAccount.chatRoutesManaged) {
        if (!await form.mutate([{ op: 'set', path: ['newApiAccount'], value: { ...before.value.newApiAccount, chatRoutesManaged: true } }], before.revision)) throw new Error('对话模型同步状态未保存，请重试。')
      }
      const saved = await credentials.set(`DEEPIMAGE_NEWAPI_${userId}`, key)
      if (!saved.ok) throw new Error(saved.error?.message || 'API 密钥保存失败。')
      if (form.getSnapshot().value?.newApiAccount?.id !== userId) throw new Error('当前账户已更换，请重新同步。')
      const chats = await writeChatRoutes(modelForm, userId, eligible)
      const latest = form.getSnapshot()
      if (latest.value?.newApiAccount?.id !== userId) {
        await writeChatRoutes(modelForm, userId, [], true)
        throw new Error('当前账户已更换，请重新同步。')
      }
      if (!await form.mutate([{ op: 'set', path: ['newApiAccount'], value: { ...latest.value.newApiAccount, chatSyncVersion: currentChatSyncVersion } }], latest.revision)) throw new Error('对话模型同步状态未保存，请重试。')
      return chats
    }

    function WorkflowList({ account }) {
      const [query, setQuery] = React.useState('')
      const config = account?.workflows
      const rows = (config?.rows || []).filter(row => (row.name + row.id + row.description).toLowerCase().includes(query.toLowerCase()))
      return h('section', { className: 'media-section' },
        h('h3', null, 'ComfyUI 工作流'), h('input', { className: 'media-input', placeholder: '搜索工作流', 'aria-label': '搜索工作流', value: query, onChange: e => setQuery(e.target.value) }),
        (!config || config.reason) && h('p', { role: 'status' }, config?.reason || '登录后点击「同步模型」获取目录。'),
        h('div', { style: { maxHeight: '44vh', overflowY: 'auto' } }, ...rows.map(row => h('div', { className: 'media-catalog-row', key: row.id },
          h('span', null, h('strong', null, row.name), h('small', { style: { display: 'block' } }, (config?.rows || []).some(other => other.id !== row.id && other.name === row.name) ? row.id : row.description || row.id)), !row.available && h('small', null, '计费方式待支持'))),
          config && !rows.length && !config.reason && h('p', null, '没有匹配的工作流。')))
    }

    function newApiAccount(user, status) {
      return {
        id: user.id,
        username: typeof user.username === 'string' ? user.username : '',
        displayName: typeof user.display_name === 'string' ? user.display_name : '',
        quota: typeof user.quota === 'number' && Number.isFinite(user.quota) ? user.quota : null,
        currency: typeof status?.quota_display_type === 'string' ? status.quota_display_type : '',
        quotaPerUnit: typeof status?.quota_per_unit === 'number' ? status.quota_per_unit : null,
        exchangeRate: typeof status?.usd_exchange_rate === 'number' ? status.usd_exchange_rate : null,
        customRate: typeof status?.custom_currency_exchange_rate === 'number' ? status.custom_currency_exchange_rate : null,
        customSymbol: typeof status?.custom_currency_symbol === 'string' ? status.custom_currency_symbol : '',
        updatedAt: Date.now(),
      }
    }

    function formatNewApiBalance(account) {
      if (!Number.isFinite(account.quota)) return '暂不可用'
      if (account.currency === 'TOKENS') return `${new Intl.NumberFormat('zh-CN').format(account.quota)} 额度`
      if (!Number.isFinite(account.quotaPerUnit) || account.quotaPerUnit <= 0) return `${new Intl.NumberFormat('zh-CN').format(account.quota)} 额度`
      const currency = account.currency
      const rate = currency === 'USD' ? 1 : currency === 'CNY' ? account.exchangeRate : currency === 'CUSTOM' ? account.customRate : null
      const symbol = currency === 'USD' ? '$' : currency === 'CNY' ? '¥' : currency === 'CUSTOM' ? account.customSymbol : ''
      if (!Number.isFinite(rate) || rate <= 0 || !symbol) return `${new Intl.NumberFormat('zh-CN').format(account.quota)} 额度`
      return `${symbol}${new Intl.NumberFormat('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(account.quota / account.quotaPerUnit * rate)}`
    }

    function isExpiredNewApiSession(error) {
      return ['登录会话已失效，请重新登录。', '未找到可恢复的登录会话，请重新登录。', '登录会话无效，请重新登录。', '账户信息已变化，请重新登录。'].includes(error?.message)
    }

    const operationNoticeListeners = new Set()
    let operationNotices = { login: null, mobile: null, error: null }
    let openPluginGateway
    function subscribeOperationNotices(listener) {
      operationNoticeListeners.add(listener)
      return () => operationNoticeListeners.delete(listener)
    }
    function setOperationNotice(kind, notice) {
      operationNotices = { ...operationNotices, [kind]: notice }
      for (const listener of operationNoticeListeners) listener()
    }
    function notifyOperationError(title, message) {
      if (operationNotices.error?.title === title && operationNotices.error.message === message) return
      setOperationNotice('error', { title, message })
    }
    function notifyLoginRequired(accountId, message = '请在模型配置中重新登录。') {
      if (operationNotices.login?.accountId === accountId) return
      setOperationNotice('login', { accountId, title: '账户登录已失效', message })
    }
    function notifyAccountSignedOut(accountId) {
      if (operationNotices.login?.accountId === accountId && operationNotices.login.signedOut) return
      setOperationNotice('login', { accountId, signedOut: true, title: '模型服务账户已退出', message: '可以前往模型配置重新登录。' })
    }
    function resolveLoginNotice(accountId) {
      if (operationNotices.login && (accountId === undefined || operationNotices.login.accountId === accountId)) setOperationNotice('login', null)
    }
    function OperationNotices() {
      const notices = React.useSyncExternalStore(subscribeOperationNotices, () => operationNotices, () => operationNotices)
      const login = notices.login?.dismissed ? null : notices.login
      if (!login && !notices.mobile && !notices.error) return null
      return createPortal(h('aside', { className: 'dop-notices', 'aria-label': 'deepOperation 通知' },
        h('style', null, `
          .dop-notices{position:fixed;z-index:100;inset-inline-end:16px;inset-block-start:64px;display:grid;gap:8px;width:min(360px,calc(100% - 32px));max-height:calc(100dvh - 80px);overflow:auto;pointer-events:none;font:var(--dsw-font-s-14,14px/22px sans-serif);color:var(--dsw-alias-label-primary,#151820)}
          .dop-notice{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 12px;padding:12px 14px;pointer-events:auto;border:1px solid var(--dsw-alias-border-l3,#d9dce3);border-radius:var(--dsw-radius-lg,16px);background:var(--dsw-alias-bg-layer-2,#fff);box-shadow:var(--dsw-elevation-soft,0 4px 16px #0002)}
          .dop-notice strong{display:block;line-height:20px;font-weight:650}
          .dop-notice p{margin:4px 0 0;max-height:30vh;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--dsw-alias-label-secondary,#565d68);font-size:13px}
          .dop-notice button{font:inherit;cursor:pointer;border:0;border-radius:var(--dsw-radius-sm,8px)}
          .dop-notice .dop-notice-close{align-self:start;padding:0;width:28px;height:28px;background:transparent;color:inherit;font-size:18px;line-height:1}
          .dop-notice-close:hover,.dop-notice-close:active{background:var(--dsw-alias-interactive-bg-hover,#8882)}
          .dop-notice-action{grid-column:1 / -1;justify-self:start;padding:5px 12px;background:var(--dsw-alias-button-primary-fill,#111);color:var(--dsw-alias-label-primary-inverted,#fff)}
          .dop-notice-action:hover,.dop-notice-action:active{background:var(--dsw-alias-button-primary-hover,#303236)}
          .dop-notice button:focus-visible{outline:2px solid var(--dsw-alias-link,#4263d9);outline-offset:2px}
        `),
        ...[['login', login], ['mobile', notices.mobile], ['error', notices.error]].filter(([, notice]) => notice).map(([kind, notice]) => {
          const dismiss = () => setOperationNotice(kind, kind === 'login' ? { ...notice, dismissed: true } : null)
          const action = kind === 'login' && openPluginGateway ? { run: openPluginGateway, label: '重新登录' } : notice.action
          return h('section', { key: kind, className: 'dop-notice', 'aria-label': notice.title },
            h('div', { role: 'alert' }, h('strong', null, notice.title), h('p', null, notice.message)),
            h('button', { type: 'button', className: 'dop-notice-close', 'aria-label': `关闭通知：${notice.title}`, onClick: dismiss }, '×'),
            action && h('button', { type: 'button', className: 'dop-notice-action', onClick: () => { action.run(); dismiss() } }, action.label))
        })), document.body)
    }

    async function ensureChatTimeouts(form, modelForm, userId) {
      if (form.getSnapshot().value?.newApiAccount?.id !== userId || typeof modelForm.getSnapshot !== 'function') return
      const snapshot = modelForm.getSnapshot()
      if (snapshot.status !== 'ready' || !snapshot.writable) return
      const ops = []
      for (const route of chatRoutes) {
        const id = chatRouteId(userId, route.id)
        const profile = snapshot.value?.providers?.[id]
        if (!managedChatRoute(profile) || profile.apiKeyEnv !== `DEEPIMAGE_NEWAPI_${userId}`) continue
        if (profile.timeoutMs !== undefined && profile.streamIdleTimeoutMs !== undefined) continue
        ops.push({ op: 'set', path: ['providers', id], value: { timeoutMs: 300000, streamIdleTimeoutMs: 300000, ...profile } })
      }
      if (ops.length && !await modelForm.mutate(ops, snapshot.revision)) throw new Error('对话模型超时配置未保存。')
    }

    async function clearExpiredNewApiAccount(form, modelForm, userId) {
      const before = form.getSnapshot()
      if (before.value?.newApiAccount?.id !== userId) return ''
      if (before.status !== 'ready' || !before.writable) throw new Error('登录已失效，但当前配置不可写，请检查配置后重试。')
      await newApiRequest('/api/user/auth/forget', { body: { userId } })
      newApiSession = null
      let routeError = ''
      try { await writeChatRoutes(modelForm, userId, [], true) }
      catch (error) { if (before.value.newApiAccount.chatRoutesManaged || before.value.newApiAccount.chatSyncVersion > 0) routeError = error.message || '对话模型配置未移除。' }
      newApiNotice = routeError ? `登录已失效，请重新登录；${routeError}` : '登录已失效，请重新登录。'
      let saved = false
      for (let attempt = 0; attempt < 3 && !saved; attempt++) {
        const snapshot = form.getSnapshot()
        if (!snapshot.value?.newApiAccount) { saved = true; break }
        if (snapshot.value.newApiAccount.id !== userId) return ''
        if (!snapshot.writable) break
        saved = await form.mutate([{ op: 'set', path: ['newApiAccount'], value: null }], snapshot.revision)
      }
      if (!saved) throw new Error('登录已失效，但退出状态未保存，请检查配置后重试。')
      return routeError
    }

    function NewApiLogin({ form, credentials, modelForm, modelReady, account, onBusyChange, background = false, loginRequest }) {
      const [username, setUsername] = React.useState('')
      const [password, setPassword] = React.useState('')
      const [rememberPassword, setRememberPassword] = React.useState(false)
      const [automaticLogin, setAutomaticLogin] = React.useState(null)
      const [accountMenu, setAccountMenu] = React.useState(false)
      const [confirmExistingAccount, setReauthenticate] = React.useState(false)
      const reauthenticate = confirmExistingAccount && Boolean(account?.id)
      const [code, setCode] = React.useState('')
      const [challenge, setChallenge] = React.useState(null)
      const [busy, setBusy] = React.useState(false)
      const busyRef = React.useRef(false)
      const retryAccount = React.useRef(null)
      const setAccountBusy = value => { setBusy(value); onBusyChange(value) }
      const [notice, setNotice] = React.useState(() => ({ text: newApiNotice, error: Boolean(newApiNotice) }))
      const setMessage = (text, error = false, title) => {
        setNotice({ text, error })
        if (error && title) notifyOperationError(title, text)
      }
      const feedback = notice.text && h('p', { role: notice.error ? 'alert' : 'status', className: notice.error ? 'media-error' : undefined }, notice.text)
      const [sessionExpired, setSessionExpired] = React.useState(null)
      const submit = async event => {
        event.preventDefault()
        if (busyRef.current) return
        busyRef.current = true
        setAccountBusy(true); setMessage('')
        try {
          await withNewApiLock(async () => {
          const response = challenge
            ? await newApiRequest('/api/user/login/verify', { body: { flow_token: challenge.flow_token, method: '2fa', code: code.trim(), ...(reauthenticate ? { expectedAccountId: account?.id } : {}) } })
            : await newApiRequest('/api/user/login', { body: { username: username.trim(), password, rememberPassword, ...(reauthenticate ? { expectedAccountId: account?.id } : {}) } })
          setPassword(''); setCode('')
          if (response.data?.require_verification) {
            if (!response.data.methods?.some(item => item.method === '2fa' && item.available)) throw new Error('此账号需要其他登录验证方式，请联系站点管理员。')
            setChallenge(response.data)
          } else {
            setChallenge(null)
            if (reauthenticate) {
              const session = response.data
              if (session?.user?.id !== account?.id || typeof session.access_token !== 'string' || !(session.access_expires_at * 1000 > Date.now())) throw new Error('登录会话无效，请重新登录。')
              newApiSession = { token: session.access_token, id: account.id, expiresAt: session.access_expires_at * 1000, rememberPassword: session.remember_password === true }
              newApiNotice = ''
              resolveLoginNotice()
              setAutomaticLogin(newApiSession.rememberPassword)
              setReauthenticate(false); setSessionExpired(false)
              setMessage(newApiSession.rememberPassword ? '已保存密码，会话失效后会自动尝试重新登录。' : '已重新登录。')
              return
            }
            let result
            try { result = await configureNewApi(response.data, form, credentials, modelForm) }
            catch (error) {
              const id = response.data?.user?.id
              if (Number.isSafeInteger(id) && id > 0 && form.getSnapshot().value?.newApiAccount?.id !== id) {
                try { await newApiRequest('/api/user/auth/forget', { body: { userId: id } }) }
                catch { throw new Error('登录配置失败，且本地登录凭据未清理，请重试。') }
              }
              throw error
            }
            newApiNotice = ''
            resolveLoginNotice()
            setSessionExpired(false)
            setMessage(result.chatError ? `登录成功。图片、视频和语音合成模型已配置，对话模型同步失败：${result.chatError}` : `登录成功。已同步 ${result.chats} 个对话模型、${result.images} 个图片模型、${result.videos} 个视频模型和 ${result.audios} 个语音合成模型。${result.workflowSummary}`)
            if (result.chatError) notifyOperationError('对话模型同步失败', result.chatError)
          }
          })
        } catch (error) {
          const failure = challenge ? '两步验证失败' : '登录失败'
          setChallenge(null); setPassword(''); setCode('')
          const message = `${error.message || '请稍后重试。'}${challenge ? ' 请重新登录并获取验证码。' : ''}`
          setMessage(`${failure}。${message}`, true)
          notifyOperationError(failure, message)
        } finally { busyRef.current = false; setAccountBusy(false) }
      }
      const refresh = async (mode = 'restore') => {
        if (busyRef.current) return
        busyRef.current = true; setAccountBusy(true); setMessage(mode === 'sync' ? '正在同步模型…' : mode === 'balance' ? '正在刷新余额…' : mode === 'token' ? '正在刷新令牌…' : '')
        try {
          await withNewApiLock(async () => {
          if (form.getSnapshot().value?.newApiAccount?.id !== account.id) return
          try {
          const restoreSession = async () => {
            const response = await newApiRequest('/api/user/auth/refresh', { body: { userId: account.id, ...(mode === 'token' ? { refreshModelToken: true } : {}) } })
            const session = response.data
            if (session?.user?.id !== account.id || typeof session.access_token !== 'string' || !Number.isFinite(session.access_expires_at) || session.access_expires_at * 1000 <= Date.now()) throw new Error('登录会话无效，请重新登录。')
            newApiSession = { token: session.access_token, id: account.id, expiresAt: session.access_expires_at * 1000, rememberPassword: session.remember_password === true }
            return session
          }
          if (mode === 'token') {
            const session = await restoreSession()
            resolveLoginNotice(account.id)
            setAutomaticLogin(newApiSession.rememberPassword); setSessionExpired(false)
            setMessage(session.model_token_error ? `登录会话已续期，模型令牌刷新失败：${session.model_token_error}` : '登录会话和模型令牌已刷新。', Boolean(session.model_token_error))
            if (session.model_token_error) notifyOperationError('模型令牌刷新失败', session.model_token_error)
            return
          }
          if (!newApiSession || newApiSession.id !== account.id || !(newApiSession.expiresAt > Date.now() + 30000)) await restoreSession()
          let activeSession = newApiSession
          let self
          try { self = await newApiRequest('/api/user/self', { token: activeSession.token }) }
          catch (error) {
            if (!isExpiredNewApiSession(error)) throw error
            await restoreSession()
            activeSession = newApiSession
            self = await newApiRequest('/api/user/self', { token: activeSession.token })
          }
          if (self.data?.id !== account.id) throw new Error('账户信息已变化，请重新登录。')
          setAutomaticLogin(activeSession.rememberPassword === true)
          const snapshot = form.getSnapshot()
          if (snapshot.value?.newApiAccount?.id !== account.id) throw new Error('当前登录会话已更换，请刷新页面。')
          resolveLoginNotice(account.id)
          try { await ensureChatTimeouts(form, modelForm, account.id) } catch { /* Retry on the next session check. */ }
          const needsCatalog = snapshot.value.newApiAccount.catalogVersion !== currentCatalogVersion
          if (mode === 'background' && (!needsCatalog || !modelReady)) { setSessionExpired(false); return }
          const status = await newApiRequest('/api/status')
          const ok = await form.mutate([{ op: 'set', path: ['newApiAccount'], value: { ...snapshot.value.newApiAccount, ...newApiAccount(self.data, status.data), chatSyncVersion: snapshot.value.newApiAccount.chatSyncVersion || 0, chatRoutesManaged: !!snapshot.value.newApiAccount.chatRoutesManaged } }], snapshot.revision)
          if (!ok) throw new Error('余额未更新，请重试。')
          setSessionExpired(false)
          if (mode === 'sync' || (needsCatalog && modelReady)) {
            const result = await configureNewApi({ access_token: activeSession.token, access_expires_at: activeSession.expiresAt / 1000, remember_password: activeSession.rememberPassword, user: self.data }, form, credentials, modelForm, account.id, { user: self.data, status: status.data })
            setMessage(result.chatError ? `图片、视频和语音合成模型已更新；对话模型同步失败：${result.chatError}` : `模型同步完成：${result.chats} 个对话模型、${result.images} 个图片模型、${result.videos} 个视频模型和 ${result.audios} 个语音合成模型。${result.workflowSummary}`)
            if (result.chatError) notifyOperationError('对话模型同步失败', result.chatError)
          } else if (snapshot.value.newApiAccount.chatSyncVersion !== currentChatSyncVersion) {
            const chats = await syncExistingChat({ access_token: activeSession.token, access_expires_at: activeSession.expiresAt / 1000, user: self.data }, form, credentials, modelForm)
            setMessage(`已同步 ${chats} 个对话模型。`)
          } else if (mode === 'balance') setMessage('余额已更新。')
          } catch (error) {
            if (!isExpiredNewApiSession(error)) throw error
            if (form.getSnapshot().value?.newApiAccount?.id !== account.id) return
            notifyLoginRequired(account.id)
            const routeError = await clearExpiredNewApiAccount(form, modelForm, account.id)
            setSessionExpired(false); setChallenge(null); setPassword(''); setCode('')
            setMessage(routeError ? `登录已失效，请重新登录。${routeError}` : '登录已失效，请重新登录。', true)
          }
          })
        } catch (error) {
          const loginRequired = /登录会话.*(?:重新登录|失效|无效)|登录已失效/.test(error.message || '')
          if (loginRequired && form.getSnapshot().value?.newApiAccount?.id === account.id) {
            newApiSession = null; setSessionExpired(true)
            notifyLoginRequired(account.id, error.message)
          } else setSessionExpired(null)
          const title = { sync: '模型同步失败', balance: '刷新余额失败', token: '刷新令牌失败' }[mode]
          setMessage(error.message || title || '无法验证账户登录状态，请稍后重试。', true, loginRequired ? undefined : title)
        } finally { busyRef.current = false; setAccountBusy(false) }
      }
      const changeAutomaticLogin = async () => {
        if (!automaticLogin || sessionExpired) {
          setUsername(account?.username || ''); setRememberPassword(true)
          setReauthenticate(true); setMessage('')
          return
        }
        if (busyRef.current) return
        busyRef.current = true; setAccountBusy(true)
        try {
          await withNewApiLock(() => newApiRequest('/api/user/auth/forget-password', { body: { userId: account.id } }))
          if (newApiSession?.id === account.id) newApiSession = { ...newApiSession, rememberPassword: false }
          setAutomaticLogin(false)
          setMessage('已关闭自动登录，并删除本机保存的密码。')
        } catch (error) { setMessage(error.message || '无法删除本机保存的密码。', true, '关闭自动登录失败') }
        finally { busyRef.current = false; setAccountBusy(false) }
      }
      const logout = async () => {
        if (busyRef.current) return
        if (!form.getSnapshot().writable) { setMessage('当前配置不可写，无法退出登录。', true, '退出登录失败'); return }
        busyRef.current = true; setAccountBusy(true); setMessage('')
        try {
          await withNewApiLock(async () => {
          await newApiRequest('/api/user/auth/logout', { body: { userId: account.id } })
          let routeError = ''
          const currentAccount = form.getSnapshot().value?.newApiAccount
          try { await writeChatRoutes(modelForm, account.id, [], true) } catch (error) { if (currentAccount?.chatRoutesManaged || currentAccount?.chatSyncVersion > 0) routeError = error.message || '对话模型配置未移除。' }
          if (routeError) throw new Error(`会话已退出，但${routeError} 请再次点击退出登录。`)
          newApiSession = null
          setSessionExpired(true)
          let saved = false
          for (let attempt = 0; attempt < 3 && !saved; attempt++) {
            const snapshot = form.getSnapshot()
            if (!snapshot.value?.newApiAccount) { saved = true; break }
            if (snapshot.value.newApiAccount.id !== account.id) throw new Error('当前登录会话已更换，请刷新页面。')
            if (!snapshot.writable) break
            saved = await form.mutate([{ op: 'set', path: ['newApiAccount'], value: null }], snapshot.revision)
          }
          if (!saved) throw new Error('会话已退出，但配置未保存，请再次点击退出登录。')
          newApiNotice = ''
          if (!form.getSnapshot().value?.newApiAccount) notifyAccountSignedOut(account.id)
          setChallenge(null); setPassword(''); setCode(''); setSessionExpired(false)
          setMessage('已退出登录。')
          })
        } catch (error) { newApiSession = null; setSessionExpired(true); setMessage(error.message || '请稍后重试。', true, '退出登录失败') }
        finally { busyRef.current = false; setAccountBusy(false) }
      }
      React.useEffect(() => { if (account?.id) void refresh() }, [account?.id])
      React.useEffect(() => {
        if (!background || !account?.id) return
        const timer = setInterval(() => { void refresh('background') }, 60000)
        return () => clearInterval(timer)
      }, [account?.id, background])
      React.useEffect(() => { if (!account?.id && newApiNotice) setMessage(newApiNotice, true) }, [account?.id])
      React.useEffect(() => {
        if (account?.id && (account.chatSyncVersion !== currentChatSyncVersion || account.catalogVersion !== currentCatalogVersion) && modelReady && !busy && !busyRef.current && retryAccount.current !== account.id) {
          retryAccount.current = account.id
          void refresh()
        }
      }, [account?.id, account?.chatSyncVersion, account?.catalogVersion, modelReady, busy])
      React.useEffect(() => {
        if (!loginRequest || !account?.id) return
        setUsername(account.username || '')
        setPassword(''); setCode(''); setChallenge(null)
        setRememberPassword(automaticLogin === true)
        setReauthenticate(true)
      }, [loginRequest])
      if (account && !reauthenticate) {
        const name = account.username || '模型服务用户'
        const connection = sessionExpired === null ? (busy ? '正在验证登录状态…' : '登录状态待确认') : sessionExpired ? '需要重新登录' : '已登录'
        const updated = Number.isFinite(account.updatedAt) ? new Date(account.updatedAt).toLocaleString('zh-CN', { hour12: false }) : ''
        const menuAction = (label, action, disabled = false) => h(MenuItemButton, {
          disabled: busy || disabled,
          onSelect: () => { setAccountMenu(false); action() },
        }, label)
        return h('section', { className: 'media-newapi media-newapi-account', 'aria-label': '模型服务账户' },
          h('div', { className: 'media-account-main' },
            h('div', { className: 'media-account-identity' },
              h('span', { className: 'media-account-avatar', 'aria-hidden': true }, Array.from(name.trim())[0]?.toUpperCase() || '?'),
              h('div', { className: 'media-account-name' }, h('strong', null, name),
                h('span', { className: 'media-account-status', role: 'status' },
                  h('i', { className: `media-account-indicator ${sessionExpired === false ? 'is-connected' : sessionExpired === true ? 'is-expired' : ''}`, 'aria-hidden': true }), connection))),
            h('div', { className: 'media-account-balance' }, h('span', { className: 'media-account-label' }, '可用余额'), h('strong', null, formatNewApiBalance(account)),
              updated && h('span', { className: 'media-account-updated' }, `更新于 ${updated}`)),
            !background && h('div', { className: 'media-account-actions' },
              h('button', { type: 'button', className: 'media-form-button', disabled: busy, onClick: sessionExpired ? changeAutomaticLogin : () => refresh('sync') }, sessionExpired ? '重新登录' : '同步模型'),
              h(Menu, { open: accountMenu, onClose: () => setAccountMenu(false), align: 'end', portal: true, autoFocus: true,
                anchor: h('button', { type: 'button', className: 'media-account-more', disabled: busy, 'aria-label': '账户操作', title: '账户操作', 'aria-haspopup': 'menu', 'aria-expanded': accountMenu, onClick: () => setAccountMenu(open => !open) }, '•••') },
                menuAction('刷新余额', () => refresh('balance')),
                menuAction('刷新令牌', () => refresh('token')),
                !sessionExpired && menuAction(automaticLogin ? '关闭自动登录' : '设置自动登录', changeAutomaticLogin, automaticLogin === null),
                menuAction('退出登录', logout, !form.getSnapshot().writable)))),
          feedback)
      }
      return h('form', { className: 'media-newapi', onSubmit: submit },
        h('a', { className: 'media-gateway-link', href: newApiBase, target: '_blank', rel: 'noopener noreferrer' }, '打开账户中心 ↗'),
        h('p', { role: 'status' }, challenge ? '此账号需要两步验证。' : reauthenticate ? '请确认账户密码。' : '账户未登录'),
        challenge ? h('label', null, '两步验证码或备用码', h('input', { required: true, autoComplete: 'one-time-code', value: code, onChange: e => setCode(e.target.value) }))
          : h(React.Fragment, null,
              h('label', null, '用户名或邮箱', h('input', { required: true, autoComplete: 'username', readOnly: reauthenticate, value: username, onChange: e => setUsername(e.target.value) })),
              h('label', null, '密码', h('input', { required: true, type: 'password', autoFocus: Boolean(reauthenticate && loginRequest), autoComplete: 'current-password', value: password, onChange: e => setPassword(e.target.value) })),
              h('label', { className: 'media-newapi-remember' }, h('input', { type: 'checkbox', checked: rememberPassword, onChange: e => setRememberPassword(e.target.checked) }), '在本机记住密码并自动登录')),
        h('div', { className: 'media-newapi-actions' }, (challenge || reauthenticate) && h('button', { type: 'button', className: 'media-form-button', disabled: busy, onClick: () => { if (!challenge) setReauthenticate(false); setChallenge(null); setCode(''); setPassword('') } }, '返回'), h('button', { type: 'submit', className: 'media-form-button media-form-primary', disabled: busy }, busy ? (challenge ? '正在验证…' : '正在登录…') : challenge ? '验证并连接' : reauthenticate ? '确认登录' : '登录并连接')),
        feedback)
    }

    function NewApiSessionMonitor({ form, credentials, modelForm }) {
      const snapshot = React.useSyncExternalStore(form.subscribe.bind(form), form.getSnapshot.bind(form), form.getSnapshot.bind(form))
      const modelSnapshot = React.useSyncExternalStore(modelForm.subscribe.bind(modelForm), modelForm.getSnapshot.bind(modelForm), modelForm.getSnapshot.bind(modelForm))
      const ready = React.useSyncExternalStore(subscribeNewApiRemote, () => Boolean(newApiRemote?.deepImageNewApi), () => false)
      const accountId = snapshot.value?.newApiAccount?.id ?? null
      const previousAccount = React.useRef(undefined)
      React.useEffect(() => {
        if (snapshot.status !== 'ready') return
        const previousId = previousAccount.current
        previousAccount.current = accountId
        if (previousId && !accountId) {
          if (newApiSession?.id === previousId) newApiSession = null
          if (operationNotices.login?.accountId !== previousId) notifyAccountSignedOut(previousId)
        } else if (accountId && previousId !== undefined && previousId !== accountId) {
          resolveLoginNotice()
        }
      }, [snapshot.status, accountId])
      return h(React.Fragment, null, h(OperationNotices),
        ready && snapshot.status === 'ready' && h('div', { hidden: true }, h(NewApiLogin, { form, credentials, modelForm, modelReady: modelSnapshot.status === 'ready' && modelSnapshot.writable, account: snapshot.value?.newApiAccount, onBusyChange: () => {}, background: true })))
    }

    let updateRemote
    let updateManager
    let updateOperationInProgress = false
    let uninstallScheduled = false
    const updateRemoteListeners = new Set()
    const updateCodec = { mode: 'strict', typeSymbol: 'deepimage#update-request', create: () => ({ parse: value => value }) }
    const updateDescriptor = { id: 'deepimage/update-request', service: 'deepImageUpdate', namespace: 'deepImageUpdate', method: 'request', invocation: { kind: 'direct' }, parameters: [{ name: 'request', wire: 'request', source: 'json', codec: updateCodec }], result: { mode: 'strict', typeSymbol: 'deepimage#update-response', create: () => ({ parse: value => value }) } }
    async function updateRequest(input) {
      if (!updateRemote?.deepImageUpdate) throw new Error('更新服务尚未就绪，请稍后重试。')
      const response = await updateRemote.deepImageUpdate.request(input)
      if (!response.ok) throw new Error(response.error?.message || '更新请求失败。')
      return response.value
    }

    const updatePendingKey = 'deepimage-update-pending'
    function readPendingUpdate() {
      try {
        const value = JSON.parse(sessionStorage.getItem(updatePendingKey) || 'null')
        return typeof value?.version === 'string' && /^\d+\.\d+\.\d+$/.test(value.version) ? value : null
      } catch { return null }
    }
    function writePendingUpdate(value) {
      try { if (value) sessionStorage.setItem(updatePendingKey, JSON.stringify(value)); else sessionStorage.removeItem(updatePendingKey) } catch {}
    }

    let updateActivity = { progress: null, result: '' }
    const updateProgressListeners = new Set()
    function subscribeUpdateProgress(listener) {
      updateProgressListeners.add(listener)
      return () => updateProgressListeners.delete(listener)
    }
    function getUpdateActivity() { return updateActivity }
    function setUpdateActivity(progress, result = '') {
      updateActivity = { progress, result }
      for (const listener of updateProgressListeners) listener()
    }

    function watchUpdateProgress(version) {
      let stopped = false, timer
      const poll = async () => {
        try {
          const { progress } = await updateRequest({ action: 'progress' })
          if (!stopped && progress?.version === version) setUpdateActivity(progress)
        } catch {}
        if (!stopped) timer = setTimeout(poll, 500)
      }
      void poll()
      return () => { stopped = true; clearTimeout(timer) }
    }

    function UpdateProgress({ progress }) {
      const label = {
        starting: '正在准备下载更新包…',
        downloading: '正在下载更新包',
        verifying: '正在校验更新包…',
        preparing: '正在准备安装…',
        installing: '正在安装更新…',
      }[progress.stage]
      if (!label) return null
      const percent = progress.stage === 'downloading' && progress.total > 0
        ? Math.min(100, Math.floor(progress.received / progress.total * 100))
        : null
      const size = bytes => `${(bytes / 1_000_000).toFixed(1)} MB`
      return h('div', { className: 'media-update-progress' },
        h('p', { className: 'media-update-message' }, h('span', { role: 'status' }, label),
          progress.stage === 'downloading' && h('span', null, percent === null
            ? ` · 已下载 ${size(progress.received)}`
            : ` · ${percent}%（${size(progress.received)} / ${size(progress.total)}）`)),
        h('progress', { max: 100, ...(percent !== null && { value: percent }), 'aria-label': label,
          style: { display: 'block', width: '100%', height: 8, margin: '8px 0 0', accentColor: 'var(--dsw-alias-brand-text, #4263d9)' } }))
    }

    function UninstallPanel({ locked, lockedRef }) {
      const [confirm, setConfirm] = React.useState(false)
      const [busy, setBusy] = React.useState(false)
      const [message, setMessage] = React.useState(uninstallScheduled ? '请完全退出 Harness，退出后将自动卸载和清理。' : '')
      const [error, setError] = React.useState(false)
      const unavailable = locked || busy || uninstallScheduled
      const uninstall = async () => {
        if (unavailable || lockedRef?.current || updateOperationInProgress) return
        updateOperationInProgress = true
        setBusy(true)
        setMessage('')
        setError(false)
        try {
          const result = await updateRequest({ action: 'uninstall' })
          setConfirm(false)
          if (result.scheduled) {
            uninstallScheduled = true
            setMessage('请完全退出 Harness，退出后将自动卸载和清理。请等卸载完成后再打开。')
          } else if (result.removed) {
            uninstallScheduled = true
            setError(Boolean(result.failures?.length))
            setMessage(result.failures?.length ? `插件已卸载，部分文件清理失败：${result.failures.join('、')}。` : result.restartRequired ? '插件已卸载，请重启 Harness。' : '插件和专用依赖已清理。')
          } else throw new Error('未能确认卸载结果。')
        } catch (failure) {
          const message = failure.message || '请稍后重试。'
          setError(true); setMessage(message)
          notifyOperationError('卸载插件失败', message)
        }
        finally { updateOperationInProgress = false; setBusy(false) }
      }
      return h('section', { className: 'media-update media-uninstall', 'aria-label': '卸载插件' },
        h('div', { className: 'media-update-head' }, h('div', null, h('strong', null, '卸载 deepOperation'), h('p', null, '清理插件专用依赖和下载缓存，保留创作内容、账号数据及共用依赖。')),
          !confirm && h('button', { type: 'button', className: 'media-form-button', disabled: unavailable, onClick: () => { if (!lockedRef?.current && !updateOperationInProgress) setConfirm(true) } }, '卸载插件')),
        confirm && h('div', { className: 'media-form-actions', role: 'group', 'aria-label': '确认卸载 deepOperation' },
          h('button', { type: 'button', className: 'media-form-button', disabled: busy, onClick: () => setConfirm(false) }, '取消'),
          h('button', { type: 'button', className: 'media-form-button', disabled: unavailable, onClick: uninstall }, busy ? '正在卸载…' : '确认卸载')),
        message && h('p', { role: error ? 'alert' : 'status', className: 'media-uninstall-message' }, message))
    }

    function UpdatePanel({ showUninstall = true } = {}) {
      const [status, setStatus] = React.useState(null)
      const [message, setMessage] = React.useState('')
      const [pendingMessage, setPendingMessage] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const { progress, result: updateResult } = React.useSyncExternalStore(subscribeUpdateProgress, getUpdateActivity, getUpdateActivity)
      const busyRef = React.useRef(false)
      React.useEffect(() => {
        const pending = readPendingUpdate()
        if (!pending) return
        let active = true, timer, attempts = 0
        setPendingMessage('正在确认更新结果…')
        const recover = async () => {
          try {
            const current = await updateRequest({ action: 'status' })
            if (!active) return
            if (current.version === pending.version) {
              writePendingUpdate(null)
              setPendingMessage(`已更新到 ${pending.version}。`)
              return
            }
          } catch {}
          if (!active) return
          if (++attempts < 12) timer = setTimeout(recover, 250)
          else if (pending.scheduled) setPendingMessage('已安排更新，请从托盘完全退出 Harness，等待更新完成后再打开。')
          else { writePendingUpdate(null); setPendingMessage('未能确认更新结果，请重新检查版本。') }
        }
        void recover()
        return () => { active = false; clearTimeout(timer) }
      }, [])
      const check = async (interactive = false) => {
        if (busyRef.current || getUpdateActivity().progress) return
        if (interactive) setUpdateActivity(null)
        busyRef.current = true; setBusy(true); setMessage('')
        try {
          const value = await updateRequest({ action: 'check' })
          setStatus(value)
          setMessage(value.linked ? '当前是本地开发链接；请更新源码后重启开发预览。' : value.available ? `发现新版本 ${value.latest}。` : `当前已是最新版本 ${value.version}。`)
        } catch (error) {
          try { const current = await updateRequest({ action: 'status' }); setStatus(old => old || current) } catch {}
          const message = error.message || '检查更新失败，请重试。'
          setMessage(message)
          if (interactive) notifyOperationError('检查更新失败', message)
        }
        finally { busyRef.current = false; setBusy(false) }
      }
      React.useEffect(() => {
        const ready = () => { if (updateRemote?.deepImageUpdate) void check() }
        updateRemoteListeners.add(ready)
        ready()
        return () => { updateRemoteListeners.delete(ready) }
      }, [])
      const install = async () => {
        if (busyRef.current || updateOperationInProgress || uninstallScheduled || !status?.available) return
        const version = status.latest
        updateOperationInProgress = true
        setPendingMessage('')
        setMessage('')
        setUpdateActivity({ version, stage: 'starting' })
        const preparation = updateRequest({ action: 'prepare', version })
        const stopWatching = watchUpdateProgress(version)
        let outcome = ''
        try {
          const prepared = await preparation
          stopWatching()
          if (prepared.scheduled) {
            writePendingUpdate({ version: prepared.version, scheduled: true })
            setStatus(old => ({ ...old, available: false }))
            outcome = `已准备 ${prepared.version}。请从托盘完全退出 Harness，等待更新完成后再打开。更新日志保存在 ${prepared.logPath}`
            return
          }
          if (!updateManager) throw new Error('当前 Harness 未提供插件管理服务。')
          setUpdateActivity({ version, stage: 'installing' })
          writePendingUpdate({ version: prepared.version })
          const result = await updateManager.installBundle(prepared.path, { enabled: prepared.enabled })
          if (!result.ok) throw new Error(result.error?.message || '插件更新失败。')
          const value = result.value
          if (value.application === 'failed' || value.application === 'cancelled' || value.error) throw new Error(value.error?.message || '插件更新失败，请在插件管理器中查看详情。')
          setStatus(null)
          if (value.application !== 'applied') writePendingUpdate(null)
          outcome = value.application === 'applied' ? `已更新到 ${prepared.version}。` : value.application === 'overridden' ? '更新已保存，但被其他配置覆盖，请在插件管理器中检查。' : `已安装 ${prepared.version}，请重启 DeepSeek Harness 以完成更新。`
        } catch (error) {
          outcome = error.message || '请稍后重试。'
          writePendingUpdate(null)
          notifyOperationError('更新插件失败', outcome)
        }
        finally {
          stopWatching()
          updateOperationInProgress = false
          setUpdateActivity(null, outcome)
        }
      }
      return h(React.Fragment, null, h('section', { className: 'media-update', 'aria-label': '插件更新' },
        h('div', { className: 'media-update-head' }, h('div', null, h('strong', null, '插件更新'), h('p', null, status ? `当前 ${status.version} · ${status.edition === 'integrated' ? '整合版' : status.edition === 'newapi' ? '封装版' : '开源版'}` : '检查当前版本的更新。')),
          progress || status?.available ? h('button', { type: 'button', className: 'media-form-button media-form-primary', disabled: busy || Boolean(progress), onClick: install }, `更新到 ${progress?.version || status.latest}`) : h('button', { type: 'button', className: 'media-form-button', disabled: busy, onClick: () => check(true) }, busy ? '检查中…' : '检查更新')),
        pendingMessage && h('p', { className: 'media-update-message', role: 'status' }, pendingMessage),
        progress ? h(UpdateProgress, { progress }) : (updateResult || message) && h('p', { className: 'media-update-message', role: 'status' }, updateResult || message),
        status?.latest && h('div', { className: 'media-release-notes' }, h('strong', null, `版本 ${status.latest} 更新说明`), status.notes ? h('pre', null, status.notes) : h('p', null, '此版本暂无更新说明。'),
          h('a', { href: status.releaseUrl, target: '_blank', rel: 'noopener noreferrer' }, status.edition === 'integrated' ? '查看版本说明' : '查看 GitHub Release'))),
        showUninstall && h(UninstallPanel, { locked: Boolean(progress) }))
    }

    function GeneratedImage({ attachment, loadImage, alt = '生成的图片' }) {
      const [url, setUrl] = React.useState(() => loadImage.peek?.(attachment) || '')
      const [failed, setFailed] = React.useState(false)
      React.useEffect(() => {
        let active = true
        setUrl(loadImage.peek?.(attachment) || '')
        setFailed(false)
        loadImage(attachment).then(value => { if (active) setUrl(value) }, () => { if (active) setFailed(true) })
        return () => { active = false }
      }, [attachment, loadImage])
      return url && !failed ? h('img', { className: 'deepimage-result-image', src: url, alt, onError: () => setFailed(true) })
        : h('p', null, failed ? '图片加载失败，请查看工具详情。' : '正在加载图片…')
    }

    function GeneratedUrlImage({ url, alt = '生成的图片' }) {
      const [failed, setFailed] = React.useState(false)
      React.useEffect(() => { setFailed(false) }, [url])
      return failed ? h('p', null, '图片链接已失效或无法访问，请查看工具详情。')
        : h('img', { src: url, alt, loading: 'lazy', onError: () => setFailed(true) })
    }

    function generatedImages(calls) {
      const images = []
      const visit = call => {
        if (!call) return
        const imageResult = call.name === 'generate_image' || (!call.name && (call.content || []).some(part => part?.type === 'text' && typeof part.text === 'string' && /^Image generated with .+\./.test(part.text)))
        if (call.kind === 'tool-result' && imageResult && !call.isError) {
          const content = call.content || []
          const hasAttachments = content.some(part => part?.type === 'image' && part.attachment)
          for (const [index, part] of content.entries()) {
            if (part?.type === 'image' && part.attachment) images.push({ attachment: part.attachment, key: `${call.callId}:${part.attachment.attachmentId}:${index}` })
            else if (part?.type === 'text' && typeof part.text === 'string') {
              const numbered = /^Image #\d+ URL: (https?:\/\/\S+)$/m.exec(part.text)
              const legacy = !hasAttachments && /^Image URL: (https?:\/\/\S+)$/m.exec(part.text)
              const match = numbered || legacy
              if (match) images.push({ url: match[1], key: `${call.callId}:${match[1]}:${index}` })
            }
          }
        }
        for (const child of call.subCalls || []) visit(child)
      }
      for (const entry of calls) visit(entry.root)
      return images
    }

    function TurnGeneratedImages({ turn, sessionId, useChat, uiConversation }) {
      const nodes = useChat(snapshot => snapshot.nodes)
      const source = React.useMemo(() => nodes.turnDataSource(turn.turn, 'tool-call'), [nodes, turn.turn])
      const calls = React.useSyncExternalStore(source.subscribe, source.getSnapshot, source.getSnapshot)
      const loadImage = React.useMemo(() => Object.assign(
        attachment => uiConversation.imageUrl(sessionId, attachment),
        { peek: attachment => uiConversation.peekImageUrl(sessionId, attachment) },
      ), [uiConversation, sessionId])
      const images = generatedImages(calls)
      const [selectedKey, setSelectedKey] = React.useState('')
      if (!images.length) return null
      const selected = images.find(image => image.key === selectedKey) || images[0]
      const renderImage = (image, alt) => image.attachment
        ? h(GeneratedImage, { attachment: image.attachment, loadImage, alt })
        : h(GeneratedUrlImage, { url: image.url, alt })
      return h('div', { className: 'deepimage-turn-images', 'aria-label': '生成的图片' },
        h('style', null, `
          .deepimage-turn-images{display:flex;gap:16px;align-items:flex-start;width:min(100%,720px);margin:10px 0}
          .deepimage-gallery-main{flex:1;min-width:0;overflow:hidden;border-radius:20px;background:var(--dsw-alias-settings-card-fill,#f2f2f2)}
          .deepimage-gallery-main img{display:block;width:100%;max-height:680px;object-fit:contain;border-radius:20px}
          .deepimage-gallery-thumbs{display:flex;flex-direction:column;gap:10px;max-height:680px;overflow-y:auto;flex:0 0 94px;padding:3px}
          .deepimage-gallery-thumb{display:block;box-sizing:border-box;overflow:hidden;width:88px;aspect-ratio:1;border:2px solid transparent;border-radius:16px;padding:0;background:var(--dsw-alias-settings-card-fill,#eee);cursor:pointer}
          .deepimage-gallery-thumb[aria-pressed=true]{border-color:#438bff;box-shadow:0 0 0 2px #438bff}
          .deepimage-gallery-thumb img{display:block;width:100%;height:100%;object-fit:cover}
          .deepimage-turn-images p{margin:12px;color:var(--dsw-alias-label-secondary,#6b7280)}
          @media(max-width:520px){.deepimage-turn-images{flex-direction:column}.deepimage-gallery-main{width:100%}.deepimage-gallery-thumbs{flex-direction:row;max-width:100%;max-height:none;overflow-x:auto;flex:initial;box-sizing:border-box}.deepimage-gallery-thumb{flex:0 0 66px;width:66px}}
        `),
        h('div', { className: 'deepimage-gallery-main', key: selected.key }, renderImage(selected, '生成的图片')),
        images.length > 1 && h('div', { className: 'deepimage-gallery-thumbs', 'aria-label': '选择图片' },
          ...images.map((image, index) => h('button', { key: image.key, type: 'button', className: 'deepimage-gallery-thumb', 'aria-label': `查看第 ${index + 1} 张图片`, 'aria-pressed': image.key === selected.key, onClick: () => setSelectedKey(image.key) }, renderImage(image, '')))))
    }

    let videoPreviewRemote
    let videoPreviewMountFailed = false
    const videoPreviewListeners = new Set()
    const videoPreviewCodec = { mode: 'strict', typeSymbol: 'deepoperation#video-preview-request', create: () => ({ parse: value => value }) }
    const videoPreviewDescriptor = { id: 'deepoperation/video-preview', service: 'deepOperationVideoPreview', namespace: 'deepOperationVideoPreview', method: 'request', invocation: { kind: 'direct' }, parameters: [{ name: 'request', wire: 'request', source: 'json', codec: videoPreviewCodec }], result: { mode: 'strict', typeSymbol: 'deepoperation#video-preview-response', create: () => ({ parse: value => value }) } }
    async function previewRequest(input) {
      if (!videoPreviewRemote?.deepOperationVideoPreview) throw new Error('视频预览服务尚未就绪。')
      const response = await videoPreviewRemote.deepOperationVideoPreview.request(input)
      if (!response.ok) throw new Error(response.error?.message || '视频预览失败。')
      return response.value
    }
    function generatedVideos(calls) {
      const videos = [], seen = new Set()
      const visit = call => {
        if (!call) return
        const content = call.content || []
        const videoResult = ['generate_video', 'check_video_task'].includes(call.name) || (!call.name && content.some(part => part?.type === 'text' && /^Video generation completed with /.test(part.text || '')))
        if (call.kind === 'tool-result' && videoResult && !call.isError) for (const part of content) {
          let video
          if (part?.type === 'file' && part.attachment && /\.(mp4|webm|mov)$/i.test(part.attachment.name || '')) video = { attachment: part.attachment, key: `file:${part.attachment.attachmentId}` }
          if (part?.type === 'text' && typeof part.text === 'string') {
            const match = /^Video URL: (https?:\/\/\S+)$/m.exec(part.text)
            if (match) { try { const url = new URL(match[1]); if (!url.username && !url.password && ['http:', 'https:'].includes(url.protocol)) video = { url: url.href, key: `url:${url.href}` } } catch {} }
          }
          if (video && !seen.has(video.key)) { seen.add(video.key); videos.push(video) }
        }
        for (const child of call.subCalls || []) visit(child)
      }
      for (const entry of calls) visit(entry.root)
      return videos
    }
    function GeneratedVideo({ video }) {
      const [url, setUrl] = React.useState(video.url || '')
      const [error, setError] = React.useState('')
      const [ready, setReady] = React.useState(Boolean(videoPreviewRemote?.deepOperationVideoPreview))
      const [unavailable, setUnavailable] = React.useState(videoPreviewMountFailed)
      const [progress, setProgress] = React.useState(0)
      React.useEffect(() => {
        const update = () => { setReady(Boolean(videoPreviewRemote?.deepOperationVideoPreview)); setUnavailable(videoPreviewMountFailed) }
        videoPreviewListeners.add(update); update()
        return () => videoPreviewListeners.delete(update)
      }, [])
      React.useEffect(() => {
        if (video.url) { setUrl(video.url); return }
        if (!video.attachment || !ready) return
        let active = true, handle, blobUrl
        setUrl(''); setError(''); setProgress(0)
        ;(async () => {
          try {
            const opened = await previewRequest({ action: 'open', attachment: video.attachment })
            handle = opened.handle
            const chunks = []
            while (active) {
              const part = await previewRequest({ action: 'read', handle })
              if (!active) break
              if (part.data) { const raw = atob(part.data); const bytes = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i); chunks.push(bytes) }
              setProgress(part.bytes ? Math.floor(part.read / part.bytes * 100) : 0)
              if (part.done) { handle = undefined; const mime = /\.webm$/i.test(video.attachment.name) ? 'video/webm' : /\.mov$/i.test(video.attachment.name) ? 'video/quicktime' : 'video/mp4'; blobUrl = URL.createObjectURL(new Blob(chunks, { type: mime })); setUrl(blobUrl); break }
            }
          } catch (err) { if (active) setError(err.message || '视频加载失败。') }
          finally { if (handle) void previewRequest({ action: 'close', handle }).catch(() => {}) }
        })()
        return () => { active = false; if (blobUrl) URL.revokeObjectURL(blobUrl) }
      }, [video.key, ready])
      return h('div', { className: 'deepimage-video-preview' }, url
        ? h('video', { controls: true, playsInline: true, preload: 'metadata', src: url, onError: () => setError('视频无法播放，请检查视频格式或链接。') })
        : h('p', { role: 'status' }, error || (unavailable ? '视频预览服务不可用，请查看工具返回的文件。' : ready ? `正在加载视频${progress ? ` ${progress}%` : '…'}` : '正在连接视频预览服务…')),
        url && error && h('p', { role: 'alert' }, error))
    }
    function TurnGeneratedVideos({ turn, sessionId, useChat }) {
      const nodes = useChat(snapshot => snapshot.nodes)
      const source = React.useMemo(() => nodes.turnDataSource(turn.turn, 'tool-call'), [nodes, turn.turn])
      const calls = React.useSyncExternalStore(source.subscribe, source.getSnapshot, source.getSnapshot)
      const videos = generatedVideos(calls)
      if (!videos.length) return null
      return h('div', { className: 'deepimage-turn-videos', 'aria-label': '生成的视频' },
        h('style', null, '.deepimage-turn-videos{display:grid;gap:12px;width:min(100%,720px);margin:10px 0}.deepimage-video-preview video{display:block;max-width:100%;max-height:680px;width:100%;border-radius:16px;background:#111}.deepimage-video-preview p{color:var(--dsw-alias-label-secondary,#6b7280)}'),
        ...videos.map(video => h(GeneratedVideo, { key: video.key, video })))
    }

    const activeMediaCalls = new Set()
    function MediaToolView({ phase, block, loadImage, inspect, openFile, kind = 'image' }) {
      const [now, setNow] = React.useState(() => Date.now())
      const progress = Math.min(95, Math.floor(95 * (1 - Math.exp(-Math.max(0, now - block.time) / 60000))))
      const video = kind === 'video'
      const label = video ? '视频' : '图片'
      const elapsed = Math.max(0, Math.floor((now - block.time) / 1000))
      const elapsedText = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`
      const content = phase === 'result' && Array.isArray(block.content) ? block.content : []
      const outcome = content.find(part => part?.type === 'text' && /^Video outcome: /.test(part.text || ''))?.text.slice(15)
      const hostPath = video && content.map(part => part?.text || '').join('\n').match(/Host file path: ([^\r\n]+)/)?.[1]
      const failed = block.isError || outcome === 'failure'
      const completed = !video || outcome === 'success' || content.some(part => part?.type === 'file' || /^Video URL: https?:/.test(part?.text || ''))
      const failureReason = failed && content.find(part => part?.type === 'text' && typeof part.text === 'string' && !part.text.startsWith('Video outcome: '))?.text
      React.useEffect(() => {
        if (phase === 'start') {
          if (block.callId) {
            if (activeMediaCalls.size >= 128) activeMediaCalls.delete(activeMediaCalls.values().next().value)
            activeMediaCalls.add(block.callId)
          }
          setNow(Date.now())
          const timer = setInterval(() => setNow(Date.now()), 1000)
          return () => clearInterval(timer)
        }
        if (phase === 'result' && activeMediaCalls.delete(block.callId) && failed) {
          notifyOperationError(`${label}生成失败`, failureReason || '请查看工具详情。')
        }
      }, [phase, block.callId, failed, failureReason, label])
      return h('div', { className: 'deepimage-tool' },
        h('style', null, `
          .deepimage-tool{max-width:356px;margin:8px 0;color:var(--dsw-alias-label-primary,inherit);font:var(--dsw-font-s-14,14px/22px sans-serif)}
          .deepimage-loading{position:relative;overflow:hidden;width:100%;aspect-ratio:1;border-radius:30px;background:var(--dsw-alias-settings-card-fill,#f2f2f2)}
          .deepimage-dots{position:absolute;inset:0;background-image:radial-gradient(circle,rgba(90,97,110,.43) 1px,transparent 1.2px);background-size:12px 12px;mask-image:radial-gradient(ellipse at 67% 48%,#000 0%,transparent 70%);-webkit-mask-image:radial-gradient(ellipse at 67% 48%,#000 0%,transparent 70%);animation:deepimage-pulse 3s ease-in-out infinite alternate}
          .deepimage-status{position:absolute;right:28px;bottom:28px;display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:112px;min-height:58px;padding:6px 14px;box-sizing:border-box;border:1px solid var(--dsw-alias-border-l4,#dedede);border-radius:999px;background:var(--dsw-alias-bg-layer-1,#fff);box-shadow:0 4px 12px rgba(0,0,0,.06);color:var(--dsw-alias-brand-text,#0068cf)}
          .deepimage-percent{font-size:28px;line-height:30px;font-variant-numeric:tabular-nums}.deepimage-estimate{font-size:11px;line-height:14px;color:var(--dsw-alias-label-secondary,#6b7280)}
          .deepimage-result{overflow-wrap:anywhere;color:var(--dsw-alias-label-secondary,inherit)}.deepimage-result p{margin:4px 0;white-space:pre-wrap}.deepimage-result-image{display:block;max-width:100%;height:auto;border-radius:12px;margin:8px 0}.deepimage-inspect{font:inherit;color:inherit;background:transparent;border:0;padding:4px 0;cursor:pointer;text-decoration:underline}
          @keyframes deepimage-pulse{from{opacity:.45;transform:scale(.98)}to{opacity:1;transform:scale(1.02)}}
          @media(prefers-reduced-motion:reduce){.deepimage-dots{animation:none}}
        `),
        phase !== 'result'
          ? h('div', { className: 'deepimage-loading', role: 'status', 'aria-label': phase === 'start' ? (video ? `正在生成视频，已等待 ${elapsedText}` : '正在生成图片，显示的百分比为估算进度') : `正在准备生成${label}` },
              h('div', { className: 'deepimage-dots', 'aria-hidden': true }),
              h('div', { className: 'deepimage-status', 'aria-hidden': true },
                phase === 'start' ? (video ? h(React.Fragment, null, h('span', null, '视频生成中'), h('span', { className: 'deepimage-estimate' }, `已等待 ${elapsedText}`)) : h(React.Fragment, null, h('span', { className: 'deepimage-percent' }, `${progress}%`), h('span', { className: 'deepimage-estimate' }, '估算进度'))) : h('span', null, '准备中…')))
          : h('div', { className: 'deepimage-result' },
              h('strong', null, failed ? `${label}生成失败` : completed ? `${label}生成完成` : '视频任务尚未完成'),
              ...content.filter(part => (block.isError || (part?.type !== 'image' && (!video || part?.type !== 'file'))) && !(video && part?.type === 'text' && /^Video outcome: /.test(part.text || ''))).map((part, index) => part?.type === 'image' && part.attachment
                ? h(GeneratedImage, { key: index, attachment: part.attachment, loadImage })
                : part?.type === 'text' && typeof part.text === 'string'
                  ? h('p', { key: index }, part.text)
                  : h('p', { key: index }, JSON.stringify(part))),
              hostPath && openFile && h('button', { type: 'button', className: 'deepimage-inspect', onClick: () => openFile(hostPath) }, '打开视频文件'),
              inspect && h('button', { type: 'button', className: 'deepimage-inspect', onClick: inspect }, '查看工具详情')))
    }

    function ImageToolView(props) { return h(MediaToolView, { ...props, kind: 'image' }) }
    function VideoToolView(props) { return h(MediaToolView, { ...props, kind: 'video' }) }

    let skillsRemote
    const skillsRemoteListeners = new Set()
    let officialSkillsRemote
    const officialSkillsRemoteListeners = new Set()
    const officialSkillsCodec = { mode: 'strict', typeSymbol: 'deepimage#skills-request', create: () => ({ parse: value => value }) }
    const officialSkillsDescriptor = { id: 'deepimage/skills-request', service: 'deepImageSkills', namespace: 'deepImageSkills', method: 'request', invocation: { kind: 'direct' }, parameters: [{ name: 'request', wire: 'request', source: 'json', codec: officialSkillsCodec }], result: { mode: 'strict', typeSymbol: 'deepimage#skills-response', create: () => ({ parse: value => value }) } }
    async function officialSkillsRequest(input) {
      if (!officialSkillsRemote?.deepImageSkills) throw new Error('官网技能服务尚未就绪，请稍后重试。')
      const response = await officialSkillsRemote.deepImageSkills.request(input)
      if (!response.ok) throw new Error(response.error?.message || '官网技能请求失败。')
      return response.value
    }
    const skillCodec = { mode: 'strict', typeSymbol: 'deepoperation#skill-request', create: () => ({ parse: value => value }) }
    const skillDescriptor = { id: 'deepoperation/skill-request', service: 'deepOperationSkills', namespace: 'deepOperationSkills', method: 'request', invocation: { kind: 'direct' }, parameters: [{ name: 'request', wire: 'request', source: 'json', codec: skillCodec }], result: { mode: 'strict', typeSymbol: 'deepoperation#skill-response', create: () => ({ parse: value => value }) } }
    async function skillRequest(input) {
      if (!skillsRemote?.deepOperationSkills) throw new Error('技能服务尚未就绪，请稍后重试。')
      const response = await skillsRemote.deepOperationSkills.request(input)
      if (!response.ok) throw new Error(response.error?.message || '技能请求失败。')
      return response.value
    }

    function SkillPreview({ src, icon = false }) {
      const [failed, setFailed] = React.useState(false)
      React.useEffect(() => setFailed(false), [src])
      return h('div', { className: 'skill-cover' + (icon ? ' is-icon' : ''), 'aria-hidden': true },
        src && !failed
          ? h('img', { src, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer', onError: () => setFailed(true) })
          : h('div', { className: 'skill-cover-placeholder' },
              h('svg', { viewBox: '0 0 48 48', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5 },
                h('path', { d: 'M24 7 27.7 19.3 40 23 27.7 26.7 24 39 20.3 26.7 8 23 20.3 19.3 24 7Z' }),
                h('path', { d: 'm36 7 1.5 5L42 13.5 37.5 15 36 20l-1.5-5L30 13.5l4.5-1.5L36 7Z' }))))
    }

    function SkillManager({ artwork = {}, active = true, reveal } = {}) {
      const [items, setItems] = React.useState([])
      const [detail, setDetail] = React.useState(null)
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState('')
      const [tab, setTab] = React.useState('installed')
      const [query, setQuery] = React.useState('')
      const [searched, setSearched] = React.useState('')
      const [page, setPage] = React.useState(1)
      const [catalog, setCatalog] = React.useState(null)
      const [message, setMessage] = React.useState('')
      const [installing, setInstalling] = React.useState('')
      const lastReveal = React.useRef(null)
      const previewFor = item => item.coverUrl || artwork[item.name] || artwork[item.slug]
      const load = async (isCurrent = () => true) => {
        setBusy(true); setError('')
        try {
          const local = await skillRequest({ action: 'list' })
          if (!isCurrent()) return
          setItems(local)
          if (local.some(item => item.source === 'official') && officialSkillsRemote?.deepImageSkills) {
            void officialSkillsRequest({ action: 'list' }).then(catalog => {
              if (!isCurrent()) return
              setItems(current => current.map(item => {
                const match = item.source === 'official' ? catalog.find(entry => entry.slug === item.name) : undefined
                return match?.coverUrl ? { ...item, coverUrl: match.coverUrl } : item
              }))
            }).catch(() => {})
          }
        }
        catch (err) { if (isCurrent()) setError(err.message || '无法读取技能。') }
        finally { if (isCurrent()) setBusy(false) }
      }
      const view = async (name, isCurrent = () => true) => {
        setBusy(true); setError('')
        try {
          const skill = await skillRequest({ action: 'get', name })
          if (!isCurrent()) return false
          setDetail(skill)
          return true
        }
        catch (err) {
          if (isCurrent()) setError(err.message || '无法读取技能详情。')
          return false
        }
        finally { if (isCurrent()) setBusy(false) }
      }
      React.useEffect(() => {
        if (!active) return
        let subscribed = true
        let revealing = false
        const isCurrent = () => subscribed
        const ready = async () => {
          if (!subscribed || revealing || !skillsRemote?.deepOperationSkills) return
          if (!reveal?.name || reveal === lastReveal.current) {
            await load(isCurrent)
            return
          }
          revealing = true
          setTab('installed')
          setDetail(null)
          setMessage('')
          await load(isCurrent)
          if (subscribed) {
            const opened = await view(reveal.name, isCurrent)
            if (subscribed && opened) lastReveal.current = reveal
          }
          revealing = false
        }
        skillsRemoteListeners.add(ready)
        officialSkillsRemoteListeners.add(ready)
        void ready()
        return () => {
          subscribed = false
          skillsRemoteListeners.delete(ready)
          officialSkillsRemoteListeners.delete(ready)
        }
      }, [active, reveal])
      const search = async (term, nextPage = 1) => {
        setBusy(true); setError(''); setMessage('')
        try {
            const all = await officialSkillsRequest({ action: 'list' })
            const needle = term.trim().toLowerCase()
            const matches = all.filter(item => !needle || [item.title, item.slug, item.summary].some(value => String(value || '').toLowerCase().includes(needle)))
            const result = { total: matches.length, items: matches.slice((nextPage - 1) * 12, nextPage * 12).map(item => ({ slug: item.slug, name: item.title, description: item.summary || '', version: item.version, owner: 'deepOperation', coverUrl: item.coverUrl, installedVersion: item.installedVersion, updateAvailable: item.updateAvailable })) }
          setCatalog(result); setSearched(term.trim()); setPage(nextPage)
        }
        catch (err) { setError(/HTTP 404/.test(err.message || '') ? '官网技能商店尚未上线或暂不可用，请稍后重试。' : err.message || '无法读取技能目录。') }
        finally { setBusy(false) }
      }
      const install = async item => {
        if (installing) return
        setInstalling(item.slug); setError(''); setMessage('')
        try {
          const result = await officialSkillsRequest({ action: 'install', slug: item.slug })
          setItems(await skillRequest({ action: 'list' }))
          await search(searched, page)
          setMessage('已安装 ' + (result.name || result.slug) + '。打开新对话即可查找；部分技能可能需要额外配置。')
        } catch (err) {
          const message = err.message || '请稍后重试。'
          setError(message)
          notifyOperationError('技能下载失败', message)
        }
        finally { setInstalling('') }
      }
      return h('section', { className: 'operation-skills', 'aria-label': '技能' },
        h('style', null, `
          .operation-skills { min-width: 0; }
          .operation-skills h2 { margin: 12px 0 4px; font-size: 24px; line-height: 32px; overflow-wrap: anywhere; }
          .operation-skills :is(.skill-description, .skill-message, .skill-command) { color: var(--ink2); }
          .operation-skills .skill-message { margin: 12px 0; }
          .operation-skills .skill-command { margin-top: 20px; }
          .operation-skills .skill-content {
            padding: 16px; border: 1px solid var(--line); border-radius: var(--r-md);
            background: var(--card); white-space: pre-wrap; overflow-wrap: anywhere; font: inherit;
          }
          .operation-skills .skill-tabs { display: flex; gap: 24px; border-bottom: 1px solid var(--line); }
          .operation-skills .skill-tabs button { padding: 8px 0; border-bottom: 2px solid transparent; color: var(--ink2); }
          .operation-skills .skill-tabs button[aria-pressed=true] { border-color: var(--ink); color: var(--ink); font-weight: 600; }
          .operation-skills :is(.skill-toolbar, .skill-search) { display: flex; align-items: center; gap: 8px; margin: 14px 0; }
          .operation-skills .skill-toolbar { justify-content: space-between; }
          .operation-skills .skill-search input {
            flex: 1; min-width: 0; padding: 7px 12px; border: 1px solid var(--line-strong);
            border-radius: var(--r-md); background: var(--card);
          }
          .operation-skills .skill-grid {
            display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr)); gap: 14px;
          }
          .operation-skills .skill-card {
            display: flex; flex-direction: column; min-width: 0; overflow: hidden; padding: 0;
            border: 1px solid var(--line); border-radius: var(--r-lg); background: var(--card);
          }
          .operation-skills button.skill-card:not(:disabled):hover { border-color: var(--line-strong); background: var(--hover); }
          .operation-skills .skill-cover {
            display: grid; place-items: center; width: 100%; aspect-ratio: 1.8; overflow: hidden; background: #171c2f;
          }
          .operation-skills .skill-cover img { display: block; width: 100%; height: 100%; object-fit: cover; }
          .operation-skills .skill-cover.is-icon { background: linear-gradient(135deg, #222b42, #131726); }
          .operation-skills .skill-cover.is-icon img { width: 72px; height: 72px; max-width: 35%; max-height: 65%; object-fit: contain; border-radius: var(--r-md); }
          .operation-skills .skill-cover-placeholder {
            display: grid; place-items: center; width: 100%; height: 100%; color: #b3c6e2;
            background: radial-gradient(circle at 76% 22%, #57759a 0%, transparent 35%), linear-gradient(135deg, #22324a, #101622);
          }
          .operation-skills .skill-cover-placeholder svg { width: 48px; height: 48px; opacity: .8; }
          .operation-skills .skill-card-body {
            display: flex; flex: 1; flex-direction: column; align-items: flex-start; gap: 8px; min-width: 0; padding: 14px 16px 16px;
          }
          .operation-skills .skill-card-body :is(strong, span) { overflow-wrap: anywhere; }
          .operation-skills .skill-card-body > span {
            display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; color: var(--ink2);
          }
          .operation-skills .skill-card-body small { margin-top: auto; color: var(--ink2); }
          .operation-skills .skill-actions {
            display: flex; width: 100%; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-top: 4px;
          }
          .operation-skills .skill-actions a { color: var(--accent); text-decoration: none; }
          .operation-skills .skill-pages { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px; margin: 20px 0; }
        `),
        detail
          ? h(React.Fragment, null,
              h('button', { type: 'button', className: 'md-btn is-small', onClick: () => setDetail(null) }, '关闭详情'),
              h('h2', null, detail.name, help(detail.name, detail.description)),
              h('p', { className: 'skill-command' }, '对话中使用：', h('code', null, `/${detail.name}`)),
              h('pre', { className: 'skill-content' }, detail.content))
          : h(React.Fragment, null,
              h('div', { className: 'skill-tabs' },
                h('button', { type: 'button', 'aria-pressed': tab === 'installed', onClick: () => { setTab('installed'); setError(''); setMessage(''); void load() } }, '已安装'),
                h('button', { type: 'button', 'aria-pressed': tab === 'catalog', onClick: () => { setTab('catalog'); setError(''); setMessage(''); if (!catalog) void search('') } }, '技能广场')),
              tab === 'installed'
                ? h('div', { className: 'skill-toolbar' }, h('strong', null, '本地技能'), h('button', { type: 'button', className: 'md-btn is-small', disabled: busy, onClick: () => load() }, '刷新'))
                : h(React.Fragment, null,
                    h('form', { className: 'skill-search', onSubmit: event => { event.preventDefault(); void search(query) } },
                      h('input', { value: query, onChange: event => setQuery(event.target.value), placeholder: '搜索技能', 'aria-label': '搜索技能' }),
                      h('button', { type: 'submit', className: 'md-btn', disabled: busy }, '搜索'))),
              error && h('p', { role: 'alert', className: 'skill-message' }, error),
              message && h('p', { role: 'status', className: 'skill-message' }, message),
              busy && h('p', { role: 'status', className: 'skill-message' }, '正在读取技能…'),
              !busy && !error && tab === 'installed' && !items.length && h('p', { className: 'skill-message' }, '暂无技能。'),
              !busy && !error && tab === 'catalog' && catalog && !catalog.items.length && h('p', { className: 'skill-message' }, !searched ? '官网暂未发布技能。' : '没有找到相关技能。'),
              tab === 'installed' && h('div', { className: 'skill-grid' }, ...items.map(item =>
                h('button', { type: 'button', key: item.name, className: 'skill-card', disabled: busy, onClick: () => view(item.name) },
                  h(SkillPreview, { src: previewFor(item), icon: !!item.coverUrl && item.source === 'skillhub' }),
                  h('div', { className: 'skill-card-body' }, h('strong', null, item.name))))),
              tab === 'catalog' && catalog && h(React.Fragment, null,
                h('div', { className: 'skill-grid' }, ...catalog.items.map(item =>
                  h('article', { key: item.slug, className: 'skill-card' },
                    h(SkillPreview, { src: previewFor(item) }),
                    h('div', { className: 'skill-card-body' }, h('strong', null, item.name, help(item.name, item.description)), h('small', null, [item.owner, item.version].filter(Boolean).join(' · ')),
                      h('div', { className: 'skill-actions' },
                        h('a', { href: 'https://deepoperation.aikna.cn/skills/' + encodeURIComponent(item.slug), target: '_blank', rel: 'noopener noreferrer' }, '查看来源 ↗'),
                        h('button', { type: 'button', className: 'md-btn is-small', disabled: !!installing || busy || !item.owner || !item.version || (item.installedVersion && !item.updateAvailable), onClick: () => install(item) }, installing === item.slug ? '下载中…' : item.installedVersion ? (item.updateAvailable ? '更新技能' : '已安装') : '下载技能')))))),
                catalog.total > 0 && h('div', { className: 'skill-pages' },
                  h('button', { type: 'button', className: 'md-btn is-small', disabled: busy || page <= 1, onClick: () => search(searched, page - 1) }, '上一页'),
                  h('span', null, '第 ' + page + ' 页'),
                  h('button', { type: 'button', className: 'md-btn is-small', disabled: busy || page * 12 >= catalog.total, onClick: () => search(searched, page + 1) }, '下一页')))))
    }

    function createDeskSkillManager(posters, platformImages = {}) {
      const artwork = {
        'deepoperation-content-plan': posters.gateway,
        'deepoperation-visual': posters.workspace,
        'deepoperation-xiaohongshu': platformImages.xiaohongshu,
        'deepoperation-douyin': platformImages.douyin,
      }
      return function DeskSkillManager({ active = true, reveal } = {}) {
        return h(SkillManager, { artwork, active, reveal })
      }
    }

    const defaultMobileServerUrl = 'https://distance.aikna.cn'
    const mobileAuthorizationTitle = '手机访问授权已失效'
    const mobileAuthorizationMessage = '重新授权后即可恢复手机访问。如原配对失效，请在手机上重新扫码。'

    function MobileBinding({ mediaForm, onLogin }) {
      const remote = React.useSyncExternalStore(subscribeMobileRemote, () => mobileRemote, () => mobileRemote)
      const [state, setState] = React.useState(null), [error, setError] = React.useState(null), [busy, setBusy] = React.useState(false)
      const [statusError, setStatusError] = React.useState('')
      const [pairing, setPairing] = React.useState(null)
      const [retrySeconds, setRetrySeconds] = React.useState(0)
      const retryAt = error?.retryAt
      React.useEffect(() => {
        if (!retryAt) return
        const timer = setInterval(() => {
          const seconds = Math.max(0, Math.ceil((retryAt - Date.now()) / 1000))
          setRetrySeconds(seconds)
          if (seconds === 0) clearInterval(timer)
        }, 1000)
        return () => clearInterval(timer)
      }, [retryAt])
      const subscribe = React.useCallback(listener => mediaForm.subscribe(listener), [mediaForm])
      const getSnapshot = React.useCallback(() => mediaForm.getSnapshot(), [mediaForm])
      const snapshot = React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
      const account = snapshot.status === 'ready' ? snapshot.value?.newApiAccount : null
      const userId = account?.id
      const mounted = React.useRef(true), inflight = React.useRef(false), actionInFlight = React.useRef(false)
      const call = async input => {
        if (!remote?.deepOperationMobile) throw new Error('手机绑定服务尚未就绪，请稍后重试。')
        const result = await remote.deepOperationMobile.request(input)
        if (!result.ok) throw new Error(result.error?.message || '手机访问服务暂不可用。')
        return result.value
      }
      const refresh = async () => {
        if (inflight.current) return
        inflight.current = true
        try { const value = await call({ action: 'status' }); if (mounted.current) { setState(value); setStatusError('') } }
        catch (e) { if (mounted.current) setStatusError(e.message || '请稍后重试。') }
        finally { inflight.current = false }
      }
      React.useEffect(() => {
        mounted.current = true; void refresh()
        const timer = setInterval(() => { if (document.visibilityState === 'visible') void refresh() }, 5000)
        return () => { mounted.current = false; clearInterval(timer) }
      }, [remote])
      const action = async input => {
        const authAction = input.action === 'enable' || input.action === 'reauthorize'
        if (actionInFlight.current || (authAction && retrySeconds > 0)) return
        actionInFlight.current = true
        setBusy(true); setError(null); setRetrySeconds(0)
        try {
          const result = await call(input)
          if (!mounted.current) return
          if (input.action === 'pair') setPairing(result)
          else if (authAction || input.action === 'disable') {
            setState(result); setStatusError('')
            if (input.action !== 'enable') setPairing(null)
            if (input.action === 'enable' && operationNotices.error?.title === '开启手机访问失败') setOperationNotice('error', null)
            if (input.action === 'reauthorize') {
              if (result.authorizationRequired) {
                const message = '远程服务仍拒绝设备凭据，请稍后重试。'
                setError({ message })
                notifyOperationError('重新授权失败', message)
              } else if (operationNotices.error?.title === '重新授权失败') setOperationNotice('error', null)
            }
          } else await refresh()
        } catch (e) {
          if (mounted.current) {
            const failure = { enable: '开启手机访问失败', reauthorize: '重新授权失败', disable: '关闭手机访问失败', pair: '生成配对码失败', decision: '处理配对请求失败', revoke: '撤销手机访问失败' }[input.action]
            const message = e.message || '请稍后重试。'
            if (authAction && /HTTP 429\b/.test(message)) {
              const seconds = Number(/(\d+)\s*秒后重试/.exec(message)?.[1] || 60)
              setRetrySeconds(seconds)
              setError({ message: '认证请求过于频繁。', retryAt: Date.now() + seconds * 1000 })
              notifyOperationError(failure, '认证请求过于频繁。请等倒计时结束后重试。')
              return
            }
            const loginRequired = authAction && (isExpiredNewApiSession(e) || /登录会话.*(?:重新登录|失效|无效)/.test(message))
            setError({ message: `${failure}。${message}`, loginRequired })
            if (loginRequired) notifyLoginRequired(input.userId, message)
            else notifyOperationError(failure, message)
          }
        }
        finally { actionInFlight.current = false; if (mounted.current) setBusy(false) }
      }
      const enabled = state?.enabled === true
      const authorizationRequired = state?.authorizationRequired === true && state.userId === userId
      const pending = enabled ? state.pending || [] : []
      const clients = enabled ? state.clients || [] : []
      const formUnavailable = snapshot.status !== 'ready' && snapshot.status !== 'loading'
      const needsLogin = snapshot.status === 'ready' && (!userId || error?.loginRequired)
      const reauthorize = () => action({ action: 'reauthorize', userId })
      const recoveryAction = React.useRef(reauthorize)
      recoveryAction.current = reauthorize
      React.useEffect(() => {
        if (!authorizationRequired || needsLogin) return
        setPairing(null)
        const notice = { title: mobileAuthorizationTitle, message: mobileAuthorizationMessage,
          action: { label: '重新授权这台电脑', run: () => recoveryAction.current() } }
        setOperationNotice('mobile', notice)
        return () => { if (operationNotices.mobile === notice) setOperationNotice('mobile', null) }
      }, [authorizationRequired, needsLogin, userId])
      const computerOnline = enabled && state.host?.online && !statusError && !authorizationRequired
      const computerStatus = authorizationRequired ? '授权已失效'
        : statusError ? '状态待确认'
        : snapshot.status === 'loading' || (userId && !state) ? '正在读取状态…'
        : !enabled ? '手机访问未开启'
        : computerOnline ? '已连接'
        : state.host?.reconnecting ? '正在重连' : '未连接'
      const button = (label, onClick, variant = '', disabled = false) =>
        h('button', { type: 'button', className: `md-btn ${variant}`, disabled: busy || disabled, onClick }, label)
      const deviceIcon = computer => h('span', { className: 'dop-mobile-device-icon', 'aria-hidden': true },
        h('svg', { viewBox: '0 0 24 24', width: 18, height: 18, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' },
          computer
            ? h(React.Fragment, null, h('rect', { x: 3, y: 4, width: 18, height: 13, rx: 2 }), h('path', { d: 'M12 17v3m-4 0h8' }))
            : h(React.Fragment, null, h('rect', { x: 7, y: 3, width: 10, height: 18, rx: 2 }), h('path', { d: 'M11 17.5h2' }))))
      const deviceRow = ({ key, name, status, tone, computer, controls }) =>
        h('li', { key, className: 'dop-mobile-row' },
          deviceIcon(computer),
          h('div', { className: 'dop-mobile-device-name' },
            h('strong', null, name),
            h('span', { className: `dop-mobile-status ${tone || ''}`, role: computer ? 'status' : undefined }, status)),
          controls && h('div', { className: 'dop-mobile-actions' }, ...controls))
      return h('section', { className: 'dop-mobile', 'aria-label': '手机绑定' },
        h('style', null, `
          .dop-mobile{display:grid;gap:20px;padding:24px;color:var(--ink,var(--dsw-alias-label-primary))}
          .dop-mobile :is(h2,h3,p,ul){margin:0}
          .dop-mobile h2{font-size:24px;line-height:32px;font-weight:650}
          .dop-mobile h3{font-size:14px;line-height:22px;font-weight:600}
          .dop-mobile-head,.dop-mobile-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
          .dop-mobile-head{justify-content:space-between;gap:12px}
          .dop-mobile .md-btn:disabled{cursor:not-allowed}
          .dop-mobile-devices,.dop-mobile-pairing{min-width:0;border:1px solid var(--line,var(--dsw-alias-border-l2));border-radius:var(--r-lg,16px);background:var(--card,var(--dsw-alias-bg-layer-2))}
          .dop-mobile-devices h3{padding:14px 16px;border-bottom:1px solid var(--line,var(--dsw-alias-border-l2))}
          .dop-mobile-devices ul{padding:0;list-style:none}
          .dop-mobile-row{display:flex;align-items:center;gap:12px;min-width:0;padding:12px 16px}
          .dop-mobile-row+.dop-mobile-row,.dop-mobile-empty{border-top:1px solid var(--line,var(--dsw-alias-border-l2))}
          .dop-mobile-device-icon{display:grid;place-items:center;flex:none;width:36px;height:36px;border-radius:var(--r-sm,8px);background:var(--hover,var(--dsw-alias-interactive-bg-hover));color:var(--ink2,var(--dsw-alias-label-secondary))}
          .dop-mobile-device-name{display:grid;flex:1;min-width:0;gap:2px;overflow-wrap:anywhere}
          .dop-mobile-device-name strong{font-weight:600}
          .dop-mobile-status,.dop-mobile-empty,.dop-mobile-pairing p{color:var(--ink2,var(--dsw-alias-label-secondary));font-size:12px}
          .dop-mobile-status{display:flex;align-items:center;gap:6px}
          .dop-mobile-status::before{content:'';flex:none;width:6px;height:6px;border-radius:50%;background:var(--ink3,var(--dsw-alias-label-tertiary))}
          .dop-mobile-status.is-online::before{background:#159764}
          .dop-mobile-status.is-pending::before{background:#c4831b}
          .dop-mobile .dop-mobile-empty{padding:12px 16px}
          .dop-mobile-pairing{display:flex;align-items:center;flex-wrap:wrap;gap:16px;padding:16px}
          .dop-mobile-pairing img{display:block;width:120px;max-width:100%;height:auto;border-radius:var(--r-sm,8px);background:#fff}
          .dop-mobile-pairing-copy,.dop-mobile-feedback{display:grid;gap:6px;justify-items:start}
          .dop-mobile [role=alert]{color:var(--dsw-alias-label-danger,#b43f3f);overflow-wrap:anywhere}
          @media(max-width:520px){.dop-mobile{padding:16px}.dop-mobile-row{flex-wrap:wrap}.dop-mobile-row .dop-mobile-actions{flex-basis:100%;padding-left:48px}}
        `),
        h('header', { className: 'dop-mobile-head' },
          h('h2', null, '手机绑定'),
          h('div', { className: 'dop-mobile-actions' },
            needsLogin ? button('登录账户', onLogin, 'is-primary')
              : enabled ? h(React.Fragment, null,
                button('关闭手机访问', () => action({ action: 'disable' })),
                authorizationRequired
                  ? button(busy ? '正在重新授权…' : retrySeconds > 0 ? `${retrySeconds} 秒后重试` : '重新授权这台电脑', reauthorize, 'is-primary', retrySeconds > 0)
                  : button(pairing ? '更新配对码' : '配对手机', () => action({ action: 'pair' }), 'is-primary'))
              : state && userId && button(busy ? '正在开启…' : retrySeconds > 0 ? `${retrySeconds} 秒后重试` : '开启手机访问', () => action({ action: 'enable', serverUrl: defaultMobileServerUrl, userId }), 'is-primary', retrySeconds > 0))),
        (authorizationRequired || error || statusError || formUnavailable || (needsLogin && newApiNotice)) &&
          h('div', { className: 'dop-mobile-feedback' },
            authorizationRequired && h('p', null, mobileAuthorizationMessage),
            error && h('p', { role: 'alert' }, error.message),
            !error && needsLogin && newApiNotice && h('p', { role: 'alert' }, newApiNotice),
            formUnavailable && h('p', { role: 'alert' }, '无法读取账户登录状态。'),
            statusError && h('p', { role: 'alert' }, statusError),
            statusError && !authorizationRequired && button('重试', refresh, 'is-small')),
        enabled && !authorizationRequired && pairing && h('section', { className: 'dop-mobile-pairing', 'aria-label': '配对手机' },
          h('img', { src: pairing.qr, alt: '手机配对二维码' }),
          h('div', { className: 'dop-mobile-pairing-copy' },
            h('h3', null, '使用手机 App 扫码'),
            h('p', null, '用同一账号登录手机 App，扫码后在设备列表中确认。'),
            h('p', null, '有效期至 ', new Date(pairing.expiresAt).toLocaleTimeString()),
            button('复制配对码', () => navigator.clipboard.writeText(pairing.uri).catch(() => setError({ message: '复制失败，请使用二维码。' })), 'is-small'))),
        h('section', { className: 'dop-mobile-devices', 'aria-label': '设备列表' },
          h('h3', null, '设备列表'),
          h('ul', { role: 'list' },
            deviceRow({ key: 'computer', name: '这台电脑', status: computerStatus, tone: computerOnline ? 'is-online' : '', computer: true }),
            ...pending.map(item => deviceRow({ key: `pending-${item.id}`, name: item.client.name, status: '待确认配对', tone: 'is-pending',
              controls: [
                button('拒绝', () => action({ action: 'decision', id: item.id, approve: false }), 'is-small'),
                button('允许配对', () => action({ action: 'decision', id: item.id, approve: true }), 'is-small'),
              ] })),
            ...clients.map(item => deviceRow({ key: `client-${item.deviceId}`, name: item.name,
              status: statusError ? '状态待确认' : item.online ? '在线' : '离线', tone: item.online && !statusError ? 'is-online' : '',
              controls: [button('撤销访问', () => action({ action: 'revoke', id: item.deviceId }), 'is-small')] }))),
          !pending.length && !clients.length && !statusError && !authorizationRequired && (state || needsLogin) &&
            h('p', { className: 'dop-mobile-empty' }, needsLogin ? '登录后可配对手机' : enabled ? '暂无已配对手机' : '开启手机访问后可配对手机')))
    }

    function createIntegratedHome(posters) {
      return function IntegratedHome(props) {
        const [screen, setScreen] = React.useState('home')
        const [visited, setVisited] = React.useState([])
        const [returnToMobile, setReturnToMobile] = React.useState(false)
        const open = (key, fromMobile = false) => { setVisited(old => old.includes(key) ? old : [...old, key]); setReturnToMobile(fromMobile); setScreen(key) }
        React.useEffect(() => { if (props.openSettings && props.WorkbenchSettings) { open('workbench'); props.onSettingsOpened?.() } }, [props.openSettings, props.WorkbenchSettings])
        const [loginRequest, setLoginRequest] = React.useState(null)
        React.useEffect(() => {
          if (!props.gatewayRequest) return
          setLoginRequest(props.gatewayRequest)
          open('gateway')
          props.onGatewayOpened()
        }, [props.gatewayRequest])
        return h('div', { className: screen === 'gateway' ? 'operation-shell is-model-config' : 'operation-shell' },
          h('style', null, `
            .operation-shell{max-width:760px;color:var(--dsw-alias-label-primary,inherit);font:var(--dsw-font-s-14,14px/22px sans-serif)}
            .operation-shell.is-model-config{height:100%;max-height:100dvh;display:flex;flex-direction:column}
            .is-model-config > .operation-backbar{flex:none}
            .operation-model-config:not([hidden]),.operation-model-config > .media-settings,.operation-model-config [role=tabpanel]:not([hidden]),.operation-model-config .media-section{display:flex;flex:1 1 auto;flex-direction:column;min-height:0}
            .operation-model-config > .media-settings{overflow-y:auto}
            .operation-model-config .media-settings > :not([role=tabpanel]),.operation-model-config .media-section > :not(.model-catalog-list,.media-card-list){flex:none}
            .operation-model-config .media-section > :is(.model-catalog-list,.media-card-list){min-height:0;overflow-y:auto;overscroll-behavior-y:contain;scrollbar-gutter:stable}
            .operation-model-config [role=tabpanel]:has(.media-section){min-height:9rem}
            .operation-model-config .media-card-list .media-model-list{max-height:none;overflow:visible}
            @media(max-height:750px){
              .is-model-config > .operation-backbar{padding-top:4px}
              .is-model-config .operation-back{padding-block:3px}
              .operation-model-config > .media-settings{padding-block:8px}
              .operation-model-config .media-newapi{margin-top:8px;padding-block:10px}
              .operation-model-config .media-tabs{margin-top:8px}
              .operation-model-config .media-section{margin-top:12px}
              .operation-model-config .media-heading{margin-bottom:6px}
              .operation-model-config .model-catalog-filters{margin-block:6px}
            }
            .operation-landing{padding:24px}.operation-landing h2,.operation-landing p{margin:0}.operation-landing h2{font-size:24px;line-height:32px;letter-spacing:-.02em}
            .operation-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:28px}.operation-card{display:flex;flex-direction:column;min-width:0;padding:0;border:1px solid var(--dsw-alias-settings-card-stroke,#ddd);border-radius:16px;overflow:hidden;background:var(--dsw-alias-bg-layer-1,transparent);color:inherit;text-align:left;font:inherit;cursor:pointer;transition:border-color .18s,transform .18s,box-shadow .18s}.operation-card:hover{border-color:var(--dsw-alias-label-secondary,#888);transform:translateY(-2px);box-shadow:0 10px 24px #00000016}.operation-card:active{transform:translateY(0)}.operation-card:focus-visible{outline:2px solid var(--dsw-alias-brand-text,#4263d9);outline-offset:3px}
            .operation-poster{display:block;width:100%;aspect-ratio:1.35;object-fit:cover;background:#171c2f}.operation-copy{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 20px}.operation-copy strong{display:block;font-size:16px;line-height:24px}.operation-copy span{display:block;margin-top:3px;color:var(--dsw-alias-label-secondary,#6b7280);font-size:12px;line-height:19px}.operation-arrow{flex:none;font-size:18px;color:var(--dsw-alias-label-secondary,#6b7280)}
            .operation-manage{display:flex;width:100%;align-items:center;justify-content:space-between;gap:12px;margin-top:16px;padding:18px 20px;border:1px solid var(--dsw-alias-settings-card-stroke,#ddd);border-radius:14px;background:var(--dsw-alias-bg-layer-1,transparent);color:inherit;text-align:left;font:inherit;cursor:pointer}.operation-manage:hover{border-color:var(--dsw-alias-label-secondary,#888)}.operation-manage:focus-visible{outline:2px solid var(--dsw-alias-brand-text,#4263d9);outline-offset:3px}.operation-manage strong,.operation-manage small{display:block}.operation-manage strong{font-size:16px}.operation-manage small{margin-top:3px;color:var(--dsw-alias-label-secondary,#6b7280);font-size:12px}
            .operation-backbar{padding:24px 24px 0}.operation-back{padding:6px 0;border:0;background:none;color:var(--dsw-alias-label-secondary,#6b7280);font:inherit;cursor:pointer}.operation-back:hover{color:var(--dsw-alias-label-primary,inherit)}.operation-back:focus-visible{outline:2px solid var(--dsw-alias-brand-text,#4263d9);outline-offset:3px;border-radius:2px}
            .operation-management{padding:24px}.operation-management h2{margin:0;font-size:24px;line-height:32px}.operation-management .media-update{margin-top:20px;padding:16px;border:1px solid var(--dsw-alias-settings-card-stroke,#ddd);border-radius:12px}.operation-management .media-update-head{display:flex;align-items:center;justify-content:space-between;gap:12px}.operation-management .media-update p{margin:6px 0 0;color:var(--dsw-alias-label-secondary,#6b7280);font-size:13px;line-height:20px}.operation-management .media-form-button{flex-shrink:0;white-space:nowrap;padding:8px 14px;border:1px solid var(--dsw-alias-border-l3,#ddd);border-radius:8px;background:transparent;color:inherit;cursor:pointer;font:inherit}.operation-management .media-form-button:disabled{opacity:.5;cursor:not-allowed}.operation-management .media-form-primary{background:var(--dsw-alias-brand-primary,#4d6bfe);border-color:transparent;color:white}.operation-management .media-release-notes{margin-top:16px;padding-top:14px;border-top:1px solid var(--dsw-alias-border-l3,#ddd)}.operation-management .media-release-notes pre{font:inherit;font-size:13px;white-space:pre-wrap;overflow-wrap:anywhere}.operation-management .media-release-notes a{font-size:13px;color:var(--dsw-alias-brand-text,#4263d9)}.operation-management .media-update-message{overflow-wrap:anywhere;white-space:pre-wrap}
            @media(max-width:520px){.operation-landing{padding:16px}.operation-backbar{padding:16px 16px 0}.operation-grid{grid-template-columns:1fr;gap:12px;margin-top:20px}.operation-poster{aspect-ratio:1.8}}
            @media(max-width:360px){.operation-management{padding:16px}.operation-management .media-update-head{align-items:flex-start;flex-direction:column}}
            @media(prefers-reduced-motion:reduce){.operation-card{transition:none}}
          `),
          h('section', { className: 'operation-landing', hidden: screen !== 'home' },
            h('h2', null, '工具'),
            h('div', { className: 'operation-grid' },
              ...[['gateway', '模型配置', posters.gateway], ['mobile', '手机绑定', posters.mobile]].map(([key, title, image]) =>
                h('button', { key, type: 'button', className: 'operation-card', onClick: () => open(key) },
                  h('img', { className: 'operation-poster', src: image, alt: '', draggable: false }),
                  h('div', { className: 'operation-copy' }, h('div', null, h('strong', null, title)), h('span', { className: 'operation-arrow', 'aria-hidden': true }, '↗'))))),
            props.WorkbenchSettings && h('button', { type: 'button', className: 'operation-manage', onClick: () => open('workbench') }, h('div', null, h('strong', null, '工作台设置')), h('span', { className: 'operation-arrow', 'aria-hidden': true }, '↗')),
            h('button', { type: 'button', className: 'operation-manage', onClick: () => open('management') }, h('div', null, h('strong', null, '插件管理')), h('span', { className: 'operation-arrow', 'aria-hidden': true }, '↗'))),
          screen !== 'home' && h('div', { className: 'operation-backbar' }, h('button', { type: 'button', className: 'operation-back', onClick: () => setScreen(screen === 'gateway' && returnToMobile ? 'mobile' : 'home') }, screen === 'gateway' && returnToMobile ? '← 返回手机绑定' : '← 返回 deepOperation')),
          screen === 'mobile' && h(MobileBinding, { mediaForm: props.form, onLogin: () => open('gateway', true) }),
          visited.includes('gateway') && h('div', { className: 'operation-model-config', hidden: screen !== 'gateway' }, h(MediaSettings, { ...props, title: '模型配置', showManagement: false, loginRequest })),
          visited.includes('workbench') && props.WorkbenchSettings && h('div', { hidden: screen !== 'workbench' }, h(props.WorkbenchSettings, { DefaultModels: props.defaultModels, active: props.active && screen === 'workbench' })),
          visited.includes('management') && h('div', { className: 'operation-management', hidden: screen !== 'management' }, h('h2', null, '插件管理'), h(UpdatePanel)))
      }
    }

    function help(name, text) {
      if (!text) return null
      return h(Tooltip, { label: text, side: 'top', delayMs: 120, focusDelayMs: 0, openOnClick: true, portal: true },
        h('button', { type: 'button', className: 'model-help-trigger', 'aria-label': name + '说明' }, '?'))
    }
    const catalogKinds = { chat: '对话', image: '图片生成', video: '视频生成', audio: '语音合成', asr: '语音识别', embedding: '向量化（Embedding）', rerank: '重排（Rerank）', ocr: '文字识别', other: '其他' }
    const inputNames = { text: '文本', image: '图片', audio: '音频', video: '视频', file: '文件' }
    function inputLabel(inputs) {
      if (!inputs?.length) return '输入未声明'
      return (inputs.length > 1 ? '多模态' : '单模态') + ' · ' + inputs.map(v => inputNames[v] || v).join(' / ')
    }
    function CatalogModels({ account }) {
      const [query, setQuery] = React.useState('')
      const [kind, setKind] = React.useState('')
      const [modality, setModality] = React.useState('')
      const rows = Object.entries(account?.modelDetails || {})
      const visible = rows.filter(([id, entry]) => {
        const count = entry.inputs?.length || 0
        const mode = count > 1 ? 'multi' : count === 1 ? 'single' : 'unknown'
        return (!kind || kind === entry.category) && (!modality || modality === mode) &&
          (!query.trim() || [id, entry.description, catalogKinds[entry.category]].some(text => text?.toLowerCase().includes(query.trim().toLowerCase())))
      })
      return h('section', { className: 'media-section' },
        h('div', { className: 'media-heading' }, h('h3', null, '模型目录', help('输入能力', '按中转站公布的输入、已知模型规格或视频接口支持的素材类型区分。缺少依据时显示“输入未声明”。'))),
        h('div', { className: 'model-catalog-filters' },
          h('input', { type: 'search', 'aria-label': '搜索模型目录', placeholder: '搜索型号或用途', value: query, onChange: e => setQuery(e.target.value) }),
          h('select', { 'aria-label': '模型用途', value: kind, onChange: e => setKind(e.target.value) }, h('option', { value: '' }, '全部用途'), Object.entries(catalogKinds).map(([id, label]) => h('option', { key: id, value: id }, label))),
          h('select', { 'aria-label': '输入模态', value: modality, onChange: e => setModality(e.target.value) }, [['', '全部输入'], ['multi', '多模态'], ['single', '单模态'], ['unknown', '输入未声明']].map(([value,label]) => h('option', { key: value, value }, label)))),
        visible.length ? h('ul', { className: 'model-catalog-list', 'aria-label': '模型目录结果', tabIndex: 0 }, visible.map(([id, entry]) =>
          h('li', { key: id }, h('img', { className: 'media-model-logo', alt: '', src: entry.iconUrl, loading: 'lazy' }),
            h('div', null, h('strong', null, id), h('small', null, (catalogKinds[entry.category] || '其他') + ' · ' + inputLabel(entry.inputs))),
            help(id, entry.description)))) : h('p', { className: 'media-empty' }, rows.length ? '没有匹配的模型。' : '登录并同步后可查看模型目录。'))
    }

    function managedFieldLabel(value) {
      if (/^DEEPIMAGE_NEWAPI_\d+$/.test(value)) return '账户凭据'
      if (/^(?:deepimage-newapi-\d+-|newapi:\d+:)/.test(value)) return '账户同步的服务商'
      return ''
    }
    // The generated reference stays in the configuration unless the user enters a replacement.
    function providerFieldValue(current, saved, required, onChange) {
      const placeholder = managedFieldLabel(saved)
      const useSaved = placeholder && current === saved
      return { value: useSaved ? '' : current, placeholder: placeholder || undefined, required: required && !useSaved,
        onChange: event => onChange(event.target.value || (placeholder ? saved : '')) }
    }

    function TextModelSettings({ modelForm, modelSnapshot, credentials, account, embedded = false }) {
      const [editor, setEditor] = React.useState(null)
      const [secret, setSecret] = React.useState('')
      const [error, setError] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const [openMenu, setOpenMenu] = React.useState(null)
      const providers = modelSnapshot.value?.providers || {}
      const start = (id, data) => {
        setEditor({ original: id || '', revision: modelSnapshot.revision, id: id || '', name: data?.displayName || '', endpoint: data?.baseURL || '', api: data?.api ?? '', ref: data?.apiKeyEnv || '', models: (data?.models || []).map(model => model.id).join('\n') })
        setSecret(''); setError('')
      }
      const field = (key, label, options = {}) => {
        const saved = key === 'ref' ? providers[editor.original]?.apiKeyEnv : key === 'id' ? editor.original : undefined
        return h('label', { key }, label, h('input', { disabled: options.disabled, ...providerFieldValue(editor[key], saved, options.required, value => setEditor(old => ({ ...old, [key]: value }))) }))
      }
      const save = async event => {
        event.preventDefault()
        if (busy || !editor) return
        setError('')
        let saving = false
        try {
          const id = editor.id.trim(), ref = editor.ref.trim(), models = [...new Set(editor.models.split(/[\n,，]+/).map(x => x.trim()).filter(Boolean))]
          if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(id)) throw new Error('服务商 ID 只能包含字母、数字、点、下划线和连字符。')
          if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(ref)) throw new Error('凭据引用只能包含字母、数字和下划线，且不能以数字开头。')
          if (!models.length) throw new Error('请至少填写一个模型 ID。')
          if (id !== editor.original && providers[id]) throw new Error('服务商 ID 已存在。')
          const url = new URL(editor.endpoint)
          if (url.username || url.password || url.hash || (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)))) throw new Error('模型地址需要使用 HTTPS 或本机 HTTP，且不能包含账户信息。')
          if (account?.modelDetails && url.origin === newApiBase) {
            const incompatible = models.filter(model => {
              const category = account.modelDetails[model]?.category
              return category && category !== 'chat'
            })
            if (incompatible.length) throw new Error('DeepSeek Harness 仅配置对话模型，请移除：' + incompatible.join('、'))
          }
          const old = providers[editor.original] || {}
          const next = { ...old, displayName: editor.name.trim() || id, baseURL: editor.endpoint.trim().replace(/\/+$/, ''), apiKeyEnv: ref, defaultContextWindow: old.defaultContextWindow || 32768, defaultMaxTokens: old.defaultMaxTokens || 4096, models: models.map(model => (old.models || []).find(row => row.id === model) || { id: model }) }
          if (editor.api) next.api = editor.api
          else delete next.api
          saving = true
          setBusy(true)
          if (secret) { const result = await credentials.set(ref, secret); if (!result.ok) throw new Error(result.error?.message || '密钥保存失败。') }
          const ops = [{ op: 'set', path: ['providers', id], value: next }]
          if (editor.original && editor.original !== id) ops.push({ op: 'unset', path: ['providers', editor.original] })
          if (!await modelForm.mutate(ops, editor.revision)) throw new Error('配置未保存，请重新打开后再试。')
          setEditor(null); setSecret('')
        } catch (err) {
          const message = err.message || String(err)
          setError(message)
          if (saving) notifyOperationError('保存文本模型失败', message)
        } finally { setBusy(false) }
      }
      const remove = async id => {
        if (busy) return
        setBusy(true); setError('')
        try { if (!await modelForm.mutate([{ op: 'unset', path: ['providers', id] }], modelSnapshot.revision)) throw new Error('删除未保存，请刷新后重试。') }
        catch (err) { setError(err.message || String(err)) } finally { setBusy(false) }
      }
      if (modelSnapshot.status !== 'ready') return h('p', null, '文本模型配置暂不可用。')
      if (editor) return h('form', { className: 'media-form', onSubmit: save },
        h('h3', null, editor.original ? '编辑文本服务商' : '添加文本服务商'),
        field('id', '服务商 ID', { required: true, disabled: Boolean(editor.original) }), field('name', '显示名称'), field('endpoint', 'API 基础地址（例如 https://example.com/v1）', { required: true }),
        h('div', { className: 'md-field' }, h('span', null, '接口类型', help('接口类型', '原生配置使用宿主内置的协议。自定义服务商请按所用接口选择。')), h('select', { 'aria-label': '接口类型', value: editor.api, onChange: e => setEditor(old => ({ ...old, api: e.target.value })) }, h('option', { value: '' }, '跟随服务商原生配置'), h('option', { value: 'openai-completions' }, 'OpenAI Chat Completions'), h('option', { value: 'openai-responses' }, 'OpenAI Responses'), h('option', { value: 'anthropic-messages' }, 'Anthropic Messages'), (hostSupportsGoogle() || editor.api === 'google-generative-ai') && h('option', { value: 'google-generative-ai' }, 'Google Gemini'), editor.api && !chatRoutes.some(route => route.api === editor.api) && h('option', { value: editor.api }, `当前配置：${editor.api}`))),
        field('ref', '凭据引用名称', { required: true }), h('label', null, 'API Key（留空使用已有凭据）', h('input', { type: 'password', autoComplete: 'new-password', value: secret, onChange: e => setSecret(e.target.value) })),
        h('label', null, '模型 ID（每行一个）', h('textarea', { required: true, value: editor.models, onChange: e => setEditor(old => ({ ...old, models: e.target.value })) })),
        error && h('p', { className: 'media-error', role: 'alert' }, error), h('div', { className: 'media-form-actions' }, h('button', { type: 'button', className: 'media-form-button', onClick: () => { setEditor(null); setSecret(''); setError('') } }, '取消'), h('button', { type: 'submit', className: 'media-form-button media-form-primary', disabled: busy || !modelSnapshot.writable }, busy ? '保存中…' : '保存')))
      return h('section', { className: 'media-section' }, h('div', { className: 'media-heading' }, h('div', null, h('h3', null, '对话模型', help('接口协议', '同步时根据模型和中转站支持的接口选择协议。自建服务商可单独设置。'))), h('button', { type: 'button', className: 'media-add', disabled: !modelSnapshot.writable, onClick: () => start('', null) }, '+ 添加服务商')),
        error && h('p', { className: 'media-error', role: 'alert' }, error),
        Object.entries(providers).length ? h('div', { className: 'media-card-list', role: 'region', 'aria-label': '对话服务商列表', tabIndex: 0 }, Object.entries(providers).map(([id, provider]) => h('article', { className: 'media-card', key: id }, h('div', { className: 'media-card-body' }, h('div', { className: 'media-card-identity' }, h('strong', null, provider.displayName || managedFieldLabel(id) || id)), h('div', { className: 'media-card-meta' }, h('details', null, h('summary', null, `${(provider.models || []).length} 个模型`), h('ul', { className: 'media-model-list' }, (provider.models || []).map(model => {
              const details = account && provider.apiKeyEnv === 'DEEPIMAGE_NEWAPI_' + account.id && account.modelDetails?.[model.id]
              return h('li', { key: model.id }, h('img', { className: 'media-model-logo', src: details?.iconUrl || '/media-desk/assets/model-icon-generic.svg', loading: 'lazy', alt: '' }), h('div', null, model.name || model.id, help(model.name || model.id, details?.description), h('small', null, inputLabel(details?.inputs || model.input))))
            }))))), h('div', { className: 'media-card-actions' }, h('button', { type: 'button', className: 'media-edit', disabled: busy || !modelSnapshot.writable, onClick: () => start(id, provider) }, '编辑'), h(Menu, { open: openMenu === id, onClose: () => setOpenMenu(null), align: 'end', portal: !embedded, autoFocus: true, anchor: h('button', { type: 'button', className: 'media-more', disabled: busy || !modelSnapshot.writable, 'aria-label': `${provider.displayName || managedFieldLabel(id) || id} 的更多操作`, 'aria-haspopup': 'menu', 'aria-expanded': openMenu === id, onClick: () => setOpenMenu(current => current === id ? null : id) }, '•••') }, h(MenuItemButton, { onSelect: () => { setOpenMenu(null); remove(id) } }, '删除服务商')))))) : h('div', { className: 'media-empty' }, '暂无文本服务商。'))
    }

    function DeskModelDefaults({ value, onChange, catalog, loading, translate = value => value }) {
      const saved = value.text
      const owner = /^deepimage-newapi-(\d+)-/.exec(saved?.provider)?.[1]
      const currentRoute = owner && catalog?.providers?.find(row => row.provider.startsWith('deepimage-newapi-' + owner + '-') && row.models.some(model => model.id === saved.model))
      const text = saved ? JSON.stringify([currentRoute?.provider || saved.provider, saved.model]) : ''
      const textChoices = (catalog?.providers || []).flatMap(provider => provider.models.map(model => ({ inputs: model.inputs, description: model.description, iconUrl: model.iconUrl, value: JSON.stringify([provider.provider, model.id]), label: `${provider.name || provider.provider} · ${model.name}`, available: model.available })))
      const currentText = value.text ? `${managedFieldLabel(value.text.provider) || value.text.provider} · ${value.text.model}` : ''
      const mediaChoices = kind => (catalog?.media?.[kind] || []).map(model => ({ value: model.id, label: model.route ? model.label + ' · ' + model.route : model.label, description: model.description, iconUrl: model.iconUrl, inputs: model.inputs }))
      const picker = (kind, label, choices, current, fallback) => {
        const selected = choices.find(option => option.value === current)
        const missing = current && !choices.some(option => option.value === current)
        return h('div', { className: 'md-field', key: kind }, h('span', null, label, help(label, selected?.description)),
          h('select', { 'aria-label': label, value: current, disabled: !catalog || loading, onChange: event => {
            const next = event.target.value
            onChange(kind, kind === 'text' ? (next ? (() => { const [provider, model] = JSON.parse(next); return { provider, model } })() : null) : next)
          } }, h('option', { value: '' }, fallback),
            missing && h('option', { value: current }, translate('已不可用：{model}', { model: kind === 'text' ? currentText : current.replace(/^newapi:\d+:(?:image|audio|video):/, '') })),
            ...choices.map(option => h('option', { key: option.value, value: option.value, title: option.description, disabled: option.available === false }, option.available === false ? translate('已不可用：{model}', { model: option.label }) : option.label))),
          selected && h('small', null, h('img', { className: 'md-model-logo', alt: '', src: selected.iconUrl || '/media-desk/assets/model-icon-generic.svg' }), ' ', inputLabel(selected.inputs)))
      }
      return h('div', { className: 'md-field' },
        h('span', null, translate('工作台默认模型'), help(translate('工作台默认模型'), translate('对话模型会在当前对话中沿用。选择“跟随默认模型”时使用这里的设置。'))),
        h('div', { className: 'md-field-row' }, picker('text', translate('文字'), textChoices, text, translate(loading ? '正在读取模型…' : '跟随对话默认模型')), picker('image', translate('图片'), mediaChoices('image'), value.image || '', translate('跟随 deepOperation 默认'))),
        h('div', { className: 'md-field-row' }, picker('video', translate('视频'), mediaChoices('video'), value.video || '', translate('未设置')), picker('audio', translate('音频'), mediaChoices('audio'), value.audio || '', translate('未设置'))),
        )
    }

    function MediaSettings({ form, credentials, modelForm, title = 'deepOperation', showManagement = true, embedded = false, loginRequest }) {
      const snapshot = React.useSyncExternalStore(form.subscribe.bind(form), form.getSnapshot.bind(form), form.getSnapshot.bind(form))
      const modelSnapshot = React.useSyncExternalStore(modelForm.subscribe.bind(modelForm), modelForm.getSnapshot.bind(modelForm), modelForm.getSnapshot.bind(modelForm))
      const [editor, setEditor] = React.useState(null)
      const [secret, setSecret] = React.useState('')
      const [body, setBody] = React.useState('')
      const [error, setError] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const [openMenu, setOpenMenu] = React.useState(null)
      const [activeKind, setActiveKind] = React.useState('catalog')
      const [accountBusy, setAccountBusy] = React.useState(false)
      const value = snapshot.value || {}
      const shownKind = activeKind
      const open = (kind, provider, index) => {
        setEditor({ kind, index, revision: snapshot.revision, data: { ...defaults(kind), ...(provider || {}) }, timeoutText: provider?.timeoutMs > 0 ? String(provider.timeoutMs / 1000) : '', statusText: { successStatuses: (provider?.successStatuses ?? ['succeeded', 'completed']).join(', '), failureStatuses: (provider?.failureStatuses ?? ['failed', 'error', 'cancelled', 'expired']).join(', ') } })
        setBody(provider?.requestBody ? JSON.stringify(provider.requestBody, null, 2) : '')
        setSecret(''); setError('')
      }
      const change = (key, next) => setEditor(old => ({ ...old, data: { ...old.data, [key]: next } }))
      const save = async (event) => {
        event.preventDefault()
        if (busy || !editor) return
        setError('')
        let saving = false
        const { kind, index, data, revision } = editor
        const listKey = kind === 'image' ? 'imageProviders' : kind === 'audio' ? 'audioProviders' : 'videoProviders'
        const list = value[listKey] || []
        try {
          if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(data.apiKeyEnv)) throw new Error('凭据引用只能包含字母、数字和下划线，且不能以数字开头。')
          if (!data.id.trim() || !data.model.trim()) throw new Error('请填写服务商 ID 和模型 ID。')
          if (list.some((item, i) => item.id === data.id && i !== index)) throw new Error('该类型下的服务商 ID 已存在。')
          for (const address of [data.endpoint, ...(kind === 'video' ? [data.statusEndpointTemplate.replace('{taskId}', 'task')] : [])]) {
            const parsed = new URL(address)
            if (parsed.username || parsed.password || parsed.hash) throw new Error('API 地址不能包含用户名、密码或片段。')
            if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && (data.allowInsecureHttp || ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname)))) throw new Error('API 地址需要使用 HTTPS；仅在临时调试时开启 HTTP 选项。')
          }
          if (kind === 'video' && !data.statusEndpointTemplate.includes('{taskId}')) throw new Error('查询任务地址需要包含 {taskId}。')
          const next = { ...data }
          const timeoutText = editor.timeoutText.trim()
          if (timeoutText) {
            const seconds = Number(timeoutText)
            if (!/^\d+(?:\.\d{1,3})?$/.test(timeoutText) || !Number.isFinite(seconds) || seconds < 1 || seconds > 2147483.647) throw new Error('超时时间需为 1 至 2147483.647 秒，最多保留三位小数。')
            next.timeoutMs = Math.round(seconds * 1000)
          } else delete next.timeoutMs
          if (kind === 'video') {
            for (const key of ['successStatuses', 'failureStatuses']) next[key] = editor.statusText[key].split(',').map(x => x.trim()).filter(Boolean)
          }
          if (body.trim()) {
            try { next.requestBody = JSON.parse(body) } catch { throw new Error('请求体不是有效的 JSON。') }
          } else delete next.requestBody
          saving = true
          setBusy(true)
          if (secret) {
            const result = await credentials.set(data.apiKeyEnv, secret)
            if (!result.ok) throw new Error(result.error?.message || '密钥保存失败。')
          }
          const updated = [...list]
          if (index === null) updated.push(next); else updated[index] = next
          const ops = [{ op: 'set', path: [listKey], value: updated }]
          const defaultKey = kind === 'image' ? 'defaultImageProvider' : kind === 'audio' ? 'defaultAudioProvider' : ''
          if (defaultKey && index !== null && list[index]?.id === value[defaultKey] && list[index].id !== next.id) ops.push({ op: 'set', path: [defaultKey], value: next.id })
          const ok = await form.mutate(ops, revision)
          if (!ok) throw new Error('配置未保存，可能已被其他页面修改。请重新打开后再试。')
          setEditor(null); setSecret('')
        } catch (err) {
          const message = err.message || String(err)
          setError(message)
          if (saving) notifyOperationError('保存模型服务商失败', message)
        } finally { setBusy(false) }
      }
      const remove = async (kind, index) => {
        if (busy) return
        setBusy(true); setError('')
        try {
          const key = kind === 'image' ? 'imageProviders' : kind === 'audio' ? 'audioProviders' : 'videoProviders'
          const list = value[key] || []
          const ops = [{ op: 'set', path: [key], value: list.filter((_, i) => i !== index) }]
          const defaultKey = kind === 'image' ? 'defaultImageProvider' : kind === 'audio' ? 'defaultAudioProvider' : ''
          if (defaultKey && list[index]?.id === value[defaultKey]) ops.push({ op: 'set', path: [defaultKey], value: '' })
          const ok = await form.mutate(ops, snapshot.revision)
          if (!ok) throw new Error('删除未保存，请刷新后重试。')
        } catch (err) { setError(err.message || String(err)) } finally { setBusy(false) }
      }
      const setDefault = async (kind, id) => {
        if (busy) return
        setBusy(true); setError('')
        try {
          const ok = await form.mutate([{ op: 'set', path: [kind === 'audio' ? 'defaultAudioProvider' : 'defaultImageProvider'], value: id }], snapshot.revision)
          if (!ok) throw new Error('默认服务商未保存，请刷新后重试。')
        } catch (err) { setError(err.message || String(err)) } finally { setBusy(false) }
      }
      const section = (kind, title) => {
        const modelInfo = p => value.newApiAccount && (p.apiKeyEnv === 'DEEPIMAGE_NEWAPI_' + value.newApiAccount.id || p.endpoint?.startsWith(newApiBase + '/v1/')) && value.newApiAccount.modelDetails?.[p.model]
        const list = (value[kind === 'image' ? 'imageProviders' : kind === 'audio' ? 'audioProviders' : 'videoProviders'] || []).map((provider, index) => ({ provider, index })).filter(({ provider }) => { const idOwner = /^newapi:(\d+):/.exec(provider.id)?.[1]; const credentialOwner = /^DEEPIMAGE_NEWAPI_(\d+)$/.exec(provider.apiKeyEnv)?.[1]; const activeId = String(value.newApiAccount?.id || ''); return (!idOwner || idOwner === activeId) && (!credentialOwner || credentialOwner === activeId) })
        return h('section', { className: 'media-section', key: kind },
          h('div', { className: 'media-heading' },
            h('div', null, h('h3', null, title, kind === 'audio' && help('音频接口', '此处配置文字转语音服务。语音识别模型可在目录中查看。'))),
            h('button', { type: 'button', className: 'media-add', disabled: !snapshot.writable || busy || accountBusy, onClick: () => open(kind, null, null) }, h('span', { 'aria-hidden': true }, '+'), '添加服务商')),
          list.length ? h('div', { className: 'media-card-list', role: 'region', 'aria-label': title + '列表', tabIndex: 0 }, list.map(({ provider, index }) => h('article', { className: 'media-card', key: provider.id },
            h('div', { className: 'media-card-body' },
              h('div', { className: 'media-card-identity' }, h('img', { className: 'media-model-logo', loading: 'lazy', width: 22, height: 22, alt: '', src: modelInfo(provider)?.iconUrl || '/media-desk/assets/model-icon-generic.svg' }), h('strong', null, provider.model), help(provider.model, modelInfo(provider)?.description), (kind === 'image' ? value.defaultImageProvider : kind === 'audio' ? value.defaultAudioProvider : '') === provider.id && h('span', { className: 'media-badge' }, '默认')),
              h('div', { className: 'media-card-meta' },
                h('div', null, h('span', null, '凭据引用'), h('span', null, managedFieldLabel(provider.apiKeyEnv) || provider.apiKeyEnv)))),
            h('div', { className: 'media-card-actions' },
              h('button', { type: 'button', className: 'media-edit', disabled: busy || accountBusy || !snapshot.writable, onClick: () => open(kind, provider, index) }, '编辑'),
              h(Menu, {
                open: openMenu === `${kind}:${provider.id}`,
                onClose: () => setOpenMenu(null), align: 'end', portal: !embedded, autoFocus: true,
                anchor: h('button', { type: 'button', className: 'media-more', disabled: busy || accountBusy || !snapshot.writable, 'aria-label': `${provider.model}（${managedFieldLabel(provider.apiKeyEnv) || provider.apiKeyEnv}）的更多操作`, 'aria-haspopup': 'menu', 'aria-expanded': openMenu === `${kind}:${provider.id}`, onClick: () => setOpenMenu(current => current === `${kind}:${provider.id}` ? null : `${kind}:${provider.id}`) }, '•••'),
              },
              (kind === 'image' || kind === 'audio') && (kind === 'image' ? value.defaultImageProvider : value.defaultAudioProvider) !== provider.id && h(MenuItemButton, { onSelect: () => { setOpenMenu(null); setDefault(kind, provider.id) } }, '设为默认'),
              h(MenuItemButton, { onSelect: () => { setOpenMenu(null); remove(kind, index) } }, '删除服务商')))))) : h('div', { className: 'media-empty' }, '暂无服务商，添加后即可使用。'))
      }
      return h('div', { className: `media-settings${embedded ? ' is-embedded' : ''}` },
        h('style', null, `
          .model-help-trigger{display:inline-grid;place-items:center;margin-inline-start:6px;padding:0;min-width:18px;height:18px;line-height:1;border-radius:50%;border:1px solid var(--dsw-alias-settings-card-stroke,#aaa);background:transparent;color:inherit;font:500 12px/1 system-ui;cursor:help;vertical-align:middle}
          .model-catalog-filters{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.model-catalog-filters :is(input,select){min-width:0;font:inherit;color:inherit;background:var(--dsw-alias-bg-layer-1,transparent);border:1px solid var(--dsw-alias-settings-card-stroke,#ccc);border-radius:8px;padding:6px 8px}.model-catalog-filters input{flex:1 1 12em}
          .model-catalog-list{list-style:none;margin:0;padding:0}.model-catalog-list li{display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--dsw-alias-settings-card-stroke,#ddd)}.model-catalog-list li div{flex:1;min-width:0;overflow-wrap:anywhere}.model-catalog-list small{display:block;font-size:12px;color:var(--dsw-alias-label-secondary,#747a82)}.model-catalog-list img{width:22px;height:22px}
          .media-settings{max-width:720px;padding:24px;color:var(--dsw-alias-label-primary,inherit);font:var(--dsw-font-s-14,14px/22px sans-serif)}
          .media-settings.is-embedded{max-width:none;padding:0}
          .media-settings h2{margin:0;font:var(--dsw-font-xl-24,600 24px/32px sans-serif)}
          .media-settings h3,.media-settings p{margin:0}
          .media-settings button,.media-settings input,.media-settings textarea,.media-settings select,.media-settings summary{font:inherit;color:inherit}
          .media-settings button{cursor:pointer}
          .media-settings button:disabled{opacity:.45;cursor:not-allowed}
          .media-settings button:focus-visible,.media-settings summary:focus-visible,.media-settings input:focus-visible,.media-settings textarea:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4d6bfe);outline-offset:2px}
          .media-update{margin-top:20px;padding:14px 16px;border:1px solid var(--dsw-alias-settings-card-stroke,#e2e5eb);border-radius:var(--dsw-radius-md,12px)}.media-update-head{display:flex;align-items:center;justify-content:space-between;gap:12px}.media-update p{color:var(--dsw-alias-label-secondary,#6b7280);font-size:13px;line-height:20px}.media-update-message{margin-top:10px!important;overflow-wrap:anywhere}.media-release-notes{margin-top:16px;padding-top:14px;border-top:1px solid var(--dsw-alias-border-l4,#e2e5eb)}.media-release-notes pre{font:inherit;font-size:13px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--dsw-alias-label-secondary,#6b7280)}.media-release-notes a{font-size:13px;color:var(--dsw-alias-brand-text,#4263d9)}.media-uninstall-message{white-space:pre-wrap}
          .media-tabs{display:flex;gap:24px;margin-top:24px;border-bottom:1px solid var(--dsw-alias-border-l4,#e2e5eb)}
          .media-tab{position:relative;padding:8px 2px 12px;border:0;background:transparent;color:var(--dsw-alias-label-secondary,#6b7280)!important}
          .media-tab[aria-selected=true]{color:var(--dsw-alias-label-primary,inherit)!important;font-weight:600}
          .media-tab[aria-selected=true]::after{content:'';position:absolute;bottom:-1px;left:0;right:0;height:2px;border-radius:2px;background:var(--dsw-alias-brand-primary,#4d6bfe)}
          .media-section{margin-top:24px}
          .media-heading{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:14px}
          .media-heading h3{font:var(--dsw-font-base-strong-16,600 16px/24px sans-serif)}
          .media-section-description{color:var(--dsw-alias-label-tertiary,#858b98);font-size:13px;line-height:20px;margin-top:2px!important}
          .media-add,.media-form-button{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:34px;padding:0 12px;border:1px solid var(--dsw-alias-border-l3,#d9dce3);border-radius:var(--dsw-radius-sm,8px);background:var(--dsw-alias-bg-layer-1,transparent);white-space:nowrap}
          .media-add span{font-size:18px;line-height:1}
          .media-add:hover,.media-form-button:hover,.media-edit:hover,.media-more:hover{background:var(--dsw-alias-interactive-bg-hover,#e9ebf0)}
          .media-card-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:10px}
          .media-card{position:relative;display:flex;flex-direction:column;min-width:0;border:1px solid var(--dsw-alias-settings-card-stroke,#e2e5eb);border-radius:var(--dsw-radius-md,12px);background:var(--dsw-alias-settings-card-fill,#f7f8fa)}.media-card-body{flex:1;min-width:0;padding:16px 16px 18px}
                    .media-card-identity{display:flex;align-items:center;flex-wrap:wrap;gap:8px;min-width:0;padding-top:4px}
          .media-card-identity strong{font-weight:600;overflow-wrap:anywhere}
          .media-badge{display:inline-flex;align-items:center;padding:1px 8px;border-radius:999px;color:var(--dsw-alias-brand-text,#4263d9);background:var(--dsw-alias-interactive-bg-hover-accent,#e8edff);font-size:12px;line-height:20px;font-weight:500}
          .media-card-actions{display:flex;justify-content:flex-end;align-items:center;gap:4px;min-height:46px;padding:4px 10px;border-top:1px solid var(--dsw-alias-settings-card-stroke,#e2e5eb)}
          .media-edit,.media-more{display:inline-flex;align-items:center;justify-content:center;min-height:30px;border:0;border-radius:var(--dsw-radius-xs,4px);background:transparent}
          .media-edit{padding:0 9px;color:var(--dsw-alias-label-secondary,#5b6170)!important}
          .media-more{width:32px;letter-spacing:1px}
          .media-card-meta{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin-top:14px}.media-card-meta div{display:grid;gap:2px;min-width:0}.media-card-meta span:first-child{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary,#858b98)}.media-card-meta span:last-child{font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary,#5b6170);overflow-wrap:anywhere}
          .media-empty{padding:20px;border:1px dashed var(--dsw-alias-border-l3,#d9dce3);border-radius:var(--dsw-radius-md,12px);color:var(--dsw-alias-label-tertiary,#858b98)}
          .media-form{display:grid;gap:16px;margin-top:24px}.media-form h3{font:var(--dsw-font-base-strong-16,600 16px/24px sans-serif)}.media-form label{display:grid;gap:6px;color:var(--dsw-alias-label-secondary,#5b6170)}
          .media-form input:not([type=checkbox]),.media-form textarea{box-sizing:border-box;width:100%;padding:8px 10px;border:1px solid var(--dsw-alias-border-l3,#d9dce3);border-radius:var(--dsw-radius-sm,8px);background:var(--dsw-alias-bg-layer-1,transparent);color:var(--dsw-alias-label-primary,inherit)}.media-form textarea{min-height:100px;font-family:var(--ds-font-family-code,monospace)}
          .media-form details{padding:12px;border:1px solid var(--dsw-alias-settings-card-stroke,#e2e5eb);border-radius:var(--dsw-radius-sm,8px)}.media-form details summary{cursor:pointer}.media-form details label{margin-top:12px}
          .media-form-actions{display:flex;justify-content:flex-end;gap:8px}.media-form-primary{background:var(--dsw-alias-button-primary-fill,#4d6bfe);color:var(--dsw-alias-label-primary-inverted,#fff)!important;border-color:transparent}.media-form-primary:hover{opacity:.9}
          .media-error{margin-top:16px!important;color:var(--dsw-alias-label-danger,#c44);white-space:pre-wrap}
          .media-newapi{display:grid;gap:12px;margin-top:20px;padding:16px;border:1px solid var(--dsw-alias-settings-card-stroke,#e2e5eb);border-radius:var(--dsw-radius-md,12px);background:var(--dsw-alias-settings-card-fill,#f7f8fa)}.media-newapi h3{font-weight:600}.media-newapi p{color:var(--dsw-alias-label-secondary,#6b7280);font-size:13px}.media-gateway-link{width:fit-content;color:var(--dsw-alias-brand-text,#4263d9);text-decoration:none}.media-gateway-link:hover{text-decoration:underline}.media-gateway-link:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4d6bfe);outline-offset:3px;border-radius:2px}.media-newapi label{display:grid;gap:4px;color:var(--dsw-alias-label-secondary,#6b7280)}.media-newapi input{box-sizing:border-box;width:100%;padding:8px 10px;border:1px solid var(--dsw-alias-border-l3,#d9dce3);border-radius:var(--dsw-radius-sm,8px);background:var(--dsw-alias-bg-layer-1,transparent)}.media-newapi-actions{display:flex;gap:8px}.media-newapi .media-newapi-remember{display:flex;align-items:center;gap:8px}.media-newapi-remember input[type=checkbox]{appearance:auto;width:auto;margin:0;accent-color:var(--dsw-alias-brand-primary,#4d6bfe)}
          .media-newapi-account{container-type:inline-size}
          .media-account-main{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:12px 24px}
          .media-account-identity{display:flex;align-items:center;gap:10px;min-width:0}
          .media-account-avatar{display:grid;place-items:center;flex:none;width:38px;height:38px;border-radius:50%;background:var(--dsw-alias-interactive-bg-hover-accent,#e8edff);color:var(--dsw-alias-brand-text,inherit);font-size:16px;font-weight:600}
          .media-account-name,.media-account-balance{display:grid;min-width:0;gap:2px;overflow-wrap:anywhere}
          .media-account-name strong{font-size:16px}.media-account-status,.media-account-label,.media-account-updated{font-size:12px;line-height:16px;color:var(--dsw-alias-label-secondary,#6b7280)}
          .media-account-status{display:flex;align-items:center;gap:5px}.media-account-indicator{width:7px;height:7px;border-radius:50%;background:var(--dsw-alias-label-tertiary,#858b98)}
          .media-account-indicator.is-connected{background:var(--dsw-alias-label-success,#26845d)}.media-account-indicator.is-expired{background:var(--dsw-alias-label-warning,#b77524)}
          .media-account-balance strong{font-size:18px;line-height:24px;font-variant-numeric:tabular-nums}
          .media-account-actions{display:flex;align-items:center;gap:4px}.media-account-more{display:grid;place-items:center;width:32px;height:34px;border:0;border-radius:var(--dsw-radius-sm,8px);letter-spacing:1px;background:transparent}
          .media-account-more:hover,.media-account-more[aria-expanded=true]{background:var(--dsw-alias-interactive-bg-hover,#8882)}
          @container(max-width:430px){.media-account-main{grid-template-columns:minmax(0,1fr) auto;gap:10px}.media-account-actions{grid-column:1/-1;justify-content:flex-end}}
          @container(max-width:260px){.media-account-main{grid-template-columns:minmax(0,1fr)}.media-account-actions{justify-content:flex-start}}
          @media(max-width:600px){.media-settings{padding:16px}.media-card-meta{grid-template-columns:1fr;gap:8px}.media-heading{align-items:flex-start}.media-section-description{max-width:28ch}}
        `),
        !embedded && h('h2', null, title),
        !embedded && snapshot.status === 'ready' && h('div', { hidden: !!editor && !loginRequest }, h(NewApiLogin, { form, credentials, modelForm, modelReady: modelSnapshot.status === 'ready' && modelSnapshot.writable, account: value.newApiAccount, onBusyChange: setAccountBusy, loginRequest })),
        !editor && snapshot.status === 'ready' && h('div', { className: 'media-tabs', role: 'tablist', 'aria-label': 'deepOperation 页面' },
          ...[['catalog', '目录'], ['text', '对话'], ['image', '图片'], ['video', '视频'], ['audio', '音频'], ['workflow', '工作流'], ...(showManagement ? [['settings', '设置']] : [])].map(([kind, label]) => h('button', {
            key: kind, id: `media-tab-${kind}`, type: 'button', className: 'media-tab', role: 'tab', 'aria-selected': shownKind === kind,
            'aria-controls': kind === 'settings' ? 'media-settings-panel' : 'media-provider-panel', tabIndex: shownKind === kind ? 0 : -1,
            onClick: () => { setOpenMenu(null); setError(''); setActiveKind(kind) },
            onKeyDown: e => {
              if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
              e.preventDefault()
              const kinds = showManagement ? ['catalog', 'text', 'image', 'video', 'audio', 'workflow', 'settings'] : ['catalog', 'text', 'image', 'video', 'audio', 'workflow']
              const next = kinds[(kinds.indexOf(kind) + (e.key === 'ArrowRight' ? 1 : -1) + kinds.length) % kinds.length]
              setOpenMenu(null); setError(''); setActiveKind(next)
              e.currentTarget.parentElement.querySelector(`[data-media-kind="${next}"]`)?.focus()
            }, 'data-media-kind': kind,
          }, label))),
        snapshot.status !== 'ready' ? h('p', null, snapshot.status === 'loading' ? '正在加载配置…' : '配置暂不可用。') : !editor && shownKind !== 'settings' && h('div', { id: 'media-provider-panel', role: 'tabpanel', 'aria-labelledby': `media-tab-${shownKind}` }, shownKind === 'workflow' ? h(WorkflowList, { account: value.newApiAccount }) : shownKind === 'catalog' ? h(CatalogModels, { account: value.newApiAccount }) : shownKind === 'text' ? h(TextModelSettings, { modelForm, modelSnapshot, credentials, account: value.newApiAccount, embedded }) : section(shownKind, shownKind === 'image' ? '绘图服务商' : shownKind === 'audio' ? '音频服务商' : '视频服务商')),
        showManagement && snapshot.status === 'ready' && h('div', { id: 'media-settings-panel', role: 'tabpanel', 'aria-labelledby': 'media-tab-settings', hidden: !!editor || shownKind !== 'settings' }, h(UpdatePanel)),
        error && h('p', { className: 'media-error', role: 'alert' }, error),
        editor && h('form', { className: 'media-form', onSubmit: save },
          h('h3', null, `${editor.index === null ? '添加' : '编辑'}${editor.kind === 'image' ? '绘图' : editor.kind === 'audio' ? '音频' : '视频'}服务商`),
          ...fields.slice(0, 4).map(([key, label, required]) => h('label', { key }, key === 'endpoint' && editor.kind !== 'video' ? 'API 地址' : label, h('input', providerFieldValue(editor.data[key] ?? '', ['id', 'apiKeyEnv'].includes(key) ? value[editor.kind + 'Providers']?.[editor.index]?.[key] : undefined, required, next => change(key, next))))),
          editor.kind === 'video' && h('label', null, '查询任务地址（包含 {taskId}）', h('input', { required: true, value: editor.data.statusEndpointTemplate ?? '', onChange: e => change('statusEndpointTemplate', e.target.value) })),
          editor.kind === 'audio' && h('label', null, '音色（voice）', h('input', { value: editor.data.voice ?? '', onChange: e => change('voice', e.target.value) })),
          editor.kind === 'audio' && h('label', null, '音频格式', h('select', { value: editor.data.format || 'mp3', onChange: e => change('format', e.target.value) }, ...['mp3', 'wav', 'opus', 'aac', 'flac', 'pcm'].map(format => h('option', { key: format, value: format }, format)))),
          h('label', null, 'API Key（留空使用已有凭据）', h('input', { type: 'password', autoComplete: 'new-password', value: secret, onChange: e => setSecret(e.target.value) })),
          h('label', null, '请求超时（秒）', h('input', { type: 'number', min: 1, max: 2147483.647, step: 0.001, inputMode: 'decimal', value: editor.timeoutText, placeholder: `留空使用默认值（${(!value.timeoutMs || Number(value.timeoutMs) === 60000 ? 300000 : Math.min(Number(value.timeoutMs), 2147483647)) / 1000} 秒）`, onChange: e => setEditor(old => ({ ...old, timeoutText: e.target.value })) })),
          h('details', null, h('summary', null, '高级设置'),
            h('label', { style: { display: 'flex', alignItems: 'center', gap: '8px' } }, h('input', { type: 'checkbox', style: { width: 'auto' }, checked: !!editor.data.allowInsecureHttp, onChange: e => change('allowInsecureHttp', e.target.checked) }), '允许外部 HTTP（仅限调试；密钥会明文传输）'),
            ...[...fields.slice(4), ...(editor.kind === 'image' ? imageFields : editor.kind === 'video' ? videoFields.slice(1) : [])].map(([key, label, required]) => h('label', { key }, label, h('input', { value: editor.data[key] ?? '', required, onChange: e => change(key, e.target.value) }))),
            ...(editor.kind === 'video' ? [['successStatuses', '成功状态（逗号分隔）'], ['failureStatuses', '失败状态（逗号分隔）']].map(([key, label]) => h('label', { key }, label, h('input', { value: editor.statusText[key], onChange: e => setEditor(old => ({ ...old, statusText: { ...old.statusText, [key]: e.target.value } })) }))) : []),
            h('label', null, '请求体 JSON（留空使用默认格式）', h('textarea', { value: body, onChange: e => setBody(e.target.value), placeholder: '{ "model": "{{model}}", "prompt": "{{prompt}}" }' }))),
          h('div', { className: 'media-form-actions' }, h('button', { type: 'button', className: 'media-form-button', disabled: busy, onClick: () => { setEditor(null); setSecret(''); setError('') } }, '取消'), h('button', { type: 'submit', className: 'media-form-button media-form-primary', disabled: busy }, busy ? '保存中…' : '保存'))))
    }
    return {
      inject: ['slots', 'configForms', 'remote', 'remote.credentials'],
      apply(ctx) {
        const platformImages = {"xiaohongshu":"media-desk/operation-assets/platform-xiaohongshu.jpg","douyin":"media-desk/operation-assets/platform-douyin.jpg"}
        const socialClient = createSocialClient(require, { embedded: true, platformImages, notifyError: notifyOperationError })
        const deskClient = createMediaDeskClient(require)
        videoInputTypes = deskClient.relayVideoInputs
        deskClient.connectErrorNotices(notifyOperationError)
        const socialForm = ctx.configForms.get('xiaohongshu-workspace')
        const IntegratedHome = createIntegratedHome({"mobile":"media-desk/operation-assets/mobile-binding-cover.webp","gateway":"media-desk/operation-assets/gateway.jpg","workspace":"media-desk/operation-assets/workspace.jpg"})
        const DeskSkillManager = createDeskSkillManager({"mobile":"media-desk/operation-assets/mobile-binding-cover.webp","gateway":"media-desk/operation-assets/gateway.jpg","workspace":"media-desk/operation-assets/workspace.jpg"}, platformImages)
        const PublishWorkspace = props => h(socialClient.Workspace, { ...props, form: socialForm })
        const PlatformPost = props => h(socialClient.PlatformWorkspace, { ...props, form: socialForm, initialTab: 'posts', managed: true })
        const OperationTools = props => h(IntegratedHome, { ...props, form: ctx.configForms.get('tool-media-generation'), modelForm: ctx.configForms.get('llm-pi-ai'), credentials: ctx.remote.credentials })
        deskClient.apply(ctx, { DefaultModels: DeskModelDefaults, PublishWorkspace, PlatformPost, OperationTools, SkillManager: DeskSkillManager, publishing: { form: socialForm, request: socialClient.request, removePlatformPost: socialClient.removePlatformPost, isRemovablePlatformPost: socialClient.isRemovablePlatformPost } })
        ctx.inject(['layout'], child => {
          openPluginGateway = () => { child.layout.selectPanel('deepoperation'); deskClient.openGateway() }
          return () => { openPluginGateway = undefined }
        })
        socialClient.apply(ctx)
        const form = ctx.configForms.get('tool-media-generation')
        const modelForm = ctx.configForms.get('llm-pi-ai')
        hostDefaultForm = ctx.configForms.get('agent-default-model')
        ctx.inject(['settingsSchema'], child => {
          hostSupportsGoogle = () => {
            const ns = ctx.configForms.describe().getSnapshot().view?.namespaces.find(entry => entry.ns === 'llm-pi-ai')
            if (!ns?.schema) return false
            const schema = child.settingsSchema
            const protocol = schema.nodeAtPath(schema.rehydrate(ns.schema), ['providers', 'example', 'api'])
            return protocol?.list?.some(option => option.value === 'google-generative-ai') === true
          }
          return () => { hostSupportsGoogle = () => false }
        })
        const credentials = ctx.remote.credentials
        ctx.inject(['remote.pluginManager'], child => { updateManager = child.remote.pluginManager; return () => { updateManager = undefined } })
        ctx.remote.$mount({ package: 'dsh-media-generation-updater', descriptors: [updateDescriptor] }).then(() => {
          ctx.inject(['remote.deepImageUpdate'], child => { updateRemote = child.remote; for (const listener of updateRemoteListeners) listener(); return () => { updateRemote = undefined } })
        }, () => { updateRemote = undefined })
        ctx.remote.$mount({ package: 'deepoperation-video-preview', descriptors: [videoPreviewDescriptor] }).then(() => {
          ctx.inject(['remote.deepOperationVideoPreview'], child => { videoPreviewRemote = child.remote; videoPreviewMountFailed = false; for (const listener of videoPreviewListeners) listener(); return () => { videoPreviewRemote = undefined; for (const listener of videoPreviewListeners) listener() } })
        }, () => { videoPreviewRemote = undefined; videoPreviewMountFailed = true; for (const listener of videoPreviewListeners) listener() })
        ctx.remote.$mount({ package: 'deepoperation-skills', descriptors: [skillDescriptor] }).then(() => {
          ctx.inject(['remote.deepOperationSkills'], child => { skillsRemote = child.remote; for (const listener of skillsRemoteListeners) listener(); return () => { skillsRemote = undefined } })
        }, () => { skillsRemote = undefined })
        ctx.remote.$mount({ package: 'dsh-media-generation-skills', descriptors: [officialSkillsDescriptor] }).then(() => {
          ctx.inject(['remote.deepImageSkills'], child => { officialSkillsRemote = child.remote; for (const listener of officialSkillsRemoteListeners) listener(); return () => { officialSkillsRemote = undefined } })
        }, () => { officialSkillsRemote = undefined })
        ctx.remote.$mount({ package: 'dsh-media-generation-mobile', descriptors: [mobileDescriptor] }).then(() => {
          ctx.inject(['remote.deepOperationMobile'], child => {
            mobileRemote = child.remote
            for (const listener of mobileRemoteListeners) listener()
            return () => { mobileRemote = undefined; for (const listener of mobileRemoteListeners) listener() }
          })
        }, () => {})
        ctx.remote.$mount({ package: 'dsh-media-generation-newapi', descriptors: [newApiDescriptor] }).then(() => {
          ctx.inject(['remote.deepImageNewApi'], child => {
            newApiRemote = child.remote
            for (const listener of newApiRemoteListeners) listener()
            return () => { newApiRemote = undefined; for (const listener of newApiRemoteListeners) listener() }
          })
        }, () => { newApiRemote = undefined })
        // The current Harness settings shell chooses icons by its own hard-coded
        // section IDs. Mark this plugin's row until the shell exposes an icon slot.
        ctx.effect(() => {
          const style = document.createElement('style')
          style.textContent = `[data-deepimage-settings-nav] > svg{display:none}
            [data-deepimage-settings-nav]::before{content:'';flex:none;width:16px;height:16px;background:currentColor;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m14.5 6.5 3-3a2.12 2.12 0 0 1 3 3l-9 9-3.5.5.5-3.5 6-6Z'/%3E%3Cpath d='M8.5 14.5c-2.5 0-3 1.5-3 3 0 1-.6 1.7-1.5 2 2.5 1 6 .5 6-2.5'/%3E%3C/svg%3E") center / contain no-repeat}`
          document.head.appendChild(style)
          const markRow = () => {
            for (const button of document.querySelectorAll('[data-shortcut-modal="settings"] nav button')) {
              if (button.lastElementChild?.textContent === 'deepOperation') button.setAttribute('data-deepimage-settings-nav', '')
            }
          }
          const observer = new MutationObserver(markRow)
          observer.observe(document.body, { childList: true, subtree: true })
          markRow()
          return () => {
            observer.disconnect()
            document.querySelectorAll('[data-deepimage-settings-nav]').forEach(button => button.removeAttribute('data-deepimage-settings-nav'))
            style.remove()
          }
        })
        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section', id: 'media-generation', order: 15,
          label: () => 'deepOperation', inject: () => ({ form, credentials, modelForm }),
        }, IntegratedHome))
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay', id: 'deepimage-newapi-session',
          inject: () => ({ form, credentials, modelForm }),
        }, NewApiSessionMonitor))
        ctx.slots.inject('tool.call.toolview', () => ctx.slots.register({
          name: 'tool.call.toolview', key: 'generate_image',
        }, ImageToolView))
        for (const key of ['generate_video', 'check_video_task']) ctx.slots.inject('tool.call.toolview', () => ctx.slots.register({
          name: 'tool.call.toolview', key,
        }, VideoToolView))
        ctx.inject(['uiConversation'], child => {
          child.slots.inject('conversation.chat.turnTail', () => child.slots.register({
            name: 'conversation.chat.turnTail', id: 'deepimage-generated-images',
            inject: () => ({ uiConversation: child.uiConversation }),
          }, TurnGeneratedImages))
          child.slots.inject('conversation.chat.turnTail', () => child.slots.register({
            name: 'conversation.chat.turnTail', id: 'deepimage-generated-videos',
          }, TurnGeneratedVideos))
        })
      },
    }
  },
})
