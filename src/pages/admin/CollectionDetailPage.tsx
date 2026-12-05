import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useDesignLibraryStore } from '../../stores/useDesignLibraryStore'
import { removeImageFromCollection } from '../../services/designLibrary.service'
import { formatDate } from '../../utils/formatters'
import { Badge } from '../../components/shared/Badge'
import type { CollectionStatus } from '../../types/DesignLibrary.types'

const STATUS_OPTIONS: { value: CollectionStatus; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'featured', label: 'Featured' },
  { value: 'archived', label: 'Archived' },
]

const STATUS_BADGE: Record<CollectionStatus, string> = {
  active: 'client',
  featured: 'lead',
  archived: 'inactive',
}

export function CollectionDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { currentCollection: col, isLoading, fetchCollectionById, updateCollection, deleteCollection } = useDesignLibraryStore()

  const [editName, setEditName] = useState('')
  const [editStory, setEditStory] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [lightboxImg, setLightboxImg] = useState<string | null>(null)

  useEffect(() => {
    if (id) fetchCollectionById(id)
  }, [id, fetchCollectionById])

  useEffect(() => {
    if (col) {
      setEditName(col.name)
      setEditStory(col.story ?? '')
    }
  }, [col])

  const handleSave = async () => {
    if (!col) return
    setSaving(true)
    try {
      await updateCollection(col.id, { name: editName.trim() || col.name, story: editStory.trim() || null })
    } finally {
      setSaving(false)
    }
  }

  const handleStatusChange = async (status: CollectionStatus) => {
    if (!col) return
    await updateCollection(col.id, { status })
  }

  const handleTogglePublic = async () => {
    if (!col) return
    await updateCollection(col.id, { is_public: !col.is_public })
  }

  const handleDeleteImage = async (imageId: string) => {
    if (!col || !id) return
    await removeImageFromCollection(imageId)
    fetchCollectionById(id)
  }

  const handleDelete = async () => {
    if (!col || !window.confirm(`Delete "${col.name}" and all its images? This cannot be undone.`)) return
    setDeleting(true)
    try {
      await deleteCollection(col.id)
      navigate('/admin/design-library')
    } finally {
      setDeleting(false)
    }
  }

  if (isLoading || !col) {
    return (
      <div className="flex items-center justify-center py-20">
        <svg className="h-7 w-7 animate-spin text-amber-600" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    )
  }

  const images = col.images ?? []

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-stone-500">
        <Link to="/admin/design-library" className="hover:text-amber-700 transition-colors">Design Library</Link>
        <span>/</span>
        <span className="text-stone-800 font-medium truncate">{col.name}</span>
      </div>

      {/* Header */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        {/* Main content */}
        <div className="space-y-6">
          {/* Name + Story editor */}
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-5">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-400 mb-1.5">Collection Name</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm font-medium text-stone-800 focus:border-amber-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-amber-400/30 transition-colors"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-400 mb-1.5">Story</label>
              <textarea
                value={editStory}
                onChange={(e) => setEditStory(e.target.value)}
                placeholder="Write a story about this collection — visible to the client and on the public gallery…"
                rows={4}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700 placeholder-stone-400 focus:border-amber-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-amber-400/30 transition-colors resize-none"
              />
            </div>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="rounded-xl bg-amber-600 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-sm hover:bg-amber-700 transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>

          {/* Image grid */}
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-stone-700">{images.length} Image{images.length !== 1 ? 's' : ''}</h2>
            </div>
            {images.length === 0 ? (
              <p className="text-sm text-stone-400 text-center py-8">No images in this collection</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {images.map((img, i) => (
                  <div key={img.id} className="group relative aspect-square rounded-xl overflow-hidden border border-stone-200 bg-stone-50">
                    <img
                      src={img.image_url}
                      alt={img.file_name}
                      className="h-full w-full object-cover cursor-pointer transition-transform duration-300 group-hover:scale-105"
                      onClick={() => setLightboxImg(img.image_url)}
                    />
                    {/* Overlay actions */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                        <span className="text-[10px] font-medium text-white/80">{img.file_name || `Image ${i + 1}`}</span>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleDeleteImage(img.id) }}
                          className="rounded-lg bg-red-500/80 p-1.5 text-white hover:bg-red-600 transition-colors"
                          title="Remove image"
                        >
                          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    {/* Cover indicator */}
                    {i === col.cover_image_index && (
                      <span className="absolute top-1.5 left-1.5 rounded-md bg-amber-500 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">Cover</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Info card */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 mb-1">Status</p>
              <div className="flex gap-1.5">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleStatusChange(opt.value)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      col.status === opt.value
                        ? 'bg-amber-100 text-amber-800 ring-1 ring-amber-300'
                        : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 mb-1">Visibility</p>
              <button
                type="button"
                onClick={handleTogglePublic}
                className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  col.is_public
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                    : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
                }`}
              >
                <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 20 20">
                  {col.is_public ? (
                    <><path d="M10 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" /><path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" clipRule="evenodd" /></>
                  ) : (
                    <path fillRule="evenodd" d="M3.707 2.293a1 1 0 0 0-1.414 1.414l14 14a1 1 0 0 0 1.414-1.414l-1.473-1.473A10.014 10.014 0 0 0 19.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 0 0-4.512 1.074l-1.78-1.781Zm4.261 4.26l1.514 1.515a2.003 2.003 0 0 1 2.45 2.45l1.514 1.514a4 4 0 0 0-5.478-5.478Z" clipRule="evenodd" />
                  )}
                </svg>
                {col.is_public ? 'Public — visible on gallery' : 'Private'}
              </button>
            </div>

            <div className="border-t border-stone-100 pt-4 space-y-2.5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">Client</p>
                <p className="text-sm text-stone-700">{col.client?.full_name || '—'}</p>
                <p className="text-xs text-stone-500">{col.client?.email || '—'}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">Library Key</p>
                <p className="text-xs font-mono text-stone-600">{col.library_key}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">Created</p>
                <p className="text-xs text-stone-600">{formatDate(col.created_at)}</p>
              </div>
              {col.selections && (
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">Selections</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {Object.entries(col.selections).filter(([, v]) => v).map(([k, v]) => (
                      <span key={k} className="rounded-md bg-stone-100 px-2 py-0.5 text-[10px] text-stone-600 capitalize">
                        {v}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Danger zone */}
          <div className="rounded-2xl border border-red-200 bg-red-50/50 p-5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-red-400 mb-2">Danger Zone</p>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="w-full rounded-xl border border-red-300 bg-white px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
            >
              {deleting ? 'Deleting…' : 'Delete Collection'}
            </button>
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setLightboxImg(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImg(null)}
            className="absolute top-4 right-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 transition-colors"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
          <img
            src={lightboxImg}
            alt="Design preview"
            className="max-h-[85vh] max-w-[90vw] rounded-xl shadow-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  )
}
