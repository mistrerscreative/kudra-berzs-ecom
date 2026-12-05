-- ============================================================
-- Migration 012: Design Library Tables + Storage Policies
-- Already applied to production via Supabase SQL Editor + API
-- This file documents the schema for reference
-- ============================================================

-- ── design_collections ──────────────────────────────────────

CREATE TABLE IF NOT EXISTS design_collections (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id         uuid NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  library_key       text NOT NULL UNIQUE DEFAULT gen_random_uuid()::text,
  name              text NOT NULL,
  story             text,
  status            text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'featured', 'archived')),
  is_public         boolean NOT NULL DEFAULT false,
  cover_image_index integer NOT NULL DEFAULT 0,
  prompt_used       text,
  selections        jsonb,
  sort_order        integer NOT NULL DEFAULT 0,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_dc_client_id   ON design_collections(client_id);
CREATE INDEX IF NOT EXISTS idx_dc_status      ON design_collections(status);
CREATE INDEX IF NOT EXISTS idx_dc_created_at  ON design_collections(created_at DESC);

ALTER TABLE design_collections ENABLE ROW LEVEL SECURITY;

-- ── design_images ───────────────────────────────────────────

CREATE TABLE IF NOT EXISTS design_images (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id uuid NOT NULL REFERENCES design_collections(id) ON DELETE CASCADE,
  image_url     text NOT NULL,
  file_name     text NOT NULL,
  sort_order    integer NOT NULL DEFAULT 0,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_di_collection_id ON design_images(collection_id);

ALTER TABLE design_images ENABLE ROW LEVEL SECURITY;

-- ── RLS policies (idempotent) ──────────────────────────────

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'auth_all_collections' AND tablename = 'design_collections') THEN
    CREATE POLICY "auth_all_collections" ON design_collections FOR ALL TO authenticated USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'auth_all_images' AND tablename = 'design_images') THEN
    CREATE POLICY "auth_all_images" ON design_images FOR ALL TO authenticated USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'anon_insert_collections' AND tablename = 'design_collections') THEN
    CREATE POLICY "anon_insert_collections" ON design_collections FOR INSERT TO anon WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'anon_select_collections' AND tablename = 'design_collections') THEN
    CREATE POLICY "anon_select_collections" ON design_collections FOR SELECT TO anon USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'anon_insert_images' AND tablename = 'design_images') THEN
    CREATE POLICY "anon_insert_images" ON design_images FOR INSERT TO anon WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'anon_select_images' AND tablename = 'design_images') THEN
    CREATE POLICY "anon_select_images" ON design_images FOR SELECT TO anon USING (true);
  END IF;
END $$;

-- ── Storage policies for design-images bucket ───────────────

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'anon_insert_design_images' AND tablename = 'objects') THEN
    CREATE POLICY "anon_insert_design_images" ON storage.objects FOR INSERT TO anon WITH CHECK (bucket_id = 'design-images');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'anon_select_design_images' AND tablename = 'objects') THEN
    CREATE POLICY "anon_select_design_images" ON storage.objects FOR SELECT TO anon USING (bucket_id = 'design-images');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'authenticated_upload_design_images' AND tablename = 'objects') THEN
    CREATE POLICY "authenticated_upload_design_images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'design-images');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'authenticated_read_design_images' AND tablename = 'objects') THEN
    CREATE POLICY "authenticated_read_design_images" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'design-images');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'authenticated_update_design_images' AND tablename = 'objects') THEN
    CREATE POLICY "authenticated_update_design_images" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'design-images') WITH CHECK (bucket_id = 'design-images');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'authenticated_delete_design_images' AND tablename = 'objects') THEN
    CREATE POLICY "authenticated_delete_design_images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'design-images');
  END IF;
END $$;

-- ── Fix: anon SELECT on clients ──
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'anon_select_clients' AND tablename = 'clients') THEN
    CREATE POLICY "anon_select_clients" ON clients FOR SELECT TO anon USING (true);
  END IF;
END $$;

-- ── updated_at trigger ──────────────────────────────────────
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_design_collections_updated_at') THEN
    CREATE TRIGGER trg_design_collections_updated_at
      BEFORE UPDATE ON design_collections FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
  END IF;
END $$;
