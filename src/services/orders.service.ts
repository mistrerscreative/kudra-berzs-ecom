import { db } from './supabaseClient'
import type { Order, OrderStatus, OrderStatusHistoryEntry } from '../types/Order.types'
import type { Client } from '../types/Client.types'

// Order row joined with client name for the orders list page
export interface OrderWithClient extends Order {
  clients: Pick<Client, 'full_name' | 'email' | 'phone' | 'city' | 'country'>
}

export interface ActivityLogEntry {
  id: string
  order_id: string
  changed_by: string | null
  changed_by_name: string | null
  field: string
  from_value: string | null
  to_value: string | null
  note: string | null
  created_at: string
}

export interface OrderMessage {
  id: string
  order_id: string
  sender_type: 'admin' | 'system'
  sender_id: string | null
  sender_name: string | null
  message: string
  created_at: string
}

export async function getOrders(): Promise<OrderWithClient[]> {
  const { data, error } = await db()
    .from('orders')
    .select('*, clients(full_name, email, phone, city, country)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as OrderWithClient[]
}

export async function getOrderById(id: string): Promise<Order> {
  const { data, error } = await db()
    .from('orders')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw error
  return data as Order
}

export async function generateOrderNumber(): Promise<string> {
  // Try server-side RPC first; fall back to client-side generation
  const { data, error } = await db().rpc('generate_order_number')
  if (!error && data) return data as string

  // Fallback: CH-YYYYMMDD-XXX (random suffix avoids needing SELECT permission)
  const today = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  const rand = String(Math.floor(Math.random() * 900) + 100)
  return `CH-${today}-${rand}`
}

export async function createOrder(order: Omit<Order, 'id' | 'created_at' | 'updated_at'>): Promise<Order> {
  const { data, error } = await db()
    .from('orders')
    .insert(order)
    .select()
    .single()
  if (error) throw error
  return data as Order
}

export async function updateOrderStatus(id: string, status: OrderStatus, changedBy?: string, note?: string): Promise<Order> {
  // Status trigger auto-inserts to order_status_history
  const { data, error } = await db()
    .from('orders')
    .update({ status })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error

  // If a note or explicit user attribution is needed, update the latest history row
  if (note && changedBy) {
    await db()
      .from('order_status_history')
      .update({ changed_by: changedBy, note })
      .eq('order_id', id)
      .order('created_at', { ascending: false })
      .limit(1)
  }

  return data as Order
}

export async function updateOrderPricing(id: string, quoted_price: number | null, delivery_price: number | null, vat_percent: number): Promise<Order> {
  const { data, error } = await db()
    .from('orders')
    .update({ quoted_price, delivery_price, vat_percent })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data as Order
}

export async function updateOrderDetails(
  id: string,
  updates: Partial<Pick<Order, 'wood' | 'style' | 'color' | 'hardware' | 'decoration' | 'special_requests'>>
): Promise<Order> {
  const { data, error } = await db()
    .from('orders')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data as Order
}

export async function deleteOrder(id: string): Promise<void> {
  const { error } = await db().from('orders').delete().eq('id', id)
  if (error) throw error
}

export async function getStatusHistory(orderId: string): Promise<OrderStatusHistoryEntry[]> {
  const { data, error } = await db()
    .from('order_status_history')
    .select('*')
    .eq('order_id', orderId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as OrderStatusHistoryEntry[]
}

export async function logActivityChange(
  orderId: string,
  field: string,
  fromValue: string | null,
  toValue: string | null,
  changedBy?: string,
  note?: string
): Promise<void> {
  const { error } = await db().from('order_activity_log').insert({
    order_id: orderId,
    field,
    from_value: fromValue,
    to_value: toValue,
    changed_by: changedBy ?? null,
    note: note ?? null,
  })
  if (error) throw error
}

export async function getActivityLog(orderId: string): Promise<ActivityLogEntry[]> {
  const { data, error } = await db()
    .from('order_activity_log')
    .select('*, profiles(name, surname)')
    .eq('order_id', orderId)
    .order('created_at', { ascending: false })
  if (error) throw error

  return (data ?? []).map((row: Record<string, unknown>) => {
    const profile = row.profiles as { name: string; surname: string } | null
    return {
      id: row.id as string,
      order_id: row.order_id as string,
      changed_by: row.changed_by as string | null,
      changed_by_name: profile ? `${profile.name} ${profile.surname}`.trim() : null,
      field: row.field as string,
      from_value: row.from_value as string | null,
      to_value: row.to_value as string | null,
      note: row.note as string | null,
      created_at: row.created_at as string,
    }
  })
}

export async function getMessages(orderId: string): Promise<OrderMessage[]> {
  const { data, error } = await db()
    .from('order_messages')
    .select('*, profiles(name, surname)')
    .eq('order_id', orderId)
    .order('created_at', { ascending: true })
  if (error) throw error

  return (data ?? []).map((row: Record<string, unknown>) => {
    const profile = row.profiles as { name: string; surname: string } | null
    return {
      id: row.id as string,
      order_id: row.order_id as string,
      sender_type: row.sender_type as 'admin' | 'system',
      sender_id: row.sender_id as string | null,
      sender_name: profile ? `${profile.name} ${profile.surname}`.trim() : null,
      message: row.message as string,
      created_at: row.created_at as string,
    }
  })
}

export async function addMessage(orderId: string, message: string, senderId?: string): Promise<void> {
  const { error } = await db().from('order_messages').insert({
    order_id: orderId,
    message,
    sender_type: 'admin',
    sender_id: senderId ?? null,
  })
  if (error) throw error
}

export function subscribeToMessages(orderId: string, onInsert: (msg: Record<string, unknown>) => void) {
  return db()
    .channel(`order-messages-${orderId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'order_messages', filter: `order_id=eq.${orderId}` },
      (payload) => onInsert(payload.new as Record<string, unknown>)
    )
    .subscribe()
}
