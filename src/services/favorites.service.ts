import { db } from './supabaseClient'
import type { FavoriteDB } from '../types/Cart.types'

export async function getFavorites(clientId: string): Promise<FavoriteDB[]> {
  const { data, error } = await db()
    .from('favorites')
    .select('*')
    .eq('client_id', clientId)
  if (error) throw error
  return data as FavoriteDB[]
}

export async function addFavorite(clientId: string, productId: string): Promise<void> {
  const { error } = await db()
    .from('favorites')
    .upsert(
      { client_id: clientId, product_id: productId },
      { onConflict: 'client_id,product_id' }
    )
  if (error) throw error
}

export async function removeFavorite(clientId: string, productId: string): Promise<void> {
  const { error } = await db()
    .from('favorites')
    .delete()
    .eq('client_id', clientId)
    .eq('product_id', productId)
  if (error) throw error
}
