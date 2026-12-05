import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Badge } from '../../components/shared/Badge'
import { Button } from '../../components/shared/Button'
import { formatDate, formatDateTime, formatPrice, formatStatusLabel } from '../../utils/formatters'
import { useUIStore } from '../../stores/useUIStore'
import { useClientStore } from '../../stores/useClientStore'
import { useOrderStore } from '../../stores/useOrderStore'
import { usePurchaseStore } from '../../stores/usePurchaseStore'
import { getCollectionsByClientId } from '../../services/designLibrary.service'
import type { DesignCollection } from '../../types/DesignLibrary.types'

function formatGeneratedAt(dateStr: string): string {
  const d = new Date(dateStr)
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const yy = String(d.getFullYear()).slice(-2)
  const hh = String(d.getHours()).padStart(2, '0')
  const mi = String(d.getMinutes()).padStart(2, '0')
  const ss = String(d.getSeconds()).padStart(2, '0')
  return `${dd}/${mm}/${yy} - ${hh}:${mi}:${ss}`
}

export function ClientDetailPage() {
  const { id } = useParams<{ id: string }>()
  const showToast = useUIStore((s) => s.showToast)
  const [noteText, setNoteText] = useState('')
  const [savingNote, setSavingNote] = useState(false)
  const [collections, setCollections] = useState<DesignCollection[]>([])
  const [expandedPrompt, setExpandedPrompt] = useState<string | null>(null)
  const [lightboxImg, setLightboxImg] = useState<string | null>(null)

  const fetchClientById = useClientStore((s) => s.fetchClientById)
  const updateClient = useClientStore((s) => s.updateClient)
  const client = useClientStore((s) => s.currentClient)
  const clientLoading = useClientStore((s) => s.isLoading)

  const fetchOrders = useOrderStore((s) => s.fetchOrders)
  const storeOrders = useOrderStore((s) => s.orders)
  const ordersLoading = useOrderStore((s) => s.isLoading)

  const fetchPurchases = usePurchaseStore((s) => s.fetchPurchases)
  const allPurchases = usePurchaseStore((s) => s.purchases)

  useEffect(() => {
    if (id) {
      fetchClientById(id)
      fetchOrders()
      fetchPurchases()
      getCollectionsByClientId(id).then(setCollections).catch(() => setCollections([]))
    }
  }, [id, fetchClientById, fetchOrders, fetchPurchases])

  const handleSaveNote = async () => {
    if (!noteText.trim() || !id) return

    setSavingNote(true)
    try {
      const existingNotes = client?.notes ?? ''
      const updatedNotes = existingNotes
        ? `${existingNotes}\n\n${noteText.trim()}`
        : noteText.trim()
      await updateClient(id, { notes: updatedNotes })
      setNoteText('')
      showToast('Note saved successfully', 'success')
    } catch {
      showToast('Failed to save note', 'error')
    } finally {
      setSavingNote(false)
    }
  }

  if (clientLoading || ordersLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-sm text-stone-500">Loading...</p>
      </div>
    )
  }

  if (!client) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <h2 className="text-xl font-semibold text-stone-700">
          Client not found
        </h2>
        <p className="mt-2 text-stone-500">
          No client exists with the given ID.
        </p>
        <Link
          to="/admin/clients"
          className="mt-6 text-sm text-amber-700 hover:text-amber-800 font-medium"
        >
          Back to clients
        </Link>
      </div>
    )
  }

  const orders = storeOrders.filter((o) => o.client_id === client.id)
  const clientPurchases = allPurchases.filter((p) => p.client_id === client.id)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          to="/admin/clients"
          className="text-sm text-amber-700 hover:text-amber-800 font-medium"
        >
          Clients
        </Link>
        <span className="text-stone-300">/</span>
        <span className="text-sm font-medium text-stone-800">
          {client.full_name}
        </span>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left column — Client info (2 cols wide) */}
        <div className="space-y-6 lg:col-span-2">
          {/* Client info card */}
          <div className="rounded-2xl border border-stone-200 bg-white shadow-sm p-4 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-stone-800">
                  {client.full_name}
                </h1>
                <div className="mt-1">
                  <Badge variant={client.status}>
                    {client.status.charAt(0).toUpperCase() +
                      client.status.slice(1)}
                  </Badge>
                </div>
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                  Email
                </dt>
                <dd className="mt-1 text-sm text-stone-700">{client.email}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                  Phone
                </dt>
                <dd className="mt-1 text-sm text-stone-700">{client.phone}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                  City
                </dt>
                <dd className="mt-1 text-sm text-stone-700">{client.city}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                  Preferred contact
                </dt>
                <dd className="mt-1 text-sm capitalize text-stone-700">
                  {client.preferred_contact}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                  Source
                </dt>
                <dd className="mt-1 text-sm capitalize text-stone-700">
                  {client.source}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                  Created at
                </dt>
                <dd className="mt-1 text-sm text-stone-700">
                  {formatDateTime(client.created_at)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                  Updated at
                </dt>
                <dd className="mt-1 text-sm text-stone-700">
                  {formatDateTime(client.updated_at)}
                </dd>
              </div>
            </dl>
          </div>

          {/* Notes card */}
          <div className="rounded-2xl border border-stone-200 bg-white shadow-sm p-4 sm:p-6">
            <h2 className="text-lg font-semibold text-stone-800">Notes</h2>

            {client.notes ? (
              <p className="mt-3 text-sm leading-relaxed text-stone-600">
                {client.notes}
              </p>
            ) : (
              <p className="mt-3 text-sm italic text-stone-400">
                No notes yet.
              </p>
            )}

            <div className="mt-5 space-y-3">
              <textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Add a note..."
                rows={3}
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
              />
              <Button
                variant="primary"
                size="sm"
                onClick={handleSaveNote}
                disabled={savingNote || !noteText.trim()}
              >
                {savingNote ? 'Saving...' : 'Add Note'}
              </Button>
            </div>
          </div>
        </div>

        {/* Right column — Orders, Purchases, Generated */}
        <div className="lg:col-span-1 space-y-6">
          <div className="rounded-2xl border border-stone-200 bg-white shadow-sm p-4 sm:p-6">
            <h2 className="text-lg font-semibold text-stone-800">
              Orders{' '}
              <span className="text-sm font-normal text-stone-400">
                ({orders.length})
              </span>
            </h2>

            {orders.length === 0 ? (
              <p className="mt-4 text-sm italic text-stone-400">
                No orders yet.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-xl border border-stone-200 bg-stone-50/50 p-4 transition-colors hover:bg-amber-50/30"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/admin/orders/${order.id}`}
                        className="text-sm text-amber-700 hover:text-amber-800 font-medium"
                      >
                        {order.order_number}
                      </Link>
                      <Badge variant={order.status}>
                        {formatStatusLabel(order.status)}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-xs capitalize text-stone-500">
                      {formatStatusLabel(order.wood)} / {formatStatusLabel(order.style)}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-xs text-stone-400">
                      <span>{formatDate(order.created_at)}</span>
                      <span className="font-medium text-stone-600">
                        {order.quoted_price !== null
                          ? formatPrice(order.quoted_price + (order.delivery_price ?? 0))
                          : 'Pending'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Purchases */}
          <div className="rounded-2xl border border-stone-200 bg-white shadow-sm p-4 sm:p-6">
            <h2 className="text-lg font-semibold text-stone-800">
              Purchases{' '}
              <span className="text-sm font-normal text-stone-400">
                ({clientPurchases.length})
              </span>
            </h2>

            {clientPurchases.length === 0 ? (
              <p className="mt-4 text-sm italic text-stone-400">
                No purchases yet.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {clientPurchases.map((purchase) => (
                  <div
                    key={purchase.id}
                    className="rounded-xl border border-stone-200 bg-stone-50/50 p-4 transition-colors hover:bg-indigo-50/30"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-medium text-stone-800">
                        {purchase.product_name}
                      </span>
                      <Badge variant={purchase.status === 'completed' ? 'received' : purchase.status === 'cancelled' ? 'inactive' : purchase.status === 'confirmed' ? 'order_confirmed' : 'lead'}>
                        {purchase.status.charAt(0).toUpperCase() + purchase.status.slice(1)}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-xs text-stone-500">
                      {purchase.product_price}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-xs text-stone-400">
                      <span>{formatDate(purchase.created_at)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Generated (AI design collections) */}
          <div className="rounded-2xl border border-stone-200 bg-white shadow-sm p-4 sm:p-6">
            <h2 className="text-lg font-semibold text-stone-800">
              Generated{' '}
              <span className="text-sm font-normal text-stone-400">
                ({collections.length})
              </span>
            </h2>

            {collections.length === 0 ? (
              <p className="mt-4 text-sm italic text-stone-400">
                No generations yet.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {collections.map((col) => {
                  const imgs = col.images ?? []
                  const isExpanded = expandedPrompt === col.id
                  return (
                    <div
                      key={col.id}
                      className="rounded-xl border border-stone-200 bg-stone-50/50 p-4 transition-colors hover:bg-violet-50/30"
                    >
                      {/* Header: name + date */}
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/admin/design-library/${col.id}`}
                          className="text-sm text-amber-700 hover:text-amber-800 font-medium"
                        >
                          {col.name}
                        </Link>
                        <span className="shrink-0 text-[10px] font-medium text-stone-400 tabular-nums">
                          {formatGeneratedAt(col.created_at)}
                        </span>
                      </div>

                      {/* Image grid */}
                      {imgs.length > 0 && (
                        <div className="mt-3 grid grid-cols-2 gap-1.5">
                          {imgs.slice(0, 4).map((img) => (
                            <button
                              key={img.id}
                              type="button"
                              onClick={() => setLightboxImg(img.image_url)}
                              className="aspect-square overflow-hidden rounded-lg border border-stone-200 bg-white"
                            >
                              <img
                                src={img.image_url}
                                alt={img.file_name}
                                className="h-full w-full object-cover transition-transform duration-200 hover:scale-105"
                              />
                            </button>
                          ))}
                        </div>
                      )}
                      {imgs.length === 0 && (
                        <p className="mt-2 text-[11px] italic text-stone-400">No images saved</p>
                      )}

                      {/* Prompt (collapsible) */}
                      {col.prompt_used && (
                        <div className="mt-2.5">
                          <button
                            type="button"
                            onClick={() => setExpandedPrompt(isExpanded ? null : col.id)}
                            className="flex items-center gap-1 text-[11px] font-medium text-stone-500 hover:text-stone-700 transition-colors"
                          >
                            <svg className={`h-3 w-3 shrink-0 transition-transform ${isExpanded ? 'rotate-90' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                            </svg>
                            Prompt
                          </button>
                          {isExpanded && (
                            <p className="mt-1.5 rounded-lg bg-stone-100 p-2.5 text-[11px] leading-relaxed text-stone-600 break-words">
                              {col.prompt_used}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Image count */}
                      <div className="mt-2 text-[11px] text-stone-400">
                        {imgs.length} image{imgs.length !== 1 ? 's' : ''}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setLightboxImg(null)}
        >
          <div className="relative max-w-3xl w-full" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setLightboxImg(null)}
              className="absolute -top-10 right-0 text-white/70 hover:text-white text-sm font-medium"
            >
              Close
            </button>
            <img
              src={lightboxImg}
              alt="Design preview"
              className="w-full h-auto max-h-[80vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  )
}
