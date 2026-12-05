import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getPublishedProducts } from '../../services/products.service'
import { getPublishedCollections } from '../../services/collections.service'
import type { Product } from '../../types/Product.types'
import type { ProductCollection } from '../../types/Collection.types'
import { Reveal as FadeIn } from '../../components/shared/Reveal'
import { FavoriteButton } from '../../components/shop/FavoriteButton'
import { useLanguageStore } from '../../stores/useLanguageStore'
import { useSettingsStore } from '../../stores/useSettingsStore'

function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(price)
}

export const CollectionV2 = () => {
  const { t } = useTranslation()
  const currentLang = useLanguageStore((s) => s.language) ?? 'EN'
  const [products, setProducts] = useState<Product[]>([])
  const [collectionsMeta, setCollectionsMeta] = useState<ProductCollection[]>([])
  const [loading, setLoading] = useState(true)
  const [filterCollection, setFilterCollection] = useState('')
  const [filterMaterial, setFilterMaterial] = useState('')
  const [showAll, setShowAll] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [showAllLimit, setShowAllLimit] = useState(10)
  const isEcommerce = useSettingsStore((s) => s.purchaseMode) === 'ecommerce'
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    setIsMobile(mq.matches)
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  useEffect(() => {
    Promise.all([getPublishedProducts(), getPublishedCollections()])
      .then(([prods, cols]) => { setProducts(prods); setCollectionsMeta(cols) })
      .catch(() => null)
      .finally(() => setLoading(false))
  }, [])

  // Use admin-defined collections as the source of truth
  const collectionNameMap = new Map<string, ProductCollection>()
  for (const col of collectionsMeta) {
    collectionNameMap.set(col.name, col)
  }

  // Only show collections defined in admin (sorted by sort_order)
  const sortedCollectionKeys = collectionsMeta.map((c) => c.name)
  const materials = [...new Set(products.map((p) => p.material).filter(Boolean))] as string[]

  const filtered = products.filter((p) => {
    if (filterCollection && p.collection !== filterCollection) return false
    if (filterMaterial && p.material !== filterMaterial) return false
    return true
  })

  // Group by admin-defined collections only
  const grouped: [string, Product[]][] = []
  for (const colName of sortedCollectionKeys) {
    const items = filtered.filter((p) => p.collection === colName)
    if (items.length > 0) {
      grouped.push([colName, items])
    }
  }

  const activeFilterCount = (filterCollection ? 1 : 0) + (filterMaterial ? 1 : 0)

  return (
    <div className="min-h-screen pt-[7.25rem] bg-[#F8F7F4]">
      {/* Page header */}
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16 pt-4 md:pt-16 pb-4 md:pb-12">
        <FadeIn>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-1 md:mb-4">{t('collectionPage.overline')}</p>
              <h1 className="text-3xl md:text-6xl lg:text-7xl font-serif font-light tracking-wide text-[#1F1F1F] mb-2 md:mb-4">
                {t('collectionPage.heading')}
              </h1>
              <p className="font-serif text-base md:text-xl text-[#1F1F1F]/60 max-w-2xl">
                {t('collectionPage.subtitle')}
              </p>
            </div>

            {/* Mobile filter icon */}
            {!showAll && (
              <button
                onClick={() => setShowFilters(true)}
                className="md:hidden relative flex-shrink-0 ml-4 mt-1 w-11 h-11 flex items-center justify-center border border-[#E5E2DC] bg-white rounded-full transition-colors active:bg-[#F0EFEC]"
              >
                <svg className="w-5 h-5 text-[#1F1F1F]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" />
                </svg>
                {activeFilterCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#1F1F1F] text-white text-[10px] font-sans font-medium rounded-full flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            )}
          </div>
        </FadeIn>

        {/* Desktop filters */}
        <FadeIn delay={200}>
          <div className="hidden md:flex flex-wrap items-center gap-3 mt-10">
            <button
              onClick={() => { setShowAll(!showAll); setFilterCollection(''); setFilterMaterial('') }}
              className={`border px-5 py-2.5 text-sm font-sans tracking-wide transition-colors ${
                showAll
                  ? 'bg-[#1F1F1F] text-white border-[#1F1F1F]'
                  : 'bg-transparent text-[#1F1F1F] border-[#E5E2DC] hover:border-[#1F1F1F]'
              }`}
            >
              {t('collectionPage.showAll')}
            </button>
            {!showAll && sortedCollectionKeys.length > 1 && (
              <select
                value={filterCollection}
                onChange={(e) => setFilterCollection(e.target.value)}
                className="bg-transparent border border-[#E5E2DC] px-4 py-2.5 text-sm font-sans text-[#1F1F1F] focus:border-[#1F1F1F] outline-none"
              >
                <option value="">{t('collectionPage.allCollections')}</option>
                {sortedCollectionKeys.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            )}
            {!showAll && materials.length > 1 && (
              <select
                value={filterMaterial}
                onChange={(e) => setFilterMaterial(e.target.value)}
                className="bg-transparent border border-[#E5E2DC] px-4 py-2.5 text-sm font-sans text-[#1F1F1F] focus:border-[#1F1F1F] outline-none"
              >
                <option value="">{t('collectionPage.allMaterials')}</option>
                {materials.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            )}
            {!showAll && (filterCollection || filterMaterial) && (
              <button
                onClick={() => { setFilterCollection(''); setFilterMaterial('') }}
                className="text-[11px] font-sans tracking-[0.15em] uppercase text-[#8A8582] hover:text-[#1F1F1F] transition-colors"
              >
                {t('collectionPage.clearFilters')}
              </button>
            )}
          </div>
        </FadeIn>

        {/* Mobile: Show All + active filter chips */}
        <div className="md:hidden mt-4 flex flex-wrap items-center gap-2">
          <button
            onClick={() => { setShowAll(!showAll); setFilterCollection(''); setFilterMaterial('') }}
            className={`border px-4 py-2 text-[12px] font-sans tracking-wide transition-colors ${
              showAll
                ? 'bg-[#1F1F1F] text-white border-[#1F1F1F]'
                : 'bg-transparent text-[#1F1F1F] border-[#E5E2DC]'
            }`}
          >
            {t('collectionPage.showAll')}
          </button>
          {filterCollection && (
            <button
              onClick={() => setFilterCollection('')}
              className="flex items-center gap-1.5 border border-[#1F1F1F] bg-[#1F1F1F] text-white px-3 py-2 text-[11px] font-sans tracking-wide"
            >
              {filterCollection}
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
          {filterMaterial && (
            <button
              onClick={() => setFilterMaterial('')}
              className="flex items-center gap-1.5 border border-[#1F1F1F] bg-[#1F1F1F] text-white px-3 py-2 text-[11px] font-sans tracking-wide"
            >
              {filterMaterial}
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Results count - mobile */}
        {!loading && !showAll && (
          <p className="md:hidden mt-2 text-[11px] font-sans tracking-[0.15em] uppercase text-[#8A8582]">
            {filtered.length === 1 ? t('collectionPage.piece', { count: filtered.length }) : t('collectionPage.pieces', { count: filtered.length })}
          </p>
        )}
      </div>

      {/* Mobile filter bottom sheet */}
      {showFilters && (
        <div className="md:hidden fixed inset-0 z-[70]">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowFilters(false)} />
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl px-6 pt-6 pb-10" style={{ animation: 'v2-fadeSlideUp 0.3s ease both' }}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-serif text-[#1F1F1F]">{t('collectionPage.filters')}</h3>
              <button
                onClick={() => setShowFilters(false)}
                className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-[#F0EFEC] transition-colors"
              >
                <svg className="w-5 h-5 text-[#1F1F1F]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {sortedCollectionKeys.length > 1 && (
              <div className="mb-5">
                <label className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2.5 block">{t('collectionPage.collection')}</label>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setFilterCollection('')}
                    className={`border px-4 py-2.5 text-[12px] font-sans tracking-wide transition-colors ${
                      !filterCollection ? 'bg-[#1F1F1F] text-white border-[#1F1F1F]' : 'border-[#E5E2DC] text-[#1F1F1F]'
                    }`}
                  >
                    {t('collectionPage.all')}
                  </button>
                  {sortedCollectionKeys.map((c) => (
                    <button
                      key={c}
                      onClick={() => setFilterCollection(filterCollection === c ? ''  : c)}
                      className={`border px-4 py-2.5 text-[12px] font-sans tracking-wide transition-colors ${
                        filterCollection === c ? 'bg-[#1F1F1F] text-white border-[#1F1F1F]' : 'border-[#E5E2DC] text-[#1F1F1F]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {materials.length > 1 && (
              <div className="mb-6">
                <label className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2.5 block">{t('collectionPage.material')}</label>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setFilterMaterial('')}
                    className={`border px-4 py-2.5 text-[12px] font-sans tracking-wide transition-colors ${
                      !filterMaterial ? 'bg-[#1F1F1F] text-white border-[#1F1F1F]' : 'border-[#E5E2DC] text-[#1F1F1F]'
                    }`}
                  >
                    {t('collectionPage.all')}
                  </button>
                  {materials.map((m) => (
                    <button
                      key={m}
                      onClick={() => setFilterMaterial(filterMaterial === m ? ''  : m)}
                      className={`border px-4 py-2.5 text-[12px] font-sans tracking-wide transition-colors ${
                        filterMaterial === m ? 'bg-[#1F1F1F] text-white border-[#1F1F1F]' : 'border-[#E5E2DC] text-[#1F1F1F]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3">
              {activeFilterCount > 0 && (
                <button
                  onClick={() => { setFilterCollection(''); setFilterMaterial('') }}
                  className="flex-1 border border-[#E5E2DC] py-3 text-[12px] font-sans tracking-[0.15em] uppercase text-[#8A8582] transition-colors"
                >
                  {t('collectionPage.clearAll')}
                </button>
              )}
              <button
                onClick={() => setShowFilters(false)}
                className="flex-1 bg-[#1F1F1F] text-white py-3 text-[12px] font-sans tracking-[0.15em] uppercase transition-colors"
              >
                {t('collectionPage.showResults', { count: filtered.length })}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-24">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1F1F1F] border-t-transparent" />
        </div>
      )}

      {/* Show All - 2-col grid (mobile) / 3-4 col grid (desktop) */}
      {!loading && showAll && (
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16 pb-24">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
            {products.slice(0, isMobile ? showAllLimit : products.length).map((product, i) => {
              const hasDiscount = product.discount_percent && product.discount_start && product.discount_end &&
                new Date(product.discount_start) <= new Date() && new Date(product.discount_end) >= new Date()
              const pTrans = currentLang !== 'EN' ? product.translations?.[currentLang] : undefined
              const productName = pTrans?.name || product.name

              return (
                <FadeIn key={product.id} delay={i * 60}>
                  <Link to={`/v2/products/${product.slug}`} className="group block relative">
                    {hasDiscount && (
                      <span className="absolute top-2 left-2 z-10 bg-red-600 text-white px-2 py-0.5 text-[9px] md:text-[10px] font-sans tracking-wider uppercase">
                        {t('collectionPage.off', { percent: product.discount_percent })}
                      </span>
                    )}
                    {product.stock_status === 'out_of_stock' && (
                      <span className="absolute top-2 right-2 z-10 bg-stone-800 text-white px-2 py-0.5 text-[9px] md:text-[10px] font-sans tracking-wider uppercase">
                        {t('collectionPage.soldOut')}
                      </span>
                    )}
                    {isEcommerce && <FavoriteButton productId={product.id} className="absolute top-2 right-2 z-10" />}
                    <div className="aspect-square bg-[#EDEAE5] overflow-hidden mb-2 md:mb-4 flex items-center justify-center p-4 md:p-6">
                      <img
                        src={(product.images[0]?.trim()) || '/items-images/main-chest-holder.png'}
                        alt={productName}
                        className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-700 ease-out"
                      />
                    </div>
                    <h4 className="font-sans text-[11px] md:text-[12px] tracking-[0.15em] uppercase text-[#1F1F1F] mb-0.5 md:mb-1 line-clamp-1">
                      {productName}
                    </h4>
                    <p className="font-serif text-xs md:text-sm text-[#8A8582] mb-1 md:mb-2">{product.material}</p>
                    <div className="flex items-center gap-1.5 md:gap-2">
                      <p className="font-serif text-sm md:text-lg text-[#1F1F1F]">{formatPrice(product.price)}</p>
                      {product.compare_at_price && (
                        <p className="font-serif text-xs md:text-sm text-[#8A8582] line-through">{formatPrice(product.compare_at_price)}</p>
                      )}
                    </div>
                  </Link>
                </FadeIn>
              )
            })}
          </div>
          {/* Load More - mobile only, when more than 10 */}
          {products.length > showAllLimit && (
            <div className="md:hidden flex justify-center mt-8">
              <button
                onClick={() => setShowAllLimit((prev) => prev + 10)}
                className="border border-[#1F1F1F] px-8 py-3 text-[12px] font-sans tracking-[0.15em] uppercase text-[#1F1F1F] active:bg-[#1F1F1F] active:text-white transition-colors"
              >
                {t('collectionPage.loadMore')}
              </button>
            </div>
          )}
          {products.length === 0 && (
            <div className="text-center py-24">
              <p className="font-serif text-xl text-[#8A8582]">{t('collectionPage.noPieces')}</p>
            </div>
          )}
        </div>
      )}

      {/* Products grouped by collection */}
      {!loading && !showAll && (
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16 space-y-14 md:space-y-32 pb-24">
          {grouped.map(([collectionName, items], idx) => {
            const meta = collectionNameMap.get(collectionName)
            const coverImage = (meta?.image?.trim()) || (items[0].images[0]?.trim()) || '/items-images/main-chest-holder.png'
            const trans = currentLang !== 'EN' ? meta?.translations?.[currentLang] : undefined
            const displayName = trans?.name || collectionName
            const displayDesc = trans?.description || meta?.description

            return (
            <FadeIn key={collectionName}>
              <div className="space-y-6 md:space-y-10">
                {/* Collection header */}
                <div className={`grid grid-cols-1 md:grid-cols-2 gap-0 ${idx % 2 !== 0 ? ''  : ''}`}>
                  <div className={`aspect-[4/3] bg-[#EDEAE5] overflow-hidden ${idx % 2 !== 0 ? 'md:order-2' : ''}`}>
                    <img
                      src={coverImage}
                      alt={collectionName}
                      className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-[1200ms] ease-out"
                    />
                  </div>

                  <div className={`flex flex-col justify-center px-6 md:px-14 lg:px-20 py-6 md:py-0 bg-white ${idx % 2 !== 0 ? 'md:order-1' : ''}`}>
                    <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-3">
                      {t('collectionPage.collection')}
                    </p>
                    <h2 className="text-2xl md:text-4xl lg:text-5xl font-serif font-light tracking-wide text-[#1F1F1F] mb-4 md:mb-6 leading-tight">
                      {displayName}
                    </h2>
                    {displayDesc && (
                      <p className="font-serif text-sm md:text-base text-[#8A8582] mb-4 md:mb-6 max-w-md leading-relaxed">
                        {displayDesc}
                      </p>
                    )}
                    <div className="flex items-center gap-4 md:gap-6">
                      <span className="font-serif text-base md:text-lg text-[#1F1F1F]">
                        {items.length === 1 ? t('collectionPage.piece', { count: items.length }) : t('collectionPage.pieces', { count: items.length })}
                      </span>
                      <span className="w-8 h-px bg-[#E5E2DC]" />
                      <span className="font-serif text-base md:text-lg text-[#8A8582]">
                        {t('collectionPage.from', { price: formatPrice(Math.min(...items.map((p) => p.price))) })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Product carousel (mobile) / grid (desktop) */}
                <div className={`flex md:grid gap-4 md:gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide md:overflow-visible -mx-6 px-6 md:mx-0 md:px-0 ${items.length >= 4 ? 'md:grid-cols-4' : items.length === 1 ? 'md:grid-cols-1 md:max-w-sm' : 'md:grid-cols-3'}`}>
                  {items.map((product, i) => {
                    const hasDiscount = product.discount_percent && product.discount_start && product.discount_end &&
                      new Date(product.discount_start) <= new Date() && new Date(product.discount_end) >= new Date()
                    const pTrans = currentLang !== 'EN' ? product.translations?.[currentLang] : undefined
                    const productName = pTrans?.name || product.name

                    return (
                      <FadeIn key={product.id} delay={i * 100} className="w-[70vw] sm:w-[45vw] md:w-auto shrink-0 md:shrink snap-center">
                        <Link to={`/v2/products/${product.slug}`} className="group block relative">
                          {hasDiscount && (
                            <span className="absolute top-3 left-3 z-10 bg-red-600 text-white px-2.5 py-1 text-[10px] font-sans tracking-wider uppercase">
                              {t('collectionPage.off', { percent: product.discount_percent })}
                            </span>
                          )}
                          {product.stock_status === 'out_of_stock' && (
                            <span className="absolute top-3 right-3 z-10 bg-stone-800 text-white px-2.5 py-1 text-[10px] font-sans tracking-wider uppercase">
                              {t('collectionPage.soldOut')}
                            </span>
                          )}
                          {isEcommerce && <FavoriteButton productId={product.id} className="absolute top-3 right-3 z-10" />}
                          <div className="aspect-square bg-[#EDEAE5] overflow-hidden mb-3 md:mb-4 flex items-center justify-center p-6">
                            <img
                              src={(product.images[0]?.trim()) || '/items-images/main-chest-holder.png'}
                              alt={productName}
                              className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-700 ease-out"
                            />
                          </div>
                          <h4 className="font-sans text-[11px] md:text-[12px] tracking-[0.15em] uppercase text-[#1F1F1F] mb-1">
                            {productName}
                          </h4>
                          <p className="font-serif text-xs md:text-sm text-[#8A8582] mb-1.5 md:mb-2">{product.material}</p>
                          <div className="flex items-center gap-2">
                            <p className="font-serif text-base md:text-lg text-[#1F1F1F]">{formatPrice(product.price)}</p>
                            {product.compare_at_price && (
                              <p className="font-serif text-xs md:text-sm text-[#8A8582] line-through">{formatPrice(product.compare_at_price)}</p>
                            )}
                          </div>
                        </Link>
                      </FadeIn>
                    )
                  })}
                </div>

                {/* Divider */}
                <div className="w-full h-px bg-[#E5E2DC]" />
              </div>
            </FadeIn>
            )
          })}

          {/* Show All button at bottom */}
          {grouped.length > 0 && (
            <FadeIn>
              <div className="flex justify-center pt-8">
                <button
                  onClick={() => setShowAll(true)}
                  className="border border-[#1F1F1F] px-8 py-3 text-sm font-sans tracking-[0.15em] uppercase text-[#1F1F1F] hover:bg-[#1F1F1F] hover:text-white transition-colors"
                >
                  {t('collectionPage.showAllPieces')}
                </button>
              </div>
            </FadeIn>
          )}

          {filtered.length === 0 && !loading && (
            <div className="text-center py-24">
              <p className="font-serif text-xl text-[#8A8582]">{t('collectionPage.noPieces')}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
