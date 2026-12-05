import { db } from './supabaseClient'
import type { Language, LanguageCreate, LanguageUpdate } from '../types/Language.types'

export async function getLanguages(): Promise<Language[]> {
  const { data, error } = await db()
    .from('languages')
    .select('*')
    .order('sort_order')
  if (error) throw error
  return data ?? []
}

export async function getActiveLanguages(): Promise<Language[]> {
  const { data, error } = await db()
    .from('languages')
    .select('*')
    .eq('is_active', true)
    .order('sort_order')
  if (error) throw error
  return data ?? []
}

export async function createLanguage(lang: LanguageCreate): Promise<Language> {
  const { data, error } = await db()
    .from('languages')
    .insert(lang)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateLanguage(id: string, updates: LanguageUpdate): Promise<Language> {
  const { data, error } = await db()
    .from('languages')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteLanguage(id: string): Promise<void> {
  const { error } = await db()
    .from('languages')
    .delete()
    .eq('id', id)
  if (error) throw error
}
