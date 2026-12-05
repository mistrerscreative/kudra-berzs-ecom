import { useState, useEffect } from 'react'
import { getReviews, updateReview, deleteReview, adminCreateReview } from '../../services/reviews.service'
import type { Review } from '../../types/Review.types'
import { useUIStore } from '../../stores/useUIStore'

export const ReviewsPage = () => {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'published' | 'pending'>('all')
  const [search, setSearch] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [detailReview, setDetailReview] = useState<Review | null>(null)
  const [showFilterModal, setShowFilterModal] = useState(false)
  const [draftFilter, setDraftFilter] = useState<'all' | 'published' | 'pending'>('all')
  const [draftSearch, setDraftSearch] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [creating, setCreating] = useState(false)
  const [newReview, setNewReview] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    country: '',
    rating: 5,
    review_text: '',
    is_published: true,
  })
  const showToast = useUIStore((s) => s.showToast)

  async function load() {
    try {
      const data = await getReviews()
      setReviews(data)
    } catch {
      showToast('Failed to load reviews', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function togglePublish(review: Review) {
    try {
      await updateReview(review.id, { is_published: !review.is_published })
      setReviews((prev) => prev.map((r) => r.id === review.id ? { ...r, is_published: !r.is_published } : r))
      showToast(review.is_published ? 'Review hidden' : 'Review published', 'success')
    } catch {
      showToast('Failed to update review', 'error')
    }
  }

  async function handleDelete() {
    if (!deleteId) return
    try {
      await deleteReview(deleteId)
      setReviews((prev) => prev.filter((r) => r.id !== deleteId))
      setDeleteId(null)
      showToast('Review deleted', 'success')
    } catch {
      showToast('Failed to delete review', 'error')
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!newReview.customer_name.trim() || !newReview.review_text.trim()) return
    setCreating(true)
    try {
      const created = await adminCreateReview({
        customer_name: newReview.customer_name.trim(),
        customer_email: newReview.customer_email.trim(),
        customer_phone: newReview.customer_phone.trim() || null,
        country: newReview.country.trim() || null,
        rating: newReview.rating,
        review_text: newReview.review_text.trim(),
        is_published: newReview.is_published,
      })
      setReviews((prev) => [created, ...prev])
      setShowCreateModal(false)
      setNewReview({ customer_name: '', customer_email: '', customer_phone: '', country: '', rating: 5, review_text: '', is_published: true })
      showToast('Review created', 'success')
    } catch {
      showToast('Failed to create review', 'error')
    } finally {
      setCreating(false)
    }
  }

  const activeFilterCount = (filter !== 'all' ? 1 : 0) + (search ? 1 : 0)

  function openFilterModal() {
    setDraftFilter(filter)
    setDraftSearch(search)
    setShowFilterModal(true)
  }

  function applyFilters() {
    setFilter(draftFilter)
    setSearch(draftSearch)
    setShowFilterModal(false)
  }

  function resetFilters() {
    setDraftFilter('all')
    setDraftSearch('')
  }

  const filtered = reviews.filter((r) => {
    if (filter === 'published' && !r.is_published) return false
    if (filter === 'pending' && r.is_published) return false
    if (search) {
      const q = search.toLowerCase()
      return r.customer_name.toLowerCase().includes(q) ||
             r.order_number.toLowerCase().includes(q) ||
             r.customer_email.toLowerCase().includes(q) ||
             r.review_text.toLowerCase().includes(q)
    }
    return true
  })

  const avgRating = reviews.length ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : '0'
  const publishedCount = reviews.filter((r) => r.is_published).length
  const pendingCount = reviews.filter((r) => !r.is_published).length

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.562.562 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.562.562 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5Z" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-semibold text-stone-800">Reviews</h1>
            <p className="text-xs text-stone-500">{reviews.length} total reviews</p>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {/* Add Review button */}
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-400 bg-amber-50 px-3 py-2.5 text-xs font-medium text-amber-700 hover:bg-amber-100 transition-colors"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            <span className="hidden sm:inline">Add Review</span>
          </button>
          {/* Filter button */}
          <div className="relative">
            <button
              type="button"
              onClick={openFilterModal}
              className={`flex items-center justify-center rounded-xl border p-2.5 transition-colors ${
                activeFilterCount > 0
                  ? 'border-amber-400 bg-amber-50 text-amber-700'
                  : 'border-stone-200 bg-white text-stone-500 hover:bg-stone-50'
              }`}
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
              </svg>
            </button>
            {activeFilterCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-600 text-[10px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-[10px] font-medium uppercase tracking-wider text-stone-400">Total</p>
          <p className="text-2xl font-semibold text-stone-800 mt-1">{reviews.length}</p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-[10px] font-medium uppercase tracking-wider text-stone-400">Published</p>
          <p className="text-2xl font-semibold text-green-700 mt-1">{publishedCount}</p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-[10px] font-medium uppercase tracking-wider text-stone-400">Pending</p>
          <p className="text-2xl font-semibold text-amber-700 mt-1">{pendingCount}</p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-[10px] font-medium uppercase tracking-wider text-stone-400">Avg Rating</p>
          <div className="flex items-center gap-1.5 mt-1">
            <p className="text-2xl font-semibold text-stone-800">{avgRating}</p>
            <svg className="w-5 h-5 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Active filter chips */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {search && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 border border-amber-200">
              Search: {search}
              <button onClick={() => setSearch('')} className="ml-0.5 text-amber-500 hover:text-amber-800">×</button>
            </span>
          )}
          {filter !== 'all' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 border border-amber-200">
              Status: {filter === 'published' ? 'Published' : 'Pending'}
              <button onClick={() => setFilter('all')} className="ml-0.5 text-amber-500 hover:text-amber-800">×</button>
            </span>
          )}
        </div>
      )}

      {/* Reviews list */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-stone-200 bg-white p-12 text-center">
          <svg className="mx-auto h-12 w-12 text-stone-300 mb-4" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.562.562 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.562.562 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5Z" />
          </svg>
          <p className="text-sm font-medium text-stone-600 mb-1">No reviews found</p>
          <p className="text-xs text-stone-400">Reviews submitted by customers will appear here</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-1 gap-2.5 sm:gap-3">
          {filtered.map((review) => (
            <div
              key={review.id}
              onClick={() => setDetailReview(review)}
              className={`rounded-xl border bg-white p-3 sm:p-5 transition-colors cursor-pointer hover:border-stone-300 ${review.is_published ? 'border-stone-200' : 'border-amber-200 bg-amber-50/30'}`}
            >
              {/* ── Mobile compact card (2-col grid) ── */}
              <div className="sm:hidden flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 shrink-0 rounded-full bg-gradient-to-br from-stone-700 to-stone-900 flex items-center justify-center text-[8px] font-semibold tracking-wider text-white">
                    {review.customer_name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-stone-800 truncate">{review.customer_name}</p>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <svg key={s} className={`w-2.5 h-2.5 ${s <= review.rating ? 'text-amber-500' : 'text-stone-200'}`} fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-stone-500 leading-relaxed line-clamp-3">{review.review_text}</p>
                <div className="flex items-center justify-between mt-auto pt-1">
                  <span className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-[9px] font-medium ${review.is_published ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                    {review.is_published ? 'Published' : 'Pending'}
                  </span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); togglePublish(review) }}
                      className={`p-1.5 rounded-lg border text-stone-500 transition-colors ${review.is_published ? 'border-stone-200 hover:text-amber-600' : 'border-green-200 bg-green-50 text-green-600'}`}
                    >
                      {review.is_published ? (
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" /></svg>
                      ) : (
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setDeleteId(review.id) }}
                      className="p-1.5 rounded-lg border border-stone-200 text-stone-400 hover:text-red-600 hover:border-red-300 transition-colors"
                    >
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                    </button>
                  </div>
                </div>
              </div>

              {/* ── Desktop row layout ── */}
              <div className="hidden sm:flex sm:flex-col sm:gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 shrink-0 rounded-full bg-gradient-to-br from-stone-700 to-stone-900 flex items-center justify-center text-[10px] font-semibold tracking-wider text-white">
                    {review.customer_name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-stone-800">{review.customer_name}</span>
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${review.is_published ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                        {review.is_published ? 'Published' : 'Pending'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-stone-500 mb-2">
                      <span>Order: {review.order_number}</span>
                      <span>{review.customer_email}</span>
                      {review.country && <span>{review.country}</span>}
                      <span>{new Date(review.created_at).toLocaleDateString()}</span>
                    </div>
                    <div className="flex gap-0.5 mb-2">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <svg key={s} className={`w-3.5 h-3.5 ${s <= review.rating ? 'text-amber-500' : 'text-stone-200'}`} fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    <p className="text-sm text-stone-600 leading-relaxed line-clamp-2">{review.review_text}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-13">
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setDetailReview(review) }}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-stone-200 px-3 py-2 text-xs font-medium text-stone-600 hover:text-stone-700 hover:border-stone-300 transition-colors"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0Z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); togglePublish(review) }}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${review.is_published ? 'border-stone-200 text-stone-600 hover:text-amber-600 hover:border-amber-300' : 'border-green-200 bg-green-50 text-green-600 hover:bg-green-100'}`}
                  >
                    {review.is_published ? (
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                      </svg>
                    ) : (
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                      </svg>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setDeleteId(review.id) }}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-stone-200 px-3 py-2 text-xs font-medium text-stone-400 hover:text-red-600 hover:border-red-300 transition-colors"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Filter modal */}
      {showFilterModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm sm:p-4"
          onClick={() => setShowFilterModal(false)}
        >
          <div
            className="relative w-full sm:max-w-xl rounded-t-2xl sm:rounded-2xl border border-stone-200 bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-stone-900">Filter Reviews</h2>
                  <p className="text-xs text-stone-400">Search and narrow down results</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowFilterModal(false)}
                className="rounded-full p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Body */}
            <div className="max-h-[70vh] overflow-y-auto px-6 py-5 space-y-6">
              {/* Search */}
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Search</p>
                <div className="relative">
                  <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                  </svg>
                  <input
                    type="text"
                    value={draftSearch}
                    onChange={(e) => setDraftSearch(e.target.value)}
                    placeholder="Search by name, order, email, review text..."
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-9 pr-3 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                  />
                </div>
              </div>

              <div className="border-t border-stone-100" />

              {/* Status */}
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Status</p>
                <select
                  value={draftFilter}
                  onChange={(e) => setDraftFilter(e.target.value as 'all' | 'published' | 'pending')}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-700 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                >
                  <option value="all">All reviews</option>
                  <option value="published">Published</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-stone-100 px-6 py-4">
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-50"
              >
                Reset All
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowFilterModal(false)}
                  className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={applyFilters}
                  className="rounded-xl bg-amber-600 px-5 py-2 text-sm font-semibold text-white transition-all shadow-sm hover:bg-amber-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-1"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/30" onClick={() => setDeleteId(null)} />
          <div className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-base font-semibold text-stone-800 mb-2">Delete Review</h3>
            <p className="text-sm text-stone-500 mb-5">This action cannot be undone. Are you sure?</p>
            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setDeleteId(null)} className="rounded-lg border border-stone-200 px-4 py-2 text-sm text-stone-600 hover:bg-stone-50 transition-colors">
                Cancel
              </button>
              <button type="button" onClick={handleDelete} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail modal */}
      {detailReview && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/30 sm:px-4">
          <div className="absolute inset-0" onClick={() => setDetailReview(null)} />
          <div className="relative z-10 w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl bg-white shadow-xl max-h-[85vh] sm:max-h-[80vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-stone-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h3 className="text-base font-semibold text-stone-800">Review Details</h3>
              <button type="button" onClick={() => setDetailReview(null)} className="p-1 hover:bg-stone-100 rounded-lg transition-colors">
                <svg className="w-5 h-5 text-stone-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-stone-700 to-stone-900 flex items-center justify-center text-xs font-semibold tracking-wider text-white">
                  {detailReview.customer_name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
                </div>
                <div>
                  <p className="font-medium text-stone-800">{detailReview.customer_name}</p>
                  <p className="text-xs text-stone-500">{detailReview.customer_email}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-stone-50 p-3">
                  <p className="text-[10px] uppercase tracking-wider text-stone-400 mb-1">Order</p>
                  <p className="text-sm font-medium text-stone-700">{detailReview.order_number}</p>
                </div>
                <div className="rounded-lg bg-stone-50 p-3">
                  <p className="text-[10px] uppercase tracking-wider text-stone-400 mb-1">Date</p>
                  <p className="text-sm font-medium text-stone-700">{new Date(detailReview.created_at).toLocaleDateString()}</p>
                </div>
                {detailReview.customer_phone && (
                  <div className="rounded-lg bg-stone-50 p-3">
                    <p className="text-[10px] uppercase tracking-wider text-stone-400 mb-1">Phone</p>
                    <p className="text-sm font-medium text-stone-700">{detailReview.customer_phone}</p>
                  </div>
                )}
                {detailReview.country && (
                  <div className="rounded-lg bg-stone-50 p-3">
                    <p className="text-[10px] uppercase tracking-wider text-stone-400 mb-1">Country</p>
                    <p className="text-sm font-medium text-stone-700">{detailReview.country}</p>
                  </div>
                )}
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-wider text-stone-400 mb-2">Rating</p>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <svg key={s} className={`w-5 h-5 ${s <= detailReview.rating ? 'text-amber-500' : 'text-stone-200'}`} fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-wider text-stone-400 mb-2">Review</p>
                <p className="text-sm text-stone-700 leading-relaxed bg-stone-50 rounded-lg p-4">{detailReview.review_text}</p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { togglePublish(detailReview); setDetailReview({ ...detailReview, is_published: !detailReview.is_published }) }}
                  className={`flex-1 rounded-lg py-2.5 text-sm font-medium transition-colors ${detailReview.is_published ? 'border border-stone-200 text-stone-600 hover:bg-stone-50' : 'bg-green-600 text-white hover:bg-green-700'}`}
                >
                  {detailReview.is_published ? 'Hide from Website' : 'Publish to Website'}
                </button>
                <button
                  type="button"
                  onClick={() => { setDetailReview(null); setDeleteId(detailReview.id) }}
                  className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Create Review modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm sm:p-4"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="relative w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl bg-white shadow-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-stone-200 px-6 py-4 flex items-center justify-between rounded-t-2xl sm:rounded-t-2xl">
              <h3 className="text-base font-semibold text-stone-800">Add Review</h3>
              <button type="button" onClick={() => setShowCreateModal(false)} className="p-1 hover:bg-stone-100 rounded-lg transition-colors">
                <svg className="w-5 h-5 text-stone-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleCreate} className="px-6 py-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-medium uppercase tracking-wider text-stone-400 mb-1.5">Name *</label>
                  <input
                    type="text"
                    required
                    value={newReview.customer_name}
                    onChange={(e) => setNewReview((p) => ({ ...p, customer_name: e.target.value }))}
                    placeholder="Anna Kowalska"
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium uppercase tracking-wider text-stone-400 mb-1.5">Email</label>
                  <input
                    type="email"
                    value={newReview.customer_email}
                    onChange={(e) => setNewReview((p) => ({ ...p, customer_email: e.target.value }))}
                    placeholder="anna@example.com"
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-medium uppercase tracking-wider text-stone-400 mb-1.5">Phone</label>
                  <input
                    type="tel"
                    value={newReview.customer_phone}
                    onChange={(e) => setNewReview((p) => ({ ...p, customer_phone: e.target.value }))}
                    placeholder="+48 500 123 456"
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium uppercase tracking-wider text-stone-400 mb-1.5">Country</label>
                  <input
                    type="text"
                    value={newReview.country}
                    onChange={(e) => setNewReview((p) => ({ ...p, country: e.target.value }))}
                    placeholder="Warsaw, Poland"
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-medium uppercase tracking-wider text-stone-400 mb-2">Rating</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewReview((p) => ({ ...p, rating: star }))}
                      className="transition-transform hover:scale-110"
                    >
                      <svg className={`w-6 h-6 ${star <= newReview.rating ? 'text-amber-500' : 'text-stone-200'}`} fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-medium uppercase tracking-wider text-stone-400 mb-1.5">Review Text *</label>
                <textarea
                  required
                  rows={4}
                  value={newReview.review_text}
                  onChange={(e) => setNewReview((p) => ({ ...p, review_text: e.target.value }))}
                  placeholder="Write the review..."
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors resize-none"
                />
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setNewReview((p) => ({ ...p, is_published: !p.is_published }))}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${newReview.is_published ? 'bg-green-500' : 'bg-stone-300'}`}
                >
                  <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ${newReview.is_published ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
                <span className="text-sm text-stone-600">{newReview.is_published ? 'Published immediately' : 'Save as pending'}</span>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 rounded-xl border border-stone-200 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex-1 rounded-xl bg-amber-600 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 transition-colors disabled:opacity-50"
                >
                  {creating ? 'Creating...' : 'Add Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
