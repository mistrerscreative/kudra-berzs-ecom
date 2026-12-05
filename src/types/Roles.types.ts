export type RoleName = 'admin' | 'master' | 'warehouse' | 'customer'

export type PageKey = 'orders' | 'clients' | 'inventory' | 'roles' | 'invoices' | 'viewings' | 'items' | 'purchases'

// Per-page action grants
export type PageAction = 'read' | 'edit' | 'delete' | 'add'

// Columns that can be shown/hidden per page
export type ColumnKey =
  | 'orders.client'
  | 'orders.price'
  | 'orders.actions'
  | 'inventory.price_per_unit'
  | 'inventory.total'
  | 'inventory.supplier'

// Legacy action keys (kept for sidebar/page wiring)
export type ActionKey =
  | 'orders.activity_log'
  | 'inventory.add'

export interface PagePermission {
  granted: boolean
  allowedActions: PageAction[]
  hiddenColumns: ColumnKey[]
}

export interface RolePermission {
  // legacy flat structure — kept for existing page wiring
  pages: PageKey[]
  hiddenColumns: ColumnKey[]
  hiddenActions: ActionKey[]
  // per-page detail config
  pagePermissions: Partial<Record<PageKey, PagePermission>>
}

// Columns that belong to each page (for UI rendering)
export const PAGE_COLUMNS: Partial<Record<PageKey, ColumnKey[]>> = {
  orders: ['orders.client', 'orders.price', 'orders.actions'],
  inventory: ['inventory.supplier', 'inventory.price_per_unit', 'inventory.total'],
}

// Actions available per page
export const PAGE_ACTIONS: Partial<Record<PageKey, PageAction[]>> = {
  orders: ['read', 'edit', 'delete'],
  clients: ['read', 'edit', 'delete', 'add'],
  inventory: ['read', 'edit', 'delete', 'add'],
  roles: ['read', 'edit', 'delete', 'add'],
  invoices: ['read', 'edit', 'delete', 'add'],
  viewings: ['read', 'edit', 'delete'],
  items: ['read'],
  purchases: ['read', 'edit', 'delete'],
}

export const ROLE_PERMISSIONS: Record<RoleName, RolePermission> = {
  admin: {
    pages: ['orders', 'clients', 'inventory', 'roles', 'invoices', 'viewings', 'items', 'purchases'],
    hiddenColumns: [],
    hiddenActions: [],
    pagePermissions: {
      orders: { granted: true, allowedActions: ['read', 'edit', 'delete'], hiddenColumns: [] },
      clients: { granted: true, allowedActions: ['read', 'edit', 'delete', 'add'], hiddenColumns: [] },
      inventory: { granted: true, allowedActions: ['read', 'edit', 'delete', 'add'], hiddenColumns: [] },
      roles: { granted: true, allowedActions: ['read', 'edit', 'delete', 'add'], hiddenColumns: [] },
      invoices: { granted: true, allowedActions: ['read', 'edit', 'delete', 'add'], hiddenColumns: [] },
      viewings: { granted: true, allowedActions: ['read', 'edit', 'delete'], hiddenColumns: [] },
      items: { granted: true, allowedActions: ['read'], hiddenColumns: [] },
      purchases: { granted: true, allowedActions: ['read', 'edit', 'delete'], hiddenColumns: [] },
    },
  },
  master: {
    pages: ['orders', 'inventory'],
    hiddenColumns: ['orders.client', 'orders.price', 'orders.actions', 'inventory.price_per_unit', 'inventory.total'],
    hiddenActions: ['orders.activity_log', 'inventory.add'],
    pagePermissions: {
      orders: { granted: true, allowedActions: ['read', 'edit'], hiddenColumns: ['orders.client', 'orders.price', 'orders.actions'] },
      clients: { granted: false, allowedActions: [], hiddenColumns: [] },
      inventory: { granted: true, allowedActions: ['read', 'edit'], hiddenColumns: ['inventory.price_per_unit', 'inventory.total'] },
      roles: { granted: false, allowedActions: [], hiddenColumns: [] },
      invoices: { granted: false, allowedActions: [], hiddenColumns: [] },
      viewings: { granted: false, allowedActions: [], hiddenColumns: [] },
      items: { granted: false, allowedActions: [], hiddenColumns: [] },
      purchases: { granted: false, allowedActions: [], hiddenColumns: [] },
    },
  },
  warehouse: {
    pages: ['inventory'],
    hiddenColumns: [],
    hiddenActions: ['inventory.add'],
    pagePermissions: {
      orders: { granted: false, allowedActions: [], hiddenColumns: [] },
      clients: { granted: false, allowedActions: [], hiddenColumns: [] },
      inventory: { granted: true, allowedActions: ['read'], hiddenColumns: [] },
      roles: { granted: false, allowedActions: [], hiddenColumns: [] },
      invoices: { granted: false, allowedActions: [], hiddenColumns: [] },
      viewings: { granted: false, allowedActions: [], hiddenColumns: [] },
      items: { granted: false, allowedActions: [], hiddenColumns: [] },
      purchases: { granted: false, allowedActions: [], hiddenColumns: [] },
    },
  },
  customer: {
    pages: [],
    hiddenColumns: [],
    hiddenActions: [],
    pagePermissions: {},
  },
}

export interface RoleUser {
  id: string
  name: string
  email: string
  role: RoleName
  created_at: string
  last_active: string
}

export interface RoleActivityLog {
  id: string
  changed_by: string
  target_user: string
  field: string
  from_value: string
  to_value: string
  changed_at: string
}
