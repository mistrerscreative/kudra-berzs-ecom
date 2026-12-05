export type ClientStatus = 'lead' | 'client' | 'inactive'
export type ContactMethod = 'phone' | 'email' | 'messenger'
export type ClientSource = 'google' | 'instagram' | 'referral' | 'other'

export interface Client {
  id: string
  full_name: string
  phone: string
  email: string
  city: string
  country: string
  street: string
  postal_code: string
  user_id: string | null
  preferred_contact: ContactMethod
  source: ClientSource
  status: ClientStatus
  notes: string | null
  created_at: string
  updated_at: string
}

export interface ClientFilters {
  status: ClientStatus | 'all'
  search: string
  sortBy: 'created_at' | 'full_name'
  sortDir: 'asc' | 'desc'
}
