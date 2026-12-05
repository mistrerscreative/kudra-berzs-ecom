import { useState, useEffect } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getBlogPostBySlug, getPublishedBlogPosts } from '../../services/blog.service'
import type { BlogPost } from '../../types/Blog.types'

const LOCALE_MAP: Record<string, string> = {
  EN: 'en-US', DE: 'de-DE', LV: 'lv-LV', PL: 'pl-PL',
  RU: 'ru-RU', DK: 'da-DK', NO: 'nb-NO', SE: 'sv-SE',
}

export const BlogPostPage = () => {
  const { slug } = useParams<{ slug: string }>()
  const { i18n, t } = useTranslation()
  const [post, setPost] = useState<BlogPost | null>(null)
  const [allPosts, setAllPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    window.scrollTo(0, 0)
    Promise.all([
      getBlogPostBySlug(slug),
      getPublishedBlogPosts(),
    ])
      .then(([current, all]) => {
        setPost(current)
        setAllPosts(all)
      })
      .catch(() => setPost(null))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) {
    return (
      <div className="min-h-screen pt-[7.25rem] bg-[#F8F7F4] flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1F1F1F] border-t-transparent" />
      </div>
    )
  }

  if (!post) return <Navigate to="/" replace />

  const lang = (i18n.language || 'EN').toUpperCase()
  const locale = LOCALE_MAP[lang] || 'en-US'
  const trans = lang !== 'EN' ? post.translations?.[lang] : undefined
  const title = trans?.title || post.title
  const excerpt = trans?.excerpt || post.excerpt
  const content = trans?.content || post.content

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleDateString(locale, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const formatDateShort = (dateStr: string | null) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleDateString(locale, {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  }

  // Detect if content is HTML (from rich editor) or plain text (legacy)
  const isHtml = content.includes('<') && content.includes('>')

  // Other posts for mobile "More Articles" strip
  const otherPosts = allPosts.filter((p) => p.slug !== slug)

  return (
    <div className="min-h-screen pt-[7.25rem] pb-24 bg-[#F8F7F4]">
      {/* Back link */}
      <div className="max-w-[1400px] mx-auto px-6 md:px-8 lg:px-12 pt-8 pb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-[11px] font-sans tracking-[0.2em] uppercase text-[#8A8582] hover:text-[#1F1F1F] transition-colors"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
          </svg>
          {t('blogPost.backToHome', 'Back to Home')}
        </Link>
      </div>

      {/* Two-column layout: sidebar + article */}
      <div className="max-w-[1400px] mx-auto px-6 md:px-8 lg:px-12 md:grid md:grid-cols-[280px_1fr] md:gap-10 lg:gap-14">
        {/* === LEFT SIDEBAR — desktop only === */}
        <aside className="hidden md:block">
          <div className="sticky top-[7.25rem] max-h-[calc(100vh-8rem)] overflow-y-auto scrollbar-hide pb-8">
            <p className="text-[10px] font-sans tracking-[0.35em] uppercase text-[#8A8582] mb-6">
              Journal
            </p>

            <div className="flex flex-col gap-3">
              {allPosts.map((p) => {
                const isActive = p.slug === slug
                const pTrans = lang !== 'EN' ? p.translations?.[lang] : undefined
                const pTitle = pTrans?.title || p.title
                return (
                  <Link
                    key={p.id}
                    to={`/v2/blog/${p.slug}`}
                    className={`group block border transition-all duration-300 ${
                      isActive
                        ? 'border-l-2 border-l-[#1F1F1F] border-t-[#E5E2DC] border-r-[#E5E2DC] border-b-[#E5E2DC] bg-white'
                        : 'border-[#E5E2DC] hover:border-[#1F1F1F]/20 hover:bg-white/60'
                    }`}
                  >
                    {/* Thumbnail */}
                    {p.image && (
                      <div className="aspect-[16/9] overflow-hidden bg-[#EDEAE5]">
                        <img
                          src={p.image}
                          alt={pTitle}
                          className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-[1200ms] ease-out"
                        />
                      </div>
                    )}

                    <div className="p-3.5">
                      <p className="text-[9px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1.5">
                        {formatDateShort(p.published_at)}
                      </p>
                      <h4
                        className={`font-serif text-sm leading-snug transition-colors ${
                          isActive ? 'text-[#1F1F1F] font-medium' : 'text-[#1F1F1F]/70 group-hover:text-[#1F1F1F]'
                        }`}
                      >
                        {pTitle}
                      </h4>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </aside>

        {/* === RIGHT — Article content === */}
        <div className="min-w-0">
          {/* Cover image */}
          {post.image && (
            <div className="mb-10">
              <div className="aspect-[21/9] overflow-hidden bg-[#EDEAE5]">
                <img
                  src={post.image}
                  alt={title}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          )}

          {/* Article */}
          <article className="max-w-[800px]">
            {/* Header */}
            <header className="mb-10 md:mb-14">
              <p className="text-[10px] sm:text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-4">
                {formatDate(post.published_at)}
              </p>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-light tracking-wide text-[#1F1F1F] leading-tight mb-6">
                {title}
              </h1>
              {excerpt && (
                <p className="font-serif text-lg sm:text-xl text-[#8A8582] leading-relaxed">
                  {excerpt}
                </p>
              )}
              <div className="w-16 h-px bg-[#E5E2DC] mt-8" />
            </header>

            {/* Body */}
            {isHtml ? (
              <div
                className="blog-content"
                dangerouslySetInnerHTML={{ __html: content }}
              />
            ) : (
              <div className="space-y-6">
                {content.split('\n').filter((p) => p.trim()).map((paragraph, i) => (
                  <p key={i} className="font-serif text-base sm:text-lg text-[#1F1F1F]/75 leading-[1.9]">
                    {paragraph}
                  </p>
                ))}
              </div>
            )}

            {/* Footer divider */}
            <div className="mt-16 pt-10 border-t border-[#E5E2DC]">
              <Link
                to="/"
                className="inline-flex items-center gap-2.5 text-[11px] font-sans tracking-[0.2em] uppercase text-[#1F1F1F] hover:gap-3.5 transition-all duration-300"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                </svg>
                {t('blogPost.backToHome', 'Back to Home')}
              </Link>
            </div>
          </article>

          {/* === MOBILE: More Articles strip === */}
          {otherPosts.length > 0 && (
            <div className="md:hidden mt-16 pt-10 border-t border-[#E5E2DC]">
              <p className="text-[10px] font-sans tracking-[0.35em] uppercase text-[#8A8582] mb-6">
                More Articles
              </p>
              <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-6 px-6">
                {otherPosts.map((p) => {
                  const pTrans = lang !== 'EN' ? p.translations?.[lang] : undefined
                  const pTitle = pTrans?.title || p.title
                  return (
                  <Link
                    key={p.id}
                    to={`/v2/blog/${p.slug}`}
                    className="group w-[70vw] sm:w-[55vw] shrink-0 snap-center bg-white border border-[#E5E2DC] hover:border-[#1F1F1F]/20 transition-colors overflow-hidden"
                  >
                    {p.image && (
                      <div className="aspect-[16/10] overflow-hidden bg-[#EDEAE5]">
                        <img
                          src={p.image}
                          alt={pTitle}
                          className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-[1200ms] ease-out"
                        />
                      </div>
                    )}
                    <div className="p-4">
                      <p className="text-[9px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1.5">
                        {formatDateShort(p.published_at)}
                      </p>
                      <h4 className="font-serif text-sm text-[#1F1F1F] leading-snug mb-2">
                        {pTitle}
                      </h4>
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] group-hover:text-[#1F1F1F] transition-colors">
                        Read
                        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                        </svg>
                      </span>
                    </div>
                  </Link>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
