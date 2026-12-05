import { useState, useMemo, useEffect, useRef } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import type { Order, OrderStatus } from '../../types/Order.types'
import type { OrderWithClient, ActivityLogEntry } from '../../services/orders.service'
import { getStatusHistory, getActivityLog } from '../../services/orders.service'
import type { OrderStatusHistoryEntry } from '../../types/Order.types'
import type { Invoice, InvoiceLang } from '../../types/Invoice.types'
import { formatPrice, formatDate, formatStatusLabel } from '../../utils/formatters'
import { useRoleStore } from '../../stores/useRoleStore'
import { useUIStore } from '../../stores/useUIStore'
import { useOrderStore } from '../../stores/useOrderStore'
import { useAuthStore } from '../../stores/useAuthStore'
import { createInvoiceFromOrder, getInvoiceByOrderNumber } from '../../services/invoices.service'
import { exportToCSV } from '../../utils/csv'

/** Extract client info from live OrderWithClient (joined data) */
function getClientInfo(order: Order | OrderWithClient): { full_name: string; id: string } | undefined {
  if ('clients' in order && order.clients) {
    return {
      full_name: order.clients.full_name,
      id: order.client_id,
    }
  }
  return undefined
}

const ALL_STATUSES: OrderStatus[] = [
  'new',
  'awaiting_price',
  'price_sent',
  'order_confirmed',
  'awaiting_payment',
  'in_production',
  'awaiting_shipping',
  'shipped',
  'received',
  'problem',
]

const STATUS_COLORS: Record<OrderStatus, string> = {
  new: 'bg-blue-50 text-blue-700 border-blue-200 font-semibold',
  awaiting_price: 'bg-amber-50 text-amber-700 border-amber-200 font-semibold',
  price_sent: 'bg-orange-50 text-orange-700 border-orange-200 font-semibold',
  order_confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold',
  awaiting_payment: 'bg-yellow-50 text-yellow-700 border-yellow-200 font-semibold',
  in_production: 'bg-purple-50 text-purple-700 border-purple-200 font-semibold',
  awaiting_shipping: 'bg-cyan-50 text-cyan-700 border-cyan-200 font-semibold',
  shipped: 'bg-indigo-50 text-indigo-700 border-indigo-200 font-semibold',
  received: 'bg-teal-50 text-teal-700 border-teal-200 font-semibold',
  problem: 'bg-red-50 text-red-700 border-red-200 font-semibold',
}

const STATUS_LEFT_BORDER: Record<OrderStatus, string> = {
  new: 'border-l-blue-400',
  awaiting_price: 'border-l-amber-400',
  price_sent: 'border-l-orange-400',
  order_confirmed: 'border-l-emerald-400',
  awaiting_payment: 'border-l-yellow-400',
  in_production: 'border-l-purple-400',
  awaiting_shipping: 'border-l-cyan-400',
  shipped: 'border-l-indigo-400',
  received: 'border-l-teal-400',
  problem: 'border-l-red-400',
}

const STATUS_BAR_COLORS: Record<OrderStatus, string> = {
  new: 'bg-blue-400',
  awaiting_price: 'bg-amber-400',
  price_sent: 'bg-orange-400',
  order_confirmed: 'bg-emerald-400',
  awaiting_payment: 'bg-yellow-400',
  in_production: 'bg-purple-400',
  awaiting_shipping: 'bg-cyan-400',
  shipped: 'bg-indigo-400',
  received: 'bg-teal-400',
  problem: 'bg-red-400',
}


/* ── Status Pipeline ── */

function OrderPipeline({ orders, activeStatus, onStatusFilter }: { orders: (Order | OrderWithClient)[]; activeStatus: OrderStatus | 'all'; onStatusFilter: (status: OrderStatus) => void }) {
  const total = orders.length
  const counts: Record<OrderStatus, number> = { new: 0, awaiting_price: 0, price_sent: 0, order_confirmed: 0, awaiting_payment: 0, in_production: 0, awaiting_shipping: 0, shipped: 0, received: 0, problem: 0 }
  for (const o of orders) counts[o.status]++
  if (total === 0) return null

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-400">Order Pipeline</p>
        <span className="text-xs text-stone-400">{total} total</span>
      </div>
      <div className="flex h-3 rounded-full bg-stone-100 overflow-hidden">
        {ALL_STATUSES.map((s) => {
          const pct = (counts[s] / total) * 100
          if (pct === 0) return null
          return (<button key={s} onClick={() => onStatusFilter(s)} className={`${STATUS_BAR_COLORS[s]} transition-opacity hover:opacity-80`} style={{ width: `${Math.max(pct, 2)}%` }} title={`${formatStatusLabel(s)}: ${counts[s]}`} />)
        })}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-3">
        {ALL_STATUSES.map((s) => (
          counts[s] > 0 ? (
            <button key={s} onClick={() => onStatusFilter(s)} className={`flex items-center gap-1.5 text-xs transition-colors ${activeStatus === s ? 'font-bold text-stone-900' : 'text-stone-500 hover:text-stone-700'}`}>
              <span className={`h-2.5 w-2.5 rounded-full ${STATUS_BAR_COLORS[s]}`} />
              <span>{formatStatusLabel(s)}</span>
              <span className="text-stone-400">({counts[s]})</span>
            </button>
          ) : null
        ))}
      </div>
    </div>
  )
}

interface OrderRowProps {
  order: Order | OrderWithClient
  onStatusChange: (orderId: string, status: OrderStatus) => void
  onDelete: (orderId: string) => void
  showDetails: boolean
}

interface PricingModalProps {
  order: Order | OrderWithClient
  onClose: () => void
}

