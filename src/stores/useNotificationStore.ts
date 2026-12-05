import { create } from 'zustand'
import { getNotificationCounts, type NotificationCounts } from '../services/notifications.service'

interface NotificationState {
  counts: NotificationCounts
  isLoaded: boolean
  fetchCounts: () => Promise<void>
}

export const useNotificationStore = create<NotificationState>((set) => ({
  counts: { orders: 0, purchases: 0, viewings: 0, invoices: 0 },
  isLoaded: false,
  fetchCounts: async () => {
    try {
      const counts = await getNotificationCounts()
      set({ counts, isLoaded: true })
    } catch (err) {
      console.warn('Failed to fetch notification counts:', err instanceof Error ? err.message : err)
    }
  },
}))
