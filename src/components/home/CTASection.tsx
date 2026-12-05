import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Reveal } from './Reveal'

export function CTASection() {
  const { t } = useTranslation()

  return (
    <section className="w-full bg-[#1F1F1F] overflow-hidden">
      <div className="max-w-[1400px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 min-h-0 md:min-h-[600px]">
          {/* Image side */}
          <Reveal direction="right" className="relative bg-[#171717] flex items-center justify-center p-8 sm:p-12 md:p-16 order-2 md:order-1">
            <div className="absolute inset-0 animate-v2-shimmer" />
            <img
              src="/chest 11.png"
              alt="AI-crafted chest design"
              className="relative max-w-full max-h-[250px] sm:max-h-[350px] md:max-h-[400px] object-contain animate-v2-float"
            />
          </Reveal>

          {/* Text side */}
          <Reveal direction="left" className="flex flex-col justify-center px-6 sm:px-10 md:px-16 lg:px-20 py-14 sm:py-16 md:py-20 text-white order-1 md:order-2">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-full border border-white/15 flex items-center justify-center">
                <svg className="w-5 h-5 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 0 0-2.455 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
                </svg>
              </div>
              <p className="text-[10px] sm:text-[11px] font-sans tracking-[0.35em] uppercase text-white/40">
                {t('cta.overline')}
              </p>
            </div>

            <h3 className="text-[clamp(1.8rem,4vw,3.2rem)] font-serif font-light tracking-wide leading-[1.15] mb-6">
              {t('cta.heading')}<br />
              <span className="text-white/50">{t('cta.headingAccent')}</span>
            </h3>

            <p className="font-serif text-base sm:text-lg text-white/45 leading-[1.8] mb-10 max-w-md">
              {t('cta.desc')}
            </p>

            <Link
              to="/v2/mon-monogram"
              className="group inline-flex items-center gap-3 self-start border border-white/25 px-8 sm:px-10 py-4 text-[11px] font-sans tracking-[0.3em] uppercase hover:bg-white hover:text-[#1F1F1F] transition-all duration-500"
            >
              <span>{t('cta.button')}</span>
              <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </svg>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
