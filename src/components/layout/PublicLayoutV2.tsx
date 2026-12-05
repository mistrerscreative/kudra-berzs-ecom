import { useState, useEffect, useRef } from 'react'
import { useSettingsStore } from '../../stores/useSettingsStore'
import { CartIcon } from '../shop/CartIcon'
import { CartDrawer } from '../shop/CartDrawer'
import { Outlet, Link, useLocation, ScrollRestoration } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../../stores/useAuthStore'
import { useLanguageStore, LANGUAGES } from '../../stores/useLanguageStore'

export const PublicLayoutV2 = () => {
  const { t } = useTranslation()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const purchaseMode = useSettingsStore((s) => s.purchaseMode)
  const fetchSettings = useSettingsStore((s) => s.fetchSettings)
  const isEcommerce = purchaseMode === 'ecommerce'
  const [isHeroPage, setIsHeroPage] = useState(false)
  const location = useLocation()
  const isCustomer = useAuthStore((s) => s.isCustomer)
  const { language, setLanguage } = useLanguageStore()
  const currentLang = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0]
  const [langOpen, setLangOpen] = useState(false)
  const [mobileLangOpen, setMobileLangOpen] = useState(false)
  const langRef = useRef<HTMLDivElement>(null)

  /* Close language dropdown on outside click */
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handleLangSelect(code: string) {
    setLanguage(code)
    setLangOpen(false)
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* Detect hero pages (homepage sets data-hero-page attribute) */
  useEffect(() => {
    const check = () => setIsHeroPage(document.documentElement.hasAttribute('data-hero-page'))
    check()
    const obs = new MutationObserver(check)
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-hero-page'] })
    return () => obs.disconnect()
  }, [location.pathname])

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => { fetchSettings() }, [fetchSettings, location.pathname])

  /* Lock body scroll when mobile menu is open */
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  /* Header styles: transparent on hero (not scrolled), solid otherwise */
  const isTransparent = isHeroPage && !scrolled && !mobileOpen
  const headerBg = mobileOpen
    ? 'bg-transparent'
    : isTransparent
      ? 'bg-transparent'
      : scrolled
        ? 'bg-white/95 backdrop-blur-md border-b border-[#E5E2DC]/60 shadow-sm'
        : 'bg-white'

  const textColor = mobileOpen ? 'text-[#1F1F1F]' : isTransparent ? 'text-white' : 'text-[#1F1F1F]'
  const subtitleColor = mobileOpen ? 'text-[#8A8582]' : isTransparent ? 'text-white/60' : 'text-[#8A8582]'
  const hamburgerColor = isTransparent ? 'bg-white' : 'bg-[#1F1F1F]'

  const navLinkCls = `relative py-1 transition-colors duration-300 ${
    isTransparent
      ? 'hover:text-white/70 after:bg-white'
      : 'hover:text-[#8A8582] after:bg-[#1F1F1F]'
  } after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:transition-all after:duration-300 hover:after:w-full`

  return (
    <>
      <div className="flex min-h-screen flex-col bg-[#F8F7F4] text-[#1F1F1F] font-sans selection:bg-[#E5E2DC]">
        {/* Announcement bar */}
        <div className="fixed top-0 z-50 w-full bg-[#1F1F1F] h-8 md:h-9 overflow-hidden flex items-center">
          <div className="animate-marquee whitespace-nowrap flex items-center">
            {[...Array(2)].map((_, i) => (
              <span key={i} className="inline-flex items-center text-[10px] md:text-[11px] font-sans tracking-[0.2em] uppercase text-white/80">
                <span className="px-6 md:px-10">{t('announcement.chooseWood')}</span>
                <span className="text-[#B5956B]">&diams;</span>
                <span className="px-6 md:px-10">{t('announcement.guarantee')}</span>
                <span className="text-[#B5956B]">&diams;</span>
                <span className="px-6 md:px-10">{t('announcement.freeShipping')}</span>
                <span className="text-[#B5956B]">&diams;</span>
                <span className="px-6 md:px-10">{t('announcement.handcrafted')}</span>
                <span className="text-[#B5956B]">&diams;</span>
              </span>
            ))}
          </div>
        </div>

        {/* Header */}
        <header className={`fixed top-8 md:top-9 z-50 w-full transition-all duration-500 ${headerBg}`}>
          <div className={`mx-auto flex h-16 md:h-20 max-w-[1400px] items-center justify-between px-4 sm:px-6 md:px-12 lg:px-16 ${textColor} transition-colors duration-500`}>

            {/* ── Mobile layout: hamburger | logo | account icon ── */}
            {/* Left: hamburger (mobile only) */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="z-[60] relative w-10 h-10 flex flex-col items-center justify-center gap-[5px] md:hidden"
              aria-label="Menu"
            >
              <span className={`block w-[18px] h-[1.5px] rounded-full transition-all duration-300 ${mobileOpen ? 'bg-[#1F1F1F] rotate-45 translate-y-[6.5px]' : hamburgerColor}`} />
              <span className={`block w-[18px] h-[1.5px] rounded-full transition-all duration-300 ${mobileOpen ? 'opacity-0' : hamburgerColor}`} />
              <span className={`block w-[18px] h-[1.5px] rounded-full transition-all duration-300 ${mobileOpen ? 'bg-[#1F1F1F] -rotate-45 -translate-y-[6.5px]' : hamburgerColor}`} />
            </button>

            {/* ── Desktop left nav ── */}
            <nav className="hidden md:flex items-center space-x-8 text-[11px] font-sans font-medium uppercase tracking-[0.2em]">
              <Link to="/v2/collection" className={navLinkCls}>
                {t('nav.collection')}
              </Link>
              <Link to="/v2/mon-monogram" className={navLinkCls}>
                {t('nav.craftYourChest')}
              </Link>
            </nav>

            {/* Centered logo */}
            <Link to="/" className={`absolute left-1/2 -translate-x-1/2 flex flex-col items-center transition-opacity duration-300 ${mobileOpen ? 'md:opacity-100 opacity-0 pointer-events-none md:pointer-events-auto' : ''}`}>
              <span className="text-xl sm:text-2xl md:text-3xl font-serif tracking-[0.15em]">JACKORÉ</span>
              <span className={`text-[8px] sm:text-[9px] font-sans tracking-[0.3em] uppercase mt-0.5 transition-colors duration-500 ${subtitleColor} hidden sm:block`}>
                {t('nav.est')}
              </span>
            </Link>

            {/* ── Desktop right nav ── */}
            <nav className="hidden md:flex items-center space-x-8 text-[11px] font-sans font-medium uppercase tracking-[0.2em]">
              <Link to="/v2/materials-craft" className={navLinkCls}>
                {t('nav.materialsCraft')}
              </Link>
              <Link
                to="/account"
                className={`relative py-1 transition-colors duration-300 ${isTransparent ? 'hover:text-white/70' : 'hover:text-[#8A8582]'}`}
              >
                {t('nav.myAccount')}
                {isCustomer && (
                  <span className={`absolute -top-0.5 -right-1.5 w-2 h-2 rounded-full ${isTransparent ? 'bg-white' : 'bg-[#1F1F1F]'}`} />
                )}
              </Link>
              {isEcommerce && (
                <CartIcon onClick={() => setCartOpen(true)} />
              )}
            </nav>

            {/* Right: account + cart icons (mobile only) */}
            <div className={`flex items-center md:hidden transition-opacity duration-300 ${mobileOpen ? 'opacity-0 pointer-events-none' : ''}`}>
              {isEcommerce && (
                <CartIcon onClick={() => setCartOpen(true)} />
              )}
              <Link
                to="/account"
                className="relative w-10 h-10 flex items-center justify-center"
                aria-label={t('nav.myAccountMobile')}
              >
                <svg className="w-[22px] h-[22px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                </svg>
                {isCustomer && (
                  <span className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ${isTransparent ? 'bg-white' : 'bg-[#1F1F1F]'}`} />
                )}
              </Link>
            </div>
          </div>
        </header>

        {/* Mobile menu — only rendered when open so it cannot block touch on iOS */}
        {mobileOpen && (
          <div className="md:hidden fixed inset-0 z-[55] bg-[#F8F7F4] flex flex-col items-center justify-center gap-8">
            {/* Close button */}
            <button
              onClick={() => setMobileOpen(false)}
              style={{ touchAction: 'manipulation' }}
              className="absolute top-[calc(2rem+0.75rem)] left-4 w-10 h-10 flex flex-col items-center justify-center gap-[5px] z-10"
              aria-label="Close menu"
            >
              <span className="block w-[18px] h-[1.5px] rounded-full bg-[#1F1F1F] rotate-45 translate-y-[3.25px]" />
              <span className="block w-[18px] h-[1.5px] rounded-full bg-[#1F1F1F] -rotate-45 -translate-y-[3.25px]" />
            </button>
            <Link to="/v2/collection" className="text-lg font-sans tracking-[0.2em] uppercase hover:text-[#8A8582] transition-colors duration-300">{t('nav.collection')}</Link>
            <Link to="/v2/materials-craft" className="text-lg font-sans tracking-[0.2em] uppercase hover:text-[#8A8582] transition-colors duration-300">{t('nav.materialsCraft')}</Link>
            <Link to="/v2/mon-monogram" className="text-lg font-sans tracking-[0.2em] uppercase hover:text-[#8A8582] transition-colors duration-300">{t('nav.craftYourChest')}</Link>
            <Link to="/account" className="text-lg font-sans tracking-[0.2em] uppercase text-[#8A8582] hover:text-[#1F1F1F] transition-colors duration-300">
              {t('nav.myAccountMobile')}
            </Link>

            {/* Mobile language switcher */}
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => { handleLangSelect(lang.code); setMobileOpen(false) }}
                  style={{ touchAction: 'manipulation' }}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-[11px] tracking-[0.1em] border transition-colors ${
                    lang.code === language
                      ? 'border-[#1F1F1F] text-[#1F1F1F] bg-[#1F1F1F]/5'
                      : 'border-[#E5E2DC] text-[#8A8582] hover:border-[#1F1F1F]/30'
                  }`}
                >
                  <span>{lang.flag}</span>
                  <span>{lang.code}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <main className="flex-1">
          <Outlet />
        </main>

        {/* Rich heritage footer */}
        <footer className="w-full bg-[#1F1F1F] text-white">
          <div className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16 py-16 md:py-24">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8 mb-16">
              <div className="md:col-span-2">
                <span className="text-2xl font-serif tracking-[0.15em] block mb-3">JACKORÉ</span>
                <p className="text-[11px] tracking-[0.2em] uppercase text-white/50">{t('footer.tagline')}</p>
              </div>

              <div>
                <h4 className="text-[11px] font-sans font-medium tracking-[0.2em] uppercase mb-6 text-white/50">{t('footer.theHouse')}</h4>
                <ul className="space-y-4 sm:space-y-3">
                  <li><Link to="/v2/materials-craft" className="text-sm text-white/70 hover:text-white transition-colors duration-300 inline-block py-0.5">{t('nav.materialsCraft')}</Link></li>
                  <li><Link to="/v2/mon-monogram" className="text-sm text-white/70 hover:text-white transition-colors duration-300 inline-block py-0.5">{t('nav.craftYourChest')}</Link></li>
                  <li><Link to="/v2/our-story" className="text-sm text-white/70 hover:text-white transition-colors duration-300 inline-block py-0.5">{t('footer.ourStory')}</Link></li>
                  <li><Link to="/v2/blog/the-art-of-dovetail-joinery" className="text-sm text-white/70 hover:text-white transition-colors duration-300 inline-block py-0.5">{t('footer.blog')}</Link></li>
                </ul>
              </div>

              <div>
                <h4 className="text-[11px] font-sans font-medium tracking-[0.2em] uppercase mb-6 text-white/50">{t('footer.clientServices')}</h4>
                <ul className="space-y-4 sm:space-y-3">
                  <li><a href="mailto:hello@jackore.com" className="text-sm text-white/70 hover:text-white transition-colors duration-300 inline-block py-0.5">hello@jackore.com</a></li>
                  <li><Link to="/shipping-returns" className="text-sm text-white/70 hover:text-white transition-colors duration-300 inline-block py-0.5">{t('footer.shippingReturns')}</Link></li>
                  <li><Link to="/care-repairs" className="text-sm text-white/70 hover:text-white transition-colors duration-300 inline-block py-0.5">{t('footer.careRepairs')}</Link></li>
                </ul>
              </div>
            </div>

            <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-[10px] tracking-[0.2em] uppercase text-white/30">{t('footer.allRights', { year: new Date().getFullYear() })}</p>
              <div className="flex items-center gap-8 text-[10px] tracking-[0.2em] uppercase text-white/30">
                <Link to="/privacy" className="hover:text-white/60 transition-colors">{t('footer.privacy')}</Link>
                <Link to="/terms" className="hover:text-white/60 transition-colors">{t('footer.terms')}</Link>
                <Link to="/shipping-returns" className="hover:text-white/60 transition-colors">{t('footer.shipping')}</Link>
                {/* Language switcher — click-based */}
                <div ref={langRef} className="relative">
                  <button
                    onClick={() => setLangOpen(!langOpen)}
                    className="flex items-center gap-1.5 hover:text-white/60 transition-colors border border-white/20 rounded px-2.5 py-1.5"
                  >
                    <span>{currentLang.flag}</span>
                    <span>{currentLang.code}</span>
                    <svg className={`w-3 h-3 transition-transform duration-200 ${langOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
                    </svg>
                  </button>
                  {langOpen && (
                    <div className="absolute bottom-full right-0 mb-2 bg-[#2A2A2A] border border-white/10 rounded-lg shadow-xl min-w-[160px] py-1 max-h-[320px] overflow-y-auto">
                      {LANGUAGES.map((lang) => (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => handleLangSelect(lang.code)}
                          className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-[11px] tracking-[0.1em] transition-colors ${
                            lang.code === language ? 'text-white bg-white/10' : 'text-white/60 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          <span className="text-base">{lang.flag}</span>
                          <span className="flex-1">{lang.label}</span>
                          {lang.code === language && (
                            <svg className="w-3.5 h-3.5 text-white/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                            </svg>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>


      {/* ── Mobile language popup ── */}
      {mobileLangOpen && (
        <div
          className="md:hidden fixed inset-0 z-[9999] flex items-end sm:items-center justify-center"
          onClick={() => setMobileLangOpen(false)}
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setMobileLangOpen(false)} />
          <div
            className="relative z-10 w-full sm:max-w-[400px] bg-[#F8F7F4] sm:rounded-xl rounded-t-2xl shadow-2xl animate-[langPanelIn_300ms_ease_forwards]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1 sm:hidden">
              <div className="w-10 h-1 rounded-full bg-[#E5E2DC]" />
            </div>

            <div className="px-6 pt-6 pb-8 sm:px-8 sm:pt-8 sm:pb-10">
              {/* Header */}
              <div className="text-center mb-6">
                <h2 className="font-serif text-xl font-light tracking-wide text-[#1F1F1F] mb-1">
                  Select Language
                </h2>
                <p className="font-sans text-[11px] tracking-[0.15em] uppercase text-[#8A8582]">
                  Choose your preferred language
                </p>
              </div>

              {/* Language grid */}
              <div className="grid grid-cols-2 gap-2.5">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => {
                      handleLangSelect(lang.code)
                      setMobileLangOpen(false)
                    }}
                    className={`group flex items-center gap-3 border px-4 py-3.5 transition-all duration-200 ${
                      lang.code === language
                        ? 'border-[#1F1F1F] bg-[#1F1F1F]/5'
                        : 'border-[#E5E2DC] bg-white/60 active:bg-white active:border-[#1F1F1F]'
                    }`}
                    style={{ touchAction: 'manipulation' }}
                  >
                    <span className="text-xl leading-none">{lang.flag}</span>
                    <span className="font-sans text-[13px] tracking-[0.05em] text-[#1F1F1F]">
                      {lang.label}
                    </span>
                    {lang.code === language && (
                      <svg className="ml-auto w-4 h-4 text-[#1F1F1F]/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {isEcommerce && <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />}
      <ScrollRestoration />
    </>
  )
}
