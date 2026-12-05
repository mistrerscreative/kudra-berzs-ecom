import { useEffect, useState, useMemo, useRef } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { usePurchaseStore } from '../../stores/usePurchaseStore'
import type { PurchaseStatus } from '../../types/Purchase.types'
import type { Product } from '../../types/Product.types'
import type { PurchaseMode } from '../../types/Settings.types'
import type { EcommerceOrder, EcommerceOrderStatus, EcommerceOrderItem } from '../../types/EcommerceOrder.types'
import type { UnifiedOrder, UnifiedOrderStatus } from '../../types/UnifiedOrder.types'
import { purchaseToUnified, ecomOrderToUnified, getItemsSummary, getFirstImage, INQUIRY_STATUSES, ECOM_STATUSES } from '../../types/UnifiedOrder.types'
import { exportToCSV } from '../../utils/csv'
import { getClients } from '../../services/clients.service'
import { getProducts } from '../../services/products.service'
import { getPurchaseMode, setPurchaseMode } from '../../services/settings.service'
import { getAllEcommerceOrders, updateEcommerceOrderStatus } from '../../services/ecommerceOrder.service'
import type { Client } from '../../types/Client.types'
import { useUIStore } from '../../stores/useUIStore'

/* ── Constants ── */

type OrderType = 'inquiry' | 'ecommerce'

const INQUIRY_STATUS_STYLES: Record<PurchaseStatus, string> = {
  pending: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  contacted: 'bg-blue-50 text-blue-700 border-blue-200',
  confirmed: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  completed: 'bg-green-50 text-green-700 border-green-200',
  cancelled: 'bg-stone-100 text-stone-500 border-stone-200',
}

const ECOM_STATUS_STYLES: Record<EcommerceOrderStatus, string> = {
  pending_payment: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  paid: 'bg-green-50 text-green-700 border-green-200',
  processing: 'bg-blue-50 text-blue-700 border-blue-200',
  shipped: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-stone-100 text-stone-500 border-stone-200',
  refunded: 'bg-gray-100 text-gray-500 border-gray-200',
}

const INQUIRY_LEFT_BORDER: Record<PurchaseStatus, string> = {
  pending: 'border-l-yellow-400',
  contacted: 'border-l-blue-400',
  confirmed: 'border-l-indigo-400',
  completed: 'border-l-green-500',
  cancelled: 'border-l-stone-300',
}

const ECOM_LEFT_BORDER: Record<EcommerceOrderStatus, string> = {
  pending_payment: 'border-l-yellow-400',
  paid: 'border-l-green-500',
  processing: 'border-l-blue-400',
  shipped: 'border-l-indigo-400',
  delivered: 'border-l-emerald-500',
  cancelled: 'border-l-stone-300',
  refunded: 'border-l-gray-300',
}

const INQUIRY_BAR_COLORS: Record<PurchaseStatus, string> = {
  pending: 'bg-yellow-400',
  contacted: 'bg-blue-400',
  confirmed: 'bg-indigo-400',
  completed: 'bg-green-500',
  cancelled: 'bg-stone-300',
}

const ECOM_BAR_COLORS: Record<EcommerceOrderStatus, string> = {
  pending_payment: 'bg-yellow-400',
  paid: 'bg-green-500',
  processing: 'bg-blue-400',
  shipped: 'bg-indigo-400',
  delivered: 'bg-emerald-500',
  cancelled: 'bg-stone-300',
  refunded: 'bg-gray-300',
}

function getStatusStyle(order: UnifiedOrder): string {
  if (order.type === 'inquiry') return INQUIRY_STATUS_STYLES[order.original.status]
  return ECOM_STATUS_STYLES[order.original.status]
}

function getLeftBorder(order: UnifiedOrder): string {
  if (order.type === 'inquiry') return INQUIRY_LEFT_BORDER[order.original.status]
  return ECOM_LEFT_BORDER[order.original.status]
}

/* ── Types ── */

type ViewMode = 'cards' | 'table'
type SortField = 'customerName' | 'items' | 'numericPrice' | 'status' | 'created_at'
type TypeFilter = 'all' | 'inquiry' | 'ecommerce'

interface FilterState {
  status: UnifiedOrderStatus | 'all'
  clientName: string
  product: string
  dateFrom: string
  dateTo: string
}

const DEFAULT_FILTERS: FilterState = { status: 'all', clientName: '', product: '', dateFrom: '', dateTo: '' }

/* ── Helpers ── */

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function formatShortDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(price)
}

