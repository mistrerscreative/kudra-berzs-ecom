-- ============================================================
-- Migration: Auto-create client row for customer registrations
-- ============================================================

-- SECURITY DEFINER function to ensure a client row exists for a customer.
-- Called after registration / login so the customer has a profile to edit
-- and appears in the admin /clients page.
CREATE OR REPLACE FUNCTION fn_ensure_customer_client(
  p_user_id uuid,
  p_email text,
  p_full_name text
)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only create if no client row is linked to this user yet
  IF NOT EXISTS (SELECT 1 FROM clients WHERE user_id = p_user_id) THEN
    INSERT INTO clients(full_name, email, phone, city, country, street, postal_code, user_id, preferred_contact, source, status)
    VALUES (p_full_name, p_email, '', '', '', '', '', p_user_id, 'email', 'other', 'lead');
  END IF;
END; $$;
