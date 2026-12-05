-- ============================================================
-- Migration: Role-Based RLS + Order Number Race Fix
-- Run this in the Supabase SQL Editor
-- ============================================================

-- ── 1. Store user role in JWT claims ────────────────────────
-- This function copies the role from profiles into the JWT
-- so RLS policies can check it without querying profiles.

CREATE OR REPLACE FUNCTION fn_set_user_role_claim()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Update the raw_app_meta_data in auth.users to include the role
  UPDATE auth.users
  SET raw_app_meta_data = raw_app_meta_data || jsonb_build_object('role', NEW.role::text)
  WHERE id = NEW.id;
  RETURN NEW;
END; $$;

-- Fire on profile insert and role update
CREATE TRIGGER trg_set_role_claim_insert
  AFTER INSERT ON profiles FOR EACH ROW EXECUTE FUNCTION fn_set_user_role_claim();

CREATE TRIGGER trg_set_role_claim_update
  AFTER UPDATE OF role ON profiles FOR EACH ROW EXECUTE FUNCTION fn_set_user_role_claim();

-- Backfill existing users (run once)
DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN SELECT id, role FROM profiles LOOP
    UPDATE auth.users
    SET raw_app_meta_data = raw_app_meta_data || jsonb_build_object('role', r.role::text)
    WHERE id = r.id;
  END LOOP;
END $$;

-- ── Helper to get current user role from JWT ────────────────
CREATE OR REPLACE FUNCTION auth_role()
RETURNS text LANGUAGE sql STABLE
AS $$ SELECT coalesce(auth.jwt()->'app_metadata'->>'role', 'warehouse') $$;

-- ── 2. Drop old permissive policies ─────────────────────────

DROP POLICY IF EXISTS "auth_all" ON clients;
DROP POLICY IF EXISTS "auth_all" ON orders;
DROP POLICY IF EXISTS "auth_all" ON order_status_history;
DROP POLICY IF EXISTS "auth_all" ON order_activity_log;
DROP POLICY IF EXISTS "auth_all" ON order_messages;
DROP POLICY IF EXISTS "auth_all" ON suppliers;
DROP POLICY IF EXISTS "auth_all" ON inventory_items;
DROP POLICY IF EXISTS "auth_all" ON inventory_action_log;
DROP POLICY IF EXISTS "auth_all" ON order_list_items;
DROP POLICY IF EXISTS "auth_all" ON invoices;
DROP POLICY IF EXISTS "auth_all" ON invoice_line_items;
DROP POLICY IF EXISTS "auth_all" ON role_activity_log;
DROP POLICY IF EXISTS "auth_all" ON company_settings;
DROP POLICY IF EXISTS "profiles_read" ON profiles;
DROP POLICY IF EXISTS "profiles_insert" ON profiles;
DROP POLICY IF EXISTS "profiles_update" ON profiles;

-- ── 3. New role-based policies ──────────────────────────────

-- profiles: everyone reads, only own row update, admin can update all
CREATE POLICY "profiles_select" ON profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "profiles_insert" ON profiles FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE TO authenticated
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE POLICY "profiles_admin_update" ON profiles FOR UPDATE TO authenticated
  USING (auth_role() = 'admin') WITH CHECK (auth_role() = 'admin');
CREATE POLICY "profiles_admin_delete" ON profiles FOR DELETE TO authenticated
  USING (auth_role() = 'admin');

-- clients: admin + master can read/write, warehouse no access
CREATE POLICY "clients_read" ON clients FOR SELECT TO authenticated
  USING (auth_role() IN ('admin', 'master'));
CREATE POLICY "clients_write" ON clients FOR INSERT TO authenticated
  WITH CHECK (auth_role() IN ('admin', 'master'));
CREATE POLICY "clients_update" ON clients FOR UPDATE TO authenticated
  USING (auth_role() IN ('admin', 'master')) WITH CHECK (auth_role() IN ('admin', 'master'));
CREATE POLICY "clients_delete" ON clients FOR DELETE TO authenticated
  USING (auth_role() = 'admin');

-- orders: admin + master can read/write, warehouse no access
CREATE POLICY "orders_read" ON orders FOR SELECT TO authenticated
  USING (auth_role() IN ('admin', 'master'));
CREATE POLICY "orders_write" ON orders FOR INSERT TO authenticated
  WITH CHECK (auth_role() IN ('admin', 'master'));
CREATE POLICY "orders_update" ON orders FOR UPDATE TO authenticated
  USING (auth_role() IN ('admin', 'master')) WITH CHECK (auth_role() IN ('admin', 'master'));
CREATE POLICY "orders_delete" ON orders FOR DELETE TO authenticated
  USING (auth_role() = 'admin');

-- order history/activity/messages: same as orders
CREATE POLICY "osh_read" ON order_status_history FOR SELECT TO authenticated
  USING (auth_role() IN ('admin', 'master'));
CREATE POLICY "osh_write" ON order_status_history FOR ALL TO authenticated
  USING (auth_role() IN ('admin', 'master')) WITH CHECK (auth_role() IN ('admin', 'master'));

