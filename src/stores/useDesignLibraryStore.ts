import { create } from 'zustand'
import type { DesignCollection, DesignLibraryFilters } from '../types/DesignLibrary.types'
import {
  getCollections,
  getCollectionById,
  updateCollection as updateCollectionService,
  deleteCollection as deleteCollectionService,
} from '../services/designLibrary.service'

interface DesignLibraryStore {
  collections: DesignCollection[]
  currentCollection: DesignCollection | null
  filters: DesignLibraryFilters
  isLoading: boolean
  error: string | null
  setFilters: (filters: Partial<DesignLibraryFilters>) => void
  clearError: () => void
  fetchCollections: () => Promise<void>
  fetchCollectionById: (id: string) => Promise<void>
  updateCollection: (id: string, updates: Parameters<typeof updateCollectionService>[1]) => Promise<DesignCollection>
  deleteCollection: (id: string) => Promise<void>
}

const DEFAULT_FILTERS: DesignLibraryFilters = {
  clientId: 'all',
  status: 'all',
  search: '',
  dateFrom: null,
  dateTo: null,
  sortBy: 'created_at',
  sortDir: 'desc',
}

export const useDesignLibraryStore = create<DesignLibraryStore>((set) => ({
  collections: [],
  currentCollection: null,
  filters: DEFAULT_FILTERS,
  isLoading: false,
  error: null,

  setFilters: (filters) => set((state) => ({ filters: { ...state.filters, ...filters } })),
  clearError: () => set({ error: null }),

  fetchCollections: async () => {
    set({ isLoading: true, error: null })
    try {
      const collections = await getCollections()
      set({ collections, isLoading: false })
    } catch (err) {
      set({ isLoading: false, error: err instanceof Error ? err.message : 'Failed to load collections' })
    }
  },

  fetchCollectionById: async (id) => {
    set({ isLoading: true, error: null })
    try {
      const collection = await getCollectionById(id)
      set({ currentCollection: collection, isLoading: false })
    } catch (err) {
      set({ isLoading: false, error: err instanceof Error ? err.message : 'Failed to load collection' })
    }
  },

  updateCollection: async (id, updates) => {
    const updated = await updateCollectionService(id, updates)
    set((state) => ({
      collections: state.collections.map((c) => (c.id === id ? updated : c)),
      currentCollection: state.currentCollection?.id === id ? updated : state.currentCollection,
    }))
    return updated
  },

  deleteCollection: async (id) => {
    await deleteCollectionService(id)
    set((state) => ({
      collections: state.collections.filter((c) => c.id !== id),
      currentCollection: state.currentCollection?.id === id ? null : state.currentCollection,
    }))
  },
}))
