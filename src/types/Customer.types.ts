import type { OrderStatus, OrderStatusHistoryEntry } from './Order.types'

export type AccountModalTab = 'profile' | 'delivery' | 'orders' | 'library'

export interface CustomerOrder {
  id: string
  order_number: string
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
  created_at: string
  updated_at: string
}

export interface DeliveryAddress {
  street: string
  city: string
  postal_code: string
  country: string
}

export interface CustomerProfileUpdate {
  full_name: string
  email: string
  phone: string
}

export interface CustomerOrderWithHistory extends CustomerOrder {
  statusHistory: OrderStatusHistoryEntry[]
}
