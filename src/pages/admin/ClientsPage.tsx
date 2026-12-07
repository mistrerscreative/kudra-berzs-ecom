import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/shared/Badge'
import { formatDate } from '../../utils/formatters'
import { useClientStore } from '../../stores/useClientStore'
import { useOrderStore } from '../../stores/useOrderStore'
import { usePurchaseStore } from '../../stores/usePurchaseStore'
import { exportToCSV } from '../../utils/csv'
import type { ClientStatus } from '../../types/Client.types'

type ViewMode = 'table' | 'cards'

export function ClientsPage() {
  const navigate = useNavigate()

  const fetchClients = useClientStore((s) => s.fetchClients)
  const clients = useClientStore((s) => s.clients)
  const fetchOrders = useOrderStore((s) => s.fetchOrders)
  const orders = useOrderStore((s) => s.orders)
  const fetchPurchases = usePurchaseStore((s) => s.fetchPurchases)
  const purchases = usePurchaseStore((s) => s.purchases)

  useEffect(() => {
    fetchClients()
    fetchOrders()
    fetchPurchases()
  }, [fetchClients, fetchOrders, fetchPurchases])

  const [viewMode, setViewMode] = useState<ViewMode>('table')
  const [search, setSearch] = useState('')
  const [onlyRegistered, setOnlyRegistered] = useState(false)
  const [showFilterModal, setShowFilterModal] = useState(false)
  // Applied filters
  const [filterCountry, setFilterCountry] = useState('')
  const [filterStatus, setFilterStatus] = useState<ClientStatus | ''>('')
  const [filterDateFrom, setFilterDateFrom] = useState('')
  const [filterDateTo, setFilterDateTo] = useState('')
  // Draft filters (what's in the modal)
  const [draftSearch, setDraftSearch] = useState('')
  const [draftCountry, setDraftCountry] = useState('')
  const [draftStatus, setDraftStatus] = useState<ClientStatus | ''>('')
  const [draftDateFrom, setDraftDateFrom] = useState('')
  const [draftDateTo, setDraftDateTo] = useState('')

  // Derive unique countries from existing clients
  const countries = useMemo(
    () => [...new Set(clients.map((c) => c.country).filter(Boolean))].sort(),
    [clients],
  )

  const registeredCount = useMemo(
    () => clients.filter((c) => Boolean(c.user_id)).length,
    [clients],
  )

  const activeFilterCount = [filterCountry, filterStatus, filterDateFrom, filterDateTo, search, onlyRegistered ? 'reg' : ''].filter(Boolean).length

  // Filtered clients
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return clients.filter((c) => {
      if (onlyRegistered && !c.user_id) return false
      // Search
      if (q) {
        const match =
          c.full_name.toLowerCase().includes(q) ||
          (c.email && c.email.toLowerCase().includes(q)) ||
          (c.phone && c.phone.toLowerCase().includes(q))
        if (!match) return false
      }
      // Country
      if (filterCountry && c.country !== filterCountry) return false
      // Status
      if (filterStatus && c.status !== filterStatus) return false
      // Date range
      if (filterDateFrom && c.created_at < filterDateFrom) return false
      if (filterDateTo && c.created_at > filterDateTo + 'T23:59:59') return false
      return true
    })
  }, [clients, search, onlyRegistered, filterCountry, filterStatus, filterDateFrom, filterDateTo])

  function openFilterModal() {
    setDraftSearch(search)
    setDraftCountry(filterCountry)
    setDraftStatus(filterStatus)
    setDraftDateFrom(filterDateFrom)
    setDraftDateTo(filterDateTo)
    setShowFilterModal(true)
  }

  function applyFilters() {
    setSearch(draftSearch)
    setFilterCountry(draftCountry)
    setFilterStatus(draftStatus)
    setFilterDateFrom(draftDateFrom)
    setFilterDateTo(draftDateTo)
    setShowFilterModal(false)
  }

  function resetFilters() {
    setDraftSearch('')
    setDraftCountry('')
    setDraftStatus('' as ClientStatus | '')
    setDraftDateFrom('')
    setDraftDateTo('')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl sm:text-2xl font-bold text-stone-800">Clients</h1>
          <button
            type="button"
            onClick={() => setOnlyRegistered((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              onlyRegistered
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${onlyRegistered ? 'bg-white' : 'bg-emerald-500'}`} />
            Registered Accounts ({registeredCount})
          </button>
        </div>

        <div className="flex items-center gap-2 flex-1 justify-end">
          {/* Filter button */}
          <div className="relative">
            <button
              type="button"
              onClick={openFilterModal}
              className={`flex items-center rounded-xl border p-2.5 transition-colors ${
                activeFilterCount > 0
                  ? 'border-amber-300 bg-amber-50 text-amber-700'
                  : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
              }`}
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
              </svg>
            </button>
            {activeFilterCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-600 text-[10px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </div>

          {/* Export CSV */}
          <button
            type="button"
            onClick={() => exportToCSV(
              filtered.map((c) => ({
                name: c.full_name,
                email: c.email,
                phone: c.phone,
                country: c.country,
                status: c.status,
                source: c.source,
                created_at: formatDate(c.created_at),
              })),
              'clients',
              [
                { key: 'name', label: 'Name' },
                { key: 'email', label: 'Email' },
                { key: 'phone', label: 'Phone' },
                { key: 'country', label: 'Country' },
                { key: 'status', label: 'Status' },
                { key: 'source', label: 'Source' },
                { key: 'created_at', label: 'Date' },
              ],
            )}
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors"
          >
            Export
          </button>

          {/* View mode toggle */}
          <div className="flex rounded-xl border border-stone-200 bg-white overflow-hidden shadow-sm">
            <button
              type="button"
              title="Table view"
              onClick={() => setViewMode('table')}
              className={`px-3 py-2 transition-colors ${
                viewMode === 'table' ? 'bg-amber-50 text-amber-700' : 'text-stone-500 hover:bg-stone-50 hover:text-stone-700'
              }`}
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 0 1-1.125-1.125M3.375 19.5h7.5c.621 0 1.125-.504 1.125-1.125m-9.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125m0 3.75h-7.5A1.125 1.125 0 0 1 12 18.375m9.75-12.75c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125m19.5 0v1.5c0 .621-.504 1.125-1.125 1.125M2.25 5.625v1.5c0 .621.504 1.125 1.125 1.125m0 0h17.25m-17.25 0h7.5c.621 0 1.125.504 1.125 1.125M3.375 8.25c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125m17.25-3.75h-7.5c-.621 0-1.125.504-1.125 1.125m8.625-1.125c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125M12 10.875v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 10.875c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125M13.125 12h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125M20.625 12c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5M12 14.625v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 14.625c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125m0 1.5v-1.5m0 0c0-.621.504-1.125 1.125-1.125m-1.125 0h7.5" />
              </svg>
            </button>
            <button
              type="button"
              title="Cards view"
              onClick={() => setViewMode('cards')}
              className={`border-l border-stone-200 px-3 py-2 transition-colors ${
                viewMode === 'cards' ? 'bg-amber-50 text-amber-700' : 'text-stone-500 hover:bg-stone-50 hover:text-stone-700'
              }`}
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {search && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 border border-amber-200">
              Search: {search}
              <button onClick={() => setSearch('')} className="ml-0.5 text-amber-500 hover:text-amber-800">×</button>
            </span>
          )}
          {filterCountry && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 border border-amber-200">
              Country: {filterCountry}
              <button onClick={() => setFilterCountry('')} className="ml-0.5 text-amber-500 hover:text-amber-800">×</button>
            </span>
          )}
          {filterStatus && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 border border-amber-200">
              Status: {filterStatus}
              <button onClick={() => setFilterStatus('' as any)} className="ml-0.5 text-amber-500 hover:text-amber-800">×</button>
            </span>
          )}
          {(filterDateFrom || filterDateTo) && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 border border-amber-200">
              Date: {filterDateFrom || '…'} – {filterDateTo || '…'}
              <button onClick={() => { setFilterDateFrom(''); setFilterDateTo('') }} className="ml-0.5 text-amber-500 hover:text-amber-800">×</button>
            </span>
          )}
        </div>
      )}

      {/* Table view */}
      {viewMode === 'table' && (
      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 text-[11px] font-semibold uppercase tracking-wider text-stone-400 bg-stone-50/80">
              <th className="px-6 py-3 font-semibold">Name</th>
              <th className="px-6 py-3 font-semibold">Status</th>
              <th className="px-6 py-3 font-semibold">Email</th>
              <th className="px-6 py-3 font-semibold">Phone</th>
              <th className="px-6 py-3 font-semibold">Country</th>
              <th className="px-6 py-3 font-semibold">Source</th>
              <th className="px-6 py-3 font-semibold">Orders</th>
              <th className="px-6 py-3 font-semibold">Purchases</th>
              <th className="px-6 py-3 font-semibold">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="px-6 py-10 text-center text-stone-400"
                >
                  {clients.length === 0 ? 'No clients yet.' : 'No clients match your filters.'}
                </td>
              </tr>
            ) : (
              filtered.map((client) => {
                const orderCount = orders.filter(
                  (o) => o.client_id === client.id
                ).length
                const purchaseCount = purchases.filter(
                  (p) => p.client_id === client.id
                ).length
                return (
                  <tr
                    key={client.id}
                    className="border-b border-stone-100 hover:bg-amber-50/30 transition-colors"
                  >
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-stone-900">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/admin/clients/${client.id}`}
                          className="text-amber-700 underline-offset-2 hover:underline"
                        >
                          {client.full_name}
                        </Link>
                        {client.user_id && (
                          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-700 ring-1 ring-emerald-200">
                            Account
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <Badge variant={client.status}>
                        {client.status.charAt(0).toUpperCase() +
                          client.status.slice(1)}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-stone-600">
                      {client.email}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-stone-600">
                      {client.phone}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-stone-600">
                      {client.country}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 capitalize text-stone-600">
                      {client.source}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      {orderCount > 0 ? (
                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              `/admin/orders?client=${encodeURIComponent(client.full_name)}`
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 transition-colors hover:bg-amber-100"
                        >
                          {orderCount} order{orderCount !== 1 ? 's' : ''}
                        </button>
                      ) : (
                        <span className="text-stone-400">—</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      {purchaseCount > 0 ? (
                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              `/admin/purchases?client=${encodeURIComponent(client.id)}`
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100"
                        >
                          {purchaseCount} purchase{purchaseCount !== 1 ? 's' : ''}
                        </button>
                      ) : (
                        <span className="text-stone-400">—</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-stone-500">
                      {formatDate(client.created_at)}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
      )}

      {/* Cards view */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.length === 0 ? (
            <p className="col-span-full py-10 text-center text-stone-400">
              {clients.length === 0 ? 'No clients yet.' : 'No clients match your filters.'}
            </p>
          ) : (
            filtered.map((client) => {
              const orderCount = orders.filter((o) => o.client_id === client.id).length
              const purchaseCount = purchases.filter((p) => p.client_id === client.id).length
              return (
                <Link
                  key={client.id}
                  to={`/admin/clients/${client.id}`}
                  className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition-all hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-stone-800">{client.full_name}</span>
                      {client.user_id && (
                        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-700 ring-1 ring-emerald-200">
                          Account
                        </span>
                      )}
                    </div>
                    <Badge variant={client.status}>
                      {client.status.charAt(0).toUpperCase() + client.status.slice(1)}
                    </Badge>
                  </div>
                  <div className="space-y-1 text-sm text-stone-500">
                    <div>{client.email}</div>
                    <div>{client.phone}</div>
                    <div>{client.country}</div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-stone-400">
                    <span className="capitalize">{client.source}</span>
                    <div className="flex items-center gap-2">
                      {orderCount > 0 && (
                        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                          {orderCount} order{orderCount !== 1 ? 's' : ''}
                        </span>
                      )}
                      {purchaseCount > 0 && (
                        <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                          {purchaseCount} purchase{purchaseCount !== 1 ? 's' : ''}
                        </span>
                      )}
                      <span>{formatDate(client.created_at)}</span>
                    </div>
                  </div>
                </Link>
              )
            })
          )}
        </div>
      )}

      {/* Filter modal */}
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
                  <h2 className="text-sm font-semibold text-stone-900">Filter Clients</h2>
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
              {/* Search */}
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
                    placeholder="Search name, email, phone…"
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-9 pr-3 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                  />
                </div>
              </div>
              <div className="border-t border-stone-100" />

              {/* Country & Status */}
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">General</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-stone-600">Country</label>
                    <select
                      value={draftCountry}
                      onChange={(e) => setDraftCountry(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-700 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                    >
                      <option value="">All countries</option>
                      {countries.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-stone-600">Status</label>
                    <select
                      value={draftStatus}
                      onChange={(e) => setDraftStatus(e.target.value as ClientStatus | '')}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-700 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                    >
                      <option value="">All statuses</option>
                      <option value="lead">Lead</option>
                      <option value="client">Client</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="border-t border-stone-100" />

              {/* Date Range */}
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Date Range</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-stone-600">From</label>
                    <input
                      type="date"
                      value={draftDateFrom}
                      onChange={(e) => setDraftDateFrom(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-800 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-stone-600">To</label>
                    <input
                      type="date"
                      value={draftDateTo}
                      onChange={(e) => setDraftDateTo(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-800 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-stone-100 px-6 py-4">
              <button
                type="button"
                onClick={resetFilters}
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
                  onClick={applyFilters}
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
