-- Add vat_percent column to orders table
-- Default 21% (Latvia standard VAT rate), editable per order
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS vat_percent integer NOT NULL DEFAULT 21
  CHECK (vat_percent BETWEEN 0 AND 100);
