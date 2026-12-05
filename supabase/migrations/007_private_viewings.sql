-- ============================================================
-- Migration: Private Viewings table
-- Run this in the Supabase SQL Editor
-- ============================================================

CREATE TABLE IF NOT EXISTS private_viewings (
  id          uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name   text NOT NULL,
  email       text NOT NULL,
  phone       text,
  guest_count integer NOT NULL DEFAULT 1 CHECK (guest_count BETWEEN 1 AND 6),
  preferred_date date NOT NULL,
  message     text,
  product_slug text,
  status      text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  admin_notes text,
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE private_viewings ENABLE ROW LEVEL SECURITY;

-- Public can insert (booking form on product pages)
CREATE POLICY "public_insert_viewings" ON private_viewings
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

-- Admin + master can read
CREATE POLICY "viewings_read" ON private_viewings
  FOR SELECT TO authenticated
  USING (auth_role() IN ('admin', 'master'));

-- Admin can update/delete
CREATE POLICY "viewings_update" ON private_viewings
  FOR UPDATE TO authenticated
  USING (auth_role() = 'admin') WITH CHECK (auth_role() = 'admin');

CREATE POLICY "viewings_delete" ON private_viewings
  FOR DELETE TO authenticated
  USING (auth_role() = 'admin');

-- Public can read confirmed dates (for calendar display)
CREATE POLICY "viewings_public_dates" ON private_viewings
  FOR SELECT TO anon
  USING (status IN ('confirmed', 'pending'));

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_private_viewings_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_private_viewings_updated_at
  BEFORE UPDATE ON private_viewings
  FOR EACH ROW EXECUTE FUNCTION update_private_viewings_updated_at();
