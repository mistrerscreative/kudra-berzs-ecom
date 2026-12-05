import { useState, useEffect } from 'react'
import { useParams, useNavigate, Navigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getProductBySlug, getProductsBySlugs } from '../../services/products.service'
import type { Product } from '../../types/Product.types'
import { ImageGallery } from '../../components/product/ImageGallery'
import { RelatedProducts } from '../../components/product/RelatedProducts'
import { FavoriteButton } from '../../components/shop/FavoriteButton'
import { useLanguageStore } from '../../stores/useLanguageStore'
import { useSettingsStore } from '../../stores/useSettingsStore'
import { useCartStore } from '../../stores/useCartStore'

function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(price)
}

export const ProductPageV2 = () => {
  const { slug } = useParams<{ slug: string }>()
  const { t } = useTranslation()
  const currentLang = useLanguageStore((s) => s.language) ?? 'EN'
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([])

  const navigate = useNavigate()
  const purchaseMode = useSettingsStore((s) => s.purchaseMode)
  const addToCart = useCartStore((s) => s.addItem)
  const isEcommerce = purchaseMode === 'ecommerce'
  const [addedToCart, setAddedToCart] = useState(false)

  const handleAddToCart = () => {
    if (!product) return
    addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0] ?? null,
      price: product.price,
    })
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2000)
  }

  // Fetch product from DB
  useEffect(() => {
    if (!slug) return
    setLoading(true)
    window.scrollTo(0, 0)
    getProductBySlug(slug)
      .then((p) => {
        setProduct(p)
        if (p?.related_slugs?.length) {
          getProductsBySlugs(p.related_slugs).then(setRelatedProducts).catch(() => null)
        } else {
          setRelatedProducts([])
        }
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) {
    return (
      <div className="min-h-screen pt-[7.25rem] bg-[#F8F7F4] flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1F1F1F] border-t-transparent" />
      </div>
    )
  }

  if (!product) return <Navigate to="/v2/collection" replace />

  const trans = currentLang !== 'EN' ? product.translations?.[currentLang] : undefined
  const displayName = trans?.name || product.name
  const displayDesc = trans?.description?.length ? trans.description : product.description
  const displayDetails = trans?.details?.length ? trans.details : product.details

  return (
    <div className="min-h-screen pt-[7.25rem] pb-20 md:pb-0 bg-[#F8F7F4]">
      <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-0">
        {/* === LEFT — Image Gallery === */}
        <ImageGallery images={product.images} productName={displayName} />

        {/* === RIGHT — Product Info === */}
        <div className="p-8 md:p-12 lg:p-20 flex flex-col justify-center">
          <div className="max-w-lg">
            <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-4 animate-v2-fadeIn">
              {product.collection}
            </p>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-light tracking-wide text-[#1F1F1F] mb-4 leading-tight animate-v2-fadeSlideUp">
              {displayName}
            </h1>

            <p className="hidden md:block font-serif text-2xl md:text-3xl text-[#1F1F1F] mb-8">
              {formatPrice(product.price)}
              {product.compare_at_price && (
                <span className="ml-3 text-lg text-[#8A8582] line-through">{formatPrice(product.compare_at_price)}</span>
              )}
            </p>
            {product.stock_status === 'out_of_stock' && (
              <p className="text-sm font-sans tracking-wider uppercase text-red-600 mb-4">{t('productPage.outOfStock')}</p>
            )}

            <div className="w-12 h-px bg-[#E5E2DC] mb-8" />

            {displayDesc.map((paragraph, i) => (
              <p key={i} className="font-serif text-lg text-[#1F1F1F]/70 leading-relaxed mb-6">
                {paragraph}
              </p>
            ))}

            <div className="mt-4" />

            <div className="hidden md:flex gap-3 mb-10">
              {isEcommerce ? (
                <button
                  onClick={handleAddToCart}
                  disabled={product.stock_status === 'out_of_stock'}
                  className="flex-1 bg-[#1F1F1F] text-white py-5 font-sans text-[11px] tracking-[0.3em] uppercase hover:bg-[#333] transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {product.stock_status === 'out_of_stock' ? t('productPage.outOfStock') : addedToCart ? '✓ ADDED' : t('productPage.addToCart', 'ADD TO BAG')}
                </button>
              ) : (
                <button
                  onClick={() => navigate(`/v2/checkout/${slug}`)}
                  disabled={product.stock_status === 'out_of_stock'}
                  className="flex-1 bg-[#1F1F1F] text-white py-5 font-sans text-[11px] tracking-[0.3em] uppercase hover:bg-[#333] transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {product.stock_status === 'out_of_stock' ? t('productPage.outOfStock') : t('productPage.purchase')}
                </button>
              )}
              {isEcommerce && <FavoriteButton productId={product.id} className="w-14 h-14 flex items-center justify-center border border-[#E5E2DC] hover:border-[#1F1F1F]" />}
            </div>

            {/* Specifications */}
            {displayDetails.length > 0 && (
              <div className="border-t border-[#E5E2DC] pt-8">
                <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-6">{t('productPage.specifications')}</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-5 pb-8 border-b border-[#1F1F1F]/10">
                  {displayDetails.map((d) => (
                    <div key={d.label}>
                      <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1">{d.label}</p>
                      <p className="font-serif text-sm text-[#1F1F1F]">{d.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Shipping */}
            <div className="mt-10 p-6 bg-[#EDEAE5]/50 border border-[#E5E2DC]">
              <p className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-3">{t('productPage.shippingCare')}</p>
              <p className="font-serif text-sm text-[#1F1F1F]/70 leading-relaxed">
                {t('productPage.shippingText')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* === YOU MAY ALSO LIKE === */}
      <RelatedProducts products={relatedProducts} />



      {/* === MOBILE STICKY PURCHASE BAR === */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-[50] bg-white border-t border-[#E5E2DC] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-3">
        <div className="flex flex-col min-w-0">
          <p className="font-serif text-lg text-[#1F1F1F] leading-tight">{formatPrice(product.price)}</p>
          {product.compare_at_price && (
            <p className="font-serif text-xs text-[#8A8582] line-through">{formatPrice(product.compare_at_price)}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {isEcommerce && <FavoriteButton productId={product.id} />}
          {isEcommerce ? (
            <button
              onClick={handleAddToCart}
              disabled={product.stock_status === 'out_of_stock'}
              className="flex-1 max-w-[200px] bg-[#1F1F1F] text-white py-3.5 px-6 font-sans text-[11px] tracking-[0.25em] uppercase transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {product.stock_status === 'out_of_stock' ? t('productPage.soldOut') : addedToCart ? '✓ ADDED' : t('productPage.addToCart', 'ADD TO BAG')}
            </button>
          ) : (
            <button
              onClick={() => navigate(`/v2/checkout/${slug}`)}
              disabled={product.stock_status === 'out_of_stock'}
              className="flex-1 max-w-[200px] bg-[#1F1F1F] text-white py-3.5 font-sans text-[11px] tracking-[0.25em] uppercase transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {product.stock_status === 'out_of_stock' ? t('productPage.soldOut') : t('productPage.purchase')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
