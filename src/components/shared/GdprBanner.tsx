import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'

const STORAGE_KEY = 'jackore_gdpr_consent'

export function GdprBanner() {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (window.location.pathname.startsWith('/admin')) return
    const consent = localStorage.getItem(STORAGE_KEY)
    if (!consent) {
      const timer = setTimeout(() => setVisible(true), 1500)
      return () => clearTimeout(timer)
    }
  }, [])

  function accept() {
    localStorage.setItem(STORAGE_KEY, 'accepted')
    setVisible(false)
  }

  function decline() {
    localStorage.setItem(STORAGE_KEY, 'declined')
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[9998] bg-[#1F1F1F] text-white px-6 py-5 md:px-12 shadow-2xl transition-all duration-500">
      <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-8">
        <div className="flex-1">
          <p className="font-serif text-sm leading-relaxed text-white/80">
            {t('gdpr.message')}{' '}
            <a href="/#page-privacy" className="underline text-white hover:text-white/60 transition-colors">{t('gdpr.privacyPolicy')}</a>.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={decline}
            className="border border-white/30 px-6 py-2.5 text-[11px] font-sans tracking-[0.2em] uppercase hover:border-white/60 transition-colors duration-300"
          >
            {t('gdpr.decline')}
          </button>
          <button
            onClick={accept}
            className="bg-white text-[#1F1F1F] px-6 py-2.5 text-[11px] font-sans tracking-[0.2em] uppercase hover:bg-white/90 transition-colors duration-300"
          >
            {t('gdpr.accept')}
          </button>
        </div>
      </div>
    </div>
  )
}
