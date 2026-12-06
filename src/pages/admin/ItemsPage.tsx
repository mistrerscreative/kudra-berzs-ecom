import { useEffect, useState, useRef, useCallback } from 'react'
import { useProductStore } from '../../stores/useProductStore'
import { useUIStore } from '../../stores/useUIStore'
import type { Product, ProductCreate } from '../../types/Product.types'
import type { ProductCollection } from '../../types/Collection.types'
import { getCollections } from '../../services/collections.service'
import { uploadProductImage, listProductImages } from '../../services/products.service'
import type { StorageFile } from '../../services/products.service'
import { exportToCSV, parseCSV, downloadTemplate } from '../../utils/csv'
import { translateProductAll } from '../../services/translation.service'
import type { ProductTranslations } from '../../services/translation.service'
import { useLanguageStore } from '../../stores/useLanguageStore'
import { LampPhotoStudioModal } from '../../components/admin/LampPhotoStudioModal'

type ViewMode = 'grid' | 'list'
type FormTab = 'general' | 'pricing' | 'shipping' | 'seo' | 'translations'

const STOCK_OPTIONS = [
  { value: 'in_stock', label: 'In Stock', color: 'bg-green-50 text-green-700 border-green-200' },
  { value: 'out_of_stock', label: 'Out of Stock', color: 'bg-red-50 text-red-700 border-red-200' },
  { value: 'preorder', label: 'Preorder', color: 'bg-blue-50 text-blue-700 border-blue-200' },
] as const

const PLACEMENT_OPTIONS = [
  { value: 'homepage_hero', label: 'Homepage Hero' },
  { value: 'collection_featured', label: 'Collection Featured' },
]

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(price)
}

// ─── Empty form state ───
function emptyForm(): ProductCreate {
  return {
    slug: '', name: '', collection: 'kudra-berzs', material: null, color: null,
    price: 0, compare_at_price: null, sku: null, warehouse_location: null,
    stock_status: 'in_stock', description: [], details: [],
    images: [], image_alt_texts: {}, related_slugs: [],
    seo_title: null, meta_description: null, canonical_url: null,
    og_image: null, og_title: null, og_description: null, structured_data: null,
    is_published: false, featured: false, sort_order: 0, placement: null,
    discount_percent: null, discount_start: null, discount_end: null,
    weight_kg: null, length_cm: null, width_cm: null, height_cm: null,
    upsell_slugs: [], cross_sell_slugs: [], tags: [],
    translations: {},
  }
}

function productToForm(p: Product): ProductCreate {
  return {
    slug: p.slug, name: p.name, collection: p.collection, material: p.material,
    color: p.color, price: p.price, compare_at_price: p.compare_at_price,
    sku: p.sku, warehouse_location: p.warehouse_location,
    stock_status: p.stock_status, description: p.description, details: p.details,
    images: p.images, image_alt_texts: p.image_alt_texts, related_slugs: p.related_slugs,
    seo_title: p.seo_title, meta_description: p.meta_description,
    canonical_url: p.canonical_url, og_image: p.og_image, og_title: p.og_title,
    og_description: p.og_description, structured_data: p.structured_data,
    is_published: p.is_published, featured: p.featured, sort_order: p.sort_order,
    placement: p.placement, discount_percent: p.discount_percent,
    discount_start: p.discount_start, discount_end: p.discount_end,
    weight_kg: p.weight_kg, length_cm: p.length_cm, width_cm: p.width_cm, height_cm: p.height_cm,
    upsell_slugs: p.upsell_slugs, cross_sell_slugs: p.cross_sell_slugs, tags: p.tags,
    translations: p.translations ?? {},
  }
}

