import { db } from './supabaseClient'
import type { PageRecord, PageRecordCreate, PageRecordUpdate } from '../types/Page.types'

export async function getPages(): Promise<PageRecord[]> {
  const { data, error } = await db()
    .from('pages')
    .select('*')
    .order('sort_order')
  if (error) throw error
  return data ?? []
}

export async function getPublishedPages(): Promise<PageRecord[]> {
  const { data, error } = await db()
    .from('pages')
    .select('*')
    .eq('is_published', true)
    .order('sort_order')
  if (error) throw error
  return data ?? []
}

export async function getPageBySlug(slug: string): Promise<PageRecord | null> {
  const { data, error } = await db()
    .from('pages')
    .select('*')
    .eq('slug', slug)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function createPage(page: PageRecordCreate): Promise<PageRecord> {
  const { data, error } = await db()
    .from('pages')
    .insert(page)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updatePage(id: string, updates: PageRecordUpdate): Promise<PageRecord> {
  const { data, error } = await db()
    .from('pages')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deletePage(id: string): Promise<void> {
  const { error } = await db()
    .from('pages')
    .delete()
    .eq('id', id)
  if (error) throw error
}
