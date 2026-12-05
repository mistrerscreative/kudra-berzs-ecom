import type { Purchase, PurchaseStatus } from './Purchase.types'
import type { EcommerceOrder, EcommerceOrderStatus, EcommerceOrderItem } from './EcommerceOrder.types'

export type OrderType = 'inquiry' | 'ecommerce'

export type UnifiedOrderStatus = PurchaseStatus | EcommerceOrderStatus

interface BaseUnifiedFields {
  id: string
  customerName: string
  customerEmail: string | null
  customerPhone: string | null
  displayPrice: string
  numericPrice: number
  status: UnifiedOrderStatus
  created_at: string
  updated_at: string
  client_id: string | null
}

export interface UnifiedInquiry extends BaseUnifiedFields {
  type: 'inquiry'
  original: Purchase
}

export interface UnifiedEcomOrder extends BaseUnifiedFields {
  type: 'ecommerce'
  original: EcommerceOrder
}

export type UnifiedOrder = UnifiedInquiry | UnifiedEcomOrder

function parsePrice(priceStr: string): number {
  return parseFloat(priceStr.replace(/[^0-9.]/g, '')) || 0
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(price)
}

export function purchaseToUnified(p: Purchase): UnifiedInquiry {
  return {
    type: 'inquiry',
    id: p.id,
    customerName: p.customer_name,
    customerEmail: p.customer_email,
    customerPhone: p.customer_phone,
    displayPrice: p.product_price,
    numericPrice: parsePrice(p.product_price),
    status: p.status,
    created_at: p.created_at,
    updated_at: p.updated_at,
    client_id: p.client_id,
    original: p,
  }
}

export function ecomOrderToUnified(o: EcommerceOrder): UnifiedEcomOrder {
  return {
    type: 'ecommerce',
    id: o.id,
    customerName: o.shipping_name ?? '—',
    customerEmail: o.shipping_email,
    customerPhone: o.shipping_phone,
    displayPrice: formatPrice(o.total),
    numericPrice: o.total,
    status: o.status,
    created_at: o.created_at,
    updated_at: o.updated_at,
    client_id: o.client_id,
    original: o,
  }
}

export const INQUIRY_STATUSES: PurchaseStatus[] = ['pending', 'contacted', 'confirmed', 'completed', 'cancelled']
export const ECOM_STATUSES: EcommerceOrderStatus[] = ['pending_payment', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded']

export function getItemsSummary(order: UnifiedOrder): string {
  if (order.type === 'inquiry') return order.original.product_name
  const items = order.original.items as EcommerceOrderItem[]
  if (items.length === 0) return '—'
  if (items.length === 1) return items[0].name
  return `${items[0].name} +${items.length - 1} more`
}

export function getFirstImage(order: UnifiedOrder, productBySlug: Map<string, { images: string[] }>): string | null {
  if (order.type === 'inquiry') {
    const prod = productBySlug.get(order.original.product_slug)
    return prod?.images[0] ?? null
  }
  const items = order.original.items as EcommerceOrderItem[]
  return items[0]?.image ?? null
}
