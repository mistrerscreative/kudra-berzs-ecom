import { db } from './supabaseClient'
import type { DesignCollection, DesignImage } from '../types/DesignLibrary.types'
import {
  WOOD_OPTIONS,
  PROCESSING_OPTIONS,
  EXTERIOR_FINISH_OPTIONS,
} from '../types/Builder.types'

// ── Collections ──

export async function getCollections(): Promise<DesignCollection[]> {
  const { data, error } = await db()
    .from('design_collections')
    .select('*, images:design_images(*), client:clients(full_name, email)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as DesignCollection[]
}

export async function getCollectionsByClientId(clientId: string): Promise<DesignCollection[]> {
  const { data, error } = await db()
    .from('design_collections')
    .select('*, images:design_images(*)')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as DesignCollection[]
}

export async function getPublicCollections(): Promise<DesignCollection[]> {
  const { data, error } = await db()
    .from('design_collections')
    .select('*, images:design_images(*), client:clients(full_name, email)')
    .eq('is_public', true)
    .in('status', ['active', 'featured'])
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as DesignCollection[]
}

export async function getCollectionById(id: string): Promise<DesignCollection> {
  const { data, error } = await db()
    .from('design_collections')
    .select('*, images:design_images(*), client:clients(full_name, email)')
    .eq('id', id)
    .single()
  if (error) throw error
  return data as DesignCollection
}

export async function createCollection(
  collection: Omit<DesignCollection, 'id' | 'library_key' | 'created_at' | 'updated_at' | 'images' | 'client'>,
): Promise<DesignCollection> {
  const { data, error } = await db()
    .from('design_collections')
    .insert(collection)
    .select('*, images:design_images(*)')
    .single()
  if (error) throw error
  return data as DesignCollection
}

export async function updateCollection(
  id: string,
  updates: Partial<Pick<DesignCollection, 'name' | 'story' | 'status' | 'is_public' | 'cover_image_index' | 'sort_order'>>,
): Promise<DesignCollection> {
  const { data, error } = await db()
    .from('design_collections')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('*, images:design_images(*), client:clients(full_name, email)')
    .single()
  if (error) throw error
  return data as DesignCollection
}

export async function deleteCollection(id: string): Promise<void> {
  const { error } = await db()
    .from('design_collections')
    .delete()
    .eq('id', id)
  if (error) throw error
}

// ── Images ──

export async function addImageToCollection(
  collectionId: string,
  imageUrl: string,
  fileName: string,
  sortOrder: number = 0,
): Promise<DesignImage> {
  const { data, error } = await db()
    .from('design_images')
    .insert({ collection_id: collectionId, image_url: imageUrl, file_name: fileName, sort_order: sortOrder })
    .select()
    .single()
  if (error) throw error
  return data as DesignImage
}

export async function removeImageFromCollection(imageId: string): Promise<void> {
  const { error } = await db()
    .from('design_images')
    .delete()
    .eq('id', imageId)
  if (error) throw error
}

export async function reorderImages(collectionId: string, imageIds: string[]): Promise<void> {
  const updates = imageIds.map((id, i) =>
    db().from('design_images').update({ sort_order: i }).eq('id', id).eq('collection_id', collectionId),
  )
  const results = await Promise.all(updates)
  const firstError = results.find((r) => r.error)
  if (firstError?.error) throw firstError.error
}

// ── Name generation ──

export function generateCollectionName(selections: Record<string, string | null> | null, freeDescription?: string): string {
  if (selections) {
    const parts: string[] = []
    const wood = WOOD_OPTIONS.find((o: { value: string }) => o.value === selections.wood)?.label
    const processing = PROCESSING_OPTIONS.find((o: { value: string }) => o.value === selections.processing)?.label
    const exterior = EXTERIOR_FINISH_OPTIONS.find((o: { value: string }) => o.value === selections.exteriorFinish)?.label
    if (wood) parts.push(wood)
    if (processing) parts.push(processing)
    if (exterior) parts.push(exterior)
    if (parts.length > 0) return parts.slice(0, 3).join(' ')
  }
  if (freeDescription) {
    const words = freeDescription.trim().split(/\s+/).filter((w) => w.length > 2)
    return words.slice(0, 3).map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ') || 'Free Design'
  }
  return 'Untitled Collection'
}

// ── Save generation to library immediately after AI generation ──

import { findOrCreateClient } from './clients.service'
import { uploadDesignImage } from './aiGeneration.service'

export async function saveGenerationToLibrary(
  contact: { name: string; email: string; phone: string; country: string },
  images: string[],
  meta?: { selections?: Record<string, string | null>; freeDescription?: string; prompt?: string },
): Promise<void> {
  if (images.length === 0) return
  try {
    const client = await findOrCreateClient(contact)
    const collectionName = generateCollectionName(
      meta?.selections ?? null,
      meta?.freeDescription,
    )
    const collection = await createCollection({
      client_id: client.id,
      name: collectionName,
      story: null,
      status: 'active',
      is_public: false,
      cover_image_index: 0,
      prompt_used: meta?.prompt ?? null,
      selections: meta?.selections ?? null,
      sort_order: 0,
    })
    console.log('[Library] Collection created:', collection.id, collectionName)
    console.log('[Library] Uploading', images.length, 'images sequentially')
    const ts = Date.now()
    let succeeded = 0
    for (let idx = 0; idx < images.length; idx++) {
      try {
        console.log(`[Library] Uploading image ${idx + 1}/${images.length}...`)
        const url = await uploadDesignImage(images[idx], `lib-${ts}-${idx}`)
        console.log(`[Library] Image ${idx + 1} uploaded:`, url)
        await addImageToCollection(collection.id, url, `${collectionName} ${idx + 1}`, idx)
        console.log(`[Library] Image ${idx + 1} saved to collection`)
        succeeded++
      } catch (imgErr) {
        console.error(`[Library] Image ${idx + 1} failed:`, imgErr)
      }
    }
    console.log(`[Library] Done: ${succeeded}/${images.length} images saved`)
  } catch (err) {
    console.error('Library save failed:', err)
    // Don't re-throw — images are already displayed, library save is best-effort
  }
}
