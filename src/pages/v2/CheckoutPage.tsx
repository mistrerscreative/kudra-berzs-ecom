import { useState, useEffect } from 'react'
import { Link, useParams, Navigate } from 'react-router-dom'
import { useTranslation, Trans } from 'react-i18next'
import { getProductBySlug } from '../../services/products.service'
import { createPurchase } from '../../services/purchases.service'
import { useAuthStore } from '../../stores/useAuthStore'
import { useCustomerStore } from '../../stores/useCustomerStore'
import type { Product } from '../../types/Product.types'

function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(price)
}

export const CheckoutPage = () => {
  const { slug } = useParams<{ slug: string }>()
  const { t } = useTranslation()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)

  const user = useAuthStore((s) => s.user)
  const isCustomer = useAuthStore((s) => s.isCustomer)
  const client = useCustomerStore((s) => s.client)

  // Form state
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  // Fetch product
  useEffect(() => {
    if (!slug) return
    getProductBySlug(slug)
      .then(setProduct)
      .catch(() => setProduct(null))
      .finally(() => setLoading(false))
  }, [slug])

  // Pre-fill from customer data
  useEffect(() => {
    if (isCustomer && client) {
      setName(client.full_name || '')
      setEmail(client.email || '')
      setPhone(client.phone || '')
    } else if (user) {
      setName(user.name || '')
      setEmail(user.email || '')
    }
  }, [isCustomer, client, user])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!product) return
    setError('')
    setSubmitting(true)
    try {
      await createPurchase({
        product_slug: slug ?? '',
        product_name: product.name,
        product_price: formatPrice(product.price),
        customer_name: name,
        customer_email: email,
        customer_phone: phone || null,
        message: message || null,
      })
      setSubmitted(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      setError(t('checkoutPage.errorGeneric'))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-[7.25rem] bg-[#F8F7F4] flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1F1F1F] border-t-transparent" />
      </div>
    )
  }

  if (!product) return <Navigate to="/v2/collection" replace />

  // Success screen
  if (submitted) {
    return (
      <div className="min-h-screen pt-[7.25rem] bg-[#F8F7F4]">
        <div className="max-w-lg mx-auto px-6 py-24 text-center">
          <svg className="w-20 h-20 mx-auto text-[#1F1F1F] mb-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
          <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-4">{t('checkoutPage.successOverline')}</p>
          <h1 className="text-3xl md:text-4xl font-serif font-light tracking-wide text-[#1F1F1F] mb-4">
            {t('checkoutPage.successHeading')}
          </h1>
          <p className="font-serif text-lg text-[#8A8582] leading-relaxed mb-4">
            <Trans i18nKey="checkoutPage.successMessage" values={{ productName: product.name }}>
              Your request for <span className="text-[#1F1F1F]">{'{{productName}}'}</span> has been received.
            </Trans>
          </p>
          <p className="font-serif text-sm text-[#8A8582] leading-relaxed mb-10">
            {t('checkoutPage.successFollowUp')}
          </p>

          {/* Order summary */}
          <div className="border border-[#E5E2DC] p-6 mb-10 text-left">
            <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-3">{t('checkoutPage.summary')}</p>
            <div className="flex justify-between items-center mb-2">
              <span className="font-serif text-sm text-[#1F1F1F]">{product.name}</span>
              <span className="font-serif text-sm text-[#1F1F1F]">{formatPrice(product.price)}</span>
            </div>
            <div className="flex justify-between items-center text-xs text-[#8A8582]">
              <span>{name}</span>
              <span>{email}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/v2/collection"
              className="border border-[#E5E2DC] text-[#1F1F1F] px-8 py-4 font-sans text-[11px] tracking-[0.2em] uppercase hover:border-[#1F1F1F] transition-colors"
            >
              {t('checkoutPage.continueShopping')}
            </Link>
            {isCustomer && (
              <Link
                to="/account"
                className="bg-[#1F1F1F] text-white px-8 py-4 font-sans text-[11px] tracking-[0.2em] uppercase hover:bg-[#333] transition-colors"
              >
                {t('checkoutPage.viewAccount')}
              </Link>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-[7.25rem] bg-[#F8F7F4]">
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 py-16 md:py-24">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-[11px] font-sans tracking-[0.15em] uppercase text-[#8A8582] mb-12">
          <Link to="/v2/collection" className="hover:text-[#1F1F1F] transition-colors">{t('checkoutPage.breadcrumbCollection')}</Link>
          <span>/</span>
          <Link to={`/v2/products/${slug}`} className="hover:text-[#1F1F1F] transition-colors">{product.name}</Link>
          <span>/</span>
          <span className="text-[#1F1F1F]">{t('checkoutPage.breadcrumbCheckout')}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-20">
          {/* Left — Product summary */}
          <div>
            <div className="sticky top-28">
              <div className="aspect-square bg-[#EDEAE5] flex items-center justify-center p-12 mb-6">
                <img
                  src={(product.images[0]?.trim()) || '/collection-c/main-chest-holder.png'}
                  alt={product.name}
                  className="max-w-full max-h-full object-contain"
                />
              </div>

              <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-2">{product.collection}</p>
              <h2 className="text-2xl font-serif font-light tracking-wide text-[#1F1F1F] mb-3">{product.name}</h2>
              <p className="font-serif text-2xl text-[#1F1F1F] mb-4">
                {formatPrice(product.price)}
                {product.compare_at_price && (
                  <span className="ml-2 text-base text-[#8A8582] line-through">{formatPrice(product.compare_at_price)}</span>
                )}
              </p>
              <p className="font-serif text-sm text-[#8A8582]">{product.material}</p>

              {/* Specs */}
              {product.details.length > 0 && (
                <div className="mt-6 border-t border-[#E5E2DC] pt-6 space-y-2">
                  {product.details.slice(0, 4).map((d) => (
                    <div key={d.label} className="flex justify-between text-sm">
                      <span className="text-[#8A8582]">{d.label}</span>
                      <span className="font-serif text-[#1F1F1F]">{d.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right — Form */}
          <div>
            <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-4">{t('checkoutPage.purchaseRequest')}</p>
            <h1 className="text-3xl font-serif font-light tracking-wide text-[#1F1F1F] mb-8">{t('checkoutPage.completeYourOrder')}</h1>

            <div className="p-4 bg-[#EDEAE5]/50 border border-[#E5E2DC] mb-8">
              <p className="font-serif text-[12px] text-[#8A8582]">
                {t('checkoutPage.noPaymentNotice')}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2">{t('checkoutPage.fullName')}</label>
                <input
                  type="text" required value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-[#1F1F1F] focus:border-[#1F1F1F] outline-none transition-colors"
                  placeholder={t('checkoutPage.placeholderName')}
                />
              </div>
              <div>
                <label className="block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2">{t('checkoutPage.email')}</label>
                <input
                  type="email" required value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-[#1F1F1F] focus:border-[#1F1F1F] outline-none transition-colors"
                  placeholder={t('checkoutPage.placeholderEmail')}
                />
              </div>
              <div>
                <label className="block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2">{t('checkoutPage.phone')}</label>
                <input
                  type="tel" value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-[#1F1F1F] focus:border-[#1F1F1F] outline-none transition-colors"
                  placeholder={t('checkoutPage.placeholderPhone')}
                />
              </div>
              <div>
                <label className="block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2">{t('checkoutPage.messageOptional')}</label>
                <textarea
                  rows={4} value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-[#1F1F1F] focus:border-[#1F1F1F] outline-none transition-colors resize-none"
                  placeholder={t('checkoutPage.placeholderMessage')}
                />
              </div>

              {error && (
                <p className="font-serif text-sm text-red-600 text-center">{error}</p>
              )}

              <button
                type="submit"
                disabled={submitting || product.stock_status === 'out_of_stock'}
                className="w-full bg-[#1F1F1F] text-white py-5 font-sans text-[11px] tracking-[0.3em] uppercase hover:bg-[#333] transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? t('checkoutPage.submitting') : product.stock_status === 'out_of_stock' ? t('checkoutPage.outOfStock') : t('checkoutPage.submitPurchaseRequest')}
              </button>

              <p className="font-serif text-[11px] text-[#8A8582] text-center leading-relaxed">
                {t('checkoutPage.consentText')}{' '}
                <Link to="/terms" className="underline hover:text-[#1F1F1F]">{t('checkoutPage.consentTerms')}</Link>{' '}
                {t('checkoutPage.consentAnd')}{' '}
                <Link to="/privacy" className="underline hover:text-[#1F1F1F]">{t('checkoutPage.consentPrivacy')}</Link>.
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
