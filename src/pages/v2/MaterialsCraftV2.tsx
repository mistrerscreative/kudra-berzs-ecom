import { useTranslation } from 'react-i18next'
import { Reveal as FadeIn } from '../../components/shared/Reveal'

export const MaterialsCraftV2 = () => {
  const { t } = useTranslation()

  return (
    <div className="min-h-screen flex flex-col pt-[7.25rem]">
      {/* === MATERIAL SECTIONS === */}
      <section className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16 py-12 md:py-40">
        <FadeIn className="mb-10 md:mb-20">
          <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-4">{t('materialsPage.overline')}</p>
          <h2 className="text-2xl md:text-4xl font-serif font-light tracking-wide text-[#1F1F1F]">
            {t('materialsPage.heading')}
          </h2>
        </FadeIn>

        <div className="space-y-14 md:space-y-32">
          {/* Material 1 — Natural Hardwood */}
          <FadeIn>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-16 items-center">
              <div className="overflow-hidden rounded-lg">
                <img
                  src="/material1.png"
                  alt="Aged Baltic oak and walnut timber"
                  className="w-full object-cover hover:scale-[1.03] transition-transform duration-[1200ms]"
                />
              </div>
              <div>
                <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-2 md:mb-4">{t('materialsPage.mat1Overline')}</p>
                <h3 className="text-xl md:text-3xl font-serif font-light tracking-wide text-[#1F1F1F] mb-3 md:mb-6">
                  {t('materialsPage.mat1Title')}
                </h3>
                <p className="font-serif text-[15px] md:text-lg text-[#1F1F1F]/70 leading-relaxed mb-5 md:mb-8">
                  {t('materialsPage.mat1Desc')}
                </p>
                <div className="grid grid-cols-3 gap-3 md:gap-4 text-sm">
                  <div>
                    <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1">{t('materialsPage.mat1Source')}</p>
                    <p className="font-serif text-[#1F1F1F]">{t('materialsPage.mat1SourceVal')}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1">{t('materialsPage.mat1Drying')}</p>
                    <p className="font-serif text-[#1F1F1F]">{t('materialsPage.mat1DryingVal')}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1">{t('materialsPage.mat1Finish')}</p>
                    <p className="font-serif text-[#1F1F1F]">{t('materialsPage.mat1FinishVal')}</p>
                  </div>
                </div>
              </div>
            </div>
          </FadeIn>

          {/* Material 2 — Hand-Cut Joinery */}
          <FadeIn>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-16 items-center">
              <div className="order-2 md:order-1">
                <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-2 md:mb-4">{t('materialsPage.mat2Overline')}</p>
                <h3 className="text-xl md:text-3xl font-serif font-light tracking-wide text-[#1F1F1F] mb-3 md:mb-6">
                  {t('materialsPage.mat2Title')}
                </h3>
                <p className="font-serif text-[15px] md:text-lg text-[#1F1F1F]/70 leading-relaxed mb-5 md:mb-8">
                  {t('materialsPage.mat2Desc')}
                </p>
                <div className="grid grid-cols-3 gap-3 md:gap-4 text-sm">
                  <div>
                    <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1">{t('materialsPage.mat2Technique')}</p>
                    <p className="font-serif text-[#1F1F1F]">{t('materialsPage.mat2TechniqueVal')}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1">{t('materialsPage.mat2Precision')}</p>
                    <p className="font-serif text-[#1F1F1F]">{t('materialsPage.mat2PrecisionVal')}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1">{t('materialsPage.mat2Fasteners')}</p>
                    <p className="font-serif text-[#1F1F1F]">{t('materialsPage.mat2FastenersVal')}</p>
                  </div>
                </div>
              </div>
              <div className="order-1 md:order-2 overflow-hidden rounded-lg">
                <img
                  src="/material2.png"
                  alt="Traditional hand-cut dovetail joints"
                  className="w-full object-cover hover:scale-[1.03] transition-transform duration-[1200ms]"
                />
              </div>
            </div>
          </FadeIn>

          {/* Material 3 — Bronze & Brass Hardware */}
          <FadeIn>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-16 items-center">
              <div className="overflow-hidden rounded-lg">
                <img
                  src="/material3.png"
                  alt="Hand-cast bronze and brass hardware"
                  className="w-full object-cover hover:scale-[1.03] transition-transform duration-[1200ms]"
                />
              </div>
              <div>
                <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-2 md:mb-4">{t('materialsPage.mat3Overline')}</p>
                <h3 className="text-xl md:text-3xl font-serif font-light tracking-wide text-[#1F1F1F] mb-3 md:mb-6">
                  {t('materialsPage.mat3Title')}
                </h3>
                <p className="font-serif text-[15px] md:text-lg text-[#1F1F1F]/70 leading-relaxed mb-5 md:mb-8">
                  {t('materialsPage.mat3Desc')}
                </p>
                <div className="grid grid-cols-3 gap-3 md:gap-4 text-sm">
                  <div>
                    <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1">{t('materialsPage.mat3Material')}</p>
                    <p className="font-serif text-[#1F1F1F]">{t('materialsPage.mat3MaterialVal')}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1">{t('materialsPage.mat3Method')}</p>
                    <p className="font-serif text-[#1F1F1F]">{t('materialsPage.mat3MethodVal')}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1">{t('materialsPage.mat3Finish')}</p>
                    <p className="font-serif text-[#1F1F1F]">{t('materialsPage.mat3FinishVal')}</p>
                  </div>
                </div>
              </div>
            </div>
          </FadeIn>

          {/* Material 4 — Natural Finishes */}
          <FadeIn>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-16 items-center">
              <div className="order-2 md:order-1">
                <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-2 md:mb-4">{t('materialsPage.mat4Overline')}</p>
                <h3 className="text-xl md:text-3xl font-serif font-light tracking-wide text-[#1F1F1F] mb-3 md:mb-6">
                  {t('materialsPage.mat4Title')}
                </h3>
                <p className="font-serif text-[15px] md:text-lg text-[#1F1F1F]/70 leading-relaxed mb-5 md:mb-8">
                  {t('materialsPage.mat4Desc')}
                </p>
                <div className="grid grid-cols-3 gap-3 md:gap-4 text-sm">
                  <div>
                    <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1">{t('materialsPage.mat4Type')}</p>
                    <p className="font-serif text-[#1F1F1F]">{t('materialsPage.mat4TypeVal')}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1">{t('materialsPage.mat4Curing')}</p>
                    <p className="font-serif text-[#1F1F1F]">{t('materialsPage.mat4CuringVal')}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1">{t('materialsPage.mat4Composition')}</p>
                    <p className="font-serif text-[#1F1F1F]">{t('materialsPage.mat4CompositionVal')}</p>
                  </div>
                </div>
              </div>
              <div className="order-1 md:order-2 overflow-hidden rounded-lg">
                <img
                  src="/material4.png"
                  alt="Natural oils and lacquer finish"
                  className="w-full object-cover hover:scale-[1.03] transition-transform duration-[1200ms]"
                />
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* === UNIQUENESS STATEMENT === */}
      <section className="w-full bg-[#EDEAE5]">
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-2">
          <FadeIn className="flex items-center justify-center p-6 md:p-16">
            <img
              src="/collection-h/chet-h3.png"
              alt="The Heirloom — a generously proportioned storage trunk"
              className="max-w-full max-h-[500px] object-contain"
            />
          </FadeIn>
          <div className="flex flex-col justify-center px-6 md:px-16 lg:px-24 py-10 md:py-0">
            <FadeIn delay={200}>
              <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-3 md:mb-6">{t('materialsPage.uniqueOverline')}</p>
              <h3 className="text-2xl md:text-5xl font-serif font-light tracking-wide text-[#1F1F1F] mb-4 md:mb-6 leading-tight">
                {t('materialsPage.uniqueTitle')}
              </h3>
              <p className="font-serif text-[15px] md:text-xl text-[#1F1F1F]/70 leading-relaxed mb-3 md:mb-4">
                {t('materialsPage.uniqueP1')}
              </p>
              <p className="font-serif text-[15px] md:text-xl text-[#1F1F1F]/70 leading-relaxed">
                {t('materialsPage.uniqueP2')}
              </p>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* === PROCESS & DETAILS — Combined === */}
      <section className="w-full bg-[#2C2723] py-14 md:py-40">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16">
          <FadeIn className="text-center mb-10 md:mb-24">
            <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-white/40 mb-4">{t('materialsPage.processOverline')}</p>
            <h2 className="text-2xl md:text-4xl font-serif font-light tracking-wide text-white/90">
              {t('materialsPage.processHeading')}
            </h2>
          </FadeIn>

          {/* Process timeline */}
          <div className="relative">
            {/* Connecting line — desktop only */}
            <div className="hidden md:block absolute top-[28px] left-[calc(12.5%+20px)] right-[calc(12.5%+20px)] h-px bg-white/10" />

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 md:gap-6">
              {[
                {
                  step: '01',
                  titleKey: 'materialsPage.step1Title' as const,
                  descKey: 'materialsPage.step1Desc' as const,
                  icon: (
                    <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 7.125C2.25 6.504 2.754 6 3.375 6h6c.621 0 1.125.504 1.125 1.125v3.75c0 .621-.504 1.125-1.125 1.125h-6a1.125 1.125 0 0 1-1.125-1.125v-3.75ZM14.25 8.625c0-.621.504-1.125 1.125-1.125h5.25c.621 0 1.125.504 1.125 1.125v8.25c0 .621-.504 1.125-1.125 1.125h-5.25a1.125 1.125 0 0 1-1.125-1.125v-8.25ZM3.75 16.125c0-.621.504-1.125 1.125-1.125h5.25c.621 0 1.125.504 1.125 1.125v2.25c0 .621-.504 1.125-1.125 1.125h-5.25a1.125 1.125 0 0 1-1.125-1.125v-2.25Z" />
                    </svg>
                  ),
                },
                {
                  step: '02',
                  titleKey: 'materialsPage.step2Title' as const,
                  descKey: 'materialsPage.step2Desc' as const,
                  icon: (
                    <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17 17.25 21A2.652 2.652 0 0 0 21 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 1 1-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 0 0 4.486-6.336l-3.276 3.277a3.004 3.004 0 0 1-2.25-2.25l3.276-3.276a4.5 4.5 0 0 0-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085" />
                    </svg>
                  ),
                },
                {
                  step: '03',
                  titleKey: 'materialsPage.step3Title' as const,
                  descKey: 'materialsPage.step3Desc' as const,
                  icon: (
                    <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                    </svg>
                  ),
                },
                {
                  step: '04',
                  titleKey: 'materialsPage.step4Title' as const,
                  descKey: 'materialsPage.step4Desc' as const,
                  icon: (
                    <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 0 0-2.455 2.456Z" />
                    </svg>
                  ),
                },
              ].map((item, i) => (
                <FadeIn key={item.step} delay={i * 150} className="text-center">
                  {/* Step circle */}
                  <div className="relative mx-auto w-14 h-14 rounded-full border border-white/15 flex items-center justify-center mb-3 md:mb-6 text-white/50">
                    {item.icon}
                  </div>
                  <p className="text-[10px] font-sans tracking-[0.3em] uppercase text-white/30 mb-2">{item.step}</p>
                  <h3 className="text-[13px] font-sans tracking-[0.15em] uppercase text-white/90 mb-3">
                    {t(item.titleKey)}
                  </h3>
                  <p className="font-serif text-[15px] text-white/40 leading-relaxed max-w-[260px] mx-auto">
                    {t(item.descKey)}
                  </p>
                </FadeIn>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="my-12 md:my-28 flex items-center gap-6">
            <div className="flex-1 h-px bg-white/10" />
            <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-white/25 shrink-0">{t('materialsPage.theDetails')}</p>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          {/* Details grid */}
          <FadeIn>
            <h2 className="text-2xl md:text-4xl font-serif font-light tracking-wide text-white/90 text-center mb-8 md:mb-20">
              {t('materialsPage.craftInEveryCorner')}
            </h2>
          </FadeIn>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-8">
            {[
              {
                labelKey: 'materialsPage.magneticClosure' as const,
                descKey: 'materialsPage.magneticClosureDesc' as const,
                icon: (
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 64 64" stroke="currentColor" strokeWidth={1.2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 16v20a12 12 0 0 0 24 0V16" />
                    <rect x="16" y="10" width="8" height="10" rx="1" />
                    <rect x="40" y="10" width="8" height="10" rx="1" />
                    <path strokeLinecap="round" d="M28 44a4 4 0 0 0 8 0" opacity="0.5" />
                  </svg>
                ),
              },
              {
                labelKey: 'materialsPage.latticeCarving' as const,
                descKey: 'materialsPage.latticeCarvingDesc' as const,
                icon: (
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 64 64" stroke="currentColor" strokeWidth={1.2}>
                    <rect x="12" y="12" width="40" height="40" rx="2" />
                    <line x1="12" y1="32" x2="52" y2="32" />
                    <line x1="32" y1="12" x2="32" y2="52" />
                    <line x1="12" y1="12" x2="52" y2="52" opacity="0.5" />
                    <line x1="52" y1="12" x2="12" y2="52" opacity="0.5" />
                  </svg>
                ),
              },
              {
                labelKey: 'materialsPage.brassClasps' as const,
                descKey: 'materialsPage.brassClaspsDesc' as const,
                icon: (
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 64 64" stroke="currentColor" strokeWidth={1.2}>
                    <rect x="18" y="24" width="28" height="20" rx="2" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M26 24V18a6 6 0 0 1 12 0v6" />
                    <circle cx="32" cy="34" r="3" />
                    <line x1="32" y1="37" x2="32" y2="40" strokeLinecap="round" />
                  </svg>
                ),
              },
              {
                labelKey: 'materialsPage.reliefCarving' as const,
                descKey: 'materialsPage.reliefCarvingDesc' as const,
                icon: (
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 64 64" stroke="currentColor" strokeWidth={1.2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M18 46L30 34l4 4-12 12z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M30 34l12-14c2-2.5 6-2 7.5-.5s2 5.5-.5 7.5L35 38" />
                    <path strokeLinecap="round" d="M10 56c6-2 12-1 18-3s10-4 16-3 12 1 18-1" opacity="0.35" />
                  </svg>
                ),
              },
            ].map((detail, i) => (
              <FadeIn key={i} delay={i * 100}>
                <div className="group text-center py-5 md:py-10 px-3 md:px-4 border border-white/[0.06] rounded-sm hover:border-white/15 transition-colors duration-500">
                  <div className="text-white/40 group-hover:text-white/60 transition-colors duration-500 flex justify-center mb-5">
                    {detail.icon}
                  </div>
                  <h4 className="text-[11px] font-sans tracking-[0.2em] uppercase text-white/80 mb-2">
                    {t(detail.labelKey)}
                  </h4>
                  <p className="font-serif text-[13px] text-white/30">
                    {t(detail.descKey)}
                  </p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* === CLOSING QUOTE === */}
      <section className="w-full bg-[#2C2723] py-14 md:py-40 text-center">
        <FadeIn>
          <blockquote className="max-w-3xl mx-auto px-6">
            <p className="font-serif text-xl md:text-4xl text-white/90 leading-relaxed italic">
              &ldquo;{t('materialsPage.closingQuote')}&rdquo;
            </p>
            <cite className="block mt-8 text-[11px] font-sans tracking-[0.3em] uppercase text-white/40 not-italic">
              {t('materialsPage.closingCite')}
            </cite>
          </blockquote>
        </FadeIn>
      </section>
    </div>
  )
}
