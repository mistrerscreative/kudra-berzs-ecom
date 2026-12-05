import { useState, useRef, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { globalSearch, type SearchResult } from '../../services/search.service'

export function AdminSearchBar() {
  const navigate = useNavigate()

  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchLoading, setSearchLoading] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  const doSearch = useCallback((query: string) => {
    if (query.length < 2) { setSearchResults([]); setSearchOpen(false); return }
    setSearchLoading(true)
    setSearchOpen(true)
    globalSearch(query)
      .then(setSearchResults)
      .catch(() => setSearchResults([]))
      .finally(() => setSearchLoading(false))
  }, [])

  function handleSearchInput(value: string) {
    setSearchQuery(value)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => doSearch(value), 300)
  }

  function selectResult(result: SearchResult) {
    navigate(result.path)
    setSearchQuery('')
    setSearchResults([])
    setSearchOpen(false)
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const groupedResults: Record<string, SearchResult[]> = {}
  for (const r of searchResults) {
    if (!groupedResults[r.type]) groupedResults[r.type] = []
    groupedResults[r.type].push(r)
  }

  const typeLabels: Record<string, string> = { order: 'Orders', client: 'Clients', product: 'Products' }

  return (
    <div className="relative flex-1 max-w-md mx-4 hidden sm:block" ref={searchRef}>
      <div className="relative">
        <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
        </svg>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => handleSearchInput(e.target.value)}
          onFocus={() => { if (searchResults.length > 0) setSearchOpen(true) }}
          onKeyDown={(e) => { if (e.key === 'Escape') { setSearchOpen(false); setSearchQuery('') } }}
          placeholder="Search orders, clients, products..."
          className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2 pl-9 pr-3 text-sm text-stone-700 placeholder-stone-400 transition-colors focus:border-amber-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200"
        />
      </div>

      {/* Search dropdown */}
      {searchOpen && (
        <div className="absolute left-0 right-0 top-11 z-50 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl" style={{ animation: 'slideDownMenu 0.15s ease-out' }}>
          {searchLoading ? (
            <div className="px-4 py-6 text-center text-sm text-stone-400">Searching...</div>
          ) : searchResults.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-stone-400">No results found</div>
          ) : (
            <div className="max-h-[360px] overflow-y-auto">
              {Object.entries(groupedResults).map(([type, results]) => (
                <div key={type}>
                  <p className="px-4 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-stone-400">{typeLabels[type] ?? type}</p>
                  {results.map((r) => (
                    <button
                      key={`${r.type}-${r.id}`}
                      type="button"
                      onClick={() => selectResult(r)}
                      className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-amber-50"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-stone-800 truncate">{r.title}</p>
                        <p className="text-xs text-stone-400 truncate">{r.subtitle}</p>
                      </div>
                      <svg className="h-3.5 w-3.5 shrink-0 text-stone-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                      </svg>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
