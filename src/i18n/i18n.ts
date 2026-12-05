import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en'
import de from './locales/de'
import lv from './locales/lv'
import pl from './locales/pl'
import ru from './locales/ru'
import dk from './locales/dk'
import noLang from './locales/no'
import se from './locales/se'

const STORAGE_KEY = 'jackore_language'

const savedLang = localStorage.getItem(STORAGE_KEY) ?? 'EN'

i18n.use(initReactI18next).init({
  resources: {
    EN: { translation: en },
    DE: { translation: de },
    LV: { translation: lv },
    PL: { translation: pl },
    RU: { translation: ru },
    DK: { translation: dk },
    NO: { translation: noLang },
    SE: { translation: se },
  },
  lng: savedLang,
  fallbackLng: 'EN',
  interpolation: { escapeValue: false },
})

export default i18n
