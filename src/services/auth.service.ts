import { supabase, supabaseAdmin, db } from './supabaseClient'
import { ensureCustomerClient } from './customer.service'
import type { RoleName } from '../types/Roles.types'

export interface Profile {
  id: string
  name: string
  surname: string
  email: string
  phone: string
  contract: string
  role: RoleName
  last_active: string | null
  created_at: string
}

export async function signUp(email: string, password: string, name: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name } },
  })
  if (error) throw error
  // Profile row is auto-created by the DB trigger (fn_create_profile)
  // Update name immediately if user confirmed (no email verification)
  if (data.user) {
    await supabase
      .from('profiles')
      .update({ name })
      .eq('id', data.user.id)
    // Ensure a client record exists immediately so the registrant is visible in Admin -> Clients
    await ensureCustomerClient(data.user.id, email.trim(), name.trim()).catch((err) =>
      console.warn('ensureCustomerClient on signUp failed:', err),
    )
  }
  return data
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  // Refresh session so JWT picks up latest role from raw_app_meta_data
  await supabase.auth.refreshSession()
  return data
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function getSession() {
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  return data.session
}

export function onAuthStateChange(callback: Parameters<typeof supabase.auth.onAuthStateChange>[0]) {
  return supabase.auth.onAuthStateChange(callback)
}

export async function getProfile(userId: string): Promise<Profile> {
  const { data, error } = await db()
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  if (error) throw error
  return data as Profile
}

export async function updateProfile(userId: string, updates: Partial<Pick<Profile, 'name' | 'surname' | 'phone' | 'contract'>>) {
  const { data, error } = await db()
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()
  if (error) throw error
  return data as Profile
}

export async function updatePassword(newPassword: string) {
  const { error } = await db().auth.updateUser({ password: newPassword })
  if (error) throw error
}

export async function touchLastActive(userId: string) {
  await db()
    .from('profiles')
    .update({ last_active: new Date().toISOString() })
    .eq('id', userId)
}

// ── Admin-specific auth (uses supabaseAdmin with separate storage key) ──

export async function adminSignIn(email: string, password: string) {
  const { data, error } = await supabaseAdmin.auth.signInWithPassword({ email, password })
  if (error) throw error
  await supabaseAdmin.auth.refreshSession()
  return data
}

export async function adminSignOut() {
  const { error } = await supabaseAdmin.auth.signOut()
  if (error) throw error
}

export async function getAdminSession() {
  const { data, error } = await supabaseAdmin.auth.getSession()
  if (error) throw error
  return data.session
}

export function onAdminAuthStateChange(callback: Parameters<typeof supabaseAdmin.auth.onAuthStateChange>[0]) {
  return supabaseAdmin.auth.onAuthStateChange(callback)
}
