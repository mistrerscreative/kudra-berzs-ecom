import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Reveal } from '../../components/shared/Reveal'
import { TestimonialsSection } from '../../components/home/TestimonialsSection'

export const OurStoryPage = () => {
  const { t } = useTranslation()

  return (
    <div className="bg-[#F8F7F4]">
      {/* === SECTION 1: Hero === */}
      <section className="relative h-[100svh] min-h-[600px] flex items-end justify-center overflow-hidden">
        <img
          src="/our-story/our-story-hero.jpg"
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/10" />
        <div className="relative z-10 text-center px-6 pb-20 md:pb-28 max-w-3xl">
          <p className="text-[11px] font-sans tracking-[0.35em] uppercase text-white/60 mb-5 animate-v2-fadeIn">
            {t('ourStoryPage.heroOverline')}
          </p>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif font-light tracking-wide text-white mb-6 animate-v2-fadeSlideUp">
            {t('ourStoryPage.heroHeading')}
          </h1>
          <p className="font-serif text-lg md:text-xl text-white/70 italic animate-v2-fadeIn" style={{ animationDelay: '0.4s' }}>
            &ldquo;{t('ourStoryPage.heroQuote')}&rdquo;
          </p>
        </div>
      </section>

      {/* === SECTION 2: The Origin === */}
      <section className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16 py-24 md:py-40">
        {/* Header — full width */}
        <div className="max-w-3xl mb-16 md:mb-24">
          <Reveal>
            <p className="text-[11px] font-sans tracking-[0.35em] uppercase text-[#8A8582] mb-5">
              {t('ourStoryPage.originOverline')}
            </p>
            <h2 className="text-4xl md:text-6xl font-serif font-light tracking-wide text-[#1F1F1F]">
              {t('ourStoryPage.originHeading')}
            </h2>
          </Reveal>
        </div>

        {/* Two-column: image + text */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-16 items-start">
          {/* Image — takes 5 of 12 columns */}
          <Reveal direction="right" className="md:col-span-5">
            <div className="aspect-[3/4] overflow-hidden">
              <img
                src="/our-story/our-story-origin.jpg"
                alt={t('ourStoryPage.originHeading')}
                className="w-full h-full object-cover"
              />
            </div>
          </Reveal>

          {/* Text — takes 7 of 12 columns */}
          <div className="md:col-span-7 md:pt-4">
            <Reveal delay={100}>
              <p className="font-serif text-lg md:text-[19px] text-[#1F1F1F]/65 leading-[1.85] mb-7">
                {t('ourStoryPage.originParagraph1')}
              </p>
            </Reveal>
            <Reveal delay={200}>
              <p className="font-serif text-lg md:text-[19px] text-[#1F1F1F]/65 leading-[1.85] mb-7">
                {t('ourStoryPage.originParagraph2')}
              </p>
            </Reveal>
            <Reveal delay={300}>
              <p className="font-serif text-lg md:text-[19px] text-[#1F1F1F]/65 leading-[1.85] mb-10">
                {t('ourStoryPage.originParagraph3')}
              </p>
            </Reveal>
            <Reveal delay={400}>
              <div className="border-l-2 border-[#1F1F1F]/20 pl-8 mb-12">
                <p className="font-serif text-xl md:text-2xl text-[#1F1F1F]/90 font-light italic leading-relaxed">
                  {t('ourStoryPage.originSpark')}
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* === SECTION 3: The Vision (dark) === */}
      <section className="w-full bg-[#1F1F1F]">
        <div className="max-w-[900px] mx-auto px-6 md:px-12 py-24 md:py-40 text-center">
          <Reveal>
            <p className="text-[11px] font-sans tracking-[0.35em] uppercase text-white/40 mb-5">
              {t('ourStoryPage.visionOverline')}
            </p>
            <h2 className="text-3xl md:text-5xl font-serif font-light tracking-wide text-white mb-10">
              {t('ourStoryPage.visionHeading')}
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <p className="font-serif text-lg text-white/60 leading-relaxed mb-6">
              {t('ourStoryPage.visionParagraph1')}
            </p>
          </Reveal>
          <Reveal delay={200}>
            <p className="font-serif text-lg text-white/60 leading-relaxed mb-6">
              {t('ourStoryPage.visionParagraph2')}
            </p>
          </Reveal>
          <Reveal delay={300}>
            <p className="font-serif text-xl text-white/90 font-light">
              {t('ourStoryPage.visionParagraph3')}
            </p>
          </Reveal>
        </div>
      </section>

      {/* === SECTION 4: The Craft — Three Pillars === */}
      <section className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16 py-20 md:py-36">
        <Reveal className="text-center mb-16">
          <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-4">
            {t('ourStoryPage.craftOverline')}
          </p>
          <h2 className="text-3xl md:text-5xl font-serif font-light tracking-wide text-[#1F1F1F]">
            {t('ourStoryPage.craftHeading')}
          </h2>
        </Reveal>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { img: '/our-story/our-story-design.jpg', title: t('ourStoryPage.pillar1Title'), desc: t('ourStoryPage.pillar1Desc') },
            { img: '/our-story/our-story-craft.jpg', title: t('ourStoryPage.pillar2Title'), desc: t('ourStoryPage.pillar2Desc') },
            { img: '/our-story/our-story-materials.jpg', title: t('ourStoryPage.pillar3Title'), desc: t('ourStoryPage.pillar3Desc') },
          ].map((pillar, i) => (
            <Reveal key={pillar.title} delay={i * 150}>
              <div className="group">
                <div className="aspect-square overflow-hidden mb-6 bg-[#EDEAE5]">
                  <img
                    src={pillar.img}
                    alt={pillar.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
                  />
                </div>
                <h3 className="text-[11px] font-sans tracking-[0.25em] uppercase text-[#1F1F1F] mb-3">
                  {pillar.title}
                </h3>
                <p className="font-serif text-[15px] text-[#1F1F1F]/60 leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* === SECTION 5: Stats Strip === */}
      <section className="border-t border-b border-[#E5E2DC]">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16 py-16 md:py-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10 md:gap-6 text-center">
            {[
              { value: '200+', label: t('ourStoryPage.stat1') },
              { value: '12', label: t('ourStoryPage.stat2') },
              { value: '40+', label: t('ourStoryPage.stat3') },
              { value: '98%', label: t('ourStoryPage.stat4') },
            ].map((stat, i) => (
              <Reveal key={stat.label} delay={i * 100}>
                <p className="text-3xl md:text-4xl font-serif font-light text-[#1F1F1F] mb-2">{stat.value}</p>
                <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">{stat.label}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* === SECTION 6: The Workshop — Image Band === */}
      <section className="relative h-[55vh] md:h-[70vh] min-h-[400px] flex items-end overflow-hidden">
        <img
          src="/our-story/our-story-workshop.jpg"
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="relative z-10 max-w-[1400px] mx-auto w-full px-6 md:px-12 lg:px-16 pb-14 md:pb-20">
          <Reveal>
            <p className="text-[11px] font-sans tracking-[0.35em] uppercase text-white/50 mb-4">
              {t('ourStoryPage.workshopOverline')}
            </p>
            <h2 className="text-3xl md:text-5xl font-serif font-light tracking-wide text-white mb-3">
              {t('ourStoryPage.workshopHeading')}
            </h2>
            <p className="font-serif text-lg text-white/60 max-w-xl">
              {t('ourStoryPage.workshopSubtitle')}
            </p>
          </Reveal>
        </div>
      </section>

      {/* === SECTION 7: The Process === */}
      <section className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16 py-20 md:py-36">
        <Reveal className="mb-16">
          <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-4">
            {t('ourStoryPage.processOverline')}
          </p>
          <h2 className="text-3xl md:text-5xl font-serif font-light tracking-wide text-[#1F1F1F]">
            {t('ourStoryPage.processHeading')}
          </h2>
        </Reveal>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 md:gap-8">
          {[
            { step: '01', title: t('ourStoryPage.step1Title'), desc: t('ourStoryPage.step1Desc') },
            { step: '02', title: t('ourStoryPage.step2Title'), desc: t('ourStoryPage.step2Desc') },
            { step: '03', title: t('ourStoryPage.step3Title'), desc: t('ourStoryPage.step3Desc') },
            { step: '04', title: t('ourStoryPage.step4Title'), desc: t('ourStoryPage.step4Desc') },
          ].map((item, i) => (
            <Reveal key={item.step} delay={i * 120}>
              <div className="border-t border-[#E5E2DC] pt-6">
                <p className="text-[11px] font-sans tracking-[0.2em] text-[#8A8582] mb-3">{item.step}</p>
                <h3 className="font-sans text-[13px] tracking-[0.15em] uppercase text-[#1F1F1F] mb-3">{item.title}</h3>
                <p className="font-serif text-[15px] text-[#1F1F1F]/60 leading-relaxed">{item.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* === SECTION 8: Testimonials === */}
      <TestimonialsSection />

      {/* === SECTION 9: Closing CTA === */}
      <section className="max-w-[900px] mx-auto px-6 md:px-12 py-24 md:py-36 text-center">
        <Reveal>
          <h2 className="text-3xl md:text-5xl font-serif font-light tracking-wide text-[#1F1F1F] mb-5">
            {t('ourStoryPage.ctaHeading')}
          </h2>
          <p className="font-serif text-lg text-[#8A8582] leading-relaxed mb-10 max-w-lg mx-auto">
            {t('ourStoryPage.ctaSubtitle')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/v2/collection"
              className="border border-[#E5E2DC] text-[#1F1F1F] px-10 py-4 font-sans text-[11px] tracking-[0.25em] uppercase hover:border-[#1F1F1F] transition-colors duration-300"
            >
              {t('ourStoryPage.ctaExplore')}
            </Link>
            <Link
              to="/v2/mon-monogram"
              className="bg-[#1F1F1F] text-white px-10 py-4 font-sans text-[11px] tracking-[0.25em] uppercase hover:bg-[#333] transition-colors duration-300"
            >
              {t('ourStoryPage.ctaDesign')}
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
