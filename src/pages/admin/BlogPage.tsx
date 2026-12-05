import { useState, useEffect, useRef } from 'react'
import { useUIStore } from '../../stores/useUIStore'
import {
  getBlogPosts,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
  uploadBlogImage,
} from '../../services/blog.service'
import type { BlogPost, BlogTranslations } from '../../types/Blog.types'
import { RichTextEditor } from '../../components/admin/RichTextEditor'
import { translateBlogPostAll } from '../../services/translation.service'
import { useLanguageStore } from '../../stores/useLanguageStore'

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

type FormTab = 'general' | 'translations'

const emptyForm = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  image: null as string | null,
  is_published: false,
  published_at: null as string | null,
}

export const BlogPage = () => {
  const showToast = useUIStore((s) => s.showToast)
  const translatableLanguages = useLanguageStore((s) => s.translatableLanguages)
  const TRANSLATABLE_LANGS = translatableLanguages.map((l) => l.code)
  const LANG_LABELS: Record<string, string> = Object.fromEntries(translatableLanguages.map((l) => [l.code, l.label]))

  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  // Modal
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<BlogPost | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [formTab, setFormTab] = useState<FormTab>('general')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  // Translations
  const [transData, setTransData] = useState<BlogTranslations>({})
  const [transLang, setTransLang] = useState<string>(TRANSLATABLE_LANGS[0])
  const [autoTranslate, setAutoTranslate] = useState(true)
  const [translating, setTranslating] = useState(false)

  // Delete confirmation
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  useEffect(() => {
    loadPosts()
  }, [])

  async function loadPosts() {
    try {
      const data = await getBlogPosts()
      setPosts(data)
    } catch {
      showToast('Failed to load blog posts', 'error')
    } finally {
      setLoading(false)
    }
  }

  function openCreate() {
    setEditing(null)
    setForm(emptyForm)
    setTransData({})
    setFormTab('general')
    setShowForm(true)
  }

  function openEdit(post: BlogPost) {
    setEditing(post)
    setForm({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      image: post.image,
      is_published: post.is_published,
      published_at: post.published_at,
    })
    setTransData(post.translations ?? {})
    setFormTab('general')
    setShowForm(true)
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadBlogImage(file)
      setForm((f) => ({ ...f, image: url }))
    } catch {
      showToast('Image upload failed', 'error')
    } finally {
      setUploading(false)
    }
  }

  async function handleAutoTranslate() {
    if (!form.title.trim()) return
    setTranslating(true)
    try {
      const result = await translateBlogPostAll({
        title: form.title,
        excerpt: form.excerpt,
        content: form.content,
      })
      setTransData(result)
      showToast(`Translated to ${Object.keys(result).length} languages`, 'success')
    } catch {
      showToast('Translation failed — please try again', 'error')
    } finally {
      setTranslating(false)
    }
  }

  async function handleSave() {
    if (!form.title.trim()) {
      showToast('Title is required', 'error')
      return
    }
    setSaving(true)
    try {
      const slug = form.slug.trim() || slugify(form.title)

      // Auto-translate if enabled and no translations exist yet
      let translations = transData
      if (autoTranslate && Object.keys(translations).length === 0 && form.title.trim()) {
        try {
          translations = await translateBlogPostAll({
            title: form.title,
            excerpt: form.excerpt,
            content: form.content,
          })
          setTransData(translations)
        } catch {
          // Continue saving without translations
        }
      }

      const payload = {
        ...form,
        slug,
        translations,
        published_at: form.is_published && !form.published_at
          ? new Date().toISOString()
          : form.published_at,
      }
      if (editing) {
        await updateBlogPost(editing.id, payload)
        showToast('Post updated', 'success')
      } else {
        await createBlogPost(payload)
        showToast('Post created', 'success')
      }
      setShowForm(false)
      await loadPosts()
    } catch {
      showToast('Failed to save post', 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteBlogPost(id)
      setPosts((prev) => prev.filter((p) => p.id !== id))
      showToast('Post deleted', 'success')
    } catch {
      showToast('Failed to delete post', 'error')
    }
    setConfirmDeleteId(null)
  }

  const filtered = posts.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase()),
  )

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-stone-800 flex items-center gap-2.5">
            <svg className="h-6 w-6 sm:h-7 sm:w-7 text-amber-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 0 1-2.25 2.25M16.5 7.5V18a2.25 2.25 0 0 0 2.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 0 0 2.25 2.25h13.5M6 7.5h3v3H6v-3Z" />
            </svg>
            Blog
          </h1>
          <p className="text-sm text-stone-500 mt-1">Manage news and articles for the landing page</p>
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <div className="relative flex-1 min-w-0 sm:w-64">
            <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
            </svg>
            <input
              type="text"
              placeholder="Search posts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-10 pr-4 text-sm text-stone-700 placeholder:text-stone-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="flex items-center justify-center rounded-xl bg-amber-600 p-2.5 text-white shadow-sm transition-colors hover:bg-amber-700"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
        </div>
      )}

      {/* Empty state */}
      {!loading && posts.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-stone-200 py-16 text-center">
          <svg className="mx-auto h-12 w-12 text-stone-300" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 0 1-2.25 2.25M16.5 7.5V18a2.25 2.25 0 0 0 2.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 0 0 2.25 2.25h13.5M6 7.5h3v3H6v-3Z" />
          </svg>
          <p className="mt-4 text-sm font-medium text-stone-500">No blog posts yet</p>
          <p className="mt-1 text-xs text-stone-400">Create your first post to get started</p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-6 inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Create Post
          </button>
        </div>
      )}

      {/* Posts list */}
      {!loading && filtered.length > 0 && (
        <div className="grid gap-4">
          {filtered.map((post) => (
            <div
              key={post.id}
              className="group relative flex flex-col sm:flex-row gap-3 sm:gap-5 rounded-2xl border border-stone-200 bg-white p-3.5 sm:p-5 transition-all hover:border-amber-200 hover:shadow-md"
            >
              {/* Image thumbnail */}
              <div className="h-36 sm:h-24 w-full sm:w-24 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                {post.image ? (
                  <img src={post.image} alt={post.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <svg className="h-8 w-8 text-stone-300" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
                    </svg>
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5 mb-1">
                    <h3 className="text-sm sm:text-base font-semibold text-stone-800 truncate">{post.title}</h3>
                    <span
                      className={`shrink-0 rounded-full px-2 sm:px-2.5 py-0.5 text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider ${
                        post.is_published
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-stone-100 text-stone-500'
                      }`}
                    >
                      {post.is_published ? 'Published' : 'Draft'}
                    </span>
                    {post.translations && Object.keys(post.translations).length > 0 && (
                      <span className="shrink-0 rounded-full bg-blue-50 px-2 py-0.5 text-[9px] sm:text-[10px] font-medium text-blue-600">
                        {Object.keys(post.translations).length} lang
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-stone-500 line-clamp-2">{post.excerpt || post.content.replace(/<[^>]+>/g, '').slice(0, 120)}</p>
                </div>
                <div className="mt-2 flex items-center justify-between sm:justify-start gap-4 text-[11px] sm:text-xs text-stone-400">
                  <div className="flex items-center gap-2 sm:gap-4">
                    <span>{formatDate(post.published_at)}</span>
                    <span className="hidden sm:inline text-stone-300">|</span>
                    <span className="hidden sm:inline">{post.slug}</span>
                  </div>
                  {/* Mobile actions */}
                  <div className="flex sm:hidden items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(post)}
                      className="rounded-lg p-1.5 text-stone-400 hover:bg-amber-50 hover:text-amber-600 transition-colors"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(post.id)}
                      className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              {/* Desktop Actions */}
              <div className="hidden sm:flex shrink-0 items-start gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(post)}
                  className="rounded-lg p-2 text-stone-400 transition-colors hover:bg-amber-50 hover:text-amber-600"
                  title="Edit"
                >
                  <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                  </svg>
                </button>
                {confirmDeleteId === post.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleDelete(post.id)}
                      className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="rounded-lg px-3 py-1.5 text-xs font-medium text-stone-500 hover:bg-stone-100"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(post.id)}
                    className="rounded-lg p-2 text-stone-400 transition-colors hover:bg-red-50 hover:text-red-500"
                    title="Delete"
                  >
                    <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Create/Edit Modal ─────────────────────────────────────── */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm sm:p-4">
          <div className="relative flex max-h-[95vh] sm:max-h-[90vh] w-full sm:max-w-5xl flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl bg-white shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100">
                  <svg className="h-5 w-5 text-amber-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                  </svg>
                </div>
                <h2 className="text-lg font-bold text-stone-800">
                  {editing ? 'Edit Post' : 'New Post'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-stone-400 hover:bg-stone-100 hover:text-stone-600"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-stone-100 px-6">
              {([['general', 'Content'], ['translations', 'Translations']] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFormTab(key)}
                  className={`relative px-4 py-3 text-sm font-medium transition-colors ${
                    formTab === key
                      ? 'text-amber-600'
                      : 'text-stone-400 hover:text-stone-600'
                  }`}
                >
                  {label}
                  {key === 'translations' && Object.keys(transData).length > 0 && (
                    <span className="ml-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-green-100 px-1 text-[10px] font-semibold text-green-700">
                      {Object.keys(transData).length}
                    </span>
                  )}
                  {formTab === key && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500" />
                  )}
                </button>
              ))}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">

              {/* ─── General Tab ─── */}
              {formTab === 'general' && (
                <>
                  {/* Title + Slug */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">Title *</label>
                      <input
                        type="text"
                        value={form.title}
                        onChange={(e) => {
                          const title = e.target.value
                          setForm((f) => ({
                            ...f,
                            title,
                            slug: !editing ? slugify(title) : f.slug,
                          }))
                        }}
                        className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm text-stone-800 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                        placeholder="Post title"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">Slug</label>
                      <input
                        type="text"
                        value={form.slug}
                        onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                        className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm text-stone-600 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                        placeholder="auto-generated-slug"
                      />
                    </div>
                  </div>

                  {/* Excerpt */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">Excerpt</label>
                    <input
                      type="text"
                      value={form.excerpt}
                      onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
                      className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm text-stone-800 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                      placeholder="Short summary shown in the carousel card"
                    />
                  </div>

                  {/* Content — Rich Text Editor */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">Content</label>
                    <RichTextEditor
                      content={form.content}
                      onChange={(html) => setForm((f) => ({ ...f, content: html }))}
                    />
                  </div>

                  {/* Image upload */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">Cover Image</label>
                    <div className="flex items-start gap-4">
                      {form.image ? (
                        <div className="relative h-28 w-40 shrink-0 overflow-hidden rounded-xl border border-stone-200">
                          <img src={form.image} alt="Cover" className="h-full w-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setForm((f) => ({ ...f, image: null }))}
                            className="absolute right-1.5 top-1.5 rounded-full bg-black/50 p-1 text-white hover:bg-black/70"
                          >
                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => fileRef.current?.click()}
                          disabled={uploading}
                          className="flex h-28 w-40 shrink-0 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-stone-200 text-stone-400 transition-colors hover:border-amber-400 hover:text-amber-500"
                        >
                          {uploading ? (
                            <div className="h-5 w-5 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
                          ) : (
                            <>
                              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
                              </svg>
                              <span className="text-xs font-medium">Upload</span>
                            </>
                          )}
                        </button>
                      )}
                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageUpload}
                      />
                    </div>
                  </div>

                  {/* Published toggle */}
                  <div className="flex items-center justify-between rounded-xl border border-stone-200 px-4 py-3.5">
                    <div>
                      <p className="text-sm font-medium text-stone-700">Publish</p>
                      <p className="text-xs text-stone-400">Make this post visible on the landing page</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, is_published: !f.is_published }))}
                      className={`relative h-6 w-11 rounded-full transition-colors ${form.is_published ? 'bg-amber-500' : 'bg-stone-300'}`}
                    >
                      <span
                        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${form.is_published ? 'translate-x-5' : ''}`}
                      />
                    </button>
                  </div>
                </>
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
                    disabled={translating || !form.title.trim()}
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
                        const hasData = transData[lang] && transData[lang].title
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

                    {/* Title */}
                    <div>
                      <label className="block text-xs font-medium text-stone-500 mb-1">Title</label>
                      <input
                        type="text"
                        value={transData[transLang]?.title ?? ''}
                        onChange={(e) => setTransData({
                          ...transData,
                          [transLang]: { ...transData[transLang], title: e.target.value },
                        })}
                        className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 outline-none"
                        placeholder={`${form.title} (${transLang})`}
                      />
                      <p className="text-[10px] text-stone-400 mt-0.5">Original: {form.title}</p>
                    </div>

                    {/* Excerpt */}
                    <div>
                      <label className="block text-xs font-medium text-stone-500 mb-1">Excerpt</label>
                      <textarea
                        value={transData[transLang]?.excerpt ?? ''}
                        onChange={(e) => setTransData({
                          ...transData,
                          [transLang]: { ...transData[transLang], excerpt: e.target.value },
                        })}
                        rows={2}
                        className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 outline-none resize-none"
                        placeholder={`Excerpt in ${LANG_LABELS[transLang]}...`}
                      />
                      {form.excerpt && (
                        <p className="text-[10px] text-stone-400 mt-0.5">Original: {form.excerpt.slice(0, 80)}{form.excerpt.length > 80 ? '…' : ''}</p>
                      )}
                    </div>

                    {/* Content */}
                    <div>
                      <label className="block text-xs font-medium text-stone-500 mb-1">Content</label>
                      <textarea
                        value={transData[transLang]?.content ?? ''}
                        onChange={(e) => setTransData({
                          ...transData,
                          [transLang]: { ...transData[transLang], content: e.target.value },
                        })}
                        rows={8}
                        className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 outline-none resize-none"
                        placeholder={`Full content in ${LANG_LABELS[transLang]}...`}
                      />
                      <p className="text-[10px] text-stone-400 mt-0.5">
                        Original: {form.content.replace(/<[^>]+>/g, '').slice(0, 100)}{form.content.length > 100 ? '…' : ''}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-stone-100 px-6 py-4">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-stone-200 px-5 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || !form.title.trim()}
                className="flex items-center gap-2 rounded-xl bg-amber-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-amber-700 disabled:opacity-50"
              >
                {saving && <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}
                {editing ? 'Update Post' : 'Create Post'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
