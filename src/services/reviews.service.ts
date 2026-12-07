import { db, supabase } from './supabaseClient'
import type { Review, ReviewCreate } from '../types/Review.types'

const LOCAL_REVIEWS_KEY = 'orlum_customer_submitted_reviews_v1'

function readLocalReviews(email: string): Review[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_REVIEWS_KEY)
    const all = raw ? (JSON.parse(raw) as Review[]) : []
    const needle = email.trim().toLowerCase()
    return all.filter((r) => r.customer_email.trim().toLowerCase() === needle)
  } catch {
    return []
  }
}

function saveLocalReview(review: Review): void {
  try {
    const raw = window.localStorage.getItem(LOCAL_REVIEWS_KEY)
    const all = raw ? (JSON.parse(raw) as Review[]) : []
    window.localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify([review, ...all].slice(0, 50)))
  } catch {
    // ignore quota errors
  }
}

export async function getReviews(): Promise<Review[]> {
  const { data, error } = await db()
    .from('reviews')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as Review[]
}

export async function getPublishedReviews(): Promise<Review[]> {
  const { data, error } = await db()
    .from('reviews')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as Review[]
}

export async function createReview(review: ReviewCreate): Promise<Review> {
  const { data, error } = await db()
    .from('reviews')
    .insert(review)
    .select()
    .single()
  if (error) throw error
  return data as Review
}

/**
 * Customer-safe review submission from /account.
 * Uses plain insert (without .select().single()) so it succeeds under 035_reviews.sql RLS
 * even when is_published defaults to false, and caches a local copy for immediate display.
 */
export async function submitCustomerReview(review: ReviewCreate): Promise<Review> {
  const { error } = await supabase.from('reviews').insert(review)
  if (error) throw error

  const now = new Date().toISOString()
  const optimistic: Review = {
    id: `submitted-${Date.now()}`,
    ...review,
    is_published: false,
    admin_note: null,
    created_at: now,
    updated_at: now,
  }
  saveLocalReview(optimistic)
  return optimistic
}

/** Fetch reviews authored by a logged-in customer (published/own from DB + newly submitted pending) */
export async function getCustomerReviewsByEmail(email: string): Promise<Review[]> {
  const normalized = email.trim().toLowerCase()
  let remote: Review[] = []
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .ilike('customer_email', normalized)
      .order('created_at', { ascending: false })
    if (!error && Array.isArray(data)) {
      remote = data as Review[]
    }
  } catch {
    // fall back to local cache
  }

  const local = readLocalReviews(normalized)
  const merged: Review[] = [...remote]
  for (const lr of local) {
    const alreadyInRemote = remote.some(
      (rr) =>
        rr.id === lr.id ||
        (rr.order_number === lr.order_number &&
          rr.review_text.trim() === lr.review_text.trim() &&
          rr.rating === lr.rating),
    )
    if (!alreadyInRemote) {
      merged.push(lr)
    }
  }
  merged.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
  return merged
}

export async function updateReview(id: string, updates: Partial<Review>): Promise<Review> {
  const { data, error } = await db()
    .from('reviews')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data as Review
}

export async function deleteReview(id: string): Promise<void> {
  const { error } = await db().from('reviews').delete().eq('id', id)
  if (error) throw error
}

/** Admin creates a review directly (no order verification needed) */
export async function adminCreateReview(review: {
  customer_name: string
  customer_email: string
  customer_phone?: string | null
  country?: string | null
  rating: number
  review_text: string
  is_published: boolean
}): Promise<Review> {
  const { data, error } = await db()
    .from('reviews')
    .insert({
      order_id: null,
      order_number: 'ADMIN-' + Date.now(),
      ...review,
    })
    .select()
    .single()
  if (error) throw error
  return data as Review
}

/** Verify order exists and has eligible status for review */
export async function verifyOrderForReview(orderNumber: string): Promise<{ valid: boolean; status: string | null; orderId: string | null; message: string }> {
  const { data, error } = await db()
    .from('orders')
    .select('id, order_number, status')
    .eq('order_number', orderNumber)
    .maybeSingle()

  if (error) throw error

  if (!data) {
    return { valid: false, status: null, orderId: null, message: 'not_found' }
  }

  const eligibleStatuses = ['shipped', 'received']
  if (!eligibleStatuses.includes(data.status)) {
    return { valid: false, status: data.status, orderId: data.id, message: 'not_eligible' }
  }

  return { valid: true, status: data.status, orderId: data.id, message: 'ok' }
}
