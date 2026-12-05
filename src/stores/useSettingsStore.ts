import { create } from 'zustand'
import type { PurchaseMode } from '../types/Settings.types'
import { getPurchaseMode } from '../services/settings.service'

interface SettingsStore {
  purchaseMode: PurchaseMode
  loaded: boolean
  fetchSettings: () => Promise<void>
}

export const useSettingsStore = create<SettingsStore>((set) => ({
  purchaseMode: 'inquiry',
  loaded: false,
  fetchSettings: async () => {
    try {
      const mode = await getPurchaseMode()
      set({ purchaseMode: mode, loaded: true })
    } catch {
      set({ loaded: true })
    }
  },
}))
