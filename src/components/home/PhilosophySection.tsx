import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Reveal } from './Reveal'
import { AnimatedLine } from './AnimatedLine'
import type { Pillar } from '../../data/homeContent'

/* ─── Pillar data with inline SVG icons ─── */
function usePillars(): Pillar[] {
  const { t } = useTranslation()
  return [
    {
      num: '01',
      title: t('pillars.bespokeTitle'),
      desc: t('pillars.bespokeDesc'),
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 0 0-5.78 1.128 2.25 2.25 0 0 1-2.4 2.245 4.5 4.5 0 0 0 8.4-2.245c0-.399-.078-.78-.22-1.128Zm0 0a15.998 15.998 0 0 0 3.388-1.62m-5.043-.025a15.994 15.994 0 0 1 1.622-3.395m3.42 3.42a15.995 15.995 0 0 0 4.764-4.648l3.876-5.814a1.151 1.151 0 0 0-1.597-1.597L14.146 6.32a15.996 15.996 0 0 0-4.649 4.763m3.42 3.42a6.776 6.776 0 0 0-3.42-3.42" />
        </svg>
      ),
    },
    {
      num: '02',
      title: t('pillars.craftsmanshipTitle'),
      desc: t('pillars.craftsmanshipDesc'),
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17 17.25 21A2.652 2.652 0 0 0 21 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 1 1-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 0 0 4.486-6.336l-3.276 3.277a3.004 3.004 0 0 1-2.25-2.25l3.276-3.276a4.5 4.5 0 0 0-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437 1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008Z" />
        </svg>
      ),
    },
    {
      num: '03',
      title: t('pillars.dimensionsTitle'),
      desc: t('pillars.dimensionsDesc'),
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
        </svg>
      ),
    },
  ]
}

/** Three Pillars — "Built on Three Principles" */
export function PillarsSection() {
  const { t } = useTranslation()
  const pillars = usePillars()

  return (
    <section className="relative max-w-[1400px] mx-auto w-full px-5 sm:px-8 md:px-12 lg:px-16 py-14 sm:py-24 md:py-36">
      <Reveal className="text-center mb-14 sm:mb-20">
        <p className="text-[10px] sm:text-[11px] font-sans tracking-[0.35em] uppercase text-[#8A8582] mb-4">
          {t('pillars.overline')}
        </p>
        <h2 className="text-[clamp(1.6rem,4vw,2.8rem)] font-serif font-light tracking-wide text-[#1F1F1F]">
          {t('pillars.heading')}
        </h2>
      </Reveal>

      {/* Mobile: horizontal snap carousel / Desktop: 3-col grid */}
      <div className="flex md:grid md:grid-cols-3 gap-px bg-[#E5E2DC]/60 overflow-x-auto snap-x snap-mandatory scrollbar-hide md:overflow-visible -mx-5 px-5 sm:-mx-8 sm:px-8 md:mx-0 md:px-0">
        {pillars.map((pillar, i) => (
          <Reveal key={pillar.title} delay={i * 120} className="group w-[80vw] sm:w-[60vw] md:w-auto shrink-0 md:shrink snap-center bg-[#F8F7F4] p-8 sm:p-10 md:p-12 lg:p-14 text-center hover:bg-white transition-colors duration-500">
            {/* Number accent */}
            <span className="block text-[11px] font-sans tracking-[0.3em] text-[#E5E2DC] mb-6 group-hover:text-[#8A8582] transition-colors duration-500">
              {pillar.num}
            </span>

            {/* Icon */}
            <div className="flex justify-center mb-6">
              <div className="w-12 h-12 rounded-full border border-[#E5E2DC] flex items-center justify-center text-[#8A8582] group-hover:border-[#1F1F1F] group-hover:text-[#1F1F1F] transition-all duration-500">
                {pillar.icon}
              </div>
            </div>

            {/* Title */}
            <h3 className="text-[12px] font-sans tracking-[0.2em] uppercase text-[#1F1F1F] mb-4">
              {pillar.title}
            </h3>

            {/* Description */}
            <p className="font-serif text-[15px] sm:text-base text-[#8A8582] leading-[1.8]">
              {pillar.desc}
            </p>
          </Reveal>
        ))}
      </div>

      {/* Scroll hint dots — mobile only */}
      <div className="flex justify-center gap-2 mt-6 md:hidden">
        <span className="w-1.5 h-1.5 rounded-full bg-[#1F1F1F]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#E5E2DC]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#E5E2DC]" />
      </div>
    </section>
  )
}

/** Personal Story — "A Personal Experience" editorial layout */
export function StorySection() {
  const { t } = useTranslation()
  const paragraphs = [t('story.paragraph1'), t('story.paragraph2'), t('story.paragraph3')]

  return (
    <section className="max-w-[1400px] mx-auto w-full px-5 sm:px-8 md:px-12 lg:px-16 py-14 sm:py-24 md:py-36">
      {/* Top — overline & heading, full width */}
      <Reveal className="mb-14 sm:mb-20">
        <p className="text-[10px] sm:text-[11px] font-sans tracking-[0.35em] uppercase text-[#8A8582] mb-4">
          {t('story.overline')}
        </p>
        <h2 className="text-[clamp(1.8rem,4.5vw,3rem)] font-serif font-light tracking-wide text-[#1F1F1F] leading-[1.15] max-w-xl">
          {t('story.heading').split('\n').map((line, i) => (
            <span key={i}>{line}{i === 0 && <br />}</span>
          ))}
        </h2>
      </Reveal>

      {/* Body — two columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-20 items-start">
        {/* Left column — first paragraph + quote */}
        <div>
          <Reveal>
            <p className="font-serif text-base sm:text-[17px] text-[#1F1F1F]/55 leading-[2] tracking-wide mb-10">
              {paragraphs[0]}
            </p>
          </Reveal>
          <Reveal delay={100}>
            <div className="border-l-2 border-[#1F1F1F]/15 pl-6 sm:pl-8 py-1">
              <p className="font-serif text-lg sm:text-xl text-[#1F1F1F]/85 leading-[1.8] italic">
                {t('story.quote')}
              </p>
            </div>
          </Reveal>
        </div>

        {/* Right column — remaining paragraphs + CTA */}
        <div>
          {paragraphs.slice(1).map((text, i) => (
            <Reveal key={i} delay={(i + 1) * 80}>
              <p className="font-serif text-base sm:text-[17px] text-[#1F1F1F]/55 leading-[2] tracking-wide mb-8">
                {text}
              </p>
            </Reveal>
          ))}
          <Reveal delay={240}>
            <Link
              to="/v2/our-story"
              className="group inline-flex items-center gap-3 border border-[#1F1F1F] text-[#1F1F1F] px-8 sm:px-10 py-4 text-[11px] font-sans tracking-[0.3em] uppercase hover:bg-[#1F1F1F] hover:text-white transition-all duration-300"
            >
              <span>{t('story.cta')}</span>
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
