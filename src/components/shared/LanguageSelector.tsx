import { useState, useEffect, useRef } from 'react'
import { useLanguageStore, LANGUAGES } from '../../stores/useLanguageStore'

const STORAGE_KEY = 'jackore_language'

export function LanguageSelector() {
  const [visible, setVisible] = useState(false)
  const [closing, setClosing] = useState(false)
  const setLanguage = useLanguageStore((s) => s.setLanguage)
  const gridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const path = window.location.pathname
    // Never block ORLUM /account, /auction, or /admin flows with a fullscreen popup; sync from orlum_lang silently
    if (path.startsWith('/account') || path.startsWith('/auction') || path.startsWith('/admin')) {
      const orlumLang = (localStorage.getItem('orlum_lang') || 'en').toLowerCase()
      const matched = LANGUAGES.find((l) => l.code === orlumLang)?.code ?? 'en'
      if (!localStorage.getItem(STORAGE_KEY)) {
        setLanguage(matched)
      }
      return
    }
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) {
      const timer = setTimeout(() => setVisible(true), 800)
      return () => clearTimeout(timer)
    }
  }, [setLanguage])

  useEffect(() => {
    if (visible && gridRef.current) {
      const firstBtn = gridRef.current.querySelector('button')
      firstBtn?.focus()
    }
  }, [visible])

  function handleSelect(code: string) {
    setClosing(true)
    setTimeout(() => {
      setLanguage(code)
      setVisible(false)
      setClosing(false)
    }, 300)
  }

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Select your language"
      className={`fixed inset-0 z-[9999] flex items-center justify-center px-4 ${
        closing ? 'animate-[langOverlayOut_300ms_ease_forwards]' : 'animate-[langOverlayIn_400ms_ease_forwards]'
      }`}
      style={{ backgroundColor: 'rgba(0,0,0,0)' }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm pointer-events-none" />

      {/* Panel */}
      <div
        className={`relative z-10 w-full max-w-[440px] bg-[#F8F7F4] shadow-2xl ${
          closing ? 'animate-[langPanelOut_300ms_ease_forwards]' : 'animate-[langPanelIn_500ms_ease_forwards]'
        }`}
      >
        {/* Decorative top line */}
        <div className="h-[2px] bg-gradient-to-r from-transparent via-[#1F1F1F]/20 to-transparent" />

        <div className="px-8 pt-10 pb-8 sm:px-10 sm:pt-12 sm:pb-10">
          {/* Header */}
          <div className="text-center mb-8">
            <span className="block font-serif text-lg tracking-[0.15em] text-[#1F1F1F] mb-1">ORLUM</span>
            <div className="w-8 h-[1px] bg-[#E5E2DC] mx-auto mb-6" />
            <h2 className="font-serif text-2xl font-light tracking-wide text-[#1F1F1F] mb-2">
              Select Your Language
            </h2>
            <p className="font-sans text-[12px] tracking-[0.15em] uppercase text-[#8A8582]">
              Choose your preferred language
            </p>
          </div>

          {/* Language grid */}
          <div ref={gridRef} className="grid grid-cols-2 gap-2.5">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => handleSelect(lang.code)}
                className="group flex items-center gap-3 border border-[#E5E2DC] bg-white/60 px-4 py-3.5 transition-all duration-300 hover:border-[#1F1F1F] hover:bg-white hover:shadow-sm focus:outline-none focus:border-[#1F1F1F] focus:ring-1 focus:ring-[#1F1F1F]/10 active:bg-white active:border-[#1F1F1F]"
                style={{ touchAction: 'manipulation' }}
              >
                <span className="text-xl leading-none">{lang.flag}</span>
                <span className="font-sans text-[13px] tracking-[0.05em] text-[#1F1F1F] group-hover:tracking-[0.1em] transition-all duration-300">
                  {lang.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Decorative bottom line */}
        <div className="h-[2px] bg-gradient-to-r from-transparent via-[#1F1F1F]/20 to-transparent" />
      </div>
    </div>
  )
}
