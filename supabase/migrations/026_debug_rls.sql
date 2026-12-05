CREATE OR REPLACE FUNCTION public.debug_all_policies()
RETURNS TABLE(tbl text, policyname text, cmd text, roles text[], qual text, with_check text)
LANGUAGE sql SECURITY DEFINER
AS $$
  SELECT tablename::text, policyname::text, cmd::text, roles::text[], qual::text, with_check::text
  FROM pg_policies
  WHERE tablename IN ('clients', 'design_collections', 'design_images')
  ORDER BY tablename, policyname;
$$;
