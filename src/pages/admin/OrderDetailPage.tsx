import { useState, useRef, useEffect, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import type { OrderStatus } from '../../types/Order.types'
import type { Order } from '../../types/Order.types'
import type { Client } from '../../types/Client.types'
import type { InvoiceLang } from '../../types/Invoice.types'

import { getClientById as getLiveClientById } from '../../services/clients.service'
import {
  getStatusHistory,
  getActivityLog as fetchActivityLog,
  logActivityChange,
  getMessages,
  addMessage,
  subscribeToMessages,
} from '../../services/orders.service'
import { formatDateTime, formatStatusLabel, formatDate, formatPrice } from '../../utils/formatters'
import { useRoleStore } from '../../stores/useRoleStore'
import { useUIStore } from '../../stores/useUIStore'
import { useOrderStore } from '../../stores/useOrderStore'
import { useAuthStore } from '../../stores/useAuthStore'
import { createOrderListItem } from '../../services/orderList.service'
import { createInvoiceFromOrder } from '../../services/invoices.service'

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
  new: 'bg-blue-50 text-blue-800 border-blue-200',
  awaiting_price: 'bg-amber-50 text-amber-800 border-amber-200',
  price_sent: 'bg-orange-50 text-orange-800 border-orange-200',
  order_confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  awaiting_payment: 'bg-yellow-50 text-yellow-800 border-yellow-200',
  in_production: 'bg-purple-50 text-purple-800 border-purple-200',
  awaiting_shipping: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  shipped: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  received: 'bg-teal-50 text-teal-800 border-teal-200',
  problem: 'bg-red-50 text-red-800 border-red-200',
}

interface StatusLogEntry {
  user: string
  ip: string
  date: string
  from: string
  to: string
}

type ActivityType = 'status' | 'price' | 'client' | 'details'

interface ActivityLogEntry {
  type: ActivityType
  user: string
  ip: string
  date: string
  description: string
}


const ACTIVITY_TYPE_STYLES: Record<ActivityType, { dot: string; label: string }> = {
  status: { dot: 'bg-purple-400', label: 'Status' },
  price: { dot: 'bg-amber-400', label: 'Price' },
  client: { dot: 'bg-blue-400', label: 'Client' },
  details: { dot: 'bg-emerald-400', label: 'Chest Details' },
}

interface CommentEntry {
  id: string
  user: string
  avatar: string
  date: string
  text: string
}




function InfoField({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-stone-400">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium text-stone-800">{value || '\u2014'}</dd>
    </div>
  )
}

const WOOD_OPTIONS = ['oak', 'walnut', 'ash', 'pine']
const STYLE_OPTIONS = ['rustic', 'vintage', 'classic', 'modern']
const COLOR_OPTIONS = ['natural', 'dark-walnut', 'whitewash', 'charcoal']
const HARDWARE_OPTIONS = ['brass', 'vintage-bronze', 'iron', 'matte-black']
const DECORATION_OPTIONS = ['minimal', 'carved-panels', 'metal-corners', 'ornamental']

interface ChestDetails {
  wood: string
  style: string
  color: string
  hardware: string
  decoration: string
  special_requests: string
}

// ── Order Invoice Preview Modal ───────────────────────────────────────────────

interface OrderInvoiceData {
  orderNumber: string
  clientName: string
  clientEmail: string
  clientCity: string
  clientCountry: string
  chestDescription: string
  quotedPrice: number | null // cents
  deliveryPrice: number | null // cents
  issueDate: string
}

