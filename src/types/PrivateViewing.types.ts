export type ViewingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled'

export interface PrivateViewing {
  id: string
  full_name: string
  email: string
  phone: string | null
  guest_count: number
  preferred_date: string
  message: string | null
  product_slug: string | null
  status: ViewingStatus
  admin_notes: string | null
  created_at: string
  updated_at: string
}

export interface PrivateViewingFilters {
  status: ViewingStatus | 'all'
  search: string
  sortBy: 'preferred_date' | 'created_at'
  sortDir: 'asc' | 'desc'
}
