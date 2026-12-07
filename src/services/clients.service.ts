import { db } from './supabaseClient'
import type { Client } from '../types/Client.types'

export async function getClients(): Promise<Client[]> {
  const { data, error } = await db()
    .from('clients')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as Client[]
}

export async function getClientById(id: string): Promise<Client> {
  const { data, error } = await db()
    .from('clients')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw error
  return data as Client
}

export async function createClient(client: Omit<Client, 'id' | 'created_at' | 'updated_at'>): Promise<Client> {
  const { data, error } = await db()
    .from('clients')
    .insert(client)
    .select()
    .single()
  if (error) throw error
  return data as Client
}

export async function updateClient(id: string, updates: Partial<Omit<Client, 'id' | 'created_at' | 'updated_at'>>): Promise<Client> {
  const { data, error } = await db()
    .from('clients')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data as Client
}

export async function findClientByEmail(email: string): Promise<Client | null> {
  const { data, error } = await db()
    .from('clients')
    .select('*')
    .eq('email', email.trim().toLowerCase())
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw error
  return data as Client | null
}

export async function findOrCreateClient(contact: {
  name: string; email: string; phone: string; country: string
}): Promise<Client> {
  const existing = await findClientByEmail(contact.email)
  if (existing) return existing
  return createClient({
    full_name: contact.name.trim(),
    phone: contact.phone.trim(),
    email: contact.email.trim().toLowerCase(),
    city: '',
    country: contact.country.trim(),
    street: '',
    postal_code: '',
    user_id: null,
    preferred_contact: 'email',
    source: 'other',
    status: 'lead',
    notes: null,
  })
}

export async function deleteClient(id: string): Promise<void> {
  // Detach any e-commerce orders referencing this client (FK has no ON DELETE SET NULL)
  await db().from('ecommerce_orders').update({ client_id: null }).eq('client_id', id)
  const { error } = await db()
    .from('clients')
    .delete()
    .eq('id', id)
  if (error) throw error
}
