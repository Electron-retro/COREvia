/*
# Admin account, visit tracking, and admin analytics

## Summary
Makes the official COREvia admin account a database role and extends the admin dashboard with platform visits, new registrations, currently online users, account status, and daily activity. Every admin read is still gated by is_admin().

## Admin account
- The account with email shireeshavangala2@gmail.com is added to `admins`. If that account already exists it is added now; if it is created later, a trigger on auth.users adds it at sign-up.
- The email is only used inside the database to find the account. It is never sent to or shown in the app.

## New table
- `site_visits` - one row per page view: id, user_id (nullable, the signed-in visitor), path (max 200 chars), visited_at.
- No direct table access is granted. Rows are written only by record_site_visit() and read only by admin functions.

## New functions
- record_site_visit(p_path text) - records a page view for anyone (signed in or anonymous). Callable by anon and authenticated.
- get_admin_daily_activity(p_days int) - per-day visits and new registrations for charts. Admin only.

## Changed functions
- get_owner_overview() - adds visits, visits in the last 7 days, new registrations (7 days), and users online now (sessions refreshed in the last 15 minutes).
- get_owner_student_progress() - adds account_status (suspended, unverified, or active).

## Security
- RLS is enabled on site_visits with no policies, so only SECURITY DEFINER functions can touch it.
- All admin functions raise an error for non-admins, revoke EXECUTE from PUBLIC and anon, and grant EXECUTE to authenticated.

## Notes
1. Re-running this migration is safe: all statements are idempotent.
2. get_owner_student_progress is recreated because its return columns change.
*/

INSERT INTO admins (user_id)
SELECT u.id FROM auth.users u
WHERE lower(u.email) = 'shireeshavangala2@gmail.com'
ON CONFLICT (user_id) DO NOTHING;

