import { create } from 'zustand'
import type { Purchase, PurchaseFilters } from '../types/Purchase.types'
import {
  getPurchases,
  updatePurchase as updateService,
  deletePurchase as deleteService,
} from '../services/purchases.service'

interface PurchaseStore {
  purchases: Purchase[]
  filters: PurchaseFilters
  isLoading: boolean
  error: string | null
  setFilters: (filters: Partial<PurchaseFilters>) => void
  clearError: () => void
  fetchPurchases: () => Promise<void>
  updatePurchase: (id: string, updates: Partial<Pick<Purchase, 'status' | 'admin_notes'>>) => Promise<Purchase>
  deletePurchase: (id: string) => Promise<void>
}

const DEFAULT_FILTERS: PurchaseFilters = {
  status: 'all',
  search: '',
  sortBy: 'created_at',
  sortDir: 'desc',
}

export const usePurchaseStore = create<PurchaseStore>((set) => ({
  purchases: [],
  filters: DEFAULT_FILTERS,
  isLoading: false,
  error: null,

  setFilters: (filters) => set((s) => ({ filters: { ...s.filters, ...filters } })),
  clearError: () => set({ error: null }),

  fetchPurchases: async () => {
    set({ isLoading: true, error: null })
    try {
      const purchases = await getPurchases()
      set({ purchases, isLoading: false })
    } catch (err) {
      set({ isLoading: false, error: err instanceof Error ? err.message : 'Failed to load purchases' })
    }
  },

  updatePurchase: async (id, updates) => {
    const updated = await updateService(id, updates)
    set((s) => ({
      purchases: s.purchases.map((p) => (p.id === id ? updated : p)),
    }))
    return updated
  },

  deletePurchase: async (id) => {
    await deleteService(id)
    set((s) => ({ purchases: s.purchases.filter((p) => p.id !== id) }))
  },
}))
