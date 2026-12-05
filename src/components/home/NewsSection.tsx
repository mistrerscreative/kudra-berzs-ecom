import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getPublishedBlogPosts } from '../../services/blog.service'
import type { BlogPost } from '../../types/Blog.types'
import { Reveal } from './Reveal'

const PAGE_SIZE = 4

const LOCALE_MAP: Record<string, string> = {
  EN: 'en-US', DE: 'de-DE', LV: 'lv-LV', PL: 'pl-PL',
  RU: 'ru-RU', DK: 'da-DK', NO: 'nb-NO', SE: 'sv-SE',
}

export function NewsSection() {
  const { t, i18n } = useTranslation()
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)

  useEffect(() => {
    getPublishedBlogPosts()
      .then(setPosts)
      .catch(() => null)
      .finally(() => setLoading(false))
  }, [])

  const totalPages = Math.ceil(posts.length / PAGE_SIZE)
  const visiblePosts = posts.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  const prev = useCallback(() => setPage((p) => Math.max(0, p - 1)), [])
  const next = useCallback(() => setPage((p) => Math.min(totalPages - 1, p + 1)), [totalPages])

  if (loading || posts.length === 0) return null

  const lang = (i18n.language || 'EN').toUpperCase()
  const locale = LOCALE_MAP[lang] || 'en-US'
  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleDateString(locale, {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  }

  return (
    <section className="w-full bg-[#F8F7F4]">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16 py-14 sm:py-24 md:py-32">
        {/* Header with nav arrows + View All */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-10 sm:mb-16">
          <Reveal>
            <p className="text-[10px] sm:text-[11px] font-sans tracking-[0.35em] uppercase text-[#8A8582] mb-4">
              {t('newsSection.overline')}
            </p>
            <h2 className="text-[clamp(1.6rem,4vw,2.8rem)] font-serif font-light tracking-wide text-[#1F1F1F] mb-4">
              {t('newsSection.heading')}
            </h2>
            <p className="font-serif text-base sm:text-lg text-[#8A8582] max-w-lg">
              {t('newsSection.subtitle')}
            </p>
          </Reveal>

          <div className="flex items-center gap-4 mt-6 sm:mt-0">
            {/* Prev / Next arrows — only show if more than one page */}
            {totalPages > 1 && (
              <div className="hidden md:flex items-center gap-2">
                <button
                  onClick={prev}
                  disabled={page === 0}
                  className="h-10 w-10 border border-[#E5E2DC] flex items-center justify-center text-[#1F1F1F] hover:border-[#1F1F1F]/40 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  aria-label="Previous news"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                  </svg>
                </button>
                <button
                  onClick={next}
                  disabled={page === totalPages - 1}
                  className="h-10 w-10 border border-[#E5E2DC] flex items-center justify-center text-[#1F1F1F] hover:border-[#1F1F1F]/40 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  aria-label="Next news"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                  </svg>
                </button>
              </div>
            )}

            <Link
              to="/v2/blog"
              className="inline-flex items-center gap-2 text-[11px] font-sans tracking-[0.2em] uppercase text-[#1F1F1F] border border-[#E5E2DC] px-5 py-2.5 hover:border-[#1F1F1F]/40 transition-colors"
            >
              {t('newsSection.viewAll')}
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Desktop: 4-column grid, one row at a time */}
        <div className="hidden md:grid md:grid-cols-4 gap-6 lg:gap-8">
          {visiblePosts.map((post, i) => (
            <Reveal key={post.id} delay={i * 80}>
              <NewsCard post={post} formatDate={formatDate} lang={lang} />
            </Reveal>
          ))}
        </div>

        {/* Mobile: swipe carousel */}
        <div className="flex md:hidden gap-5 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-5 px-5 sm:-mx-8 sm:px-8">
          {posts.map((post, i) => (
            <Reveal key={post.id} delay={i * 80} className="w-[80vw] sm:w-[60vw] shrink-0 snap-center">
              <NewsCard post={post} formatDate={formatDate} lang={lang} />
            </Reveal>
          ))}
        </div>

        {/* Page dots — desktop only, if multiple pages */}
        {totalPages > 1 && (
          <div className="hidden md:flex justify-center gap-2 mt-8">
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${i === page ? 'w-6 bg-[#1F1F1F]' : 'w-1.5 bg-[#1F1F1F]/20 hover:bg-[#1F1F1F]/40'}`}
                aria-label={`Page ${i + 1}`}
              />
            ))}
          </div>
        )}

        {/* Mobile scroll dots */}
        {posts.length > 1 && (
          <div className="flex justify-center gap-2 mt-6 md:hidden">
            {posts.slice(0, 4).map((_, dot) => (
              <span key={dot} className={`h-1.5 w-1.5 rounded-full ${dot === 0 ? 'bg-[#1F1F1F]' : 'bg-[#1F1F1F]/20'}`} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function NewsCard({ post, formatDate, lang }: { post: BlogPost; formatDate: (d: string | null) => string; lang: string }) {
  const { t } = useTranslation()
  const trans = lang !== 'EN' ? post.translations?.[lang] : undefined
  const title = trans?.title || post.title
  const excerpt = trans?.excerpt || post.excerpt

  return (
    <Link to={`/v2/blog/${post.slug}`} className="group flex flex-col h-full bg-white border border-[#E5E2DC] hover:border-[#1F1F1F]/20 transition-colors duration-500 overflow-hidden">
      {post.image ? (
        <div className="aspect-[16/10] overflow-hidden bg-[#EDEAE5]">
          <img
            src={post.image}
            alt={title}
            className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-[1200ms] ease-out"
          />
        </div>
      ) : (
        <div className="aspect-[16/10] bg-gradient-to-br from-[#EDEAE5] to-[#E5E2DC] flex items-center justify-center">
          <svg className="h-10 w-10 text-[#C5C0BA]" fill="none" viewBox="0 0 24 24" strokeWidth={0.75} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 0 1-2.25 2.25M16.5 7.5V18a2.25 2.25 0 0 0 2.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 0 0 2.25 2.25h13.5M6 7.5h3v3H6v-3Z" />
          </svg>
        </div>
      )}

      <div className="flex flex-col flex-1 p-5 sm:p-6">
        <p className="text-[10px] font-sans tracking-[0.25em] uppercase text-[#8A8582] mb-2.5">
          {formatDate(post.published_at)}
        </p>
        <h3 className="font-serif text-base sm:text-lg font-light tracking-wide text-[#1F1F1F] mb-2.5 leading-snug group-hover:text-[#1F1F1F]/80 transition-colors">
          {title}
        </h3>
        <p className="font-serif text-sm text-[#8A8582] leading-relaxed line-clamp-2 flex-1">
          {excerpt || post.content.slice(0, 120)}
        </p>
        <div className="mt-5 pt-3.5 border-t border-[#E5E2DC]/60">
          <span className="inline-flex items-center gap-2 text-[11px] font-sans tracking-[0.2em] uppercase text-[#1F1F1F] group-hover:gap-3 transition-all duration-300">
            {t('newsSection.readMore')}
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
          </span>
        </div>
      </div>
    </Link>
  )
}
