import { db } from './supabaseClient'
import type { ProductCollection, ProductCollectionCreate, ProductCollectionUpdate } from '../types/Collection.types'

export async function getCollections(): Promise<ProductCollection[]> {
  const { data, error } = await db()
    .from('product_collections')
    .select('*')
    .order('sort_order', { ascending: true })
  if (error) throw error
  return data as ProductCollection[]
}

export async function getPublishedCollections(): Promise<ProductCollection[]> {
  const { data, error } = await db()
    .from('product_collections')
    .select('*')
    .eq('is_published', true)
    .order('sort_order', { ascending: true })
  if (error) throw error
  return data as ProductCollection[]
}

export async function getCollectionBySlug(slug: string): Promise<ProductCollection | null> {
  const { data, error } = await db()
    .from('product_collections')
    .select('*')
    .eq('slug', slug)
    .maybeSingle()
  if (error) throw error
  return data as ProductCollection | null
}

export async function createCollection(collection: ProductCollectionCreate): Promise<ProductCollection> {
  const { data, error } = await db()
    .from('product_collections')
    .insert(collection)
    .select()
    .single()
  if (error) throw error
  return data as ProductCollection
}

export async function updateCollection(id: string, updates: ProductCollectionUpdate): Promise<ProductCollection> {
  const { data, error } = await db()
    .from('product_collections')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data as ProductCollection
}

export async function deleteCollection(id: string): Promise<void> {
  const { error } = await db()
    .from('product_collections')
    .delete()
    .eq('id', id)
  if (error) throw error
}

export async function uploadCollectionImage(file: File): Promise<string> {
  const ext = file.name.split('.').pop() ?? 'jpg'
  const path = `collections/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

  const { error } = await db().storage
    .from('design-images')
    .upload(path, file, { contentType: file.type, upsert: false })
  if (error) throw new Error(`Image upload failed: ${error.message}`)

  const { data } = db().storage.from('design-images').getPublicUrl(path)
  return data.publicUrl
}
