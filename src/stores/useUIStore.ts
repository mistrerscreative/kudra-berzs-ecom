import { create } from 'zustand'
import type { Toast, ToastType } from '../types/UI.types'

interface UIStore {
  sidebarOpen: boolean
  activeModal: string | null
  toasts: Toast[]
  darkMode: boolean
  designVersion: 'v1' | 'v2'
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  openModal: (modalId: string) => void
  closeModal: () => void
  showToast: (message: string, type: ToastType) => void
  removeToast: (id: string) => void
  toggleDarkMode: () => void
  setDesignVersion: (version: 'v1' | 'v2') => void
}

export const useUIStore = create<UIStore>((set) => ({
  sidebarOpen: window.innerWidth >= 768,
  activeModal: null,
  toasts: [],
  darkMode: false,
  designVersion: 'v1',
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  toggleDarkMode: () => set((state) => {
    const next = !state.darkMode
    document.documentElement.classList.toggle('dark', next)
    return { darkMode: next }
  }),
  openModal: (activeModal) => set({ activeModal }),
  closeModal: () => set({ activeModal: null }),
  showToast: (message, type) => {
    const id = crypto.randomUUID()
    set((state) => ({ toasts: [...state.toasts, { id, message, type }] }))
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }))
    }, 4000)
  },
  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
  setDesignVersion: (designVersion) => set({ designVersion }),
}))
