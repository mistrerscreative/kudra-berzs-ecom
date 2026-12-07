import { useState, useMemo, useEffect, useCallback } from 'react'
import {
  type RoleName,
  type RoleUser,
  type RoleActivityLog,
  type PageKey,
  type PageAction,
  type PagePermission,
  type RolePermission,
  ROLE_PERMISSIONS,
  PAGE_ACTIONS,
} from '../../types/Roles.types'

// All columns per page for the editor UI (string keys, superset of ColumnKey)
type EditorCol = { key: string; label: string }
const ALL_PAGE_COLUMNS: Partial<Record<PageKey, EditorCol[]>> = {
  orders: [
    { key: 'orders.order_number', label: 'Order #' },
    { key: 'orders.client',       label: 'Client' },
    { key: 'orders.status',       label: 'Status' },
    { key: 'orders.wood',         label: 'Wood' },
    { key: 'orders.style',        label: 'Style' },
    { key: 'orders.color',        label: 'Color' },
    { key: 'orders.hardware',     label: 'Hardware' },
    { key: 'orders.decoration',   label: 'Decoration' },
    { key: 'orders.design',       label: 'Design' },
    { key: 'orders.price',        label: 'Price' },
    { key: 'orders.date',         label: 'Date' },
    { key: 'orders.actions',      label: 'Actions' },
  ],
  clients: [
    { key: 'clients.name',    label: 'Name' },
    { key: 'clients.status',  label: 'Status' },
    { key: 'clients.email',   label: 'Email' },
    { key: 'clients.phone',   label: 'Phone' },
    { key: 'clients.country', label: 'Country' },
    { key: 'clients.source',  label: 'Source' },
    { key: 'clients.orders',  label: 'Orders' },
    { key: 'clients.date',    label: 'Date' },
  ],
  inventory: [
    { key: 'inventory.item',           label: 'Item' },
    { key: 'inventory.qty',            label: 'Qty' },
    { key: 'inventory.position',       label: 'Position' },
    { key: 'inventory.weight',         label: 'Weight' },
    { key: 'inventory.length',         label: 'Length' },
    { key: 'inventory.color',          label: 'Color' },
    { key: 'inventory.form',           label: 'Form' },
    { key: 'inventory.date_added',     label: 'Date Added' },
    { key: 'inventory.supplier',       label: 'Supplier' },
    { key: 'inventory.price_per_unit', label: 'Price/unit' },
    { key: 'inventory.total',          label: 'Total' },
  ],
}
import { formatDateTime } from '../../utils/formatters'
import { getProfiles, deleteProfile, createUserWithRole, updateProfileRole, setUserPassword, logActivity, getRoleActivityLog } from '../../services/roles.service'
import { useUIStore } from '../../stores/useUIStore'
import { useAuthStore } from '../../stores/useAuthStore'

// ── Constants ─────────────────────────────────────────────────────────────────

type ActiveTab = 'roles' | 'users' | 'activity'

const ALL_PAGES: PageKey[] = ['orders', 'clients', 'inventory', 'roles', 'invoices']

const ROLE_BADGE: Record<RoleName, string> = {
  admin: 'bg-amber-100 text-amber-800 border-amber-200',
  master: 'bg-purple-100 text-purple-800 border-purple-200',
  warehouse: 'bg-blue-100 text-blue-800 border-blue-200',
  customer: 'bg-green-100 text-green-800 border-green-200',
}

const ROLE_LABEL: Record<RoleName, string> = {
  admin: 'Admin',
  master: 'Master',
  warehouse: 'Warehouse',
  customer: 'Customer',
}

const PAGE_LABEL: Record<PageKey, string> = {
  orders: 'Orders',
  clients: 'Clients',
  inventory: 'Inventory',
  invoices: 'Invoices',
  roles: 'Roles',
  viewings: 'Showroom',
  items: 'Items',
  purchases: 'Purchases',
}


const ACTION_LABEL: Record<PageAction, string> = {
  read: 'Read only',
  edit: 'Edit',
  delete: 'Delete',
  add: 'Add',
}

// ── Custom role type ──────────────────────────────────────────────────────────
// NOTE: Custom roles are stored in local component state only (no DB table).
// They will not persist across page reloads. A future migration can add a
// `custom_roles` table to Supabase to persist them.

interface CustomRole {
  id: string
  name: string
  permissions: RolePermission
  created_at: string
  isBuiltIn: false
}

