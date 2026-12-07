import { useState } from 'react'
import type { Review } from '../../types/Review.types'
import type { CustomerOrder } from '../../types/Customer.types'
import type { Purchase } from '../../types/Purchase.types'
import { submitCustomerReview } from '../../services/reviews.service'

interface ReviewsTabProps {
  reviews: Review[]
  loading: boolean
  customerName: string
  customerEmail: string
  customerPhone?: string | null
  country?: string | null
  orders: CustomerOrder[]
  purchases: Purchase[]
  onReviewCreated: (review: Review) => void
}

function formatReviewDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return iso
  }
}

export function ReviewsTab({
  reviews,
  loading,
  customerName,
  customerEmail,
  customerPhone,
  country,
  orders,
  purchases,
  onReviewCreated,
}: ReviewsTabProps) {
  const [rating, setRating] = useState(5)
  const [hoveredRating, setHoveredRating] = useState<number | null>(null)
  const [selectedRef, setSelectedRef] = useState('COLLECTOR')
  const [reviewText, setReviewText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const referenceOptions = [
    { value: 'COLLECTOR', label: 'ORLUM Collector Experience (General)', orderId: null as string | null },
    ...orders.map((o) => ({
      value: o.order_number,
      label: `Order ${o.order_number}`,
      orderId: o.id as string | null,
    })),
    ...purchases.map((p) => ({
      value: `PUR-${p.id.slice(0, 8).toUpperCase()}`,
      label: `Purchase · ${p.product_name}`,
      orderId: null as string | null,
    })),
  ]

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSuccessMsg(null)

    const trimmed = reviewText.trim()
    if (trimmed.length < 10) {
      setError('Please write at least 10 characters about your experience.')
      return
    }

    const chosen = referenceOptions.find((opt) => opt.value === selectedRef) ?? referenceOptions[0]

    setSubmitting(true)
    try {
      const created = await submitCustomerReview({
        order_id: chosen.orderId,
        order_number: chosen.value === 'COLLECTOR' ? `ORLUM-${Date.now().toString().slice(-6)}` : chosen.value,
        customer_name: customerName || customerEmail.split('@')[0],
        customer_email: customerEmail,
        customer_phone: customerPhone ?? null,
        country: country ?? null,
        rating,
        review_text: trimmed,
      })
      onReviewCreated(created)
      setReviewText('')
      setRating(5)
      setSuccessMsg('Thank you — your review has been sent to our Riga atelier for verification.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit your review right now.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Write a new review */}
      <form onSubmit={handleSubmit} className="border border-[#E5E2DC] bg-white p-6 md:p-7 space-y-5">
        <div>
          <p className="text-[10px] font-sans uppercase tracking-[0.24em] text-[#8A8582]">Share Your Experience</p>
          <h3 className="mt-1 font-serif text-xl font-light text-[#1F1F1F]">Leave a Collector Review</h3>
        </div>

        {/* Star selector */}
        <div>
          <label className="mb-2 block text-[11px] font-sans uppercase tracking-[0.18em] text-[#8A8582]">
            Rating
          </label>
          <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Star rating">
            {[1, 2, 3, 4, 5].map((star) => {
              const active = star <= (hoveredRating ?? rating)
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(null)}
                  aria-label={`${star} star${star > 1 ? 's' : ''}`}
                  className="p-1 transition-transform hover:scale-110"
                >
                  <svg
                    className={`h-6 w-6 ${active ? 'fill-[#c99252] text-[#c99252]' : 'fill-none text-[#C9C3BA]'}`}
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z"
                    />
                  </svg>
                </button>
              )
            })}
            <span className="ml-2 text-xs text-[#8A8582]">{rating} / 5</span>
          </div>
        </div>

        {/* Reference select */}
        {referenceOptions.length > 1 && (
          <div>
            <label
              htmlFor="reviewReference"
              className="mb-2 block text-[11px] font-sans uppercase tracking-[0.18em] text-[#8A8582]"
            >
              Related Order or Piece
            </label>
            <select
              id="reviewReference"
              value={selectedRef}
              onChange={(e) => setSelectedRef(e.target.value)}
              className="w-full border border-[#E5E2DC] bg-[#FAFAF8] px-3.5 py-2.5 text-sm text-[#1F1F1F] focus:border-[#1F1F1F] focus:outline-none"
            >
              {referenceOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Review text */}
        <div>
          <label
            htmlFor="reviewText"
            className="mb-2 block text-[11px] font-sans uppercase tracking-[0.18em] text-[#8A8582]"
          >
            Your Review
          </label>
          <textarea
            id="reviewText"
            rows={4}
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="Share your impressions of the wood craftsmanship, warm light quality, packaging, or auction experience..."
            className="w-full border border-[#E5E2DC] bg-[#FAFAF8] px-3.5 py-2.5 text-sm text-[#1F1F1F] placeholder:text-[#A39E98] focus:border-[#1F1F1F] focus:outline-none"
          />
        </div>

        {error && (
          <p className="border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">{error}</p>
        )}
        {successMsg && (
          <p className="border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
            {successMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="border border-[#1F1F1F] bg-[#1F1F1F] px-6 py-3 text-[11px] font-sans uppercase tracking-[0.22em] text-white transition-colors hover:bg-[#333] disabled:opacity-50"
        >
          {submitting ? 'Submitting…' : 'Submit Review'}
        </button>
      </form>

      {/* Existing reviews list */}
      <div>
        <h3 className="mb-4 text-[11px] font-sans uppercase tracking-[0.26em] text-[#8A8582]">
          Submitted Reviews ({reviews.length})
        </h3>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#1F1F1F] border-t-transparent" />
          </div>
        ) : reviews.length === 0 ? (
          <div className="border border-[#E5E2DC] bg-white px-6 py-10 text-center">
            <p className="font-serif text-sm text-[#1F1F1F]">You have not submitted any reviews yet.</p>
            <p className="mt-1 text-xs text-[#8A8582]">
              Reviews submitted above are moderated by our atelier before publishing.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((rev) => (
              <div key={rev.id} className="border border-[#E5E2DC] bg-white p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1" aria-label={`${rev.rating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <svg
                        key={n}
                        className={`h-4 w-4 ${n <= rev.rating ? 'fill-[#c99252] text-[#c99252]' : 'fill-none text-[#D8D3CB]'}`}
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.5}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z"
                        />
                      </svg>
                    ))}
                    <span className="ml-2 text-[11px] uppercase tracking-[0.14em] text-[#8A8582]">
                      {rev.order_number}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex items-center border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.16em] ${
                        rev.is_published
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-amber-200 bg-amber-50 text-amber-800'
                      }`}
                    >
                      {rev.is_published ? 'Published' : 'Pending Review'}
                    </span>
                    <span className="text-[11px] text-[#8A8582]">{formatReviewDate(rev.created_at)}</span>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-[#3A3632]">{rev.review_text}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
