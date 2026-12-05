import { db } from './supabaseClient'
import type { Product, ProductCreate, ProductUpdate } from '../types/Product.types'

export async function getProducts(): Promise<Product[]> {
  const { data, error } = await db()
    .from('products')
    .select('*')
    .order('sort_order', { ascending: true })
  if (error) throw error
  return data as Product[]
}

export async function getPublishedProducts(): Promise<Product[]> {
  const { data, error } = await db()
    .from('products')
    .select('*')
    .eq('is_published', true)
    .order('sort_order', { ascending: true })
  if (error) throw error
  return data as Product[]
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const { data, error } = await db()
    .from('products')
    .select('*')
    .eq('is_published', true)
    .eq('featured', true)
    .order('sort_order', { ascending: true })
  if (error) throw error
  return data as Product[]
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const { data, error } = await db()
    .from('products')
    .select('*')
    .eq('slug', slug)
    .maybeSingle()
  if (error) throw error
  return data as Product | null
}

export async function getProductsBySlugs(slugs: string[]): Promise<Product[]> {
  if (slugs.length === 0) return []
  const { data, error } = await db()
    .from('products')
    .select('*')
    .in('slug', slugs)
    .eq('is_published', true)
  if (error) throw error
  return data as Product[]
}

export async function createProduct(product: ProductCreate): Promise<Product> {
  const { data, error } = await db()
    .from('products')
    .insert(product)
    .select()
    .single()
  if (error) throw error
  return data as Product
}

export async function updateProduct(id: string, updates: ProductUpdate): Promise<Product> {
  const { data, error } = await db()
    .from('products')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data as Product
}

export async function deleteProduct(id: string): Promise<void> {
  const { error } = await db()
    .from('products')
    .delete()
    .eq('id', id)
  if (error) throw error
}

export async function uploadProductImage(file: File): Promise<string> {
  const ext = file.name.split('.').pop() ?? 'jpg'
  const path = `items/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

  const { error } = await db().storage
    .from('design-images')
    .upload(path, file, { contentType: file.type, upsert: false })
  if (error) throw new Error(`Image upload failed: ${error.message}`)

  const { data } = db().storage.from('design-images').getPublicUrl(path)
  return data.publicUrl
}

export interface StorageFile {
  name: string
  url: string
}

// Local images from public/items-images/ folder
const LOCAL_ITEM_IMAGES = [
  'main-chest-holder.png',
  'main-chest-holder-h.png',
  'ch-navy.png',
  'ch-brown.png',
  'ch-green.png',
  'ch-red.png',
  'jp - yellow.png',
  'jp - blue.png',
  'jp - green.png',
  'jp - red.png',
]

export function listProductImages(): StorageFile[] {
  return LOCAL_ITEM_IMAGES.map((name) => ({
    name,
    url: `/items-images/${name}`,
  }))
}