CREATE OR REPLACE FUNCTION grant_admin_on_owner_signup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF lower(NEW.email) = 'shireeshavangala2@gmail.com' THEN
    INSERT INTO admins (user_id) VALUES (NEW.id) ON CONFLICT (user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION grant_admin_on_owner_signup() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS grant_admin_on_owner_signup_trigger ON auth.users;
CREATE TRIGGER grant_admin_on_owner_signup_trigger
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION grant_admin_on_owner_signup();

CREATE TABLE IF NOT EXISTS site_visits (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  path text NOT NULL CHECK (char_length(path) <= 200),
  visited_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS site_visits_visited_at_idx ON site_visits (visited_at);

ALTER TABLE site_visits ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION record_site_visit(p_path text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  INSERT INTO site_visits (user_id, path)
  VALUES (auth.uid(), left(coalesce(p_path, '/'), 200));
$$;

REVOKE EXECUTE ON FUNCTION record_site_visit(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION record_site_visit(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION get_owner_overview()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Access denied: owner only';
  END IF;

  RETURN jsonb_build_object(
    'total_accounts', (SELECT count(*) FROM auth.users),
    'active_7d', (SELECT count(*) FROM auth.users WHERE last_sign_in_at > now() - interval '7 days'),
    'active_30d', (SELECT count(*) FROM auth.users WHERE last_sign_in_at > now() - interval '30 days'),
    'new_7d', (SELECT count(*) FROM auth.users WHERE created_at > now() - interval '7 days'),
    'online_now', (SELECT count(DISTINCT user_id) FROM auth.sessions WHERE updated_at > now() - interval '15 minutes'),
    'total_visits', (SELECT count(*) FROM site_visits),
    'visits_7d', (SELECT count(*) FROM site_visits WHERE visited_at > now() - interval '7 days'),
    'completed_profiles', (
      SELECT count(*) FROM profiles
      WHERE full_name IS NOT NULL AND full_name <> ''
        AND education_level IS NOT NULL AND education_level <> ''
        AND branch IS NOT NULL AND branch <> ''
    ),
    'career_counts', jsonb_build_object(
      'embedded_software_engineer', (SELECT count(*) FROM profiles WHERE preferred_career = 'embedded_software_engineer'),
      'vlsi_design_engineer', (SELECT count(*) FROM profiles WHERE preferred_career = 'vlsi_design_engineer'),
      'pcb_design_engineer', (SELECT count(*) FROM profiles WHERE preferred_career = 'pcb_design_engineer'),
      'none', (SELECT count(*) FROM profiles WHERE preferred_career IS NULL OR preferred_career = '')
    ),
    'corecode', jsonb_build_object(
      'students', (SELECT count(DISTINCT user_id) FROM corecode_progress),
      'programs', (SELECT count(*) FROM corecode_progress),
      'runs', (SELECT coalesce(sum(run_count), 0) FROM corecode_progress),
      'runs_with_errors', (SELECT count(*) FROM corecode_progress WHERE had_error)
    ),
    'corelab', jsonb_build_object(
      'students', (SELECT count(DISTINCT user_id) FROM corelab_projects),
      'projects', (SELECT count(*) FROM corelab_projects)
    ),
    'corepreneur', jsonb_build_object(
      'students', (SELECT count(DISTINCT user_id) FROM corepreneur_progress),
      'activities', (SELECT count(*) FROM corepreneur_progress)
    ),
    'opportunity_finder', jsonb_build_object(
      'students', (SELECT count(DISTINCT user_id) FROM opportunity_activities),
      'saved', (SELECT count(*) FROM opportunity_activities WHERE status = 'saved'),
      'applied', (SELECT count(*) FROM opportunity_activities WHERE status = 'applied'),
      'completed', (SELECT count(*) FROM opportunity_activities WHERE status = 'completed')
    ),
    'feedback', jsonb_build_object(
      'total', (SELECT count(*) FROM feedback),
      'average_rating', (SELECT round(avg(rating)::numeric, 2) FROM feedback)
    )
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION get_owner_overview() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION get_owner_overview() TO authenticated;

DROP FUNCTION IF EXISTS get_owner_student_progress();

CREATE FUNCTION get_owner_student_progress()
RETURNS TABLE (
  user_id uuid,
  email text,
  full_name text,
  preferred_career text,
  joined_at timestamptz,
  last_active_at timestamptz,
  account_status text,
  career_stages integer,
  lessons_completed integer,
  quizzes_passed integer,
  corecode_programs integer,
  corelab_projects integer,
  corepreneur_activities integer,
  opportunities_tracked integer
)
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Access denied: owner only';
  END IF;

  RETURN QUERY
  SELECT
    u.id,
    u.email::text,
    p.full_name,
    p.preferred_career,
    u.created_at,
    u.last_sign_in_at,
    CASE
      WHEN u.banned_until IS NOT NULL AND u.banned_until > now() THEN 'suspended'
      WHEN u.email_confirmed_at IS NULL THEN 'unverified'
      ELSE 'active'
    END::text,
    (SELECT count(DISTINCT rp.stage_id)::integer FROM roadmap_progress rp WHERE rp.user_id = u.id),
    (SELECT count(*)::integer FROM lesson_progress lp WHERE lp.user_id = u.id),
    (SELECT count(*)::integer FROM quiz_attempts qa WHERE qa.user_id = u.id AND qa.passed),
    (SELECT count(*)::integer FROM corecode_progress cc WHERE cc.user_id = u.id),
    (SELECT count(*)::integer FROM corelab_projects cl WHERE cl.user_id = u.id),
    (SELECT count(*)::integer FROM corepreneur_progress cpr WHERE cpr.user_id = u.id),
    (SELECT count(*)::integer FROM opportunity_activities oa WHERE oa.user_id = u.id)
  FROM auth.users u
  LEFT JOIN profiles p ON p.id = u.id
  ORDER BY u.created_at DESC;
END;
$$;

REVOKE EXECUTE ON FUNCTION get_owner_student_progress() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION get_owner_student_progress() TO authenticated;

CREATE OR REPLACE FUNCTION get_admin_daily_activity(p_days int DEFAULT 30)
RETURNS TABLE (day date, visits integer, signups integer)
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
DECLARE
  span int := least(greatest(coalesce(p_days, 30), 1), 365);
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Access denied: owner only';
  END IF;

  RETURN QUERY
  SELECT
    d::date,
    (SELECT count(*)::integer FROM site_visits v WHERE v.visited_at::date = d::date),
    (SELECT count(*)::integer FROM auth.users u WHERE u.created_at::date = d::date)
  FROM generate_series(current_date - (span - 1), current_date, interval '1 day') AS d
  ORDER BY d;
END;
$$;

REVOKE EXECUTE ON FUNCTION get_admin_daily_activity(int) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION get_admin_daily_activity(int) TO authenticated;
