-- Drop existing insert policies (may or may not exist)
DROP POLICY IF EXISTS "Anyone can submit a purchase request" ON purchases;
DROP POLICY IF EXISTS "allow_anon_insert_purchases" ON purchases;

-- Ensure RLS is enabled
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;

-- Recreate the INSERT policy for anonymous and authenticated users
CREATE POLICY "purchases_public_insert"
  ON purchases
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Also ensure SELECT works for admin (drop + recreate to be safe)
DROP POLICY IF EXISTS "Admin can read purchases" ON purchases;
CREATE POLICY "purchases_admin_select"
  ON purchases
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
        AND auth.users.raw_user_meta_data ->> 'role' IN ('admin', 'master')
    )
  );

-- Keep existing update/delete policies as-is
