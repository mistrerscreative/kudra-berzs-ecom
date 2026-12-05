-- App-level settings (key-value store)
CREATE TABLE IF NOT EXISTS app_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '""',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Seed default purchase mode
INSERT INTO app_settings (key, value) VALUES
  ('purchase_mode', '"inquiry"')
ON CONFLICT (key) DO NOTHING;

-- RLS
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- Anyone can read settings (needed on public side to know which mode)
CREATE POLICY "Anyone can read settings" ON app_settings FOR SELECT USING (true);

-- Only admins can update
CREATE POLICY "Admins can update settings" ON app_settings FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'master'))
);
