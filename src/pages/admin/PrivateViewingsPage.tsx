import { useEffect, useState } from 'react'
import { usePrivateViewingStore } from '../../stores/usePrivateViewingStore'
import type { PrivateViewing, ViewingStatus } from '../../types/PrivateViewing.types'
import { exportToCSV } from '../../utils/csv'

const STATUS_STYLES: Record<ViewingStatus, string> = {
  pending: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  completed: 'bg-green-50 text-green-700 border-green-200',
  cancelled: 'bg-stone-100 text-stone-500 border-stone-200',
}

const STATUS_OPTIONS: ViewingStatus[] = ['pending', 'confirmed', 'completed', 'cancelled']

function formatDate(d: string) {
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
}

function formatCreatedAt(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export const PrivateViewingsPage = () => {
  const { viewings, filters, isLoading, fetchViewings, setFilters, updateViewing, deleteViewing } = usePrivateViewingStore()
  const [editId, setEditId] = useState<string | null>(null)
  const [editNotes, setEditNotes] = useState('')
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [showFilterModal, setShowFilterModal] = useState(false)
  const [draftStatus, setDraftStatus] = useState<ViewingStatus | 'all'>('all')
  const [draftSortBy, setDraftSortBy] = useState<'preferred_date' | 'created_at'>('preferred_date')
  const [draftSortDir, setDraftSortDir] = useState<'asc' | 'desc'>('desc')
  const [draftSearch, setDraftSearch] = useState('')

  const activeFilterCount = (filters.status !== 'all' ? 1 : 0) + (filters.search ? 1 : 0)

  function handleExportCSV() {
    exportToCSV(
      filtered.map((v) => ({
        full_name: v.full_name,
        email: v.email,
        phone: v.phone ?? '',
        preferred_date: v.preferred_date,
        guest_count: v.guest_count,
        status: v.status,
        message: v.message ?? '',
        created_at: v.created_at,
      })),
      'showroom-bookings',
      [
        { key: 'full_name', label: 'Full Name' },
        { key: 'email', label: 'Email' },
        { key: 'phone', label: 'Phone' },
        { key: 'preferred_date', label: 'Preferred Date' },
        { key: 'guest_count', label: 'Guests' },
        { key: 'status', label: 'Status' },
        { key: 'message', label: 'Message' },
        { key: 'created_at', label: 'Created At' },
      ],
    )
  }

  function openFilterModal() {
    setDraftStatus(filters.status as ViewingStatus | 'all')
    setDraftSortBy(filters.sortBy)
    setDraftSortDir(filters.sortDir)
    setDraftSearch(filters.search)
    setShowFilterModal(true)
  }

  function applyModalFilters() {
    setFilters({ status: draftStatus, sortBy: draftSortBy, sortDir: draftSortDir, search: draftSearch })
    setShowFilterModal(false)
  }

  function resetModalFilters() {
    setDraftStatus('all')
    setDraftSortBy('preferred_date')
    setDraftSortDir('desc')
    setDraftSearch('')
  }

  useEffect(() => { fetchViewings() }, [fetchViewings])

  const filtered = viewings
    .filter((v) => filters.status === 'all' || v.status === filters.status)
    .filter((v) => {
      if (!filters.search) return true
      const q = filters.search.toLowerCase()
      return v.full_name.toLowerCase().includes(q) || v.email.toLowerCase().includes(q) || (v.phone?.toLowerCase().includes(q) ?? false)
    })
    .sort((a, b) => {
      const key = filters.sortBy
      const dir = filters.sortDir === 'asc' ? 1 : -1
      return a[key] < b[key] ? -dir : a[key] > b[key] ? dir : 0
    })

  async function handleStatusChange(id: string, status: ViewingStatus) {
    await updateViewing(id, { status })
  }

  async function handleSaveNotes(id: string) {
    await updateViewing(id, { admin_notes: editNotes })
    setEditId(null)
  }

  async function handleDelete(id: string) {
    await deleteViewing(id)
    setConfirmDelete(null)
  }

  // Calendar view — group by month
  const byMonth = filtered.reduce<Record<string, PrivateViewing[]>>((acc, v) => {
    const month = v.preferred_date.slice(0, 7) // YYYY-MM
    if (!acc[month]) acc[month] = []
    acc[month].push(v)
    return acc
  }, {})

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="flex flex-col items-center gap-3">
          <svg className="h-8 w-8 animate-spin text-amber-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-sm text-stone-400">Loading showroom...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex items-center gap-2">
        <h1 className="text-xl sm:text-2xl font-bold text-stone-900 tracking-tight">Showroom</h1>
        <div className="ml-auto flex items-center gap-2">
          {/* Export CSV - desktop */}
          <button
            onClick={handleExportCSV}
            className="rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-xs font-medium text-stone-600 hover:bg-stone-50 transition-colors hidden sm:block"
          >
            Export CSV
          </button>

          {/* Filter icon button */}
          <button
            onClick={openFilterModal}
            className={`relative rounded-xl border p-2.5 transition-colors ${
              activeFilterCount > 0
                ? 'border-amber-300 bg-amber-50 text-amber-700'
                : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
            }`}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
            </svg>
            {activeFilterCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-600 text-[10px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

        </div>
      </div>

      {/* ── Calendar grouped list ── */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-stone-200 py-16 text-center">
          <svg className="mx-auto h-12 w-12 text-stone-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
          </svg>
          <p className="text-sm text-stone-500">No showroom bookings found</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(byMonth).map(([month, items]) => (
            <div key={month}>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-500 mb-3">
                {new Date(month + '-01T00:00:00').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </h3>
              <div className="space-y-3">
                {items.map((v) => (
                  <div key={v.id} className="rounded-xl border border-stone-200 bg-white p-5 hover:shadow-sm transition-shadow">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      {/* Left: info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                          <h4 className="font-semibold text-stone-800">{v.full_name}</h4>
                          <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${STATUS_STYLES[v.status]}`}>
                            {v.status}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1 text-sm text-stone-600">
                          <p>
                            <span className="text-stone-400">Date:</span>{' '}
                            <span className="font-medium">{formatDate(v.preferred_date)}</span>
                          </p>
                          <p>
                            <span className="text-stone-400">Guests:</span> {v.guest_count}
                          </p>
                          <p>
                            <span className="text-stone-400">Email:</span>{' '}
                            <a href={`mailto:${v.email}`} className="text-amber-700 hover:underline">{v.email}</a>
                          </p>
                          {v.phone && (
                            <p>
                              <span className="text-stone-400">Phone:</span>{' '}
                              <a href={`tel:${v.phone}`} className="text-amber-700 hover:underline">{v.phone}</a>
                            </p>
                          )}
                          {v.product_slug && (
                            <p>
                              <span className="text-stone-400">Product:</span>{' '}
                              <span className="capitalize">{v.product_slug.replace(/-/g, ' ')}</span>
                            </p>
                          )}
                          <p>
                            <span className="text-stone-400">Submitted:</span> {formatCreatedAt(v.created_at)}
                          </p>
                        </div>
                        {v.message && (
                          <p className="mt-2 text-sm text-stone-500 italic">"{v.message}"</p>
                        )}
                        {v.admin_notes && editId !== v.id && (
                          <p className="mt-2 text-sm text-amber-700 bg-amber-50 rounded px-3 py-1.5 border border-amber-200">
                            <span className="font-medium">Notes:</span> {v.admin_notes}
                          </p>
                        )}
                      </div>

                      {/* Right: actions */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <select
                          value={v.status}
                          onChange={(e) => handleStatusChange(v.id, e.target.value as ViewingStatus)}
                          className="rounded-lg border border-stone-200 px-2 py-1.5 text-xs font-medium focus:border-amber-400 outline-none capitalize"
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                        <button
                          onClick={() => { setEditId(editId === v.id ? null : v.id); setEditNotes(v.admin_notes || '') }}
                          className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-50"
                        >
                          {editId === v.id ? 'Cancel' : 'Notes'}
                        </button>
                        {confirmDelete === v.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleDelete(v.id)}
                              className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => setConfirmDelete(null)}
                              className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-50"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmDelete(v.id)}
                            className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Notes editor */}
                    {editId === v.id && (
                      <div className="mt-4 flex gap-2">
                        <input
                          type="text"
                          value={editNotes}
                          onChange={(e) => setEditNotes(e.target.value)}
                          placeholder="Add admin notes..."
                          className="flex-1 rounded-lg border border-stone-200 px-3 py-2 text-sm focus:border-amber-400 focus:ring-1 focus:ring-amber-400 outline-none"
                          onKeyDown={(e) => { if (e.key === 'Enter') handleSaveNotes(v.id) }}
                        />
                        <button
                          onClick={() => handleSaveNotes(v.id)}
                          className="rounded-lg bg-amber-600 px-4 py-2 text-xs font-medium text-white hover:bg-amber-700"
                        >
                          Save
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Filter Modal ── */}
      {showFilterModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setShowFilterModal(false)}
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
                  <h2 className="text-sm font-semibold text-stone-900">Filter Bookings</h2>
                  <p className="text-xs text-stone-400">Narrow down results</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowFilterModal(false)}
                className="rounded-full p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Body */}
            <div className="max-h-[70vh] overflow-y-auto px-6 py-5 space-y-6">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Search</p>
                <div className="relative">
                  <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                  </svg>
                  <input
                    type="text"
                    value={draftSearch}
                    onChange={(e) => setDraftSearch(e.target.value)}
                    placeholder="Search by name, email, phone..."
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-9 pr-3 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                  />
                </div>
              </div>
              <div className="border-t border-stone-100" />
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Status</p>
                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-600">Booking Status</label>
                  <select
                    value={draftStatus}
                    onChange={(e) => setDraftStatus(e.target.value as ViewingStatus | 'all')}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-700 capitalize focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                  >
                    <option value="all">All statuses</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="border-t border-stone-100" />

              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Sorting</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-stone-600">Sort By</label>
                    <select
                      value={draftSortBy}
                      onChange={(e) => setDraftSortBy(e.target.value as 'preferred_date' | 'created_at')}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-700 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                    >
                      <option value="preferred_date">Preferred Date</option>
                      <option value="created_at">Created At</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-stone-600">Direction</label>
                    <select
                      value={draftSortDir}
                      onChange={(e) => setDraftSortDir(e.target.value as 'asc' | 'desc')}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-700 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                    >
                      <option value="desc">Newest First</option>
                      <option value="asc">Oldest First</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-stone-100 px-6 py-4">
              <button
                type="button"
                onClick={resetModalFilters}
                className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-50"
              >
                Reset All
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowFilterModal(false)}
                  className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={applyModalFilters}
                  className="rounded-xl bg-amber-600 px-5 py-2 text-sm font-semibold text-white transition-all shadow-sm hover:bg-amber-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-1"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
