/*
# Owner Dashboard: feedback table and owner-only analytics functions

## Summary
Adds the data layer for a separate Owner Dashboard. Only the owner (a user listed in the `admins` table) can read aggregate usage, per-student progress, and feedback. Students can submit feedback but cannot read anyone's feedback.

## Removed
- `claim_first_admin()` - students could claim owner access while no admin existed. Owner rights now come only from a row inserted into `admins` by the project owner.
- `get_admin_stats()` and `get_all_students()` - replaced by the owner functions below.

## New Tables
- `feedback` - one row per submitted rating and message. Columns: id, user_id (defaults to the signed-in user), category, rating (1 to 5), message, created_at.

## New Functions (all owner-only, SECURITY DEFINER, check is_admin())
- `get_owner_overview()` - returns JSON with account totals, active users (7 and 30 days), completed profiles, career counts, CoreCode / CoreLab / COREpreneur / Opportunity Finder usage, and feedback average.
- `get_owner_student_progress()` - one row per registered student with progress counts for each section.
- `get_owner_feedback()` - the 200 most recent feedback entries with the sender's email.

## Security
- RLS enabled on `feedback`. Students may INSERT only their own rows (auth.uid() = user_id). There is no SELECT grant for signed-in users, so feedback is readable only through the owner function.
- All owner functions revoke EXECUTE from PUBLIC and anon and grant it to authenticated only. Each one raises an error if the caller is not in `admins`.

## Notes
1. The owner row in `admins` is added separately after the owner signs up.
2. Feedback is never deleted by this migration.
*/

DROP FUNCTION IF EXISTS claim_first_admin();
DROP FUNCTION IF EXISTS get_admin_stats();
DROP FUNCTION IF EXISTS get_all_students();

CREATE TABLE IF NOT EXISTS feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  category text NOT NULL CHECK (category IN ('career_guidance', 'corecode', 'corelab', 'corepreneur', 'opportunity_finder', 'general')),
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  message text NOT NULL CHECK (char_length(trim(message)) BETWEEN 1 AND 2000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS feedback_user_id_idx ON feedback (user_id);
CREATE INDEX IF NOT EXISTS feedback_created_at_idx ON feedback (created_at DESC);

ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

GRANT INSERT ON feedback TO authenticated;

DROP POLICY IF EXISTS "insert_own_feedback" ON feedback;
CREATE POLICY "insert_own_feedback"
ON feedback FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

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

CREATE OR REPLACE FUNCTION get_owner_student_progress()
RETURNS TABLE (
  user_id uuid,
  email text,
  full_name text,
  preferred_career text,
  joined_at timestamptz,
  last_active_at timestamptz,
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

CREATE OR REPLACE FUNCTION get_owner_feedback()
RETURNS TABLE (
  id uuid,
  email text,
  category text,
  rating smallint,
  message text,
  created_at timestamptz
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
  SELECT f.id, u.email::text, f.category, f.rating, f.message, f.created_at
  FROM feedback f
  LEFT JOIN auth.users u ON u.id = f.user_id
  ORDER BY f.created_at DESC
  LIMIT 200;
END;
$$;

REVOKE EXECUTE ON FUNCTION get_owner_feedback() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION get_owner_feedback() TO authenticated;
