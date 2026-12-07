-- Add Order/Purchase link columns and updated_at to invoices (matches invoices.service.ts)

ALTER TABLE public.invoices
  ADD COLUMN IF NOT EXISTS linked_type text,
  ADD COLUMN IF NOT EXISTS linked_id uuid,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'invoices_linked_type_check'
  ) THEN
    ALTER TABLE public.invoices
      ADD CONSTRAINT invoices_linked_type_check
      CHECK (linked_type IS NULL OR linked_type IN ('order', 'purchase'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_invoices_linked ON public.invoices (linked_type, linked_id);

NOTIFY pgrst, 'reload schema';
