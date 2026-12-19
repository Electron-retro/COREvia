/*
# Add claim_first_admin bootstrap function

## Summary
Adds a function that allows the first user to self-provision as admin when the admins table is empty. Once an admin exists, no further self-provisioning is possible. This is a one-time bootstrap mechanism for the website owner to set up admin access without manual SQL.

## New Functions
- `claim_first_admin()` — if admins table is empty, inserts the current authenticated user as admin and returns true. If an admin already exists, returns false. SECURITY DEFINER, callable by authenticated.
*/

CREATE OR REPLACE FUNCTION claim_first_admin()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  admin_count integer;
BEGIN
  SELECT count(*) INTO admin_count FROM admins;

  IF admin_count > 0 THEN
    RETURN false;
  END IF;

  IF auth.uid() IS NULL THEN
    RETURN false;
  END IF;

  INSERT INTO admins (user_id) VALUES (auth.uid());
  RETURN true;
END;
$$;

REVOKE EXECUTE ON FUNCTION claim_first_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION claim_first_admin() TO authenticated;
