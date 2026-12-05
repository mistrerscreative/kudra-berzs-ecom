import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { PageRecord, PageSection } from '../types/Page.types'

interface MergedSection {
  key: string
  label: string
  fields: Record<string, unknown>
}

interface UsePageContentReturn {
  sections: MergedSection[]
  getSection: (key: string) => Record<string, unknown> | undefined
  loading: boolean
  error: string | null
}

/**
 * Hook for public pages: fetches page by slug from DB,
 * merges base fields + translation for current language,
 * and filters to visible sections only.
 */
export function usePageContent(slug: string): UsePageContentReturn {
  const { i18n } = useTranslation()
  const [page, setPage] = useState<PageRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    import('../services/pages.service')
      .then(({ getPageBySlug }) => getPageBySlug(slug))
      .then((data) => {
        if (!cancelled) {
          setPage(data)
          setLoading(false)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err?.message ?? 'Failed to load page')
          setLoading(false)
        }
      })

    return () => { cancelled = true }
  }, [slug])

  const langCode = (i18n.language ?? 'EN').toUpperCase()

  const sections: MergedSection[] = (page?.sections ?? [])
    .filter((s: PageSection) => s.visible)
    .sort((a: PageSection, b: PageSection) => a.sort_order - b.sort_order)
    .map((s: PageSection) => {
      const translatedFields = page?.translations?.[langCode]?.[s.key]
      // Merge: base fields as fallback, translated fields override text values
      const merged = { ...s.fields }
      if (translatedFields && typeof translatedFields === 'object') {
        for (const [key, value] of Object.entries(translatedFields)) {
          if (value !== undefined && value !== null && value !== '') {
            merged[key] = value
          }
        }
      }
      return { key: s.key, label: s.label, fields: merged }
    })

  const getSection = (key: string): Record<string, unknown> | undefined => {
    return sections.find((s) => s.key === key)?.fields
  }

  return { sections, getSection, loading, error }
}
