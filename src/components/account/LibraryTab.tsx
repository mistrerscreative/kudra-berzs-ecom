import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getCollectionsByClientId } from '../../services/designLibrary.service'
import type { DesignCollection } from '../../types/DesignLibrary.types'

function formatDateTime(dateStr: string): string {
  const d = new Date(dateStr)
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const yy = String(d.getFullYear()).slice(-2)
  const hh = String(d.getHours()).padStart(2, '0')
  const mi = String(d.getMinutes()).padStart(2, '0')
  const ss = String(d.getSeconds()).padStart(2, '0')
  return `${dd}/${mm}/${yy} — ${hh}:${mi}:${ss}`
}

const SELECTION_LABELS: Record<string, string> = {
  wood: 'Wood', style: 'Style', color: 'Color', hardware: 'Hardware', decoration: 'Decoration',
}

function formatValue(val: string): string {
  return val.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

interface LibraryTabProps {
  clientId: string
}

export function LibraryTab({ clientId }: LibraryTabProps) {
  const { t } = useTranslation()
  const [collections, setCollections] = useState<DesignCollection[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [expandedPrompt, setExpandedPrompt] = useState<string | null>(null)
  const [lightboxImg, setLightboxImg] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    getCollectionsByClientId(clientId)
      .then(setCollections)
      .catch(() => setCollections([]))
      .finally(() => setLoading(false))
  }, [clientId])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#1F1F1F] border-t-transparent" />
      </div>
    )
  }

  if (collections.length === 0) {
    return (
      <div className="text-center py-16 border border-[#E5E2DC]">
        <svg className="w-8 h-8 mx-auto text-[#8A8582] mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
          <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
        </svg>
        <p className="font-serif text-sm text-[#1F1F1F] mb-1">{t('account.noDesigns')}</p>
        <p className="text-[11px] text-[#8A8582] mb-6">{t('account.noDesignsDesc')}</p>
        <Link
          to="/v2/mon-monogram"
          className="inline-block border border-[#E5E2DC] px-6 py-3 text-[11px] font-sans tracking-[0.2em] uppercase text-[#1F1F1F] hover:border-[#1F1F1F] transition-colors"
        >
          {t('account.buildChest')}
        </Link>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-6">
        {collections.map((col) => {
          const imgs = col.images ?? []
          const isExpanded = expandedId === col.id
          const isPromptExpanded = expandedPrompt === col.id
          const coverIdx = Math.min(col.cover_image_index, imgs.length - 1)
          const coverImg = imgs[Math.max(coverIdx, 0)]
          const selections = col.selections as Record<string, string | null> | null

          return (
            <div key={col.id} className="border border-[#E5E2DC] bg-white overflow-hidden">
              {/* Header row */}
              <button
                type="button"
                onClick={() => setExpandedId(isExpanded ? null : col.id)}
                className="w-full flex items-center gap-4 p-5 text-left hover:bg-[#F8F7F4] transition-colors"
              >
                {/* Thumbnail */}
                <div className="w-16 h-16 shrink-0 overflow-hidden bg-[#EDEAE5]">
                  {coverImg ? (
                    <img src={coverImg.image_url} alt={col.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#8A8582]">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-serif text-[#1F1F1F] truncate">{col.name}</h3>
                  <p className="text-[11px] text-[#8A8582] mt-0.5">
                    {imgs.length} image{imgs.length !== 1 ? 's' : ''} &middot; {formatDateTime(col.created_at)}
                  </p>
                </div>
                <svg
                  className={`w-4 h-4 shrink-0 text-[#8A8582] transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
                  fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                </svg>
              </button>

              {/* Expanded details */}
              {isExpanded && (
                <div className="border-t border-[#E5E2DC] p-5 space-y-4">
                  {/* Selections */}
                  {selections && Object.values(selections).some((v) => v) && (
                    <div>
                      <p className="mb-2 text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">{t('library.specifications')}</p>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(selections).map(([key, val]) =>
                          val ? (
                            <span
                              key={key}
                              className="border border-[#E5E2DC] px-2.5 py-1 text-[11px] text-[#1F1F1F]"
                            >
                              <span className="text-[#8A8582]">{SELECTION_LABELS[key] ?? key}:</span>{' '}
                              {formatValue(val)}
                            </span>
                          ) : null,
                        )}
                      </div>
                    </div>
                  )}

                  {/* Prompt */}
                  {col.prompt_used && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setExpandedPrompt(isPromptExpanded ? null : col.id)}
                        className="flex items-center gap-1.5 text-[10px] font-sans tracking-[0.15em] uppercase text-[#8A8582] hover:text-[#1F1F1F] transition-colors"
                      >
                        <svg
                          className={`h-3 w-3 shrink-0 transition-transform ${isPromptExpanded ? 'rotate-90' : ''}`}
                          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                        </svg>
                        {t('library.promptUsed')}
                      </button>
                      {isPromptExpanded && (
                        <p className="mt-2 border border-[#E5E2DC] bg-[#F8F7F4] p-3 text-[11px] leading-relaxed text-[#8A8582] break-words">
                          {col.prompt_used}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Images grid */}
                  {imgs.length > 0 && (
                    <div>
                      <p className="mb-2 text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">{t('library.generatedImages')}</p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {imgs.map((img, i) => (
                          <button
                            key={img.id}
                            type="button"
                            onClick={() => setLightboxImg(img.image_url)}
                            className="aspect-square overflow-hidden border border-[#E5E2DC] hover:border-[#8A8582] transition-colors"
                          >
                            <img src={img.image_url} alt={img.file_name || `Design ${i + 1}`} className="w-full h-full object-cover" />
                          </button>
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

      {/* Lightbox */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setLightboxImg(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImg(null)}
            className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
          <img
            src={lightboxImg}
            alt="Design preview"
            className="max-h-[85vh] max-w-[90vw] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  )
}
