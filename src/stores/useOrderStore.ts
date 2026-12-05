import { create } from 'zustand'
import type { Order, OrderFilters, OrderStatus } from '../types/Order.types'
import {
  getOrders,
  getOrderById,
  updateOrderStatus as updateStatusService,
  updateOrderPricing as updatePricingService,
  updateOrderDetails as updateDetailsService,
  deleteOrder as deleteOrderService,
  type OrderWithClient,
} from '../services/orders.service'

interface OrderStore {
  orders: OrderWithClient[]
  currentOrder: Order | null
  filters: OrderFilters
  isLoading: boolean
  error: string | null
  setOrders: (orders: OrderWithClient[]) => void
  setCurrentOrder: (order: Order | null) => void
  setFilters: (filters: Partial<OrderFilters>) => void
  setLoading: (loading: boolean) => void
  clearError: () => void
  fetchOrders: () => Promise<void>
  fetchOrderById: (id: string) => Promise<void>
  updateStatus: (id: string, status: OrderStatus, changedBy?: string, note?: string) => Promise<void>
  updatePricing: (id: string, quotedPrice: number | null, deliveryPrice: number | null, vatPercent: number) => Promise<void>
  updateDetails: (id: string, updates: Partial<Pick<Order, 'wood' | 'style' | 'color' | 'hardware' | 'decoration' | 'special_requests'>>) => Promise<void>
  deleteOrder: (id: string) => Promise<void>
}

const DEFAULT_FILTERS: OrderFilters = {
  status: 'all',
  search: '',
  sortBy: 'created_at',
  sortDir: 'desc',
}

export const useOrderStore = create<OrderStore>((set) => ({
  orders: [],
  currentOrder: null,
  filters: DEFAULT_FILTERS,
  isLoading: false,
  error: null,

  setOrders: (orders) => set({ orders }),
  setCurrentOrder: (currentOrder) => set({ currentOrder }),
  setFilters: (filters) => set((state) => ({ filters: { ...state.filters, ...filters } })),
  setLoading: (isLoading) => set({ isLoading }),
  clearError: () => set({ error: null }),

  fetchOrders: async () => {
    set({ isLoading: true, error: null })
    try {
      const orders = await getOrders()
      set({ orders, isLoading: false })
    } catch (err) {
      set({ isLoading: false, error: err instanceof Error ? err.message : 'Failed to load orders' })
    }
  },

  fetchOrderById: async (id) => {
    set({ isLoading: true, error: null })
    try {
      const order = await getOrderById(id)
      set({ currentOrder: order, isLoading: false })
    } catch (err) {
      set({ isLoading: false, error: err instanceof Error ? err.message : 'Failed to load order' })
    }
  },

  updateStatus: async (id, status, changedBy, note) => {
    const updated = await updateStatusService(id, status, changedBy, note)
    set((state) => ({
      orders: state.orders.map((o) => (o.id === id ? { ...o, ...updated } : o)),
      currentOrder: state.currentOrder?.id === id ? updated : state.currentOrder,
    }))
  },

  updatePricing: async (id, quotedPrice, deliveryPrice, vatPercent) => {
    const updated = await updatePricingService(id, quotedPrice, deliveryPrice, vatPercent)
    set((state) => ({
      orders: state.orders.map((o) => (o.id === id ? { ...o, ...updated } : o)),
      currentOrder: state.currentOrder?.id === id ? updated : state.currentOrder,
    }))
  },

  updateDetails: async (id, updates) => {
    const updated = await updateDetailsService(id, updates)
    set((state) => ({
      orders: state.orders.map((o) => (o.id === id ? { ...o, ...updated } : o)),
      currentOrder: state.currentOrder?.id === id ? updated : state.currentOrder,
    }))
  },

  deleteOrder: async (id) => {
    await deleteOrderService(id)
    set((state) => ({
      orders: state.orders.filter((o) => o.id !== id),
      currentOrder: state.currentOrder?.id === id ? null : state.currentOrder,
    }))
  },
}))
