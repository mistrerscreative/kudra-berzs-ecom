import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react'
import type { Invoice, InvoiceLineItem, InvoiceFilters, InvoiceLang, InvoiceStatus, InvoiceLinkedType } from '../../types/Invoice.types'
import type { Client } from '../../types/Client.types'
import type { Order } from '../../types/Order.types'
import type { Purchase } from '../../types/Purchase.types'
import { formatPrice, formatDate } from '../../utils/formatters'
import { useUIStore } from '../../stores/useUIStore'
import { getInvoices, createInvoice, updateInvoice, deleteInvoice, getCompanySettings } from '../../services/invoices.service'
import type { CompanySettings } from '../../services/invoices.service'
import { getClients } from '../../services/clients.service'
import { getOrders } from '../../services/orders.service'
import type { OrderWithClient } from '../../services/orders.service'
import { getPurchases } from '../../services/purchases.service'
import { exportToCSV } from '../../utils/csv'

// ── Helpers ──────────────────────────────────────────────────────────────────

const today = new Date().toISOString().split('T')[0]

function invoiceTotal(inv: Invoice): number {
  const subtotal = inv.items.reduce((s, i) => s + i.quantity * i.unit_price, 0)
  return Math.round(subtotal * (1 + inv.vat_percent / 100))
}

function invoiceSubtotal(inv: Invoice): number {
  return inv.items.reduce((s, i) => s + i.quantity * i.unit_price, 0)
}

function invoiceVatAmount(inv: Invoice): number {
  return invoiceTotal(inv) - invoiceSubtotal(inv)
}

function newLineItem(): InvoiceLineItem {
  return { id: `li-${Date.now()}-${Math.random()}`, description: '', quantity: 1, unit_price: 0 }
}

// ── Status badge ──────────────────────────────────────────────────────────────

const STATUS_STYLES: Record<InvoiceStatus, string> = {
  draft:     'bg-stone-100 text-stone-600',
  sent:      'bg-blue-50 text-blue-700',
  paid:      'bg-green-50 text-green-700',
  overdue:   'bg-red-50 text-red-600',
  cancelled: 'bg-stone-100 text-stone-400 line-through',
}

