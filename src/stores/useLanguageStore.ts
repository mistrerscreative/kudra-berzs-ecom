import { create } from 'zustand'
import i18n from '../i18n/i18n'
import type { Language } from '../types/Language.types'

/** Hardcoded fallback — used until DB languages are fetched */
const FALLBACK_LANGUAGES: Language[] = [
  { id: '', code: 'EN', api_code: 'en', label: 'English', flag: '🇬🇧', locale: 'en-US', is_default: true, is_active: true, sort_order: 0, created_at: '', updated_at: '' },
  { id: '', code: 'DE', api_code: 'de', label: 'Deutsch', flag: '🇩🇪', locale: 'de-DE', is_default: false, is_active: true, sort_order: 1, created_at: '', updated_at: '' },
  { id: '', code: 'LV', api_code: 'lv', label: 'Latviešu', flag: '🇱🇻', locale: 'lv-LV', is_default: false, is_active: true, sort_order: 2, created_at: '', updated_at: '' },
  { id: '', code: 'PL', api_code: 'pl', label: 'Polski', flag: '🇵🇱', locale: 'pl-PL', is_default: false, is_active: true, sort_order: 3, created_at: '', updated_at: '' },
  { id: '', code: 'RU', api_code: 'ru', label: 'Русский', flag: '🇷🇺', locale: 'ru-RU', is_default: false, is_active: true, sort_order: 4, created_at: '', updated_at: '' },
  { id: '', code: 'DK', api_code: 'da', label: 'Dansk', flag: '🇩🇰', locale: 'da-DK', is_default: false, is_active: true, sort_order: 5, created_at: '', updated_at: '' },
  { id: '', code: 'NO', api_code: 'no', label: 'Norsk', flag: '🇳🇴', locale: 'nb-NO', is_default: false, is_active: true, sort_order: 6, created_at: '', updated_at: '' },
  { id: '', code: 'SE', api_code: 'sv', label: 'Svenska', flag: '🇸🇪', locale: 'sv-SE', is_default: false, is_active: true, sort_order: 7, created_at: '', updated_at: '' },
]

/** @deprecated Use useLanguageStore().languages instead */
export const LANGUAGES = FALLBACK_LANGUAGES.map((l) => ({ code: l.code, label: l.label, flag: l.flag }))

const STORAGE_KEY = 'jackore_language'

interface LanguageStore {
  language: string | null
  languages: Language[]
  translatableLanguages: Language[]
  loaded: boolean
  setLanguage: (lang: string) => void
  setLanguages: (langs: Language[]) => void
  fetchLanguages: () => Promise<void>
}

export const useLanguageStore = create<LanguageStore>((set, get) => ({
  language: localStorage.getItem(STORAGE_KEY),
  languages: FALLBACK_LANGUAGES,
  translatableLanguages: FALLBACK_LANGUAGES.filter((l) => !l.is_default),
  loaded: false,
  setLanguage: (lang) => {
    localStorage.setItem(STORAGE_KEY, lang)
    i18n.changeLanguage(lang)
    set({ language: lang })
  },
  setLanguages: (langs) => {
    set({
      languages: langs,
      translatableLanguages: langs.filter((l) => !l.is_default),
      loaded: true,
    })
  },
  fetchLanguages: async () => {
    if (get().loaded) return
    try {
      const { getActiveLanguages } = await import('../services/languages.service')
      const langs = await getActiveLanguages()
      if (langs.length > 0) {
        set({
          languages: langs,
          translatableLanguages: langs.filter((l) => !l.is_default),
          loaded: true,
        })
      }
    } catch {
      // Keep fallback languages on error
      set({ loaded: true })
    }
  },
}))
