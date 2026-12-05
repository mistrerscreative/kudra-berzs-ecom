import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Reveal } from './Reveal'
import { getPublishedReviews, createReview, verifyOrderForReview } from '../../services/reviews.service'
import type { Review } from '../../types/Review.types'

interface ReviewFormData {
  order_number: string
  customer_name: string
  customer_email: string
  customer_phone: string
  country: string
  rating: number
  review_text: string
}

const EMPTY_FORM: ReviewFormData = {
  order_number: '',
  customer_name: '',
  customer_email: '',
  customer_phone: '',
  country: '',
  rating: 0,
  review_text: '',
}

function StarRating({ value, onChange, size = 'lg' }: { value: number; onChange?: (v: number) => void; size?: 'sm' | 'lg' }) {
  const [hover, setHover] = useState(0)
  const sz = size === 'lg' ? 'w-7 h-7' : 'w-4 h-4'
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(star)}
          onMouseEnter={() => onChange && setHover(star)}
          onMouseLeave={() => onChange && setHover(0)}
          className={`${sz} ${onChange ? 'cursor-pointer' : 'cursor-default'} transition-transform ${onChange ? 'hover:scale-110' : ''}`}
        >
          <svg
            viewBox="0 0 20 20"
            fill={(hover || value) >= star ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth={1}
            className={`${(hover || value) >= star ? 'text-amber-500' : 'text-[#E5E2DC]'} transition-colors`}
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        </button>
      ))}
    </div>
  )
}

