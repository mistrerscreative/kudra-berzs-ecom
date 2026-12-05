import { db } from './supabaseClient'
import type { OrderListItem } from '../types/Inventory.types'

export async function getOrderListItems(): Promise<OrderListItem[]> {
  const { data, error } = await db()
    .from('order_list_items')
    .select('*')
    .order('date_added', { ascending: false })
  if (error) throw error
  return data as OrderListItem[]
}

export async function createOrderListItem(
  item: Omit<OrderListItem, 'id' | 'date_added'>
): Promise<OrderListItem> {
  const { data, error } = await db()
    .from('order_list_items')
    .insert(item)
    .select()
    .single()
  if (error) throw error
  return data as OrderListItem
}

export async function updateOrderListItem(
  id: string,
  updates: Partial<Omit<OrderListItem, 'id' | 'date_added'>>
): Promise<OrderListItem> {
  const { data, error } = await db()
    .from('order_list_items')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data as OrderListItem
}

export async function deleteOrderListItem(id: string): Promise<void> {
  const { error } = await db().from('order_list_items').delete().eq('id', id)
  if (error) throw error
}
