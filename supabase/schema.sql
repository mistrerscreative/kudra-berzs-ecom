-- ============================================================
-- Sundun E-Commerce — Supabase Schema
-- Run this entire file in the Supabase SQL Editor
-- ============================================================

-- ── Enum Types ────────────────────────────────────────────────

CREATE TYPE role_name          AS ENUM ('admin', 'master', 'warehouse');
CREATE TYPE contact_preference AS ENUM ('phone', 'email', 'messenger');
CREATE TYPE client_source      AS ENUM ('google', 'instagram', 'referral', 'other');
CREATE TYPE client_status      AS ENUM ('lead', 'client', 'inactive');
CREATE TYPE order_status       AS ENUM (
  'new', 'awaiting_price', 'price_sent', 'order_confirmed',
  'awaiting_payment', 'in_production', 'awaiting_shipping',
  'shipped', 'received', 'problem'
);
CREATE TYPE wood_type          AS ENUM ('oak', 'walnut', 'pine', 'ash', 'custom');
CREATE TYPE style_type         AS ENUM ('rustic', 'modern', 'classic', 'vintage', 'custom');
CREATE TYPE color_type         AS ENUM ('natural', 'dark-walnut', 'charcoal', 'whitewash', 'custom');
CREATE TYPE hardware_type      AS ENUM ('brass', 'matte-black', 'iron', 'vintage-bronze', 'custom');
CREATE TYPE decoration_type    AS ENUM ('minimal', 'carved-panels', 'metal-corners', 'ornamental', 'custom');
CREATE TYPE message_sender     AS ENUM ('admin', 'system');
CREATE TYPE supplier_status    AS ENUM ('active', 'inactive', 'blacklisted');
CREATE TYPE invoice_status     AS ENUM ('draft', 'sent', 'paid', 'overdue', 'cancelled');
CREATE TYPE invoice_lang       AS ENUM ('lv', 'en');
CREATE TYPE inventory_action   AS ENUM ('create', 'update', 'delete');

-- ── profiles ──────────────────────────────────────────────────
-- Extends auth.users. Auto-created on signup via trigger.

