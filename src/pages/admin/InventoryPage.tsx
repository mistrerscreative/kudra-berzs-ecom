import React, { useState, useMemo, useEffect, useCallback } from 'react'
import type {
  InventoryItem,
  InventoryFilters,
  OrderListItem,
  OrderListFilters,
  Supplier,
  SupplierFilters,
} from '../../types/Inventory.types'
import { formatPrice, formatDate } from '../../utils/formatters'
import { useUIStore } from '../../stores/useUIStore'
import { useRoleStore } from '../../stores/useRoleStore'
import { getInventoryItems, createInventoryItem, updateInventoryItem, deleteInventoryItem, getInventoryActionLog, logInventoryAction, findOrCreateSupplier } from '../../services/inventory.service'
import { getOrderListItems, createOrderListItem, deleteOrderListItem } from '../../services/orderList.service'
import { getSuppliers, createSupplier, deleteSupplier } from '../../services/suppliers.service'
import { useAuthStore } from '../../stores/useAuthStore'

type ActiveTab = 'inventory' | 'order-list' | 'suppliers' | 'action-log'
type SortDir = 'asc' | 'desc'
type InvSortKey = 'item' | 'quantity' | 'date_added' | 'price_per_unit' | 'total'
type OLSortKey = 'item' | 'quantity' | 'date_added'
type SupSortKey = 'company_name' | 'country' | 'date_added'

// ── Shared helpers ──────────────────────────────────────────────────────────

const today = new Date().toISOString().split('T')[0]

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  return (
    <span className={`ml-1 inline-block ${active ? 'text-amber-600' : 'text-stone-300'}`}>
      {active && dir === 'desc' ? '↓' : '↑'}
    </span>
  )
}

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
      {label}
      <button onClick={onRemove} className="ml-0.5 text-amber-500 hover:text-amber-800">×</button>
    </span>
  )
}

function DeleteBtn({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" title="Delete" onClick={onClick} className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600 transition-colors">
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
      </svg>
    </button>
  )
}

interface ToolbarProps {
  filterCount: number
  onFilter: () => void
  onAdd: () => void
  showAdd?: boolean
}

function Toolbar({ filterCount, onFilter, onAdd, showAdd = true }: ToolbarProps) {
  return (
    <div className="flex items-center gap-2">
      {/* Filter */}
      <div className="relative">
        <button
          type="button"
          title="Filter"
          onClick={onFilter}
          className={`flex items-center justify-center rounded-xl border p-2.5 transition-colors ${filterCount > 0 ? 'border-amber-400 bg-amber-50 text-amber-700' : 'border-stone-200 bg-white text-stone-500 hover:bg-stone-50 hover:text-stone-700'}`}
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
          </svg>
        </button>
        {filterCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-600 text-[10px] font-bold text-white">{filterCount}</span>
        )}
      </div>
      {/* Add button */}
      {showAdd && (
        <button
          type="button"
          onClick={onAdd}
          className="ml-auto flex items-center gap-1.5 rounded-xl bg-amber-600 px-3 sm:px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 transition-all shadow-sm hover:shadow-md"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          <span className="hidden sm:inline">Add</span>
        </button>
      )}
    </div>
  )
}

// ── Inventory Filter Modal ──────────────────────────────────────────────────

const INV_DEFAULT_FILTERS: InventoryFilters = {
  item: '', color: '', form: '', supplier: '', position: '',
  dateFrom: '', dateTo: '', priceMin: '', priceMax: '', quantityMin: '', quantityMax: '',
}

function countInvFilters(f: InventoryFilters) {
  return Object.values(f).filter((v) => v !== '').length
}

interface InvFilterModalProps {
  draft: InventoryFilters
  setDraft: (f: InventoryFilters) => void
  search: string
  onSearchChange: (v: string) => void
  onApply: () => void
  onReset: () => void
  onClose: () => void
}

