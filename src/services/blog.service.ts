import { db } from './supabaseClient'
import type { BlogPost, BlogPostCreate, BlogPostUpdate } from '../types/Blog.types'

export async function getBlogPosts(): Promise<BlogPost[]> {
  const { data, error } = await db()
    .from('blog_posts')
    .select('*')
    .order('published_at', { ascending: false, nullsFirst: false })
  if (error) throw error
  return data as BlogPost[]
}

export async function getPublishedBlogPosts(): Promise<BlogPost[]> {
  const { data, error } = await db()
    .from('blog_posts')
    .select('*')
    .eq('is_published', true)
    .not('published_at', 'is', null)
    .order('published_at', { ascending: false })
  if (error) throw error
  return data as BlogPost[]
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const { data, error } = await db()
    .from('blog_posts')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle()
  if (error) throw error
  return data as BlogPost | null
}

export async function createBlogPost(post: BlogPostCreate): Promise<BlogPost> {
  const { data, error } = await db()
    .from('blog_posts')
    .insert(post)
    .select()
    .single()
  if (error) throw error
  return data as BlogPost
}

export async function updateBlogPost(id: string, updates: BlogPostUpdate): Promise<BlogPost> {
  const { data, error } = await db()
    .from('blog_posts')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data as BlogPost
}

export async function deleteBlogPost(id: string): Promise<void> {
  const { error } = await db()
    .from('blog_posts')
    .delete()
    .eq('id', id)
  if (error) throw error
}

export async function uploadBlogImage(file: File): Promise<string> {
  const ext = file.name.split('.').pop() ?? 'jpg'
  const path = `blog/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

  const { error } = await db().storage
    .from('design-images')
    .upload(path, file, { contentType: file.type, upsert: false })
  if (error) throw new Error(`Image upload failed: ${error.message}`)

  const { data } = db().storage.from('design-images').getPublicUrl(path)
  return data.publicUrl
}
