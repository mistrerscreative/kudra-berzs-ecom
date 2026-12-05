import { db } from './supabaseClient'
import type { Purchase } from '../types/Purchase.types'

export async function getPurchases(): Promise<Purchase[]> {
  const { data, error } = await db()
    .from('purchases')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as Purchase[]
}

export async function createPurchase(
  purchase: Pick<Purchase, 'product_slug' | 'product_name' | 'product_price' | 'customer_name' | 'customer_email' | 'customer_phone' | 'message'>
): Promise<void> {
  const { error } = await db()
    .from('purchases')
    .insert(purchase)
  if (error) throw error
}

export async function updatePurchase(
  id: string,
  updates: Partial<Pick<Purchase, 'status' | 'admin_notes'>>
): Promise<Purchase> {
  const { data, error } = await db()
    .from('purchases')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data as Purchase
}

export async function getPurchasesByClientId(clientId: string): Promise<Purchase[]> {
  const { data, error } = await db()
    .from('purchases')
    .select('*')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as Purchase[]
}

export async function deletePurchase(id: string): Promise<void> {
  const { error } = await db()
    .from('purchases')
    .delete()
    .eq('id', id)
  if (error) throw error
}

export async function getPurchasesByEmail(email: string): Promise<Purchase[]> {
  const { data, error } = await db()
    .from('purchases')
    .select('*')
    .eq('customer_email', email)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as Purchase[]
}
