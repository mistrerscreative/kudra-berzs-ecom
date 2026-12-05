import { create } from 'zustand'
import {
  type RoleName,
  type ColumnKey,
  type ActionKey,
  type PageKey,
  ROLE_PERMISSIONS,
} from '../types/Roles.types'

interface RoleStore {
  currentRole: RoleName
  setCurrentRole: (role: RoleName) => void
  can: (action: ActionKey) => boolean
  canSee: (column: ColumnKey) => boolean
  canVisit: (page: PageKey) => boolean
}

export const useRoleStore = create<RoleStore>((set, get) => ({
  currentRole: 'admin',

  setCurrentRole: (role) => set({ currentRole: role }),

  can: (action) => {
    const perms = ROLE_PERMISSIONS[get().currentRole]
    return !perms.hiddenActions.includes(action)
  },

  canSee: (column) => {
    const perms = ROLE_PERMISSIONS[get().currentRole]
    return !perms.hiddenColumns.includes(column)
  },

  canVisit: (page) => {
    const perms = ROLE_PERMISSIONS[get().currentRole]
    return perms.pages.includes(page)
  },
}))
