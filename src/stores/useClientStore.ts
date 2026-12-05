import { create } from 'zustand'
import type { Client, ClientFilters } from '../types/Client.types'
import {
  getClients,
  getClientById,
  updateClient as updateClientService,
  deleteClient as deleteClientService,
} from '../services/clients.service'

interface ClientStore {
  clients: Client[]
  currentClient: Client | null
  filters: ClientFilters
  isLoading: boolean
  error: string | null
  setClients: (clients: Client[]) => void
  setCurrentClient: (client: Client | null) => void
  setFilters: (filters: Partial<ClientFilters>) => void
  setLoading: (loading: boolean) => void
  clearError: () => void
  fetchClients: () => Promise<void>
  fetchClientById: (id: string) => Promise<void>
  updateClient: (id: string, updates: Partial<Omit<Client, 'id' | 'created_at' | 'updated_at'>>) => Promise<Client>
  deleteClient: (id: string) => Promise<void>
}

const DEFAULT_FILTERS: ClientFilters = {
  status: 'all',
  search: '',
  sortBy: 'created_at',
  sortDir: 'desc',
}

export const useClientStore = create<ClientStore>((set) => ({
  clients: [],
  currentClient: null,
  filters: DEFAULT_FILTERS,
  isLoading: false,
  error: null,

  setClients: (clients) => set({ clients }),
  setCurrentClient: (currentClient) => set({ currentClient }),
  setFilters: (filters) => set((state) => ({ filters: { ...state.filters, ...filters } })),
  setLoading: (isLoading) => set({ isLoading }),
  clearError: () => set({ error: null }),

  fetchClients: async () => {
    set({ isLoading: true, error: null })
    try {
      const clients = await getClients()
      set({ clients, isLoading: false })
    } catch (err) {
      set({ isLoading: false, error: err instanceof Error ? err.message : 'Failed to load clients' })
    }
  },

  fetchClientById: async (id) => {
    set({ isLoading: true, error: null })
    try {
      const client = await getClientById(id)
      set({ currentClient: client, isLoading: false })
    } catch (err) {
      set({ isLoading: false, error: err instanceof Error ? err.message : 'Failed to load client' })
    }
  },

  updateClient: async (id, updates) => {
    const updated = await updateClientService(id, updates)
    set((state) => ({
      clients: state.clients.map((c) => (c.id === id ? updated : c)),
      currentClient: state.currentClient?.id === id ? updated : state.currentClient,
    }))
    return updated
  },

  deleteClient: async (id) => {
    await deleteClientService(id)
    set((state) => ({
      clients: state.clients.filter((c) => c.id !== id),
      currentClient: state.currentClient?.id === id ? null : state.currentClient,
    }))
  },
}))
