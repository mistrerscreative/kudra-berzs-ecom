-- Add shipping-related fields to products for rate calculation
ALTER TABLE products
  ADD COLUMN IF NOT EXISTS weight_kg numeric(8,2),
  ADD COLUMN IF NOT EXISTS length_cm numeric(8,2),
  ADD COLUMN IF NOT EXISTS width_cm numeric(8,2),
  ADD COLUMN IF NOT EXISTS height_cm numeric(8,2);
