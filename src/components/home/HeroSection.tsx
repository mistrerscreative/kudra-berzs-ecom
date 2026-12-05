import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useParallax } from '../../hooks/useParallax'

export function HeroSection() {
  const { t } = useTranslation()
  const [heroLoaded, setHeroLoaded] = useState(false)
  const heroParallax = useParallax(0.15)

  /* Notify layout that we're on the homepage for transparent header */
  useEffect(() => {
    document.documentElement.setAttribute('data-hero-page', 'true')
    return () => document.documentElement.removeAttribute('data-hero-page')
  }, [])

  /* Smooth scroll to content */
  const scrollToContent = useCallback(() => {
    window.scrollTo({ top: window.innerHeight - 80, behavior: 'smooth' })
  }, [])

  return (
    <section className="relative h-[100svh] w-full overflow-hidden">
      {/* Parallax image */}
      <div ref={heroParallax} className="absolute inset-0 -top-[15%] -bottom-[15%]">
        <img
          src="/main-chest-main.png"
          alt="Handcrafted Jackoré chest"
          className={`w-full h-full object-cover transition-all duration-[2500ms] ease-out ${heroLoaded ? 'scale-100 blur-0' : 'scale-110 blur-sm'}`}
          onLoad={() => setHeroLoaded(true)}
        />
      </div>

      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/60" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-black/10" />

      {/* Hero content */}
      <div className="relative z-10 flex flex-col items-center justify-end h-full pb-20 sm:pb-28 md:pb-36 px-6 text-center text-white">
        {/* Overline */}
        <div
          className="flex items-center gap-3 mb-6"
          style={{
            opacity: heroLoaded ? 1 : 0,
            transform: heroLoaded ? 'translateY(0)' : 'translateY(15px)',
            transition: 'all 0.8s ease 0.2s',
          }}
        >
          <span className="w-8 h-px bg-white/40" />
          <span className="text-[10px] sm:text-[11px] font-sans tracking-[0.35em] uppercase text-white/70">
            {t('hero.overline')}
          </span>
          <span className="w-8 h-px bg-white/40" />
        </div>

        {/* Main heading */}
        <h1
          className="text-[clamp(2.2rem,7vw,5.5rem)] font-serif font-light tracking-[0.02em] leading-[1.1] mb-5 max-w-4xl"
          style={{
            opacity: heroLoaded ? 1 : 0,
            transform: heroLoaded ? 'translateY(0)' : 'translateY(25px)',
            transition: 'all 1s cubic-bezier(0.25, 0.46, 0.45, 0.94) 0.4s',
          }}
        >
          {t('hero.heading')}
        </h1>

        {/* Subtitle */}
        <p
          className="font-sans text-[12px] sm:text-[13px] tracking-[0.2em] uppercase text-white/70 mb-10 max-w-md leading-relaxed"
          style={{
            opacity: heroLoaded ? 1 : 0,
            transition: 'opacity 1s ease 0.9s',
          }}
        >
          {t('hero.subtitle')}
        </p>

        {/* CTA buttons */}
        <div
          className="flex flex-col sm:flex-row items-center gap-4"
          style={{
            opacity: heroLoaded ? 1 : 0,
            transform: heroLoaded ? 'translateY(0)' : 'translateY(10px)',
            transition: 'all 0.8s ease 1.2s',
          }}
        >
          <Link
            to="/v2/collection"
            className="group relative border border-white/50 px-10 py-4 text-[11px] font-sans tracking-[0.3em] uppercase overflow-hidden transition-colors duration-500 hover:text-[#1F1F1F]"
          >
            <span className="absolute inset-0 bg-white scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
            <span className="relative">{t('hero.exploreCollection')}</span>
          </Link>
          <Link
            to="/v2/mon-monogram"
            className="cta-design-btn group relative px-10 py-4 text-[11px] font-sans tracking-[0.3em] uppercase text-[#1F1F1F] transition-all duration-500 flex items-center gap-2"
          >
            {t('hero.designYourOwn')}
            <svg className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
          </Link>
        </div>

        {/* Scroll indicator */}
        <button
          onClick={scrollToContent}
          className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/40 hover:text-white/70 transition-colors duration-300"
          aria-label="Scroll down"
        >
          <span className="text-[9px] font-sans tracking-[0.3em] uppercase hidden sm:block">{t('hero.scroll')}</span>
          <svg className="w-4 h-4 animate-v2-scrollIndicator" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5 12 21m0 0-7.5-7.5M12 21V3" />
          </svg>
        </button>
      </div>
    </section>
  )
}
