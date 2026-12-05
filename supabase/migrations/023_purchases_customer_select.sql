-- Allow customers to read their own purchases (by matching email)
-- This enables the Account page to show purchases to the customer who made them

-- Drop and recreate SELECT policy to include customer access
DROP POLICY IF EXISTS "purchases_select" ON purchases;

-- SELECT: admin/master can read ALL, authenticated users can read their own (by email)
CREATE POLICY "purchases_select"
  ON purchases FOR SELECT
  TO authenticated
  USING (
    auth_role() IN ('admin', 'master')
    OR customer_email = auth.jwt()->'user_metadata'->>'email'
  );

-- Also allow anon users to read their own purchases by email (for non-logged-in checkout flow)
-- Not adding this since purchases page requires auth
