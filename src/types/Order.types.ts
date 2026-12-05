export type OrderStatus =
  | 'new'
  | 'awaiting_price'
  | 'price_sent'
  | 'order_confirmed'
  | 'awaiting_payment'
  | 'in_production'
  | 'awaiting_shipping'
  | 'shipped'
  | 'received'
  | 'problem'

export interface Order {
  id: string
  order_number: string
  client_id: string
  status: OrderStatus
  wood: string
  style: string
  color: string
  hardware: string
  decoration: string
  special_requests: string | null
  design_image_url: string | null
  quoted_price: number | null
  delivery_price: number | null
  vat_percent: number
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  created_at: string
  updated_at: string
}

export interface OrderStatusHistoryEntry {
  id: string
  order_id: string
  from_status: OrderStatus | null
  to_status: OrderStatus
  changed_by: string
  note: string | null
  created_at: string
}

export interface OrderMessage {
  id: string
  order_id: string
  sender_type: 'admin' | 'system'
  sender_id: string | null
  message: string
  created_at: string
}

export interface OrderFilters {
  status: OrderStatus | 'all'
  search: string
  sortBy: 'created_at' | 'order_number'
  sortDir: 'asc' | 'desc'
}