function PricingModal({ order, onClose }: PricingModalProps) {
  const showToast = useUIStore((s) => s.showToast)
  const updatePricing = useOrderStore((s) => s.updatePricing)

  const [quotedInput, setQuotedInput] = useState<string>(
    order.quoted_price != null ? (order.quoted_price / 100).toFixed(2) : ''
  )
  const [deliveryInput, setDeliveryInput] = useState<string>(
    order.delivery_price != null ? (order.delivery_price / 100).toFixed(2) : ''
  )
  const [taxRate, setTaxRate] = useState<string>(String(order.vat_percent))
  const [saving, setSaving] = useState(false)

  const quotedEur = parseFloat(quotedInput) || 0
  const deliveryEur = parseFloat(deliveryInput) || 0
  const taxRateNum = parseFloat(taxRate) || 0
  const subtotal = quotedEur + deliveryEur
  const taxAmount = subtotal * (taxRateNum / 100)
  const total = subtotal + taxAmount

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm rounded-2xl border border-stone-200 bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-stone-900">Pricing</h2>
            <p className="text-xs text-stone-400">{order.order_number}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 px-6 py-5">
          {/* Quoted Price */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-stone-400">Quoted Price (€)</label>
            <div className="mt-1 flex items-center rounded-xl border border-stone-200 bg-white focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-200 transition-colors">
              <span className="px-3 text-sm text-stone-400">€</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={quotedInput}
                onChange={(e) => setQuotedInput(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-r-xl bg-transparent py-2.5 pr-3 text-sm text-stone-900 placeholder-stone-300 focus:outline-none"
              />
            </div>
          </div>

          {/* Delivery Price */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-stone-400">Delivery Price (€)</label>
            <div className="mt-1 flex items-center rounded-xl border border-stone-200 bg-white focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-200 transition-colors">
              <span className="px-3 text-sm text-stone-400">€</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={deliveryInput}
                onChange={(e) => setDeliveryInput(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-r-xl bg-transparent py-2.5 pr-3 text-sm text-stone-900 placeholder-stone-300 focus:outline-none"
              />
            </div>
          </div>

          {/* Tax Rate */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-stone-400">Tax Rate (%)</label>
            <div className="mt-1 flex items-center rounded-xl border border-stone-200 bg-white focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-200 transition-colors">
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
                placeholder="0"
                className="w-full rounded-l-xl bg-transparent py-2 pl-3 text-sm text-stone-900 placeholder-stone-300 focus:outline-none"
              />
              <span className="px-3 text-sm text-stone-400">%</span>
            </div>
          </div>

          {/* Totals */}
          <div className="space-y-2 rounded-xl bg-stone-50 p-4">
            <div className="flex items-center justify-between text-sm text-stone-500">
              <span>Subtotal</span>
              <span>€{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-sm text-stone-500">
              <span>Tax ({taxRateNum}%)</span>
              <span>€{taxAmount.toFixed(2)}</span>
            </div>
            <div className="border-t border-stone-200 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-stone-800">Total</span>
                <span className="text-base font-bold text-stone-900">€{total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-stone-100 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={async () => {
              const quotedCents = quotedInput.trim() === '' ? null : Math.round(parseFloat(quotedInput) * 100)
              const deliveryCents = deliveryInput.trim() === '' ? null : Math.round(parseFloat(deliveryInput) * 100)
              const vatPercent = parseFloat(taxRate) || 0

              if (quotedCents !== null && isNaN(quotedCents)) {
                showToast('Invalid quoted price', 'error')
                return
              }
              if (deliveryCents !== null && isNaN(deliveryCents)) {
                showToast('Invalid delivery price', 'error')
                return
              }

              setSaving(true)
              try {
                await updatePricing(order.id, quotedCents, deliveryCents, vatPercent)
                showToast('Pricing updated', 'success')
                onClose()
              } catch {
                showToast('Failed to update pricing', 'error')
              } finally {
                setSaving(false)
              }
            }}
            className="rounded-xl bg-amber-600 px-5 py-2 text-sm font-semibold text-white transition-all shadow-sm hover:bg-amber-700 hover:shadow-md disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save Prices'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Change Log Modal ────────────────────────────────────────────────────────

interface ChangeLogModalProps {
  order: Order | OrderWithClient
  onClose: () => void
}

function ChangeLogModal({ order, onClose }: ChangeLogModalProps) {
  const [tab, setTab] = useState<'status' | 'activity'>('status')
  const [statusHistory, setStatusHistory] = useState<OrderStatusHistoryEntry[]>([])
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      getStatusHistory(order.id),
      getActivityLog(order.id),
    ])
      .then(([sh, al]) => {
        setStatusHistory(sh)
        setActivityLog(al)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [order.id])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl border border-stone-200 bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-stone-900">Change Log</h2>
            <p className="text-xs text-stone-400">{order.order_number}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-stone-100">
          <button
            type="button"
            onClick={() => setTab('status')}
            className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
              tab === 'status'
                ? 'border-b-2 border-amber-600 text-amber-700'
                : 'text-stone-400 hover:text-stone-600'
            }`}
          >
            Status History
          </button>
          <button
            type="button"
            onClick={() => setTab('activity')}
            className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
              tab === 'activity'
                ? 'border-b-2 border-amber-600 text-amber-700'
                : 'text-stone-400 hover:text-stone-600'
            }`}
          >
            Activity Log
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[50vh] overflow-y-auto px-6 py-4">
          {loading ? (
            <p className="py-8 text-center text-sm text-stone-400">Loading...</p>
          ) : tab === 'status' ? (
            statusHistory.length === 0 ? (
              <p className="py-8 text-center text-sm text-stone-400">No status changes recorded.</p>
            ) : (
              <div className="space-y-3">
                {statusHistory.map((entry) => (
                  <div key={entry.id} className="flex items-start gap-3 rounded-xl bg-stone-50 p-3">
                    <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                      </svg>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-sm">
                        {entry.from_status ? (
                          <>
                            <span className="font-medium text-stone-500">{formatStatusLabel(entry.from_status)}</span>
                            <svg className="h-3 w-3 text-stone-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                            </svg>
                            <span className="font-semibold text-stone-800">{formatStatusLabel(entry.to_status)}</span>
                          </>
                        ) : (
                          <span className="font-semibold text-stone-800">Created as {formatStatusLabel(entry.to_status)}</span>
                        )}
                      </div>
                      {entry.note && <p className="mt-0.5 text-xs text-stone-500">{entry.note}</p>}
                      <p className="mt-0.5 text-[11px] text-stone-400">{formatDate(entry.created_at)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : activityLog.length === 0 ? (
            <p className="py-8 text-center text-sm text-stone-400">No activity recorded.</p>
          ) : (
            <div className="space-y-3">
              {activityLog.map((entry) => (
                <div key={entry.id} className="flex items-start gap-3 rounded-xl bg-stone-50 p-3">
                  <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125" />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="font-medium text-stone-700 capitalize">{entry.field}</span>
                      {entry.from_value && (
                        <>
                          {' '}from <span className="text-stone-500">{entry.from_value}</span>
                        </>
                      )}
                      {' '}to <span className="font-semibold text-stone-800">{entry.to_value}</span>
                    </p>
                    {entry.changed_by_name && (
                      <p className="mt-0.5 text-xs text-stone-500">by {entry.changed_by_name}</p>
                    )}
                    <p className="mt-0.5 text-[11px] text-stone-400">{formatDate(entry.created_at)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-stone-100 px-6 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Order Invoice Modal (uses existing invoice template) ─────────────────────

function buildInvoiceFromOrder(order: Order | OrderWithClient): Invoice {
  const client = getClientInfo(order)
  const items = []

  if (order.quoted_price != null) {
    items.push({
      id: 'li-chest',
      description: `Custom Chest — ${formatStatusLabel(order.wood)}, ${formatStatusLabel(order.style)}, ${formatStatusLabel(order.color)}, ${formatStatusLabel(order.hardware)}, ${formatStatusLabel(order.decoration)}`,
      quantity: 1,
      unit_price: order.quoted_price,
    })
  }
  if (order.delivery_price != null && order.delivery_price > 0) {
    items.push({
      id: 'li-delivery',
      description: 'Delivery',
      quantity: 1,
      unit_price: order.delivery_price,
    })
  }

  return {
    id: `inv-${order.id}`,
    invoice_number: order.order_number,
    client_name: client?.full_name ?? '',
    client_email: 'clients' in order && order.clients ? order.clients.email : '',
    client_address: 'clients' in order && order.clients ? `${order.clients.city}, ${order.clients.country}` : '',
    client_reg_number: '',
    seller_name: 'Sundun SIA',
    seller_address: '',
    seller_reg_number: '',
    seller_bank: '',
    seller_iban: '',
    items,
    vat_percent: order.vat_percent,
    status: 'draft',
    issue_date: new Date().toISOString().split('T')[0],
    due_date: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    notes: order.special_requests ?? '',
    lang: 'en',
    created_at: order.created_at,
  }
}

interface OrderInvoiceModalProps {
  order: Order | OrderWithClient
  onClose: () => void
}

function OrderInvoiceModal({ order, onClose }: OrderInvoiceModalProps) {
  const fallback = useMemo(() => buildInvoiceFromOrder(order), [order])
  const [invoice, setInvoice] = useState<Invoice>(fallback)
  const [lang, setLang] = useState<InvoiceLang>(fallback.lang)
  const [generating, setGenerating] = useState(false)
  const [generated, setGenerated] = useState(false)
  const printRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    getInvoiceByOrderNumber(order.order_number).then((saved) => {
      if (saved) setInvoice(saved)
    }).catch(() => { /* use fallback */ })
  }, [order.order_number])

  const subtotal = invoice.items.reduce((s, i) => s + i.quantity * i.unit_price, 0)
  const total = Math.round(subtotal * (1 + invoice.vat_percent / 100))
  const vat = total - subtotal

  const T = lang === 'lv' ? {
    title: 'RĒĶINS', seller: 'Pārdevējs', buyer: 'Pircējs', regNr: 'Reģ. Nr.',
    bank: 'Banka', iban: 'IBAN', invoiceNr: 'Rēķina Nr.', issueDate: 'Izrakstīšanas datums',
    dueDate: 'Apmaksas termiņš', desc: 'Apraksts', qty: 'Daudzums', unitPrice: 'Vienības cena',
    amount: 'Summa', subtotal: 'Starpsumma', vatLabel: (p: number) => `PVN (${p}%)`,
    totalLabel: 'KOPĀ', notes: 'Piezīmes', thankYou: 'Paldies par sadarbību!',
  } : {
    title: 'INVOICE', seller: 'Seller', buyer: 'Bill To', regNr: 'Reg. No.',
    bank: 'Bank', iban: 'IBAN', invoiceNr: 'Invoice No.', issueDate: 'Issue Date',
    dueDate: 'Due Date', desc: 'Description', qty: 'Qty', unitPrice: 'Unit Price',
    amount: 'Amount', subtotal: 'Subtotal', vatLabel: (p: number) => `VAT (${p}%)`,
    totalLabel: 'TOTAL', notes: 'Notes', thankYou: 'Thank you for your business!',
  }

  function handleGenerate() {
    setGenerating(true)
    setTimeout(() => { setGenerating(false); setGenerated(true) }, 900)
  }

  function handlePrint() {
    if (!printRef.current) return
    const w = window.open('', '_blank')
    if (!w) return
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
      <div className="flex h-[92vh] w-full max-w-3xl flex-col rounded-2xl border border-stone-200 bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 shrink-0">
          <div>
            <p className="font-semibold text-stone-900">Generate Invoice</p>
            <p className="text-xs text-stone-400 mt-0.5">{invoice.invoice_number} · {invoice.client_name}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex rounded-xl border border-stone-200 overflow-hidden text-sm font-medium">
              {(['lv', 'en'] as InvoiceLang[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => { setLang(l); setGenerated(false) }}
                  className={`px-4 py-1.5 transition-colors ${lang === l ? 'bg-amber-600 text-white' : 'text-stone-600 hover:bg-stone-50'}`}
                >
                  {l === 'lv' ? 'LV' : 'EN'}
                </button>
              ))}
            </div>
            <button onClick={onClose} className="rounded-full p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700">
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
            <div className="grid grid-cols-2 gap-6 mb-6 rounded-xl bg-stone-50 px-5 py-4">
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-stone-400">{T.seller}</p>
                <p className="font-bold text-stone-900">{invoice.seller_name}</p>
                {invoice.seller_address && (
                  <p className="text-xs text-stone-500 mt-0.5 leading-relaxed">
                    {invoice.seller_address}
                    {invoice.seller_reg_number && <><br />{T.regNr} {invoice.seller_reg_number}</>}
                    {invoice.seller_bank && <><br />{T.bank}: {invoice.seller_bank}</>}
                    {invoice.seller_iban && <><br />{T.iban}: {invoice.seller_iban}</>}
                  </p>
                )}
              </div>
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-stone-400">{T.buyer}</p>
                <p className="font-bold text-stone-900">{invoice.client_name}</p>
                <p className="text-xs text-stone-500 mt-0.5 leading-relaxed">
                  {invoice.client_address}
                  {invoice.client_email && <><br />{invoice.client_email}</>}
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
                  {invoice.items.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-3 py-6 text-center text-sm text-stone-400">
                        No pricing set yet. Set quoted price first.
                      </td>
                    </tr>
                  )}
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
          <button type="button" onClick={onClose} className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-50">
            Close
          </button>
          <div className="flex gap-2">
            {generated && (
              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-50"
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
              className="flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2 text-sm font-semibold text-white transition-all shadow-sm hover:bg-amber-700 hover:shadow-md disabled:opacity-60"
            >
              {generating ? (
                <>
                  <span className="flex gap-1">
                    {[0,1,2].map(i => (
                      <span key={i} className="h-1.5 w-1.5 rounded-full bg-white/80" style={{ animation: `invBounce 0.8s ease-in-out ${i * 0.15}s infinite` }} />
                    ))}
                  </span>
                  Generating...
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
        <style>{`@keyframes invBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}`}</style>
      </div>
    </div>
  )
}

function OrderRow({ order, onStatusChange, onDelete, showDetails }: OrderRowProps) {
  const client = getClientInfo(order)
  const navigate = useNavigate()
  const [showDesignModal, setShowDesignModal] = useState(false)
  const [showPricingModal, setShowPricingModal] = useState(false)
  const [showChangeLog, setShowChangeLog] = useState(false)
  const [showInvoiceModal, setShowInvoiceModal] = useState(false)
  const { canSee } = useRoleStore()
  const rowShowToast = useUIStore((s) => s.showToast)

  return (
    <>
    <tr className="border-b border-stone-100 transition-colors hover:bg-amber-50/40 even:bg-stone-50/40">
      <td className="px-4 py-3 text-sm font-medium">
        <Link
          to={`/admin/orders/${order.id}`}
          className="text-amber-700 hover:text-amber-900 underline-offset-2 hover:underline"
        >
          {order.order_number}
        </Link>
      </td>
      {canSee('orders.client') && (
        <td className="px-4 py-3 text-sm font-medium">
          {client ? (
            <Link
              to={`/admin/clients/${client.id}`}
              className="text-amber-700 hover:text-amber-900 underline-offset-2 hover:underline"
            >
              {client.full_name}
            </Link>
          ) : (
            <span className="text-stone-400">Unknown</span>
          )}
        </td>
      )}
      <td className="px-4 py-3 text-sm">
        <select
          value={order.status}
          onChange={(e) => onStatusChange(order.id, e.target.value as OrderStatus)}
          className={`rounded-full border px-3 py-1.5 text-xs cursor-pointer shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-300 transition-shadow hover:shadow-md ${STATUS_COLORS[order.status]}`}
        >
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>
              {formatStatusLabel(s)}
            </option>
          ))}
        </select>
      </td>
      {showDetails && (
        <>
          <td className="px-4 py-3 text-sm text-stone-700">{formatStatusLabel(order.wood)}</td>
          <td className="px-4 py-3 text-sm text-stone-700">{formatStatusLabel(order.style)}</td>
          <td className="px-4 py-3 text-sm text-stone-700">{formatStatusLabel(order.color)}</td>
          <td className="px-4 py-3 text-sm text-stone-700">{formatStatusLabel(order.hardware)}</td>
          <td className="px-4 py-3 text-sm text-stone-700">{formatStatusLabel(order.decoration)}</td>
        </>
      )}
      <td className="px-4 py-3">
        <button
          type="button"
          onClick={() => setShowDesignModal(true)}
          title="View chest design"
          className="group flex h-10 w-14 items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-stone-400 transition-all hover:border-amber-300 hover:bg-amber-50 hover:text-amber-600 hover:shadow-sm overflow-hidden"
        >
          {order.design_image_url ? (
            <img src={order.design_image_url} alt="" className="h-full w-full object-cover" />
          ) : (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
            </svg>
          )}
        </button>
      </td>
      {canSee('orders.price') && (
        <td className="px-4 py-3">
          <button
            type="button"
            onClick={() => setShowPricingModal(true)}
            title="Edit pricing"
            className="rounded-lg px-2 py-1 text-sm text-stone-700 transition-colors hover:bg-amber-50 hover:text-amber-700"
          >
            {order.quoted_price !== null ? (
              <div className="flex flex-col gap-0.5 text-left">
                <span className="flex items-center gap-1" title="Chest price">
                  <svg className="h-3.5 w-3.5 text-amber-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" /></svg>
                  {formatPrice(order.quoted_price)}
                </span>
                <span className="flex items-center gap-1 font-semibold" title="Total incl. delivery + VAT">
                  <svg className="h-3.5 w-3.5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" /></svg>
                  {formatPrice(Math.round(((order.quoted_price ?? 0) + (order.delivery_price ?? 0)) * (1 + order.vat_percent / 100)))}
                </span>
              </div>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-lg border border-dashed border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
                Add Price
              </span>
            )}
          </button>
        </td>
      )}
      <td className="px-4 py-3 text-sm text-stone-500">{formatDate(order.created_at)}</td>
      {canSee('orders.actions') && (
        <td className="px-4 py-3">
        <div className="flex items-center gap-0.5 rounded-xl border border-stone-100 bg-stone-50/50 p-0.5">
          {/* Edit */}
          <button
            type="button"
            title="Edit"
            onClick={() => navigate(`/admin/orders/${order.id}`)}
            className="rounded-lg p-2 text-stone-400 transition-all hover:bg-white hover:text-amber-600 hover:shadow-sm"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125" />
            </svg>
          </button>
          {/* Changes Log */}
          <button
            type="button"
            title="Changes Log"
            onClick={() => setShowChangeLog(true)}
            className="rounded-lg p-2 text-stone-400 transition-all hover:bg-white hover:text-amber-600 hover:shadow-sm"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          </button>
          {/* Download */}
          <button
            type="button"
            title="Download Invoice"
            onClick={() => setShowInvoiceModal(true)}
            className="rounded-lg p-2 text-stone-400 transition-all hover:bg-white hover:text-amber-600 hover:shadow-sm"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
          </button>
          {/* Delete */}
          <button
            type="button"
            title="Delete"
            onClick={() => {
              if (window.confirm(`Delete order ${order.order_number}?`)) {
                onDelete(order.id)
              }
            }}
            className="rounded-lg p-2 text-stone-400 transition-all hover:bg-red-50 hover:text-red-600 hover:shadow-sm"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
            </svg>
          </button>
        </div>
      </td>
      )}
    </tr>

    {/* Pricing modal */}
    {showPricingModal && (
      <PricingModal order={order} onClose={() => setShowPricingModal(false)} />
    )}

    {/* Change log modal */}
    {showChangeLog && (
      <ChangeLogModal order={order} onClose={() => setShowChangeLog(false)} />
    )}

    {/* Invoice modal */}
    {showInvoiceModal && (
      <OrderInvoiceModal order={order} onClose={() => setShowInvoiceModal(false)} />
    )}

    {/* Design image modal */}
    {showDesignModal && (
      <tr>
        <td colSpan={12} className="p-0">
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowDesignModal(false)}
          >
            <div
              className="relative w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-4 shadow-2xl animate-in fade-in zoom-in-95 duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3">
                <div>
                  <h2 className="text-base font-semibold text-stone-900">Chest Design</h2>
                  <p className="text-xs text-stone-400">{order.order_number}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDesignModal(false)}
                  className="rounded-full p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              {order.design_image_url ? (
                <div className="w-full overflow-hidden rounded-xl">
                  <img src={order.design_image_url} alt="Chest design" className="w-full h-auto max-h-96 object-contain rounded-xl" />
                </div>
              ) : (
                <div className="flex h-72 w-full items-center justify-center rounded-xl bg-stone-100">
                  <div className="flex flex-col items-center gap-3 text-stone-400">
                    <svg className="h-14 w-14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
                    </svg>
                    <p className="text-sm font-medium">No design image uploaded yet</p>
                  </div>
                </div>
              )}
              <div className="mt-3 flex justify-end">
                {order.design_image_url ? (
                  <a
                    href={order.design_image_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-600 transition-colors hover:bg-stone-50"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                    </svg>
                    Download
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => rowShowToast('No design image uploaded yet', 'info')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-600 transition-colors hover:bg-stone-50"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                    </svg>
                    Download
                  </button>
                )}
              </div>
            </div>
          </div>
        </td>
      </tr>
    )}
    </>
  )
}

interface FilterState {
  clientName: string
  status: OrderStatus | 'all'
  priceMin: string
  priceMax: string
  dateFrom: string
  dateTo: string
  wood: string
  style: string
  color: string
  hardware: string
  decoration: string
}

const DEFAULT_FILTERS: FilterState = {
  clientName: '',
  status: 'all',
  priceMin: '',
  priceMax: '',
  dateFrom: '',
  dateTo: '',
  wood: '',
  style: '',
  color: '',
  hardware: '',
  decoration: '',
}

function hasActiveFilters(f: FilterState): boolean {
  return (
    f.clientName !== '' ||
    f.status !== 'all' ||
    f.priceMin !== '' ||
    f.priceMax !== '' ||
    f.dateFrom !== '' ||
    f.dateTo !== '' ||
    f.wood !== '' ||
    f.style !== '' ||
    f.color !== '' ||
    f.hardware !== '' ||
    f.decoration !== ''
  )
}

interface FilterModalProps {
  filters: FilterState
  draft: FilterState
  setDraft: (f: FilterState) => void
  search: string
  onSearchChange: (v: string) => void
  onApply: () => void
  onReset: () => void
  onClose: () => void
}

function FilterModal({ draft, setDraft, search, onSearchChange, onApply, onReset, onClose }: FilterModalProps) {
  const update = (key: keyof FilterState, value: string) =>
    setDraft({ ...draft, [key]: value })

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl rounded-2xl border border-stone-200 bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
              </svg>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-stone-900">Filter Orders</h2>
              <p className="text-xs text-stone-400">Narrow down results</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[70vh] overflow-y-auto px-6 py-5 space-y-6">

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
                placeholder="Search order # or client..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-9 pr-3 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
              />
            </div>
          </div>
          <div className="border-t border-stone-100" />

          {/* Client & Status */}
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">General</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-medium text-stone-600">Client Name</label>
                <div className="relative">
                  <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                  </svg>
                  <input
                    type="text"
                    placeholder="Search by client name..."
                    value={draft.clientName}
                    onChange={(e) => update('clientName', e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-9 pr-3 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                  />
                </div>
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-medium text-stone-600">Status</label>
                <select
                  value={draft.status}
                  onChange={(e) => update('status', e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-700 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                >
                  <option value="all">Any status</option>
                  {ALL_STATUSES.map((s) => (
                    <option key={s} value={s}>{formatStatusLabel(s)}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-stone-100" />

          {/* Price Range */}
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Price Range (EUR)</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Min Price</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-stone-400">€</span>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={draft.priceMin}
                    onChange={(e) => update('priceMin', e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-7 pr-3 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Max Price</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-stone-400">€</span>
                  <input
                    type="number"
                    min="0"
                    placeholder="No limit"
                    value={draft.priceMax}
                    onChange={(e) => update('priceMax', e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-7 pr-3 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-stone-100" />

          {/* Date Range */}
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Date Range</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">From</label>
                <input
                  type="date"
                  value={draft.dateFrom}
                  onChange={(e) => update('dateFrom', e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-800 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">To</label>
                <input
                  type="date"
                  value={draft.dateTo}
                  onChange={(e) => update('dateTo', e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-800 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-stone-100" />

          {/* Details */}
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Details</p>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  { key: 'wood', label: 'Wood', options: ['oak', 'walnut', 'ash', 'pine'] },
                  { key: 'style', label: 'Style', options: ['rustic', 'vintage', 'classic', 'modern'] },
                  { key: 'color', label: 'Color', options: ['natural', 'dark-walnut', 'whitewash', 'charcoal'] },
                  { key: 'hardware', label: 'Hardware', options: ['brass', 'vintage-bronze', 'iron', 'matte-black'] },
                  { key: 'decoration', label: 'Decoration', options: ['minimal', 'carved-panels', 'metal-corners', 'ornamental'] },
                ] as { key: keyof FilterState; label: string; options: string[] }[]
              ).map(({ key, label, options }) => (
                <div key={key}>
                  <label className="mb-1 block text-xs font-medium text-stone-600">{label}</label>
                  <select
                    value={draft[key] as string}
                    onChange={(e) => update(key, e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-700 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                  >
                    <option value="">Any {label.toLowerCase()}</option>
                    {options.map((o) => (
                      <option key={o} value={o}>{formatStatusLabel(o)}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-stone-100 px-6 py-4">
          <button
            type="button"
            onClick={onReset}
            className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-50"
          >
            Reset All
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onApply}
              className="rounded-xl bg-amber-600 px-5 py-2 text-sm font-semibold text-white transition-all shadow-sm hover:bg-amber-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-1"
            >
              Apply Filters
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

type ViewMode = 'table' | 'kanban'
type SortKey = 'order_number' | 'client' | 'status' | 'price' | 'date'
type SortDir = 'asc' | 'desc'

const KANBAN_COLUMNS: { label: string; statuses: OrderStatus[] }[] = [
  { label: 'Recent Orders', statuses: ['new', 'awaiting_price', 'price_sent'] },
  { label: 'In Progress', statuses: ['order_confirmed', 'awaiting_payment', 'in_production', 'awaiting_shipping'] },
  { label: 'Completed', statuses: ['shipped', 'received'] },
  { label: 'Problems', statuses: ['problem'] },
]

const KANBAN_COLUMN_STYLES: Record<string, { header: string; dot: string; drop: string }> = {
  'Recent Orders': { header: 'text-blue-700 bg-blue-50 border-blue-200', dot: 'bg-blue-400', drop: 'border-blue-300 bg-blue-50/40' },
  'In Progress':   { header: 'text-purple-700 bg-purple-50 border-purple-200', dot: 'bg-purple-400', drop: 'border-purple-300 bg-purple-50/40' },
  'Completed':     { header: 'text-teal-700 bg-teal-50 border-teal-200', dot: 'bg-teal-400', drop: 'border-teal-300 bg-teal-50/40' },
  'Problems':      { header: 'text-red-700 bg-red-50 border-red-200', dot: 'bg-red-400', drop: 'border-red-300 bg-red-50/40' },
}

interface KanbanCardProps {
  order: Order | OrderWithClient
  onStatusChange: (orderId: string, status: OrderStatus) => void
  onDelete: (orderId: string) => void
}

function KanbanCard({ order, onStatusChange, onDelete }: KanbanCardProps) {
  const client = getClientInfo(order)
  const navigate = useNavigate()
  const [dragging, setDragging] = useState(false)

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('orderId', order.id)
        setDragging(true)
      }}
      onDragEnd={() => setDragging(false)}
      className={`rounded-2xl border border-stone-200 border-l-[3px] ${STATUS_LEFT_BORDER[order.status]} bg-white p-3 shadow-sm transition-all cursor-grab active:cursor-grabbing select-none ${
        dragging ? 'opacity-40 scale-95' : 'hover:shadow-lg hover:border-stone-300'
      }`}
    >
      {/* Order number + actions */}
      <div className="flex items-center justify-between gap-2">
        <Link
          to={`/admin/orders/${order.id}`}
          className="text-xs font-semibold text-amber-700 hover:underline underline-offset-2"
          draggable={false}
        >
          {order.order_number}
        </Link>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            title="Open"
            onClick={() => navigate(`/admin/orders/${order.id}`)}
            className="rounded p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700 transition-colors"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125" />
            </svg>
          </button>
          <button
            type="button"
            title="Delete"
            onClick={() => {
              if (window.confirm(`Delete order ${order.order_number}?`)) onDelete(order.id)
            }}
            className="rounded p-1 text-stone-400 hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
            </svg>
          </button>
        </div>
      </div>

      {/* Client */}
      {client && (
        <Link
          to={`/admin/clients/${client.id}`}
          className="mt-1.5 block text-sm font-medium text-stone-800 hover:text-amber-700 transition-colors"
          draggable={false}
        >
          {client.full_name}
        </Link>
      )}

      {/* Details row */}
      <div className="mt-2 flex flex-wrap gap-1.5">
        <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[11px] text-stone-500 capitalize">{order.wood}</span>
        <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[11px] text-stone-500 capitalize">{order.style}</span>
      </div>

      {/* Footer: status badge + price */}
      <div className="mt-2.5 flex items-center justify-between">
        <select
          value={order.status}
          onChange={(e) => onStatusChange(order.id, e.target.value as OrderStatus)}
          onClick={(e) => e.stopPropagation()}
          className={`rounded-full border px-3 py-1.5 text-[11px] cursor-pointer shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-300 transition-shadow hover:shadow-md ${STATUS_COLORS[order.status]}`}
        >
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>{formatStatusLabel(s)}</option>
          ))}
        </select>
        {order.quoted_price !== null && (
          <div className="flex flex-col items-end gap-0">
            <span className="flex items-center gap-0.5 text-[11px] text-stone-500" title="Chest price">
              <svg className="h-3 w-3 text-amber-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" /></svg>
              {formatPrice(order.quoted_price)}
            </span>
            <span className="flex items-center gap-0.5 text-xs font-semibold text-stone-700" title="Total incl. delivery + VAT">
              <svg className="h-3 w-3 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" /></svg>
              {formatPrice(Math.round(((order.quoted_price ?? 0) + (order.delivery_price ?? 0)) * (1 + order.vat_percent / 100)))}
            </span>
          </div>
        )}
      </div>

      {/* Date */}
      <p className="mt-1.5 text-[11px] text-stone-400">{formatDate(order.created_at)}</p>
    </div>
  )
}

interface KanbanColumnProps {
  label: string
  statuses: OrderStatus[]
  orders: Order[]
  onStatusChange: (orderId: string, status: OrderStatus) => void
  onDelete: (orderId: string) => void
}

function KanbanColumn({ label, statuses, orders, onStatusChange, onDelete }: KanbanColumnProps) {
  const [dragOver, setDragOver] = useState(false)
  const style = KANBAN_COLUMN_STYLES[label]
  const columnOrders = orders.filter((o) => statuses.includes(o.status))
  // Default drop target is first status in the column
  const defaultStatus = statuses[0]

  return (
    <div className="flex min-w-[280px] flex-1 flex-col snap-start md:min-w-0">
      {/* Column header */}
      <div className={`mb-3 flex items-center gap-2 rounded-xl border px-3 py-2 ${style.header}`}>
        <span className={`h-2 w-2 rounded-full ${style.dot}`} />
        <span className="text-xs font-semibold uppercase tracking-wide">{label}</span>
        <span className="ml-auto text-xs font-bold opacity-70">{columnOrders.length}</span>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragOver(false)
          const orderId = e.dataTransfer.getData('orderId')
          if (orderId) onStatusChange(orderId, defaultStatus)
        }}
        className={`flex flex-1 flex-col gap-2.5 rounded-2xl border-2 border-dashed p-2 transition-colors min-h-[200px] ${
          dragOver ? `${style.drop} border-opacity-100` : 'border-transparent'
        }`}
      >
        {columnOrders.map((order) => (
          <KanbanCard
            key={order.id}
            order={order}
            onStatusChange={onStatusChange}
            onDelete={onDelete}
          />
        ))}
        {columnOrders.length === 0 && (
          <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-stone-200 py-8 text-xs text-stone-400">
            Drop here
          </div>
        )}
      </div>
    </div>
  )
}

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  return (
    <span className={`ml-1 inline-flex flex-col gap-px ${active ? 'text-amber-600' : 'text-stone-300'}`}>
      <svg
        className={`h-2.5 w-2.5 transition-opacity ${active && dir === 'asc' ? 'opacity-100' : 'opacity-40'}`}
        viewBox="0 0 10 6" fill="currentColor"
      >
        <path d="M5 0L10 6H0L5 0Z" />
      </svg>
      <svg
        className={`h-2.5 w-2.5 transition-opacity ${active && dir === 'desc' ? 'opacity-100' : 'opacity-40'}`}
        viewBox="0 0 10 6" fill="currentColor"
      >
        <path d="M5 6L0 0H10L5 6Z" />
      </svg>
    </span>
  )
}

export function OrdersPage() {
  const { canSee } = useRoleStore()
  const { orders: storeOrders, fetchOrders } = useOrderStore()
  const [searchParams] = useSearchParams()
  const [search, setSearch] = useState(() => searchParams.get('client') ?? '')
  const [sortKey, setSortKey] = useState<SortKey>('date')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])
  const [viewMode, setViewMode] = useState<ViewMode>('table')
  const [draftSearch, setDraftSearch] = useState('')

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }
  const [showDetails, setShowDetails] = useState(false)
  const [showFilterModal, setShowFilterModal] = useState(false)

  // Applied filters (what's actually filtering the table)
  const [appliedFilters, setAppliedFilters] = useState<FilterState>(DEFAULT_FILTERS)
  // Draft filters (what's in the modal before Apply)
  const [draftFilters, setDraftFilters] = useState<FilterState>(DEFAULT_FILTERS)

  const { updateStatus, deleteOrder: storeDeleteOrder } = useOrderStore()
  const authUser = useAuthStore((s) => s.user)

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    try {
      await updateStatus(orderId, newStatus, authUser?.id)

      // Auto-create invoice when order is confirmed
      if (newStatus === 'order_confirmed') {
        const order = storeOrders.find((o) => o.id === orderId)
        if (order) {
          try {
            await createInvoiceFromOrder(order)
          } catch (invErr) {
            console.error('Failed to auto-create invoice:', invErr)
          }
        }
      }
    } catch (err) {
      console.error('Failed to update status:', err)
      alert('Failed to update order status. Please try again.')
    }
  }

  const handleDelete = async (orderId: string) => {
    try {
      await storeDeleteOrder(orderId)
    } catch (err) {
      console.error('Failed to delete order:', err)
      alert('Failed to delete order. Please try again.')
    }
  }

  const openFilterModal = () => {
    setDraftFilters(appliedFilters)
    setDraftSearch(search)
    setShowFilterModal(true)
  }

  const applyFilters = () => {
    setAppliedFilters(draftFilters)
    setSearch(draftSearch)
    setShowFilterModal(false)
  }

  const resetFilters = () => {
    setDraftFilters(DEFAULT_FILTERS)
    setAppliedFilters(DEFAULT_FILTERS)
    setDraftSearch('')
  }

  const handlePipelineFilter = (status: OrderStatus) => {
    setAppliedFilters({ ...appliedFilters, status: appliedFilters.status === status ? 'all' : status })
  }

  const activeFilterCount = useMemo(() => {
    let count = 0
    if (appliedFilters.clientName) count++
    if (appliedFilters.status !== 'all') count++
    if (appliedFilters.priceMin || appliedFilters.priceMax) count++
    if (appliedFilters.dateFrom || appliedFilters.dateTo) count++
    if (appliedFilters.wood) count++
    if (appliedFilters.style) count++
    if (appliedFilters.color) count++
    if (appliedFilters.hardware) count++
    if (appliedFilters.decoration) count++
    if (search) count++
    return count
  }, [appliedFilters, search])

  const sourceOrders = storeOrders

  const filtered = useMemo(() => {
    const f = appliedFilters
    const term = search.toLowerCase().trim()

    const result = sourceOrders.filter((order) => {
      const client = getClientInfo(order)
      const clientName = client?.full_name.toLowerCase() ?? ''

      // Search bar (order number or client)
      if (term) {
        if (!order.order_number.toLowerCase().includes(term) && !clientName.includes(term)) {
          return false
        }
      }

      // Status
      if (f.status !== 'all' && order.status !== f.status) return false

      // Client name filter
      if (f.clientName && !clientName.includes(f.clientName.toLowerCase())) return false

      // Price range (prices in cents, inputs in EUR)
      if (f.priceMin !== '' && order.quoted_price !== null) {
        if (order.quoted_price < parseFloat(f.priceMin) * 100) return false
      }
      if (f.priceMax !== '' && order.quoted_price !== null) {
        if (order.quoted_price > parseFloat(f.priceMax) * 100) return false
      }
      // Exclude orders with no price if a price filter is set
      if ((f.priceMin !== '' || f.priceMax !== '') && order.quoted_price === null) return false

      // Date range
      if (f.dateFrom) {
        if (new Date(order.created_at) < new Date(f.dateFrom)) return false
      }
      if (f.dateTo) {
        const endOfDay = new Date(f.dateTo)
        endOfDay.setHours(23, 59, 59, 999)
        if (new Date(order.created_at) > endOfDay) return false
      }

      // Details filters
      if (f.wood && !order.wood.toLowerCase().includes(f.wood.toLowerCase())) return false
      if (f.style && !order.style.toLowerCase().includes(f.style.toLowerCase())) return false
      if (f.color && !order.color.toLowerCase().includes(f.color.toLowerCase())) return false
      if (f.hardware && !order.hardware.toLowerCase().includes(f.hardware.toLowerCase())) return false
      if (f.decoration && !order.decoration.toLowerCase().includes(f.decoration.toLowerCase())) return false

      return true
    })

    result.sort((a, b) => {
      let cmp = 0
      if (sortKey === 'date') {
        cmp = new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      } else if (sortKey === 'price') {
        cmp = (a.quoted_price ?? -1) - (b.quoted_price ?? -1)
      } else if (sortKey === 'order_number') {
        cmp = a.order_number.localeCompare(b.order_number)
      } else if (sortKey === 'client') {
        const ca = getClientInfo(a)?.full_name ?? ''
        const cb = getClientInfo(b)?.full_name ?? ''
        cmp = ca.localeCompare(cb)
      } else if (sortKey === 'status') {
        cmp = a.status.localeCompare(b.status)
      }
      return sortDir === 'asc' ? cmp : -cmp
    })

    return result
  }, [search, appliedFilters, sortKey, sortDir, sourceOrders])

  const colSpan = showDetails ? 12 : 7

  return (
    <div className="space-y-4">
      {/* ── Status Pipeline ── */}
      <OrderPipeline orders={sourceOrders} activeStatus={appliedFilters.status} onStatusFilter={handlePipelineFilter} />

      {/* Header: title + actions on one line */}
      <div className="flex items-center gap-2">
        <h1 className="text-xl sm:text-2xl font-bold text-stone-900 tracking-tight">Orders</h1>
        <span className="text-xs text-stone-400 self-end mb-0.5">{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => exportToCSV(
              filtered.map((o) => {
                const client = getClientInfo(o)
                return {
                  order_number: o.order_number,
                  client: client?.full_name ?? '',
                  status: formatStatusLabel(o.status),
                  wood: o.wood,
                  style: o.style,
                  color: o.color,
                  hardware: o.hardware,
                  decoration: o.decoration,
                  special_requests: o.special_requests ?? '',
                  quoted_price: o.quoted_price !== null ? formatPrice(o.quoted_price) : '',
                  created_at: formatDate(o.created_at),
                }
              }),
              'orders',
              [
                { key: 'order_number', label: 'Order #' },
                { key: 'client', label: 'Client' },
                { key: 'status', label: 'Status' },
                { key: 'wood', label: 'Wood' },
                { key: 'style', label: 'Style' },
                { key: 'color', label: 'Color' },
                { key: 'hardware', label: 'Hardware' },
                { key: 'decoration', label: 'Decoration' },
                { key: 'special_requests', label: 'Special Requests' },
                { key: 'quoted_price', label: 'Price' },
                { key: 'created_at', label: 'Date' },
              ],
            )}
            className="rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-xs font-medium text-stone-600 hover:bg-stone-50 transition-colors hidden sm:block"
          >
            Export CSV
          </button>
          {/* Filter button */}
          <div className="relative">
            <button
              type="button"
              onClick={openFilterModal}
              className={`flex items-center justify-center rounded-xl border p-2.5 transition-colors ${
                activeFilterCount > 0
                  ? 'border-amber-400 bg-amber-50 text-amber-700'
                  : 'border-stone-200 bg-white text-stone-500 hover:bg-stone-50'
              }`}
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
              </svg>
            </button>
            {activeFilterCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-600 text-[10px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </div>

          {/* Show / Hide Details (desktop only, table mode) */}
          {viewMode === 'table' && (
            <button
              type="button"
              onClick={() => setShowDetails((prev) => !prev)}
              className={`hidden md:flex items-center justify-center rounded-xl border p-2.5 transition-colors ${
                showDetails
                  ? 'border-amber-400 bg-amber-50 text-amber-700'
                  : 'border-stone-200 bg-white text-stone-500 hover:bg-stone-50'
              }`}
              title={showDetails ? 'Hide Details' : 'Show Details'}
            >
              {showDetails ? (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                </svg>
              ) : (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                </svg>
              )}
            </button>
          )}

          {/* View mode toggle */}
          <div className="flex rounded-xl border border-stone-200 bg-white overflow-hidden">
            <button
              type="button"
              title="Table view"
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-2 transition-colors ${
                viewMode === 'table' ? 'bg-amber-600 text-white' : 'text-stone-500 hover:bg-stone-50 hover:text-stone-700'
              }`}
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 0 1-1.125-1.125M3.375 19.5h7.5c.621 0 1.125-.504 1.125-1.125m-9.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125m0 3.75h-7.5A1.125 1.125 0 0 1 12 18.375m9.75-12.75c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125m19.5 0v1.5c0 .621-.504 1.125-1.125 1.125M2.25 5.625v1.5c0 .621.504 1.125 1.125 1.125m0 0h17.25m-17.25 0h7.5c.621 0 1.125.504 1.125 1.125M3.375 8.25c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125m17.25-3.75h-7.5c-.621 0-1.125.504-1.125 1.125m8.625-1.125c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125M12 10.875v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 10.875c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125M13.125 12h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125M20.625 12c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5M12 14.625v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 14.625c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125m0 1.5v-1.5m0 0c0-.621.504-1.125 1.125-1.125m-1.125 0h7.5" />
              </svg>
          </button>
          <button
            type="button"
            title="Kanban view"
            onClick={() => setViewMode('kanban')}
            className={`border-l border-stone-200 px-2.5 py-2 transition-colors ${
              viewMode === 'kanban' ? 'bg-amber-600 text-white' : 'text-stone-500 hover:bg-stone-50 hover:text-stone-700'
            }`}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 4.5v15m6-15v15m-10.875 0h15.75c.621 0 1.125-.504 1.125-1.125V5.625c0-.621-.504-1.125-1.125-1.125H4.125C3.504 4.5 3 5.004 3 5.625v12.75c0 .621.504 1.125 1.125 1.125Z" />
            </svg>
          </button>
        </div>
        </div>
      </div>

      {/* Active filter chips */}
      {(hasActiveFilters(appliedFilters) || search) && (
        <div className="flex flex-wrap gap-1.5">
          {search && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 border border-amber-200">
              Search: {search}
              <button onClick={() => setSearch('')} className="ml-0.5 text-amber-500 hover:text-amber-800">×</button>
            </span>
          )}
          {appliedFilters.clientName && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 border border-amber-200">
              Client: {appliedFilters.clientName}
              <button onClick={() => setAppliedFilters({ ...appliedFilters, clientName: '' })} className="ml-0.5 text-amber-500 hover:text-amber-800">×</button>
            </span>
          )}
          {appliedFilters.status !== 'all' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 border border-amber-200">
              Status: {formatStatusLabel(appliedFilters.status as OrderStatus)}
              <button onClick={() => setAppliedFilters({ ...appliedFilters, status: 'all' })} className="ml-0.5 text-amber-500 hover:text-amber-800">×</button>
            </span>
          )}
          {(appliedFilters.priceMin || appliedFilters.priceMax) && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 border border-amber-200">
              Price: {appliedFilters.priceMin ? `€${appliedFilters.priceMin}` : '0'} – {appliedFilters.priceMax ? `€${appliedFilters.priceMax}` : '∞'}
              <button onClick={() => setAppliedFilters({ ...appliedFilters, priceMin: '', priceMax: '' })} className="ml-0.5 text-amber-500 hover:text-amber-800">×</button>
            </span>
          )}
          {(appliedFilters.dateFrom || appliedFilters.dateTo) && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 border border-amber-200">
              Date: {appliedFilters.dateFrom || '…'} – {appliedFilters.dateTo || '…'}
              <button onClick={() => setAppliedFilters({ ...appliedFilters, dateFrom: '', dateTo: '' })} className="ml-0.5 text-amber-500 hover:text-amber-800">×</button>
            </span>
          )}
          {(['wood', 'style', 'color', 'hardware', 'decoration'] as (keyof FilterState)[]).map((key) =>
            appliedFilters[key] ? (
              <span key={key} className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 border border-amber-200">
                {key.charAt(0).toUpperCase() + key.slice(1)}: {appliedFilters[key] as string}
                <button onClick={() => setAppliedFilters({ ...appliedFilters, [key]: '' })} className="ml-0.5 text-amber-500 hover:text-amber-800">×</button>
              </span>
            ) : null
          )}
        </div>
      )}

      {/* Table view — mobile cards */}
      {viewMode === 'table' && (
        <div className="mt-4 space-y-3 md:hidden">
          {filtered.map((order) => {
            const client = getClientInfo(order)
            return (
              <Link
                key={order.id}
                to={`/admin/orders/${order.id}`}
                className={`block rounded-2xl border border-stone-200 border-l-[3px] ${STATUS_LEFT_BORDER[order.status]} bg-white p-4 shadow-sm transition-all hover:shadow-md active:scale-[0.99]`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-amber-700">{order.order_number}</p>
                    {client && <p className="mt-0.5 text-sm text-stone-700 truncate">{client.full_name}</p>}
                  </div>
                  <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] ${STATUS_COLORS[order.status]}`}>
                    {formatStatusLabel(order.status)}
                  </span>
                </div>
                <div className="mt-2.5 flex items-center justify-between text-xs text-stone-400">
                  <span>{formatDate(order.created_at)}</span>
                  {order.quoted_price !== null && (
                    <span className="font-semibold text-stone-700">{formatPrice(Math.round(((order.quoted_price ?? 0) + (order.delivery_price ?? 0)) * (1 + order.vat_percent / 100)))}</span>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[11px] text-stone-500 capitalize">{order.wood}</span>
                  <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[11px] text-stone-500 capitalize">{order.style}</span>
                  <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[11px] text-stone-500 capitalize">{order.color}</span>
                </div>
              </Link>
            )
          })}
          {filtered.length === 0 && (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-stone-200 bg-white py-16 shadow-sm">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-stone-100 text-stone-300">
                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
                </svg>
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-stone-500">No orders found</p>
                <p className="mt-0.5 text-xs text-stone-400">Try adjusting your search or filter criteria</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Table view — desktop table */}
      {viewMode === 'table' && (
        <div className="mt-4 hidden overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm md:block">
          <table className="w-full min-w-[800px] text-left">
            <thead>
              <tr className="border-b-2 border-stone-200 bg-stone-100/80">
                {(
                  [
                    { key: 'order_number', label: 'Order #', colKey: null },
                    { key: 'client', label: 'Client', colKey: 'orders.client' },
                    { key: 'status', label: 'Status', colKey: null },
                  ] as { key: SortKey; label: string; colKey: string | null }[]
                ).filter(({ colKey }) => colKey === null || canSee(colKey as Parameters<typeof canSee>[0])).map(({ key, label }) => (
                  <th key={key} className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort(key)}
                      className="inline-flex items-center gap-0.5 text-[11px] font-bold uppercase tracking-wider text-stone-500 hover:text-stone-800 transition-colors"
                    >
                      {label}
                      <SortIcon active={sortKey === key} dir={sortDir} />
                    </button>
                  </th>
                ))}
                {showDetails && (
                  <>
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-stone-500">Wood</th>
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-stone-500">Style</th>
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-stone-500">Color</th>
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-stone-500">Hardware</th>
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-stone-500">Decoration</th>
                  </>
                )}
                <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-stone-500">Design</th>
                {canSee('orders.price') && (
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort('price')}
                      className="inline-flex items-center gap-0.5 text-[11px] font-bold uppercase tracking-wider text-stone-500 hover:text-stone-800 transition-colors"
                    >
                      Price
                      <SortIcon active={sortKey === 'price'} dir={sortDir} />
                    </button>
                  </th>
                )}
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort('date')}
                    className="inline-flex items-center gap-0.5 text-[11px] font-bold uppercase tracking-wider text-stone-500 hover:text-stone-800 transition-colors"
                  >
                    Date
                    <SortIcon active={sortKey === 'date'} dir={sortDir} />
                  </button>
                </th>
                {canSee('orders.actions') && (
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-stone-500">Actions</th>
                )}
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <OrderRow
                  key={order.id}
                  order={order}
                  onStatusChange={handleStatusChange}
                  onDelete={handleDelete}
                  showDetails={showDetails}
                />
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={colSpan} className="px-4 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-stone-100 text-stone-300">
                        <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-stone-500">No orders found</p>
                        <p className="mt-0.5 text-xs text-stone-400">Try adjusting your search or filter criteria</p>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Kanban view */}
      {viewMode === 'kanban' && (
        <div className="mt-4 flex gap-4 items-start overflow-x-auto pb-4 snap-x snap-mandatory md:snap-none">
          {KANBAN_COLUMNS.map((col) => (
            <KanbanColumn
              key={col.label}
              label={col.label}
              statuses={col.statuses}
              orders={filtered}
              onStatusChange={handleStatusChange}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Filter modal */}
      {showFilterModal && (
        <FilterModal
          filters={appliedFilters}
          draft={draftFilters}
          setDraft={setDraftFilters}
          search={draftSearch}
          onSearchChange={setDraftSearch}
          onApply={applyFilters}
          onReset={resetFilters}
          onClose={() => setShowFilterModal(false)}
        />
      )}
    </div>
  )
}