function InvFilterModal({ draft, setDraft, search, onSearchChange, onApply, onReset, onClose }: InvFilterModalProps) {
  const set = (key: keyof InventoryFilters) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setDraft({ ...draft, [key]: e.target.value })

  const textInput = (key: keyof InventoryFilters, label: string, ph: string) => (
    <div key={key}>
      <label className="mb-1 block text-xs text-stone-500">{label}</label>
      <input type="text" value={draft[key]} onChange={set(key)} placeholder={ph} className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
    </div>
  )

  const numInput = (key: keyof InventoryFilters, label: string, ph: string) => (
    <div key={key}>
      <label className="mb-1 block text-xs text-stone-500">{label}</label>
      <input type="number" value={draft[key]} onChange={set(key)} placeholder={ph} min={0} className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
    </div>
  )

  const dateInput = (key: keyof InventoryFilters, label: string) => (
    <div key={key}>
      <label className="mb-1 block text-xs text-stone-500">{label}</label>
      <input type="date" value={draft[key]} onChange={set(key)} className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
    </div>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <svg className="h-5 w-5 text-stone-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
            </svg>
            <span className="font-semibold text-stone-900">Filter Inventory</span>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="max-h-[65vh] overflow-y-auto px-4 sm:px-6 py-4 space-y-5">
          {/* Search */}
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Search</p>
            <div className="relative">
              <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
              <input
                type="text"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search items..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-9 pr-3 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
              />
            </div>
          </div>
          <div className="border-t border-stone-100" />
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Item Info</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {textInput('item', 'Item name', 'e.g. Oak Plank')}
              {textInput('form', 'Form', 'e.g. Plank, Block')}
              {textInput('color', 'Color', 'e.g. Natural')}
              {textInput('position', 'Position', 'e.g. Shelf A1')}
              <div className="sm:col-span-2">{textInput('supplier', 'Supplier', 'e.g. Holz & Co.')}</div>
            </div>
          </div>
          <div className="border-t border-stone-100" />
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Quantity</p>
            <div className="grid grid-cols-2 gap-3">
              {numInput('quantityMin', 'Min', '0')}
              {numInput('quantityMax', 'Max', '∞')}
            </div>
          </div>
          <div className="border-t border-stone-100" />
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Price per unit (€)</p>
            <div className="grid grid-cols-2 gap-3">
              {numInput('priceMin', 'Min', '0')}
              {numInput('priceMax', 'Max', '∞')}
            </div>
          </div>
          <div className="border-t border-stone-100" />
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Date Added</p>
            <div className="grid grid-cols-2 gap-3">
              {dateInput('dateFrom', 'From')}
              {dateInput('dateTo', 'To')}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-stone-200 px-6 py-4">
          <button type="button" onClick={onReset} className="text-sm text-stone-500 hover:text-stone-800">Reset all</button>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors">Cancel</button>
            <button type="button" onClick={onApply} className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 transition-all shadow-sm hover:shadow-md">Apply</button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Inventory Add Modal ─────────────────────────────────────────────────────

interface InvAddModalProps {
  onAdd: (item: InventoryItem) => void
  onClose: () => void
}

function InvAddModal({ onAdd, onClose }: InvAddModalProps) {
  const [form, setForm] = useState({ item: '', quantity: '', position: '', weight: '', length: '', color: '', form_field: '', date_added: today, supplier: '', price_per_unit: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((p) => ({ ...p, [key]: e.target.value }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!form.item.trim()) errs.item = 'Required'
    if (!form.quantity || Number(form.quantity) <= 0) errs.quantity = 'Required'
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    onAdd({
      id: `inv-${Date.now()}`,
      item: form.item.trim(),
      quantity: Number(form.quantity),
      position: form.position.trim(),
      weight: form.weight.trim(),
      length: form.length.trim(),
      color: form.color.trim(),
      form: form.form_field.trim(),
      date_added: form.date_added ? `${form.date_added}T00:00:00Z` : new Date().toISOString(),
      supplier: form.supplier.trim(),
      price_per_unit: Math.round(Number(form.price_per_unit) * 100),
    })
  }

  const fc = (key: string) => `w-full rounded-xl border bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 transition-colors ${errors[key] ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-stone-200 focus:border-amber-500 focus:ring-amber-200'}`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <span className="font-semibold text-stone-900">Add Inventory Item</span>
          <button onClick={onClose} className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="max-h-[65vh] overflow-y-auto px-6 py-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-medium text-stone-600">Item name <span className="text-red-500">*</span></label>
                <input type="text" value={form.item} onChange={set('item')} placeholder="e.g. Oak Plank" className={fc('item')} />
                {errors.item && <p className="mt-0.5 text-xs text-red-500">{errors.item}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Quantity <span className="text-red-500">*</span></label>
                <input type="number" value={form.quantity} onChange={set('quantity')} placeholder="0" min={0} className={fc('quantity')} />
                {errors.quantity && <p className="mt-0.5 text-xs text-red-500">{errors.quantity}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Position</label>
                <input type="text" value={form.position} onChange={set('position')} placeholder="e.g. Shelf A1" className={fc('position')} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Weight</label>
                <input type="text" value={form.weight} onChange={set('weight')} placeholder="e.g. 2.5 kg" className={fc('weight')} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Length</label>
                <input type="text" value={form.length} onChange={set('length')} placeholder="e.g. 120 cm" className={fc('length')} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Color</label>
                <input type="text" value={form.color} onChange={set('color')} placeholder="e.g. Natural" className={fc('color')} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Form</label>
                <input type="text" value={form.form_field} onChange={set('form_field')} placeholder="e.g. Plank, Block" className={fc('form_field')} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Date added</label>
                <input type="date" value={form.date_added} onChange={set('date_added')} className={fc('date_added')} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Supplier</label>
                <input type="text" value={form.supplier} onChange={set('supplier')} placeholder="e.g. Holz & Co." className={fc('supplier')} />
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-medium text-stone-600">Price per unit (€)</label>
                <input type="number" value={form.price_per_unit} onChange={set('price_per_unit')} placeholder="0.00" min={0} step={0.01} className={fc('price_per_unit')} />
              </div>
              {form.quantity && form.price_per_unit && (
                <div className="col-span-2 rounded-xl bg-stone-50 px-4 py-3">
                  <span className="text-sm text-stone-500">Total: </span>
                  <span className="font-semibold text-stone-900">{formatPrice(Math.round(Number(form.quantity) * Number(form.price_per_unit) * 100))}</span>
                </div>
              )}
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-stone-200 px-6 py-4">
            <button type="button" onClick={onClose} className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors">Cancel</button>
            <button type="submit" className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 transition-all shadow-sm hover:shadow-md">Add Item</button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Inventory Edit Modal ────────────────────────────────────────────────────

interface InvEditModalProps {
  item: InventoryItem
  onSave: (updated: InventoryItem, changes: { field: string; from: string; to: string }[]) => void
  onClose: () => void
}

function InvEditModal({ item, onSave, onClose }: InvEditModalProps) {
  const [form, setForm] = useState({
    item: item.item,
    quantity: String(item.quantity),
    position: item.position,
    weight: item.weight,
    length: item.length,
    color: item.color,
    form_field: item.form,
    date_added: item.date_added.split('T')[0],
    supplier: item.supplier,
    price_per_unit: item.price_per_unit ? String(item.price_per_unit / 100) : '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((p) => ({ ...p, [key]: e.target.value }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!form.item.trim()) errs.item = 'Required'
    if (!form.quantity || Number(form.quantity) <= 0) errs.quantity = 'Required'
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    const updated: InventoryItem = {
      ...item,
      item: form.item.trim(),
      quantity: Number(form.quantity),
      position: form.position.trim(),
      weight: form.weight.trim(),
      length: form.length.trim(),
      color: form.color.trim(),
      form: form.form_field.trim(),
      date_added: form.date_added ? `${form.date_added}T00:00:00Z` : item.date_added,
      supplier: form.supplier.trim(),
      price_per_unit: Math.round(Number(form.price_per_unit) * 100),
    }

    const fieldLabels: Record<string, string> = {
      item: 'Item', quantity: 'Qty', position: 'Position', weight: 'Weight',
      length: 'Length', color: 'Color', form: 'Form', date_added: 'Date Added',
      supplier: 'Supplier', price_per_unit: 'Price/unit',
    }
    const changes: { field: string; from: string; to: string }[] = []
    if (updated.item !== item.item) changes.push({ field: fieldLabels.item, from: item.item, to: updated.item })
    if (updated.quantity !== item.quantity) changes.push({ field: fieldLabels.quantity, from: String(item.quantity), to: String(updated.quantity) })
    if (updated.position !== item.position) changes.push({ field: fieldLabels.position, from: item.position, to: updated.position })
    if (updated.weight !== item.weight) changes.push({ field: fieldLabels.weight, from: item.weight, to: updated.weight })
    if (updated.length !== item.length) changes.push({ field: fieldLabels.length, from: item.length, to: updated.length })
    if (updated.color !== item.color) changes.push({ field: fieldLabels.color, from: item.color, to: updated.color })
    if (updated.form !== item.form) changes.push({ field: fieldLabels.form, from: item.form, to: updated.form })
    if (updated.supplier !== item.supplier) changes.push({ field: fieldLabels.supplier, from: item.supplier, to: updated.supplier })
    if (updated.price_per_unit !== item.price_per_unit) changes.push({ field: fieldLabels.price_per_unit, from: String(item.price_per_unit / 100), to: String(updated.price_per_unit / 100) })

    onSave(updated, changes)
  }

  const fc = (key: string) => `w-full rounded-xl border bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 transition-colors ${errors[key] ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-stone-200 focus:border-amber-500 focus:ring-amber-200'}`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <span className="font-semibold text-stone-900">Edit Inventory Item</span>
          <button onClick={onClose} className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="max-h-[65vh] overflow-y-auto px-6 py-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-medium text-stone-600">Item name <span className="text-red-500">*</span></label>
                <input type="text" value={form.item} onChange={set('item')} className={fc('item')} />
                {errors.item && <p className="mt-0.5 text-xs text-red-500">{errors.item}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Quantity <span className="text-red-500">*</span></label>
                <input type="number" value={form.quantity} onChange={set('quantity')} min={0} className={fc('quantity')} />
                {errors.quantity && <p className="mt-0.5 text-xs text-red-500">{errors.quantity}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Position</label>
                <input type="text" value={form.position} onChange={set('position')} className={fc('position')} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Weight</label>
                <input type="text" value={form.weight} onChange={set('weight')} className={fc('weight')} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Length</label>
                <input type="text" value={form.length} onChange={set('length')} className={fc('length')} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Color</label>
                <input type="text" value={form.color} onChange={set('color')} className={fc('color')} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Form</label>
                <input type="text" value={form.form_field} onChange={set('form_field')} className={fc('form_field')} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Date added</label>
                <input type="date" value={form.date_added} onChange={set('date_added')} className={fc('date_added')} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Supplier</label>
                <input type="text" value={form.supplier} onChange={set('supplier')} className={fc('supplier')} />
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-medium text-stone-600">Price per unit (€)</label>
                <input type="number" value={form.price_per_unit} onChange={set('price_per_unit')} min={0} step={0.01} className={fc('price_per_unit')} />
              </div>
              {form.quantity && form.price_per_unit && (
                <div className="col-span-2 rounded-xl bg-stone-50 px-4 py-3">
                  <span className="text-sm text-stone-500">Total: </span>
                  <span className="font-semibold text-stone-900">{formatPrice(Math.round(Number(form.quantity) * Number(form.price_per_unit) * 100))}</span>
                </div>
              )}
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-stone-200 px-6 py-4">
            <button type="button" onClick={onClose} className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors">Cancel</button>
            <button type="submit" className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 transition-all shadow-sm hover:shadow-md">Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Order List Filter Modal ─────────────────────────────────────────────────

const OL_DEFAULT_FILTERS: OrderListFilters = {
  item: '', color: '', form: '', position: '', comments: '',
  dateFrom: '', dateTo: '', quantityMin: '', quantityMax: '',
}

function countOLFilters(f: OrderListFilters) {
  return Object.values(f).filter((v) => v !== '').length
}

interface OLFilterModalProps {
  draft: OrderListFilters
  setDraft: (f: OrderListFilters) => void
  search: string
  onSearchChange: (v: string) => void
  onApply: () => void
  onReset: () => void
  onClose: () => void
}

function OLFilterModal({ draft, setDraft, search, onSearchChange, onApply, onReset, onClose }: OLFilterModalProps) {
  const set = (key: keyof OrderListFilters) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setDraft({ ...draft, [key]: e.target.value })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <svg className="h-5 w-5 text-stone-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
            </svg>
            <span className="font-semibold text-stone-900">Filter Order List</span>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="max-h-[65vh] overflow-y-auto px-6 py-4 space-y-5">
          {/* Search */}
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Search</p>
            <div className="relative">
              <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
              <input
                type="text"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search items..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-9 pr-3 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
              />
            </div>
          </div>
          <div className="border-t border-stone-100" />
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Item Info</p>
            <div className="grid grid-cols-2 gap-3">
              {(['item', 'form', 'color', 'position'] as (keyof OrderListFilters)[]).map((key) => (
                <div key={key}>
                  <label className="mb-1 block text-xs text-stone-500 capitalize">{key === 'item' ? 'Item name' : key}</label>
                  <input type="text" value={draft[key]} onChange={set(key)} className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
                </div>
              ))}
              <div className="col-span-2">
                <label className="mb-1 block text-xs text-stone-500">Comments contains</label>
                <input type="text" value={draft.comments} onChange={set('comments')} placeholder="e.g. urgent" className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
              </div>
            </div>
          </div>
          <div className="border-t border-stone-100" />
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Quantity</p>
            <div className="grid grid-cols-2 gap-3">
              {(['quantityMin', 'quantityMax'] as (keyof OrderListFilters)[]).map((key) => (
                <div key={key}>
                  <label className="mb-1 block text-xs text-stone-500">{key === 'quantityMin' ? 'Min' : 'Max'}</label>
                  <input type="number" value={draft[key]} onChange={set(key)} placeholder={key === 'quantityMin' ? '0' : '∞'} min={0} className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
                </div>
              ))}
            </div>
          </div>
          <div className="border-t border-stone-100" />
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Date Added</p>
            <div className="grid grid-cols-2 gap-3">
              {(['dateFrom', 'dateTo'] as (keyof OrderListFilters)[]).map((key) => (
                <div key={key}>
                  <label className="mb-1 block text-xs text-stone-500">{key === 'dateFrom' ? 'From' : 'To'}</label>
                  <input type="date" value={draft[key]} onChange={set(key)} className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-stone-200 px-6 py-4">
          <button type="button" onClick={onReset} className="text-sm text-stone-500 hover:text-stone-800">Reset all</button>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors">Cancel</button>
            <button type="button" onClick={onApply} className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 transition-all shadow-sm hover:shadow-md">Apply</button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Order List Add Modal ────────────────────────────────────────────────────

interface OLAddModalProps {
  onAdd: (item: OrderListItem) => void
  onClose: () => void
}

function OLAddModal({ onAdd, onClose }: OLAddModalProps) {
  const [form, setForm] = useState({ item: '', quantity: '', position: '', weight: '', length: '', color: '', form_field: '', date_added: today, comments: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const setField = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((p) => ({ ...p, [key]: e.target.value }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!form.item.trim()) errs.item = 'Required'
    if (!form.quantity || Number(form.quantity) <= 0) errs.quantity = 'Required'
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    onAdd({
      id: `ol-${Date.now()}`,
      item: form.item.trim(),
      quantity: Number(form.quantity),
      position: form.position.trim(),
      weight: form.weight.trim(),
      length: form.length.trim(),
      color: form.color.trim(),
      form: form.form_field.trim(),
      date_added: form.date_added ? `${form.date_added}T00:00:00Z` : new Date().toISOString(),
      comments: form.comments.trim(),
    })
  }

  const fc = (key: string) => `w-full rounded-xl border bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 transition-colors ${errors[key] ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-stone-200 focus:border-amber-500 focus:ring-amber-200'}`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <span className="font-semibold text-stone-900">Add to Order List</span>
          <button onClick={onClose} className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="max-h-[65vh] overflow-y-auto px-6 py-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-medium text-stone-600">Item name <span className="text-red-500">*</span></label>
                <input type="text" value={form.item} onChange={setField('item')} placeholder="e.g. Oak Plank" className={fc('item')} />
                {errors.item && <p className="mt-0.5 text-xs text-red-500">{errors.item}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Quantity <span className="text-red-500">*</span></label>
                <input type="number" value={form.quantity} onChange={setField('quantity')} placeholder="0" min={0} className={fc('quantity')} />
                {errors.quantity && <p className="mt-0.5 text-xs text-red-500">{errors.quantity}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Position</label>
                <input type="text" value={form.position} onChange={setField('position')} placeholder="e.g. Shelf A1" className={fc('position')} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Weight</label>
                <input type="text" value={form.weight} onChange={setField('weight')} placeholder="e.g. 2.5 kg" className={fc('weight')} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Length</label>
                <input type="text" value={form.length} onChange={setField('length')} placeholder="e.g. 120 cm" className={fc('length')} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Color</label>
                <input type="text" value={form.color} onChange={setField('color')} placeholder="e.g. Natural" className={fc('color')} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Form</label>
                <input type="text" value={form.form_field} onChange={setField('form_field')} placeholder="e.g. Plank, Block" className={fc('form_field')} />
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-medium text-stone-600">Date added</label>
                <input type="date" value={form.date_added} onChange={setField('date_added')} className={fc('date_added')} />
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-medium text-stone-600">Comments</label>
                <textarea
                  value={form.comments}
                  onChange={setField('comments')}
                  placeholder="Any notes or remarks…"
                  rows={3}
                  className="w-full resize-none rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors"
                />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-stone-200 px-6 py-4">
            <button type="button" onClick={onClose} className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors">Cancel</button>
            <button type="submit" className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 transition-all shadow-sm hover:shadow-md">Add Item</button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Action Log ───────────────────────────────────────────────────────────────

type LogTab = 'inventory' | 'order-list' | 'suppliers'
type LogAction = 'add' | 'edit' | 'delete'

interface ActionLogEntry {
  id: string
  tab: LogTab
  action: LogAction
  item_name: string
  field?: string       // for edits
  from_value?: string
  to_value?: string
  changed_at: string
}

interface ActionLogFilters {
  tab: string
  action: string
  item_name: string
  dateFrom: string
  dateTo: string
}

const LOG_DEFAULT_FILTERS: ActionLogFilters = {
  tab: '', action: '', item_name: '', dateFrom: '', dateTo: '',
}

function countLogFilters(f: ActionLogFilters) {
  return Object.values(f).filter(Boolean).length
}

interface LogFilterModalProps {
  draft: ActionLogFilters
  setDraft: (f: ActionLogFilters) => void
  onApply: () => void
  onReset: () => void
  onClose: () => void
}

function LogFilterModal({ draft, setDraft, onApply, onReset, onClose }: LogFilterModalProps) {
  const set = (key: keyof ActionLogFilters) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setDraft({ ...draft, [key]: e.target.value })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <span className="font-semibold text-stone-900">Filter Action Log</span>
          <button onClick={onClose} className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="px-6 py-4 space-y-4">
          <div>
            <label className="mb-1 block text-xs text-stone-500">Section</label>
            <select value={draft.tab} onChange={set('tab')} className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors">
              <option value="">All</option>
              <option value="inventory">Inventory</option>
              <option value="order-list">Order List</option>
              <option value="suppliers">Suppliers</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-stone-500">Action</label>
            <select value={draft.action} onChange={set('action')} className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors">
              <option value="">All</option>
              <option value="add">Added</option>
              <option value="edit">Edited</option>
              <option value="delete">Deleted</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-stone-500">Item name contains</label>
            <input type="text" value={draft.item_name} onChange={set('item_name')} placeholder="e.g. Oak Plank" className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
          </div>
          <div>
            <p className="mb-2 text-xs text-stone-500">Date range</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-stone-400">From</label>
                <input type="date" value={draft.dateFrom} onChange={set('dateFrom')} className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
              </div>
              <div>
                <label className="mb-1 block text-xs text-stone-400">To</label>
                <input type="date" value={draft.dateTo} onChange={set('dateTo')} className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-stone-200 px-6 py-4">
          <button type="button" onClick={onReset} className="text-sm text-stone-500 hover:text-stone-800">Reset all</button>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors">Cancel</button>
            <button type="button" onClick={onApply} className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 transition-all shadow-sm hover:shadow-md">Apply</button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Agreement file type ──────────────────────────────────────────────────────

interface AgreementFile {
  name: string
  size: number   // bytes
  type: string   // MIME
  uploadedAt: string // ISO
}

// ── Agreement Upload Modal ───────────────────────────────────────────────────

interface SupAgreementModalProps {
  supplierId: string
  supplierName: string
  existing: AgreementFile | null
  onUpload: (supplierId: string, file: AgreementFile) => void
  onRemove: (supplierId: string) => void
  onClose: () => void
}

function fileIcon(type: string) {
  if (type.includes('pdf')) return (
    <svg className="h-8 w-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
    </svg>
  )
  if (type.includes('word') || type.includes('document')) return (
    <svg className="h-8 w-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
    </svg>
  )
  return (
    <svg className="h-8 w-8 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
    </svg>
  )
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function SupAgreementModal({ supplierId, supplierName, existing, onUpload, onRemove, onClose }: SupAgreementModalProps) {
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [staged, setStaged] = useState<File | null>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)

  function handleFile(file: File) {
    const allowed = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/png', 'image/jpeg']
    if (!allowed.includes(file.type) && !file.name.match(/\.(pdf|doc|docx|png|jpg|jpeg)$/i)) {
      return
    }
    setStaged(file)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  function handleUpload() {
    if (!staged) return
    setUploading(true)
    setProgress(0)
    // Simulate upload progress
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval)
          const af: AgreementFile = {
            name: staged.name,
            size: staged.size,
            type: staged.type || 'application/octet-stream',
            uploadedAt: new Date().toISOString(),
          }
          onUpload(supplierId, af)
          return 100
        }
        return p + 20
      })
    }, 120)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
          <div>
            <p className="text-base font-semibold text-stone-900">Agreement document</p>
            <p className="text-xs text-stone-400 mt-0.5">{supplierName}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          {/* Existing file */}
          {existing && !staged && (
            <div className="flex items-center gap-3 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3">
              {fileIcon(existing.type)}
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium text-stone-900">{existing.name}</p>
                <p className="text-xs text-stone-400">{formatBytes(existing.size)} · Uploaded {formatDate(existing.uploadedAt)}</p>
              </div>
              <button
                type="button"
                onClick={() => onRemove(supplierId)}
                className="shrink-0 rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                title="Remove document"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                </svg>
              </button>
            </div>
          )}

          {/* Staged file ready to upload */}
          {staged && !uploading && (
            <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
              {fileIcon(staged.type)}
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium text-stone-900">{staged.name}</p>
                <p className="text-xs text-stone-500">{formatBytes(staged.size)} · Ready to upload</p>
              </div>
              <button type="button" onClick={() => setStaged(null)} className="shrink-0 rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}

          {/* Upload progress */}
          {uploading && (
            <div className="space-y-2">
              <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                {fileIcon(staged?.type ?? '')}
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium text-stone-900">{staged?.name}</p>
                  <p className="text-xs text-stone-500">Uploading…</p>
                </div>
                <span className="text-xs font-semibold text-amber-700">{progress}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-200">
                <div
                  className="h-full rounded-full bg-amber-500 transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Drop zone — shown when no staged file and not uploading */}
          {!staged && !uploading && (
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-8 transition-colors ${
                dragging ? 'border-amber-400 bg-amber-50' : 'border-stone-200 bg-stone-50 hover:border-amber-300 hover:bg-amber-50/50'
              }`}
            >
              <div className={`rounded-2xl p-3 transition-colors ${dragging ? 'bg-amber-100' : 'bg-white shadow-sm'}`}>
                <svg className={`h-7 w-7 transition-colors ${dragging ? 'text-amber-600' : 'text-stone-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
                </svg>
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-stone-700">
                  {dragging ? 'Drop file here' : 'Drag & drop or click to upload'}
                </p>
                <p className="mt-1 text-xs text-stone-400">PDF, DOC, DOCX, PNG, JPG · Max 10 MB</p>
              </div>
              <input ref={inputRef} type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" className="hidden" onChange={handleInputChange} />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-2 border-t border-stone-100 px-6 py-4">
          <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-stone-200 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50">
            {existing && !staged ? 'Close' : 'Cancel'}
          </button>
          {staged && !uploading && (
            <button type="button" onClick={handleUpload} className="flex-1 rounded-xl bg-amber-600 py-2 text-sm font-semibold text-white hover:bg-amber-700">
              Upload
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Supplier Items Modal ─────────────────────────────────────────────────────

interface SupItemsModalProps {
  supplier: Supplier
  onClose: () => void
}

function SupItemsModal({ supplier, onClose }: SupItemsModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <div>
            <p className="font-semibold text-stone-900">{supplier.company_name}</p>
            <p className="text-xs text-stone-400 mt-0.5">Items offered</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="px-6 py-4">
          {supplier.items_offered.length === 0 ? (
            <p className="text-sm text-stone-400 text-center py-4">No items listed yet.</p>
          ) : (
            <ul className="space-y-2">
              {supplier.items_offered.map((item, i) => (
                <li key={i} className="flex items-center gap-2.5 rounded-xl border border-stone-100 bg-stone-50 px-3 py-2.5 text-sm text-stone-800">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="border-t border-stone-100 px-6 py-3">
          <button type="button" onClick={onClose} className="w-full rounded-xl border border-stone-200 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50">Close</button>
        </div>
      </div>
    </div>
  )
}

// ── Supplier Filter Modal ────────────────────────────────────────────────────

const SUP_DEFAULT_FILTERS: SupplierFilters = {
  company_name: '', country: '', status: '',
  delivery_time: '', payment_terms: '', dateFrom: '', dateTo: '',
}

function countSupFilters(f: SupplierFilters) {
  return Object.values(f).filter((v) => v !== '').length
}

interface SupFilterModalProps {
  draft: SupplierFilters
  setDraft: (f: SupplierFilters) => void
  search: string
  onSearchChange: (v: string) => void
  onApply: () => void
  onReset: () => void
  onClose: () => void
}

function SupFilterModal({ draft, setDraft, search, onSearchChange, onApply, onReset, onClose }: SupFilterModalProps) {
  const set = (key: keyof SupplierFilters) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setDraft({ ...draft, [key]: e.target.value })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <span className="font-semibold text-stone-900">Filter Suppliers</span>
          <button onClick={onClose} className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="max-h-[65vh] overflow-y-auto px-6 py-4 space-y-5">
          {/* Search */}
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Search</p>
            <div className="relative">
              <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
              <input
                type="text"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search items..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-9 pr-3 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
              />
            </div>
          </div>
          <div className="border-t border-stone-100" />
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Supplier Info</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="mb-1 block text-xs text-stone-500">Company name</label>
                <input type="text" value={draft.company_name} onChange={set('company_name')} placeholder="e.g. Holz & Co." className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
              </div>
              <div>
                <label className="mb-1 block text-xs text-stone-500">Country</label>
                <input type="text" value={draft.country} onChange={set('country')} placeholder="e.g. Germany" className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
              </div>
              <div>
                <label className="mb-1 block text-xs text-stone-500">Status</label>
                <select value={draft.status} onChange={set('status')} className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors">
                  <option value="">All</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="blacklisted">Blacklisted</option>
                </select>
              </div>
            </div>
          </div>
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Terms</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-stone-500">Delivery time</label>
                <input type="text" value={draft.delivery_time} onChange={set('delivery_time')} placeholder="e.g. 7–14 days" className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
              </div>
              <div>
                <label className="mb-1 block text-xs text-stone-500">Payment terms</label>
                <input type="text" value={draft.payment_terms} onChange={set('payment_terms')} placeholder="e.g. 30 days net" className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
              </div>
            </div>
          </div>
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Date Added</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-stone-500">From</label>
                <input type="date" value={draft.dateFrom} onChange={set('dateFrom')} className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
              </div>
              <div>
                <label className="mb-1 block text-xs text-stone-500">To</label>
                <input type="date" value={draft.dateTo} onChange={set('dateTo')} className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-stone-200 px-6 py-4">
          <button type="button" onClick={onReset} className="text-sm text-stone-500 hover:text-stone-800">Reset all</button>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors">Cancel</button>
            <button type="button" onClick={onApply} className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 transition-all shadow-sm hover:shadow-md">Apply</button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Supplier Add Modal ────────────────────────────────────────────────────────

interface SupAddModalProps {
  onAdd: (item: Supplier) => void
  onClose: () => void
}

function SupAddModal({ onAdd, onClose }: SupAddModalProps) {
  const [form, setForm] = useState({
    company_name: '', website: '', country: '', address: '', phone: '',
    manager_name: '', manager_contact: '',
    discount: '', payment_terms: '', min_order_value: '', incoterms: '',
    delivery_time: '', shipping_from: '',
    items_offered_raw: '', // comma-separated
    agreement: '', notes: '',
    status: 'active' as Supplier['status'],
    date_added: today, last_order_date: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setErrors((e2) => ({ ...e2, [key]: '' }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!form.company_name.trim()) errs.company_name = 'Company name is required'
    if (Object.keys(errs).length) { setErrors(errs); return }

    const minVal = form.min_order_value.trim()
    const item: Supplier = {
      id: `sup-${Date.now()}`,
      company_name: form.company_name.trim(),
      website: form.website.trim(),
      country: form.country.trim(),
      address: form.address.trim(),
      phone: form.phone.trim(),
      manager: form.manager_name.trim() ? { name: form.manager_name.trim(), contact: form.manager_contact.trim() } : null,
      items_offered: form.items_offered_raw.split(',').map(s => s.trim()).filter(Boolean),
      discount: form.discount.trim(),
      payment_terms: form.payment_terms.trim(),
      min_order_value: minVal ? Math.round(Number(minVal) * 100) : null,
      delivery_time: form.delivery_time.trim(),
      shipping_from: form.shipping_from.trim(),
      incoterms: form.incoterms.trim(),
      agreement: form.agreement.trim(),
      notes: form.notes.trim(),
      status: form.status,
      date_added: form.date_added ? `${form.date_added}T00:00:00Z` : new Date().toISOString(),
      last_order_date: form.last_order_date ? `${form.last_order_date}T00:00:00Z` : '',
    }
    onAdd(item)
  }

  const field = (key: string, label: string, ph: string, type = 'text', required = false) => (
    <div key={key}>
      <label className="mb-1 block text-xs text-stone-500">{label}{required && <span className="ml-0.5 text-red-500">*</span>}</label>
      <input type={type} value={(form as Record<string, string>)[key]} onChange={set(key)} placeholder={ph}
        className={`w-full rounded-xl border bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors ${errors[key] ? 'border-red-400' : 'border-stone-200'}`} />
      {errors[key] && <p className="mt-0.5 text-xs text-red-500">{errors[key]}</p>}
    </div>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="flex w-full max-w-2xl flex-col rounded-2xl border border-stone-200 bg-white shadow-2xl max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 shrink-0">
          <span className="font-semibold text-stone-900">Add Supplier</span>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col overflow-hidden">
          <div className="overflow-y-auto flex-1 px-6 py-4 space-y-5">
            {/* Company */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Company</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">{field('company_name', 'Company name', 'e.g. Holz & Co.', 'text', true)}</div>
                {field('website', 'Website', 'https://example.com')}
                {field('country', 'Country', 'e.g. Germany')}
                <div className="col-span-2">{field('address', 'Address', 'Street, City, Country')}</div>
                {field('phone', 'Phone', '+49 30 123456')}
                <div className="col-span-2">
                  <label className="mb-1 block text-xs text-stone-500">Items offered <span className="text-stone-400">(comma-separated)</span></label>
                  <input type="text" value={form.items_offered_raw} onChange={set('items_offered_raw')} placeholder="e.g. Oak planks, Pine boards, Hinges"
                    className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
                </div>
              </div>
            </div>
            {/* Manager */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Manager Contact</p>
              <div className="grid grid-cols-2 gap-3">
                {field('manager_name', 'Name', 'e.g. Klaus Bauer')}
                {field('manager_contact', 'Contact', 'phone or email')}
              </div>
            </div>
            {/* Commercial */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Commercial</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">{field('discount', 'Discount', 'e.g. 5% on orders >€500')}</div>
                {field('payment_terms', 'Payment terms', 'e.g. 30 days net')}
                {field('min_order_value', 'Min order value (€)', 'e.g. 200', 'number')}
                {field('incoterms', 'Incoterms', 'e.g. DAP, EXW, FOB')}
              </div>
            </div>
            {/* Logistics */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Logistics</p>
              <div className="grid grid-cols-2 gap-3">
                {field('delivery_time', 'Delivery time', 'e.g. 7–14 days')}
                {field('shipping_from', 'Ships from', 'e.g. Berlin, Germany')}
              </div>
            </div>
            {/* Agreement & Notes */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Agreement & Notes</p>
              <div className="space-y-3">
                {field('agreement', 'Agreement', 'e.g. Contract #2024-HZ-01')}
                <div>
                  <label className="mb-1 block text-xs text-stone-500">Notes</label>
                  <textarea rows={3} value={form.notes} onChange={set('notes')} placeholder="Internal notes about this supplier…" className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors resize-none" />
                </div>
              </div>
            </div>
            {/* Meta */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Meta</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-stone-500">Status</label>
                  <select value={form.status} onChange={set('status')} className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="blacklisted">Blacklisted</option>
                  </select>
                </div>
                {field('date_added', 'Date added', '', 'date')}
                {field('last_order_date', 'Last order date', '', 'date')}
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-stone-200 px-6 py-4 shrink-0">
            <button type="button" onClick={onClose} className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors">Cancel</button>
            <button type="submit" className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 transition-all shadow-sm hover:shadow-md">Add Supplier</button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Main Page ───────────────────────────────────────────────────────────────

export function InventoryPage() {
  const { canSee, can } = useRoleStore()
  const showToast = useUIStore((state) => state.showToast)
  const authUser = useAuthStore((s) => s.user)
  const [activeTab, setActiveTab] = useState<ActiveTab>('inventory')

  // Inventory state
  const [invItems, setInvItems] = useState<InventoryItem[]>([])
  const [invSearch, setInvSearch] = useState('')
  const [draftInvSearch, setDraftInvSearch] = useState('')
  const [invSortKey, setInvSortKey] = useState<InvSortKey>('date_added')
  const [invSortDir, setInvSortDir] = useState<SortDir>('desc')
  const [invApplied, setInvApplied] = useState<InventoryFilters>(INV_DEFAULT_FILTERS)
  const [invDraft, setInvDraft] = useState<InventoryFilters>(INV_DEFAULT_FILTERS)
  const [showInvFilter, setShowInvFilter] = useState(false)
  const [showInvAdd, setShowInvAdd] = useState(false)

  // Order List state
  const [olItems, setOlItems] = useState<OrderListItem[]>([])
  const [olSearch, setOlSearch] = useState('')
  const [draftOlSearch, setDraftOlSearch] = useState('')
  const [olSortKey, setOlSortKey] = useState<OLSortKey>('date_added')
  const [olSortDir, setOlSortDir] = useState<SortDir>('desc')
  const [olApplied, setOlApplied] = useState<OrderListFilters>(OL_DEFAULT_FILTERS)
  const [olDraft, setOlDraft] = useState<OrderListFilters>(OL_DEFAULT_FILTERS)
  const [showOLFilter, setShowOLFilter] = useState(false)
  const [showOLAdd, setShowOLAdd] = useState(false)

  // Suppliers state
  const [supItems, setSupItems] = useState<Supplier[]>([])
  const [supSearch, setSupSearch] = useState('')
  const [draftSupSearch, setDraftSupSearch] = useState('')
  const [supSortKey, setSupSortKey] = useState<SupSortKey>('date_added')
  const [supSortDir, setSupSortDir] = useState<SortDir>('desc')
  const [supApplied, setSupApplied] = useState<SupplierFilters>(SUP_DEFAULT_FILTERS)
  const [supDraft, setSupDraft] = useState<SupplierFilters>(SUP_DEFAULT_FILTERS)
  const [showSupFilter, setShowSupFilter] = useState(false)
  const [showSupAdd, setShowSupAdd] = useState(false)
  const [agreementFiles, setAgreementFiles] = useState<Record<string, AgreementFile>>({})
  const [agreementModal, setAgreementModal] = useState<{ id: string; name: string } | null>(null)
  const [itemsModal, setItemsModal] = useState<Supplier | null>(null)
  const [editInvItem, setEditInvItem] = useState<InventoryItem | null>(null)

  // Action Log state
  const [actionLog, setActionLog] = useState<ActionLogEntry[]>([])
  const [logApplied, setLogApplied] = useState<ActionLogFilters>(LOG_DEFAULT_FILTERS)
  const [logDraft, setLogDraft] = useState<ActionLogFilters>(LOG_DEFAULT_FILTERS)
  const [showLogFilter, setShowLogFilter] = useState(false)

  // Live data loading state
  const [liveLoading, setLiveLoading] = useState(false)
  const [liveError, setLiveError] = useState<string | null>(null)

  const fetchLiveData = useCallback(async () => {
    setLiveLoading(true)
    setLiveError(null)
    try {
      const [inv, ol, sup, log] = await Promise.all([
        getInventoryItems(),
        getOrderListItems(),
        getSuppliers(),
        getInventoryActionLog(),
      ])
      setInvItems(inv)
      setOlItems(ol)
      setSupItems(sup)
      setActionLog(log.map((e) => ({
        id: e.id,
        tab: 'inventory' as LogTab,
        action: e.action === 'create' ? 'add' as LogAction : e.action === 'update' ? 'edit' as LogAction : 'delete' as LogAction,
        item_name: e.item_name,
        field: e.field ?? undefined,
        from_value: e.from_value ?? undefined,
        to_value: e.to_value ?? undefined,
        changed_at: e.created_at,
      })))
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load data'
      setLiveError(message)
      showToast(message, 'error')
    } finally {
      setLiveLoading(false)
    }
  }, [showToast])

  useEffect(() => {
    fetchLiveData()
  }, [fetchLiveData])

  function addLog(tab: LogTab, action: LogAction, item_name: string, field?: string, from_value?: string, to_value?: string) {
    setActionLog((prev) => [{
      id: `log-${Date.now()}-${Math.random()}`,
      tab, action, item_name,
      field, from_value, to_value,
      changed_at: new Date().toISOString(),
    }, ...prev])
  }

  const invFilterCount = countInvFilters(invApplied) + (invSearch ? 1 : 0)
  const olFilterCount = countOLFilters(olApplied) + (olSearch ? 1 : 0)
  const supFilterCount = countSupFilters(supApplied) + (supSearch ? 1 : 0)

  const handleInvSort = (key: InvSortKey) => {
    if (invSortKey === key) setInvSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setInvSortKey(key); setInvSortDir('asc') }
  }

  const handleOLSort = (key: OLSortKey) => {
    if (olSortKey === key) setOlSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setOlSortKey(key); setOlSortDir('asc') }
  }

  const filteredInv = useMemo(() => {
    const r = invItems.filter((item) => {
      const q = invSearch.toLowerCase()
      if (q && !item.item.toLowerCase().includes(q) && !item.supplier.toLowerCase().includes(q)) return false
      if (invApplied.item && !item.item.toLowerCase().includes(invApplied.item.toLowerCase())) return false
      if (invApplied.color && !item.color.toLowerCase().includes(invApplied.color.toLowerCase())) return false
      if (invApplied.form && !item.form.toLowerCase().includes(invApplied.form.toLowerCase())) return false
      if (invApplied.supplier && !item.supplier.toLowerCase().includes(invApplied.supplier.toLowerCase())) return false
      if (invApplied.position && !item.position.toLowerCase().includes(invApplied.position.toLowerCase())) return false
      if (invApplied.quantityMin && item.quantity < Number(invApplied.quantityMin)) return false
      if (invApplied.quantityMax && item.quantity > Number(invApplied.quantityMax)) return false
      if (invApplied.priceMin && item.price_per_unit < Number(invApplied.priceMin) * 100) return false
      if (invApplied.priceMax && item.price_per_unit > Number(invApplied.priceMax) * 100) return false
      if (invApplied.dateFrom && item.date_added < `${invApplied.dateFrom}T00:00:00Z`) return false
      if (invApplied.dateTo && item.date_added > `${invApplied.dateTo}T23:59:59Z`) return false
      return true
    })
    return [...r].sort((a, b) => {
      let av: number | string, bv: number | string
      if (invSortKey === 'total') { av = a.quantity * a.price_per_unit; bv = b.quantity * b.price_per_unit }
      else if (invSortKey === 'item') { av = a.item.toLowerCase(); bv = b.item.toLowerCase() }
      else if (invSortKey === 'date_added') { av = a.date_added; bv = b.date_added }
      else { av = (a as unknown as Record<string, number>)[invSortKey]; bv = (b as unknown as Record<string, number>)[invSortKey] }
      if (av < bv) return invSortDir === 'asc' ? -1 : 1
      if (av > bv) return invSortDir === 'asc' ? 1 : -1
      return 0
    })
  }, [invItems, invSearch, invApplied, invSortKey, invSortDir])

  const filteredOL = useMemo(() => {
    const r = olItems.filter((item) => {
      const q = olSearch.toLowerCase()
      if (q && !item.item.toLowerCase().includes(q) && !item.comments.toLowerCase().includes(q)) return false
      if (olApplied.item && !item.item.toLowerCase().includes(olApplied.item.toLowerCase())) return false
      if (olApplied.color && !item.color.toLowerCase().includes(olApplied.color.toLowerCase())) return false
      if (olApplied.form && !item.form.toLowerCase().includes(olApplied.form.toLowerCase())) return false
      if (olApplied.position && !item.position.toLowerCase().includes(olApplied.position.toLowerCase())) return false
      if (olApplied.comments && !item.comments.toLowerCase().includes(olApplied.comments.toLowerCase())) return false
      if (olApplied.quantityMin && item.quantity < Number(olApplied.quantityMin)) return false
      if (olApplied.quantityMax && item.quantity > Number(olApplied.quantityMax)) return false
      if (olApplied.dateFrom && item.date_added < `${olApplied.dateFrom}T00:00:00Z`) return false
      if (olApplied.dateTo && item.date_added > `${olApplied.dateTo}T23:59:59Z`) return false
      return true
    })
    return [...r].sort((a, b) => {
      let av: number | string, bv: number | string
      if (olSortKey === 'item') { av = a.item.toLowerCase(); bv = b.item.toLowerCase() }
      else if (olSortKey === 'date_added') { av = a.date_added; bv = b.date_added }
      else { av = a.quantity; bv = b.quantity }
      if (av < bv) return olSortDir === 'asc' ? -1 : 1
      if (av > bv) return olSortDir === 'asc' ? 1 : -1
      return 0
    })
  }, [olItems, olSearch, olApplied, olSortKey, olSortDir])

  const handleSupSort = (key: SupSortKey) => {
    if (supSortKey === key) setSupSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSupSortKey(key); setSupSortDir('asc') }
  }

  const filteredSup = useMemo(() => {
    const r = supItems.filter((s) => {
      const q = supSearch.toLowerCase()
      if (q && !s.company_name.toLowerCase().includes(q) && !s.country.toLowerCase().includes(q)) return false
      if (supApplied.company_name && !s.company_name.toLowerCase().includes(supApplied.company_name.toLowerCase())) return false
      if (supApplied.country && !s.country.toLowerCase().includes(supApplied.country.toLowerCase())) return false
      if (supApplied.status && s.status !== supApplied.status) return false
      if (supApplied.delivery_time && !s.delivery_time.toLowerCase().includes(supApplied.delivery_time.toLowerCase())) return false
      if (supApplied.payment_terms && !s.payment_terms.toLowerCase().includes(supApplied.payment_terms.toLowerCase())) return false
      if (supApplied.dateFrom && s.date_added < `${supApplied.dateFrom}T00:00:00Z`) return false
      if (supApplied.dateTo && s.date_added > `${supApplied.dateTo}T23:59:59Z`) return false
      return true
    })
    return [...r].sort((a, b) => {
      const av = supSortKey === 'company_name' ? a.company_name.toLowerCase() : supSortKey === 'country' ? a.country.toLowerCase() : a.date_added
      const bv = supSortKey === 'company_name' ? b.company_name.toLowerCase() : supSortKey === 'country' ? b.country.toLowerCase() : b.date_added
      if (av < bv) return supSortDir === 'asc' ? -1 : 1
      if (av > bv) return supSortDir === 'asc' ? 1 : -1
      return 0
    })
  }, [supItems, supSearch, supApplied, supSortKey, supSortDir])

  const logFilterCount = countLogFilters(logApplied)

  const filteredLog = useMemo(() => {
    return actionLog.filter((e) => {
      if (logApplied.tab && e.tab !== logApplied.tab) return false
      if (logApplied.action && e.action !== logApplied.action) return false
      if (logApplied.item_name && !e.item_name.toLowerCase().includes(logApplied.item_name.toLowerCase())) return false
      if (logApplied.dateFrom && e.changed_at < `${logApplied.dateFrom}T00:00:00Z`) return false
      if (logApplied.dateTo && e.changed_at > `${logApplied.dateTo}T23:59:59Z`) return false
      return true
    })
  }, [actionLog, logApplied])

  const supTh = (key: SupSortKey, label: string) => (
    <button type="button" onClick={() => handleSupSort(key)} className="flex items-center whitespace-nowrap font-medium hover:text-stone-700">
      {label}<SortIcon active={supSortKey === key} dir={supSortDir} />
    </button>
  )

  const invTh = (key: InvSortKey, label: string) => (
    <button type="button" onClick={() => handleInvSort(key)} className="flex items-center whitespace-nowrap font-medium hover:text-stone-700">
      {label}<SortIcon active={invSortKey === key} dir={invSortDir} />
    </button>
  )

  const olTh = (key: OLSortKey, label: string) => (
    <button type="button" onClick={() => handleOLSort(key)} className="flex items-center whitespace-nowrap font-medium hover:text-stone-700">
      {label}<SortIcon active={olSortKey === key} dir={olSortDir} />
    </button>
  )

  return (
    <div className="space-y-4">
      {/* Title + active tab toolbar on one line */}
      <div className="flex items-center gap-2">
        <h1 className="text-xl sm:text-2xl font-bold text-stone-800 shrink-0">Inventory</h1>
        <div className="ml-auto flex items-center gap-2">
          {/* Filter */}
          {activeTab !== 'action-log' && (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (activeTab === 'inventory') { setInvDraft(invApplied); setDraftInvSearch(invSearch); setShowInvFilter(true) }
                  else if (activeTab === 'order-list') { setOlDraft(olApplied); setDraftOlSearch(olSearch); setShowOLFilter(true) }
                  else { setSupDraft(supApplied); setDraftSupSearch(supSearch); setShowSupFilter(true) }
                }}
                className={`flex items-center justify-center rounded-xl border p-2.5 transition-colors ${
                  (activeTab === 'inventory' ? invFilterCount : activeTab === 'order-list' ? olFilterCount : supFilterCount) > 0
                    ? 'border-amber-400 bg-amber-50 text-amber-700'
                    : 'border-stone-200 bg-white text-stone-500 hover:bg-stone-50'
                }`}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
                </svg>
              </button>
              {(activeTab === 'inventory' ? invFilterCount : activeTab === 'order-list' ? olFilterCount : supFilterCount) > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-600 text-[10px] font-bold text-white">
                  {activeTab === 'inventory' ? invFilterCount : activeTab === 'order-list' ? olFilterCount : supFilterCount}
                </span>
              )}
            </div>
          )}
          {/* Add button */}
          {activeTab !== 'action-log' && can('inventory.add') && (
            <button
              type="button"
              onClick={() => {
                if (activeTab === 'inventory') setShowInvAdd(true)
                else if (activeTab === 'order-list') setShowOLAdd(true)
                else setShowSupAdd(true)
              }}
              className="flex items-center gap-1.5 rounded-xl bg-amber-600 px-3 sm:px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 transition-all shadow-sm hover:shadow-md"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              <span className="hidden sm:inline">Add</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-stone-200 overflow-x-auto whitespace-nowrap scrollbar-none -mt-2">
        {(['inventory', 'order-list', 'suppliers', 'action-log'] as ActiveTab[]).map((tab) => {
          const label = tab === 'inventory' ? 'Inventory' : tab === 'order-list' ? 'Order List' : tab === 'suppliers' ? 'Suppliers' : 'Action Log'
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`mr-1 px-4 py-2.5 text-sm border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-amber-600 text-amber-700 font-semibold'
                  : 'border-transparent text-stone-400 hover:text-stone-600 font-medium'
              }`}
            >
              {label}
              {tab === 'action-log' && actionLog.length > 0 && (
                <span className="ml-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-100 px-1 text-[10px] font-bold text-amber-700">{actionLog.length}</span>
              )}
            </button>
          )
        })}
      </div>

      {/* ── Live data loading / error banner ── */}
      {liveLoading && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" /><path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="opacity-75" /></svg>
          Loading live data…
        </div>
      )}
      {liveError && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>Failed to load live data: {liveError}</span>
          <button type="button" onClick={fetchLiveData} className="ml-3 rounded-xl bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-700 transition-all">Retry</button>
        </div>
      )}

      {/* ── INVENTORY TAB ── */}
      {activeTab === 'inventory' && (
        <>
          {invFilterCount > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {invApplied.item && <Chip label={`Item: ${invApplied.item}`} onRemove={() => setInvApplied({ ...invApplied, item: '' })} />}
              {invApplied.color && <Chip label={`Color: ${invApplied.color}`} onRemove={() => setInvApplied({ ...invApplied, color: '' })} />}
              {invApplied.form && <Chip label={`Form: ${invApplied.form}`} onRemove={() => setInvApplied({ ...invApplied, form: '' })} />}
              {invApplied.supplier && <Chip label={`Supplier: ${invApplied.supplier}`} onRemove={() => setInvApplied({ ...invApplied, supplier: '' })} />}
              {invApplied.position && <Chip label={`Position: ${invApplied.position}`} onRemove={() => setInvApplied({ ...invApplied, position: '' })} />}
              {(invApplied.quantityMin || invApplied.quantityMax) && <Chip label={`Qty: ${invApplied.quantityMin || '0'} – ${invApplied.quantityMax || '∞'}`} onRemove={() => setInvApplied({ ...invApplied, quantityMin: '', quantityMax: '' })} />}
              {(invApplied.priceMin || invApplied.priceMax) && <Chip label={`Price: €${invApplied.priceMin || '0'} – €${invApplied.priceMax || '∞'}`} onRemove={() => setInvApplied({ ...invApplied, priceMin: '', priceMax: '' })} />}
              {(invApplied.dateFrom || invApplied.dateTo) && <Chip label={`Date: ${invApplied.dateFrom || '…'} – ${invApplied.dateTo || '…'}`} onRemove={() => setInvApplied({ ...invApplied, dateFrom: '', dateTo: '' })} />}
              <button onClick={() => setInvApplied(INV_DEFAULT_FILTERS)} className="text-xs text-stone-400 hover:text-stone-700">Clear all</button>
            </div>
          )}

          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-[11px] font-semibold uppercase tracking-wider text-stone-400 bg-stone-50/80">
                  <th className="px-4 py-3">{invTh('item', 'Item')}</th>
                  <th className="px-4 py-3">{invTh('quantity', 'Qty')}</th>
                  <th className="px-4 py-3 font-medium">Position</th>
                  <th className="px-4 py-3 font-medium">Weight</th>
                  <th className="px-4 py-3 font-medium">Length</th>
                  <th className="px-4 py-3 font-medium">Color</th>
                  <th className="px-4 py-3 font-medium">Form</th>
                  <th className="px-4 py-3">{invTh('date_added', 'Date Added')}</th>
                  <th className="px-4 py-3 font-medium">Supplier</th>
                  {canSee('inventory.price_per_unit') && <th className="px-4 py-3">{invTh('price_per_unit', 'Price/unit')}</th>}
                  {canSee('inventory.total') && <th className="px-4 py-3">{invTh('total', 'Total')}</th>}
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredInv.length === 0 ? (
                  <tr><td colSpan={12} className="px-4 py-10 text-center text-stone-400">No inventory items yet.</td></tr>
                ) : (
                  filteredInv.map((item) => (
                    <tr key={item.id} className="border-b border-stone-100 hover:bg-amber-50/30 transition-colors">
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-stone-900">{item.item}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-stone-700">{item.quantity}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-stone-500">{item.position || '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-stone-500">{item.weight || '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-stone-500">{item.length || '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-stone-500">{item.color || '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-stone-500">{item.form || '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-stone-500">{formatDate(item.date_added)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-stone-500">{item.supplier || '—'}</td>
                      {canSee('inventory.price_per_unit') && <td className="whitespace-nowrap px-4 py-3 text-stone-700">{formatPrice(item.price_per_unit)}</td>}
                      {canSee('inventory.total') && <td className="whitespace-nowrap px-4 py-3 font-semibold text-stone-900">{formatPrice(item.quantity * item.price_per_unit)}</td>}
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="Edit"
                            onClick={() => setEditInvItem(item)}
                            className="rounded-lg p-1.5 text-stone-400 hover:bg-amber-50 hover:text-amber-600 transition-colors"
                          >
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125" />
                            </svg>
                          </button>
                          <DeleteBtn onClick={async () => {
                            try {
                              await deleteInventoryItem(item.id)
                              await logInventoryAction(item.id, item.item, 'delete', authUser?.id).catch(() => {})
                              setInvItems((p) => p.filter((i) => i.id !== item.id))
                              addLog('inventory', 'delete', item.item)
                              showToast('Item removed', 'info')
                            } catch (err) {
                              showToast(err instanceof Error ? err.message : 'Failed to delete item', 'error')
                            }
                          }} />
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {showInvFilter && <InvFilterModal draft={invDraft} setDraft={setInvDraft} search={draftInvSearch} onSearchChange={setDraftInvSearch} onApply={() => { setInvApplied(invDraft); setInvSearch(draftInvSearch); setShowInvFilter(false) }} onReset={() => { setInvDraft(INV_DEFAULT_FILTERS); setDraftInvSearch('') }} onClose={() => setShowInvFilter(false)} />}
          {editInvItem && (
            <InvEditModal
              item={editInvItem}
              onSave={async (updated, changes) => {
                try {
                  let supplierId: string | null = null

                  if (updated.supplier.trim()) {
                    const { id, created, supplier: sup } = await findOrCreateSupplier(updated.supplier)
                    supplierId = id
                    if (created) {
                      setSupItems((p) => [sup, ...p])
                      addLog('suppliers', 'add', sup.company_name)
                      showToast(`Supplier "${sup.company_name}" created`, 'success')
                    }
                  }

                  const result = await updateInventoryItem(updated.id, {
                    item: updated.item,
                    quantity: updated.quantity,
                    position: updated.position,
                    weight: updated.weight,
                    length: updated.length,
                    color: updated.color,
                    form: updated.form,
                    supplier: updated.supplier,
                    price_per_unit: updated.price_per_unit,
                    supplier_id: supplierId,
                  })
                  setInvItems((p) => p.map((i) => i.id === result.id ? result : i))
                  for (const c of changes) {
                    await logInventoryAction(updated.id, updated.item, 'update', authUser?.id, c.field, c.from, c.to).catch(() => {})
                  }
                  if (changes.length === 0) {
                    await logInventoryAction(updated.id, updated.item, 'update', authUser?.id).catch(() => {})
                  }
                  changes.forEach((c) => addLog('inventory', 'edit', updated.item, c.field, c.from, c.to))
                  if (changes.length === 0) addLog('inventory', 'edit', updated.item)
                  setEditInvItem(null)
                  showToast('Item updated', 'success')
                } catch (err) {
                  showToast(err instanceof Error ? err.message : 'Failed to update item', 'error')
                }
              }}
              onClose={() => setEditInvItem(null)}
            />
          )}
          {showInvAdd && <InvAddModal onAdd={async (item) => {
            try {
              let supplierId: string | null = null

              // Auto-create supplier if name is provided
              if (item.supplier.trim()) {
                const { id, created, supplier: sup } = await findOrCreateSupplier(item.supplier)
                supplierId = id
                if (created) {
                  setSupItems((p) => [sup, ...p])
                  addLog('suppliers', 'add', sup.company_name)
                  showToast(`Supplier "${sup.company_name}" created`, 'success')
                }
              }

              const result = await createInventoryItem({
                item: item.item,
                quantity: item.quantity,
                position: item.position,
                weight: item.weight,
                length: item.length,
                color: item.color,
                form: item.form,
                supplier: item.supplier,
                price_per_unit: item.price_per_unit,
                supplier_id: supplierId,
              })
              await logInventoryAction(result.id, result.item, 'create', authUser?.id).catch(() => {})
              setInvItems((p) => [result, ...p])
              addLog('inventory', 'add', result.item)
              setShowInvAdd(false)
              showToast('Item added to inventory', 'success')
            } catch (err) {
              showToast(err instanceof Error ? err.message : 'Failed to add item', 'error')
            }
          }} onClose={() => setShowInvAdd(false)} />}
        </>
      )}

      {/* ── ORDER LIST TAB ── */}
      {activeTab === 'order-list' && (
        <>
          {olFilterCount > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {olApplied.item && <Chip label={`Item: ${olApplied.item}`} onRemove={() => setOlApplied({ ...olApplied, item: '' })} />}
              {olApplied.color && <Chip label={`Color: ${olApplied.color}`} onRemove={() => setOlApplied({ ...olApplied, color: '' })} />}
              {olApplied.form && <Chip label={`Form: ${olApplied.form}`} onRemove={() => setOlApplied({ ...olApplied, form: '' })} />}
              {olApplied.position && <Chip label={`Position: ${olApplied.position}`} onRemove={() => setOlApplied({ ...olApplied, position: '' })} />}
              {olApplied.comments && <Chip label={`Comments: ${olApplied.comments}`} onRemove={() => setOlApplied({ ...olApplied, comments: '' })} />}
              {(olApplied.quantityMin || olApplied.quantityMax) && <Chip label={`Qty: ${olApplied.quantityMin || '0'} – ${olApplied.quantityMax || '∞'}`} onRemove={() => setOlApplied({ ...olApplied, quantityMin: '', quantityMax: '' })} />}
              {(olApplied.dateFrom || olApplied.dateTo) && <Chip label={`Date: ${olApplied.dateFrom || '…'} – ${olApplied.dateTo || '…'}`} onRemove={() => setOlApplied({ ...olApplied, dateFrom: '', dateTo: '' })} />}
              <button onClick={() => setOlApplied(OL_DEFAULT_FILTERS)} className="text-xs text-stone-400 hover:text-stone-700">Clear all</button>
            </div>
          )}

          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-[11px] font-semibold uppercase tracking-wider text-stone-400 bg-stone-50/80">
                  <th className="px-4 py-3">{olTh('item', 'Item')}</th>
                  <th className="px-4 py-3">{olTh('quantity', 'Qty')}</th>
                  <th className="px-4 py-3 font-medium">Position</th>
                  <th className="px-4 py-3 font-medium">Weight</th>
                  <th className="px-4 py-3 font-medium">Length</th>
                  <th className="px-4 py-3 font-medium">Color</th>
                  <th className="px-4 py-3 font-medium">Form</th>
                  <th className="px-4 py-3">{olTh('date_added', 'Date Added')}</th>
                  <th className="px-4 py-3 font-medium">Comments</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredOL.length === 0 ? (
                  <tr><td colSpan={10} className="px-4 py-10 text-center text-stone-400">No orders in the list yet.</td></tr>
                ) : (
                  filteredOL.map((item) => (
                    <tr key={item.id} className="border-b border-stone-100 hover:bg-amber-50/30 transition-colors">
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-stone-900">{item.item}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-stone-700">{item.quantity}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-stone-500">{item.position || '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-stone-500">{item.weight || '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-stone-500">{item.length || '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-stone-500">{item.color || '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-stone-500">{item.form || '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-stone-500">{formatDate(item.date_added)}</td>
                      <td className="max-w-[200px] truncate px-4 py-3 text-stone-500" title={item.comments}>{item.comments || '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <DeleteBtn onClick={async () => {
                        try {
                          await deleteOrderListItem(item.id)
                          setOlItems((p) => p.filter((i) => i.id !== item.id))
                          addLog('order-list', 'delete', item.item)
                          showToast('Item removed', 'info')
                        } catch (err) {
                          showToast(err instanceof Error ? err.message : 'Failed to delete item', 'error')
                        }
                      }} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {showOLFilter && <OLFilterModal draft={olDraft} setDraft={setOlDraft} search={draftOlSearch} onSearchChange={setDraftOlSearch} onApply={() => { setOlApplied(olDraft); setOlSearch(draftOlSearch); setShowOLFilter(false) }} onReset={() => { setOlDraft(OL_DEFAULT_FILTERS); setDraftOlSearch('') }} onClose={() => setShowOLFilter(false)} />}
          {showOLAdd && <OLAddModal onAdd={async (item) => {
            try {
              const result = await createOrderListItem({
                item: item.item,
                quantity: item.quantity,
                position: item.position,
                weight: item.weight,
                length: item.length,
                color: item.color,
                form: item.form,
                comments: item.comments,
              })
              setOlItems((p) => [result, ...p])
              addLog('order-list', 'add', result.item)
              setShowOLAdd(false)
              showToast('Item added to order list', 'success')
            } catch (err) {
              showToast(err instanceof Error ? err.message : 'Failed to add item', 'error')
            }
          }} onClose={() => setShowOLAdd(false)} />}
        </>
      )}

      {/* ── SUPPLIERS TAB ── */}
      {activeTab === 'suppliers' && (
        <>
          {supFilterCount > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {supApplied.company_name && <Chip label={`Company: ${supApplied.company_name}`} onRemove={() => setSupApplied({ ...supApplied, company_name: '' })} />}
              {supApplied.country && <Chip label={`Country: ${supApplied.country}`} onRemove={() => setSupApplied({ ...supApplied, country: '' })} />}
              {supApplied.status && <Chip label={`Status: ${supApplied.status}`} onRemove={() => setSupApplied({ ...supApplied, status: '' })} />}
              {supApplied.delivery_time && <Chip label={`Delivery: ${supApplied.delivery_time}`} onRemove={() => setSupApplied({ ...supApplied, delivery_time: '' })} />}
              {supApplied.payment_terms && <Chip label={`Terms: ${supApplied.payment_terms}`} onRemove={() => setSupApplied({ ...supApplied, payment_terms: '' })} />}
              {(supApplied.dateFrom || supApplied.dateTo) && <Chip label={`Date: ${supApplied.dateFrom || '…'} – ${supApplied.dateTo || '…'}`} onRemove={() => setSupApplied({ ...supApplied, dateFrom: '', dateTo: '' })} />}
              <button onClick={() => setSupApplied(SUP_DEFAULT_FILTERS)} className="text-xs text-stone-400 hover:text-stone-700">Clear all</button>
            </div>
          )}

          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
            <table className="w-full min-w-[1000px] text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-[11px] font-semibold uppercase tracking-wider text-stone-400 bg-stone-50/80">
                  <th className="px-4 py-3">{supTh('company_name', 'Company')}</th>
                  <th className="px-4 py-3">{supTh('country', 'Country')}</th>
                  <th className="px-4 py-3 font-medium">Items</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium">Manager</th>
                  <th className="px-4 py-3 font-medium">Delivery time</th>
                  <th className="px-4 py-3 font-medium">Payment terms</th>
                  <th className="px-4 py-3 font-medium">Discount</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3">{supTh('date_added', 'Date Added')}</th>
                  <th className="px-4 py-3 font-medium">Agreement</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredSup.length === 0 ? (
                  <tr><td colSpan={12} className="px-4 py-10 text-center text-stone-400">No suppliers found.</td></tr>
                ) : filteredSup.map((s) => (
                  <tr key={s.id} className="border-b border-stone-100 hover:bg-amber-50/30 transition-colors">
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="font-medium text-stone-900">{s.company_name}</div>
                      {s.website && <a href={s.website} target="_blank" rel="noopener noreferrer" className="text-xs text-amber-600 hover:underline">{s.website.replace(/^https?:\/\//, '')}</a>}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-stone-600">{s.country || '—'}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {s.items_offered.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => setItemsModal(s)}
                          className="flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-600 transition-colors hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800"
                        >
                          <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-amber-100 text-[10px] font-bold text-amber-700">{s.items_offered.length}</span>
                          Show
                        </button>
                      ) : (
                        <span className="text-xs text-stone-400">—</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-stone-500">
                      {s.phone ? <a href={`tel:${s.phone}`} className="hover:text-stone-800">{s.phone}</a> : '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-stone-500">
                      {s.manager ? <span title={s.manager.contact}>{s.manager.name}</span> : '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-stone-500">{s.delivery_time || '—'}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-stone-500">{s.payment_terms || '—'}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-stone-500">{s.discount || '—'}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        s.status === 'active' ? 'bg-green-50 text-green-700' :
                        s.status === 'inactive' ? 'bg-stone-100 text-stone-600' :
                        'bg-red-50 text-red-600'
                      }`}>
                        {s.status.charAt(0).toUpperCase() + s.status.slice(1)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-stone-500">{formatDate(s.date_added)}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {agreementFiles[s.id] ? (
                        <button
                          type="button"
                          onClick={() => setAgreementModal({ id: s.id, name: s.company_name })}
                          className="flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800"
                          title={agreementFiles[s.id].name}
                        >
                          <svg className="h-3.5 w-3.5 shrink-0 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                          </svg>
                          <span className="max-w-[110px] truncate">{agreementFiles[s.id].name}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setAgreementModal({ id: s.id, name: s.company_name })}
                          className="flex items-center gap-1 rounded-xl border border-dashed border-stone-300 px-2.5 py-1.5 text-xs font-medium text-stone-400 transition-colors hover:border-amber-400 hover:bg-amber-50 hover:text-amber-700"
                        >
                          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                          </svg>
                          Add
                        </button>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <DeleteBtn onClick={async () => {
                        try {
                          await deleteSupplier(s.id)
                          setSupItems((p) => p.filter((i) => i.id !== s.id))
                          addLog('suppliers', 'delete', s.company_name)
                          showToast('Supplier removed', 'info')
                        } catch (err) {
                          showToast(err instanceof Error ? err.message : 'Failed to delete supplier', 'error')
                        }
                      }} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {showSupFilter && <SupFilterModal draft={supDraft} setDraft={setSupDraft} search={draftSupSearch} onSearchChange={setDraftSupSearch} onApply={() => { setSupApplied(supDraft); setSupSearch(draftSupSearch); setShowSupFilter(false) }} onReset={() => { setSupDraft(SUP_DEFAULT_FILTERS); setDraftSupSearch('') }} onClose={() => setShowSupFilter(false)} />}
          {showSupAdd && <SupAddModal onAdd={async (item) => {
            try {
              const result = await createSupplier({
                company_name: item.company_name,
                website: item.website,
                country: item.country,
                address: item.address,
                phone: item.phone,
                manager: item.manager,
                discount: item.discount,
                payment_terms: item.payment_terms,
                min_order_value: item.min_order_value,
                delivery_time: item.delivery_time,
                shipping_from: item.shipping_from,
                incoterms: item.incoterms,
                items_offered: item.items_offered,
                agreement: item.agreement,
                notes: item.notes,
                status: item.status,
                last_order_date: item.last_order_date,
              })
              setSupItems((p) => [result, ...p])
              addLog('suppliers', 'add', result.company_name)
              setShowSupAdd(false)
              showToast('Supplier added', 'success')
            } catch (err) {
              showToast(err instanceof Error ? err.message : 'Failed to add supplier', 'error')
            }
          }} onClose={() => setShowSupAdd(false)} />}
          {itemsModal && <SupItemsModal supplier={itemsModal} onClose={() => setItemsModal(null)} />}
          {agreementModal && (
            <SupAgreementModal
              supplierId={agreementModal.id}
              supplierName={agreementModal.name}
              existing={agreementFiles[agreementModal.id] ?? null}
              onUpload={(id, file) => {
                setAgreementFiles((prev) => ({ ...prev, [id]: file }))
                setAgreementModal(null)
                showToast('Agreement uploaded', 'success')
              }}
              onRemove={(id) => {
                setAgreementFiles((prev) => { const n = { ...prev }; delete n[id]; return n })
                setAgreementModal(null)
                showToast('Agreement removed', 'info')
              }}
              onClose={() => setAgreementModal(null)}
            />
          )}
        </>
      )}

      {/* ── ACTION LOG TAB ── */}
      {activeTab === 'action-log' && (
        <>
          <div className="flex items-center justify-between">
            <p className="text-sm text-stone-500">{filteredLog.length} {filteredLog.length === 1 ? 'entry' : 'entries'}</p>
            <div className="relative">
              <button
                type="button"
                onClick={() => { setLogDraft(logApplied); setShowLogFilter(true) }}
                className={`flex items-center rounded-xl border px-3 py-2 transition-colors ${logFilterCount > 0 ? 'border-amber-400 bg-amber-50 text-amber-700' : 'border-stone-200 bg-white text-stone-500 hover:bg-stone-50'}`}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
                </svg>
              </button>
              {logFilterCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-600 text-[10px] font-bold text-white">{logFilterCount}</span>
              )}
            </div>
          </div>

          {logFilterCount > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {logApplied.tab && <Chip label={`Section: ${logApplied.tab}`} onRemove={() => setLogApplied({ ...logApplied, tab: '' })} />}
              {logApplied.action && <Chip label={`Action: ${logApplied.action}`} onRemove={() => setLogApplied({ ...logApplied, action: '' })} />}
              {logApplied.item_name && <Chip label={`Item: ${logApplied.item_name}`} onRemove={() => setLogApplied({ ...logApplied, item_name: '' })} />}
              {(logApplied.dateFrom || logApplied.dateTo) && <Chip label={`Date: ${logApplied.dateFrom || '…'} – ${logApplied.dateTo || '…'}`} onRemove={() => setLogApplied({ ...logApplied, dateFrom: '', dateTo: '' })} />}
              <button onClick={() => setLogApplied(LOG_DEFAULT_FILTERS)} className="text-xs text-stone-400 hover:text-stone-700">Clear all</button>
            </div>
          )}

          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-[11px] font-semibold uppercase tracking-wider text-stone-400 bg-stone-50/80">
                  <th className="px-4 py-3 font-medium">Section</th>
                  <th className="px-4 py-3 font-medium">Action</th>
                  <th className="px-4 py-3 font-medium">Item</th>
                  <th className="px-4 py-3 font-medium">Change</th>
                  <th className="px-4 py-3 font-medium">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredLog.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-10 text-center text-stone-400">No actions recorded yet. Changes will appear here as you add, edit, or delete items.</td></tr>
                ) : filteredLog.map((entry) => (
                  <tr key={entry.id} className="border-b border-stone-100 hover:bg-amber-50/30 transition-colors">
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="inline-flex rounded-full border border-stone-200 bg-stone-100 px-2 py-0.5 text-xs text-stone-600 capitalize">
                        {entry.tab === 'order-list' ? 'Order List' : entry.tab.charAt(0).toUpperCase() + entry.tab.slice(1)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                        entry.action === 'add' ? 'bg-green-50 text-green-700' :
                        entry.action === 'edit' ? 'bg-amber-50 text-amber-700' :
                        'bg-red-50 text-red-600'
                      }`}>
                        {entry.action === 'add' ? 'Added' : entry.action === 'edit' ? 'Edited' : 'Deleted'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-stone-900">{entry.item_name}</td>
                    <td className="px-4 py-3 text-stone-500 max-w-[260px]">
                      {entry.field ? (
                        <span>
                          <span className="font-medium text-stone-700">{entry.field}: </span>
                          {entry.from_value && <><span className="line-through text-stone-400">{entry.from_value}</span>{' → '}</>}
                          <span className="text-stone-800">{entry.to_value}</span>
                        </span>
                      ) : '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-stone-400 text-xs">{formatDate(entry.changed_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {showLogFilter && <LogFilterModal draft={logDraft} setDraft={setLogDraft} onApply={() => { setLogApplied(logDraft); setShowLogFilter(false) }} onReset={() => setLogDraft(LOG_DEFAULT_FILTERS)} onClose={() => setShowLogFilter(false)} />}
        </>
      )}
    </div>
  )
}
