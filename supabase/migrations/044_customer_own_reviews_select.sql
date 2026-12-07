-- ============================================================
-- Migration 044: Allow customers to view their own submitted reviews
-- ============================================================

DROP POLICY IF EXISTS "Customers can read own reviews" ON public.reviews;
CREATE POLICY "Customers can read own reviews"
  ON public.reviews FOR SELECT
  TO authenticated
  USING (lower(customer_email) = lower(coalesce(auth.jwt() ->> 'email', '')));
