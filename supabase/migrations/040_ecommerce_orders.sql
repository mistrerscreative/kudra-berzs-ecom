-- E-commerce orders table
CREATE TABLE IF NOT EXISTS ecommerce_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL,
  client_id uuid REFERENCES clients(id),
  status text NOT NULL DEFAULT 'pending_payment',
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  subtotal numeric(10,2) NOT NULL,
  shipping_cost numeric(10,2),
  shipping_method text,
  shipping_tracking text,
  vat_percent numeric(5,2) DEFAULT 21,
  vat_amount numeric(10,2),
  total numeric(10,2) NOT NULL,

  -- Stripe
  stripe_payment_intent_id text,
  stripe_charge_id text,

  -- Shipping address
  shipping_name text,
  shipping_email text,
  shipping_phone text,
  shipping_street text,
  shipping_city text,
  shipping_postal_code text,
  shipping_country text,

  -- DPD
  dpd_parcel_id text,
  dpd_label_url text,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE ecommerce_orders ENABLE ROW LEVEL SECURITY;

-- Customers can view own orders
CREATE POLICY "Customers view own ecommerce orders" ON ecommerce_orders
  FOR SELECT USING (
    client_id IN (SELECT id FROM clients WHERE user_id = auth.uid())
  );

-- Customers can insert their own orders
CREATE POLICY "Customers create own ecommerce orders" ON ecommerce_orders
  FOR INSERT WITH CHECK (
    client_id IN (SELECT id FROM clients WHERE user_id = auth.uid())
  );

-- Admins full access
CREATE POLICY "Admins full ecommerce orders access" ON ecommerce_orders
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'master'))
  );

-- Indexes
CREATE INDEX IF NOT EXISTS idx_ecommerce_orders_client ON ecommerce_orders(client_id);
CREATE INDEX IF NOT EXISTS idx_ecommerce_orders_status ON ecommerce_orders(status);
CREATE INDEX IF NOT EXISTS idx_ecommerce_orders_stripe ON ecommerce_orders(stripe_payment_intent_id);

-- Auto-generate order number
CREATE OR REPLACE FUNCTION generate_ecommerce_order_number()
RETURNS trigger AS $$
DECLARE
  next_num int;
BEGIN
  SELECT COALESCE(MAX(CAST(SUBSTRING(order_number FROM 5) AS int)), 0) + 1
  INTO next_num
  FROM ecommerce_orders;
  NEW.order_number := 'ECO-' || LPAD(next_num::text, 6, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_ecommerce_order_number
  BEFORE INSERT ON ecommerce_orders
  FOR EACH ROW
  WHEN (NEW.order_number IS NULL OR NEW.order_number = '')
  EXECUTE FUNCTION generate_ecommerce_order_number();

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION fn_ecommerce_orders_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_ecommerce_orders_updated
  BEFORE UPDATE ON ecommerce_orders
  FOR EACH ROW
  EXECUTE FUNCTION fn_ecommerce_orders_updated_at();
