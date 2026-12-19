/*
# Lock down table grants for admin and feedback tables

## Summary
Supabase grants anon and authenticated full privileges on new public tables by default. Row level security limits row access, but TRUNCATE, REFERENCES, and TRIGGER are not filtered by RLS, so a visitor could empty a table. This migration removes those grants and keeps only what the app needs.

## Changes
1. admins - anon and authenticated lose all privileges. authenticated keeps SELECT, which the existing admins_read_own policy limits to the caller's own row.
2. feedback - anon and authenticated lose all privileges. authenticated keeps INSERT so students can submit feedback. Reading feedback happens only through the admin functions.
3. site_visits - anon and authenticated lose all privileges. Visits are written only by record_site_visit().
4. All other public tables - TRUNCATE, REFERENCES, and TRIGGER are revoked from anon and authenticated. Row access is unchanged.
5. set_updated_at() - EXECUTE is revoked from PUBLIC, anon, and authenticated. It is a trigger function and does not need to be called directly.

## Notes
1. No data is changed or deleted.
2. Re-running this migration is safe.
*/

REVOKE ALL ON admins FROM anon, authenticated;
GRANT SELECT ON admins TO authenticated;

REVOKE ALL ON feedback FROM anon, authenticated;
GRANT INSERT ON feedback TO authenticated;

REVOKE ALL ON site_visits FROM anon, authenticated;

DO $$
DECLARE
  t record;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('REVOKE TRUNCATE, REFERENCES, TRIGGER ON public.%I FROM anon, authenticated', t.tablename);
  END LOOP;
END $$;

REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
