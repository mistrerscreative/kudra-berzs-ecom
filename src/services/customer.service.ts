import { db } from './supabaseClient'
import type { Client } from '../types/Client.types'
import type { CustomerOrder, DeliveryAddress, CustomerProfileUpdate } from '../types/Customer.types'
import type { OrderStatusHistoryEntry } from '../types/Order.types'

/** Fetch the client row(s) linked to the authenticated user */
export async function getCustomerClients(userId: string): Promise<Client[]> {
  const { data, error } = await db()
    .from('clients')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

/** Fetch all orders for the customer's linked client rows */
export async function getCustomerOrders(clientIds: string[]): Promise<CustomerOrder[]> {
  if (clientIds.length === 0) return []

  const { data, error } = await db()
    .from('orders')
    .select('id, order_number, status, wood, style, color, hardware, decoration, special_requests, design_image_url, quoted_price, delivery_price, vat_percent, created_at, updated_at')
    .in('client_id', clientIds)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

/** Fetch status history for a set of order IDs */
export async function getCustomerOrderStatusHistory(orderIds: string[]): Promise<OrderStatusHistoryEntry[]> {
  if (orderIds.length === 0) return []

  const { data, error } = await db()
    .from('order_status_history')
    .select('*')
    .in('order_id', orderIds)
    .order('created_at', { ascending: true })

  if (error) throw error
  return data ?? []
}

/** Update customer profile (name, email, phone) on the client row */
export async function updateCustomerProfile(
  clientId: string,
  updates: CustomerProfileUpdate,
): Promise<void> {
  const { error } = await db()
    .from('clients')
    .update({
      full_name: updates.full_name,
      email: updates.email,
      phone: updates.phone,
    })
    .eq('id', clientId)

  if (error) throw error
}

/** Update delivery address on the client row */
export async function updateDeliveryAddress(
  clientId: string,
  address: DeliveryAddress,
): Promise<void> {
  const { error } = await db()
    .from('clients')
    .update({
      street: address.street,
      city: address.city,
      postal_code: address.postal_code,
      country: address.country,
    })
    .eq('id', clientId)

  if (error) throw error
}

/** Link anonymous client rows (by email) to the authenticated user */
export async function linkAnonymousOrders(userId: string, email: string): Promise<void> {
  const { error } = await db().rpc('fn_link_customer_orders', {
    p_user_id: userId,
    p_email: email,
  })

  if (error) throw error
}

/** Ensure a client row exists for this customer (creates one if missing) */
export async function ensureCustomerClient(
  userId: string,
  email: string,
  fullName: string,
): Promise<void> {
  const { error } = await db().rpc('fn_ensure_customer_client', {
    p_user_id: userId,
    p_email: email,
    p_full_name: fullName,
  })

  if (error) throw error
}
