import { useLanguageStore } from '../stores/useLanguageStore'

/** Build LANG_MAP dynamically from the store */
function getLangMap(): Record<string, string> {
  const langs = useLanguageStore.getState().translatableLanguages
  const map: Record<string, string> = {}
  for (const l of langs) map[l.code] = l.api_code
  return map
}

/** Get translatable language codes dynamically */
export function getTranslatableLangs(): string[] {
  return useLanguageStore.getState().translatableLanguages.map((l) => l.code)
}

/** @deprecated Use getTranslatableLangs() instead */
export const TRANSLATABLE_LANGS = ['DE', 'LV', 'PL', 'RU', 'DK', 'NO', 'SE']

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Throttle: wait between every API call to stay under rate limit */
let lastRequestTime = 0
const MIN_GAP_MS = 1200

/** Translate a single text string from English to target language (with retry on 429) */
async function translateText(text: string, targetLang: string): Promise<string> {
  if (!text.trim()) return text
  const langMap = getLangMap()
  const apiLang = langMap[targetLang]
  if (!apiLang) return text

  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${apiLang}`

  for (let attempt = 0; attempt < 6; attempt++) {
    // Throttle: ensure minimum gap between requests
    const now = Date.now()
    const wait = Math.max(0, lastRequestTime + MIN_GAP_MS - now)
    if (wait > 0) await delay(wait)
    // On retry, add exponential backoff on top
    if (attempt > 0) await delay(2000 * attempt)

    lastRequestTime = Date.now()
    const res = await fetch(url)
    if (res.status === 429) continue
    if (!res.ok) throw new Error(`Translation API error: ${res.status}`)

    const data = await res.json() as {
      responseStatus: number
      responseData: { translatedText: string }
    }
    if (data.responseStatus !== 200) throw new Error('Translation failed')
    return data.responseData.translatedText
  }
  throw new Error('Translation API rate limited — please try again in a moment')
}

/** Translate an array of strings (e.g. description paragraphs) */
async function translateTexts(texts: string[], targetLang: string): Promise<string[]> {
  const results: string[] = []
  for (const text of texts) {
    results.push(await translateText(text, targetLang))
  }
  return results
}

/** Product translation fields */
export interface ProductTranslation {
  name: string
  description: string[]
  details: { label: string; value: string }[]
  seo_title: string
  meta_description: string
}

/** Blog translation fields */
export interface BlogTranslation {
  title: string
  excerpt: string
  content: string
}

export type BlogTranslations = Record<string, Partial<BlogTranslation>>

/** Collection translation fields */
export interface CollectionTranslation {
  name: string
  description: string
}

export type ProductTranslations = Record<string, Partial<ProductTranslation>>
export type CollectionTranslations = Record<string, Partial<CollectionTranslation>>

/** Auto-translate all product text fields to a single target language */
export async function translateProduct(
  source: { name: string; description: string[]; details: { label: string; value: string }[]; seo_title: string | null; meta_description: string | null },
  targetLang: string,
): Promise<ProductTranslation> {
  const name = await translateText(source.name, targetLang)
  const description = await translateTexts(source.description, targetLang)
  const seo_title = source.seo_title ? await translateText(source.seo_title, targetLang) : ''
  const meta_description = source.meta_description ? await translateText(source.meta_description, targetLang) : ''

  const details: { label: string; value: string }[] = []
  for (const d of source.details) {
    const label = await translateText(d.label, targetLang)
    const value = await translateText(d.value, targetLang)
    details.push({ label, value })
  }

  return { name, description, details, seo_title, meta_description }
}

/** Auto-translate all product text fields to ALL languages */
export async function translateProductAll(
  source: { name: string; description: string[]; details: { label: string; value: string }[]; seo_title: string | null; meta_description: string | null },
): Promise<ProductTranslations> {
  const result: ProductTranslations = {}
  for (const lang of getTranslatableLangs()) {
    result[lang] = await translateProduct(source, lang)
  }
  return result
}

/** Auto-translate collection text fields to a single language */
export async function translateCollection(
  source: { name: string; description: string | null },
  targetLang: string,
): Promise<CollectionTranslation> {
  const name = await translateText(source.name, targetLang)
  const description = source.description ? await translateText(source.description, targetLang) : ''
  return { name, description }
}

/**
 * Translate HTML content by extracting text nodes, translating them,
 * and reassembling with original HTML tags preserved.
 */
async function translateHtml(html: string, targetLang: string): Promise<string> {
  if (!html.trim()) return html

  // Split HTML into text segments and tag segments
  const parts = html.split(/(<[^>]+>)/)
  const translated: string[] = []

  for (const part of parts) {
    // Skip empty strings and HTML tags
    if (!part || /^<[^>]+>$/.test(part)) {
      translated.push(part ?? '')
      continue
    }
    // Skip whitespace-only text nodes
    if (!part.trim()) {
      translated.push(part)
      continue
    }
    // Translate text segments in chunks of ~450 chars (API limit is 500)
    if (part.length <= 450) {
      translated.push(await translateText(part, targetLang))
    } else {
      // Split long text by sentences
      const sentences = part.match(/[^.!?]+[.!?]+\s*/g) ?? [part]
      let chunk = ''
      const chunks: string[] = []
      for (const sentence of sentences) {
        if ((chunk + sentence).length > 450 && chunk) {
          chunks.push(chunk)
          chunk = sentence
        } else {
          chunk += sentence
        }
      }
      if (chunk) chunks.push(chunk)
      const translatedChunks = await translateTexts(chunks, targetLang)
      translated.push(translatedChunks.join(''))
    }
  }

  return translated.join('')
}

/** Auto-translate blog post text fields to a single language */
export async function translateBlogPost(
  source: { title: string; excerpt: string; content: string },
  targetLang: string,
): Promise<BlogTranslation> {
  const title = await translateText(source.title, targetLang)
  const excerpt = source.excerpt ? await translateText(source.excerpt, targetLang) : ''
  const content = source.content ? await translateHtml(source.content, targetLang) : ''
  return { title, excerpt, content }
}

/** Auto-translate blog post text fields to ALL languages */
export async function translateBlogPostAll(
  source: { title: string; excerpt: string; content: string },
): Promise<BlogTranslations> {
  const result: BlogTranslations = {}
  for (const lang of getTranslatableLangs()) {
    result[lang] = await translateBlogPost(source, lang)
  }
  return result
}

/** Auto-translate collection text fields to ALL languages */
export async function translateCollectionAll(
  source: { name: string; description: string | null },
): Promise<CollectionTranslations> {
  const result: CollectionTranslations = {}
  for (const lang of getTranslatableLangs()) {
    result[lang] = await translateCollection(source, lang)
  }
  return result
}

// ── Page section translation ───────────────────────────────────────────────

/** Recursively translate all string values in an object (skip keys ending with _link, _url, image) */
async function translateFields(
  fields: Record<string, unknown>,
  targetLang: string,
): Promise<Record<string, unknown>> {
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(fields)) {
    // Skip non-translatable fields (images, links, URLs)
    if (/_(link|url|image|img|src|href)$/i.test(key) || key === 'image') {
      continue
    }
    if (typeof value === 'string') {
      result[key] = await translateText(value, targetLang)
    } else if (Array.isArray(value)) {
      const arr: unknown[] = []
      for (const item of value) {
        if (typeof item === 'string') {
          arr.push(await translateText(item, targetLang))
        } else if (item && typeof item === 'object') {
          arr.push(await translateFields(item as Record<string, unknown>, targetLang))
        } else {
          arr.push(item)
        }
      }
      result[key] = arr
    }
    // Skip numbers, booleans, etc.
  }
  return result
}

export interface PageSectionTranslations {
  [sectionKey: string]: Record<string, unknown>
}
export type PageTranslations = Record<string, PageSectionTranslations>

/** Translate all sections of a page to a single language */
export async function translatePageSections(
  sections: Array<{ key: string; fields: Record<string, unknown> }>,
  targetLang: string,
): Promise<PageSectionTranslations> {
  const result: PageSectionTranslations = {}
  for (const section of sections) {
    result[section.key] = await translateFields(section.fields, targetLang)
  }
  return result
}

/** Translate all sections of a page to ALL languages */
export async function translatePageAllLangs(
  sections: Array<{ key: string; fields: Record<string, unknown> }>,
): Promise<PageTranslations> {
  const result: PageTranslations = {}
  for (const lang of getTranslatableLangs()) {
    result[lang] = await translatePageSections(sections, lang)
  }
  return result
}

// ── Bulk translation for new language ──────────────────────────────────────

export interface BulkTranslateProgress {
  total: number
  completed: number
  currentLabel: string
}

export async function bulkTranslateForLanguage(
  langCode: string,
  onProgress?: (progress: BulkTranslateProgress) => void,
  abortRef?: { current: boolean },
): Promise<{ translated: number; failed: number }> {
  const { db } = await import('./supabaseClient')
  const client = db()

  // Gather all entities
  const [productsRes, collectionsRes, blogRes, pagesRes] = await Promise.all([
    client.from('products').select('id, name, description, details, seo_title, meta_description, translations'),
    client.from('product_collections').select('id, name, description, translations'),
    client.from('blog_posts').select('id, title, excerpt, content, translations'),
    client.from('pages').select('id, title, sections, translations'),
  ])

  const products = productsRes.data ?? []
  const collections = collectionsRes.data ?? []
  const blogPosts = blogRes.data ?? []
  const pages = pagesRes.data ?? []

  const total = products.length + collections.length + blogPosts.length + pages.length
  let completed = 0
  let failed = 0

  const report = (label: string) => {
    onProgress?.({ total, completed, currentLabel: label })
  }

  // Products
  for (const p of products) {
    if (abortRef?.current) break
    report(`Product: ${p.name}`)
    try {
      const desc = Array.isArray(p.description) ? p.description : (p.description || '').split('\n\n').filter(Boolean)
      const details = Array.isArray(p.details) ? p.details : []
      const trans = await translateProduct(
        { name: p.name, description: desc, details, seo_title: p.seo_title, meta_description: p.meta_description },
        langCode,
      )
      const existing = (p.translations as Record<string, unknown>) || {}
      await client.from('products').update({ translations: { ...existing, [langCode]: trans } }).eq('id', p.id)
      completed++
    } catch {
      failed++
      completed++
    }
    report(`Product: ${p.name}`)
  }

  // Collections
  for (const c of collections) {
    if (abortRef?.current) break
    report(`Collection: ${c.name}`)
    try {
      const trans = await translateCollection({ name: c.name, description: c.description }, langCode)
      const existing = (c.translations as Record<string, unknown>) || {}
      await client.from('product_collections').update({ translations: { ...existing, [langCode]: trans } }).eq('id', c.id)
      completed++
    } catch {
      failed++
      completed++
    }
    report(`Collection: ${c.name}`)
  }

  // Blog posts
  for (const b of blogPosts) {
    if (abortRef?.current) break
    report(`Blog: ${b.title}`)
    try {
      const trans = await translateBlogPost({ title: b.title, excerpt: b.excerpt || '', content: b.content || '' }, langCode)
      const existing = (b.translations as Record<string, unknown>) || {}
      await client.from('blog_posts').update({ translations: { ...existing, [langCode]: trans } }).eq('id', b.id)
      completed++
    } catch {
      failed++
      completed++
    }
    report(`Blog: ${b.title}`)
  }

  // Pages
  for (const pg of pages) {
    if (abortRef?.current) break
    report(`Page: ${pg.title}`)
    try {
      const sections = Array.isArray(pg.sections) ? pg.sections : []
      const trans = await translatePageSections(
        sections.map((s: Record<string, unknown>) => ({ key: s.key as string, fields: (s.fields ?? {}) as Record<string, unknown> })),
        langCode,
      )
      const existing = (pg.translations as Record<string, unknown>) || {}
      await client.from('pages').update({ translations: { ...existing, [langCode]: trans } }).eq('id', pg.id)
      completed++
    } catch {
      failed++
      completed++
    }
    report(`Page: ${pg.title}`)
  }

  return { translated: completed - failed, failed }
}
