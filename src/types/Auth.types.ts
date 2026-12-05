import type { RoleName } from './Roles.types'

export interface AdminUser {
  id: string
  email: string
  role: RoleName
  name: string
  surname: string
  phone: string
  contract: string
  last_active: string | null
  created_at: string
}

export interface AuthState {
  user: AdminUser | null
  isAdmin: boolean
  isLoading: boolean
}