// ─── MAIN COMPONENT ───
export const ItemsPage = () => {
  const { products, filters, isLoading, fetchProducts, setFilters, createProduct, updateProduct, deleteProduct } = useProductStore()
  const showToast = useUIStore((s) => s.showToast)
  const translatableLanguages = useLanguageStore((s) => s.translatableLanguages)
  const TRANSLATABLE_LANGS = translatableLanguages.map((l) => l.code)
  const LANG_LABELS: Record<string, string> = Object.fromEntries(translatableLanguages.map((l) => [l.code, l.label]))

  const [view, setView] = useState<ViewMode>('grid')
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [formTab, setFormTab] = useState<FormTab>('general')
  const [form, setForm] = useState<ProductCreate>(emptyForm())
  const [saving, setSaving] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [importing, setImporting] = useState(false)
  const [importPreview, setImportPreview] = useState<Record<string, string>[] | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [showFilters, setShowFilters] = useState(false)

  // Draft filter states for modal
  const [draftCollection, setDraftCollection] = useState('')
  const [draftMaterial, setDraftMaterial] = useState('')
  const [draftColor, setDraftColor] = useState('')
  const [draftStockStatus, setDraftStockStatus] = useState('')
  const [draftStatus, setDraftStatus] = useState<'all' | 'published' | 'draft'>('all')

  // Description as single textarea (joined by double newline)
  const [descText, setDescText] = useState('')
  // Details as dynamic rows
  const [detailRows, setDetailRows] = useState<{ label: string; value: string }[]>([])
  // Images as line-separated text
  const [imagesText, setImagesText] = useState('')
  // Tags as comma-separated
  const [tagsText, setTagsText] = useState('')

  // Translations
  const [autoTranslate, setAutoTranslate] = useState(true)
  const [translating, setTranslating] = useState(false)
  const [transLang, setTransLang] = useState<string>(TRANSLATABLE_LANGS[0])
  const [transData, setTransData] = useState<ProductTranslations>({})

  // Image upload & storage browser
  const [uploadingItemImage, setUploadingItemImage] = useState(false)
  const [showStorageBrowser, setShowStorageBrowser] = useState(false)
  const [storageFiles, setStorageFiles] = useState<StorageFile[]>([])
  const [storageSearch, setStorageSearch] = useState('')
  const itemImageInputRef = useRef<HTMLInputElement>(null)
  const [showAiStudio, setShowAiStudio] = useState(false)
  const [aiStudioTarget, setAiStudioTarget] = useState<Product | null>(null)

  function openAiStudioForProduct(product: Product) {
    setAiStudioTarget(product)
    setShowAiStudio(true)
  }

  function openAiStudioInForm() {
    setAiStudioTarget(null)
    setShowAiStudio(true)
  }

  async function handleApplyAiStudioUrls(urls: string[]) {
    if (urls.length === 0) return
    if (aiStudioTarget) {
      const merged = [...urls, ...aiStudioTarget.images.filter((u) => !urls.includes(u))]
      await updateProduct(aiStudioTarget.id, { images: merged })
      showToast(`Added ${urls.length} AI studio photo${urls.length > 1 ? 's' : ''} to ${aiStudioTarget.name}`, 'success')
      setAiStudioTarget(null)
    } else {
      const existing = imagesText.split('\n').map((s) => s.trim()).filter(Boolean)
      const merged = [...urls, ...existing.filter((u) => !urls.includes(u))]
      setImagesText(merged.join('\n'))
      showToast(`Added ${urls.length} AI studio photo${urls.length > 1 ? 's' : ''} — save item to publish`, 'success')
    }
  }

  // Collections for assignment
  const [availableCollections, setAvailableCollections] = useState<ProductCollection[]>([])
  const loadCollections = useCallback(() => {
    getCollections().then(setAvailableCollections).catch(() => null)
  }, [])

  useEffect(() => { fetchProducts() }, [fetchProducts])
  useEffect(() => { loadCollections() }, [loadCollections])

  function openFilterModal() {
    setDraftCollection(filters.collection)
    setDraftMaterial(filters.material)
    setDraftColor(filters.color)
    setDraftStockStatus(filters.stock_status)
    setDraftStatus(filters.status)
    setShowFilters(true)
  }

  function applyFilters() {
    setFilters({
      collection: draftCollection,
      material: draftMaterial,
      color: draftColor,
      stock_status: draftStockStatus,
      status: draftStatus,
    })
    setShowFilters(false)
  }

  function resetFilters() {
    setDraftCollection('')
    setDraftMaterial('')
    setDraftColor('')
    setDraftStockStatus('')
    setDraftStatus('all')
  }

  // Unique values for filter dropdowns
  const collections = [...new Set(products.map((p) => p.collection).filter(Boolean))] as string[]
  const materials = [...new Set(products.map((p) => p.material).filter(Boolean))] as string[]
  const colors = [...new Set(products.map((p) => p.color).filter(Boolean))] as string[]

  // Filter products
  const filtered = products.filter((p) => {
    if (filters.search) {
      const q = filters.search.toLowerCase()
      const matches = p.name.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q) || (p.sku ?? '').toLowerCase().includes(q)
      if (!matches) return false
    }
    if (filters.collection && p.collection !== filters.collection) return false
    if (filters.material && p.material !== filters.material) return false
    if (filters.color && p.color !== filters.color) return false
    if (filters.stock_status && p.stock_status !== filters.stock_status) return false
    if (filters.status === 'published' && !p.is_published) return false
    if (filters.status === 'draft' && p.is_published) return false
    return true
  })

  // ─── Form helpers ───
  function openCreate() {
    setEditingProduct(null)
    setForm(emptyForm())
    setDescText('')
    setDetailRows([])
    setImagesText('')
    setTagsText('')
    setTransData({})
    setAutoTranslate(true)
    setTransLang(TRANSLATABLE_LANGS[0])
    setFormTab('general')
    setShowForm(true)
  }

  function openEdit(p: Product) {
    setEditingProduct(p)
    setForm(productToForm(p))
    setDescText(p.description.join('\n\n'))
    setDetailRows(p.details.length > 0 ? [...p.details] : [])
    setImagesText(p.images.join('\n'))
    setTagsText(p.tags.join(', '))
    setTransData(p.translations ?? {})
    setAutoTranslate(true)
    setTransLang(TRANSLATABLE_LANGS[0])
    setFormTab('general')
    setShowForm(true)
  }

  async function handleAutoTranslate() {
    setTranslating(true)
    try {
      const source = {
        name: form.name,
        description: descText.split('\n\n').filter(Boolean),
        details: detailRows.filter((r) => r.label.trim()),
        seo_title: form.seo_title,
        meta_description: form.meta_description,
      }
      const result = await translateProductAll(source)
      setTransData(result)
      showToast('All languages translated', 'success')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Translation failed', 'error')
    } finally {
      setTranslating(false)
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    const finalDesc = descText.split('\n\n').filter(Boolean)
    const finalDetails = detailRows.filter((r) => r.label.trim())

    // If auto-translate is on and there are no translations yet, translate before saving
    let translations = transData
    if (autoTranslate && Object.keys(translations).length === 0 && form.name.trim()) {
      try {
        translations = await translateProductAll({
          name: form.name, description: finalDesc, details: finalDetails,
          seo_title: form.seo_title, meta_description: form.meta_description,
        })
        setTransData(translations)
      } catch {
        // Continue saving without translations if auto-translate fails
      }
    }

    const data: ProductCreate = {
      ...form,
      slug: form.slug || slugify(form.name),
      description: finalDesc,
      details: finalDetails,
      images: imagesText.split('\n').map((s) => s.trim()).filter(Boolean),
      tags: tagsText.split(',').map((s) => s.trim()).filter(Boolean),
      translations,
    }

    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, data)
        showToast('Product updated', 'success')
      } else {
        await createProduct(data)
        showToast('Product created', 'success')
      }
      setShowForm(false)
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save', 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteProduct(id)
      showToast('Product deleted', 'success')
      setConfirmDeleteId(null)
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete', 'error')
    }
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const rows = await parseCSV(file)
      if (rows.length === 0) { showToast('CSV file is empty', 'error'); return }
      setImportPreview(rows)
    } catch {
      showToast('Failed to parse CSV', 'error')
    }
    e.target.value = ''
  }

  async function handleImportConfirm() {
    if (!importPreview) return
    setImporting(true)
    let created = 0
    for (const row of importPreview) {
      if (!row.name || !row.price) continue
      const product: ProductCreate = {
        ...emptyForm(),
        name: row.name,
        slug: row.slug || slugify(row.name),
        price: parseFloat(row.price) || 0,
        collection: row.collection || null,
        material: row.material || null,
        color: row.color || null,
        sku: row.sku || null,
        stock_status: (row.stock_status as ProductCreate['stock_status']) || 'in_stock',
        is_published: row.is_published === 'true',
      }
      await createProduct(product)
      created++
    }
    showToast(`Imported ${created} product${created !== 1 ? 's' : ''}`, 'success')
    setImportPreview(null)
    setImporting(false)
  }

  async function handleItemImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files || files.length === 0) return
    setUploadingItemImage(true)
    try {
      const urls: string[] = []
      for (const file of Array.from(files)) {
        const url = await uploadProductImage(file)
        urls.push(url)
      }
      setImagesText((prev) => {
        const existing = prev.trim()
        return existing ? `${existing}\n${urls.join('\n')}` : urls.join('\n')
      })
      showToast(`Uploaded ${urls.length} image${urls.length !== 1 ? 's' : ''}`, 'success')
    } catch {
      showToast('Failed to upload image', 'error')
    } finally {
      setUploadingItemImage(false)
      if (itemImageInputRef.current) itemImageInputRef.current.value = ''
    }
  }

  function openStorageBrowser() {
    setShowStorageBrowser(true)
    setStorageSearch('')
    setStorageFiles(listProductImages())
  }

  function addStorageImage(url: string) {
    setImagesText((prev) => {
      const existing = prev.trim()
      // Don't add duplicates
      if (existing.split('\n').some((line) => line.trim() === url)) return existing
      return existing ? `${existing}\n${url}` : url
    })
    showToast('Image added', 'success')
  }

  const hasActiveFilters = filters.collection || filters.material || filters.color || filters.stock_status || filters.status !== 'all'
  const activeFilterCount = [filters.collection, filters.material, filters.color, filters.stock_status, filters.status !== 'all' ? filters.status : ''].filter(Boolean).length

  // ─── RENDER ───
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2">
        <h1 className="text-xl sm:text-2xl font-bold text-stone-900 tracking-tight">Items</h1>
        <div className="ml-auto flex items-center gap-2">
          <input ref={fileInputRef} type="file" accept=".csv" className="hidden" onChange={handleImportFile} />
          {/* Filter icon */}
          <div className="relative">
            <button
              onClick={openFilterModal}
              className={`flex items-center justify-center rounded-xl border p-2.5 transition-colors ${
                hasActiveFilters
                  ? 'border-amber-300 bg-amber-50 text-amber-700'
                  : 'border-stone-200 text-stone-400 hover:bg-stone-50'
              }`}
              title="Filters"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
              </svg>
              {activeFilterCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-600 text-[10px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
          {/* View toggle */}
          <div className="flex rounded-xl border border-stone-200 bg-white overflow-hidden">
            <button onClick={() => setView('list')} title="Table view" className={`px-3 py-2.5 ${view === 'list' ? 'bg-amber-50 text-amber-700' : 'text-stone-500 hover:bg-stone-50'}`}>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 0 1-1.125-1.125M3.375 19.5h7.5c.621 0 1.125-.504 1.125-1.125m-9.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125m0 3.75h-7.5A1.125 1.125 0 0 1 12 18.375m9.75-12.75c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125m19.5 0v1.5c0 .621-.504 1.125-1.125 1.125M2.25 5.625v1.5c0 .621.504 1.125 1.125 1.125m0 0h17.25m-17.25 0h7.5c.621 0 1.125.504 1.125 1.125M3.375 8.25c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125m17.25-3.75h-7.5c-.621 0-1.125.504-1.125 1.125m8.625-1.125c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125M12 10.875v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 10.875c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125M13.125 12h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125M20.625 12c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5M12 14.625v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 14.625c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125m0 1.5v-1.5m0 0c0-.621.504-1.125 1.125-1.125m-1.125 0h7.5" />
              </svg>
            </button>
            <button onClick={() => setView('grid')} title="Card view" className={`border-l border-stone-200 px-3 py-2.5 ${view === 'grid' ? 'bg-amber-50 text-amber-700' : 'text-stone-500 hover:bg-stone-50'}`}>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
              </svg>
            </button>
          </div>
          {/* Add Item */}
          <button
            onClick={openCreate}
            className="flex items-center gap-1.5 rounded-xl bg-amber-600 text-white font-semibold hover:bg-amber-700 transition-all shadow-sm hover:shadow-md px-3 sm:px-4 py-2 text-sm"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            <span className="hidden sm:inline">Add Item</span>
          </button>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
        </div>
      )}

      {/* Product grid/list */}
      {!isLoading && filtered.length === 0 && (
        <div className="rounded-xl border border-stone-200 py-16 text-center">
          <svg className="mx-auto h-12 w-12 text-stone-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
          </svg>
          <p className="text-sm text-stone-500">No items found</p>
        </div>
      )}

      {!isLoading && filtered.length > 0 && view === 'grid' && (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4">
          {filtered.map((product) => (
            <div key={product.id} className="group relative rounded-xl border border-stone-200 bg-white overflow-hidden hover:shadow-md transition-all duration-300">
              {/* Badges */}
              <div className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 z-10 flex flex-col gap-0.5 sm:gap-1">
                {!product.is_published && (
                  <span className="rounded-full bg-stone-100 px-1.5 sm:px-2 py-0.5 text-[8px] sm:text-[10px] font-semibold text-stone-500">Draft</span>
                )}
                {product.featured && (
                  <span className="rounded-full bg-amber-100 px-1.5 sm:px-2 py-0.5 text-[8px] sm:text-[10px] font-semibold text-amber-700">Featured</span>
                )}
                {product.stock_status === 'out_of_stock' && (
                  <span className="rounded-full bg-red-100 px-1.5 sm:px-2 py-0.5 text-[8px] sm:text-[10px] font-semibold text-red-600">Out of Stock</span>
                )}
              </div>

              {/* Actions menu */}
              <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 z-10 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex gap-1">
                <button
                  type="button"
                  onClick={() => openAiStudioForProduct(product)}
                  className="rounded-lg bg-amber-600/95 p-1.5 text-white hover:bg-amber-700 shadow-sm"
                  title="AI Photo Studio (Nano Banana 2)"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z" />
                  </svg>
                </button>
                <button onClick={() => openEdit(product)} className="rounded-lg bg-white/90 p-1.5 text-stone-500 hover:text-amber-700 shadow-sm" title="Edit">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                  </svg>
                </button>
                <button onClick={() => setConfirmDeleteId(product.id)} className="rounded-lg bg-white/90 p-1.5 text-stone-500 hover:text-red-600 shadow-sm" title="Delete">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                  </svg>
                </button>
              </div>

              <button onClick={() => openEdit(product)} className="w-full text-left">
                <div className="aspect-square sm:aspect-[4/3] bg-stone-100 flex items-center justify-center p-3 sm:p-6 overflow-hidden">
                  {product.images[0] ? (
                    <img src={product.images[0]} alt={product.name} className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <svg className="w-8 h-8 sm:w-12 sm:h-12 text-stone-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5M3.75 3h16.5" />
                    </svg>
                  )}
                </div>
                <div className="p-2 sm:p-4">
                  <p className="text-[8px] sm:text-[10px] font-medium uppercase tracking-wider text-stone-400 mb-0.5 sm:mb-1">{product.collection}</p>
                  <h3 className="text-xs sm:text-base font-semibold text-stone-800 mb-0.5 sm:mb-1 line-clamp-1">{product.name}</h3>
                  <div className="flex items-center justify-between">
                    <span className="text-xs sm:text-sm font-medium text-amber-700">{formatPrice(product.price)}</span>
                    <span className="hidden sm:inline text-xs text-stone-400">{product.material}</span>
                  </div>
                  {product.sku && <p className="hidden sm:block text-[10px] text-stone-400 mt-1">SKU: {product.sku}</p>}
                </div>
              </button>
            </div>
          ))}
        </div>
      )}

      {!isLoading && filtered.length > 0 && view === 'list' && (
        <div className="rounded-xl border border-stone-200 bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-[11px] font-semibold uppercase tracking-wider text-stone-400 bg-stone-50/80">
                <th className="px-4 py-3 text-left">Image</th>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">SKU</th>
                <th className="px-4 py-3 text-left">Price</th>
                <th className="px-4 py-3 text-left">Stock</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map((product) => {
                const stockOpt = STOCK_OPTIONS.find((s) => s.value === product.stock_status)
                return (
                  <tr key={product.id} className="hover:bg-amber-50/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="w-10 h-10 bg-stone-100 rounded-lg flex items-center justify-center overflow-hidden">
                        {product.images[0] ? (
                          <img src={product.images[0]} alt="" className="max-w-full max-h-full object-contain" />
                        ) : (
                          <svg className="w-5 h-5 text-stone-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5M3.75 3h16.5" /></svg>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => openEdit(product)} className="text-left hover:text-amber-700">
                        <p className="font-medium text-stone-800">{product.name}</p>
                        <p className="text-[10px] text-stone-400">{product.collection} · {product.material}</p>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-stone-500">{product.sku || '—'}</td>
                    <td className="px-4 py-3 font-medium text-stone-800">
                      {formatPrice(product.price)}
                      {product.compare_at_price && (
                        <span className="ml-1 text-xs text-stone-400 line-through">{formatPrice(product.compare_at_price)}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${stockOpt?.color}`}>
                        {stockOpt?.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {product.is_published ? (
                        <span className="inline-flex rounded-full bg-green-50 border border-green-200 px-2 py-0.5 text-[10px] font-semibold text-green-700">Published</span>
                      ) : (
                        <span className="inline-flex rounded-full bg-stone-100 border border-stone-200 px-2 py-0.5 text-[10px] font-semibold text-stone-500">Draft</span>
                      )}
                      {product.featured && (
                        <span className="ml-1 inline-flex rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-700">Featured</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-stone-400 text-xs">
                      {new Date(product.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openAiStudioForProduct(product)}
                          className="p-1.5 text-amber-600 hover:text-amber-800 rounded"
                          title="AI Photo Studio (Nano Banana 2)"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09Z" />
                          </svg>
                        </button>
                        <button onClick={() => openEdit(product)} className="p-1.5 text-stone-400 hover:text-amber-700 rounded" title="Edit">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" /></svg>
                        </button>
                        <button onClick={() => setConfirmDeleteId(product.id)} className="p-1.5 text-stone-400 hover:text-red-600 rounded" title="Delete">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" /></svg>
                        </button>
                        <a href={`/v2/products/${product.slug}`} target="_blank" rel="noopener noreferrer" className="p-1.5 text-stone-400 hover:text-stone-700 rounded" title="View public page">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" /></svg>
                        </a>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ═══ Delete Confirmation ═══ */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white w-full max-w-sm rounded-xl p-6">
            <h3 className="text-lg font-bold text-stone-800 mb-2">Delete Product</h3>
            <p className="text-sm text-stone-500 mb-6">Are you sure? This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDeleteId(null)} className="flex-1 rounded-lg border border-stone-200 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-50">Cancel</button>
              <button onClick={() => handleDelete(confirmDeleteId)} className="flex-1 rounded-lg bg-red-600 py-2.5 text-sm font-medium text-white hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ Create / Edit Form Modal ═══ */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/50 overflow-y-auto">
          <div className="bg-white w-full max-w-3xl rounded-xl my-8 relative">
            {/* Modal header */}
            <div className="sticky top-0 z-10 bg-white rounded-t-xl border-b border-stone-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-stone-800">
                {editingProduct ? 'Edit Item' : 'Add New Item'}
              </h2>
              <button onClick={() => setShowForm(false)} className="text-stone-400 hover:text-stone-700">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Tabs */}
            <div className="border-b border-stone-200 px-6 flex gap-1 overflow-x-auto">
              {([
                { key: 'general', label: 'General' },
                { key: 'pricing', label: 'Pricing & Inventory' },
                { key: 'shipping', label: 'Shipping' },
                { key: 'seo', label: 'SEO' },
                { key: 'translations', label: 'Translations' },
              ] as { key: FormTab; label: string }[]).map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setFormTab(tab.key)}
                  className={`px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                    formTab === tab.key
                      ? 'border-amber-500 text-amber-700'
                      : 'border-transparent text-stone-400 hover:text-stone-600'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSave}>
              <div className="p-6 max-h-[60vh] overflow-y-auto">
                {/* ─── General Tab ─── */}
                {formTab === 'general' && (
                  <div className="space-y-5">
                    {/* 1. Name */}
                    <div>
                      <label className="block text-xs font-medium text-stone-500 mb-1">Name *</label>
                      <input
                        type="text" required value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value, slug: form.slug || slugify(e.target.value) })}
                        className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 outline-none"
                        placeholder="The Heritage Chest"
                      />
                    </div>

                    {/* 2. Description */}
                    <div>
                      <label className="block text-xs font-medium text-stone-500 mb-1">Description</label>
                      <p className="text-[10px] text-stone-400 mb-1">Separate paragraphs with a blank line</p>
                      <textarea
                        value={descText}
                        onChange={(e) => setDescText(e.target.value)}
                        rows={4}
                        className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 outline-none resize-none"
                        placeholder="Product description..."
                      />
                    </div>

                    {/* 3. Images */}
                    <div>
                      <label className="block text-xs font-medium text-stone-500 mb-2">Images</label>
                      <div className="flex gap-2 mb-3 flex-wrap">
                        <button
                          type="button"
                          onClick={openAiStudioInForm}
                          className="flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-100 transition-colors"
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09Z" />
                          </svg>
                          AI Photo Studio (Nano Banana)
                        </button>
                        <button
                          type="button"
                          onClick={() => itemImageInputRef.current?.click()}
                          disabled={uploadingItemImage}
                          className="flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors disabled:opacity-50"
                        >
                          {uploadingItemImage ? (
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
                          ) : (
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
                            </svg>
                          )}
                          {uploadingItemImage ? 'Uploading...' : 'Upload from computer'}
                        </button>
                        <button
                          type="button"
                          onClick={openStorageBrowser}
                          className="flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors"
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5a2.25 2.25 0 002.25-2.25V5.25a2.25 2.25 0 00-2.25-2.25H3.75a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 003.75 21z" />
                          </svg>
                          Browse storage
                        </button>
                        <input
                          ref={itemImageInputRef}
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={handleItemImageUpload}
                        />
                      </div>
                      {imagesText.trim() && (
                        <div className="mb-3">
                          <div className="flex gap-3 flex-wrap">
                            {imagesText.split('\n').filter(Boolean).map((url, i) => (
                              <div key={i} className="relative group">
                                <div className={`w-20 h-20 rounded-lg bg-stone-100 flex items-center justify-center p-1 border-2 ${i === 0 ? 'border-amber-400' : 'border-stone-200'}`}>
                                  <img src={url.trim()} alt="" className="max-w-full max-h-full object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const lines = imagesText.split('\n').filter(Boolean)
                                    lines.splice(i, 1)
                                    setImagesText(lines.join('\n'))
                                  }}
                                  className="absolute -top-1.5 -right-1.5 hidden group-hover:flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white shadow"
                                >
                                  <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                                  </svg>
                                </button>
                              </div>
                            ))}
                          </div>
                          <p className="text-[10px] text-stone-400 mt-1">Gold border = primary image. Hover to remove.</p>
                        </div>
                      )}
                      <textarea
                        value={imagesText}
                        onChange={(e) => setImagesText(e.target.value)}
                        rows={2}
                        className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 outline-none resize-none font-mono"
                        placeholder={"/chest-1.png\n/chest-2.png"}
                      />
                      <p className="text-[10px] text-stone-400 mt-0.5">One URL per line. First image is the primary image.</p>
                    </div>

                    {/* 4. Placement */}
                    <div className="flex items-center gap-6">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox" checked={form.is_published}
                          onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                          className="rounded border-stone-300 text-amber-600 focus:ring-amber-400"
                        />
                        <span className="text-sm font-medium text-stone-700">Published</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox" checked={form.featured}
                          onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                          className="rounded border-stone-300 text-amber-600 focus:ring-amber-400"
                        />
                        <span className="text-sm font-medium text-stone-700">Featured</span>
                      </label>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-stone-500 mb-2">Placement</label>
                        <div className="flex flex-col gap-2">
                          {PLACEMENT_OPTIONS.map((o) => {
                            const placements = (form.placement ?? '').split(',').filter(Boolean)
                            const isChecked = placements.includes(o.value)
                            return (
                              <label key={o.value} className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => {
                                    const updated = isChecked
                                      ? placements.filter((v) => v !== o.value)
                                      : [...placements, o.value]
                                    setForm({ ...form, placement: updated.length > 0 ? updated.join(',') : null })
                                  }}
                                  className="rounded border-stone-300 text-amber-600 focus:ring-amber-400"
                                />
                                <span className="text-sm text-stone-700">{o.label}</span>
                              </label>
                            )
                          })}
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-stone-500 mb-1">Sort Order</label>
                        <input
                          type="number" value={form.sort_order}
                          onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })}
                          className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-500 mb-1">Tags</label>
                      <input
                        type="text" value={tagsText}
                        onChange={(e) => setTagsText(e.target.value)}
                        className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 outline-none"
                        placeholder="luxury, handcrafted, oak (comma-separated)"
                      />
                    </div>

                    {/* 5. Collection / Material / Color */}
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-stone-500 mb-1">Collection</label>
                        <select
                          value={form.collection ?? ''}
                          onChange={(e) => setForm({ ...form, collection: e.target.value || null })}
                          className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 outline-none"
                        >
                          <option value="">No Collection</option>
                          {!availableCollections.some((c) => c.name === 'kudra-berzs') && (
                            <option value="kudra-berzs">kudra-berzs</option>
                          )}
                          {availableCollections.map((c) => (
                            <option key={c.id} value={c.name}>{c.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-stone-500 mb-1">Material</label>
                        <input
                          type="text" value={form.material ?? ''}
                          onChange={(e) => setForm({ ...form, material: e.target.value || null })}
                          className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 outline-none"
                          placeholder="Baltic Oak"
                          list="materials-list"
                        />
                        <datalist id="materials-list">
                          {materials.map((m) => <option key={m} value={m} />)}
                        </datalist>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-stone-500 mb-1">Color</label>
                        <input
                          type="text" value={form.color ?? ''}
                          onChange={(e) => setForm({ ...form, color: e.target.value || null })}
                          className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 outline-none"
                          placeholder="Natural"
                          list="colors-list"
                        />
                        <datalist id="colors-list">
                          {colors.map((c) => <option key={c} value={c} />)}
                        </datalist>
                      </div>
                    </div>

                    {/* 6. Slug */}
                    <div>
                      <label className="block text-xs font-medium text-stone-500 mb-1">Slug</label>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-stone-400">/v2/products/</span>
                        <input
                          type="text" value={form.slug}
                          onChange={(e) => setForm({ ...form, slug: e.target.value })}
                          className="flex-1 rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 outline-none"
                          placeholder="heritage-chest"
                        />
                      </div>
                    </div>

                    {/* Specifications */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-medium text-stone-500">Specifications</label>
                        <button
                          type="button"
                          onClick={() => setDetailRows([...detailRows, { label: '', value: '' }])}
                          className="text-xs text-amber-600 hover:text-amber-700 font-medium"
                        >
                          + Add row
                        </button>
                      </div>
                      {detailRows.map((row, i) => (
                        <div key={i} className="flex items-center gap-2 mb-2">
                          <input
                            type="text" value={row.label} placeholder="Label"
                            onChange={(e) => { const r = [...detailRows]; r[i] = { ...r[i], label: e.target.value }; setDetailRows(r) }}
                            className="flex-1 rounded-lg border border-stone-200 px-3 py-2 text-sm focus:border-amber-400 outline-none"
                          />
                          <input
                            type="text" value={row.value} placeholder="Value"
                            onChange={(e) => { const r = [...detailRows]; r[i] = { ...r[i], value: e.target.value }; setDetailRows(r) }}
                            className="flex-1 rounded-lg border border-stone-200 px-3 py-2 text-sm focus:border-amber-400 outline-none"
                          />
                          <button type="button" onClick={() => setDetailRows(detailRows.filter((_, j) => j !== i))} className="text-stone-400 hover:text-red-500 p-1">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ─── Pricing & Inventory Tab ─── */}
                {formTab === 'pricing' && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-stone-500 mb-1">Price *</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">$</span>
                          <input
                            type="number" required step="0.01" min="0" value={form.price || ''}
                            onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })}
                            className="w-full rounded-lg border border-stone-200 px-3 py-2.5 pl-7 text-sm focus:border-amber-400 outline-none"
                            placeholder="2200"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-stone-500 mb-1">Old Price</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">$</span>
                          <input
                            type="number" step="0.01" min="0" value={form.compare_at_price ?? ''}
                            onChange={(e) => setForm({ ...form, compare_at_price: e.target.value ? parseFloat(e.target.value) : null })}
                            className="w-full rounded-lg border border-stone-200 px-3 py-2.5 pl-7 text-sm focus:border-amber-400 outline-none"
                            placeholder="Original price (shown crossed out)"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-stone-500 mb-1">SKU</label>
                        <input
                          type="text" value={form.sku ?? ''}
                          onChange={(e) => setForm({ ...form, sku: e.target.value || null })}
                          className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 outline-none"
                          placeholder="SUN-CHE-001"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-stone-500 mb-1">Warehouse Location</label>
                        <input
                          type="text" value={form.warehouse_location ?? ''}
                          onChange={(e) => setForm({ ...form, warehouse_location: e.target.value || null })}
                          className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 outline-none"
                          placeholder="Aisle 3, Shelf B"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-500 mb-2">Stock Status</label>
                      <div className="flex gap-2">
                        {STOCK_OPTIONS.map((opt) => (
                          <button
                            key={opt.value} type="button"
                            onClick={() => setForm({ ...form, stock_status: opt.value as Product['stock_status'] })}
                            className={`rounded-lg border px-4 py-2.5 text-sm font-medium transition-all ${
                              form.stock_status === opt.value
                                ? `${opt.color} ring-2 ring-offset-1 ring-amber-400`
                                : 'border-stone-200 text-stone-500 hover:bg-stone-50'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Discount scheduling */}
                    <div className="border-t border-stone-200 pt-5">
                      <label className="block text-xs font-medium text-stone-500 mb-3">Schedule Discount</label>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[10px] text-stone-400 mb-1">Discount %</label>
                          <input
                            type="number" step="0.01" min="0" max="100" value={form.discount_percent ?? ''}
                            onChange={(e) => setForm({ ...form, discount_percent: e.target.value ? parseFloat(e.target.value) : null })}
                            className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm focus:border-amber-400 outline-none"
                            placeholder="20"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-stone-400 mb-1">Start Date</label>
                          <input
                            type="datetime-local" value={form.discount_start ? form.discount_start.slice(0, 16) : ''}
                            onChange={(e) => setForm({ ...form, discount_start: e.target.value ? new Date(e.target.value).toISOString() : null })}
                            className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm focus:border-amber-400 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-stone-400 mb-1">End Date</label>
                          <input
                            type="datetime-local" value={form.discount_end ? form.discount_end.slice(0, 16) : ''}
                            onChange={(e) => setForm({ ...form, discount_end: e.target.value ? new Date(e.target.value).toISOString() : null })}
                            className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm focus:border-amber-400 outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ─── Translations Tab ─── */}
                {formTab === 'translations' && (
                  <div className="space-y-5">
                    {/* Auto Translate Toggle */}
                    <div className="flex items-center justify-between rounded-xl border border-stone-200 p-4">
                      <div>
                        <p className="text-sm font-medium text-stone-800">Auto Translate</p>
                        <p className="text-xs text-stone-400 mt-0.5">Automatically translate all text fields when saving</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAutoTranslate(!autoTranslate)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${autoTranslate ? 'bg-amber-500' : 'bg-stone-300'}`}
                      >
                        <span className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transform transition-transform ${autoTranslate ? 'translate-x-6' : 'translate-x-1'}`} />
                      </button>
                    </div>

                    {/* Translate Now Button */}
                    <button
                      type="button"
                      onClick={handleAutoTranslate}
                      disabled={translating || !form.name.trim()}
                      className="flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-50 transition-colors"
                    >
                      {translating ? (
                        <>
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                          Translating all languages…
                        </>
                      ) : (
                        <>
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="m10.5 21 5.25-11.25L21 21m-9-3h7.5M3 5.621a48.474 48.474 0 0 1 6-.371m0 0c1.12 0 2.233.038 3.334.114M9 5.25V3m3.334 2.364C11.176 10.658 7.69 15.08 3 17.502m9.334-12.138c.896.061 1.785.147 2.666.257m-4.589 8.495a18.023 18.023 0 0 1-3.827-5.802" />
                          </svg>
                          Translate All Languages Now
                        </>
                      )}
                    </button>

                    {Object.keys(transData).length > 0 && (
                      <p className="text-xs text-green-600 flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>
                        {Object.keys(transData).length} language(s) translated
                      </p>
                    )}

                    {/* Language Selector */}
                    <div>
                      <label className="block text-xs font-medium text-stone-500 mb-2">Review & Edit Language</label>
                      <div className="flex flex-wrap gap-1.5">
                        {TRANSLATABLE_LANGS.map((lang) => {
                          const hasData = transData[lang] && transData[lang].name
                          return (
                            <button
                              key={lang}
                              type="button"
                              onClick={() => setTransLang(lang)}
                              className={`relative px-3 py-1.5 text-xs font-medium rounded-lg border transition-all ${
                                transLang === lang
                                  ? 'border-amber-400 bg-amber-50 text-amber-700 ring-2 ring-amber-200'
                                  : hasData
                                    ? 'border-green-200 bg-green-50 text-green-700 hover:border-green-300'
                                    : 'border-stone-200 text-stone-500 hover:border-stone-300'
                              }`}
                            >
                              {lang}
                              <span className="ml-1 text-[10px] opacity-70">{LANG_LABELS[lang]}</span>
                              {hasData && transLang !== lang && (
                                <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full" />
                              )}
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    {/* Editable fields for selected language */}
                    <div className="space-y-4 rounded-xl border border-stone-200 p-4">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-stone-700">{transLang}</span>
                        <span className="text-xs text-stone-400">{LANG_LABELS[transLang]}</span>
                      </div>

                      {/* Name */}
                      <div>
                        <label className="block text-xs font-medium text-stone-500 mb-1">Name</label>
                        <input
                          type="text"
                          value={transData[transLang]?.name ?? ''}
                          onChange={(e) => setTransData({
                            ...transData,
                            [transLang]: { ...transData[transLang], name: e.target.value },
                          })}
                          className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 outline-none"
                          placeholder={`${form.name} (${transLang})`}
                        />
                        <p className="text-[10px] text-stone-400 mt-0.5">Original: {form.name}</p>
                      </div>

                      {/* Description */}
                      <div>
                        <label className="block text-xs font-medium text-stone-500 mb-1">Description</label>
                        <textarea
                          value={transData[transLang]?.description?.join('\n\n') ?? ''}
                          onChange={(e) => setTransData({
                            ...transData,
                            [transLang]: { ...transData[transLang], description: e.target.value.split('\n\n').filter(Boolean) },
                          })}
                          rows={4}
                          className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 outline-none resize-none"
                          placeholder={`Description in ${LANG_LABELS[transLang]}...`}
                        />
                      </div>

                      {/* Details */}
                      {(transData[transLang]?.details ?? []).length > 0 && (
                        <div>
                          <label className="block text-xs font-medium text-stone-500 mb-2">Specifications</label>
                          {(transData[transLang]?.details ?? []).map((row, i) => (
                            <div key={i} className="flex items-center gap-2 mb-2">
                              <input
                                type="text" value={row.label} placeholder="Label"
                                onChange={(e) => {
                                  const details = [...(transData[transLang]?.details ?? [])]
                                  details[i] = { ...details[i], label: e.target.value }
                                  setTransData({ ...transData, [transLang]: { ...transData[transLang], details } })
                                }}
                                className="flex-1 rounded-lg border border-stone-200 px-3 py-2 text-sm focus:border-amber-400 outline-none"
                              />
                              <input
                                type="text" value={row.value} placeholder="Value"
                                onChange={(e) => {
                                  const details = [...(transData[transLang]?.details ?? [])]
                                  details[i] = { ...details[i], value: e.target.value }
                                  setTransData({ ...transData, [transLang]: { ...transData[transLang], details } })
                                }}
                                className="flex-1 rounded-lg border border-stone-200 px-3 py-2 text-sm focus:border-amber-400 outline-none"
                              />
                            </div>
                          ))}
                        </div>
                      )}

                      {/* SEO fields */}
                      <div className="border-t border-stone-200 pt-4 space-y-3">
                        <p className="text-xs font-medium text-stone-500">SEO</p>
                        <div>
                          <label className="block text-[10px] text-stone-400 mb-1">SEO Title</label>
                          <input
                            type="text"
                            value={transData[transLang]?.seo_title ?? ''}
                            onChange={(e) => setTransData({
                              ...transData,
                              [transLang]: { ...transData[transLang], seo_title: e.target.value },
                            })}
                            className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm focus:border-amber-400 outline-none"
                            placeholder={form.seo_title || form.name}
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-stone-400 mb-1">Meta Description</label>
                          <textarea
                            value={transData[transLang]?.meta_description ?? ''}
                            onChange={(e) => setTransData({
                              ...transData,
                              [transLang]: { ...transData[transLang], meta_description: e.target.value },
                            })}
                            rows={2}
                            className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm focus:border-amber-400 outline-none resize-none"
                            placeholder={form.meta_description || ''}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ─── Shipping Tab ─── */}
                {formTab === 'shipping' && (
                  <div className="space-y-5">
                    <p className="text-xs text-stone-500">These fields are used for DPD shipping rate calculation.</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-stone-500 mb-1">Weight (kg)</label>
                        <input
                          type="number" step="0.01" min="0" value={form.weight_kg ?? ''}
                          onChange={(e) => setForm({ ...form, weight_kg: e.target.value ? parseFloat(e.target.value) : null })}
                          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-stone-500 mb-1">Length (cm)</label>
                        <input
                          type="number" step="0.1" min="0" value={form.length_cm ?? ''}
                          onChange={(e) => setForm({ ...form, length_cm: e.target.value ? parseFloat(e.target.value) : null })}
                          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-stone-500 mb-1">Width (cm)</label>
                        <input
                          type="number" step="0.1" min="0" value={form.width_cm ?? ''}
                          onChange={(e) => setForm({ ...form, width_cm: e.target.value ? parseFloat(e.target.value) : null })}
                          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-stone-500 mb-1">Height (cm)</label>
                        <input
                          type="number" step="0.1" min="0" value={form.height_cm ?? ''}
                          onChange={(e) => setForm({ ...form, height_cm: e.target.value ? parseFloat(e.target.value) : null })}
                          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* ─── SEO Tab ─── */}
                {formTab === 'seo' && (
                  <div className="space-y-5">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-medium text-stone-500">SEO Title</label>
                        <span className={`text-[10px] ${(form.seo_title?.length ?? 0) > 60 ? 'text-red-500' : 'text-stone-400'}`}>
                          {form.seo_title?.length ?? 0}/60
                        </span>
                      </div>
                      <input
                        type="text" value={form.seo_title ?? ''}
                        onChange={(e) => setForm({ ...form, seo_title: e.target.value || null })}
                        className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 outline-none"
                        placeholder={form.name || 'Product name'}
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-medium text-stone-500">Meta Description</label>
                        <span className={`text-[10px] ${(form.meta_description?.length ?? 0) > 160 ? 'text-red-500' : 'text-stone-400'}`}>
                          {form.meta_description?.length ?? 0}/160
                        </span>
                      </div>
                      <textarea
                        value={form.meta_description ?? ''}
                        onChange={(e) => setForm({ ...form, meta_description: e.target.value || null })}
                        rows={3}
                        className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 outline-none resize-none"
                        placeholder="Brief description for search engines..."
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-500 mb-1">Canonical URL</label>
                      <input
                        type="url" value={form.canonical_url ?? ''}
                        onChange={(e) => setForm({ ...form, canonical_url: e.target.value || null })}
                        className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 outline-none"
                        placeholder="https://..."
                      />
                    </div>

                    {/* Open Graph */}
                    <div className="border-t border-stone-200 pt-5">
                      <label className="block text-xs font-medium text-stone-500 mb-3">Open Graph</label>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[10px] text-stone-400 mb-1">OG Title</label>
                          <input
                            type="text" value={form.og_title ?? ''}
                            onChange={(e) => setForm({ ...form, og_title: e.target.value || null })}
                            className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm focus:border-amber-400 outline-none"
                            placeholder={form.seo_title || form.name || 'OG Title'}
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-stone-400 mb-1">OG Description</label>
                          <textarea
                            value={form.og_description ?? ''}
                            onChange={(e) => setForm({ ...form, og_description: e.target.value || null })}
                            rows={2}
                            className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm focus:border-amber-400 outline-none resize-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-stone-400 mb-1">OG Image URL</label>
                          <input
                            type="text" value={form.og_image ?? ''}
                            onChange={(e) => setForm({ ...form, og_image: e.target.value || null })}
                            className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm focus:border-amber-400 outline-none"
                            placeholder="/og-image.png"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Google Preview */}
                    <div className="border-t border-stone-200 pt-5">
                      <label className="block text-xs font-medium text-stone-500 mb-2">Google Search Preview</label>
                      <div className="rounded-lg border border-stone-200 p-4 bg-white">
                        <p className="text-lg text-blue-800 font-medium leading-tight truncate">
                          {form.seo_title || form.name || 'Product Title'}
                        </p>
                        <p className="text-sm text-green-700 mt-0.5 truncate">
                          sundun-ecom.pages.dev/v2/products/{form.slug || 'product-slug'}
                        </p>
                        <p className="text-sm text-stone-600 mt-1 line-clamp-2">
                          {form.meta_description || form.name || 'Product description will appear here...'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

              </div>

              {/* Footer */}
              <div className="sticky bottom-0 bg-white rounded-b-xl border-t border-stone-200 px-6 py-4 flex items-center justify-between">
                <button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-stone-200 px-4 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-50">
                  Cancel
                </button>
                <button
                  type="submit" disabled={saving}
                  className="rounded-lg bg-amber-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-50 transition-colors"
                >
                  {saving ? 'Saving...' : editingProduct ? 'Update Item' : 'Create Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CSV Import Preview Modal */}
      {importPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-3xl rounded-2xl bg-white shadow-xl max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
              <h3 className="text-lg font-bold text-stone-800">Import Preview — {importPreview.length} row{importPreview.length !== 1 ? 's' : ''}</h3>
              <button onClick={() => setImportPreview(null)} className="text-stone-400 hover:text-stone-600">&times;</button>
            </div>
            <div className="overflow-auto flex-1 px-6 py-4">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-stone-200 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                    {Object.keys(importPreview[0]).map((k) => (
                      <th key={k} className="px-3 py-2">{k}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {importPreview.slice(0, 20).map((row, i) => (
                    <tr key={i}>
                      {Object.values(row).map((v, j) => (
                        <td key={j} className="px-3 py-2 text-stone-600 truncate max-w-[200px]">{v}</td>
                      ))}
                    </tr>
                  ))}
                  {importPreview.length > 20 && (
                    <tr><td colSpan={Object.keys(importPreview[0]).length} className="px-3 py-2 text-stone-400 text-center">...and {importPreview.length - 20} more rows</td></tr>
                  )}
                </tbody>
              </table>
              {importPreview.some((r) => !r.name || !r.price) && (
                <p className="mt-3 text-sm text-red-600">Some rows are missing required fields (name, price) and will be skipped.</p>
              )}
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-stone-200 px-6 py-4">
              <button
                onClick={() => setImportPreview(null)}
                className="rounded-lg border border-stone-200 px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50"
              >
                Cancel
              </button>
              <button
                onClick={handleImportConfirm}
                disabled={importing}
                className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-50"
              >
                {importing ? 'Importing...' : `Import ${importPreview.filter((r) => r.name && r.price).length} Products`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filter Modal */}
      {showFilters && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh]" onClick={() => setShowFilters(false)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div
            className="relative w-full max-w-md rounded-2xl border border-stone-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-stone-100 px-6 py-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50">
                <svg className="h-4 w-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-stone-900">Filter Items</h3>
                <p className="text-xs text-stone-500">Narrow down your item list</p>
              </div>
              <button onClick={() => setShowFilters(false)} className="ml-auto rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600 transition-colors">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Body */}
            <div className="space-y-4 px-6 py-5">
              {/* Search */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">Search</label>
                <div className="relative">
                  <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                  </svg>
                  <input
                    type="text"
                    placeholder="Search by name, slug, SKU..."
                    value={filters.search}
                    onChange={(e) => setFilters({ search: e.target.value })}
                    className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-9 pr-4 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-100 outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Collection */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">Collection</label>
                <select
                  value={draftCollection}
                  onChange={(e) => setDraftCollection(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-800 focus:border-amber-400 focus:ring-2 focus:ring-amber-100 outline-none transition-colors"
                >
                  <option value="">All Collections</option>
                  {collections.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* Material */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">Material</label>
                <select
                  value={draftMaterial}
                  onChange={(e) => setDraftMaterial(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-800 focus:border-amber-400 focus:ring-2 focus:ring-amber-100 outline-none transition-colors"
                >
                  <option value="">All Materials</option>
                  {materials.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>

              {/* Color */}
              {colors.length > 0 && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-stone-700">Color</label>
                  <select
                    value={draftColor}
                    onChange={(e) => setDraftColor(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-800 focus:border-amber-400 focus:ring-2 focus:ring-amber-100 outline-none transition-colors"
                  >
                    <option value="">All Colors</option>
                    {colors.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              )}

              {/* Stock Status */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">Stock Status</label>
                <select
                  value={draftStockStatus}
                  onChange={(e) => setDraftStockStatus(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-800 focus:border-amber-400 focus:ring-2 focus:ring-amber-100 outline-none transition-colors"
                >
                  <option value="">All Stock</option>
                  {STOCK_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>

              {/* Published Status */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">Published Status</label>
                <select
                  value={draftStatus}
                  onChange={(e) => setDraftStatus(e.target.value as 'all' | 'published' | 'draft')}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-800 focus:border-amber-400 focus:ring-2 focus:ring-amber-100 outline-none transition-colors"
                >
                  <option value="all">All Status</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            {/* CSV Actions */}
            <div className="flex items-center gap-2 border-t border-stone-100 px-6 py-3">
              <button
                type="button"
                onClick={() => exportToCSV(
                  filtered.map((p) => ({
                    name: p.name, slug: p.slug, collection: p.collection ?? '', material: p.material ?? '',
                    color: p.color ?? '', price: p.price, compare_at_price: p.compare_at_price ?? '',
                    sku: p.sku ?? '', stock_status: p.stock_status, is_published: p.is_published, featured: p.featured,
                  })),
                  'items',
                  [
                    { key: 'name', label: 'Name' }, { key: 'slug', label: 'Slug' }, { key: 'collection', label: 'Collection' },
                    { key: 'material', label: 'Material' }, { key: 'color', label: 'Color' }, { key: 'price', label: 'Price' },
                    { key: 'compare_at_price', label: 'Old Price' }, { key: 'sku', label: 'SKU' },
                    { key: 'stock_status', label: 'Stock Status' }, { key: 'is_published', label: 'Published' }, { key: 'featured', label: 'Featured' },
                  ],
                )}
                className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-50 transition-colors"
              >
                Export CSV
              </button>
              <button
                type="button"
                onClick={() => { setShowFilters(false); fileInputRef.current?.click() }}
                className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-50 transition-colors"
              >
                Import CSV
              </button>
              <button
                type="button"
                onClick={() => downloadTemplate(
                  ['name', 'slug', 'collection', 'material', 'color', 'price', 'compare_at_price', 'sku', 'stock_status', 'is_published'],
                  'items',
                )}
                className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-50 transition-colors"
              >
                Template
              </button>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-stone-100 px-6 py-4">
              <button
                onClick={resetFilters}
                className="text-xs font-medium text-stone-500 hover:text-stone-700 transition-colors"
              >
                Reset All
              </button>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowFilters(false)}
                  className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-medium text-stone-600 hover:bg-stone-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={applyFilters}
                  className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 transition-colors shadow-sm"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══ Storage Browser Modal ═══ */}
      {showStorageBrowser && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setShowStorageBrowser(false)}
        >
          <div
            className="relative w-full max-w-2xl rounded-2xl border border-stone-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-stone-900">Storage Browser</h2>
                  <p className="text-xs text-stone-400">Select images from items-images bucket</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowStorageBrowser(false)}
                className="rounded-full p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 transition-colors"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Search */}
            <div className="px-6 pt-4">
              <div className="relative">
                <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                </svg>
                <input
                  type="text"
                  value={storageSearch}
                  onChange={(e) => setStorageSearch(e.target.value)}
                  placeholder="Search images..."
                  className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-9 pr-4 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Content */}
            <div className="max-h-[60vh] overflow-y-auto px-6 py-4">
              {storageFiles.length === 0 ? (
                <p className="text-center text-sm text-stone-400 py-12">No images found in storage.</p>
              ) : (
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                  {storageFiles
                    .filter((f) => !storageSearch.trim() || f.name.toLowerCase().includes(storageSearch.toLowerCase()))
                    .map((file) => {
                      const alreadyAdded = imagesText.split('\n').some((line) => line.trim() === file.url)
                      return (
                        <button
                          key={file.url}
                          type="button"
                          onClick={() => !alreadyAdded && addStorageImage(file.url)}
                          className={`group relative rounded-xl border-2 overflow-hidden transition-all ${
                            alreadyAdded
                              ? 'border-green-300 bg-green-50 opacity-60 cursor-default'
                              : 'border-stone-200 hover:border-amber-400 cursor-pointer'
                          }`}
                        >
                          <div className="aspect-square bg-stone-100 flex items-center justify-center">
                            <img
                              src={file.url}
                              alt={file.name}
                              className="w-full h-full object-cover"
                              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                            />
                          </div>
                          <p className="truncate px-1.5 py-1 text-[10px] text-stone-500">{file.name}</p>
                          {alreadyAdded && (
                            <div className="absolute inset-0 flex items-center justify-center bg-green-50/80">
                              <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                              </svg>
                            </div>
                          )}
                          {!alreadyAdded && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
                              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                              </svg>
                            </div>
                          )}
                        </button>
                      )
                    })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex justify-end border-t border-stone-100 px-6 py-3">
              <button
                type="button"
                onClick={() => setShowStorageBrowser(false)}
                className="rounded-xl bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-700 transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      <LampPhotoStudioModal
        isOpen={showAiStudio}
        productName={aiStudioTarget?.name ?? form.name}
        productSlug={aiStudioTarget?.slug ?? form.slug}
        onClose={() => {
          setShowAiStudio(false)
          setAiStudioTarget(null)
        }}
        onApplyUrls={handleApplyAiStudioUrls}
      />
    </div>
  )
}