type AnyRole = { id: string; name: string; permissions: RolePermission; isBuiltIn: boolean; created_at: string }

function builtInToAnyRole(key: RoleName): AnyRole {
  return {
    id: key,
    name: ROLE_LABEL[key],
    permissions: ROLE_PERMISSIONS[key],
    isBuiltIn: true,
    created_at: '2024-01-01T00:00:00Z',
  }
}

// ── Shared small components ───────────────────────────────────────────────────

function RoleBadge({ role }: { role: RoleName }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${ROLE_BADGE[role]}`}>
      {ROLE_LABEL[role]}
    </span>
  )
}

function Chip({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-600">
      {label}
    </span>
  )
}

function DeleteBtn({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-red-50 hover:text-red-600"
      title="Delete"
    >
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
      </svg>
    </button>
  )
}

// ── Toggle ────────────────────────────────────────────────────────────────────

function Toggle({ checked, onChange, disabled = false }: { checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 ${
        disabled ? 'cursor-not-allowed opacity-50' : ''
      } ${checked ? 'bg-amber-600' : 'bg-stone-300'}`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  )
}

// ── Page Permission Row ───────────────────────────────────────────────────────

interface PagePermRowProps {
  page: PageKey
  perm: PagePermission
  readOnly: boolean
  onChange: (page: PageKey, perm: PagePermission) => void
}

