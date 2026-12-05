import { create } from 'zustand'
import type { CartItem } from '../types/Cart.types'
import * as cartService from '../services/cart.service'

const STORAGE_KEY = 'sundun-cart'

function loadLocal(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as CartItem[]) : []
  } catch {
    return []
  }
}

function saveLocal(items: CartItem[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

interface CartStore {
  items: CartItem[]
  clientId: string | null

  setClientId: (id: string | null) => void
  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  syncFromDB: (clientId: string) => Promise<void>
  itemCount: () => number
  subtotal: () => number
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: loadLocal(),
  clientId: null,

  setClientId: (id) => set({ clientId: id }),

  addItem: (item, quantity = 1) => {
    const { items, clientId } = get()
    const existing = items.find((i) => i.productId === item.productId)
    let next: CartItem[]
    if (existing) {
      next = items.map((i) =>
        i.productId === item.productId ? { ...i, quantity: i.quantity + quantity } : i
      )
    } else {
      next = [...items, { ...item, quantity }]
    }
    set({ items: next })
    saveLocal(next)
    if (clientId) {
      const updated = next.find((i) => i.productId === item.productId)
      if (updated) cartService.upsertCartItem(clientId, item.productId, updated.quantity).catch(console.error)
    }
  },

  removeItem: (productId) => {
    const { items, clientId } = get()
    const next = items.filter((i) => i.productId !== productId)
    set({ items: next })
    saveLocal(next)
    if (clientId) cartService.removeCartItem(clientId, productId).catch(console.error)
  },

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(productId)
      return
    }
    const { items, clientId } = get()
    const next = items.map((i) => (i.productId === productId ? { ...i, quantity } : i))
    set({ items: next })
    saveLocal(next)
    if (clientId) cartService.upsertCartItem(clientId, productId, quantity).catch(console.error)
  },

  clearCart: () => {
    const { clientId } = get()
    set({ items: [] })
    saveLocal([])
    if (clientId) cartService.clearCart(clientId).catch(console.error)
  },

  syncFromDB: async (clientId: string) => {
    // Merge localStorage cart into DB, then load from DB
    const localItems = get().items
    const dbItems = await cartService.getCartItems(clientId)

    // Upload local items that aren't in DB
    const dbProductIds = new Set(dbItems.map((d) => d.product_id))
    for (const local of localItems) {
      if (!dbProductIds.has(local.productId)) {
        await cartService.upsertCartItem(clientId, local.productId, local.quantity)
      }
    }

    // Reload from DB (source of truth)
    const fresh = await cartService.getCartItems(clientId)
    // We only have product_id + quantity from DB — keep local enrichment data
    const localMap = new Map(localItems.map((i) => [i.productId, i]))
    const merged: CartItem[] = fresh.map((dbItem) => {
      const local = localMap.get(dbItem.product_id)
      return {
        productId: dbItem.product_id,
        slug: local?.slug ?? '',
        name: local?.name ?? '',
        image: local?.image ?? null,
        price: local?.price ?? 0,
        quantity: dbItem.quantity,
      }
    })
    set({ items: merged, clientId })
    saveLocal(merged)
  },

  itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
  subtotal: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
}))
