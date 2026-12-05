import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Reveal } from './Reveal'
import { AnimatedLine } from './AnimatedLine'
import { Counter } from './Counter'
import { signatureSpecs, stats } from '../../data/homeContent'
import { getPublishedProducts } from '../../services/products.service'
import type { Product } from '../../types/Product.types'

function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(price)
}

export function CollectionShowcase() {
  const { t } = useTranslation()
  const [heroProducts, setHeroProducts] = useState<Product[]>([])

  useEffect(() => {
    getPublishedProducts().then((all) => {
      const heroes = all.filter((p) => (p.placement ?? '').split(',').includes('homepage_hero'))
      setHeroProducts(heroes)
    }).catch(() => null)
  }, [])

  const statLabels = [
    t('stats.chestsCrafted'),
    t('stats.masterArtisans'),
    t('stats.countriesShipped'),
    t('stats.clientSatisfaction'),
  ]

  return (
    <>
      {/* ── Product Grid ── */}
      {heroProducts.length > 0 && (
      <section className="max-w-[1400px] mx-auto w-full px-5 sm:px-8 md:px-12 lg:px-16 pt-14 pb-8 sm:py-24 md:py-36">
        <Reveal className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12 sm:mb-16">
          <div>
            <p className="text-[10px] sm:text-[11px] font-sans tracking-[0.35em] uppercase text-[#8A8582] mb-3">
              {t('collection.overline')}
            </p>
            <h2 className="text-[clamp(1.6rem,4vw,2.8rem)] font-serif font-light tracking-wide text-[#1F1F1F]">
              {t('collection.heading')}
            </h2>
          </div>
          <Link
            to="/v2/collection"
            className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#8A8582] hover:text-[#1F1F1F] transition-colors duration-300 border-b border-[#E5E2DC] hover:border-[#1F1F1F] pb-1 self-start sm:self-auto"
          >
            {t('collection.viewAll')}
          </Link>
        </Reveal>

        {/* Mobile: horizontal snap carousel / Desktop: grid */}
        <div className={`flex md:grid gap-5 sm:gap-6 md:gap-8 overflow-x-auto snap-x snap-mandatory scrollbar-hide md:overflow-visible -mx-5 px-5 sm:-mx-8 sm:px-8 md:mx-0 md:px-0 ${heroProducts.length >= 4 ? 'md:grid-cols-4' : heroProducts.length === 2 ? 'md:grid-cols-2' : heroProducts.length === 1 ? 'md:grid-cols-1 max-w-sm' : 'md:grid-cols-3'}`}>
          {heroProducts.map((product, i) => (
            <Reveal key={product.id} delay={i * 150} className="w-[75vw] sm:w-[55vw] md:w-auto shrink-0 md:shrink snap-center">
              <Link to={`/v2/products/${product.slug}`} className="group block product-card-hover">
                <div className="aspect-[4/5] bg-[#EDEAE5] overflow-hidden mb-5 sm:mb-6 flex items-center justify-center p-6 sm:p-8 relative">
                  <img
                    src={(product.images[0]?.trim()) || '/collection-c/main-chest-holder.png'}
                    alt={product.name}
                    className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-[#1F1F1F]/0 group-hover:bg-[#1F1F1F]/5 transition-colors duration-500" />
                  <span className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-sm px-5 py-2.5 text-[10px] font-sans tracking-[0.2em] uppercase opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-400">
                    {t('collection.quickView')}
                  </span>
                </div>
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h3 className="font-sans text-[12px] sm:text-sm tracking-[0.12em] uppercase text-[#1F1F1F] mb-1">
                      {product.name}
                    </h3>
                    <p className="font-serif text-[13px] text-[#8A8582]">{product.material}</p>
                  </div>
                  <p className="font-serif text-base sm:text-lg text-[#1F1F1F] whitespace-nowrap">{formatPrice(product.price)}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        {/* Scroll hint dots — mobile only */}
        {heroProducts.length > 1 && (
        <div className="flex justify-center gap-2 mt-6 md:hidden">
          {heroProducts.map((_, i) => (
            <span key={i} className={`w-1.5 h-1.5 rounded-full ${i === 0 ? 'bg-[#1F1F1F]' : 'bg-[#E5E2DC]'}`} />
          ))}
        </div>
        )}
      </section>
      )}

      {/* ── Featured Product — Signature Chest ── */}
      <section className="w-full bg-[#EDEAE5]">
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-2 min-h-0 md:min-h-[650px]">
          {/* Image */}
          <Reveal direction="right" className="flex items-center justify-center p-8 sm:p-12 md:p-16 lg:p-20">
            <img
              src="/sign-chest.png"
              alt="The Signature Chest"
              className="max-w-full max-h-[280px] sm:max-h-[360px] md:max-h-[500px] object-contain hover:scale-[1.02] transition-transform duration-[1200ms] ease-out"
            />
          </Reveal>

          {/* Details */}
          <div className="flex flex-col justify-center px-6 sm:px-10 md:px-16 lg:px-24 py-14 sm:py-16 md:py-20">
            <Reveal delay={150}>
              <p className="text-[10px] sm:text-[11px] font-sans tracking-[0.35em] uppercase text-[#8A8582] mb-5">
                {t('collection.featuredOverline')}
              </p>

              <h3 className="text-[clamp(2rem,5vw,3.5rem)] font-serif font-light tracking-wide text-[#1F1F1F] mb-6 leading-[1.1]">
                {t('collection.signatureHeading').split('\n').map((line, i) => (
                  <span key={i}>{line}{i === 0 && <br />}</span>
                ))}
              </h3>

              <AnimatedLine className="mb-8" />

              <p className="font-serif text-base sm:text-lg text-[#1F1F1F]/55 leading-[1.8] mb-4 max-w-lg">
                {t('collection.signatureDesc')}
              </p>

              <div className="flex items-baseline gap-3 mb-10">
                <span className="font-serif text-2xl sm:text-3xl text-[#1F1F1F]">$4,800</span>
                <span className="text-[11px] font-sans tracking-[0.15em] text-[#8A8582]">{t('collection.startingFrom')}</span>
              </div>

              {/* Specs row */}
              <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-10 pb-10 border-b border-[#1F1F1F]/10">
                {signatureSpecs.map((spec) => (
                  <div key={spec.label}>
                    <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1">{t(`specs.${spec.label.toLowerCase()}` as 'specs.wood' | 'specs.joinery' | 'specs.interior')}</p>
                    <p className="font-serif text-sm text-[#1F1F1F]">{spec.value}</p>
                  </div>
                ))}
              </div>

              <Link
                to="/v2/products/signature-chest"
                className="group inline-flex items-center gap-3 self-start bg-[#1F1F1F] text-white px-8 sm:px-10 py-4 text-[11px] font-sans tracking-[0.3em] uppercase hover:bg-[#333] transition-colors duration-300"
              >
                <span>{t('collection.discover')}</span>
                <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                </svg>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── Stats Strip ── */}
      <section className="w-full border-y border-[#E5E2DC]">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16 py-14 sm:py-16 md:py-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-10 text-center">
            {stats.map((stat, i) => (
              <Reveal key={stat.label} delay={i * 100}>
                <p className="text-[clamp(1.8rem,4vw,3rem)] font-serif font-light text-[#1F1F1F] mb-2">
                  <Counter target={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-[10px] sm:text-[11px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">
                  {statLabels[i]}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