function OrderInvoicePreviewModal({ data, onClose }: { data: OrderInvoiceData; onClose: () => void }) {
  const [lang, setLang] = useState<InvoiceLang>('en')
  const [generating, setGenerating] = useState(false)
  const [generated, setGenerated] = useState(false)
  const printRef = useRef<HTMLDivElement>(null)

  const today = new Date().toISOString().split('T')[0]
  const dueDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  const vatPercent = 21

  // Build line items from order data
  const items: { description: string; quantity: number; unit_price: number }[] = []
  if (data.quotedPrice !== null) {
    items.push({ description: data.chestDescription || 'Custom Chest', quantity: 1, unit_price: data.quotedPrice })
  }
  if (data.deliveryPrice !== null && data.deliveryPrice > 0) {
    items.push({ description: lang === 'lv' ? 'Piegāde' : 'Delivery', quantity: 1, unit_price: data.deliveryPrice })
  }
  if (items.length === 0) {
    items.push({ description: data.chestDescription || 'Custom Chest', quantity: 1, unit_price: 0 })
  }

  const subtotal = items.reduce((s, i) => s + i.quantity * i.unit_price, 0)
  const vatAmount = Math.round(subtotal * vatPercent / 100)
  const total = subtotal + vatAmount

  const T = lang === 'lv' ? {
    title: 'RĒĶINS', seller: 'Pārdevējs', buyer: 'Pircējs',
    regNr: 'Reģ. Nr.', bank: 'Banka', iban: 'IBAN',
    invoiceNr: 'Rēķina Nr.', issueDate: 'Izrakstīšanas datums', dueDate: 'Apmaksas termiņš',
    desc: 'Apraksts', qty: 'Daudzums', unitPrice: 'Vienības cena', amount: 'Summa',
    subtotal: 'Starpsumma', vatLabel: `PVN (${vatPercent}%)`, totalLabel: 'KOPĀ',
    thankYou: 'Paldies par sadarbību!',
  } : {
    title: 'INVOICE', seller: 'Seller', buyer: 'Bill To',
    regNr: 'Reg. No.', bank: 'Bank', iban: 'IBAN',
    invoiceNr: 'Invoice No.', issueDate: 'Issue Date', dueDate: 'Due Date',
    desc: 'Description', qty: 'Qty', unitPrice: 'Unit Price', amount: 'Amount',
    subtotal: 'Subtotal', vatLabel: `VAT (${vatPercent}%)`, totalLabel: 'TOTAL',
    thankYou: 'Thank you for your business!',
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
      <html><head><title>${data.orderNumber}</title>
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
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 px-4 sm:px-6 py-4 shrink-0">
          <div>
            <p className="font-semibold text-stone-900">Invoice Preview</p>
            <p className="text-xs text-stone-400 mt-0.5">{data.orderNumber} · {data.clientName}</p>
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
        <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-5">
          <div ref={printRef} className="rounded-xl border border-stone-200 bg-white p-4 sm:p-8 shadow-sm">
            {/* Header */}
            <div className="flex items-start justify-between mb-8">
              <div>
                <p className="text-2xl font-black tracking-tight text-stone-900">Sundun</p>
                <span className="mt-1 inline-block rounded-full border border-amber-300 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-amber-700">
                  {T.title}
                </span>
              </div>
              <div className="text-right text-xs text-stone-500 space-y-0.5">
                <p className="text-lg font-bold text-stone-900">{data.orderNumber}</p>
                <p>{T.issueDate}: <span className="font-medium text-stone-700">{formatDate(data.issueDate || today)}</span></p>
                <p>{T.dueDate}: <span className="font-medium text-stone-700">{formatDate(dueDate)}</span></p>
              </div>
            </div>

            {/* Parties */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6 rounded-xl bg-stone-50 px-4 sm:px-5 py-4">
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-stone-400">{T.seller}</p>
                <p className="font-bold text-stone-900">Sundun SIA</p>
                <p className="text-xs text-stone-500 mt-0.5 leading-relaxed">
                  Brīvības iela 55, Rīga, LV-1010, Latvia<br />
                  {T.regNr} 40203012345<br />
                  {T.bank}: Swedbank AS<br />
                  {T.iban}: LV02HABA0551023456789
                </p>
              </div>
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-stone-400">{T.buyer}</p>
                <p className="font-bold text-stone-900">{data.clientName}</p>
                <p className="text-xs text-stone-500 mt-0.5 leading-relaxed">
                  {data.clientCity}{data.clientCity && data.clientCountry ? ', ' : ''}{data.clientCountry}<br />
                  {data.clientEmail}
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
                  {items.map((item, idx) => (
                    <tr key={idx} className={idx % 2 === 1 ? 'bg-stone-50' : 'bg-white'}>
                      <td className="px-3 py-2.5 text-stone-800">{item.description}</td>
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
                <span>{T.subtotal}</span><span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-stone-500">
                <span>{T.vatLabel}</span><span>{formatPrice(vatAmount)}</span>
              </div>
              <div className="border-t border-stone-200 pt-2 flex justify-between font-bold text-stone-900">
                <span>{T.totalLabel}</span>
                <span className="text-amber-700">{formatPrice(total)}</span>
              </div>
            </div>

            {/* Footer */}
            <p className="mt-6 text-center text-xs text-stone-400">{T.thankYou}</p>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between gap-3 border-t border-stone-200 px-6 py-4 shrink-0">
          <button type="button" onClick={onClose} className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors">
            Close
          </button>
          <div className="flex gap-2">
            {generated && (
              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors"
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
              className="flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-700 transition-all shadow-sm hover:shadow-md disabled:opacity-60"
            >
              {generating ? (
                <>
                  <span className="flex gap-1">
                    {[0, 1, 2].map((i) => (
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

// ── Main Page ─────────────────────────────────────────────────────────────────

export function OrderDetailPage() {
  const { can } = useRoleStore()
  const showToast = useUIStore((s) => s.showToast)
  const { id } = useParams<{ id: string }>()

  // ── Zustand stores for live mode ──────────────────────────────────────────
  const { fetchOrderById, currentOrder, isLoading: orderLoading, updatePricing, updateDetails, updateStatus } = useOrderStore()
  const authUser = useAuthStore((s) => s.user)

  // ── Live data state ───────────────────────────────────────────────────────
  const [liveClient, setLiveClient] = useState<Client | null>(null)
  const [liveStatusLog, setLiveStatusLog] = useState<StatusLogEntry[]>([])
  const [liveActivityLog, setLiveActivityLog] = useState<ActivityLogEntry[]>([])
  const [liveComments, setLiveComments] = useState<CommentEntry[]>([])
  const [liveDataError, setLiveDataError] = useState<string | null>(null)

  // ── Fetch live data ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!id) return

    let cancelled = false

    async function loadLiveData() {
      try {
        // Fetch the order via store
        await fetchOrderById(id!)

        // We need to read currentOrder after it's set — get it from the store directly
        const storeOrder = useOrderStore.getState().currentOrder
        if (cancelled || !storeOrder) return

        // Fetch client, status history, activity log, and messages in parallel
        const [clientResult, statusResult, activityResult, messagesResult] = await Promise.allSettled([
          getLiveClientById(storeOrder.client_id),
          getStatusHistory(id!),
          fetchActivityLog(id!),
          getMessages(id!),
        ])

        if (cancelled) return

        // Client
        if (clientResult.status === 'fulfilled') {
          setLiveClient(clientResult.value)
        }

        // Status log — map from OrderStatusHistoryEntry to StatusLogEntry
        if (statusResult.status === 'fulfilled') {
          setLiveStatusLog(
            statusResult.value.map((entry) => ({
              user: entry.changed_by || '\u2014',
              ip: '\u2014',
              date: entry.created_at,
              from: entry.from_status ? formatStatusLabel(entry.from_status) : '\u2014',
              to: formatStatusLabel(entry.to_status),
            }))
          )
        }

        // Activity log — map from LiveActivityLogEntry to local ActivityLogEntry
        if (activityResult.status === 'fulfilled') {
          setLiveActivityLog(
            activityResult.value.map((entry) => {
              const fieldType: ActivityType =
                entry.field === 'status' ? 'status' :
                entry.field === 'quoted_price' || entry.field === 'delivery_price' ? 'price' :
                entry.field === 'client_id' ? 'client' : 'details'
              return {
                type: fieldType,
                user: entry.changed_by_name || entry.changed_by || '\u2014',
                ip: '\u2014',
                date: entry.created_at,
                description: entry.note || `${entry.field} changed: ${entry.from_value ?? '\u2014'} \u2192 ${entry.to_value ?? '\u2014'}`,
              }
            })
          )
        }

        // Messages — map from OrderMessage to CommentEntry
        if (messagesResult.status === 'fulfilled') {
          setLiveComments(
            messagesResult.value.map((msg) => ({
              id: msg.id,
              user: msg.sender_name || msg.sender_id || 'System',
              avatar: (msg.sender_name || msg.sender_id || 'S').charAt(0).toUpperCase(),
              date: msg.created_at,
              text: msg.message,
            }))
          )
        }
      } catch (err) {
        if (!cancelled) {
          setLiveDataError(err instanceof Error ? err.message : 'Failed to load order data')
        }
      }
    }

    loadLiveData()
    return () => { cancelled = true }
  }, [id, fetchOrderById])

  // ── Realtime subscription for messages ─────────────────────────────────────
  useEffect(() => {
    if (!id) return

    const channel = subscribeToMessages(id, (payload) => {
      const msg = payload as Record<string, unknown>
      const newComment: CommentEntry = {
        id: msg.id as string,
        user: (msg.sender_name as string) || (msg.sender_id as string) || 'System',
        avatar: ((msg.sender_name as string) || (msg.sender_id as string) || 'S').charAt(0).toUpperCase(),
        date: msg.created_at as string,
        text: msg.message as string,
      }
      setLiveComments((prev) => [...prev, newComment])
    })

    return () => {
      channel.unsubscribe()
    }
  }, [id])

  // ── Send comment handler for live mode ────────────────────────────────────
  const handleSendLiveComment = useCallback(async (text: string) => {
    if (!id) return
    await addMessage(id, text, authUser?.id)
    // The realtime subscription will add the comment to the list
  }, [id, authUser?.id])

  // ── Resolve order ───────────────────────────────────────────────────────
  const order = currentOrder ?? undefined

  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>(order?.status ?? 'new')
  const [showImageModal, setShowImageModal] = useState(false)
  const [showActionLog, setShowActionLog] = useState(false)
  const [showPricingLog, setShowPricingLog] = useState(false)
  const [showActivityFilter, setShowActivityFilter] = useState(false)
  const [filterTypes, setFilterTypes] = useState<Set<ActivityType>>(new Set(['status', 'price', 'client', 'details']))
  const [filterFrom, setFilterFrom] = useState<string>('')
  const [filterTo, setFilterTo] = useState<string>('')

  // Chest design
  const [showReplaceDesign, setShowReplaceDesign] = useState(false)
  const [designFile, setDesignFile] = useState<File | null>(null)
  const [designPreview, setDesignPreview] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const designImageSrc = designPreview || order?.design_image_url || null

  // Chest details editing
  const [editingDetails, setEditingDetails] = useState(false)
  const [detailsDraft, setDetailsDraft] = useState<ChestDetails>({
    wood: order?.wood ?? '',
    style: order?.style ?? '',
    color: order?.color ?? '',
    hardware: order?.hardware ?? '',
    decoration: order?.decoration ?? '',
    special_requests: order?.special_requests ?? '',
  })
  const [savedDetails, setSavedDetails] = useState<ChestDetails>(detailsDraft)

  // Pricing state — values in euros (floats), stored as cents on save
  const [quotedInput, setQuotedInput] = useState<string>(
    order?.quoted_price != null ? (order.quoted_price / 100).toFixed(2) : ''
  )
  const [deliveryInput, setDeliveryInput] = useState<string>(
    order?.delivery_price != null ? (order.delivery_price / 100).toFixed(2) : ''
  )
  const [taxRate, setTaxRate] = useState<string>(
    order?.vat_percent != null ? String(order.vat_percent) : '21'
  )
  const [comments, setComments] = useState<CommentEntry[]>([])
  const [commentInput, setCommentInput] = useState<string>('')
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>([])

  // Post-save comment prompt for chest details changes
  const [showDetailsCommentPrompt, setShowDetailsCommentPrompt] = useState(false)
  const [detailsChangeComment, setDetailsChangeComment] = useState<string>('')
  const [showInvoiceModal, setShowInvoiceModal] = useState(false)

  // ── Sync live data into component state when it arrives ────────────────────
  useEffect(() => {
    if (currentOrder) {
      setSelectedStatus(currentOrder.status)
      const details: ChestDetails = {
        wood: currentOrder.wood ?? '',
        style: currentOrder.style ?? '',
        color: currentOrder.color ?? '',
        hardware: currentOrder.hardware ?? '',
        decoration: currentOrder.decoration ?? '',
        special_requests: currentOrder.special_requests ?? '',
      }
      setDetailsDraft(details)
      setSavedDetails(details)
      setQuotedInput(currentOrder.quoted_price != null ? (currentOrder.quoted_price / 100).toFixed(2) : '')
      setDeliveryInput(currentOrder.delivery_price != null ? (currentOrder.delivery_price / 100).toFixed(2) : '')
      setTaxRate(currentOrder.vat_percent != null ? String(currentOrder.vat_percent) : '21')
    }
  }, [currentOrder])

  // Sync live activity log and comments into state
  useEffect(() => {
    setActivityLog(liveActivityLog)
  }, [liveActivityLog])

  useEffect(() => {
    setComments(liveComments)
  }, [liveComments])

  // ── Loading state ─────────────────────────────────────────────────────────
  if (orderLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-stone-200 border-t-amber-600" />
        <p className="mt-4 text-sm text-stone-400">Loading order...</p>
      </div>
    )
  }

  if (liveDataError) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <h2 className="text-xl font-semibold text-stone-700">Error loading order</h2>
        <p className="mt-2 text-sm text-stone-400">{liveDataError}</p>
        <Link
          to="/admin/orders"
          className="mt-4 flex items-center gap-1.5 text-sm font-medium text-amber-700 hover:text-amber-800 transition-colors"
        >
          Back to Orders
        </Link>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <h2 className="text-xl font-semibold text-stone-700">Order not found</h2>
        <p className="mt-2 text-sm text-stone-400">
          No order with ID &ldquo;{id}&rdquo; exists.
        </p>
        <Link
          to="/admin/orders"
          className="mt-4 flex items-center gap-1.5 text-sm font-medium text-amber-700 hover:text-amber-800 transition-colors"
        >
          Back to Orders
        </Link>
      </div>
    )
  }

  // ── Resolve client ──────────────────────────────────────────────────────
  const client = liveClient

  // ── Status log ─────────────────────────────────────────────────────────
  const statusLog = liveStatusLog

  // Pricing calculations
  const quotedEur = parseFloat(quotedInput) || 0
  const deliveryEur = parseFloat(deliveryInput) || 0
  const taxRateNum = parseFloat(taxRate) || 0
  const subtotal = quotedEur + deliveryEur
  const taxAmount = subtotal * (taxRateNum / 100)
  const total = subtotal + taxAmount

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/admin/orders"
            className="flex items-center gap-1.5 text-sm font-medium text-amber-700 hover:text-amber-800 transition-colors"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg>
            Orders
          </Link>
          <h1 className="mt-1 text-xl sm:text-2xl font-bold text-stone-800">{order.order_number}</h1>
        </div>
      </div>

      {/* Main grid */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Left column: order info */}
        <div className="space-y-6 lg:col-span-2">
          {/* Overview card */}
          <section className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-stone-800">Order Info</h2>
            <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
              <InfoField label="Order Number" value={order.order_number} />
              <InfoField label="Created" value={formatDateTime(order.created_at)} />
              <InfoField label="Last Updated" value={formatDateTime(order.updated_at)} />
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-stone-400">Status</dt>
                <dd className="mt-0.5 flex items-center gap-2">
                  <select
                    value={selectedStatus}
                    onChange={async (e) => {
                      const newStatus = e.target.value as OrderStatus
                      setSelectedStatus(newStatus)
                      if (order) {
                        try {
                          await updateStatus(order.id, newStatus, authUser?.id)

                          // Auto-create invoice when order is confirmed
                          if (newStatus === 'order_confirmed') {
                            try {
                              await createInvoiceFromOrder(order)
                              showToast('Invoice draft created', 'success')
                            } catch (invErr) {
                              console.error('Failed to auto-create invoice:', invErr)
                            }
                          }

                          // Refresh status log
                          const freshStatusHistory = await getStatusHistory(order.id)
                          setLiveStatusLog(
                            freshStatusHistory.map((entry) => ({
                              user: entry.changed_by || '—',
                              ip: '—',
                              date: entry.created_at,
                              from: entry.from_status ? formatStatusLabel(entry.from_status) : '—',
                              to: formatStatusLabel(entry.to_status),
                            }))
                          )
                          showToast(`Status changed to ${formatStatusLabel(newStatus)}`, 'success')
                        } catch (err) {
                          console.error('Failed to update status:', err)
                          setSelectedStatus(order.status) // revert on error
                          showToast('Failed to update status', 'error')
                        }
                      }
                    }}
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors ${STATUS_COLORS[selectedStatus]}`}
                  >
                    {ALL_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {formatStatusLabel(s)}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setShowActionLog(true)}
                    title="Action Log"
                    className="rounded-lg border border-stone-200 bg-white p-1.5 text-stone-400 transition-colors hover:bg-stone-50 hover:text-stone-700"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                    </svg>
                  </button>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-stone-400">Invoice</dt>
                <dd className="mt-0.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowInvoiceModal(true)}
                    title="Preview invoice"
                    className="flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-600 transition-colors hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700"
                  >
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.641 0-8.58-3.007-9.963-7.178Z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                    </svg>
                    View
                  </button>
                  <button
                    type="button"
                    title="Download invoice as PDF"
                    onClick={() => {
                      const invClient = liveClient
                      const inv: OrderInvoiceData = {
                        orderNumber: order.order_number,
                        clientName: invClient?.full_name ?? '\u2014',
                        clientEmail: invClient?.email ?? '',
                        clientCity: invClient?.city ?? '',
                        clientCountry: invClient?.country ?? '',
                        chestDescription: [order.wood, order.style, order.color].filter(Boolean).join(', '),
                        quotedPrice: order.quoted_price,
                        deliveryPrice: order.delivery_price,
                        issueDate: order.created_at.split('T')[0],
                      }
                      // Build a minimal printable invoice and trigger browser print
                      const vatPercent = 21
                      const items: { description: string; quantity: number; unit_price: number }[] = []
                      if (inv.quotedPrice !== null) items.push({ description: inv.chestDescription || 'Custom Chest', quantity: 1, unit_price: inv.quotedPrice })
                      if (inv.deliveryPrice !== null && inv.deliveryPrice > 0) items.push({ description: 'Delivery', quantity: 1, unit_price: inv.deliveryPrice })
                      if (items.length === 0) items.push({ description: inv.chestDescription || 'Custom Chest', quantity: 1, unit_price: 0 })
                      const subtotal = items.reduce((s, i) => s + i.quantity * i.unit_price, 0)
                      const vatAmount = Math.round(subtotal * vatPercent / 100)
                      const total = subtotal + vatAmount
                      const fmt = (cents: number) => `€${(cents / 100).toFixed(2)}`
                      const dueDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
                      const w = window.open('', '_blank')
                      if (!w) return
                      w.document.write(`
                        <html><head><title>${inv.orderNumber}</title>
                        <style>
                          * { box-sizing: border-box; margin: 0; padding: 0; }
                          body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #1c1917; padding: 48px; font-size: 13px; }
                          .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; }
                          .brand { font-size: 22px; font-weight: 800; }
                          .badge { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; color: #b45309; border: 1px solid #fcd34d; padding: 4px 10px; border-radius: 99px; margin-top: 6px; display: inline-block; }
                          .meta { text-align: right; font-size: 12px; color: #57534e; line-height: 1.7; }
                          .meta strong { color: #1c1917; font-size: 14px; }
                          .parties { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-bottom: 32px; padding: 24px; background: #fafaf9; border-radius: 8px; }
                          .party-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #a8a29e; margin-bottom: 8px; }
                          .party-name { font-size: 14px; font-weight: 700; color: #1c1917; margin-bottom: 4px; }
                          .party-detail { font-size: 12px; color: #57534e; line-height: 1.6; }
                          table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
                          thead th { background: #1c1917; color: #fff; padding: 10px 12px; text-align: left; font-size: 11px; font-weight: 600; text-transform: uppercase; }
                          thead th:last-child, thead th:nth-last-child(2), thead th:nth-last-child(3) { text-align: right; }
                          tbody tr:nth-child(even) { background: #fafaf9; }
                          tbody td { padding: 10px 12px; font-size: 12px; color: #1c1917; }
                          tbody td:last-child, tbody td:nth-last-child(2), tbody td:nth-last-child(3) { text-align: right; }
                          .totals { margin-left: auto; width: 280px; }
                          .totals-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 13px; color: #57534e; border-bottom: 1px solid #e7e5e4; }
                          .totals-row.total { font-weight: 800; font-size: 15px; color: #1c1917; border-bottom: none; padding-top: 12px; }
                          .footer { margin-top: 40px; text-align: center; font-size: 11px; color: #a8a29e; }
                        </style></head><body>
                        <div class="header">
                          <div><div class="brand">Sundun</div><div class="badge">INVOICE</div></div>
                          <div class="meta"><strong>${inv.orderNumber}</strong><br/>Issue Date: ${inv.issueDate}<br/>Due Date: ${dueDate}</div>
                        </div>
                        <div class="parties">
                          <div>
                            <div class="party-label">Seller</div>
                            <div class="party-name">Sundun SIA</div>
                            <div class="party-detail">Brīvības iela 55, Rīga, LV-1010, Latvia<br/>Reg. No. 40203012345<br/>Bank: Swedbank AS<br/>IBAN: LV02HABA0551023456789</div>
                          </div>
                          <div>
                            <div class="party-label">Bill To</div>
                            <div class="party-name">${inv.clientName}</div>
                            <div class="party-detail">${inv.clientCity}${inv.clientCity && inv.clientCountry ? ', ' : ''}${inv.clientCountry}<br/>${inv.clientEmail}</div>
                          </div>
                        </div>
                        <table>
                          <thead><tr><th>Description</th><th>Qty</th><th>Unit Price</th><th>Amount</th></tr></thead>
                          <tbody>${items.map((it) => `<tr><td>${it.description}</td><td style="text-align:right">${it.quantity}</td><td style="text-align:right">${fmt(it.unit_price)}</td><td style="text-align:right">${fmt(it.quantity * it.unit_price)}</td></tr>`).join('')}</tbody>
                        </table>
                        <div class="totals">
                          <div class="totals-row"><span>Subtotal</span><span>${fmt(subtotal)}</span></div>
                          <div class="totals-row"><span>VAT (${vatPercent}%)</span><span>${fmt(vatAmount)}</span></div>
                          <div class="totals-row total"><span>TOTAL</span><span>${fmt(total)}</span></div>
                        </div>
                        <div class="footer">Thank you for your business!</div>
                        </body></html>
                      `)
                      w.document.close()
                      w.focus()
                      setTimeout(() => { w.print(); w.close() }, 300)
                    }}
                    className="flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-600 transition-colors hover:border-stone-300 hover:bg-stone-50"
                  >
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                    </svg>
                    PDF
                  </button>
                </dd>
              </div>
            </dl>
          </section>

          {/* Chest details card */}
          <section className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-stone-800">Chest Details</h2>
              {!editingDetails ? (
                <button
                  type="button"
                  onClick={() => {
                    setDetailsDraft(savedDetails)
                    setEditingDetails(true)
                  }}
                  title="Edit details"
                  className="rounded-lg border border-stone-200 bg-white p-2 text-stone-400 transition-colors hover:border-amber-300 hover:bg-amber-50 hover:text-amber-600"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125" />
                  </svg>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingDetails(false)}
                    className="rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const fieldLabels: Record<keyof ChestDetails, string> = {
                        wood: 'Wood', style: 'Style', color: 'Color',
                        hardware: 'Hardware', decoration: 'Decoration', special_requests: 'Special Requests',
                      }
                      const changedKeys = (Object.keys(fieldLabels) as (keyof ChestDetails)[])
                        .filter((k) => detailsDraft[k] !== savedDetails[k])

                      if (changedKeys.length > 0) {
                        try {
                          // Build updates object for changed fields only
                          const updates: Partial<Pick<Order, 'wood' | 'style' | 'color' | 'hardware' | 'decoration' | 'special_requests'>> = {}
                          for (const k of changedKeys) {
                            (updates as Record<string, string>)[k] = detailsDraft[k]
                          }
                          // Log each changed field
                          for (const k of changedKeys) {
                            await logActivityChange(
                              order.id, k,
                              savedDetails[k] || null,
                              detailsDraft[k] || null,
                              authUser?.id
                            )
                          }
                          await updateDetails(order.id, updates)
                          // Refresh activity log from DB
                          const freshLog = await fetchActivityLog(order.id)
                          setLiveActivityLog(
                            freshLog.map((entry) => {
                              const fieldType: ActivityType =
                                entry.field === 'status' ? 'status' :
                                entry.field === 'quoted_price' || entry.field === 'delivery_price' ? 'price' :
                                entry.field === 'client_id' ? 'client' : 'details'
                              return {
                                type: fieldType,
                                user: entry.changed_by_name || entry.changed_by || '—',
                                ip: '—',
                                date: entry.created_at,
                                description: entry.note || `${entry.field} changed: ${entry.from_value ?? '—'} → ${entry.to_value ?? '—'}`,
                              }
                            })
                          )
                          showToast('Chest details updated', 'success')
                        } catch (err) {
                          console.error('Failed to save chest details:', err)
                          showToast('Failed to save chest details', 'error')
                        }
                        setShowDetailsCommentPrompt(true)
                        setDetailsChangeComment('')
                      }
                      setSavedDetails(detailsDraft)
                      setEditingDetails(false)
                    }}
                    className="rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 transition-all shadow-sm hover:shadow-md"
                  >
                    Save
                  </button>
                </div>
              )}
            </div>

            {editingDetails ? (
              <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                {(
                  [
                    { key: 'wood', label: 'Wood', options: WOOD_OPTIONS },
                    { key: 'style', label: 'Style', options: STYLE_OPTIONS },
                    { key: 'color', label: 'Color', options: COLOR_OPTIONS },
                    { key: 'hardware', label: 'Hardware', options: HARDWARE_OPTIONS },
                    { key: 'decoration', label: 'Decoration', options: DECORATION_OPTIONS },
                  ] as { key: keyof ChestDetails; label: string; options: string[] }[]
                ).map(({ key, label, options }) => (
                  <div key={key}>
                    <label className="text-xs font-medium uppercase tracking-wide text-stone-400">{label}</label>
                    <select
                      value={detailsDraft[key]}
                      onChange={(e) => setDetailsDraft((prev) => ({ ...prev, [key]: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors"
                    >
                      {options.map((o) => (
                        <option key={o} value={o}>{formatStatusLabel(o)}</option>
                      ))}
                    </select>
                  </div>
                ))}
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="text-xs font-medium uppercase tracking-wide text-stone-400">Special Requests</label>
                  <textarea
                    value={detailsDraft.special_requests}
                    onChange={(e) => setDetailsDraft((prev) => ({ ...prev, special_requests: e.target.value }))}
                    rows={3}
                    placeholder="No special requests..."
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 placeholder-stone-300 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
                  />
                </div>
              </div>
            ) : (
              <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                <InfoField label="Wood" value={formatStatusLabel(savedDetails.wood)} />
                <InfoField label="Style" value={formatStatusLabel(savedDetails.style)} />
                <InfoField label="Color" value={formatStatusLabel(savedDetails.color)} />
                <InfoField label="Hardware" value={formatStatusLabel(savedDetails.hardware)} />
                <InfoField label="Decoration" value={formatStatusLabel(savedDetails.decoration)} />
                <div className="sm:col-span-2 lg:col-span-3">
                  <InfoField label="Special Requests" value={savedDetails.special_requests || null} />
                </div>
              </dl>
            )}

            {/* Post-save comment prompt */}
            {showDetailsCommentPrompt && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <svg className="h-4 w-4 shrink-0 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 9.75a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 0 1 .778-.332 48.294 48.294 0 0 0 5.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
                    </svg>
                    <p className="text-sm font-medium text-amber-800">Want to leave a comment about these changes?</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowDetailsCommentPrompt(false)}
                    className="shrink-0 text-amber-400 transition-colors hover:text-amber-700"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={detailsChangeComment}
                    onChange={(e) => setDetailsChangeComment(e.target.value)}
                    placeholder="Add a note about this change..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && detailsChangeComment.trim()) {
                        setActivityLog((prev) => [
                          ...prev,
                          {
                            type: 'details',
                            user: 'admin@sundun.com',
                            ip: '—',
                            date: new Date().toISOString(),
                            description: `Note: ${detailsChangeComment.trim()}`,
                          },
                        ])
                        setComments((prev) => [
                          ...prev,
                          {
                            id: `cm${Date.now()}`,
                            user: 'admin@sundun.com',
                            avatar: 'A',
                            date: new Date().toISOString(),
                            text: detailsChangeComment.trim(),
                          },
                        ])
                        setDetailsChangeComment('')
                        setShowDetailsCommentPrompt(false)
                      }
                    }}
                    className="flex-1 rounded-xl border border-amber-200 bg-white px-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    disabled={!detailsChangeComment.trim()}
                    onClick={() => {
                      if (!detailsChangeComment.trim()) return
                      setActivityLog((prev) => [
                        ...prev,
                        {
                          type: 'details',
                          user: 'admin@sundun.com',
                          ip: '—',
                          date: new Date().toISOString(),
                          description: `Note: ${detailsChangeComment.trim()}`,
                        },
                      ])
                      setComments((prev) => [
                        ...prev,
                        {
                          id: `cm${Date.now()}`,
                          user: 'admin@sundun.com',
                          avatar: 'A',
                          date: new Date().toISOString(),
                          text: detailsChangeComment.trim(),
                        },
                      ])
                      setDetailsChangeComment('')
                      setShowDetailsCommentPrompt(false)
                    }}
                    className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 transition-all shadow-sm hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Post
                  </button>
                </div>
              </div>
            )}

            {/* Chest Design image */}
            <div className="mt-6 border-t border-stone-100 pt-6">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400">Chest Design</h3>
              <div className="mt-3 flex flex-col sm:flex-row items-start gap-4">
                <button
                  type="button"
                  onClick={() => setShowImageModal(true)}
                  className="group relative flex h-40 w-full sm:w-56 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-stone-200 bg-stone-100 transition-colors hover:border-amber-300"
                >
                  {designImageSrc ? (
                    <img src={designImageSrc} alt="Chest design" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-stone-400 group-hover:text-amber-600">
                      <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
                      </svg>
                      <span className="text-xs font-medium">Click to view</span>
                    </div>
                  )}
                </button>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setShowImageModal(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-600 transition-colors hover:bg-stone-50 hover:text-stone-900"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                    </svg>
                    View Full Size
                  </button>
                  <button
                    type="button"
                    onClick={() => showToast('No design image uploaded yet', 'info')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-600 transition-colors hover:bg-stone-50 hover:text-stone-900"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                    </svg>
                    Download
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowReplaceDesign(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700 transition-colors hover:bg-amber-100 hover:text-amber-900"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
                    </svg>
                    Replace Chest Design
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Activity Log card */}
          {can('orders.activity_log') && <section className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-stone-800">Activity Log</h2>
              <button
                type="button"
                onClick={() => setShowActivityFilter(true)}
                title="Filter"
                className={`rounded-lg border p-2 transition-colors ${
                  filterFrom || filterTo || filterTypes.size < 4
                    ? 'border-amber-300 bg-amber-50 text-amber-600 hover:bg-amber-100'
                    : 'border-stone-200 bg-white text-stone-500 hover:bg-stone-50 hover:text-stone-800'
                }`}
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
                </svg>
              </button>
            </div>
            <div className="mt-4 flex flex-wrap gap-3 border-b border-stone-100 pb-3 text-xs text-stone-400">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-purple-400" />Status</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-400" />Price</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-blue-400" />Client</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" />Chest Details</span>
            </div>
            {(() => {
              const filtered = activityLog.slice().reverse().filter((entry) => {
                if (!filterTypes.has(entry.type)) return false
                if (filterFrom && entry.date < filterFrom) return false
                if (filterTo && entry.date > filterTo + 'T23:59:59Z') return false
                return true
              })
              return filtered.length === 0 ? (
                <p className="mt-4 text-sm italic text-stone-400">No entries match the current filters.</p>
              ) : (
                <ol className="mt-4 space-y-4">
                  {filtered.map((entry, i) => {
                    const style = ACTIVITY_TYPE_STYLES[entry.type]
                    return (
                      <li key={i} className="flex gap-3">
                        <div className="mt-1 flex flex-col items-center">
                          <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${style.dot}`} />
                          {i < filtered.length - 1 && (
                            <span className="mt-1 w-px grow bg-stone-100" />
                          )}
                        </div>
                        <div className="pb-1">
                          <p className="text-sm text-stone-800">{entry.description}</p>
                          <p className="mt-0.5 text-xs text-stone-400">
                            {formatDateTime(entry.date)} · {entry.user} · <span className="font-mono">{entry.ip}</span>
                          </p>
                        </div>
                      </li>
                    )
                  })}
                </ol>
              )
            })()}
          </section>}
        </div>

        {/* Right column: client info + pricing */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-stone-800">Client</h2>
            {client ? (
              <dl className="mt-4 space-y-3">
                <InfoField label="Name" value={client.full_name} />
                <InfoField label="Email" value={client.email} />
                <InfoField label="Phone" value={client.phone} />
                <InfoField label="City" value={client.city} />
                <InfoField label="Preferred Contact" value={formatStatusLabel(client.preferred_contact)} />
                <InfoField label="Source" value={formatStatusLabel(client.source)} />
              </dl>
            ) : (
              <p className="mt-4 text-sm text-stone-400">Client data not available.</p>
            )}
            {client && (
              <Link
                to={`/admin/clients/${client.id}`}
                className="mt-4 flex items-center gap-1.5 text-sm font-medium text-amber-700 hover:text-amber-800 transition-colors"
              >
                View client profile &rarr;
              </Link>
            )}
          </section>

          {/* Pricing card */}
          <section className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-stone-800">Pricing</h2>
              <button
                type="button"
                onClick={() => setShowPricingLog(true)}
                title="Pricing Activity Log"
                className="rounded-lg border border-stone-200 bg-white p-2 text-stone-500 transition-colors hover:bg-stone-50 hover:text-stone-800"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {/* Quoted Price input */}
              <div>
                <label className="text-xs font-medium uppercase tracking-wide text-stone-400">
                  Quoted Price (€)
                </label>
                <div className="mt-1 flex items-center rounded-xl border border-stone-200 bg-white focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-200">
                  <span className="px-3 text-sm text-stone-400">€</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={quotedInput}
                    onChange={(e) => setQuotedInput(e.target.value)}
                    placeholder="0.00"
                    className="w-full rounded-r-xl bg-transparent py-2 pr-3 text-sm text-stone-900 placeholder-stone-300 focus:outline-none"
                  />
                </div>
              </div>

              {/* Delivery Price input */}
              <div>
                <label className="text-xs font-medium uppercase tracking-wide text-stone-400">
                  Delivery Price (€)
                </label>
                <div className="mt-1 flex items-center rounded-xl border border-stone-200 bg-white focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-200">
                  <span className="px-3 text-sm text-stone-400">€</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={deliveryInput}
                    onChange={(e) => setDeliveryInput(e.target.value)}
                    placeholder="0.00"
                    className="w-full rounded-r-xl bg-transparent py-2 pr-3 text-sm text-stone-900 placeholder-stone-300 focus:outline-none"
                  />
                </div>
              </div>

              {/* Tax Rate input */}
              <div>
                <label className="text-xs font-medium uppercase tracking-wide text-stone-400">
                  Tax Rate (%)
                </label>
                <div className="mt-1 flex items-center rounded-xl border border-stone-200 bg-white focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-200">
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

              {/* Totals breakdown */}
              <div className="mt-2 space-y-2 rounded-xl bg-stone-50 p-4">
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
                    <span className="text-base font-bold text-amber-700">€{total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={async () => {
                  if (!order) return
                  const newQuotedCents = quotedInput ? Math.round(parseFloat(quotedInput) * 100) : null
                  const newDeliveryCents = deliveryInput ? Math.round(parseFloat(deliveryInput) * 100) : null

                  try {
                    // Log activity for changed fields
                    if (order.quoted_price !== newQuotedCents) {
                      await logActivityChange(
                        order.id, 'quoted_price',
                        order.quoted_price != null ? String(order.quoted_price) : null,
                        newQuotedCents != null ? String(newQuotedCents) : null,
                        authUser?.id
                      )
                    }
                    if (order.delivery_price !== newDeliveryCents) {
                      await logActivityChange(
                        order.id, 'delivery_price',
                        order.delivery_price != null ? String(order.delivery_price) : null,
                        newDeliveryCents != null ? String(newDeliveryCents) : null,
                        authUser?.id
                      )
                    }
                    await updatePricing(order.id, newQuotedCents, newDeliveryCents, taxRateNum)
                    // Refresh activity log
                    const freshLog = await fetchActivityLog(order.id)
                    setLiveActivityLog(
                      freshLog.map((entry) => {
                        const fieldType: ActivityType =
                          entry.field === 'status' ? 'status' :
                          entry.field === 'quoted_price' || entry.field === 'delivery_price' ? 'price' :
                          entry.field === 'client_id' ? 'client' : 'details'
                        return {
                          type: fieldType,
                          user: entry.changed_by_name || entry.changed_by || '—',
                          ip: '—',
                          date: entry.created_at,
                          description: entry.note || `${entry.field} changed: ${entry.from_value ?? '—'} → ${entry.to_value ?? '—'}`,
                        }
                      })
                    )
                    showToast('Pricing updated successfully', 'success')
                  } catch (err) {
                    console.error('Failed to save pricing:', err)
                    showToast('Failed to save pricing', 'error')
                  }
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 transition-all shadow-sm hover:shadow-md"
              >
                Save Prices
              </button>
              <button
                type="button"
                onClick={() => setShowInvoiceModal(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
                Download Invoice
              </button>
            </div>
          </section>

          {/* Comments card */}
          <section className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-stone-800">
              Comments{' '}
              <span className="text-sm font-normal text-stone-400">({comments.length})</span>
            </h2>

            {/* Comment list */}
            <div className="mt-4 space-y-4">
              {comments.length === 0 ? (
                <p className="text-sm italic text-stone-400">No comments yet.</p>
              ) : (
                comments.map((c) => (
                  <div key={c.id} className="flex gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-amber-700">
                      {c.avatar}
                    </div>
                    <div className="flex-1 rounded-xl bg-stone-50 p-3">
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-medium text-stone-800">{c.user}</span>
                        <span className="text-xs text-stone-400">{formatDateTime(c.date)}</span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-stone-600">{c.text}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* New comment input */}
            <div className="mt-5 border-t border-stone-100 pt-4">
              <textarea
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Add a comment..."
                rows={3}
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors"
              />
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  disabled={!commentInput.trim()}
                  onClick={() => {
                    if (!commentInput.trim()) return
                    handleSendLiveComment(commentInput.trim())
                    setCommentInput('')
                  }}
                  className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 transition-all shadow-sm hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Post Comment
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Image modal */}
      {showImageModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setShowImageModal(false)}
        >
          <div
            className="relative max-h-[90vh] max-w-3xl overflow-hidden rounded-2xl border border-stone-200 bg-white p-2 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowImageModal(false)}
              className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-1.5 text-stone-500 shadow-sm transition-colors hover:text-stone-900"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
            {designImageSrc ? (
              <div className="w-full overflow-hidden rounded-xl">
                <img src={designImageSrc} alt="Chest design" className="w-full h-auto max-h-96 object-contain rounded-xl" />
              </div>
            ) : (
              <div className="flex h-96 w-full items-center justify-center rounded-xl bg-stone-100">
                <div className="flex flex-col items-center gap-3 text-stone-400">
                  <svg className="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
                  </svg>
                  <p className="text-sm font-medium">Chest design image placeholder</p>
                  <p className="text-xs">Image will appear here when uploaded</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Activity Log Filter modal */}
      {showActivityFilter && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setShowActivityFilter(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-stone-900">Filter Activity Log</h2>
              <button
                type="button"
                onClick={() => setShowActivityFilter(false)}
                className="rounded-full p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Category */}
            <div className="mt-5">
              <p className="text-xs font-medium uppercase tracking-wide text-stone-400">Category</p>
              <div className="mt-2 flex flex-col gap-2">
                {(['status', 'price', 'client', 'details'] as ActivityType[]).map((type) => {
                  const style = ACTIVITY_TYPE_STYLES[type]
                  const checked = filterTypes.has(type)
                  return (
                    <label key={type} className="flex cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          setFilterTypes((prev) => {
                            const next = new Set(prev)
                            if (next.has(type)) { next.delete(type) } else { next.add(type) }
                            return next
                          })
                        }}
                        className="h-4 w-4 rounded border-stone-300 accent-amber-600"
                      />
                      <span className={`h-2.5 w-2.5 rounded-full ${style.dot}`} />
                      <span className="text-sm text-stone-700">{style.label}</span>
                    </label>
                  )
                })}
              </div>
            </div>

            {/* Date range */}
            <div className="mt-5">
              <p className="text-xs font-medium uppercase tracking-wide text-stone-400">Date Range</p>
              <div className="mt-2 space-y-3">
                <div>
                  <label className="text-xs text-stone-500">From</label>
                  <div className="mt-1 flex items-center rounded-xl border border-stone-200 bg-white focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-200">
                    <input
                      type="datetime-local"
                      value={filterFrom}
                      onChange={(e) => setFilterFrom(e.target.value)}
                      className="w-full rounded-xl bg-transparent px-3 py-2 text-sm text-stone-900 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-stone-500">To</label>
                  <div className="mt-1 flex items-center rounded-xl border border-stone-200 bg-white focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-200">
                    <input
                      type="datetime-local"
                      value={filterTo}
                      onChange={(e) => setFilterTo(e.target.value)}
                      className="w-full rounded-xl bg-transparent px-3 py-2 text-sm text-stone-900 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setFilterTypes(new Set(['status', 'price', 'client', 'details']))
                  setFilterFrom('')
                  setFilterTo('')
                }}
                className="text-sm text-stone-400 hover:text-stone-700 underline-offset-2 hover:underline"
              >
                Reset filters
              </button>
              <button
                type="button"
                onClick={() => setShowActivityFilter(false)}
                className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 transition-all shadow-sm hover:shadow-md"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pricing Activity Log modal */}
      {showPricingLog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setShowPricingLog(false)}
        >
          <div
            className="relative w-full max-w-2xl rounded-2xl border border-stone-200 bg-white p-4 sm:p-6 shadow-2xl mx-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-stone-900">Pricing Activity Log</h2>
              <button
                type="button"
                onClick={() => setShowPricingLog(false)}
                className="rounded-full p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-stone-200 bg-stone-50">
                    <th className="px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-stone-500">User</th>
                    <th className="px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-stone-500">Date / Time</th>
                    <th className="px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-stone-500">Description</th>
                  </tr>
                </thead>
                <tbody>
                  {activityLog.filter((e) => e.type === 'price').map((entry, i) => (
                    <tr key={i} className="border-b border-stone-100">
                      <td className="px-3 py-2.5 text-stone-700">{entry.user}</td>
                      <td className="px-3 py-2.5 text-stone-600">{formatDateTime(entry.date)}</td>
                      <td className="px-3 py-2.5 font-medium text-stone-800">{entry.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Replace Chest Design modal */}
      {showReplaceDesign && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setShowReplaceDesign(false)}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl border border-stone-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
              <h2 className="text-lg font-semibold text-stone-900">Replace Chest Design</h2>
              <button
                type="button"
                onClick={() => setShowReplaceDesign(false)}
                className="rounded-full p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-5 px-6 py-5">
              {/* Upload section */}
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-400">Upload Image</p>
                <label
                  className={`relative flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                    isDragging
                      ? 'border-amber-400 bg-amber-50'
                      : designFile
                        ? 'border-emerald-300 bg-emerald-50'
                        : 'border-stone-200 bg-stone-50 hover:border-amber-300 hover:bg-amber-50'
                  }`}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault()
                    setIsDragging(false)
                    const file = e.dataTransfer.files[0]
                    if (file && file.type.startsWith('image/')) {
                      setDesignFile(file)
                      setDesignPreview(URL.createObjectURL(file))
                    }
                  }}
                >
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) {
                        setDesignFile(file)
                        setDesignPreview(URL.createObjectURL(file))
                      }
                    }}
                  />
                  {designFile ? (
                    <>
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100">
                        <svg className="h-6 w-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-stone-800">{designFile.name}</p>
                        <p className="mt-0.5 text-xs text-stone-400">{(designFile.size / 1024).toFixed(0)} KB · Click or drop to replace</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-stone-100">
                        <svg className="h-6 w-6 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-stone-700">
                          Drag & drop or <span className="text-amber-600 underline underline-offset-2">browse</span>
                        </p>
                        <p className="mt-0.5 text-xs text-stone-400">PNG, JPG, WEBP up to 20 MB</p>
                      </div>
                    </>
                  )}
                </label>
              </div>

              {/* Divider with OR */}
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-stone-100" />
                <span className="text-xs font-medium text-stone-400">OR</span>
                <div className="h-px flex-1 bg-stone-100" />
              </div>

              {/* Regenerate section */}
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-400">Regenerate with New Details</p>
                <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(
                      [
                        { key: 'wood', label: 'Wood', options: WOOD_OPTIONS },
                        { key: 'style', label: 'Style', options: STYLE_OPTIONS },
                        { key: 'color', label: 'Color', options: COLOR_OPTIONS },
                        { key: 'hardware', label: 'Hardware', options: HARDWARE_OPTIONS },
                        { key: 'decoration', label: 'Decoration', options: DECORATION_OPTIONS },
                      ] as { key: keyof ChestDetails; label: string; options: string[] }[]
                    ).map(({ key, label, options }) => (
                      <div key={key}>
                        <label className="text-xs font-medium text-stone-500">{label}</label>
                        <select
                          value={savedDetails[key]}
                          onChange={(e) => setSavedDetails((prev) => ({ ...prev, [key]: e.target.value }))}
                          className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-2.5 py-2 text-xs text-stone-800 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors"
                        >
                          {options.map((o) => (
                            <option key={o} value={o}>{formatStatusLabel(o)}</option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!order) return
                      try {
                        const description = [order.wood, order.style, order.color].filter(Boolean).join(', ')
                        await createOrderListItem({
                          item: description,
                          quantity: 1,
                          position: '',
                          weight: '',
                          length: '',
                          color: order.color || '',
                          form: '',
                          comments: `From order ${order.id}`,
                        })
                        showToast('Added to order list', 'success')
                      } catch {
                        showToast('Failed to add to order list', 'error')
                      }
                    }}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                    Add to Order List
                  </button>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 border-t border-stone-100 px-6 py-4">
              <button
                type="button"
                onClick={() => setShowReplaceDesign(false)}
                className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!designFile}
                onClick={() => {
                  // designPreview already set when file was selected — just close
                  setShowReplaceDesign(false)
                }}
                className="rounded-xl bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-700 transition-all shadow-sm hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40"
              >
                Save Design
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Action Log modal */}
      {showActionLog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setShowActionLog(false)}
        >
          <div
            className="relative w-full max-w-2xl rounded-2xl border border-stone-200 bg-white p-4 sm:p-6 shadow-2xl mx-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-stone-900">Status Change Log</h2>
              <button
                type="button"
                onClick={() => setShowActionLog(false)}
                className="rounded-full p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-stone-200 bg-stone-50">
                    <th className="px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-stone-500">User</th>
                    <th className="px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-stone-500">IP</th>
                    <th className="px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-stone-500">Date / Time</th>
                    <th className="px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-stone-500">From</th>
                    <th className="px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-stone-500">To</th>
                  </tr>
                </thead>
                <tbody>
                  {statusLog.map((entry, i) => (
                    <tr key={i} className="border-b border-stone-100">
                      <td className="px-3 py-2.5 text-stone-700">{entry.user}</td>
                      <td className="px-3 py-2.5 font-mono text-xs text-stone-500">{entry.ip}</td>
                      <td className="px-3 py-2.5 text-stone-600">{formatDateTime(entry.date)}</td>
                      <td className="px-3 py-2.5 text-stone-500">{entry.from}</td>
                      <td className="px-3 py-2.5 font-medium text-stone-800">{entry.to}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Invoice preview modal */}
      {showInvoiceModal && (
        <OrderInvoicePreviewModal
          data={{
            orderNumber: order.order_number,
            clientName: client?.full_name ?? '—',
            clientEmail: client?.email ?? '',
            clientCity: client?.city ?? '',
            clientCountry: client?.country ?? '',
            chestDescription: [order.wood, order.style, order.color].filter(Boolean).join(', '),
            quotedPrice: order.quoted_price,
            deliveryPrice: order.delivery_price,
            issueDate: order.created_at.split('T')[0],
          }}
          onClose={() => setShowInvoiceModal(false)}
        />
      )}
    </div>
  )
}
