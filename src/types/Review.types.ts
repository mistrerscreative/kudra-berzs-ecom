export interface Review {
  id: string
  order_id: string | null
  order_number: string
  customer_name: string
  customer_email: string
  customer_phone: string | null
  country: string | null
  rating: number
  review_text: string
  is_published: boolean
  admin_note: string | null
  created_at: string
  updated_at: string
}

export type ReviewCreate = Omit<Review, 'id' | 'created_at' | 'updated_at' | 'is_published' | 'admin_note'>
