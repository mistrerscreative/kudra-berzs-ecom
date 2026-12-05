-- Product Collections table
CREATE TABLE IF NOT EXISTS product_collections (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  image TEXT,
  is_published BOOLEAN DEFAULT true NOT NULL,
  sort_order INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE product_collections ENABLE ROW LEVEL SECURITY;

-- RLS policies (idempotent)
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can read published collections' AND tablename = 'product_collections') THEN
    CREATE POLICY "Public can read published collections"
      ON product_collections FOR SELECT
      USING (is_published = true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Authenticated users full access on collections' AND tablename = 'product_collections') THEN
    CREATE POLICY "Authenticated users full access on collections"
      ON product_collections FOR ALL
      TO authenticated
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;

-- updated_at trigger
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_product_collections_updated_at') THEN
    CREATE TRIGGER trg_product_collections_updated_at
      BEFORE UPDATE ON product_collections FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
  END IF;
END $$;
