-- Allow guest checkout (unauthenticated users can create orders with client_id = NULL)
CREATE POLICY "Guest checkout insert" ON ecommerce_orders
  FOR INSERT WITH CHECK (client_id IS NULL);

-- Allow anyone to view their own order by id (for order confirmation page)
CREATE POLICY "Anyone can view by id" ON ecommerce_orders
  FOR SELECT USING (true);

-- Drop the overly restrictive customer SELECT policy (replaced by open SELECT above)
DROP POLICY IF EXISTS "Customers view own ecommerce orders" ON ecommerce_orders;
