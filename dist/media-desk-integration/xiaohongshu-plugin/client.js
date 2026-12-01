window.__ModuleLoader__.load({
  id: 'dsh-xiaohongshu-workspace',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const embedded = typeof shared !== 'undefined' && shared.embedded === true
    const platformImages = typeof shared !== 'undefined' ? shared.platformImages || {} : {}
    const notifyError = typeof shared !== 'undefined' ? shared.notifyError : undefined
    const DoHandwriting = typeof shared !== 'undefined' ? shared.DoHandwriting : undefined
    const Loading = ({ label }) => DoHandwriting ? h(DoHandwriting, { label, compact: true }) : h('span', { role: 'status' }, label)
    const creatorUrl = 'https://creator.xiaohongshu.com/publish/publish'
    const newId = () => crypto.randomUUID()
    function safeImage(value, platform = 'xiaohongshu') {
      if (!value) return ''
      try {
        const url = new URL(value)
        const cdn = platform === 'douyin' ? /(^|\.)(douyinpic\.com|douyincdn\.com|byteimg\.com)$/ : /(^|\.)(xiaohongshu\.com|xhscdn\.com|xhscdn\.net)$/
        return url.protocol === 'https:' && !url.username && !url.password && cdn.test(url.hostname) ? url.href : ''
      } catch { return '' }
    }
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

    function useAccountDeletion(value, onDeleted) {
      const [target, setTarget] = React.useState(null)
      const dialog = React.useRef(null)
      const submitting = React.useRef(null)
      React.useEffect(() => {
        if (target && dialog.current && !dialog.current.open) dialog.current.showModal()
      }, [!!target])
      const close = () => { if (!submitting.current) setTarget(null) }
      const open = (platform, item) => setTarget({ platform, id: item.id, name: item.name || '未命名账号' })
      const isSubmitting = (platform, id) => submitting.current?.platform === platform && submitting.current.id === id
      if (!target) return { open, isSubmitting, element: null }
      const { platform, id, name, error, busy } = target
      const linked = (value[platform === 'douyin' ? 'douyinPosts' : 'posts'] || [])
        .filter(post => post.accountId === id && post.status !== 'published')
      const drafts = linked.filter(post => !post.status || post.status === 'draft' || post.status === 'failed').length
      const tasks = linked.length - drafts
      const summary = [drafts && `${drafts} 篇草稿`, tasks && `${tasks} 项发布任务`].filter(Boolean).join('和')
      const confirm = async () => {
        if (submitting.current) return
        submitting.current = { platform, id }
        setTarget({ ...target, busy: true, error: '' })
        try {
          const result = await request({ action: 'deleteAccount', platform, accountId: id, relatedPostIds: linked.map(post => post.id) })
          onDeleted(platform, id, result.removedPostIds || [])
          setTarget(null)
        } catch (error) {
          setTarget({ ...target, busy: false, error: error.message || '删除失败，请重试。' })
        } finally { submitting.current = null }
      }
      const element = h('dialog', { className: 'xhs-delete-dialog', ref: dialog, 'aria-label': '删除发布账号',
        onCancel: event => { event.preventDefault(); close() },
        onKeyDown: event => { if (event.key === 'Escape') event.stopPropagation() } },
        h('style', null, `
          .xhs-delete-dialog{box-sizing:border-box;width:min(420px,calc(100vw - 32px));max-height:calc(100dvh - 32px);padding:0;border:1px solid var(--dsw-alias-border-l3,#ddd);border-radius:14px;background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#16181d);box-shadow:0 24px 70px #0005;font:var(--dsw-font-s-14,14px/1.6 sans-serif)}
          .xhs-delete-dialog::backdrop{background:#0009}.xhs-delete-dialog[open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto}
          .xhs-delete-dialog > :is(header,section,footer){padding:0 20px}.xhs-delete-dialog header{padding-top:18px}.xhs-delete-dialog h3{margin:0;font-size:18px;overflow-wrap:anywhere}
          .xhs-delete-dialog section{overflow:auto}.xhs-delete-dialog p{margin:8px 0;color:var(--dsw-alias-label-secondary,#6b7280)}.xhs-delete-dialog [role=alert]{color:var(--dsw-alias-label-danger,#c33);overflow-wrap:anywhere}
          .xhs-delete-dialog footer{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;padding-block:14px 18px}
          .xhs-delete-dialog button{font:inherit;color:inherit;border:1px solid var(--dsw-alias-border-l3,#ddd);border-radius:8px;background:transparent;padding:7px 12px;cursor:pointer}
          .xhs-delete-dialog button.danger{color:var(--dsw-alias-label-danger,#c33)}.xhs-delete-dialog button:disabled{cursor:default;opacity:.6}
        `),
        h('header', null, h('h3', null, `删除${platform === 'douyin' ? '抖音' : '小红书'}账号「${name}」？`)),
        h('section', null,
          h('p', null, summary ? `本机登录会话及关联的${summary}将被清除。此操作无法撤销。` : '本机登录会话将被清除。此操作无法撤销。'),
          error && h('p', { role: 'alert' }, error)),
        h('footer', null,
          h('button', { type: 'button', autoFocus: true, disabled: busy, onClick: close }, '取消'),
          h('button', { type: 'button', className: 'danger', disabled: busy, onClick: confirm }, busy ? '删除中…' : '是，删除账号')))
      return { open, isSubmitting, element }
    }

    function ProfileLoading({ platform }) {
      const bar = (className, key) => h('span', { className: `xhs-skeleton-bar ${className}`, key })
      return h('div', { className: 'xhs-profile-loading', role: 'status', 'aria-live': 'polite' },
        h('style', null, `.xhs-profile-loading{margin-top:20px}.xhs-profile-loading-text{color:var(--dsw-alias-label-secondary,#6b7280);font-size:13px}.xhs-skeleton-bar{display:block;background:var(--dsw-alias-label-secondary,#90949c);opacity:.18;border-radius:6px}.xhs-skeleton-header{display:flex;gap:16px;align-items:center;margin:24px 0 18px}.xhs-skeleton-avatar{width:64px;height:64px;border-radius:50%;flex:none}.xhs-skeleton-lines{display:grid;gap:10px;max-width:220px;width:60%}.xhs-skeleton-title{height:16px;width:70%}.xhs-skeleton-subtitle{height:12px;width:100%}.xhs-skeleton-stats{display:flex;gap:28px;padding:16px 0;border-block:1px solid var(--dsw-alias-border-l3,#e4e4e7)}.xhs-skeleton-stat{width:58px;height:29px}.xhs-skeleton-heading{width:100px;height:16px;margin:22px 0 12px}.xhs-skeleton-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}.xhs-skeleton-card{aspect-ratio:4/3;border-radius:10px}.xhs-skeleton-list{display:grid;gap:9px}.xhs-skeleton-row{height:75px;border-radius:12px}`),
        h('p', { className: 'xhs-profile-loading-text' }, h(Loading, { label: platform === 'douyin' ? '正在读取账号作品和数据…' : '正在读取账号主页和笔记，首次启动浏览器可能需要一些时间…' })),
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
      const accountDeletion = useAccountDeletion(value, () => { setQr(null); setError(''); setMessage('账号已删除。') })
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
          if (pending || accountDeletion.isSubmitting('douyin', qr.accountId)) return; pending = true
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
        if (kind === 'account') return accountDeletion.open('douyin', item)
        if (!window.confirm(`确定删除「${item.title}」吗？`)) return
        setBusy('remove'); setError('')
        try {
          if (!await form.mutate([{ op: 'set', path: ['douyinPosts'], value: posts.filter(post => post.id !== item.id) }], snapshot.revision)) throw new Error('删除冲突，请重试。')
          setMessage('已删除。')
        } catch (err) { setError(err.message) } finally { setBusy('') }
      }
      const field = (label, key, multiline = false) => h('label', { className: 'xhs-field' }, label, h(multiline ? 'textarea' : 'input', { value: editor.data[key] || '', disabled: !!busy, onChange: e => change(key, e.target.value) }))
      return h('section', null,
        accountDeletion.element,
        !managed && h('div', { className: 'xhs-tabs' }, ...[['posts', '抖音草稿'], ['accounts', '抖音账号']].map(([key, label]) => h('button', { key, type: 'button', className: `xhs-tab ${tab === key ? 'active' : ''}`, disabled: !!busy, onClick: () => { setTab(key); setSelectedAccount(null); setProfile(null); setEditor(null); setError(''); setMessage('') } }, label))),
        !editor && h(React.Fragment, null,
          selectedAccount && h('section', { className: 'xhs-profile', 'aria-label': '抖音账号详情' },
            h('div', { className: 'xhs-profile-nav', ...(managed ? { style: { justifyContent: 'flex-end' } } : {}) }, !managed && h('button', { type: 'button', className: 'xhs-back', onClick: () => { setSelectedAccount(null); setProfile(null) } }, '← 返回账号管理'), h('button', { type: 'button', className: 'xhs-button', disabled: profile?.status === 'loading' || profile?.status === 'refreshing', onClick: () => setProfileRefresh(n => n + 1) }, profile?.status === 'refreshing' ? h(Loading, { label: '刷新中…' }) : '刷新数据')),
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
      const accountDeletion = useAccountDeletion(value, () => { setLoginQr(null); setError(''); setNotice('账号已删除。') })
      const visibleAccounts = accounts.filter(item => !targetId || item.id === targetId)
      const visiblePosts = posts.filter(item => !targetId || item.id === targetId)
      React.useEffect(() => { if (initialPlatform !== 'douyin') onPendingChange?.({ dirty: !!editor || !!schedule, busy }) }, [editor, schedule, busy])
      React.useEffect(() => {
        if (!loginQr?.accountId) return
        let disposed = false; let pending = false
        const timer = setInterval(async () => {
          if (pending || accountDeletion.isSubmitting('xiaohongshu', loginQr.accountId)) return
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
        if (kind === 'account') return accountDeletion.open('xiaohongshu', item)
        if (!window.confirm(`确定删除草稿「${item.title || '无标题'}」吗？此操作无法撤销。`)) return
        setBusy(true); setError(''); setNotice('')
        try {
          if (!await form.mutate([{ op: 'set', path: ['posts'], value: posts.filter(post => post.id !== item.id) }], snapshot.revision)) throw new Error('删除失败，数据可能已在其他页面更改，请重试。')
          setNotice('草稿已删除。')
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
        accountDeletion.element,
        h('style', null, `.xhs-workspace{max-width:760px;padding:24px;color:var(--dsw-alias-label-primary,inherit);font:var(--dsw-font-s-14,14px/1.6 sans-serif)}.xhs-workspace *{box-sizing:border-box}.xhs-workspace h2,.xhs-workspace h3,.xhs-workspace p{margin:0}.xhs-workspace h2{font-size:24px;line-height:32px}.xhs-sub,.xhs-meta{color:var(--dsw-alias-label-secondary,#6b7280)}.xhs-sub{margin-top:6px!important}.xhs-tabs{display:flex;gap:6px;margin:22px 0 18px;border-bottom:1px solid var(--dsw-alias-border-l3,#e4e4e7)}.xhs-tab{border:0;border-bottom:2px solid transparent;background:none;color:inherit;padding:9px 14px;cursor:pointer;font:inherit}.xhs-tab.active{border-color:#df3b46;color:#c62d39;font-weight:600}.xhs-head,.xhs-row,.xhs-actions{display:flex;align-items:center;justify-content:space-between;gap:12px}.xhs-head{margin:16px 0}.xhs-head h3{font-size:17px}.xhs-list{display:grid;gap:9px}.xhs-row{padding:15px 16px;border:1px solid var(--dsw-alias-settings-card-stroke,#e4e4e7);border-radius:12px}.xhs-row-main{min-width:0}.xhs-row strong{display:block;overflow-wrap:anywhere}.xhs-meta{font-size:12px;margin-top:4px!important}.xhs-actions{justify-content:flex-end;flex-wrap:wrap;flex-shrink:0}.xhs-button,.xhs-link{font:inherit;color:inherit;text-decoration:none;background:transparent;border:1px solid var(--dsw-alias-border-l3,#ddd);border-radius:8px;padding:7px 12px;cursor:pointer}.xhs-button.primary,.xhs-link.primary{color:#fff;background:#dc3545;border-color:#dc3545}.xhs-button:disabled{opacity:.5;cursor:not-allowed}.xhs-empty,.xhs-hint{padding:18px;border:1px dashed var(--dsw-alias-border-l3,#ddd);border-radius:12px;color:var(--dsw-alias-label-secondary,#6b7280)}.xhs-form{display:grid;gap:15px;margin-top:20px}.xhs-field{display:grid;gap:5px;font-weight:600}.xhs-field input,.xhs-field textarea,.xhs-field select{width:100%;font:inherit;font-weight:400;color:inherit;background:var(--dsw-alias-bg-layer-1,transparent);border:1px solid var(--dsw-alias-border-l3,#d4d4d8);border-radius:8px;padding:9px}.xhs-field textarea{min-height:150px;resize:vertical}.xhs-form .xhs-field:last-of-type textarea{min-height:80px}.xhs-hint{border-style:solid;font-size:13px}.xhs-error{color:var(--dsw-alias-label-danger,#c33);margin:12px 0!important;white-space:pre-wrap}.xhs-notice{margin:12px 0!important;color:var(--dsw-alias-label-secondary,#6b7280)}@media(max-width:560px){.xhs-workspace{padding:16px}.xhs-row{align-items:flex-start;flex-direction:column}.xhs-actions{justify-content:flex-start}.xhs-head{align-items:flex-start}}`),
        h('style', null, `.xhs-account-open{display:block;padding:0;border:0;background:none;color:inherit;font:inherit;font-weight:600;text-align:left;cursor:pointer}.xhs-account-open:hover,.xhs-note-title:hover{text-decoration:underline}.xhs-profile-nav{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:20px 0}.xhs-back{border:0;padding:6px 0;background:none;color:inherit;font:inherit;cursor:pointer}.xhs-profile-header{display:flex;align-items:center;gap:16px;margin:24px 0 18px}.xhs-avatar{width:64px;height:64px;border-radius:50%;object-fit:cover;background:var(--dsw-alias-bg-layer-2,#eee)}.xhs-avatar-fallback{display:grid;place-items:center;font-size:24px;font-weight:600}.xhs-bio{margin-top:6px!important;color:var(--dsw-alias-label-secondary,#6b7280);white-space:pre-wrap;overflow-wrap:anywhere}.xhs-stats{display:flex;flex-wrap:wrap;gap:28px;padding:16px 0;border-block:1px solid var(--dsw-alias-border-l3,#e4e4e7)}.xhs-stats strong,.xhs-stats span{display:block}.xhs-stats span{font-size:12px;color:var(--dsw-alias-label-secondary,#6b7280)}.xhs-profile-notes-head{margin:22px 0 12px}.xhs-note-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}.xhs-note{border:1px solid var(--dsw-alias-border-l3,#e4e4e7);border-radius:10px;overflow:hidden;min-width:0}.xhs-note-cover{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;background:var(--dsw-alias-bg-layer-2,#eee)}.xhs-note-content{padding:10px 12px}.xhs-note-title{font-weight:600;color:inherit;text-decoration:none;overflow-wrap:anywhere}.xhs-note-stats{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;color:var(--dsw-alias-label-secondary,#6b7280);font-size:12px}.xhs-profile-error{padding:16px;border:1px solid var(--dsw-alias-border-l3,#ddd);border-radius:10px}.xhs-profile-error p{margin-top:6px!important;overflow-wrap:anywhere}`),
        h('style', null, `.xhs-qr{margin:16px 0;padding:18px;border:1px solid var(--dsw-alias-border-l3,#ddd);border-radius:12px;display:flex;align-items:center;gap:18px;flex-wrap:wrap}.xhs-qr img{width:160px;height:160px;object-fit:contain;background:#fff;border-radius:8px}.xhs-qr-info{display:grid;gap:8px}.xhs-qr-info .xhs-actions{justify-content:flex-start}.xhs-environment{display:grid;gap:8px;margin:16px 0;color:var(--dsw-alias-label-secondary,#6b7280);font-size:13px}.xhs-environment progress{width:min(100%,360px);height:8px;accent-color:#dc3545}`),
        h('style', null, `.xhs-draft-detail{align-items:flex-start;flex-direction:column;margin-top:20px}.xhs-draft-detail .xhs-row-main{width:100%}.xhs-draft-detail .xhs-actions{align-self:flex-end}.xhs-draft-body{margin:16px 0 4px!important;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.7}`),
        h('h2', null, managed && targetId && initialTab === 'posts' ? '草稿详情' : '创作工作台'),
        h('p', { className: 'xhs-sub' }, managed && targetId && initialTab === 'posts' ? `${initialPlatform === 'douyin' ? '抖音' : '小红书'} · 定时发布需要保持 Harness 运行。` : '生成图文，管理账号、草稿和发布计划。'),
        h('style', null, `.xhs-platform{display:flex;align-items:center;gap:12px;margin-top:24px}.xhs-platform label{color:var(--dsw-alias-label-secondary,#6b7280);font-size:13px}.xhs-platform select{min-width:150px;padding:8px 30px 8px 12px;border:1px solid var(--dsw-alias-border-l3,#d4d4d8);border-radius:8px;background:var(--dsw-alias-bg-layer-1,transparent);color:inherit;font:inherit;cursor:pointer}.xhs-platform select:disabled{opacity:.5;cursor:not-allowed}.xhs-platform select:focus-visible{outline:2px solid var(--dsw-alias-brand-text,#4263d9);outline-offset:2px}`),
        !managed && h('div', { className: 'xhs-platform' }, h('label', { htmlFor: 'creator-platform' }, '媒体平台'), h('select', { id: 'creator-platform', value: platform, disabled: platformBusy, onChange: event => { const next = event.target.value; if (next === 'douyin') setVisitedDouyin(true); setPlatform(next) } }, h('option', { value: 'xiaohongshu' }, '小红书'), h('option', { value: 'douyin' }, '抖音'))),
        visitedDouyin && h('div', { hidden: platform !== 'douyin' }, h(DouyinWorkspace, { form, onUploadBusy: setPlatformBusy, initialTab, initialCreate: initialCreate && initialPlatform === 'douyin', initialProfile, targetId, managed, onPendingChange })),
        snapshot.status !== 'ready' ? h('p', { className: 'xhs-notice' }, snapshot.status === 'loading' ? h(Loading, { label: '正在加载…' }) : '配置暂不可用。') : null,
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
            h('button', { type: 'button', className: 'xhs-button', disabled: !profile || profile.accountId !== selectedAccount || profile.status === 'loading' || profile.status === 'refreshing', onClick: () => setProfileRefresh(n => n + 1) }, profile?.status === 'refreshing' ? h(Loading, { label: '刷新中…' }) : '刷新数据')),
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
              const card = feed.noteCard || {}; const cover = card.cover || {}; const image = [cover.urlDefault, cover.urlPre, cover.url, ...(Array.isArray(cover.infoList) ? cover.infoList.map(item => item.url) : [])].map(url => safeImage(url)).find(Boolean)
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
    function AccountAvatar({ src, platform, title }) {
      const [failed, setFailed] = React.useState('')
      const image = safeImage(src, platform)
      return h('span', { className: 'unified-account-avatar', 'aria-hidden': true }, image && image !== failed
        ? h('img', { src: image, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer', onError: () => setFailed(image) })
        : Array.from(title)[0])
    }

    function Workspace({ form, onHome, mode, active, loadAccountArtwork, onAccountPlanning }) {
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
      const [accountAvatars, setAccountAvatars] = React.useState({})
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
        if (!loadAccountArtwork || active === false || tab !== 'accounts' || snapshot.status !== 'ready') return
        let disposed = false
        const refresh = () => loadAccountArtwork().then(rows => {
          if (!disposed) setAccountAvatars(Object.fromEntries(rows.map(row => [`${row.platform}:${row.id}`, row.account.avatar])))
        }).catch(() => {})
        refresh()
        const timer = setInterval(refresh, 30_000)
        return () => { disposed = true; clearInterval(timer) }
      }, [loadAccountArtwork, active, tab, snapshot.status, accountKey, statusRefresh])
      const accountDeletion = useAccountDeletion(value, (platform, id, removedPostIds) => {
        const key = `${platform}:${id}`
        updateLogin(key, null)
        setManagedAccount(current => current === key ? '' : current)
        if (selection?.platform === platform && (selection.tab === 'accounts' ? selection.id === id : removedPostIds.includes(selection.id))) {
          setSelection(null); setDetailOpen(false); setPending({ dirty: false, busy: false })
        }
        setMessage('账号已删除。')
      })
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
              if (loginRef.current[key] || accountLocks.current.has(key) || accountDeletion.isSubmitting(platform, id)) continue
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
            if (session.phase !== 'waiting' || polling.current.has(key) || accountLocks.current.has(key) || accountDeletion.isSubmitting(session.platform, session.id)) return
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
              h('button', { type: 'button', className: 'unified-button danger', disabled: busy || !snapshot.writable, onClick: () => accountDeletion.open(platform, item) }, '删除账号'))),
          session && h('section', { className: 'unified-account-panel unified-account-login', 'aria-label': `登录${platformName(platform)}账号 ${title}`, onClick: event => event.stopPropagation() },
            session.image && h('img', { src: session.image, alt: `${platformName(platform)}登录二维码` }),
            h('div', null, h('p', { role: session.phase === 'error' ? 'alert' : 'status' }, session.message),
              session.phase === 'starting' && h('progress', { 'aria-label': `正在配置${platformName(platform)}环境` }),
              h('div', { className: 'unified-account-actions' },
                !['done', 'starting'].includes(session.phase) && h('button', { type: 'button', className: 'unified-button', disabled: busy, onClick: () => runAccount(platform, item.id, 'login') }, session.phase === 'waiting' ? '刷新二维码' : '重试'),
                h('button', { type: 'button', className: 'unified-button', disabled: busy, onClick: () => runAccount(platform, item.id, 'close') }, '关闭')))))
      }
      const accountCard = (platform, item, index = 0) => {
        const key = `${platform}:${item.id}`
        const title = item.name || '未命名账号'
        const state = accountStates[key] || { state: 'unknown' }
        const status = { online: '在线', offline: '未登录或需验证', checking: '检测中', unknown: '状态未知' }[state.state]
        const openLabel = { online: '查看主页', checking: '检测中', offline: '重新登录', unknown: '登录' }[state.state]
        const microTag = `${String(index + 1).padStart(2, '0')} / ${platform === 'douyin' ? 'DOUYIN' : 'XIAOHONGSHU'}`
        return h('article', { className: `unified-account-card ${platform}`, key },
          h('div', { className: 'unified-account-top' },
            h('span', { className: 'unified-account-micro' }, microTag),
            h('span', { className: `unified-account-status ${state.state}`, title: state.message || status }, status)),
          h('button', { type: 'button', className: 'unified-account-open', 'aria-label': `${state.state === 'online' ? '查看' : state.state === 'checking' ? '检测中' : '登录'}${platformName(platform)}账号 ${title}`, onClick: () => openAccount(platform, item.id, state.state) },
            h('span', { className: 'unified-account-person' },
              h(AccountAvatar, { src: accountAvatars[key], platform, title }),
              h('span', { className: 'unified-account-label' }, h('strong', null, title),
                h('span', { className: 'unified-account-meta' }, `${platformName(platform)} · ${openLabel}`)))),
          h('div', { className: 'unified-account-footer' },
            h('div', { className: 'unified-account-card-actions' },
              onAccountPlanning && h('button', { type: 'button', className: 'unified-quiet-btn', disabled: !snapshot.writable, 'aria-label': `策划设置 ${title}`,
                onClick: event => onAccountPlanning({ id: item.id, platform }, event.currentTarget) }, '策划设置'),
              h('button', { type: 'button', className: 'unified-pill-btn', 'aria-label': `管理${platformName(platform)}账号 ${title}`, 'aria-expanded': managedAccount === key,
                onClick: () => setManagedAccount(old => old === key ? '' : key) }, '管理')),
            h('button', { type: 'button', className: 'unified-account-orb', title: openLabel, 'aria-label': `${openLabel} ${title}`, onClick: () => openAccount(platform, item.id, state.state) }, '↗')),
          accountDetails(platform, item))
      }
      return h('div', { className: 'xhs-workspace' },
        accountDeletion.element,
        h('style', null, `
          .xhs-workspace{max-width:760px;padding:24px;color:var(--dsw-alias-label-primary,inherit);font:var(--dsw-font-s-14,14px/1.6 sans-serif)}.xhs-workspace *{box-sizing:border-box}.xhs-workspace h2,.xhs-workspace h3,.xhs-workspace p{margin:0}.xhs-workspace h2{font-size:24px;line-height:32px}.xhs-sub,.xhs-meta{color:var(--dsw-alias-label-secondary,#6b7280)}.xhs-sub{margin-top:6px!important}.xhs-meta{font-size:12px;margin-top:4px!important}.xhs-tabs{display:flex;gap:6px;margin:22px 0 18px;border-bottom:1px solid var(--dsw-alias-border-l3,#e4e4e7)}.xhs-tab{border:0;border-bottom:2px solid transparent;background:none;color:inherit;padding:9px 14px;cursor:pointer;font:inherit}.xhs-tab.active{border-color:#df3b46;color:#c62d39;font-weight:600}
          .unified-toolbar{display:flex;align-items:end;justify-content:space-between;gap:12px;margin:20px 0 16px}.unified-filter{display:grid;gap:5px;color:var(--dsw-alias-label-secondary,#6b7280);font-size:12px}.unified-filter select{min-width:150px;padding:8px 30px 8px 12px;border:1px solid var(--dsw-alias-border-l3,#d4d4d8);border-radius:8px;background:var(--dsw-alias-bg-layer-1,transparent);color:var(--dsw-alias-label-primary,inherit);font:inherit;font-size:14px;cursor:pointer}.unified-button{border:1px solid var(--dsw-alias-border-l3,#ddd);border-radius:8px;padding:7px 12px;background:transparent;color:inherit;font:inherit;cursor:pointer}.unified-button.primary{background:#dc3545;border-color:#dc3545;color:white}.unified-button:disabled{opacity:.5;cursor:not-allowed}.unified-button:hover:not(:disabled){filter:brightness(.92)}.unified-list{display:grid;gap:9px}.unified-row{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:15px 16px;border:1px solid var(--dsw-alias-settings-card-stroke,#e4e4e7);border-radius:12px}.unified-main{min-width:0}.unified-main strong{overflow-wrap:anywhere}.unified-platform{display:inline-block;margin-left:8px;padding:1px 7px;border-radius:6px;background:var(--dsw-alias-bg-layer-2,#eee);color:var(--dsw-alias-label-secondary,#6b7280);font-size:12px}.unified-empty{padding:18px;border:1px dashed var(--dsw-alias-border-l3,#ddd);border-radius:12px;color:var(--dsw-alias-label-secondary,#6b7280)}.unified-message{margin:12px 0!important;color:var(--dsw-alias-label-secondary,#6b7280)}.unified-back{margin:0 0 8px;padding:6px 0;border:0;background:none;color:var(--dsw-alias-label-secondary,#6b7280);font:inherit;cursor:pointer}.unified-detail>.xhs-workspace{padding:0}
          .unified-account-status{display:inline-flex;align-items:center;gap:6px;margin-left:10px;font-size:12px;color:var(--dsw-alias-label-secondary,#8a8f99)}.unified-account-status:before{content:'';width:7px;height:7px;border-radius:50%;background:currentColor}.unified-account-status.online{color:#15965c}.unified-account-status.offline{color:#e04452}.unified-toolbar-actions{display:flex;gap:8px;align-items:center}
          .unified-dialog{width:min(480px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box;border:1px solid var(--dsw-alias-settings-card-stroke,#d4d4d8);border-radius:18px;padding:24px;background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#16181d);box-shadow:0 24px 70px #0005;font:var(--dsw-font-s-14,14px/1.6 sans-serif)}.unified-dialog::backdrop{background:#0009}.unified-dialog-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}.unified-dialog h3{margin:0;font-size:19px;line-height:28px}.unified-dialog p{margin:4px 0 0;color:var(--dsw-alias-label-secondary,#6b7280);font-size:13px}.unified-close{border:0;background:none;color:var(--dsw-alias-label-secondary,#6b7280);font-size:21px;cursor:pointer;padding:0 4px}.unified-platform-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:22px}.unified-platform-card{display:flex;flex-direction:column;min-width:0;padding:0;overflow:hidden;border:1px solid var(--dsw-alias-border-l3,#d4d4d8);border-radius:12px;background:transparent;color:inherit;text-align:left;font:inherit;cursor:pointer;transition:border-color .18s,transform .18s}.unified-platform-card:hover{border-color:var(--dsw-alias-label-secondary,#888);transform:translateY(-2px)}.unified-platform-card:active{transform:translateY(0)}.unified-platform-card:focus-visible,.unified-close:focus-visible{outline:2px solid var(--dsw-alias-brand-text,#4263d9);outline-offset:2px}.unified-platform-card strong{display:block;padding:12px 14px;font-size:15px}.unified-platform-image,.unified-platform-mark{display:block;width:100%;aspect-ratio:1.45;object-fit:cover;background:#222}.unified-platform-mark{display:grid;place-items:center;font-size:26px;font-weight:700}.unified-platform-mark.red{color:#d5354a;background:#fce7ea}.unified-platform-mark.dark{color:#fff;background:#262830}@media(prefers-reduced-motion:reduce){.unified-platform-card{transition:none}}
          .unified-list.accounts{grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));align-items:start;gap:16px}.unified-row-actions{display:flex;align-items:center;gap:8px;flex-shrink:0}.unified-button.danger{color:var(--dsw-alias-label-danger,#c33)}
          .unified-account-card{min-width:0;padding:24px 26px 22px;overflow:hidden;border:1px solid color-mix(in srgb,var(--dsw-alias-label-primary,#1b2230) 6%,transparent);border-radius:22px;background:var(--dsw-alias-bg-layer-1,#fff);box-shadow:0 2px 10px -4px rgba(15,23,42,.05);transition:transform .28s cubic-bezier(.22,1,.36,1),box-shadow .28s cubic-bezier(.22,1,.36,1),border-color .28s cubic-bezier(.22,1,.36,1);--unified-avatar-bg:color-mix(in srgb,var(--dsw-alias-label-primary,#1b2230) 7%,transparent);--unified-avatar-ink:var(--dsw-alias-label-primary,#1b2230)}
          .unified-account-card:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--dsw-alias-label-primary,#1b2230) 12%,transparent);box-shadow:0 18px 40px -24px rgba(15,23,42,.14),0 2px 6px rgba(15,23,42,.03)}
          .unified-account-top{display:flex;align-items:center;justify-content:space-between;gap:12px}
          .unified-account-micro{font-size:10.5px;font-weight:500;letter-spacing:.09em;text-transform:uppercase;color:var(--dsw-alias-label-secondary,#8f97a6);font-variant-numeric:tabular-nums}
          .unified-account-top .unified-account-status{margin-left:0;font-size:11.5px;gap:6px}.unified-account-top .unified-account-status:before{width:6px;height:6px}
          .unified-account-open{display:block;width:100%;padding:0;margin:22px 0 24px;border:0;background:none;color:inherit;text-align:start;cursor:pointer;font:inherit}
          .unified-account-open:focus-visible{outline:2px solid var(--dsw-alias-brand-text,#4263d9);outline-offset:4px;border-radius:12px}
          .unified-account-person{position:relative;display:flex;align-items:center;gap:16px;min-width:0}
          .unified-account-avatar{display:grid;flex:none;place-items:center;width:48px;height:48px;border:1px solid color-mix(in srgb,var(--dsw-alias-label-primary,#1b2230) 8%,transparent);border-radius:14px;overflow:hidden;background:var(--unified-avatar-bg);color:var(--unified-avatar-ink);font-size:18px;font-weight:600}.unified-account-avatar img{width:100%;height:100%;object-fit:cover}
          .unified-account-label{display:grid;flex:1;min-width:0;gap:3px}.unified-account-label strong{font-size:18px;font-weight:500;line-height:1.3;letter-spacing:-.02em;overflow-wrap:anywhere}.unified-account-meta{display:flex;align-items:center;flex-wrap:wrap;gap:4px 8px;color:var(--dsw-alias-label-secondary,#5f6776);font-size:13px}
          .unified-account-footer{display:flex;align-items:center;justify-content:space-between;gap:12px}
          .unified-account-card-actions{display:flex;align-items:center;gap:16px;flex-wrap:wrap}
          .unified-quiet-btn{border:0;background:none;padding:4px 0;color:var(--dsw-alias-label-secondary,#5f6776);font:inherit;font-size:13px;font-weight:500;cursor:pointer;transition:color .18s}.unified-quiet-btn:hover:not(:disabled){color:var(--dsw-alias-label-primary,#1b2230)}.unified-quiet-btn:disabled{opacity:.45;cursor:not-allowed}
          .unified-pill-btn{height:32px;padding:0 14px;border:0;border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-label-primary,#1b2230) 6%,transparent);color:var(--dsw-alias-label-primary,#1b2230);font:inherit;font-size:12.5px;font-weight:500;cursor:pointer;transition:background .18s}.unified-pill-btn:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary,#1b2230) 11%,transparent)}.unified-pill-btn:disabled{opacity:.45;cursor:not-allowed}
          .unified-account-orb{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border:0;border-radius:50%;background:color-mix(in srgb,var(--dsw-alias-label-primary,#1b2230) 6%,transparent);color:var(--dsw-alias-label-primary,#1b2230);font-size:14px;cursor:pointer;flex:none;transition:background .2s,transform .22s}.unified-account-orb:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary,#1b2230) 11%,transparent);transform:translate(1px,-1px)}
          .unified-account-card .unified-account-panel{margin:18px 0 0;padding:16px 0 2px;border-top:1px solid color-mix(in srgb,var(--dsw-alias-label-primary,#1b2230) 7%,transparent)}.unified-account-panel p{color:var(--dsw-alias-label-secondary,#6b7280)}.unified-account-actions{display:flex;gap:8px;flex-wrap:wrap}.unified-account-login{display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap}.unified-account-login img{width:160px;max-width:100%;height:auto;aspect-ratio:1;object-fit:contain;border-radius:8px;background:white}.unified-account-login .unified-account-actions{margin-top:10px}.unified-account-login progress{display:block;width:min(100%,240px);height:8px;margin-top:10px;accent-color:#dc3545}.unified-account-editor{margin-top:12px;padding:16px;border:1px solid var(--dsw-alias-settings-card-stroke,#ddd);border-radius:12px}.unified-account-editor h3{font-size:15px}.unified-account-editor .unified-account-actions{margin-top:12px}.unified-account-editor label{display:grid;gap:5px;margin-top:12px}.unified-account-editor input{width:100%;padding:8px;border:1px solid var(--dsw-alias-border-l3,#ddd);border-radius:8px;background:var(--dsw-alias-bg-layer-1,transparent);color:inherit;font:inherit}.unified-account-error{color:var(--dsw-alias-label-danger,#c33)!important}
          .unified-dialog .unified-account-editor{margin:0;padding:0;border:0}.unified-dialog .unified-account-editor h3{font-size:19px;line-height:28px}.unified-dialog .unified-account-editor label{margin-top:18px}.unified-dialog .unified-account-editor .unified-account-actions{justify-content:flex-end;margin-top:24px}
          @media(max-width:560px){.xhs-workspace{padding:16px}.unified-row{align-items:flex-start;flex-direction:column}.unified-detail>.xhs-workspace{padding:0}}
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
          snapshot.status !== 'ready' ? h('p', { className: 'unified-message', role: 'status' }, snapshot.status === 'loading' ? h(Loading, { label: '正在加载…' }) : '配置暂不可用。') : !snapshot.writable ? h('p', { className: 'unified-message' }, '当前配置为只读。') : null,
          snapshot.status === 'ready' && (entries.length ? h('div', { className: `unified-list${tab === 'accounts' ? ' accounts' : ''}` }, ...entries.map(({ platform, item }, index) => {
            if (tab === 'accounts') return accountCard(platform, item, index)
            const title = item.title || '无标题草稿'
            const accountList = platform === 'douyin' ? value.douyinAccounts || [] : value.accounts || []
            const account = accountList.find(entry => entry.id === item.accountId)?.name || '未选择账号'
            return h('article', { className: 'unified-row', key: `${platform}:${item.id}` },
              h('div', { className: 'unified-main' }, h('strong', null, title), h('span', { className: 'unified-platform' }, platformName(platform)), h('p', { className: 'xhs-meta' }, `${account} · ${statusName(item.status)}`)),
              h('div', { className: 'unified-row-actions' }, h('button', { type: 'button', className: 'unified-button', 'aria-label': `管理${platformName(platform)}草稿 ${title}`, onClick: () => open(platform, item.id) }, '管理'),
                ['draft', 'failed'].includes(item.status || 'draft') && h('button', { type: 'button', className: 'unified-button danger', disabled: !snapshot.writable || !!deleting, 'aria-label': `删除${platformName(platform)}草稿 ${title}`, onClick: () => removeDraft(platform, item) }, deleting === `${platform}:${item.id}` ? '删除中…' : '删除')))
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
  },
})
