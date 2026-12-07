-- ============================================================
-- Admin User Operations — Run in Supabase SQL Editor
-- Fixes: admin can't update/delete other users' profiles
-- ============================================================

-- 1. Allow admin to UPDATE any profile (not just their own)
CREATE POLICY "profiles_admin_update" ON profiles
  FOR UPDATE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- 2. Allow admin to DELETE any profile
CREATE POLICY "profiles_admin_delete" ON profiles
  FOR DELETE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- 3. Function to delete a user from auth.users (cascades to profiles)
--    SECURITY DEFINER runs as the DB owner, bypassing auth restrictions
CREATE OR REPLACE FUNCTION fn_admin_delete_user(target_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  caller_role text;
BEGIN
  -- Verify caller is admin
  SELECT role::text INTO caller_role FROM profiles WHERE id = auth.uid();
  IF caller_role IS NULL OR caller_role != 'admin' THEN
    RAISE EXCEPTION 'Admin access required';
  END IF;

  -- Prevent self-deletion
  IF target_id = auth.uid() THEN
    RAISE EXCEPTION 'Cannot delete yourself';
  END IF;

  -- Detach any winning-auction pointer before deleting auth user
  UPDATE public.auctions SET winner_user_id = NULL WHERE winner_user_id = target_id;

  -- Delete from auth.users — cascades to profiles via FK
  DELETE FROM auth.users WHERE id = target_id;
END;
$$;

-- 4. Function to create a user (avoids signUp session hijack)
CREATE OR REPLACE FUNCTION fn_admin_create_user(
  user_email text,
  user_password text,
  user_name text,
  user_role text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  caller_role text;
  new_user_id uuid;
  first_name text;
  last_name text;
  clean_email text := lower(trim(user_email));
BEGIN
  -- Verify caller is admin
  SELECT role::text INTO caller_role FROM profiles WHERE id = auth.uid();
  IF caller_role IS NULL OR caller_role != 'admin' THEN
    RAISE EXCEPTION 'Admin access required';
  END IF;

  IF length(coalesce(user_password, '')) < 6 THEN
    RAISE EXCEPTION 'Password must be at least 6 characters';
  END IF;

  -- Check for duplicate email
  IF EXISTS (SELECT 1 FROM auth.users WHERE lower(email) = clean_email) THEN
    RAISE EXCEPTION 'User with this email already exists';
  END IF;

  new_user_id := gen_random_uuid();

  -- Insert into auth.users (pgcrypto for password hashing + non-null GoTrue token strings)
  INSERT INTO auth.users (
    id, instance_id, email, encrypted_password,
    email_confirmed_at, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change,
    raw_app_meta_data, raw_user_meta_data,
    aud, role
  ) VALUES (
    new_user_id,
    '00000000-0000-0000-0000-000000000000',
    clean_email,
    extensions.crypt(user_password, extensions.gen_salt('bf')),
    now(), now(), now(),
    '', '', '', '',
    jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email'), 'role', user_role),
    jsonb_build_object('name', user_name),
    'authenticated',
    'authenticated'
  );

  -- Create identity record (required by GoTrue for login)
  INSERT INTO auth.identities (
    id, user_id, provider_id, provider, identity_data,
    last_sign_in_at, created_at, updated_at
  ) VALUES (
    gen_random_uuid(), new_user_id, clean_email, 'email',
    jsonb_build_object(
      'sub', new_user_id::text,
      'email', clean_email,
      'email_verified', true,
      'phone_verified', false
    ),
    now(), now(), now()
  );

  -- Upsert profile row with name, surname, and role
  first_name := split_part(trim(user_name), ' ', 1);
  last_name := CASE
    WHEN position(' ' in trim(user_name)) > 0
    THEN substring(trim(user_name) from position(' ' in trim(user_name)) + 1)
    ELSE ''
  END;

  INSERT INTO profiles (id, email, name, surname, role)
  VALUES (new_user_id, clean_email, first_name, last_name, user_role::role_name)
  ON CONFLICT (id) DO UPDATE
    SET name = EXCLUDED.name,
        surname = EXCLUDED.surname,
        role = EXCLUDED.role;

  RETURN new_user_id;
END;
$$;
