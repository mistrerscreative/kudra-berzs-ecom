import { useEffect, useState, useRef } from 'react'
import { useProductStore } from '../../stores/useProductStore'
import { useUIStore } from '../../stores/useUIStore'
import type { ProductCollection, ProductCollectionCreate } from '../../types/Collection.types'
import type { Product } from '../../types/Product.types'
import {
  getCollections,
  createCollection,
  updateCollection,
  deleteCollection,
  uploadCollectionImage,
} from '../../services/collections.service'
import { translateCollectionAll } from '../../services/translation.service'
import type { CollectionTranslations } from '../../services/translation.service'
import { useLanguageStore } from '../../stores/useLanguageStore'

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

function emptyForm(): ProductCollectionCreate {
  return { name: '', slug: '', description: null, image: null, is_published: true, sort_order: 0, translations: {} }
}

export const CollectionsPage = () => {
  const { products, fetchProducts, updateProduct } = useProductStore()
  const showToast = useUIStore((s) => s.showToast)
  const translatableLanguages = useLanguageStore((s) => s.translatableLanguages)
  const TRANSLATABLE_LANGS = translatableLanguages.map((l) => l.code)
  const LANG_LABELS: Record<string, string> = Object.fromEntries(translatableLanguages.map((l) => [l.code, l.label]))

  const [collections, setCollections] = useState<ProductCollection[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<ProductCollection | null>(null)
  const [form, setForm] = useState<ProductCollectionCreate>(emptyForm())
  const [saving, setSaving] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const syncedRef = useRef(false)

  const [search, setSearch] = useState('')
  const [draftSearch, setDraftSearch] = useState('')
  const [showFilterModal, setShowFilterModal] = useState(false)
  const [filterPublished, setFilterPublished] = useState<'' | 'true' | 'false'>('')
  const [draftPublished, setDraftPublished] = useState<'' | 'true' | 'false'>('')
  const [itemSearch, setItemSearch] = useState('')
  const [itemDropdownOpen, setItemDropdownOpen] = useState<string | null>(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [uploadingThumbnailId, setUploadingThumbnailId] = useState<string | null>(null)
  const [colAutoTranslate, setColAutoTranslate] = useState(true)
  const [colTranslating, setColTranslating] = useState(false)
  const [colTransLang, setColTransLang] = useState<string>(TRANSLATABLE_LANGS[0])
  const [colTransData, setColTransData] = useState<CollectionTranslations>({})
  const [colFormTab, setColFormTab] = useState<'general' | 'translations'>('general')
  const imageInputRef = useRef<HTMLInputElement>(null)
  const thumbnailInputRef = useRef<HTMLInputElement>(null)
  const thumbnailColRef = useRef<string | null>(null)
  const itemDropdownRef = useRef<HTMLDivElement>(null)

  // Close item dropdown on click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (itemDropdownRef.current && !itemDropdownRef.current.contains(e.target as Node)) {
        setItemDropdownOpen(null)
        setItemSearch('')
      }
    }
    if (itemDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [itemDropdownOpen])

  const activeFilterCount = (filterPublished ? 1 : 0) + (search ? 1 : 0)

  const displayedCollections = collections.filter((c) => {
    if (search.trim()) {
      const q = search.toLowerCase()
      if (!c.name.toLowerCase().includes(q) && !c.slug.toLowerCase().includes(q)) return false
    }
    if (filterPublished === 'true' && !c.is_published) return false
    if (filterPublished === 'false' && c.is_published) return false
    return true
  })

  // Plain reload — just fetches collections from DB
  async function reloadCollections() {
    setLoading(true)
    try {
      const data = await getCollections()
      setCollections(data)
    } catch {
      showToast('Failed to load collections', 'error')
    } finally {
      setLoading(false)
    }
  }

  // On mount: fetch products, sync missing collections, then load
  useEffect(() => {
    if (syncedRef.current) return
    syncedRef.current = true
    ;(async () => {
      try {
        await fetchProducts()
        const currentProducts = useProductStore.getState().products
        const existing = await getCollections()
        const existingNames = new Set(existing.map((c) => c.name))
        const productCollectionNames = [
          ...new Set(currentProducts.map((p) => p.collection).filter(Boolean)),
        ] as string[]
        const missing = productCollectionNames.filter((name) => !existingNames.has(name))

        for (const name of missing) {
          try {
            await createCollection({
              name,
              slug: slugify(name),
              description: null,
              image: null,
              is_published: true,
              sort_order: 0,
            })
          } catch {
            // Ignore duplicates (slug conflict) — collection already exists
          }
        }
      } catch {
        // Products fetch failed — continue to load whatever collections exist
      }
      await reloadCollections()
    })()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function openCreate() {
    setEditing(null)
    setForm(emptyForm())
    setColTransData({})
    setColAutoTranslate(true)
    setColTransLang(TRANSLATABLE_LANGS[0])
    setColFormTab('general')
    setShowForm(true)
  }

  function openEdit(c: ProductCollection) {
    setEditing(c)
    setForm({
      name: c.name,
      slug: c.slug,
      description: c.description,
      image: c.image,
      is_published: c.is_published,
      sort_order: c.sort_order,
      translations: c.translations ?? {},
    })
    setColTransData(c.translations ?? {})
    setColAutoTranslate(true)
    setColTransLang(TRANSLATABLE_LANGS[0])
    setColFormTab('general')
    setShowForm(true)
  }

  async function handleColAutoTranslate() {
    setColTranslating(true)
    try {
      const result = await translateCollectionAll({ name: form.name, description: form.description })
      setColTransData(result)
      showToast('All languages translated', 'success')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Translation failed', 'error')
    } finally {
      setColTranslating(false)
    }
  }

  async function handleSave() {
    if (!form.name.trim()) { showToast('Name is required', 'error'); return }
    const slug = form.slug.trim() || slugify(form.name)
    setSaving(true)

    // Auto-translate if enabled and no translations exist
    let translations = colTransData
    if (colAutoTranslate && Object.keys(translations).length === 0 && form.name.trim()) {
      try {
        translations = await translateCollectionAll({ name: form.name, description: form.description })
        setColTransData(translations)
      } catch {
        // Continue saving without translations
      }
    }

    try {
      const saveData = { ...form, slug, translations }
      if (editing) {
        const oldName = editing.name
        const newName = form.name.trim()
        await updateCollection(editing.id, saveData)

        // If collection name changed, update all products that belong to it
        if (oldName !== newName) {
          const affected = products.filter((p) => p.collection === oldName)
          for (const p of affected) {
            await updateProduct(p.id, { collection: newName })
          }
          await fetchProducts()
        }
        showToast('Collection updated', 'success')
      } else {
        await createCollection(saveData)
        showToast('Collection created', 'success')
      }
      setShowForm(false)
      await reloadCollections()
    } catch (err: unknown) {
      const msg = (err && typeof err === 'object' && 'message' in err) ? String(err.message) : 'Save failed'
      showToast(msg, 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    try {
      // Remove collection reference from products first
      const affectedProducts = products.filter((p) => {
        const col = collections.find((c) => c.id === id)
        return col && p.collection === col.name
      })
      for (const p of affectedProducts) {
        await updateProduct(p.id, { collection: null })
      }
      await deleteCollection(id)
      showToast('Collection deleted', 'success')
      setConfirmDeleteId(null)
      await reloadCollections()
      await fetchProducts()
    } catch {
      showToast('Delete failed', 'error')
    }
  }

  async function toggleProductInCollection(product: Product, collectionName: string) {
    const isInCollection = product.collection === collectionName
    try {
      await updateProduct(product.id, { collection: isInCollection ? null : collectionName })
      showToast(
        isInCollection
          ? `Removed "${product.name}" from collection`
          : `Added "${product.name}" to "${collectionName}"`,
        'success',
      )
    } catch {
      showToast('Failed to update product', 'error')
    }
  }

  function getCollectionProducts(collectionName: string): Product[] {
    return products.filter((p) => p.collection === collectionName)
  }

  function getFilteredProducts(collectionName: string): Product[] {
    const q = itemSearch.toLowerCase().trim()
    return products.filter((p) => {
      if (p.collection === collectionName) return false
      if (!q) return true
      return p.name.toLowerCase().includes(q) || (p.sku?.toLowerCase().includes(q))
    })
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingImage(true)
    try {
      const url = await uploadCollectionImage(file)
      setForm((f) => ({ ...f, image: url }))
      showToast('Image uploaded', 'success')
    } catch {
      showToast('Failed to upload image', 'error')
    } finally {
      setUploadingImage(false)
      if (imageInputRef.current) imageInputRef.current.value = ''
    }
  }

  async function handleThumbnailUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    const colId = thumbnailColRef.current
    if (!file || !colId) return
    setUploadingThumbnailId(colId)
    try {
      const url = await uploadCollectionImage(file)
      await updateCollection(colId, { image: url })
      await reloadCollections()
      showToast('Image updated', 'success')
    } catch {
      showToast('Failed to upload image', 'error')
    } finally {
      setUploadingThumbnailId(null)
      thumbnailColRef.current = null
      if (thumbnailInputRef.current) thumbnailInputRef.current.value = ''
    }
  }

  function openFilterModal() {
    setDraftPublished(filterPublished)
    setDraftSearch(search)
    setShowFilterModal(true)
  }

  function applyFilters() {
    setFilterPublished(draftPublished)
    setSearch(draftSearch)
    setShowFilterModal(false)
  }

  function resetFilters() {
    setDraftPublished('')
    setDraftSearch('')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2">
        <h1 className="text-xl sm:text-2xl font-bold text-stone-900 tracking-tight">Collections</h1>
        <div className="ml-auto flex items-center gap-2">
          {/* Filter button */}
          <button
            onClick={openFilterModal}
            className={`relative rounded-xl border p-2.5 transition-colors ${
              activeFilterCount > 0
                ? 'border-amber-300 bg-amber-50 text-amber-700'
                : 'border-stone-200 bg-white text-stone-500 hover:text-stone-700'
            }`}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
            </svg>
            {activeFilterCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-600 text-[10px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* New Collection button */}
          <button
            onClick={openCreate}
            className="flex items-center gap-1.5 rounded-xl bg-amber-600 text-white font-semibold hover:bg-amber-700 transition-all shadow-sm hover:shadow-md px-3 sm:px-4 py-2 text-sm"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            <span className="hidden sm:inline">New Collection</span>
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
        </div>
      )}

      {/* Empty state */}
      {!loading && displayedCollections.length === 0 && (
        <div className="rounded-xl border-2 border-dashed border-stone-200 bg-stone-50 px-8 py-16 text-center">
          <svg className="mx-auto h-12 w-12 text-stone-300" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 7.125C2.25 6.504 2.754 6 3.375 6h6c.621 0 1.125.504 1.125 1.125v3.75c0 .621-.504 1.125-1.125 1.125h-6a1.125 1.125 0 0 1-1.125-1.125v-3.75ZM14.25 8.625c0-.621.504-1.125 1.125-1.125h5.25c.621 0 1.125.504 1.125 1.125v8.25c0 .621-.504 1.125-1.125 1.125h-5.25a1.125 1.125 0 0 1-1.125-1.125v-8.25ZM3.75 16.125c0-.621.504-1.125 1.125-1.125h5.25c.621 0 1.125.504 1.125 1.125v2.25c0 .621-.504 1.125-1.125 1.125h-5.25a1.125 1.125 0 0 1-1.125-1.125v-2.25Z" />
          </svg>
          {collections.length === 0 ? (
            <>
              <p className="mt-4 text-lg font-medium text-stone-600">No collections yet</p>
              <p className="mt-1 text-sm text-stone-400">Create your first collection to organize items on the storefront.</p>
              <button
                onClick={openCreate}
                className="mt-6 rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-amber-700 transition-colors"
              >
                Create Collection
              </button>
            </>
          ) : (
            <>
              <p className="mt-4 text-lg font-medium text-stone-600">No matching collections</p>
              <p className="mt-1 text-sm text-stone-400">Try adjusting your search or filters.</p>
            </>
          )}
        </div>
      )}

      {/* Collections list */}
      {!loading && displayedCollections.length > 0 && (
        <div className="space-y-4">
          {displayedCollections.map((col) => {
            const colProducts = getCollectionProducts(col.name)
            const isExpanded = expandedId === col.id

            return (
              <div key={col.id} className="rounded-xl border border-stone-200 bg-white shadow-sm overflow-hidden">
                {/* Collection header row */}
                <div className="flex items-center gap-4 px-6 py-4">
                  {/* Image thumbnail — click to upload */}
                  <button
                    type="button"
                    onClick={() => {
                      thumbnailColRef.current = col.id
                      thumbnailInputRef.current?.click()
                    }}
                    className="relative h-14 w-14 shrink-0 rounded-lg bg-stone-100 overflow-hidden flex items-center justify-center group cursor-pointer border border-transparent hover:border-amber-300 transition-colors"
                    title={col.image ? 'Change image' : 'Add image'}
                  >
                    {uploadingThumbnailId === col.id ? (
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
                    ) : col.image ? (
                      <>
                        <img src={col.image} alt={col.name} className="h-full w-full object-cover" />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
                          <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
                          </svg>
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center gap-0.5">
                        <svg className="h-5 w-5 text-stone-300 group-hover:text-amber-500 transition-colors" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
                        </svg>
                        <svg className="h-3 w-3 text-stone-300 group-hover:text-amber-500 transition-colors" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                      </div>
                    )}
                  </button>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-semibold text-stone-800 truncate">{col.name}</h3>
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        col.is_published
                          ? 'bg-green-50 text-green-700 border border-green-200'
                          : 'bg-stone-50 text-stone-500 border border-stone-200'
                      }`}>
                        {col.is_published ? 'Published' : 'Draft'}
                      </span>
                    </div>
                    <p className="text-sm text-stone-400 mt-0.5">
                      {colProducts.length} item{colProducts.length !== 1 ? 's' : ''} &middot; /{col.slug}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : col.id)}
                      className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        isExpanded
                          ? 'border-amber-300 bg-amber-50 text-amber-700'
                          : 'border-stone-200 text-stone-500 hover:border-stone-300'
                      }`}
                    >
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
                      </svg>
                      Items
                    </button>
                    <button
                      onClick={() => openEdit(col)}
                      className="rounded-lg border border-stone-200 p-1.5 text-stone-400 hover:text-stone-600 hover:border-stone-300 transition-colors"
                      title="Edit"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
                      </svg>
                    </button>
                    <button
                      onClick={() => setConfirmDeleteId(col.id)}
                      className="rounded-lg border border-stone-200 p-1.5 text-stone-400 hover:text-red-600 hover:border-red-200 transition-colors"
                      title="Delete"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Description */}
                {col.description && (
                  <div className="px-6 pb-3">
                    <p className="text-sm text-stone-500">{col.description}</p>
                  </div>
                )}

                {/* Expanded: Items management */}
                {isExpanded && (
                  <div className="border-t border-stone-100 bg-stone-50/50 px-6 py-4">
                    <p className="text-xs font-medium text-stone-500 uppercase tracking-wider mb-3">
                      Manage Items in &ldquo;{col.name}&rdquo;
                    </p>

                    {/* Searchable dropdown to add items */}
                    <div className="relative" ref={itemDropdownOpen === col.id ? itemDropdownRef : undefined}>
                      <div className="relative">
                        <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                        </svg>
                        <input
                          type="text"
                          value={itemDropdownOpen === col.id ? itemSearch : ''}
                          onChange={(e) => {
                            setItemSearch(e.target.value)
                            setItemDropdownOpen(col.id)
                          }}
                          onFocus={() => setItemDropdownOpen(col.id)}
                          placeholder="Search items to add..."
                          className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-9 pr-4 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors"
                        />
                      </div>

                      {/* Dropdown results */}
                      {itemDropdownOpen === col.id && (
                        <div className="absolute z-10 mt-1 w-full max-h-52 overflow-y-auto rounded-xl border border-stone-200 bg-white shadow-lg">
                          {getFilteredProducts(col.name).length === 0 ? (
                            <p className="px-4 py-3 text-sm text-stone-400 italic">
                              {products.length === 0 ? 'No items in your store yet.' : 'No matching items found.'}
                            </p>
                          ) : (
                            getFilteredProducts(col.name).map((p) => (
                              <button
                                key={p.id}
                                onClick={() => {
                                  toggleProductInCollection(p, col.name)
                                  setItemSearch('')
                                }}
                                className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-amber-50 transition-colors border-b border-stone-50 last:border-b-0"
                              >
                                <div className="h-8 w-8 shrink-0 rounded-lg bg-stone-100 overflow-hidden flex items-center justify-center">
                                  {p.images[0] ? (
                                    <img src={p.images[0]} alt="" className="h-full w-full object-cover" />
                                  ) : (
                                    <svg className="h-4 w-4 text-stone-300" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
                                    </svg>
                                  )}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-medium text-stone-700 truncate">{p.name}</p>
                                  {p.sku && <p className="text-[10px] text-stone-400">{p.sku}</p>}
                                </div>
                                <svg className="h-4 w-4 shrink-0 text-amber-500" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                                </svg>
                              </button>
                            ))
                          )}
                        </div>
                      )}
                    </div>

                    {/* Currently in collection */}
                    {colProducts.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-stone-200">
                        <p className="text-[10px] font-medium text-stone-400 uppercase tracking-wider mb-2">
                          Currently in collection ({colProducts.length})
                        </p>
                        <div className="space-y-1.5">
                          {colProducts.map((p) => (
                            <div key={p.id} className="flex items-center gap-3 rounded-lg border border-stone-200 bg-white px-3 py-2">
                              <div className="h-9 w-9 shrink-0 rounded-lg bg-stone-100 overflow-hidden flex items-center justify-center">
                                {p.images[0] ? (
                                  <img src={p.images[0]} alt="" className="h-full w-full object-cover" />
                                ) : (
                                  <svg className="h-4 w-4 text-stone-300" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
                                  </svg>
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-stone-700 truncate">{p.name}</p>
                                <p className="text-[10px] text-stone-400">{p.stock_status.replace('_', ' ')}</p>
                              </div>
                              <button
                                onClick={() => toggleProductInCollection(p, col.name)}
                                className="shrink-0 rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                                title="Remove from collection"
                              >
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* ── CREATE / EDIT MODAL ── */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl rounded-2xl bg-white shadow-2xl flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 shrink-0">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 7.125C2.25 6.504 2.754 6 3.375 6h6c.621 0 1.125.504 1.125 1.125v3.75c0 .621-.504 1.125-1.125 1.125h-6a1.125 1.125 0 0 1-1.125-1.125v-3.75ZM14.25 8.625c0-.621.504-1.125 1.125-1.125h5.25c.621 0 1.125.504 1.125 1.125v8.25c0 .621-.504 1.125-1.125 1.125h-5.25a1.125 1.125 0 0 1-1.125-1.125v-8.25ZM3.75 16.125c0-.621.504-1.125 1.125-1.125h5.25c.621 0 1.125.504 1.125 1.125v2.25c0 .621-.504 1.125-1.125 1.125h-5.25a1.125 1.125 0 0 1-1.125-1.125v-2.25Z" />
                  </svg>
                </div>
                <h2 className="text-lg font-semibold text-stone-800">
                  {editing ? 'Edit Collection' : 'New Collection'}
                </h2>
              </div>
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-600 transition-colors"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-stone-200 px-6 shrink-0">
              {(['general', 'translations'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setColFormTab(tab)}
                  className={`relative px-4 py-3 text-sm font-medium transition-colors ${
                    colFormTab === tab
                      ? 'text-amber-600'
                      : 'text-stone-400 hover:text-stone-600'
                  }`}
                >
                  {tab === 'general' ? 'General' : 'Translations'}
                  {tab === 'translations' && Object.values(colTransData).some(d => d?.name) && (
                    <span className="ml-1.5 inline-flex h-1.5 w-1.5 rounded-full bg-green-500" />
                  )}
                  {colFormTab === tab && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500 rounded-full" />
                  )}
                </button>
              ))}
            </div>

            {/* Body — scrollable */}
            <div className="overflow-y-auto flex-1 min-h-0">
              {colFormTab === 'general' ? (
                <div className="space-y-5 px-6 py-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-stone-500 mb-1">Name *</label>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => {
                          const name = e.target.value
                          setForm({ ...form, name, slug: editing ? form.slug : slugify(name) })
                        }}
                        className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 outline-none"
                        placeholder="e.g. Heritage Collection"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-500 mb-1">Slug</label>
                      <input
                        type="text"
                        value={form.slug}
                        onChange={(e) => setForm({ ...form, slug: e.target.value })}
                        className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 outline-none"
                        placeholder="heritage-collection"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-500 mb-1">Description</label>
                    <textarea
                      value={form.description ?? ''}
                      onChange={(e) => setForm({ ...form, description: e.target.value || null })}
                      rows={3}
                      className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 outline-none resize-none"
                      placeholder="A short description of this collection..."
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-500 mb-1">Main Picture</label>
                    {form.image ? (
                      <div className="relative group">
                        <div className="h-36 w-full rounded-xl bg-stone-100 overflow-hidden border border-stone-200">
                          <img src={form.image} alt="Collection cover" className="h-full w-full object-cover" />
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center gap-2 rounded-xl bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={() => imageInputRef.current?.click()}
                            className="rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-stone-700 shadow hover:bg-stone-50 transition-colors"
                          >
                            Replace
                          </button>
                          <button
                            type="button"
                            onClick={() => setForm({ ...form, image: null })}
                            className="rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-red-600 shadow hover:bg-red-50 transition-colors"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => imageInputRef.current?.click()}
                        disabled={uploadingImage}
                        className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-stone-200 bg-stone-50 px-4 py-6 transition-colors hover:border-amber-300 hover:bg-amber-50/50 disabled:opacity-50"
                      >
                        {uploadingImage ? (
                          <div className="h-6 w-6 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
                        ) : (
                          <svg className="h-6 w-6 text-stone-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
                          </svg>
                        )}
                        <p className="text-xs font-medium text-stone-500">
                          {uploadingImage ? 'Uploading...' : 'Click to upload an image'}
                        </p>
                        <p className="text-[10px] text-stone-400">PNG, JPG, WebP</p>
                      </button>
                    )}
                    <input
                      ref={imageInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageUpload}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-stone-500 mb-1">Sort Order</label>
                      <input
                        type="number"
                        value={form.sort_order}
                        onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })}
                        className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 outline-none"
                      />
                    </div>
                    <div className="flex items-end">
                      <label className="flex items-center gap-2 cursor-pointer pb-2.5">
                        <input
                          type="checkbox"
                          checked={form.is_published}
                          onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                          className="rounded border-stone-300 text-amber-600 focus:ring-amber-400"
                        />
                        <span className="text-sm font-medium text-stone-700">Published</span>
                      </label>
                    </div>
                  </div>
                </div>
              ) : (
                /* ── Translations Tab ── */
                <div className="px-6 py-5 space-y-5">
                  {/* Auto-translate header row */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-2.5 cursor-pointer">
                        <button
                          type="button"
                          onClick={() => setColAutoTranslate(!colAutoTranslate)}
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${colAutoTranslate ? 'bg-amber-500' : 'bg-stone-300'}`}
                        >
                          <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transform transition-transform ${colAutoTranslate ? 'translate-x-[18px]' : 'translate-x-[3px]'}`} />
                        </button>
                        <span className="text-sm font-medium text-stone-700">Auto-translate on save</span>
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={handleColAutoTranslate}
                      disabled={colTranslating || !form.name.trim()}
                      className="flex items-center gap-2 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-amber-700 disabled:opacity-50 transition-colors shrink-0"
                    >
                      {colTranslating ? (
                        <>
                          <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                          Translating…
                        </>
                      ) : (
                        <>
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="m10.5 21 5.25-11.25L21 21m-9-3h7.5M3 5.621a48.474 48.474 0 0 1 6-.371m0 0c1.12 0 2.233.038 3.334.114M9 5.25V3m3.334 2.364C11.176 10.658 7.69 15.08 3 17.502m9.334-12.138c.896.061 1.785.147 2.666.257m-4.589 8.495a18.023 18.023 0 0 1-3.827-5.802" />
                          </svg>
                          Translate All
                        </>
                      )}
                    </button>
                  </div>

                  {/* Language pills */}
                  <div className="flex flex-wrap gap-2">
                    {TRANSLATABLE_LANGS.map((lang) => {
                      const hasData = colTransData[lang] && colTransData[lang].name
                      return (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => setColTransLang(lang)}
                          className={`relative flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-all ${
                            colTransLang === lang
                              ? 'border-amber-400 bg-amber-50 text-amber-700 ring-2 ring-amber-200'
                              : hasData
                                ? 'border-green-200 bg-green-50 text-green-700 hover:border-green-300'
                                : 'border-stone-200 text-stone-500 hover:border-stone-300 hover:bg-stone-50'
                          }`}
                        >
                          {hasData && (
                            <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                          )}
                          <span>{lang}</span>
                          <span className="text-[10px] opacity-60">{LANG_LABELS[lang]}</span>
                        </button>
                      )
                    })}
                  </div>

                  {/* Editable fields for selected language */}
                  <div className="rounded-xl border border-stone-200 bg-stone-50/50 overflow-hidden">
                    <div className="flex items-center gap-2 px-4 py-2.5 bg-stone-100/80 border-b border-stone-200">
                      <span className="text-xs font-semibold text-stone-700">{colTransLang}</span>
                      <span className="text-xs text-stone-400">{LANG_LABELS[colTransLang]}</span>
                      {colTransData[colTransLang]?.name && (
                        <span className="ml-auto text-[10px] font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Translated</span>
                      )}
                    </div>
                    <div className="p-4 space-y-4">
                      <div>
                        <label className="block text-xs font-medium text-stone-500 mb-1">Name</label>
                        <input
                          type="text"
                          value={colTransData[colTransLang]?.name ?? ''}
                          onChange={(e) => setColTransData({
                            ...colTransData,
                            [colTransLang]: { ...colTransData[colTransLang], name: e.target.value },
                          })}
                          className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm focus:border-amber-400 outline-none"
                          placeholder={form.name || 'Collection name…'}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-stone-500 mb-1">Description</label>
                        <textarea
                          value={colTransData[colTransLang]?.description ?? ''}
                          onChange={(e) => setColTransData({
                            ...colTransData,
                            [colTransLang]: { ...colTransData[colTransLang], description: e.target.value },
                          })}
                          rows={3}
                          className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm focus:border-amber-400 outline-none resize-none"
                          placeholder={form.description || 'Collection description…'}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-stone-200 px-6 py-4 shrink-0">
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg border border-stone-200 px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="rounded-lg bg-amber-600 px-5 py-2 text-sm font-medium text-white hover:bg-amber-700 transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving...' : editing ? 'Update Collection' : 'Create Collection'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── DELETE CONFIRMATION ── */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-semibold text-stone-800 mb-2">Delete Collection?</h3>
            <p className="text-sm text-stone-500 mb-6">
              Items in this collection will be unlinked but not deleted. This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="rounded-lg border border-stone-200 px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(confirmDeleteId)}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── FILTER MODAL ── */}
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
                    placeholder="Search collections..."
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-9 pr-3 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                  />
                </div>
              </div>
              <div className="border-t border-stone-100" />
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Published Status</p>
                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-600">Visibility</label>
                  <select
                    value={draftPublished}
                    onChange={(e) => setDraftPublished(e.target.value as '' | 'true' | 'false')}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-700 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 transition-colors"
                  >
                    <option value="">All</option>
                    <option value="true">Published</option>
                    <option value="false">Draft</option>
                  </select>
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

      {/* Hidden file input for thumbnail uploads */}
      <input
        ref={thumbnailInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleThumbnailUpload}
      />
    </div>
  )
}