function PagePermRow({ page, perm, readOnly, onChange }: PagePermRowProps) {
  const [expanded, setExpanded] = useState(false)
  const availableActions = PAGE_ACTIONS[page] ?? ['read']
  const availableCols = ALL_PAGE_COLUMNS[page] ?? []

  const grantedActionCount = perm.allowedActions.length
  const totalActionCount = availableActions.length
  const hiddenCount = perm.hiddenColumns.length
  const totalColCount = availableCols.length
  const visibleColCount = totalColCount - hiddenCount

  function toggleAccess(granted: boolean) {
    if (granted) {
      onChange(page, { granted: true, allowedActions: ['read'], hiddenColumns: [] })
    } else {
      onChange(page, { granted: false, allowedActions: [], hiddenColumns: [] })
    }
  }

  function toggleAction(action: PageAction) {
    const has = perm.allowedActions.includes(action)
    const next = has
      ? perm.allowedActions.filter((a) => a !== action)
      : [...perm.allowedActions, action]
    onChange(page, { ...perm, allowedActions: next })
  }

  function toggleCol(colKey: string) {
    const hidden = (perm.hiddenColumns as string[]).includes(colKey)
    const next = hidden
      ? perm.hiddenColumns.filter((c) => c !== colKey)
      : [...perm.hiddenColumns, colKey as never]
    onChange(page, { ...perm, hiddenColumns: next })
  }

  const hasDetail = perm.granted && (availableActions.length > 1 || availableCols.length > 0)

  return (
    <div className={`rounded-xl border transition-colors ${perm.granted ? 'border-amber-200 bg-amber-50/40' : 'border-stone-200 bg-white'}`}>
      {/* Main row */}
      <div className="flex items-center gap-4 px-5 py-4">
        <Toggle checked={perm.granted} onChange={toggleAccess} disabled={readOnly} />
        <div className="flex-1">
          <p className={`text-sm font-semibold ${perm.granted ? 'text-stone-900' : 'text-stone-500'}`}>
            {PAGE_LABEL[page]}
          </p>
          <p className={`text-xs font-medium mt-0.5 ${perm.granted ? 'text-amber-600' : 'text-red-500'}`}>
            {perm.granted ? 'Access Granted' : 'Access Denied'}
          </p>
        </div>

        {perm.granted && (
          <div className="flex items-center gap-2">
            {/* Actions summary */}
            <span className="rounded-lg bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700">
              {grantedActionCount}/{totalActionCount} actions
            </span>
            {/* Columns summary */}
            {availableCols.length > 0 && (
              <span className="rounded-lg bg-stone-100 px-3 py-1 text-xs font-medium text-stone-600">
                {visibleColCount}/{totalColCount} columns
              </span>
            )}
            {/* Expand toggle */}
            {hasDetail && !readOnly && (
              <button
                type="button"
                onClick={() => setExpanded((e) => !e)}
                className="rounded-lg border border-stone-200 bg-white p-1.5 text-stone-500 transition-colors hover:bg-stone-50 hover:text-stone-800"
              >
                <svg className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                </svg>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Expanded detail */}
      {perm.granted && expanded && !readOnly && (
        <div className="border-t border-amber-100 px-5 pb-4 pt-3 space-y-4">
          {/* Actions */}
          {availableActions.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-stone-400">Actions</p>
              <div className="flex flex-wrap gap-3">
                {availableActions.map((action) => {
                  const checked = perm.allowedActions.includes(action)
                  const isRead = action === 'read'
                  return (
                    <label
                      key={action}
                      className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm transition-colors select-none ${
                        checked
                          ? 'border-amber-300 bg-amber-50 text-amber-800'
                          : 'border-stone-200 bg-white text-stone-500'
                      } ${isRead ? 'opacity-60 cursor-not-allowed' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={isRead}
                        onChange={() => !isRead && toggleAction(action)}
                        className="rounded border-stone-300 accent-amber-600"
                      />
                      {ACTION_LABEL[action]}
                    </label>
                  )
                })}
              </div>
            </div>
          )}

          {/* Columns */}
          {availableCols.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-stone-400">Visible columns</p>
              <div className="flex flex-wrap gap-3">
                {availableCols.map(({ key, label }) => {
                  const visible = !(perm.hiddenColumns as string[]).includes(key)
                  return (
                    <label
                      key={key}
                      className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm transition-colors select-none ${
                        visible
                          ? 'border-amber-300 bg-amber-50 text-amber-800'
                          : 'border-stone-200 bg-white text-stone-500'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={visible}
                        onChange={() => toggleCol(key)}
                        className="rounded border-stone-300 accent-amber-600"
                      />
                      {label}
                    </label>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Role Editor Modal ─────────────────────────────────────────────────────────

interface RoleEditorModalProps {
  initialName?: string
  initialPermissions?: RolePermission
  readOnly?: boolean
  onSave: (name: string, permissions: RolePermission) => void
  onClose: () => void
  title: string
}

function makeDefaultPermissions(): RolePermission {
  const pagePermissions: RolePermission['pagePermissions'] = {}
  for (const page of ALL_PAGES) {
    pagePermissions[page] = { granted: false, allowedActions: [], hiddenColumns: [] }
  }
  return { pages: [], hiddenColumns: [], hiddenActions: [], pagePermissions }
}

function RoleEditorModal({ initialName = '', initialPermissions, readOnly = false, onSave, onClose, title }: RoleEditorModalProps) {
  const [name, setName] = useState(initialName)
  const [permissions, setPermissions] = useState<RolePermission>(
    initialPermissions ?? makeDefaultPermissions()
  )
  const [error, setError] = useState('')

  const grantedCount = ALL_PAGES.filter((p) => permissions.pagePermissions?.[p]?.granted).length

  function handlePageChange(page: PageKey, perm: PagePermission) {
    const updatedPagePerms = { ...permissions.pagePermissions, [page]: perm }
    // Sync legacy `pages` array
    const pages = ALL_PAGES.filter((p) => updatedPagePerms[p]?.granted)
    setPermissions({ ...permissions, pagePermissions: updatedPagePerms, pages })
  }

  function grantAll() {
    const pagePermissions: RolePermission['pagePermissions'] = {}
    for (const page of ALL_PAGES) {
      const actions = PAGE_ACTIONS[page] ?? ['read']
      pagePermissions[page] = { granted: true, allowedActions: [...actions], hiddenColumns: [] }
    }
    setPermissions({ ...permissions, pagePermissions, pages: [...ALL_PAGES] })
  }

  function denyAll() {
    const pagePermissions: RolePermission['pagePermissions'] = {}
    for (const page of ALL_PAGES) {
      pagePermissions[page] = { granted: false, allowedActions: [], hiddenColumns: [] }
    }
    setPermissions({ ...permissions, pagePermissions, pages: [] })
  }

  function handleSave() {
    if (!name.trim()) { setError('Role name is required'); return }
    onSave(name.trim(), permissions)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="flex w-full max-w-xl flex-col rounded-2xl border border-stone-200 bg-white shadow-2xl max-h-[90vh] mx-auto" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-100 px-4 sm:px-6 py-4 shrink-0">
          <h2 className="text-base font-semibold text-stone-900">{title}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 px-4 sm:px-6 py-5 space-y-5">
          {/* Name */}
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-500">Role name</label>
            {readOnly ? (
              <p className="text-sm font-semibold text-stone-900">{name}</p>
            ) : (
              <input
                type="text"
                value={name}
                onChange={(e) => { setName(e.target.value); setError('') }}
                placeholder="e.g. Accountant"
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors"
              />
            )}
          </div>

          {/* Grant/Deny All */}
          {!readOnly && (
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-stone-600">
                Grant or Deny Access
                <span className="ml-2 text-xs text-stone-400">{grantedCount}/{ALL_PAGES.length} pages</span>
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={grantAll}
                  className="flex items-center gap-1.5 rounded-xl border border-emerald-400 px-3 py-1.5 text-xs font-semibold text-emerald-600 hover:bg-emerald-50 transition-colors"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5V6.75a4.5 4.5 0 1 1 9 0v3.75M3.75 21.75h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H3.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                  </svg>
                  Grant All
                </button>
                <button
                  type="button"
                  onClick={denyAll}
                  className="flex items-center gap-1.5 rounded-xl border border-red-400 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                  </svg>
                  Deny All
                </button>
              </div>
            </div>
          )}

          {/* Per-page rows */}
          <div className="space-y-2">
            {ALL_PAGES.map((page) => {
              const perm = permissions.pagePermissions?.[page] ?? { granted: false, allowedActions: [], hiddenColumns: [] }
              return (
                <PagePermRow
                  key={page}
                  page={page}
                  perm={perm}
                  readOnly={readOnly}
                  onChange={handlePageChange}
                />
              )
            })}
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>

        {/* Footer */}
        {!readOnly && (
          <div className="flex gap-2 border-t border-stone-100 px-6 py-4 shrink-0">
            <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-stone-200 bg-white py-2 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors">
              Cancel
            </button>
            <button type="button" onClick={handleSave} className="flex-1 rounded-xl bg-amber-600 py-2 text-sm font-semibold text-white hover:bg-amber-700 transition-all shadow-sm hover:shadow-md">
              Save Role
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Add User Modal ────────────────────────────────────────────────────────────

interface AddUserModalProps {
  currentUserId: string | undefined
  onAdd: () => void
  onClose: () => void
}

function AddUserModal({ currentUserId, onAdd, onClose }: AddUserModalProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<RoleName>('warehouse')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit() {
    if (!name.trim()) { setError('Name is required'); return }
    if (!email.trim() || !email.includes('@')) { setError('Valid email is required'); return }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return }
    setSubmitting(true)
    setError('')
    try {
      const newUserId = await createUserWithRole(email.trim(), password, name.trim(), role)
      if (currentUserId) {
        await logActivity(currentUserId, newUserId, 'user_created', '', role).catch(() => {})
      }
      onAdd()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create user')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
          <h2 className="text-base font-semibold text-stone-900">Add User</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="space-y-4 px-6 py-5">
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-500">Full name</label>
            <input type="text" value={name} onChange={(e) => { setName(e.target.value); setError('') }} placeholder="e.g. John Doe" className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-500">Email</label>
            <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError('') }} placeholder="name@orlum.lv" className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-500">Password</label>
            <input type="password" value={password} onChange={(e) => { setPassword(e.target.value); setError('') }} placeholder="Min 6 characters" className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-500">Role</label>
            <select value={role} onChange={(e) => setRole(e.target.value as RoleName)} className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors">
              {(['admin', 'master', 'warehouse'] as RoleName[]).map((r) => (
                <option key={r} value={r}>{ROLE_LABEL[r]}</option>
              ))}
            </select>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
        <div className="flex gap-2 border-t border-stone-100 px-6 py-4">
          <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-stone-200 bg-white py-2 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors">Cancel</button>
          <button type="button" onClick={handleSubmit} disabled={submitting} className="flex-1 rounded-xl bg-amber-600 py-2 text-sm font-semibold text-white hover:bg-amber-700 transition-all shadow-sm hover:shadow-md disabled:opacity-50">{submitting ? 'Creating…' : 'Add User'}</button>
        </div>
      </div>
    </div>
  )
}

// ── Roles Tab ─────────────────────────────────────────────────────────────────

function RolesTab() {
  const [customRoles, setCustomRoles] = useState<CustomRole[]>([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [viewRole, setViewRole] = useState<AnyRole | null>(null)
  const [editRole, setEditRole] = useState<CustomRole | null>(null)
  const currentUserId = useAuthStore((s) => s.user?.id)

  const builtIn: AnyRole[] = (['admin', 'master', 'warehouse'] as RoleName[]).map(builtInToAnyRole)
  const allRoles: AnyRole[] = [...builtIn, ...customRoles]

  function deleteCustomRole(id: string) {
    const role = customRoles.find((r) => r.id === id)
    if (window.confirm('Delete this role?')) {
      setCustomRoles((prev) => prev.filter((r) => r.id !== id))
      if (currentUserId && role) {
        logActivity(currentUserId, null, 'role_deleted', role.name, '').catch(() => {})
      }
    }
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold uppercase tracking-wide text-stone-500">{allRoles.length} roles</span>
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center rounded-xl bg-amber-600 p-2.5 text-white transition-all hover:bg-amber-700 shadow-sm hover:shadow-md"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
        </button>
      </div>

      {/* Role list */}
      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
        <table className="w-full min-w-[500px] text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50/80 text-[11px] uppercase tracking-wider text-stone-400">
              <th className="px-5 py-3 font-semibold">Role</th>
              <th className="px-5 py-3 font-semibold">Pages</th>
              <th className="px-5 py-3 font-semibold">Type</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {allRoles.map((role) => {
              const grantedPages = ALL_PAGES.filter((p) => role.permissions.pagePermissions?.[p]?.granted)
              return (
                <tr key={role.id} className="border-b border-stone-100 hover:bg-amber-50/30 transition-colors">
                  <td className="px-5 py-3 font-medium text-stone-900">{role.name}</td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap gap-1">
                      {grantedPages.length > 0
                        ? grantedPages.map((p) => <Chip key={p} label={PAGE_LABEL[p]} />)
                        : <span className="text-xs text-stone-400">No access</span>}
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${role.isBuiltIn ? 'bg-stone-100 text-stone-500' : 'bg-amber-100 text-amber-700'}`}>
                      {role.isBuiltIn ? 'Built-in' : 'Custom'}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {/* View */}
                      <button
                        type="button"
                        title="View"
                        onClick={() => setViewRole(role)}
                        className="rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                        </svg>
                      </button>
                      {/* Edit (custom only) */}
                      {!role.isBuiltIn && (
                        <button
                          type="button"
                          title="Edit"
                          onClick={() => setEditRole(role as CustomRole)}
                          className="rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125" />
                          </svg>
                        </button>
                      )}
                      {/* Delete (custom only) */}
                      {!role.isBuiltIn && (
                        <DeleteBtn onClick={() => deleteCustomRole(role.id)} />
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* View modal (read-only) */}
      {viewRole && (
        <RoleEditorModal
          title={`${viewRole.name} — Permissions`}
          initialName={viewRole.name}
          initialPermissions={viewRole.permissions}
          readOnly
          onSave={() => {}}
          onClose={() => setViewRole(null)}
        />
      )}

      {/* Add modal */}
      {showAddModal && (
        <RoleEditorModal
          title="Add Role"
          onSave={(name, perms) => {
            setCustomRoles((prev) => [...prev, { id: `cr-${Date.now()}`, name, permissions: perms, created_at: new Date().toISOString(), isBuiltIn: false }])
            if (currentUserId) {
              logActivity(currentUserId, null, 'role_created', '', name).catch(() => {})
            }
            setShowAddModal(false)
          }}
          onClose={() => setShowAddModal(false)}
        />
      )}

      {/* Edit modal */}
      {editRole && (
        <RoleEditorModal
          title={`Edit — ${editRole.name}`}
          initialName={editRole.name}
          initialPermissions={editRole.permissions}
          onSave={(name, perms) => {
            setCustomRoles((prev) => prev.map((r) => r.id === editRole.id ? { ...r, name, permissions: perms } : r))
            setEditRole(null)
          }}
          onClose={() => setEditRole(null)}
        />
      )}
    </div>
  )
}

// ── Users Tab ─────────────────────────────────────────────────────────────────

function UsersTab() {
  const [users, setUsers] = useState<RoleUser[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddUser, setShowAddUser] = useState(false)
  const [confirmDeleteUser, setConfirmDeleteUser] = useState<RoleUser | null>(null)
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null)
  const [passwordUserId, setPasswordUserId] = useState<string | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)
  const showToast = useUIStore((s) => s.showToast)
  const currentUserId = useAuthStore((s) => s.user?.id)

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true)
      const profiles = await getProfiles()
      setUsers(profiles.filter((p) => p.role !== 'customer').map((p) => ({
        id: p.id,
        name: `${p.name ?? ''} ${p.surname ?? ''}`.trim() || p.email,
        email: p.email,
        role: p.role,
        created_at: p.created_at,
        last_active: p.last_active ?? p.created_at,
      })))
    } catch {
      showToast('Failed to load users', 'error')
    } finally {
      setLoading(false)
    }
  }, [showToast])

  useEffect(() => { loadUsers() }, [loadUsers])

  async function handleConfirmDeleteUser() {
    if (!confirmDeleteUser) return
    const target = confirmDeleteUser
    setDeletingUserId(target.id)
    try {
      await deleteProfile(target.id)
      // Remove immediately from UI before non-fatal audit logging
      setUsers((prev) => prev.filter((u) => u.id !== target.id))
      setConfirmDeleteUser(null)
      if (currentUserId) {
        logActivity(currentUserId, null, 'user_deleted', target.role, `${target.name} (${target.email})`).catch(() => {})
      }
      showToast('User deleted successfully', 'success')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete user', 'error')
    } finally {
      setDeletingUserId(null)
    }
  }

  async function handleRoleChange(userId: string, oldRole: RoleName, newRole: RoleName) {
    if (oldRole === newRole) return
    try {
      await updateProfileRole(userId, newRole)
      if (currentUserId) {
        logActivity(currentUserId, userId, 'role', oldRole, newRole).catch(() => {})
      }
      setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, role: newRole } : u))
      showToast('Role updated successfully', 'success')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update role', 'error')
    }
  }

  async function handleSetPassword(userId: string) {
    if (!newPassword || newPassword.length < 6) {
      showToast('Password must be at least 6 characters', 'error')
      return
    }
    setSavingPassword(true)
    try {
      await setUserPassword(userId, newPassword)
      if (currentUserId) {
        logActivity(currentUserId, userId, 'password_reset', '', 'changed').catch(() => {})
      }
      showToast('Password updated', 'success')
      setPasswordUserId(null)
      setNewPassword('')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to set password', 'error')
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold uppercase tracking-wide text-stone-500">{users.length} users</span>
        <button
          type="button"
          onClick={() => setShowAddUser(true)}
          className="flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-amber-700 shadow-sm hover:shadow-md"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add User
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50/80 text-[11px] uppercase tracking-wider text-stone-400">
              <th className="px-4 py-3 font-semibold">Name</th>
              <th className="px-4 py-3 font-semibold">Email</th>
              <th className="px-4 py-3 font-semibold">Role</th>
              <th className="px-4 py-3 font-semibold">Pages</th>
              <th className="px-4 py-3 font-semibold">Created</th>
              <th className="px-4 py-3 font-semibold">Last Active</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {loading ? (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-stone-400">Loading…</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-stone-400">No users.</td></tr>
            ) : users.map((user) => {
              const pages = ROLE_PERMISSIONS[user.role]?.pages ?? []
              return (
                <tr key={user.id} className="border-b border-stone-100 hover:bg-amber-50/30 transition-colors">
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-stone-900">{user.name}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-stone-500">{user.email}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <select
                      value={user.role}
                      onChange={(e) => handleRoleChange(user.id, user.role, e.target.value as RoleName)}
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium ${ROLE_BADGE[user.role]} cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500`}
                    >
                      {(['admin', 'master', 'warehouse'] as RoleName[]).map((r) => (
                        <option key={r} value={r}>{ROLE_LABEL[r]}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {pages.map((p) => <Chip key={p} label={PAGE_LABEL[p]} />)}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-stone-500">{formatDateTime(user.created_at)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-stone-500">{formatDateTime(user.last_active)}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="flex items-center gap-1">
                      {passwordUserId === user.id ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="New password"
                            className="w-28 rounded-lg border border-stone-200 px-2 py-1 text-xs focus:border-amber-400 focus:ring-1 focus:ring-amber-400 outline-none"
                            onKeyDown={(e) => { if (e.key === 'Enter') handleSetPassword(user.id) }}
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => handleSetPassword(user.id)}
                            disabled={savingPassword}
                            className="rounded-lg bg-amber-600 px-2 py-1 text-xs font-medium text-white hover:bg-amber-700 disabled:opacity-50"
                          >
                            {savingPassword ? '...' : 'Save'}
                          </button>
                          <button
                            type="button"
                            onClick={() => { setPasswordUserId(null); setNewPassword('') }}
                            className="rounded-lg border border-stone-200 px-2 py-1 text-xs text-stone-500 hover:bg-stone-50"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => { setPasswordUserId(user.id); setNewPassword('') }}
                          className="rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-amber-50 hover:text-amber-600"
                          title="Set password"
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25Z" />
                          </svg>
                        </button>
                      )}
                      {user.id !== currentUserId && (
                        <DeleteBtn onClick={() => setConfirmDeleteUser(user)} />
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {showAddUser && (
        <AddUserModal
          currentUserId={currentUserId}
          onAdd={() => { loadUsers(); setShowAddUser(false); showToast('User created successfully', 'success') }}
          onClose={() => setShowAddUser(false)}
        />
      )}

      {confirmDeleteUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => !deletingUserId && setConfirmDeleteUser(null)}
        >
          <div
            className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-semibold text-black">Remove team user?</h3>
            <p className="mt-2 text-sm text-zinc-600">
              Remove <strong>{confirmDeleteUser.name}</strong> ({confirmDeleteUser.email})? This permanently revokes their admin access.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={!!deletingUserId}
                onClick={() => setConfirmDeleteUser(null)}
                className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!!deletingUserId}
                onClick={handleConfirmDeleteUser}
                className="rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-50"
              >
                {deletingUserId ? 'Removing...' : 'Remove User'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Activity Log Tab ──────────────────────────────────────────────────────────

interface ActivityFilters {
  changedBy: string
  targetUser: string
  dateFrom: string
  dateTo: string
}

const ACTIVITY_DEFAULT: ActivityFilters = { changedBy: '', targetUser: '', dateFrom: '', dateTo: '' }

function ActivityTab() {
  const [log, setLog] = useState<RoleActivityLog[]>([])
  const [logLoading, setLogLoading] = useState(false)
  const [showFilter, setShowFilter] = useState(false)
  const [draft, setDraft] = useState<ActivityFilters>(ACTIVITY_DEFAULT)
  const [applied, setApplied] = useState<ActivityFilters>(ACTIVITY_DEFAULT)
  const showToast = useUIStore((s) => s.showToast)

  useEffect(() => {
    let cancelled = false
    async function fetchLog() {
      setLogLoading(true)
      try {
        const entries = await getRoleActivityLog()
        if (cancelled) return
        setLog(entries.map((e) => ({
          id: e.id,
          changed_by: e.changed_by_name ?? e.changed_by ?? 'Unknown',
          target_user: e.target_user_name ?? (e.field === 'user_deleted' ? e.to_value : e.target_user ?? '—'),
          field: e.field,
          from_value: e.from_value,
          to_value: e.to_value,
          changed_at: e.changed_at,
        })))
      } catch {
        if (!cancelled) {
          showToast('Failed to load activity log', 'error')
        }
      } finally {
        if (!cancelled) setLogLoading(false)
      }
    }
    fetchLog()
    return () => { cancelled = true }
  }, [showToast])

  const filtered = useMemo(() => {
    return log.slice().reverse().filter((entry) => {
      if (applied.changedBy && !entry.changed_by.toLowerCase().includes(applied.changedBy.toLowerCase())) return false
      if (applied.targetUser && !entry.target_user.toLowerCase().includes(applied.targetUser.toLowerCase())) return false
      if (applied.dateFrom && entry.changed_at < applied.dateFrom) return false
      if (applied.dateTo && entry.changed_at > applied.dateTo + 'T23:59:59Z') return false
      return true
    })
  }, [log, applied])

  const filterCount = Object.values(applied).filter(Boolean).length

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end">
        <div className="relative">
          <button
            type="button"
            onClick={() => { setDraft(applied); setShowFilter(true) }}
            className={`flex items-center rounded-xl border px-3 py-2 transition-colors ${filterCount > 0 ? 'border-amber-400 bg-amber-50 text-amber-700' : 'border-stone-200 bg-white text-stone-500 hover:bg-stone-50 hover:text-stone-700'}`}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
            </svg>
          </button>
          {filterCount > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-600 text-[10px] font-bold text-white">{filterCount}</span>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50/80 text-[11px] uppercase tracking-wider text-stone-400">
              <th className="px-4 py-3 font-semibold">Changed by</th>
              <th className="px-4 py-3 font-semibold">Target user</th>
              <th className="px-4 py-3 font-semibold">Field</th>
              <th className="px-4 py-3 font-semibold">Change</th>
              <th className="px-4 py-3 font-semibold">When</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {logLoading ? (
              <tr><td colSpan={5} className="px-4 py-10 text-center text-stone-400">Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-10 text-center text-stone-400">No activity matches your filters.</td></tr>
            ) : filtered.map((entry) => (
              <tr key={entry.id} className="border-b border-stone-100 hover:bg-amber-50/30 transition-colors">
                <td className="whitespace-nowrap px-4 py-3 font-medium text-stone-900">{entry.changed_by}</td>
                <td className="whitespace-nowrap px-4 py-3 text-stone-700">{entry.target_user}</td>
                <td className="whitespace-nowrap px-4 py-3 text-stone-500 capitalize">{entry.field.replace(/_/g, ' ')}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  {entry.field === 'role' ? (
                    <div className="flex items-center gap-1.5">
                      <RoleBadge role={entry.from_value as RoleName} />
                      <svg className="h-3.5 w-3.5 shrink-0 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                      </svg>
                      <RoleBadge role={entry.to_value as RoleName} />
                    </div>
                  ) : entry.field === 'user_created' ? (
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-green-700">Created as</span>
                      <RoleBadge role={entry.to_value as RoleName} />
                    </div>
                  ) : entry.field === 'user_deleted' ? (
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-red-600">Removed</span>
                      <RoleBadge role={entry.from_value as RoleName} />
                      <span className="text-xs text-stone-400">{entry.to_value}</span>
                    </div>
                  ) : entry.field === 'role_created' ? (
                    <span className="text-xs text-green-700">Created role: <strong>{entry.to_value}</strong></span>
                  ) : entry.field === 'role_deleted' ? (
                    <span className="text-xs text-red-600">Deleted role: <strong>{entry.from_value}</strong></span>
                  ) : (
                    <span className="text-xs text-stone-500">{entry.from_value} → {entry.to_value}</span>
                  )}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-stone-500">{formatDateTime(entry.changed_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showFilter && (
        <div className="fixed inset-0 z-50 flex items-start justify-center sm:justify-end bg-black/60 backdrop-blur-sm pt-16 px-4 sm:pr-6" onClick={() => setShowFilter(false)}>
          <div className="w-full max-w-sm sm:w-80 rounded-2xl border border-stone-200 bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-stone-900">Filter Activity</h2>
              <button type="button" onClick={() => setShowFilter(false)} className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="space-y-3">
              {([
                { key: 'changedBy', label: 'Changed by' },
                { key: 'targetUser', label: 'Target user' },
              ] as { key: keyof ActivityFilters; label: string }[]).map(({ key, label }) => (
                <div key={key}>
                  <label className="mb-1 block text-xs font-medium text-stone-500">{label}</label>
                  <input
                    type="text"
                    value={draft[key]}
                    onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
                    placeholder={`Filter by ${label.toLowerCase()}…`}
                    className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors"
                  />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-500">Date from</label>
                  <input type="date" value={draft.dateFrom} onChange={(e) => setDraft({ ...draft, dateFrom: e.target.value })} className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-500">Date to</label>
                  <input type="date" value={draft.dateTo} onChange={(e) => setDraft({ ...draft, dateTo: e.target.value })} className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
                </div>
              </div>
            </div>
            <div className="mt-5 flex gap-2">
              <button type="button" onClick={() => { setDraft(ACTIVITY_DEFAULT); setApplied(ACTIVITY_DEFAULT); setShowFilter(false) }} className="flex-1 rounded-xl border border-stone-200 bg-white py-2 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors">Reset</button>
              <button type="button" onClick={() => { setApplied(draft); setShowFilter(false) }} className="flex-1 rounded-xl bg-amber-600 py-2 text-sm font-semibold text-white hover:bg-amber-700 transition-all shadow-sm hover:shadow-md">Apply</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export function RolesPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('roles')

  const tabs: { key: ActiveTab; label: string }[] = [
    { key: 'roles', label: 'Roles' },
    { key: 'users', label: 'Users' },
    { key: 'activity', label: 'Activity Log' },
  ]

  return (
    <div className="space-y-6">
      <h1 className="text-xl sm:text-2xl font-bold text-stone-800">Roles & Permissions</h1>

      <div className="border-b border-stone-200 overflow-x-auto whitespace-nowrap scrollbar-none">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`mr-1 border-b-2 px-4 py-2.5 text-sm transition-colors ${
              activeTab === tab.key
                ? 'border-amber-600 text-amber-700 font-semibold'
                : 'border-transparent text-stone-400 hover:text-stone-600 font-medium'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'roles' && <RolesTab />}
      {activeTab === 'users' && <UsersTab />}
      {activeTab === 'activity' && <ActivityTab />}
    </div>
  )
}
