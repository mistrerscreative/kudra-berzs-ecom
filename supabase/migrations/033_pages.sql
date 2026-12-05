-- Pages table: CMS-like control over public-facing pages
CREATE TABLE IF NOT EXISTS public.pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  route text NOT NULL,
  sections jsonb NOT NULL DEFAULT '[]',
  translations jsonb NOT NULL DEFAULT '{}',
  is_published boolean DEFAULT true,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- RLS
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read published pages"
  ON public.pages FOR SELECT
  USING (is_published = true);

CREATE POLICY "Authenticated users can manage pages"
  ON public.pages FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);
