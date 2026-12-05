import { db } from './supabaseClient'
import type { PrivateViewing } from '../types/PrivateViewing.types'

export async function getPrivateViewings(): Promise<PrivateViewing[]> {
  const { data, error } = await db()
    .from('private_viewings')
    .select('*')
    .order('preferred_date', { ascending: true })
  if (error) throw error
  return data as PrivateViewing[]
}

export async function getPrivateViewingById(id: string): Promise<PrivateViewing> {
  const { data, error } = await db()
    .from('private_viewings')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw error
  return data as PrivateViewing
}

export async function createPrivateViewing(
  viewing: Pick<PrivateViewing, 'full_name' | 'email' | 'phone' | 'guest_count' | 'preferred_date' | 'message' | 'product_slug'>
): Promise<PrivateViewing> {
  const { data, error } = await db()
    .from('private_viewings')
    .insert(viewing)
    .select()
    .single()
  if (error) throw error
  return data as PrivateViewing
}

export async function updatePrivateViewing(
  id: string,
  updates: Partial<Pick<PrivateViewing, 'status' | 'admin_notes' | 'preferred_date' | 'guest_count'>>
): Promise<PrivateViewing> {
  const { data, error } = await db()
    .from('private_viewings')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data as PrivateViewing
}

export async function deletePrivateViewing(id: string): Promise<void> {
  const { error } = await db()
    .from('private_viewings')
    .delete()
    .eq('id', id)
  if (error) throw error
}

export async function getBookedDates(): Promise<string[]> {
  const { data, error } = await db()
    .from('private_viewings')
    .select('preferred_date')
    .in('status', ['pending', 'confirmed'])
  if (error) throw error
  return (data as { preferred_date: string }[]).map((d) => d.preferred_date)
}
