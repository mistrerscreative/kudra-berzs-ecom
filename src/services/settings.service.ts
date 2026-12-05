import { db } from './supabaseClient'
import type { PurchaseMode } from '../types/Settings.types'

export async function getSetting<T = unknown>(key: string): Promise<T | null> {
  const { data, error } = await db()
    .from('app_settings')
    .select('value')
    .eq('key', key)
    .maybeSingle()
  if (error) throw error
  if (!data) return null
  return data.value as T
}

export async function updateSetting(key: string, value: unknown): Promise<void> {
  const { error } = await db()
    .from('app_settings')
    .update({ value, updated_at: new Date().toISOString() })
    .eq('key', key)
  if (error) throw error
}

export async function getPurchaseMode(): Promise<PurchaseMode> {
  const mode = await getSetting<PurchaseMode>('purchase_mode')
  return mode ?? 'inquiry'
}

export async function setPurchaseMode(mode: PurchaseMode): Promise<void> {
  await updateSetting('purchase_mode', mode)
}
