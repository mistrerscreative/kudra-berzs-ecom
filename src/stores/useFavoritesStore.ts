import { create } from 'zustand'
import * as favService from '../services/favorites.service'

const STORAGE_KEY = 'sundun-favorites'

function loadLocal(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}

function saveLocal(ids: string[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
}

interface FavoritesStore {
  favoriteIds: string[]
  clientId: string | null

  setClientId: (id: string | null) => void
  toggle: (productId: string) => void
  isFavorite: (productId: string) => boolean
  syncFromDB: (clientId: string) => Promise<void>
}

export const useFavoritesStore = create<FavoritesStore>((set, get) => ({
  favoriteIds: loadLocal(),
  clientId: null,

  setClientId: (id) => set({ clientId: id }),

  toggle: (productId) => {
    const { favoriteIds, clientId } = get()
    const isFav = favoriteIds.includes(productId)
    const next = isFav ? favoriteIds.filter((id) => id !== productId) : [...favoriteIds, productId]
    set({ favoriteIds: next })
    saveLocal(next)
    if (clientId) {
      if (isFav) {
        favService.removeFavorite(clientId, productId).catch(console.error)
      } else {
        favService.addFavorite(clientId, productId).catch(console.error)
      }
    }
  },

  isFavorite: (productId) => get().favoriteIds.includes(productId),

  syncFromDB: async (clientId: string) => {
    const localIds = get().favoriteIds
    const dbFavs = await favService.getFavorites(clientId)
    const dbIds = new Set(dbFavs.map((f) => f.product_id))

    // Upload local favorites not in DB
    for (const id of localIds) {
      if (!dbIds.has(id)) {
        await favService.addFavorite(clientId, id)
      }
    }

    // Merge: union of local + DB
    const merged = [...new Set([...localIds, ...Array.from(dbIds)])]
    set({ favoriteIds: merged, clientId })
    saveLocal(merged)
  },
}))
