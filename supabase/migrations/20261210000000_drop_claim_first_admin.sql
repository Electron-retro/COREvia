/*
# Remove first-admin self-provisioning

claim_first_admin() let any signed-in user become admin while the admins table
was empty. The admin account is now provisioned by the owner-signup trigger, so
the bootstrap path is no longer needed and is removed.
*/

DROP FUNCTION IF EXISTS public.claim_first_admin();
