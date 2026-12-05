CREATE OR REPLACE FUNCTION public.debug_purchases_policies()
RETURNS TABLE(policyname text, cmd text, roles text[], qual text, with_check text)
LANGUAGE sql SECURITY DEFINER
AS $$
  SELECT policyname::text, cmd::text, roles::text[], qual::text, with_check::text
  FROM pg_policies
  WHERE tablename = 'purchases';
$$;