function formatStatusLabel(status: string): string {
  return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

function hasActiveFilters(f: FilterState): boolean {
  return f.status !== 'all' || f.clientName !== '' || f.product !== '' || f.dateFrom !== '' || f.dateTo !== ''
}

function countActiveFilters(f: FilterState, search?: string, typeFilter?: TypeFilter): number {
  let n = 0
  if (f.status !== 'all') n++
  if (f.clientName) n++
  if (f.product) n++
  if (f.dateFrom || f.dateTo) n++
  if (search) n++
  if (typeFilter && typeFilter !== 'all') n++
  return n
}

/* ── Type Badge ── */

function TypeBadge({ type }: { type: OrderType }) {
  if (type === 'inquiry') {
    return <span className="inline-block rounded-full bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 text-[10px] font-medium tracking-wide">Inquiry</span>
  }
  return <span className="inline-block rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 text-[10px] font-medium tracking-wide">E-com</span>
}

/* ── Status Pipelines ── */

function InquiryPipeline({ orders, activeStatus, onStatusFilter }: { orders: UnifiedOrder[]; activeStatus: UnifiedOrderStatus | 'all'; onStatusFilter: (status: PurchaseStatus) => void }) {
  const inquiries = orders.filter((o) => o.type === 'inquiry')
  const total = inquiries.length
  const counts: Record<PurchaseStatus, number> = { pending: 0, contacted: 0, confirmed: 0, completed: 0, cancelled: 0 }
  for (const o of inquiries) counts[o.original.status as PurchaseStatus]++
  if (total === 0) return null

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-stone-400">Inquiry Pipeline</p>
        <span className="text-[10px] text-stone-400">{total} total</span>
      </div>
      <div className="flex h-2.5 rounded-full bg-stone-100 overflow-hidden">
        {INQUIRY_STATUSES.map((s) => {
          const pct = (counts[s] / total) * 100
          if (pct === 0) return null
          return <button key={s} onClick={() => onStatusFilter(s)} className={`${INQUIRY_BAR_COLORS[s]} transition-opacity hover:opacity-80`} style={{ width: `${Math.max(pct, 2)}%` }} title={`${s}: ${counts[s]}`} />
        })}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
        {INQUIRY_STATUSES.map((s) => (
          <button key={s} onClick={() => onStatusFilter(s)} className={`flex items-center gap-1 text-[11px] transition-colors ${activeStatus === s ? 'font-bold text-stone-900' : 'text-stone-500 hover:text-stone-700'}`}>
            <span className={`h-2 w-2 rounded-full ${INQUIRY_BAR_COLORS[s]}`} />
            <span className="capitalize">{s}</span>
            <span className="text-stone-400">({counts[s]})</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function EcomPipeline({ orders, activeStatus, onStatusFilter }: { orders: UnifiedOrder[]; activeStatus: UnifiedOrderStatus | 'all'; onStatusFilter: (status: EcommerceOrderStatus) => void }) {
  const ecomOrders = orders.filter((o) => o.type === 'ecommerce')
  const total = ecomOrders.length
  const counts: Record<EcommerceOrderStatus, number> = { pending_payment: 0, paid: 0, processing: 0, shipped: 0, delivered: 0, cancelled: 0, refunded: 0 }
  for (const o of ecomOrders) counts[o.original.status as EcommerceOrderStatus]++
  if (total === 0) return null

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-stone-400">E-commerce Pipeline</p>
        <span className="text-[10px] text-stone-400">{total} total</span>
      </div>
      <div className="flex h-2.5 rounded-full bg-stone-100 overflow-hidden">
        {ECOM_STATUSES.map((s) => {
          const pct = (counts[s] / total) * 100
          if (pct === 0) return null
          return <button key={s} onClick={() => onStatusFilter(s)} className={`${ECOM_BAR_COLORS[s]} transition-opacity hover:opacity-80`} style={{ width: `${Math.max(pct, 2)}%` }} title={`${formatStatusLabel(s)}: ${counts[s]}`} />
        })}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
        {ECOM_STATUSES.map((s) => (
          <button key={s} onClick={() => onStatusFilter(s)} className={`flex items-center gap-1 text-[11px] transition-colors ${activeStatus === s ? 'font-bold text-stone-900' : 'text-stone-500 hover:text-stone-700'}`}>
            <span className={`h-2 w-2 rounded-full ${ECOM_BAR_COLORS[s]}`} />
            <span>{formatStatusLabel(s)}</span>
            <span className="text-stone-400">({counts[s]})</span>
          </button>
        ))}
      </div>
    </div>
  )
}

/* ── SearchableSelect ── */

function SearchableSelect({ value, onChange, options, placeholder }: { value: string; onChange: (val: string) => void; options: { value: string; label: string }[]; placeholder: string }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handle(e: MouseEvent) { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  const filtered = options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase()))
  const selected = options.find((o) => o.value === value)

  return (
    <div ref={ref} className="relative">
      <div className="flex items-center gap-1">
        <input type="text" placeholder={selected ? selected.label : placeholder} value={open ? query : (selected ? selected.label : '')} onFocus={() => { setOpen(true); setQuery('') }} onChange={(e) => { setQuery(e.target.value); setOpen(true) }} className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors" />
        {value && (<button type="button" onClick={() => { onChange(''); setQuery('') }} className="shrink-0 rounded-lg p-1 text-stone-400 hover:text-stone-600"><svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg></button>)}
      </div>
      {open && filtered.length > 0 && (
        <ul className="absolute z-10 mt-1 max-h-48 w-full overflow-y-auto rounded-xl border border-stone-200 bg-white shadow-lg">
          {filtered.map((o) => (<li key={o.value} onClick={() => { onChange(o.value); setOpen(false); setQuery('') }} className="cursor-pointer px-3 py-2 text-sm text-stone-700 hover:bg-amber-50 hover:text-amber-700">{o.label}</li>))}
        </ul>
      )}
    </div>
  )
}

/* ── Filter Modal ── */

function FilterModal({ draft, setDraft, clients, onApply, onReset, onClose, search, onSearchChange, typeFilter, onTypeFilterChange }: {
  draft: FilterState; setDraft: (f: FilterState) => void; clients: Client[]
  onApply: () => void; onReset: () => void; onClose: () => void
  search: string; onSearchChange: (v: string) => void
  typeFilter: TypeFilter; onTypeFilterChange: (t: TypeFilter) => void
}) {
  const update = (key: keyof FilterState, value: string) => setDraft({ ...draft, [key]: value })
  const clientOptions = clients.map((c) => ({ value: c.full_name, label: c.full_name }))

  const statusOptions: { value: string; label: string }[] = useMemo(() => {
    if (typeFilter === 'inquiry') return INQUIRY_STATUSES.map((s) => ({ value: s, label: formatStatusLabel(s) }))
    if (typeFilter === 'ecommerce') return ECOM_STATUSES.map((s) => ({ value: s, label: formatStatusLabel(s) }))
    return [
      ...INQUIRY_STATUSES.map((s) => ({ value: s, label: `${formatStatusLabel(s)} (Inquiry)` })),
      ...ECOM_STATUSES.filter((s) => s !== 'cancelled').map((s) => ({ value: s, label: `${formatStatusLabel(s)} (E-com)` })),
    ]
  }, [typeFilter])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="relative w-full max-w-xl rounded-2xl border border-stone-200 bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" /></svg>
            </div>
            <div><h2 className="text-sm font-semibold text-stone-900">Filter Orders</h2><p className="text-xs text-stone-400">Narrow down results</p></div>
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"><svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg></button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto px-6 py-5 space-y-6">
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
                placeholder="Search by name, email, product..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-9 pr-3 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
              />
            </div>
          </div>
          <div className="border-t border-stone-100" />
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">General</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2"><label className="mb-1 block text-xs font-medium text-stone-600">Client Name</label><SearchableSelect value={draft.clientName} onChange={(val) => update('clientName', val)} options={clientOptions} placeholder="Search by client..." /></div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Order Type</label>
                <select value={typeFilter} onChange={(e) => onTypeFilterChange(e.target.value as TypeFilter)} className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-700 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors">
                  <option value="all">All Types</option>
                  <option value="inquiry">Inquiries</option>
                  <option value="ecommerce">E-commerce</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Status</label>
                <select value={draft.status} onChange={(e) => update('status', e.target.value)} className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-700 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors">
                  <option value="all">Any status</option>
                  {statusOptions.map((o) => (<option key={o.value} value={o.value}>{o.label}</option>))}
                </select>
              </div>
              <div className="col-span-2"><label className="mb-1 block text-xs font-medium text-stone-600">Product</label><input type="text" placeholder="Search by product..." value={draft.product} onChange={(e) => update('product', e.target.value)} className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors" /></div>
            </div>
          </div>
          <div className="border-t border-stone-100" />
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Date Range</p>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="mb-1 block text-xs font-medium text-stone-600">From</label><input type="date" value={draft.dateFrom} onChange={(e) => update('dateFrom', e.target.value)} className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-800 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors" /></div>
              <div><label className="mb-1 block text-xs font-medium text-stone-600">To</label><input type="date" value={draft.dateTo} onChange={(e) => update('dateTo', e.target.value)} className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-800 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors" /></div>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-stone-100 px-6 py-4">
          <button type="button" onClick={onReset} className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-50">Reset All</button>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-50">Cancel</button>
            <button type="button" onClick={onApply} className="rounded-xl bg-amber-600 px-5 py-2 text-sm font-semibold text-white transition-all shadow-sm hover:bg-amber-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-1">Apply Filters</button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Inquiry Detail Modal ── */

function InquiryDetailModal({ order, product, onClose, onStatusChange, editNotes, setEditNotes, onSaveNotes, editId, setEditId }: {
  order: UnifiedOrder & { type: 'inquiry' }; product: Product | null; onClose: () => void
  onStatusChange: (id: string, status: PurchaseStatus) => void
  editNotes: string; setEditNotes: (n: string) => void; onSaveNotes: (id: string) => void
  editId: string | null; setEditId: (id: string | null) => void
}) {
  const purchase = order.original
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4" onClick={onClose}>
      <div className="relative w-full sm:max-w-lg max-h-[85vh] sm:max-h-[90vh] overflow-hidden rounded-t-2xl sm:rounded-2xl border border-stone-200 bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200 flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="shrink-0 flex items-center justify-between border-b border-stone-100 bg-white px-5 py-4 rounded-t-2xl">
          <div className="flex items-center gap-2.5">
            <TypeBadge type="inquiry" />
            <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${INQUIRY_STATUS_STYLES[purchase.status]}`}>{purchase.status}</span>
            <span className="text-xs text-stone-400">{formatDate(purchase.created_at)}</span>
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* Product */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 mb-2">Product</p>
            <div className="flex gap-3 rounded-xl border border-stone-100 bg-stone-50 p-3">
              <div className="h-16 w-16 shrink-0 rounded-lg bg-white border border-stone-200 flex items-center justify-center overflow-hidden">
                {product?.images[0] ? (
                  <img src={product.images[0]} alt={purchase.product_name} className="max-w-full max-h-full object-contain" />
                ) : (
                  <svg className="w-6 h-6 text-stone-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5M3.75 3h16.5" /></svg>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-stone-800 truncate">{purchase.product_name}</p>
                <p className="text-xs font-bold text-amber-700 mt-0.5">{purchase.product_price}</p>
                {product && (
                  <Link to="/admin/items" className="inline-flex items-center gap-1 text-[10px] text-amber-600 hover:text-amber-800 mt-1">
                    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" /></svg>
                    View in Items
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Customer */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 mb-2">Customer</p>
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-50 text-sm font-bold text-amber-700">
                  {purchase.customer_name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
                </div>
                <p className="text-sm font-semibold text-stone-800">{purchase.customer_name}</p>
              </div>
              <div className="grid grid-cols-1 gap-1.5 text-xs">
                <a href={`mailto:${purchase.customer_email}`} className="flex items-center gap-2 text-stone-600 hover:text-amber-700 transition-colors">
                  <svg className="h-3.5 w-3.5 shrink-0 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" /></svg>
                  {purchase.customer_email}
                </a>
                {purchase.customer_phone && (
                  <a href={`tel:${purchase.customer_phone}`} className="flex items-center gap-2 text-stone-600 hover:text-amber-700 transition-colors">
                    <svg className="h-3.5 w-3.5 shrink-0 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" /></svg>
                    {purchase.customer_phone}
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Message */}
          {purchase.message && (
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 mb-2">Message</p>
              <p className="text-sm text-stone-600 italic bg-stone-50 rounded-xl px-4 py-3 border border-stone-100">&ldquo;{purchase.message}&rdquo;</p>
            </div>
          )}

          {/* Admin Notes */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 mb-2">Admin Notes</p>
            {editId === purchase.id ? (
              <div className="flex gap-2">
                <input type="text" value={editNotes} onChange={(e) => setEditNotes(e.target.value)} placeholder="Add admin notes..." className="flex-1 rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-amber-400 focus:ring-1 focus:ring-amber-400 outline-none" onKeyDown={(e) => { if (e.key === 'Enter') onSaveNotes(purchase.id) }} autoFocus />
                <button onClick={() => onSaveNotes(purchase.id)} className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-medium text-white hover:bg-amber-700">Save</button>
                <button onClick={() => setEditId(null)} className="rounded-xl border border-stone-200 px-3 py-2 text-xs font-medium text-stone-600 hover:bg-stone-50">Cancel</button>
              </div>
            ) : purchase.admin_notes ? (
              <div className="flex items-start gap-2">
                <div className="flex-1 border-l-4 border-amber-400 bg-amber-50 px-4 py-2 rounded-r">
                  <p className="text-xs text-amber-700">{purchase.admin_notes}</p>
                </div>
                <button onClick={() => { setEditId(purchase.id); setEditNotes(purchase.admin_notes || '') }} className="shrink-0 rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-600">
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125" /></svg>
                </button>
              </div>
            ) : (
              <button onClick={() => { setEditId(purchase.id); setEditNotes('') }} className="text-xs text-stone-400 hover:text-amber-700 transition-colors">+ Add notes</button>
            )}
          </div>

          {/* Status */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 mb-2">Status</p>
            <select value={purchase.status} onChange={(e) => onStatusChange(purchase.id, e.target.value as PurchaseStatus)} className={`rounded-xl border px-3 py-2 text-sm font-medium focus:border-amber-400 outline-none capitalize ${INQUIRY_STATUS_STYLES[purchase.status]}`}>
              {INQUIRY_STATUSES.map((s) => (<option key={s} value={s}>{s}</option>))}
            </select>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── E-commerce Detail Modal ── */

function EcomDetailModal({ order, onClose, onStatusChange }: {
  order: UnifiedOrder & { type: 'ecommerce' }; onClose: () => void
  onStatusChange: (id: string, status: EcommerceOrderStatus) => void
}) {
  const ecom = order.original
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4" onClick={onClose}>
      <div className="relative w-full sm:max-w-lg max-h-[85vh] sm:max-h-[90vh] overflow-hidden rounded-t-2xl sm:rounded-2xl border border-stone-200 bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200 flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="shrink-0 flex items-center justify-between border-b border-stone-100 bg-white px-5 py-4 rounded-t-2xl">
          <div className="flex items-center gap-2.5">
            <TypeBadge type="ecommerce" />
            <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${ECOM_STATUS_STYLES[ecom.status]}`}>{formatStatusLabel(ecom.status)}</span>
            <span className="text-xs text-stone-400 font-mono">{ecom.order_number}</span>
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* Status control */}
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-stone-400 mb-2">Status</label>
            <select
              value={ecom.status}
              onChange={(e) => onStatusChange(ecom.id, e.target.value as EcommerceOrderStatus)}
              className={`rounded-xl border px-3 py-2 text-sm font-medium focus:border-amber-400 outline-none ${ECOM_STATUS_STYLES[ecom.status]}`}
            >
              {ECOM_STATUSES.map((s) => (<option key={s} value={s}>{formatStatusLabel(s)}</option>))}
            </select>
          </div>

          {/* Items */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 mb-2">Items</p>
            <div className="space-y-2">
              {(ecom.items as EcommerceOrderItem[]).map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-2 bg-stone-50 rounded-lg">
                  {item.image && (
                    <img src={item.image} alt={item.name} className="w-10 h-10 object-contain rounded" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-stone-900 truncate">{item.name}</p>
                    <p className="text-xs text-stone-500">Qty: {item.quantity} x {formatPrice(item.unit_price)}</p>
                  </div>
                  <p className="text-sm font-medium text-stone-900">{formatPrice(item.quantity * item.unit_price)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="space-y-1 text-sm">
            <div className="flex justify-between"><span className="text-stone-500">Subtotal</span><span>{formatPrice(ecom.subtotal)}</span></div>
            {ecom.shipping_cost !== null && (
              <div className="flex justify-between"><span className="text-stone-500">Shipping ({ecom.shipping_method})</span><span>{formatPrice(ecom.shipping_cost)}</span></div>
            )}
            {ecom.vat_amount !== null && (
              <div className="flex justify-between"><span className="text-stone-500">VAT ({ecom.vat_percent}%)</span><span>{formatPrice(ecom.vat_amount)}</span></div>
            )}
            <div className="flex justify-between font-medium border-t border-stone-200 pt-1">
              <span>Total</span><span>{formatPrice(ecom.total)}</span>
            </div>
          </div>

          {/* Customer */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 mb-2">Customer</p>
            <div className="text-sm space-y-0.5">
              <p className="text-stone-900">{ecom.shipping_name}</p>
              <p className="text-stone-500">{ecom.shipping_email}</p>
              {ecom.shipping_phone && <p className="text-stone-500">{ecom.shipping_phone}</p>}
            </div>
          </div>

          {/* Shipping address */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 mb-2">Shipping Address</p>
            <div className="text-sm text-stone-700">
              <p>{ecom.shipping_street}</p>
              <p>{ecom.shipping_city} {ecom.shipping_postal_code}</p>
              <p>{ecom.shipping_country}</p>
            </div>
          </div>

          {/* Tracking */}
          {ecom.shipping_tracking && (
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 mb-1">Tracking</p>
              <p className="text-sm text-indigo-600">{ecom.shipping_tracking}</p>
            </div>
          )}

          {/* Stripe */}
          {ecom.stripe_payment_intent_id && (
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 mb-1">Stripe Payment Intent</p>
              <p className="text-xs font-mono text-stone-600 break-all">{ecom.stripe_payment_intent_id}</p>
            </div>
          )}

          {/* DPD */}
          {ecom.dpd_label_url && (
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 mb-1">DPD Label</p>
              <a href={ecom.dpd_label_url} target="_blank" rel="noopener noreferrer" className="text-sm text-indigo-600 hover:underline">Download Label</a>
            </div>
          )}

          <p className="text-[10px] text-stone-300">{formatDate(ecom.created_at)}</p>
        </div>
      </div>
    </div>
  )
}

/* ── Table View ── */

function UnifiedTable({ orders, tableSort, setTableSort, editId, editNotes, setEditId, setEditNotes, confirmDelete, setConfirmDelete, onInquiryStatusChange, onEcomStatusChange, onSaveNotes, onDelete, productBySlug, onRowClick }: {
  orders: UnifiedOrder[]; tableSort: { field: SortField; dir: 'asc' | 'desc' }; setTableSort: (s: { field: SortField; dir: 'asc' | 'desc' }) => void
  editId: string | null; editNotes: string; setEditId: (id: string | null) => void; setEditNotes: (n: string) => void
  confirmDelete: string | null; setConfirmDelete: (id: string | null) => void
  onInquiryStatusChange: (id: string, status: PurchaseStatus) => void
  onEcomStatusChange: (id: string, status: EcommerceOrderStatus) => void
  onSaveNotes: (id: string) => void; onDelete: (id: string) => void
  productBySlug: Map<string, Product>; onRowClick: (o: UnifiedOrder) => void
}) {
  const sorted = useMemo(() => {
    const dir = tableSort.dir === 'asc' ? 1 : -1
    return [...orders].sort((a, b) => {
      if (tableSort.field === 'numericPrice') return (a.numericPrice - b.numericPrice) * dir
      if (tableSort.field === 'items') {
        const av = getItemsSummary(a)
        const bv = getItemsSummary(b)
        return av < bv ? -dir : av > bv ? dir : 0
      }
      const field = tableSort.field as 'customerName' | 'status' | 'created_at'
      const av = a[field] ?? ''
      const bv = b[field] ?? ''
      return av < bv ? -dir : av > bv ? dir : 0
    })
  }, [orders, tableSort])

  function toggleSort(field: SortField) {
    setTableSort({ field, dir: tableSort.field === field && tableSort.dir === 'desc' ? 'asc' : 'desc' })
  }

  function SortHeader({ field, children }: { field: SortField; children: React.ReactNode }) {
    const active = tableSort.field === field
    return (
      <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-stone-500 cursor-pointer select-none hover:text-stone-700 transition-colors whitespace-nowrap" onClick={() => toggleSort(field)}>
        <span className="inline-flex items-center gap-1">
          {children}
          {active && (<svg className="h-3 w-3 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d={tableSort.dir === 'asc' ? 'M4.5 15.75l7.5-7.5 7.5 7.5' : 'M19.5 8.25l-7.5 7.5-7.5-7.5'} /></svg>)}
        </span>
      </th>
    )
  }

  return (
    <div className="rounded-2xl border border-stone-200 bg-white overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200">
              <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-stone-500 whitespace-nowrap">Type</th>
              <SortHeader field="customerName">Customer</SortHeader>
              <SortHeader field="items">Product / Items</SortHeader>
              <SortHeader field="numericPrice">Price</SortHeader>
              <SortHeader field="status">Status</SortHeader>
              <SortHeader field="created_at">Date</SortHeader>
              <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-stone-500 hidden lg:table-cell">Notes</th>
              <th className="px-4 py-3 text-right text-[10px] font-semibold uppercase tracking-wider text-stone-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((o) => {
              const image = getFirstImage(o, productBySlug)
              const items = getItemsSummary(o)
              return (
                <tr key={o.id} className="hover:bg-stone-50/50 transition-colors cursor-pointer" onClick={() => onRowClick(o)}>
                  <td className={`border-b border-stone-100 border-l-[3px] ${getLeftBorder(o)} px-4 py-3`}>
                    <TypeBadge type={o.type} />
                  </td>
                  <td className="border-b border-stone-100 px-4 py-3">
                    <p className="font-medium text-stone-800 whitespace-nowrap">{o.customerName}</p>
                    <p className="text-xs text-stone-400">{o.customerEmail}</p>
                  </td>
                  <td className="border-b border-stone-100 px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 shrink-0 rounded-md bg-stone-100 flex items-center justify-center overflow-hidden">
                        {image ? (
                          <img src={image} alt="" className="max-w-full max-h-full object-contain" />
                        ) : (
                          <svg className="w-4 h-4 text-stone-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5M3.75 3h16.5" /></svg>
                        )}
                      </div>
                      <p className="text-stone-700 max-w-[180px] truncate">{items}</p>
                    </div>
                  </td>
                  <td className="border-b border-stone-100 px-4 py-3 text-right font-medium text-stone-800 whitespace-nowrap">{o.displayPrice}</td>
                  <td className="border-b border-stone-100 px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    {o.type === 'inquiry' ? (
                      <select value={o.original.status} onChange={(e) => onInquiryStatusChange(o.id, e.target.value as PurchaseStatus)} className={`rounded-lg border px-2 py-1 text-xs font-medium focus:border-amber-400 outline-none capitalize ${INQUIRY_STATUS_STYLES[o.original.status]}`}>
                        {INQUIRY_STATUSES.map((s) => (<option key={s} value={s}>{s}</option>))}
                      </select>
                    ) : (
                      <select value={o.original.status} onChange={(e) => onEcomStatusChange(o.id, e.target.value as EcommerceOrderStatus)} className={`rounded-lg border px-2 py-1 text-xs font-medium focus:border-amber-400 outline-none ${ECOM_STATUS_STYLES[o.original.status]}`}>
                        {ECOM_STATUSES.map((s) => (<option key={s} value={s}>{formatStatusLabel(s)}</option>))}
                      </select>
                    )}
                  </td>
                  <td className="border-b border-stone-100 px-4 py-3 text-xs text-stone-500 whitespace-nowrap">{formatShortDate(o.created_at)}</td>
                  <td className="border-b border-stone-100 px-4 py-3 hidden lg:table-cell" onClick={(e) => e.stopPropagation()}>
                    {o.type === 'inquiry' ? (
                      editId === o.id ? (
                        <div className="flex gap-1.5">
                          <input type="text" value={editNotes} onChange={(e) => setEditNotes(e.target.value)} placeholder="Add notes..." className="w-40 rounded-lg border border-stone-200 px-2 py-1 text-xs focus:border-amber-400 outline-none" onKeyDown={(e) => { if (e.key === 'Enter') onSaveNotes(o.id) }} autoFocus />
                          <button onClick={() => onSaveNotes(o.id)} className="rounded-lg bg-amber-600 px-2 py-1 text-xs font-medium text-white hover:bg-amber-700">Save</button>
                        </div>
                      ) : o.original.admin_notes ? (
                        <p className="text-xs text-amber-700 max-w-[200px] truncate" title={o.original.admin_notes}>{o.original.admin_notes}</p>
                      ) : (<span className="text-xs text-stone-300">---</span>)
                    ) : (
                      o.type === 'ecommerce' && o.original.order_number ? (
                        <span className="text-xs font-mono text-stone-500">{o.original.order_number}</span>
                      ) : (<span className="text-xs text-stone-300">---</span>)
                    )}
                  </td>
                  <td className="border-b border-stone-100 px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1">
                      {o.type === 'inquiry' && (
                        <>
                          <button onClick={() => { setEditId(editId === o.id ? null : o.id); setEditNotes(o.original.admin_notes || '') }} className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-600 transition-colors" title="Edit notes">
                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125" /></svg>
                          </button>
                          {confirmDelete === o.id ? (
                            <div className="flex items-center gap-1">
                              <button onClick={() => onDelete(o.id)} className="rounded-lg bg-red-600 px-2 py-1 text-[10px] font-medium text-white hover:bg-red-700">Yes</button>
                              <button onClick={() => setConfirmDelete(null)} className="rounded-lg border border-stone-200 px-2 py-1 text-[10px] font-medium text-stone-600 hover:bg-stone-50">No</button>
                            </div>
                          ) : (
                            <button onClick={() => setConfirmDelete(o.id)} className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-500 transition-colors" title="Delete">
                              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" /></svg>
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ── Main Page ── */

export const PurchasesPage = () => {
  const { purchases, filters, isLoading, fetchPurchases, setFilters, updatePurchase, deletePurchase } = usePurchaseStore()
  const [searchParams, setSearchParams] = useSearchParams()
  const clientFilter = searchParams.get('client')
  const [editId, setEditId] = useState<string | null>(null)
  const [editNotes, setEditNotes] = useState('')
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<ViewMode>('cards')
  const [tableSort, setTableSort] = useState<{ field: SortField; dir: 'asc' | 'desc' }>({ field: 'created_at', dir: 'desc' })
  const [showFilterModal, setShowFilterModal] = useState(false)
  const [appliedFilters, setAppliedFilters] = useState<FilterState>(DEFAULT_FILTERS)
  const [draftFilters, setDraftFilters] = useState<FilterState>(DEFAULT_FILTERS)
  const [clients, setClients] = useState<Client[]>([])
  const [draftSearch, setDraftSearch] = useState('')
  const [products, setProducts] = useState<Product[]>([])
  const [detailOrder, setDetailOrder] = useState<UnifiedOrder | null>(null)
  const [purchaseMode, setPurchaseModeState] = useState<PurchaseMode>('inquiry')
  const [modeLoading, setModeLoading] = useState(false)
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [ecomOrders, setEcomOrders] = useState<EcommerceOrder[]>([])
  const [ecomLoading, setEcomLoading] = useState(true)
  const showToast = useUIStore((s) => s.showToast)

  useEffect(() => { fetchPurchases() }, [fetchPurchases])
  useEffect(() => { getClients().then(setClients).catch(console.error) }, [])
  useEffect(() => { getProducts().then(setProducts).catch(console.error) }, [])
  useEffect(() => { getPurchaseMode().then(setPurchaseModeState).catch(console.error) }, [])
  useEffect(() => {
    getAllEcommerceOrders()
      .then(setEcomOrders)
      .catch(console.error)
      .finally(() => setEcomLoading(false))
  }, [])

  async function handleModeToggle() {
    const next: PurchaseMode = purchaseMode === 'inquiry' ? 'ecommerce' : 'inquiry'
    setModeLoading(true)
    try {
      await setPurchaseMode(next)
      setPurchaseModeState(next)
      showToast(`Switched to ${next === 'inquiry' ? 'Inquiry' : 'E-commerce'} mode`, 'success')
    } catch {
      showToast('Failed to update purchase mode', 'error')
    } finally {
      setModeLoading(false)
    }
  }

  const productBySlug = useMemo(() => {
    const map = new Map<string, Product>()
    for (const p of products) map.set(p.slug, p)
    return map
  }, [products])

  // Build unified list
  const unifiedList = useMemo(() => {
    const inquiries = purchases.map(purchaseToUnified)
    const ecom = ecomOrders.map(ecomOrderToUnified)
    return [...inquiries, ...ecom]
  }, [purchases, ecomOrders])

  // Apply filters
  const filtered = useMemo(() => {
    return unifiedList
      .filter((o) => typeFilter === 'all' || o.type === typeFilter)
      .filter((o) => !clientFilter || o.client_id === clientFilter)
      .filter((o) => {
        if (!filters.search) return true
        const q = filters.search.toLowerCase()
        return o.customerName.toLowerCase().includes(q)
          || (o.customerEmail?.toLowerCase().includes(q) ?? false)
          || (o.customerPhone?.toLowerCase().includes(q) ?? false)
          || getItemsSummary(o).toLowerCase().includes(q)
      })
      .filter((o) => appliedFilters.status === 'all' || o.status === appliedFilters.status)
      .filter((o) => !appliedFilters.clientName || o.customerName.toLowerCase().includes(appliedFilters.clientName.toLowerCase()))
      .filter((o) => !appliedFilters.product || getItemsSummary(o).toLowerCase().includes(appliedFilters.product.toLowerCase()))
      .filter((o) => {
        if (appliedFilters.dateFrom && o.created_at < `${appliedFilters.dateFrom}T00:00:00Z`) return false
        if (appliedFilters.dateTo && o.created_at > `${appliedFilters.dateTo}T23:59:59Z`) return false
        return true
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
  }, [unifiedList, typeFilter, clientFilter, filters.search, appliedFilters])

  const activeFilterCount = useMemo(() => countActiveFilters(appliedFilters, filters.search, typeFilter), [appliedFilters, filters.search, typeFilter])
  const openFilterModal = () => { setDraftFilters(appliedFilters); setDraftSearch(filters.search); setShowFilterModal(true) }
  const applyFilters = () => { setAppliedFilters(draftFilters); setFilters({ search: draftSearch }); setShowFilterModal(false) }
  const resetFilters = () => { setDraftFilters(DEFAULT_FILTERS); setAppliedFilters(DEFAULT_FILTERS); setDraftSearch(''); setFilters({ search: '' }); setTypeFilter('all'); setShowFilterModal(false) }

  const handlePipelineFilter = (status: UnifiedOrderStatus) => {
    setAppliedFilters({ ...appliedFilters, status: appliedFilters.status === status ? 'all' : status })
  }

  async function handleInquiryStatusChange(id: string, status: PurchaseStatus) {
    await updatePurchase(id, { status })
    if (detailOrder?.id === id && detailOrder.type === 'inquiry') {
      setDetailOrder({ ...detailOrder, status, original: { ...detailOrder.original, status } })
    }
  }

  async function handleEcomStatusChange(id: string, status: EcommerceOrderStatus) {
    try {
      await updateEcommerceOrderStatus(id, status)
      setEcomOrders((prev) => prev.map((o) => o.id === id ? { ...o, status } : o))
      if (detailOrder?.id === id && detailOrder.type === 'ecommerce') {
        setDetailOrder({ ...detailOrder, status, original: { ...detailOrder.original, status } })
      }
    } catch (err) {
      console.error('Failed to update status:', err)
    }
  }

  async function handleSaveNotes(id: string) { await updatePurchase(id, { admin_notes: editNotes }); setEditId(null) }
  async function handleDelete(id: string) { await deletePurchase(id); setConfirmDelete(null) }

  function handleExportCSV() {
    const rows = filtered.map((o) => ({
      type: o.type === 'inquiry' ? 'Inquiry' : 'E-commerce',
      customer_name: o.customerName,
      customer_email: o.customerEmail ?? '',
      customer_phone: o.customerPhone ?? '',
      product_items: getItemsSummary(o),
      price: o.displayPrice,
      status: formatStatusLabel(o.status),
      created_at: formatDate(o.created_at),
    }))
    exportToCSV(rows, 'orders', [
      { key: 'type', label: 'Type' },
      { key: 'customer_name', label: 'Customer' },
      { key: 'customer_email', label: 'Email' },
      { key: 'customer_phone', label: 'Phone' },
      { key: 'product_items', label: 'Product / Items' },
      { key: 'price', label: 'Price' },
      { key: 'status', label: 'Status' },
      { key: 'created_at', label: 'Date' },
    ])
  }

  const combinedLoading = isLoading || ecomLoading

  if (combinedLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="flex flex-col items-center gap-3">
          <svg className="h-8 w-8 animate-spin text-amber-600" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
          <p className="text-sm text-stone-400">Loading orders...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* ── Purchase Mode Toggle ── */}
      <div className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white px-4 sm:px-5 py-3 sm:py-4">
        <div className="flex items-center gap-3">
          <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${purchaseMode === 'ecommerce' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
            {purchaseMode === 'ecommerce' ? (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" /></svg>
            ) : (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z" /></svg>
            )}
          </div>
          <div>
            <p className="text-sm font-semibold text-stone-800">
              {purchaseMode === 'ecommerce' ? 'E-commerce Mode' : 'Inquiry Mode'}
            </p>
            <p className="text-[10px] sm:text-xs text-stone-400">
              {purchaseMode === 'ecommerce'
                ? 'Cart, checkout, payment & shipping enabled on landing page'
                : 'Customers submit inquiry forms — no cart or payment'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleModeToggle}
          disabled={modeLoading}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 disabled:opacity-50 ${purchaseMode === 'ecommerce' ? 'bg-emerald-500' : 'bg-stone-300'}`}
        >
          <span className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${purchaseMode === 'ecommerce' ? 'translate-x-5' : 'translate-x-0.5'}`} />
        </button>
      </div>

      {/* ── Status Pipelines ── */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5 space-y-4">
        {(typeFilter === 'all' || typeFilter === 'inquiry') && (
          <InquiryPipeline orders={unifiedList} activeStatus={appliedFilters.status} onStatusFilter={(s) => { setTypeFilter('inquiry'); handlePipelineFilter(s) }} />
        )}
        {(typeFilter === 'all' || typeFilter === 'ecommerce') && (
          <EcomPipeline orders={unifiedList} activeStatus={appliedFilters.status} onStatusFilter={(s) => { setTypeFilter('ecommerce'); handlePipelineFilter(s) }} />
        )}
      </div>

      {/* ── Type Filter Tabs ── */}
      <div className="flex items-center gap-1 rounded-xl border border-stone-200 bg-white p-1 w-fit">
        {(['all', 'inquiry', 'ecommerce'] as TypeFilter[]).map((t) => (
          <button
            key={t}
            onClick={() => { setTypeFilter(t); setAppliedFilters({ ...appliedFilters, status: 'all' }) }}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${typeFilter === t ? 'bg-stone-900 text-white' : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'}`}
          >
            {t === 'all' ? 'All' : t === 'inquiry' ? 'Inquiries' : 'E-commerce'}
          </button>
        ))}
      </div>

      {/* ── Toolbar ── */}
      <div className="flex items-center gap-2">
        <h1 className="text-xl sm:text-2xl font-bold text-stone-900 tracking-tight">Purchases</h1>
        <span className="text-xs text-stone-400 self-end mb-0.5">{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
        <div className="ml-auto flex items-center gap-2">
          {/* View toggle */}
          <div className="hidden sm:flex rounded-xl border border-stone-200 overflow-hidden">
            <button onClick={() => setViewMode('cards')} className={`p-2 transition-colors ${viewMode === 'cards' ? 'bg-stone-100 text-stone-800' : 'bg-white text-stone-400 hover:text-stone-600'}`} title="Card view">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" /></svg>
            </button>
            <button onClick={() => setViewMode('table')} className={`p-2 transition-colors ${viewMode === 'table' ? 'bg-stone-100 text-stone-800' : 'bg-white text-stone-400 hover:text-stone-600'}`} title="Table view">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 0 1 0 3.75H5.625a1.875 1.875 0 0 1 0-3.75Z" /></svg>
            </button>
          </div>
          {/* Export CSV */}
          <button type="button" onClick={handleExportCSV} className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-600 hover:bg-stone-50 transition-colors hidden sm:block">Export CSV</button>
          {/* Filter */}
          <div className="relative">
            <button type="button" onClick={openFilterModal} className={`flex items-center justify-center rounded-xl border p-2 transition-colors ${activeFilterCount > 0 ? 'border-amber-400 bg-amber-50 text-amber-700' : 'border-stone-200 bg-white text-stone-500 hover:bg-stone-50'}`}>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" /></svg>
            </button>
            {activeFilterCount > 0 && (<span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-600 text-[10px] font-bold text-white">{activeFilterCount}</span>)}
          </div>
        </div>
      </div>

      {clientFilter && (
        <div className="flex items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3">
          <p className="text-sm text-indigo-700">Showing orders for this client only</p>
          <button onClick={() => setSearchParams({})} className="ml-auto rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100">Show All</button>
        </div>
      )}

      {/* Active filter chips */}
      {(hasActiveFilters(appliedFilters) || typeFilter !== 'all') && (
        <div className="flex flex-wrap gap-1.5">
          {typeFilter !== 'all' && (<span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 border border-amber-200">Type: {typeFilter === 'inquiry' ? 'Inquiries' : 'E-commerce'}<button onClick={() => setTypeFilter('all')} className="ml-0.5 text-amber-500 hover:text-amber-800">&times;</button></span>)}
          {appliedFilters.clientName && (<span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 border border-amber-200">Client: {appliedFilters.clientName}<button onClick={() => setAppliedFilters({ ...appliedFilters, clientName: '' })} className="ml-0.5 text-amber-500 hover:text-amber-800">&times;</button></span>)}
          {appliedFilters.status !== 'all' && (<span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 border border-amber-200">Status: {formatStatusLabel(appliedFilters.status)}<button onClick={() => setAppliedFilters({ ...appliedFilters, status: 'all' })} className="ml-0.5 text-amber-500 hover:text-amber-800">&times;</button></span>)}
          {appliedFilters.product && (<span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 border border-amber-200">Product: {appliedFilters.product}<button onClick={() => setAppliedFilters({ ...appliedFilters, product: '' })} className="ml-0.5 text-amber-500 hover:text-amber-800">&times;</button></span>)}
          {(appliedFilters.dateFrom || appliedFilters.dateTo) && (<span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 border border-amber-200">Date: {appliedFilters.dateFrom || '...'} – {appliedFilters.dateTo || '...'}<button onClick={() => setAppliedFilters({ ...appliedFilters, dateFrom: '', dateTo: '' })} className="ml-0.5 text-amber-500 hover:text-amber-800">&times;</button></span>)}
        </div>
      )}

      {/* ── Content ── */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 py-16 text-center">
          <svg className="mx-auto h-12 w-12 text-stone-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" /></svg>
          <p className="text-sm text-stone-500">No orders found</p>
        </div>
      ) : viewMode === 'table' ? (
        <UnifiedTable
          orders={filtered}
          tableSort={tableSort}
          setTableSort={setTableSort}
          editId={editId}
          editNotes={editNotes}
          setEditId={setEditId}
          setEditNotes={setEditNotes}
          confirmDelete={confirmDelete}
          setConfirmDelete={setConfirmDelete}
          onInquiryStatusChange={handleInquiryStatusChange}
          onEcomStatusChange={handleEcomStatusChange}
          onSaveNotes={handleSaveNotes}
          onDelete={handleDelete}
          productBySlug={productBySlug}
          onRowClick={setDetailOrder}
        />
      ) : (
        /* ── Card View ── */
        <div className="grid grid-cols-2 sm:grid-cols-1 gap-2.5 sm:gap-3">
          {filtered.map((o) => {
            const image = getFirstImage(o, productBySlug)
            const items = getItemsSummary(o)
            return (
              <div key={o.id}>
                {/* Mobile compact card */}
                <button type="button" onClick={() => setDetailOrder(o)} className={`sm:hidden w-full text-left rounded-xl border border-stone-200 border-l-[3px] ${getLeftBorder(o)} bg-white overflow-hidden hover:shadow-sm transition-shadow`}>
                  <div className="h-24 bg-stone-100 flex items-center justify-center overflow-hidden">
                    {image ? (
                      <img src={image} alt={items} className="max-w-full max-h-full object-contain" />
                    ) : (
                      <svg className="w-8 h-8 text-stone-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5M3.75 3h16.5" /></svg>
                    )}
                  </div>
                  <div className="p-2.5">
                    <div className="flex items-center gap-1.5 mb-1">
                      <TypeBadge type={o.type} />
                      <span className={`inline-block rounded-full border px-1.5 py-px text-[8px] font-medium ${getStatusStyle(o)}`}>{formatStatusLabel(o.status)}</span>
                    </div>
                    <p className="text-xs font-semibold text-stone-800 line-clamp-1">{items}</p>
                    <p className="text-[10px] font-bold text-amber-700 mt-0.5">{o.displayPrice}</p>
                    <p className="text-[10px] text-stone-400 mt-1 line-clamp-1">{o.customerName}</p>
                    <p className="text-[9px] text-stone-300 mt-0.5">{formatShortDate(o.created_at)}</p>
                  </div>
                </button>

                {/* Desktop full card */}
                <button type="button" onClick={() => setDetailOrder(o)} className={`hidden sm:flex w-full text-left rounded-2xl border border-stone-200 border-l-[3px] ${getLeftBorder(o)} bg-white p-5 hover:shadow-sm transition-shadow gap-4 items-start`}>
                  {/* Product image */}
                  <div className="h-14 w-14 shrink-0 rounded-lg bg-stone-100 border border-stone-200 flex items-center justify-center overflow-hidden">
                    {image ? (
                      <img src={image} alt={items} className="max-w-full max-h-full object-contain" />
                    ) : (
                      <svg className="w-6 h-6 text-stone-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5M3.75 3h16.5" /></svg>
                    )}
                  </div>
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 mb-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <TypeBadge type={o.type} />
                        <h4 className="text-base font-semibold text-stone-800">{o.customerName}</h4>
                        <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${getStatusStyle(o)}`}>{formatStatusLabel(o.status)}</span>
                      </div>
                      <span className="text-xs text-stone-400 whitespace-nowrap shrink-0">{formatShortDate(o.created_at)}</span>
                    </div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="font-medium text-sm text-stone-800">{items}</span>
                      <span className="bg-stone-50 rounded-lg px-2 py-0.5 text-xs font-bold text-stone-700">{o.displayPrice}</span>
                      {o.type === 'ecommerce' && (
                        <span className="text-[10px] font-mono text-stone-400">{o.original.order_number}</span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-stone-400">
                      <span>{o.customerEmail}</span>
                      {o.customerPhone && <span>{o.customerPhone}</span>}
                    </div>
                    {o.type === 'inquiry' && o.original.message && <p className="mt-1.5 text-sm text-stone-500 italic line-clamp-1">&ldquo;{o.original.message}&rdquo;</p>}
                    {o.type === 'inquiry' && o.original.admin_notes && (
                      <div className="mt-2 border-l-4 border-amber-400 bg-amber-50 px-3 py-1.5 rounded-r">
                        <p className="text-xs text-amber-700 line-clamp-1"><span className="font-medium">Notes:</span> {o.original.admin_notes}</p>
                      </div>
                    )}
                  </div>
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* Filter modal */}
      {showFilterModal && (
        <FilterModal
          draft={draftFilters}
          setDraft={setDraftFilters}
          clients={clients}
          onApply={applyFilters}
          onReset={resetFilters}
          onClose={() => setShowFilterModal(false)}
          search={draftSearch}
          onSearchChange={setDraftSearch}
          typeFilter={typeFilter}
          onTypeFilterChange={setTypeFilter}
        />
      )}

      {/* Detail modals */}
      {detailOrder?.type === 'inquiry' && (
        <InquiryDetailModal
          order={detailOrder}
          product={productBySlug.get(detailOrder.original.product_slug) ?? null}
          onClose={() => setDetailOrder(null)}
          onStatusChange={(id, status) => { handleInquiryStatusChange(id, status); setDetailOrder({ ...detailOrder, status, original: { ...detailOrder.original, status } }) }}
          editNotes={editNotes}
          setEditNotes={setEditNotes}
          onSaveNotes={(id) => { handleSaveNotes(id); setDetailOrder({ ...detailOrder, original: { ...detailOrder.original, admin_notes: editNotes } }); setEditId(null) }}
          editId={editId}
          setEditId={setEditId}
        />
      )}
      {detailOrder?.type === 'ecommerce' && (
        <EcomDetailModal
          order={detailOrder}
          onClose={() => setDetailOrder(null)}
          onStatusChange={(id, status) => { handleEcomStatusChange(id, status) }}
        />
      )}
    </div>
  )
}
