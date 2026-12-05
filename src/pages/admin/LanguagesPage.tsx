import { useState, useEffect, useRef } from 'react'
import { getLanguages, createLanguage, updateLanguage, deleteLanguage } from '../../services/languages.service'
import { bulkTranslateForLanguage, type BulkTranslateProgress } from '../../services/translation.service'
import { useLanguageStore } from '../../stores/useLanguageStore'
import { useUIStore } from '../../stores/useUIStore'
import type { Language, LanguageCreate } from '../../types/Language.types'

const emptyForm: LanguageCreate = {
  code: '',
  api_code: '',
  label: '',
  flag: '',
  locale: '',
  is_default: false,
  is_active: true,
  sort_order: 0,
}

export function LanguagesPage() {
  const showToast = useUIStore((s) => s.showToast)
  const setStoreLanguages = useLanguageStore((s) => s.setLanguages)

  const [languages, setLanguages] = useState<Language[]>([])
  const [loading, setLoading] = useState(true)

  // Form modal
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Language | null>(null)
  const [form, setForm] = useState<LanguageCreate>(emptyForm)
  const [saving, setSaving] = useState(false)

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<Language | null>(null)

  // Bulk translate modal
  const [bulkLang, setBulkLang] = useState<Language | null>(null)
  const [bulkProgress, setBulkProgress] = useState<BulkTranslateProgress | null>(null)
  const [bulkRunning, setBulkRunning] = useState(false)
  const abortRef = useRef({ current: false })

  async function fetchAll() {
    try {
      const data = await getLanguages()
      setLanguages(data)
      setStoreLanguages(data.filter((l) => l.is_active))
    } catch {
      showToast('Failed to load languages', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAll() }, [])

  function openCreate() {
    setEditing(null)
    setForm({ ...emptyForm, sort_order: languages.length })
    setShowForm(true)
  }

  function openEdit(lang: Language) {
    setEditing(lang)
    setForm({
      code: lang.code,
      api_code: lang.api_code,
      label: lang.label,
      flag: lang.flag,
      locale: lang.locale,
      is_default: lang.is_default,
      is_active: lang.is_active,
      sort_order: lang.sort_order,
    })
    setShowForm(true)
  }

  async function handleSave() {
    if (!form.code.trim() || !form.label.trim()) return
    setSaving(true)
    try {
      const isNew = !editing
      if (editing) {
        await updateLanguage(editing.id, form)
        showToast('Language updated', 'success')
      } else {
        await createLanguage(form)
        showToast('Language created', 'success')
      }
      setShowForm(false)
      await fetchAll()

      // If creating a new active language, offer bulk translation
      if (isNew && form.is_active) {
        const created = (await getLanguages()).find((l) => l.code === form.code)
        if (created) setBulkLang(created)
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save language', 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    try {
      await deleteLanguage(deleteTarget.id)
      showToast('Language deleted', 'success')
      setDeleteTarget(null)
      await fetchAll()
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete language', 'error')
    }
  }

  async function handleMove(lang: Language, direction: 'up' | 'down') {
    const idx = languages.findIndex((l) => l.id === lang.id)
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1
    if (swapIdx < 0 || swapIdx >= languages.length) return
    const other = languages[swapIdx]
    await Promise.all([
      updateLanguage(lang.id, { sort_order: other.sort_order }),
      updateLanguage(other.id, { sort_order: lang.sort_order }),
    ])
    await fetchAll()
  }

  async function handleBulkTranslate() {
    if (!bulkLang) return
    setBulkRunning(true)
    abortRef.current = { current: false }
    setBulkProgress({ total: 0, completed: 0, currentLabel: 'Preparing…' })
    try {
      const result = await bulkTranslateForLanguage(
        bulkLang.code,
        (p) => setBulkProgress({ ...p }),
        abortRef.current,
      )
      showToast(`Translated ${result.translated} items${result.failed > 0 ? `, ${result.failed} failed` : ''}`, 'success')
    } catch {
      showToast('Bulk translation failed', 'error')
    } finally {
      setBulkRunning(false)
      setBulkLang(null)
      setBulkProgress(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">Languages</h1>
          <p className="mt-1 text-sm text-stone-500">Manage supported languages for the website and admin translations.</p>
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

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-stone-100 bg-stone-50/80 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              <th className="px-5 py-3 w-10">Order</th>
              <th className="px-5 py-3">Language</th>
              <th className="px-5 py-3">Code</th>
              <th className="px-5 py-3">API Code</th>
              <th className="px-5 py-3">Locale</th>
              <th className="px-5 py-3 text-center">Active</th>
              <th className="px-5 py-3 text-center">Default</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {languages.map((lang, idx) => (
              <tr key={lang.id} className="hover:bg-amber-50/30 transition-colors">
                <td className="px-5 py-3">
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleMove(lang, 'up')}
                      disabled={idx === 0}
                      className="text-stone-400 hover:text-stone-700 disabled:opacity-20"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 15.75 7.5-7.5 7.5 7.5" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleMove(lang, 'down')}
                      disabled={idx === languages.length - 1}
                      className="text-stone-400 hover:text-stone-700 disabled:opacity-20"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                      </svg>
                    </button>
                  </div>
                </td>
                <td className="px-5 py-3 font-medium text-stone-800">
                  <span className="mr-2">{lang.flag}</span>{lang.label}
                </td>
                <td className="px-5 py-3 font-mono text-stone-600">{lang.code}</td>
                <td className="px-5 py-3 font-mono text-stone-500">{lang.api_code}</td>
                <td className="px-5 py-3 font-mono text-stone-500">{lang.locale}</td>
                <td className="px-5 py-3 text-center">
                  {lang.is_active ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Active
                    </span>
                  ) : (
                    <span className="text-stone-400">Inactive</span>
                  )}
                </td>
                <td className="px-5 py-3 text-center">
                  {lang.is_default && (
                    <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">Default</span>
                  )}
                </td>
                <td className="px-5 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => openEdit(lang)}
                      className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 transition-colors"
                      title="Edit"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125" />
                      </svg>
                    </button>
                    {!lang.is_default && (
                      <button
                        onClick={() => setDeleteTarget(lang)}
                        className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                        title="Delete"
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                        </svg>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-xs text-stone-400">
        Static UI translations (locale files) are managed in code. Adding a language here enables it for dynamic content (products, collections, blog, pages).
      </p>

      {/* ── Create/Edit Modal ── */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
              <h2 className="text-lg font-bold text-stone-800">{editing ? 'Edit Language' : 'Add Language'}</h2>
              <button onClick={() => setShowForm(false)} className="rounded-lg p-1 hover:bg-stone-100">
                <svg className="h-5 w-5 text-stone-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="space-y-4 px-6 py-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Code *</label>
                  <input
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                    disabled={!!editing}
                    placeholder="FR"
                    maxLength={5}
                    className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm font-mono focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none disabled:bg-stone-50 disabled:text-stone-400"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">API Code *</label>
                  <input
                    value={form.api_code}
                    onChange={(e) => setForm({ ...form, api_code: e.target.value.toLowerCase() })}
                    placeholder="fr"
                    maxLength={5}
                    className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm font-mono focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Label *</label>
                  <input
                    value={form.label}
                    onChange={(e) => setForm({ ...form, label: e.target.value })}
                    placeholder="Français"
                    className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Flag emoji *</label>
                  <input
                    value={form.flag}
                    onChange={(e) => setForm({ ...form, flag: e.target.value })}
                    placeholder="🇫🇷"
                    className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Locale (Intl) *</label>
                <input
                  value={form.locale}
                  onChange={(e) => setForm({ ...form, locale: e.target.value })}
                  placeholder="fr-FR"
                  className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm font-mono focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                />
              </div>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-sm text-stone-700">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    className="rounded border-stone-300 text-amber-600 focus:ring-amber-500"
                  />
                  Active
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-stone-100 px-6 py-4">
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !form.code.trim() || !form.label.trim() || !form.api_code.trim() || !form.locale.trim() || !form.flag.trim()}
                className="rounded-lg bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50 transition-colors"
              >
                {saving ? 'Saving…' : editing ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation ── */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-stone-800 mb-2">Delete Language</h3>
            <p className="text-sm text-stone-600 mb-6">
              Are you sure you want to delete <strong>{deleteTarget.flag} {deleteTarget.label}</strong>? This will not remove existing translations from products or pages.
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeleteTarget(null)} className="rounded-lg px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-100">Cancel</button>
              <button onClick={handleDelete} className="rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Bulk Translate Prompt ── */}
      {bulkLang && !bulkRunning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-stone-800 mb-2">Translate Existing Content</h3>
            <p className="text-sm text-stone-600 mb-6">
              Would you like to auto-translate all existing products, collections, blog posts, and pages to <strong>{bulkLang.flag} {bulkLang.label}</strong>?
              This may take several minutes.
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setBulkLang(null)} className="rounded-lg px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-100">Skip</button>
              <button onClick={handleBulkTranslate} className="rounded-lg bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-700">
                Translate All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Bulk Translate Progress ── */}
      {bulkRunning && bulkProgress && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-stone-800 mb-4">Translating…</h3>
            <div className="mb-3">
              <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-amber-500 transition-all duration-300"
                  style={{ width: bulkProgress.total > 0 ? `${(bulkProgress.completed / bulkProgress.total) * 100}%` : '0%' }}
                />
              </div>
            </div>
            <p className="text-sm text-stone-600 mb-1">
              {bulkProgress.completed} / {bulkProgress.total} items
            </p>
            <p className="text-xs text-stone-400 truncate">{bulkProgress.currentLabel}</p>
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => { abortRef.current.current = true }}
                className="rounded-lg px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
