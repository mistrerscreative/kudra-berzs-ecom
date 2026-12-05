import { create } from 'zustand'
import type { Product, ProductCreate, ProductUpdate, ProductFilters } from '../types/Product.types'
import {
  getProducts,
  createProduct as createService,
  updateProduct as updateService,
  deleteProduct as deleteService,
} from '../services/products.service'

interface ProductStore {
  products: Product[]
  filters: ProductFilters
  isLoading: boolean
  error: string | null
  setFilters: (filters: Partial<ProductFilters>) => void
  resetFilters: () => void
  clearError: () => void
  fetchProducts: () => Promise<void>
  createProduct: (product: ProductCreate) => Promise<Product>
  updateProduct: (id: string, updates: ProductUpdate) => Promise<Product>
  deleteProduct: (id: string) => Promise<void>
}

const DEFAULT_FILTERS: ProductFilters = {
  search: '',
  collection: '',
  material: '',
  color: '',
  stock_status: '',
  status: 'all',
  sortBy: 'sort_order',
  sortDir: 'asc',
}

export const useProductStore = create<ProductStore>((set) => ({
  products: [],
  filters: DEFAULT_FILTERS,
  isLoading: false,
  error: null,

  setFilters: (filters) => set((s) => ({ filters: { ...s.filters, ...filters } })),
  resetFilters: () => set({ filters: DEFAULT_FILTERS }),
  clearError: () => set({ error: null }),

  fetchProducts: async () => {
    set({ isLoading: true, error: null })
    try {
      const products = await getProducts()
      set({ products, isLoading: false })
    } catch (err) {
      set({ isLoading: false, error: err instanceof Error ? err.message : 'Failed to load products' })
    }
  },

  createProduct: async (product) => {
    const created = await createService(product)
    set((s) => ({ products: [...s.products, created] }))
    return created
  },

  updateProduct: async (id, updates) => {
    const updated = await updateService(id, updates)
    set((s) => ({
      products: s.products.map((p) => (p.id === id ? updated : p)),
    }))
    return updated
  },

  deleteProduct: async (id) => {
    await deleteService(id)
    set((s) => ({ products: s.products.filter((p) => p.id !== id) }))
  },
}))
