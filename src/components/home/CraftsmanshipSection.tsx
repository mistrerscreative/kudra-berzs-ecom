import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Reveal } from './Reveal'

export function CraftsmanshipSection() {
  const { t } = useTranslation()

  return (
    <section className="relative w-full h-[55vh] sm:h-[60vh] md:h-[70vh] overflow-hidden">
      <div className="absolute inset-0 -top-[10%] -bottom-[10%]">
        <img
          src="/craft-banner.jpg"
          alt="Handcrafted chest craftsmanship"
          className="w-full h-full object-cover"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/30 to-black/20" />

      <div className="relative z-10 flex flex-col items-center justify-center h-full text-center text-white px-6">
        <Reveal>
          <p className="text-[10px] sm:text-[11px] font-sans tracking-[0.35em] uppercase text-white/50 mb-6">
            {t('craftsmanship.overline')}
          </p>
          <h2 className="text-[clamp(1.8rem,5vw,3.8rem)] font-serif font-light tracking-wide mb-4 max-w-3xl leading-[1.15]">
            {t('craftsmanship.heading')}
          </h2>
          <p className="font-serif text-sm sm:text-base text-white/50 max-w-md mx-auto mb-10 leading-relaxed">
            {t('craftsmanship.subtitle')}
          </p>
          <Link
            to="/v2/materials-craft"
            className="group relative border border-white/40 px-10 py-4 text-[11px] font-sans tracking-[0.3em] uppercase overflow-hidden transition-colors duration-500 hover:text-[#1F1F1F]"
          >
            <span className="absolute inset-0 bg-white scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
            <span className="relative">{t('craftsmanship.cta')}</span>
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
