-- Allow anonymous users to insert purchases (public checkout form)
CREATE POLICY "allow_anon_insert_purchases"
  ON purchases
  FOR INSERT
  TO anon
  WITH CHECK (true);
