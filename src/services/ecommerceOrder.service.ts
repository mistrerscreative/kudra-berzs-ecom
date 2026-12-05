import { db } from './supabaseClient'
import type { EcommerceOrder, EcommerceOrderItem } from '../types/EcommerceOrder.types'

export async function createEcommerceOrder(params: {
  client_id: string | null
  items: EcommerceOrderItem[]
  subtotal: number
  shipping_cost: number | null
  shipping_method: string | null
  vat_percent: number
  vat_amount: number | null
  total: number
  shipping_name: string | null
  shipping_email: string | null
  shipping_phone: string | null
  shipping_street: string | null
  shipping_city: string | null
  shipping_postal_code: string | null
  shipping_country: string | null
}): Promise<EcommerceOrder> {
  const { data, error } = await db()
    .from('ecommerce_orders')
    .insert({
      order_number: '', // trigger will generate
      client_id: params.client_id,
      items: params.items,
      subtotal: params.subtotal,
      shipping_cost: params.shipping_cost,
      shipping_method: params.shipping_method,
      vat_percent: params.vat_percent,
      vat_amount: params.vat_amount,
      total: params.total,
      shipping_name: params.shipping_name,
      shipping_email: params.shipping_email,
      shipping_phone: params.shipping_phone,
      shipping_street: params.shipping_street,
      shipping_city: params.shipping_city,
      shipping_postal_code: params.shipping_postal_code,
      shipping_country: params.shipping_country,
    })
    .select()
    .single()
  if (error) throw error
  return data as EcommerceOrder
}

export async function getEcommerceOrder(id: string): Promise<EcommerceOrder> {
  const { data, error } = await db()
    .from('ecommerce_orders')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw error
  return data as EcommerceOrder
}

export async function getEcommerceOrderByNumber(orderNumber: string): Promise<EcommerceOrder> {
  const { data, error } = await db()
    .from('ecommerce_orders')
    .select('*')
    .eq('order_number', orderNumber)
    .single()
  if (error) throw error
  return data as EcommerceOrder
}

export async function getClientEcommerceOrders(clientId: string): Promise<EcommerceOrder[]> {
  const { data, error } = await db()
    .from('ecommerce_orders')
    .select('*')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as EcommerceOrder[]
}

export async function getAllEcommerceOrders(): Promise<EcommerceOrder[]> {
  const { data, error } = await db()
    .from('ecommerce_orders')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as EcommerceOrder[]
}

export async function updateEcommerceOrderStatus(id: string, status: string): Promise<void> {
  const { error } = await db()
    .from('ecommerce_orders')
    .update({ status })
    .eq('id', id)
  if (error) throw error
}

export async function updateEcommerceOrderStripe(id: string, paymentIntentId: string, chargeId: string | null): Promise<void> {
  const { error } = await db()
    .from('ecommerce_orders')
    .update({
      stripe_payment_intent_id: paymentIntentId,
      stripe_charge_id: chargeId,
      status: 'paid',
    })
    .eq('id', id)
  if (error) throw error
}

export async function updateEcommerceOrderShipping(id: string, tracking: string, dpdParcelId: string | null, dpdLabelUrl: string | null): Promise<void> {
  const { error } = await db()
    .from('ecommerce_orders')
    .update({
      shipping_tracking: tracking,
      dpd_parcel_id: dpdParcelId,
      dpd_label_url: dpdLabelUrl,
      status: 'shipped',
    })
    .eq('id', id)
  if (error) throw error
}
