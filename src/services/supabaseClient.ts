import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are required.')
}

/** Public-side Supabase client (customer auth + public reads) */
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { storageKey: 'sb-public-auth' },
})

/** Admin-side Supabase client (admin auth + admin operations) */
export const supabaseAdmin = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { storageKey: 'sb-admin-auth' },
})

/** Route-aware client selector — returns the correct client based on current path */
export function db() {
  return window.location.pathname.startsWith('/admin') ? supabaseAdmin : supabase
}
