-- ============================================================
-- Migration: Customer Accounts
-- Adds customer role, links auth users to clients, delivery fields
-- ============================================================

-- ── 1. Extend role_name enum with 'customer' ─────────────────
ALTER TYPE role_name ADD VALUE IF NOT EXISTS 'customer';

-- ── 2. Add user_id to clients (links Supabase auth user → client) ──
ALTER TABLE clients ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_clients_user_id ON clients(user_id);

-- ── 3. Add delivery address fields to clients ─────────────────
ALTER TABLE clients ADD COLUMN IF NOT EXISTS street text NOT NULL DEFAULT '';
ALTER TABLE clients ADD COLUMN IF NOT EXISTS postal_code text NOT NULL DEFAULT '';

-- ── 4. Update fn_create_profile — default role to 'customer' ──
-- Admin user creation (fn_admin_create_user) already sets role explicitly,
-- so changing the default only affects public signups.
CREATE OR REPLACE FUNCTION fn_create_profile()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles(id, email, role)
  VALUES (NEW.id, NEW.email, 'customer')
  ON CONFLICT DO NOTHING;
  RETURN NEW;
END; $$;

-- ── 5. fn_link_customer_orders — links anonymous client rows to auth user ──
-- SECURITY DEFINER so customer can update rows not yet linked to them.
CREATE OR REPLACE FUNCTION fn_link_customer_orders(p_user_id uuid, p_email text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE clients
  SET user_id = p_user_id
  WHERE lower(email) = lower(p_email)
    AND user_id IS NULL;
END; $$;

-- ── 6. Ensure auth_role() helper exists (from migration 001) ──
CREATE OR REPLACE FUNCTION public.auth_role()
RETURNS text LANGUAGE sql STABLE
AS $$ SELECT coalesce(auth.jwt()->'app_metadata'->>'role', 'customer') $$;

-- ── 7. RLS policies for customer role ─────────────────────────

-- Customers can read their own client rows
CREATE POLICY "customers_read_own_clients" ON clients
  FOR SELECT TO authenticated
  USING (public.auth_role() = 'customer' AND user_id = auth.uid());

-- Customers can update their own client row (profile/delivery info)
CREATE POLICY "customers_update_own_clients" ON clients
  FOR UPDATE TO authenticated
  USING (public.auth_role() = 'customer' AND user_id = auth.uid())
  WITH CHECK (public.auth_role() = 'customer' AND user_id = auth.uid());

-- Customers can read their own orders (via client_id → user_id link)
CREATE POLICY "customers_read_own_orders" ON orders
  FOR SELECT TO authenticated
  USING (
    public.auth_role() = 'customer'
    AND client_id IN (SELECT id FROM clients WHERE user_id = auth.uid())
  );

-- Customers can read status history for their own orders
CREATE POLICY "customers_read_own_osh" ON order_status_history
  FOR SELECT TO authenticated
  USING (
    public.auth_role() = 'customer'
    AND order_id IN (
      SELECT o.id FROM orders o
      JOIN clients c ON c.id = o.client_id
      WHERE c.user_id = auth.uid()
    )
  );
