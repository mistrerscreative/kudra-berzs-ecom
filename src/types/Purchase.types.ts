export type PurchaseStatus = 'pending' | 'contacted' | 'confirmed' | 'completed' | 'cancelled'

export interface Purchase {
  id: string
  product_slug: string
  product_name: string
  product_price: string
  customer_name: string
  customer_email: string
  customer_phone: string | null
  message: string | null
  status: PurchaseStatus
  admin_notes: string | null
  client_id: string | null
  created_at: string
  updated_at: string
}

export interface PurchaseFilters {
  status: PurchaseStatus | 'all'
  search: string
  sortBy: 'created_at' | 'product_name'
  sortDir: 'asc' | 'desc'
}
