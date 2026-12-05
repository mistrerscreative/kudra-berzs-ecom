import { useEffect, useState } from 'react'
import { getPublicCollections } from '../../services/designLibrary.service'
import type { DesignCollection } from '../../types/DesignLibrary.types'
import { Reveal as FadeIn } from '../../components/shared/Reveal'

export const DesignGalleryPage = () => {
  const [collections, setCollections] = useState<DesignCollection[]>([])
  const [loading, setLoading] = useState(true)
  const [lightbox, setLightbox] = useState<{ images: string[]; index: number } | null>(null)

  useEffect(() => {
    getPublicCollections()
      .then(setCollections)
      .catch(() => setCollections([]))
      .finally(() => setLoading(false))
  }, [])

  const featured = collections.filter((c) => c.status === 'featured')
  const rest = collections.filter((c) => c.status !== 'featured')

  const openLightbox = (col: DesignCollection, idx: number) => {
    const urls = (col.images ?? []).map((img) => img.image_url)
    if (urls.length > 0) setLightbox({ images: urls, index: idx })
  }

  return (
    <div className="min-h-screen pt-[7.25rem] bg-[#F8F7F4]">
      {/* Header */}
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16 pt-16 pb-12">
        <FadeIn>
          <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-4">Design Gallery</p>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif font-light tracking-wide text-[#1F1F1F] mb-4">
            Client Creations
          </h1>
          <p className="font-serif text-xl text-[#1F1F1F]/60 max-w-2xl">
            Explore AI-generated chest designs created by our clients. Each collection represents a unique vision brought to life.
          </p>
        </FadeIn>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16 pb-24">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1F1F1F] border-t-transparent" />
          </div>
        ) : collections.length === 0 ? (
          <FadeIn>
            <div className="text-center py-20 border border-[#E5E2DC]">
              <svg className="w-10 h-10 mx-auto text-[#8A8582] mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
              </svg>
              <p className="font-serif text-lg text-[#1F1F1F] mb-2">Gallery Coming Soon</p>
              <p className="text-sm text-[#8A8582]">Featured client designs will appear here.</p>
            </div>
          </FadeIn>
        ) : (
          <div className="space-y-16">
            {/* Featured collections */}
            {featured.length > 0 && (
              <FadeIn>
                <section>
                  <p className="text-[10px] font-sans tracking-[0.3em] uppercase text-[#B5956B] mb-6">Featured</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {featured.map((col) => (
                      <CollectionCard key={col.id} collection={col} onImageClick={(i) => openLightbox(col, i)} featured />
                    ))}
                  </div>
                </section>
              </FadeIn>
            )}

            {/* All public collections */}
            {rest.length > 0 && (
              <FadeIn delay={200}>
                <section>
                  {featured.length > 0 && (
                    <p className="text-[10px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-6">All Designs</p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {rest.map((col) => (
                      <CollectionCard key={col.id} collection={col} onImageClick={(i) => openLightbox(col, i)} />
                    ))}
                  </div>
                </section>
              </FadeIn>
            )}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4" onClick={() => setLightbox(null)}>
          <button type="button" onClick={() => setLightbox(null)} className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors">
            <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
          <img
            src={lightbox.images[lightbox.index]}
            alt="Design"
            className="max-h-[85vh] max-w-[90vw] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          {lightbox.images.length > 1 && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
              {lightbox.images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setLightbox({ ...lightbox, index: i }) }}
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${i === lightbox.index ? 'bg-white' : 'bg-white/30 hover:bg-white/60'}`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function CollectionCard({ collection: col, onImageClick, featured = false }: { collection: DesignCollection; onImageClick: (i: number) => void; featured?: boolean }) {
  const imgs = col.images ?? []
  const coverIdx = Math.min(col.cover_image_index, imgs.length - 1)
  const coverImg = imgs[Math.max(coverIdx, 0)]

  return (
    <div className={`group border border-[#E5E2DC] bg-white overflow-hidden ${featured ? '' : ''}`}>
      {/* Cover */}
      <div className={`relative overflow-hidden bg-[#EDEAE5] ${featured ? 'aspect-[3/2]' : 'aspect-[4/3]'}`}>
        {coverImg ? (
          <button type="button" onClick={() => onImageClick(Math.max(coverIdx, 0))} className="block w-full h-full">
            <img src={coverImg.image_url} alt={col.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
          </button>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[#8A8582]">
            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
            </svg>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-5 md:p-6">
        <h3 className={`font-serif tracking-wide text-[#1F1F1F] ${featured ? 'text-xl' : 'text-base'}`}>{col.name}</h3>
        {col.story && (
          <p className={`font-serif text-[#8A8582] mt-2 ${featured ? 'text-sm' : 'text-xs line-clamp-3'}`}>{col.story}</p>
        )}

        {/* Thumbnail strip */}
        {imgs.length > 1 && (
          <div className="flex gap-2 mt-4">
            {imgs.slice(0, 4).map((img, i) => (
              <button
                key={img.id}
                type="button"
                onClick={() => onImageClick(i)}
                className="w-14 h-14 overflow-hidden border border-[#E5E2DC] hover:border-[#8A8582] transition-colors"
              >
                <img src={img.image_url} alt={`${col.name} ${i + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-[#E5E2DC]">
          <span className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">
            {imgs.length} design{imgs.length !== 1 ? 's' : ''}
          </span>
          <span className="text-[10px] font-sans text-[#8A8582]">
            {new Date(col.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </span>
        </div>
      </div>
    </div>
  )
}
