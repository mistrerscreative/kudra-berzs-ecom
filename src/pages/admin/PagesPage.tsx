import { useState, useEffect } from 'react'
import { getPages, createPage, updatePage, deletePage } from '../../services/pages.service'
import { translatePageSections, translatePageAllLangs } from '../../services/translation.service'
import { useLanguageStore } from '../../stores/useLanguageStore'
import { useUIStore } from '../../stores/useUIStore'
import type { PageRecord, PageSection, PageTranslations } from '../../types/Page.types'

type FormTab = 'general' | 'sections' | 'translations'

export function PagesPage() {
  const showToast = useUIStore((s) => s.showToast)
  const translatableLanguages = useLanguageStore((s) => s.translatableLanguages)

  const [pages, setPages] = useState<PageRecord[]>([])
  const [loading, setLoading] = useState(true)

  // Edit modal
  const [editingPage, setEditingPage] = useState<PageRecord | null>(null)
  const [sections, setSections] = useState<PageSection[]>([])
  const [translations, setTranslations] = useState<PageTranslations>({})
  const [isPublished, setIsPublished] = useState(true)
  const [pageTitle, setPageTitle] = useState('')
  const [pageSlug, setPageSlug] = useState('')
  const [pageRoute, setPageRoute] = useState('')
  const [formTab, setFormTab] = useState<FormTab>('general')
  const [saving, setSaving] = useState(false)

  // Create modal
  const [showCreate, setShowCreate] = useState(false)
  const [createTitle, setCreateTitle] = useState('')
  const [createSlug, setCreateSlug] = useState('')
  const [createRoute, setCreateRoute] = useState('')
  const [creating, setCreating] = useState(false)

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<PageRecord | null>(null)

  // Translation tab
  const [transLang, setTransLang] = useState<string>(translatableLanguages[0]?.code ?? 'DE')
  const [autoTranslate, setAutoTranslate] = useState(true)
  const [translating, setTranslating] = useState(false)

  // Expanded sections in sections tab
  const [expandedSection, setExpandedSection] = useState<string | null>(null)

  async function fetchAll() {
    try {
      const data = await getPages()
      setPages(data)
    } catch {
      showToast('Failed to load pages', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAll() }, [])

  function slugify(text: string): string {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  }

  function openEdit(page: PageRecord) {
    setEditingPage(page)
    setSections(JSON.parse(JSON.stringify(page.sections)))
    setTranslations(JSON.parse(JSON.stringify(page.translations || {})))
    setIsPublished(page.is_published)
    setPageTitle(page.title)
    setPageSlug(page.slug)
    setPageRoute(page.route)
    setFormTab('general')
    setExpandedSection(null)
  }

  function closeModal() {
    setEditingPage(null)
  }

  function openCreate() {
    setCreateTitle('')
    setCreateSlug('')
    setCreateRoute('')
    setShowCreate(true)
  }

  async function handleCreate() {
    if (!createTitle.trim() || !createSlug.trim() || !createRoute.trim()) return
    setCreating(true)
    try {
      await createPage({
        title: createTitle.trim(),
        slug: createSlug.trim(),
        route: createRoute.trim(),
        sections: [],
        translations: {},
        is_published: false,
        sort_order: pages.length,
      })
      showToast('Page created', 'success')
      setShowCreate(false)
      await fetchAll()
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create page', 'error')
    } finally {
      setCreating(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    try {
      await deletePage(deleteTarget.id)
      showToast('Page deleted', 'success')
      setDeleteTarget(null)
      if (editingPage?.id === deleteTarget.id) closeModal()
      await fetchAll()
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete page', 'error')
    }
  }

  async function handleSave() {
    if (!editingPage) return
    setSaving(true)
    try {
      // Auto-translate on first save if enabled and no translations exist
      let finalTranslations = translations
      if (autoTranslate && Object.keys(finalTranslations).length === 0 && sections.length > 0) {
        try {
          finalTranslations = await translatePageAllLangs(sections)
        } catch {
          // Continue without translations if auto-translate fails
        }
      }

      await updatePage(editingPage.id, {
        title: pageTitle.trim() || editingPage.title,
        slug: pageSlug.trim() || editingPage.slug,
        route: pageRoute.trim() || editingPage.route,
        sections,
        translations: finalTranslations,
        is_published: isPublished,
      })
      showToast('Page updated', 'success')
      closeModal()
      await fetchAll()
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save page', 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleAutoTranslate() {
    setTranslating(true)
    try {
      const result = await translatePageAllLangs(sections)
      setTranslations(result)
      showToast('All languages translated', 'success')
    } catch {
      showToast('Translation failed', 'error')
    } finally {
      setTranslating(false)
    }
  }

  async function handleTranslateOne(langCode: string) {
    setTranslating(true)
    try {
      const result = await translatePageSections(sections, langCode)
      setTranslations((prev) => ({ ...prev, [langCode]: result }))
      showToast(`Translated to ${langCode}`, 'success')
    } catch {
      showToast('Translation failed', 'error')
    } finally {
      setTranslating(false)
    }
  }

  // Section helpers
  function moveSection(idx: number, direction: 'up' | 'down') {
    const arr = [...sections]
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1
    if (swapIdx < 0 || swapIdx >= arr.length) return
    ;[arr[idx], arr[swapIdx]] = [arr[swapIdx], arr[idx]]
    arr.forEach((s, i) => { s.sort_order = i })
    setSections(arr)
  }

  function toggleVisibility(idx: number) {
    const arr = [...sections]
    arr[idx] = { ...arr[idx], visible: !arr[idx].visible }
    setSections(arr)
  }

  function updateField(sectionIdx: number, fieldKey: string, value: unknown) {
    const arr = JSON.parse(JSON.stringify(sections)) as PageSection[]
    arr[sectionIdx].fields[fieldKey] = value
    setSections(arr)
  }

  function updateTransField(lang: string, sectionKey: string, fieldKey: string, value: unknown) {
    setTranslations((prev) => {
      const copy = JSON.parse(JSON.stringify(prev)) as PageTranslations
      if (!copy[lang]) copy[lang] = {}
      if (!copy[lang][sectionKey]) copy[lang][sectionKey] = {}
      copy[lang][sectionKey][fieldKey] = value
      return copy
    })
  }

  const transCount = Object.keys(translations).length

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">Pages</h1>
          <p className="mt-1 text-sm text-stone-500">Manage content, sections, and translations for public pages.</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center justify-center rounded-xl bg-amber-600 p-2.5 text-white shadow-sm hover:bg-amber-700 transition-colors"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
        </button>
      </div>

      {/* Page list */}
      {pages.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center">
          <p className="text-stone-500">No pages found. Run the seed script to populate pages from locale files.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {pages.map((page) => (
            <button
              key={page.id}
              onClick={() => openEdit(page)}
              className="group rounded-2xl border border-stone-200 bg-white p-5 text-left shadow-sm hover:border-amber-300 hover:shadow-md transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${page.is_published ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-500'}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${page.is_published ? 'bg-emerald-500' : 'bg-stone-400'}`} />
                  {page.is_published ? 'Published' : 'Draft'}
                </span>
                <span className="text-[10px] font-mono text-stone-400">{page.route}</span>
              </div>
              <h3 className="text-base font-semibold text-stone-800 group-hover:text-amber-700 transition-colors">{page.title}</h3>
              <div className="mt-2 flex items-center gap-3 text-xs text-stone-400">
                <span>{page.sections.length} sections</span>
                <span>{Object.keys(page.translations || {}).length} translations</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* ── Edit Modal ── */}
      {editingPage && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 pt-12">
          <div className="w-full max-w-3xl rounded-2xl bg-white shadow-2xl">
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between rounded-t-2xl border-b border-stone-100 bg-white px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-stone-800">{editingPage.title}</h2>
                <p className="text-xs font-mono text-stone-400">{editingPage.route}</p>
              </div>
              <button onClick={closeModal} className="rounded-lg p-1.5 hover:bg-stone-100">
                <svg className="h-5 w-5 text-stone-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Tabs */}
            <div className="border-b border-stone-100 px-6">
              <div className="flex gap-6">
                {([['general', 'General'], ['sections', 'Sections'], ['translations', `Translations${transCount > 0 ? ` (${transCount})` : ''}`]] as const).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setFormTab(key)}
                    className={`border-b-2 py-3 text-sm font-medium transition-colors ${formTab === key ? 'border-amber-500 text-amber-700' : 'border-transparent text-stone-500 hover:text-stone-700'}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Body */}
            <div className="max-h-[60vh] overflow-y-auto px-6 py-5">
              {/* General Tab */}
              {formTab === 'general' && (
                <div className="space-y-5">
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Title</label>
                    <input
                      value={pageTitle}
                      onChange={(e) => setPageTitle(e.target.value)}
                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Slug</label>
                      <input
                        value={pageSlug}
                        onChange={(e) => setPageSlug(e.target.value)}
                        className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm font-mono focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Route / Link</label>
                      <input
                        value={pageRoute}
                        onChange={(e) => setPageRoute(e.target.value)}
                        placeholder="/your-page-path"
                        className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm font-mono focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                      />
                      <p className="mt-1 text-[10px] text-stone-400">The URL path for this page (e.g. /about, /v2/faq)</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 text-sm text-stone-700">
                      <input
                        type="checkbox"
                        checked={isPublished}
                        onChange={(e) => setIsPublished(e.target.checked)}
                        className="rounded border-stone-300 text-amber-600 focus:ring-amber-500"
                      />
                      Published
                    </label>
                  </div>
                  <div className="rounded-lg bg-stone-50 p-4 text-xs text-stone-500">
                    <strong>{sections.length}</strong> sections · <strong>{sections.filter((s) => s.visible).length}</strong> visible · <strong>{transCount}</strong> language translations
                  </div>
                  {/* Delete */}
                  <div className="rounded-lg border border-red-100 bg-red-50/50 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-red-700">Delete Page</p>
                        <p className="text-xs text-red-500">Permanently remove this page and all its content.</p>
                      </div>
                      <button
                        onClick={() => setDeleteTarget(editingPage)}
                        className="rounded-lg px-4 py-2 text-sm font-semibold text-red-600 border border-red-200 hover:bg-red-100 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Sections Tab */}
              {formTab === 'sections' && (
                <div className="space-y-3">
                  {sections.map((section, idx) => (
                    <div key={section.key} className="rounded-xl border border-stone-200 overflow-hidden">
                      {/* Section header */}
                      <div className="flex items-center gap-3 bg-stone-50/80 px-4 py-3">
                        <div className="flex gap-0.5">
                          <button onClick={() => moveSection(idx, 'up')} disabled={idx === 0} className="text-stone-400 hover:text-stone-700 disabled:opacity-20 p-0.5">
                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 15.75 7.5-7.5 7.5 7.5" /></svg>
                          </button>
                          <button onClick={() => moveSection(idx, 'down')} disabled={idx === sections.length - 1} className="text-stone-400 hover:text-stone-700 disabled:opacity-20 p-0.5">
                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" /></svg>
                          </button>
                        </div>
                        <button
                          onClick={() => toggleVisibility(idx)}
                          className={`p-1 rounded ${section.visible ? 'text-emerald-600' : 'text-stone-300'}`}
                          title={section.visible ? 'Visible' : 'Hidden'}
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                            {section.visible ? (
                              <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                            ) : (
                              <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12c1.292 4.338 5.31 7.5 10.066 7.5.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                            )}
                            {section.visible && <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />}
                          </svg>
                        </button>
                        <button
                          onClick={() => setExpandedSection(expandedSection === section.key ? null : section.key)}
                          className="flex-1 text-left"
                        >
                          <span className="text-sm font-semibold text-stone-700">{section.label}</span>
                          <span className="ml-2 text-xs text-stone-400">({Object.keys(section.fields).length} fields)</span>
                        </button>
                        <svg className={`h-4 w-4 text-stone-400 transition-transform ${expandedSection === section.key ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                        </svg>
                      </div>

                      {/* Section fields (expanded) */}
                      {expandedSection === section.key && (
                        <div className="space-y-3 p-4">
                          {Object.entries(section.fields).map(([key, value]) => {
                            if (Array.isArray(value)) {
                              return (
                                <div key={key}>
                                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-stone-500">{key}</label>
                                  {(value as Record<string, unknown>[]).map((item, itemIdx) => (
                                    <div key={itemIdx} className="ml-3 mb-2 rounded-lg border border-stone-100 p-3 space-y-2">
                                      <span className="text-[10px] font-mono text-stone-400">#{itemIdx + 1}</span>
                                      {typeof item === 'object' && item !== null && Object.entries(item).map(([subKey, subVal]) => (
                                        <div key={subKey}>
                                          <label className="mb-0.5 block text-[10px] text-stone-400">{subKey}</label>
                                          {typeof subVal === 'string' && subVal.length > 80 ? (
                                            <textarea
                                              value={subVal}
                                              onChange={(e) => {
                                                const arr = JSON.parse(JSON.stringify(value)) as Record<string, unknown>[]
                                                arr[itemIdx][subKey] = e.target.value
                                                updateField(idx, key, arr)
                                              }}
                                              rows={3}
                                              className="w-full rounded border border-stone-200 px-2 py-1.5 text-sm focus:border-amber-500 outline-none resize-none"
                                            />
                                          ) : (
                                            <input
                                              value={String(subVal ?? '')}
                                              onChange={(e) => {
                                                const arr = JSON.parse(JSON.stringify(value)) as Record<string, unknown>[]
                                                arr[itemIdx][subKey] = e.target.value
                                                updateField(idx, key, arr)
                                              }}
                                              className="w-full rounded border border-stone-200 px-2 py-1.5 text-sm focus:border-amber-500 outline-none"
                                            />
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  ))}
                                </div>
                              )
                            }
                            if (typeof value === 'string') {
                              const isLong = value.length > 100
                              const isImage = /_(link|url|image|img|src|href)$/i.test(key) || key === 'image'
                              return (
                                <div key={key}>
                                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                                    {key} {isImage && <span className="text-amber-500">(image/link)</span>}
                                  </label>
                                  {isLong ? (
                                    <textarea
                                      value={value}
                                      onChange={(e) => updateField(idx, key, e.target.value)}
                                      rows={3}
                                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none resize-none"
                                    />
                                  ) : (
                                    <input
                                      value={value}
                                      onChange={(e) => updateField(idx, key, e.target.value)}
                                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                                    />
                                  )}
                                  {isImage && value && (
                                    <img src={value} alt="" className="mt-2 h-20 rounded border border-stone-200 object-cover" />
                                  )}
                                </div>
                              )
                            }
                            return null
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Translations Tab */}
              {formTab === 'translations' && (
                <div className="space-y-5">
                  {/* Auto translate */}
                  <div className="flex items-center justify-between rounded-xl border border-stone-200 p-4">
                    <div>
                      <p className="text-sm font-medium text-stone-700">Auto Translate</p>
                      <p className="text-xs text-stone-400">Automatically translate all text fields when saving</p>
                    </div>
                    <button
                      onClick={() => setAutoTranslate(!autoTranslate)}
                      className={`relative h-6 w-11 rounded-full transition-colors ${autoTranslate ? 'bg-amber-500' : 'bg-stone-300'}`}
                    >
                      <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${autoTranslate ? 'translate-x-5' : ''}`} />
                    </button>
                  </div>

                  {/* Translate all button */}
                  <button
                    onClick={handleAutoTranslate}
                    disabled={translating || sections.length === 0}
                    className="flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-white hover:bg-amber-600 disabled:opacity-50 transition-colors"
                  >
                    {translating ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        Translating all languages…
                      </>
                    ) : (
                      <>
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m10.5 21 5.25-11.25L21 21m-9-3h7.5M3 5.621a48.474 48.474 0 0 1 6-.371m0 0c1.12 0 2.233.038 3.334.114M9 5.25V3m3.334 2.364C11.176 10.658 7.69 15.08 3 17.502m9.334-12.138c.896.061 1.785.147 2.666.257m-4.589 8.495a18.023 18.023 0 0 1-3.827-5.802" />
                        </svg>
                        Translate All Languages Now
                      </>
                    )}
                  </button>

                  {/* Language tabs */}
                  <div className="flex flex-wrap gap-2">
                    {translatableLanguages.map((lang) => {
                      const hasTranslation = !!translations[lang.code] && Object.keys(translations[lang.code]).length > 0
                      return (
                        <button
                          key={lang.code}
                          onClick={() => setTransLang(lang.code)}
                          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                            transLang === lang.code
                              ? 'bg-amber-100 text-amber-800 ring-1 ring-amber-300'
                              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                          }`}
                        >
                          {hasTranslation && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
                          {lang.flag} {lang.code}
                        </button>
                      )
                    })}
                  </div>

                  {/* Translate single language button */}
                  <button
                    onClick={() => handleTranslateOne(transLang)}
                    disabled={translating}
                    className="text-xs text-amber-600 hover:text-amber-700 underline"
                  >
                    Translate only {transLang}
                  </button>

                  {/* Per-language fields */}
                  <div className="space-y-4">
                    {sections.filter((s) => s.visible).map((section) => (
                      <div key={section.key} className="rounded-lg border border-stone-100 p-4">
                        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-500">{section.label}</h4>
                        <div className="space-y-3">
                          {Object.entries(section.fields).map(([fieldKey, fieldValue]) => {
                            // Skip non-translatable
                            if (/_(link|url|image|img|src|href)$/i.test(fieldKey) || fieldKey === 'image') return null
                            if (typeof fieldValue !== 'string') return null

                            const transValue = (translations[transLang]?.[section.key]?.[fieldKey] as string) ?? ''
                            return (
                              <div key={fieldKey}>
                                <label className="mb-0.5 block text-[10px] text-stone-400">{fieldKey}</label>
                                <p className="text-[11px] text-stone-300 mb-1 truncate">Original: {String(fieldValue).slice(0, 80)}</p>
                                {String(fieldValue).length > 100 ? (
                                  <textarea
                                    value={transValue}
                                    onChange={(e) => updateTransField(transLang, section.key, fieldKey, e.target.value)}
                                    rows={3}
                                    placeholder={String(fieldValue).slice(0, 60) + '…'}
                                    className="w-full rounded border border-stone-200 px-2 py-1.5 text-sm focus:border-amber-500 outline-none resize-none"
                                  />
                                ) : (
                                  <input
                                    value={transValue}
                                    onChange={(e) => updateTransField(transLang, section.key, fieldKey, e.target.value)}
                                    placeholder={String(fieldValue)}
                                    className="w-full rounded border border-stone-200 px-2 py-1.5 text-sm focus:border-amber-500 outline-none"
                                  />
                                )}
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 flex justify-end gap-3 rounded-b-2xl border-t border-stone-100 bg-white px-6 py-4">
              <button onClick={closeModal} className="rounded-lg px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-100 transition-colors">
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="rounded-lg bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50 transition-colors"
              >
                {saving ? 'Saving…' : 'Update Page'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ── Create Page Modal ── */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
              <h2 className="text-lg font-bold text-stone-800">Add Page</h2>
              <button onClick={() => setShowCreate(false)} className="rounded-lg p-1 hover:bg-stone-100">
                <svg className="h-5 w-5 text-stone-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="space-y-4 px-6 py-5">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Title *</label>
                <input
                  value={createTitle}
                  onChange={(e) => {
                    setCreateTitle(e.target.value)
                    if (!createSlug || createSlug === slugify(createTitle)) {
                      setCreateSlug(slugify(e.target.value))
                    }
                  }}
                  placeholder="About Us"
                  className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Slug *</label>
                <input
                  value={createSlug}
                  onChange={(e) => setCreateSlug(e.target.value)}
                  placeholder="about-us"
                  className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm font-mono focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                />
                <p className="mt-1 text-[10px] text-stone-400">Unique identifier, auto-generated from title</p>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Route / Link *</label>
                <input
                  value={createRoute}
                  onChange={(e) => setCreateRoute(e.target.value)}
                  placeholder="/about-us"
                  className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm font-mono focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                />
                <p className="mt-1 text-[10px] text-stone-400">The URL path where this page will be available (e.g. /about, /v2/faq)</p>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-stone-100 px-6 py-4">
              <button
                onClick={() => setShowCreate(false)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={creating || !createTitle.trim() || !createSlug.trim() || !createRoute.trim()}
                className="rounded-lg bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50 transition-colors"
              >
                {creating ? 'Creating…' : 'Create Page'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation ── */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-stone-800 mb-2">Delete Page</h3>
            <p className="text-sm text-stone-600 mb-6">
              Are you sure you want to delete <strong>{deleteTarget.title}</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeleteTarget(null)} className="rounded-lg px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-100">Cancel</button>
              <button onClick={handleDelete} className="rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