CREATE TABLE profiles (
  id          uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name        text NOT NULL DEFAULT '',
  surname     text NOT NULL DEFAULT '',
  email       text NOT NULL,
  phone       text NOT NULL DEFAULT '',
  contract    text NOT NULL DEFAULT '',
  role        role_name NOT NULL DEFAULT 'warehouse',
  last_active timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Auto-create profile row when a new auth user signs up
CREATE OR REPLACE FUNCTION fn_create_profile()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO profiles(id, email)
  VALUES (NEW.id, NEW.email)
  ON CONFLICT DO NOTHING;
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_create_profile
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION fn_create_profile();

-- ── clients ───────────────────────────────────────────────────

CREATE TABLE clients (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name         text NOT NULL,
  phone             text NOT NULL DEFAULT '',
  email             text NOT NULL DEFAULT '',
  city              text NOT NULL DEFAULT '',
  country           text NOT NULL DEFAULT '',
  preferred_contact contact_preference NOT NULL DEFAULT 'email',
  source            client_source NOT NULL DEFAULT 'other',
  status            client_status NOT NULL DEFAULT 'lead',
  notes             text,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_clients_status     ON clients(status);
CREATE INDEX idx_clients_created_at ON clients(created_at DESC);
CREATE INDEX idx_clients_fts        ON clients
  USING gin(to_tsvector('simple', full_name || ' ' || email || ' ' || phone));

-- ── orders ────────────────────────────────────────────────────

CREATE TABLE orders (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number     text NOT NULL UNIQUE,
  client_id        uuid NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
  status           order_status    NOT NULL DEFAULT 'new',
  wood             wood_type       NOT NULL,
  style            style_type      NOT NULL,
  color            color_type      NOT NULL,
  hardware         hardware_type   NOT NULL,
  decoration       decoration_type NOT NULL,
  design_image_url text,
  special_requests text,
  quoted_price     integer,          -- cents; null = not yet quoted
  delivery_price   integer,          -- cents; null = not yet set
  vat_percent      integer NOT NULL DEFAULT 21 CHECK (vat_percent BETWEEN 0 AND 100),
  utm_source       text,
  utm_medium       text,
  utm_campaign     text,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_orders_client_id   ON orders(client_id);
CREATE INDEX idx_orders_status      ON orders(status);
CREATE INDEX idx_orders_created_at  ON orders(created_at DESC);
CREATE INDEX idx_orders_number      ON orders(order_number);
CREATE INDEX idx_orders_status_date ON orders(status, created_at DESC);

-- Generate sequential order number: CH-YYYYMMDD-NNN
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS text LANGUAGE plpgsql AS $$
DECLARE
  today text    := to_char(now(), 'YYYYMMDD');
  seq   integer;
BEGIN
  SELECT COUNT(*) + 1 INTO seq
  FROM orders
  WHERE order_number LIKE 'CH-' || today || '-%';
  RETURN 'CH-' || today || '-' || LPAD(seq::text, 3, '0');
END; $$;

-- ── order_status_history ──────────────────────────────────────

CREATE TABLE order_status_history (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id    uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  from_status order_status,
  to_status   order_status NOT NULL,
  changed_by  uuid REFERENCES profiles(id) ON DELETE SET NULL,
  note        text,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_osh_order_created ON order_status_history(order_id, created_at DESC);

-- Auto-log initial status on order INSERT
CREATE OR REPLACE FUNCTION fn_log_initial_order_status()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO order_status_history(order_id, from_status, to_status)
  VALUES (NEW.id, NULL, NEW.status);
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_order_initial_status
  AFTER INSERT ON orders FOR EACH ROW EXECUTE FUNCTION fn_log_initial_order_status();

-- Auto-log status changes on order UPDATE
CREATE OR REPLACE FUNCTION fn_log_order_status_change()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO order_status_history(order_id, from_status, to_status)
    VALUES (NEW.id, OLD.status, NEW.status);
  END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_order_status_change
  AFTER UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION fn_log_order_status_change();

-- ── order_activity_log ────────────────────────────────────────

CREATE TABLE order_activity_log (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id   uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  changed_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  field      text NOT NULL,
  from_value text,
  to_value   text,
  note       text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_oal_order_created ON order_activity_log(order_id, created_at DESC);

-- ── order_messages ────────────────────────────────────────────

CREATE TABLE order_messages (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id    uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  sender_type message_sender NOT NULL DEFAULT 'admin',
  sender_id   uuid REFERENCES profiles(id) ON DELETE SET NULL,
  message     text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_om_order_created ON order_messages(order_id, created_at ASC);

-- ── suppliers ─────────────────────────────────────────────────

CREATE TABLE suppliers (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name    text NOT NULL,
  website         text NOT NULL DEFAULT '',
  country         text NOT NULL DEFAULT '',
  address         text NOT NULL DEFAULT '',
  phone           text NOT NULL DEFAULT '',
  manager_name    text NOT NULL DEFAULT '',
  manager_contact text NOT NULL DEFAULT '',
  discount        text NOT NULL DEFAULT '',
  payment_terms   text NOT NULL DEFAULT '',
  min_order_value integer,
  delivery_time   text NOT NULL DEFAULT '',
  shipping_from   text NOT NULL DEFAULT '',
  incoterms       text NOT NULL DEFAULT '',
  items_offered   text[] NOT NULL DEFAULT '{}',
  agreement       text NOT NULL DEFAULT '',
  notes           text NOT NULL DEFAULT '',
  status          supplier_status NOT NULL DEFAULT 'active',
  date_added      timestamptz NOT NULL DEFAULT now(),
  last_order_date timestamptz
);

CREATE INDEX idx_suppliers_status  ON suppliers(status);
CREATE INDEX idx_suppliers_country ON suppliers(country);
CREATE INDEX idx_suppliers_fts     ON suppliers
  USING gin(to_tsvector('simple', company_name));

-- ── inventory_items ───────────────────────────────────────────

CREATE TABLE inventory_items (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item           text NOT NULL,
  quantity       integer NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  position       text NOT NULL DEFAULT '',
  weight         text NOT NULL DEFAULT '',
  length         text NOT NULL DEFAULT '',
  color          text NOT NULL DEFAULT '',
  form           text NOT NULL DEFAULT '',
  supplier_id    uuid REFERENCES suppliers(id) ON DELETE SET NULL,
  price_per_unit integer NOT NULL DEFAULT 0 CHECK (price_per_unit >= 0),
  date_added     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_inv_supplier_id ON inventory_items(supplier_id);
CREATE INDEX idx_inv_date_added  ON inventory_items(date_added DESC);
CREATE INDEX idx_inv_item_fts    ON inventory_items
  USING gin(to_tsvector('simple', item));

-- ── inventory_action_log ──────────────────────────────────────

CREATE TABLE inventory_action_log (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id    uuid REFERENCES inventory_items(id) ON DELETE SET NULL,
  item_name  text NOT NULL,
  action     inventory_action NOT NULL,
  changed_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  field      text,
  from_value text,
  to_value   text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_ial_created_at ON inventory_action_log(created_at DESC);
CREATE INDEX idx_ial_item_id    ON inventory_action_log(item_id);

-- ── order_list_items ──────────────────────────────────────────

CREATE TABLE order_list_items (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item       text NOT NULL,
  quantity   integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
  position   text NOT NULL DEFAULT '',
  weight     text NOT NULL DEFAULT '',
  length     text NOT NULL DEFAULT '',
  color      text NOT NULL DEFAULT '',
  form       text NOT NULL DEFAULT '',
  comments   text NOT NULL DEFAULT '',
  date_added timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_oli_date_added ON order_list_items(date_added DESC);

-- ── invoices ──────────────────────────────────────────────────

CREATE TABLE invoices (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number    text NOT NULL UNIQUE,
  client_id         uuid REFERENCES clients(id) ON DELETE SET NULL,
  client_name       text NOT NULL,
  client_email      text NOT NULL DEFAULT '',
  client_address    text NOT NULL DEFAULT '',
  client_reg_number text NOT NULL DEFAULT '',
  seller_name       text NOT NULL DEFAULT 'Sundun SIA',
  seller_address    text NOT NULL DEFAULT '',
  seller_reg_number text NOT NULL DEFAULT '',
  seller_bank       text NOT NULL DEFAULT '',
  seller_iban       text NOT NULL DEFAULT '',
  vat_percent       integer NOT NULL DEFAULT 21 CHECK (vat_percent BETWEEN 0 AND 100),
  status            invoice_status NOT NULL DEFAULT 'draft',
  issue_date        date NOT NULL DEFAULT CURRENT_DATE,
  due_date          date,
  notes             text NOT NULL DEFAULT '',
  lang              invoice_lang NOT NULL DEFAULT 'en',
  created_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_invoices_client_id  ON invoices(client_id);
CREATE INDEX idx_invoices_status     ON invoices(status);
CREATE INDEX idx_invoices_issue_date ON invoices(issue_date DESC);
CREATE INDEX idx_invoices_number     ON invoices(invoice_number);

-- ── invoice_line_items ────────────────────────────────────────

CREATE TABLE invoice_line_items (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id  uuid NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  description text NOT NULL DEFAULT '',
  quantity    integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit_price  integer NOT NULL DEFAULT 0,
  sort_order  integer NOT NULL DEFAULT 0
);

CREATE INDEX idx_ili_invoice_id ON invoice_line_items(invoice_id, sort_order ASC);

-- ── role_activity_log ─────────────────────────────────────────

CREATE TABLE role_activity_log (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  changed_by  uuid REFERENCES profiles(id) ON DELETE SET NULL,
  target_user uuid REFERENCES profiles(id) ON DELETE SET NULL,
  field       text NOT NULL,
  from_value  text NOT NULL DEFAULT '',
  to_value    text NOT NULL DEFAULT '',
  changed_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_ral_changed_at  ON role_activity_log(changed_at DESC);
CREATE INDEX idx_ral_changed_by  ON role_activity_log(changed_by);
CREATE INDEX idx_ral_target_user ON role_activity_log(target_user);

-- ── company_settings ──────────────────────────────────────────

CREATE TABLE company_settings (
  id          integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  name        text NOT NULL DEFAULT 'Sundun SIA',
  address     text NOT NULL DEFAULT '',
  reg_number  text NOT NULL DEFAULT '',
  bank        text NOT NULL DEFAULT '',
  iban        text NOT NULL DEFAULT '',
  vat_percent integer NOT NULL DEFAULT 21,
  updated_at  timestamptz NOT NULL DEFAULT now()
);

INSERT INTO company_settings DEFAULT VALUES;

-- ── updated_at triggers ───────────────────────────────────────

CREATE OR REPLACE FUNCTION fn_set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER trg_clients_updated_at
  BEFORE UPDATE ON clients FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

-- ── Row-Level Security ────────────────────────────────────────

ALTER TABLE profiles             ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients              ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders               ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_activity_log   ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_messages       ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers            ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_items      ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_action_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_list_items     ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices             ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_line_items   ENABLE ROW LEVEL SECURITY;
ALTER TABLE role_activity_log    ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_settings     ENABLE ROW LEVEL SECURITY;

-- Authenticated users: full access to all tables
CREATE POLICY "auth_all" ON clients              FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all" ON orders               FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all" ON order_status_history FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all" ON order_activity_log   FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all" ON order_messages       FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all" ON suppliers            FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all" ON inventory_items      FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all" ON inventory_action_log FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all" ON order_list_items     FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all" ON invoices             FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all" ON invoice_line_items   FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all" ON role_activity_log    FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all" ON company_settings     FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- profiles: read all, update own row only
CREATE POLICY "profiles_read"   ON profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "profiles_insert" ON profiles FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "profiles_update" ON profiles FOR UPDATE TO authenticated
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- Public (anon): insert clients + orders from the landing page constructor
CREATE POLICY "public_insert_clients" ON clients FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "public_insert_orders"  ON orders  FOR INSERT TO anon  WITH CHECK (true);

-- Enable realtime on order_messages for live comments
ALTER PUBLICATION supabase_realtime ADD TABLE order_messages;
