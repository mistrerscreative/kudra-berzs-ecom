import { db } from './supabaseClient'
import type { Review, ReviewCreate } from '../types/Review.types'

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
