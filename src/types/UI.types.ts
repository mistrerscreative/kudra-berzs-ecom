export type ToastType = 'success' | 'error' | 'info' | 'warning'

export interface Toast {
  id: string
  message: string
  type: ToastType
}

export interface UIState {
  sidebarOpen: boolean
  activeModal: string | null
  toasts: Toast[]
}
