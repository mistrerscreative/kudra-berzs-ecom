-- Add translations JSONB column to products and product_collections
-- Structure: { "DE": { "name": "...", "description": ["..."] }, "LV": { ... } }

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS translations jsonb DEFAULT '{}' NOT NULL;

ALTER TABLE public.product_collections
  ADD COLUMN IF NOT EXISTS translations jsonb DEFAULT '{}' NOT NULL;