CREATE POLICY "oal_read" ON order_activity_log FOR SELECT TO authenticated
  USING (auth_role() IN ('admin', 'master'));
CREATE POLICY "oal_write" ON order_activity_log FOR ALL TO authenticated
  USING (auth_role() IN ('admin', 'master')) WITH CHECK (auth_role() IN ('admin', 'master'));

CREATE POLICY "om_read" ON order_messages FOR SELECT TO authenticated
  USING (auth_role() IN ('admin', 'master'));
CREATE POLICY "om_write" ON order_messages FOR ALL TO authenticated
  USING (auth_role() IN ('admin', 'master')) WITH CHECK (auth_role() IN ('admin', 'master'));

-- suppliers: admin + master + warehouse can read, admin can write
CREATE POLICY "suppliers_read" ON suppliers FOR SELECT TO authenticated
  USING (auth_role() IN ('admin', 'master', 'warehouse'));
CREATE POLICY "suppliers_write" ON suppliers FOR INSERT TO authenticated
  WITH CHECK (auth_role() = 'admin');
CREATE POLICY "suppliers_update" ON suppliers FOR UPDATE TO authenticated
  USING (auth_role() = 'admin') WITH CHECK (auth_role() = 'admin');
CREATE POLICY "suppliers_delete" ON suppliers FOR DELETE TO authenticated
  USING (auth_role() = 'admin');

-- inventory: all roles can read, admin can write
CREATE POLICY "inv_read" ON inventory_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "inv_write" ON inventory_items FOR INSERT TO authenticated
  WITH CHECK (auth_role() IN ('admin', 'master'));
CREATE POLICY "inv_update" ON inventory_items FOR UPDATE TO authenticated
  USING (auth_role() IN ('admin', 'master')) WITH CHECK (auth_role() IN ('admin', 'master'));
CREATE POLICY "inv_delete" ON inventory_items FOR DELETE TO authenticated
  USING (auth_role() = 'admin');

CREATE POLICY "ial_read" ON inventory_action_log FOR SELECT TO authenticated USING (true);
CREATE POLICY "ial_write" ON inventory_action_log FOR INSERT TO authenticated WITH CHECK (true);

-- order list items: admin + master can read/write
CREATE POLICY "oli_read" ON order_list_items FOR SELECT TO authenticated
  USING (auth_role() IN ('admin', 'master'));
CREATE POLICY "oli_write" ON order_list_items FOR ALL TO authenticated
  USING (auth_role() IN ('admin', 'master')) WITH CHECK (auth_role() IN ('admin', 'master'));

-- invoices: admin only
CREATE POLICY "inv_invoices_read" ON invoices FOR SELECT TO authenticated
  USING (auth_role() = 'admin');
CREATE POLICY "inv_invoices_write" ON invoices FOR ALL TO authenticated
  USING (auth_role() = 'admin') WITH CHECK (auth_role() = 'admin');

CREATE POLICY "ili_read" ON invoice_line_items FOR SELECT TO authenticated
  USING (auth_role() = 'admin');
CREATE POLICY "ili_write" ON invoice_line_items FOR ALL TO authenticated
  USING (auth_role() = 'admin') WITH CHECK (auth_role() = 'admin');

-- role activity log: admin only
CREATE POLICY "ral_read" ON role_activity_log FOR SELECT TO authenticated
  USING (auth_role() = 'admin');
CREATE POLICY "ral_write" ON role_activity_log FOR ALL TO authenticated
  USING (auth_role() = 'admin') WITH CHECK (auth_role() = 'admin');

-- company settings: admin only
CREATE POLICY "cs_read" ON company_settings FOR SELECT TO authenticated
  USING (auth_role() = 'admin');
CREATE POLICY "cs_write" ON company_settings FOR ALL TO authenticated
  USING (auth_role() = 'admin') WITH CHECK (auth_role() = 'admin');

-- Keep public insert policies for landing page
-- (already exist: public_insert_clients, public_insert_orders)

-- ── 4. Fix order number race condition ──────────────────────
-- Use advisory lock to prevent duplicate order numbers

CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS text LANGUAGE plpgsql AS $$
DECLARE
  today text    := to_char(now(), 'YYYYMMDD');
  seq   integer;
BEGIN
  -- Advisory lock prevents concurrent calls from getting the same count
  PERFORM pg_advisory_xact_lock(hashtext('order_number_' || today));
  SELECT COUNT(*) + 1 INTO seq
  FROM orders
  WHERE order_number LIKE 'CH-' || today || '-%';
  RETURN 'CH-' || today || '-' || LPAD(seq::text, 3, '0');
END; $$;

-- ── 5. Fix fn_create_profile search_path ────────────────────

CREATE OR REPLACE FUNCTION fn_create_profile()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles(id, email)
  VALUES (NEW.id, NEW.email)
  ON CONFLICT DO NOTHING;
  RETURN NEW;
END; $$;
