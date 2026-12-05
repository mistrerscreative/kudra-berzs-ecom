import { create } from 'zustand'
import type { AdminUser } from '../types/Auth.types'
import {
  getSession,
  getProfile,
  signOut as authSignOut,
  adminSignOut,
  getAdminSession,
  onAdminAuthStateChange,
  touchLastActive,
  onAuthStateChange,
} from '../services/auth.service'
import { linkAnonymousOrders, ensureCustomerClient } from '../services/customer.service'
import { useRoleStore } from './useRoleStore'
import { useCustomerStore } from './useCustomerStore'
import { supabase, supabaseAdmin } from '../services/supabaseClient'

function isAdminContext() {
  return window.location.pathname.startsWith('/admin')
}

interface AuthStore {
  user: AdminUser | null
  isAdmin: boolean
  isCustomer: boolean
  isLoading: boolean
  error: string | null
  setUser: (user: AdminUser | null) => void
  setLoading: (loading: boolean) => void
  clearError: () => void
  logout: () => Promise<void>
  initialize: () => Promise<void>
}

function buildUser(profile: AdminUser): AdminUser {
  return {
    id: profile.id,
    email: profile.email,
    role: profile.role,
    name: profile.name,
    surname: profile.surname,
    phone: profile.phone,
    contract: profile.contract,
    last_active: profile.last_active,
    created_at: profile.created_at,
  }
}

async function handleCustomerLogin(userId: string, email: string, name?: string) {
  await linkAnonymousOrders(userId, email).catch((err) => console.warn('linkAnonymousOrders failed:', err))
  await ensureCustomerClient(userId, email, name ?? '').catch((err) => console.warn('ensureCustomerClient failed:', err))
  await supabase.auth.refreshSession()
  await useCustomerStore.getState().fetchCustomerData(userId)
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isAdmin: false,
  isCustomer: false,
  isLoading: true,
  error: null,

  setUser: (user) =>
    set({
      user,
      isAdmin: user !== null && user.role !== 'customer',
      isCustomer: user?.role === 'customer',
      isLoading: false,
      error: null,
    }),

  setLoading: (isLoading) => set({ isLoading }),
  clearError: () => set({ error: null }),

  logout: async () => {
    if (isAdminContext()) {
      await adminSignOut()
    } else {
      await authSignOut()
    }
    useCustomerStore.getState().reset()
    set({ user: null, isAdmin: false, isCustomer: false, isLoading: false })
  },

  initialize: async () => {
    const admin = isAdminContext()
    set({ isLoading: true })
    try {
      if (admin) {
        await supabaseAdmin.auth.refreshSession()
      } else {
        await supabase.auth.refreshSession()
      }
      const session = admin ? await getAdminSession() : await getSession()
      if (session?.user) {
        const profile = await getProfile(session.user.id)
        const user = buildUser(profile)
        const isCustomer = profile.role === 'customer'
        const isAdminUser = !isCustomer

        set({ user, isAdmin: isAdminUser, isCustomer, isLoading: false })

        if (isCustomer) {
          await handleCustomerLogin(profile.id, profile.email, profile.name)
        } else {
          useRoleStore.getState().setCurrentRole(profile.role)
          touchLastActive(session.user.id).catch((err) => console.warn('touchLastActive failed:', err))
        }
      } else {
        set({ user: null, isAdmin: false, isCustomer: false, isLoading: false })
      }
    } catch (err) {
      set({
        user: null,
        isAdmin: false,
        isCustomer: false,
        isLoading: false,
        error: err instanceof Error ? err.message : 'Authentication failed',
      })
    }

    const stateChangeHandler = async (event: string, session: { user: { id: string } } | null) => {
      if (event === 'SIGNED_OUT' || !session) {
        useCustomerStore.getState().reset()
        set({ user: null, isAdmin: false, isCustomer: false, isLoading: false })
        useRoleStore.getState().setCurrentRole('admin')
      } else if (event === 'SIGNED_IN' && session.user) {
        try {
          const profile = await getProfile(session.user.id)
          const user = buildUser(profile)
          const isCustomer = profile.role === 'customer'
          const isAdminUser = !isCustomer

          set({ user, isAdmin: isAdminUser, isCustomer, isLoading: false })

          if (isCustomer) {
            await handleCustomerLogin(profile.id, profile.email, profile.name)
          } else {
            useRoleStore.getState().setCurrentRole(profile.role)
          }
        } catch {
          // profile not ready yet — trigger will create it shortly
        }
      }
    }

    if (admin) {
      onAdminAuthStateChange(stateChangeHandler as Parameters<typeof onAdminAuthStateChange>[0])
    } else {
      onAuthStateChange(stateChangeHandler as Parameters<typeof onAuthStateChange>[0])
    }
  },
}))
