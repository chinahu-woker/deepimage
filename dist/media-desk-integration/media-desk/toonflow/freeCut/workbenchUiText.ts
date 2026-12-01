import { useTranslation } from 'react-i18next'
import { i18n } from '@/i18n'
import translations from './workbenchUiZh.json'

export function workbenchUiText(text: string, values: unknown[] = []): string {
  const localized = i18n.language === 'zh' && Object.hasOwn(translations, text)
    ? translations[text as keyof typeof translations]
    : text
  return localized.replace(/\{\{(\d+)\}\}/g, (_token, index: string) => String(values[Number(index)]))
}

export function useWorkbenchUiLanguage() {
  useTranslation()
}

export function workbenchTextPreset<T extends { label: string; sample: { title: string; eyebrow?: string; subtitle?: string } }>(preset: T) {
  const { title, eyebrow, subtitle } = preset.sample
  return {
    ...preset,
    label: workbenchUiText(preset.label),
    sample: {
      title: title === 'Main' && i18n.language === 'zh' ? workbenchUiText('Main text template') : workbenchUiText(title),
      eyebrow: eyebrow ? workbenchUiText(eyebrow) : undefined,
      subtitle: subtitle ? workbenchUiText(subtitle) : undefined,
    },
  }
}
