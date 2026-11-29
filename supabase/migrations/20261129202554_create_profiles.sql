-- Migration: 20261130000001_create_profiles
-- Purpose: Establish the authenticated user profile foundation for Carey with Row Level Security,
-- least-privilege column grants, immutable-role enforcement, and safe auth.users signup sync.
-- Idempotent where safe; never drops or truncates existing user data.

-- 0. Private schema for internal trigger helpers (keeps SECURITY DEFINER functions out of exposed schemas)
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;

-- 1. Create public.profiles linked 1:1 to auth.users
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT 'Family Member'
    CONSTRAINT profiles_display_name_length
      CHECK (char_length(trim(display_name)) BETWEEN 1 AND 120),
  role text NOT NULL DEFAULT 'member'
    CONSTRAINT profiles_role_allowed
      CHECK (role IN ('member', 'coordinator', 'admin')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

COMMENT ON TABLE public.profiles IS
  'Authenticated Carey user profiles linked to auth.users. Stores non-sensitive identity metadata only.';

-- 2. Automatically maintain updated_at and block client privilege escalation on immutable columns
CREATE OR REPLACE FUNCTION public.handle_profile_before_update()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    IF NEW.id IS DISTINCT FROM OLD.id THEN
      RAISE EXCEPTION 'Cannot change profile id';
    END IF;
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'Cannot change privileged role';
    END IF;
    IF NEW.created_at IS DISTINCT FROM OLD.created_at THEN
      RAISE EXCEPTION 'Cannot change profile created_at timestamp';
    END IF;
  END IF;

  NEW.updated_at := timezone('utc', now());
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_profiles_before_update ON public.profiles;
CREATE TRIGGER on_profiles_before_update
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_profile_before_update();

-- 3. Auto-provision profile row cleanly on auth.users signup (never trusts client role claims)
CREATE OR REPLACE FUNCTION private.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  resolved_name text;
BEGIN
  resolved_name := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'display_name'), ''),
    NULLIF(trim(split_part(COALESCE(NEW.email, ''), '@', 1)), ''),
    'Family Member'
  );

  resolved_name := left(resolved_name, 120);

  INSERT INTO public.profiles (id, display_name, role)
  VALUES (NEW.id, resolved_name, 'member')
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION private.handle_new_user();

-- 4. Enable Row Level Security (strictly denies all unauthenticated / public reads and writes)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 5. Least-privilege table & column permissions (defense-in-depth alongside RLS)
REVOKE ALL ON TABLE public.profiles FROM PUBLIC;
REVOKE ALL ON TABLE public.profiles FROM anon;
REVOKE ALL ON TABLE public.profiles FROM authenticated;

GRANT SELECT (id, display_name, created_at, updated_at) ON TABLE public.profiles TO authenticated;
GRANT INSERT (id, display_name) ON TABLE public.profiles TO authenticated;
GRANT UPDATE (display_name) ON TABLE public.profiles TO authenticated;

-- 6. RLS Policies (wrapped auth.uid() in scalar subselect for Postgres query plan efficiency)
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = id);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);
