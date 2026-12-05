import { create } from 'zustand'
import type { Client } from '../types/Client.types'
import type { CustomerOrder, AccountModalTab, DeliveryAddress, CustomerProfileUpdate } from '../types/Customer.types'
import type { OrderStatusHistoryEntry } from '../types/Order.types'
import {
  getCustomerClients,
  getCustomerOrders,
  getCustomerOrderStatusHistory,
  updateCustomerProfile as updateProfileService,
  updateDeliveryAddress as updateDeliveryService,
} from '../services/customer.service'

interface CustomerStore {
  client: Client | null
  orders: CustomerOrder[]
  statusHistory: OrderStatusHistoryEntry[]
  isLoading: boolean
  error: string | null
  activeTab: AccountModalTab

  setActiveTab: (tab: AccountModalTab) => void
  clearError: () => void
  fetchCustomerData: (userId: string) => Promise<void>
  updateProfile: (updates: CustomerProfileUpdate) => Promise<void>
  updateDelivery: (address: DeliveryAddress) => Promise<void>
  reset: () => void
}

export const useCustomerStore = create<CustomerStore>((set, get) => ({
  client: null,
  orders: [],
  statusHistory: [],
  isLoading: false,
  error: null,
  activeTab: 'profile',

  setActiveTab: (tab) => set({ activeTab: tab }),
  clearError: () => set({ error: null }),

  fetchCustomerData: async (userId) => {
    set({ isLoading: true, error: null })
    try {
      const clients = await getCustomerClients(userId)
      const primaryClient = clients[0] ?? null

      const clientIds = clients.map((c) => c.id)
      const orders = await getCustomerOrders(clientIds)

      const orderIds = orders.map((o) => o.id)
      const statusHistory = await getCustomerOrderStatusHistory(orderIds)

      set({ client: primaryClient, orders, statusHistory, isLoading: false })
    } catch (err) {
      set({ isLoading: false, error: err instanceof Error ? err.message : 'Failed to load account data' })
    }
  },

  updateProfile: async (updates) => {
    const { client } = get()
    if (!client) return

    await updateProfileService(client.id, updates)
    set({
      client: {
        ...client,
        full_name: updates.full_name,
        email: updates.email,
        phone: updates.phone,
      },
    })
  },

  updateDelivery: async (address) => {
    const { client } = get()
    if (!client) return

    await updateDeliveryService(client.id, address)
    set({
      client: {
        ...client,
        street: address.street,
        city: address.city,
        postal_code: address.postal_code,
        country: address.country,
      },
    })
  },

  reset: () =>
    set({
      client: null,
      orders: [],
      statusHistory: [],
      isLoading: false,
      activeTab: 'profile',
    }),
}))
