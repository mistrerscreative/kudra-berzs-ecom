export interface BlogTranslation {
  title?: string
  excerpt?: string
  content?: string
}

export type BlogTranslations = Record<string, Partial<BlogTranslation>>

export interface BlogPost {
  id: string
  title: string
  slug: string
  excerpt: string
  content: string
  image: string | null
  is_published: boolean
  published_at: string | null
  created_at: string
  updated_at: string
  translations: BlogTranslations
}

export type BlogPostCreate = Omit<BlogPost, 'id' | 'created_at' | 'updated_at'>

export type BlogPostUpdate = Partial<BlogPostCreate>