function StatusBadge({ status }: { status: InvoiceStatus }) {
  const label = status.charAt(0).toUpperCase() + status.slice(1)
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[status]}`}>
      {label}
    </span>
  )
}

// ── Delete button ─────────────────────────────────────────────────────────────

function DeleteBtn({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" title="Delete" onClick={onClick} className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600 transition-colors">
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
      </svg>
    </button>
  )
}

// ── Filter Modal ──────────────────────────────────────────────────────────────

const DEFAULT_FILTERS: InvoiceFilters = { status: '', client_name: '', client_id: '', linked_type: '', dateFrom: '', dateTo: '' }

function countFilters(f: InvoiceFilters) {
  return Object.values(f).filter(Boolean).length
}

interface FilterModalProps {
  draft: InvoiceFilters
  setDraft: (f: InvoiceFilters) => void
  search: string
  onSearchChange: (val: string) => void
  onApply: () => void
  onReset: () => void
  onClose: () => void
  clients: Client[]
}

function SearchableSelect({ value, onChange, options, placeholder }: {
  value: string
  onChange: (val: string) => void
  options: { value: string; label: string }[]
  placeholder: string
}) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const filtered = query
    ? options.filter(o => o.label.toLowerCase().includes(query.toLowerCase()))
    : options

  const selectedLabel = options.find(o => o.value === value)?.label ?? ''

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <div ref={ref} className="relative">
      <input
        type="text"
        value={open ? query : selectedLabel}
        onChange={(e) => { setQuery(e.target.value); if (!open) setOpen(true) }}
        onFocus={() => { setOpen(true); setQuery('') }}
        placeholder={placeholder}
        className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors"
      />
      {value && (
        <button
          type="button"
          onClick={() => { onChange(''); setQuery('') }}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
        </button>
      )}
      {open && filtered.length > 0 && (
        <div className="absolute z-10 mt-1 w-full max-h-48 overflow-y-auto rounded-xl border border-stone-200 bg-white shadow-lg">
          {filtered.map(o => (
            <button
              key={o.value}
              type="button"
              onClick={() => { onChange(o.value); setQuery(''); setOpen(false) }}
              className={`w-full px-4 py-2 text-left text-sm hover:bg-amber-50 transition-colors ${o.value === value ? 'bg-amber-50 text-amber-700 font-medium' : 'text-stone-700'}`}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
      {open && filtered.length === 0 && query && (
        <div className="absolute z-10 mt-1 w-full rounded-xl border border-stone-200 bg-white shadow-lg px-4 py-3 text-sm text-stone-400">
          No results
        </div>
      )}
    </div>
  )
}

function FilterModal({ draft, setDraft, search, onSearchChange, onApply, onReset, onClose, clients }: FilterModalProps) {
  const set = (key: keyof InvoiceFilters) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setDraft({ ...draft, [key]: e.target.value })

  const clientOptions = clients.map(c => ({ value: c.id, label: `${c.full_name} (${c.email})` }))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <span className="font-semibold text-stone-800">Filter Invoices</span>
          <button onClick={onClose} className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600 transition-colors">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="px-6 py-4 space-y-4">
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
                placeholder="Search invoice or client…"
                className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-9 pr-3 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
              />
            </div>
          </div>
          <div className="border-t border-stone-100" />
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-400">Status</label>
            <select value={draft.status} onChange={set('status')} className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors">
              <option value="">All</option>
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-400">Type</label>
            <select value={draft.linked_type} onChange={set('linked_type')} className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors">
              <option value="">All</option>
              <option value="order">Order</option>
              <option value="purchase">Purchase</option>
              <option value="none">No type</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-400">Client</label>
            <SearchableSelect
              value={draft.client_id}
              onChange={(val) => setDraft({ ...draft, client_id: val })}
              options={clientOptions}
              placeholder="Search client…"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-400">Client name contains</label>
            <input type="text" value={draft.client_name} onChange={set('client_name')} placeholder="e.g. Anna" className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-400">Issue date</p>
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
            <button type="button" onClick={onClose} className="rounded-xl border border-stone-200 bg-white text-stone-600 font-medium hover:bg-stone-50 transition-colors px-4 py-2 text-sm">Cancel</button>
            <button type="button" onClick={onApply} className="rounded-xl bg-amber-600 text-white font-semibold hover:bg-amber-700 transition-all shadow-sm hover:shadow-md px-4 py-2 text-sm">Apply</button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Chip ──────────────────────────────────────────────────────────────────────

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
      {label}
      <button onClick={onRemove} className="ml-0.5 text-amber-500 hover:text-amber-800">×</button>
    </span>
  )
}

// ── Generate Invoice Modal ────────────────────────────────────────────────────

interface GenerateModalProps {
  invoice: Invoice
  onClose: () => void
}

function GenerateModal({ invoice, onClose }: GenerateModalProps) {
  const [lang, setLang] = useState<InvoiceLang>(invoice.lang)
  const [generating, setGenerating] = useState(false)
  const [generated, setGenerated] = useState(false)
  const printRef = useRef<HTMLDivElement>(null)

  const subtotal = invoiceSubtotal(invoice)
  const vat = invoiceVatAmount(invoice)
  const total = invoiceTotal(invoice)

  const T = lang === 'lv' ? {
    title: 'RĒĶINS',
    seller: 'Pārdevējs',
    buyer: 'Pircējs',
    regNr: 'Reģ. Nr.',
    bank: 'Banka',
    iban: 'IBAN',
    invoiceNr: 'Rēķina Nr.',
    issueDate: 'Izrakstīšanas datums',
    dueDate: 'Apmaksas termiņš',
    desc: 'Apraksts',
    qty: 'Daudzums',
    unitPrice: 'Vienības cena',
    amount: 'Summa',
    subtotal: 'Starpsumma',
    vatLabel: (p: number) => `PVN (${p}%)`,
    totalLabel: 'KOPĀ',
    notes: 'Piezīmes',
    thankYou: 'Paldies par sadarbību!',
  } : {
    title: 'INVOICE',
    seller: 'Seller',
    buyer: 'Bill To',
    regNr: 'Reg. No.',
    bank: 'Bank',
    iban: 'IBAN',
    invoiceNr: 'Invoice No.',
    issueDate: 'Issue Date',
    dueDate: 'Due Date',
    desc: 'Description',
    qty: 'Qty',
    unitPrice: 'Unit Price',
    amount: 'Amount',
    subtotal: 'Subtotal',
    vatLabel: (p: number) => `VAT (${p}%)`,
    totalLabel: 'TOTAL',
    notes: 'Notes',
    thankYou: 'Thank you for your business!',
  }

  function handleGenerate() {
    setGenerating(true)
    setTimeout(() => {
      setGenerating(false)
      setGenerated(true)
    }, 900)
  }

  function handlePrint() {
    if (!printRef.current) return
    const w = window.open('', '_blank')
    if (!w) {
      useUIStore.getState().showToast('Please allow popups for PDF generation', 'warning')
      return
    }
    w.document.write(`
      <html><head><title>${invoice.invoice_number}</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #1c1917; padding: 48px; font-size: 13px; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; }
        .brand { font-size: 22px; font-weight: 800; letter-spacing: -0.5px; }
        .badge { display: inline-block; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; color: #b45309; border: 1px solid #fcd34d; padding: 4px 10px; border-radius: 99px; margin-top: 6px; }
        .meta { text-align: right; font-size: 12px; color: #57534e; line-height: 1.7; }
        .meta strong { color: #1c1917; font-size: 14px; }
        .parties { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-bottom: 32px; padding: 24px; background: #fafaf9; border-radius: 8px; }
        .party-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #a8a29e; margin-bottom: 8px; }
        .party-name { font-size: 14px; font-weight: 700; color: #1c1917; margin-bottom: 4px; }
        .party-detail { font-size: 12px; color: #57534e; line-height: 1.6; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
        thead th { background: #1c1917; color: #fff; padding: 10px 12px; text-align: left; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
        thead th:last-child, thead th:nth-last-child(2), thead th:nth-last-child(3) { text-align: right; }
        tbody tr:nth-child(even) { background: #fafaf9; }
        tbody td { padding: 10px 12px; font-size: 12px; color: #1c1917; vertical-align: top; }
        tbody td:last-child, tbody td:nth-last-child(2), tbody td:nth-last-child(3) { text-align: right; }
        .totals { margin-left: auto; width: 280px; }
        .totals-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 13px; color: #57534e; border-bottom: 1px solid #e7e5e4; }
        .totals-row.total { font-weight: 800; font-size: 15px; color: #1c1917; border-bottom: none; padding-top: 12px; }
        .notes { margin-top: 32px; padding: 16px; background: #fffbeb; border-left: 3px solid #f59e0b; border-radius: 4px; font-size: 12px; color: #57534e; }
        .footer { margin-top: 40px; text-align: center; font-size: 11px; color: #a8a29e; }
      </style></head><body>
      ${printRef.current.innerHTML}
      </body></html>
    `)
    w.document.close()
    w.focus()
    setTimeout(() => { w.print(); w.close() }, 300)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="flex h-[92vh] w-full max-w-3xl flex-col rounded-2xl border border-stone-200 bg-white shadow-2xl mx-auto" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-4 sm:px-6 py-4 shrink-0">
          <div>
            <p className="font-semibold text-stone-800">Generate Invoice</p>
            <p className="text-xs text-stone-400 mt-0.5">{invoice.invoice_number} · {invoice.client_name}</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Language toggle */}
            <div className="flex rounded-xl border border-stone-200 overflow-hidden text-sm font-medium">
              {(['lv', 'en'] as InvoiceLang[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => { setLang(l); setGenerated(false) }}
                  className={`px-4 py-1.5 transition-colors ${lang === l ? 'bg-amber-600 text-white' : 'text-stone-600 hover:bg-stone-50'}`}
                >
                  {l === 'lv' ? '🇱🇻 LV' : '🇬🇧 EN'}
                </button>
              ))}
            </div>
            <button onClick={onClose} className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>

        {/* Invoice preview */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div ref={printRef} className="rounded-xl border border-stone-200 bg-white p-8 shadow-sm">
            {/* Invoice header */}
            <div className="flex items-start justify-between mb-8">
              <div>
                <p className="text-2xl font-black tracking-tight text-stone-900">Sundun</p>
                <span className="mt-1 inline-block rounded-full border border-amber-300 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-amber-700">
                  {T.title}
                </span>
              </div>
              <div className="text-right text-xs text-stone-500 space-y-0.5">
                <p className="text-lg font-bold text-stone-900">{invoice.invoice_number}</p>
                <p>{T.issueDate}: <span className="font-medium text-stone-700">{formatDate(invoice.issue_date)}</span></p>
                <p>{T.dueDate}: <span className="font-medium text-stone-700">{invoice.due_date ? formatDate(invoice.due_date) : '—'}</span></p>
              </div>
            </div>

            {/* Parties */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6 rounded-xl bg-stone-50 px-4 sm:px-5 py-4">
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-stone-400">{T.seller}</p>
                <p className="font-bold text-stone-900">{invoice.seller_name}</p>
                <p className="text-xs text-stone-500 mt-0.5 leading-relaxed">
                  {invoice.seller_address}<br />
                  {T.regNr} {invoice.seller_reg_number}<br />
                  {T.bank}: {invoice.seller_bank}<br />
                  {T.iban}: {invoice.seller_iban}
                </p>
              </div>
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-stone-400">{T.buyer}</p>
                <p className="font-bold text-stone-900">{invoice.client_name}</p>
                <p className="text-xs text-stone-500 mt-0.5 leading-relaxed">
                  {invoice.client_address}<br />
                  {invoice.client_email}
                  {invoice.client_reg_number && <><br />{T.regNr} {invoice.client_reg_number}</>}
                </p>
              </div>
            </div>

            {/* Items table */}
            <div className="overflow-x-auto mb-5">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-stone-900 text-white text-xs uppercase tracking-wider">
                    <th className="px-3 py-2.5 text-left rounded-tl-lg">{T.desc}</th>
                    <th className="px-3 py-2.5 text-right">{T.qty}</th>
                    <th className="px-3 py-2.5 text-right">{T.unitPrice}</th>
                    <th className="px-3 py-2.5 text-right rounded-tr-lg">{T.amount}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {invoice.items.map((item, idx) => (
                    <tr key={item.id} className={idx % 2 === 1 ? 'bg-stone-50' : 'bg-white'}>
                      <td className="px-3 py-2.5 text-stone-800">{item.description || '—'}</td>
                      <td className="px-3 py-2.5 text-right text-stone-600">{item.quantity}</td>
                      <td className="px-3 py-2.5 text-right text-stone-600">{formatPrice(item.unit_price)}</td>
                      <td className="px-3 py-2.5 text-right font-medium text-stone-900">{formatPrice(item.quantity * item.unit_price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="ml-auto w-64 space-y-1.5">
              <div className="flex justify-between text-sm text-stone-500">
                <span>{T.subtotal}</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-stone-500">
                <span>{T.vatLabel(invoice.vat_percent)}</span>
                <span>{formatPrice(vat)}</span>
              </div>
              <div className="border-t border-stone-200 pt-2 flex justify-between font-bold text-stone-900">
                <span>{T.totalLabel}</span>
                <span className="text-amber-700">{formatPrice(total)}</span>
              </div>
            </div>

            {/* Notes */}
            {invoice.notes && (
              <div className="mt-6 rounded-xl border-l-4 border-amber-400 bg-amber-50 px-4 py-3 text-xs text-stone-600">
                <span className="font-semibold text-stone-700">{T.notes}: </span>{invoice.notes}
              </div>
            )}

            {/* Footer */}
            <p className="mt-6 text-center text-xs text-stone-400">{T.thankYou}</p>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between gap-3 border-t border-stone-200 px-6 py-4 shrink-0">
          <button type="button" onClick={onClose} className="rounded-xl border border-stone-200 bg-white text-stone-600 font-medium hover:bg-stone-50 transition-colors px-4 py-2 text-sm">
            Close
          </button>
          <div className="flex gap-2">
            {generated && (
              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white text-stone-600 font-medium hover:bg-stone-50 transition-colors px-4 py-2 text-sm"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5Zm-3 0h.008v.008H15V10.5Z" />
                </svg>
                Print / PDF
              </button>
            )}
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="flex items-center gap-2 rounded-xl bg-amber-600 text-white font-semibold hover:bg-amber-700 transition-all shadow-sm hover:shadow-md px-5 py-2 text-sm disabled:opacity-60"
            >
              {generating ? (
                <>
                  <span className="flex gap-1">
                    {[0,1,2].map(i => (
                      <span key={i} className="h-1.5 w-1.5 rounded-full bg-white/80" style={{ animation: `bounce2 0.8s ease-in-out ${i * 0.15}s infinite` }} />
                    ))}
                  </span>
                  Generating…
                </>
              ) : generated ? (
                <>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>
                  Regenerate ({lang.toUpperCase()})
                </>
              ) : (
                <>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                  </svg>
                  Generate {lang.toUpperCase()}
                </>
              )}
            </button>
          </div>
        </div>
        <style>{`@keyframes bounce2{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}`}</style>
      </div>
    </div>
  )
}

// ── Add / Edit Invoice Modal ──────────────────────────────────────────────────

interface InvoiceFormModalProps {
  initial?: Invoice
  onSave: (inv: Invoice) => Promise<void> | void
  onClose: () => void
  companySettings?: CompanySettings | null
  existingInvoices: Invoice[]
  clients: Client[]
  orders: OrderWithClient[]
  purchases: Purchase[]
}

function InvoiceFormModal({ initial, onSave, onClose, companySettings, existingInvoices, clients, orders, purchases }: InvoiceFormModalProps) {
  const editing = !!initial

  const generateInvoiceNumber = (): string => {
    const year = new Date().getFullYear()
    const yearInvoices = existingInvoices.filter(inv => inv.invoice_number.includes(String(year)))
    const nextNum = String(yearInvoices.length + 1).padStart(3, '0')
    return `INV-${year}-${nextNum}`
  }

  const [linkedType, setLinkedType] = useState<InvoiceLinkedType | ''>(initial?.linked_type ?? '')
  const [linkedId, setLinkedId] = useState<string>(initial?.linked_id ?? '')
  const [clientId, setClientId] = useState<string>(initial?.client_id ?? '')

  const [form, setForm] = useState({
    invoice_number: initial?.invoice_number ?? generateInvoiceNumber(),
    client_name: initial?.client_name ?? '',
    client_email: initial?.client_email ?? '',
    client_address: initial?.client_address ?? '',
    client_reg_number: initial?.client_reg_number ?? '',
    seller_name: initial?.seller_name ?? companySettings?.name ?? 'Sundun SIA',
    seller_address: initial?.seller_address ?? companySettings?.address ?? 'Brīvības iela 55, Rīga, LV-1010, Latvia',
    seller_reg_number: initial?.seller_reg_number ?? companySettings?.reg_number ?? '40203012345',
    seller_bank: initial?.seller_bank ?? companySettings?.bank ?? 'Swedbank AS',
    seller_iban: initial?.seller_iban ?? companySettings?.iban ?? 'LV02HABA0551023456789',
    vat_percent: initial?.vat_percent ?? companySettings?.vat_percent ?? 21,
    status: initial?.status ?? ('draft' as InvoiceStatus),
    issue_date: initial ? initial.issue_date.split('T')[0] : today,
    due_date: initial?.due_date ? initial.due_date.split('T')[0] : '',
    notes: initial?.notes ?? '',
    lang: initial?.lang ?? ('en' as InvoiceLang),
  })

  // When linked type changes, reset linked_id
  function handleLinkedTypeChange(newType: InvoiceLinkedType | '') {
    setLinkedType(newType)
    setLinkedId('')
    if (!newType) {
      // Don't clear client — user might have manually picked one
    }
  }

  // When a specific order/purchase is selected, auto-fill client
  function handleLinkedIdChange(id: string) {
    setLinkedId(id)
    if (!id) return

    if (linkedType === 'order') {
      const order = orders.find(o => o.id === id)
      if (order) {
        setClientId(order.client_id)
        const cl = order.clients
        setForm(prev => ({
          ...prev,
          client_name: cl.full_name,
          client_email: cl.email ?? '',
          client_address: [cl.city, cl.country].filter(Boolean).join(', '),
        }))
      }
    } else if (linkedType === 'purchase') {
      const purchase = purchases.find(p => p.id === id)
      if (purchase) {
        if (purchase.client_id) setClientId(purchase.client_id)
        setForm(prev => ({
          ...prev,
          client_name: purchase.customer_name,
          client_email: purchase.customer_email ?? '',
        }))
      }
    }
  }

  // When client is directly selected (via dropdown)
  function handleClientChange(id: string) {
    setClientId(id)
    if (!id) return
    const cl = clients.find(c => c.id === id)
    if (cl) {
      setForm(prev => ({
        ...prev,
        client_name: cl.full_name,
        client_email: cl.email ?? '',
        client_address: [cl.street, cl.city, cl.postal_code, cl.country].filter(Boolean).join(', '),
      }))
    }
  }
  const [items, setItems] = useState<InvoiceLineItem[]>(
    initial?.items.length ? initial.items : [newLineItem()]
  )
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((p) => ({ ...p, [key]: e.target.value }))

  function setItem(id: string, key: keyof InvoiceLineItem, val: string) {
    setItems((prev) => prev.map((it) =>
      it.id === id ? { ...it, [key]: key === 'quantity' || key === 'unit_price' ? Number(val) : val } : it
    ))
  }

  function addItem() { setItems((p) => [...p, newLineItem()]) }
  function removeItem(id: string) { setItems((p) => p.filter((it) => it.id !== id)) }

  const subtotal = items.reduce((s, i) => s + i.quantity * (i.unit_price || 0), 0)
  const vatAmount = Math.round(subtotal * form.vat_percent / 100)
  const total = subtotal + vatAmount

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (saving) return
    setSubmitError(null)
    const errs: Record<string, string> = {}
    if (!form.client_name.trim()) errs.client_name = 'Required'
    if (!form.invoice_number.trim()) errs.invoice_number = 'Required'
    if (Object.keys(errs).length) { setErrors(errs); return }

    const inv: Invoice = {
      id: initial?.id ?? `inv-${Date.now()}`,
      invoice_number: form.invoice_number.trim(),
      client_id: clientId || null,
      linked_type: linkedId ? (linkedType || null) : null,
      linked_id: linkedId || null,
      client_name: form.client_name.trim(),
      client_email: form.client_email.trim(),
      client_address: form.client_address.trim(),
      client_reg_number: form.client_reg_number.trim(),
      seller_name: form.seller_name.trim(),
      seller_address: form.seller_address.trim(),
      seller_reg_number: form.seller_reg_number.trim(),
      seller_bank: form.seller_bank.trim(),
      seller_iban: form.seller_iban.trim(),
      items,
      vat_percent: Number(form.vat_percent),
      status: form.status as InvoiceStatus,
      issue_date: form.issue_date ? `${form.issue_date}T00:00:00Z` : new Date().toISOString(),
      due_date: form.due_date ? `${form.due_date}T00:00:00Z` : null,
      notes: form.notes.trim(),
      lang: form.lang as InvoiceLang,
      created_at: initial?.created_at ?? new Date().toISOString(),
    }
    setSaving(true)
    try {
      await onSave(inv)
    } catch (err) {
      const msg = err instanceof Error ? err.message : (typeof err === 'object' && err && 'message' in err ? String((err as { message: unknown }).message) : 'Failed to save invoice')
      setSubmitError(msg)
    } finally {
      setSaving(false)
    }
  }

  const fc = (key: string) => `w-full rounded-xl border bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 transition-colors ${errors[key] ? 'border-red-400 focus:ring-red-400' : 'border-stone-200 focus:border-amber-500 focus:ring-amber-200'}`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="flex h-[92vh] w-full max-w-2xl flex-col rounded-2xl border border-stone-200 bg-white shadow-2xl mx-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-stone-200 px-4 sm:px-6 py-4 shrink-0">
          <span className="font-semibold text-stone-800">{editing ? 'Edit Invoice' : 'New Invoice'}</span>
          <button onClick={onClose} className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 transition-colors">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col overflow-hidden flex-1">
          <div className="overflow-y-auto flex-1 px-4 sm:px-6 py-4 space-y-5">

            {/* Meta */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Invoice Info</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-stone-500">Invoice No. <span className="text-red-500">*</span></label>
                  <input type="text" value={form.invoice_number} onChange={set('invoice_number')} className={fc('invoice_number')} />
                  {errors.invoice_number && <p className="mt-0.5 text-xs text-red-500">{errors.invoice_number}</p>}
                </div>
                <div>
                  <label className="mb-1 block text-xs text-stone-500">Language</label>
                  <select value={form.lang} onChange={set('lang')} className={fc('lang')}>
                    <option value="en">English</option>
                    <option value="lv">Latvian</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-stone-500">Issue Date</label>
                  <input type="date" value={form.issue_date} onChange={set('issue_date')} className={fc('issue_date')} />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-stone-500">Due Date</label>
                  <input type="date" value={form.due_date} onChange={set('due_date')} className={fc('due_date')} />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-stone-500">Status</label>
                  <select value={form.status} onChange={set('status')} className={fc('status')}>
                    <option value="draft">Draft</option>
                    <option value="sent">Sent</option>
                    <option value="paid">Paid</option>
                    <option value="overdue">Overdue</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-stone-500">VAT %</label>
                  <input type="number" value={form.vat_percent} onChange={set('vat_percent')} min={0} max={100} className={fc('vat_percent')} />
                </div>
              </div>
            </div>

            {/* Link to Order/Purchase */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Link to Order / Purchase</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-stone-500">Type</label>
                  <select
                    value={linkedType}
                    onChange={(e) => handleLinkedTypeChange(e.target.value as InvoiceLinkedType | '')}
                    className={fc('linked_type')}
                  >
                    <option value="">— None —</option>
                    <option value="order">Order</option>
                    <option value="purchase">Purchase</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-stone-500">
                    {linkedType === 'order' ? 'Order' : linkedType === 'purchase' ? 'Purchase' : 'Select type first'}
                  </label>
                  <select
                    value={linkedId}
                    onChange={(e) => handleLinkedIdChange(e.target.value)}
                    disabled={!linkedType}
                    className={`${fc('linked_id')} disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <option value="">— Select —</option>
                    {linkedType === 'order' && orders.map(o => (
                      <option key={o.id} value={o.id}>{o.order_number} — {o.clients.full_name}</option>
                    ))}
                    {linkedType === 'purchase' && purchases.map(p => (
                      <option key={p.id} value={p.id}>{p.product_name} — {p.customer_name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Client */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Client (Bill To)</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="mb-1 block text-xs text-stone-500">Select Client</label>
                  <select
                    value={clientId}
                    onChange={(e) => handleClientChange(e.target.value)}
                    className={fc('client_id')}
                  >
                    <option value="">— Manual entry —</option>
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.full_name} ({c.email})</option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="mb-1 block text-xs text-stone-500">Name <span className="text-red-500">*</span></label>
                  <input type="text" value={form.client_name} onChange={set('client_name')} placeholder="Anna Mueller" className={fc('client_name')} />
                  {errors.client_name && <p className="mt-0.5 text-xs text-red-500">{errors.client_name}</p>}
                </div>
                <div>
                  <label className="mb-1 block text-xs text-stone-500">Email</label>
                  <input type="email" value={form.client_email} onChange={set('client_email')} className={fc('client_email')} />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-stone-500">Reg. No. / ID</label>
                  <input type="text" value={form.client_reg_number} onChange={set('client_reg_number')} className={fc('client_reg_number')} />
                </div>
                <div className="col-span-2">
                  <label className="mb-1 block text-xs text-stone-500">Address</label>
                  <input type="text" value={form.client_address} onChange={set('client_address')} className={fc('client_address')} />
                </div>
              </div>
            </div>

            {/* Seller */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Seller</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-stone-500">Company name</label>
                  <input type="text" value={form.seller_name} onChange={set('seller_name')} className={fc('seller_name')} />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-stone-500">Reg. No.</label>
                  <input type="text" value={form.seller_reg_number} onChange={set('seller_reg_number')} className={fc('seller_reg_number')} />
                </div>
                <div className="col-span-2">
                  <label className="mb-1 block text-xs text-stone-500">Address</label>
                  <input type="text" value={form.seller_address} onChange={set('seller_address')} className={fc('seller_address')} />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-stone-500">Bank</label>
                  <input type="text" value={form.seller_bank} onChange={set('seller_bank')} className={fc('seller_bank')} />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-stone-500">IBAN</label>
                  <input type="text" value={form.seller_iban} onChange={set('seller_iban')} className={fc('seller_iban')} />
                </div>
              </div>
            </div>

            {/* Line items */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Line Items</p>
              <div className="space-y-2">
                {items.map((item) => (
                  <div key={item.id} className="grid grid-cols-[1fr_80px_100px_32px] gap-2 items-center">
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => setItem(item.id, 'description', e.target.value)}
                      placeholder="Description"
                      className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors"
                    />
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => setItem(item.id, 'quantity', e.target.value)}
                      min={1}
                      title="Qty"
                      className="rounded-xl border border-stone-200 bg-white px-2 py-2.5 text-sm text-center focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors"
                    />
                    <input
                      type="number"
                      value={item.unit_price / 100}
                      onChange={(e) => setItem(item.id, 'unit_price', String(Math.round(Number(e.target.value) * 100)))}
                      min={0}
                      step={0.01}
                      title="Unit price (€)"
                      placeholder="0.00"
                      className="rounded-xl border border-stone-200 bg-white px-2 py-2.5 text-sm text-right focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      disabled={items.length === 1}
                      className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-500 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                ))}
                <button type="button" onClick={addItem} className="flex items-center gap-1.5 rounded-xl border border-dashed border-stone-200 px-3 py-2.5 text-xs font-medium text-stone-500 hover:border-amber-400 hover:text-amber-700 transition-colors">
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
                  Add line item
                </button>
              </div>

              {/* Totals preview */}
              <div className="mt-4 rounded-xl bg-stone-50 px-4 py-3 space-y-1">
                <div className="flex justify-between text-xs text-stone-500">
                  <span>Subtotal</span><span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-xs text-stone-500">
                  <span>VAT ({form.vat_percent}%)</span><span>{formatPrice(vatAmount)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-stone-900 border-t border-stone-200 pt-1.5">
                  <span>Total</span><span className="text-amber-700">{formatPrice(total)}</span>
                </div>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="mb-1 block text-xs text-stone-500">Notes</label>
              <textarea rows={3} value={form.notes} onChange={set('notes')} className="w-full resize-none rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors" />
            </div>
          </div>

          {submitError && (
            <div className="mx-6 mb-3 rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-xs text-stone-800">
              {submitError}
            </div>
          )}

          <div className="flex justify-end gap-2 border-t border-stone-200 px-6 py-4 shrink-0">
            <button type="button" onClick={onClose} disabled={saving} className="rounded-xl border border-stone-200 bg-white text-stone-600 font-medium hover:bg-stone-50 transition-colors px-4 py-2 text-sm disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-xl bg-amber-600 text-white font-semibold hover:bg-amber-700 transition-all shadow-sm hover:shadow-md px-4 py-2 text-sm disabled:opacity-50">
              {saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Invoice'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export function InvoicesPage() {
  const showToast = useUIStore((s) => s.showToast)
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [applied, setApplied] = useState<InvoiceFilters>(DEFAULT_FILTERS)
  const [draft, setDraft] = useState<InvoiceFilters>(DEFAULT_FILTERS)
  const [showFilter, setShowFilter] = useState(false)
  const [showAdd, setShowAdd] = useState(false)
  const [draftSearch, setDraftSearch] = useState('')
  const [editInvoice, setEditInvoice] = useState<Invoice | null>(null)
  const [generateInvoice, setGenerateInvoice] = useState<Invoice | null>(null)
  const [companySettings, setCompanySettings] = useState<CompanySettings | null>(null)
  const [clients, setClients] = useState<Client[]>([])
  const [allOrders, setAllOrders] = useState<OrderWithClient[]>([])
  const [allPurchases, setAllPurchases] = useState<Purchase[]>([])

  useEffect(() => {
    getCompanySettings()
      .then(setCompanySettings)
      .catch((err) => console.error('Failed to load company settings', err))
    getClients().then(setClients).catch((err) => console.warn('Failed to load clients', err))
    getOrders().then(setAllOrders).catch((err) => console.warn('Failed to load orders', err))
    getPurchases().then(setAllPurchases).catch((err) => console.warn('Failed to load purchases', err))
  }, [])

  const fetchLiveInvoices = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getInvoices()
      setInvoices(data)
    } catch (err) {
      showToast('Failed to load invoices', 'error')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [showToast])

  useEffect(() => {
    fetchLiveInvoices()
  }, [fetchLiveInvoices])

  const filterCount = countFilters(applied) + (search ? 1 : 0)

  const filtered = useMemo(() => {
    return invoices.filter((inv) => {
      const q = search.toLowerCase()
      if (q && !inv.invoice_number.toLowerCase().includes(q) && !inv.client_name.toLowerCase().includes(q)) return false
      if (applied.status && inv.status !== applied.status) return false
      if (applied.client_name && !inv.client_name.toLowerCase().includes(applied.client_name.toLowerCase())) return false
      if (applied.client_id && inv.client_id !== applied.client_id) return false
      if (applied.linked_type) {
        if (applied.linked_type === 'none' && inv.linked_type !== null) return false
        if (applied.linked_type !== 'none' && inv.linked_type !== applied.linked_type) return false
      }
      if (applied.dateFrom && inv.issue_date < `${applied.dateFrom}T00:00:00Z`) return false
      if (applied.dateTo && inv.issue_date > `${applied.dateTo}T23:59:59Z`) return false
      return true
    }).sort((a, b) => b.created_at.localeCompare(a.created_at))
  }, [invoices, search, applied])

  // Summary stats
  const stats = useMemo(() => {
    const all = invoices
    const paid = all.filter(i => i.status === 'paid').reduce((s, i) => s + invoiceTotal(i), 0)
    const outstanding = all.filter(i => i.status === 'sent' || i.status === 'overdue').reduce((s, i) => s + invoiceTotal(i), 0)
    const overdue = all.filter(i => i.status === 'overdue').length
    return { total: all.length, paid, outstanding, overdue }
  }, [invoices])

  return (
    <div className="space-y-6">
      {/* Header: title + actions on one line on mobile */}
      <div className="flex items-center gap-2">
        <h1 className="text-xl sm:text-2xl font-bold text-stone-800">Invoices</h1>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => exportToCSV(
              filtered.map((inv) => ({
                invoice_number: inv.invoice_number,
                client_name: inv.client_name,
                client_email: inv.client_email,
                status: inv.status,
                total: formatPrice(invoiceTotal(inv)),
                vat_percent: `${inv.vat_percent}%`,
                issue_date: formatDate(inv.issue_date),
              })),
              'invoices',
              [
                { key: 'invoice_number', label: 'Invoice #' },
                { key: 'client_name', label: 'Client' },
                { key: 'client_email', label: 'Email' },
                { key: 'status', label: 'Status' },
                { key: 'total', label: 'Total' },
                { key: 'vat_percent', label: 'VAT' },
                { key: 'issue_date', label: 'Issue Date' },
              ],
            )}
            className="rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-xs font-medium text-stone-600 hover:bg-stone-50 transition-colors hidden sm:block"
          >
            Export CSV
          </button>
          {/* Filter */}
          <div className="relative">
            <button
              type="button"
              onClick={() => { setDraft(applied); setDraftSearch(search); setShowFilter(true) }}
              className={`flex items-center justify-center rounded-xl border p-2.5 transition-colors ${filterCount > 0 ? 'border-amber-400 bg-amber-50 text-amber-700' : 'border-stone-200 bg-white text-stone-500 hover:bg-stone-50'}`}
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
              </svg>
            </button>
            {filterCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-600 text-[10px] font-bold text-white">{filterCount}</span>
            )}
          </div>
          {/* New Invoice */}
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-1.5 rounded-xl bg-amber-600 text-white font-semibold hover:bg-amber-700 transition-all shadow-sm hover:shadow-md px-3 sm:px-4 py-2 text-sm"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
            <span className="hidden sm:inline">New Invoice</span>
          </button>
        </div>
      </div>

      {/* Filter chips */}
      {filterCount > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {search && <Chip label={`Search: ${search}`} onRemove={() => setSearch('')} />}
          {applied.status && <Chip label={`Status: ${applied.status}`} onRemove={() => setApplied({ ...applied, status: '' })} />}
          {applied.client_name && <Chip label={`Client: ${applied.client_name}`} onRemove={() => setApplied({ ...applied, client_name: '' })} />}
          {applied.client_id && <Chip label={`Client: ${clients.find(c => c.id === applied.client_id)?.full_name ?? applied.client_id}`} onRemove={() => setApplied({ ...applied, client_id: '' })} />}
          {applied.linked_type && <Chip label={`Type: ${applied.linked_type}`} onRemove={() => setApplied({ ...applied, linked_type: '' })} />}
          {(applied.dateFrom || applied.dateTo) && <Chip label={`Date: ${applied.dateFrom || '…'} – ${applied.dateTo || '…'}`} onRemove={() => setApplied({ ...applied, dateFrom: '', dateTo: '' })} />}
          <button onClick={() => { setApplied(DEFAULT_FILTERS); setSearch('') }} className="text-xs text-stone-400 hover:text-stone-700">Clear all</button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 text-[11px] font-semibold uppercase tracking-wider text-stone-400 bg-stone-50/80">
              <th className="px-4 py-3">Invoice No.</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Issue Date</th>
              <th className="px-4 py-3">Due Date</th>
              <th className="px-4 py-3">Total (incl. VAT)</th>
              <th className="px-4 py-3">Lang</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {loading ? (
              <tr><td colSpan={9} className="px-4 py-10 text-center text-stone-400">Loading invoices...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={9} className="px-4 py-10 text-center text-stone-400">No invoices found.</td></tr>
            ) : filtered.map((inv) => (
              <tr key={inv.id} className="border-b border-stone-100 hover:bg-amber-50/30 transition-colors">
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-stone-900">{inv.invoice_number}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  {inv.linked_type ? (
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${inv.linked_type === 'order' ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'}`}>
                      {inv.linked_type}
                    </span>
                  ) : (
                    <span className="text-xs text-stone-300">—</span>
                  )}
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <p className="font-medium text-stone-900">{inv.client_name}</p>
                  {inv.client_email && <p className="text-xs text-stone-400">{inv.client_email}</p>}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-stone-500">{formatDate(inv.issue_date)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-stone-500">{inv.due_date ? formatDate(inv.due_date) : '—'}</td>
                <td className="whitespace-nowrap px-4 py-3 font-semibold text-stone-900">{formatPrice(invoiceTotal(inv))}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className="inline-flex items-center gap-1 rounded-md border border-stone-200 px-1.5 py-0.5 text-xs font-medium text-stone-600">
                    {inv.lang === 'lv' ? '🇱🇻' : '🇬🇧'} {inv.lang.toUpperCase()}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <StatusBadge status={inv.status} />
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <div className="flex items-center gap-1">
                    {/* Generate button */}
                    <button
                      type="button"
                      title="Show invoice"
                      onClick={() => setGenerateInvoice(inv)}
                      className="flex items-center gap-1 rounded-xl border border-stone-200 px-2.5 py-1.5 text-xs font-medium text-stone-600 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700 transition-colors"
                    >
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                      </svg>
                      Show
                    </button>
                    {/* Edit */}
                    <button
                      type="button"
                      title="Edit"
                      onClick={() => setEditInvoice(inv)}
                      className="rounded-lg p-1.5 text-stone-400 hover:bg-amber-50 hover:text-amber-600 transition-colors"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125" />
                      </svg>
                    </button>
                    <DeleteBtn onClick={async () => {
                      try {
                        await deleteInvoice(inv.id)
                        setInvoices((p) => p.filter((i) => i.id !== inv.id))
                      } catch (err) {
                        showToast('Failed to delete invoice', 'error')
                        console.error(err)
                        return
                      }
                      showToast('Invoice deleted', 'info')
                    }} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modals */}
      {showFilter && (
        <FilterModal
          draft={draft}
          setDraft={setDraft}
          clients={clients}
          search={draftSearch}
          onSearchChange={setDraftSearch}
          onApply={() => { setApplied(draft); setSearch(draftSearch); setShowFilter(false) }}
          onReset={() => { setDraft(DEFAULT_FILTERS); setDraftSearch('') }}
          onClose={() => setShowFilter(false)}
        />
      )}
      {showAdd && (
        <InvoiceFormModal
          companySettings={companySettings}
          existingInvoices={invoices}
          clients={clients}
          orders={allOrders}
          purchases={allPurchases}
          onSave={async (inv) => {
            try {
              const { id: _id, created_at: _ca, ...rest } = inv
              const created = await createInvoice(rest)
              setInvoices((p) => [created, ...p])
            } catch (err) {
              showToast('Failed to create invoice', 'error')
              console.error(err)
              throw err
            }
            setShowAdd(false)
            showToast('Invoice created', 'success')
          }}
          onClose={() => setShowAdd(false)}
        />
      )}
      {editInvoice && (
        <InvoiceFormModal
          initial={editInvoice}
          companySettings={companySettings}
          existingInvoices={invoices}
          clients={clients}
          orders={allOrders}
          purchases={allPurchases}
          onSave={async (inv) => {
            try {
              const { id, created_at: _ca, ...rest } = inv
              const updated = await updateInvoice(id, rest)
              setInvoices((p) => p.map((i) => i.id === id ? updated : i))
            } catch (err) {
              showToast('Failed to update invoice', 'error')
              console.error(err)
              throw err
            }
            setEditInvoice(null)
            showToast('Invoice updated', 'success')
          }}
          onClose={() => setEditInvoice(null)}
        />
      )}
      {generateInvoice && (
        <GenerateModal invoice={generateInvoice} onClose={() => setGenerateInvoice(null)} />
      )}
    </div>
  )
}
