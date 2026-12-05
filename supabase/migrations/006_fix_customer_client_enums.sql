-- ============================================================
-- Migration: Fix enum values in fn_ensure_customer_client
-- 'website' → 'other' (valid client_source), 'active' → 'lead' (valid client_status)
-- ============================================================

CREATE OR REPLACE FUNCTION fn_ensure_customer_client(
  p_user_id uuid,
  p_email text,
  p_full_name text
)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM clients WHERE user_id = p_user_id) THEN
    INSERT INTO clients(full_name, email, phone, city, country, street, postal_code, user_id, preferred_contact, source, status)
    VALUES (p_full_name, p_email, '', '', '', '', '', p_user_id, 'email', 'other', 'lead');
  END IF;
END; $$;
