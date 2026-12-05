-- Languages table: dynamic language management
CREATE TABLE IF NOT EXISTS public.languages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  api_code text NOT NULL,
  label text NOT NULL,
  flag text NOT NULL,
  locale text NOT NULL,
  is_default boolean DEFAULT false,
  is_active boolean DEFAULT true,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Seed with current 8 languages
INSERT INTO public.languages (code, api_code, label, flag, locale, is_default, is_active, sort_order)
VALUES
  ('EN', 'en', 'English',   '🇬🇧', 'en-US', true,  true, 0),
  ('DE', 'de', 'Deutsch',   '🇩🇪', 'de-DE', false, true, 1),
  ('LV', 'lv', 'Latviešu',  '🇱🇻', 'lv-LV', false, true, 2),
  ('PL', 'pl', 'Polski',    '🇵🇱', 'pl-PL', false, true, 3),
  ('RU', 'ru', 'Русский',   '🇷🇺', 'ru-RU', false, true, 4),
  ('DK', 'da', 'Dansk',     '🇩🇰', 'da-DK', false, true, 5),
  ('NO', 'no', 'Norsk',     '🇳🇴', 'nb-NO', false, true, 6),
  ('SE', 'sv', 'Svenska',   '🇸🇪', 'sv-SE', false, true, 7)
ON CONFLICT (code) DO NOTHING;

-- RLS
ALTER TABLE public.languages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active languages"
  ON public.languages FOR SELECT
  USING (is_active = true);

CREATE POLICY "Authenticated users can manage languages"
  ON public.languages FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);
