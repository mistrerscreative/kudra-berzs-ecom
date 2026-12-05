export type EcommerceOrderStatus =
  | 'pending_payment'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded'

export interface EcommerceOrderItem {
  product_id: string
  slug: string
  name: string
  image: string | null
  quantity: number
  unit_price: number
}

export interface EcommerceOrder {
  id: string
  order_number: string
  client_id: string | null
  status: EcommerceOrderStatus
  items: EcommerceOrderItem[]
  subtotal: number
  shipping_cost: number | null
  shipping_method: string | null
  shipping_tracking: string | null
  vat_percent: number
  vat_amount: number | null
  total: number

  // Stripe
  stripe_payment_intent_id: string | null
  stripe_charge_id: string | null

  // Shipping address
  shipping_name: string | null
  shipping_email: string | null
  shipping_phone: string | null
  shipping_street: string | null
  shipping_city: string | null
  shipping_postal_code: string | null
  shipping_country: string | null

  // DPD
  dpd_parcel_id: string | null
  dpd_label_url: string | null

  created_at: string
  updated_at: string
}
