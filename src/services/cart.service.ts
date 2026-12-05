import { db } from './supabaseClient'
import type { CartItemDB } from '../types/Cart.types'

export async function getCartItems(clientId: string): Promise<CartItemDB[]> {
  const { data, error } = await db()
    .from('cart_items')
    .select('*')
    .eq('client_id', clientId)
  if (error) throw error
  return data as CartItemDB[]
}

export async function upsertCartItem(clientId: string, productId: string, quantity: number): Promise<void> {
  const { error } = await db()
    .from('cart_items')
    .upsert(
      { client_id: clientId, product_id: productId, quantity },
      { onConflict: 'client_id,product_id' }
    )
  if (error) throw error
}

export async function removeCartItem(clientId: string, productId: string): Promise<void> {
  const { error } = await db()
    .from('cart_items')
    .delete()
    .eq('client_id', clientId)
    .eq('product_id', productId)
  if (error) throw error
}

export async function clearCart(clientId: string): Promise<void> {
  const { error } = await db()
    .from('cart_items')
    .delete()
    .eq('client_id', clientId)
  if (error) throw error
}
