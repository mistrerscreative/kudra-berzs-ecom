-- Add translations JSONB column to blog_posts
ALTER TABLE public.blog_posts
  ADD COLUMN IF NOT EXISTS translations jsonb DEFAULT '{}' NOT NULL;
