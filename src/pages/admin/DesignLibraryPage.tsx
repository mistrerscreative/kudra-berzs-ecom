import { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useDesignLibraryStore } from '../../stores/useDesignLibraryStore'
import { useClientStore } from '../../stores/useClientStore'
import { formatDate } from '../../utils/formatters'
import { Badge } from '../../components/shared/Badge'
import type { CollectionStatus, DesignCollection } from '../../types/DesignLibrary.types'

type ViewMode = 'table' | 'cards'

const STATUS_BADGE: Record<CollectionStatus, string> = {
  active: 'client',
  featured: 'lead',
  archived: 'inactive',
}

function CollectionThumbnails({ images }: { images: DesignCollection['images'] }) {
  const imgs = (images ?? []).slice(0, 4)
  if (imgs.length === 0) {
    return (
      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-stone-400">
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
        </svg>
      </div>
    )
  }
  return (
    <div className="grid grid-cols-2 gap-0.5 h-16 w-16 shrink-0 overflow-hidden rounded-lg">
      {imgs.map((img, i) => (
        <img key={img.id ?? i} src={img.image_url} alt="" className="h-full w-full object-cover" />
      ))}
    </div>
  )
}

export function DesignLibraryPage() {
  const { collections, isLoading, fetchCollections, filters, setFilters } = useDesignLibraryStore()
  const fetchClients = useClientStore((s) => s.fetchClients)
  const clients = useClientStore((s) => s.clients)

  const [viewMode, setViewMode] = useState<ViewMode>('cards')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<CollectionStatus | 'all'>('all')
  const [clientFilter, setClientFilter] = useState<string>('all')
  const [showFilterModal, setShowFilterModal] = useState(false)
  const [draftSearch, setDraftSearch] = useState('')
  const [draftStatus, setDraftStatus] = useState<CollectionStatus | 'all'>('all')
  const [draftClient, setDraftClient] = useState<string>('all')

  useEffect(() => {
    fetchCollections()
    fetchClients()
  }, [fetchCollections, fetchClients])

  const filtered = useMemo(() => {
    let result = collections
    if (statusFilter !== 'all') result = result.filter((c) => c.status === statusFilter)
    if (clientFilter !== 'all') result = result.filter((c) => c.client_id === clientFilter)
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter((c) =>
        c.name.toLowerCase().includes(q) ||
        c.client?.full_name?.toLowerCase().includes(q) ||
        c.client?.email?.toLowerCase().includes(q) ||
        c.library_key.toLowerCase().includes(q),
      )
    }
    return result
  }, [collections, statusFilter, clientFilter, search])

  // Unique clients that have collections
  const clientsWithCollections = useMemo(() => {
    const ids = new Set(collections.map((c) => c.client_id))
    return clients.filter((cl) => ids.has(cl.id))
  }, [collections, clients])

  const activeFilterCount = [statusFilter !== 'all' ? statusFilter : '', clientFilter !== 'all' ? clientFilter : '', search].filter(Boolean).length

  function openFilterModal() {
    setDraftSearch(search)
    setDraftStatus(statusFilter)
    setDraftClient(clientFilter)
    setShowFilterModal(true)
  }

  function applyFilters() {
    setSearch(draftSearch)
    setStatusFilter(draftStatus)
    setClientFilter(draftClient)
    setShowFilterModal(false)
  }

  function resetFilters() {
    setDraftSearch('')
    setDraftStatus('all')
    setDraftClient('all')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-stone-800">Design Library</h1>
          <p className="text-sm text-stone-500 mt-0.5">{collections.length} collection{collections.length !== 1 ? 's' : ''} across {clientsWithCollections.length} client{clientsWithCollections.length !== 1 ? 's' : ''}</p>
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

          {/* View toggle */}
          <div className="flex rounded-xl border border-stone-200 bg-white overflow-hidden shadow-sm">
            <button type="button" title="Table view" onClick={() => setViewMode('table')}
              className={`px-3 py-2 transition-colors ${viewMode === 'table' ? 'bg-amber-50 text-amber-700' : 'text-stone-500 hover:bg-stone-50'}`}>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 0 1-1.125-1.125M3.375 19.5h7.5c.621 0 1.125-.504 1.125-1.125m-9.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125m0 3.75h-7.5A1.125 1.125 0 0 1 12 18.375m9.75-12.75c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125m19.5 0v1.5c0 .621-.504 1.125-1.125 1.125M2.25 5.625v1.5c0 .621.504 1.125 1.125 1.125m0 0h17.25m-17.25 0h7.5c.621 0 1.125.504 1.125 1.125M3.375 8.25c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125m17.25-3.75h-7.5c-.621 0-1.125.504-1.125 1.125m8.625-1.125c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125M12 10.875v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 10.875c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125M13.125 12h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125M20.625 12c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5M12 14.625v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 14.625c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125m0 1.5v-1.5m0 0c0-.621.504-1.125 1.125-1.125m-1.125 0h7.5" />
              </svg>
            </button>
            <button type="button" title="Card view" onClick={() => setViewMode('cards')}
              className={`border-l border-stone-200 px-3 py-2 transition-colors ${viewMode === 'cards' ? 'bg-amber-50 text-amber-700' : 'text-stone-500 hover:bg-stone-50'}`}>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <svg className="h-7 w-7 animate-spin text-amber-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white py-16 text-center shadow-sm">
          <svg className="mx-auto h-10 w-10 text-stone-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
          </svg>
          <p className="text-stone-500 text-sm">No collections found</p>
          <p className="text-stone-400 text-xs mt-1">Collections are automatically created when clients generate AI designs</p>
        </div>
      ) : viewMode === 'cards' ? (
        /* Cards view */
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((col) => {
            const imgs = col.images ?? []
            const coverIdx = Math.min(col.cover_image_index, imgs.length - 1)
            const coverImg = imgs[Math.max(coverIdx, 0)]
            return (
              <Link
                key={col.id}
                to={`/admin/design-library/${col.id}`}
                className="group rounded-2xl border border-stone-200 bg-white shadow-sm overflow-hidden transition-all hover:shadow-md hover:border-stone-300"
              >
                {/* Cover image */}
                <div className="aspect-[4/3] bg-stone-100 overflow-hidden relative">
                  {coverImg ? (
                    <img src={coverImg.image_url} alt={col.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-stone-300">
                      <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
                      </svg>
                    </div>
                  )}
                  {/* Image count badge */}
                  <span className="absolute top-2 right-2 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                    {imgs.length} image{imgs.length !== 1 ? 's' : ''}
                  </span>
                  {/* Status badge */}
                  <span className="absolute top-2 left-2">
                    <Badge variant={STATUS_BADGE[col.status]}>
                      {col.status}
                    </Badge>
                  </span>
                </div>
                {/* Info */}
                <div className="p-4">
                  <h3 className="font-semibold text-stone-800 text-sm truncate">{col.name}</h3>
                  <p className="text-xs text-stone-500 mt-0.5 truncate">
                    {col.client?.full_name || col.client?.email || 'Unknown client'}
                  </p>
                  {col.story && (
                    <p className="text-xs text-stone-400 mt-1.5 line-clamp-2">{col.story}</p>
                  )}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-stone-100">
                    <span className="text-[10px] text-stone-400 font-mono">{col.library_key}</span>
                    <span className="text-[10px] text-stone-400">{formatDate(col.created_at)}</span>
                  </div>
                  {col.is_public && (
                    <span className="inline-flex items-center gap-1 mt-2 text-[10px] font-medium text-emerald-600">
                      <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20"><path d="M10 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" /><path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" clipRule="evenodd" /></svg>
                      Public
                    </span>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      ) : (
        /* Table view */
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-[11px] font-semibold uppercase tracking-wider text-stone-400 bg-stone-50/80">
                <th className="px-5 py-3 font-semibold">Collection</th>
                <th className="px-5 py-3 font-semibold">Client</th>
                <th className="px-5 py-3 font-semibold">Images</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Public</th>
                <th className="px-5 py-3 font-semibold">Key</th>
                <th className="px-5 py-3 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map((col) => (
                <tr key={col.id} className="hover:bg-amber-50/30 transition-colors">
                  <td className="px-5 py-3">
                    <Link to={`/admin/design-library/${col.id}`} className="flex items-center gap-3">
                      <CollectionThumbnails images={col.images} />
                      <div>
                        <p className="font-medium text-stone-800 hover:text-amber-700 transition-colors">{col.name}</p>
                        {col.story && <p className="text-xs text-stone-400 truncate max-w-[200px]">{col.story}</p>}
                      </div>
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-stone-600 text-sm">
                    {col.client?.full_name || col.client?.email || '—'}
                  </td>
                  <td className="px-5 py-3 text-stone-600">{col.images?.length ?? 0}</td>
                  <td className="px-5 py-3">
                    <Badge variant={STATUS_BADGE[col.status]}>{col.status}</Badge>
                  </td>
                  <td className="px-5 py-3">
                    {col.is_public ? (
                      <span className="text-emerald-600 text-xs font-medium">Yes</span>
                    ) : (
                      <span className="text-stone-400 text-xs">No</span>
                    )}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-stone-400">{col.library_key}</td>
                  <td className="px-5 py-3 text-stone-500 text-xs">{formatDate(col.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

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
                  <h2 className="text-sm font-semibold text-stone-900">Filter Collections</h2>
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
                    placeholder="Search collections…"
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-9 pr-3 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                  />
                </div>
              </div>
              <div className="border-t border-stone-100" />
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">General</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-stone-600">Status</label>
                    <select
                      value={draftStatus}
                      onChange={(e) => setDraftStatus(e.target.value as CollectionStatus | 'all')}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-700 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                    >
                      <option value="all">All statuses</option>
                      <option value="active">Active</option>
                      <option value="featured">Featured</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-stone-600">Client</label>
                    <select
                      value={draftClient}
                      onChange={(e) => setDraftClient(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-700 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                    >
                      <option value="all">All clients</option>
                      {clientsWithCollections.map((cl) => (
                        <option key={cl.id} value={cl.id}>{cl.full_name || cl.email}</option>
                      ))}
                    </select>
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
