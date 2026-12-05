-- Fix: SELECT policy was checking raw_user_meta_data but role is in raw_app_meta_data
-- Also fix the original update/delete policies from 008 that have the same bug

-- Drop all existing policies on purchases
DROP POLICY IF EXISTS "purchases_public_insert" ON purchases;
DROP POLICY IF EXISTS "purchases_admin_select" ON purchases;
DROP POLICY IF EXISTS "Admin can update purchases" ON purchases;
DROP POLICY IF EXISTS "Admin can delete purchases" ON purchases;
DROP POLICY IF EXISTS "Anyone can submit a purchase request" ON purchases;
DROP POLICY IF EXISTS "Admin can read purchases" ON purchases;
DROP POLICY IF EXISTS "allow_anon_insert_purchases" ON purchases;

-- INSERT: anyone (anon + authenticated)
CREATE POLICY "purchases_insert"
  ON purchases FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- SELECT: admin and master roles
CREATE POLICY "purchases_select"
  ON purchases FOR SELECT
  TO authenticated
  USING (auth_role() IN ('admin', 'master'));

-- UPDATE: admin only
CREATE POLICY "purchases_update"
  ON purchases FOR UPDATE
  TO authenticated
  USING (auth_role() = 'admin')
  WITH CHECK (auth_role() = 'admin');

-- DELETE: admin only
CREATE POLICY "purchases_delete"
  ON purchases FOR DELETE
  TO authenticated
  USING (auth_role() = 'admin');
