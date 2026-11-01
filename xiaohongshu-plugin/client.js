window.__ModuleLoader__.load({
  id: 'dsh-xiaohongshu-workspace',
  factory(require) {
    const React = require('react')
    const h = React.createElement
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

    function DouyinWorkspace({ form, onUploadBusy }) {
      const snapshot = React.useSyncExternalStore(form.subscribe.bind(form), form.getSnapshot.bind(form), form.getSnapshot.bind(form))
      const [tab, setTab] = React.useState('posts')
      const [editor, setEditor] = React.useState(null)
      const [qr, setQr] = React.useState(null)
      const [schedule, setSchedule] = React.useState(null)
      const [busy, setBusy] = React.useState('')
      const [message, setMessage] = React.useState('')
      const [error, setError] = React.useState('')
      const [selectedAccount, setSelectedAccount] = React.useState(null)
      const [profile, setProfile] = React.useState(null)
      const [profileRefresh, setProfileRefresh] = React.useState(0)
      const value = snapshot.value || {}; const accounts = value.douyinAccounts || []; const posts = value.douyinPosts || []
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
        try { const result = await request(input); setMessage(result.message || '操作完成。'); if (input.action === 'douyinSchedule') setSchedule(null); if (input.action === 'douyinLogin') setQr(!result.loggedIn && !result.loginComplete ? { accountId: input.accountId, image: result.qrImage || '' } : null); if ((input.action === 'douyinStatus' && (result.loggedIn || result.loginClosed || result.loginComplete)) || input.action === 'douyinForget' || input.action === 'douyinCancelLogin') setQr(null) }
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
        if (kind === 'account' && posts.some(p => p.accountId === item.id)) { setError('该账号仍有关联草稿，请先更换或删除草稿。'); return }
        if (!window.confirm(`确定删除「${item.name || item.title}」吗？`)) return
        setBusy('remove'); setError('')
        try { if (kind === 'account') await request({ action: 'douyinForget', accountId: item.id }); const key = kind === 'account' ? 'douyinAccounts' : 'douyinPosts'; if (!await form.mutate([{ op: 'set', path: [key], value: (value[key] || []).filter(x => x.id !== item.id) }], snapshot.revision)) throw new Error('删除冲突，请重试。'); setMessage('已删除。') } catch (err) { setError(err.message) } finally { setBusy('') }
      }
      const field = (label, key, multiline = false) => h('label', { className: 'xhs-field' }, label, h(multiline ? 'textarea' : 'input', { value: editor.data[key] || '', disabled: !!busy, onChange: e => change(key, e.target.value) }))
      return h('section', null,
        h('div', { className: 'xhs-tabs' }, ...[['posts', '抖音草稿'], ['accounts', '抖音账号']].map(([key, label]) => h('button', { key, type: 'button', className: `xhs-tab ${tab === key ? 'active' : ''}`, disabled: !!busy, onClick: () => { setTab(key); setSelectedAccount(null); setProfile(null); setEditor(null); setError(''); setMessage('') } }, label))),
        !editor && h(React.Fragment, null,
          selectedAccount && h('section', { className: 'xhs-profile', 'aria-label': '抖音账号详情' },
            h('div', { className: 'xhs-profile-nav' }, h('button', { type: 'button', className: 'xhs-back', onClick: () => { setSelectedAccount(null); setProfile(null) } }, '← 返回账号管理'), h('button', { type: 'button', className: 'xhs-button', disabled: profile?.status === 'loading' || profile?.status === 'refreshing', onClick: () => setProfileRefresh(n => n + 1) }, profile?.status === 'refreshing' ? '刷新中…' : '刷新数据')),
            h('div', { className: 'xhs-profile-header' }, h('div', { className: 'xhs-avatar xhs-avatar-fallback', 'aria-hidden': true }, (accounts.find(a => a.id === selectedAccount)?.name || '抖').slice(0, 1)), h('div', null, h('h3', null, accounts.find(a => a.id === selectedAccount)?.name || '抖音账号'), h('p', { className: 'xhs-meta' }, '作品数据来自该账号的抖音创作者中心'))),
            (!profile || profile.accountId !== selectedAccount || profile.status === 'loading') && h('p', { className: 'xhs-notice', role: 'status' }, '正在读取账号作品和数据…'),
            profile?.accountId === selectedAccount && profile.status === 'error' && h('div', { className: 'xhs-profile-error', role: 'alert' }, h('strong', null, '无法读取账号数据'), h('p', null, profile.error), h('p', { className: 'xhs-meta' }, '请检查账号登录状态后刷新。')),
            profile?.accountId === selectedAccount && profile.data && h(React.Fragment, null,
              h('div', { className: 'xhs-profile-notes-head' }, h('h3', null, profile.data.total !== null ? `作品（${profile.data.total}）` : '作品'), h('p', { className: 'xhs-meta' }, profile.data.complete ? '当前作品及数据' : `已读取 ${profile.data.works.length} 个作品，列表可能未加载完全。`)),
              profile.data.works.length ? h('div', { className: 'xhs-list' }, ...profile.data.works.map((work, index) => h('article', { className: 'xhs-row', key: `${work.id}-${index}` }, h('div', { className: 'xhs-row-main' }, h('strong', null, work.title), h('p', { className: 'xhs-meta' }, [work.date, work.duration, work.status].filter(Boolean).join(' · ')), h('div', { className: 'xhs-note-stats' }, ...work.metrics.map(metric => h('span', { key: metric.name }, `${metric.name} ${metric.value}`))))))) : h('div', { className: 'xhs-empty' }, profile.data.complete ? '该账号暂无作品。' : '暂未读取到作品，请刷新重试。'))),
          !selectedAccount && h('div', { className: 'xhs-head' }, h('div', null, h('h3', null, tab === 'accounts' ? '抖音账号' : '抖音草稿'), h('p', { className: 'xhs-meta' }, tab === 'accounts' ? '不同账号使用独立登录会话。' : '发布后请在抖音创作中心确认状态。')), button(tab === 'accounts' ? '添加抖音账号' : '新建抖音草稿', () => edit(tab === 'accounts' ? 'account' : 'post'), true)),
          !selectedAccount && h('div', { className: 'xhs-list' }, ...(tab === 'accounts' ? accounts : posts).map(item => h('article', { className: 'xhs-row', key: item.id }, h('div', { className: 'xhs-row-main' }, tab === 'accounts' ? h('button', { type: 'button', className: 'xhs-account-open', onClick: () => setSelectedAccount(item.id) }, item.name) : h('strong', null, item.title), h('p', { className: 'xhs-meta' }, tab === 'accounts' ? '抖音账号' : `${item.kind === 'video' ? '视频' : '图文'} · ${accounts.find(a => a.id === item.accountId)?.name || '未选择账号'} · ${{ draft: '草稿', scheduled: '已定时', failed: '失败', preparing: '准备中', publishing: '提交中', unknown: '结果待确认', published: '已发布' }[item.status || 'draft'] || item.status}${item.scheduledAt ? ` · ${new Date(item.scheduledAt).toLocaleString()}` : ''}`), item.publishError && h('p', { className: 'xhs-meta' }, item.publishError)),
            h('div', { className: 'xhs-actions' }, ...(tab === 'accounts' ? [button('登录', () => act({ action: 'douyinLogin', accountId: item.id })), button('检查登录', () => act({ action: 'douyinStatus', accountId: item.id })), button('退出登录', () => { if (window.confirm('退出后需要重新扫码，确定退出？')) act({ action: 'douyinForget', accountId: item.id }) }), button('编辑', () => edit('account', item)), button('删除', () => remove('account', item))] : item.status === 'scheduled' ? [button('取消定时', () => act({ action: 'douyinCancel', postId: item.id }))] : ['unknown', 'publishing', 'preparing'].includes(item.status) ? [item.status !== 'preparing' && button('已确认发布', () => { if (window.confirm('请先在抖音创作中心确认作品已发布。确定标记为已发布？')) act({ action: 'douyinConfirm', postId: item.id }) }), button('确认未发布并恢复草稿', () => { if (window.confirm('请先在抖音创作中心确认没有重复作品。确定恢复草稿？')) act({ action: 'douyinReset', postId: item.id }) })] : item.status === 'published' ? [button('删除记录', () => remove('post', item))] : [button('编辑', () => edit('post', item)), button('定时发布', () => setSchedule({ id: item.id, at: '' })), button('立即发布', () => { if (window.confirm('确定发布到所选抖音账号？')) act({ action: 'douyinPublish', postId: item.id }) }), button('删除', () => remove('post', item))]))))),
          !selectedAccount && !(tab === 'accounts' ? accounts : posts).length && h('div', { className: 'xhs-empty' }, tab === 'accounts' ? '还没有抖音账号。' : '还没有抖音草稿。'),
          qr && tab === 'accounts' && h('div', { className: 'xhs-qr' }, qr.image && h('img', { src: qr.image, alt: '抖音登录二维码' }), h('div', { className: 'xhs-qr-info' }, h('strong', null, `登录 ${accounts.find(a => a.id === qr.accountId)?.name || '抖音账号'}`), h('p', { className: 'xhs-meta' }, '请在打开的浏览器窗口扫码并完成验证。'), button('刷新二维码', () => act({ action: 'douyinLogin', accountId: qr.accountId })), button('取消登录', () => act({ action: 'douyinCancelLogin', accountId: qr.accountId }))))),
        schedule && !editor && h('form', { className: 'xhs-form', onSubmit: event => { event.preventDefault(); if (!schedule.at) return; act({ action: 'douyinSchedule', postId: schedule.id, scheduledAt: new Date(schedule.at).toISOString() }) } }, h('label', { className: 'xhs-field' }, '发布时间', h('input', { type: 'datetime-local', required: true, value: schedule.at, onChange: e => setSchedule({ ...schedule, at: e.target.value }) })), h('p', { className: 'xhs-meta' }, '定时任务由本机执行，请保持 Harness 运行。'), h('div', { className: 'xhs-actions' }, button('取消', () => setSchedule(null)), h('button', { className: 'xhs-button primary', type: 'submit', disabled: !!busy || !schedule.at }, '保存定时任务'))),
        editor && h('form', { className: 'xhs-form', onSubmit: save }, h('h3', null, editor.kind === 'account' ? '编辑抖音账号' : '编辑抖音草稿'), editor.kind === 'account' ? field('账号名称', 'name') : h(React.Fragment, null,
          h('label', { className: 'xhs-field' }, '抖音账号', h('select', { value: editor.data.accountId, disabled: !!busy, onChange: e => change('accountId', e.target.value) }, h('option', { value: '' }, '请选择账号'), ...accounts.map(a => h('option', { key: a.id, value: a.id }, a.name)))),
          h('label', { className: 'xhs-field' }, '内容类型', h('select', { value: editor.data.kind, disabled: !!busy, onChange: e => change('kind', e.target.value) }, h('option', { value: 'image' }, '图文'), h('option', { value: 'video' }, '视频'))), field('标题', 'title'), field('正文和话题', 'body', true), h('label', { className: 'xhs-field' }, '选择图片或视频', h('input', { type: 'file', multiple: editor.data.kind === 'image', accept: editor.data.kind === 'image' ? 'image/png,image/jpeg,image/webp' : 'video/mp4,video/quicktime', disabled: !!busy, onChange: addFiles })), h('div', { className: 'xhs-list' }, ...(editor.data.mediaPaths || '').split('\n').filter(Boolean).map((file, index, all) => h('div', { className: 'xhs-row', key: `${file}-${index}` }, h('span', null, file.split(/[\\/]/).pop().replace(/^[0-9a-f-]{36}-/i, '')), button('移除', () => change('mediaPaths', all.filter((_, i) => i !== index).join('\n')))))), editor.data.imageAttachment && h('p', { className: 'xhs-meta' }, '已关联对话生成的图片附件。'), h('p', { className: 'xhs-meta' }, '图文支持多张图片；视频请选择一个 MP4 或 MOV 文件。')),
          h('div', { className: 'xhs-actions' }, button('取消', () => setEditor(null)), h('button', { className: 'xhs-button primary', type: 'submit', disabled: !!busy }, '保存'))),
        error && h('p', { className: 'xhs-error', role: 'alert' }, error), message && h('p', { className: 'xhs-notice', role: 'status' }, message))
    }

    function Workspace({ form }) {
      const snapshot = React.useSyncExternalStore(form.subscribe.bind(form), form.getSnapshot.bind(form), form.getSnapshot.bind(form))
      const [tab, setTab] = React.useState('posts')
      const [platform, setPlatform] = React.useState('xiaohongshu')
      const [platformBusy, setPlatformBusy] = React.useState(false)
      const [editor, setEditor] = React.useState(null)
      const [error, setError] = React.useState('')
      const [notice, setNotice] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const [schedule, setSchedule] = React.useState(null)
      const [loginQr, setLoginQr] = React.useState(null)
      const [imagePreview, setImagePreview] = React.useState('')
      const [selectedAccount, setSelectedAccount] = React.useState(null)
      const [profile, setProfile] = React.useState(null)
      const [profileRefresh, setProfileRefresh] = React.useState(0)
      const value = snapshot.value || {}
      const accounts = value.accounts || []
      const posts = value.posts || []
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
        setProfile({ accountId: selectedAccount, status: 'loading' })
        request({ action: 'profile', accountId: selectedAccount }).then(
          result => { if (!disposed) setProfile({ accountId: selectedAccount, status: 'ready', data: result.profile }) },
          err => { if (!disposed) setProfile({ accountId: selectedAccount, status: 'error', error: err.message || '读取主页失败。' }) },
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
      const profileData = profile?.accountId === selectedAccount && profile.status === 'ready' ? profile.data : null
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
        if (kind === 'account' && posts.some(post => post.accountId === item.id)) { setError('该账号仍有关联草稿。请先在草稿中更换或清除账号。'); return }
        if (!window.confirm(`确定删除${kind === 'account' ? '账号标签' : '草稿'}「${item.name || item.title || '无标题'}」吗？此操作无法撤销。`)) return
        const key = kind === 'account' ? 'accounts' : 'posts'
        setBusy(true); setError(''); setNotice('')
        try {
          if (kind === 'account') await request({ action: 'forget', accountId: item.id })
          const ok = await form.mutate([{ op: 'set', path: [key], value: (value[key] || []).filter(entry => entry.id !== item.id) }], snapshot.revision)
          if (!ok) throw new Error('删除失败，数据可能已在其他页面更改，请重试。')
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
        setBusy(true); setError(''); setNotice(input.action === 'login' ? '正在启动小红书服务；首次使用需下载浏览器，可能需要几分钟。' : '')
        try { const result = await request(input); setNotice(result.message || '操作完成。'); if (input.action === 'schedule') setSchedule(null); if (input.action === 'login') setLoginQr(result.qrImage ? { accountId: input.accountId, image: result.qrImage } : null); if ((input.action === 'status' && result.loggedIn) || input.action === 'forget') setLoginQr(null) }
        catch (err) { setError(err.message || '操作失败，请重试。') } finally { setBusy(false) }
      }
      const button = (label, onClick, primary = false) => h('button', { type: 'button', className: primary ? 'xhs-button primary' : 'xhs-button', disabled: busy || !snapshot.writable, onClick }, label)
      const field = (label, key, options = {}) => h('label', { className: 'xhs-field' }, label, h(options.multiline ? 'textarea' : 'input', { value: editor.data[key] || '', ...(options.required ? { required: true } : {}), ...(options.placeholder ? { placeholder: options.placeholder } : {}), onChange: event => change(key, event.target.value) }))
      return h('div', { className: 'xhs-workspace' },
        h('style', null, `.xhs-workspace{max-width:760px;padding:24px;color:var(--dsw-alias-label-primary,inherit);font:var(--dsw-font-s-14,14px/1.6 sans-serif)}.xhs-workspace *{box-sizing:border-box}.xhs-workspace h2,.xhs-workspace h3,.xhs-workspace p{margin:0}.xhs-workspace h2{font-size:24px;line-height:32px}.xhs-sub,.xhs-meta{color:var(--dsw-alias-label-secondary,#6b7280)}.xhs-sub{margin-top:6px!important}.xhs-tabs{display:flex;gap:6px;margin:22px 0 18px;border-bottom:1px solid var(--dsw-alias-border-l3,#e4e4e7)}.xhs-tab{border:0;border-bottom:2px solid transparent;background:none;color:inherit;padding:9px 14px;cursor:pointer;font:inherit}.xhs-tab.active{border-color:#df3b46;color:#c62d39;font-weight:600}.xhs-head,.xhs-row,.xhs-actions{display:flex;align-items:center;justify-content:space-between;gap:12px}.xhs-head{margin:16px 0}.xhs-head h3{font-size:17px}.xhs-list{display:grid;gap:9px}.xhs-row{padding:15px 16px;border:1px solid var(--dsw-alias-settings-card-stroke,#e4e4e7);border-radius:12px}.xhs-row-main{min-width:0}.xhs-row strong{display:block;overflow-wrap:anywhere}.xhs-meta{font-size:12px;margin-top:4px!important}.xhs-actions{justify-content:flex-end;flex-wrap:wrap;flex-shrink:0}.xhs-button,.xhs-link{font:inherit;color:inherit;text-decoration:none;background:transparent;border:1px solid var(--dsw-alias-border-l3,#ddd);border-radius:8px;padding:7px 12px;cursor:pointer}.xhs-button.primary,.xhs-link.primary{color:#fff;background:#dc3545;border-color:#dc3545}.xhs-button:disabled{opacity:.5;cursor:not-allowed}.xhs-empty,.xhs-hint{padding:18px;border:1px dashed var(--dsw-alias-border-l3,#ddd);border-radius:12px;color:var(--dsw-alias-label-secondary,#6b7280)}.xhs-form{display:grid;gap:15px;margin-top:20px}.xhs-field{display:grid;gap:5px;font-weight:600}.xhs-field input,.xhs-field textarea,.xhs-field select{width:100%;font:inherit;font-weight:400;color:inherit;background:var(--dsw-alias-bg-layer-1,transparent);border:1px solid var(--dsw-alias-border-l3,#d4d4d8);border-radius:8px;padding:9px}.xhs-field textarea{min-height:150px;resize:vertical}.xhs-form .xhs-field:last-of-type textarea{min-height:80px}.xhs-hint{border-style:solid;font-size:13px}.xhs-error{color:var(--dsw-alias-label-danger,#c33);margin:12px 0!important;white-space:pre-wrap}.xhs-notice{margin:12px 0!important;color:var(--dsw-alias-label-secondary,#6b7280)}@media(max-width:560px){.xhs-workspace{padding:16px}.xhs-row{align-items:flex-start;flex-direction:column}.xhs-actions{justify-content:flex-start}.xhs-head{align-items:flex-start}}`),
        h('style', null, `.xhs-account-open{display:block;padding:0;border:0;background:none;color:inherit;font:inherit;font-weight:600;text-align:left;cursor:pointer}.xhs-account-open:hover,.xhs-note-title:hover{text-decoration:underline}.xhs-profile-nav{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:20px 0}.xhs-back{border:0;padding:6px 0;background:none;color:inherit;font:inherit;cursor:pointer}.xhs-profile-header{display:flex;align-items:center;gap:16px;margin:24px 0 18px}.xhs-avatar{width:64px;height:64px;border-radius:50%;object-fit:cover;background:var(--dsw-alias-bg-layer-2,#eee)}.xhs-avatar-fallback{display:grid;place-items:center;font-size:24px;font-weight:600}.xhs-bio{margin-top:6px!important;color:var(--dsw-alias-label-secondary,#6b7280);white-space:pre-wrap;overflow-wrap:anywhere}.xhs-stats{display:flex;flex-wrap:wrap;gap:28px;padding:16px 0;border-block:1px solid var(--dsw-alias-border-l3,#e4e4e7)}.xhs-stats strong,.xhs-stats span{display:block}.xhs-stats span{font-size:12px;color:var(--dsw-alias-label-secondary,#6b7280)}.xhs-profile-notes-head{margin:22px 0 12px}.xhs-note-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}.xhs-note{border:1px solid var(--dsw-alias-border-l3,#e4e4e7);border-radius:10px;overflow:hidden;min-width:0}.xhs-note-cover{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;background:var(--dsw-alias-bg-layer-2,#eee)}.xhs-note-content{padding:10px 12px}.xhs-note-title{font-weight:600;color:inherit;text-decoration:none;overflow-wrap:anywhere}.xhs-note-stats{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;color:var(--dsw-alias-label-secondary,#6b7280);font-size:12px}.xhs-profile-error{padding:16px;border:1px solid var(--dsw-alias-border-l3,#ddd);border-radius:10px}.xhs-profile-error p{margin-top:6px!important;overflow-wrap:anywhere}`),
        h('style', null, `.xhs-qr{margin:16px 0;padding:18px;border:1px solid var(--dsw-alias-border-l3,#ddd);border-radius:12px;display:flex;align-items:center;gap:18px;flex-wrap:wrap}.xhs-qr img{width:160px;height:160px;object-fit:contain;background:#fff;border-radius:8px}.xhs-qr-info{display:grid;gap:8px}.xhs-qr-info .xhs-actions{justify-content:flex-start}`),
        h('h2', null, '创作工作台'),
        h('p', { className: 'xhs-sub' }, '生成图文，管理账号、草稿和发布计划。'),
        h('div', { className: 'xhs-tabs' }, ...[['xiaohongshu', '小红书'], ['douyin', '抖音']].map(([key, label]) => h('button', { key, type: 'button', className: `xhs-tab ${platform === key ? 'active' : ''}`, disabled: platformBusy, onClick: () => { setPlatform(key); setEditor(null); setSelectedAccount(null); setError(''); setNotice('') } }, label))),
        platform === 'douyin' && h(DouyinWorkspace, { form, onUploadBusy: setPlatformBusy }),
        snapshot.status !== 'ready' ? h('p', { className: 'xhs-notice' }, snapshot.status === 'loading' ? '正在加载…' : '配置暂不可用。') : null,
        snapshot.status === 'ready' && !snapshot.writable ? h('p', { className: 'xhs-notice' }, '当前配置为只读。') : null,
        platform === 'xiaohongshu' && snapshot.status === 'ready' && !editor && h(React.Fragment, null,
          h('div', { className: 'xhs-tabs' }, ...[['posts', '帖子草稿'], ['accounts', '账号管理']].map(([key, label]) => h('button', { key, type: 'button', className: `xhs-tab ${tab === key ? 'active' : ''}`, 'aria-current': tab === key ? 'page' : undefined, onClick: () => { setTab(key); setSelectedAccount(null); setError(''); setNotice('') } }, label))),
          !selectedAccount && h('div', { className: 'xhs-head' }, h('div', null, h('h3', null, tab === 'posts' ? '帖子草稿' : '账号管理'), h('p', { className: 'xhs-meta' }, tab === 'posts' ? '定时发布需要保持 Harness 运行。' : '每个账号使用独立的本地浏览器会话。')), button(tab === 'posts' ? '新建草稿' : '添加账号', () => open(tab === 'posts' ? 'post' : 'account'), true)),
          !selectedAccount && ((tab === 'posts' ? posts : accounts).length ? h('div', { className: 'xhs-list' }, ...(tab === 'posts' ? [...posts].sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || '')) : accounts).map(item => h('article', { className: 'xhs-row', key: item.id },
            h('div', { className: 'xhs-row-main' }, tab === 'posts' ? h('strong', null, item.title || '无标题草稿') : h('button', { type: 'button', className: 'xhs-account-open', onClick: () => { setError(''); setNotice(''); setSelectedAccount(item.id) }, 'aria-label': `查看 ${item.name} 的账号详情` }, item.name), h('p', { className: 'xhs-meta' }, tab === 'posts' ? `${accountName(item.accountId)} · ${{ draft: '草稿', scheduled: '已定时', publishing: '发布中或结果待确认', published: '已发布', failed: '发布失败', unknown: '结果待确认' }[item.status || 'draft'] || '草稿'}${item.scheduledAt ? ` · ${new Date(item.scheduledAt).toLocaleString()}` : ''}` : item.handle ? `账号标识：${item.handle}` : '登录后可用于发布'), item.publishError ? h('p', { className: 'xhs-meta' }, item.publishError) : null),
            h('div', { className: 'xhs-actions' }, ...(tab === 'accounts' ? [button('登录', () => action({ action: 'login', accountId: item.id })), button('检查登录', () => action({ action: 'status', accountId: item.id })), button('退出登录', () => { if (window.confirm('退出后需要重新扫码登录，确定退出？')) action({ action: 'forget', accountId: item.id }) }), button('编辑', () => open('account', item)), button('删除', () => remove('account', item))] : item.status === 'scheduled' ? [button('取消定时', () => action({ action: 'cancel', postId: item.id }))] : ['publishing', 'unknown'].includes(item.status) ? [button('已确认发布', () => { if (window.confirm('请先在创作中心确认笔记已经发布，确定标记为已发布？')) action({ action: 'confirm', postId: item.id }) }), button('确认未发布并恢复草稿', () => { if (window.confirm('请先到创作中心检查该笔记确实未发布，确认后恢复草稿？')) action({ action: 'reset', postId: item.id }) })] : item.status === 'published' ? [button('删除记录', () => remove('post', item))] : [button('编辑', () => open('post', item)), button('定时发布', () => setSchedule({ id: item.id, at: '' })), button('立即发布', () => { if (window.confirm('确定将这篇笔记发布到所选小红书账号吗？')) action({ action: 'publish', postId: item.id }) }), button('删除', () => remove('post', item))]))))) : h('div', { className: 'xhs-empty' }, tab === 'posts' ? '还没有草稿。新建一篇，开始整理内容。' : '还没有账号。添加后可登录创作中心。'))),
        platform === 'xiaohongshu' && snapshot.status === 'ready' && !editor && tab === 'accounts' && selectedAccount && h('section', { className: 'xhs-profile', 'aria-label': '账号详情' },
          h('div', { className: 'xhs-profile-nav' },
            h('button', { type: 'button', className: 'xhs-back', onClick: () => { setSelectedAccount(null); setProfile(null) } }, '← 返回账号管理'),
            h('button', { type: 'button', className: 'xhs-button', disabled: profile?.accountId === selectedAccount && profile.status === 'loading', onClick: () => setProfileRefresh(n => n + 1) }, '刷新数据')),
          (!profile || profile.accountId !== selectedAccount || profile.status === 'loading') && h('p', { className: 'xhs-notice', role: 'status' }, '正在读取账号主页和笔记，首次启动浏览器可能需要一些时间…'),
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
        platform === 'xiaohongshu' && snapshot.status === 'ready' && !editor && schedule && h('form', { className: 'xhs-form', onSubmit: event => { event.preventDefault(); action({ action: 'schedule', postId: schedule.id, scheduledAt: new Date(schedule.at).toISOString() }) } },
          h('label', { className: 'xhs-field' }, '发布时间', h('input', { type: 'datetime-local', required: true, value: schedule.at, onChange: event => setSchedule({ ...schedule, at: event.target.value }) })),
          h('div', { className: 'xhs-actions' }, button('取消', () => setSchedule(null)), h('button', { className: 'xhs-button primary', type: 'submit', disabled: busy || !schedule.at }, '保存定时任务'))),
        error && h('p', { className: 'xhs-error', role: 'alert' }, error),
        notice && h('p', { className: 'xhs-notice', role: 'status' }, notice),
        platform === 'xiaohongshu' && snapshot.status === 'ready' && editor && h('form', { className: 'xhs-form', onSubmit: save },
          h('h3', null, editor.kind === 'account' ? '编辑账号标签' : '编辑帖子草稿'),
          editor.kind === 'account' ? h(React.Fragment, null, field('账号名称', 'name', { required: true, placeholder: '例如：品牌主账号' }), field('账号标识（可选）', 'handle', { placeholder: '用于识别，例如小红书号' }), h('p', { className: 'xhs-hint' }, '保存后点击“登录”，使用小红书 App 扫码。')) : h(React.Fragment, null,
            h('label', { className: 'xhs-field' }, '账号标签', h('select', { value: editor.data.accountId, onChange: event => change('accountId', event.target.value) }, h('option', { value: '' }, '暂不选择'), ...accounts.map(account => h('option', { key: account.id, value: account.id }, account.name)))),
            field('标题', 'title', { placeholder: '写下标题' }), field('正文', 'body', { multiline: true, placeholder: '写下你的笔记内容' }), field('图片地址（可选）', 'imageUrl', { placeholder: '生成图片后自动填入，或粘贴图片地址' }),
            imagePreview || (editor.data.imageUrl && /^https?:\/\//i.test(editor.data.imageUrl)) ? h('img', { src: imagePreview || editor.data.imageUrl, alt: '草稿图片', style: { maxWidth: '100%', maxHeight: 300, objectFit: 'contain', borderRadius: 8 } }) : null,
            editor.data.imageAttachment ? h('p', { className: 'xhs-meta' }, '已关联 Harness 图片附件。') : null,
            field('素材备注（可选）', 'media', { multiline: true, placeholder: '记录需要上传的图片或视频' }),
            h('div', { className: 'xhs-hint' }, '保存后可选择立即发布或定时发布。请确认所选账号和内容。', h('div', { className: 'xhs-actions', style: { justifyContent: 'flex-start', marginTop: 12 } }, button('复制标题', () => copy('title', '标题')), button('复制正文', () => copy('body', '正文')), h('a', { className: 'xhs-link', href: creatorUrl, target: '_blank', rel: 'noopener noreferrer' }, '打开创作中心 ↗')))),
          h('div', { className: 'xhs-actions' }, button('取消', () => { setEditor(null); setError(''); setNotice('') }), h('button', { className: 'xhs-button primary', type: 'submit', disabled: busy || !snapshot.writable }, busy ? '保存中…' : '保存'))))
    }
    return {
      inject: ['slots', 'configForms', 'remote'],
      apply(ctx) {
        const form = ctx.configForms.get('xiaohongshu-workspace')
        ctx.remote.$mount({ package: 'dsh-xiaohongshu-publisher', descriptors: [descriptor] }).then(() => {
          ctx.inject(['remote.xiaohongshuPublisher'], child => { publisherRemote = child.remote; return () => { publisherRemote = undefined } })
        }, () => { publisherRemote = undefined })
        ctx.slots.inject('settings.section', () => ctx.slots.register({ name: 'settings.section', id: 'xiaohongshu-workspace', order: 16, label: () => '创作工作台', inject: () => ({ form }) }, Workspace))
      },
    }
  },
})
