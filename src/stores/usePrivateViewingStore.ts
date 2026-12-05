import { create } from 'zustand'
import type { PrivateViewing, PrivateViewingFilters } from '../types/PrivateViewing.types'
import {
  getPrivateViewings,
  updatePrivateViewing as updateService,
  deletePrivateViewing as deleteService,
} from '../services/privateViewings.service'

interface PrivateViewingStore {
  viewings: PrivateViewing[]
  filters: PrivateViewingFilters
  isLoading: boolean
  error: string | null
  setFilters: (filters: Partial<PrivateViewingFilters>) => void
  clearError: () => void
  fetchViewings: () => Promise<void>
  updateViewing: (id: string, updates: Partial<Pick<PrivateViewing, 'status' | 'admin_notes' | 'preferred_date' | 'guest_count'>>) => Promise<PrivateViewing>
  deleteViewing: (id: string) => Promise<void>
}

const DEFAULT_FILTERS: PrivateViewingFilters = {
  status: 'all',
  search: '',
  sortBy: 'preferred_date',
  sortDir: 'asc',
}

export const usePrivateViewingStore = create<PrivateViewingStore>((set) => ({
  viewings: [],
  filters: DEFAULT_FILTERS,
  isLoading: false,
  error: null,

  setFilters: (filters) => set((s) => ({ filters: { ...s.filters, ...filters } })),
  clearError: () => set({ error: null }),

  fetchViewings: async () => {
    set({ isLoading: true, error: null })
    try {
      const viewings = await getPrivateViewings()
      set({ viewings, isLoading: false })
    } catch (err) {
      set({ isLoading: false, error: err instanceof Error ? err.message : 'Failed to load viewings' })
    }
  },

  updateViewing: async (id, updates) => {
    const updated = await updateService(id, updates)
    set((s) => ({
      viewings: s.viewings.map((v) => (v.id === id ? updated : v)),
    }))
    return updated
  },

  deleteViewing: async (id) => {
    await deleteService(id)
    set((s) => ({ viewings: s.viewings.filter((v) => v.id !== id) }))
  },
}))
