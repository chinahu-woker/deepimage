// 工作台只配置创作偏好；模型和密钥由 deepOperation 统一管理。
import React from 'react'
import { fetchModels, saveSettings, useDesk } from './desk.js'
import { t, useLang } from './i18n.js'

const LANGUAGES = [
  { value: 'auto', label: () => t('跟随 DeepSeek Harness') },
  { value: 'zh', label: () => '中文' },
  { value: 'en', label: () => 'English' },
]

export function SettingsPanel({ DefaultModels, active }) {
  useLang()
  const settings = useDesk(s => s.settings)
  const [form, setForm] = React.useState(null)
  const [catalog, setCatalog] = React.useState(null)
  const [loading, setLoading] = React.useState(false)
  React.useEffect(() => {
    if (!settings) return
    setForm(old => old ?? makeForm(settings))
  }, [settings])
  React.useEffect(() => {
    if (!active || !DefaultModels) return
    let live = true
    setLoading(true)
    fetchModels().then(data => { if (live) setCatalog(data) }).catch(() => { if (live) setCatalog(null) }).finally(() => { if (live) setLoading(false) })
    return () => { live = false }
  }, [active, DefaultModels])
  if (!form) return null
  const set = (key, value) => setForm(f => ({ ...f, [key]: value }))
  return (
    <section className="md-workbench-settings">
      <h2>{t('工作台设置')}</h2>
      <form className="md-form" onSubmit={async event => {
        event.preventDefault()
        await saveSettings({ ...form, imageCount: Number(form.imageCount), shotCount: Number(form.shotCount) })
      }}>
        <div className="md-field">
          <span>{t('语言')}</span>
          <div className="md-presets" role="radiogroup" aria-label={t('语言')}>
            {LANGUAGES.map(option => <button type="button" key={option.value} role="radio" aria-checked={form.language === option.value} className={form.language === option.value ? 'is-on' : ''} onClick={() => set('language', option.value)}>{option.label()}</button>)}
          </div>
        </div>
        <label className="md-field"><span>{t('成稿保存到')}</span><input value={form.exportDir} onChange={e => set('exportDir', e.target.value)} placeholder={settings.defaultExportDir} /></label>
        {DefaultModels ? <DefaultModels translate={t} value={form.modelDefaults} onChange={(kind, value) => setForm(old => ({ ...old, modelDefaults: { ...old.modelDefaults, [kind]: value } }))} catalog={catalog} loading={loading} /> : null}
        <div className="md-field-row">
          <label className="md-field"><span>{t('配图数量')}</span><input type="number" min="0" max="4" value={form.imageCount} onChange={e => set('imageCount', e.target.value)} /></label>
          <label className="md-field"><span>{t('分镜数量')}</span><select value={form.shotCountMode} onChange={e => set('shotCountMode', e.target.value)}><option value="auto">{t('根据内容自动决定')}</option><option value="fixed">{t('指定数量')}</option></select></label>
        </div>
        {form.shotCountMode === 'fixed' ? <label className="md-field"><span>{t('分镜格数')}</span><input type="number" min="0" max="60" required value={form.shotCount} onChange={e => set('shotCount', e.target.value)} /></label> : null}
        <div className="md-form-foot"><span style={{ flex: 1 }} /><button type="button" className="md-btn" onClick={() => setForm(makeForm(settings))}>{t('取消')}</button><button type="submit" className="md-btn is-primary">{t('保存')}</button></div>
      </form>
    </section>
  )
}

function makeForm(settings) {
  return { language: settings.language ?? 'auto', exportDir: settings.exportDir ?? '', imageCount: settings.imageCount, shotCount: settings.shotCount, shotCountMode: settings.shotCountMode ?? 'auto', modelDefaults: { text: null, image: '', video: '', audio: '', ...settings.modelDefaults } }
}