export function TestimonialsSection() {
  const { t } = useTranslation()
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState<ReviewFormData>(EMPTY_FORM)
  const [step, setStep] = useState<'form' | 'verifying' | 'error' | 'success'>('form')
  const [errorMsg, setErrorMsg] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [dbReviews, setDbReviews] = useState<Review[]>([])

  useEffect(() => {
    getPublishedReviews().then(setDbReviews).catch(() => null)
  }, [])

  function openModal() {
    setForm(EMPTY_FORM)
    setStep('form')
    setErrorMsg('')
    setShowModal(true)
  }

  function closeModal() {
    setShowModal(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (form.rating === 0) {
      setErrorMsg('Please select a rating')
      return
    }
    setSubmitting(true)
    setErrorMsg('')
    try {
      const result = await verifyOrderForReview(form.order_number.trim())
      if (!result.valid) {
        if (result.message === 'not_found') {
          setErrorMsg('We cannot find your order number \u2014 please check it and try again. Thank you!')
        } else {
          setErrorMsg('You haven\u2019t received your Chest yet to talk about it \u2014 please purchase, receive and then leave a review.')
        }
        setStep('error')
        setSubmitting(false)
        return
      }
      await createReview({
        order_id: result.orderId,
        order_number: form.order_number.trim(),
        customer_name: form.customer_name.trim(),
        customer_email: form.customer_email.trim(),
        customer_phone: form.customer_phone.trim() || null,
        country: form.country.trim() || null,
        rating: form.rating,
        review_text: form.review_text.trim(),
      })
      setStep('success')
    } catch {
      setErrorMsg('Something went wrong. Please try again.')
      setStep('error')
    } finally {
      setSubmitting(false)
    }
  }

  // All reviews come from DB (managed via admin panel)
  const displayReviews = dbReviews.map((r) => ({
    quote: r.review_text,
    name: r.customer_name,
    location: r.country ?? '',
    initials: r.customer_name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2),
    rating: r.rating,
  }))

  return (
    <section className="w-full bg-white">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16 py-14 sm:py-24 md:py-36">
        <Reveal className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-14 sm:mb-20">
          <div>
            <p className="text-[10px] sm:text-[11px] font-sans tracking-[0.35em] uppercase text-[#8A8582] mb-4">
              {t('testimonials.overline')}
            </p>
            <h2 className="text-[clamp(1.6rem,4vw,2.8rem)] font-serif font-light tracking-wide text-[#1F1F1F] mb-4">
              {t('testimonials.heading')}
            </h2>
            <p className="font-serif text-base sm:text-lg text-[#8A8582]">
              {t('testimonials.subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={openModal}
            className="mt-6 sm:mt-0 inline-flex items-center gap-2 self-start text-[11px] font-sans tracking-[0.2em] uppercase text-[#1F1F1F] border border-[#E5E2DC] px-5 py-2.5 hover:border-[#1F1F1F]/40 hover:bg-[#1F1F1F] hover:text-white transition-all duration-300"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
            </svg>
            Leave a Review
          </button>
        </Reveal>

        <div className="flex md:grid md:grid-cols-3 gap-5 sm:gap-6 md:gap-8 overflow-x-auto snap-x snap-mandatory scrollbar-hide md:overflow-visible -mx-5 px-5 sm:-mx-8 sm:px-8 md:mx-0 md:px-0">
          {displayReviews.slice(0, 6).map((review, i) => (
            <Reveal key={`${review.name}-${i}`} delay={i * 120} className="w-[80vw] sm:w-[60vw] md:w-auto shrink-0 md:shrink snap-center">
              <div className="border border-[#E5E2DC] rounded-lg p-8 sm:p-10 flex flex-col justify-between h-full hover:border-[#1F1F1F]/20 transition-colors duration-500">
                <div>
                  <div className="flex gap-1 mb-6">
                    {Array.from({ length: 5 }).map((_, s) => (
                      <svg key={s} className={`w-4 h-4 ${s < review.rating ? 'text-amber-500' : 'text-[#E5E2DC]'}`} fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <p className="font-serif text-[15px] sm:text-base text-[#1F1F1F]/60 leading-[1.8] mb-8">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#1F1F1F] to-[#333] flex items-center justify-center text-[11px] font-sans font-semibold tracking-wider text-white/90">
                    {review.initials}
                  </div>
                  <div>
                    <p className="font-sans text-[13px] tracking-[0.05em] text-[#1F1F1F]">{review.name}</p>
                    {review.location && (
                      <p className="font-sans text-[11px] text-[#8A8582]">{review.location}</p>
                    )}
                    <p className="font-sans text-[10px] tracking-[0.1em] text-[#1F1F1F]/50 mt-0.5 flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                      </svg>
                      {t('testimonials.verifiedPurchase')}
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Scroll hint dots — mobile only */}
        <div className="flex justify-center gap-2 mt-6 md:hidden">
          {displayReviews.slice(0, 4).map((_, dot) => (
            <span key={dot} className={`h-1.5 w-1.5 rounded-full ${dot === 0 ? 'bg-[#1F1F1F]' : 'bg-[#1F1F1F]/20'}`} />
          ))}
        </div>
      </div>

      {/* ── Review Modal ── */}
      {showModal && (
        <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center px-0 sm:px-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={closeModal} />

          <div className="relative z-10 w-full sm:max-w-[520px] bg-white sm:rounded-2xl rounded-t-2xl shadow-2xl max-h-[90vh] overflow-y-auto" style={{ animation: 'modalIn 0.3s ease-out' }}>
            {/* Header */}
            <div className="sticky top-0 bg-white sm:rounded-t-2xl border-b border-[#E5E2DC] px-6 sm:px-8 py-5 flex items-center justify-between z-10">
              <div>
                <h3 className="font-serif text-xl font-light tracking-wide text-[#1F1F1F]">
                  {step === 'success' ? 'Thank You!' : 'Leave a Review'}
                </h3>
                {step === 'form' && (
                  <p className="text-[11px] font-sans text-[#8A8582] mt-1">Share your experience with your Jackor&eacute; chest</p>
                )}
              </div>
              <button type="button" onClick={closeModal} className="p-1.5 hover:bg-[#F8F7F4] rounded-lg transition-colors">
                <svg className="w-5 h-5 text-[#8A8582]" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="px-6 sm:px-8 py-6">
              {step === 'success' ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-5">
                    <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                    </svg>
                  </div>
                  <h4 className="font-serif text-lg text-[#1F1F1F] mb-2">Your review has been submitted!</h4>
                  <p className="font-sans text-sm text-[#8A8582] mb-6">It will appear on our website after moderation. Thank you for your feedback!</p>
                  <button type="button" onClick={closeModal} className="inline-flex items-center gap-2 bg-[#1F1F1F] text-white px-6 py-2.5 text-[11px] font-sans tracking-[0.2em] uppercase hover:bg-[#333] transition-colors">
                    Close
                  </button>
                </div>
              ) : step === 'error' ? (
                <div className="text-center py-6">
                  <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-5">
                    <svg className="w-8 h-8 text-amber-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                    </svg>
                  </div>
                  <p className="font-serif text-base text-[#1F1F1F] mb-6 max-w-sm mx-auto leading-relaxed">{errorMsg}</p>
                  <div className="flex gap-3 justify-center">
                    <button type="button" onClick={() => { setStep('form'); setErrorMsg('') }} className="inline-flex items-center gap-2 border border-[#E5E2DC] text-[#1F1F1F] px-5 py-2.5 text-[11px] font-sans tracking-[0.2em] uppercase hover:border-[#1F1F1F]/40 transition-colors">
                      Try Again
                    </button>
                    <button type="button" onClick={closeModal} className="inline-flex items-center gap-2 bg-[#1F1F1F] text-white px-5 py-2.5 text-[11px] font-sans tracking-[0.2em] uppercase hover:bg-[#333] transition-colors">
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Order Number */}
                  <div>
                    <label className="block text-[11px] font-sans tracking-[0.15em] uppercase text-[#8A8582] mb-1.5">Order Number *</label>
                    <input
                      type="text"
                      required
                      value={form.order_number}
                      onChange={(e) => setForm((f) => ({ ...f, order_number: e.target.value }))}
                      placeholder="CH-20260325-123"
                      className="w-full border border-[#E5E2DC] rounded-lg px-4 py-2.5 text-sm text-[#1F1F1F] placeholder:text-[#C5C0BA] focus:border-[#1F1F1F] focus:outline-none focus:ring-1 focus:ring-[#1F1F1F]/10 transition-colors"
                    />
                  </div>

                  {/* Name + Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-sans tracking-[0.15em] uppercase text-[#8A8582] mb-1.5">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={form.customer_name}
                        onChange={(e) => setForm((f) => ({ ...f, customer_name: e.target.value }))}
                        placeholder="John Smith"
                        className="w-full border border-[#E5E2DC] rounded-lg px-4 py-2.5 text-sm text-[#1F1F1F] placeholder:text-[#C5C0BA] focus:border-[#1F1F1F] focus:outline-none focus:ring-1 focus:ring-[#1F1F1F]/10 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-sans tracking-[0.15em] uppercase text-[#8A8582] mb-1.5">Email *</label>
                      <input
                        type="email"
                        required
                        value={form.customer_email}
                        onChange={(e) => setForm((f) => ({ ...f, customer_email: e.target.value }))}
                        placeholder="john@example.com"
                        className="w-full border border-[#E5E2DC] rounded-lg px-4 py-2.5 text-sm text-[#1F1F1F] placeholder:text-[#C5C0BA] focus:border-[#1F1F1F] focus:outline-none focus:ring-1 focus:ring-[#1F1F1F]/10 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Phone + Country */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-sans tracking-[0.15em] uppercase text-[#8A8582] mb-1.5">Phone</label>
                      <input
                        type="tel"
                        value={form.customer_phone}
                        onChange={(e) => setForm((f) => ({ ...f, customer_phone: e.target.value }))}
                        placeholder="+371 20 123 456"
                        className="w-full border border-[#E5E2DC] rounded-lg px-4 py-2.5 text-sm text-[#1F1F1F] placeholder:text-[#C5C0BA] focus:border-[#1F1F1F] focus:outline-none focus:ring-1 focus:ring-[#1F1F1F]/10 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-sans tracking-[0.15em] uppercase text-[#8A8582] mb-1.5">Country</label>
                      <input
                        type="text"
                        value={form.country}
                        onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
                        placeholder="Latvia"
                        className="w-full border border-[#E5E2DC] rounded-lg px-4 py-2.5 text-sm text-[#1F1F1F] placeholder:text-[#C5C0BA] focus:border-[#1F1F1F] focus:outline-none focus:ring-1 focus:ring-[#1F1F1F]/10 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Rating */}
                  <div>
                    <label className="block text-[11px] font-sans tracking-[0.15em] uppercase text-[#8A8582] mb-2">Your Rating *</label>
                    <StarRating value={form.rating} onChange={(v) => setForm((f) => ({ ...f, rating: v }))} />
                  </div>

                  {/* Review text */}
                  <div>
                    <label className="block text-[11px] font-sans tracking-[0.15em] uppercase text-[#8A8582] mb-1.5">Your Review *</label>
                    <textarea
                      required
                      rows={4}
                      value={form.review_text}
                      onChange={(e) => setForm((f) => ({ ...f, review_text: e.target.value }))}
                      placeholder="Tell us about your experience with your chest..."
                      className="w-full border border-[#E5E2DC] rounded-lg px-4 py-2.5 text-sm text-[#1F1F1F] placeholder:text-[#C5C0BA] focus:border-[#1F1F1F] focus:outline-none focus:ring-1 focus:ring-[#1F1F1F]/10 transition-colors resize-none"
                    />
                  </div>

                  {errorMsg && step === 'form' && (
                    <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">{errorMsg}</p>
                  )}

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#1F1F1F] text-white py-3 text-[11px] font-sans tracking-[0.25em] uppercase hover:bg-[#333] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Verifying &amp; Submitting...
                      </>
                    ) : 'Submit Review'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes modalIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </section>
  )
}
